/**
 * 用 esbuild 把 TS 入口打包到 .tmp/*.mjs，再动态 import 得到模块命名空间。
 * build-packs.mjs / validate-packs.mjs 共用（让 .mjs 脚本能读取 .ts 招式源码）。
 */
import { build } from 'esbuild'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const TMP_DIR = path.join(process.cwd(), '.tmp')

/** @param {string} entryAbs TS 入口的绝对路径 */
export async function bundleAndImport(entryAbs) {
  await mkdir(TMP_DIR, { recursive: true })
  const rel = path.relative(process.cwd(), entryAbs).replace(/[^A-Za-z0-9]+/g, '_')
  const outfile = path.join(TMP_DIR, `${rel}.mjs`)
  await build({
    entryPoints: [entryAbs],
    outfile,
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node20',
    logLevel: 'silent'
  })
  return import(pathToFileURL(outfile).href)
}