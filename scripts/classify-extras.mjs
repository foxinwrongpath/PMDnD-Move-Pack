/**
 * 按规则特征重建《宝可梦特性与职业动作》难度分级（L1 / L2 / L3），
 * 写回 docs/gen-extras/manifest.json 并输出 docs/gen-extras/tier-report.md。
 *
 * 分级口径（解决此前机械“有威力→L1”误分）：
 *   L1 模板型：明确为主动施放（含 1 动作/附赠/反应 + 明确数值威力或治疗量，且不含复杂被动触发/状态机制）。
 *   L2 复合型：含触发钩子（受到攻击/命中/回合开始或结束/状态伤害/专注/持续回合/优势劣势/反伤/护盾/资源消耗）的自动化能力。
 *   L3 边界型：纯被动常驻规则、位移/障碍/光暗/视野、交涉/检定/制造/剧情类，以 hint/remind 为主。
 *
 * 用法：node scripts/classify-extras.mjs
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const ROOT = process.cwd()
const GEN_DIR = path.join(ROOT, 'docs', 'gen-extras')
const MANIFEST_FILE = path.join(GEN_DIR, 'manifest.json')
const PARSED_FILE = path.join(GEN_DIR, 'parsed.json')

const parsed = JSON.parse(await readFile(PARSED_FILE, 'utf8')).entries
const data = JSON.parse(await readFile(MANIFEST_FILE, 'utf8'))
const entries = data.entries ?? data

const PASSIVE_TRIGGER_RE =
  /受到.{0,6}(攻击|伤害)|攻击你|命中你|当你被|回合开始|回合结束|专注|持续|状态伤害|反伤|每回合|每轮|反应|触发|当.{0,12}(时|后)/
const COMBAT_NUM_RE =
  /(\d+)\s*威力|伤害修正|豁免|攻击掷骰|治疗|恢复.{0,8}HP|临时\s*HP|护盾|抗性|易伤|免疫|优势|劣势|灼伤|冻伤|中毒|麻痹|睡眠|困惑|畏缩|恍惚|束缚|倒地|减速|易怒|恐慌|魅惑/
const ACTIVE_CAST_RE = /使用\s*1\s*个?(动作|附赠动作|攻击动作|反应)|作为(一个)?(动作|附赠动作|反应)/
const VARIABLE_POWER_RE = /徒手攻击威力|等同于.{0,6}威力|XX\s*属性|自选属性|武器伤害/
const PURE_RULE_RE = /无实体|障碍物|移动力|困难地形|视野|光照|黑暗视觉|交涉|语言|辨识|制作|道具|工匠|农艺|休息|旅行|携带/

function classify(entry, src) {
  const body = String(src?.body ?? '')
  const powerField = String(src?.fields?.['威力'] ?? '')
  const text = `${powerField}\n${body}`

  const isAbility = entry.category === '宝可梦特性'
  const hasPowerNum = /\d+/.test(powerField) || /\d+\s*威力/.test(body)
  const hasVarPower = VARIABLE_POWER_RE.test(text)
  const hasTrigger = PASSIVE_TRIGGER_RE.test(body)
  const hasCombatNum = COMBAT_NUM_RE.test(text)
  const isActive = ACTIVE_CAST_RE.test(body) || (entry.ring !== null && entry.ring >= 0)
  const isPureRule = PURE_RULE_RE.test(body)

  // 宝可梦特性：默认是被动/触发，绝不轻易标 L1
  if (isAbility) {
    if (hasTrigger || hasCombatNum || hasPowerNum) return 'L2'
    return 'L3'
  }

  // 职业动作与特性：
  // 纯变量威力 / 复合触发 / 状态与专注 → L2
  if (hasVarPower || (hasTrigger && hasCombatNum)) return 'L2'
  // 明确主动动作 + 数值威力/治疗 + 无复杂触发/纯规则 → L1
  if (isActive && hasPowerNum && !hasTrigger && !isPureRule && !/流沙|区域|每回合|再次/.test(body)) {
    return 'L1'
  }
  // 其他带战斗数值、豁免、状态、触发的条目 → L2
  if (hasCombatNum || hasTrigger) return 'L2'
  // 余下纯叙事/规则/制造/移动类 → L3
  return 'L3'
}

const total = { L1: 0, L2: 0, L3: 0 }
const byFile = new Map()

for (const m of entries) {
  const key = `${m.category}::${m.name}`
  const tier = classify(m, parsed[key])
  m.tier = tier
  total[tier]++
  if (!byFile.has(m.file)) byFile.set(m.file, { L1: 0, L2: 0, L3: 0 })
  byFile.get(m.file)[tier]++
}

await writeFile(MANIFEST_FILE, `${JSON.stringify(data, null, 2)}\n`, 'utf8')

const lines = [
  '# 宝可梦特性与职业动作难度分级报告',
  '',
  '> 由 `node scripts/classify-extras.mjs` 生成；约定见 `docs/gen-extras/CONVENTIONS.md`。',
  '',
  '## 总览',
  '',
  `- 条目总数：${entries.length}`,
  `- L1 模板型：${total.L1}`,
  `- L2 复合型：${total.L2}`,
  `- L3 边界型：${total.L3}`,
  '',
  '## 按目标文件分布',
  '',
  '| 目标文件 | L1 | L2 | L3 | 合计 |',
  '| --- | --- | --- | --- | --- |'
]
for (const [f, t] of [...byFile.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  lines.push(`| \`${f}\` | ${t.L1} | ${t.L2} | ${t.L3} | ${t.L1 + t.L2 + t.L3} |`)
}
lines.push('')
lines.push('## L1 抽样（最多 30 条）')
lines.push(
  entries
    .filter((e) => e.tier === 'L1')
    .slice(0, 30)
    .map((e) => e.name)
    .join('、') || '无'
)
lines.push('')
lines.push('## L3 抽样（最多 30 条）')
lines.push(
  entries
    .filter((e) => e.tier === 'L3')
    .slice(0, 30)
    .map((e) => e.name)
    .join('、') || '无'
)

await writeFile(path.join(GEN_DIR, 'tier-report.md'), `${lines.join('\n')}\n`, 'utf8')
console.log(`✔ 分级完成：L1 ${total.L1} / L2 ${total.L2} / L3 ${total.L3}（共 ${entries.length}）`)
