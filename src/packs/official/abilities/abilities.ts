/** PMDnD 官方包 · 宝可梦特性（ID 前缀 official.ability.*） */
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

export const ABILITY_ITEMS: MoveProgram[] = [
  extra({
    id: 'official.ability.a-r-xi-tong',
    name: 'AR系统',
    desc: '宝可梦特性（1 附赠动作）：使用一种存储碟，将自己的属性变为该存储碟的属性；影响属性一致加成与抗性，不影响种族能力与初始戏法。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '属性', label: '存储碟属性（存储碟对应属性）', type: 'string', default: '一般' }],
    cast: `
setType(caster, 属性)
hint("AR系统：已尝试将自身属性设为「" + 属性 + "」，请核对存储碟对应属性（属性影响属性一致加成与抗性，不影响种族能力和初始戏法）。")
`
  }),
  extra({
    id: 'official.ability.yi-kou-dao-dan',
    name: '一口导弹',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：使你本回合内下一次远程临时武器攻击（投掷）距离增加 0.5 倍，且攻击获得优势。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
nextAttackMod(caster, { adv: 1, tags: ["投掷"], uses: 1 })
hint("一口导弹：本回合内下一次远程临时武器攻击（投掷）距离 +0.5 倍，且该次攻击具有优势（已注入 1 次下一次攻击优势；距离倍率请手动计算）。")
`
  }),
  extra({
    id: 'official.ability.yi-xing-yi-yi',
    name: '一猩一意',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：指定自己的一种招式或法术（不能是其他动作），接下来 1 分钟内使用该招式及其连带形式时伤害修正 +1，但不能使用其他攻击、招式或法术。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '招式', label: '指定的招式或法术名称', type: 'string', default: '指定招式' }],
    cast: `
nextAttackMod(caster, { modifier: 1, uses: 99 })
remind("一猩一意：限定「" + 招式 + "」", "接下来 1 分钟（10 回合）内只能使用「" + 招式 + "」及其各种连带形式，不能使用其他攻击、招式或法术；使用该招式时伤害修正 +1。", { turns: 10, unit: "round" })
hint("一猩一意：已记录限定招式「" + 招式 + "」；接下来 1 分钟内受限（请按提示手动执行）。")
`
  }),
  extra({
    id: 'official.ability.yi-ban-pi-fu',
    name: '一般皮肤',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：进入 1 分钟「一般皮肤」状态；原本使用某属性属性一致加成的动作改为使用一般属性一致加成，且其中造成的所有伤害属性变为一般属性；原先不使用属性一致加成的动作不受影响。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('一般皮肤', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "一般皮肤", 10)
hint("一般皮肤：进入 1 分钟「一般皮肤」状态。期间原本使用某属性属性一致加成的动作改为使用一般属性一致加成，且其中造成的所有伤害属性变为一般属性；原先不使用属性一致加成的动作不受影响。")
`
  }),
  extra({
    id: 'official.ability.xia-zai',
    name: '下载',
    desc: '宝可梦特性（每长休 1 次）：指定 12m 内可见目标；若其当前物防低于特防，自己获得物攻 +20，否则获得特攻 +20。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    cast: `
if (targets.length === 0) hint("下载：请先选择 12m 内一个可见目标。")
for (const t of targets) {
  if (Number(t.attr("物防")) < Number(t.attr("特防"))) {
    levelMod(caster, "物攻", 20)
    hint("下载：" + t.name + " 的物防低于特防 → 你获得物攻 +20（可叠加，直到离场）。")
  } else {
    levelMod(caster, "特攻", 20)
    hint("下载：" + t.name + " 的物防不低于特防 → 你获得特攻 +20（可叠加，直到离场）。")
  }
}
`
  }),
  extra({
    id: 'official.ability.bu-ren-bu-yi',
    name: '不仁不义',
    desc: '宝可梦特性（1 反应，每短休 2 次）：攻击具有任意中毒、剧毒或被下毒状态的生物时，可令本次攻击获得优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("不仁不义：攻击具有任意中毒/剧毒/被下毒状态的生物时，可消耗 1 反应使本次攻击获得优势（每短休 2 次；攻击时会自动提示）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
if (target.hasStatus("中毒") || target.hasStatus("剧毒") || target.hasStatus("被下毒")) {
  attackAdv(1)
  hint("不仁不义：目标具有中毒/剧毒/被下毒状态 → 本次攻击获得优势（请消耗 1 反应与 1 次次数，每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.bu-qu-zhi-xin',
    name: '不屈之心',
    desc: '宝可梦特性（1 反应，每短休 1 次）：即将获得畏缩/震慑、恍惚/恐慌、迷离/魅惑时，可令本次获得状态的这部分效果无效化。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("不屈之心：当你即将获得畏缩/震慑、恍惚/恐慌、迷离/魅惑时，可消耗 1 反应无效化本次状态效果（每短休 1 次；获得状态时会自动提示）。")`,
    handlers: [
      {
        on: 'onStatusApplied',
        code: `
if (
  target.code === caster.code &&
  (ctx.statusName === "畏缩" || ctx.statusName === "震慑" || ctx.statusName === "恍惚" || ctx.statusName === "恐慌" || ctx.statusName === "迷离" || ctx.statusName === "魅惑")
) {
  hint("不屈之心：你即将获得「" + ctx.statusName + "」→ 可消耗 1 反应无效化本次状态效果（请手动移除该状态；每短休 1 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.bu-qu-zhi-dun',
    name: '不屈之盾',
    desc: '宝可梦特性（被动）：进入战斗时不会被突袭，并获得物防 +25；第二次获得该特性后，每场战斗第一轮自己回合开始时获得物防 +35。',
    ring: null,
    target: { mode: 'self' },
    cast: `
levelMod(caster, "物防", 25)
hint("不屈之盾（被动）：进入战斗时不会被突袭，并获得物防 +25（已自动追加）。第二次获得该特性后，每场战斗第一轮你开始自己的回合时获得物防 +35（请按需手动追加）。")
`
  }),
  extra({
    id: 'official.ability.bu-nao-zhi-jian',
    name: '不挠之剑',
    desc: '宝可梦特性（被动）：进入战斗时不会被突袭，并获得物攻 +25；第二次获得该特性后，每场战斗第一轮自己回合开始时获得物攻 +35。',
    ring: null,
    target: { mode: 'self' },
    cast: `
levelMod(caster, "物攻", 25)
hint("不挠之剑（被动）：进入战斗时不会被突袭，并获得物攻 +25（已自动追加）。第二次获得该特性后，每场战斗第一轮你开始自己的回合时获得物攻 +35（请按需手动追加）。")
`
  }),
  extra({
    id: 'official.ability.bu-fu-shu',
    name: '不服输',
    desc: '宝可梦特性（1 反应，每短休 1 次）：当自己的某项能力变化等级被其他生物降低后，可令自己获得物攻 +35。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
levelMod(caster, "物攻", 35)
hint("不服输：某项能力变化等级被其他生物降低后，可消耗 1 反应使你获得物攻 +35（已自动追加；每短休 1 次）。")
`
  }),
  extra({
    id: 'official.ability.cheng-feng',
    name: '乘风',
    desc: '宝可梦特性（每短休 1 次）：受到任意飞行属性伤害后可用 1 反应，或处于 ≥6 层起风/气压上升气候下可用 1 附赠动作，使自己不消耗移动力地移动至多 1 倍最大移动力，期间不招致借机攻击。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('乘风', { lossOnTurn: 1, noOpportunity: true, tags: ['增益'] })],
    cast: `
status(caster, "乘风", 1)
hint("乘风：本回合可立刻不消耗移动力地移动至多 " + caster.maxMov() + "m，期间不招致借机攻击（已附加「乘风」状态 1 回合）。触发条件：受到任意飞行属性伤害后（消耗 1 反应），或处于 ≥6 层起风/气压上升气候下（消耗 1 附赠动作）。")
`
  }),
  extra({
    id: 'official.ability.qin-zi-ai',
    name: '亲子爱',
    desc: '宝可梦特性（每短休 1 次）：可以使用 1 个附赠动作来使出原本需要 1 个动作使出的攻击、招式或法术。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("亲子爱：每短休一次，你可以使用 1 个附赠动作来使出原本需要 1 个动作使出的攻击、招式或法术（请手动结算动作消耗）。")`
  }),
  extra({
    id: 'official.ability.zhao-ji-dian-ya',
    name: '兆级电压',
    desc: '宝可梦特性（1 反应，每短休 1 次）：12m 内可见生物要使用反应时，可自选一种属性与其进行同属性检定对抗；成功则对方失去该次反应（其余资源不消耗）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    params: [{ key: '属性', label: '双方对抗的属性或技能', type: 'string', default: '一般' }],
    cast: `
for (const t of targets) {
  const mine = check(caster, 属性)
  const theirs = check(t, 属性)
  if (mine.total >= theirs.total) {
    resource(t, "reaction", -1)
    hint("兆级电压：以「" + 属性 + "」对抗成功（你 " + mine.total + " vs " + t.name + " " + theirs.total + "）→ " + t.name + " 失去该次反应（请手动取消其正在发动的反应；每短休 1 次）。")
  } else {
    hint("兆级电压：以「" + 属性 + "」对抗失败（你 " + mine.total + " vs " + t.name + " " + theirs.total + "），对方保留该反应。")
  }
}
`
  }),
  extra({
    id: 'official.ability.xian-xing-zhi-liao',
    name: '先行治疗',
    desc: '宝可梦特性（1 反应，每短休 1 次）：3m 内可见生物即将受到一次攻击时（自己未失能），在攻击前或攻击后立即对该生物进行一次 40 威力治疗（任意属性，感知）。',
    ring: null,
    power: 40,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
for (const t of targets) {
  heal(t, 40, { power: true })
  hint("先行治疗：对 " + t.name + " 立即进行一次 40 威力治疗（任意属性，感知）；请在目标即将受到的攻击之前或之后结算，并消耗 1 反应与次数（每短休 1 次）。")
}
`
  }),
  extra({
    id: 'official.ability.gong-sheng',
    name: '共生',
    desc: '宝可梦特性（1 反应，每短休 1 次）：每当触及范围内一名友方受到治疗时，可令自己也获得一半治疗量（视为由该目标对自己治疗）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '治疗量', label: '友方本次实际获得的治疗量', type: 'number', default: 0 }],
    cast: `
const amt = Math.max(0, Number(治疗量) || 0)
if (amt > 0) {
  heal(caster, Math.floor(amt / 2), {})
  hint("共生：按友方治疗量的 50% 回复自身 " + Math.floor(amt / 2) + " HP；请消耗 1 反应与 1 次次数（每短休 1 次）。")
} else {
  hint("共生：请把「治疗量」填为触及范围内友方实际获得的治疗量后重新结算。")
}
`
  }),
  extra({
    id: 'official.ability.quan-neng-bian-shen',
    name: '全能变身',
    desc: '宝可梦特性（1 附赠动作）：可见 12m 内某队友 HP ≤ 一半且自己未处于全能形态时可进入；全能形态下自己所有攻击与受到的所有攻击均获得伤害修正 +0.5；可见 12m 内所有队友 HP 均大于一半时可退出。',
    ring: null,
    params: [{ key: '形态', label: '进入 / 退出', type: 'string', default: '进入' }],
    statuses: [st('全能形态', { lossOnTurn: 0, tags: ['增益'] })],
    aim: { shape: 'circle', range: 12, side: 'ally', centered: true },
    cast: `
if (String(形态) === "退出") {
  removeStatus(caster, "全能形态")
  hint("全能变身：已退出全能形态（需可见 12m 内所有队友 HP 均大于一半）。")
} else {
  status(caster, "全能形态", 1)
  hint("全能变身：已进入「全能形态」；形态下你的攻击与受到的所有攻击均获得伤害修正 +0.5（请按提示手动应用；进入条件：可见 12m 内某队友 HP ≤ 一半）。")
}
`
  }),
  extra({
    id: 'official.ability.bing-dong-zhi-qu',
    name: '冰冻之躯',
    desc: '宝可梦特性（被动）：自己回合开始时，若处于 ≥5 层气温下降气候中，获得 25 威力状态治疗。',
    ring: null,
    power: 25,
    target: { mode: 'self' },
    cast: `hint("冰冻之躯（被动）：回合开始时若气温下降 ≥5 层，自动获得 25 威力状态治疗（已挂在回合开始处理器）。")`,
    handlers: [
      {
        on: 'onTurnStart',
        code: `
if ((Number(env.get("气温下降")) || 0) >= 5) {
  heal(caster, 25, { power: true })
  log("冰冻之躯：气温下降 ≥5 层 → 回合开始获得 25 威力状态治疗。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.bing-dong-pi-fu',
    name: '冰冻皮肤',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：进入 1 分钟「冰冻皮肤」状态；原本使用某属性属性一致加成的动作改为使用冰属性一致加成，且其中造成的所有伤害属性变为冰属性；原先不使用属性一致加成的动作不受影响。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('冰冻皮肤', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "冰冻皮肤", 10)
hint("冰冻皮肤：进入 1 分钟「冰冻皮肤」状态。期间原本使用某属性属性一致加成的动作改为使用冰属性一致加成，且其中造成的所有伤害属性变为冰属性；原先不使用属性一致加成的动作不受影响。")
`
  }),
  extra({
    id: 'official.ability.bing-lin-fen',
    name: '冰鳞粉',
    desc: '宝可梦特性（1 反应，每短休 2 次）：受到任意特殊伤害时，可令该次特殊伤害获得伤害修正 -2。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("冰鳞粉：受到任意特殊伤害时，可消耗 1 反应令该次特殊伤害获得伤害修正 -2（每短休 2 次；受到特殊伤害时会自动提示）。")`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.code === caster.code && ctx.damageDef === "特防") {
  modifyDamage(-Math.floor(Number(amount) * 0.5))
  hint("冰鳞粉：本次特殊伤害获得伤害修正 -2（已按减半调整伤害量）；请消耗 1 反应与 1 次次数（每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.fen-xi',
    name: '分析',
    desc: '宝可梦特性（每长休 1 次）：指定 12m 内可见目标；若其当前物防低于特防，自己获得物攻 +20，否则获得特攻 +20。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    cast: `
if (targets.length === 0) hint("分析：请先选择 12m 内一个可见目标。")
for (const t of targets) {
  if (Number(t.attr("物防")) < Number(t.attr("特防"))) {
    levelMod(caster, "物攻", 20)
    hint("分析：" + t.name + " 的物防低于特防 → 你获得物攻 +20（可叠加，直到离场）。")
  } else {
    levelMod(caster, "特攻", 20)
    hint("分析：" + t.name + " 的物防不低于特防 → 你获得特攻 +20（可叠加，直到离场）。")
  }
}
`
  }),
  extra({
    id: 'official.ability.jia-su',
    name: '加速',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：1 分钟内，每回合开始时额外获得 2m 移动力（不计入 1 倍移动力上限）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('加速', { lossOnTurn: 1, movMdf: 2, tags: ['增益'] })],
    cast: `
status(caster, "加速", 10)
hint("加速：接下来 1 分钟内每回合开始时额外获得 2m 移动力（不计入 1 倍移动力上限；已附加移动力 +2m 状态 10 回合）。")
`
  }),
  extra({
    id: 'official.ability.hua-xue-bian-hua-qi-ti',
    name: '化学变化气体',
    desc: '宝可梦特性（1 附赠动作，每短休 2 次，6m）：指定可见生物进行体质豁免（任意属性 DC 自选），失败则其直到自己下下回合开始无法使用反应。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    statuses: [st('化学变化气体·禁反', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
for (const t of targets) {
  if (!save(t, "体质").ok) {
    status(t, "化学变化气体·禁反", 2)
    hint("化学变化气体：" + t.name + " 体质豁免失败 → 直到其下下回合开始无法使用反应（已附加标记 2 回合，请手动禁止反应；每短休 2 次）。")
  } else {
    hint("化学变化气体：" + t.name + " 体质豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.ability.dan-chun',
    name: '单纯',
    desc: '宝可梦特性：获得能力变化等级提升时额外 +20、降低时额外 -20（上下限 ±70）；每短休各可触发 2 次。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("单纯（被动）：获得能力变化等级提升时额外 +20；获得降低时额外 -20（上下限 ±70）。每短休各可触发 2 次（每多获得一个该特性各 +1 次）。请 DM 在增减能力等级时手动加算。")`
  }),
  extra({
    id: 'official.ability.wei-xian-hui-bi',
    name: '危险回避',
    desc: '宝可梦特性（每短休 1 次）：1 附赠动作获得撤离效果；每场战斗一次，受击后 HP≤50% 时可获得疾走/撤离/回避动作效果与 1 回合回避 +10，但进入恐慌 2 回合（对象所有敌方）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '模式', label: '撤离 / 受击爆发', type: 'string', default: '撤离' }],
    statuses: [
      st('危险回避·撤离', { lossOnTurn: 1, noOpportunity: true, tags: ['增益'] }),
      st('危险回避·回避', { lossOnTurn: 1, underAttackMdf: -10, tags: ['增益'] })
    ],
    cast: `
if (String(模式) !== "受击爆发") {
  status(caster, "危险回避·撤离", 1)
  hint("危险回避（撤离）：使用 1 附赠动作获得撤离效果，本回合移动不招致借机攻击（每短休 1 次）。")
} else if (caster.hpRatio > 0.5) {
  hint("危险回避（受击爆发）：当前 HP 高于 50%，不满足触发条件。")
} else if (caster.hasStatus("危险回避·回避")) {
  hint("危险回避（受击爆发）：本场战斗已使用过（先攻检定后恢复次数）。")
} else {
  status(caster, "危险回避·回避", 1)
  status(caster, "恐慌", 2)
  hint("危险回避（受击爆发）：获得疾走/撤离/回避动作效果与 1 回合回避 +10；同时陷入恐慌 2 回合（对象所有敌方）。")
}
`
  }),
  extra({
    id: 'official.ability.wei-xian-yu-zhi',
    name: '危险预知',
    desc: '宝可梦特性（1 反应，每短休 2 次）：即将受到一次具有优势或伤害修正 >0 的攻击时，使本次攻击获得劣势，且你对其中的所有豁免具有优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("危险预知：即将受到具有优势或伤害修正 >0 的攻击时，可消耗 1 反应使本次攻击获得劣势并使你对其所有豁免具有优势（每短休 2 次；被攻击时会自动提示）。")`,
    handlers: [
      {
        on: 'onAttacked',
        code: `
if (attacker && attacker.code) {
  attackDis(1)
  hint("危险预知：若本次攻击具有优势或伤害修正 >0 → 本次攻击获得劣势（已施加 1 层劣势，若不满足条件请 DM 忽略）；你对其中的豁免具有优势（请手动处理；每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.juan-fa',
    name: '卷发',
    desc: '宝可梦特性（1 反应，每短休 3 次）：受到触及范围内生物的近战物理攻击后，令其敏捷豁免（任意属性 DC 自选），失败则本回合或下回合失去 3m 移动力（不计入 1 倍移动力）。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    statuses: [st('卷发·移动力下降', { lossOnTurn: 1, movMdf: -3, tags: ['负面'] })],
    cast: `hint("卷发：受到触及范围内生物的近战物理攻击后，可消耗 1 反应令其敏捷豁免，失败则本回合/下回合失去 3m 移动力（每短休 3 次；受击后自动提示）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (attacker && attacker.code && distance(caster, attacker) <= 1.5) {
  if (!save(attacker, "敏捷").ok) {
    status(attacker, "卷发·移动力下降", 1)
    hint("卷发：" + attacker.name + " 敏捷豁免失败 → 本回合或下回合失去 3m 移动力（已附加状态 1 回合）；请消耗 1 反应与 1 次次数（每短休 3 次）。")
  } else {
    hint("卷发：" + attacker.name + " 敏捷豁免成功，未减速。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.fan-chu',
    name: '反刍',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：指定从上回合开始至今食用过的一种不超过 0.5kg 的食物，再次触发其效果（不再次消耗物品）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '食物', label: '上回合起食用过的食物名称', type: 'string', default: '食物' }],
    cast: `
hint("反刍：再次触发「" + 食物 + "」的效果（不再次消耗该物品）；仅限上回合开始至今食用、≤0.5kg、附赠动作可食用的树果/种子等非药剂食物（每短休 1 次）。请 DM 结算该食物的效果。")
`
  }),
  extra({
    id: 'official.ability.fa-guang',
    name: '发光',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 1 环妖火术（任意施法关键属性）。4m 半径内敏捷豁免失败者被光包覆：无法受益隐形，能看见者的攻击对其具有优势。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    statuses: [st('发光·妖火', { lossOnTurn: 1, underAttackMdf: 2, tags: ['负面'] })],
    cast: `
concentrate(caster)
hint("发光：施放 1 环妖火术；4m 半径区域内所有物件与生物（请选中目标）。")
for (const t of targets) {
  if (!save(t, "敏捷").ok) {
    status(t, "发光·妖火", 10, { source: caster.code })
    removeStatus(t, "隐形")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "发光" })
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.fa-hao-shi-ling',
    name: '发号施令',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：进入触及内自愿友方（吃吼霸）口中，获全身掩护、不能移动/动作/反应；或离开；或指挥 6m 内队友以反应发动借机攻击。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    params: [{ key: '模式', label: '进入 / 离开 / 指挥借机', type: 'string', default: '进入' }],
    statuses: [st('发号施令·口含', { lossOnTurn: 0, cannotMove: true, tags: ['状态'] })],
    cast: `
if (String(模式) === "离开") {
  removeStatus(caster, "发号施令·口含")
  hint("发号施令（离开）：消耗 1 附赠动作，从吃吼霸口中出来并移动到其触及范围内一个未被占据的位置。")
} else if (String(模式) === "指挥借机") {
  if (targets.length === 0) hint("发号施令（指挥借机）：请选择 6m 内能看见你或能听到你声音的 1 名队友。")
  for (const t of targets) {
    hint("发号施令（指挥借机）：消耗 1 附赠动作（每短休 1 次），" + t.name + " 立即使用 1 个反应发动一次借机攻击。")
  }
} else {
  status(caster, "发号施令·口含", 1)
  hint("发号施令（进入）：进入触及内自愿友方（吃吼霸）口中：你视为全身掩护、不能移动或使用动作/反应，与吃吼霸共用最低先攻；若你的挑战等级 ≥ 吃吼霸的 75%，其攻击伤害修正 +1、受击修正 -1；吃吼霸死亡或失能时自动离开。")
}
`
  }),
  extra({
    id: 'official.ability.bian-huan-zi-ru',
    name: '变换自如',
    desc: '宝可梦特性（每短休 2 次）：本回合下一次攻击可自选属性一致加成属性；直到下下回合开始，除此攻击外其他动作的属性一致加成不高于 0。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '属性', label: '下一次攻击选择的属性', type: 'string', default: '一般' }],
    cast: `
stabMod(caster, 属性, 30)
remind("变换自如：STAB 变更", "本回合下一次攻击可选择「" + 属性 + "」作为属性一致加成属性；直到你下下回合开始其他动作 STAB 不高于 0。到期后请手动恢复 STAB。", { turns: 2, unit: "round" })
hint("变换自如：已为「" + 属性 + "」临时增加 30 点属性一致加成（用于本回合下一次攻击；若不适用于当前攻击请 DM 调整）。")
`
  }),
  extra({
    id: 'official.ability.bian-se',
    name: '变色',
    desc: '宝可梦特性（1 反应，每短休 3 次）：受攻击时，获得指定伤害属性 +1 抗性（持续本次攻击）；或一次隐匿检定获得优势。两种用法共用次数。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    params: [
      { key: '模式', label: '抗性 / 隐匿优势', type: 'string', default: '抗性' },
      { key: '属性', label: '选择抗性的伤害属性', type: 'string', default: '一般' }
    ],
    cast: `
if (String(模式) === "隐匿优势") {
  hint("变色：选择一次隐匿检定获得优势（请手动在隐匿检定给予优势，并消耗 1 次共用次数；每短休 3 次）。")
} else {
  typeMdfMod(caster, 属性, -1)
  hint("变色：本次攻击期间获得「" + 属性 + "」属性 +1 抗性（已施加对应属性抗性 -1；请在此次攻击结束后手动清除并消耗 1 反应/次数，每短休 3 次）。")
}
`
  }),
  extra({
    id: 'official.ability.gu-dai-huo-xing',
    name: '古代活性',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：在 ≥5 层强烈光照下，选择物攻/物防/特攻/特防之一获得 +25。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '能力', label: '物攻 / 物防 / 特攻 / 特防', type: 'string', default: '物攻' }],
    cast: `
if ((Number(env.get("强烈光照")) || 0) < 5) {
  hint("古代活性：当前强烈光照不足 5 层，无法使用（请确认环境，不消耗次数）。")
} else {
  attrMod(caster, 能力, 25)
  hint("古代活性：强烈光照 ≥5 层 → " + 能力 + " +25（已自动追加）。")
}
`
  }),
  extra({
    id: 'official.ability.tong-tai-gong-yan',
    name: '同台共演',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：选择触及内一名友方，复制其物攻/物防/特攻/特防之一的能力变化等级并覆盖到自己，每项最多 +25。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    params: [{ key: '能力', label: '物攻 / 物防 / 特攻 / 特防', type: 'string', default: '物攻' }],
    cast: `
if (targets.length === 0) hint("同台共演：请选择触及范围内的一名友方生物。")
for (const t of targets) {
  if (t.code === caster.code) continue
  const lvl = Math.min(25, levelOf(t, 能力))
  const cur = levelOf(caster, 能力)
  const delta = lvl - cur
  if (delta !== 0) levelMod(caster, 能力, delta)
  hint("同台共演：复制 " + t.name + " 的「" + 能力 + "」能力变化等级并覆盖（上限 +25）：目标 " + levelOf(t, 能力) + " → 你 " + levelOf(caster, 能力) + "。")
}
`
  }),
  extra({
    id: 'official.ability.tong-bu',
    name: '同步',
    desc: '宝可梦特性（1 反应，每短休 1 次）：即将因攻击/招式/法术/道具陷入负面异常状态前，令来源魅力豁免（任意属性 DC 自选），失败则双方同时获得相同层数/持续时间的异常状态。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    params: [
      { key: '状态', label: '将要获得的异常状态名', type: 'string', default: '中毒' },
      { key: '层数', label: '层数', type: 'number', default: 1 },
      { key: '专注持续', label: '来源状态是否为专注持续（仅 1 回合/1 层）', type: 'bool', default: false }
    ],
    cast: `
if (targets.length === 0) hint("同步：请选择导致该异常状态的来源生物。")
for (const t of targets) {
  if (!save(t, "魅力").ok) {
    const stack = 专注持续 ? 1 : Math.max(1, Number(层数) || 1)
    status(t, 状态, stack)
    status(caster, 状态, stack)
    hint("同步：" + t.name + " 魅力豁免失败 → 其与你同时获得「" + 状态 + "」" + stack + " 层" + (专注持续 ? "（专注持续状态按 1 回合/1 层）" : "") + "；请消耗 1 反应与 1 次次数。")
  } else {
    hint("同步：" + t.name + " 魅力豁免成功，不生效。")
  }
}
`
  }),
  extra({
    id: 'official.ability.tu-sha',
    name: '吐沙',
    desc: '宝可梦特性（1 反应，每短休 1 次，PP 0）：受到任意伤害时，不消耗其他资源施放 1 环沙暴（60m 内沙尘暴 5 层、光照不足 5 层、起风 6 层，持续 1 分钟）。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
env.set("沙尘暴", 5)
env.set("光照不足", 5)
env.set("起风", 6)
remind("吐沙·沙尘暴（1 分钟）", "60m 内（迷宫整层）获得沙尘暴 5 层（自带光照不足 5 层与 6 层起风；起风层数与方向可自行调整），持续 1 分钟；到期请手动移除。", { turns: 10, unit: "round" })
hint("吐沙：每短休一次，受任意伤害时可用 1 反应不消耗其他资源施放 1 环沙暴（已设置沙尘暴/光照不足 5 层与起风 6 层）。")
`
  }),
  extra({
    id: 'official.ability.zhou-shu-zhi-qu',
    name: '咒术之躯',
    desc: '宝可梦特性（1 反应，每短休 2 次）：受到触及范围内生物的近战物理攻击时，不消耗其他资源对其使用 1 环定身法（任意施法关键属性）。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    statuses: [st('定身法', { lossOnTurn: 1, abilitySaveMdf: { 敏捷: -1 }, tags: ['负面'] })],
    cast: `hint("咒术之躯：受到触及内生物的近战物理攻击时，可消耗 1 反应不消耗其他资源对其使用 1 环定身法（每短休 2 次；受到近战攻击后自动提示）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (attacker && attacker.code && distance(caster, attacker) <= 1.5) {
  if (!save(attacker, "感知").ok) {
    status(attacker, "定身法", 10)
    concentrate(caster)
    hint("咒术之躯：" + attacker.name + " 感知豁免失败 → 陷入 1 环定身法：无法使用含姿势成分招式、敏捷豁免劣势、每次使用招式须再感知豁免失败则失败并扣资源、移动消耗 +1 倍；每回合开始可再豁免。请消耗 1 反应与 1 次次数（每短休 2 次）。")
  } else {
    hint("咒术之躯：" + attacker.name + " 感知豁免成功，定身法未生效。")
  }
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "咒术之躯" })
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.chang-fan-diao',
    name: '唱反调',
    desc: '宝可梦特性：获得能力变化等级提升时改为等量下降；获得降低时改为等量上升（上下限 ±70）；每短休各 2 次，长休可调整与单纯等的结算顺序。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("唱反调（被动）：获得能力变化等级提升时改为等量下降；获得降低时改为等量上升（上下限 ±70）。每短休各可触发 2 次；与「单纯」等特性的结算顺序可在长休调整。请 DM 在应用能力等级变化时手动反向处理。")`
  }),
  extra({
    id: 'official.ability.jian-yi',
    name: '坚毅',
    desc: '宝可梦特性（1 反应，每长休 1 次）：一个攻击掷骰使你的 HP 降至 0 或以下且未即时死亡时，将 HP 回到 1 而不是被击倒。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    cast: `hint("坚毅：当一个攻击掷骰使你的 HP 降到不高于 0 且未即时死亡时，可消耗 1 反应让你的 HP 回到 1（每长休 1 次；濒死时会自动设置 HP 下限）。")`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.code === caster.code) {
  const curHp = Number(target.hp) || 0
  const dmg = Number(amount) || 0
  const maxHp = Number(target.maxHP) || 0
  if (curHp - dmg <= 0 && dmg < curHp + maxHp) {
    hpFloor(1)
    hint("坚毅：本次伤害将使你的 HP 降至 0 或以下 → 已设定 HP 下限为 1（请消耗 1 反应与 1 次长休次数；即时死亡不适用）。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.jian-ying-yan-shi',
    name: '坚硬岩石',
    desc: '宝可梦特性（1 反应，每短休 2 次）：当你被一个攻击掷骰暴击时，可使该攻击掷骰获得 -10。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("坚硬岩石：被攻击掷骰暴击时，可消耗 1 反应使该次攻击掷骰获得 -10（每短休 2 次；暴击时会自动提示）。")`,
    handlers: [
      {
        on: 'onAttackRolled',
        code: `
if (ctx.crit) {
  hint("坚硬岩石：本次攻击暴击 → 可消耗 1 反应使该攻击掷骰获得 -10（请 DM 手动将暴击改为普通命中或未命中；每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.jian-ying-nao-dai',
    name: '坚硬脑袋',
    desc: '宝可梦特性（1 反应，每短休 2 次）：使出的招式即将对自己造成反作用力伤害时（不含按造成伤害百分比扣减 HP 的伤害），可免受该伤害。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("坚硬脑袋：当你的招式即将对自己造成反作用力伤害时，可消耗 1 反应免受该伤害（每短休 2 次，不含百分比反伤；反伤时会自动尝试防止）。")`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.code === caster.code && (!attacker || !attacker.code || attacker.code === caster.code)) {
  preventDamage()
  hint("坚硬脑袋：本次反作用力伤害已被防止（请消耗 1 反应与 1 次次数，每短休 2 次；若并非招式反伤请 DM 恢复伤害）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.fu-zhi',
    name: '复制',
    desc: '宝可梦特性（1 反应，每短休 1 次）：12m 内可见生物的一项能力变化等级即将提升时，使自己获得相同提升（幅度至多 +25）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    params: [
      { key: '能力', label: '物攻 / 物防 / 特攻 / 特防 / 速度', type: 'string', default: '物攻' },
      { key: '提升值', label: '目标即将获得的提升幅度', type: 'number', default: 25 }
    ],
    cast: `
const amt = Math.max(0, Math.min(25, Number(提升值) || 0))
if (targets.length === 0) hint("复制：请选择 12m 内可见的、即将获得能力等级提升的生物，并填写「提升值」。")
for (const t of targets) {
  if (amt > 0) {
    levelMod(caster, 能力, amt)
    hint("复制：" + t.name + " 的「" + 能力 + "」即将提升 → 你获得等量提升 +" + amt + "（上限 +25；请消耗 1 反应与 1 次次数）。")
  } else {
    hint("复制：请填写目标即将获得的提升幅度（1–25）。")
  }
}
`
  }),
  extra({
    id: 'official.ability.duo-shu-xing',
    name: '多属性',
    desc: '宝可梦特性（1 附赠动作）：使用一种石板，将自己的属性变为该石板的属性；影响属性一致加成与抗性，不影响种族能力和初始戏法。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '属性', label: '石板对应属性', type: 'string', default: '一般' }],
    cast: `
setType(caster, 属性)
hint("多属性：已将自身属性设为「" + 属性 + "」；属性影响属性一致加成与抗性，不影响种族能力与初始戏法。")
`
  }),
  extra({
    id: 'official.ability.tian-en',
    name: '天恩',
    desc: '宝可梦特性（每长休 1 次）：当一个生物受到你的动作或招式影响时，使其期间进行的第一次豁免获得劣势（须在掷骰前决定）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    statuses: [
      st('天恩·首次豁免劣势', {
        lossOnTurn: 0,
        abilitySaveMdf: { 力量: -1, 敏捷: -1, 体质: -1, 智力: -1, 感知: -1, 魅力: -1 },
        tags: ['负面']
      })
    ],
    cast: `
for (const t of targets) {
  status(t, "天恩·首次豁免劣势", 1)
  hint("天恩：" + t.name + " 受到你的动作或招式影响期间，第一次豁免获得劣势（已附加六属性豁免劣势状态；请在其第一次豁免后手动移除；每长休 1 次）。")
}
`
  }),
  extra({
    id: 'official.ability.tai-jing-bian-xing',
    name: '太晶变形',
    desc: '宝可梦特性（被动）：进入战斗时，在投掷先攻检定后，你进入你的太晶形态。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("太晶变形（被动）：进入战斗、投掷先攻检定后进入你的太晶形态（太晶属性与具体效果请按角色太晶设置由 DM 手动处理）。")`
  }),
  extra({
    id: 'official.ability.tai-jing-jia-qiao',
    name: '太晶甲壳',
    desc: '宝可梦特性（1 反应）：每当你在 HP 全满时受到攻击，使该次攻击来自属性克制（含性相克制）的伤害修正直接变成 -1。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("太晶甲壳：HP 全满时受到攻击可消耗 1 反应，使该次攻击来自属性克制（含性相）的伤害修正直接变成 -1（被攻击时会自动近似施加修正）。")`,
    handlers: [
      {
        on: 'onAttacked',
        code: `
if (caster.hp >= caster.maxHP) {
  attackModifier(-1)
  hint("太晶甲壳：HP 全满时受击 → 若本次攻击为属性/性相克制，伤害修正直接变为 -1（已追加 -1 近似；请 DM 按实际原修正调整并消耗 1 反应）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.tai-yang-zhi-li',
    name: '太阳之力',
    desc: '宝可梦特性（1 附赠动作，每短休 3 次）：在 ≥5 层强烈光照下，对自己造成 100 威力无属性特殊状态伤害，且接下来 1 分钟内下一次攻击获得 +1 优势。',
    ring: null,
    power: 100,
    elemType: '无属性',
    psType: '特殊',
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
if ((Number(env.get("强烈光照")) || 0) < 5) {
  hint("太阳之力：当前强烈光照不足 5 层，无法使用。")
} else if (caster.hasStatus("太阳之力·强化")) {
  hint("太阳之力：已处于强化状态，请先消耗下一次攻击优势。")
} else {
  statusDamage(caster, 100, { type: "无属性", def: "特防" })
  nextAttackMod(caster, { adv: 1, uses: 1 })
  hint("太阳之力：强烈光照 ≥5 层 → 自身受到 100 威力无属性特殊状态伤害，且接下来 1 分钟内下一次攻击获得 +1 优势（已注入 1 次下一次攻击优势）。")
}
`
  }),
  extra({
    id: 'official.ability.kua-ke-chong-neng',
    name: '夸克充能',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：在 ≥5 层电气场地上，选择物攻/物防/特攻/特防之一获得 +25。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '能力', label: '物攻 / 物防 / 特攻 / 特防', type: 'string', default: '物攻' }],
    cast: `
if ((Number(env.get("电气场地")) || 0) < 5) {
  hint("夸克充能：当前电气场地不足 5 层，无法使用。")
} else {
  attrMod(caster, 能力, 25)
  hint("夸克充能：电气场地 ≥5 层 → " + 能力 + " +25（已自动追加）。")
}
`
  }),
  extra({
    id: 'official.ability.n-wang-de-wei-yan',
    name: '女王的威严',
    desc: '宝可梦特性（1 反应，每短休 2 次）：自己或 6m 内可见队友即将受到 6m 内可见生物攻击时，令攻击者感知豁免（任意属性 DC 自选），失败则本次攻击获得劣势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("女王的威严：请选择 6m 内即将发动攻击的 1 名生物（攻击者）。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    nextAttackMod(t, { dis: 1, uses: 1 })
    hint("女王的威严：" + t.name + " 感知豁免失败 → 其本次攻击获得劣势（已注入下一次攻击劣势；请消耗 1 反应与 1 次次数）。")
  } else {
    hint("女王的威严：" + t.name + " 感知豁免成功，攻击不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.ability.hao-sheng',
    name: '好胜',
    desc: '宝可梦特性（1 反应，每短休 1 次）：当自己某项能力变化等级被其他生物降低后，自己获得特攻 +35。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
levelMod(caster, "特攻", 35)
hint("好胜：某项能力变化等级被其他生物降低后，可消耗 1 反应使你获得特攻 +35（已自动追加；每短休 1 次）。")
`
  }),
  extra({
    id: 'official.ability.yao-jing-pi-fu',
    name: '妖精皮肤',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：进入 1 分钟「妖精皮肤」状态；原本使用某属性属性一致加成的动作改为使用妖精属性一致加成，且其中造成的所有伤害属性变为妖精属性；原先不使用属性一致加成的动作不受影响。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('妖精皮肤', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "妖精皮肤", 10)
hint("妖精皮肤：进入 1 分钟「妖精皮肤」状态。期间原本使用某属性属性一致加成的动作改为使用妖精属性一致加成，且其中造成的所有伤害属性变为妖精属性；原先不使用属性一致加成的动作不受影响。")
`
  }),
  extra({
    id: 'official.ability.shi-yuan-zhi-hai',
    name: '始源之海',
    desc: '宝可梦特性（1 附赠动作，每长休 1 次，120PP）：施放 4 环求雨；露天/迷宫内 60m 获得 10 层下雨，否则 10 层光照不足，持续 1 分钟。',
    ring: null,
    costPP: 120,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '露天或迷宫', label: '当前为露天环境或不可思议迷宫（否则改为光照不足）', type: 'bool', default: true }],
    cast: `
if (露天或迷宫) {
  env.set("下雨", 10)
  log("始源之海：60m 范围内（迷宫整层）获得 10 层下雨，持续 1 分钟。")
} else {
  env.set("光照不足", 10)
  log("始源之海：60m 范围内（迷宫整层）获得 10 层光照不足，持续 1 分钟。")
}
remind("始源之海·求雨（1 分钟）", "下雨 / 光照不足 10 层持续 1 分钟（10 回合），到期请手动移除。", { turns: 10, unit: "round" })
hint("始源之海：使用 1 附赠动作与 120PP 施放 4 环求雨（60m 或整层范围）。")
`
  }),
  extra({
    id: 'official.ability.wei-he',
    name: '威吓',
    desc: '宝可梦特性（每短休 1 次）：选择 6m 内能看见你或听见你的生物，令其感知豁免（任意属性 DC 自选），失败则物攻 -25。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("威吓：请选择 6m 内能看见你或听见你的生物。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    levelMod(t, "物攻", -25)
    hint("威吓：" + t.name + " 感知豁免失败 → 物攻 -25。")
  } else {
    hint("威吓：" + t.name + " 感知豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.ability.bao-zi',
    name: '孢子',
    desc: '宝可梦特性（1 反应，每短休 3 次）：受到触及范围内生物的攻击后，令其体质豁免（任意属性 DC 自选），失败则其随机获得 5 层麻痹/中毒/瞌睡（d3 决定）。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    cast: `hint("孢子：受到触及范围内生物的攻击后，可消耗 1 反应令其体质豁免，失败则随机获得 5 层麻痹/中毒/瞌睡（d3；每短休 3 次，受击后自动提示）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (attacker && attacker.code && distance(caster, attacker) <= 1.5) {
  if (!save(attacker, "体质").ok) {
    const r = randInt(1, 3)
    const nm = r === 1 ? "麻痹" : r === 2 ? "中毒" : "瞌睡"
    status(attacker, nm, 5)
    hint("孢子：" + attacker.name + " 体质豁免失败 → 随机获得 5 层「" + nm + "」（d3 = " + r + "）；请消耗 1 反应与 1 次次数（每短休 3 次）。")
  } else {
    hint("孢子：" + attacker.name + " 体质豁免成功，不受影响。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.wei-jia',
    name: '尾甲',
    desc: '宝可梦特性（1 反应，每场战斗 1 次）：战斗开始时、先攻检定前，恐吓 12m 内可见的一名生物，使其先攻检定 -3。',
    ring: null,
    metaExtra: { maxCharge: 1 },
    cast: `
if (targets.length === 0) hint("尾甲：请选择 12m 内可见的 1 名生物。")
for (const t of targets) {
  attrMod(t, "先攻", -3)
  hint("尾甲：战斗开始时（先攻检定前）消耗 1 反应恐吓 " + t.name + " → 其先攻检定 -3（已自动追加先攻修正；每场战斗一次）。")
}
`
  }),
  extra({
    id: 'official.ability.gan-zao-pi-fu',
    name: '干燥皮肤',
    desc: '宝可梦特性（被动）：≥5 层湿度上升时，大自然的回合开始获得 25 威力状态治疗；≥5 层湿度下降时，受到 25 威力无属性物理穿刺状态伤害。',
    ring: null,
    power: 25,
    elemType: '无属性',
    psType: '物理',
    target: { mode: 'self' },
    cast: `hint("干燥皮肤（被动）：每个自然回合开始时检查环境气候：≥5 层湿度上升 → 获得 25 威力状态治疗；≥5 层湿度下降 → 受到 25 威力无属性物理穿刺状态伤害（已挂在轮开始处理器）。")`,
    handlers: [
      {
        on: 'onRoundStart',
        code: `
const up = Number(env.get("湿度上升")) || 0
const down = Number(env.get("湿度下降")) || 0
if (up >= 5) {
  heal(caster, 25, { power: true })
  log("干燥皮肤：湿度上升 ≥5 层 → 获得 25 威力状态治疗。")
} else if (down >= 5) {
  statusDamage(caster, 25, { type: "无属性", aspect: "穿刺" })
  log("干燥皮肤：湿度下降 ≥5 层 → 受到 25 威力无属性物理穿刺状态伤害。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.huan-ying-fang-shou',
    name: '幻影防守',
    desc: '宝可梦特性（1 反应）：每当你在 HP 全满时受到攻击，使该次攻击获得伤害修正 -0.5。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("幻影防守：HP 全满时受到攻击可消耗 1 反应，使该次攻击获得伤害修正 -0.5（被攻击时会自动近似施加）。")`,
    handlers: [
      {
        on: 'onAttacked',
        code: `
if (caster.hp >= caster.maxHP) {
  attackModifier(-0.5)
  hint("幻影防守：HP 全满时受击 → 本次攻击获得伤害修正 -0.5（已施加；请确认并消耗 1 反应）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.pang-ke-yao-gun',
    name: '庞克摇滚',
    desc: '宝可梦特性（1 附赠动作，每短休 2 次）：本回合内你的下一个含言语（V）成分的攻击获得优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
nextAttackMod(caster, { adv: 1, uses: 1, tags: ["言语成分"] })
hint("庞克摇滚：本回合内下一个含言语（V）成分的攻击获得优势（已注入 1 次下一次攻击优势；若下一次攻击不含 V 成分请 DM 调整）。")
`
  }),
  extra({
    id: 'official.ability.yi-shou-ti-sheng',
    name: '异兽提升',
    desc: '宝可梦特性（每短休 2 次）：当你将一个生物的 HP 降到 0，你获得可叠加的物攻/特攻/物防/特防 +25（自选一项）。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    params: [{ key: '能力', label: '物攻 / 特攻 / 物防 / 特防', type: 'string', default: '物攻' }],
    cast: `hint("异兽提升：当你将任意生物 HP 降至 0 时，可选择物攻/特攻/物防/特防之一获得 +25（可叠加；每短休 2 次；击杀时会自动追加所选能力）。")`,
    handlers: [
      {
        on: 'onDeath',
        code: `
if (attacker && attacker.code === caster.code) {
  attrMod(caster, 能力, 25)
  hint("异兽提升：你将 " + target.name + " 的 HP 降至 0 → " + 能力 + " +25（可叠加；请确认并扣除 1 次次数，每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.yin-shui',
    name: '引水',
    desc: '宝可梦特性（1 反应，每短休 1 次）：12m 内生物即将使用水属性伤害招式/法术时，将目标或区域中心改为你（需攻击者能攻击到你，否则不消耗次数）；受击后 1 分钟内下一次水属性一致加成动作/招式伤害修正 +1、效应强度 +2。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("引水：12m 内生物即将使用造成水属性伤害的招式/法术时，可消耗 1 反应将目标（或范围效应中心）改为你，攻击者必须能攻击到你否则发动失败不消耗次数；受到该攻击后 1 分钟内下一个水属性一致加成的动作/招式获得伤害修正 +1、效应强度 +2（受击后会自动注入修正）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && ctx.damageType === "水") {
  nextAttackMod(caster, { modifier: 1, uses: 1, tags: ["水属性"] })
  remind("引水·强化（1 分钟）", "下一个水属性一致加成的动作或招式伤害修正 +1（已注入下一次攻击）、效应强度 +2（请手动应用）。", { turns: 10, unit: "round" })
  hint("引水：你受到了水属性伤害 → 1 分钟内下一个水属性一致加成的动作/招式伤害修正 +1、效应强度 +2（已注入下一次攻击修正）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.yin-huo',
    name: '引火',
    desc: '宝可梦特性（1 反应，每短休 1 次）：12m 内生物即将使用火属性伤害招式/法术时，将目标或区域中心改为你（需攻击者能攻击到你，否则不消耗次数）；受击后 1 分钟内下一次火属性一致加成动作/招式伤害修正 +1、效应强度 +2。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("引火：12m 内生物即将使用造成火属性伤害的招式/法术时，可消耗 1 反应将目标（或范围效应中心）改为你，攻击者必须能攻击到你否则发动失败不消耗次数；受到该攻击后 1 分钟内下一个火属性一致加成的动作/招式获得伤害修正 +1、效应强度 +2（受击后会自动注入修正）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && ctx.damageType === "火") {
  nextAttackMod(caster, { modifier: 1, uses: 1, tags: ["火属性"] })
  remind("引火·强化（1 分钟）", "下一个火属性一致加成的动作或招式伤害修正 +1（已注入下一次攻击）、效应强度 +2（请手动应用）。", { turns: 10, unit: "round" })
  hint("引火：你受到了火属性伤害 → 1 分钟内下一个火属性一致加成的动作/招式伤害修正 +1、效应强度 +2（已注入下一次攻击修正）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.yin-bao',
    name: '引爆',
    desc: '宝可梦特性（1 反应）：当你受到产生暴击的攻击掷骰攻击后，立即使自身触及范围内除自己外的所有目标受到 100 威力无属性特殊状态伤害。',
    ring: null,
    power: 100,
    elemType: '无属性',
    psType: '特殊',
    target: { mode: 'self' },
    vars: [{ key: '引爆暴击', label: '本次攻击是否暴击', scope: 'caster', initial: 0, lifetime: 'turn' }],
    cast: `hint("引爆：当你受到暴击攻击后，可消耗 1 反应使自身触及范围内（1.5m）除自己外所有目标受到 100 威力无属性特殊状态伤害（受到暴击时会自动结算）。")`,
    handlers: [
      {
        on: 'onAttackRolled',
        code: `
if (target.code === caster.code && ctx.crit) {
  vars.引爆暴击 = 1
  hint("引爆：本次攻击暴击 → 可在攻击结算后消耗 1 反应引爆（已记录；结算后自动对触及内目标结算状态伤害）。")
}
`
      },
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && Number(vars.引爆暴击) === 1) {
  vars.引爆暴击 = 0
  for (const c of allCreatures()) {
    if (c.code === caster.code) continue
    if (distance(caster, c) <= 1.5) {
      statusDamage(c, 100, { type: "无属性", def: "特防" })
    }
  }
  hint("引爆：已对触及范围（1.5m）内除你之外的所有生物结算 100 威力无属性特殊状态伤害（请确认消耗反应）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.qiang-zhuang-zhi-e',
    name: '强壮之颚',
    desc: '宝可梦特性（1 反应，每短休 1 次）：进行使用力量的攻击或力量技术检定时，可令本次攻击或技术检定获得优势。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("强壮之颚：进行使用力量的攻击或力量技术检定时，可消耗 1 反应使本次攻击/技术检定获得优势（每短休 1 次；攻击时会自动注入优势，技术检定请手动处理）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
attackAdv(1)
hint("强壮之颚：若本次为使用力量的攻击 → 已注入 1 层优势；请确认条件并消耗 1 反应与 1 次次数（若本次攻击不使用力量请 DM 忽略）。")
`
      }
    ]
  }),
  extra({
    id: 'official.ability.qiang-zi-yin-qing',
    name: '强子引擎',
    desc: '宝可梦特性（1 附赠动作，每长休 1 次，PP 0）：不消耗其他资源施放 2 环电气场地（30m/5 层/1 分钟）；或在 ≥5 层电气场地上获得特攻 +25。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '模式', label: '电气场地 / 特攻+25', type: 'string', default: '电气场地' }],
    cast: `
if (String(模式) === "特攻+25" || String(模式) === "特攻") {
  if ((Number(env.get("电气场地")) || 0) < 5) {
    hint("强子引擎：当前电气场地不足 5 层，无法获得特攻 +25。")
  } else {
    levelMod(caster, "特攻", 25)
    hint("强子引擎：电气场地 ≥5 层 → 特攻 +25（已自动追加；每长休 1 次）。")
  }
} else {
  env.set("电气场地", 5)
  remind("强子引擎·电气场地（1 分钟）", "30m 范围内（迷宫整层）获得 5 层电气场地，持续 1 分钟；到期请手动移除。", { turns: 10, unit: "round" })
  hint("强子引擎：消耗 1 附赠动作不消耗其他资源施放 2 环电气场地（30m 内 5 层，持续 1 分钟；每长休 1 次）。")
}
`
  }),
  extra({
    id: 'official.ability.qiang-xing',
    name: '强行',
    desc: '宝可梦特性（1 反应，每短休 1 次）：发动一次攻击时，使受本次攻击影响的所有生物对本次攻击中的所有豁免自动成功，但本次攻击获得伤害修正 +1。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("强行：发动攻击时可消耗 1 反应：本次攻击所有目标对本次攻击中的豁免自动成功，但你的本次攻击获得伤害修正 +1（每短休 1 次；攻击时会自动追加修正）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
attackModifier(1)
hint("强行：已为本次攻击追加伤害修正 +1；请手动令受本次攻击影响的所有生物对本次攻击中的所有豁免自动成功（每短休 1 次，请消耗反应与次数）。")
`
      }
    ]
  }),
  extra({
    id: 'official.ability.gui-ling-hua-jing',
    name: '归零化境',
    desc: '宝可梦特性（1 附赠动作，每短休 2 次）：自选属性对抗天气/场地创造者的施法关键属性检定（无创造者视为 10），成功使该天气/场地强度减少 5 层；可对多个目标分别检定。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [
      { key: '天气或场地', label: '要减少的天气或场地名', type: 'string', default: '电气场地' },
      { key: '属性', label: '自选对抗属性/技能', type: 'string', default: '一般' },
      { key: '对手结果', label: '对方施法关键属性检定结果（无创造者取 10）', type: 'number', default: 10 }
    ],
    cast: `
const mine = check(caster, 属性)
const theirs = Math.max(0, Number(对手结果) || 10)
if (mine.total >= theirs) {
  env.add(天气或场地, -5)
  hint("归零化境：以「" + 属性 + "」对抗成功（" + mine.total + " ≥ " + theirs + "）→「" + 天气或场地 + "」强度 -5 层（已扣除；消耗 1 附赠动作与 1 次次数，每短休 2 次）。")
} else {
  hint("归零化境：以「" + 属性 + "」对抗失败（" + mine.total + " < " + theirs + "），「" + 天气或场地 + "」强度不变。")
}
`
  }),
  extra({
    id: 'official.ability.de-er-ta-qi-liu',
    name: '德尔塔气流',
    desc: '宝可梦特性（1 附赠动作，每长休 1 次）：使 1km 范围内获得 10 层乱流天气；每层乱流使有层数天气生效时视为低 1 层，并使飞行属性生物受电/冰/岩石伤害修正 -0.1/层。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    cast: `
env.set("乱流", 10)
remind("德尔塔气流·乱流（10 层）", "1km 范围内乱流 10 层：有层数天气生效时视为降低 1 层/层乱流；飞行属性生物受电/冰/岩石伤害修正 -0.1/层乱流。到期请手动移除。", { turns: 10, unit: "round" })
hint("德尔塔气流：消耗 1 附赠动作与每长休 1 次，使 1km 范围内获得 10 层乱流天气。")
`
  }),
  extra({
    id: 'official.ability.xin-yan',
    name: '心眼',
    desc: '宝可梦特性（1 反应，每短休 1 次）：使用加成属性为一般或格斗属性的攻击命中幽灵属性生物时，使该次攻击伤害修正 +2 且命中减值无效。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("心眼：使用一般/格斗属性攻击命中幽灵属性生物时，可消耗 1 反应令本次攻击伤害修正 +2 且命中减值无效（每短休 1 次；攻击前会自动提示并追加修正）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
if (target.hasType("幽灵")) {
  attackModifier(2)
  hint("心眼：目标具有幽灵属性 → 若本次攻击加成属性为一般或格斗，则伤害修正 +2（已追加 +2；请确认属性并消耗反应/次数；命中减值无效请手动处理）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.nu-huo-chong-tian',
    name: '怒火冲天',
    desc: '宝可梦特性（每长休 1 次）：HP 从高于最大 HP 一半降至不高于一半时，本回合或下回合开始时获得一个额外动作（自动触发）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    cast: `hint("怒火冲天（被动）：每长休第一次 HP 从高于一半降至不高于一半时，获得 1 个额外动作（本回合或下回合开始；已挂在受伤后处理器）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code) {
  const cur = Number(target.hp) || 0
  const max = Number(target.maxHP) || 0
  const amt = Number(amount) || 0
  if (cur <= max / 2 && cur + amt > max / 2) {
    resource(caster, "action", 1)
    hint("怒火冲天：HP 从高于一半降至不高于一半 → 获得 1 个额外动作（已为 action 资源 +1；每长休 1 次，请确认并扣除次数）。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.guai-li-qian',
    name: '怪力钳',
    desc: '宝可梦特性（被动）：物攻能力变化等级要被降低时，进行一次力量豁免（DC = 施术者法术豁免 DC，无施术者则 10），成功则无效化该次降低。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '豁免DC', label: '效果施术者的法术豁免 DC', type: 'number', default: 10 }],
    cast: `
const dc = Math.max(0, Number(豁免DC) || 10)
const sv = save(caster, "力量", { dc: dc })
if (sv.ok) {
  hint("怪力钳：力量豁免成功（" + sv.total + " ≥ DC " + dc + "）→ 本次物攻能力变化等级降低无效化（请手动撤销该降低）。")
} else {
  hint("怪力钳：力量豁免失败（" + sv.total + " < DC " + dc + "）→ 本次物攻能力变化等级降低生效。")
}
`
  }),
  extra({
    id: 'official.ability.guai-yao',
    name: '怪药',
    desc: '宝可梦特性（1 动作，每短休 1 次，6m）：对自身或可见无阻挡生物投掷怪药；目标体质豁免（任意属性 DC 自选）失败则所有能力变化等级向各自基准值变化 50。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("怪药：请选择自身或 6m 内可见无阻挡的目标。")
for (const t of targets) {
  if (!save(t, "体质").ok) {
    for (const s of ["物攻", "物防", "特攻", "特防", "速度"]) {
      const cur = levelOf(t, s)
      const base = levelBaseOf(t, s)
      const diff = base - cur
      if (diff !== 0) levelMod(t, s, Math.abs(diff) <= 50 ? diff : diff > 0 ? 50 : -50)
    }
    hint("怪药：" + t.name + " 体质豁免失败 → 所有能力变化等级向各自基准值变化 50（已调整；目标可自行选择豁免失败）。")
  } else {
    hint("怪药：" + t.name + " 体质豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.ability.heng-jing-zhi-qu',
    name: '恒净之躯',
    desc: '宝可梦特性（每短休 2 次）：当自己的某项能力变化等级要被其他生物降低时，使这次效果无效化。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("恒净之躯（被动）：每短休 2 次，当你的某项能力变化等级要被其他生物降低时，使该次效果无效化（请 DM 在降低时手动消耗次数并撤销）。")`
  }),
  extra({
    id: 'official.ability.e-chou',
    name: '恶臭',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：自身 2m 内除自己外所有生物体质豁免（任意属性 DC 自选），失败则获得 1 回合被下毒，且下一回合因恶心呕吐失去一个动作。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
hint("恶臭：自身周围 2m 内除你之外的所有生物（请选中目标）。")
for (const t of targets) {
  if (t.code === caster.code) continue
  if (!save(t, "体质").ok) {
    status(t, "被下毒", 1)
    hint("恶臭：" + t.name + " 体质豁免失败 → 获得 1 回合被下毒，且下一回合因恶心呕吐失去 1 个动作（请手动处理）。")
  } else {
    hint("恶臭：" + t.name + " 体质豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.ability.fen-nu-jia-qiao',
    name: '愤怒甲壳',
    desc: '宝可梦特性（每短休 2 次）：自己回合内 HP ≤ 一半时可进入愤怒甲壳状态（持续至下次短休，命中 +3、回避 -3）；HP > 一半时可用 1 附赠动作提前结束。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '模式', label: '进入 / 结束', type: 'string', default: '进入' }],
    statuses: [st('愤怒甲壳', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
if (String(模式) === "结束") {
  if (caster.hpRatio > 0.5) {
    removeStatus(caster, "愤怒甲壳")
    attrMod(caster, "命中", -3)
    attrMod(caster, "闪避", 3)
    hint("愤怒甲壳：HP 高于一半，使用 1 附赠动作提前结束状态（已撤销命中 +3 / 回避 -3）。")
  } else {
    hint("愤怒甲壳：当前 HP 不高于一半，无法用附赠动作提前结束。")
  }
} else if (caster.hpRatio > 0.5) {
  hint("愤怒甲壳：当前 HP 高于一半，无法进入。")
} else if (caster.hasStatus("愤怒甲壳")) {
  hint("愤怒甲壳：已处于愤怒甲壳状态。")
} else {
  status(caster, "愤怒甲壳", 1)
  attrMod(caster, "命中", 3)
  attrMod(caster, "闪避", -3)
  hint("愤怒甲壳：进入状态（持续至下一次短休），命中 +3、回避 -3（已自动追加）。")
}
`
  }),
  extra({
    id: 'official.ability.fen-nu-xue-wei',
    name: '愤怒穴位',
    desc: '宝可梦特性（1 反应，每短休 2 次）：被攻击掷骰暴击时根据伤害进行专注豁免；失败则 1 分钟内下一次攻击获得 +2 优势；成功不获得增益也不消耗次数。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("愤怒穴位：被暴击时根据该伤害进行专注豁免：失败则 1 分钟内下一次攻击获得 +2 优势；成功不获得增益且不消耗次数（暴击时会自动结算）。")`,
    handlers: [
      {
        on: 'onAttackRolled',
        code: `
if (target.code === caster.code && ctx.crit) {
  const dc = concentrationDC(caster, Number(ctx.amount) || 0)
  const sv = save(caster, "体质", { dc: dc })
  if (!sv.ok) {
    nextAttackMod(caster, { adv: 2, uses: 1 })
    hint("愤怒穴位：暴击后专注豁免失败（" + sv.total + " < DC " + dc + "）→ 1 分钟内下一次攻击获得 +2 优势（已注入；请消耗 1 反应与 1 次，每短休 2 次）。")
  } else {
    hint("愤怒穴位：暴击后专注豁免成功（" + sv.total + " ≥ DC " + dc + "）→ 不获得增益，且不消耗使用次数。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.man-chu',
    name: '慢出',
    desc: '宝可梦特性（冷却 1 回合）：战斗开始先攻检定时可用 1 反应使本次先攻 -20；若如此做，接下来 1 分钟内每轮一次可令一次属性检定、属性豁免或攻击掷骰获得优势。',
    ring: null,
    metaExtra: { cooldown: 1 },
    target: { mode: 'self' },
    cast: `
attrMod(caster, "先攻", -20)
remind("慢出（1 分钟）", "接下来 1 分钟内每轮一次，可使一次属性检定、属性豁免或攻击掷骰获得优势（请手动处理）。", { turns: 10, unit: "round" })
hint("慢出：战斗开始先攻检定时消耗 1 反应使本次先攻 -20；随后 1 分钟内每轮一次可使一次属性检定/豁免/攻击掷骰获得优势。")
`
  }),
  extra({
    id: 'official.ability.man-qi-dong',
    name: '慢启动',
    desc: '宝可梦特性（1 反应，每短休 1 次）：战斗开始先攻检定时使本次先攻 -20，并获得物攻 +35 / 特攻 +35 / 1 分钟移动力 +3m 之一。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '加成', label: '物攻 / 特攻 / 移动力', type: 'string', default: '物攻' }],
    statuses: [st('慢启动·移动力', { lossOnTurn: 1, movMdf: 3, tags: ['增益'] })],
    cast: `
attrMod(caster, "先攻", -20)
if (String(加成) === "特攻") {
  levelMod(caster, "特攻", 35)
  hint("慢启动：先攻 -20，获得特攻 +35（1）") 
} else if (String(加成) === "移动力") {
  status(caster, "慢启动·移动力", 10)
  hint("慢启动：先攻 -20，获得 1 分钟移动力 +3m。")
} else {
  levelMod(caster, "物攻", 35)
  hint("慢启动：先攻 -20，获得物攻 +35（1）")
}
`
  }),
  extra({
    id: 'official.ability.lan-duo',
    name: '懒惰',
    desc: '宝可梦特性（1 反应，每短休 2 次）：受到需要敏捷豁免降低伤害的攻击时，使该次敏捷豁免直接失败，但该次攻击获得伤害修正 -4。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("懒惰：受到需要敏捷豁免降低伤害的攻击时可消耗 1 反应：使本次敏捷豁免直接失败（请手动判定失败），但该次攻击获得伤害修正 -4（每短休 2 次）。")`
  }),
  extra({
    id: 'official.ability.zhan-dou-qie-huan',
    name: '战斗切换',
    desc: '宝可梦特性（1 反应）：要使用攻击造成伤害前，可从盾牌形态切换为刀剑形态；刀剑形态下你所有攻击与受到的所有攻击伤害修正 +0.5。',
    ring: null,
    target: { mode: 'self' },
    statuses: [
      st('盾牌形态', { lossOnTurn: 0, tags: ['状态'] }),
      st('刀剑形态', { lossOnTurn: 0, incomingDamageMod: 0.5, tags: ['状态'] })
    ],
    cast: `
removeStatus(caster, "盾牌形态")
status(caster, "刀剑形态", 1)
nextAttackMod(caster, { modifier: 0.5, uses: 99 })
hint("战斗切换：从盾牌形态切换为刀剑形态（1 反应）：你造成的攻击伤害修正 +0.5（已注入后续攻击）、受到的所有攻击伤害修正 +0.5。")
`
  }),
  extra({
    id: 'official.ability.zhan-dou-kui-jia',
    name: '战斗盔甲',
    desc: '宝可梦特性（1 反应，每短休 2 次）：攻击掷骰对你造成暴击时，可重骰该次攻击掷骰（保留各种优劣势和加减值）。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("战斗盔甲：攻击掷骰对你造成暴击时，可消耗 1 反应重骰该次攻击掷骰（保留优劣势与加减值；每短休 2 次，暴击时会自动提示）。")`,
    handlers: [
      {
        on: 'onAttackRolled',
        code: `
if (target.code === caster.code && ctx.crit) {
  hint("战斗盔甲：本次攻击暴击 → 可消耗 1 反应重骰该次攻击掷骰（请 DM 手动重掷并保留优劣势/加减值；每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.yang-sha',
    name: '扬沙',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 1 环沙暴：60m 内沙尘暴 5 层（自带 5 层光照不足与 6–8 层起风），持续 1 分钟。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
env.set("沙尘暴", 5)
env.set("光照不足", 5)
env.set("起风", 6)
remind("扬沙·沙尘暴（1 分钟）", "60m 范围内（迷宫整层）沙尘暴 5 层（自带光照不足 5 层与 6 层起风，层数与方向可自行调整），持续 1 分钟；到期请手动移除。", { turns: 10, unit: "round" })
hint("扬沙：消耗 1 附赠动作与每短休 1 次，不消耗其他资源施放 1 环沙暴。")
`
  }),
  extra({
    id: 'official.ability.ni-tai',
    name: '拟态',
    desc: '宝可梦特性（1 附赠动作，冷却 1 回合）：每回合一次，若处于 ≥5 层背景场地状态，选择其中一种，接下来 1 分钟属性替换为对应属性（获得 STAB 与抗性，不含种族特性与初始戏法）。',
    ring: null,
    metaExtra: { cooldown: 1 },
    target: { mode: 'self' },
    params: [
      { key: '场地', label: '背景场地状态名', type: 'string', default: '青草场地' },
      { key: '属性', label: '对应替换属性', type: 'string', default: '草' }
    ],
    statuses: [st('拟态', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
if ((Number(env.get(场地)) || 0) < 5) {
  hint("拟态：当前「" + 场地 + "」不足 5 层，无法使用。")
} else {
  setType(caster, 属性)
  status(caster, "拟态", 10)
  hint("拟态：将自身属性替换为「" + 属性 + "」1 分钟（对应场地：" + 场地 + "）；获得对应属性一致加成与抗性，不获得种族特性与初始戏法。")
}
`
  }),
  extra({
    id: 'official.ability.chi-jiu-li',
    name: '持久力',
    desc: '宝可梦特性（1 反应，每短休 2 次）：受到攻击时，使本次攻击对你的伤害修正 -0.5。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("持久力：受到攻击时可消耗 1 反应使本次攻击对你的伤害修正 -0.5（每短休 2 次；被攻击时会自动施加修正）。")`,
    handlers: [
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code) {
  attackModifier(-0.5)
  hint("持久力：本次攻击对你伤害修正 -0.5（已施加；请消耗 1 反应与 1 次次数，每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.jian-qiu',
    name: '捡球',
    desc: '宝可梦特性（1 反应）：远程投射物攻击即将对你造成伤害时，拨挡/抓取将其攻击掷骰降低 1d10+敏捷调整值并重算伤害；若降至 ≤0 且投射物可单手抓住，可作为道具获得。',
    ring: null,
    target: { mode: 'self' },
    cast: `
const red = Number(dice("1d10")) + (Number(caster.mod("敏捷")) || 0)
hint("捡球：1d10 + 敏捷调整值 = " + red + "；请将本次远程投射物攻击掷骰降低 " + red + " 并重新结算伤害。若降低后攻击掷骰 ≤0 且投射物可单手抓住（不含击中即爆炸物），可用空闲手抓取作为道具获得。")
`
  }),
  extra({
    id: 'official.ability.diao-chu-zhong-zi',
    name: '掉出种子',
    desc: '宝可梦特性（1 反应，每短休 1 次）：受到任意伤害时，不消耗其他资源施放 2 环青草场地（30m/5 层/1 分钟）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
env.set("青草场地", 5)
remind("掉出种子·青草场地（1 分钟）", "30m 范围内（迷宫整层）获得 5 层青草场地，持续 1 分钟；到期请手动移除。", { turns: 10, unit: "round" })
hint("掉出种子：受到任意伤害时可用 1 反应不消耗其他资源施放 2 环青草场地（每短休 1 次）。")
`
  }),
  extra({
    id: 'official.ability.jie-qiu-shou',
    name: '接球手',
    desc: '宝可梦特性（1 反应）：远程投射物攻击即将对你造成伤害时，拨挡/抓取将其攻击掷骰降低 1d10+敏捷调整值并重算伤害；若降至 ≤0 且投射物可单手抓住，可作为道具获得。',
    ring: null,
    target: { mode: 'self' },
    cast: `
const red = Number(dice("1d10")) + (Number(caster.mod("敏捷")) || 0)
hint("接球手：1d10 + 敏捷调整值 = " + red + "；请将本次远程投射物攻击掷骰降低 " + red + " 并重新结算伤害。若降低后攻击掷骰 ≤0 且投射物可单手抓住（不含击中即爆炸物），可用空闲手抓取作为道具获得。")
`
  }),
  extra({
    id: 'official.ability.ban-yan',
    name: '搬岩',
    desc: '宝可梦特性（1 附赠动作，每短休 2 次）：使你或触及内一个友方，本回合或下回合内下一个岩石属性攻击获得优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("搬岩：请选择自己或触及范围内的一个友方。")
for (const t of targets) {
  nextAttackMod(t, { adv: 1, uses: 1, tags: ["岩石属性"] })
  hint("搬岩：" + t.name + " 本回合内（其回合中）或下回合内的下一个岩石属性攻击获得优势（已注入 1 次下一次攻击优势）。")
}
`
  }),
  extra({
    id: 'official.ability.dou-zheng-xin',
    name: '斗争心',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：进入 1 分钟「斗争心」状态：攻击性别/性取向不同者攻击掷骰 +2，相同者 -3；自己回合可免费解除。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '判定', label: '不同 / 相同 / 无法判断 / 解除', type: 'string', default: '不同' }],
    statuses: [
      st('斗争心·不同', { lossOnTurn: 1, onAttackMdf: 2, tags: ['状态'] }),
      st('斗争心·相同', { lossOnTurn: 1, onAttackMdf: -3, tags: ['状态'] })
    ],
    cast: `
if (String(判定) === "解除") {
  removeStatus(caster, "斗争心·不同")
  removeStatus(caster, "斗争心·相同")
  hint("斗争心：已解除该状态（自己回合内解除不消耗资源）。")
} else if (String(判定) === "相同") {
  status(caster, "斗争心·相同", 10)
  hint("斗争心：判定为性别/性取向相同 → 攻击掷骰 -3（已附加状态 1 分钟）。")
} else if (String(判定) === "无法判断") {
  hint("斗争心：目标性别无法判断 → 攻击掷骰不改变。")
} else {
  status(caster, "斗争心·不同", 10)
  hint("斗争心：判定为性别/性取向不同 → 攻击掷骰 +2（已附加状态 1 分钟）。")
}
`
  }),
  extra({
    id: 'official.ability.wu-guan-tian-qi',
    name: '无关天气',
    desc: '宝可梦特性（每短休 1 次）：选择智力/感知/魅力之一与当前一种天气，进行对抗检定（对施术者施法关键属性检定，或 DC 10），成功使该天气时长减少 10 分钟。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [
      { key: '属性', label: '智力 / 感知 / 魅力', type: 'string', default: '智力' },
      { key: '天气', label: '要减少的天气名', type: 'string', default: '下雨' },
      { key: '对手结果', label: '对方施法关键属性检定结果（无施术者取 10）', type: 'number', default: 10 }
    ],
    cast: `
const mine = check(caster, 属性)
const theirs = Math.max(0, Number(对手结果) || 10)
if (mine.total >= theirs) {
  hint("无关天气：以「" + 属性 + "」对抗成功（" + mine.total + " ≥ " + theirs + "）→ 当前「" + 天气 + "」天气时长减少 10 分钟（请手动调整持续计时；若不足 10 分钟则消失）。")
} else {
  hint("无关天气：以「" + 属性 + "」对抗失败（" + mine.total + " < " + theirs + "），天气不变。")
}
`
  }),
  extra({
    id: 'official.ability.wu-shi-ti',
    name: '无实体',
    desc: '宝可梦特性：进入无实体状态；可以多消耗 3 倍移动力在障碍物中移动，只能移动或退出状态（退出不消耗资源，障碍物中无法退出），仍会受到攻击。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '模式', label: '进入 / 退出', type: 'string', default: '进入' }],
    statuses: [st('无实体', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
if (String(模式) === "退出") {
  removeStatus(caster, "无实体")
  hint("无实体：退出无实体状态（不消耗资源；若仍在障碍物中则无法退出，请 DM 判断）。")
} else {
  status(caster, "无实体", 1)
  hint("无实体：进入无实体状态。你可以消耗 3 倍移动力在障碍物中移动（即使有移动力减免也至少 3 倍）；期间只能移动或退出状态；仍会受到攻击；障碍物中无法退出。")
}
`
  }),
  extra({
    id: 'official.ability.wu-xing-quan',
    name: '无形拳',
    desc: '宝可梦特性（1 反应，每短休 3 次）：发动一次近战徒手攻击时，使本次攻击命中减值无效。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
nextAttackMod(caster, { ignoreMissPenalty: true, uses: 1 })
hint("无形拳：下一次近战徒手攻击命中减值无效（已注入 1 次；请确认本次确为近战徒手攻击并消耗 1 反应与 1 次，每短休 3 次）。")
`
  }),
  extra({
    id: 'official.ability.wu-fang-shou',
    name: '无防守',
    desc: '宝可梦特性：自己回合内发动第一次攻击前可发动：本回合内所有以力量为施法属性的攻击掷骰具有优势，但本回合内所有对你的攻击也具有优势（持续至你下回合开始）；可与鲁莽攻击叠加。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('无防守·破绽', { lossOnTurn: 0, underAttackMdf: 2, tags: ['负面'] })],
    cast: `
nextAttackMod(caster, { adv: 1, uses: 99, tags: ["力量"] })
status(caster, "无防守·破绽", 1)
hint("无防守：本回合内所有力量施法属性攻击获得优势（已注入后续攻击），但直到你下回合开始前所有对你的攻击也具有优势（已附加受击优势状态；下回合开始时自动移除）。")
`,
    handlers: [
      {
        on: 'onTurnStart',
        code: `
if (target.code === caster.code && target.hasStatus("无防守·破绽")) {
  removeStatus(caster, "无防守·破绽")
  hint("无防守：新回合开始，破绽状态结束。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.ri-zhao',
    name: '日照',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 1 环大晴天；露天/迷宫内 60m 获得 5 层暴晒，否则 5 层强烈光照，持续 1 分钟；无法驱散已有的法术黑暗。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '露天或迷宫', label: '当前为露天环境或不可思议迷宫', type: 'bool', default: true }],
    cast: `
if (露天或迷宫) {
  env.set("暴晒", 5)
  log("日照：60m 范围内（迷宫整层）获得 5 层暴晒，持续 1 分钟。")
} else {
  env.set("强烈光照", 5)
  log("日照：60m 范围内（迷宫整层）获得 5 层强烈光照，持续 1 分钟。")
}
remind("日照·大晴天（1 分钟）", "暴晒 / 强烈光照 5 层持续 1 分钟（10 回合），到期请手动移除；无法驱散已有法术创造的黑暗。", { turns: 10, unit: "round" })
hint("日照：消耗 1 附赠动作与每短休 1 次，不消耗其他资源施放 1 环大晴天。")
`
  }),
  extra({
    id: 'official.ability.zao-qi',
    name: '早起',
    desc: '宝可梦特性（1 动作，每短休 1 次）：陷入睡眠状态后可使用 1 个动作驱散该状态；处于睡眠状态时依旧可以使用该特性。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
if (caster.hasStatus("睡眠")) {
  removeStatus(caster, "睡眠")
  hint("早起：已驱散自身的「睡眠」状态（消耗 1 动作与每短休 1 次）。")
} else {
  hint("早起：当前未处于睡眠状态（无需驱散；若睡眠中可在睡眠状态使用本特性）。")
}
`
  }),
  extra({
    id: 'official.ability.you-se-yan-jing',
    name: '有色眼镜',
    desc: '宝可梦特性（1 反应，每短休 1 次）：攻击命中生物时，使本次攻击期间由属性克制带来的伤害修正至少为 0；若未造成伤害则消耗反应但不消耗次数。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("有色眼镜：攻击命中时若属性克制伤害修正为负，可消耗 1 反应使其至少为 0（每短休 1 次；命中时会自动提示）。")`,
    handlers: [
      {
        on: 'onAttackRolled',
        code: `
if (attacker && attacker.code === caster.code && ctx.hit) {
  hint("有色眼镜：本次攻击命中 → 若属性克制伤害修正 <0，则将其视为 0（请 DM 手动调整本次伤害修正；未造成伤害时不消耗次数）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.meng-yan',
    name: '梦魇',
    desc: '宝可梦特性：自身 6m 内处于睡眠状态的生物（不含自己，不分敌我）在其每回合开始时受到 25 威力恶属性特殊状态伤害。',
    ring: null,
    power: 25,
    elemType: '恶',
    psType: '特殊',
    target: { mode: 'self' },
    cast: `hint("梦魇（被动）：自身 6m 内处于睡眠状态的生物（不含自己，不分敌我）在其回合开始时受到 25 威力恶属性特殊状态伤害（已挂在任意回合开始处理器）。")`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.code !== caster.code && target.hasStatus("睡眠") && distance(caster, target) <= 6) {
  statusDamage(target, 25, { type: "恶", def: "特防" })
  hint("梦魇：" + target.name + " 处于睡眠状态且在 6m 内 → 回合开始受到 25 威力恶属性特殊状态伤害。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.mian-xu',
    name: '棉絮',
    desc: '宝可梦特性（1 反应，每短休 3 次）：受到触及范围内生物的近战物理攻击后，令其敏捷豁免（任意属性 DC 自选），失败则本回合或下回合失去 3m 移动力。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    statuses: [st('棉絮·移动力下降', { lossOnTurn: 1, movMdf: -3, tags: ['负面'] })],
    cast: `hint("棉絮：受到触及范围内生物的近战物理攻击后，可消耗 1 反应令其敏捷豁免，失败则本回合/下回合失去 3m 移动力（每短休 3 次；受击后自动提示）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (attacker && attacker.code && distance(caster, attacker) <= 1.5) {
  if (!save(attacker, "敏捷").ok) {
    status(attacker, "棉絮·移动力下降", 1)
    hint("棉絮：" + attacker.name + " 敏捷豁免失败 → 本回合或下回合失去 3m 移动力（已附加状态 1 回合）；请消耗 1 反应与 1 次次数（每短休 3 次）。")
  } else {
    hint("棉絮：" + attacker.name + " 敏捷豁免成功，未减速。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.leng-jing-zhuang-jia',
    name: '棱镜装甲',
    desc: '宝可梦特性（1 反应，每短休 3 次）：受到属性克制伤害修正 ≥1 的一段伤害时，使该次伤害获得伤害修正 -0.5。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("棱镜装甲：受到属性克制伤害修正 ≥1 的伤害时，可消耗 1 反应使该次伤害获得伤害修正 -0.5（每短休 3 次）。")`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.code === caster.code && Number(amount) > 0) {
  modifyDamage(-Math.floor(Number(amount) * 0.2))
  hint("棱镜装甲：若本次为属性克制且伤害修正 ≥1 → 伤害修正 -0.5（已按约 80% 伤害调整；请确认条件并消耗反应与次数，每短休 3 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.kuan-dai',
    name: '款待',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 1 环神莓术：至多 10 个莓子（100ml 茶形态，每个 0.01kg），附赠动作吃下获得 50 威力状态治疗并恢复 4 饱腹度，24 小时后失效。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("款待：消耗 1 附赠动作与每短休 1 次，施放 1 环神莓术：至多 10 个莓子（100ml 茶形态，每个 0.01kg）；一个生物可用附赠动作吃下一个，获得 50 威力状态治疗并恢复 4 饱腹度；24 小时后失效（请 DM 记录数量与时间）。")`
  }),
  extra({
    id: 'official.ability.zheng-dian',
    name: '正电',
    desc: '宝可梦特性（1 反应，每短休 2 次）：发动一次电属性攻击时，使本次攻击获得劣势，但伤害修正 +0.5。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("正电：发动电属性攻击时可消耗 1 反应：本次攻击获得劣势、伤害修正 +0.5（每短休 2 次；攻击时会自动施加）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
attackDis(1)
attackModifier(0.5)
hint("正电：已为本次攻击施加劣势与伤害修正 +0.5；请确认本次为电属性攻击并消耗 1 反应与 1 次次数（每短休 2 次；若不是电属性攻击请 DM 忽略）。")
`
      }
    ]
  }),
  extra({
    id: 'official.ability.du-kui-lei',
    name: '毒傀儡',
    desc: '宝可梦特性（1 反应，每短休 2 次）：成功给其他生物施加任意中毒/剧毒/被下毒状态后，令其智力豁免（同施加时施法关键属性 DC，若无则自选），失败则混乱 3 回合。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("毒傀儡：请选择刚刚被你施加中毒/剧毒/被下毒状态的生物。")
for (const t of targets) {
  if (!save(t, "智力").ok) {
    status(t, "混乱", 3)
    hint("毒傀儡：" + t.name + " 智力豁免失败 → 陷入混乱 3 回合（请消耗 1 反应与 1 次次数，每短休 2 次）。")
  } else {
    hint("毒傀儡：" + t.name + " 智力豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.ability.du-ci',
    name: '毒刺',
    desc: '宝可梦特性（每短休 3 次）：受到触及范围内生物的近战物理攻击后，可令其体质豁免（任意属性 DC 自选），失败则获得 5 层中毒。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("毒刺：受到触及范围内生物的近战物理攻击后，可令其体质豁免（任意属性 DC），失败则 5 层中毒（每短休 3 次；受击后自动提示）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (attacker && attacker.code && distance(caster, attacker) <= 1.5) {
  if (!save(attacker, "体质").ok) {
    status(attacker, "中毒", 5)
    hint("毒刺：" + attacker.name + " 体质豁免失败 → 获得 5 层中毒（请确认并消耗 1 次，每短休 3 次）。")
  } else {
    hint("毒刺：" + attacker.name + " 体质豁免成功。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.du-shou',
    name: '毒手',
    desc: '宝可梦特性（1 反应，每短休 3 次）：近战物理攻击对触及内生物造成伤害时，令其体质豁免（任意属性 DC 自选），失败则获得 5 层腐蚀。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("毒手：请选择本次近战物理攻击命中的、触及范围内的生物。")
for (const t of targets) {
  if (!save(t, "体质").ok) {
    status(t, "腐蚀", 5)
    hint("毒手：" + t.name + " 体质豁免失败 → 获得 5 层腐蚀（请确认并消耗 1 反应与 1 次，每短休 3 次）。")
  } else {
    hint("毒手：" + t.name + " 体质豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.ability.du-man-di',
    name: '毒满地',
    desc: '宝可梦特性（每短休 2 次）：受到任意物理伤害后，立即不消耗其他资源施放 1 环毒菱（1m³ 毒菱区域，最多同时 5 片，隐形/发现/触发规则见原文）。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    vars: [{ key: '毒满地余次', label: '本短休剩余次数', scope: 'caster', initial: 2, lifetime: 'encounter' }],
    cast: `hint("毒满地：受到任意物理伤害后自动施放 1 环毒菱：1m×1m×1m 毒菱区域（最多同时 5 片，超出时最早消失）；区域对敌方隐形（1.5m 内智力/感知对抗发现，DC 为施法属性技术检定）；首个未发现进入者受 100 威力毒物理穿刺状态伤害并获 5 层中毒后显形；显形后为困难地形，进入或回合开始敏捷豁免失败受 50 威力毒物理穿刺伤害并获 2 层中毒。已挂在受到物理伤害后的处理器（每短休 2 次）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && ctx.damageDef === "物防" && Number(vars.毒满地余次) > 0) {
  const left = Math.max(0, Number(vars.毒满地余次) - 1)
  vars.毒满地余次 = left
  zone.create({ name: "毒菱", radius: 1, center: { x: caster.x, y: caster.y }, maxPerOwner: 5 })
  hint("毒满地：受到物理伤害 → 已在当前位置布置一片「毒菱」区域（1m，最多 5 片）；剩余次数 " + left + "（每短休 2 次，短休自动恢复）。")
}
`
      },
      {
        on: 'onRest',
        code: `setVar(caster, "毒满地余次", 2)`
      }
    ]
  }),
  extra({
    id: 'official.ability.du-liao',
    name: '毒疗',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：驱散自身所有中毒、剧毒与被下毒状态；每驱散 1 层中毒（被下毒视为 20 层）获得一次 10 威力状态治疗。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
let layers = (Number(caster.status("中毒")) || 0) + (Number(caster.status("剧毒")) || 0)
if (caster.hasStatus("被下毒")) layers += 20
removeStatus(caster, "中毒")
removeStatus(caster, "剧毒")
removeStatus(caster, "被下毒")
for (let i = 0; i < layers; i++) heal(caster, 10, { power: true })
hint("毒疗：驱散了 " + layers + " 层中毒（被下毒按 20 层计），每次 10 威力状态治疗，共 " + layers + " 次。")
`
  }),
  extra({
    id: 'official.ability.du-suo-lian',
    name: '毒锁链',
    desc: '宝可梦特性（1 反应，每短休 2 次）：任意攻击对生物造成伤害时，令其体质豁免（任意属性 DC 自选），失败则获得 5 层中毒。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("毒锁链：请选择本次攻击造成伤害的生物。")
for (const t of targets) {
  if (!save(t, "体质").ok) {
    status(t, "中毒", 5)
    hint("毒锁链：" + t.name + " 体质豁免失败 → 获得 5 层中毒（请确认并消耗 1 反应与 1 次，每短休 2 次）。")
  } else {
    hint("毒锁链：" + t.name + " 体质豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.ability.mao-pi-da-yi',
    name: '毛皮大衣',
    desc: '宝可梦特性（每短休 2 次）：受到含物理伤害的攻击掷骰时，若原始掷骰 ≥19，可重骰该次攻击掷骰且必须采用新结果。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("毛皮大衣：受到含物理伤害的攻击且攻击原始掷骰 ≥19 时，可重骰该次攻击掷骰（必须采用新结果；每短休 2 次；会在掷骰后提示并给出新 d20）。")`,
    handlers: [
      {
        on: 'onAttackRolled',
        code: `
if (target.code === caster.code && Number(ctx.rawRoll) >= 19 && ctx.damageDef === "物防") {
  const nr = d20()
  hint("毛皮大衣：攻击原始掷骰 " + ctx.rawRoll + " ≥19 → 可重骰本次攻击掷骰；重骰结果 d20 = " + nr + "（必须采用新结果；请手动重新结算命中/暴击，并消耗 1 次，每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.mao-rong-rong',
    name: '毛茸茸',
    desc: '宝可梦特性（1 反应，每短休 1 次）：即将受到任意物理伤害时，使该次伤害获得伤害修正 -1。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("毛茸茸：即将受到物理伤害时可消耗 1 反应使其伤害修正 -1（每短休 1 次；受伤前会按约 2/3 伤害自动调整）。")`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.code === caster.code && ctx.damageDef === "物防" && Number(amount) > 0) {
  modifyDamage(-Math.floor(Number(amount) / 3))
  hint("毛茸茸：本次物理伤害获得伤害修正 -1（已按约 2/3 调整伤害；请消耗 1 反应与 1 次，每短休 1 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.qi-chang-po-huai',
    name: '气场破坏',
    desc: '宝可梦特性（1 动作，每短休 2 次）：尝试破坏 1km 内所有背景场地状态与普通场地状态（自选属性调整值）。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [
      { key: '属性', label: '自选对抗属性', type: 'string', default: '智力' },
      { key: '对手结果', label: '场地创造者对抗结果（无则 10）', type: 'number', default: 10 }
    ],
    aim: { shape: 'circle', range: 6, side: 'enemy', centered: true },
    cast: `
const ck = check(caster, 属性)
const theirs = Math.max(0, Number(对手结果) || 10)
if (ck.total >= theirs) {
  for (const nm of ["电气场地", "青草场地", "精神场地", "薄雾场地", "湿度上升", "湿度下降", "强烈光照", "暴晒", "下雨", "沙尘暴", "冰雹", "雪景", "冰封世界", "乱流"]) {
    if ((Number(env.get(nm)) || 0) > 0) env.set(nm, 0)
  }
  hint("气场破坏：以「" + 属性 + "」对抗成功（" + ck.total + " ≥ " + theirs + "）→ 尝试清除 1km 内所有背景场地与普通场地状态（已对已知场地/天气设 0，未列出或对抗失败的请 DM 手动处理）。")
} else {
  hint("气场破坏：以「" + 属性 + "」对抗失败（" + ck.total + " < " + theirs + "），场地未被破坏。")
}
`
  }),
  extra({
    id: 'official.ability.qi-zha',
    name: '气闸',
    desc: '宝可梦特性（1 附赠动作或 1 反应，每短休 1 次）：接下来 1 小时内，每当天气和基本气候状态要对你造成影响时，视为层数降低 20 层；可随时免费解除；多个气闸不叠加。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '模式', label: '开启 / 解除', type: 'string', default: '开启' }],
    statuses: [st('气闸', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
if (String(模式) === "解除") {
  removeStatus(caster, "气闸")
  hint("气闸：已解除气闸效果（不消耗资源）。")
} else {
  if (caster.hasStatus("气闸")) hint("气闸：已有气闸效果（多个气闸不叠加，仅最强的一个生效）。")
  else {
    status(caster, "气闸", 1)
    hint("气闸：接下来 1 小时（600 回合）内，天气与基本气候状态对你造成影响时视为层数 -20（≤20 层视为不存在）；可随时免费解除；多气闸不叠加。")
  }
}
`
  }),
  extra({
    id: 'official.ability.wu-ni-jiang',
    name: '污泥浆',
    desc: '宝可梦特性（1 动作，每短休 2 次，3m）：向一个生物泼污泥浆，体质豁免（任意属性 DC）失败则 2 回合无法恢复任何 HP（次级复原术可驱散）；被吸取 HP 招式攻击后可使目标受 100 威力毒特殊状态伤害。',
    ring: null,
    power: 100,
    elemType: '毒',
    psType: '特殊',
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    statuses: [st('污泥浆·禁疗', { lossOnTurn: 1, noHeal: true, tags: ['负面'] })],
    cast: `
if (targets.length === 0) hint("污泥浆：请选择 3m 内一个生物。")
for (const t of targets) {
  if (!save(t, "体质").ok) {
    status(t, "污泥浆·禁疗", 2)
    hint("污泥浆：" + t.name + " 体质豁免失败 → 2 回合内无法恢复任何 HP（次级复原术可驱散；已附加禁疗状态）。")
  } else {
    hint("污泥浆：" + t.name + " 体质豁免成功。")
  }
}
hint("污泥浆：当你被吸取 HP 类招式攻击后，可使目标受到 100 威力毒属性特殊状态伤害（目标可不吸取 HP 免疫；请 DM 手动处理）。")
`
  }),
  extra({
    id: 'official.ability.sha-zhi-li',
    name: '沙之力',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：在 ≥5 层沙尘暴下，使本回合内下一个岩石/钢/地面属性动作获得伤害修正 +1。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
if ((Number(env.get("沙尘暴")) || 0) < 5) {
  hint("沙之力：当前沙尘暴不足 5 层，无法使用。")
} else {
  nextAttackMod(caster, { modifier: 1, uses: 1, tags: ["岩石", "钢", "地面"] })
  hint("沙之力：沙尘暴 ≥5 层 → 本回合下一个岩石/钢/地面属性动作获得伤害修正 +1（已注入下一次攻击修正）。")
}
`
  }),
  extra({
    id: 'official.ability.zhi-yu-zhi-xin',
    name: '治愈之心',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：选择触及内除自己外一名生物，不消耗其他资源对其施放 2 环次级复原术。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("治愈之心：请选择触及范围内除自己外的一名生物。")
for (const t of targets) {
  if (t.code === caster.code) continue
  const n = restore(t, "次级")
  hint("治愈之心：已对 " + t.name + " 施放 2 环次级复原术（移除 " + n + " 项；可额外选择：一项负面持续状态 / 累积状态 20 层 / 一项属性弱化向基准变化 15 / 移动力-命中-回避下降等，请 DM 手动处理未自动移除的项）。")
}
`
  }),
  extra({
    id: 'official.ability.huo-li',
    name: '活力',
    desc: '宝可梦特性（1 反应，每短休 2 次）：使用物攻发动攻击时，使本次攻击获得劣势，但伤害修正 +1。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("活力：使用物攻发动攻击时可消耗 1 反应：本次攻击获得劣势，伤害修正 +1（每短休 2 次；攻击时会自动施加）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
attackDis(1)
attackModifier(1)
hint("活力：已为本次攻击施加劣势与伤害修正 +1；请确认本次为使用物攻的攻击并消耗 1 反应与 1 次次数（每短休 2 次；若非物攻请 DM 忽略）。")
`
      }
    ]
  }),
  extra({
    id: 'official.ability.wo-lun-huo-yan',
    name: '涡轮火焰',
    desc: '宝可梦特性（1 反应，每短休 1 次）：12m 内可见生物要使用反应时，可自选属性与其同属性检定对抗；成功则对方失去该次反应（其余资源不消耗）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    params: [{ key: '属性', label: '双方对抗的属性或技能', type: 'string', default: '一般' }],
    cast: `
for (const t of targets) {
  const mine = check(caster, 属性)
  const theirs = check(t, 属性)
  if (mine.total >= theirs.total) {
    resource(t, "reaction", -1)
    hint("涡轮火焰：以「" + 属性 + "」对抗成功（你 " + mine.total + " vs " + t.name + " " + theirs.total + "）→ " + t.name + " 失去该次反应（请手动取消其正在发动的反应；每短休 1 次）。")
  } else {
    hint("涡轮火焰：以「" + 属性 + "」对抗失败（你 " + mine.total + " vs " + t.name + " " + theirs.total + "），对方保留该反应。")
  }
}
`
  }),
  extra({
    id: 'official.ability.chun-pu',
    name: '淳朴',
    desc: '宝可梦特性（1 附赠动作，每短休 2 次）：使你 1 分钟内的下一次攻击命中减值无效。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
nextAttackMod(caster, { ignoreMissPenalty: true, uses: 1 })
remind("淳朴（1 分钟）", "1 分钟内的下一次攻击命中减值无效（已注入 1 次；到期或使用后请手动清除）。", { turns: 10, unit: "round" })
hint("淳朴：1 分钟内下一次攻击命中减值无效（已注入 1 次下一次攻击修正）。")
`
  }),
  extra({
    id: 'official.ability.you-hun',
    name: '游魂',
    desc: '宝可梦特性（每短休 3 次）：受到触及范围内生物的近战物理攻击后，可令其感知豁免（任意属性 DC 自选），失败则获得 5 层恍惚。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("游魂：受到触及范围内生物的近战物理攻击后，可令其感知豁免（任意属性 DC），失败则 5 层恍惚（每短休 3 次；受击后自动提示）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (attacker && attacker.code && distance(caster, attacker) <= 1.5) {
  if (!save(attacker, "感知").ok) {
    status(attacker, "恍惚", 5)
    hint("游魂：" + attacker.name + " 感知豁免失败 → 获得 5 层恍惚（请确认并消耗 1 次，每短休 3 次）。")
  } else {
    hint("游魂：" + attacker.name + " 感知豁免成功。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.shi-qi',
    name: '湿气',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 1 环造水术（造水/枯水，容器或 3m 区域潮湿/干燥 3 层）。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    params: [{ key: '模式', label: '造水容器 / 造水降雨 / 枯水容器 / 枯水区域', type: 'string', default: '造水降雨' }],
    cast: `
if (String(模式) === "造水容器") {
  hint("湿气：在施法距离内一个打开的容器里创造 40 升干净的水。")
} else if (String(模式) === "枯水容器") {
  hint("湿气：使施法距离内一个打开的容器里的 40 升水分枯竭不见。")
} else if (String(模式) === "枯水区域") {
  for (const t of targets) status(t, "干燥", 3)
  hint("湿气：使 3m 半径 1m 高的柱状区域水面/浓雾消失；区域内物体获得 3 层干燥（已施加给所选目标）。")
} else {
  for (const t of targets) status(t, "潮湿", 3)
  hint("湿气：在 3m 半径区域降雨并浇灭不受遮盖火苗；区域内物体获得 3 层潮湿（已施加给所选目标）。")
}
`
  }),
  extra({
    id: 'official.ability.shi-run-zhi-sheng',
    name: '湿润之声',
    desc: '宝可梦特性（1 附赠动作，每短休 2 次）：本回合内下一个含言语（V）成分的招式或法术的属性一致加成与造成的所有伤害属性变为水属性。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
stabMod(caster, "水", 30)
remind("湿润之声（本回合）", "本回合下一个含言语（V）成分的招式/法术：属性一致加成与伤害属性变为水属性（已临时 +30 水 STAB；结束后请手动恢复）。", { turns: 1, unit: "turn" })
hint("湿润之声：本回合下一个含 V 成分招式/法术的水属性一致加成与伤害属性变为水（已临时增加水 STAB）。")
`
  }),
  extra({
    id: 'official.ability.qi-hei-si-ming',
    name: '漆黑嘶鸣',
    desc: '宝可梦特性（每短休 2 次）：当你将一个生物的 HP 降到 0，你获得特攻 +45。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("漆黑嘶鸣：当你将任意生物 HP 降至 0 时，获得特攻 +45（每短休 2 次；击杀时会自动追加）。")`,
    handlers: [
      {
        on: 'onDeath',
        code: `
if (attacker && attacker.code === caster.code) {
  levelMod(caster, "特攻", 45)
  hint("漆黑嘶鸣：你将 " + target.name + " 的 HP 降至 0 → 特攻 +45（请确认并扣除 1 次次数，每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.huo-yan-zhi-qu',
    name: '火焰之躯',
    desc: '宝可梦特性（每短休 3 次）：受到触及范围内生物的近战物理攻击后，可令其体质豁免（任意属性 DC 自选），失败则获得 5 层灼伤。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("火焰之躯：受到触及范围内生物的近战物理攻击后，可令其体质豁免（任意属性 DC），失败则 5 层灼伤（每短休 3 次；受击后自动提示）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (attacker && attacker.code && distance(caster, attacker) <= 1.5) {
  if (!save(attacker, "体质").ok) {
    status(attacker, "灼伤", 5)
    hint("火焰之躯：" + attacker.name + " 体质豁免失败 → 获得 5 层灼伤（请确认并消耗 1 次，每短休 3 次）。")
  } else {
    hint("火焰之躯：" + attacker.name + " 体质豁免成功。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.mie-wang-zhi-qu',
    name: '灭亡之躯',
    desc: '宝可梦特性（1 反应，每短休 1 次）：受到触及内生物近战物理攻击后，不消耗其他资源施放 2 环终焉之歌：自身获得 4 回合「终焉之歌」状态，每回合开始对 6m 内所有单位（含自己与队友）造成 80 威力黯蚀特殊伤害。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('终焉之歌', { lossOnTurn: 1, tags: ['状态'] })],
    aim: { shape: 'circle', range: 6, side: 'any', centered: true },
    cast: `
status(caster, "终焉之歌", 4)
hint("灭亡之躯：获得 4 回合「终焉之歌」（可在自己回合不消耗资源停止并立即移除）。期间你需持续咏唱（视为一直有 V 成分），无法使用其他含 V 成分法术或嘴部攻击；每回合开始对自身 6m 内所有单位（含自己与队友）结算 80 威力黯蚀特殊状态伤害。")
`,
    handlers: [
      {
        on: 'onTurnStart',
        code: `
if (caster.hasStatus("终焉之歌")) {
  for (const c of allCreatures()) {
    if (distance(caster, c) <= 6) statusDamage(c, 80, { type: "黯蚀", def: "特防" })
  }
  hint("终焉之歌：回合开始 → 对自身 6m 内所有单位（含自己与队友）结算 80 威力黯蚀特殊状态伤害（无需消耗 PP）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.zai-huo-zhi-jian',
    name: '灾祸之剑',
    desc: '宝可梦特性（1 反应，每短休 1 次）：当你对一个生物发起攻击前，使该生物获得物防 -25。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("灾祸之剑：请选择你即将攻击的生物。")
for (const t of targets) {
  levelMod(t, "物防", -25)
  hint("灾祸之剑：攻击前 → " + t.name + " 物防 -25（已应用；请消耗 1 反应与 1 次次数，每短休 1 次）。")
}
`
  }),
  extra({
    id: 'official.ability.zai-huo-zhi-yu',
    name: '灾祸之玉',
    desc: '宝可梦特性（1 反应，每短休 1 次）：当你对一个生物发起攻击前，使该生物获得特防 -25。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("灾祸之玉：请选择你即将攻击的生物。")
for (const t of targets) {
  levelMod(t, "特防", -25)
  hint("灾祸之玉：攻击前 → " + t.name + " 特防 -25（已应用；请消耗 1 反应与 1 次次数，每短休 1 次）。")
}
`
  }),
  extra({
    id: 'official.ability.zai-huo-zhi-jian-2',
    name: '灾祸之简',
    desc: '宝可梦特性（1 反应，每短休 1 次）：当一个生物即将对你发动攻击前，使其获得物攻 -25。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("灾祸之简：请选择即将对你发动攻击的生物。")
for (const t of targets) {
  levelMod(t, "物攻", -25)
  hint("灾祸之简：对手攻击前 → " + t.name + " 物攻 -25（已应用；请消耗 1 反应与 1 次次数，每短休 1 次）。")
}
`
  }),
  extra({
    id: 'official.ability.zai-huo-zhi-ding',
    name: '灾祸之鼎',
    desc: '宝可梦特性（1 反应，每短休 1 次）：当一个生物即将对你发动攻击前，使其获得特攻 -25。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("灾祸之鼎：请选择即将对你发动攻击的生物。")
for (const t of targets) {
  levelMod(t, "特攻", -25)
  hint("灾祸之鼎：对手攻击前 → " + t.name + " 特攻 -25（已应用；请消耗 1 反应与 1 次次数，每短休 1 次）。")
}
`
  }),
  extra({
    id: 'official.ability.re-jiao-huan',
    name: '热交换',
    desc: '宝可梦特性（1 反应，每短休 1 次）：受到任意火属性伤害时，接下来 1 分钟内下一个火属性动作/招式获得伤害修正 +1、效应强度 +2。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("热交换：受到火属性伤害时可消耗 1 反应，使接下来 1 分钟内下一个火属性动作/招式获得伤害修正 +1、效应强度 +2（每短休 1 次；受伤时会自动注入下一次攻击修正）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && ctx.damageType === "火") {
  nextAttackMod(caster, { modifier: 1, uses: 1, tags: ["火属性"] })
  remind("热交换·强化（1 分钟）", "下一个火属性动作/招式伤害修正 +1（已注入下一次攻击）、效应强度 +2（请手动应用）。", { turns: 10, unit: "round" })
  hint("热交换：受到火属性伤害 → 1 分钟内下一个火属性动作/招式伤害修正 +1、效应强度 +2（已注入下一次攻击修正）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.jiao-xiang-zhi-qu',
    name: '焦香之躯',
    desc: '宝可梦特性（1 反应，每短休 1 次）：受到任意火属性伤害后，自己获得物防 +45。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("焦香之躯：受到任意火属性伤害后可消耗 1 反应获得物防 +45（每短休 1 次；受伤时会自动追加）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && ctx.damageType === "火") {
  levelMod(caster, "物防", 45)
  hint("焦香之躯：受到火属性伤害 → 物防 +45（已自动追加；请消耗 1 反应与 1 次次数，每短休 1 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.rong-yan-kai-jia',
    name: '熔岩铠甲',
    desc: '宝可梦特性（1 动作，每短休 1 次）：陷入冻结状态后可使用 1 个动作解除该状态；处于冻结状态时依旧可以使用该特性。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
if (caster.hasStatus("冻结")) {
  removeStatus(caster, "冻结")
  hint("熔岩铠甲：已解除「冻结」状态（消耗 1 动作与每短休 1 次）。")
} else {
  hint("熔岩铠甲：当前未处于冻结状态（无需解除；冻结中可无视限制使用本特性）。")
}
`
  }),
  extra({
    id: 'official.ability.shu-cheng',
    name: '熟成',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源使用 1 环神莓术（至多 10 个莓子，附赠动作吃下 1 个治疗 50 威力并恢复 4 饱腹度，24 小时后失效）。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("熟成：消耗 1 附赠动作与每短休 1 次，施放 1 环神莓术：至多 10 个莓子（每个 0.01kg）；生物用附赠动作吃下一个获得 50 威力状态治疗并恢复 4 饱腹度；24 小时后失效（请 DM 记录数量与时间）。")`
  }),
  extra({
    id: 'official.ability.ju-ji-shou',
    name: '狙击手',
    desc: '宝可梦特性（1 反应，每短休 1 次）：当你暴击时，使这次攻击掷骰额外 +10。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("狙击手：当你造成暴击时可消耗 1 反应，使本次攻击掷骰额外 +10（每短休 1 次；暴击时会自动提示）。")`,
    handlers: [
      {
        on: 'onDealtCrit',
        code: `
if (attacker && attacker.code === caster.code) {
  hint("狙击手：你造成了暴击 → 可消耗 1 反应使本次攻击掷骰额外 +10（请 DM 手动调整本次攻击掷骰结果；每短休 1 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.gan-lu-zhi-mi',
    name: '甘露之蜜',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 2 环甜甜香气：6m 内敌方感知豁免失败则敏捷检定/豁免劣势、受击原始掷骰至少 10，持续 1 分钟；完整攻击后可再豁免解除。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    statuses: [
      st('甘露之蜜·香', {
        lossOnTurn: 1,
        abilityCheckMdf: { 敏捷: -1 },
        abilitySaveMdf: { 敏捷: -1 },
        tags: ['负面']
      })
    ],
    cast: `
hint("甘露之蜜：自身周围 6m 内所有敌方生物（请选中目标）。")
for (const t of targets) {
  if (isAlly(caster, t)) continue
  if (!save(t, "感知").ok) {
    status(t, "甘露之蜜·香", 10)
    hint("甘露之蜜：" + t.name + " 感知豁免失败 → 敏捷检定与敏捷豁免劣势、受到伤害时攻击原始掷骰至少为 10，持续 1 分钟（已附加状态；完整攻击后可再感知豁免解除，请手动处理；潜行/掩体失败会发出 12m 声响）。")
  } else {
    hint("甘露之蜜：" + t.name + " 感知豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.ability.tian-mu',
    name: '甜幕',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：驱散自己与自身 3m 内友方的睡眠与瞌睡状态（有睡眠则驱散睡眠，否则驱散 20 层瞌睡）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("甜幕：请选中自己与 3m 内的友方生物。")
for (const t of targets) {
  if (t.hasStatus("睡眠")) {
    removeStatus(t, "睡眠")
    hint("甜幕：" + t.name + " 驱散了睡眠状态。")
  } else if (t.hasStatus("瞌睡")) {
    removeStatus(t, "瞌睡", 20)
    hint("甜幕：" + t.name + " 驱散了 20 层瞌睡。")
  }
}
`
  }),
  extra({
    id: 'official.ability.shuai-bu-diao-de-qi-wei',
    name: '甩不掉的气味',
    desc: '宝可梦特性（1 附赠动作或 1 反应，每短休 2 次）：使触及内一名敌方生物（或受近战物理攻击后的攻击者）敏捷豁免，失败则直到其下下回合开始，隐匿检定直接失败且无法从隐形中获益。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    statuses: [st('甩不掉的气味', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
if (targets.length === 0) hint("甩不掉的气味：请选择触及范围内的 1 名敌方生物（或反应时选择攻击者）。")
for (const t of targets) {
  if (!save(t, "敏捷").ok) {
    status(t, "甩不掉的气味", 2)
    hint("甩不掉的气味：" + t.name + " 敏捷豁免失败 → 直到其下下回合开始，只要附近存在可闻到气味的非友方生物，其隐匿检定直接失败且无法从隐形获益（已附加状态 2 回合；每短休 2 次）。")
  } else {
    hint("甩不掉的气味：" + t.name + " 敏捷豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.ability.dian-li-zhuan-huan',
    name: '电力转换',
    desc: '宝可梦特性（1 反应，每短休 1 次）：受到任意伤害后，使本回合或下回合内下一次电属性攻击获得优势。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("电力转换：受到任意伤害后可消耗 1 反应使本回合或下回合内下一次电属性攻击获得优势（每短休 1 次；受伤时会自动注入）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code) {
  nextAttackMod(caster, { adv: 1, uses: 1, tags: ["电属性"] })
  hint("电力转换：受到伤害 → 下一次电属性攻击获得优势（已注入 1 次；请消耗 1 反应与 1 次次数，每短休 1 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.dian-jing-ti',
    name: '电晶体',
    desc: '宝可梦特性（1 附赠动作，每短休 2 次）：使你或触及内一个友方，本回合或下回合内下一个电属性攻击获得优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("电晶体：请选择自己或触及范围内的一个友方。")
for (const t of targets) {
  nextAttackMod(t, { adv: 1, uses: 1, tags: ["电属性"] })
  hint("电晶体：" + t.name + " 本回合内（其回合中）或下回合内的下一个电属性攻击获得优势（已注入 1 次下一次攻击优势）。")
}
`
  }),
  extra({
    id: 'official.ability.dian-qi-zhi-zao-zhe',
    name: '电气制造者',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 2 环电气场地（30m/5 层/1 分钟）。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
env.set("电气场地", 5)
remind("电气制造者·电气场地（1 分钟）", "30m 范围内（迷宫整层）获得 5 层电气场地，持续 1 分钟；到期请手动移除。", { turns: 10, unit: "round" })
hint("电气制造者：消耗 1 附赠动作与每短休 1 次，不消耗其他资源施放 2 环电气场地。")
`
  }),
  extra({
    id: 'official.ability.dian-qi-yin-qing',
    name: '电气引擎',
    desc: '宝可梦特性（每短休 1 次）：受到电属性伤害时，接下来 1 分钟内获得移动力 +2m。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('电气引擎·加速', { lossOnTurn: 1, movMdf: 2, tags: ['增益'] })],
    cast: `hint("电气引擎：受到电属性伤害时，接下来 1 分钟内获得移动力 +2m（每短休 1 次；受伤时自动附加状态）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && ctx.damageType === "电") {
  status(caster, "电气引擎·加速", 10)
  hint("电气引擎：受到电属性伤害 → 接下来 1 分钟移动力 +2m（已附加状态 10 回合；请确认并扣除 1 次，每短休 1 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.dian-qi-pi-fu',
    name: '电气皮肤',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：进入 1 分钟「电气皮肤」状态；原本使用某属性属性一致加成的动作改为使用电属性一致加成，且伤害属性变为电属性；原先不使用属性一致加成的动作不受影响。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('电气皮肤', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "电气皮肤", 10)
hint("电气皮肤：进入 1 分钟「电气皮肤」状态。期间原本使用某属性属性一致加成的动作改为使用电属性一致加成，且其中造成的所有伤害属性变为电属性；原先不使用属性一致加成的动作不受影响。")
`
  }),
  extra({
    id: 'official.ability.hua-pi',
    name: '画皮',
    desc: '宝可梦特性（1 反应，每短休 1 次）：每当你在 HP 全满时受到伤害，使这次伤害变为 1 点无属性物理钝击伤害。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("画皮：HP 全满时受到伤害可消耗 1 反应，使这次伤害变为 1 点无属性物理钝击伤害（每短休 1 次；受伤前会自动将伤害调整为 1 点）。")`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.code === caster.code && target.hp >= target.maxHP && Number(amount) > 1) {
  modifyDamage(1 - Number(amount))
  hint("画皮：HP 全满时受伤 → 该次伤害变为 1 点（已调整为 1 点；伤害属性视为无属性物理钝击，请 DM 核对；消耗 1 反应与 1 次，每短休 1 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.jie-xian-dun-ke',
    name: '界限盾壳',
    desc: '宝可梦特性（每短休 2 次）：自己回合内 HP ≤ 一半时可进入界限盾壳状态（持续至下次短休；自己所有攻击与受到的所有攻击伤害修正 +0.5）；HP > 一半时可用 1 附赠动作提前结束。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '模式', label: '进入 / 结束', type: 'string', default: '进入' }],
    statuses: [st('界限盾壳', { lossOnTurn: 0, incomingDamageMod: 0.5, tags: ['状态'] })],
    cast: `
if (String(模式) === "结束") {
  if (caster.hpRatio > 0.5) {
    removeStatus(caster, "界限盾壳")
    hint("界限盾壳：HP 高于一半，使用 1 附赠动作提前结束状态（请手动清除此前注入的攻击伤害修正）。")
  } else {
    hint("界限盾壳：当前 HP 不高于一半，无法用附赠动作提前结束。")
  }
} else if (caster.hpRatio > 0.5) {
  hint("界限盾壳：当前 HP 高于一半，无法进入。")
} else if (caster.hasStatus("界限盾壳")) {
  hint("界限盾壳：已处于界限盾壳状态。")
} else {
  status(caster, "界限盾壳", 1)
  nextAttackMod(caster, { modifier: 0.5, uses: 99 })
  hint("界限盾壳：进入状态（持续至下一次短休）：你的攻击伤害修正 +0.5（已注入后续攻击）、受到的所有攻击伤害修正 +0.5。")
}
`
  }),
  extra({
    id: 'official.ability.ji-feng-zhi-yi',
    name: '疾风之翼',
    desc: '宝可梦特性（被动）：你的回合开始时若 HP 为满，本回合中你使用的第一个飞行属性一致加成的招式或法术命中减值无效。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("疾风之翼：回合开始时若 HP 为满，本回合第一个飞行属性一致加成招式/法术命中减值无效（已挂在回合开始处理器）。")`,
    handlers: [
      {
        on: 'onTurnStart',
        code: `
if (caster.hp >= caster.maxHP) {
  nextAttackMod(caster, { ignoreMissPenalty: true, uses: 1, tags: ["飞行属性"] })
  hint("疾风之翼：回合开始 HP 满 → 本回合第一个飞行属性一致加成招式/法术命中减值无效（已注入 1 次下一次攻击修正）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.bai-se-yan-wu',
    name: '白色烟雾',
    desc: '宝可梦特性（每短休 2 次，被动）：当自己的某项能力变化等级要被其他生物降低时，使这次效果无效化。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("白色烟雾（被动）：每短休 2 次，当你的某项能力变化等级要被其他生物降低时，使该次效果无效化（请 DM 在降低时手动消耗次数并撤销）。")`
  }),
  extra({
    id: 'official.ability.kan-men-quan',
    name: '看门犬',
    desc: '宝可梦特性（1 反应，每短休 2 次）：进行感知豁免时，使这次豁免检定获得优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('看门犬·感知优势', { lossOnTurn: 1, abilitySaveMdf: { 感知: 1 }, tags: ['增益'] })],
    cast: `
status(caster, "看门犬·感知优势", 1)
hint("看门犬：下一次感知豁免获得优势（已附加 1 回合状态；请在该次豁免后手动移除；每短休 2 次）。")
`
  }),
  extra({
    id: 'official.ability.po-ge',
    name: '破格',
    desc: '宝可梦特性（1 反应，每短休 2 次）：对目标攻击而目标或其队友即将对本次攻击使用反应时，进行自选属性技术对抗（对方同属性检定），成功则对方失去该反应。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    params: [{ key: '属性', label: '双方对抗的属性或技能', type: 'string', default: '一般' }],
    cast: `
for (const t of targets) {
  const mine = check(caster, 属性)
  const theirs = check(t, 属性)
  if (mine.total >= theirs.total) {
    resource(t, "reaction", -1)
    hint("破格：以「" + 属性 + "」对抗成功（你 " + mine.total + " vs " + t.name + " " + theirs.total + "）→ " + t.name + " 失去该次反应（请手动取消其反应；每短休 2 次）。")
  } else {
    hint("破格：以「" + 属性 + "」对抗失败（你 " + mine.total + " vs " + t.name + " " + theirs.total + "），对方保留该反应。")
  }
}
`
  }),
  extra({
    id: 'official.ability.ying-ke-kui-jia',
    name: '硬壳盔甲',
    desc: '宝可梦特性（1 反应，每短休 2 次）：攻击掷骰对你造成暴击时，可重骰该次攻击掷骰（保留各种优劣势和加减值）。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("硬壳盔甲：攻击掷骰对你造成暴击时，可消耗 1 反应重骰该次攻击掷骰（保留优劣势与加减值；每短休 2 次）。")`,
    handlers: [
      {
        on: 'onAttackRolled',
        code: `
if (target.code === caster.code && ctx.crit) {
  const nr = d20()
  hint("硬壳盔甲：本次攻击暴击 → 可消耗 1 反应重骰该次攻击掷骰；重骰 d20 = " + nr + "（请手动保留优劣势/加减值并重新结算；每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.ying-zhua',
    name: '硬爪',
    desc: '宝可梦特性（1 反应，每短休 2 次）：进行徒手攻击时，使本次攻击获得伤害修正 +1。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("硬爪：进行徒手攻击时可消耗 1 反应使本次攻击伤害修正 +1（每短休 2 次；攻击时会自动施加）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
attackModifier(1)
hint("硬爪：已为本次攻击施加伤害修正 +1；请确认本次为徒手攻击并消耗 1 反应与 1 次次数（每短休 2 次；若非徒手攻击请 DM 忽略）。")
`
      }
    ]
  }),
  extra({
    id: 'official.ability.ci-li',
    name: '磁力',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：使 3m 内一个生物力量豁免（任意属性 DC 自选），失败则向你牵引至多 3m；钢属性宝可梦或物件改为 6m 且豁免劣势。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("磁力：请选择 3m 内一个生物。")
for (const t of targets) {
  const steel = t.hasType("钢")
  const range = steel ? 6 : 3
  const svOpts = {}
  if (steel) svOpts.dis = 1
  if (!save(t, "力量", svOpts).ok) {
    const d = distance(caster, t)
    pull(t, Math.min(range, d))
    hint("磁力：" + t.name + " 力量豁免失败 → 向你牵引至多 " + Math.min(range, d) + "m" + (steel ? "（钢属性：范围 6m、豁免劣势）" : "") + "；请手动移动棋子。")
  } else {
    hint("磁力：" + t.name + " 力量豁免成功，不被牵引。")
  }
}
`
  }),
  extra({
    id: 'official.ability.shen-qi-shou-hu',
    name: '神奇守护',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：进入持续到你下回合开始的「神奇守护」状态；期间受到攻击时属性克制的伤害修正不会大于 0。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('神奇守护', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
status(caster, "神奇守护", 1)
hint("神奇守护：直到你下回合开始，受到攻击时属性克制的伤害修正不会大于 0（请 DM 在攻击结算时手动将正的克制修正设为 0；状态将在下回合开始自动移除）。")
`,
    handlers: [
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code && caster.hasStatus("神奇守护")) {
  hint("神奇守护：本次攻击若来自属性克制，其伤害修正不会大于 0（请 DM 手动调整为不超过 0）。")
}
`
      },
      {
        on: 'onTurnStart',
        code: `
if (target.code === caster.code && target.hasStatus("神奇守护")) {
  removeStatus(caster, "神奇守护")
  hint("神奇守护：新回合开始，状态结束。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.chuan-tou',
    name: '穿透',
    desc: '宝可梦特性（1 附赠动作，每短休 2 次）：使你 1 分钟内下一次攻击命中减值无效。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
nextAttackMod(caster, { ignoreMissPenalty: true, uses: 1 })
remind("穿透（1 分钟）", "1 分钟内的下一次攻击命中减值无效（已注入 1 次；到期或使用后请手动清除）。", { turns: 10, unit: "round" })
hint("穿透：1 分钟内下一次攻击命中减值无效（已注入 1 次下一次攻击修正）。")
`
  }),
  extra({
    id: 'official.ability.ben-zhuo',
    name: '笨拙',
    desc: '宝可梦特性（1 反应，每短休 2 次）：受到需要敏捷豁免降低伤害的攻击时，使本次敏捷豁免直接失败，但该次攻击获得伤害修正 -4。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("笨拙：受到需要敏捷豁免降低伤害的攻击时可消耗 1 反应：使本次敏捷豁免直接失败（请手动判定失败），但该次攻击获得伤害修正 -4（每短休 2 次）。")`
  }),
  extra({
    id: 'official.ability.fen-cai-hu-mu',
    name: '粉彩护幕',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：驱散自己与 3m 内友方的剧毒/中毒/被下毒状态（优先剧毒，否则 20 层中毒，否则一种被下毒）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("粉彩护幕：请选择自己与 3m 内友方生物。")
for (const t of targets) {
  if (t.hasStatus("剧毒")) {
    removeStatus(t, "剧毒")
    hint("粉彩护幕：" + t.name + " 驱散剧毒状态。")
  } else if (t.hasStatus("中毒")) {
    removeStatus(t, "中毒", 20)
    hint("粉彩护幕：" + t.name + " 驱散 20 层中毒。")
  } else if (t.hasStatus("被下毒")) {
    removeStatus(t, "被下毒")
    hint("粉彩护幕：" + t.name + " 驱散被下毒状态。")
  }
}
`
  }),
  extra({
    id: 'official.ability.cu-cao-pi-fu',
    name: '粗糙皮肤',
    desc: '宝可梦特性（被动，冷却 1 回合）：每回合一次，受到触及范围内生物的近战物理攻击后，目标受到 25 威力无属性物理挥砍状态伤害。',
    ring: null,
    power: 25,
    elemType: '无属性',
    psType: '物理',
    metaExtra: { cooldown: 1 },
    target: { mode: 'self' },
    cast: `hint("粗糙皮肤（被动）：每回合一次，受到触及范围内生物的近战物理攻击后，攻击者受到 25 威力无属性物理挥砍状态伤害（已挂在受到伤害后的处理器）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && attacker && attacker.code && distance(caster, attacker) <= 1.5 && ctx.damageDef === "物防") {
  statusDamage(attacker, 25, { type: "无属性", aspect: "挥砍" })
  hint("粗糙皮肤：" + attacker.name + " 近战物理攻击命中你 → 受到 25 威力无属性物理挥砍状态伤害。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.jing-shen-zhi-zao-zhe',
    name: '精神制造者',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 2 环精神场地（30m/5 层/1 分钟）。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
env.set("精神场地", 5)
remind("精神制造者·精神场地（1 分钟）", "30m 范围内（迷宫整层）获得 5 层精神场地，持续 1 分钟；到期请手动移除。", { turns: 10, unit: 'round' })
hint("精神制造者：消耗 1 附赠动作与每短休 1 次，不消耗其他资源施放 2 环精神场地。")
`
  }),
  extra({
    id: 'official.ability.jin-zhang-gan',
    name: '紧张感',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：触及范围内所有敌方生物感知豁免（任意属性 DC 自选），失败则直到其下下回合开始无法使用反应。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    statuses: [st('紧张感·禁反', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
hint("紧张感：触及范围内所有敌方生物（请选中目标）。")
for (const t of targets) {
  if (isAlly(caster, t)) continue
  if (!save(t, "感知").ok) {
    status(t, "紧张感·禁反", 2)
    hint("紧张感：" + t.name + " 感知豁免失败 → 直到其下下回合开始无法使用反应（已附加标记 2 回合，请手动禁止反应）。")
  } else {
    hint("紧张感：" + t.name + " 感知豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.ability.zhong-jie-zhi-di',
    name: '终结之地',
    desc: '宝可梦特性（1 附赠动作，每长休 1 次，120PP）：施放 4 环大晴天；露天/迷宫内 60m 获得 10 层暴晒，否则 10 层强烈光照，持续 1 分钟；无法驱散已有法术黑暗。',
    ring: null,
    costPP: 120,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '露天或迷宫', label: '当前为露天环境或不可思议迷宫', type: 'bool', default: true }],
    cast: `
if (露天或迷宫) {
  env.set("暴晒", 10)
  log("终结之地：60m 范围内（迷宫整层）获得 10 层暴晒，持续 1 分钟。")
} else {
  env.set("强烈光照", 10)
  log("终结之地：60m 范围内（迷宫整层）获得 10 层强烈光照，持续 1 分钟。")
}
remind("终结之地·大晴天（1 分钟）", "暴晒 / 强烈光照 10 层持续 1 分钟（10 回合），到期请手动移除；无法驱散已有法术黑暗。", { turns: 10, unit: "round" })
hint("终结之地：消耗 1 附赠动作与 120PP 施放 4 环大晴天。")
`
  }),
  extra({
    id: 'official.ability.jie-dong-tou',
    name: '结冻头',
    desc: '宝可梦特性：结冻头形态受到物理伤害时伤害修正 -1 并进行专注豁免，失败进入解冻头形态；解冻头形态回合开始若气温下降 ≥5 或短/长休后回到结冻头；解冻头形态你的攻击与受击伤害修正 +0.5。',
    ring: null,
    target: { mode: 'self' },
    vars: [{ key: '结冻头形态', label: '1=结冻头，0=解冻头', scope: 'caster', initial: 1, lifetime: 'encounter' }],
    cast: `hint("结冻头：当前形态请用变量「结冻头形态」或 DM 手动记录；结冻头形态受物理伤害时伤害修正 -1 并进行专注豁免，失败进入解冻头；解冻头形态下气温下降≥5 或休息后回到结冻头；解冻头形态攻击与受击伤害修正 +0.5。")`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.code === caster.code && Number(vars.结冻头形态) === 1 && ctx.damageDef === "物防" && Number(amount) > 0) {
  modifyDamage(-Math.floor(Number(amount) / 3))
  hint("结冻头：受物理伤害 → 伤害修正 -1（已按约 2/3 调整伤害）。")
}
`
      },
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && Number(vars.结冻头形态) === 1 && ctx.damageDef === "物防") {
  const dc = concentrationDC(caster, Number(amount) || 0)
  const sv = save(caster, "体质", { dc: dc })
  if (!sv.ok) {
    vars.结冻头形态 = 0
    hint("结冻头：专注豁免失败（" + sv.total + " < DC " + dc + "）→ 进入解冻头形态：你的攻击与受到的所有攻击伤害修正 +0.5。")
  } else {
    hint("结冻头：专注豁免成功（" + sv.total + " ≥ DC " + dc + "），保持结冻头形态。")
  }
}
`
      },
      {
        on: 'onBeforeAttack',
        code: `
if (caster.code === caster.code && Number(vars.结冻头形态) === 0) {
  attackModifier(0.5)
  hint("结冻头：解冻头形态下你的攻击伤害修正 +0.5（已施加）。")
}
`
      },
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code && Number(vars.结冻头形态) === 0) {
  attackModifier(0.5)
  hint("结冻头：解冻头形态下受到的所有攻击伤害修正 +0.5（已施加）。")
}
`
      },
      {
        on: 'onTurnStart',
        code: `
if (target.code === caster.code && Number(vars.结冻头形态) === 0 && (Number(env.get("气温下降")) || 0) >= 5) {
  vars.结冻头形态 = 1
  hint("结冻头：回合开始气温下降 ≥5 → 进入结冻头形态。")
}
`
      },
      {
        on: 'onRest',
        code: `vars.结冻头形态 = 1`
      }
    ]
  }),
  extra({
    id: 'official.ability.jie-shi',
    name: '结实',
    desc: '宝可梦特性（1 反应，每长休 1 次）：一个攻击掷骰使你的 HP 降至 0 或以下且未即时死亡时，将 HP 回到 1 而不是被击倒。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    cast: `hint("结实：当一个攻击掷骰使你的 HP 降到不高于 0 且未即时死亡时，可消耗 1 反应让你的 HP 回到 1（每长休 1 次；濒死时会自动设置 HP 下限）。")`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.code === caster.code) {
  const curHp = Number(target.hp) || 0
  const dmg = Number(amount) || 0
  const maxHp = Number(target.maxHP) || 0
  if (curHp - dmg <= 0 && dmg < curHp + maxHp) {
    hpFloor(1)
    hint("结实：本次伤害将使你的 HP 降至 0 或以下 → 已设定 HP 下限为 1（请消耗 1 反应与 1 次长休次数；即时死亡不适用）。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.fei-hong-mai-dong',
    name: '绯红脉动',
    desc: '宝可梦特性（1 附赠动作，每长休 1 次，PP 0）：不消耗其他资源施放 1 环大晴天（露天 5 层暴晒，否则 5 层强烈光照，1 分钟）；或在 ≥5 层强烈光照下获得物攻 +25。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [
      { key: '模式', label: '大晴天 / 物攻+25', type: 'string', default: '大晴天' },
      { key: '露天或迷宫', label: '大晴天时：当前为露天或迷宫', type: 'bool', default: true }
    ],
    cast: `
if (String(模式) === "物攻+25" || String(模式) === "物攻") {
  const bright = Math.max(Number(env.get("强烈光照")) || 0, Number(env.get("暴晒")) || 0)
  if (bright < 5) hint("绯红脉动：当前强烈光照不足 5 层，无法获得物攻 +25。")
  else {
    levelMod(caster, "物攻", 25)
    hint("绯红脉动：强烈光照 ≥5 层 → 物攻 +25（已自动追加；每长休 1 次）。")
  }
} else {
  if (露天或迷宫) {
    env.set("暴晒", 5)
    log("绯红脉动：60m 范围内（迷宫整层）获得 5 层暴晒，持续 1 分钟。")
  } else {
    env.set("强烈光照", 5)
    log("绯红脉动：60m 范围内（迷宫整层）获得 5 层强烈光照，持续 1 分钟。")
  }
  remind("绯红脉动·大晴天（1 分钟）", "暴晒 / 强烈光照 5 层持续 1 分钟（10 回合），到期请手动移除；无法驱散已有法术黑暗。", { turns: 10, unit: "round" })
  hint("绯红脉动：消耗 1 附赠动作与每长休 1 次，不消耗其他资源施放 1 环大晴天。")
}
`
  }),
  extra({
    id: 'official.ability.qun-ju-bian-xing',
    name: '群聚变形',
    desc: '宝可梦特性（1 附赠动作）：自己回合内 HP ≤ 一半时，变为完全体形态持续 1 分钟。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('完全体形态', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
if (caster.hpRatio > 0.5) hint("群聚变形：当前 HP 高于一半，无法变为完全体形态。")
else {
  status(caster, "完全体形态", 10)
  hint("群聚变形：HP ≤ 一半 → 变为完全体形态，持续 1 分钟（具体数值变化请按角色设定由 DM 处理）。")
}
`
  }),
  extra({
    id: 'official.ability.dan-liang',
    name: '胆量',
    desc: '宝可梦特性（1 反应，每短休 2 次）：使用加成属性为一般或格斗属性的攻击命中幽灵属性生物时，使该次攻击伤害修正 +2。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("胆量：使用一般/格斗属性攻击命中幽灵属性生物时，可消耗 1 反应使该次攻击伤害修正 +2（每短休 2 次；攻击前会自动提示并追加修正）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
if (target.hasType("幽灵")) {
  attackModifier(2)
  hint("胆量：目标具有幽灵属性 → 若本次攻击加成属性为一般或格斗，则伤害修正 +2（已追加 +2；请确认属性并消耗反应与次数，每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.sheng-li-zhi-xing',
    name: '胜利之星',
    desc: '宝可梦特性（1 反应，每短休 1 次）：你或 6m 内可见友方发动攻击时，使其攻击掷骰 +3。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("胜利之星：请选择正在发动攻击的你或 6m 内可见友方。")
for (const t of targets) {
  nextAttackMod(t, { naturalBonus: 3, uses: 1 })
  hint("胜利之星：" + t.name + " 本次攻击掷骰 +3（已注入下一次攻击 naturalBonus 3；请消耗 1 反应与 1 次次数，每短休 1 次）。")
}
`
  }),
  extra({
    id: 'official.ability.neng-liang-dian',
    name: '能量点',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：选择触及内一个友方（不含自己），使其直到下下回合开始下一次攻击获得伤害修正 +0.5。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("能量点：请选择触及范围内除自己外的一个友方生物。")
for (const t of targets) {
  if (t.code === caster.code) continue
  nextAttackMod(t, { modifier: 0.5, uses: 1 })
  hint("能量点：" + t.name + " 直到其下下回合开始，下一次攻击获得伤害修正 +0.5（已注入下一次攻击修正）。")
}
`
  }),
  extra({
    id: 'official.ability.nao-he-zhi-li',
    name: '脑核之力',
    desc: '宝可梦特性（1 反应，每短休 2 次）：发动攻击时，各段伤害中属性克制伤害修正 ≥1 的段获得伤害修正 +0.5。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("脑核之力：发动攻击时可消耗 1 反应：本次攻击各段伤害中若属性克制伤害修正 ≥1，则该段伤害修正 +0.5（每短休 2 次；攻击时会自动追加 +0.5 修正）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
attackModifier(0.5)
hint("脑核之力：已为本次攻击追加伤害修正 +0.5；请确认是否满足属性克制修正 ≥1 并消耗 1 反应与 1 次次数（每短休 2 次；不满足请 DM 忽略）。")
`
      }
    ]
  }),
  extra({
    id: 'official.ability.zi-ran-hui-fu',
    name: '自然回复',
    desc: '宝可梦特性（1 附赠动作或 1 反应，每短休 1 次，PP 0）：不消耗其他资源对自己施放 2 环次级复原术。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
const n = restore(caster, "次级")
hint("自然回复：已对自己施放 2 环次级复原术（移除 " + n + " 项；可额外选择一项负面持续状态 / 累积状态 20 层 / 一项属性弱化向基准变化 15 / 移动力-命中-回避下降，请 DM 手动处理未自动移除项）。")
`
  }),
  extra({
    id: 'official.ability.zi-you-zhe',
    name: '自由者',
    desc: '宝可梦特性（每短休 2 次）：本回合下一次攻击可自选属性一致加成属性；直到下下回合开始除此攻击外其他动作属性一致加成不高于 0。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '属性', label: '下一次攻击选择的属性', type: 'string', default: '一般' }],
    cast: `
stabMod(caster, 属性, 30)
remind("自由者：STAB 变更", "本回合下一次攻击可选择「" + 属性 + "」作为属性一致加成属性；直到你下下回合开始其他动作 STAB 不高于 0。到期后请手动恢复 STAB。", { turns: 2, unit: "round" })
hint("自由者：已为「" + 属性 + "」临时增加 30 点属性一致加成（用于本回合下一次攻击）。")
`
  }),
  extra({
    id: 'official.ability.she-shen',
    name: '舍身',
    desc: '宝可梦特性（1 反应，每短休 1 次）：自己回合内使用会产生反作用力伤害的招式时，使该招式伤害修正 +1（含对自己的反伤；不含按造成伤害百分比扣血）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("舍身：自己回合内使用反伤招式时可消耗 1 反应使该招式伤害修正 +1（含对自己造成的反伤，不含百分比扣血；每短休 1 次；攻击时会自动追加）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
attackModifier(1)
hint("舍身：已为本次攻击追加伤害修正 +1；若为反伤招式请同时给反伤 +1 并消耗 1 反应与 1 次次数（每短休 1 次；非反伤招式请 DM 忽略）。")
`
      }
    ]
  }),
  extra({
    id: 'official.ability.wu-zhe',
    name: '舞者',
    desc: '宝可梦特性（1 动作 + 1m 移动力，每短休 1 次，需姿势成分）：使用剑舞/龙之舞/蝶舞的最低环位版本。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '舞', label: '剑舞 / 龙之舞 / 蝶舞', type: 'string', default: '剑舞' }],
    statuses: [
      st('舞者·龙之舞', { lossOnTurn: 1, movMdf: 2, tags: ['增益'] }),
      st('舞者·蝶舞', { lossOnTurn: 1, movMdf: 2, tags: ['增益'] })
    ],
    cast: `
resource(caster, "mov", -1)
if (String(舞) === "龙之舞") {
  levelMod(caster, "物攻", 35)
  status(caster, "舞者·龙之舞", 10)
  hint("舞者·龙之舞：物攻 +35，1 分钟内移动力 +2m（已加状态）；1 分钟内第一个暴击攻击掷骰额外 +5（请手动处理一次后移除）。")
} else if (String(舞) === "蝶舞") {
  levelMod(caster, "特攻", 35)
  levelMod(caster, "特防", 35)
  status(caster, "舞者·蝶舞", 10)
  hint("舞者·蝶舞：特攻 +35、特防 +35，1 分钟内移动力 +2m（已加状态）。")
} else {
  levelMod(caster, "物攻", 45)
  nextAttackMod(caster, { ignoreMissPenalty: true, uses: 1 })
  hint("舞者·剑舞：物攻 +45；直到你下下回合开始的第一次攻击命中减值无效（已注入）。")
}
`
  }),
  extra({
    id: 'official.ability.hua-zhi-li',
    name: '花之礼',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：在 ≥5 层强烈光照下，使自身与 6m 内所有友方获得物攻 +25、特防 +25。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    aim: { shape: 'circle', range: 6, side: 'ally', centered: true },
    cast: `
if ((Number(env.get("强烈光照")) || 0) < 5) {
  hint("花之礼：当前强烈光照不足 5 层，无法使用。")
} else {
  let n = 0
  for (const c of allCreatures()) {
    if (c.code === caster.code || (isAlly(caster, c) && distance(caster, c) <= 6)) {
      levelMod(c, "物攻", 25)
      levelMod(c, "特防", 25)
      n++
    }
  }
  hint("花之礼：强烈光照 ≥5 层 → 自身与 6m 内 " + n + " 名友方获得物攻 +25、特防 +25（已自动追加）。")
}
`
  }),
  extra({
    id: 'official.ability.hua-mu',
    name: '花幕',
    desc: '宝可梦特性（1 反应，每短休 2 次）：自己或触及内友方即将进行力量/敏捷/体质豁免时，使该次豁免获得优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    statuses: [
      st('花幕·豁免优势', { lossOnTurn: 1, abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1 }, tags: ['增益'] })
    ],
    cast: `
if (targets.length === 0) hint("花幕：请选择即将进行力量/敏捷/体质豁免的自己或触及内友方。")
for (const t of targets) {
  status(t, "花幕·豁免优势", 1)
  hint("花幕：" + t.name + " 本次力量/敏捷/体质豁免获得优势（已附加 1 回合状态，请在该次豁免后手动移除；每短休 2 次）。")
}
`
  }),
  extra({
    id: 'official.ability.fang-xiang-mu',
    name: '芳香幕',
    desc: '宝可梦特性（1 反应，每短休 2 次）：自己或触及内友方即将进行智力/感知/魅力豁免时，使该次豁免获得优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    statuses: [
      st('芳香幕·豁免优势', { lossOnTurn: 1, abilitySaveMdf: { 智力: 1, 感知: 1, 魅力: 1 }, tags: ['增益'] })
    ],
    cast: `
if (targets.length === 0) hint("芳香幕：请选择即将进行智力/感知/魅力豁免的自己或触及内友方。")
for (const t of targets) {
  status(t, "芳香幕·豁免优势", 1)
  hint("芳香幕：" + t.name + " 本次智力/感知/魅力豁免获得优势（已附加 1 回合状态，请在该次豁免后手动移除；每短休 2 次）。")
}
`
  }),
  extra({
    id: 'official.ability.cang-bai-si-ming',
    name: '苍白嘶鸣',
    desc: '宝可梦特性（每短休 2 次）：当你将一个生物的 HP 降到 0，你获得物攻 +45。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("苍白嘶鸣：当你将任意生物 HP 降至 0 时，获得物攻 +45（每短休 2 次；击杀时会自动追加）。")`,
    handlers: [
      {
        on: 'onDeath',
        code: `
if (attacker && attacker.code === caster.code) {
  levelMod(caster, "物攻", 45)
  hint("苍白嘶鸣：你将 " + target.name + " 的 HP 降至 0 → 物攻 +45（请确认并扣除 1 次次数，每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.cao-zhi-mao-pi',
    name: '草之毛皮',
    desc: '宝可梦特性（1 反应，每短休 3 次）：在 ≥5 层青草场地中受到攻击时，使本次攻击获得劣势。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("草之毛皮：在 ≥5 层青草场地中受到攻击时，可消耗 1 反应使本次攻击获得劣势（每短休 3 次；被攻击时会自动施加）。")`,
    handlers: [
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code && (Number(env.get("青草场地")) || 0) >= 5) {
  attackDis(1)
  hint("草之毛皮：青草场地 ≥5 层受击 → 本次攻击获得劣势（已施加；请消耗 1 反应与 1 次次数，每短休 3 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.jun-si-zhi-li',
    name: '菌丝之力',
    desc: '宝可梦特性（每短休 2 次）：即将让目标进行豁免检定时，使本次豁免无法被任何其他来源的豁免优势/劣势影响（仅保留该效果自身带来的优劣势）。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("菌丝之力：每短休 2 次，当你即将让目标进行豁免检定时，可选择让本次豁免忽略其他所有来源的豁免优势/劣势（仅保留该效果自身带来的优劣势；请 DM 手动处理）。")`
  }),
  extra({
    id: 'official.ability.zheng-qi-ji',
    name: '蒸汽机',
    desc: '宝可梦特性：受到任意水属性或火属性伤害时，本回合或下回合开始时获得 +4m 移动力（不计入 1 倍移动力，多次触发可叠加）。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('蒸汽机·加速', { lossOnTurn: 1, movMdfPerStack: 4, tags: ['增益'] })],
    cast: `hint("蒸汽机：受到水属性或火属性伤害时，立刻获得 1 层「蒸汽机·加速」（每层移动力 +4m，不计入 1 倍移动力；可叠加，已挂在受伤后处理器）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && (ctx.damageType === "水" || ctx.damageType === "火")) {
  status(caster, "蒸汽机·加速", 1)
  hint("蒸汽机：受到" + ctx.damageType + "属性伤害 → 本回合/下回合获得 +4m 移动力（已叠加 1 层，每层 +4m）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.xu-dian-chi',
    name: '蓄电池',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：选择触及内一名友方（可为自己），使其直到下下回合开始下一次攻击获得优势。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("蓄电池：请选择触及范围内一个友方（可以为自己）。")
for (const t of targets) {
  nextAttackMod(t, { adv: 1, uses: 1 })
  hint("蓄电池：" + t.name + " 直到其下下回合开始，下一次攻击获得优势（已注入 1 次下一次攻击优势）。")
}
`
  }),
  extra({
    id: 'official.ability.bo-wu-zhi-zao-zhe',
    name: '薄雾制造者',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 2 环薄雾场地（30m/5 层/1 分钟）。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
env.set("薄雾场地", 5)
remind("薄雾制造者·薄雾场地（1 分钟）", "30m 范围内（迷宫整层）获得 5 层薄雾场地，持续 1 分钟；到期请手动移除。", { turns: 10, unit: "round" })
hint("薄雾制造者：消耗 1 附赠动作与每短休 1 次，不消耗其他资源施放 2 环薄雾场地。")
`
  }),
  extra({
    id: 'official.ability.chong-zu-gan-ying',
    name: '虫族感应',
    desc: '宝可梦特性（1 动作或 1 附赠动作）：感知 12m 内躲藏/隐形的生物；战斗中感知对抗敏捷、战斗外察觉对抗隐匿，成功则感知位置并使其失去躲藏/隐形增益；每层信息素目标对抗 -1，拥有锁定则目标对抗直接失败。',
    ring: null,
    target: { mode: 'self' },
    cast: `
for (const t of targets) {
  const pheromone = Number(t.status("信息素")) || 0
  const locked = t.hasStatus("锁定")
  const opts = {}
  if (pheromone > 0) opts.dis = pheromone
  const mine = check(caster, "感知", opts)
  const theirs = locked ? 0 : check(t, "敏捷").total
  if (locked || mine.total >= theirs) {
    hint("虫族感应：对抗成功（你的感知 " + mine.total + " ≥ 目标 " + (locked ? "锁定直接失败" : theirs) + "）→ 感知到 " + t.name + " 的位置，其除非再次改变位置否则失去躲藏/隐形增益。")
  } else {
    hint("虫族感应：对抗失败（你的感知 " + mine.total + " < 目标 " + theirs + "），未能感知 " + t.name + "。")
  }
}
`
  }),
  extra({
    id: 'official.ability.tui-pi',
    name: '蜕皮',
    desc: '宝可梦特性（1 附赠动作或 1 反应，每短休 1 次，PP 0）：不消耗其他资源对自己施放 2 环次级复原术。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
const n = restore(caster, "次级")
hint("蜕皮：已对自己施放 2 环次级复原术（移除 " + n + " 项；可额外选择一项负面持续状态 / 累积状态 20 层 / 一项属性弱化向基准变化 15 / 移动力-命中-回避下降，请 DM 手动处理未自动移除项）。")
`
  }),
  extra({
    id: 'official.ability.luo-xuan-wei-qi',
    name: '螺旋尾鳍',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：消耗等量移动力，沿一个方向直线移动至多 1 倍每回合移动力，不招致借机攻击。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('螺旋尾鳍·冲刺', { lossOnTurn: 1, noOpportunity: true, tags: ['增益'] })],
    aim: { shape: 'line', range: 6, width: 1, side: 'enemy' },
    cast: `
status(caster, "螺旋尾鳍·冲刺", 1)
hint("螺旋尾鳍：消耗 1 附赠动作并消耗等量移动力，沿一个自选方向直线移动至多 " + caster.maxMov() + "m，期间不招致借机攻击（已附加 noOpportunity 状态；请手动移动棋子并扣除等量移动力）。")
`
  }),
  extra({
    id: 'official.ability.you-bao',
    name: '诱爆',
    desc: '宝可梦特性（1 反应）：当你受到产生暴击的攻击后，立即使自身触及范围内除自己外所有目标受到 100 威力无属性特殊状态伤害。',
    ring: null,
    power: 100,
    elemType: '无属性',
    psType: '特殊',
    target: { mode: 'self' },
    vars: [{ key: '诱爆暴击', label: '本次攻击是否暴击', scope: 'caster', initial: 0, lifetime: 'turn' }],
    cast: `hint("诱爆：当你受到暴击攻击后，可消耗 1 反应使自身触及范围内（1.5m）除自己外所有目标受到 100 威力无属性特殊状态伤害（受到暴击时会自动记录并在结算后触发）。")`,
    handlers: [
      {
        on: 'onAttackRolled',
        code: `
if (target.code === caster.code && ctx.crit) {
  vars.诱爆暴击 = 1
  hint("诱爆：本次攻击暴击 → 可在攻击结算后消耗 1 反应引爆（已记录；结算后自动对触及内目标结算状态伤害）。")
}
`
      },
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && Number(vars.诱爆暴击) === 1) {
  vars.诱爆暴击 = 0
  for (const c of allCreatures()) {
    if (c.code === caster.code) continue
    if (distance(caster, c) <= 1.5) statusDamage(c, 100, { type: "无属性", def: "特防" })
  }
  hint("诱爆：已对触及范围（1.5m）内除你之外的所有生物结算 100 威力无属性特殊状态伤害（请确认消耗反应）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.fu-dian',
    name: '负电',
    desc: '宝可梦特性（1 反应，每短休 2 次）：发动一次电属性攻击时，使本次攻击获得优势，但伤害修正 -0.5。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("负电：发动电属性攻击时可消耗 1 反应：本次攻击获得优势、伤害修正 -0.5（每短休 2 次；攻击时会自动施加）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
attackAdv(1)
attackModifier(-0.5)
hint("负电：已为本次攻击施加优势与伤害修正 -0.5；请确认本次为电属性攻击并消耗 1 反应与 1 次次数（每短休 2 次；若非电属性请 DM 忽略）。")
`
      }
    ]
  }),
  extra({
    id: 'official.ability.chao-xing-yun',
    name: '超幸运',
    desc: '宝可梦特性（每短休 1 次）：使一次攻击的所有攻击掷骰获得优势，或一次技术检定/豁免检定获得优势（须在掷骰结果宣布前决定）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '类型', label: '攻击 / 技术检定 / 豁免', type: 'string', default: '攻击' }],
    statuses: [
      st('超幸运·技术优势', { lossOnTurn: 1, abilityCheckMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 }, tags: ['增益'] }),
      st('超幸运·豁免优势', { lossOnTurn: 1, abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 }, tags: ['增益'] })
    ],
    cast: `
if (String(类型) === "技术检定") {
  status(caster, "超幸运·技术优势", 1)
  hint("超幸运：下一次技术检定获得优势（已附加 1 回合状态；使用后请手动移除；每短休 1 次）。")
} else if (String(类型) === "豁免") {
  status(caster, "超幸运·豁免优势", 1)
  hint("超幸运：下一次豁免检定获得优势（已附加 1 回合状态；使用后请手动移除；每短休 1 次）。")
} else {
  nextAttackMod(caster, { adv: 1, uses: 99 })
  hint("超幸运：本次攻击的所有攻击掷骰获得优势（已注入后续攻击优势；请在结果宣布前使用，每短休 1 次）。")
}
`
  }),
  extra({
    id: 'official.ability.chao-ji-fa-she-qi',
    name: '超级发射器',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：本回合内下一个投射物/飞行物/射线类招式射程增加 50%（可与其它增程效应叠加）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("超级发射器：本回合内下一个投射物、飞行物或射线类招式射程 +50%（请手动调整射程；每短休 1 次）。")`
  }),
  extra({
    id: 'official.ability.yue-yue-yu-tao',
    name: '跃跃欲逃',
    desc: '宝可梦特性（每短休 1 次）：1 附赠动作获得撤离效果；每场战斗一次受击后 HP≤50% 时可获得疾走/撤离/回避效果与 1 回合回避 +10，但进入恐慌 2 回合（所有敌方）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '模式', label: '撤离 / 受击爆发', type: 'string', default: '撤离' }],
    statuses: [
      st('跃跃欲逃·撤离', { lossOnTurn: 1, noOpportunity: true, tags: ['增益'] }),
      st('跃跃欲逃·回避', { lossOnTurn: 1, underAttackMdf: -10, tags: ['增益'] })
    ],
    cast: `
if (String(模式) !== "受击爆发") {
  status(caster, "跃跃欲逃·撤离", 1)
  hint("跃跃欲逃（撤离）：使用 1 附赠动作获得撤离效果，本回合移动不招致借机攻击（每短休 1 次）。")
} else if (caster.hpRatio > 0.5) {
  hint("跃跃欲逃（受击爆发）：当前 HP 高于 50%，不满足触发条件。")
} else if (caster.hasStatus("跃跃欲逃·回避")) {
  hint("跃跃欲逃（受击爆发）：本场战斗已使用过（先攻检定后恢复次数）。")
} else {
  status(caster, "跃跃欲逃·回避", 1)
  status(caster, "恐慌", 2)
  hint("跃跃欲逃（受击爆发）：获得疾走/撤离/回避动作效果与 1 回合回避 +10；同时陷入恐慌 2 回合（对象所有敌方）。")
}
`
  }),
  extra({
    id: 'official.ability.gen-feng',
    name: '跟风',
    desc: '宝可梦特性（1 反应，每短休 1 次）：12m 内可见生物的某项能力变化等级要被提升时，自己获得相同提升（幅度至多 +25）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    params: [
      { key: '能力', label: '物攻 / 物防 / 特攻 / 特防 / 速度', type: 'string', default: '物攻' },
      { key: '提升值', label: '目标即将获得的提升幅度', type: 'number', default: 25 }
    ],
    cast: `
const amt = Math.max(0, Math.min(25, Number(提升值) || 0))
if (targets.length === 0) hint("跟风：请选择 12m 内可见的、即将获得能力等级提升的生物，并填写「提升值」。")
for (const t of targets) {
  if (amt > 0) {
    levelMod(caster, 能力, amt)
    hint("跟风：" + t.name + " 的「" + 能力 + "」即将提升 → 你获得等量提升 +" + amt + "（上限 +25；请消耗 1 反应与 1 次次数）。")
  } else {
    hint("跟风：请填写目标即将获得的提升幅度（1–25）。")
  }
}
`
  }),
  extra({
    id: 'official.ability.pan-shan',
    name: '蹒跚',
    desc: '宝可梦特性：每有 4 层困惑获得回避 +1（混乱视为 20 层困惑）；每短休 1 次可使自己获得 10 层困惑。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
status(caster, "困惑", 10)
const layers = (Number(caster.status("困惑")) || 0) + (caster.hasStatus("混乱") ? 20 : 0)
hint("蹒跚：已获得 10 层困惑；当前累计 " + layers + " 层（混乱按 20 层计）→ 每 4 层回避 +1，当前回避 +" + Math.floor(layers / 4) + "（请手动核对/调整闪避）。")
`
  }),
  extra({
    id: 'official.ability.ruan-ruo',
    name: '软弱',
    desc: '宝可梦特性（冷却 1 回合）：每回合一次，受击后若 HP ≤ 一半，本回合或下回合获得疾走/撤离/回避之一效果，但同时获得可叠加的物攻与特攻 -15。',
    ring: null,
    metaExtra: { cooldown: 1 },
    target: { mode: 'self' },
    params: [{ key: '动作', label: '疾走 / 撤离 / 回避', type: 'string', default: '撤离' }],
    cast: `
if (caster.hpRatio > 0.5) {
  hint("软弱：当前 HP 高于 50%，不满足触发条件。")
} else {
  levelMod(caster, "物攻", -15)
  levelMod(caster, "特攻", -15)
  hint("软弱：HP ≤ 50% → 获得「" + 动作 + "」动作效果（请手动处理）；同时获得可叠加的物攻与特攻 -15（已自动追加）。")
}
`
  }),
  extra({
    id: 'official.ability.da-mo-mo-shi',
    name: '达摩模式',
    desc: '宝可梦特性（1 附赠动作）：回合开始 HP≤一半且未失能时可进入达摩模式（可选伤害结算时物攻/特攻互换）；回合开始 HP>一半时可退出。',
    ring: null,
    target: { mode: 'self' },
    params: [
      { key: '模式', label: '进入 / 退出', type: 'string', default: '进入' },
      { key: '交换攻击', label: '进入时可选：物攻/特攻在伤害结算时互换', type: 'bool', default: false }
    ],
    statuses: [
      st('达摩模式', { lossOnTurn: 0, tags: ['状态'] }),
      st('达摩模式·换攻', { lossOnTurn: 0, tags: ['状态'] })
    ],
    cast: `
if (String(模式) === "退出") {
  removeStatus(caster, "达摩模式")
  removeStatus(caster, "达摩模式·换攻")
  hint("达摩模式：已退出普通模式（HP 需高于一半且未失能；请在回合开始时用附赠动作操作）。")
} else if (caster.hpRatio > 0.5) {
  hint("达摩模式：当前 HP 高于一半，无法进入。")
} else if (caster.hasStatus("达摩模式")) {
  hint("达摩模式：已处于达摩模式。")
} else {
  status(caster, "达摩模式", 1)
  if (交换攻击) status(caster, "达摩模式·换攻", 1)
  hint("达摩模式：进入形态。" + (交换攻击 ? "已选择伤害结算时物攻与特攻互换（请手动互换；直到退出不能更改）。" : "伤害结算仍使用原物攻/特攻。") + "HP>一半且未失能时可在回合开始用 1 附赠动作退出。")
}
`
  }),
  extra({
    id: 'official.ability.guo-l',
    name: '过滤',
    desc: '宝可梦特性（1 反应，每短休 1 次）：受到攻击时，使本次攻击期间由属性克制带来的伤害修正至多为 0；若未造成伤害则消耗反应但不消耗次数。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("过滤：受到攻击时可消耗 1 反应，使本次攻击期间属性克制伤害修正至多为 0（每短休 1 次；未造成伤害不消耗次数；被攻击时会自动提示）。")`,
    handlers: [
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code) {
  hint("过滤：本次攻击若来自属性克制且伤害修正 >0，则视为至多 0（请 DM 手动调整本次伤害修正；未造成伤害不消耗次数）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.yuan-ge',
    name: '远隔',
    desc: '宝可梦特性（每短休 2 次）：使一个原本触及范围的攻击攻击范围增加一倍且至少变为 3m，且不受受威胁状态影响。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
nextAttackMod(caster, { ignoreMissPenalty: true, uses: 1 })
hint("远隔：本次攻击范围翻倍且至少 3m，且不受受威胁状态影响（已注入忽略命中减值 1 次；请手动调整攻击距离）。")
`
  }),
  extra({
    id: 'official.ability.mi-ren-zhi-qu',
    name: '迷人之躯',
    desc: '宝可梦特性（1 反应，每短休 1 次）：受到触及内生物物理/特殊伤害时，令其感知豁免（任意属性 DC 自选），失败则被魅惑 1 回合。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("迷人之躯：请选择对你造成伤害的、触及范围内的生物。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "魅惑", 1)
    hint("迷人之躯：" + t.name + " 感知豁免失败 → 被魅惑 1 回合（请消耗 1 反应与 1 次次数）。")
  } else {
    hint("迷人之躯：" + t.name + " 感知豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.ability.tao-pao',
    name: '逃跑',
    desc: '宝可梦特性（每短休 1 次）：1 附赠动作获得撤离效果；每场战斗一次受击后 HP≤50% 时可获得疾走/撤离/回避效果与 1 回合回避 +10，但进入恐慌 2 回合（所有敌方）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '模式', label: '撤离 / 受击爆发', type: 'string', default: '撤离' }],
    statuses: [
      st('逃跑·撤离', { lossOnTurn: 1, noOpportunity: true, tags: ['增益'] }),
      st('逃跑·回避', { lossOnTurn: 1, underAttackMdf: -10, tags: ['增益'] })
    ],
    cast: `
if (String(模式) !== "受击爆发") {
  status(caster, "逃跑·撤离", 1)
  hint("逃跑（撤离）：使用 1 附赠动作获得撤离效果，本回合移动不招致借机攻击（每短休 1 次）。")
} else if (caster.hpRatio > 0.5) {
  hint("逃跑（受击爆发）：当前 HP 高于 50%，不满足触发条件。")
} else if (caster.hasStatus("逃跑·回避")) {
  hint("逃跑（受击爆发）：本场战斗已使用过（先攻检定后恢复次数）。")
} else {
  status(caster, "逃跑·回避", 1)
  status(caster, "恐慌", 2)
  hint("逃跑（受击爆发）：获得疾走/撤离/回避动作效果与 1 回合回避 +10；同时陷入恐慌 2 回合（对象所有敌方）。")
}
`
  }),
  extra({
    id: 'official.ability.yu-shui-ning-gu',
    name: '遇水凝固',
    desc: '宝可梦特性（1 反应，每短休 1 次）：受到任意水属性伤害时，自己获得物防 +35。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("遇水凝固：受到任意水属性伤害后可消耗 1 反应获得物防 +35（每短休 1 次；受伤时会自动追加）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && ctx.damageType === "水") {
  levelMod(caster, "物防", 35)
  hint("遇水凝固：受到水属性伤害 → 物防 +35（已自动追加；请消耗 1 反应与 1 次次数，每短休 1 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.bi-lei-zhen',
    name: '避雷针',
    desc: '宝可梦特性（1 反应，每短休 1 次）：12m 内生物即将使用电属性伤害招式/法术时，将目标或区域中心改为你（需攻击者能攻击到你，否则不消耗次数）；受击后 1 分钟内下一个电属性一致加成动作/招式伤害修正 +1、效应强度 +2。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("避雷针：12m 内生物即将使用造成电属性伤害的招式/法术时，可消耗 1 反应将目标（或范围中心）改为你，攻击者必须能攻击到你否则不消耗次数；受到该攻击后 1 分钟内下一个电属性一致加成的动作/招式获得伤害修正 +1、效应强度 +2。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && ctx.damageType === "电") {
  nextAttackMod(caster, { modifier: 1, uses: 1, tags: ["电属性"] })
  remind("避雷针·强化（1 分钟）", "下一个电属性一致加成的动作或招式伤害修正 +1（已注入下一次攻击）、效应强度 +2（请手动应用）。", { turns: 10, unit: "round" })
  hint("避雷针：你受到了电属性伤害 → 1 分钟内下一个电属性一致加成的动作/招式伤害修正 +1、效应强度 +2（已注入下一次攻击修正）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.cai-mi',
    name: '采蜜',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 2 环甜甜香气：6m 内敌方感知豁免失败则敏捷检定/豁免劣势、受击原始掷骰至少 10，持续 1 分钟；完整攻击后可再豁免解除。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    statuses: [
      st('采蜜·香', { lossOnTurn: 1, abilityCheckMdf: { 敏捷: -1 }, abilitySaveMdf: { 敏捷: -1 }, tags: ['负面'] })
    ],
    cast: `
hint("采蜜：自身周围 6m 内所有敌方生物（请选中目标）。")
for (const t of targets) {
  if (isAlly(caster, t)) continue
  if (!save(t, "感知").ok) {
    status(t, "采蜜·香", 10)
    hint("采蜜：" + t.name + " 感知豁免失败 → 敏捷检定与豁免劣势、受击原始掷骰至少 10，持续 1 分钟（已附加状态；完整攻击后可再感知豁免解除，请手动处理）。")
  } else {
    hint("采蜜：" + t.name + " 感知豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.ability.jin-shu-fang-hu',
    name: '金属防护',
    desc: '宝可梦特性（每短休 2 次）：当自己的某项能力变化等级要被其他生物降低时，使这次效果无效化。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("金属防护（被动）：每短休 2 次，当你的某项能力变化等级要被其他生物降低时，使该次效果无效化（请 DM 在降低时手动消耗次数并撤销）。")`
  }),
  extra({
    id: 'official.ability.gang-zhi-yi-zhi',
    name: '钢之意志',
    desc: '宝可梦特性（1 附赠动作，每短休 2 次）：使你或触及内一个友方，本回合或下回合内下一个钢属性攻击获得优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("钢之意志：请选择自己或触及范围内的一个友方。")
for (const t of targets) {
  nextAttackMod(t, { adv: 1, uses: 1, tags: ["钢属性"] })
  hint("钢之意志：" + t.name + " 本回合内（其回合中）或下回合内的下一个钢属性攻击获得优势（已注入 1 次下一次攻击优势）。")
}
`
  }),
  extra({
    id: 'official.ability.gang-neng-li-zhe',
    name: '钢能力者',
    desc: '宝可梦特性（1 附赠动作，每短休 2 次）：使自己本回合内下一个钢属性攻击获得优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
nextAttackMod(caster, { adv: 1, uses: 1, tags: ["钢属性"] })
hint("钢能力者：本回合内下一个钢属性攻击获得优势（已注入 1 次下一次攻击优势）。")
`
  }),
  extra({
    id: 'official.ability.tie-ci',
    name: '铁刺',
    desc: '宝可梦特性（被动，冷却 1 回合）：每回合一次，受到触及范围内生物的近战物理攻击后，攻击者受到 25 威力钢属性物理穿刺状态伤害。',
    ring: null,
    power: 25,
    elemType: '钢',
    psType: '物理',
    metaExtra: { cooldown: 1 },
    target: { mode: 'self' },
    cast: `hint("铁刺（被动）：每回合一次，受到触及范围内生物的近战物理攻击后，攻击者受到 25 威力钢属性物理穿刺状态伤害（已挂在受到伤害后的处理器）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && attacker && attacker.code && distance(caster, attacker) <= 1.5 && ctx.damageDef === "物防") {
  statusDamage(attacker, 25, { type: "钢", aspect: "穿刺" })
  hint("铁刺：" + attacker.name + " 近战物理攻击命中你 → 受到 25 威力钢属性物理穿刺状态伤害。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.tie-quan',
    name: '铁拳',
    desc: '宝可梦特性（每短休 2 次）：进行一次徒手攻击时，使该次攻击获得优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("铁拳：进行徒手攻击时可使其获得优势（每短休 2 次；攻击时会自动施加）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
attackAdv(1)
hint("铁拳：已为本次攻击施加 1 层优势；请确认本次为徒手攻击并消耗 1 次次数（每短休 2 次；若非徒手攻击请 DM 忽略）。")
`
      }
    ]
  }),
  extra({
    id: 'official.ability.feng-rui',
    name: '锋锐',
    desc: '宝可梦特性（1 反应，每短休 1 次）：以造成挥砍伤害的近战徒手或武器攻击时，使本次攻击获得优势且命中减值无效。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("锋锐：造成挥砍伤害的近战徒手/武器攻击时可消耗 1 反应：本次攻击获得优势且命中减值无效（每短休 1 次；攻击时会自动注入优势，命中减值无效请手动处理）。")`,
    handlers: [
      {
        on: 'onBeforeAttack',
        code: `
attackAdv(1)
hint("锋锐：已为本次攻击施加 1 层优势；请确认本次为造成挥砍伤害的近战攻击并消耗 1 反应/次数；命中减值无效请手动处理（每短休 1 次）。")
`
      }
    ]
  }),
  extra({
    id: 'official.ability.jing-jia',
    name: '镜甲',
    desc: '宝可梦特性（1 反应，每短休 1 次）：能力变化等级要被其他生物降低时，进行魅力豁免（DC 为该效应法术豁免 DC，无则 10）；成功则将该次降低反作用于施术者，失败或无施术者则无效化。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    params: [
      { key: '能力', label: '被降低的能力', type: 'string', default: '物攻' },
      { key: '降低值', label: '即将被降低的数值', type: 'number', default: 0 },
      { key: '豁免DC', label: '该效应的法术豁免 DC（无则 10）', type: 'number', default: 10 }
    ],
    cast: `
const dc = Math.max(0, Number(豁免DC) || 10)
const amt = Math.max(0, Number(降低值) || 0)
const sv = save(caster, "魅力", { dc: dc })
if (sv.ok) {
  for (const t of targets) {
    if (amt > 0) levelMod(t, 能力, -amt)
    hint("镜甲：魅力豁免成功（" + sv.total + " ≥ DC " + dc + "）→ 将 " + amt + " 点「" + 能力 + "」降低反作用于 " + t.name + "（已 levelMod -" + amt + "；原降低已无效化）。")
  }
  if (targets.length === 0) hint("镜甲：魅力豁免成功，但无施术者目标：仅使本次效果无效化。")
} else {
  hint("镜甲：魅力豁免失败（" + sv.total + " < DC " + dc + "）→ 使本次能力等级降低无效化（请手动撤销）。")
}
`
  }),
  extra({
    id: 'official.ability.fang-dan',
    name: '防弹',
    desc: '宝可梦特性（1 反应，每短休 3 次）：受到攻击时，使自己在本次攻击期间视为至少有半身掩护（回避 +2、敏捷豁免 +2），即使攻击无视掩护。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("防弹：受到攻击时可消耗 1 反应，使本次攻击期间视为至少有半身掩护（回避 +2、敏捷豁免 +2，即使攻击无视掩护；每短休 3 次）。")`,
    handlers: [
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code) {
  hint("防弹：本次攻击期间你视为至少有半身掩护（回避 +2、敏捷豁免 +2；请 DM 手动应用；每短休 3 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.yin-qing-bu-ding',
    name: '阴晴不定',
    desc: '宝可梦特性（冷却 1 回合）：每回合一次，自己回合内根据 ≥5 层天气切换形态（默认一般、强烈光照太阳火、下雨雨水水、下雪或冰雹雪云冰），部分种族能力变为对应属性。',
    ring: null,
    metaExtra: { cooldown: 1 },
    target: { mode: 'self' },
    cast: `
let form = "默认"
let elem = "一般"
if ((Number(env.get("强烈光照")) || 0) >= 5) {
  form = "太阳的样子"
  elem = "火"
} else if ((Number(env.get("下雨")) || 0) >= 5) {
  form = "雨水的样子"
  elem = "水"
} else if ((Number(env.get("下雪")) || 0) >= 5 || (Number(env.get("冰雹")) || 0) >= 5) {
  form = "雪云的样子"
  elem = "冰"
}
setType(caster, elem)
hint("阴晴不定：变为「" + form + "」形态 → 部分种族能力变为" + elem + "属性能力（已 setType 为 " + elem + "；不含种族特性与初始戏法；每回合一次）。")
`
  }),
  extra({
    id: 'official.ability.jiang-yu',
    name: '降雨',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 1 环求雨；露天/迷宫 60m 获得 5 层下雨，否则 5 层光照不足，持续 1 分钟。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '露天或迷宫', label: '当前为露天环境或不可思议迷宫', type: 'bool', default: true }],
    cast: `
if (露天或迷宫) env.set("下雨", 5)
else env.set("光照不足", 5)
remind("降雨·求雨（1 分钟）", "下雨 / 光照不足 5 层持续 1 分钟（10 回合），到期请手动移除。", { turns: 10, unit: "round" })
hint("降雨：消耗 1 附赠动作与每短休 1 次，不消耗其他资源施放 1 环求雨。")
`
  }),
  extra({
    id: 'official.ability.jiang-xue',
    name: '降雪',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 1 环雪景；露天/迷宫 60m 获得 5 层下雪，否则 5 层光照不足，持续 1 分钟。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '露天或迷宫', label: '当前为露天环境或不可思议迷宫', type: 'bool', default: true }],
    cast: `
if (露天或迷宫) env.set("下雪", 5)
else env.set("光照不足", 5)
remind("降雪·雪景（1 分钟）", "下雪 / 光照不足 5 层持续 1 分钟（10 回合），到期请手动移除。", { turns: 10, unit: "round" })
hint("降雪：消耗 1 附赠动作与每短休 1 次，不消耗其他资源施放 1 环雪景。")
`
  }),
  extra({
    id: 'official.ability.chu-zhang',
    name: '除障',
    desc: '宝可梦特性（每短休 1 次，6m）：选择拥有护盾的生物，魅力豁免（任意属性 DC 自选）失败则清空其护盾（最多减少等于你最大 HP 的护盾量）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("除障：请选择 6m 内拥有护盾的生物。")
for (const t of targets) {
  if (!save(t, "魅力").ok) {
    const removed = removeShield(t, Number(caster.maxHP) || 0)
    hint("除障：" + t.name + " 魅力豁免失败 → 已清空其护盾（实际减少 " + removed + "，上限为你的最大 HP）。")
  } else {
    hint("除障：" + t.name + " 魅力豁免成功，护盾保留。")
  }
}
`
  }),
  extra({
    id: 'official.ability.ge-yin',
    name: '隔音',
    desc: '宝可梦特性（1 反应，每短休 3 次）：受到以言语成分为效果载体的法术影响时，使你在其中的一次豁免检定获得优势。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [
      st('隔音·豁免优势', { lossOnTurn: 1, abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 }, tags: ['增益'] })
    ],
    cast: `
status(caster, "隔音·豁免优势", 1)
hint("隔音：在受以言语成分为载体的法术影响时，令其中一次豁免检定获得优势（已附加 1 回合全属性豁免优势状态；使用后请手动移除；每短休 3 次）。")
`
  }),
  extra({
    id: 'official.ability.yu-pan',
    name: '雨盘',
    desc: '宝可梦特性（被动）：自己回合开始时，若处于 ≥5 层湿度上升，获得 25 威力状态治疗。',
    ring: null,
    power: 25,
    target: { mode: 'self' },
    cast: `hint("雨盘（被动）：自己回合开始时若湿度上升 ≥5 层，获得 25 威力状态治疗（已挂在回合开始处理器）。")`,
    handlers: [
      {
        on: 'onTurnStart',
        code: `
if ((Number(env.get("湿度上升")) || 0) >= 5) {
  heal(caster, 25, { power: true })
  log("雨盘：湿度上升 ≥5 层 → 回合开始获得 25 威力状态治疗。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.qing-cao-zhi-zao-zhe',
    name: '青草制造者',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次，PP 0）：不消耗其他资源施放 2 环青草场地（30m/5 层/1 分钟）。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
env.set("青草场地", 5)
remind("青草制造者·青草场地（1 分钟）", "30m 范围内（迷宫整层）获得 5 层青草场地，持续 1 分钟；到期请手动移除。", { turns: 10, unit: "round" })
hint("青草制造者：消耗 1 附赠动作与每短休 1 次，不消耗其他资源施放 2 环青草场地。")
`
  }),
  extra({
    id: 'official.ability.jing-dian',
    name: '静电',
    desc: '宝可梦特性（每短休 3 次，无需反应）：受到触及范围内生物的近战物理攻击后，可令其体质豁免（任意属性 DC 自选），失败则获得 5 层麻痹。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("静电：受到触及范围内生物的近战物理攻击后，可令其体质豁免（任意属性 DC），失败则 5 层麻痹（无需反应，每短休 3 次；受击后自动提示）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (attacker && attacker.code && distance(caster, attacker) <= 1.5) {
  if (!save(attacker, "体质").ok) {
    status(attacker, "麻痹", 5)
    hint("静电：" + attacker.name + " 体质豁免失败 → 获得 5 层麻痹（请确认并消耗 1 次，每短休 3 次）。")
  } else {
    hint("静电：" + attacker.name + " 体质豁免成功。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.mian-ying-hui-ying',
    name: '面影辉映',
    desc: '宝可梦特性（1 附赠动作，每短休 2 次）：根据当前形态获得增益：碧草面具获得 0.5 倍移动力；水井面具特防 +25；火灶面具物攻 +25；础石面具物防 +25。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '面具', label: '碧草面具 / 水井面具 / 火灶面具 / 础石面具', type: 'string', default: '碧草面具' }],
    cast: `
if (String(面具) === "水井面具") {
  levelMod(caster, "特防", 25)
  hint("面影辉映（水井面具）：特防 +25。")
} else if (String(面具) === "火灶面具") {
  levelMod(caster, "物攻", 25)
  hint("面影辉映（火灶面具）：物攻 +25。")
} else if (String(面具) === "础石面具") {
  levelMod(caster, "物防", 25)
  hint("面影辉映（础石面具）：物防 +25。")
} else {
  const extraMov = Math.floor(caster.maxMov() * 0.5)
  resource(caster, "mov", extraMov)
  hint("面影辉映（碧草面具）：获得 0.5 倍移动力（已恢复 " + extraMov + " 点移动力）。")
}
`
  }),
  extra({
    id: 'official.ability.jia-nang',
    name: '颊囊',
    desc: '宝可梦特性（被动）：战斗中使用可食用道具（树果、种子等，不含药水）时，获得 50 威力状态治疗。',
    ring: null,
    power: 50,
    target: { mode: 'self' },
    cast: `
heal(caster, 50, { power: true })
hint("颊囊：战斗中食用可食用道具（树果/种子等，不含药水）→ 获得 50 威力状态治疗（已结算）。")
`
  }),
  extra({
    id: 'official.ability.feng-li-fa-dian',
    name: '风力发电',
    desc: '宝可梦特性（1 反应或 1 附赠动作，每短休 2 次）：受到飞行属性伤害后，或处于 ≥6 层起风/气压上升时，使本回合或下回合内下一次电属性攻击获得优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
nextAttackMod(caster, { adv: 1, uses: 1, tags: ["电属性"] })
hint("风力发电：触发条件为受飞行属性伤害后（反应）或处于 ≥6 层起风/气压上升气候（附赠动作）时，本回合/下回合下一次电属性攻击获得优势（已注入 1 次下一次攻击优势；每短休 2 次）。")
`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && ctx.damageType === "飞行") {
  nextAttackMod(caster, { adv: 1, uses: 1, tags: ["电属性"] })
  hint("风力发电：受到飞行属性伤害 → 下一次电属性攻击获得优势（已注入 1 次；每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.fei-chu-de-nei-zai-wu',
    name: '飞出的内在物',
    desc: '宝可梦特性（1 反应）：被 12m 内可见生物的攻击暴击且无阻挡时，在该攻击之后立刻对其造成 100 威力无属性特殊状态伤害。',
    ring: null,
    power: 100,
    elemType: '无属性',
    psType: '特殊',
    target: { mode: 'self' },
    vars: [{ key: '内在物暴击', label: '本次攻击是否暴击', scope: 'caster', initial: 0, lifetime: 'turn' }],
    cast: `hint("飞出的内在物：被 12m 内可见生物暴击且无阻挡时，可在该攻击后立刻对其造成 100 威力无属性特殊状态伤害（暴击时会自动记录并在结算后触发）。")`,
    handlers: [
      {
        on: 'onAttackRolled',
        code: `
if (target.code === caster.code && ctx.crit && attacker && attacker.code) {
  vars.内在物暴击 = 1
  hint("飞出的内在物：被暴击 → 攻击结算后对攻击者造成 100 威力无属性特殊状态伤害（已记录；请确认反应）。")
}
`
      },
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && Number(vars.内在物暴击) === 1 && attacker && attacker.code) {
  vars.内在物暴击 = 0
  if (distance(caster, attacker) <= 12) {
    statusDamage(attacker, 100, { type: "无属性", def: "特防" })
    hint("飞出的内在物：对暴击者 " + attacker.name + " 结算 100 威力无属性特殊状态伤害（请确认反应与视线阻挡条件）。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.fei-mao-tui',
    name: '飞毛腿',
    desc: '宝可梦特性（每短休 3 次）：获得负面状态或受到任意攻击时，本回合或下回合开始获得 +2m 移动力（可叠加）。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    statuses: [st('飞毛腿·加速', { lossOnTurn: 1, movMdfPerStack: 2, tags: ['增益'] })],
    target: { mode: 'self' },
    cast: `hint("飞毛腿：获得负面状态或受到任意攻击时获得 1 层「飞毛腿·加速」（每层 +2m 移动力，可叠加；每短休 3 次；已挂在受伤/获得状态处理器）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code) {
  status(caster, "飞毛腿·加速", 1)
  hint("飞毛腿：受到攻击 → 本回合/下回合 +2m 移动力（已叠加 1 层；每短休 3 次）。")
}
`
      },
      {
        on: 'onStatusApplied',
        code: `
if (target.code === caster.code) {
  hint("飞毛腿：若获得的是负面状态，可触发 +2m 移动力（请 DM 确认是否消耗次数并手动追加「飞毛腿·加速」）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.fei-xing',
    name: '飞行',
    desc: '宝可梦特性（被动）：以 1 倍移动力消耗近地飞行；停止移动时必须着陆；期间始终视作近地生物。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("飞行（被动）：你以 1 倍移动力消耗进行近地飞行；停止移动时必须着陆；期间始终视作近地生物（请 DM 在地图上标记飞行/着陆状态）。")`
  }),
  extra({
    id: 'official.ability.fei-xing-pi-fu',
    name: '飞行皮肤',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：进入 1 分钟「飞行皮肤」状态；原本使用某属性属性一致加成的动作改为使用飞行属性一致加成，且伤害属性变为飞行；原先不使用属性一致加成的动作不受影响。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('飞行皮肤', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "飞行皮肤", 10)
hint("飞行皮肤：进入 1 分钟「飞行皮肤」状态。期间原本使用某属性属性一致加成的动作改为使用飞行属性一致加成，且其中造成的所有伤害属性变为飞行属性；原先不使用属性一致加成的动作不受影响。")
`
  }),
  extra({
    id: 'official.ability.fei-xing-dai-ti-tiao-yue',
    name: '飞行（代替跳跃）',
    desc: '宝可梦特性（1 附赠动作）：该次跳跃不再受最大跳跃距离与高度限制，总是可以移动最多相当于当前拥有移动力的距离。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("飞行（代替跳跃）：该次跳跃不受最大跳跃距离与高度限制，可移动最多相当于当前拥有移动力的距离（请手动移动棋子）。")`
  }),
  extra({
    id: 'official.ability.shi-cao',
    name: '食草',
    desc: '宝可梦特性（1 反应，每短休 1 次）：12m 内生物即将使用草属性伤害招式/法术时，将目标或区域中心改为你（需攻击者能攻击到你，否则不消耗次数）；受击后 1 分钟内下一个草属性一致加成动作/招式伤害修正 +1、效应强度 +2。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("食草：12m 内生物即将使用造成草属性伤害的招式/法术时，可消耗 1 反应将目标或范围中心改为你，攻击者必须能攻击到你否则不消耗次数；受到该攻击后 1 分钟内下一个草属性一致加成的动作/招式获得伤害修正 +1、效应强度 +2。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && ctx.damageType === "草") {
  nextAttackMod(caster, { modifier: 1, uses: 1, tags: ["草属性"] })
  remind("食草·强化（1 分钟）", "下一个草属性一致加成的动作或招式伤害修正 +1（已注入下一次攻击）、效应强度 +2（请手动应用）。", { turns: 10, unit: "round" })
  hint("食草：你受到了草属性伤害 → 1 分钟内下一个草属性一致加成的动作/招式伤害修正 +1、效应强度 +2（已注入下一次攻击修正）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.bao-le-you-e',
    name: '饱了又饿',
    desc: '宝可梦特性（被动）：战斗中自己回合开始切换满腹/空腹花纹形态；空腹花纹形态下你的攻击与受到的所有攻击伤害修正 +0.5。',
    ring: null,
    target: { mode: 'self' },
    vars: [{ key: '饱了又饿形态', label: '0=满腹花纹，1=空腹花纹', scope: 'caster', initial: 0, lifetime: 'encounter' }],
    cast: `hint("饱了又饿：奉行形态由回合开始自动切换（当前变量「饱了又饿形态」0=满腹 / 1=空腹）；空腹形态下攻击与受击伤害修正 +0.5（已由钩子施加）。")`,
    handlers: [
      {
        on: 'onTurnStart',
        code: `
if (target.code === caster.code) {
  if (Number(vars.饱了又饿形态) === 1) {
    vars.饱了又饿形态 = 0
    hint("饱了又饿：回合开始切换为满腹花纹形态。")
  } else {
    vars.饱了又饿形态 = 1
    hint("饱了又饿：回合开始切换为空腹花纹形态（攻击与受到的所有攻击伤害修正 +0.5）。")
  }
}
`
      },
      {
        on: 'onBeforeAttack',
        code: `
if (Number(vars.饱了又饿形态) === 1) attackModifier(0.5)
`
      },
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code && Number(vars.饱了又饿形态) === 1) attackModifier(0.5)
`
      }
    ]
  }),
  extra({
    id: 'official.ability.hun-xin',
    name: '魂心',
    desc: '宝可梦特性（每短休 2 次）：12m 内有生物 HP 降至 0 时（不分敌我），你获得特攻 +35。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("魂心：12m 内有生物（不分敌我）HP 降至 0 时，你获得特攻 +35（每短休 2 次；死亡时会自动追加）。")`,
    handlers: [
      {
        on: 'onDeath',
        code: `
if (distance(caster, target) <= 12) {
  levelMod(caster, "特攻", 35)
  hint("魂心：" + target.name + " 在 12m 内 HP 降至 0 → 特攻 +35（请确认并扣除 1 次次数，每短休 2 次）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.mo-fa-jing',
    name: '魔法镜',
    desc: '宝可梦特性（1 反应，每短休 1 次，PP 0）：不消耗其他资源使用 3 环魔法反射，反弹对目标使用的种族招式中不依赖攻击掷骰的效果与治疗效果（职业法术与更高环位需检定）。',
    ring: null,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    params: [
      { key: '目标环位', label: '目标招式环位', type: 'number', default: 3 },
      { key: '施法属性', label: '任意施法关键属性', type: 'string', default: '智力' }
    ],
    cast: `
const tr = Math.max(0, Number(目标环位) || 3)
if (tr > 3) {
  const ck = check(caster, 施法属性, { dc: 10 + tr })
  if (ck.ok) {
    hint("魔法镜：目标招式环位 " + tr + " > 3，技术检定成功（" + ck.total + " ≥ " + (10 + tr) + "）→ 本次反射不起效果。")
  } else {
    hint("魔法镜：目标招式环位 " + tr + " > 3，技术检定失败（" + ck.total + " < " + (10 + tr) + "）→ 可反射其不依赖攻击掷骰的效果与治疗效果（请 DM 手动处理）。")
  }
} else {
  hint("魔法镜：可反射 3 环及以下种族招式中不依赖攻击掷骰的效果与治疗效果（视为施法者对自己使用该招式；职业法术不受影响；请 DM 手动处理）。")
}
`
  }),
  extra({
    id: 'official.ability.mo-fa-fang-shou',
    name: '魔法防守',
    desc: '宝可梦特性（1 附赠动作，每长休 1 次）：进入 1 分钟「魔法防守」状态；期间不受来自天气、场地和自己身上状态的伤害（其他效果保留）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    statuses: [st('魔法防守', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "魔法防守", 10)
hint("魔法防守：进入 1 分钟「魔法防守」状态；期间不受天气、场地与自己身上状态造成的伤害（其他效果保留；请 DM 在结算这些伤害时忽略）。")
`
  }),
  extra({
    id: 'official.ability.yu-qun',
    name: '鱼群',
    desc: '宝可梦特性（1 附赠动作，每短休 1 次）：HP > 25% 时可由单独样子变为鱼群；回合开始 HP ≤ 25% 且为鱼群时变回单独；鱼群形态攻击与受击伤害修正 +0.5。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('鱼群形态', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
if (caster.hpRatio <= 0.25) hint("鱼群：当前 HP ≤ 25%，无法变为鱼群的样子。")
else if (caster.hasStatus("鱼群形态")) hint("鱼群：已处于鱼群形态。")
else {
  status(caster, "鱼群形态", 1)
  hint("鱼群：变为鱼群的样子（HP > 25% 时可用 1 附赠动作；回合开始 HP ≤ 25% 自动变回单独）。形态下攻击与受击伤害修正 +0.5。")
}
`,
    handlers: [
      {
        on: 'onTurnStart',
        code: `
if (target.code === caster.code && caster.hasStatus("鱼群形态") && caster.hpRatio <= 0.25) {
  removeStatus(caster, "鱼群形态")
  hint("鱼群：回合开始 HP ≤ 25% → 变回单独的样子。")
}
`
      },
      {
        on: 'onBeforeAttack',
        code: `
if (caster.hasStatus("鱼群形态")) attackModifier(0.5)
`
      },
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code && caster.hasStatus("鱼群形态")) attackModifier(0.5)
`
      }
    ]
  }),
  extra({
    id: 'official.ability.xian-yan-zhi-qu',
    name: '鲜艳之躯',
    desc: '宝可梦特性（1 反应，每场战斗 1 次）：战斗开始时先攻检定前，恐吓 12m 内可见的一名生物，使其先攻检定 -3。',
    ring: null,
    metaExtra: { maxCharge: 1 },
    cast: `
if (targets.length === 0) hint("鲜艳之躯：请选择 12m 内可见的 1 名生物。")
for (const t of targets) {
  attrMod(t, "先攻", -3)
  hint("鲜艳之躯：战斗开始时（先攻检定前）消耗 1 反应恐吓 " + t.name + " → 其先攻检定 -3（已追加先攻修正；每场战斗一次）。")
}
`
  }),
  extra({
    id: 'official.ability.lin-fen',
    name: '鳞粉',
    desc: '宝可梦特性（1 反应，每短休 1 次）：使你即将进行的一次豁免检定获得优势。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [
      st('鳞粉·豁免优势', { lossOnTurn: 1, abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 }, tags: ['增益'] })
    ],
    cast: `
status(caster, "鳞粉·豁免优势", 1)
hint("鳞粉：下一次豁免检定获得优势（已附加 1 回合状态；请在该次豁免后手动移除；每短休 1 次）。")
`
  }),
  extra({
    id: 'official.ability.huang-jin-zhi-qu',
    name: '黄金之躯',
    desc: '宝可梦特性（每短休 2 次）：当自己的某项能力变化等级要被其他生物降低时，使这次效果无效化。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("黄金之躯（被动）：每短休 2 次，当你的某项能力变化等级要被其他生物降低时，使该次效果无效化（请 DM 在降低时手动消耗次数并撤销）。")`
  }),
  extra({
    id: 'official.ability.nian-hua',
    name: '黏滑',
    desc: '宝可梦特性（1 反应，每短休 2 次）：受到触及内生物的近战物理伤害时，令其敏捷豁免（任意属性 DC 自选），失败则陷入倒地状态。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("黏滑：受到触及范围内生物的近战物理伤害时可消耗 1 反应令其敏捷豁免，失败则倒地（每短休 2 次；受击后会自动结算）。")`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && attacker && attacker.code && distance(caster, attacker) <= 1.5 && ctx.damageDef === "物防") {
  if (!save(attacker, "敏捷").ok) {
    status(attacker, "倒地", 1)
    hint("黏滑：" + attacker.name + " 敏捷豁免失败 → 倒地（请确认并消耗 1 反应与 1 次次数，每短休 2 次）。")
  } else {
    hint("黏滑：" + attacker.name + " 敏捷豁免成功。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.ability.long-e',
    name: '龙颚',
    desc: '宝可梦特性（1 附赠动作，每短休 2 次）：使你或触及内一个友方，本回合或下回合内下一个龙属性攻击获得优势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    cast: `
if (targets.length === 0) hint("龙颚：请选择自己或触及范围内的一个友方。")
for (const t of targets) {
  nextAttackMod(t, { adv: 1, uses: 1, tags: ["龙属性"] })
  hint("龙颚：" + t.name + " 本回合内（其回合中）或下回合内的下一个龙属性攻击获得优势（已注入 1 次下一次攻击优势）。")
}
`
  })
]
