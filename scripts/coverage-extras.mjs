/**
 * 宝可梦特性与职业动作覆盖率与一致性核对：
 * - manifest / extra-ids / parsed 三者是否完整一致；
 * - 状态合法性（excluded 必须写明理由；generated/verified 必须能在包内找到对应 id）；
 * - id 与冻结映射一致且全局唯一；program.name 与 manifest 一致；
 * - 包内所有 official.ability.* / official.class.* 必须都在 manifest 中登记；
 * - 对有明确非负环位的条目核对 meta.ring（其余约定见 docs/gen-extras/CONVENTIONS.md）。
 * 用法：node scripts/coverage-extras.mjs [--strict]
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { bundleAndImport } from './lib/bundle.mjs'

const ROOT = process.cwd()
const GEN_DIR = path.join(ROOT, 'docs', 'gen-extras')
const strict = process.argv.includes('--strict')

const parsedFile = JSON.parse(await readFile(path.join(GEN_DIR, 'parsed.json'), 'utf8'))
const parsed = parsedFile.entries ?? parsedFile
const manifestFile = JSON.parse(await readFile(path.join(GEN_DIR, 'manifest.json'), 'utf8'))
const manifest = manifestFile.entries ?? manifestFile
const idsFile = JSON.parse(await readFile(path.join(GEN_DIR, 'extra-ids.json'), 'utf8'))
const extraIds = idsFile.ids ?? idsFile

const errors = []
const warnings = []
const err = (m) => errors.push(m)
const warn = (m) => warnings.push(m)

const officialMod = await bundleAndImport(path.join(ROOT, 'src', 'packs', 'official', 'index.ts'))
const programs = officialMod.PROGRAMS ?? []
const programsById = new Map(programs.map((p) => [p.id, p]))

const keyOf = (m) => `${m.category}::${m.name}`
const manifestByKey = new Map(manifest.map((m) => [keyOf(m), m]))
const parsedKeys = Object.keys(parsed)

if (manifest.length !== parsedKeys.length) {
  err(`manifest 条目数 ${manifest.length} 与 parsed 条目数 ${parsedKeys.length} 不一致`)
}
for (const k of parsedKeys) {
  if (!manifestByKey.has(k)) err(`manifest 缺少条目「${k}」`)
  if (!extraIds[k]) err(`extra-ids.json 缺少条目「${k}」的冻结 id`)
}
for (const m of manifest) {
  const k = keyOf(m)
  if (!parsed[k]) err(`manifest 中的「${k}」不在 parsed.json 中`)
  if (m.id && extraIds[k] && m.id !== extraIds[k]) {
    err(`「${k}」manifest id ${m.id} 与冻结映射 ${extraIds[k]} 不一致`)
  }
}

const VALID_STATUS = new Set(['pending', 'generated', 'verified', 'excluded'])
const seenIds = new Map()
const counts = { pending: 0, generated: 0, verified: 0, excluded: 0 }
const metaMismatch = []

for (const m of manifest) {
  const label = `${m.category}::${m.name}`
  if (!VALID_STATUS.has(m.status)) {
    err(`「${label}」状态无效：${m.status}`)
    continue
  }
  counts[m.status]++
  if (m.status === 'excluded' && !String(m.notes ?? '').trim()) {
    err(`「${label}」标记 excluded 但 notes 为空（必须写明理由）`)
  }
  if (!m.id) err(`「${label}」缺少 id`)
  if (seenIds.has(m.id)) err(`manifest 中 id 重复：「${m.id}」（${seenIds.get(m.id)} / ${label}）`)
  else seenIds.set(m.id, label)

  const prog = programsById.get(m.id)
  if (m.status === 'pending') {
    if (prog) warn(`「${label}」状态仍为 pending，但包内已存在 id ${m.id}`)
    continue
  }
  if (m.status === 'excluded') {
    if (prog) err(`「${label}」标记 excluded，但包内存在 id ${m.id}`)
    continue
  }
  if (!prog) {
    err(`「${label}」状态为 ${m.status}，但包内找不到 id ${m.id}`)
    continue
  }
  if (prog.name !== m.name) {
    err(`「${label}」的 program.name 为「${prog.name}」，与 manifest 不一致`)
  }
  const src = parsed[label]
  if (src && src.ring !== null && src.ring >= 0 && prog.meta?.ring !== src.ring) {
    const msg = `「${label}」meta.ring ${prog.meta?.ring} ≠ 源数据 ${src.ring}`
    metaMismatch.push(msg)
    warn(msg)
  }
}

for (const p of programs) {
  const id = String(p.id)
  if ((id.startsWith('official.ability.') || id.startsWith('official.class.')) && !seenIds.has(id)) {
    err(`包内特性/职业动作 ${id}（${p.name}）未在 manifest 中登记`)
  }
}

if (strict) {
  if (counts.pending > 0) err(`--strict：仍有 ${counts.pending} 个 pending 条目未生成`)
  for (const msg of metaMismatch) err(`--strict：${msg}`)
}

const lines = [
  '# 宝可梦特性与职业动作覆盖率核对报告',
  '',
  `- 源条目总数：${parsedKeys.length}`,
  `- manifest 条目：${manifest.length}`,
  `- 状态分布：pending ${counts.pending} / generated ${counts.generated} / verified ${counts.verified} / excluded ${counts.excluded}`,
  `- 包内 official.ability.* / official.class.*：${programs.filter((p) => String(p.id).startsWith('official.ability.') || String(p.id).startsWith('official.class.')).length}`,
  '',
  '## 错误',
  errors.length ? errors.map((e) => `- ${e}`).join('\n') : '无。',
  '',
  '## 警告',
  warnings.length ? warnings.map((w) => `- ${w}`).join('\n') : '无。'
]
await writeFile(path.join(GEN_DIR, 'coverage-status.md'), `${lines.join('\n')}\n`, 'utf8')

console.log(
  `覆盖：${manifest.length - counts.pending}/${manifest.length}（pending ${counts.pending} / generated ${counts.generated} / verified ${counts.verified} / excluded ${counts.excluded}）`
)
if (errors.length) {
  console.error(`\n✖ 错误 ${errors.length} 条：`)
  for (const e of errors.slice(0, 30)) console.error(`  - ${e}`)
}
if (warnings.length) {
  console.warn(`\n⚠ 警告 ${warnings.length} 条：`)
  for (const w of warnings.slice(0, 30)) console.warn(`  - ${w}`)
}
console.log(errors.length ? '\n✖ 覆盖率核对未通过' : '\n✔ 覆盖率核对通过')
process.exit(errors.length ? 1 : 0)
