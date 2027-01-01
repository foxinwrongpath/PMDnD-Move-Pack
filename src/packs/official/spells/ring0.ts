/**
 * PMDnD 官方包 · 法术表 0 环戏法（ring0）
 * 含自《招式手册》迁入的 圣火术 / 亡者丧钟（沿用原稳定 ID）。
 */
import type { MoveProgram } from '../../../ir'
import { spell, st } from './kit'

export const SPELL_RING0_MOVES: MoveProgram[] = [
  spell({
    id: 'official.sheng-huo-shu',
    name: '圣火术',
    ring: 0,
    power: 65,
    elemType: '光耀',
    psType: '特殊',
    desc: '0 环戏法（塑能·光耀，1 动作，12m 受威胁，V/S）：向一名可见生物倾泻辉光。敏捷豁免失败受到 65 威力光耀属性特殊伤害；目标本次豁免无法获得掩护增益。',
    cast: `
for (const t of targets) {
  if (!save(t, "敏捷").ok) {
    damage(t, 65, { type: "光耀", def: "特防", aspect: "无性相", noAttackRoll: true })
  }
}
hint("圣火术：目标在本次敏捷豁免检定中无法获得掩护的增益。")
`
  }),
  spell({
    id: 'official.wang-zhe-sang-zhong',
    name: '亡者丧钟',
    ring: 0,
    power: 50,
    elemType: '黯蚀',
    psType: '特殊',
    desc: '0 环戏法（死灵·黯蚀，1 动作，12m 受威胁，V/S）：指向一名可见生物。感知豁免失败受到 50 威力黯蚀属性特殊伤害；若目标失去了任何量的 HP，则伤害修正 +1。',
    cast: `
for (const t of targets) {
  if (!save(t, "感知").ok) {
    const mod = t.hp < t.maxHp ? 1 : 0
    damage(t, 50, { type: "黯蚀", def: "特防", aspect: "无性相", modifier: mod, noAttackRoll: true })
  }
}
`
  }),
  spell({
    id: 'official.spell.leng-dong-she-xian',
    name: '冷冻射线',
    ring: 0,
    power: 35,
    elemType: '冰',
    psType: '特殊',
    desc: '0 环戏法（塑能·冰属性，1 动作，12m 受威胁，V/S）：远程攻击命中造成 35 威力冰属性特殊伤害，并使目标失去 2m 移动力，持续 1 回合（可与其他效应叠加）。',
    statuses: [st('冷冻射线·缓速', { lossOnTurn: 1, movMdf: -2, tags: ['负面'] })],
    cast: `
for (const t of targets) {
  const r = damage(t, 35, { type: "冰", upcastBonus: false })
  if (r.hit) status(t, "冷冻射线·缓速", 1)
}
`
  }),
  spell({
    id: 'official.spell.dong-han-zhi-chu',
    name: '冻寒之触',
    ring: 0,
    power: 40,
    elemType: '黯蚀',
    psType: '物理',
    desc: '0 环戏法（死灵·黯蚀属性，1 动作，12m 受威胁，V/S）：远程攻击命中造成 40 威力黯蚀物理穿刺伤害（特攻）；目标体质豁免失败则 1 回合内无法恢复 HP；命中不死生物或迷宫幻影时其对你攻击具有劣势。',
    statuses: [st('冻寒之触·禁疗', { lossOnTurn: 1, noHeal: true, tags: ['负面'] })],
    cast: `
for (const t of targets) {
  const r = damage(t, 40, { type: "黯蚀", aspect: "穿刺", attack: "特攻", def: "物防", upcastBonus: false })
  if (r.hit) {
    if (!save(t, "体质").ok) status(t, "冻寒之触·禁疗", 1)
    hint(t.name + "：若其为不死生物或迷宫幻影，其接下来 1 回合对你发动的攻击具有劣势（由 DM 判定）。")
  }
}
`
  }),
  spell({
    id: 'official.spell.jiao-you-shu',
    name: '交友术',
    ring: 0,
    elemType: '超能力',
    desc: '0 环戏法（附魔·超能力属性，1 动作，6m，专注至多 1 分钟）：对非敌对生物的魅力技术检定具有优势；法术终止时目标察觉被操弄，态度转为敌对。',
    statuses: [st('交友术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "交友术", 1, { source: caster.code })
  hint(t.name + "：持续期间你对其实施的魅力技术检定具有优势；专注终止时该生物将察觉被操弄并转为敌对（由 DM 处理后续反应）。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { move: "交友术" })
  hint("交友术终止：受影响生物意识到曾被魔法操弄情绪，态度转为敌对（由 DM 处理）。")
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.chuan-xun-shu',
    name: '传讯术',
    ring: 0,
    elemType: '超能力',
    desc: '0 环戏法（变化·超能力属性，1 动作，12m，V/S）：向一名生物低声传递一段信息，对方可用只有你能听见的低语回复；可隔固态物件施放，但不能穿过沉默、20cm 石头等阻挡。',
    cast: `
hint("传讯术：仅目标能听见你的低语并可用只有你能听见的低语回复；不受直线限制，但会被沉默、20cm 石头、2cm 普通金属、0.5mm 铅片或 60cm 木料阻挡。")
`
  }),
  spell({
    id: 'official.spell.xiu-fu-shu',
    name: '修复术',
    ring: 0,
    elemType: '钢',
    desc: '0 环戏法（变化·钢属性，1 分钟/每回合 1 动作，触及，V/S）：修复物件上不超过 20cm 的破损或裂缝；战斗中可消耗 1 动作对自己创造的构装体等造成 50 威力治疗（钢，施法属性，攻防自选）。',
    cast: `
hint("修复术：修复任意方向上不超过 20cm 的破损或裂缝（不恢复魔法物品的魔力）；战斗内修补构装体需 DM 确认目标可被该方式治疗，并按 50 威力治疗（钢，施法属性，攻防四项自选）。")
for (const t of targets) {
  if (t.hp > 0) heal(t, 50, { power: true, type: "钢" })
}
`
  }),
  spell({
    id: 'official.spell.guang-liang-shu',
    name: '光亮术',
    ring: 0,
    elemType: '光耀',
    desc: '0 环戏法（塑能·光耀属性，1 动作，触及，V）：触碰不大于 2m³ 的物件，使其发出 4m 明亮光照与 8m 微光光照，持续 1 小时；敌对生物持握时需敏捷豁免摆脱。',
    cast: `
hint("光亮术：光照范围 4m 明亮 / 8m 微光，持续 1 小时；若目标为敌对生物持握/着装的物件，该生物可进行敏捷豁免尝试摆脱（豁免失败则法术生效）。被不透明物完全遮盖时光照被遮挡。")
`
  }),
  spell({
    id: 'official.spell.ke-di-ji-xian',
    name: '克敌机先',
    ring: 0,
    elemType: '格斗',
    desc: '0 环戏法（预言·格斗属性，1 动作，6m，2 轮，S）：对目标发动的第一次攻击获得优势，随后解除。',
    cast: `
nextAttackMod(caster, { adv: 1, uses: 1 })
remind("克敌机先", "持续 2 轮：你对目标发动的第一次攻击具有优势，攻击后解除。", { turns: 2, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.jian-ren-fang-hu',
    name: '剑刃防护',
    ring: 0,
    elemType: '一般',
    desc: '0 环戏法（防护·一般属性，1 动作，自身，1 轮，V/S）：在下一回合开始前对钝击、穿刺和挥砍伤害获得 +1 抗性。',
    statuses: [st('剑刃防护', { lossOnTurn: 1, typeMdf: { 钝击: -1, 穿刺: -1, 挥砍: -1 }, tags: ['增益'] })],
    cast: `
status(caster, "剑刃防护", 1)
hint("剑刃防护：至下一回合开始前，对钝击/穿刺/挥砍伤害获得 +1 抗性（已通过状态 typeMdf 施加）。")
`
  }),
  spell({
    id: 'official.spell.qi-shu',
    name: '奇术',
    ring: 0,
    elemType: '格斗',
    desc: '0 环戏法（变化·格斗属性，1 动作，6m，至多 1 分钟）：创造一种低级魔法奇观（放大声音、改变火焰、震动地面、发出声响、开关门窗、改变瞳色，或威吓/表演检定优势）。',
    cast: `
hint("奇术：从下列效应中选一：声音放大 2 倍、火焰闪烁变色、地面无害震动、指定点发出声响、开关未锁门窗、改变瞳色，或 1 分钟内威吓/表演检定具有优势；最多同时维持 3 个 1 分钟效应。")
remind("奇术", "持续至多 1 分钟（最多同时维持 3 个效应）。", { turns: 10, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.de-lu-yi-ji-liang',
    name: '德鲁伊伎俩',
    ring: 0,
    elemType: '草',
    desc: '0 环戏法（变化·草属性，1 动作，6m，立即）：预报 24 小时天气、让花草绽放/种子破壳、制造 1m 立方内无害自然感官效应，或点燃/熄灭蜡烛与小型篝火。',
    cast: `
hint("德鲁伊伎俩：选择一种无害自然效应（24 小时天气预报、花开/种子破壳/叶蕾发芽、1m 立方内的落叶/微风/小动物动静/微弱气味、点亮或熄灭蜡烛/火把/小篝火）。")
`
  }),
  spell({
    id: 'official.spell.e-yan-xiang-jia-e-du-chao-xiao',
    name: '恶言相加（恶毒嘲笑）',
    ring: 0,
    power: 40,
    elemType: '超能力',
    psType: '特殊',
    desc: '0 环戏法（附魔·超能力属性，1 动作，12m 受威胁，V）：能听见你的生物感知豁免失败受到 40 威力超能力特殊伤害，且其下一回合第一次攻击具有劣势。',
    cast: `
for (const t of targets) {
  if (!save(t, "感知").ok) {
    damage(t, 40, { type: "超能力", noAttackRoll: true, upcastBonus: false })
    nextAttackMod(t, { dis: 1, uses: 1 })
  }
}
`
  }),
  spell({
    id: 'official.spell.ti-sheng-kang-xing',
    name: '提升抗性',
    ring: 0,
    elemType: '超能力',
    desc: '0 环戏法（防护·超能力属性，1 动作，触及，专注至多 1 分钟，V/S）：触碰自愿生物，其可在一次豁免检定中 +1d4（检定前或后掷骰），随后法术终止。',
    statuses: [st('提升抗性', { lossOnTurn: 0, abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 }, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "提升抗性", 1, { source: caster.code })
  hint(t.name + "：可在一次豁免检定中 +1d4（由 DM 手动加值），用后法术终止并移除状态。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { move: "提升抗性" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.xiang-gun-shu',
    name: '橡棍术',
    ring: 0,
    elemType: '草',
    desc: '0 环戏法（变化·草属性，1 附赠动作，触及，1 分钟，V/S/M）：短棒或长棍近战攻击可用施法属性代替力量，威力不足 90 提升至 90，并成为魔法武器。',
    statuses: [st('橡棍术', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "橡棍术", 10)
hint("橡棍术：持续 1 分钟，所用短棒/长棍近战攻击可用施法关键属性代替力量，威力不足 90 时提升至 90，并视作魔法武器；再次施放或丢下武器时终止。")
`
  }),
  spell({
    id: 'official.spell.ci-ji-huan-ying',
    name: '次级幻影',
    ring: 0,
    elemType: '超能力',
    desc: '0 环戏法（幻术·超能力属性，1 动作，6m，1 分钟，V/S）：创造音量可变的声响或不超过 1m 立方体物件的影像；需专注鉴别才能看破。',
    cast: `
hint("次级幻影：在 6m 内创造一段声响或一个不超过 1m³ 的物件影像，持续 1 分钟；影像无声无光无味且不能造成物理影响，以调查动作进行智力（调查）检定可看破。")
remind("次级幻影", "持续 1 分钟；可用动作解除或再次施放终止。", { turns: 10, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.du-qi-pen-jian',
    name: '毒气喷溅',
    ring: 0,
    power: 95,
    elemType: '毒',
    psType: '特殊',
    desc: '0 环戏法（咒法·毒属性，1 动作，2m，V/S）：目标体质豁免失败受到 95 威力毒属性特殊伤害。',
    cast: `
for (const t of targets) {
  if (!save(t, "体质").ok) {
    damage(t, 95, { type: "毒", noAttackRoll: true, upcastBonus: false })
  }
}
`
  }),
  spell({
    id: 'official.spell.fa-shi-zhi-shou',
    name: '法师之手',
    ring: 0,
    elemType: '幽灵',
    desc: '0 环戏法（咒法·幽灵属性，1 动作，6m，1 分钟，V/S）：创造一只幽灵手，可用动作操控物件、开锁门容器、取放物品或倾倒小瓶，每次移动至多 6m；不能攻击或激活魔法物品。',
    cast: `
hint("法师之手：创造幽灵手持续 1 分钟；你可用动作控制它执行操控物件/开未上锁门窗/取放物品/倾倒小瓶，并令其移动至多 6m；距离超过 6m 或再次施放时消失。不能攻击、激活魔法物品或承载超过 5kg 的重物。")
remind("法师之手", "持续 1 分钟。", { turns: 10, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.huo-yan-jian',
    name: '火焰箭',
    ring: 0,
    power: 45,
    elemType: '火',
    psType: '特殊',
    desc: '0 环戏法（塑能·火属性，1 动作，12m 受威胁，V/S）：远程攻击命中造成 45 威力火属性特殊穿刺伤害；未被携带的可燃物会被点燃。',
    cast: `
for (const t of targets) {
  damage(t, 45, { type: "火", aspect: "穿刺", upcastBonus: false })
}
hint("火焰箭：可瞄准物件；未被着装或携带的可燃物件被命中时点燃。")
`
  }),
  spell({
    id: 'official.spell.ran-huo-shu',
    name: '燃火术',
    ring: 0,
    power: 45,
    elemType: '火',
    psType: '特殊',
    desc: '0 环戏法（咒法·火属性，1 动作，自身，10 分钟，V/S）：手中火焰提供 2m 明亮/4m 微光光照；可用动作将火焰投向 6m 内一名生物，远程攻击命中造成 45 威力火属性特殊伤害并终止法术。',
    cast: `
for (const t of targets) {
  damage(t, 45, { type: "火", upcastBonus: false })
}
hint("燃火术：火焰持续 10 分钟，提供 2m 明亮 / 4m 微光光照；投出火焰攻击后法术终止。")
remind("燃火术", "火焰持续 10 分钟；可再次施放或以动作解除。", { turns: 100, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.dian-zhua',
    name: '电爪',
    ring: 0,
    power: 60,
    elemType: '电',
    psType: '特殊',
    desc: '0 环戏法（塑能·电属性，1 动作，触及，V/S）：近战攻击命中造成 60 威力电属性特殊伤害，目标直到其下一回合开始前不能执行反应；目标着金属护甲时攻击具有优势。',
    statuses: [st('电爪·禁反', { lossOnTurn: 1, tags: ['禁反'] })],
    params: [{ key: '金属护甲', label: '目标着金属护甲', type: 'bool', default: false }],
    cast: `
for (const t of targets) {
  const r = damage(t, 60, { type: "电", adv: 金属护甲 ? 1 : 0, upcastBonus: false })
  if (r.hit) {
    status(t, "电爪·禁反", 1)
    hint(t.name + "：直到其下一回合开始前不能执行任何反应。")
  }
}
`
  }),
  spell({
    id: 'official.spell.shen-dao-shu',
    name: '神导术',
    ring: 0,
    elemType: '超能力',
    desc: '0 环戏法（预言·超能力属性，1 动作，触及，专注至多 1 分钟，V/S）：触碰自愿生物，其可在一次技术检定中 +1d4（检定前或后掷骰），随后法术终止。',
    statuses: [st('神导术', { lossOnTurn: 0, abilityCheckMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 }, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  status(t, "神导术", 1, { source: caster.code })
  hint(t.name + "：可在一次技术检定中 +1d4（由 DM 手动加值），用后法术终止并移除状态。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { move: "神导术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.wei-sheng-shu',
    name: '维生术',
    ring: 0,
    elemType: '幽灵',
    desc: '0 环戏法（死灵·幽灵属性，1 动作，触及，V/S）：触碰 HP 为 0 的活体濒死生物，使其脱离濒死并回复 1 HP；对不死生物、迷宫幻影与构装生物无效。',
    cast: `
for (const t of targets) {
  if (t.hp <= 0) {
    heal(t, 1, {})
    hint(t.name + "：脱离濒死并回复 1 HP（对不死生物、迷宫幻影、构装生物无效，请 DM 核对目标类型）。")
  } else {
    hint(t.name + "：目标 HP 不为 0，维生术无效。")
  }
}
`
  }),
  spell({
    id: 'official.spell.wu-guang-shu',
    name: '舞光术',
    ring: 0,
    elemType: '光耀',
    desc: '0 环戏法（塑能·光耀属性，1 动作，12m，1 小时，V/S）：创造四个火把大小的光源，每个提供 2m 微光光照；可用附赠动作令光源移动至多 12m，彼此须在 4m 内。',
    cast: `
hint("舞光术：创造 4 个光源（可合并为一个中型生物的光影），每个提供 2m 微光光照，持续 1 小时；附赠动作可令其移动至多 12m，光源彼此需在 4m 内，离开施法距离则熄灭。")
remind("舞光术", "持续 1 小时。", { turns: 600, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.jing-ji-zhi-bian',
    name: '荆棘之鞭',
    ring: 0,
    power: 40,
    elemType: '草',
    psType: '物理',
    desc: '0 环戏法（变化·草属性，1 动作，6m 受威胁，V/S）：远程攻击命中造成 40 威力草属性物理穿刺伤害；目标为大型或更小体型时被朝你拉近至多 2m。',
    params: [{ key: '目标体型不大于大型', label: '目标为大型或更小体型', type: 'bool', default: true }],
    cast: `
for (const t of targets) {
  const r = damage(t, 40, { type: "草", aspect: "穿刺", upcastBonus: false })
  if (r.hit && 目标体型不大于大型) pull(t, 2)
}
`
  }),
  spell({
    id: 'official.spell.hong-lei-jian',
    name: '轰雷剑',
    ring: 0,
    power: 40,
    elemType: '力场',
    psType: '物理',
    desc: '0 环戏法（塑能·力场属性，1 动作（非攻击动作），近战武器范围，S/M）：近战武器普通攻击命中额外造成 40 威力力场物理伤害，并使目标获状态「轰雷剑」1 回合；目标自愿移动 ≥1m 时受 40 威力力场物理伤害并终止状态。',
    statuses: [st('轰雷剑', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
for (const t of targets) {
  const r = damage(t, 40, { type: "力场", upcastBonus: false })
  if (r.hit) {
    status(t, "轰雷剑", 1)
    hint(t.name + "：获得「轰雷剑」1 回合；若其自愿移动 1m 或以上（不含传送），立即受到 40 威力力场物理伤害并终止状态（请手动结算触发）。")
  }
}
`
  }),
  spell({
    id: 'official.spell.suan-ye-fei-jian',
    name: '酸液飞溅',
    ring: 0,
    power: 60,
    elemType: '酸',
    psType: '特殊',
    desc: '0 环戏法（咒法·酸属性，1 动作，12m 受威胁，V/S）：指定一个生物或两个相距不超过 1m 的生物；每个目标敏捷豁免失败受到 60 威力酸属性特殊伤害。',
    cast: `
hint("酸液飞溅：可指定 1 个生物，或 2 个相距不超过 1m 的生物（请选中目标）。")
for (const t of targets) {
  if (!save(t, "敏捷").ok) {
    damage(t, 60, { type: "酸", noAttackRoll: true, upcastBonus: false })
  }
}
`
  }),
  spell({
    id: 'official.spell.mo-fa-ji-liang',
    name: '魔法伎俩',
    ring: 0,
    elemType: '超能力',
    desc: '0 环戏法（变化·超能力属性，1 动作，2m，至多 1 小时，V/S）：创造无害感官效应、点燃/熄灭小火、清洁或弄脏 20cm 立方内物件、改变温度/味道、留下记号或制造小幻象。',
    cast: `
hint("魔法伎俩：选择一种无害魔法效果（感官效应、点燃/熄灭蜡烛或小火、清洁或弄脏 20cm³ 物件、升温/降温/调味、色斑记号或小幻象），持续至多 1 小时。")
`
  }),
  spell({
    id: 'official.spell.mo-neng-bao',
    name: '魔能爆',
    ring: 0,
    power: 50,
    elemType: '力场',
    psType: '特殊',
    desc: '0 环戏法（塑能·力场属性，1 动作，12m 受威胁，V/S）：远程攻击命中造成 50 威力力场特殊伤害；契术师 20 级起可改为多条威力 20 的射线（3/4/5 条）。',
    params: [{ key: '射线数量', label: '多条射线数量（0=单束；≥1 时每条威力 20）', type: 'number', default: 0 }],
    cast: `
const rays = Number(射线数量) > 0 ? Number(射线数量) : 1
const p = rays > 1 ? 20 : 50
hint("魔能爆：可选多条射线（每条威力 20，分别进行攻击掷骰，可分配不同目标）；当前射线数 " + rays + "。")
for (const t of targets) {
  for (let i = 0; i < rays; i++) {
    damage(t, p, { type: "力场", upcastBonus: false })
  }
}
`
  })
]
