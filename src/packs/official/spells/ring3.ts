/**
 * PMDnD 官方包 · 法术表 3 环（ring3）
 */
import type { MoveProgram } from '../../../ir'
import { spell, st } from './kit'

export const SPELL_RING3_MOVES: MoveProgram[] = [
  spell({
    id: 'official.spell.jia-si-shu',
    name: '假死术',
    ring: 3,
    elemType: '幽灵',
    desc: '3 环（死灵·幽灵属性仪式，1 动作，触及，1 小时，V/S）：目标看似死亡（目盲、失能、移动力 0），除超能力属性外全属性 +2 抗性；抑制疾病/中毒状态；可用动作再次触碰解除。',
    statuses: [st('假死术', { lossOnTurn: 0, typeMdf: { 一般: -2, 力场: -2, 格斗: -2, 飞行: -2, 毒: -2, 酸: -2, 地面: -2, 岩石: -2, 虫: -2, 幽灵: -2, 钢: -2, 火: -2, 水: -2, 草: -2, 电: -2, 冰: -2, 龙: -2, 恶: -2, 妖精: -2, 光耀: -2, 黯蚀: -2 }, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "假死术", 600, { source: caster.code })
  hint(t.name + "：呈现死亡状态（目盲、失能、移动力 0），除超能力外所有属性 +2 抗性（已通过状态 typeMdf 近似）；疾病/中毒状态被抑制；肉体与法术检测均显示死亡，持续 1 小时或主动触碰解除。")
}
`
  }),
  spell({
    id: 'official.spell.cui-mian-tu-wen',
    name: '催眠图纹',
    ring: 3,
    elemType: '超能力',
    desc: '3 环（幻术·超能力属性，1 动作，12m，专注至多 1 分钟，S/M）：6m 立方区域内看见图纹者感知豁免失败被魅惑并失神（移动力 0），受伤/摇醒或每回合再豁免成功则解除。',
    statuses: [st('催眠图纹', { lossOnTurn: 0, cannotMove: true, tags: ['负面'] })],
    cast: `
concentrate(caster)
hint("催眠图纹：12m 内指定点 6m 立方区域内看见图纹的生物（请选中）感知豁免。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "魅惑", 10, { source: caster.code })
    status(t, "催眠图纹", 10, { source: caster.code })
    hint(t.name + "：被魅惑并陷入失神（移动力 0，不视为可被次级复原驱散的失能）；受伤或被摇醒或每回合开始感知豁免成功则解除。")
  }
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("催眠图纹") && save(target, "感知").ok) {
  removeStatusBySource(target, { caster: caster.code, move: "催眠图纹" })
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "催眠图纹" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.yuan-su-wu-qi',
    name: '元素武器',
    ring: 3,
    elemType: '一般',
    desc: '3 环（变化·一般属性，1 附赠动作，触及，专注至多 1 小时，V/S）：非魔法武器变魔法，攻击掷骰 +3（4 环起每环 +1），伤害属性变为所选属性；专注期间可附赠动作改建属性。',
    statuses: [st('元素武器', { lossOnTurn: 0, tags: ['增益'] })],
    params: [{ key: '属性', label: '伤害属性（酸/冰/火/电/力场或拥有的属性）', type: 'string', default: '火' }],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "元素武器", 600, { source: caster.code })
  hint(t.name + "：所持非魔法武器视为魔法武器，攻击掷骰 +" + (3 + upcast) + "，伤害属性变为「" + 属性 + "」；专注期间可用附赠动作更改属性（不耗 PP）。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "元素武器" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.jia-su-shu',
    name: '加速术',
    ring: 3,
    elemType: '飞行',
    desc: '3 环（变化·飞行属性，1 动作，6m，专注至多 1 分钟，V/S）：目标每回合可多做一个动作；法术终止时陷入等于受术回合数的睡眠（至少 1 回合，无法驱散）。',
    statuses: [st('加速术', { lossOnTurn: 0, actionMdf: 1, tags: ['增益'] })],
    vars: [{ key: '加速回合', label: '加速持续回合数', scope: 'caster', initial: 0, lifetime: 'cast' }],
    cast: `
concentrate(caster)
vars.加速回合 = 0
for (const t of targets) {
  status(t, "加速术", 10, { source: caster.code })
  hint(t.name + "：每回合可额外执行一个动作（限制：附赠动作、疾走等按 DM 裁定）；持续至专注结束。")
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("加速术")) vars.加速回合 = vars.加速回合 + 1
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  const turns = Math.max(1, Number(vars.加速回合) || 1)
  for (const c of allCreatures()) {
    if (c.hasStatus("加速术")) {
      removeStatusBySource(c, { caster: caster.code, move: "加速术" })
      status(c, "睡眠", turns)
      hint(c.name + "：加速术终止，陷入 " + turns + " 回合睡眠（无法被驱散）。")
    }
  }
  vars.加速回合 = 0
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.shi-zi-jun-pi-feng',
    name: '十字军披风',
    ring: 3,
    power: 30,
    elemType: '光耀',
    psType: '物理',
    desc: '3 环（塑能·光耀属性，1 动作，自身，专注至多 1 分钟，V）：6m 灵光内友方武器攻击命中额外造成 30 威力光耀物理（性相同武器）或特殊伤害（施放时二选一）。',
    statuses: [st('十字军披风', { lossOnTurn: 0, tags: ['增益'] })],
    params: [{ key: '特殊伤害', label: '额外伤害视为特殊（否则物理）', type: 'bool', default: false }],
    cast: `
concentrate(caster)
status(caster, "十字军披风", 10, { source: caster.code })
hint("十字军披风：6m 灵光随你移动；灵光内非敌对生物武器攻击命中额外造成 30 威力光耀" + (特殊伤害 ? "特殊" : "物理（性相同武器）") + "伤害（请手动追加）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "十字军披风" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.zhao-lei-shu',
    name: '召雷术',
    ring: 3,
    power: 130,
    elemType: '电',
    psType: '特殊',
    desc: '3 环（咒法·电属性，1 动作，24m 受威胁，专注至多 10 分钟，V/S）：高空生成雷云；指定 1.5m 内生物敏捷豁免失败受 130 威力电特殊（升环每环 +10），成功 -2；后续每回合可用动作再次落雷（不耗 PP）。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "召雷术·雷云", radius: 12, center: centerPt, rounds: 100, maxPerOwner: 1 })
concentrate(caster)
const p = 130 + upcast * 10
const wet = (Number(env.get("下雨")) || 0) >= 10
hint("召雷术：高空雷云（半径 12m 柱状，持续 10 分钟）；需能看到天空（室内受限则法术失败）。首次落雷 1.5m 范围敏捷豁免；后续每回合可用动作再次落雷（不耗 PP，受威胁时劣势）" + (wet ? "；室外下雨≥10 层：伤害修正 +1" : "") + "。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  damage(t, p, { type: "电", modifier: (sv.ok ? -2 : 0) + (wet ? 1 : 0), noAttackRoll: true, upcastBonus: false })
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("召雷术·雷云", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.xi-xue-gui-zhi-chu',
    name: '吸血鬼之触',
    ring: 3,
    power: 105,
    elemType: '黯蚀',
    psType: '特殊',
    desc: '3 环（死灵·黯蚀属性，1 攻击动作，触及，专注至多 1 分钟，V/S）：近战攻击命中 105 威力黯蚀特殊（升环每环 +5）并回复伤害一半 HP；目标魅力豁免失败得 3 层诅咒；专注期间每回合可用攻击动作重复（不耗 PP）。',
    cast: `
concentrate(caster)
const p = 105 + upcast * 5
for (const t of targets) {
  const r = damage(t, p, { type: "黯蚀", upcastBonus: false })
  if (r.hit) {
    heal(caster, r.damage * 0.5, {})
    if (!save(t, "魅力").ok) status(t, "诅咒", 3)
    hint(t.name + "：专注期间每回合可用攻击动作再次发动吸血鬼之触（不耗 PP）。")
  }
}
`
  }),
  spell({
    id: 'official.spell.ha-da-zhi-yu',
    name: '哈达之欲',
    ring: 3,
    power: 40,
    elemType: '冰',
    psType: '特殊',
    desc: '3 环（咒法·黯蚀属性，1 动作，12m 受威胁，专注至多 1 分钟，V/S）：4m 半径虚无区域，无法被光照亮，完全进入者目盲；困难地形；回合开始受 40 威力冰特殊，并敏捷豁免失败再受 40 威力酸特殊。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "哈达之欲", radius: 4, center: centerPt, rounds: 10, maxPerOwner: 1 })
concentrate(caster)
hint("哈达之欲：半径 4m 虚无区域（无法照亮、困难地形、6m 内可闻低语）；完全进入者目盲；区域内开始回合者受 40 威力冰特殊，并敏捷豁免失败再受 40 威力酸特殊（已由回合处理器结算）。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "哈达之欲")) {
  damage(target, 40, { type: "冰", noAttackRoll: true, upcastBonus: false })
  if (!save(target, "敏捷").ok) damage(target, 40, { type: "酸", noAttackRoll: true, upcastBonus: false })
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("哈达之欲", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.hui-sheng-shu',
    name: '回生术',
    ring: 3,
    power: 135,
    desc: '3 环（死灵·任意属性，1 动作，触及，立即，V/S/M）：濒死生物获得 135 威力治疗（施法属性），脱离濒死时不丢失动作并可立即解除倒地；可选复活刚死亡 1 分钟内的生物至 1 HP。',
    cast: `
for (const t of targets) {
  heal(t, 135, { power: true })
  hint(t.name + "：获得 135 威力治疗；若因此脱离濒死则不丢失动作并可立即解除倒地；可选复活 1 分钟内死亡生物至 1 HP（需 DM 允许，不能复活老死或恢复失去部位）。")
}
`
  }),
  spell({
    id: 'official.spell.hui-bi-zhen-ce',
    name: '回避侦测',
    ring: 3,
    elemType: '超能力',
    desc: '3 环（防护·超能力属性，1 动作，触及，8 小时，V/S/M）：目标（自愿生物、地点或 ≤2m 物件）无法被预言魔法侦测或探知传感器感测。',
    cast: `
hint("回避侦测：目标 8 小时内不能被预言魔法作为目标，也无法被探知传感器感测。")
remind("回避侦测", "持续 8 小时。", { turns: 4800, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.shou-wei-ke-wen',
    name: '守卫刻纹',
    ring: 3,
    power: 170,
    elemType: '力场',
    psType: '特殊',
    desc: '3 环（防护·一般属性，1 小时/每回合 1 动作，触及，直到被解除或触发，V/S/M）：刻画爆炸符文（4m 内敏捷豁免失败受 170 威力所选属性特殊，升环每环 +10）或储备 3 环及以下法术的法术符文。',
    cast: `
hint("守卫刻纹：在表面/可闭合物件上刻画近乎隐形的符文（4m 内可辨，主动调查需智力或感知对抗检定）；设定触发条件与排除对象。爆炸符文：4m 内每个生物敏捷豁免，失败受 " + (170 + upcast * 10) + " 威力所选属性（酸/冰/火/电/力场）特殊伤害，成功 -2；法术符文：可储备 3 环或以下已准备法术待触发施放。")
remind("守卫刻纹", "持续至被解除或触发。", { turns: 9999, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.qiao-yan-shu',
    name: '巧言术',
    ring: 3,
    elemType: '超能力',
    desc: '3 环（预言·超能力属性，1 动作，触及，1 小时，V）：目标能听懂任何语言，且其所说的话语任何懂至少一门语言的聆听者都能听懂。',
    cast: `
hint("巧言术：目标 1 小时内能听懂任何语言；其说话时任何掌握至少一门语言的生物都能听懂。")
remind("巧言术", "持续 1 小时。", { turns: 600, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.xi-wang-xin-biao',
    name: '希望信标',
    ring: 3,
    desc: '3 环（防护·任意属性，1 动作，6m，专注至多 1 分钟，V/S）：任意数量生物感知豁免与死亡豁免优势，且接受治疗时治疗掷骰至少为 19。',
    statuses: [st('希望信标', { lossOnTurn: 0, abilitySaveMdf: { 感知: 1 }, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "希望信标", 10, { source: caster.code })
  hint(t.name + "：感知豁免与死亡豁免具有优势（已施加感知豁免优势近似），接受治疗时治疗掷骰至少为 19。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "希望信标" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.kong-ju-shu',
    name: '恐惧术',
    ring: 3,
    elemType: '恶',
    desc: '3 环（幻术·恶属性，1 动作，自身 6m 锥状，专注至多 1 分钟，V/S）：感知豁免失败者丢下持握物并恐慌，其回合须疾走远离你；在视线外或距你 >12m 开始回合可再豁免（成功转为 15 层恍惚）。',
    aim: { shape: 'cone', range: 6, angle: 90, side: 'any' },
    cast: `
concentrate(caster)
hint("恐惧术：自身前方 6m 锥状范围内所有生物（请选中）感知豁免。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "恐慌", 10, { source: caster.code })
    hint(t.name + "：丢弃持握物并恐慌 1 分钟；其回合必须疾走远离你；在视线外或距你超过 12m 开始回合时再感知豁免，成功则终止并改为 15 层恍惚。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "恐惧术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.zhou-ming-shu',
    name: '昼明术',
    ring: 3,
    elemType: '光耀',
    desc: '3 环（塑能·光耀属性，1 动作，12m，1 小时，V/S）：12m 明亮/24m 微光光照；解除 3 环及以下造暗法术；战斗中可专注 1 分钟使区域获得 5 层暴晒或强烈光照。',
    params: [
      { key: '战斗中保持专注', label: '战斗中保持专注（1 分钟）', type: 'bool', default: false },
      { key: '光照类型', label: '光照类型（强烈光照/暴晒）', type: 'string', default: '强烈光照' }
    ],
    cast: `
hint("昼明术：12m 明亮 / 24m 微光光照，持续 1 小时；区域内 3 环及以下造暗法术被解除。")
if (战斗中保持专注) {
  concentrate(caster)
  env.set(光照类型, 5)
  hint("昼明术专注：区域获得 5 层" + 光照类型 + "；失去专注时立即结束。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) env.set("强烈光照", 0)
`
      }
    ]
  }),
  spell({
    id: 'official.spell.zhi-wu-jiao-tan',
    name: '植物交谈',
    ring: 3,
    elemType: '草',
    desc: '3 环（变化·草属性，1 动作，自身 6m，10 分钟，V/S）：与 6m 内植物沟通；可让植物困难地形变普通或反之；令纠缠类植物放开束缚者。',
    cast: `
hint("植物交谈：持续 10 分钟，可向 6m 内植物询问最近一日情况；可将植物困难地形变普通或反之（请手动处理地形）；可令缠绕类植物放开被束缚者；植物不会拔根移动，但可活动枝叶藤蔓。")
remind("植物交谈", "持续 10 分钟。", { turns: 10, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.zhi-wu-zi-zhang',
    name: '植物滋长',
    ring: 3,
    elemType: '草',
    desc: '3 环（变化·草属性，1 动作或 8 小时，30m，立即，V/S）：1 动作使 20m 半径区域植物茂盛，穿越多耗 3 倍移动力；8 小时使 0.5km 土地肥沃、一年内产量翻倍。',
    cast: `
hint("植物滋长：1 动作版本——30m 内指定点 20m 半径植物粗壮茂盛，穿越多消耗 3 倍移动力（无植物时可在 4m 内创造战斗结束枯萎的魔法植物）；可留出不受影响区域。8 小时版本——0.5km 内植物一年内产量加倍。")
`
  }),
  spell({
    id: 'official.spell.si-zhe-jiao-tan',
    name: '死者交谈',
    ring: 3,
    elemType: '黯蚀',
    desc: '3 环（死灵·黯蚀属性，1 动作，2m，10 分钟，V/S）：使一具尸体回答至多五个问题（仅限生前所知，不能了解死后信息）；10 日内重复施放失败。',
    cast: `
hint("死者交谈：使 2m 内一具带嘴、非不死生物且最近 10 日未被本法术询问过的尸体回答至多 5 个问题；答案简短含糊，仅限生前知识，不能预知死后事件。")
remind("死者交谈", "持续 10 分钟（至多 5 个问题）。", { turns: 10, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.qi-hua-xing-ti',
    name: '气化形体',
    ring: 3,
    elemType: '一般',
    desc: '3 环（变化·一般属性，1 动作，触及，专注至多 1 小时，V/S）：目标变为云雾（移动力 2m、只能飞行、特防 +70、力敏体豁免优势、可穿小缝、不能说话/攻击/施法）；HP 归 0 终止。',
    statuses: [st('气化形体', { lossOnTurn: 0, movMdf: -2, abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1 }, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "气化形体", 600, { source: caster.code })
  levelMod(t, "特防", 70)
  hint(t.name + "：变为云雾形态（HP 归 0 终止）——移动力 2m、只能飞行、特防 +70（已加）、力量/敏捷/体质豁免优势、可穿过小缝、不落坠；不能说话/操作物件/攻击/施法。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) {
    if (c.hasStatus("气化形体")) {
      levelMod(c, "特防", -70)
      removeStatusBySource(c, { caster: caster.code, move: "气化形体" })
    }
  }
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.shui-shang-xing-zou',
    name: '水上行走',
    ring: 3,
    elemType: '水',
    desc: '3 环（变化·水属性仪式，1 动作，6m，1 小时，V/S）：至多 10 个自愿生物可在任何液体表面行走如坚实地面（不避免液体效果）；水下目标以 2m/s 上浮。',
    statuses: [st('水上行走', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "水上行走", 600, { source: caster.code })
  hint(t.name + "：可在任何液体表面行走如实体地面（持续 1 小时，不能避免熔岩高热等效果）；若浸没则按 2m/s 上浮至液面。")
}
`
  }),
  spell({
    id: 'official.spell.shui-xia-hu-xi',
    name: '水下呼吸',
    ring: 3,
    elemType: '水',
    desc: '3 环（变化·水属性仪式，1 动作，6m，24 小时，V/S）：至多 10 个自愿生物可在水下呼吸，同时保有正常呼吸能力。',
    statuses: [st('水下呼吸', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "水下呼吸", 14400, { source: caster.code })
  hint(t.name + "：可在水下呼吸，持续 24 小时，且保有正常呼吸能力。")
}
`
  }),
  spell({
    id: 'official.spell.fa-shu-fan-zhi',
    name: '法术反制',
    ring: 3,
    elemType: '一般',
    desc: '3 环（防护·一般属性，1 反应（看见 12m 内生物施放法术时），12m，立即，S）：打断 3 环及以下法术；4 环以上需施法属性对抗（目标检定 + 法术环阶）；种族招式不受影响。',
    cast: `
hint("法术反制：反应施放，目标为 12m 内正在施放的法术（种族招式不受影响）；3 环及以下自动失败；4 环及以上以施法关键属性对抗（目标检定 + 其法术环阶），成功则目标法术失败；升环 4+ 可直接打断不高于所用环阶的法术。")
`
  }),
  spell({
    id: 'official.spell.huo-li-ling-guang',
    name: '活力灵光',
    ring: 3,
    power: 65,
    desc: '3 环（塑能·任意属性，1 动作，自身 6m 半径，专注至多 1 分钟，V）：附赠动作治疗灵光内一名生物 65 威力；动作治疗灵光内所有友方 100 威力（施法属性）。',
    statuses: [st('活力灵光', { lossOnTurn: 0, tags: ['增益'] })],
    params: [{ key: '使用动作全体治疗', label: '使用动作对全部友方治疗 100（否则对选中目标治疗 65）', type: 'bool', default: false }],
    cast: `
concentrate(caster)
status(caster, "活力灵光", 10, { source: caster.code })
const p = 使用动作全体治疗 ? 100 : 65
for (const t of targets) {
  if (isAlly(caster, t) || t.code === caster.code) heal(t, p, { power: true })
}
hint("活力灵光：6m 灵光随你移动，持续至多 1 分钟；附赠动作治疗灵光内一名生物 65 威力，或动作治疗全部友方 100 威力（当前按 " + p + " 威力结算已选目标）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "活力灵光" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.huo-hua-si-shi',
    name: '活化死尸',
    ring: 3,
    elemType: '黯蚀',
    desc: '3 环（死灵·黯蚀属性，1 分钟/每回合 1 动作，2m，立即，V/S）：唤起不死生物仆从，服从精神命令 24 小时；升环每翻倍多唤起/延长一只。',
    cast: `
hint("活化死尸：唤起 2m 内一具中小型宝可梦遗体为不死仆从（属性变黯蚀，CR 按施法者等级与生前 CR 较低者的 1/3）；附赠动作精神命令 12m 内仆从；服从 24 小时，可重复施放延长（至多 4 只）；升环每翻倍多一只。")
`
  }),
  spell({
    id: 'official.spell.huo-qiu-shu',
    name: '火球术',
    ring: 3,
    power: 130,
    elemType: '火',
    psType: '特殊',
    desc: '3 环（塑能·火属性，1 动作，12m 受威胁，立即，V/S）：4m 半径内敏捷豁免失败受 130 威力火特殊伤害，成功 -2；升环每环 +10。',
    cast: `
const p = 130 + upcast * 10
hint("火球术：12m 内指定点周围 4m 半径球状区域内所有生物（请选中）；绕过拐角扩散并点燃无主可燃物。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  damage(t, p, { type: "火", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.ling-ti-wei-shi',
    name: '灵体卫士',
    ring: 3,
    power: 100,
    desc: '3 环（咒法·任意属性，1 动作，自身 3m 半径，专注至多 10 分钟，V/S/M）：区域内敌人移动力消耗 +1 倍；回合开始/首次进入时感知豁免失败受 100 威力所选属性特殊伤害（升环每环 +10），成功减半。',
    statuses: [st('灵体卫士', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
hint("灵体卫士：3m 半径灵光随你移动（持续至多 10 分钟）；区域内敌人移动力消耗 +1 倍，首次进入或回合开始感知豁免失败受 " + (100 + upcast * 10) + " 威力" + 守卫属性 + "特殊伤害，成功减半；施放时可指定任意数量生物不受影响。")
status(caster, "灵体卫士", 100, { source: caster.code })
`,
    params: [{ key: '守卫属性', label: '灵体属性（如 光耀/黯蚀）', type: 'string', default: '光耀' }],
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.code !== caster.code && distance(target, caster) <= 3) {
  const p = 100 + upcast * 10
  const sv = save(target, "感知")
  if (sv.ok) damage(target, p * 0.5, { type: 守卫属性, noAttackRoll: true, upcastBonus: false })
  else damage(target, p, { type: 守卫属性, noAttackRoll: true, upcastBonus: false })
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "灵体卫士" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.duan-xun-shu',
    name: '短讯术',
    ring: 3,
    elemType: '超能力',
    desc: '3 环（塑能·超能力属性，1 动作，无限距离，1 轮，V/S）：向熟识生物发送至多 200 字节信息并即时回复；跨位面有 5% 概率不到达。',
    cast: `
hint("短讯术：向熟识生物发送至多 200 字节（汉字 3 字节）信息，对方可即时以同方式回复；跨任意距离乃至位面（跨位面 5% 失败）。")
`
  }),
  spell({
    id: 'official.spell.yi-chu-zu-zhou',
    name: '移除诅咒',
    ring: 3,
    elemType: '一般',
    desc: '3 环（防护·一般属性，1 动作，触及，立即，V/S）：解除生物或物件上所有诅咒（诅咒物品改打破同调）；也可使一项能力弱化回归 50，或移除命中/回避/移动力下降状态之一。',
    cast: `
for (const t of targets) {
  removeStatus(t, "诅咒")
  hint(t.name + "：解除所有诅咒；若为目标物件上的诅咒物品则改为打破同调；也可改为选择移除一项能力弱化 50 或命中/回避/移动力下降状态（请 DM 按需选择）。")
}
`
  }),
  spell({
    id: 'official.spell.jian-mu-zhou-huan-shu',
    name: '箭幕咒唤术',
    ring: 3,
    power: 120,
    desc: '3 环（咒法·任意属性，1 动作，自身 12m 锥状，立即，V/S/M）：以弹药/投掷武器为原型向前方锥状区域射出箭幕；敏捷豁免失败受 120 威力对应属性伤害，成功 -2。',
    params: [
      { key: '伤害属性', label: '伤害属性（随材料弹药）', type: 'string', default: '一般' },
      { key: '物理', label: '物理伤害（否则特殊）', type: 'bool', default: true },
      { key: '性相', label: '物理性相（穿刺/挥砍/钝击）', type: 'string', default: '穿刺' }
    ],
    cast: `
hint("箭幕咒唤术：前方 12m 锥状范围内所有生物（请选中）；伤害属性/物特/性相随材料弹药。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  const opts = { type: 伤害属性, modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false }
  if (物理) {
    opts.aspect = 性相
    opts.attack = "物攻"
    opts.def = "物防"
  } else {
    opts.attack = "特攻"
    opts.def = "特防"
  }
  damage(t, 120, opts)
}
`
  }),
  spell({
    id: 'official.spell.huan-man-shu',
    name: '缓慢术',
    ring: 3,
    elemType: '超能力',
    desc: '3 环（变化·超能力属性，1 动作，12m，专注至多 1 分钟，V/S）：至多 6 个目标感知豁免失败则移动力消耗 +1 倍、回避 -2、敏捷豁免 -2、不能反应、每回合仅动作或附赠之一、只能攻击一次；每回合开始可再豁免。',
    statuses: [st('缓慢术', { lossOnTurn: 0, underAttackMdf: 2, abilitySaveMdf: { 敏捷: -1 }, reactionMdf: -1, tags: ['负面'] })],
    cast: `
concentrate(caster)
hint("缓慢术：至多 6 个目标（请选中）感知豁免；失败者移动力消耗 +1 倍、回避 -2、敏捷豁免 -2、不能反应、每回合只能选动作或附赠动作之一且仅能攻击一次；施法需掷 d20（≥11 延至下回合生效）；每回合开始可再豁免。")
for (const t of targets) {
  if (!save(t, "感知").ok) status(t, "缓慢术", 10, { source: caster.code })
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("缓慢术") && save(target, "感知").ok) {
  removeStatusBySource(target, { caster: caster.code, move: "缓慢术" })
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "缓慢术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.qun-ti-zhi-yu-zhen-yan',
    name: '群体治愈真言',
    ring: 3,
    power: 50,
    desc: '3 环（塑能·任意属性，1 附赠动作，12m，立即，V）：至多 6 个目标各获 50 威力治疗（施法属性）；升环每环 +5；对不死/迷宫幻影/构装无效。',
    cast: `
const p = 50 + upcast * 5
for (const t of targets) {
  heal(t, p, { power: true })
  hint(t.name + "：治疗 " + p + " 威力（对不死生物、迷宫幻影、构装生物无效）。")
}
`
  }),
  spell({
    id: 'official.spell.chou-yun-shu',
    name: '臭云术',
    ring: 3,
    elemType: '毒',
    desc: '3 环（咒法·毒属性，1 动作，12m，专注至多 1 分钟，V/S）：4m 半径黄色毒云（重度遮蔽）；生物回合开始完全位于云内体质豁免失败则浪费本回合动作并视为被下毒至下回合；风可吹散。',
    statuses: [st('臭云术·反胃', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "臭云术", radius: 4, center: centerPt, rounds: 10, maxPerOwner: 1 })
concentrate(caster)
hint("臭云术：半径 4m 毒云（重度遮蔽）；生物回合开始完全位于云内时体质豁免，失败浪费本回合动作并视为被下毒至下回合（已由回合处理器施加被下毒与标记）；和风 4 轮、强风 1 轮吹散。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "臭云术")) {
  if (!save(target, "体质").ok) {
    status(target, "被下毒", 1)
    status(target, "臭云术·反胃", 1)
    hint(target.name + "：臭云术 体质豁免失败，浪费本回合动作。")
  }
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("臭云术", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.zhi-mang-zhan',
    name: '致盲斩',
    ring: 3,
    power: 65,
    elemType: '光耀',
    psType: '物理',
    desc: '3 环（塑能·光耀属性，1 附赠动作，自身，专注至多 1 分钟，V）：下一次武器命中额外造成 65 威力光耀物理挥砍（升环每环 +10）并使目标体质豁免，失败目盲直至法术终止；每回合开始可再豁免。',
    statuses: [st('致盲斩', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "致盲斩", 10, { source: caster.code })
hint("致盲斩：专注期间下一次武器攻击命中额外造成 " + (65 + upcast * 10) + " 威力光耀物理挥砍（不继承攻击动作 -1）；目标体质豁免失败则目盲直至法术终止，每回合开始可再豁免（请手动结算附伤与挂目盲）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "致盲斩" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.rong-shen-ru-shi',
    name: '融身入石',
    ring: 3,
    power: 120,
    elemType: '无属性',
    psType: '物理',
    desc: '3 环（变化·岩石属性仪式，1 动作，触及，8 小时，V/S）：与石融为一体，非魔法感官无法察觉；无法看见外界且聆听劣势；石块损毁时被排出并受 120（完全损毁 300）威力无属性物理钝击状态伤害并倒地。',
    cast: `
hint("融身入石：融入足以容纳你的石制物件/表面 8 小时；非魔法感官无法察觉你；你看不到外界、聆听察觉劣势；可对自身施法；石块损毁时被排出并受 120（完全损毁 300）威力无属性物理钝击状态伤害并倒地（由 DM 结算）。")
remind("融身入石", "持续 8 小时。", { turns: 4800, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.jie-chu-mo-fa',
    name: '解除魔法',
    ring: 3,
    elemType: '一般',
    desc: '3 环（防护·一般属性，1 动作，12m，立即，V/S）：终止目标身上 3 环及以下法术；4 环以上需施法属性对抗（目标检定 + 法术环阶）；种族招式不受影响；升环可直接终止不高于环阶的法术。',
    cast: `
hint("解除魔法：终止 12m 内目标身上 3 环及以下法术；4 环及以上以施法关键属性对抗（目标检定 + 其法术环阶）成功才终止；种族招式不受影响；升环 4+ 可直接终止不高于施法环阶的法术。")
`
  }),
  spell({
    id: 'official.spell.zao-liang-shu',
    name: '造粮术',
    ring: 3,
    elemType: '草',
    desc: '3 环（咒法·草属性，1 动作，6m，立即，V/S）：创造 15kg 食物与 120L 水（1500 饱腹度，24 小时内食用，否则变质）。',
    cast: `
hint("造粮术：在 6m 内地表或容器创造 15kg 清淡但营养丰富的食物（共 1500 饱腹度，24 小时内食用否则变质）与 120L 清洁饮用水。")
`
  }),
  spell({
    id: 'official.spell.shan-xian-shu',
    name: '闪现术',
    ring: 3,
    elemType: '幽灵',
    desc: '3 环（变化·幽灵属性，1 动作，自身，1 分钟，V/S）：每回合结束掷 d20，≥11 进入反转位面；下回合开始回到原位面 2m 内空位；在位面中只能感知/影响 12m 内事物。',
    statuses: [st('闪现术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
status(caster, "闪现术", 10)
hint("闪现术：持续 1 分钟；每回合结束掷 d20，≥11 进入反转位面；下回合开始回到消失处 2m 内空位；在位面中仅能看见/听见 12m 内原位面且无法被非位面生物影响或察觉；可用动作解除。")
`
  }),
  spell({
    id: 'official.spell.shan-dian-shu',
    name: '闪电束',
    ring: 3,
    power: 150,
    elemType: '电',
    psType: '特殊',
    desc: '3 环（塑能·电属性，1 动作，自身 1m 宽 12m 线状，立即，V/S）：线形内敏捷豁免失败受 150 威力电特殊（升环每环 +10），成功 -2；点燃可燃物。',
    cast: `
const p = 150 + upcast * 10
hint("闪电束：自身前方 1m 宽 12m 长线状区域内所有生物（请选中）；点燃无主可燃物。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  damage(t, p, { type: "电", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.shan-dian-jian-shi',
    name: '闪电箭矢',
    ring: 3,
    power: 90,
    elemType: '电',
    psType: '特殊',
    desc: '3 环（变化·电属性，1 附赠动作，自身，1 分钟，V/S）：下一次远程武器攻击替换为 90 威力电特殊穿刺；无论命中，目标 2m 内生物敏捷豁免失败受 50 威力电特殊（升环每环两种各 +5），成功 -2。',
    statuses: [st('闪电箭矢', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
status(caster, "闪电箭矢", 10)
hint("闪电箭矢：持续 1 分钟/下次远程武器攻击；该次攻击威力替换为 " + (90 + upcast * 5) + " 威力电属性特殊穿刺伤害；无论命中，目标 2m 内每个生物敏捷豁免失败受 " + (50 + upcast * 5) + " 威力电特殊（成功 -2）。")
`
  }),
  spell({
    id: 'official.spell.fang-hu-fa-zhen',
    name: '防护法阵',
    ring: 3,
    elemType: '光耀',
    desc: '3 环（咒法·光耀属性，1 分钟/每回合 1 动作，2m，1 小时，V/S/M）：2m 半径 4m 高法阵；指定类型（天界/元素/精类/邪魔/不死/迷宫幻影）无法非魔法进入、传送需魅力豁免、其攻击劣势、区域内不受魅惑恐慌附身；可反向阻止离开。',
    cast: `
hint("防护法阵：2m 半径 4m 高柱状法阵（半径 2m 内地面刻有符文），持续 1 小时；选定生物类型（天界/元素/精类/邪魔/不死/迷宫幻影）受限制：不能非魔法进入、传送进入需魅力豁免、对区域内生物攻击劣势、区域内生物不受其魅惑/恐慌/附身；可设为反向阻止离开；升环每环 +1 小时。")
remind("防护法阵", "持续 1 小时。", { turns: 600, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.fang-hu-neng-liang-shang-hai-fang-hu-neng-liang',
    name: '防护能量伤害（防护能量）',
    ring: 3,
    elemType: '一般',
    desc: '3 环（防护·一般属性，1 动作，触及，1 小时，V/S）：目标获得所选属性的 +1 抗性；每个施法者只能给予一个生物，每生物最多一个属性。',
    statuses: [st('防护能量伤害', { lossOnTurn: 0, tags: ['增益'] })],
    params: [{ key: '属性', label: '抗性属性（如 火/冰/电/酸）', type: 'string', default: '火' }],
    vars: [{ key: '防护能量属性', label: '已施加抗性的属性', scope: 'caster', initial: '火', lifetime: 'encounter' }],
    cast: `
for (const t of targets) {
  typeMdfMod(t, 属性, -1)
  status(t, "防护能量伤害", 600, { source: caster.code })
  vars.防护能量属性 = 属性
  hint(t.name + "：获得「" + 属性 + "」属性 +1 抗性，持续 1 小时（同一生物只能获得一个属性、同一施法者只能维持一个目标）。")
}
`,
    handlers: [
      {
        on: 'onStatusExpire',
        code: `
if (statusName === "防护能量伤害") typeMdfMod(target, vars.防护能量属性, 1)
`
      }
    ]
  }),
  spell({
    id: 'official.spell.jiang-zhou-shu',
    name: '降咒术',
    ring: 3,
    power: 20,
    elemType: '黯蚀',
    psType: '特殊',
    desc: '3 环（死灵·黯蚀属性，1 动作，触及，专注至多 1 分钟，V/S）：魅力豁免失败被诅咒，从 5 种诅咒中选一：属性检定/豁免劣势、能力 -30、对你攻击劣势、每回合开始感知豁免失败浪费动作、你对其攻击额外 20 威力黯蚀特殊。升环延长持续时间。',
    statuses: [st('降咒术', { lossOnTurn: 0, tags: ['负面'] })],
    params: [
      { key: '诅咒选项', label: '诅咒选项（属性劣势/能力-30/攻击劣势/浪费动作/额外伤害）', type: 'string', default: '属性劣势' },
      { key: '属性', label: '属性（属性劣势/能力-30 时用）', type: 'string', default: '力量' }
    ],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "魅力").ok) {
    status(t, "降咒术", ring >= 5 ? 4800 : ring >= 4 ? 100 : 10, { source: caster.code })
    if (诅咒选项 === "能力-30") attrMod(t, 属性, -30)
    hint(t.name + "：受到降咒术「" + 诅咒选项 + "」" + (诅咒选项 === "能力-30" ? "（" + 属性 + " -30 已自动施加）" : "") + "；升环可延长持续时间（4 环 10 分钟、5 环 8 小时且无需专注）。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "降咒术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.xue-yu-bao',
    name: '雪雨暴',
    ring: 3,
    elemType: '冰',
    desc: '3 环（咒法·冰属性，1 动作，12m，专注至多 1 分钟，V/S）：半径 6m 高 4m 冻雨冰雹：5 层下雨 + 5 层冰雹、重度遮蔽、浇熄明火、地面结冰困难地形；生物首次进入或回合开始敏捷豁免失败倒地。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "雪雨暴", radius: 6, center: centerPt, rounds: 10, maxPerOwner: 1 })
concentrate(caster)
env.add("下雨", 5)
env.add("冰雹", 5)
hint("雪雨暴：半径 6m、高 4m 区域获得 5 层下雨 + 5 层冰雹（专注中断即停止）、重度遮蔽、浇熄明火、困难地形；生物首次进入或回合开始敏捷豁免失败倒地（已由回合处理器结算）。冰雹伤害触发专注豁免从法术 DC 起算。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "雪雨暴") && !target.hasStatus("倒地")) {
  if (!save(target, "敏捷").ok) status(target, "倒地", 1)
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  zone.remove("雪雨暴", { caster: caster.code })
  env.add("下雨", -5)
  env.add("冰雹", -5)
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.feng-qiang-shu',
    name: '风墙术',
    ring: 3,
    power: 130,
    elemType: '飞行',
    psType: '特殊',
    desc: '3 环（塑能·飞行属性，1 动作，12m 受威胁，专注至多 1 分钟，V/S）：10m×3m×20cm 风墙；出现时墙内生物力量豁免失败受 130 威力飞行特殊并被击退到一侧（成功 -2）；穿墙者每回合受一次同样效果；阻挡飞行物/气化形态/气体。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "风墙术", radius: 2, center: centerPt, rounds: 10, maxPerOwner: 1 })
concentrate(caster)
hint("风墙术：长至多 10m、高 3m、厚 20cm 风墙（9 级风），持续至多 1 分钟；出现时墙内生物力量豁免失败受 130 威力飞行特殊并被击退至你选一侧（成功 -2 且不击退）；穿墙者每回合最多受一次同效果；阻挡雾气、小型飞行生物/物件、普通远程射击与气化形态；墙后法术攻击原始骰 ≤10 被拦截、>10 则劣势。")
for (const t of targets) {
  const sv = save(t, "力量")
  damage(t, 130, { type: "飞行", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("风墙术", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.fei-xing-shu',
    name: '飞行术',
    ring: 3,
    elemType: '飞行',
    desc: '3 环（变化·飞行属性，1 动作，触及，专注至多 10 分钟，V/S）：自愿生物以 0.5 倍移动力消耗飞行；战斗中常规飞行最高 3m；终止时若在空中则坠落；升环按翻倍增加目标。',
    statuses: [st('飞行术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "飞行术", 100, { source: caster.code })
  hint(t.name + "：可以 0.5 倍移动力消耗飞行，持续至多 10 分钟；战斗中常规飞行最高 3m（高空）；法术终止时若在空中则坠落。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "飞行术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.gao-deng-huan-ying',
    name: '高等幻影',
    ring: 3,
    elemType: '力场',
    psType: '物理',
    desc: '3 环（幻术·超能力属性，1 动作，12m，专注至多 10 分钟，V/S）：创造不大于 4m³ 的完整感官幻象（含声音/气味/温度）；物理互动或调查检定可看破；6 环起无需专注。',
    cast: `
concentrate(caster)
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "高等幻影", radius: 2, center: centerPt, rounds: 100, maxPerOwner: 1 })
hint("高等幻影：12m 内创造不大于 4m³ 的完整感官幻象（视觉/声音/气味/温度，不能造成伤害或震聋），持续至多 10 分钟；可用动作移动；物理互动暴露幻象，调查检定对抗法术 DC 可看破；6 环起持续至解除且无需专注。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("高等幻影", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.ying-yan-shu',
    name: '鹰眼术',
    ring: 3,
    elemType: '一般',
    desc: '3 环（预言·一般属性，10 分钟/每回合 1 动作，1km，专注至多 10 分钟，V/S/M）：1km 内创造隐形传感器，可观察或聆听并可动作切换。',
    cast: `
concentrate(caster)
hint("鹰眼术：1km 内熟悉或显眼地点创造隐形传感器，持续至多 10 分钟；可选择观察或聆听，动作可切换；可看见它的生物（识破隐形/真实视觉）会看到拳头大小的微光半透明球体。")
`
  })
]
