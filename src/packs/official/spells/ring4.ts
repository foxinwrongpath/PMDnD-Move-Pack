/**
 * PMDnD 官方包 · 法术表 4 环（ring4）
 */
import type { MoveProgram } from '../../../ir'
import { spell, st } from './kit'

export const SPELL_RING4_MOVES: MoveProgram[] = [
  spell({
    id: 'official.spell.ren-yi-men',
    name: '任意门',
    ring: 4,
    power: 120,
    elemType: '力场',
    psType: '特殊',
    desc: '4 环（咒法·超能力属性，1 动作，100m，立即，V）：传送至施法距离内任意可见/可描述地点，可带一名自愿且体型不大于你的生物；目的地被占据则传送失败并受 120 威力力场特殊状态伤害。',
    cast: `
hint("任意门：传送到 100m 内任意可见或可描述地点（随身物品不超负重），可带一名自愿且体型不大于你的生物（需触及）；若目的地被生物或物件占据，你与同行者受 120 威力力场特殊状态伤害且传送失败。")
`
  }),
  spell({
    id: 'official.spell.xin-yang-shou-wei',
    name: '信仰守卫',
    ring: 4,
    power: 125,
    elemType: '光耀',
    psType: '物理',
    desc: '4 环（咒法·光耀属性，1 动作，6m，8 小时，V）：6m 内创造大型幽灵守护者；敌人首次进入 2m 内或范围内开始回合时敏捷豁免失败受 125 威力光耀物理挥砍（特攻），成功 -2；攻击 4 次后消失；同时只能一个。',
    statuses: [st('信仰守卫', { lossOnTurn: 0, tags: ['增益'] })],
    vars: [{ key: '信仰守卫攻击次数', label: '剩余攻击次数', scope: 'caster', initial: 4, lifetime: 'encounter' }],
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "信仰守卫", radius: 2, center: centerPt, rounds: 4800, maxPerOwner: 1 })
vars.信仰守卫攻击次数 = 4
hint("信仰守卫：6m 内未被占据空间创造大型幽灵守护者（8 小时，同时只能 1 个）；敌人首次进入 2m 内或范围内开始回合时敏捷豁免，失败受 125 威力光耀物理挥砍（特攻/物防），成功 -2；共攻击 4 次后消失。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.code !== caster.code && zone.inZone(target, "信仰守卫") && vars.信仰守卫攻击次数 > 0) {
  const sv = save(target, "敏捷")
  damage(target, 125, { type: "光耀", aspect: "挥砍", attack: "特攻", def: "物防", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })
  vars.信仰守卫攻击次数 = vars.信仰守卫攻击次数 - 1
  if (vars.信仰守卫攻击次数 <= 0) {
    zone.remove("信仰守卫", { caster: caster.code })
    hint("信仰守卫：已攻击 4 次，守护者消失。")
  }
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.bing-feng-bao',
    name: '冰风暴',
    ring: 4,
    power: 145,
    elemType: '冰',
    psType: '物理',
    desc: '4 环（塑能·冰属性，1 动作，12m 受威胁，立即，V/S/M）：4m 半径 8m 高柱状区域冰雹；敏捷豁免失败受 145 威力冰物理钝击（物攻/特攻自选，升环每环 +10），成功 -2；区域困难地形 2 回合。',
    params: [{ key: '使用特攻', label: '使用特攻结算（否则物攻）', type: 'bool', default: false }],
    cast: `
const p = 145 + upcast * 10
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "冰风暴", radius: 4, center: centerPt, rounds: 2, maxPerOwner: 1 })
hint("冰风暴：12m 内指定点周围 4m 半径、8m 高柱状区域（困难地形 2 回合）；范围内生物敏捷豁免。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  const opts = { type: "冰", aspect: "钝击", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false }
  if (使用特攻) {
    opts.attack = "特攻"
    opts.def = "特防"
  } else {
    opts.attack = "物攻"
    opts.def = "物防"
  }
  damage(t, p, opts)
}
`
  }),
  spell({
    id: 'official.spell.jing-hua-ling-guang',
    name: '净化灵光',
    ring: 4,
    elemType: '水',
    desc: '4 环（防护·水属性，1 动作，自身 6m 半径，专注至多 10 分钟，V）：6m 灵光内友方免疫疾病、毒属性 +2 抗性，对抗目盲/耳聋/定身/被下毒及可复原状态豁免优势。',
    statuses: [st('净化灵光', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "净化灵光", 100, { source: caster.code })
hint("净化灵光：6m 灵光随你移动，持续至多 10 分钟；灵光内友方（含你）不陷入疾病状态、获毒属性 +2 抗性，对抗目盲/耳聋/定身/被下毒及可复原状态豁免具有优势。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "净化灵光" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.bian-xing-shu',
    name: '变形术',
    ring: 4,
    elemType: '一般',
    desc: '4 环（变化·一般属性，1 动作，12m，专注至多 1 小时，V/S）：将目标变为曾触摸过的宝可梦形态；非自愿魅力豁免；HP 归 0 或动作再豁免终止；保留职业心智与 PP；跨卡形态由 DM 处理。',
    cast: `
concentrate(caster)
hint("变形术：目标变为你曾触摸至少 1 小时的宝可梦形态（非自愿先魅力豁免；无法影响已变形或 HP 为 0 者）；目标种族/种族值/特性/HP 变为新形态，职业、心智、属性值、PP 保留；装备融入形态、失去武器增益等细节由 DM 手动处理；目标可用动作再魅力豁免终止，HP 降 0 也终止。")
`
  }),
  spell({
    id: 'official.spell.kun-huo-shu',
    name: '困惑术',
    ring: 4,
    elemType: '超能力',
    desc: '4 环（附魔·超能力属性，1 动作，12m，专注至多 1 分钟，V/S）：2m 半径球状区域（升环每环半径 +1m）智力豁免失败陷入混乱并停止反应；回合开始掷 d10 决定混乱行为。',
    cast: `
concentrate(caster)
hint("困惑术：12m 内指定点周围半径 " + (2 + upcast) + "m 球状区域（请选中区域生物）；智力豁免失败者陷入混乱且不能执行反应；其回合开始掷 d10 决定行为（1 随机方向全移动、2–6 不动、7–8 随机近战攻击、9–10 随机招式/法术）。")
for (const t of targets) {
  if (!save(t, "智力").ok) status(t, "混乱", 10, { source: caster.code })
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "困惑术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.su-shi-shu',
    name: '塑石术',
    ring: 4,
    elemType: '岩石',
    desc: '4 环（变化·岩石属性，1 动作，触及，立即，V/S）：将中型及以下石质物件或 1m 内岩块塑成任意形状（武器/雕像/通道/封门等），最多两条铰链一道闩。',
    cast: `
hint("塑石术：将触及的中型及以下石质物件或岩石（长宽高≤1m）塑成任意形状（武器、雕像、棺材、1m 内通道、封死石门等），最多两条铰链一道闩，无更复杂机械结构。")
`
  }),
  spell({
    id: 'official.spell.huan-jing-shu',
    name: '幻景术',
    ring: 4,
    elemType: '地面',
    desc: '4 环（幻术·地面属性，10 分钟/每回合 1 动作，60m，24 小时，V/S/M）：30m 立方区域自然地形在视听嗅上变为另一种地形；触觉不变，调查检定可看破。',
    cast: `
hint("幻景术：60m 内 30m³ 自然地形在视觉/听觉/嗅觉上变为另一种自然地形（如平原变沼泽、悬崖变缓坡），持续 24 小时；加工建筑/装备/生物外观不变；触觉不变，调查检定对抗法术 DC 可看破。")
remind("幻景术", "持续 24 小时。", { turns: 14400, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.qiang-po-shu',
    name: '强迫术',
    ring: 4,
    elemType: '妖精',
    desc: '4 环（附魔·妖精属性，1 动作，6m，专注至多 1 分钟，V/S）：若干可被魅惑生物感知豁免失败被魅惑；每回合附赠动作指定方向，目标下回合须全移动力向该方向移动（可移动前后动作再豁免）；不会走向明显致命危险。',
    statuses: [st('强迫术', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "魅惑", 10, { source: caster.code })
    status(t, "强迫术", 10, { source: caster.code })
    hint(t.name + "：被强迫术影响（视为受魅惑）；你每回合可用附赠动作指定方向，其下回合须以全部移动力向该方向移动，移动前后可动作再感知豁免，成功则终止。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "强迫术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.jing-ju-zhan',
    name: '惊惧斩',
    ring: 4,
    power: 75,
    elemType: '恶',
    psType: '物理',
    desc: '4 环（塑能·恶属性，1 附赠动作，自身，1 分钟，V）：下一次近战武器命中额外造成 75 威力恶物理挥砍（升环每环 +10）；目标感知豁免失败则恐慌攻击者、攻击 -1 劣势、检定劣势、不能反应 1 回合。',
    statuses: [st('惊惧斩', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
status(caster, "惊惧斩", 10, { source: caster.code })
hint("惊惧斩：持续 1 分钟内下一次近战武器攻击命中时额外造成 " + (75 + upcast * 10) + " 威力恶属性物理挥砍（不继承攻击动作 -1）；目标感知豁免失败则恐慌攻击者，其攻击掷骰 -1 劣势、所有技术检定劣势、不能执行反应，持续 1 回合（由 DM 手动结算）。")
`
  }),
  spell({
    id: 'official.spell.cao-kong-shui-ti',
    name: '操控水体',
    ring: 4,
    power: 50,
    elemType: '水',
    psType: '物理',
    desc: '4 环（变化·水属性，1 动作，60m，专注至多 10 分钟，V/S）：控制至多 20m³ 独立水体，每回合可动作切换或重复效应：上涨（4m 水位/4m 高波浪）、分水（沟壑）、转向（改水流方向）、漩涡（5m 内拉 2m，力量豁免失败受 50 威力水物理钝击并拖入）；成功半伤。',
    params: [{ key: '效应', label: '效应（上涨/分水/转向/漩涡）', type: 'string', default: '漩涡' }],
    cast: `
concentrate(caster)
status(caster, "操控水体", 100, { source: caster.code })
hint("操控水体：控制 20m³ 水体，持续至多 10 分钟；每回合可动作重复或切换效应：上涨（水位 +4m/4m 高波浪，巨大型及以下载具 25% 倾覆）、分水（形成沟壑与两侧水墙）、转向（指定水流方向）、漩涡（5m 内拉动 2m，力量豁免失败受 50 威力水物理钝击并拖入中心，成功半伤且不被拖入；运动检定可脱离；物件受 80 威力）。")
if (效应 === "漩涡") {
  for (const t of targets) {
    pull(t, 2)
    const sv = save(t, "力量")
    if (sv.ok) {
      damage(t, 25, { type: "水", aspect: "钝击", noAttackRoll: true, upcastBonus: false })
    } else {
      damage(t, 50, { type: "水", aspect: "钝击", noAttackRoll: true, upcastBonus: false })
      status(t, "漩涡拖拽", 10, { source: caster.code })
    }
  }
}
`,
    statuses: [st('操控水体', { lossOnTurn: 0, tags: ['增益'] }), st('漩涡拖拽', { lossOnTurn: 0, cannotMove: true, tags: ['负面'] })],
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  removeStatusBySource(caster, { caster: caster.code, move: "操控水体" })
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "操控水体" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.qin-bao-teng',
    name: '擒抱藤',
    ring: 4,
    elemType: '草',
    desc: '4 环（咒法·草属性，1 附赠动作，6m，专注至多 1 分钟，V/S）：6m 内空位召唤藤蔓，立即抽拉 6m 内一名生物：力量豁免失败被移动至多 4m（不出藤蔓 6m）并可选择使其束缚；可用附赠动作重复指向；目标可动作再豁免解除。',
    statuses: [st('擒抱藤', { lossOnTurn: 0, tags: ['增益'] }), st('藤蔓束缚', { lossOnTurn: 0, cannotMove: true, tags: ['负面'] })],
    params: [{ key: '束缚目标', label: '抽拉后使其束缚', type: 'bool', default: true }],
    cast: `
concentrate(caster)
status(caster, "擒抱藤", 10, { source: caster.code })
for (const t of targets) {
  if (!save(t, "力量").ok) {
    pull(t, 4)
    if (束缚目标) status(t, "藤蔓束缚", 10, { source: caster.code })
    hint(t.name + "：被藤蔓抽拉至多 4m（不超出藤蔓 6m）" + (束缚目标 ? "并陷入束缚" : "") + "；目标可用动作再力量豁免或队友协助解除；你每回合可用附赠动作再次指使。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  removeStatusBySource(caster, { caster: caster.code, move: "擒抱藤" })
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "擒抱藤" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.fang-zhu-shu',
    name: '放逐术',
    ring: 4,
    elemType: '一般',
    desc: '4 环（防护·一般属性，1 动作，12m，专注至多 1 分钟，V/S/M）：目标魅力豁免失败被放逐至无害半位面（失能）；每回合开始可再豁免返回；非本为面原住民则被逐回原位面。',
    statuses: [st('放逐术', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "魅力").ok) {
    status(t, "失能", 10, { source: caster.code })
    status(t, "放逐术", 10, { source: caster.code })
    hint(t.name + "：被放逐至半位面（失能）；其每回合开始可再魅力豁免返回；非本为面原住民会被逐回其家园位面（1 分钟后不回原地）。升环可多目标。")
  }
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("放逐术") && save(target, "魅力").ok) {
  removeStatusBySource(target, { caster: caster.code, move: "放逐术" })
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "放逐术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.li-ou-meng-mi-cang-xiang',
    name: '李欧蒙秘藏箱',
    ring: 4,
    elemType: '超能力',
    desc: '4 环（咒法·超能力属性，1 动作，触及，立即，V/S/M）：将 96L 箱子藏入反转位面，可用动作触碰微缩模型召回或送回；60 日后每日累计 5% 概率终止。',
    cast: `
hint("李欧蒙秘藏箱：将最多 96L 非活体物质的箱子藏入反转位面；动作触碰微缩模型可召回/送回；60 日后每日累计 5% 概率终止；再次施放/模型被毁/主动终止时箱子回到最近空位，若终止时仍在反转位面则不可挽回丢失。")
`
  }),
  spell({
    id: 'official.spell.ku-wei-shu',
    name: '枯萎术',
    ring: 4,
    power: 190,
    elemType: '黯蚀',
    psType: '特殊',
    desc: '4 环（死灵·黯蚀属性，1 动作，6m 受威胁，立即，V/S）：体质豁免失败受 190 威力黯蚀特殊（升环每环 +10），成功 -2；对构装/不死/迷宫幻影无效；植物类目标豁免劣势且攻击骰≥19；非魔法植物直接枯死。',
    cast: `
const p = 190 + upcast * 10
for (const t of targets) {
  const plant = t.hasType("草")
  const sv = save(t, "体质", { dis: plant ? 1 : 0 })
  damage(t, p, { type: "黯蚀", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
  if (plant) hint(t.name + "：植物/草属性目标豁免劣势且针对它的攻击掷骰至少 19（请手动处理）；非魔法植物直接枯死。")
}
hint("枯萎术：对构装生物、不死生物与迷宫幻影无效（请 DM 核对目标类型）。")
`
  }),
  spell({
    id: 'official.spell.ou-ti-lu-ke-tan-li-fa-qiu',
    name: '欧提路克弹力法球',
    ring: 4,
    elemType: '冰',
    desc: '4 环（塑能·冰属性，1 动作，6m，专注至多 1 分钟，V/S/M）：将大型及以下生物或物件封入力场球；非自愿敏捷豁免；球体无法被伤害，内外互不伤害；可推动滚动（2 倍移动力）；解离术可摧毁。',
    statuses: [st('弹力法球', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "敏捷").ok) {
    status(t, "弹力法球", 10, { source: caster.code })
    hint(t.name + "：被封入弹力法球（持续至多 1 分钟）；内外事物无法互相穿透或伤害；可动作推动球体以 2 倍移动力滚动；解离术可摧毁球体。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "欧提路克弹力法球" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.huo-qiang-shu',
    name: '火墙术',
    ring: 4,
    power: 145,
    elemType: '火',
    psType: '特殊',
    desc: '4 环（塑能·火属性，1 动作，12m 受威胁，专注至多 1 分钟，V/S）：直线（12m×4m）或环形（直径 4m）火墙；出现时敏捷豁免失败受 145 威力火特殊（升环每环两段各 +10），成功 -2；伤害侧 1.8m 内/穿墙/回合开始受 110 威力火特殊。',
    aim: { shape: 'line', range: 12, width: 1, side: 'enemy' },
    cast: `
const p = 145 + upcast * 10
const p2 = 110 + upcast * 10
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "火墙术", radius: 2, center: centerPt, rounds: 10, maxPerOwner: 1 })
concentrate(caster)
hint("火墙术：直线（长 12m 高 4m 厚 20cm）或环形（直径 4m 高 4m）火墙，持续至多 1 分钟；出现时区域内生物敏捷豁免（失败 " + p + " 威力火特殊，成功 -2）；伤害侧 1.8m 内或穿墙/回合开始受 " + p2 + " 威力火特殊（由回合处理器对区域内目标结算，请按所选伤害侧判断位置）；受威胁时攻击劣势。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  damage(t, p, { type: "火", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "火墙术")) {
  damage(target, 110 + upcast * 10, { type: "火", noAttackRoll: true, upcastBonus: false })
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("火墙术", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.huo-yan-hu-dun',
    name: '火焰护盾',
    ring: 4,
    power: 80,
    elemType: '火',
    psType: '特殊',
    desc: '4 环（塑能·火属性，1 动作，自身，1 小时，V/S）：温暖护盾（冰 +2 抗性，反伤 80 火特殊）或冻寒护盾（火 +2 抗性，反伤 80 冰特殊）；触及内生物完成攻击后受 80 威力对应属性伤害。',
    statuses: [st('火焰护盾', { lossOnTurn: 0, tags: ['增益'] })],
    params: [{ key: '护盾类型', label: '护盾类型（温暖护盾/冻寒护盾）', type: 'string', default: '温暖护盾' }],
    vars: [{ key: '火焰护盾属性', label: '护盾抗性与反伤属性', scope: 'caster', initial: '冰', lifetime: 'encounter' }],
    cast: `
const warm = 护盾类型 !== "冻寒护盾"
const resName = warm ? "冰" : "火"
const dmgType = warm ? "火" : "冰"
typeMdfMod(caster, resName, -2)
status(caster, "火焰护盾", 600)
vars.火焰护盾属性 = resName
hint("火焰护盾：获得「" + 护盾类型 + "」——对" + resName + "属性 +2 抗性，触及内生物完成攻击后受 80 威力" + dmgType + "属性特殊伤害；持续 1 小时，可动作解散。")
`,
    handlers: [
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code && target.hasStatus("火焰护盾") && attacker && distance(target, attacker) <= 1.5) {
  damage(attacker, 80, { type: vars.火焰护盾属性 === "冰" ? "火" : "冰", noAttackRoll: true, upcastBonus: false })
}
`,
      },
      {
        on: 'onStatusExpire',
        code: `
if (target.code === caster.code && statusName === "火焰护盾") typeMdfMod(target, vars.火焰护盾属性, 2)
`
      }
    ]
  }),
  spell({
    id: 'official.spell.sheng-ming-ling-guang',
    name: '生命灵光',
    ring: 4,
    elemType: '草',
    desc: '4 环（防护·草属性，1 动作，自身 6m 半径，专注至多 10 分钟，V）：6m 灵光内友方黯蚀 +2 抗性、不获 HP 上限减少；HP 为 0 的友方在灵光内开始回合时先恢复 1 HP。',
    statuses: [st('生命灵光', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "生命灵光", 100, { source: caster.code })
hint("生命灵光：6m 灵光随你移动，持续至多 10 分钟；灵光内友方获黯蚀 +2 抗性且无法获得 HP 上限减少；HP 为 0 的活体友方在灵光内开始回合时先恢复 1 HP（已由回合处理器自动治疗）。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if ((target.code === caster.code || isAlly(caster, target)) && target.hp <= 0 && distance(target, caster) <= 6) {
  heal(target, 1, {})
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "生命灵光" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.sheng-wu-ding-wei-shu',
    name: '生物定位术',
    ring: 4,
    elemType: '地面',
    desc: '4 环（预言·地面属性，1 动作，自身，专注至多 1 小时，V/S）：感知 200m 内熟悉生物或最近同类宝可梦的方位与移动方向；变形者与 2m 宽流水阻挡。',
    cast: `
concentrate(caster)
hint("生物定位术：专注至多 1 小时，感知 200m 内熟悉生物或最近同类宝可梦的方位与移动方向；目标处于变形状态或被 2m 宽流水阻挡时无法定位。")
`
  }),
  spell({
    id: 'official.spell.shi-fu-shu',
    name: '石肤术',
    ring: 4,
    elemType: '岩石',
    desc: '4 环（防护·岩石属性，1 动作，触及，专注至多 1 小时，V/S/M）：自愿生物物防变化等级变为 +70，且物防变化等级基准 +70。',
    statuses: [st('石肤术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "石肤术", 600, { source: caster.code })
  levelMod(t, "物防", 70)
  hint(t.name + "：物防 +70（请同时将物防变化等级设为 +70 并将基准 +70，由 DM 手动调整）。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) {
    if (c.hasStatus("石肤术")) {
      levelMod(c, "物防", -70)
      removeStatusBySource(c, { caster: caster.code, move: "石肤术" })
    }
  }
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.mi-fa-yan',
    name: '秘法眼',
    ring: 4,
    elemType: '超能力',
    desc: '4 环（预言·超能力属性，1 动作，6m，专注至多 1 小时，V/S）：创造隐形魔法眼（6m 普通/黑暗视觉），可用动作移动 6m，可穿 20cm 以上缝隙，不能进入另一位面。',
    cast: `
concentrate(caster)
hint("秘法眼：6m 内创造隐形魔法眼，持续至多 1 小时；具 6m 普通视觉与黑暗视觉，可观察任意方向；动作可令其移动 6m；可穿过任意方向直径≥20cm 的缝隙，不能进入另一位面；通过精神连接获得视觉信息。")
`
  }),
  spell({
    id: 'official.spell.ai-fa-hei-chu-shou',
    name: '艾伐黑触手',
    ring: 4,
    power: 90,
    elemType: '黯蚀',
    psType: '特殊',
    desc: '4 环（咒法·黯蚀属性，1 动作，12m 受威胁，专注至多 1 分钟，V/S）：4m³ 触手区域困难地形；进入/回合开始敏捷豁免失败受 90 威力黯蚀特殊钝击并束缚；已束缚者回合开始再受 90 威力伤害；可动作再豁免挣脱。',
    statuses: [st('触手束缚', { lossOnTurn: 0, cannotMove: true, tags: ['负面'] })],
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "艾伐黑触手", radius: 2, center: centerPt, rounds: 10, maxPerOwner: 1 })
concentrate(caster)
hint("艾伐黑触手：4m 立方区域困难地形，持续至多 1 分钟；生物进入或区域内开始回合时敏捷豁免失败受 90 威力黯蚀特殊钝击并被束缚；已束缚者回合开始再受 90 威力；目标可用动作力量豁免挣脱（已由回合处理器自动结算）。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "艾伐黑触手")) {
  if (target.hasStatus("触手束缚")) {
    damage(target, 90, { type: "黯蚀", aspect: "钝击", noAttackRoll: true, upcastBonus: false })
  } else if (!save(target, "敏捷").ok) {
    damage(target, 90, { type: "黯蚀", aspect: "钝击", noAttackRoll: true, upcastBonus: false })
    status(target, "触手束缚", 10, { source: caster.code })
  }
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  zone.remove("艾伐黑触手", { caster: caster.code })
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "艾伐黑触手" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.xing-dong-zi-ru',
    name: '行动自如',
    ring: 4,
    elemType: '飞行',
    desc: '4 环（防护·飞行属性，1 动作，触及，1 小时，V/S）：驱散移动力降低、麻痹/完全麻痹、定身、束缚；不受困难地形影响；可花 4m 移动力挣脱非魔法约束；免疫水下负面。',
    statuses: [st('行动自如', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  removeStatus(t, "麻痹")
  removeStatus(t, "完全麻痹")
  removeStatus(t, "定身")
  removeStatus(t, "束缚")
  removeStatus(t, "擒抱")
  status(t, "行动自如", 600, { source: caster.code })
  hint(t.name + "：移动不受困难地形影响、可花 4m 移动力挣脱非魔法约束、水中无负面；若被附加移动力降低/麻痹/失能/定身/束缚/擒抱可再豁免（成功免疫），持续 1 小时。")
}
`
  }),
  spell({
    id: 'official.spell.fang-si-jie-jie',
    name: '防死结界',
    ring: 4,
    elemType: '一般',
    desc: '4 环（防护·一般属性，1 动作，触及，8 小时，V/S）：目标第一次因攻击掷骰伤害降至 0 HP 时改为降至 1 HP（不昏迷）并结束法术；直接致死效应被取消。',
    statuses: [st('防死结界', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "防死结界", 4800, { source: caster.code })
  hint(t.name + "：获得防死结界 8 小时——第一次因攻击掷骰伤害 HP 降至 0 时改为降至 1 且不昏迷（已由 onDamageIncoming 自动触发并结束法术）；直接致死效应也会被取消（由 DM 处理）。")
}
`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.hasStatus("防死结界") && target.hp - amount <= 0) {
  hpFloor(1)
  removeStatus(target, "防死结界")
  hint(target.name + "：防死结界触发——HP 降至 1 且不昏迷，法术结束。")
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.yu-yan-shu',
    name: '预言术',
    ring: 4,
    elemType: '超能力',
    desc: '4 环（预言·超能力属性仪式，1 动作，自身，立即，V/S/M）：向神祇提问与 7 日内某目标/事件相关的问题，获真实答复；重复施放可能随机。',
    cast: `
hint("预言术：就 7 日内某特定目标/事件/活动提问一个，获得真实但可能隐晦的答复（短语/短诗/预兆）；同一长休间每多施放一次，随机结果概率累计 +25%。")
`
  }),
  spell({
    id: 'official.spell.gao-deng-yin-xing-shu',
    name: '高等隐形术',
    ring: 4,
    elemType: '幽灵',
    desc: '4 环（幻术·幽灵属性，1 动作，触及，专注至多 1 分钟，V/S）：目标隐形；攻击或施法时施法者进行 DC 10+环位 的施法属性检定，成功则保持隐形，失败解除；可动作/附赠动作再检定恢复。',
    statuses: [st('高等隐形术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "高等隐形术", 10, { source: caster.code })
  hint(t.name + "：隐形持续至专注结束；其攻击或施法时需进行 DC 10+环位的施法属性检定，成功保持隐形、失败解除；专注期间可用动作或附赠动作再检定恢复隐形。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "高等隐形术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.gui-fu-shen-gong',
    name: '鬼斧神工',
    ring: 4,
    elemType: '钢',
    desc: '4 环（变化·钢属性，10 分钟，24m，立即，V/S）：将原材料转化为成品（大型或更小，至多 2m³；金属/石料至多中型 1m³）；生物与魔法物品不可用。',
    cast: `
hint("鬼斧神工：将 24m 内可见原材料转化为同材质成品（大型或更小至多 2m³；金属/矿石至多中型 1m³；质量与原材料相同）；生物与魔法物品不可作为原料或成品；高工艺物品需对应工匠能力。")
`
  }),
  spell({
    id: 'official.spell.mei-ying-sha-shou',
    name: '魅影杀手',
    ring: 4,
    power: 110,
    elemType: '恶',
    psType: '特殊',
    desc: '4 环（幻术·恶属性，1 动作，12m 受威胁，专注至多 1 分钟，V/S）：感知豁免失败受 110 威力恶特殊（升环每环 +10）并恐慌；每回合开始感知豁免失败再受同威力伤害，成功结束恐慌；专注期间可动作换目标。',
    statuses: [st('魅影杀手', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
concentrate(caster)
const p = 110 + upcast * 10
for (const t of targets) {
  if (!save(t, "感知").ok) {
    damage(t, p, { type: "恶", noAttackRoll: true, upcastBonus: false })
    status(t, "恐慌", 10, { source: caster.code })
    status(t, "魅影杀手", 10, { source: caster.code })
    hint(t.name + "：受魅影杀手折磨——每回合开始感知豁免失败再受 " + p + " 威力恶特殊伤害，成功则结束恐慌（由回合处理器结算）；专注期间可动作更换目标（不耗 PP）。")
  }
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("魅影杀手")) {
  if (!save(target, "感知").ok) {
    damage(target, 110 + upcast * 10, { type: "恶", noAttackRoll: true, upcastBonus: false })
  } else {
    removeStatusBySource(target, { caster: caster.code, move: "魅影杀手" })
    hint(target.name + "：魅影杀手 感知豁免成功，恐慌结束。")
  }
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "魅影杀手" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.mo-deng-ken-si-ren-mi-shi',
    name: '魔邓肯私人密室',
    ring: 4,
    elemType: '钢',
    desc: '4 环（防护·钢属性，10 分钟/每回合 1 动作，24m，24 小时，V/S/M）：防护至多 20m³ 区域，可选声音/视线/预言/传送/位面封锁；升环每环边长 +20m；连续 365 天可永久。',
    cast: `
hint("魔邓肯私人密室：24m 内防护至多 " + (20 + upcast * 20) + "m 立方区域 24 小时；可从声音隔绝、视线遮挡、阻断预言传感器与目标、禁止传送进出、封锁位面旅行中任选若干；同一位置连续 365 天可永久。")
remind("魔邓肯私人密室", "持续 24 小时。", { turns: 14400, unit: 'round' })
`
  })
]
