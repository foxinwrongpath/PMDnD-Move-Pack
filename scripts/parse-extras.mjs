/**
 * 解析《宝可梦特性与职业动作》导出的 索引.json 与单条 md → docs/gen-extras/：
 *   - parsed.json（700 条完整快照，含正文）
 *   - extra-ids.json（冻结 ID 映射：official.ability.<slug> / official.class.<slug>）
 *   - manifest.json（700 条主数据，含 target file / classGroup / tier / status）
 *   - coverage-report.md（分类与文件归档统计）
 * 用法：node scripts/parse-extras.mjs [--src <目录>]
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pinyin } from 'pinyin-pro'

const DEFAULT_SRC = 'c:/Games/跑团/pmdnd/资料/规则与文档/宝可梦特性与职业动作md'
const ROOT = process.cwd()
const OUT_DIR = path.join(ROOT, 'docs', 'gen-extras')
const IDS_FILE = path.join(OUT_DIR, 'extra-ids.json')
const MANIFEST_FILE = path.join(OUT_DIR, 'manifest.json')

const CLASS_FILE_RULES = [
  { file: 'class-actions/artificer.ts', groups: new Set(['奇械师', '奇械师专业']) },
  { file: 'class-actions/warlock.ts', groups: new Set(['契术师', '契约宗主']) },
  { file: 'class-actions/monk.ts', groups: new Set(['武斗家', '武术范型']) },
  { file: 'class-actions/wizard.ts', groups: new Set(['法师', '奥术传承']) },
  { file: 'class-actions/sorcerer.ts', groups: new Set(['术士', '术法起源']) },
  { file: 'class-actions/barbarian.ts', groups: new Set(['狂战士', '原初道途']) },
  { file: 'class-actions/cleric-paladin.ts', groups: new Set(['牧师', '神圣领域', '圣武士', '神圣誓言']) },
  { file: 'class-actions/rogue-ranger.ts', groups: new Set(['游荡者', '游荡者范型', '游侠', '游侠范型']) },
  { file: 'class-actions/bard-fighter.ts', groups: new Set(['吟游诗人', '吟游诗人学院', '战士']) }
]

function targetFileFor(entry) {
  if (entry.category === '宝可梦特性') return 'abilities/abilities.ts'
  const found = CLASS_FILE_RULES.find((r) => r.groups.has(entry.class_group))
  return found ? found.file : 'class-actions/misc.ts'
}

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
  return joined || 'entry'
}

function extractBody(raw) {
  const text = raw.replace(/\r\n/g, '\n')
  const lines = text.split('\n')
  let bodyStart = 0
  for (let i = 0; i < lines.length; i++) {
    if (/^[-*]\s*\*\*.+?\*\*\s*[：:]/.test(lines[i])) {
      bodyStart = i + 1
    } else if (bodyStart > 0 && lines[i].trim() && !/^[-*]\s*\*\*/.test(lines[i])) {
      break
    }
  }
  return lines.slice(bodyStart).join('\n').trim()
}

const srcDir = argValue('--src') ?? DEFAULT_SRC
const idx = JSON.parse(await readFile(path.join(srcDir, '索引.json'), 'utf8'))
const entries = idx.entries ?? []

const parsed = {}
for (const e of entries) {
  let body = ''
  if (e.file) {
    const raw = await readFile(path.join(srcDir, e.file), 'utf8')
    body = extractBody(raw)
  }
  const key = `${e.category}::${e.name}`
  const ringRaw = e.fields?.['环位']
  const ringNum = ringRaw !== undefined && ringRaw !== '' ? Number(ringRaw) : null
  parsed[key] = {
    name: e.name,
    category: e.category,
    classTag: e.class_tag || '',
    classGroup: e.class_group || '',
    fields: e.fields ?? {},
    ring: Number.isFinite(ringNum) && ringNum >= 0 ? ringNum : null,
    file: e.file,
    targetFile: targetFileFor(e),
    body
  }
}

await mkdir(OUT_DIR, { recursive: true })
await writeFile(
  path.join(OUT_DIR, 'parsed.json'),
  `${JSON.stringify({ sourceDir: srcDir.replace(/\\/g, '/'), count: entries.length, entries: parsed }, null, 2)}\n`,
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
  prevManifest = Array.isArray(loaded) ? loaded : (loaded.entries ?? [])
} catch {
  prevManifest = []
}
const prevByKey = new Map(prevManifest.map((m) => [`${m.category}::${m.name}`, m]))

const usedIds = new Set(Object.values(prevIds))
const finalIds = {}
const collisions = []

for (const key of Object.keys(parsed).sort()) {
  if (prevIds[key]) {
    finalIds[key] = prevIds[key]
    continue
  }
  const item = parsed[key]
  const ns = item.category === '宝可梦特性' ? 'official.ability' : 'official.class'
  const base = `${ns}.${pinyinSlug(item.name)}`
  let id = base
  let n = 2
  while (usedIds.has(id)) {
    id = `${base}-${n++}`
    collisions.push(`${key} → ${id}`)
  }
  usedIds.add(id)
  finalIds[key] = id
}

await writeFile(
  IDS_FILE,
  `${JSON.stringify({ version: 1, count: Object.keys(finalIds).length, ids: finalIds }, null, 2)}\n`,
  'utf8'
)

const manifest = Object.keys(parsed)
  .sort()
  .map((key) => {
    const item = parsed[key]
    const prev = prevByKey.get(key)
    const hasPower = Boolean(item.fields?.['威力'])
    return {
      name: item.name,
      category: item.category,
      classTag: item.classTag,
      classGroup: item.classGroup,
      ring: item.ring,
      source: item.file,
      id: finalIds[key],
      file: item.targetFile,
      tier: prev?.tier ?? (hasPower ? 'L1' : 'L3'),
      status: prev?.status ?? 'pending',
      notes: prev?.notes ?? ''
    }
  })

await writeFile(
  MANIFEST_FILE,
  `${JSON.stringify({ version: 1, count: manifest.length, entries: manifest }, null, 2)}\n`,
  'utf8'
)

const byFile = new Map()
for (const m of manifest) byFile.set(m.file, (byFile.get(m.file) ?? 0) + 1)

const report = [
  '# 宝可梦特性与职业动作解析报告',
  '',
  `- 源目录：\`${srcDir.replace(/\\/g, '/')}\``,
  `- 条目总数：${manifest.length}`,
  `- ID 冲突自动消歧：${collisions.length}`,
  '',
  '## 目标文件分布',
  ...[...byFile.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([f, n]) => `- \`${f}\`：${n}`),
  ...(collisions.length ? ['', '## ID 冲突明细', ...collisions.map((c) => `- ${c}`)] : [])
]
await writeFile(path.join(OUT_DIR, 'coverage-report.md'), `${report.join('\n')}\n`, 'utf8')
console.log(`✔ 解析 ${manifest.length} 条 → docs/gen-extras/（冲突 ${collisions.length}）`)
