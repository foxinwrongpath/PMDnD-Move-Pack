/**
 * 解析《龙与地下城》规则书法术表 md → docs/gen-spells/：
 *   - parsed.json（解析快照）
 *   - spell-ids.json（冻结 ID 映射，前缀 official.spell.<slug>；重名迁入项沿用既有 ID）
 *   - manifest.json（293 条主数据）
 *   - coverage-report.md（章节分布与解析警告）
 * 用法：node scripts/parse-spells.mjs [--src <目录>]
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pinyin } from 'pinyin-pro'

const DEFAULT_SRC = 'C:/Games/跑团/pmdnd/资料/规则与文档/法术md/单法术'
const ROOT = process.cwd()
const OUT_DIR = path.join(ROOT, 'docs', 'gen-spells')
const IDS_FILE = path.join(OUT_DIR, 'spell-ids.json')
const MANIFEST_FILE = path.join(OUT_DIR, 'manifest.json')

/** 从《招式手册》迁入法术表、必须沿用既有稳定 ID 的法术 */
const PRESERVED_IDS = {
  亡者丧钟: 'official.wang-zhe-sang-zhong',
  圣火术: 'official.sheng-huo-shu'
}

const ELEM_TYPES = [
  '无属性', '超能力', '一般', '力场', '格斗', '飞行', '毒', '酸', '地面', '岩石',
  '虫', '幽灵', '钢', '火', '水', '草', '电', '冰', '龙', '恶', '妖精', '光耀', '黯蚀'
]
const ELEM_RE_SRC = [...ELEM_TYPES].sort((a, b) => b.length - a.length).join('|')

function argValue(flag) {
  const idx = process.argv.indexOf(flag)
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : null
}

function pinyinSlug(name) {
  const arr = pinyin(name, { toneType: 'none', type: 'array' })
  const joined = arr
    .map((s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ''))
    .filter(Boolean)
    .join('-')
  return joined || 'spell'
}

function parseRingFromChapter(chapter) {
  const m = String(chapter || '').match(/(\d+)\s*环/)
  return m ? Number(m[1]) : null
}

function detectElemPs(text) {
  const re = new RegExp(`(${ELEM_RE_SRC})(?:属性)?(物理|特殊)`, 'g')
  const counts = new Map()
  for (const m of text.matchAll(re)) {
    const key = `${m[1]}|${m[2]}`
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  if (counts.size === 0) return { elemType: null, psType: null }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1])
  const [elemType, psType] = sorted[0][0].split('|')
  return { elemType, psType }
}

function detectElemOnly(text) {
  const m = String(text || '').match(new RegExp(`(${ELEM_RE_SRC})属性`))
  return m ? m[1] : null
}

function parseSpell(name, raw) {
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
      break
    }
  }

  const body = lines.slice(bodyStart).join('\n').trim()
  const chapter = fields['章节'] ?? ''
  const ring = parseRingFromChapter(chapter)
  const pm = body.match(/(\d+)\s*威力/)
  const basePower = pm ? Number(pm[1]) : null
  let { elemType, psType } = detectElemPs(body)
  if (!elemType) elemType = detectElemOnly(fields['类型'] ?? '') ?? null
  const upcastMatch = body.match(/升环施法效应[：:]\s*([^\n]+)/)
  const upcastText = upcastMatch ? upcastMatch[1].trim() : null

  return {
    name,
    title,
    file: `${name}.md`,
    chapter,
    ring,
    fields,
    basePower,
    elemType,
    psType,
    upcastText,
    body
  }
}

const srcDir = argValue('--src') ?? DEFAULT_SRC
const files = (await readdir(srcDir)).filter((f) => f.endsWith('.md')).sort()
const spells = {}
for (const file of files) {
  const name = file.replace(/\.md$/i, '')
  const raw = await readFile(path.join(srcDir, file), 'utf8')
  spells[name] = parseSpell(name, raw)
}

await mkdir(OUT_DIR, { recursive: true })
await writeFile(
  path.join(OUT_DIR, 'parsed.json'),
  `${JSON.stringify({ sourceDir: srcDir.replace(/\\/g, '/'), count: files.length, spells }, null, 2)}\n`,
  'utf8'
)

let prevIds = {}
try {
  const loaded = JSON.parse(await readFile(IDS_FILE, 'utf8'))
  prevIds = loaded.ids ?? loaded
} catch {
  prevIds = {}
}

let prevManifest = []
try {
  const loaded = JSON.parse(await readFile(MANIFEST_FILE, 'utf8'))
  prevManifest = Array.isArray(loaded) ? loaded : (loaded.spells ?? [])
} catch {
  prevManifest = []
}
const prevByName = new Map(prevManifest.map((m) => [m.name, m]))

const usedIds = new Set(Object.values(prevIds))
const finalIds = {}
const collisions = []

for (const name of Object.keys(spells).sort()) {
  if (prevIds[name]) {
    finalIds[name] = prevIds[name]
    continue
  }
  if (PRESERVED_IDS[name]) {
    finalIds[name] = PRESERVED_IDS[name]
    usedIds.add(PRESERVED_IDS[name])
    continue
  }
  const base = `official.spell.${pinyinSlug(name)}`
  let id = base
  let n = 2
  while (usedIds.has(id)) {
    id = `${base}-${n++}`
    collisions.push(`${name} → ${id}`)
  }
  usedIds.add(id)
  finalIds[name] = id
}

await writeFile(
  IDS_FILE,
  `${JSON.stringify({ version: 1, count: Object.keys(finalIds).length, ids: finalIds }, null, 2)}\n`,
  'utf8'
)

const manifest = Object.keys(spells)
  .sort()
  .map((name) => {
    const sp = spells[name]
    const prev = prevByName.get(name)
    const isMigrated = Boolean(PRESERVED_IDS[name])
    return {
      name,
      source: sp.file,
      chapter: sp.chapter,
      ring: sp.ring,
      id: finalIds[name],
      file: sp.ring !== null ? `spells/ring${sp.ring}.ts` : 'spells/ring0.ts',
      tier: prev?.tier ?? (sp.basePower !== null ? 'L1' : 'L3'),
      status: prev?.status ?? (isMigrated ? 'verified' : 'pending'),
      notes: prev?.notes ?? (isMigrated ? '已由原 cantrips.ts 占位版迁入并按完整法术规则实现，沿用原稳定 ID。' : '')
    }
  })

await writeFile(
  MANIFEST_FILE,
  `${JSON.stringify({ version: 1, count: manifest.length, spells: manifest }, null, 2)}\n`,
  'utf8'
)

const byRing = new Map()
for (const sp of Object.values(spells)) {
  const k = sp.chapter || '(未知)'
  byRing.set(k, (byRing.get(k) ?? 0) + 1)
}
const report = [
  '# 规则书法术表解析报告',
  '',
  `- 源目录：\`${srcDir.replace(/\\/g, '/')}\``,
  `- 法术总数：${files.length}`,
  `- 沿用既有 ID（自 \`cantrips.ts\` 迁入）：${Object.keys(PRESERVED_IDS).join('、')}`,
  `- ID 冲突自动消歧：${collisions.length}`,
  '',
  '## 章节分布',
  ...[...byRing.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh-CN')).map(([k, v]) => `- ${k}：${v}`),
  ...(collisions.length ? ['', '## ID 冲突明细', ...collisions.map((c) => `- ${c}`)] : [])
]
await writeFile(path.join(OUT_DIR, 'coverage-report.md'), `${report.join('\n')}\n`, 'utf8')
console.log(`✔ 解析 ${files.length} 个法术 → docs/gen-spells/（冲突 ${collisions.length}）`)
