/**
 * 只读静态审核脚本：扫描 dist/official-moves.pmove-pack.json 并对照 docs/gen/parsed.json
 * 输出疑点清单到 docs/gen/AUDIT-FINDINGS.md，不修改任何招式源码。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const packPath = path.join(root, 'dist', 'official-moves.pmove-pack.json')
const parsedPath = path.join(root, 'docs', 'gen', 'parsed.json')
const outPath = path.join(root, 'docs', 'gen', 'AUDIT-FINDINGS.md')

const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'))
const parsedMoves = fs.existsSync(parsedPath)
  ? JSON.parse(fs.readFileSync(parsedPath, 'utf8')).moves ?? {}
  : {}

const programs = pack.programs ?? []

function stripStringsAndComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '')
    .replace(/(["'`])(?:\\.|(?!\1)[\s\S])*\1/g, '""')
}

function getAllCode(p) {
  const parts = []
  for (const h of p.handlers ?? []) parts.push(h.code ?? '')
  for (const f of p.functions ?? []) parts.push(f.code ?? '')
  return parts.join('\n')
}

function getHintsAndReminds(code) {
  const hits = []
  const re = /\b(?:hint|remind)\s*\(([^)]*)\)/g
  let m
  while ((m = re.exec(code))) {
    hits.push(m[1])
  }
  return hits.join('\n')
}

const buckets = {
  deadParam: [],
  hintOnlyParam: [],
  doubleUpcastRisk: [],
  missingAim: [],
  metaMismatch: [],
  unsafeTarget0: [],
  powerWithoutEffect: [],
  manualHint: [],
  missingCleanup: [],
  todoMarkers: []
}

for (const p of programs) {
  const id = p.id
  const name = p.name
  const rawCode = getAllCode(p)
  const cleanCode = stripStringsAndComments(rawCode)
  const hintText = getHintsAndReminds(rawCode)
  const meta = p.meta ?? {}
  const desc = p.description ?? ''
  const tag = `${name} (\`${id}\`)`

  // 1. 死参数 / 仅出现在 hint/remind 里的参数（注意中文参数名不能用 JS \b）
  for (const param of p.params ?? []) {
    const key = param.key
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = new RegExp(`(?<![A-Za-z0-9_$])${escaped}(?![A-Za-z0-9_$])`, 'g')
    // params.key / params["key"] / 解构都算真实引用
    const allClean = (cleanCode.match(re) ?? []).length
    const bracketRe = new RegExp(`params\\s*\\[\\s*["']${escaped}["']\\s*\\]`, 'g')
    const bracketCount = (rawCode.match(bracketRe) ?? []).length
    const allMatches = allClean + bracketCount
    if (allMatches === 0) {
      buckets.deadParam.push(`${tag} — 参数 \`${key}\`（${param.label ?? ''}）在脚本中未引用`)
      continue
    }
    const hintMatches = (hintText.match(re) ?? []).length
    if (hintMatches > 0 && hintMatches >= allMatches) {
      buckets.hintOnlyParam.push(`${tag} — 参数 \`${key}\`（${param.label ?? ''}）似乎仅用于 hint/remind`)
    }
  }

  // 2. 升环双倍风险：手写了 upcast/ring 算威力但没写 upcastBonus: false
  const hasDamage = /\bdamage\s*\(/.test(cleanCode)
  const usesRingPower =
    /\b(?:upcast|ring)\b/.test(cleanCode) &&
    /(?:power|dmg|pwr|p\s*[+=*]|damage\s*\([^)]*(?:upcast|ring))/i.test(cleanCode)
  const hasUpcastFalse = /upcastBonus\s*:\s*false/.test(rawCode)
  if (hasDamage && usesRingPower && !hasUpcastFalse) {
    buckets.doubleUpcastRisk.push(`${tag} — 脚本含 ring/upcast 数值逻辑，但未显式设置 \`upcastBonus: false\``)
  }

  // 3. 范围词但缺少 aim
  if (!p.aim && /(?:锥形|直线|圆形|矩形|扇形|冲刺.*路径|米内所有|m\s*内所有|自身周围)/.test(desc)) {
    const m = desc.match(/(?:锥形|直线|圆形|矩形|扇形|冲刺[^，。；]*|自身周围[^，。；]*|\d+m\s*内所有)/)
    buckets.missingAim.push(`${tag} — target.mode=\`${p.target?.mode ?? '?'}\`，描述含「${m?.[0] ?? ''}」`)
  }

  // 4. 对照 parsed.json 的元数据漂移
  const pm = parsedMoves[name]
  if (pm) {
    const diffs = []
    if (pm.baseRing != null && meta.ring != null && Number(pm.baseRing) !== Number(meta.ring)) {
      diffs.push(`ring ${meta.ring} ≠ 手册 ${pm.baseRing}`)
    }
    if (
      pm.basePower != null &&
      Number(pm.basePower) > 0 &&
      meta.power != null &&
      Number(meta.power) !== Number(pm.basePower)
    ) {
      diffs.push(`power ${meta.power} ≠ 手册 ${pm.basePower}`)
    }
    if (pm.elemType && meta.elemType && pm.elemType !== meta.elemType) {
      diffs.push(`elemType ${meta.elemType} ≠ 手册 ${pm.elemType}`)
    }
    if (pm.psType && meta.psType && pm.psType !== meta.psType) {
      diffs.push(`psType ${meta.psType} ≠ 手册 ${pm.psType}`)
    }
    if (diffs.length > 0) {
      buckets.metaMismatch.push(`${tag} — ${diffs.join('；')}`)
    }
  }

  // 5. targets[0] 未判空风险
  if (/\btargets\s*\[\s*0\s*\]/.test(cleanCode) && !/targets\.length|if\s*\(\s*!?\s*targets\[0\]|targets\?\.\[0\]|const\s+\w+\s*=\s*targets\[0\]\s*;?\s*if\s*\(/.test(cleanCode)) {
    buckets.unsafeTarget0.push(`${tag} — 直接使用 \`targets[0]\` 且未见明显判空`)
  }

  // 6. 声明了 power > 0 却没有 damage/heal/shield 调用
  if (Number(meta.power) > 0 && !/\b(?:damage|heal|shield|statusDamage|fallDamage)\s*\(/.test(cleanCode)) {
    buckets.powerWithoutEffect.push(`${tag} — meta.power=${meta.power}，但未调用 damage/heal/shield/statusDamage`)
  }

  // 7. 含明显“手动”字样的 hint/remind（可对照 D1-D60 API 看能否升级）
  if (/(?:请手动|自行计算|手动计算|手动扣除|手动记录|手动处理|手动调整|手动结算)/.test(hintText)) {
    const snippet = hintText.replace(/\s+/g, ' ').slice(0, 80)
    buckets.manualHint.push(`${tag} — ${snippet}`)
  }

  // 8. 持续/延迟/区域机制缺少明显提醒或清理
  const hasZone = /\bzone\.create\s*\(/.test(cleanCode)
  const hasDelay = /\bdelay\s*\(/.test(cleanCode)
  if ((hasZone || hasDelay) && !/\b(?:onConcentrationEnd|onStatusExpire|remind|zone\.remove|hint)\s*\(/.test(cleanCode)) {
    buckets.missingCleanup.push(`${tag} — 使用了 ${hasZone ? 'zone.create' : 'delay'} 但缺少清理钩子或 remind/hint`)
  }

  // 9. 占位词
  if (/(?:TODO|FIXME|HACK|待补|暂未实现)/.test(rawCode)) {
    buckets.todoMarkers.push(`${tag}`)
  }
}

const sections = [
  ['P0 · 死参数（声明了但脚本未引用）', buckets.deadParam],
  ['P0 · 元数据与手册 parsed.json 不一致', buckets.metaMismatch],
  ['P0 · 声明了 power > 0 但无伤害/治疗/护盾调用', buckets.powerWithoutEffect],
  ['P1 · 升环双倍风险（含 ring/upcast 数值逻辑但未设 upcastBonus: false）', buckets.doubleUpcastRisk],
  ['P1 · 参数似乎仅用于 hint/remind（需人工核实是否该影响数值/资源）', buckets.hintOnlyParam],
  ['P1 · 描述含范围/冲刺词但缺少 aim 地图瞄准预览', buckets.missingAim],
  ['P1 · 直接使用 targets[0] 且未见明显判空', buckets.unsafeTarget0],
  ['P1 · 区域/延迟效果缺少清理钩子或提醒', buckets.missingCleanup],
  ['P2 · 占位/调试标记', buckets.todoMarkers],
  ['P2 · 含“手动”字样的 hint/remind（可评估是否能用新 API 升级）', buckets.manualHint]
]

const lines = [
  '# PMDnD 官方招式静态审核疑点清单',
  '',
  `> 扫描时间：${new Date().toISOString().slice(0, 10)}　目标：\`dist/official-moves.pmove-pack.json\`（v${pack.packVersion}，共 **${programs.length}** 式）`,
  '> 生成命令：`node scripts/audit-moves.mjs`（只读脚本，不修改任何源码）',
  '',
  '## 汇总',
  '',
  '| 类别 | 命中数 |',
  '| --- | ---: |',
  ...sections.map(([title, items]) => `| ${title} | ${items.length} |`),
  ''
]

for (const [title, items] of sections) {
  lines.push(`## ${title}（${items.length}）`, '')
  if (items.length === 0) {
    lines.push('_无命中_', '')
    continue
  }
  const limit = 80
  for (const item of items.slice(0, limit)) {
    lines.push(`- ${item}`)
  }
  if (items.length > limit) {
    lines.push(`- ……（其余 ${items.length - limit} 条已省略，按需调高脚本内 limit 查看）`)
  }
  lines.push('')
}

fs.writeFileSync(outPath, lines.join('\n'), 'utf8')
console.log(`已扫描 ${programs.length} 式，报告已写入：${path.relative(root, outPath)}`)
for (const [title, items] of sections) {
  console.log(`- ${title}: ${items.length}`)
}
