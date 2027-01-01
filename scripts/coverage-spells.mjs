/**
 * 规则书法术表覆盖率与一致性核对：
 * - manifest / spell-ids / parsed 三者是否完整一致；
 * - 状态合法性（excluded 必须写明理由；generated/verified 必须能在包内找到对应 id 的招式）；
 * - id 与冻结映射一致且全局唯一；program.name 与 manifest 一致；
 * - 已生成法术的 meta（环位/威力/属性/相性/PP 约定）与解析结果核对。
 * 用法：node scripts/coverage-spells.mjs [--strict]
 *   --strict：收尾验收（仍有 pending 或 meta 不一致即失败）
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { bundleAndImport } from './lib/bundle.mjs'

const ROOT = process.cwd()
const GEN_DIR = path.join(ROOT, 'docs', 'gen-spells')
const strict = process.argv.includes('--strict')

// 解析歧义的人工覆盖（key 为法术名）
const MANUAL_OVERRIDES = {}

const parsedFile = JSON.parse(await readFile(path.join(GEN_DIR, 'parsed.json'), 'utf8'))
const parsed = parsedFile.spells ?? parsedFile
const manifestFile = JSON.parse(await readFile(path.join(GEN_DIR, 'manifest.json'), 'utf8'))
const manifest = manifestFile.spells ?? manifestFile
const idsFile = JSON.parse(await readFile(path.join(GEN_DIR, 'spell-ids.json'), 'utf8'))
const spellIds = idsFile.ids ?? idsFile

const errors = []
const warnings = []
const info = []
const err = (m) => errors.push(m)
const warn = (m) => warnings.push(m)

// 收集官方包内全部招式
const officialMod = await bundleAndImport(path.join(ROOT, 'src', 'packs', 'official', 'index.ts'))
const programs = officialMod.PROGRAMS ?? []
const programsById = new Map(programs.map((p) => [p.id, p]))

// manifest / parsed / ids 完整性
const manifestByName = new Map(manifest.map((m) => [m.name, m]))
const parsedNames = Object.keys(parsed)
if (manifest.length !== parsedNames.length) {
  err(`manifest 条目数 ${manifest.length} 与 parsed 法术数 ${parsedNames.length} 不一致`)
}
if (parsedFile.count !== undefined && manifest.length !== parsedFile.count) {
  err(`manifest 条目数 ${manifest.length} 与源目录文件数 ${parsedFile.count} 不一致`)
}
for (const name of parsedNames) {
  if (!manifestByName.has(name)) err(`manifest 缺少法术「${name}」`)
  if (!spellIds[name]) err(`spell-ids.json 缺少法术「${name}」的冻结 id`)
}
for (const m of manifest) {
  if (!parsed[m.name]) err(`manifest 中的「${m.name}」不在 parsed.json 中`)
  if (m.id && spellIds[m.name] && m.id !== spellIds[m.name]) {
    err(`「${m.name}」manifest id ${m.id} 与冻结映射 ${spellIds[m.name]} 不一致`)
  }
}

const VALID_STATUS = new Set(['pending', 'generated', 'verified', 'excluded'])
const seenIds = new Map()
const counts = { pending: 0, generated: 0, verified: 0, excluded: 0 }
const metaMismatch = []

for (const m of manifest) {
  if (!VALID_STATUS.has(m.status)) {
    err(`「${m.name}」状态无效：${m.status}`)
    continue
  }
  counts[m.status]++
  if (m.status === 'excluded' && !String(m.notes ?? '').trim()) {
    err(`「${m.name}」标记 excluded 但 notes 为空（必须写明理由）`)
  }
  if (!m.id) err(`「${m.name}」缺少 id`)
  if (seenIds.has(m.id)) err(`manifest 中 id 重复：「${m.id}」（${seenIds.get(m.id)} / ${m.name}）`)
  else seenIds.set(m.id, m.name)

  const prog = programsById.get(m.id)
  if (m.status === 'pending') {
    if (prog) warn(`「${m.name}」状态仍为 pending，但包内已存在 id ${m.id}`)
    continue
  }
  if (m.status === 'excluded') {
    if (prog) err(`「${m.name}」标记 excluded，但包内存在 id ${m.id}`)
    continue
  }
  if (!prog) {
    err(`「${m.name}」状态为 ${m.status}，但包内找不到 id ${m.id}`)
    continue
  }
  if (prog.name !== m.name) {
    err(`「${m.name}」的 program.name 为「${prog.name}」，与 manifest 不一致`)
  }
  const src = Object.assign({}, parsed[m.name], MANUAL_OVERRIDES[m.name] || {})
  if (!src) continue
  const meta = prog.meta ?? {}
  const issues = []
  if (src.ring !== null && meta.ring !== src.ring) {
    issues.push(`ring ${meta.ring} ≠ 手册 ${src.ring}`)
  }
  if (src.basePower !== null && (meta.power ?? 0) !== src.basePower) {
    issues.push(`power ${meta.power ?? 0} ≠ 手册 ${src.basePower}`)
  }
  if (src.elemType && meta.elemType !== src.elemType) {
    issues.push(`elemType ${meta.elemType} ≠ 手册 ${src.elemType}`)
  }
  if (src.psType && meta.psType !== src.psType) {
    issues.push(`psType ${meta.psType} ≠ 手册 ${src.psType}`)
  }
  const expectedPP = (src.ring ?? meta.ring ?? 0) * 30
  if (!m.costPPCustom && (meta.costPP ?? 0) !== expectedPP) {
    issues.push(`costPP ${meta.costPP ?? 0} ≠ 约定 ${expectedPP}`)
  }
  if (issues.length) {
    const msg = `「${m.name}」meta 与手册不一致：${issues.join('；')}`
    metaMismatch.push(msg)
    warn(msg)
  }
}

// 包内 official.spell.* 必须都在 manifest 中登记
for (const p of programs) {
  if (String(p.id).startsWith('official.spell.') && !seenIds.has(p.id)) {
    err(`包内法术 ${p.id}（${p.name}）未在 manifest 中登记`)
  }
}
// 旧稳定 id 迁入法术必须仍是冻结映射
for (const [name, id] of Object.entries(spellIds)) {
  if (id.startsWith('official.spell.')) continue
  if (!programsById.has(id) && manifestByName.get(name)?.status !== 'pending') {
    err(`迁入法术「${name}」的稳定 id ${id} 未在包内找到`)
  }
}

if (counts.pending > 0) info.push(`仍有 ${counts.pending} 个法术处于 pending`)
if (strict) {
  if (counts.pending > 0) err(`--strict：仍有 ${counts.pending} 个 pending 法术未生成`)
  for (const msg of metaMismatch) err(`--strict：${msg}`)
}

const lines = []
lines.push('# 法术覆盖率核对报告')
lines.push('')
lines.push(`- 法术总数：${parsedNames.length}`)
lines.push(`- manifest 条目：${manifest.length}`)
lines.push(
  `- 状态分布：pending ${counts.pending} / generated ${counts.generated} / verified ${counts.verified} / excluded ${counts.excluded}`
)
lines.push(
  `- 包内法术：${programs.filter((p) => String(p.id).startsWith('official.spell.') || Object.values(spellIds).includes(p.id)).length}`
)
lines.push('')
lines.push('## 错误')
lines.push(errors.length ? errors.map((e) => `- ${e}`).join('\n') : '无。')
lines.push('')
lines.push('## 警告')
lines.push(warnings.length ? warnings.map((w) => `- ${w}`).join('\n') : '无。')

await writeFile(path.join(GEN_DIR, 'coverage-status.md'), `${lines.join('\n')}\n`, 'utf8')

console.log(
  `法术覆盖：${manifest.length - counts.pending}/${manifest.length}（pending ${counts.pending} / generated ${counts.generated} / verified ${counts.verified} / excluded ${counts.excluded}）`
)
if (counts.pending > 0) console.log(`提示：${info.join('；')}`)
if (errors.length) {
  console.error(`\n✖ 错误 ${errors.length} 条：`)
  for (const e of errors) console.error(`  - ${e}`)
}
if (warnings.length) {
  console.warn(`\n⚠ 警告 ${warnings.length} 条：`)
  for (const w of warnings.slice(0, 30)) console.warn(`  - ${w}`)
  if (warnings.length > 30) console.warn(`  ... 其余见 docs/gen-spells/coverage-status.md`)
}
console.log(errors.length ? '\n✖ 法术覆盖率核对未通过' : '\n✔ 法术覆盖率核对通过')
process.exit(errors.length ? 1 : 0)
