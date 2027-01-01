/**
 * 生成并冻结 docs/gen/move-ids.json（name → id）与 docs/gen/manifest.json（971 条主数据）。
 * 规则：
 * - 既有 official 招式保留原 id（不因重新生成而改变）；
 * - 新招式用拼音 kebab-case（pinyin-pro），冲突时追加 -2/-3 并打印出来供人工消歧；
 * - move-ids.json 一旦存在，已有条目的 id 永不变更（只增不改）；
 * - manifest 已有条目的 batch/tier/status/notes 在重跑时保留。
 * 用法：node scripts/gen-move-ids.mjs
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pinyin } from 'pinyin-pro'
import { bundleAndImport } from './lib/bundle.mjs'

const ROOT = process.cwd()
const GEN_DIR = path.join(ROOT, 'docs', 'gen')
const IDS_FILE = path.join(GEN_DIR, 'move-ids.json')
const MANIFEST_FILE = path.join(GEN_DIR, 'manifest.json')
const PARSED_FILE = path.join(GEN_DIR, 'parsed.json')

const parsed = JSON.parse(await readFile(PARSED_FILE, 'utf8'))
const names = Object.keys(parsed.moves).sort()

const officialMod = await bundleAndImport(path.join(ROOT, 'src', 'packs', 'official', 'index.ts'))
const existingByName = new Map(officialMod.PROGRAMS.map((p) => [p.name, p.id]))

/** 把招式名转成拼音 kebab slug（保留纯 ASCII 字母数字） */
function pinyinSlug(name) {
  // 形如「DD 金勾臂（DD金勾臂）」的别名括注：括号内容与主名相同时只取主名
  const paren = name.match(/^(.+?)[（(](.+?)[）)]$/)
  let base = name
  if (paren) {
    const norm = (s) => s.replace(/\s+/g, '')
    if (norm(paren[1]) === norm(paren[2])) base = paren[1]
  }
  const arr = pinyin(base, { toneType: 'none', type: 'array' })
  const joined = arr
    .map((s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ''))
    .filter(Boolean)
    .join('-')
  return joined || 'move'
}

let ids = {}
let manifest = []
try {
  ids = JSON.parse(await readFile(IDS_FILE, 'utf8'))
  if (ids && typeof ids === 'object' && ids.ids) ids = ids.ids
} catch {
  ids = {}
}
try {
  const prev = JSON.parse(await readFile(MANIFEST_FILE, 'utf8'))
  manifest = Array.isArray(prev) ? prev : (prev.moves ?? [])
} catch {
  manifest = []
}
const prevByName = new Map(manifest.map((m) => [m.name, m]))
const usedSlugs = new Map()
for (const id of Object.values(ids)) {
  if (typeof id === 'string' && id.startsWith('official.')) usedSlugs.set(id.slice('official.'.length), true)
}

const collisions = []
const finalIds = {}
for (const name of names) {
  if (ids[name]) {
    finalIds[name] = ids[name]
    continue
  }
  if (existingByName.has(name)) {
    finalIds[name] = existingByName.get(name)
    continue
  }
  const base = pinyinSlug(name)
  let slug = base
  let n = 2
  while (usedSlugs.has(slug)) {
    slug = `${base}-${n++}`
    collisions.push(`${name} → official.${slug}`)
  }
  usedSlugs.set(slug, true)
  finalIds[name] = `official.${slug}`
}

await mkdir(GEN_DIR, { recursive: true })
await writeFile(IDS_FILE, `${JSON.stringify({ version: 1, count: Object.keys(finalIds).length, ids: finalIds }, null, 2)}\n`, 'utf8')

const nextManifest = []
let counts = { existing: 0, excluded: 0, pending: 0, other: 0 }
for (const name of names) {
  const mv = parsed.moves[name]
  const prev = prevByName.get(name)
  const isExisting = existingByName.has(name)
  const isDeprecated = String(mv.chapter ?? '').includes('已弃用')
  let entry
  if (prev) {
    entry = { ...prev, name, source: mv.file, chapter: mv.chapter, id: finalIds[name], existing: isExisting }
  } else if (isExisting) {
    entry = {
      name,
      source: mv.file,
      chapter: mv.chapter,
      id: finalIds[name],
      batch: 'existing',
      tier: null,
      status: 'verified',
      notes: '',
      existing: true
    }
  } else if (isDeprecated) {
    entry = {
      name,
      source: mv.file,
      chapter: mv.chapter,
      id: finalIds[name],
      batch: null,
      tier: 'L4',
      status: 'excluded',
      notes: '默认约定：已弃用招式不入包（见 docs/gen/CONVENTIONS.md）',
      existing: false
    }
  } else {
    entry = {
      name,
      source: mv.file,
      chapter: mv.chapter,
      id: finalIds[name],
      batch: null,
      tier: null,
      status: 'pending',
      notes: '',
      existing: false
    }
  }
  nextManifest.push(entry)
  if (entry.status === 'excluded') counts.excluded++
  else if (entry.status === 'pending') counts.pending++
  else if (entry.existing) counts.existing++
  else counts.other++
}
await writeFile(MANIFEST_FILE, `${JSON.stringify({ version: 1, count: nextManifest.length, moves: nextManifest }, null, 2)}\n`, 'utf8')

console.log(`✔ docs/gen/move-ids.json：${Object.keys(finalIds).length} 条映射（新增冲突 ${collisions.length} 条）`)
if (collisions.length) console.log(collisions.join('\n'))
console.log(
  `✔ docs/gen/manifest.json：共 ${nextManifest.length} 条（existing ${counts.existing} / excluded ${counts.excluded} / pending ${counts.pending} / other ${counts.other}）`
)
