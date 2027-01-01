/**
 * 覆盖率与元数据一致性核对：
 * - manifest 是否完整覆盖 parsed.json 的 971 个招式；
 * - 状态合法性（excluded 必须写明理由；generated/verified 必须能在包内找到对应 id 的招式）；
 * - id 全局唯一、program.name 与 manifest 一致；
 * - 已生成招式的 meta（环位/首环威力/属性/相性/PP 约定）与解析结果核对。
 * 用法：node scripts/coverage.mjs [--strict]
 *   --strict：用于收尾验收（仍有 pending 或 meta 不一致即失败）
 */
import { readdir } from 'node:fs/promises'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { bundleAndImport } from './lib/bundle.mjs'

const ROOT = process.cwd()
const GEN_DIR = path.join(ROOT, 'docs', 'gen')
const strict = process.argv.includes('--strict')

// 手册解析歧义的人工覆盖（key 为招式名）：解析器按正文抓到的属性与手册「类型」栏冲突时以人工裁定为准
const MANUAL_OVERRIDES = {
  阳春风暴: { elemType: '妖精' }
}

const parsed = JSON.parse(await readFile(path.join(GEN_DIR, 'parsed.json'), 'utf8'))
const manifestFile = JSON.parse(await readFile(path.join(GEN_DIR, 'manifest.json'), 'utf8'))
const manifest = manifestFile.moves ?? manifestFile

const errors = []
const warnings = []
const info = []
const err = (m) => errors.push(m)
const warn = (m) => warnings.push(m)

// 收集全部包内招式
const PACKS_DIR = path.join(ROOT, 'src', 'packs')
const dirs = (await readdir(PACKS_DIR, { withFileTypes: true }))
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort()
const programs = []
const seenProgramIds = new Map()
for (const dir of dirs) {
  const mod = await bundleAndImport(path.join(PACKS_DIR, dir, 'index.ts'))
  for (const p of mod.PROGRAMS ?? []) {
    programs.push({ ...p, __pack: dir })
    if (seenProgramIds.has(p.id)) err(`包间重复 id「${p.id}」（${seenProgramIds.get(p.id)} / ${dir}）`)
    else seenProgramIds.set(p.id, dir)
  }
}
const programsById = new Map(programs.map((p) => [p.id, p]))

// manifest 完整性
const manifestByName = new Map(manifest.map((m) => [m.name, m]))
const parsedNames = Object.keys(parsed.moves)
if (manifest.length !== parsedNames.length) {
  err(`manifest 条目数 ${manifest.length} 与 parsed 招式数 ${parsedNames.length} 不一致`)
}
if (manifest.length !== parsed.count) {
  err(`manifest 条目数 ${manifest.length} 与源目录文件数 ${parsed.count} 不一致`)
}
for (const name of parsedNames) {
  if (!manifestByName.has(name)) err(`manifest 缺少招式「${name}」`)
}
for (const m of manifest) {
  if (!parsed.moves[m.name]) err(`manifest 中的「${m.name}」不在 parsed.json 中`)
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
  // generated / verified
  if (!prog) {
    err(`「${m.name}」状态为 ${m.status}，但包内找不到 id ${m.id}`)
    continue
  }
  if (prog.name !== m.name) {
    err(`「${m.name}」的 program.name 为「${prog.name}」，与 manifest 不一致`)
  }
  const src = Object.assign({}, parsed.moves[m.name], MANUAL_OVERRIDES[m.name] || {})
  if (src) {
    const meta = prog.meta ?? {}
    const issues = []
    if (src.baseRing !== null && meta.ring !== src.baseRing) {
      issues.push(`ring ${meta.ring} ≠ 手册 ${src.baseRing}`)
    }
    if (src.basePower !== null && (meta.power ?? 0) !== src.basePower) {
      // 首环未直接给出威力、回退到首个威力值的条目不做强制比对
      if (!src.warnings.some((w) => w.includes('首环未直接给出威力'))) {
        issues.push(`power ${meta.power ?? 0} ≠ 手册 ${src.basePower}`)
      }
    }
    const elemAmbiguous = src.warnings.some((w) => w.includes('多组候选'))
    if (src.elemType && !elemAmbiguous && meta.elemType !== src.elemType) {
      issues.push(`elemType ${meta.elemType} ≠ 手册 ${src.elemType}`)
    }
    if (src.psType && !elemAmbiguous && meta.psType !== src.psType) {
      issues.push(`psType ${meta.psType} ≠ 手册 ${src.psType}`)
    }
    const expectedPP = (src.baseRing ?? meta.ring ?? 0) * 30
    if (!m.costPPCustom && (meta.costPP ?? 0) !== expectedPP) {
      issues.push(`costPP ${meta.costPP ?? 0} ≠ 约定 ${expectedPP}`)
    }
    if (issues.length) {
      const msg = `「${m.name}」meta 与手册不一致：${issues.join('；')}`
      metaMismatch.push(msg)
      warn(msg)
    }
  }
}

// official.* 包内招式必须都在 manifest 中登记（official.spell.* 由 coverage-spells.mjs、official.ability.* / official.class.* 由 coverage-extras.mjs 核对）
for (const p of programs) {
  const id = String(p.id)
  if (id.startsWith('official.spell.') || id.startsWith('official.ability.') || id.startsWith('official.class.')) continue
  if (id.startsWith('official.') && ![...seenIds.keys()].includes(p.id)) {
    err(`包内招式 ${p.id}（${p.name}）未在 manifest 中登记`)
  }
}

if (counts.pending > 0) info.push(`仍有 ${counts.pending} 个招式处于 pending`)
if (strict) {
  if (counts.pending > 0) err(`--strict：仍有 ${counts.pending} 个 pending 招式未生成`)
  for (const msg of metaMismatch) err(`--strict：${msg}`)
}

// ── 输出 ──
const lines = []
lines.push('# 覆盖率核对报告')
lines.push('')
lines.push(`- 手册招式总数：${parsed.count}`)
lines.push(`- manifest 条目：${manifest.length}`)
lines.push(
  `- 状态分布：pending ${counts.pending} / generated ${counts.generated} / verified ${counts.verified} / excluded ${counts.excluded}`
)
lines.push(`- 包内招式：${programs.length}（其中 official.*：${programs.filter((p) => String(p.id).startsWith('official.')).length}）`)
lines.push('')
lines.push('## 错误')
lines.push(errors.length ? errors.map((e) => `- ${e}`).join('\n') : '无。')
lines.push('')
lines.push('## 警告')
lines.push(warnings.length ? warnings.map((w) => `- ${w}`).join('\n') : '无。')

await writeFile(path.join(GEN_DIR, 'coverage-status.md'), `${lines.join('\n')}\n`, 'utf8')

console.log(
  `覆盖：${manifest.length - counts.pending}/${manifest.length}（pending ${counts.pending} / generated ${counts.generated} / verified ${counts.verified} / excluded ${counts.excluded}）`
)
if (counts.pending > 0) console.log(`提示：${info.join('；')}`)
if (errors.length) {
  console.error(`\n✖ 错误 ${errors.length} 条：`)
  for (const e of errors) console.error(`  - ${e}`)
}
if (warnings.length) {
  console.warn(`\n⚠ 警告 ${warnings.length} 条：`)
  for (const w of warnings.slice(0, 30)) console.warn(`  - ${w}`)
  if (warnings.length > 30) console.warn(`  ... 其余见 docs/gen/coverage-status.md`)
}
console.log(errors.length ? '\n✖ 覆盖率核对未通过' : '\n✔ 覆盖率核对通过')
process.exit(errors.length ? 1 : 0)
