/**
 * 构建全部招式包：
 * - src/packs/<包名>/index.ts     → dist/<fileName>.pmove-pack.json
 * - src/shared-functions/index.ts → dist/<fileName>.pfn.json
 * 每个包的 index.ts 必须导出 PACK_META（或 FN_SET_META）与 PROGRAMS（或 FUNCTIONS）。
 */
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { bundleAndImport } from './lib/bundle.mjs'

const ROOT = process.cwd()
const DIST = path.join(ROOT, 'dist')
const PACKS_DIR = path.join(ROOT, 'src', 'packs')

await mkdir(DIST, { recursive: true })

const usedFileNames = new Set()
function takeFileName(fileName, ext) {
  if (!fileName || !/^[a-z0-9][a-z0-9-]*$/.test(fileName)) {
    throw new Error(`fileName「${fileName}」不是合法的输出文件名（小写字母/数字/连字符）`)
  }
  const key = `${fileName}.${ext}`
  if (usedFileNames.has(key)) throw new Error(`输出文件名冲突：${key}`)
  usedFileNames.add(key)
  return key
}

let totalMoves = 0
for (const entry of await readdir(PACKS_DIR, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const mod = await bundleAndImport(path.join(PACKS_DIR, entry.name, 'index.ts'))
  const { PACK_META: meta, PROGRAMS: programs } = mod
  if (!meta || !Array.isArray(programs)) {
    throw new Error(`src/packs/${entry.name}/index.ts 必须导出 PACK_META 与 PROGRAMS`)
  }
  const file = takeFileName(meta.fileName, 'pmove-pack.json')
  const pack = {
    format: 'pmdnd-move-pack',
    version: 1,
    packName: meta.packName,
    packVersion: meta.packVersion,
    description: meta.description,
    programs
  }
  await writeFile(path.join(DIST, file), `${JSON.stringify(pack, null, 2)}\n`, 'utf8')
  totalMoves += programs.length
  console.log(`✔ dist/${file}（${meta.packName}，${programs.length} 个招式）`)
}

const fnMod = await bundleAndImport(path.join(ROOT, 'src', 'shared-functions', 'index.ts'))
const { FN_SET_META: fnMeta, FUNCTIONS: functions } = fnMod
if (!fnMeta || !Array.isArray(functions)) {
  throw new Error('src/shared-functions/index.ts 必须导出 FN_SET_META 与 FUNCTIONS')
}
const fnFile = takeFileName(fnMeta.fileName, 'pfn.json')
const fnPack = {
  format: 'pmdnd-move-functions',
  version: 1,
  setName: fnMeta.setName,
  setVersion: fnMeta.setVersion,
  description: fnMeta.description,
  functions
}
await writeFile(path.join(DIST, fnFile), `${JSON.stringify(fnPack, null, 2)}\n`, 'utf8')
console.log(`✔ dist/${fnFile}（${fnMeta.setName}，${functions.length} 个共享函数）`)

console.log(`\n构建完成：共 ${totalMoves} 个招式。`)