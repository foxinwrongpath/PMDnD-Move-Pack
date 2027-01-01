/**
 * 解析《招式手册》单招式 md → docs/gen/parsed.json 与 docs/gen/coverage-report.md
 * 用法：node scripts/parse-moves.mjs [--src <目录>]
 * 默认源目录：C:/Games/跑团/pmdnd/资料/规则与文档/招式md/单招式
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const DEFAULT_SRC = 'C:/Games/跑团/pmdnd/资料/规则与文档/招式md/单招式'
const ROOT = process.cwd()
const OUT_DIR = path.join(ROOT, 'docs', 'gen')

const ELEM_TYPES = [
  '无属性',
  '超能力',
  '一般',
  '力场',
  '格斗',
  '飞行',
  '毒',
  '酸',
  '地面',
  '岩石',
  '虫',
  '幽灵',
  '钢',
  '火',
  '水',
  '草',
  '电',
  '冰',
  '龙',
  '恶',
  '妖精',
  '光耀',
  '黯蚀'
]
const ELEM_RE_SRC = [...ELEM_TYPES].sort((a, b) => b.length - a.length).join('|')

function argValue(flag) {
  const idx = process.argv.indexOf(flag)
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1]
  return null
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 从文本中按出现次数统计「属性 + 物理/特殊」组合，返回出现最多的那组 */
function detectElemPs(text) {
  const re = new RegExp(`(${ELEM_RE_SRC})(?:属性)?(物理|特殊)`, 'g')
  const counts = new Map()
  for (const m of text.matchAll(re)) {
    const key = `${m[1]}|${m[2]}`
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  if (counts.size === 0) return { elemType: null, psType: null }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1])
  const [elem, ps] = sorted[0][0].split('|')
  return { elemType: elem, psType: ps, ambiguous: sorted.length > 1 ? sorted.map((x) => x[0]) : null }
}

function detectElemOnly(text) {
  const re = new RegExp(`(${ELEM_RE_SRC})属性`)
  const m = text.match(re)
  return m ? m[1] : null
}

function parseMove(name, raw) {
  const text = raw.replace(/\r\n/g, '\n')
  const lines = text.split('\n')

  const titleLine = lines.find((l) => /^#\s+/.test(l))
  const title = titleLine ? titleLine.replace(/^#\s+/, '').trim() : name

  const fields = {}
  let bodyStart = 0
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^[-*]\s*\*\*(.+?)\*\*\s*[：:]\s*(.*)$/)
    if (m) {
      fields[m[1].trim()] = m[2].trim()
      bodyStart = i + 1
    } else if (bodyStart > 0 && lines[i].trim() && !/^[-*]\s*\*\*/.test(lines[i])) {
      // 字段列表结束后的第一段正文
      break
    }
  }

  const body = lines.slice(bodyStart).join('\n').trim()

  // 按 「N环：」 切分；无环标记时兼容「戏法：」开头
  const ringRe = /^(\d+)\s*环\s*[：:]/
  const sections = []
  let cur = null
  for (const line of lines.slice(bodyStart)) {
    const rm = line.match(ringRe)
    if (rm) {
      if (cur) sections.push(cur)
      cur = { ring: Number(rm[1]), lines: [line.replace(ringRe, '').trim()] }
      continue
    }
    if (!cur) {
      const cm = line.match(/^戏法\s*[：:]/)
      if (cm) {
        cur = { ring: 0, lines: [line.replace(/^戏法\s*[：:]/, '').trim()] }
      }
      continue
    }
    cur.lines.push(line)
  }
  if (cur) sections.push(cur)

  const rings = sections.map((s) => ({
    ring: s.ring,
    text: s.lines.join('\n').trim()
  }))

  const warnings = []

  // 环位与首环威力
  const ringNums = rings.map((r) => r.ring)
  let baseRing = ringNums.length ? Math.min(...ringNums) : null
  if (baseRing === null) warnings.push('无环位标记（非「N环：」也非「戏法：」开头）')

  const powerByRing = {}
  for (const r of rings) {
    let m = r.text.match(/威力增加到\s*(\d+)/)
    if (!m) m = r.text.match(/威力提升(?:到|至)\s*(\d+)/)
    if (!m) m = r.text.match(/(\d+)\s*威力/)
    if (m) powerByRing[String(r.ring)] = Number(m[1])
  }
  let basePower = null
  if (baseRing !== null) {
    if (powerByRing[String(baseRing)] !== undefined) {
      basePower = powerByRing[String(baseRing)]
    } else {
      const b = rings.find((r) => r.ring === baseRing)
      const m = b && b.text.match(/(\d+)\s*威力/)
      if (m) basePower = Number(m[1])
    }
  }
  if (basePower === null) {
    const any = Object.values(powerByRing)[0]
    if (typeof any === 'number') {
      basePower = any
      warnings.push('首环未直接给出威力，回退到首个出现的威力值')
    } else {
      warnings.push('未提取到威力数字')
    }
  }

  // 属性 / 相性
  let { elemType, psType, ambiguous } = detectElemPs(body)
  if (ambiguous) warnings.push(`伤害属性/相性出现多组候选：${ambiguous.join(', ')}（取最高频）`)
  if (!elemType) {
    elemType = detectElemOnly(fields['类型'] ?? '') ?? detectElemOnly(fields['章节'] ?? '')
    if (elemType) warnings.push('属性来自「类型/章节」字段而非伤害描述')
  }
  if (!psType) warnings.push('未提取到物理/特殊相性')
  if (!elemType) warnings.push('未提取到属性')

  if (!fields['类型']) warnings.push('缺少「类型」字段')
  if (title !== name) warnings.push(`标题「${title}」与文件名「${name}」不一致`)

  const chapter = fields['章节'] ?? ''
  if (chapter.includes('已弃用')) warnings.push('已弃用招式')

  return {
    name,
    title,
    file: `${name}.md`,
    chapter,
    fields,
    baseRing,
    basePower,
    elemType,
    psType,
    powerByRing,
    rings,
    body,
    warnings
  }
}

const srcDir = argValue('--src') ?? DEFAULT_SRC
const files = (await readdir(srcDir)).filter((f) => f.endsWith('.md')).sort()
const moves = {}
const nameConflicts = []

for (const file of files) {
  const name = file.replace(/\.md$/i, '')
  const raw = await readFile(path.join(srcDir, file), 'utf8')
  const parsed = parseMove(name, raw)
  if (moves[parsed.title]) nameConflicts.push(`${parsed.title}（${file}）`)
  moves[name] = parsed
}

await mkdir(OUT_DIR, { recursive: true })
await writeFile(
  path.join(OUT_DIR, 'parsed.json'),
  `${JSON.stringify({ sourceDir: srcDir.replace(/\\/g, '/'), count: files.length, moves }, null, 2)}\n`,
  'utf8'
)

// ── 报告 ──
const chapters = new Map()
for (const mv of Object.values(moves)) {
  const ch = mv.chapter || '(无章节)'
  chapters.set(ch, (chapters.get(ch) ?? 0) + 1)
}
const warnBuckets = new Map()
for (const mv of Object.values(moves)) {
  for (const w of mv.warnings) {
    if (w.startsWith('伤害属性/相性出现多组候选')) {
      // 只统计数量，详细列在下方
      const key = '伤害属性/相性出现多组候选'
      const arr = warnBuckets.get(key) ?? []
      arr.push(`${mv.name}：${w.replace('伤害属性/相性出现多组候选：', '').replace('（取最高频）', '')}`)
      warnBuckets.set(key, arr)
    } else if (w.startsWith('标题')) {
      const key = '标题与文件名不一致'
      const arr = warnBuckets.get(key) ?? []
      arr.push(`${mv.file} → ${mv.title}`)
      warnBuckets.set(key, arr)
    } else {
      const arr = warnBuckets.get(w) ?? []
      arr.push(mv.name)
      warnBuckets.set(w, arr)
    }
  }
}

const lines = []
lines.push('# 招式手册解析报告')
lines.push('')
lines.push(`- 源目录：\`${srcDir}\``)
lines.push(`- 文件总数：${files.length}，解析条目：${Object.keys(moves).length}`)
lines.push(`- 章节分布：`)
for (const [ch, n] of [...chapters.entries()].sort((a, b) => b[1] - a[1])) {
  lines.push(`  - ${ch}：${n}`)
}
lines.push('')
lines.push('## 解析警告汇总')
if (warnBuckets.size === 0) {
  lines.push('')
  lines.push('无。')
} else {
  lines.push('')
  lines.push('| 警告 | 数量 | 明细 |')
  lines.push('| --- | --- | --- |')
  for (const [w, arr] of [...warnBuckets.entries()].sort((a, b) => b[1].length - a[1].length)) {
    const sample = arr.slice(0, 25).join('、') + (arr.length > 25 ? ` 等 ${arr.length} 个` : '')
    lines.push(`| ${w} | ${arr.length} | ${sample.replace(/\|/g, '\\|')} |`)
  }
}
if (nameConflicts.length) {
  lines.push('')
  lines.push(`## 重名提示（${nameConflicts.length}）`)
  lines.push(nameConflicts.join('\n'))
}
await writeFile(path.join(OUT_DIR, 'coverage-report.md'), `${lines.join('\n')}\n`, 'utf8')

const totalWarn = Object.values(moves).reduce((a, m) => a + m.warnings.length, 0)
console.log(`✔ 解析 ${files.length} 个招式 → docs/gen/parsed.json（警告 ${totalWarn} 条）`)
console.log('✔ 报告 → docs/gen/coverage-report.md')
