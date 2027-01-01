/**
 * API 静态检查 CLI：对 src/packs 下全部包运行语义 lint（标识符白名单 + 字面量校验）。
 * 常被 validate-packs.mjs 内嵌调用；也可单独运行快速定位 API 误用：
 *   node scripts/check-move-api.mjs
 */
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { bundleAndImport } from './lib/bundle.mjs'

const ROOT = process.cwd()
const PACKS_DIR = path.join(ROOT, 'src', 'packs')
const { checkProgramApi } = await bundleAndImport(path.join(ROOT, 'src', 'api-lint.ts'))

let failed = false
const dirs = (await readdir(PACKS_DIR, { withFileTypes: true }))
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort()

for (const dir of dirs) {
  const mod = await bundleAndImport(path.join(PACKS_DIR, dir, 'index.ts'))
  console.log(`── ${dir}`)
  for (const p of mod.PROGRAMS ?? []) {
    const errs = checkProgramApi(p)
    if (errs.length) {
      failed = true
      for (const e of errs) console.error(`  ✖ [${p?.name ?? '?'}] ${e}`)
    }
  }
}

console.log(failed ? '\n✖ API 检查未通过' : '\n✔ API 检查通过')
process.exit(failed ? 1 : 0)
