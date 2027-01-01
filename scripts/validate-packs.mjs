/**
 * 校验全部招式包与共享函数集（规范第五节 CI 必查项）：
 * - 包元信息：packName / packVersion（semver）/ fileName / idPrefix；
 * - 每个招式通过 validateProgram()：字段完整性 + 脚本语法与 Acorn AST 沙箱检查；
 * - 无重复 id；id 使用本包命名空间前缀；重复 name 记警告；
 * - 自定义状态不与内置状态重名（validateProgram 内含）；
 * - 共享函数名 / 参数名 / 代码检查。
 * 有错误时退出码 1，仅警告时退出码 0。
 */
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { bundleAndImport } from './lib/bundle.mjs'

const ROOT = process.cwd()
const SEMVER_RE = /^\d+\.\d+\.\d+$/
const FILENAME_RE = /^[a-z0-9][a-z0-9-]*$/
const PREFIX_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*$/

let failed = false
const err = (msg) => {
  console.error(`  ✖ ${msg}`)
  failed = true
}
const warn = (msg) => console.warn(`  ⚠ ${msg}`)

const { validateProgram } = await bundleAndImport(path.join(ROOT, 'src', 'validate.ts'))
const { validateSharedFunctions } = await bundleAndImport(path.join(ROOT, 'src', 'validate-fns.ts'))
const { checkProgramApi } = await bundleAndImport(path.join(ROOT, 'src', 'api-lint.ts'))

const globalIds = new Map()
const fileNames = new Set()

// ── 招式包 ──
const packsDir = path.join(ROOT, 'src', 'packs')
const dirs = (await readdir(packsDir, { withFileTypes: true }))
  .filter((d) => d.isDirectory())
  .map((d) => d.name)

for (const dir of dirs) {
  const mod = await bundleAndImport(path.join(packsDir, dir, 'index.ts'))
  const { PACK_META: meta, PROGRAMS: programs } = mod
  console.log(`── ${dir}`)
  if (!meta || !Array.isArray(programs)) {
    err('index.ts 必须导出 PACK_META 与 PROGRAMS')
    continue
  }
  if (!meta.packName || !String(meta.packName).trim()) err('packName 为空')
  if (!SEMVER_RE.test(String(meta.packVersion ?? ''))) {
    err(`packVersion「${meta.packVersion}」应为语义化版本号（如 1.0.0）`)
  }
  if (!FILENAME_RE.test(String(meta.fileName ?? ''))) {
    err(`fileName「${meta.fileName}」不合法（小写字母/数字/连字符）`)
  } else if (fileNames.has(meta.fileName)) {
    err(`fileName「${meta.fileName}」与其他包冲突`)
  }
  fileNames.add(meta.fileName)
  if (!PREFIX_RE.test(String(meta.idPrefix ?? ''))) err(`idPrefix「${meta.idPrefix}」不合法`)
  if (programs.length === 0) err('包中没有招式')

  const seenIds = new Map()
  const seenNames = new Map()
  for (const p of programs) {
    const label = p?.name ?? '?'
    for (const e of validateProgram(p)) err(`[${label}] ${e}`)
    for (const e of checkProgramApi(p)) err(`[${label}][API] ${e}`)
    const prefixOk = typeof p.id == 'string' && PREFIX_RE.test(String(meta.idPrefix ?? '')) && p.id.startsWith(`${meta.idPrefix}.`)
    if (!prefixOk) err(`[${label}] id「${p.id}」未使用本包前缀「${meta.idPrefix}.」`)
    if (seenIds.has(p.id)) err(`[${label}] id 重复：${p.id}`)
    else seenIds.set(p.id, label)
    if (globalIds.has(p.id)) {
      warn(`id「${p.id}」也出现在包 ${globalIds.get(p.id)}（本包：${dir}）`)
    } else {
      globalIds.set(p.id, dir)
    }
    if (seenNames.has(p.name)) warn(`name「${p.name}」同包重复（${seenNames.get(p.name)} / ${label}）`)
    else seenNames.set(p.name, label)
  }
  console.log(`  ${programs.length} 个招式，${seenIds.size} 个唯一 id`)
}

// ── 共享函数集 ──
const fnMod = await bundleAndImport(path.join(ROOT, 'src', 'shared-functions', 'index.ts'))
const { FN_SET_META: fnMeta, FUNCTIONS: functions } = fnMod
console.log('── shared-functions')
if (!fnMeta || !Array.isArray(functions)) {
  err('index.ts 必须导出 FN_SET_META 与 FUNCTIONS')
} else {
  if (!fnMeta.setName || !String(fnMeta.setName).trim()) err('setName 为空')
  if (!SEMVER_RE.test(String(fnMeta.setVersion ?? ''))) {
    err(`setVersion「${fnMeta.setVersion}」应为语义化版本号`)
  }
  if (!FILENAME_RE.test(String(fnMeta.fileName ?? ''))) {
    err(`fileName「${fnMeta.fileName}」不合法（小写字母/数字/连字符）`)
  } else if (fileNames.has(fnMeta.fileName)) {
    err(`fileName「${fnMeta.fileName}」与招式包冲突`)
  }
  fileNames.add(fnMeta.fileName)
  for (const e of validateSharedFunctions(functions)) err(e)
  console.log(`  ${functions.length} 个共享函数`)
}

console.log(failed ? '\n✖ 校验未通过' : '\n✔ 全部校验通过')
process.exit(failed ? 1 : 0)