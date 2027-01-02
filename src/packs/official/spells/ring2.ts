/**
 * PMDnD 官方包 · 法术表 2 环（ring2）
 */
import type { MoveProgram } from '../../../ir'
import { spell, st } from './kit'

export const SPELL_RING2_MOVES: MoveProgram[] = [
  spell({
    id: 'official.spell.bu-mie-ming-yan',
    name: '不灭明焰',
    ring: 2,
    elemType: '火',
    desc: '2 环（塑能·火属性，1 动作，触及，直至被解除，V/S/M）：在物件上制造如火把般的火焰，不发热、不耗氧、无法闷熄。',
    cast: `
hint("不灭明焰：在触碰物件上制造持续直至被解除的火焰，亮度如火把，不发热、不需氧气；可掩盖隐藏但无法闷熄或扑灭。")
`
  }),
  spell({
    id: 'official.spell.zhen-ce-si-xiang',
    name: '侦测思想',
    ring: 2,
    elemType: '超能力',
    desc: '2 环（预言·超能力属性，1 动作，自身，专注至多 1 分钟，V/S）：读取 6m 内可见生物的表面想法；深入需目标感知豁免，失败可得逻辑/情绪/大事，成功则终止；可探测障碍后思想。',
    cast: `
concentrate(caster)
hint("侦测思想：持续期间可读取 6m 内可见且智力>3、懂语言的生物表面想法；用动作深入需目标感知豁免（失败获知逻辑/情绪/大事，成功则法术终止，且目标知晓被窥探）；亦可探测 6m 内看不见的思想（被 40cm 石/4cm 金属/0.5mm 铅阻挡）。")
`
  }),
  spell({
    id: 'official.spell.dong-zhi-wu-ding-wei-shu',
    name: '动植物定位术',
    ring: 2,
    elemType: '草',
    desc: '2 环（预言·草属性仪式，1 动作，自身，立即，V/S）：点名一种动物或植物，获知 5km 内最近个体的相对方位与距离（精确到 10m）。',
    cast: `
hint("动植物定位术：点名或描述一种动物/植物（不含宝可梦）；若 5km 内存在，获知最近个体的相对方位与距离（精确到 10m）。")
`
  }),
  spell({
    id: 'official.spell.bi-shou-zhi-yun',
    name: '匕首之云',
    ring: 2,
    power: 105,
    elemType: '钢',
    psType: '物理',
    desc: '2 环（咒法·钢属性，1 动作，12m 受威胁，专注至多 1 分钟，V/S）：1m³ 区域旋转匕首；生物在区域内开始回合或首次进入时受 105 威力钢物理挥砍（特攻）；升环每环 +10。',
    cast: `
const p = 105 + upcast * 10
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "匕首之云", radius: 0.5, center: centerPt, rounds: 10, maxPerOwner: 1 })
concentrate(caster)
hint("匕首之云：1m³ 区域持续 10 分钟；区域刚出现时不造成伤害；生物在区域内开始回合或首次进入时受 " + p + " 威力钢属性物理挥砍伤害（特攻；施法者受威胁时攻击劣势）。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "匕首之云")) {
  damage(target, 105 + upcast * 10, { type: "钢", aspect: "挥砍", attack: "特攻", def: "物防", upcastBonus: false })
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("匕首之云", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.bu-shi-shu',
    name: '卜筮术',
    ring: 2,
    elemType: '超能力',
    desc: '2 环（预言·超能力属性仪式，1 分钟/每回合 1 动作，自身，立即，V/S/M）：从异界获得吉/凶/吉且凶/无的预示；两次长休间重复使用可能随机。',
    cast: `
hint("卜筮术：获得关于接下来 30 分钟内某行动的结果预示（吉/凶/吉且凶/无，由 DM 暗骰）；同一长休间每多使用一次，随机概率累计 +25%。")
`
  }),
  spell({
    id: 'official.spell.yin-ji-zhan',
    name: '印记斩',
    ring: 2,
    power: 55,
    elemType: '光耀',
    psType: '物理',
    desc: '2 环（塑能·光耀属性，1 附赠动作，自身，专注至多 1 分钟，V）：下一次武器命中额外造成 55 威力光耀物理挥砍；命中隐形目标时使其显形且下次攻击获优势；升环每环 +10。',
    statuses: [st('印记斩', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "印记斩", 10, { source: caster.code })
hint("印记斩：专注期间下一次武器攻击命中额外造成 " + (55 + upcast * 10) + " 威力光耀物理挥砍（不继承攻击动作 -1）；若目标隐形则使其显形、无法隐形且下一次被攻击优势，直至法术终止。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "印记斩" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.bian-ju-shu-suo-xiao-shu',
    name: '变巨术／缩小术',
    ring: 2,
    elemType: '一般',
    desc: '2 环（变化·一般属性，1 动作，6m，专注至多 1 分钟，V/S）：变巨（体型 +1、重量 ×8、力量检定/豁免/力量攻击优势、武器伤害 +0.5、受单体攻击回避 -5）或缩小（反向）。',
    statuses: [
      st('变巨术', { lossOnTurn: 0, abilityCheckMdf: { 力量: 1, 敏捷: 1 }, abilitySaveMdf: { 力量: 1 }, underAttackMdf: 5, tags: ['增益'] }),
      st('缩小术', { lossOnTurn: 0, abilityCheckMdf: { 力量: -1 }, abilitySaveMdf: { 力量: -1 }, underAttackMdf: -5, tags: ['负面'] })
    ],
    params: [{ key: '效应', label: '效应（变巨/缩小）', type: 'string', default: '变巨' }],
    cast: `
concentrate(caster)
const isGrow = 效应 !== "缩小"
for (const t of targets) {
  if (!save(t, "魅力").ok) {
    if (isGrow) status(t, "变巨术", 10, { source: caster.code })
    else status(t, "缩小术", 10, { source: caster.code })
    hint(t.name + "：" + (isGrow ? "变巨——体型 +1、重量 ×8、力量相关检定/豁免/力量攻击优势、武器伤害 +0.5、受单体指向攻击回避 -5、隐匿劣势。" : "缩小——体型 -1、重量 ×1/8、力量相关检定/豁免/力量攻击劣势、武器伤害 -0.5、受单体指向攻击回避 +5、隐匿优势。"))
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "变巨术／缩小术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.shou-hu-zhi-lian',
    name: '守护之链',
    ring: 2,
    elemType: '一般',
    desc: '2 环（防护·一般属性，1 动作，触及，1 小时，V/S/M）：目标 12m 内回避 +1、豁免 +1、受所有伤害修正 -2；其受伤时你也受等量伤害；你 HP 归 0 或相距 >12m 终止。',
    statuses: [st('守护之链', { lossOnTurn: 0, incomingDamageMod: -2, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "守护之链", 600, { source: caster.code })
  attrMod(t, "闪避", 1)
  hint(t.name + "：守护之链 1 小时——距你 12m 内时回避 +1、豁免 +1、受所有伤害修正 -2（已由状态施加 -2）；其每次受伤你受等量伤害；你 HP 归 0 或相距超过 12m 时终止。")
}
`
  }),
  spell({
    id: 'official.spell.an-ding-xin-shen',
    name: '安定心神',
    ring: 2,
    elemType: '妖精',
    desc: '2 环（附魔·妖精属性，1 动作，12m，专注至多 1 分钟，V/S）：4m 半径内类人生物魅力豁免失败者可被压制心智效应或改变态度；可自愿放弃豁免。',
    cast: `
concentrate(caster)
hint("安定心神：12m 内指定点周围 4m 半径内类人生物魅力豁免（可自愿放弃）；失败者由你选择：压制其迷离/魅惑/恍惚/恐慌/畏缩/震慑等心智效应（法术终止后未结束则恢复），或使其对指定生物态度由敌对转冷漠（其被攻击/受害或盟友受损则终止）。")
for (const t of targets) {
  if (!save(t, "魅力").ok) hint(t.name + "：安神生效（请 DM 按上述两选一处理）。")
}
`
  }),
  spell({
    id: 'official.spell.bao-ke-ding-shen-shu',
    name: '宝可定身术',
    ring: 2,
    elemType: '超能力',
    desc: '2 环（附魔·超能力属性，1 动作，12m，专注至多 1 分钟，V/S）：宝可梦感知豁免失败陷入定身；每回合开始可再豁免；CR 在自身 1–2 倍间豁免优势，超过 2 倍免疫；升环按翻倍增加目标。',
    cast: `
concentrate(caster)
hint("宝可定身术：目标为宝可梦生物（非不死但可为迷宫幻影）；CR 高于你两倍免疫，CR 为你 1–2 倍时豁免优势（请 DM 核对并调整参数）。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "定身", 10, { source: caster.code })
    hint(t.name + "：陷入定身；每回合开始可再感知豁免，成功则终止（由回合处理器自动结算）。")
  }
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("定身") && save(target, "感知").ok) {
  removeStatusBySource(target, { caster: caster.code, move: "宝可定身术" })
  hint(target.name + "：定身术 感知豁免成功，定身终止。")
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "宝可定身术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.xun-zhao-xian-jing',
    name: '寻找陷阱',
    ring: 2,
    elemType: '超能力',
    desc: '2 环（预言·超能力属性，1 动作，12m，V/S，立即）：感测 12m 视线范围内的陷阱及其危害形式。',
    cast: `
hint("寻找陷阱：感测 12m 内视线范围内的陷阱（含警报术/守卫刻纹区域、机械陷坑等）及其大致危害形式；不能揭示脆弱地板或隐藏暗沟。")
`
  }),
  spell({
    id: 'official.spell.you-ying-ren-you-ying-zhi-ren',
    name: '幽影刃（幽影之刃）',
    ring: 2,
    power: 90,
    elemType: '超能力',
    psType: '特殊',
    desc: '2 环（幻术·超能力属性，1 附赠动作，自身，专注至多 1 分钟，V/S）：手中幽影剑；主手普通攻击命中造成 90 威力超能力特殊伤害（升环每环 +10），副手 -2；灵巧/轻型/投掷 4m/12m；微光或黑暗中对目标攻击优势。',
    statuses: [st('幽影刃', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "幽影刃", 10, { source: caster.code })
hint("幽影刃：持续 1 分钟；可使用主手普通攻击造成 " + (90 + upcast * 10) + " 威力超能力特殊伤害（副手 -2；享受超能力 STAB，使用特攻与施法关键属性）；具灵巧/轻型/投掷 4m/12m；在微光或黑暗中对目标攻击具有优势；投掷未回手则消散，可附赠动作重现。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "幽影刃（幽影之刃）" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.qiang-hua-shu-xing',
    name: '强化属性',
    ring: 2,
    power: 130,
    elemType: '一般',
    desc: '2 环（变化·一般属性，1 动作，触及，专注至多 1 小时，V/S）：选择一项属性赋予对应优势（熊/牛/猫/鹰/狐/枭）；熊之坚韧额外给予 130 威力护盾。',
    statuses: [
      st('熊之坚韧', { lossOnTurn: 0, abilityCheckMdf: { 体质: 1 }, tags: ['增益'] }),
      st('牛之蛮力', { lossOnTurn: 0, abilityCheckMdf: { 力量: 1 }, tags: ['增益'] }),
      st('猫之优雅', { lossOnTurn: 0, abilityCheckMdf: { 敏捷: 1 }, tags: ['增益'] }),
      st('鹰之威仪', { lossOnTurn: 0, abilityCheckMdf: { 魅力: 1 }, tags: ['增益'] }),
      st('狐之狡黠', { lossOnTurn: 0, abilityCheckMdf: { 智力: 1 }, tags: ['增益'] }),
      st('枭之睿智', { lossOnTurn: 0, abilityCheckMdf: { 感知: 1 }, tags: ['增益'] })
    ],
    params: [{ key: '形态', label: '形态（熊之坚韧/牛之蛮力/猫之优雅/鹰之威仪/狐之狡黠/枭之睿智）', type: 'string', default: '熊之坚韧' }],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (形态 === "牛之蛮力") status(t, "牛之蛮力", 600, { source: caster.code })
  else if (形态 === "猫之优雅") status(t, "猫之优雅", 600, { source: caster.code })
  else if (形态 === "鹰之威仪") status(t, "鹰之威仪", 600, { source: caster.code })
  else if (形态 === "狐之狡黠") status(t, "狐之狡黠", 600, { source: caster.code })
  else if (形态 === "枭之睿智") status(t, "枭之睿智", 600, { source: caster.code })
  else {
    status(t, "熊之坚韧", 600, { source: caster.code })
    shield(t, 130, { power: true, type: "一般" })
  }
  hint(t.name + "：" + 形态 + " 生效 1 小时（对应属性检定优势）；牛之蛮力负重 ×2、猫之优雅高坠高度 -4m 等细节由 DM 处理。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "强化属性" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.yuan-zhu-shu',
    name: '援助术',
    ring: 2,
    power: 40,
    desc: '2 环（防护·任意属性，1 动作，6m，8 小时，V/S）：至多 3 个目标获得 40 威力治疗与 40 威力护盾（升环每环各 +5）；选择视作治疗法术（特防）或护盾法术（物防）。',
    params: [
      { key: '视作护盾法术', label: '视作护盾法术（用物防结算；否则用特防）', type: 'bool', default: false },
      { key: '上限', label: '护盾上限（8 小时）', type: 'number', default: 0 }
    ],
    cast: `
const p = 40 + upcast * 5
const cap = Math.max(0, Number(上限) || 0)
const capNote = cap > 0 ? "（护盾上限记录：" + cap + "）" : ""
for (const t of targets) {
  const atkStat = 视作护盾法术 ? "物防" : "特防"
  heal(t, p, { power: true, attack: atkStat })
  shield(t, p, { power: true, attack: atkStat })
  hint(t.name + "：治疗与护盾各 " + p + " 威力（8 小时），本招式视作" + (视作护盾法术 ? "护盾法术（用物防结算）" : "治疗法术（用特防结算）") + "；护盾上限提升需 DM 处理" + capNote + "。")
}
`
  }),
  spell({
    id: 'official.spell.qiao-ji-shu',
    name: '敲击术',
    ring: 2,
    elemType: '钢',
    desc: '2 环（变化·钢属性，1 动作，12m，立即，V）：解开普通锁/卡死/闩住物件（多锁只开一把）；压制秘法锁 10 分钟；60m 内可闻敲击声。',
    cast: `
hint("敲击术：解开 12m 内可见物件的普通锁/卡死/闩住状态（多锁仅一把）；对秘法锁使其压制 10 分钟；施放时发出 60m 内可闻的响亮敲击声。")
`
  }),
  spell({
    id: 'official.spell.an-shi-shu',
    name: '暗示术',
    ring: 2,
    elemType: '妖精',
    desc: '2 环（附魔·妖精属性，1 动作，6m，专注至多 8 小时，V）：以一两句话暗示一个可听懂语言且非免疫魅惑的生物；感知豁免失败则尽力执行；明显有害行为自动取消；你或同伴伤害它则终止。',
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "感知").ok) {
    hint(t.name + "：受暗示影响，将尽力执行「一两句话的行动暗示」（须合乎情理；明显自残等有害行为自动取消；你或同伴伤害其则法术终止；可设定触发条件）。")
  }
}
`
  }),
  spell({
    id: 'official.spell.yue-hua-zhi-guang',
    name: '月华之光',
    ring: 2,
    power: 135,
    elemType: '光耀',
    psType: '特殊',
    desc: '2 环（塑能·光耀属性，1 动作，12m 受威胁，专注至多 1 分钟，V/S）：1m 半径 8m 高光柱；生物首次进入或回合开始体质豁免失败受 135 威力光耀特殊（升环每环 +10），成功 -2；变形生物豁免劣势；可用动作移动 12m。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "月华之光", radius: 1, center: centerPt, rounds: 10, maxPerOwner: 1 })
concentrate(caster)
hint("月华之光：半径 1m、高 8m 光柱（微光光照），持续 10 分钟；生物首次进入或在区域内开始回合时体质豁免，失败受 " + (135 + upcast * 10) + " 威力光耀特殊伤害，成功 -2；变形生物豁免劣势且失败恢复原形；可用动作移动 12m（请手动移动区域）。区域刚出现时由 DM 决定是否立即结算进入效应。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "月华之光")) {
  const sv = save(target, "体质")
  damage(target, 135 + upcast * 10, { type: "光耀", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("月华之光", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.meng-long-shu',
    name: '朦胧术',
    ring: 2,
    elemType: '幽灵',
    desc: '2 环（幻术·幽灵属性，1 动作，自身，专注至多 1 分钟，V）：针对你的攻击劣势，敌方对你施加负面状态时你的相关豁免具有优势（不依赖视觉/真实视觉/范围效应除外）。',
    statuses: [st('朦胧术', { lossOnTurn: 0, underAttackMdf: -2, abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 }, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "朦胧术", 10, { source: caster.code })
hint("朦胧术：针对你的攻击具有劣势（已用 underAttackMdf -2 近似），敌方对你施加负面状态的豁免具有优势；盲视/真实视觉/范围效应不受影响。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "朦胧术" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.shu-fu-shu',
    name: '树肤术',
    ring: 2,
    elemType: '草',
    desc: '2 环（变化·草属性，1 动作，触及，专注至多 1 小时，V/S）：自愿生物物防 +30（来自状态）。',
    statuses: [st('树肤术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "树肤术", 600, { source: caster.code })
  levelMod(t, "物防", 30)
  hint(t.name + "：物防 +30，持续至多 1 小时。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) {
    if (c.hasStatus("树肤术")) {
      levelMod(c, "物防", -30)
      removeStatusBySource(c, { caster: caster.code, move: "树肤术" })
    }
  }
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.ci-ji-fu-yuan-shu',
    name: '次级复原术',
    ring: 2,
    desc: '2 环（防护·任意属性，1 动作，触及，立即，V/S）：触碰生物，驱散一项疾病或一种负面状态（含 20 层累积状态、属性弱化 15、移动/命中/回避下降等）。',
    cast: `
for (const t of targets) {
  restore(t, "次级")
  hint(t.name + "：已尝试按「次级复原」移除一项负面状态（也可移除 20 层累积状态或属性弱化 15 等）；若移除项需二选一请 DM 确认。")
}
`
  }),
  spell({
    id: 'official.spell.chen-mo-shu',
    name: '沉默术',
    ring: 2,
    elemType: '力场',
    desc: '2 环（幻术·力场属性仪式，1 动作，12m，专注至多 10 分钟，V/S）：半径 4m 球状区域无声；区域内生物耳聋、力场 +1 抗性，无法施放需言语成分的法术。',
    statuses: [st('沉默术·耳聋', { lossOnTurn: 0, typeMdf: { 力场: -1 }, tags: ['负面'] })],
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "沉默术", radius: 4, center: centerPt, rounds: 100, maxPerOwner: 1 })
concentrate(caster)
hint("沉默术：半径 4m 球状区域完全无声（持续至多 10 分钟）；区域内生物耳聋、力场 +1 抗性、无法施放需言语成分的法术；请对区域内生物挂「沉默术·耳聋」状态。")
for (const t of targets) status(t, "沉默术·耳聋", 1, { source: caster.code })
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  zone.remove("沉默术", { caster: caster.code })
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "沉默术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.zhi-liao-dao-yan',
    name: '治疗祷言',
    ring: 2,
    power: 130,
    desc: '2 环（塑能·任意属性，10 分钟/每分钟 1 动作，6m，立即，V）：至多 6 个目标各获 130 威力治疗且治疗掷骰至少 10（升环每环 +20）；对不死/迷宫幻影/构装无效；战斗中可动作咏唱后附赠释放（治疗掷骰至少 5）。',
    cast: `
const p = 130 + upcast * 20
for (const t of targets) {
  heal(t, p, { power: true })
  hint(t.name + "：治疗 " + p + " 威力（掷骰至少 10；对不死生物/迷宫幻影/构装生物无效）；战斗内咏唱施放请 DM 按专注/附赠动作规则处理。")
}
`
  }),
  spell({
    id: 'official.spell.zhu-mu-shu',
    name: '注目术',
    ring: 2,
    elemType: '妖精',
    desc: '2 环（附魔·妖精属性，1 动作，12m，1 分钟，V/S）：目标感知豁免失败后对除你之外生物的察觉检定劣势，直到法术终止或听不到你。',
    statuses: [st('注目术', { lossOnTurn: 0, tags: ['负面'] })],
    params: [{ key: '战斗中', label: '你或同伴正在与目标战斗（目标豁免优势）', type: 'bool', default: false }],
    cast: `
for (const t of targets) {
  if (!save(t, "感知", { adv: 战斗中 ? 1 : 0 }).ok) {
    status(t, "注目术", 10, { source: caster.code })
    hint(t.name + "：对除你之外其他生物的察觉检定具有劣势，持续 1 分钟或直到听不到你；你失能或不能说话则终止。")
  }
}
`
  }),
  spell({
    id: 'official.spell.fu-kong-shu',
    name: '浮空术',
    ring: 2,
    elemType: '飞行',
    desc: '2 环（变化·飞行属性，1 动作，12m，专注至多 10 分钟，V/S）：使目标垂直上升至多 4m 并悬浮（总重 250kg）；非自愿魅力豁免；可用动作升降 4m；终止缓降。',
    statuses: [st('浮空术', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "魅力").ok) {
    status(t, "浮空术", 100, { source: caster.code })
    hint(t.name + "：浮空（上升至多 4m，保持悬浮），仅能靠推拉固定物移动；你可每回合用动作升降至多 4m；法术终止时以 2m/s 缓降。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "浮空术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.nie-si-tu-mo-fa-ling-guang',
    name: '涅斯图魔法灵光',
    ring: 2,
    elemType: '超能力',
    desc: '2 环（幻术·超能力属性，1 动作，触及，24 小时，V/S）：对生物或物件施加以假灵光/伪装，误导预言与侦测法术；连续 30 天同效果可永久。',
    cast: `
hint("涅斯图魔法灵光：在触及生物/物件上设置「虚假灵光」与/或「伪装」效应，持续 24 小时，误导侦测魔法与类别侦测法术；连续 30 天对同一目标施放可永久持续。")
remind("涅斯图魔法灵光", "持续 24 小时（连续 30 天可永久）。", { turns: 14400, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.huo-yan-dao',
    name: '火焰刀',
    ring: 2,
    power: 105,
    elemType: '火',
    psType: '特殊',
    desc: '2 环（塑能·火属性，1 附赠动作，自身，专注至多 10 分钟，V/S）：召唤炽热弯刀（提供 2m 明亮/4m 微光光照）；可用动作以之进行近战攻击，命中造成 105 威力火特殊挥砍（升环每环 +5）；可附赠重新唤出。',
    statuses: [st('火焰刀', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "火焰刀", 100, { source: caster.code })
const p = 105 + upcast * 5
for (const t of targets) {
  damage(t, p, { type: "火", aspect: "挥砍", attack: "特攻", def: "特防", upcastBonus: false })
}
hint("火焰刀：持续至多 10 分钟，提供 2m 明亮/4m 微光光照；可用动作（非攻击动作）进行近战攻击造成 " + p + " 威力火属性特殊挥砍伤害（施法属性）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "火焰刀" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.ling-ti-wu-qi',
    name: '灵体武器',
    ring: 2,
    power: 70,
    elemType: '力场',
    psType: '特殊',
    desc: '2 环（塑能·力场属性，1 附赠动作，12m，专注至多 1 分钟，V/S）：创造浮空武器，施放时近战攻击命中 70 威力力场特殊（升环每环 +10）；后续可用附赠动作移动 4m 并再攻击。',
    statuses: [st('灵体武器', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "灵体武器", 10, { source: caster.code })
const p = 70 + upcast * 10
for (const t of targets) {
  damage(t, p, { type: "力场", attack: "特攻", def: "特防", upcastBonus: false })
}
hint("灵体武器：已创造浮空武器（持续至多 1 分钟）；施放时至多攻击 1 个 1.5m 内目标造成 " + p + " 威力力场特殊伤害；之后每回合可用附赠动作移动 4m 并再攻击。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "灵体武器" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.zhuo-re-she-xian',
    name: '灼热射线',
    ring: 2,
    power: 35,
    elemType: '火',
    psType: '特殊',
    desc: '2 环（塑能·火属性，1 动作，12m 受威胁，立即，V/S）：创造 3 道火焰射线（每升两环 +1 道），每道独立远程攻击命中 35 威力火特殊伤害。',
    cast: `
const rays = 3 + Math.floor(upcast / 2)
hint("灼热射线：共 " + rays + " 道射线，可分配同一或不同目标（请按顺序选中；多余射线落在最后选中的目标）。")
for (let i = 0; i < rays; i++) {
  const idx = i < targets.length ? i : targets.length - 1
  const t = targets[idx]
  if (t) damage(t, 35, { type: "火", upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.zhuo-re-jin-shu',
    name: '灼热金属',
    ring: 2,
    power: 50,
    elemType: '火',
    psType: '特殊',
    desc: '2 环（变化·火属性，1 动作，12m 受威胁，专注至多 1 分钟，V/S）：人造金属物件炽热；接触者受 50 威力火特殊（升环每环 +5）；后续回合可附赠动作再造成伤害；握持者体质豁免失败丢下物件，否则攻击与检定劣势 1 回合。',
    statuses: [st('灼热金属', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
concentrate(caster)
status(caster, "灼热金属", 10, { source: caster.code })
const p = 50 + upcast * 5
for (const t of targets) {
  damage(t, p, { type: "火", noAttackRoll: true, upcastBonus: false })
  if (!save(t, "体质").ok) hint(t.name + "：体质豁免失败，丢下灼热物件（由 DM 执行）。")
  else hint(t.name + "：体质豁免成功仍持握，其所有攻击与技术检定劣势 1 回合。")
}
hint("灼热金属：持续至多 1 分钟；之后每回合可用附赠动作再对接触者造成 " + p + " 威力火属性特殊伤害（不消耗 PP）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "灼热金属" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.chi-yan-fa-qiu',
    name: '炽焰法球',
    ring: 2,
    power: 90,
    elemType: '火',
    psType: '特殊',
    desc: '2 环（咒法·火属性，1 动作，12m 受威胁，专注至多 1 分钟，V/S）：1m 直径火球；周围 1.5m 内开始回合者敏捷豁免失败受 90 威力火特殊（升环每环 +10），成功 -2；附赠动作移动 6m。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "炽焰法球", radius: 1.5, center: centerPt, rounds: 10, maxPerOwner: 1 })
concentrate(caster)
hint("炽焰法球：半径 1.5m 火球（4m 明亮/再 4m 微光光照），持续 10 分钟；回合开始位于其间者敏捷豁免失败受 " + (90 + upcast * 10) + " 威力火特殊伤害，成功 -2；可用附赠动作移动 6m（请手动移动区域并结算路径目标）。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "炽焰法球")) {
  const sv = save(target, "敏捷")
  damage(target, 90 + upcast * 10, { type: "火", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("炽焰法球", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.wu-jian-ding-wei-shu',
    name: '物件定位术',
    ring: 2,
    elemType: '超能力',
    desc: '2 环（预言·超能力属性，1 动作，自身，专注至多 10 分钟，V/S）：感知 200m 内熟悉物件或最近同类物件的方位与移动方向；0.5mm 铅阻挡。',
    cast: `
concentrate(caster)
hint("物件定位术：专注至多 10 分钟，感知 200m 内熟悉物件或最近同类物件的方位与移动方向；0.5mm 铅阻挡则无法定位。")
`
  }),
  spell({
    id: 'official.spell.feng-kuang-guan-mian',
    name: '疯狂冠冕',
    ring: 2,
    elemType: '超能力',
    desc: '2 环（附魔·超能力属性，1 动作，12m，专注至多 1 分钟，V/S）：宝可梦感知豁免失败被魅惑；其回合须先近战攻击你指定目标；每回合开始可再豁免；你须用动作维持控制。',
    statuses: [st('疯狂冠冕', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "魅惑", 10, { source: caster.code })
    status(t, "疯狂冠冕", 10, { source: caster.code })
    hint(t.name + "：被魅惑并戴上疯狂冠冕；其每回合移动前必须近战攻击你指定的身边目标（无目标则正常行动）；你每回合需用动作维持控制；其每回合开始可再感知豁免。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "疯狂冠冕" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.mu-mang-er-long-shu',
    name: '目盲／耳聋术',
    ring: 2,
    elemType: '恶',
    desc: '2 环（死灵·恶属性，1 动作，6m，1 分钟，V）：目标体质豁免失败陷入目盲或耳聋（由你选择）；每回合开始可再豁免；升环按翻倍增加目标。',
    params: [{ key: '效果', label: '效果（目盲/耳聋）', type: 'string', default: '目盲' }],
    cast: `
for (const t of targets) {
  if (!save(t, "体质").ok) {
    if (效果 === "耳聋") status(t, "耳聋", 10, { source: caster.code })
    else status(t, "目盲", 10, { source: caster.code })
    hint(t.name + "：陷入" + (效果 === "耳聋" ? "耳聋" : "目盲") + " 1 分钟；每回合开始可再体质豁免终止。")
  }
}
`
  }),
  spell({
    id: 'official.spell.mi-fa-suo',
    name: '秘法锁',
    ring: 2,
    elemType: '钢',
    desc: '2 环（防护·钢属性，1 动作，触及，直到被解除，V/S/M）：锁闭门/窗/箱子/出入口；可设置允许生物与密语；破坏/撬锁 DC +10；被敲击术压制 10 分钟。',
    cast: `
hint("秘法锁：使触及的闭合物件锁闭至被解除；可设置允许正常开启的生物与 1.5m 内念出则压制 1 分钟的密语；破坏/撬锁 DC +10；敲击术可使其压制 10 分钟。")
`
  }),
  spell({
    id: 'official.spell.fen-sui-yin-bo',
    name: '粉碎音波',
    ring: 2,
    power: 105,
    elemType: '力场',
    psType: '特殊',
    desc: '2 环（塑能·力场属性，1 动作，12m 受威胁，立即，V/S）：2m 半径内体质豁免失败受 105 威力力场特殊（升环每环 +10），成功 -2；无机/钢/岩石/地面生物豁免劣势。',
    cast: `
const p = 105 + upcast * 10
hint("粉碎音波：12m 内指定点周围 2m 半径内所有生物（请选中）；非魔法无主物件也受伤害。")
for (const t of targets) {
  const hard = t.hasType("钢") || t.hasType("岩石") || t.hasType("地面")
  const sv = save(t, "体质", { dis: hard ? 1 : 0 })
  damage(t, p, { type: "力场", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.jing-ji-cong-sheng',
    name: '荆棘丛生',
    ring: 2,
    power: 40,
    elemType: '草',
    psType: '物理',
    desc: '2 环（变化·草属性，1 动作，12m 受威胁，专注至多 10 分钟，V/S/M）：4m 区域困难地形并隐藏；生物进入或移动每 1m 受 40 威力草物理穿刺伤害。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "荆棘丛生", radius: 4, center: centerPt, rounds: 100, maxPerOwner: 1 })
concentrate(caster)
hint("荆棘丛生：半径 4m 区域困难地形并刻意伪装；未目击施放的生物需察觉检定对抗法术 DC 才能发现；进入或在区域内移动每 1m 受 40 威力草属性物理穿刺伤害（施法者受威胁时攻击劣势，请按移动距离手动结算）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("荆棘丛生", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.zhu-wang-shu',
    name: '蛛网术',
    ring: 2,
    power: 40,
    elemType: '火',
    psType: '特殊',
    desc: '2 环（咒法·虫属性，1 动作，12m，专注至多 1 小时，V/S）：4m³ 蛛网困难地形并轻度遮蔽；回合开始或进入者力量豁免失败被束缚；可燃（明火 1 轮烧尽，燃烧区域 40 火特殊状态伤害）。',
    statuses: [st('蛛网束缚', { lossOnTurn: 0, cannotMove: true, tags: ['负面'] })],
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "蛛网术", radius: 2, center: centerPt, rounds: 600, maxPerOwner: 1 })
concentrate(caster)
hint("蛛网术：4m³ 区域困难地形 + 轻度遮蔽；未固定在两固体间会在你下回合开始时坍塌（请确认场地）；明火 1 轮烧尽，燃烧区域内开始回合者受 40 威力火特殊状态伤害；束缚者可用动作再豁免或队友协助解除。")
for (const t of targets) {
  if (!save(t, "力量").ok) status(t, "蛛网束缚", 10, { source: caster.code })
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "蛛网术") && !target.hasStatus("蛛网束缚")) {
  if (!save(target, "力量").ok) status(target, "蛛网束缚", 1)
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  zone.remove("蛛网术", { caster: caster.code })
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "蛛网术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.zhu-xing-shu',
    name: '蛛行术',
    ring: 2,
    elemType: '虫',
    desc: '2 环（变化·虫属性，1 动作，触及，1 小时，V/S）：目标可在垂直表面与天花板移动（双手空闲），攀爬消耗 1 倍移动力。',
    statuses: [st('蛛行术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "蛛行术", 600, { source: caster.code })
  hint(t.name + "：可在垂直表面与天花板移动且无需用手，攀爬消耗 1 倍移动力，持续 1 小时。")
}
`
  }),
  spell({
    id: 'official.spell.xing-dong-wu-zong',
    name: '行动无踪',
    ring: 2,
    elemType: '恶',
    desc: '2 环（防护·恶属性，1 动作，自身，专注至多 1 小时，V/S）：6m 内若干生物隐匿 +10 且不留踪迹，无法被非魔法手段追踪。',
    statuses: [st('行动无踪', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "行动无踪", 600, { source: caster.code })
  hint(t.name + "：隐匿检定 +10，且不会被非魔法手段追踪、不留下足迹或其他踪迹。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "行动无踪" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.shuai-ruo-she-xian',
    name: '衰弱射线',
    ring: 2,
    elemType: '黯蚀',
    desc: '2 环（死灵·黯蚀属性，1 动作，12m 受威胁，1 分钟，V/S）：目标体质豁免失败则在持续期间力量属性的 D20 检定具有劣势；每回合开始可再豁免。',
    statuses: [st('衰弱射线', { lossOnTurn: 0, abilityCheckMdf: { 力量: -1 }, abilitySaveMdf: { 力量: -1 }, tags: ['负面'] })],
    cast: `
for (const t of targets) {
  if (!save(t, "体质").ok) {
    status(t, "衰弱射线", 10, { source: caster.code })
    hint(t.name + "：力量检定/豁免及以力量为关键属性的攻击具有劣势（已通过状态施加力量检定/豁免劣势），持续 1 分钟；每回合开始可再体质豁免。")
  }
}
`
  }),
  spell({
    id: 'official.spell.jing-jie-zhi-jian-jing-jie-jian-zhen',
    name: '警戒之箭（警戒箭阵）',
    ring: 2,
    power: 90,
    elemType: '一般',
    psType: '物理',
    desc: '2 环（变化·任意属性，1 动作，触及，8 小时，V/S/M）：四支箭警戒 6m 区域；生物首次进入或回合开始被一箭射击，敏捷豁免失败受 90 威力伤害，箭毁；四箭尽则终止。',
    vars: [{ key: '警戒箭数', label: '剩余警戒箭数', scope: 'caster', initial: 4, lifetime: 'encounter' }],
    cast: `
vars.警戒箭数 = 4
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "警戒箭阵", radius: 6, center: centerPt, rounds: 4800, maxPerOwner: 1 })
hint("警戒之箭：6m 半径区域持续 8 小时，共 4 支箭；生物首次进入或回合开始被射击，敏捷豁免失败受 90 威力伤害（伤害属性/物特/性相随箭，加成用施法属性），每触发一次摧毁 1 支箭（由回合处理器自动结算）。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.code !== caster.code && zone.inZone(target, "警戒箭阵") && vars.警戒箭数 > 0) {
  const sv = save(target, "敏捷")
  if (!sv.ok) {
    damage(target, 90, { type: "一般", aspect: "穿刺", attack: "物攻", def: "物防", noAttackRoll: true, upcastBonus: false })
    vars.警戒箭数 = vars.警戒箭数 - 1
    if (vars.警戒箭数 <= 0) {
      zone.remove("警戒箭阵", { caster: caster.code })
      hint("警戒箭阵：四支箭已全部摧毁，法术终止。")
    }
  }
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.shi-po-yin-xing',
    name: '识破隐形',
    ring: 2,
    elemType: '超能力',
    desc: '2 环（预言·超能力属性，1 动作，自身，1 小时，V/S）：看见隐形生物与物件，也可看见反转位面的半透明存在。',
    statuses: [st('识破隐形', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
status(caster, "识破隐形", 600)
hint("识破隐形：持续 1 小时，可看见隐形生物/物件以及反转位面的半透明存在。")
`
  }),
  spell({
    id: 'official.spell.cheng-shi-zhi-yu',
    name: '诚实之域',
    ring: 2,
    elemType: '超能力',
    desc: '2 环（附魔·超能力属性，1 动作，12m，10 分钟，V/S）：3m 半径区域内开始或首次进入者魅力豁免，失败则区域内不能故意说谎；你知道每人是否豁免成功。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "诚实之域", radius: 3, center: centerPt, rounds: 100, maxPerOwner: 1 })
hint("诚实之域：半径 3m 区域 10 分钟；生物进入或在区域内开始回合时魅力豁免（由回合处理器结算），失败者区域内不能故意说谎；你知晓每个生物豁免成败，可闪烁其词但不可超出实话。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "诚实之域") && target.code !== caster.code) {
  const sv = save(target, "魅力")
  hint(target.name + "：诚实之域 魅力豁免" + (sv.ok ? "成功（可故意说谎）。" : "失败（区域内不能故意说谎）。"))
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.mi-zong-bu',
    name: '迷踪步',
    ring: 2,
    elemType: '飞行',
    desc: '2 环（咒法·飞行属性，1 附赠动作，自身，立即，V）：传送到 6m 内可见且未被占据的位置；2 回合冷却。',
    metaExtra: { cooldown: 2 },
    cast: `
hint("迷踪步：传送到至多 6m 内一个你能看见且未被占据的位置（需开启地图控制移动棋子）；本招式 2 回合冷却。")
`
  }),
  spell({
    id: 'official.spell.zao-feng-shu',
    name: '造风术',
    ring: 2,
    elemType: '飞行',
    desc: '2 环（塑能·飞行属性，1 动作，自身 3m 宽 12m 远，专注至多 10 分钟，V/S）：线状强风；区域内开始回合者力量豁免失败沿风向推离 3m；逆风移动力消耗 +1 倍；可吹散毒气雾气、吹熄火焰。',
    cast: `
concentrate(caster)
hint("造风术：3m 宽 12m 远线状强风（8 级）；区域开始时力量豁免失败沿风向推开 3m；迎风移动多耗 1 倍移动力；吹散毒气/雾气并吹熄无保护火焰；可附赠动作改变方向。")
for (const t of targets) {
  if (!save(t, "力量").ok) push(t, 3)
}
`
  }),
  spell({
    id: 'official.spell.jing-ying-shu',
    name: '镜影术',
    ring: 2,
    elemType: '超能力',
    desc: '2 环（幻术·超能力属性，1 动作，自身，1 分钟，V/S）：3 个幻象分身；被攻击时掷 d20 判定是否命中分身（3/2/1 个分身分别为 16/14/11 以上命中本体）；分身被命中即毁，全毁则终止。',
    statuses: [st('镜影术', { lossOnTurn: 0, tags: ['增益'] })],
    vars: [{ key: '镜像数量', label: '剩余分身数量', scope: 'caster', initial: 3, lifetime: 'cast' }],
    cast: `
vars.镜像数量 = 3
status(caster, "镜影术", 10)
hint("镜影术：3 个分身（剩余 3/2/1 时攻击者需掷 16/14/11 或更高才命中本体，否则命中并被摧毁 1 个分身）；已由 onAttacked 自动判定；范围效应同时命中本体与全部分身。")
`,
    handlers: [
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code && target.hasStatus("镜影术") && vars.镜像数量 > 0) {
  const need = vars.镜像数量 >= 3 ? 16 : vars.镜像数量 === 2 ? 14 : 11
  const roll = d20()
  if (roll < need) {
    preventDamage()
    vars.镜像数量 = vars.镜像数量 - 1
    hint("镜影术：d20=" + roll + " < " + need + "，攻击命中分身并被摧毁；剩余分身 " + vars.镜像数量 + "。")
    if (vars.镜像数量 <= 0) {
      removeStatus(caster, "镜影术")
      hint("镜影术：全部分身被毁，法术终止。")
    }
  }
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.fang-hu-du-su',
    name: '防护毒素',
    ring: 2,
    elemType: '地面',
    desc: '2 环（防护·地面属性，1 动作，触及，1 小时，V/S）：驱散中毒/剧毒/被下毒之一；持续期间对抗毒素豁免优势且毒属性 +1 抗性。',
    statuses: [st('防护毒素', { lossOnTurn: 0, typeMdf: { 毒: -1 }, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  if (t.hasStatus("剧毒")) removeStatus(t, "剧毒", 1)
  else if (t.hasStatus("被下毒")) removeStatus(t, "被下毒", 1)
  else if (t.hasStatus("中毒")) removeStatus(t, "中毒", 1)
  status(t, "防护毒素", 600, { source: caster.code })
  hint(t.name + "：驱散一种毒素状态，持续 1 小时对抗毒素/中毒/剧毒/被下毒豁免优势，并获毒属性 +1 抗性（已通过状态施加 typeMdf）。")
}
`
  }),
  spell({
    id: 'official.spell.yin-xing-shu',
    name: '隐形术',
    ring: 2,
    elemType: '幽灵',
    desc: '2 环（幻术·幽灵属性，1 动作，触及，专注至多 1 小时，V/S）：目标及随身物品隐形；目标攻击、施法或使用大部分动作后法术终止；升环按翻倍增加目标。',
    statuses: [st('隐形术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "隐形术", 600, { source: caster.code })
  hint(t.name + "：隐形（含着装与携带物），持续至专注结束；其发动攻击、施放招式/法术或使用大部分动作后法术终止（请手动移除状态）。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "隐形术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.ma-you-fu-qiang-suan-jian',
    name: '马友夫强酸箭',
    ring: 2,
    power: 75,
    elemType: '酸',
    psType: '特殊',
    desc: '2 环（塑能·酸属性，1 动作，12m 受威胁，立即，V/S）：远程攻击命中造成 75 威力酸特殊伤害（升环每环两段各 +5），下回合开始再受 25 威力酸特殊；每次受伤体质豁免失败得 2 层溶解；未命中则二段伤害 -2。',
    statuses: [st('强酸箭', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
const p1 = 75 + upcast * 5
const p2 = 25 + upcast * 5
for (const t of targets) {
  const r = damage(t, p1, { type: "酸", upcastBonus: false })
  const hitOk = r.hit
  if (!hitOk) hint(t.name + "：强酸箭未命中，下一回合第二段伤害修正 -2。")
  else if (!save(t, "体质").ok) status(t, "溶解", 2)
  status(t, "强酸箭", 1, { source: caster.code })
}
hint("马友夫强酸箭：目标下一回合开始时受 " + p2 + " 威力酸属性特殊状态伤害（未命中则 -2），并再体质豁免失败 +2 溶解。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("强酸箭")) {
  statusDamage(target, 25 + upcast * 5, { type: "酸" })
  if (!save(target, "体质").ok) status(target, "溶解", 2)
  removeStatus(target, "强酸箭", 1)
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.mei-ying-zhi-li',
    name: '魅影之力',
    ring: 2,
    power: 90,
    elemType: '超能力',
    psType: '特殊',
    desc: '2 环（幻术·超能力属性，1 动作，12m 受威胁，专注至多 1 分钟，V/S）：智力豁免失败则创造仅目标可见的幻象；目标深信不疑，每回合开始你可在幻象伤害区域/生物 1.5m 内造成 90 威力超能力特殊伤害；目标可动作智力对抗看破。',
    statuses: [st('魅影之力', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "智力").ok) {
    status(t, "魅影之力", 10, { source: caster.code })
    hint(t.name + "：受魅影之力影响，深信幻象为真；你要每回合开始在其位于幻象伤害区域或幻象生物 1.5m 内时造成 90 威力超能力特殊伤害（由回合处理器结算）；目标可用动作智力对抗检定看破（成功则专注终止）。")
  }
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) {
    if (c.hasStatus("魅影之力")) {
      damage(c, 90, { type: "超能力", noAttackRoll: true, upcastBonus: false })
    }
  }
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "魅影之力" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.mo-hua-wu-qi',
    name: '魔化武器',
    ring: 2,
    elemType: '钢',
    desc: '2 环（变化·钢属性，1 附赠动作，触及，1 小时，V/S）：非魔法武器变魔法武器，攻击掷骰 +2（4 环 +3、6 环 +4）。',
    statuses: [st('魔化武器', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
const bonus = ring >= 6 ? 4 : ring >= 4 ? 3 : 2
status(caster, "魔化武器", 600)
hint("魔化武器：目标非魔法武器视为魔法武器并获攻击掷骰 +" + bonus + "，持续 1 小时。")
`
  }),
  spell({
    id: 'official.spell.mo-zui-shu',
    name: '魔嘴术',
    ring: 2,
    elemType: '超能力',
    desc: '2 环（幻术·超能力属性仪式，1 分钟/每回合 1 动作，6m，直至被解除，V/S/M）：将至多 200 字节信息植入物件，满足 6m 内视听条件时以你的声音复述。',
    cast: `
hint("魔嘴术：向 6m 内未着装/携带物件植入至多 200 字节信息；预设 6m 内视听触发条件，触发时以你的声音和音量复述；可设定复述一次或每次触发复述。")
`
  }),
  spell({
    id: 'official.spell.mo-sheng-shu',
    name: '魔绳术',
    ring: 2,
    elemType: '超能力',
    desc: '2 环（变化·超能力属性，1 动作，触及，1 小时，V/S）：12m 绳子竖起，顶端通往异次元空间，可容纳至多 8 个中型及以下生物。',
    cast: `
hint("魔绳术：12m 绳索竖起，顶端隐形入口通往异次元空间，持续 1 小时，可容纳至多 8 个中型或更小生物；攻击与法术无法进出，内部可通过 60cm×100cm 窗口观察；终止时内部一切掉落。")
remind("魔绳术", "持续 1 小时。", { turns: 600, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.hei-an-shu',
    name: '黑暗术',
    ring: 2,
    elemType: '幽灵',
    desc: '2 环（塑能·幽灵属性，1 动作，12m，专注至多 10 分钟，V）：半径 3m 魔法黑暗，黑暗视觉与普通光照均无法看穿；解除区域内 2 环及以下造光法术。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "黑暗术", radius: 3, center: centerPt, rounds: 100, maxPerOwner: 1 })
concentrate(caster)
hint("黑暗术：半径 3m 魔法黑暗（绕过拐角），黑暗视觉与非魔法光照均无法看穿；区域内 2 环及以下造光法术被解除（由 DM 处理）；若目标为持握物件可跟随移动。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("黑暗术", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.hei-an-shi-jue',
    name: '黑暗视觉',
    ring: 2,
    elemType: '幽灵',
    desc: '2 环（变化·幽灵属性，1 动作，触及，8 小时，V/S）：目标获得 12m 黑暗视觉。',
    statuses: [st('黑暗视觉', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "黑暗视觉", 600, { source: caster.code })
  hint(t.name + "：获得 12m 黑暗视觉，持续 8 小时。")
}
`
  })
]
