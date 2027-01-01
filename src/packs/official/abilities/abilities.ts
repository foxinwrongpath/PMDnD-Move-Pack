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
    attrMod(caster, "物攻", 20)
    hint("下载：" + t.name + " 的物防低于特防 → 你获得物攻 +20（可叠加，直到离场）。")
  } else {
    attrMod(caster, "特攻", 20)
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
attrMod(caster, "物防", 25)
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
attrMod(caster, "物攻", 25)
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
attrMod(caster, "物攻", 35)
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
    attrMod(caster, "物攻", 20)
    hint("分析：" + t.name + " 的物防低于特防 → 你获得物攻 +20（可叠加，直到离场）。")
  } else {
    attrMod(caster, "特攻", 20)
    hint("分析：" + t.name + " 的物防不低于特防 → 你获得特攻 +20（可叠加，直到离场）。")
  }
}
`
  })
]
