/**
 * 重建规则书法术难度分级（L1 / L2 / L3），写回 docs/gen-spells/manifest.json 并输出分级报告。
 * 分级口径（与 docs/spell-batch-generation-plan.md 一致）：
 *   L1 模板型：单体/简单范围的直接伤害、治疗、护盾，纯数值可套模板。
 *   L2 复合型：状态、专注、区域、多段、条件分支、多轮触发等需要组合自动化。
 *   L3 边界型：预言/幻术/传送/创造/变形/复活/召唤/剧情与系统级效果，以 hint/remind 为主。
 * 用法：node scripts/classify-spells.mjs
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const ROOT = process.cwd()
const OUT_DIR = path.join(ROOT, 'docs', 'gen-spells')
const MANIFEST_FILE = path.join(OUT_DIR, 'manifest.json')

/** L1 模板型法术（直接伤害/治疗/护盾，数值与规则单一） */
const L1_NAMES = new Set([
  // 0 环
  '冷冻射线', '冻寒之触', '毒气喷溅', '火焰箭', '维生术',
  // 1 环
  '治愈真言', '疗伤术', '致伤术', '艾嘉西斯之铠', '虚假生命',
  // 2 环
  '马友夫强酸箭', '治疗祷言',
  // 3 环
  '火球术', '闪电束', '群体治愈真言', '回生术',
  // 4 环
  '冰风暴', '枯萎术',
  // 5 环
  '寒冰锥', '死者复活', '群体疗伤术', '箭雨咒唤术', '湮灭波',
  // 6 环
  '医疗术', '解离术', '死亡法阵', '重伤术'
])

/** L3 边界型法术（以 hint/remind 为主的叙事/系统/位面/创造/预言/幻术类） */
const L3_NAMES = new Set([
  // 0 环
  '交友术', '传讯术', '修复术', '光亮术', '奇术', '德鲁伊伎俩', '次级幻影', '法师之手', '舞光术', '魔法伎俩',
  // 1 环
  '侦测善恶', '侦测毒素', '侦测魔法', '净化食粮', '动物交谈', '化兽为友', '无声幻影', '易容术', '羽落术',
  '警报术', '谭森浮碟术', '迷幻手稿', '通晓语言', '造水术／枯水术', '鉴定术',
  // 2 环
  '不灭明焰', '侦测思想', '动植物定位术', '卜筮术', '寻找陷阱', '敲击术', '物件定位术', '秘法锁', '蛛行术',
  '行动无踪', '识破隐形', '诚实之域', '迷踪步', '魔嘴术', '魔绳术', '黑暗视觉', '涅斯图魔法灵光', '黑暗术',
  '浮空术', '暗示术', '注目术', '沉默术',
  // 3 环
  '假死术', '元素武器', '回避侦测', '巧言术', '植物交谈', '昼明术', '死者交谈', '气化形体', '水上行走',
  '水下呼吸', '短讯术', '移除诅咒', '造粮术', '闪现术', '鹰眼术', '高等幻影', '融身入石', '植物滋长',
  '活化死尸', '法术反制', '解除魔法', '守卫刻纹',
  // 4 环
  '任意门', '变形术', '塑石术', '幻景术', '放逐术', '李欧蒙秘藏箱', '欧提路克弹力法球', '生物定位术',
  '秘法眼', '行动自如', '预言术', '鬼斧神工', '魔邓肯私人密室', '操控水体', '信仰守卫',
  // 5 环
  '传送法阵', '伪装术', '假象术', '启蒙术', '圣居', '异界交涉', '异界誓缚', '托梦术', '拉瑞心灵联结',
  '指使术', '探知', '树跃术', '活化物件', '穿墙术', '篡改记忆', '通晓传奇', '通神术', '造物术', '问道自然',
  // 6 环
  '卓姆吉瞬间召唤', '唤起死灵', '回返真言', '地动术', '寻路术', '御风而行', '摄心目光', '木遁术',
  '法术无效结界', '真知术', '秘法门', '英雄盛宴（英雄宴）', '触发术', '铜墙铁壁', '预置幻术', '魔魂壶',
  '禁制术', '群体暗示术'
])

const data = JSON.parse(await readFile(MANIFEST_FILE, 'utf8'))
const spells = data.spells ?? data
const parsed = JSON.parse(await readFile(path.join(OUT_DIR, 'parsed.json'), 'utf8')).spells

const unknown = []
for (const m of spells) {
  if (L1_NAMES.has(m.name) && L3_NAMES.has(m.name)) unknown.push(`${m.name} 同时出现在 L1 与 L3`)
  if (!parsed[m.name]) unknown.push(`${m.name} 不在 parsed.json`)
  m.tier = L3_NAMES.has(m.name) ? 'L3' : L1_NAMES.has(m.name) ? 'L1' : 'L2'
}
if (unknown.length) {
  console.error('✖ 分级表异常：', unknown)
  process.exit(1)
}

await writeFile(MANIFEST_FILE, `${JSON.stringify(data, null, 2)}\n`, 'utf8')

// 报告
const rings = [...new Set(spells.map((s) => s.ring))].sort((a, b) => a - b)
const byRingTier = new Map()
for (const s of spells) {
  const key = s.ring
  if (!byRingTier.has(key)) byRingTier.set(key, { L1: 0, L2: 0, L3: 0 })
  byRingTier.get(key)[s.tier]++
}
const total = { L1: 0, L2: 0, L3: 0 }
for (const m of spells) total[m.tier]++

const lines = []
lines.push('# 法术难度分级报告')
lines.push('')
lines.push('> 由 `node scripts/classify-spells.mjs` 生成；口径见 `docs/spell-batch-generation-plan.md`。')
lines.push('')
lines.push('## 总览')
lines.push('')
lines.push(`- 法术总数：${spells.length}`)
lines.push(`- L1 模板型：${total.L1}`)
lines.push(`- L2 复合型：${total.L2}`)
lines.push(`- L3 边界型：${total.L3}`)
lines.push('')
lines.push('## 各环分布')
lines.push('')
lines.push('| 环位 | L1 | L2 | L3 | 合计 |')
lines.push('| --- | --- | --- | --- | --- |')
for (const r of rings) {
  const t = byRingTier.get(r)
  lines.push(`| ${r} 环 | ${t.L1} | ${t.L2} | ${t.L3} | ${t.L1 + t.L2 + t.L3} |`)
}
lines.push('')
for (const r of rings) {
  lines.push(`## ${r} 环`)
  lines.push('')
  for (const tier of ['L1', 'L2', 'L3']) {
    const list = spells.filter((s) => s.ring === r && s.tier === tier).map((s) => s.name)
    if (list.length) lines.push(`- **${tier}**（${list.length}）：${list.join('、')}`)
  }
  lines.push('')
}
await writeFile(path.join(OUT_DIR, 'tier-report.md'), `${lines.join('\n')}`, 'utf8')
console.log(`✔ 分级完成：L1 ${total.L1} / L2 ${total.L2} / L3 ${total.L3}（共 ${spells.length}）`)
