/**
 * PMDnD 官方包 · 法术表 6 环（ring6）
 */
import type { MoveProgram } from '../../../ir'
import { spell, st } from './kit'

export const SPELL_RING6_MOVES: MoveProgram[] = [
  spell({
    id: 'official.spell.bing-qiang-shu',
    name: '冰墙术',
    ring: 6,
    power: 170,
    elemType: '冰',
    psType: '物理',
    desc: '6 环（塑能·冰属性，1 动作，12m 受威胁，专注至多 10 分钟，V/S）：半球/球（半径 2m）或 10 块 2m 方板冰墙，厚 20cm；形成时穿过生物则推到一侧并敏捷豁免失败受 170 威力冰物理钝击（特攻，升环 +10），成功 -2；每段 480 HP，破碎后寒气通过体质豁免失败受 85 威力冰特殊（升环 +5）。',
    cast: `
const p = 170 + upcast * 10
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "冰墙术", radius: 2, center: centerPt, rounds: 100, maxPerOwner: 1 })
concentrate(caster)
hint("冰墙术：半球/球（半径至多 2m）或 10 块 2m 方板冰墙（厚 20cm），持续至多 10 分钟；形成时穿过生物则推到一侧并敏捷豁免（失败受 " + p + " 威力冰物理钝击（特攻/物防），成功 -2）；每段冰墙等级 120、物防特防 300、回避 12、HP 480；破碎后寒气区域通过者体质豁免失败受 " + (85 + upcast * 5) + " 威力冰特殊伤害（成功 -2）。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  damage(t, p, { type: "冰", aspect: "钝击", attack: "特攻", def: "物防", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("冰墙术", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.jian-ren-hu-bi',
    name: '剑刃护壁',
    ring: 6,
    power: 170,
    elemType: '钢',
    psType: '物理',
    desc: '6 环（塑能·钢属性，1 动作，12m 受威胁，专注至多 10 分钟，V/S）：直墙（20m×4m×1m）或环墙（直径 12m）旋转利刃；墙后四分之三掩护、墙体困难地形；进入或区域内开始回合敏捷豁免失败受 170 威力钢物理挥砍（特攻），成功 -2。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "剑刃护壁", radius: 2, center: centerPt, rounds: 100, maxPerOwner: 1 })
concentrate(caster)
hint("剑刃护壁：直墙（长 20m 高 4m 厚 1m）或环墙（直径 12m 高 4m 厚 1m），持续至多 10 分钟；墙后四分之三掩护、墙体困难地形；生物进入或区域内开始回合敏捷豁免失败受 170 威力钢物理挥砍（特攻/物防），成功 -2（已由回合处理器结算）。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "剑刃护壁")) {
  const sv = save(target, "敏捷")
  damage(target, 170, { type: "钢", aspect: "挥砍", attack: "特攻", def: "物防", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("剑刃护壁", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.yi-liao-shu',
    name: '医疗术',
    ring: 6,
    power: 165,
    desc: '6 环（塑能·任意属性，1 动作，12m，立即，V/S）：目标获得 165 威力治疗（升环每环 +10，掷骰至少 19），并解除目盲、耳聋及疾病；对构装/不死/迷宫幻影无效。',
    cast: `
const p = 165 + upcast * 10
for (const t of targets) {
  heal(t, p, { power: true })
  removeStatus(t, "目盲")
  removeStatus(t, "耳聋")
  hint(t.name + "：治疗 " + p + " 威力（掷骰至少 19），并解除目盲、耳聋及疾病；对构装体、不死生物、迷宫幻影无效。")
}
`
  }),
  spell({
    id: 'official.spell.zhuo-mu-ji-shun-jian-zhao-huan',
    name: '卓姆吉瞬间召唤',
    ring: 6,
    elemType: '超能力',
    desc: '6 环（咒法·超能力属性仪式，1 分钟/每分钟 1 动作，触及，直至被解除，V/S/M）：在物件上留隐形印记，粉碎蓝宝石可将物件无视距离/位面召至手中（被他人持握则失败但得知持有者与位置）。',
    cast: `
hint("卓姆吉瞬间召唤：对触及物件（≤5kg、≤1.2m）留下隐形印记并记录于蓝宝石；粉碎蓝宝石可无视距离与位面将物件召至手中（被其他生物持握则失败，但得知其身份与位置）；解除魔法作用于蓝宝石会提前终止。")
`
  }),
  spell({
    id: 'official.spell.huan-qi-si-ling',
    name: '唤起死灵',
    ring: 6,
    elemType: '黯蚀',
    desc: '6 环（死灵·黯蚀属性，1 分钟/每回合 1 动作，2m，立即，V/S/M）：唤起中小型遗体为不死仆从（属性黯蚀、CR 为施法者等级与生前 CR 较低者 1/2）；附赠动作精神命令 12m 内仆从，服从 24 小时；升环每翻倍多唤起/延长一只。',
    cast: `
hint("唤起死灵：唤起 2m 内中小型遗体为不死仆从（属性变黯蚀、CR=min(施法者等级, 生前 CR)/2 向下取整）；附赠动作精神命令 12m 内仆从；服从 24 小时（可重复施放延长，至多 4 只）；升环每翻倍多一只。")
`
  }),
  spell({
    id: 'official.spell.hui-fan-zhen-yan',
    name: '回返真言',
    ring: 6,
    elemType: '超能力',
    desc: '6 环（咒法·超能力属性，1 动作，触及，立即，V）：与触及内至多 5 个自愿生物传送到事先准备的神圣避难所旁最近空位；无准备则无效。',
    cast: `
hint("回返真言：与触及内至多 5 个自愿生物传送至事先在神祇场所设置的避难所旁最近未占据位置；未事先准备则法术无效果。")
`
  }),
  spell({
    id: 'official.spell.di-dong-shu',
    name: '地动术',
    ring: 6,
    elemType: '地面',
    desc: '6 环（变化·地面属性，1 动作，40m，专注至多 2 小时，V/S/M）：10 分钟内以任意方式重塑 8m³ 泥土/沙土/黏土（升降 4m、沟渠、山丘、立柱等）；每 10 分钟可换新区域；不能改变天然岩石或建筑。',
    cast: `
concentrate(caster)
hint("地动术：40m 内 8m³ 泥土/沙土/黏土区域，10 分钟重塑（升降/沟渠/山丘/立柱，范围不超过区域最长边一半即至多 4m）；每维持 10 分钟专注可影响新区域；不能改变天然岩石或石制建筑（可能因此不稳定倒塌）。")
remind("地动术", "专注至多 2 小时，每 10 分钟可换新区域。", { turns: 1200, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.ao-tu-mi-wu',
    name: '奥图迷舞',
    ring: 6,
    elemType: '妖精',
    desc: '6 环（附魔·妖精属性，1 动作，6m，专注至多 1 分钟，V）：感知豁免失败者被魅惑并原地跳舞（用尽移动力、敏捷豁免与攻击劣势、他人对其攻击优势）；可用动作再感知豁免终止。',
    statuses: [st('奥图迷舞', { lossOnTurn: 0, underAttackMdf: 2, abilitySaveMdf: { 敏捷: -1 }, tags: ['负面'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "魅惑", 10, { source: caster.code })
    status(t, "奥图迷舞", 10, { source: caster.code })
    hint(t.name + "：被魅惑并被迫原地跳舞——全部移动力用于跳舞、敏捷豁免与攻击掷骰劣势、他人对其攻击优势；可用动作再感知豁免终止。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "奥图迷舞" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.xun-lu-shu',
    name: '寻路术',
    ring: 6,
    elemType: '超能力',
    desc: '6 环（预言·超能力属性，1 分钟/每回合 1 动作，自身，专注至多 1 日，V/S/M）：知晓同一位面熟悉地点的远近方向，并在岔路本能选择最直接道路。',
    cast: `
concentrate(caster)
hint("寻路术：持续至多 1 日（专注），知晓同一位面熟悉地点的远近与方向，遇岔路本能选择通往目的地最短最直接的道路（不一定最安全）；目的地不在同一位面/不断移动/描述不具体则失效。")
`
  }),
  spell({
    id: 'official.spell.yu-feng-er-xing',
    name: '御风而行',
    ring: 6,
    elemType: '飞行',
    desc: '6 环（变化·飞行属性，1 分钟，6m，8 小时，V/S）：自身及至多 10 个自愿生物化为云雾（物防 +70、物防基准 +70、0.1 倍移动力飞行）；云雾形态除疾走/变回原形不能做其他动作；变回需 1 分钟（失能）。',
    statuses: [st('御风而行', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "御风而行", 4800, { source: caster.code })
  levelMod(t, "物防", 70)
  hint(t.name + "：化为云雾形态 8 小时——物防 +70、物防变化等级基准 +70、0.1 倍移动力消耗飞行；除疾走与变回原形外不能行动；变回原形需 1 分钟（失能不可移动）；终止时若在飞行则 1 分钟内以 2m/s 下降。")
}
`
  }),
  spell({
    id: 'official.spell.she-xin-mu-guang',
    name: '摄心目光',
    ring: 6,
    elemType: '妖精',
    desc: '6 环（死灵·妖精属性，1 动作，自身，专注至多 1 分钟，V/S）：指定 12m 内可见生物，感知豁免失败承受三选一效应：沉睡（每回合可再豁免）、惊慌（每回合须疾走逃离且可再豁免）、患病（被下毒且攻击/检定劣势）；每回合可用动作再次施放。',
    statuses: [st('摄心目光', { lossOnTurn: 0, tags: ['负面'] })],
    params: [{ key: '效应', label: '效应（沉睡/惊慌/患病）', type: 'string', default: '沉睡' }],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "摄心目光", 10, { source: caster.code })
    if (效应 === "惊慌") {
      status(t, "恐慌", 10, { source: caster.code })
      hint(t.name + "：因你恐慌——每回合须疾走逃离你，离开你 12m 且看不见你时效应终止；每回合开始可再感知豁免。")
    } else if (效应 === "患病") {
      status(t, "被下毒", 10, { source: caster.code })
      hint(t.name + "：患病——被下毒状态期间其攻击与技术检定具有劣势。")
    } else {
      status(t, "睡眠", 10, { source: caster.code })
      hint(t.name + "：沉睡——每回合开始可再感知豁免结束睡眠。")
    }
  }
}
hint("摄心目光：专注期间每回合可用动作再次施放（不耗 PP）。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("摄心目光") && save(target, "感知").ok) {
  removeStatusBySource(target, { caster: caster.code, move: "摄心目光" })
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "摄心目光" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.mu-dun-shu',
    name: '木遁术',
    ring: 6,
    elemType: '草',
    desc: '6 环（咒法·草属性，1 动作，2m，1 轮，V/S）：将 2m 内大型及以上静态植物与同位面任意距离另一植物相连；生物可花 1m 移动力进入并从出口出来。',
    cast: `
hint("木遁术：连接 2m 内大型及以上静态植物与同位面任意距离另一棵你见过/触碰过的植物，持续 1 轮；任何生物可花 1m 移动力进入目标植物并从出口植物出来。")
`
  }),
  spell({
    id: 'official.spell.ji-qiang-shu',
    name: '棘墙术',
    ring: 6,
    power: 170,
    elemType: '草',
    psType: '物理',
    desc: '6 环（咒法·草属性，1 动作，12m 受威胁，专注至多 10 分钟，V/S）：直墙（12m×2m×1m）或环墙（直径 4m×4m）荆棘墙，阻挡视线；形成时及进入/回合开始敏捷豁免失败受 170 威力草物理穿刺（特攻，升环每环两种伤害各 +10），成功 -2；穿墙移动力消耗 +3 倍。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "棘墙术", radius: 2, center: centerPt, rounds: 100, maxPerOwner: 1 })
concentrate(caster)
hint("棘墙术：直墙（长 12m 高 2m 厚 1m）或环墙（直径 4m 高 4m 厚 1m），阻挡视线，持续至多 10 分钟；形成时及进入/墙内开始回合敏捷豁免失败受 " + (170 + upcast * 10) + " 威力草物理穿刺（特攻/物防），成功 -2；墙内移动消耗 +3 倍。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  damage(t, 170 + upcast * 10, { type: "草", aspect: "穿刺", attack: "特攻", def: "物防", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "棘墙术")) {
  const sv = save(target, "敏捷")
  damage(target, 170 + upcast * 10, { type: "草", aspect: "穿刺", attack: "特攻", def: "物防", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("棘墙术", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.ou-ti-lu-ke-bing-feng-fa-qiu',
    name: '欧提路克冰封法球',
    ring: 6,
    power: 170,
    elemType: '冰',
    psType: '特殊',
    desc: '6 环（塑能·冰属性，1 动作，60m，立即，V/S/M）：12m 半径冰球爆裂；体质豁免失败受 170 威力冰特殊（升环每环 +10），成功 -2；冻结水面 10cm 厚 6m 宽；延迟发射可保留 1 分钟。',
    cast: `
const p = 170 + upcast * 10
hint("欧提路克冰封法球：60m 内指定点 12m 半径球状区域内所有生物（请选中）体质豁免；冻结水体表面 10cm 厚 6m 宽。")
for (const t of targets) {
  const sv = save(t, "体质")
  damage(t, p, { type: "冰", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.si-wang-fa-zhen',
    name: '死亡法阵',
    ring: 6,
    power: 170,
    elemType: '黯蚀',
    psType: '特殊',
    desc: '6 环（死灵·黯蚀属性，1 动作，30m 受威胁，立即，V/S/M）：12m 半径球状区域负能量波；体质豁免失败受 170 威力黯蚀特殊（升环每环 +10），成功 -2。',
    cast: `
const p = 170 + upcast * 10
hint("死亡法阵：30m 内指定点 12m 半径球状区域内所有生物（请选中）体质豁免。")
for (const t of targets) {
  const sv = save(t, "体质")
  damage(t, p, { type: "黯蚀", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.fa-shu-wu-xiao-jie-jie',
    name: '法术无效结界',
    ring: 6,
    elemType: '一般',
    desc: '6 环（防护·一般属性，1 动作，自身 3m 半径，专注至多 1 小时，V/S/M）：不动的 3m 屏障，外部施放的 5 环及以下法术无法影响屏障内生物或物件（种族招式不受限）；升环每环可阻挡法术环阶 +1。',
    statuses: [st('法术无效结界', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "法术无效结界", 600, { source: caster.code })
hint("法术无效结界：3m 半径不动的微光屏障，持续至多 1 小时；屏障外施放的 " + (5 + upcast) + " 环及以下法术无法影响屏障内生物或物件（种族招式不受限）；升环每环可阻挡环阶 +1。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "法术无效结界" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.zhen-zhi-shu',
    name: '真知术',
    ring: 6,
    elemType: '超能力',
    desc: '6 环（预言·超能力属性，1 动作，触及，1 小时，V/S/M）：自愿生物获得 24m 真实视觉，可看穿魔法隐藏暗门与反转位面。',
    statuses: [st('真知术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "真知术", 600, { source: caster.code })
  hint(t.name + "：获得 24m 真实视觉，可持续 1 小时，能发现魔法隐藏暗门并看见反转位面。")
}
`
  }),
  spell({
    id: 'official.spell.shi-hua-shu',
    name: '石化术',
    ring: 6,
    elemType: '岩石',
    desc: '6 环（变化·岩石属性，1 动作，12m，专注至多 1 分钟，V/S）：目标体质豁免失败被束缚；每回合开始再体质豁免，累计 3 次成功则终止，累计 3 次失败则石化（束缚并视为石化状态）；维持满 1 分钟专注则石化持续至被移除。',
    statuses: [
      st('石化术', { lossOnTurn: 0, tags: ['负面'] }),
      st('石化', { lossOnTurn: 0, cannotMove: true, tags: ['负面'] })
    ],
    vars: [
      { key: '石化成功次数', label: '目标体质豁免成功累计', scope: 'caster', initial: 0, lifetime: 'encounter' },
      { key: '石化失败次数', label: '目标体质豁免失败累计', scope: 'caster', initial: 0, lifetime: 'encounter' }
    ],
    cast: `
concentrate(caster)
vars.石化成功次数 = 0
vars.石化失败次数 = 0
for (const t of targets) {
  if (!save(t, "体质").ok) {
    status(t, "束缚", 10, { source: caster.code })
    status(t, "石化术", 10, { source: caster.code })
    hint(t.name + "：被束缚并开始石化流程——每回合开始再体质豁免，累计 3 次成功终止，3 次失败变为石头（持续至被移除）。")
  }
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("石化术") && !target.hasStatus("石化")) {
  const sv = save(target, "体质")
  if (sv.ok) vars.石化成功次数 = Number(vars.石化成功次数) + 1
  else vars.石化失败次数 = Number(vars.石化失败次数) + 1
  hint(target.name + "：石化术 体质豁免" + (sv.ok ? "成功" : "失败") + "（累计成功 " + vars.石化成功次数 + " / 失败 " + vars.石化失败次数 + "）。")
  if (Number(vars.石化成功次数) >= 3) {
    removeStatusBySource(target, { caster: caster.code, move: "石化术" })
    hint(target.name + "：累计 3 次成功，石化术终止。")
  } else if (Number(vars.石化失败次数) >= 3) {
    removeStatus(target, "束缚")
    status(target, "石化", 1, { source: caster.code })
    hint(target.name + "：累计 3 次失败，变为石头（石化）。")
  }
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) {
    if (c.hasStatus("石化术") && !c.hasStatus("石化")) removeStatusBySource(c, { caster: caster.code, move: "石化术" })
  }
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.jin-zhi-shu',
    name: '禁制术',
    ring: 6,
    power: 130,
    elemType: '光耀',
    psType: '特殊',
    desc: '6 环（防护·一般属性仪式，10 分钟，触及，1 日，V/S/M）：30m 半径 6m 高禁制区域，禁止传送/位面旅行进入；选定类型生物进入或回合开始时受 130 威力光耀或黯蚀特殊伤害（设密语可豁免）；连续 30 日可永久。',
    cast: `
hint("禁制术：10 分钟施法，创造半径 30m、高 6m 禁制区域 1 日（不可与另一禁制术重叠）；禁止传送/位面旅行进入；选定类型生物（天界/元素/精类/邪魔/不死/迷宫幻影）首次进入或回合开始受 130 威力光耀或黯蚀特殊伤害（密语者可免）；连续 30 日同区域施放可永久。")
remind("禁制术", "持续 1 日。", { turns: 1440, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.mi-fa-men',
    name: '秘法门',
    ring: 6,
    elemType: '超能力',
    desc: '6 环（咒法·超能力属性，1 动作，100m，专注至多 10 分钟，V/S）：在 2m 内与 100m 内两点创造 2m 直径相连传送门；进入一侧从另一侧走出；附赠动作可改变朝向；点被占据则失败。',
    cast: `
concentrate(caster)
hint("秘法门：在 2m 内与 100m 内两点创造直径 2m 相连传送门（持续至多 10 分钟）；仅指定一面有效，从该面进入从另一门走出；迷雾阻挡视线；附赠动作可改变朝向；目标点被生物占据则失败。")
`
  }),
  spell({
    id: 'official.spell.qun-ti-an-shi-shu',
    name: '群体暗示术',
    ring: 6,
    elemType: '妖精',
    desc: '6 环（附魔·妖精属性，1 动作，12m，24 小时，V）：至多 12 个可听懂语言生物感知豁免失败受一两句话的行动暗示；明显有害行为自动取消；你或同伴伤害则终止；升环延长至 10 日/30 日/366 日。',
    statuses: [st('群体暗示术', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "群体暗示术", 1440, { source: caster.code })
    hint(t.name + "：受行动暗示 24 小时（至多 12 目标）；须尽力执行合理暗示，明显有害行为直接取消；可设触发条件；你或同伴伤害则对其终止；升环 7 环 10 日、8 环 30 日、9 环 366 日。")
  }
}
`
  }),
  spell({
    id: 'official.spell.ying-xiong-sheng-yan-ying-xiong-yan',
    name: '英雄盛宴（英雄宴）',
    ring: 6,
    power: 260,
    elemType: '草',
    desc: '6 环（咒法·草属性，10 分钟/每回合 1 动作，6m，立即，V/S/M）：创造盛宴（1200 饱腹度，需 1 小时享用）；食用至少 100 饱腹度者获得治疗 260 威力 + 护盾 260 威力（掷骰至少 10）、治疗疾病/被下毒、感知豁免优势等 24 小时。',
    cast: `
hint("英雄盛宴：创造 1200 饱腹度盛宴，需 1 小时享用后生效 24 小时；食用者获 260 威力治疗与 260 威力护盾（掷骰至少 10）、治愈疾病与被下毒并对其豁免优势、恍惚/恐慌 +1 抗性、感知豁免优势。")
for (const t of targets) {
  heal(t, 260, { power: true })
  shield(t, 260, { power: true, type: "草" })
  hint(t.name + "：已结算盛宴治疗与护盾（需 DM 确认已食用≥100 饱腹度并享用满 1 小时）。")
}
`
  }),
  spell({
    id: 'official.spell.jie-li-shu',
    name: '解离术',
    ring: 6,
    power: 265,
    elemType: '力场',
    psType: '特殊',
    desc: '6 环（变化·力场属性，1 动作，12m 受威胁，立即，V/S）：目标敏捷豁免失败受 265 威力力场特殊（升环每环 +10），HP 因此归 0 则被解离（直接死亡）；可直接解离大型及以下非魔法物件或力场（巨型解离 2m³ 部分）；魔法物品不受影响。',
    cast: `
const p = 265 + upcast * 10
for (const t of targets) {
  const sv = save(t, "敏捷")
  if (!sv.ok) {
    damage(t, p, { type: "力场", noAttackRoll: true, modifier: 0, upcastBonus: false })
    if (t.hp <= 0) hint(t.name + "：HP 因此降至 0，被解离（直接死亡），随身物品化为灰尘。")
  } else {
    damage(t, p, { type: "力场", modifier: -2, noAttackRoll: true, upcastBonus: false })
  }
}
hint("解离术：可直接解离大型及以下非魔法物件或力场（如力场墙）；巨型及以上物件/力场解离 2m³ 部分；魔法物品不受影响。")
`
  }),
  spell({
    id: 'official.spell.chu-fa-shu',
    name: '触发术',
    ring: 6,
    elemType: '超能力',
    desc: '6 环（塑能·超能力属性，10 分钟/每回合 1 动作，自身，10 日，V/S/M）：预存一个可对自身施放的 5 环及以下 1 动作法术，满足预设触发条件时立即生效并终止触发术；同时只能一个。',
    cast: `
hint("触发术：预存一个可对自己施放的 5 环及以下 1 动作法术（同时消耗两者 PP）；设定触发条件后 10 日内首次满足时随因法术立即生效并终止触发术；同时只能一个触发术，材料不在身上时终止。")
remind("触发术", "持续 10 日。", { turns: 14400, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.lian-suo-shan-dian-lian-zhuang-shan-dian',
    name: '连锁闪电（链状闪电）',
    ring: 6,
    power: 170,
    elemType: '电',
    psType: '特殊',
    desc: '6 环（塑能·电属性，1 动作，12m 受威胁，立即，V/S）：指定首个目标，闪电跳向 6m 内至多 3 个其他目标（各不同）；每个目标敏捷豁免失败受 170 威力电特殊（升环每环 +10），成功 -2。',
    cast: `
const p = 170 + upcast * 10
hint("连锁闪电：列表第一个为首个目标，其余为 6m 内至多 3 个不同跳弹目标（请全部选中，每个目标分别豁免）。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  damage(t, p, { type: "电", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.zhong-shang-shu',
    name: '重伤术',
    ring: 6,
    power: 215,
    elemType: '黯蚀',
    psType: '特殊',
    desc: '6 环（死灵·黯蚀属性，1 动作，12m 受威胁，立即，V/S）：体质豁免失败受 215 威力黯蚀特殊，成功 -2；伤害不能使目标 HP 降至 1 以下；失败时 HP 上限减少等量（1 小时，高等复原可移除）。',
    cast: `
for (const t of targets) {
  const sv = save(t, "体质")
  damage(t, 215, { type: "黯蚀", modifier: sv.ok ? -2 : 0, hpFloor: 1, noAttackRoll: true, upcastBonus: false })
  if (!sv.ok) hint(t.name + "：HP 上限减少等同于所受黯蚀伤害的数值，维持 1 小时（可由高等复原级别效应移除）。")
}
`
  }),
  spell({
    id: 'official.spell.tong-qiang-tie-bi',
    name: '铜墙铁壁',
    ring: 6,
    elemType: '钢',
    desc: '6 环（防护·钢属性，10 分钟/每回合 1 动作，触及，24 小时，V/S/M）：保护至多 10m×10m、高 4m 区域，可设受保护个体与口令；生成过道迷雾、秘法锁门、蛛网楼梯、舞光/魔嘴/臭云/造风/暗示等效应；连续 365 天可永久。',
    cast: `
hint("铜墙铁壁：10 分钟施法，保护至多 10m×10m、高 4m 区域 24 小时；可指定不受影响的个体与口令；可布置过道迷雾（重度遮蔽/迷路）、门秘法锁与幻象、楼梯蛛网（被毁 10 分钟重生）、舞光术/魔嘴术/臭云术/造风术/暗示术等效应（解除魔法可逐个移除）；同一处连续 365 日可永久。")
remind("铜墙铁壁", "持续 24 小时。", { turns: 14400, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.yang-yan-she-xian',
    name: '阳炎射线',
    ring: 6,
    power: 170,
    elemType: '光耀',
    psType: '特殊',
    desc: '6 环（塑能·光耀属性，1 动作，自身 1m 宽 12m 线状，专注至多 1 分钟，V/S）：线形内体质豁免失败受 170 威力光耀特殊并目盲 1 回合，成功 -2 且不目盲；不死/迷宫幻影豁免劣势；每回合可动作重新创造线状光芒；提供 6m 明亮/12m 微光（视为阳光）。',
    statuses: [st('阳炎射线', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
const p = 170
status(caster, "阳炎射线", 10, { source: caster.code })
concentrate(caster)
hint("阳炎射线：自身前方 1m 宽 12m 长线状区域内所有生物（请选中）体质豁免；不死生物与迷宫幻影豁免劣势；专注期间每回合可用动作再次创造线状光芒（不耗 PP）；手中光芒提供 6m 明亮/12m 微光（视为阳光）。")
for (const t of targets) {
  const undead = t.hasType("不死") || t.hasType("幽灵")
  const sv = save(t, "体质", { dis: undead ? 1 : 0 })
  damage(t, p, { type: "光耀", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
  if (!sv.ok) status(t, "目盲", 1)
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  removeStatusBySource(caster, { caster: caster.code, move: "阳炎射线" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.yu-zhi-huan-shu',
    name: '预置幻术',
    ring: 6,
    elemType: '超能力',
    desc: '6 环（幻术·超能力属性，1 动作，12m，直至被解除，V/S/M）：创造不大于 6m³ 的幻象，满足 6m 内视听触发条件时激活并表演至多 5 分钟；物理互动或调查检定可看破；表演后潜伏 10 分钟可再触发。',
    cast: `
hint("预置幻术：12m 内创造不大于 6m³ 幻象并设定 6m 内视听触发条件；激活后按脚本表演至多 5 分钟，之后潜伏 10 分钟可再触发；物理互动暴露幻象，调查检定对抗法术 DC 可看破。")
`
  }),
  spell({
    id: 'official.spell.mo-hun-hu',
    name: '魔魂壶',
    ring: 6,
    elemType: '幽灵',
    desc: '6 环（死灵·幽灵属性，1 分钟/每回合 1 动作，自身，直至被解除，V/S/M）：灵魂进入容器，身体失神；可将灵魂投射至 20m 内尝试附身类人生物（魅力豁免，失败灵魂被替换并控制其身体）；可动作返回；容器被毁或终止时灵魂返回（超 20m 或身体死亡则死亡）。',
    cast: `
hint("魔魂壶：灵魂进入容器持续至被解除（身体失神）；可将灵魂投射 20m 并尝试附身可见类人生物（其魅力豁免，失败则你控制其身体、保留自身思想与智感魅）；可用动作返回容器；容器被毁/法术终止时灵魂返回（身体距 >20m 或已死则死亡）；被防护善恶/防护法阵保护者不可附身。")
`
  })
]
