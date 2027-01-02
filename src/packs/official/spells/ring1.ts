/**
 * PMDnD 官方包 · 法术表 1 环（ring1）
 */
import type { MoveProgram } from '../../../ir'
import { spell, st } from './kit'

export const SPELL_RING1_MOVES: MoveProgram[] = [
  spell({
    id: 'official.spell.qi-cai-pen-she',
    name: '七彩喷射',
    ring: 1,
    elemType: '一般',
    desc: '1 环（幻术·一般属性，1 动作，自身 3m 锥状，V/S，1 轮）：6d10（升环每环 +2d10）掷骰×10 为 HP 总量，按剩余 HP 由低到高使目标目盲 1 回合。',
    cast: `
const pool0 = dice("6d10") * 10 + upcast * dice("2d10") * 10
let pool = pool0
hint("七彩喷射：3m 锥状范围内生物按剩余 HP 由低到高结算（请从低 HP 目标开始依次选中）；忽略昏迷与不能视物者。本次 HP 总量 " + pool0 + "。")
for (const t of targets) {
  if (t.hp <= pool) {
    status(t, "目盲", 1)
    pool = pool - t.hp
  } else {
    hint(t.name + "：剩余 HP " + t.hp + " 超过余量 " + pool + "，不受影响。")
  }
}
`
  }),
  spell({
    id: 'official.spell.bu-xie-di-yu',
    name: '不谐低语',
    ring: 1,
    power: 90,
    elemType: '超能力',
    psType: '特殊',
    desc: '1 环（附魔·恶属性，1 动作，12m 受威胁，V）：目标感知豁免失败受 90 威力超能力特殊伤害并用反应远离；成功伤害 -2；耳聋目标自动豁免成功。',
    cast: `
for (const t of targets) {
  if (t.hasStatus("耳聋")) {
    hint(t.name + " 耳聋：不谐低语自动豁免成功。")
    continue
  }
  const sv = save(t, "感知")
  if (sv.ok) {
    damage(t, 90, { type: "超能力", modifier: -2, noAttackRoll: true })
  } else {
    damage(t, 90, { type: "超能力", noAttackRoll: true })
    hint(t.name + "：豁免失败，立即用反应朝远离你的方向移动其移动力允许的距离（不会进入明显危险区域）。")
  }
}
`
  }),
  spell({
    id: 'official.spell.yun-wu-shu',
    name: '云雾术',
    ring: 1,
    elemType: '水',
    desc: '1 环（咒法·水属性，1 动作，12m，专注至多 1 小时，V/S）：以一点为中心创造半径 4m 球状浓雾，重度遮蔽，可被 4 级及以上风力吹散。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "云雾术", radius: 4, center: centerPt, rounds: 600, maxPerOwner: 1 })
concentrate(caster)
hint("云雾术：半径 4m 球状浓雾（重度遮蔽）；可被和风或更强风力（至少 4 级，20 km/h）吹散。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) zone.remove("云雾术", { caster: caster.code })
`
      }
    ]
  }),
  spell({
    id: 'official.spell.zhen-ce-shan-e',
    name: '侦测善恶',
    ring: 1,
    elemType: '光耀',
    desc: '1 环（预言·光耀属性，1 动作，自身，专注至多 10 分钟，V/S）：感知 6m 内异怪/天界/元素/精类/邪魔/不死/迷宫幻影与祝圣/亵渎地点。',
    cast: `
concentrate(caster)
hint("侦测善恶：持续期间感知身边 6m 内的异怪、天界、元素、精类、邪魔、不死或迷宫幻影及其位置，并知晓 6m 内物件/地点是否被祝福或亵渎；可被 20cm 石质、2cm 金属、0.5mm 铅、60cm 木质/泥质阻挡。")
`
  }),
  spell({
    id: 'official.spell.zhen-ce-du-su',
    name: '侦测毒素',
    ring: 1,
    elemType: '草',
    desc: '1 环（预言·草属性仪式，1 动作，自身，专注至多 10 分钟，V/S）：感测并定位 6m 内毒素、有毒生物与疾病及其类别。',
    cast: `
concentrate(caster)
hint("侦测毒素：持续期间感测并定位 6m 内的毒素、有毒生物（含毒属性宝可梦）与疾病，并可判断类别；可被 20cm 石质、2cm 金属、0.5mm 铅、60cm 木质/泥质阻挡。")
`
  }),
  spell({
    id: 'official.spell.zhen-ce-mo-fa',
    name: '侦测魔法',
    ring: 1,
    elemType: '超能力',
    desc: '1 环（预言·超能力属性仪式，1 动作，自身，专注至多 10 分钟，V/S）：感测 6m 内魔法，并可用动作看到可见生物/物件灵光及所属学派与属性。',
    cast: `
concentrate(caster)
hint("侦测魔法：持续期间感测 6m 内魔法；可用动作观察可见生物或物件周围的灵光，分辨其魔法学派与法术属性；可被 20cm 石质、2cm 金属、0.5mm 铅、60cm 木质/泥质阻挡。")
`
  }),
  spell({
    id: 'official.spell.bing-ren',
    name: '冰刃',
    ring: 1,
    power: 40,
    elemType: '冰',
    psType: '物理',
    desc: '1 环（咒法·冰属性，1 动作，12m 受威胁，S）：远程攻击命中 40 威力冰物理穿刺（特攻）；无论命中与否，目标与爆裂处周围 1.5m 生物敏捷豁免失败受 50 威力同属性伤害（升环每环两部分各 +5）。',
    cast: `
const p = 40 + upcast * 5
const splash = 50 + upcast * 5
hint("冰刃：列表第一个为目标（承受攻击）；随后目标及爆裂处周围 1.5m 内每个生物（请一并选中）进行敏捷豁免。")
for (let i = 0; i < targets.length; i++) {
  const t = targets[i]
  if (i === 0) {
    damage(t, p, { type: "冰", aspect: "穿刺", attack: "特攻", def: "物防", upcastBonus: false })
  }
  if (!save(t, "敏捷").ok) {
    damage(t, splash, { type: "冰", aspect: "穿刺", attack: "特攻", def: "物防", noAttackRoll: true, upcastBonus: false })
  }
}
`
  }),
  spell({
    id: 'official.spell.jing-hua-shi-liang',
    name: '净化食粮',
    ring: 1,
    elemType: '草',
    desc: '1 环（变化·草属性仪式，1 动作，2m，V/S，立即）：净化半径 1m 内的非魔法饮食品并驱除毒素与疾病。',
    cast: `
hint("净化食粮：净化 2m 内指定点周围半径 1m 球状区域内的非魔法饮食品，驱除其所有毒素和疾病。")
`
  }),
  spell({
    id: 'official.spell.dong-wu-jiao-tan',
    name: '动物交谈',
    ring: 1,
    elemType: '超能力',
    desc: '1 环（预言·超能力属性仪式，1 动作，自身，10 分钟，V/S）：理解并与野兽、迷宫幻影及无高级语言的宝可梦沟通。',
    cast: `
hint("动物交谈：持续 10 分钟，可理解并与智力≤4 的野兽、迷宫幻影及未掌握高级语言的宝可梦沟通；其认知有限，但至少能提供周围地域与怪物情报；说服其帮忙需 DM 裁定的游说检定。")
remind("动物交谈", "持续 10 分钟。", { turns: 10, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.hua-shou-wei-you',
    name: '化兽为友',
    ring: 1,
    elemType: '妖精',
    desc: '1 环（附魔·妖精属性，1 动作，6m，24 小时，V/S/M）：感知豁免失败的野兽被你魅惑；智力≥5 自动失败；你或同伴伤害目标时终止。',
    statuses: [st('化兽为友', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  const sv = save(t, "感知")
  if (sv.ok) continue
  status(t, "化兽为友", 600, { source: caster.code })
  hint(t.name + "：被魅惑 24 小时；若其智力≥5 则法术本应直接失败、若你或同伴对其造成伤害则法术终止（由 DM 核对）。")
}
`
  }),
  spell({
    id: 'official.spell.ming-ling-shu',
    name: '命令术',
    ring: 1,
    elemType: '超能力',
    desc: '1 环（附魔·超能力属性，1 动作，6m，1 轮，V）：目标感知豁免失败后在其下回合服从一个单词命令（过来/放下/走开/趴下/立定）；无法听懂或不死/迷宫幻影无效。',
    params: [{ key: '命令', label: '命令词（过来/放下/走开/趴下/立定）', type: 'string', default: '立定' }],
    cast: `
for (const t of targets) {
  if (save(t, "感知").ok) continue
  hint(t.name + "：下回合须服从命令「" + 命令 + "」（由 DM 执行移动/放下武器/远离/立定等）。")
  if (命令 === "趴下") status(t, "倒地", 1)
}
`
  }),
  spell({
    id: 'official.spell.ha-da-zhi-bi',
    name: '哈达之臂',
    ring: 1,
    power: 105,
    elemType: '黯蚀',
    psType: '物理',
    desc: '1 环（咒法·黯蚀属性，1 动作，自身 2m 半径，V/S）：除你外 2m 内生物力量豁免失败受 105 威力黯蚀物理钝击且 1 回合无法反应；成功伤害 -2（升环每环 +10）。',
    statuses: [st('哈达之臂·禁反', { lossOnTurn: 1, tags: ['禁反'] })],
    cast: `
const p = 105 + upcast * 10
hint("哈达之臂：2m 半径内除你之外的所有生物（请全部选中）。")
for (const t of targets) {
  if (t.code === caster.code) continue
  const sv = save(t, "力量")
  damage(t, p, { type: "黯蚀", aspect: "钝击", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
  if (!sv.ok) status(t, "哈达之臂·禁反", 1)
}
`
  }),
  spell({
    id: 'official.spell.ta-sha-kuang-xiao-shu',
    name: '塔莎狂笑术',
    ring: 1,
    elemType: '妖精',
    desc: '1 环（附魔·妖精属性，1 动作，6m，专注至多 1 分钟，V/S）：感知豁免失败则倒地、失能且无法起立；智力≤4 无效；每回合开始或受伤可再豁免（受伤时优势），成功终止。',
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "倒地", 10)
    status(t, "失能", 10)
    hint(t.name + "：倒地并失能（无法起立），每回合开始或受到伤害时可再感知豁免（受伤时优势），成功则专注终止（由 DM 手动处理再豁免）。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "塔莎狂笑术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.da-bu-ben-xing',
    name: '大步奔行',
    ring: 1,
    elemType: '飞行',
    desc: '1 环（变化·飞行属性，1 动作，触及，1 小时，V/S）：目标移动力 +2m；升环每翻倍多指定一个目标。',
    statuses: [st('大步奔行', { lossOnTurn: 0, movMdf: 2, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "大步奔行", 600, { source: caster.code })
}
hint("大步奔行：目标移动力 +2m，持续 1 小时；升环每翻倍可多指定一个目标。")
`
  }),
  spell({
    id: 'official.spell.yao-huo-shu',
    name: '妖火术',
    ring: 1,
    elemType: '妖精',
    desc: '1 环（塑能·妖精属性，1 动作，12m，专注至多 1 分钟，V）：4m 半径区域内敏捷豁免失败者被光包覆：无法受益隐形，且任何能看见者对其攻击获得优势。',
    statuses: [st('妖火', { lossOnTurn: 0, underAttackMdf: 2, tags: ['负面'] })],
    cast: `
concentrate(caster)
hint("妖火术：12m 内指定点周围 4m 半径区域内所有物件与生物（请选中目标）。")
for (const t of targets) {
  if (!save(t, "敏捷").ok) {
    status(t, "妖火", 10, { source: caster.code })
    removeStatus(t, "隐形")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "妖火术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.wu-shu-jian',
    name: '巫术箭',
    ring: 1,
    power: 80,
    elemType: '电',
    psType: '特殊',
    desc: '1 环（塑能·电属性，1 动作，6m 受威胁，专注至多 1 分钟，V/S）：远程攻击命中造成 80 威力电特殊伤害；后续每回合可用动作（不耗 PP）再造成同威力伤害；升环每环两种伤害各 +10。',
    statuses: [st('巫术箭', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
const p = 80 + upcast * 10
concentrate(caster)
for (const t of targets) {
  const r = damage(t, p, { type: "电", upcastBonus: false })
  if (r.hit) {
    status(t, "巫术箭", 10, { source: caster.code })
    hint(t.name + "：巫术箭命中；专注期间你每回合可用动作（不耗 PP）对其造成 " + p + " 威力电属性特殊伤害（受威胁时劣势）；若你执行其他动作或目标离开施法距离/全身掩护则法术终止。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "巫术箭" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.bi-hu-shu',
    name: '庇护术',
    ring: 1,
    elemType: '光耀',
    desc: '1 环（防护·光耀属性，1 附赠动作，6m，1 分钟，V/S）：任何攻击或伤害性法术针对受保护者前需感知豁免，失败则须改选目标或失去行动；范围效应不受保护。',
    statuses: [st('庇护术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "庇护术", 10, { source: caster.code })
  hint(t.name + "：受庇护术保护（1 分钟）；攻击或伤害性法术针对它前须感知豁免，失败则改选目标或失去本次行动；若其主动攻击/施法伤敌/获得嘲讽，则庇护终止。")
}
`
  }),
  spell({
    id: 'official.spell.qiang-ling-dui-jue',
    name: '强令对决',
    ring: 1,
    elemType: '格斗',
    desc: '1 环（附魔·格斗属性，1 附赠动作，6m，专注至多 1 分钟，V）：感知豁免失败则目标被吸引：其行动须以你或自己为目标，远离你需再豁免；双方对彼此之外目标的攻击等修正 -1。',
    statuses: [st('强令对决', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "强令对决", 10, { source: caster.code })
    hint(t.name + "：被强令对决吸引——其普通攻击/动作/招式须以你或自己为目标，主动移动到距你超过 6m 需感知豁免；你方违规或你距其 >6m 开始回合或友方伤害/控制它时法术终止；双方对彼此之外目标的直接攻击/治疗/护盾修正 -1。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "强令对决" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.hu-dun-shu',
    name: '护盾术',
    ring: 1,
    elemType: '力场',
    desc: '1 环（防护·力场属性，1 反应（被攻击命中时），自身，1 回合，V/S）：回避 +3（在触发攻击前生效），且不受魔法飞弹影响。',
    statuses: [st('护盾术', { lossOnTurn: 1, tags: ['增益'] })],
    vars: [{ key: '护盾术回避', label: '护盾术已加回避', scope: 'caster', initial: 0, lifetime: 'cast' }],
    cast: `
if (vars.护盾术回避 === 0) {
  attrMod(caster, "闪避", 3)
  vars.护盾术回避 = 3
}
status(caster, "护盾术", 1)
hint("护盾术：反应施放，回避 +3（在触发攻击前生效），且不受魔法飞弹影响，持续 1 回合。")
`,
    handlers: [
      {
        on: 'onStatusExpire',
        code: `
if (target.code === caster.code && statusName === "护盾术") {
  if (vars.护盾术回避 > 0) attrMod(target, "闪避", -vars.护盾术回避)
  vars.护盾术回避 = 0
}
`
      },
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code && !target.hasStatus("护盾术") && caster.currentReaction > 0) {
  hint("即将受到攻击：如需消耗反应使用「护盾术」（回避 +3，不受魔法飞弹影响），请主动施放。")
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.wu-sheng-huan-ying',
    name: '无声幻影',
    ring: 1,
    elemType: '超能力',
    desc: '1 环（幻术·超能力属性，1 动作，12m，专注至多 10 分钟，V/S）：创造不大于 3m³ 的纯视觉影像；物理互动或调查检定可看破。',
    cast: `
concentrate(caster)
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "无声幻影", radius: 1.5, center: centerPt, rounds: 100, maxPerOwner: 1 })
hint("无声幻影：12m 内创造不大于 3m³ 的纯视觉影像，持续至多 10 分钟；可用动作移动影像；物理互动会暴露幻象，调查动作 vs 法术 DC 可看破。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("无声幻影", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.yi-rong-shu',
    name: '易容术',
    ring: 1,
    elemType: '妖精',
    desc: '1 环（幻术·妖精属性，1 动作，自身，1 小时，V/S）：改变自身及随身着装外观；外貌可增减身高 ±20%，但无法改变身体结构；物理检查可揭露。',
    cast: `
hint("易容术：改变自身与随身着装的外观（身高 ±20%（至多 20cm）、胖瘦、肤色等，不能改变身体结构），持续 1 小时或主动解除；物理检查可暴露幻象，调查检定对抗法术 DC 可看破。")
remind("易容术", "持续 1 小时或主动解除。", { turns: 600, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.ye-guang-dan-guang-dao-jian',
    name: '曳光弹（光导箭）',
    ring: 1,
    power: 80,
    elemType: '光耀',
    psType: '特殊',
    desc: '1 环（塑能·光耀属性，1 动作，12m 受威胁，V/S）：远程攻击命中造成 80 威力光耀特殊伤害，并令目标敏捷豁免，失败进入「曳光弹」1 回合：受到的下一次攻击具有优势。',
    statuses: [st('曳光弹', { lossOnTurn: 1, underAttackMdf: 2, tags: ['负面'] })],
    cast: `
const p = 80 + upcast * 10
for (const t of targets) {
  const r = damage(t, p, { type: "光耀", upcastBonus: false })
  if (r.hit && !save(t, "敏捷").ok) {
    status(t, "曳光弹", 1)
    hint(t.name + "：曳光弹——受到的下一次攻击具有优势，随后状态消失。")
  }
}
`
  }),
  spell({
    id: 'official.spell.ji-bao-shu',
    name: '棘雹术',
    ring: 1,
    power: 30,
    elemType: '无属性',
    psType: '物理',
    desc: '1 环（咒法·任意属性，1 附赠动作，自身，专注至多 1 分钟，V）：下一次远程武器攻击命中时额外产生棘刺雨，对目标及 1.5m 内生物造成 30 威力无属性物理穿刺（敏捷豁免成功 -2）；升环每环 +10。',
    statuses: [st('棘雹术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "棘雹术", 10, { source: caster.code })
hint("棘雹术：专注期间下一次远程武器攻击命中时触发棘刺雨：目标及其身边 1.5m 内所有生物敏捷豁免，失败受 " + (30 + upcast * 10) + " 威力无属性物理穿刺伤害（成功修正 -2，不继承攻击动作 -1 减值）；触发后请手动结算并移除状态。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "棘雹术" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.you-ni-shu',
    name: '油腻术',
    ring: 1,
    elemType: '地面',
    desc: '1 环（咒法·地面属性，1 动作，12m，1 分钟，V/S）：3m 半径区域困难地形，出现时及进入/开始回合时敏捷豁免失败倒地。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "油腻术", radius: 3, center: centerPt, rounds: 10, maxPerOwner: 1 })
hint("油腻术：半径 3m 区域困难地形，持续 1 分钟；出现时区域内每个生物敏捷豁免失败倒地；进入或回合开始时同样需豁免（由回合处理器自动对区域内生物结算）。")
for (const t of targets) {
  if (!save(t, "敏捷").ok) status(t, "倒地", 1)
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.code !== caster.code && zone.inZone(target, "油腻术") && !target.hasStatus("倒地")) {
  if (!save(target, "敏捷").ok) status(target, "倒地", 1)
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.zhi-yu-zhen-yan',
    name: '治愈真言',
    ring: 1,
    power: 40,
    desc: '1 环（塑能·任意属性，1 附赠动作，12m，立即，V）：目标获得 40 威力治疗（施法属性）；升环每环 +10；对不死生物/迷宫幻影/构装生物无效。',
    cast: `
const p = 40 + upcast * 10
for (const t of targets) {
  if (t.code !== caster.code && !t.hasType("不死") && !t.hasType("构装")) heal(t, p, { power: true })
  hint(t.name + "：治疗 " + p + " 威力（对不死生物、迷宫幻影、构装生物无效，请 DM 核对）。")
}
`
  }),
  spell({
    id: 'official.spell.fa-shi-hu-jia',
    name: '法师护甲',
    ring: 1,
    elemType: '力场',
    desc: '1 环（防护·力场属性，1 动作，触及，1 小时，V/S）：自愿生物回避 +1，持续至法术终止；可用动作解除。',
    statuses: [st('法师护甲', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  attrMod(t, "闪避", 1)
  status(t, "法师护甲", 600, { source: caster.code })
}
hint("法师护甲：目标回避 +1，持续 1 小时；可用动作解除（请手动回退回避）。")
`
  }),
  spell({
    id: 'official.spell.ji-fen-zhan',
    name: '激愤斩',
    ring: 1,
    power: 40,
    elemType: '超能力',
    psType: '物理',
    desc: '1 环（塑能·超能力属性，1 附赠动作，自身，专注至多 1 分钟，V）：下一次近战武器命中额外造成 40 威力超能力物理挥砍；目标感知豁免失败则恐慌至法术终止（可动作再豁免）。升环每环 +10。',
    statuses: [st('激愤斩', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "激愤斩", 10, { source: caster.code })
hint("激愤斩：专注期间下一次近战武器攻击命中时额外造成 " + (40 + upcast * 10) + " 威力超能力物理挥砍伤害（不继承攻击动作 -1）；目标感知豁免失败则恐慌至法术终止，可用动作再豁免（成功则专注终止、恐慌不变恍惚）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  removeStatusBySource(caster, { caster: caster.code, move: "激愤斩" })
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "激愤斩" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.zai-huo-shu',
    name: '灾祸术',
    ring: 1,
    elemType: '黯蚀',
    desc: '1 环（附魔·黯蚀属性，1 动作，6m，专注至多 1 分钟，V/S）：至多 3 个目标魅力豁免失败获 3 层诅咒，期间攻击掷骰 -2、豁免掷骰 -2。',
    statuses: [st('灾祸术', { lossOnTurn: 0, onAttackMdf: -2, abilitySaveMdf: { 力量: -1, 敏捷: -1, 体质: -1, 智力: -1, 感知: -1, 魅力: -1 }, tags: ['负面'] })],
    cast: `
concentrate(caster)
hint("灾祸术：至多 3 个目标（升环按翻倍增加目标数）；每个目标魅力豁免。")
for (const t of targets) {
  if (!save(t, "魅力").ok) {
    status(t, "诅咒", 3)
    status(t, "灾祸术", 10, { source: caster.code })
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "灾祸术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.lian-yu-chi-he',
    name: '炼狱叱喝',
    ring: 1,
    power: 80,
    elemType: '火',
    psType: '特殊',
    desc: '1 环（塑能·火属性，1 反应（12m 内生物对你造成伤害后），12m，立即，V/S）：目标敏捷豁免失败受 80 威力火特殊伤害，成功 -2；升环每环 +10。',
    cast: `
const p = 80 + upcast * 10
hint("炼狱叱喝：对伤害你的生物施放（反应，请选中该生物）。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  damage(t, p, { type: "火", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.chi-yan-zhan',
    name: '炽焰斩',
    ring: 1,
    power: 40,
    elemType: '火',
    psType: '物理',
    desc: '1 环（塑能·火属性，1 附赠动作，自身，专注至多 1 分钟，V）：下一次近战武器命中额外造成 40 威力火物理挥砍并点燃目标：目标每回合开始体质豁免失败得 2 层灼伤，成功则法术终止；扑灭火焰终止。升环每环 +10。',
    statuses: [st('炽焰斩', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
concentrate(caster)
hint("炽焰斩：专注期间下一次近战武器攻击命中时额外造成 " + (40 + upcast * 10) + " 威力火属性物理挥砍伤害（不继承攻击动作 -1），并使目标获得「炽焰斩」状态（每回合开始体质豁免，失败 2 层灼伤，成功则法术终止；扑灭火焰亦终止）；请手动追加该伤害并挂状态。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("炽焰斩")) {
  if (!save(target, "体质").ok) {
    status(target, "灼伤", 2)
  } else {
    removeStatus(target, "炽焰斩")
    hint(target.name + "：炽焰斩 体质豁免成功，法术终止。")
  }
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "炽焰斩" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.ran-shao-zhi-shou',
    name: '燃烧之手',
    ring: 1,
    power: 105,
    elemType: '火',
    psType: '特殊',
    desc: '1 环（塑能·火属性，1 动作，自身 3m 锥状，V/S，立即）：锥形内生物敏捷豁免失败受 105 威力火特殊伤害，成功 -2；升环每环 +10。',
    aim: { shape: 'cone', range: 3, angle: 90, side: 'enemy' },
    cast: `
const p = 105 + upcast * 10
hint("燃烧之手：自身前方 3m 锥状范围内所有生物（请选中）。可燃物会被点燃。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  damage(t, p, { type: "火", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.lie-ren-yin-ji',
    name: '猎人印记',
    ring: 1,
    elemType: '无属性',
    desc: '1 环（预言·任意属性，1 附赠动作，12m，专注至多 1 小时，V）：标记目标，对其攻击掷骰 +2，寻找目标时察觉/求生优势；目标 HP 归 0 后可用附赠动作转标。',
    statuses: [st('猎人印记', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "猎人印记", 600, { source: caster.code })
  hint(t.name + "：被猎人印记标记——你对其攻击掷骰 +2，寻找它时察觉/求生检定具有优势；目标 HP 归 0 后可用附赠动作标记新目标；3–4 环可维持 8 小时、5 环起 24 小时。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "猎人印记" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.liao-shang-shu',
    name: '疗伤术',
    ring: 1,
    power: 100,
    desc: '1 环（塑能·任意属性，1 动作，触及，立即，V/S）：目标获得 100 威力治疗（施法属性）；升环每环 +10；对不死生物/迷宫幻影/构装生物无效。',
    cast: `
const p = 100 + upcast * 10
for (const t of targets) {
  heal(t, p, { power: true })
  hint(t.name + "：治疗 " + p + " 威力（对不死生物、迷宫幻影、构装生物无效，请 DM 核对）。")
}
`
  }),
  spell({
    id: 'official.spell.shui-mian-shu',
    name: '睡眠术',
    ring: 1,
    elemType: '超能力',
    desc: '1 环（附魔·超能力属性，1 动作，12m，1 分钟，V/S）：5d8×10（升环每环 +2d8×10）HP 总量，按剩余 HP 由低到高使目标睡眠；受伤或摇醒则醒；不死/迷宫幻影/免疫魅惑无效。',
    cast: `
const pool0 = dice("5d8") * 10 + upcast * dice("2d8") * 10
let pool = pool0
hint("睡眠术：12m 内指定点周围 4m 区域内生物按剩余 HP 由低到高结算（请从低 HP 目标开始选中，忽略昏迷者）；本次 HP 总量 " + pool0 + "。")
for (const t of targets) {
  if (t.hp <= pool) {
    status(t, "睡眠", 10)
    pool = pool - t.hp
  } else {
    hint(t.name + "：剩余 HP " + t.hp + " 超过余量 " + pool + "，不受影响。")
  }
}
`
  }),
  spell({
    id: 'official.spell.zhu-fu-shu',
    name: '祝福术',
    ring: 1,
    elemType: '光耀',
    desc: '1 环（附魔·光耀属性，1 动作，6m，专注至多 1 分钟，V/S）：至多 3 个目标获 3 层祝福（攻击掷骰 +2、豁免掷骰 +2）；升环按翻倍增加目标。',
    cast: `
concentrate(caster)
hint("祝福术：至多 3 个目标（升环按翻倍增加目标数，如 2 环 4 个、4 环 5 个）。")
for (const t of targets) {
  status(t, "祝福", 3, { source: caster.code })
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "祝福术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.shen-en',
    name: '神恩',
    ring: 1,
    power: 30,
    elemType: '光耀',
    psType: '物理',
    desc: '1 环（塑能·光耀属性，1 附赠动作，自身，专注至多 1 分钟，V/S）：武器攻击命中额外造成 30 威力光耀物理（性相同武器）或特殊伤害（施放时二选一，不能更改）。',
    statuses: [st('神恩', { lossOnTurn: 0, tags: ['增益'] })],
    params: [{ key: '特殊伤害', label: '额外伤害视为特殊（否则物理）', type: 'bool', default: false }],
    cast: `
concentrate(caster)
status(caster, "神恩", 10, { source: caster.code })
hint("神恩：专注期间武器攻击命中额外造成 30 威力光耀" + (特殊伤害 ? "特殊" : "物理（性相同武器）") + "伤害；请手动追加该附伤。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "神恩" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.shen-mei-shu',
    name: '神莓术',
    ring: 1,
    power: 50,
    elemType: '草',
    desc: '1 环（变化·草属性，1 动作，触及，立即，V/S）：创造至多 10 个魔法莓果，食用（附赠动作）获得 50 威力状态治疗并恢复 4 饱腹度；24 小时后失效。',
    cast: `
hint("神莓术：创造至多 10 个莓果（最多同时存在 10 个）；生物可用附赠动作吃下 1 个获得 50 威力状态治疗并恢复 4 饱腹度；24 小时后失效。")
for (const t of targets) {
  if (t.code === caster.code) heal(t, 50, { power: true, type: "草" })
}
`
  }),
  spell({
    id: 'official.spell.fan-cai-qiu',
    name: '繁彩球',
    ring: 1,
    power: 70,
    elemType: '一般',
    desc: '1 环（塑能·一般属性，1 动作，12m 受威胁，V/S）：选择酸/冰/火/电/毒/力场之一，远程攻击命中造成 70 威力对应属性特殊伤害；升环每环 +10。',
    params: [{ key: '属性', label: '伤害属性（酸/冰/火/电/毒/力场）', type: 'string', default: '火' }],
    cast: `
const p = 70 + upcast * 10
for (const t of targets) {
  damage(t, p, { type: 属性, attack: "特攻", def: "特防", upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.jiu-chan-shu',
    name: '纠缠术',
    ring: 1,
    elemType: '草',
    desc: '1 环（咒法·草属性，1 动作，12m，专注至多 1 分钟，V/S）：2m 半径区域困难地形；出现时区域内生物力量豁免失败束缚至法术终止（可动作再豁免）。',
    statuses: [st('纠缠术·束缚', { lossOnTurn: 0, cannotMove: true, tags: ['负面'] })],
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "纠缠术", radius: 2, center: centerPt, rounds: 10, maxPerOwner: 1 })
concentrate(caster)
hint("纠缠术：半径 2m 区域困难地形；区域内生物（请选中）力量豁免失败则束缚至法术终止，可用动作再豁免。")
for (const t of targets) {
  if (!save(t, "力量").ok) {
    status(t, "纠缠术·束缚", 10, { source: caster.code })
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  zone.remove("纠缠术", { caster: caster.code })
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "纠缠术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.yu-luo-shu',
    name: '羽落术',
    ring: 1,
    elemType: '飞行',
    desc: '1 环（变化·飞行属性，1 动作或 1 反应，12m，1 分钟，V）：至多 5 个坠落生物坠落速度降至 2m/s，落地不受坠落伤害并安全着地。',
    cast: `
hint("羽落术：至多 5 个正在坠落的生物（反应可选 12m 内坠落者）；1 分钟内坠落速度降至 2m/s，落地不受坠落伤害并安全着地。")
remind("羽落术", "持续 1 分钟；落地后对该生物效应终止。", { turns: 10, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.cui-ruo-zu-zhou',
    name: '脆弱诅咒',
    ring: 1,
    power: 15,
    elemType: '黯蚀',
    psType: '特殊',
    desc: '1 环（附魔·恶/黯蚀属性，1 附赠动作，12m，专注至多 1 小时，V/S）：对目标攻击命中额外造成 15 威力黯蚀特殊伤害；选择一项属性使其检定劣势；目标 HP 归 0 后可转标。',
    statuses: [st('脆弱诅咒', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "脆弱诅咒", 600, { source: caster.code })
  hint(t.name + "：脆弱诅咒——你对其攻击命中额外造成 15 威力黯蚀特殊伤害；其选择的属性技术检定具有劣势（请在参数/DM 记录所选属性：力量/敏捷/体质/智力/感知/魅力）；目标 HP 归 0 后可用附赠动作转标；3–4 环 8 小时、5 环起 24 小时。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "脆弱诅咒" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.jiao-di-mo-you',
    name: '脚底抹油',
    ring: 1,
    elemType: '飞行',
    desc: '1 环（变化·飞行属性，1 附赠动作，自身，专注至多 10 分钟，V/S）：施放时获得一次疾走或撤离；后续每回合可用附赠动作疾走/撤离；专注期间敏捷豁免优势、移动力 +2m。',
    statuses: [st('脚底抹油', { lossOnTurn: 0, movMdf: 2, abilitySaveMdf: { 敏捷: 1 }, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "脚底抹油", 100, { source: caster.code })
hint("脚底抹油：施放时立即获得一次疾走或撤离（自选）；之后每回合可用附赠动作疾走或撤离；专注期间敏捷豁免优势、移动力 +2m。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "脚底抹油" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.zhi-shang-shu',
    name: '致伤术',
    ring: 1,
    power: 100,
    elemType: '黯蚀',
    psType: '特殊',
    desc: '1 环（死灵·黯蚀属性，1 动作，触及，立即，V/S）：近战攻击命中造成 100 威力黯蚀特殊伤害；升环每环 +10。',
    cast: `
const p = 100 + upcast * 10
for (const t of targets) {
  damage(t, p, { type: "黯蚀", upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.zhi-bing-she-xian',
    name: '致病射线',
    ring: 1,
    power: 80,
    elemType: '毒',
    psType: '特殊',
    desc: '1 环（死灵·毒属性，1 动作，12m 受威胁，立即，V/S）：远程攻击命中造成 80 威力毒特殊伤害，目标体质豁免失败陷入被下毒 1 回合；升环每环 +10。',
    cast: `
const p = 80 + upcast * 10
for (const t of targets) {
  const r = damage(t, p, { type: "毒", upcastBonus: false })
  if (r.hit && !save(t, "体质").ok) status(t, "被下毒", 1)
}
`
  }),
  spell({
    id: 'official.spell.ai-jia-xi-si-zhi-kai',
    name: '艾嘉西斯之铠',
    ring: 1,
    power: 50,
    elemType: '冰',
    psType: '特殊',
    desc: '1 环（防护·冰属性，1 动作，自身，1 小时，V/S）：获得 50 威力护盾（施法属性）；护盾存在时被触及内生物命中，对其造成 50 威力冰特殊伤害；升环每环护盾与反伤各 +5。',
    statuses: [st('艾嘉西斯之铠', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
const p = 50 + upcast * 5
shield(caster, p, { power: true, type: "冰" })
status(caster, "艾嘉西斯之铠", 600)
hint("艾嘉西斯之铠：获得 " + p + " 威力冰属性护盾，持续 1 小时；护盾存在时，触及内生物以攻击命中你会受到 " + p + " 威力冰属性特殊伤害。")
`,
    handlers: [
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code && target.hasStatus("艾嘉西斯之铠") && attacker && distance(target, attacker) <= 1.5) {
  damage(attacker, 50 + upcast * 5, { type: "冰", noAttackRoll: true, upcastBonus: false })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.ying-xiong-qi-gai',
    name: '英雄气概',
    ring: 1,
    power: 50,
    elemType: '格斗',
    desc: '1 环（附魔·格斗属性，1 动作，触及，专注至多 1 分钟，V/S）：目标免疫恐慌，并立即及每回合开始获得 50 威力护盾（施法属性）；法术终止时失去该护盾。',
    statuses: [st('英雄气概', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "英雄气概", 10, { source: caster.code })
  shield(t, 50, { power: true, type: "格斗" })
  hint(t.name + "：免疫恐慌；已获得 50 威力护盾（施法属性），每回合开始再获得一次；法术终止时失去来自本法术的护盾。")
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("英雄气概")) {
  shield(target, 50, { power: true, type: "格斗" })
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "英雄气概" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.qian-cheng-hu-dun',
    name: '虔诚护盾',
    ring: 1,
    elemType: '光耀',
    desc: '1 环（防护·光耀属性，1 附赠动作，12m，专注至多 1 分钟，V/S）：目标获得 +2 回避。',
    statuses: [st('虔诚护盾', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "虔诚护盾", 10, { source: caster.code })
  attrMod(t, "闪避", 2)
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) {
    if (c.hasStatus("虔诚护盾")) {
      attrMod(c, "闪避", -2)
      removeStatusBySource(c, { caster: caster.code, move: "虔诚护盾" })
    }
  }
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.xu-jia-sheng-ming',
    name: '虚假生命',
    ring: 1,
    power: 115,
    elemType: '黯蚀',
    desc: '1 环（死灵·黯蚀属性，1 动作，自身，1 小时，V/S）：获得 115 威力护盾（施法属性）；升环每环 +10。',
    cast: `
const p = 115 + upcast * 10
shield(caster, p, { power: true, type: "黯蚀" })
hint("虚假生命：获得 " + p + " 威力护盾，持续 1 小时。")
`
  }),
  spell({
    id: 'official.spell.jing-bao-shu',
    name: '警报术',
    ring: 1,
    elemType: '超能力',
    desc: '1 环（防护·超能力属性仪式，1 分钟/每回合 1 动作，6m，8 小时，V/S）：设置声音或精神警报，微型及以上生物触碰或进入区域即触发。',
    cast: `
hint("警报术：选择一扇门窗或边长不大于 4m 的立方区域，设置声音警报（12m 内 80 分贝摇铃 10 秒）或精神警报（1km 内通知你并惊醒睡眠中的你）；可指定不触发警报的生物；持续 8 小时。")
remind("警报术", "持续 8 小时。", { turns: 4800, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.you-bu-da-ji',
    name: '诱捕打击',
    ring: 1,
    power: 50,
    elemType: '草',
    psType: '物理',
    desc: '1 环（咒法·草属性，1 附赠动作，自身，专注至多 1 分钟，V）：下一次攻击命中时出现藤蔓，目标力量豁免失败被束缚至法术终止（大型及以上豁免优势）；束缚目标每回合开始受 50 威力草物理穿刺；升环每环 +10。',
    statuses: [
      st('诱捕打击', { lossOnTurn: 0, tags: ['增益'] }),
      st('诱捕藤蔓', { lossOnTurn: 0, cannotMove: true, tags: ['负面'] })
    ],
    cast: `
concentrate(caster)
status(caster, "诱捕打击", 10, { source: caster.code })
hint("诱捕打击：专注期间下一次攻击命中时，使目标进行力量豁免（大型及以上优势）；失败则目标被藤蔓束缚至法术终止，且每回合开始受 " + (50 + upcast * 10) + " 威力草属性物理穿刺伤害；目标可用动作再豁免，成功解除。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("诱捕藤蔓")) {
  damage(target, 50 + upcast * 10, { type: "草", aspect: "穿刺", noAttackRoll: true, upcastBonus: false })
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  removeStatusBySource(caster, { caster: caster.code, move: "诱捕打击" })
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "诱捕打击" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.tan-sen-fu-die-shu',
    name: '谭森浮碟术',
    ring: 1,
    elemType: '力场',
    desc: '1 环（咒法·力场属性仪式，1 动作，6m，1 小时，V/S）：创造直径 60cm 浮碟，悬浮 50cm，可负载 250kg，超出 4m 自动跟随，相距超过 20m 终止。',
    cast: `
hint("谭森浮碟术：6m 内创造直径 60cm 浮碟（离地 50cm），持续 1 小时，可负载 250kg（超重立即终止）；距你 4m 内静止，超过 4m 自动跟随保持 4m；不能越过高差超过 2m 的地形；相距超过 20m 法术终止。")
remind("谭森浮碟术", "持续 1 小时。", { turns: 600, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.tiao-yue-shu',
    name: '跳跃术',
    ring: 1,
    elemType: '飞行',
    desc: '1 环（变化·飞行属性，1 附赠动作，触及，1 分钟，V/S）：目标最大跳跃距离与高度 ×2；对自己施放可立即免费跳跃一次。',
    statuses: [st('跳跃术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "跳跃术", 10, { source: caster.code })
  hint(t.name + "：最大跳跃距离与最大跳跃高度变为 2 倍，持续 1 分钟" + (t.code === caster.code ? "；你可立即不消耗附赠动进行一次跳跃。" : "。"))
}
`
  }),
  spell({
    id: 'official.spell.mi-huan-shou-gao',
    name: '迷幻手稿',
    ring: 1,
    elemType: '超能力',
    desc: '1 环（幻术·超能力属性仪式，1 分钟/每回合 1 动作，触及，10 天，S）：在手稿上施加幻象，仅你与指定生物读懂，其他人视为未知文字；可呈现不同信息；真实视觉可读出隐藏内容。',
    cast: `
hint("迷幻手稿：对纸张/书写材质施加持续 10 天的幻象（至多 2000 字节信息）；你与施法时指定生物看到普通文件，其他人看到难懂的文字/不同信息；真实视觉可读出隐藏内容；被解除时幻象与手稿一同消失。")
remind("迷幻手稿", "持续 10 天。", { turns: 14400, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.tong-xiao-yu-yan',
    name: '通晓语言',
    ring: 1,
    elemType: '超能力',
    desc: '1 环（预言·超能力属性仪式，1 动作，自身，1 小时，V/S）：听懂所有语言的字面意义，并可触碰文字阅读（每页 1 分钟）；密语符文无法破译。',
    cast: `
hint("通晓语言：持续 1 小时，听懂所听到所有语言的字面意义；可触碰文字阅读（每页 1 分钟）；密语或奥秘符文无法破译。")
remind("通晓语言", "持续 1 小时。", { turns: 600, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.zao-shui-shu-ku-shui-shu',
    name: '造水术／枯水术',
    ring: 1,
    elemType: '水',
    desc: '1 环（变化·水属性，1 动作，6m，立即，V/S）：造水（容器 40L 或 3m 区域降雨并给 3 层潮湿）或枯水（枯竭 40L 或 3m 区域雾水消失并给 3 层干燥）；升环每环 +40L 或半径 +1m、层数 +1。',
    params: [{ key: '效应', label: '效应（造水/枯水）', type: 'string', default: '造水' }],
    cast: `
const layers = 3 + upcast
if (效应 === "枯水") {
  for (const t of targets) status(t, "干燥", layers)
  hint("枯水术：枯竭容器 40L 水或使 3m 半径 1m 高区域的水面/浓雾消失；区域内物体获得 " + layers + " 层干燥（升环每环 +40L 或半径 +1m）。")
} else {
  for (const t of targets) status(t, "潮湿", layers)
  hint("造水术：在打开的容器中创造 40L 干净的水，或使 3m 半径区域降雨浇灭无遮盖火苗；区域内物体获得 " + layers + " 层潮湿（升环每环 +40L 或半径 +1m）。")
}
`
  }),
  spell({
    id: 'official.spell.jian-ding-shu',
    name: '鉴定术',
    ring: 1,
    elemType: '超能力',
    desc: '1 环（预言·超能力属性仪式，1 分钟/每回合 1 动作，触及，立即，V/S）：了解魔法物品的属性、用法、同调需求与剩余次数；可得知影响生物/物件的法术。',
    cast: `
hint("鉴定术：接触目标（物件或生物）1 分钟；魔法物品可得知属性、使用方式、是否需同调、剩余充能次数；可察觉影响目标的法术及其来源；施法者等级可能影响信息量。")
`
  }),
  spell({
    id: 'official.spell.fang-hu-shan-e',
    name: '防护善恶',
    ring: 1,
    elemType: '光耀',
    desc: '1 环（防护·光耀属性，1 动作，触及，专注至多 10 分钟，V/S）：目标对异怪/天界/元素/精类/邪魔/不死/迷宫幻影防护：其攻击劣势、不受其迷离/魅惑/恍惚/恐慌/附身，对抗相关豁免优势。',
    statuses: [st('防护善恶', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "防护善恶", 100, { source: caster.code })
  hint(t.name + "：获得防护善恶 10 分钟——异怪/天界/元素/精类/邪魔/不死/迷宫幻影对其攻击具有劣势，且不会因该类生物陷入迷离/魅惑/恍惚/恐慌或被附身；已受影响者对抗相关效应豁免具有优势。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "防护善恶" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.lei-ming-zhan',
    name: '雷鸣斩',
    ring: 1,
    power: 40,
    elemType: '力场',
    psType: '物理',
    desc: '1 环（塑能·力场属性，1 附赠动作，自身，专注至多 1 分钟，V）：下一次近战武器命中额外造成 40 威力力场物理挥砍并发出 60m 巨响；目标力量豁免失败被推离 2m 并倒地。升环每环 +10。',
    statuses: [st('雷鸣斩', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "雷鸣斩", 10, { source: caster.code })
hint("雷鸣斩：专注期间下一次近战武器攻击命中时额外造成 " + (40 + upcast * 10) + " 威力力场物理挥砍伤害（不继承攻击动作 -1），并发出 60m 可闻巨响；目标力量豁免失败被推离 2m 并倒地。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "雷鸣斩" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.lei-ming-bo',
    name: '雷鸣波',
    ring: 1,
    power: 90,
    elemType: '力场',
    psType: '特殊',
    desc: '1 环（塑能·力场属性，1 动作，自身前方 3m 宽 3m 远，立即，V/S）：范围内生物力量豁免失败受 90 威力力场特殊伤害并被推离 2m，成功 -2 且不推离；60m 内可闻巨响。升环每环 +10。',
    aim: { shape: 'line', range: 3, width: 3, side: 'enemy' },
    cast: `
const p = 90 + upcast * 10
hint("雷鸣波：自身前方 3m 宽 3m 远范围内所有生物（请选中）；发出 60m 可闻巨响，未固定物件自动推离 2m。")
for (const t of targets) {
  const sv = save(t, "力量")
  damage(t, p, { type: "力场", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
  if (!sv.ok) push(t, 2)
}
`
  }),
  spell({
    id: 'official.spell.mei-huo-bao-ke-meng',
    name: '魅惑宝可梦',
    ring: 1,
    elemType: '妖精',
    desc: '1 环（附魔·妖精属性，1 动作，6m，1 小时，V/S）：目标感知豁免失败被魅惑至法术终止或你/同伴伤害它；战斗中目标豁免优势；升环按翻倍增加目标。',
    statuses: [st('魅惑宝可梦', { lossOnTurn: 0, tags: ['负面'] })],
    params: [{ key: '战斗中', label: '你或同伴正在与该生物战斗（目标豁免优势）', type: 'bool', default: false }],
    cast: `
for (const t of targets) {
  if (!save(t, "感知", { adv: 战斗中 ? 1 : 0 }).ok) {
    status(t, "魅惑宝可梦", 600, { source: caster.code })
    hint(t.name + "：被魅惑 1 小时（或直到你/同伴对其造成伤害）；视你为友方且熟悉的人；法术终止后其会察觉曾被魅惑。")
  }
}
`
  }),
  spell({
    id: 'official.spell.mo-fa-fei-dan',
    name: '魔法飞弹',
    ring: 1,
    power: 20,
    elemType: '力场',
    psType: '特殊',
    desc: '1 环（塑能·力场属性，1 动作，12m 无视受威胁，立即，V/S）：创造 3 枚飞镖，每枚对指定目标造成 20 威力力场特殊伤害（无视大失败）；升环每环 +1 枚。',
    cast: `
const darts = 3 + upcast
hint("魔法飞弹：" + darts + " 枚飞镖（可分配同一或不同目标，请按顺序选中；多余飞镖自动落在最后选中的目标上）。")
for (let i = 0; i < darts; i++) {
  const idx = i < targets.length ? i : targets.length - 1
  const t = targets[idx]
  if (t) damage(t, 20, { type: "力场", noAttackRoll: true, ignoreMissPenalty: true, noFumble: true, upcastBonus: false })
}
`
  })
]
