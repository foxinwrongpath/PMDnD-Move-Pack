/** PMDnD 官方包 · 狂战士 & 原初道途（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

export const BARBARIAN_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.zhuan-xin-chi-zhi',
    name: '专心炽志',
    desc: '狂热者动作（每次狂暴 1 次，服用神果可恢复，最多储存 1 次）：某次豁免失败时可重掷该检定并获得等于力量调整值的加值，必须采用重掷结果。',
    ring: null,
    metaExtra: { maxCharge: 1 },
    target: { mode: 'self' },
    params: [{ key: '豁免属性', label: '本次豁免所用属性', type: 'string', default: '体质' }],
    cast: `
const first = save(caster, 豁免属性)
if (first.ok) {
  hint("专心炽志：" + 豁免属性 + "豁免原本成功（" + first.total + "），无需重掷。")
} else {
  const bonus = Number(caster.mod("力量")) || 0
  const second = save(caster, 豁免属性)
  hint("专心炽志：原豁免失败（" + first.total + "）→ 重掷结果 " + second.total + " + 力量调整值 " + bonus + " = " + (second.total + bonus) + "；请与 DC 比较并采用重掷结果（每次狂暴 1 次；服用神果可恢复，最多储存 1 次）。")
}
`
  }),
  extra({
    id: 'official.class.wei-li-tui-dong',
    name: '伟力推动',
    desc: '巨人动作（1 附赠动作，触及）：在巨人狂暴期间，选择触及内不超过中型体型的生物，力量豁免（力量 DC）失败则无视体重对其使用范围 6m 的投掷。',
    ring: null,
    target: { mode: 'self' },
    cast: `
if (targets.length === 0) hint("伟力推动：请选择触及范围内不超过中型体型的 1 个生物。")
for (const t of targets) {
  if (!save(t, "力量").ok) {
    hint("伟力推动：需在巨人狂暴期间；" + t.name + " 力量豁免失败 → 可无视体重对其使用范围 6m 的投掷（请手动结算投掷落点与伤害）。")
  } else {
    hint("伟力推动：" + t.name + " 力量豁免成功，未被投掷。")
  }
}
`
  }),
  extra({
    id: 'official.class.yuan-su-zhan-ren',
    name: '元素战刃',
    desc: '巨人动作：在巨人狂暴期间，你的武器攻击（包括可发动的招式与法术）每个攻击掷骰额外造成 30 威力特殊伤害（物攻，武器攻击加值），属性在岩石/冰/钢/电/龙/一般中自选，属性一致加成与伤害属性相同。',
    ring: null,
    power: 30,
    elemType: '无属性',
    psType: '特殊',
    params: [{ key: '属性', label: '岩石 / 冰 / 钢 / 电 / 龙 / 一般', type: 'string', default: '岩石' }],
    cast: `hint("元素战刃：巨人狂暴期间，你的武器攻击（含可发动的招式与法术）每个攻击掷骰额外造成 30 威力" + 属性 + "属性特殊伤害（物攻，武器攻击加值；属性一致加成与伤害属性相同；每次可选属性；请手动为每次攻击追加）。")`
  }),
  extra({
    id: 'official.class.jian-ren-kuang-bao',
    name: '坚韧狂暴',
    desc: '狂战士动作（每短休 1 次）：一个攻击掷骰使你的 HP 降至 0 或以下且未即时死亡时，可将 HP 回到 1 而不是被击倒。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("坚韧狂暴：当一个攻击掷骰使你的 HP 降到不高于 0 且未即时死亡时，可让 HP 回到 1 而不是被击倒（每短休 1 次；濒死时会自动设置 HP 下限）。")`,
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
    hint("坚韧狂暴：本次伤害将使你的 HP 降至 0 或以下 → 已设定 HP 下限为 1（请确认并消耗 1 次次数，每短休 1 次；即时死亡不适用）。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.wei-she-zhi-zi',
    name: '威慑之姿',
    desc: '无畏斗士动作（1 动作，自身，3 回合）：6m 内能看见或听见你的敌方感知豁免（力量/魅力 DC 自选）失败陷入 3 回合威慑之姿（对你攻击劣势；3m 内豁免劣势；触及内豁免额外 -1 劣势；离开视线/12m 或每回合开始成功豁免则结束；你攻击其暴击阈值 -2）。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('威慑之姿', { lossOnTurn: 1, onAttackMdf: -2, tags: ['负面'] })],
    cast: `
hint("威慑之姿：自身周围 6m 内能看见你或听见你声音的敌方目标（请选中目标）。")
for (const t of targets) {
  if (isAlly(caster, t)) continue
  const svOpts = {}
  if (distance(caster, t) <= 3) svOpts.dis = 1
  if (distance(caster, t) <= 1.5) svOpts.dis = 2
  if (!save(t, "感知", svOpts).ok) {
    status(t, "威慑之姿", 3)
    hint("威慑之姿：" + t.name + " 感知豁免失败 → 陷入 3 回合威慑之姿（对其攻击具有劣势、3m 内豁免劣势、触及内额外 -1 劣势；你攻击其暴击阈值 -2；回合开始可再豁免，离开视线或 12m 外提前结束）。")
  } else {
    hint("威慑之姿：" + t.name + " 感知豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.ju-ren-zhi-ti',
    name: '巨人之踢',
    desc: '巨人动作（1 附赠动作，触及）：在巨人狂暴期间，对触及内一个目标造成 50 威力无属性物理钝击伤害（力量），并尝试推撞（可移动两倍于推撞体重限制的目标）。',
    ring: null,
    power: 50,
    elemType: '无属性',
    psType: '物理',
    cast: `
for (const t of targets) {
  damage(t, 50, { type: "无属性", aspect: "钝击", attack: "物攻", mod: "力量", def: "物防", noAttackRoll: true, upcastBonus: false })
  hint("巨人之踢：" + t.name + " 受到 50 威力无属性物理钝击伤害（力量；需在巨人狂暴期间）；可尝试推撞（体重限制为推撞的两倍，请手动处理位移）。")
}
`
  }),
  extra({
    id: 'official.class.ju-ren-kuang-bao',
    name: '巨人狂暴',
    desc: '巨人动作（1 附赠动作，每长休 3 次，自身，1 分钟）：进入巨人狂暴：力量动作优势、力量技术检定与豁免优势、钝击/挥砍/穿刺 +1 抗性；不能施放以智/感/魅为施法属性的招式与专注；期间体型变大（至少大型、身高 3m、触及 2.5m）；满足特定条件可延长。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '等级', label: '角色等级（10/30/60/120 提升次数与效果）', type: 'number', default: 1 }],
    statuses: [
      st('巨人狂暴', {
        lossOnTurn: 1,
        abilitySaveMdf: { 力量: 1 },
        abilityCheckMdf: { 力量: 1 },
        typeMdf: { 钝击: -1, 挥砍: -1, 穿刺: -1 },
        tags: ['增益']
      })
    ],
    cast: `
const lv = Number(等级) || 0
status(caster, "巨人狂暴", 10)
nextAttackMod(caster, { adv: 1, uses: 99 })
hint("巨人狂暴：进入 1 分钟狂暴（力量动作优势、力量技术检定与豁免优势、钝击/挥砍/穿刺 +1 抗性；不能施放智/感/魅施法属性招式与专注）；体型至少大型/身高 3m/触及 2.5m；10/30/60/120 级每长休 2/3/4/5 次；60 级起投掷攻击攻击掷骰额外 +力量调整值；可通过迫使敌人豁免或附赠动作延长。")
`
  }),
  extra({
    id: 'official.class.zhen-fen-mo-fa-hui-fu',
    name: '振奋魔法：恢复',
    desc: '狂野魔法动作（1 动作或 1 附赠动作，每短休 3 次，触及，1 分钟）：使自身或一名近身队友恢复 60 PP（100 级 90 PP）；可消耗 1 附赠动作与 1 次狂暴使用次数重置恩惠与恢复的使用次数。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    params: [
      { key: '等级', label: '角色等级（100 级 90 PP）', type: 'number', default: 1 },
      { key: '模式', label: '恢复 / 重置', type: 'string', default: '恢复' }
    ],
    cast: `
if (String(模式) === "重置") {
  hint("振奋魔法（重置）：消耗 1 附赠动作与 1 次狂暴使用次数，重置「振奋魔法：恩惠」与「振奋魔法：恢复」的使用次数。")
} else {
  const lv = Number(等级) || 0
  const p = lv >= 100 ? 90 : 60
  if (targets.length === 0) hint("振奋魔法：恢复：请选择自身或触及范围内的一名队友。")
  for (const t of targets) {
    resource(t, "pp", p)
    hint("振奋魔法：恢复：" + t.name + " 恢复 " + p + " PP（消耗 1 动作或附赠动作；每短休 3 次）。")
  }
}
`
  }),
  extra({
    id: 'official.class.zhen-fen-mo-fa-en-hui',
    name: '振奋魔法：恩惠',
    desc: '狂野魔法动作（1 动作或 1 附赠动作，每短休 1 次，触及，10 回合）：使自身或近身队友攻击掷骰、技术检定、豁免检定额外 +2；同时最多 1 个生物持有；可附赠+1 狂暴次数重置恩惠与恢复。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    statuses: [
      st('振奋魔法·恩惠', {
        lossOnTurn: 1,
        onAttackMdf: 2,
        abilityCheckMdf: { 力量: 2, 敏捷: 2, 体质: 2, 智力: 2, 感知: 2, 魅力: 2 },
        abilitySaveMdf: { 力量: 2, 敏捷: 2, 体质: 2, 智力: 2, 感知: 2, 魅力: 2 },
        tags: ['增益']
      })
    ],
    cast: `
if (targets.length === 0) hint("振奋魔法：恩惠：请选择自身或触及范围内的一名队友（同时最多 1 个生物持有）。")
for (const t of targets) {
  status(t, "振奋魔法·恩惠", 10)
  hint("振奋魔法：恩惠：" + t.name + " 接下来的 10 回合攻击掷骰、技术检定与豁免检定 +2（已附加状态；同时最多 1 个生物持有；可附赠 + 1 狂暴次数重置）。")
}
`
  }),
  extra({
    id: 'official.class.wu-chang-fan-chong',
    name: '无常反冲',
    desc: '狂野魔法动作（1 反应）：狂暴时受伤或豁免失败后，可重骰狂野浪潮并尝试触发新魔法效应；受到特殊伤害时，可对攻击者（或可选对自身触及内所有目标）造成 70 威力无属性特殊伤害（物攻，力量）。',
    ring: null,
    power: 70,
    elemType: '无属性',
    psType: '特殊',
    target: { mode: 'manual' },
    params: [
      { key: '属性', label: '伤害属性（任意属性）', type: 'string', default: '无属性' },
      { key: '模式', label: '单体 / 范围', type: 'string', default: '单体' }
    ],
    cast: `
if (targets.length === 0) hint("无常反冲：请选择攻击者（范围模式请选择你触及范围内所有目标）。")
for (const t of targets) {
  damage(t, 70, { type: 属性, attack: "物攻", def: "特防", noAttackRoll: true, upcastBonus: false })
  hint("无常反冲：" + t.name + " 受到 70 威力" + 属性 + "属性特殊伤害（物攻，力量）；亦可选择重骰狂野浪潮并触发新魔法效应。")
}
hint("无常反冲模式：" + 模式 + "（若选择范围则对自身触及范围内所有目标结算）。")
`
  }),
  extra({
    id: 'official.class.shu-jie-jiang-dan-chu-ji',
    name: '树界降诞：初级',
    desc: '世界树动作（2 环，1 动作，60PP，自身）：激活狂暴时额外消耗 1 动作与 60PP，同时施放 2 环青草场地（30m/5 层/1 分钟）。',
    ring: 2,
    costPP: 60,
    target: { mode: 'self' },
    cast: `
env.set("青草场地", 5)
remind("树界降诞：初级·青草场地（1 分钟）", "30m 范围内（迷宫整层）获得 5 层青草场地，持续 1 分钟；到期请手动移除。", { turns: 10, unit: "round" })
hint("树界降诞：初级：激活狂暴时额外消耗 1 动作与 60PP，同时施放 2 环青草场地（30m 内 5 层，持续 1 分钟）。")
`
  }),
  extra({
    id: 'official.class.shu-jie-jiang-dan-gao-ji',
    name: '树界降诞：高级',
    desc: '世界树动作（5 环，1 动作，150PP，自身）：激活狂暴时额外消耗 1 动作与 150PP，同时施放 5 环青草场地（30m/10 层/1 分钟）。',
    ring: 5,
    costPP: 150,
    target: { mode: 'self' },
    cast: `
env.set("青草场地", 10)
remind("树界降诞：高级·青草场地（1 分钟）", "30m 范围内（迷宫整层）获得 10 层青草场地，持续 1 分钟；到期请手动移除。", { turns: 10, unit: "round" })
hint("树界降诞：高级：激活狂暴时额外消耗 1 动作与 150PP，同时施放 5 环青草场地（30m 内 10 层，持续 1 分钟）。")
`
  }),
  extra({
    id: 'official.class.gen-ji-qian-jun',
    name: '根击千钧',
    desc: '世界树动作：以世界树卷须延长的武器攻击命中后，令目标力量豁免（力量或感知 DC 自选），失败则击退或牵引至多 3m；若该攻击已有击退/牵引，则改为距离额外 +3m。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '方向', label: '击退 / 牵引', type: 'string', default: '击退' }],
    cast: `
if (targets.length === 0) hint("根击千钧：请选择被世界树卷须延长武器命中的目标。")
for (const t of targets) {
  if (!save(t, "力量").ok) {
    if (String(方向) === "牵引") pull(t, 3)
    else push(t, 3)
    hint("根击千钧：" + t.name + " 力量豁免失败 → 被" + (String(方向) === "牵引" ? "牵引" : "击退") + "至多 3m" + (t.hasStatus("倒地") ? "" : "") + "；若该攻击本身已有击退/牵引，请改为距离额外 +3m。")
  } else {
    hint("根击千钧：" + t.name + " 力量豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.class.ji-ang',
    name: '激昂',
    desc: '蓄能重击动作（1 附赠动作，自身，1 分钟，每长休 3 次起阶梯）：进入激昂：力量动作优势、力量技术检定与豁免优势、钝击/挥砍/穿刺 +1 抗性；不能施放智/感/魅施法属性招式与专注；除首回合外整回合未攻击敌对生物也未受伤则提前结束；可用附赠动作延长或迫使敌人豁免延续至下下回合；专注豁免优势（60 级原始掷骰≥10，100 级专注期间不结束，每长休 2 次可将失败改为成功）。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [
      { key: '等级', label: '角色等级（10/30/60/120 提升可用次数）', type: 'number', default: 1 },
      { key: '模式', label: '进入 / 延长 / 结束 / 专注豁免改成功', type: 'string', default: '进入' }
    ],
    statuses: [
      st('激昂', {
        lossOnTurn: 1,
        abilitySaveMdf: { 力量: 1 },
        abilityCheckMdf: { 力量: 1 },
        typeMdf: { 钝击: -1, 挥砍: -1, 穿刺: -1 },
        tags: ['增益']
      })
    ],
    cast: `
const lv = Number(等级) || 0
const mode = String(模式)
const uses = lv >= 120 ? 5 : lv >= 60 ? 4 : lv >= 30 ? 3 : lv >= 10 ? 2 : 1
if (mode === "延长") {
  resource(caster, "bonusAction", -1)
  hint("激昂：消耗 1 附赠动作延长激昂，持续至你的下下回合开始（期间仍需避免整回合未攻击也未受伤）。")
} else if (mode === "结束") {
  removeStatus(caster, "激昂")
  hint("激昂：消耗 1 附赠动作主动结束激昂状态。")
} else if (mode === "专注豁免改成功") {
  resource(caster, "reaction", -1)
  hint("激昂（100 级）：消耗 1 反应（每长休 2 次），将本次专注豁免失败改为成功。")
} else {
  resource(caster, "bonusAction", -1)
  status(caster, "激昂", 10)
  nextAttackMod(caster, { adv: 1, uses: 99 })
  hint("激昂：消耗 1 附赠动作进入 1 分钟激昂：使用力量的动作获得优势（已注入下一次攻击优势；持续攻击请按优势结算）、力量技术检定与豁免优势、钝击/挥砍/穿刺 +1 抗性；不能施放以智力/感知/魅力为施法属性的招式与专注；除首回合外整回合未攻击敌对生物也未受伤则提前结束（迫使敌人豁免或附赠动作可延续至下下回合）；专注豁免具有优势" + (lv >= 60 ? "且原始掷骰不小于 10" : "") + "，" + (lv >= 100 ? "专注期间不因时间结束，且每长休 2 次可将专注豁免失败改为成功" : "100 级起专注期间不结束") + "；每长休可用 " + uses + " 次。")
}
`
  }),
  extra({
    id: 'official.class.ling-shu-zhi-cha',
    name: '灵树枝杈',
    desc: '世界树动作（1 反应，6m）：狂暴激活期间，每当你可见且位于 6m 内的生物回合开始时，可召唤世界树灵体枝条：目标力量豁免（力量或感知 DC 自选）失败则被传送至距你 1.5m 内一处可见未占据空间（目标可令豁免自动失败；无空位则最近空位），随后可令其失去当前所有移动力。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '目标主动失败', label: '目标令此次豁免自动失败', type: 'bool', default: false },
      { key: '夺移动力', label: '传送后令其失去当前所有移动力', type: 'bool', default: true }
    ],
    cast: `
resource(caster, "reaction", -1)
if (targets.length === 0) hint("灵树枝杈：请选择 6m 内一名可见且回合刚开始的生物（需狂暴激活）。")
for (const t of targets) {
  const autoFail = Boolean(目标主动失败)
  const failed = autoFail || !save(t, "力量").ok
  if (failed) {
    moveAdjacent(t, caster.code, { noOpportunity: true })
    const lost = Math.max(0, Number(t.currentMov) || 0)
    if (夺移动力 && lost > 0) resource(t, "mov", -lost)
    hint("灵树枝杈：消耗 1 反应 → " + t.name + " " + (autoFail ? "主动放弃" : "力量豁免失败") + " → 被传送至距你 1.5m 内一处可见未占据空间（已移动至你身旁，请按地图确认落点）" + (夺移动力 ? "，并失去当前所有移动力（" + lost + "m）" : "") + "。")
  } else {
    hint("灵树枝杈：" + t.name + " 力量豁免成功，未被传送。")
  }
}
`
  }),
  extra({
    id: 'official.class.kuang-nu',
    name: '狂怒',
    desc: '无畏斗士动作（1 附赠动作，自身，1 分钟，每长休 3 次起阶梯）：进入狂怒：力量动作优势、力量技术检定与豁免优势、钝击/挥砍/穿刺 +1 抗性；不能施放智/感/魅施法属性招式与专注；除首回合外整回合未攻击敌对生物也未受伤则提前结束；可用附赠动作发动近战武器/徒手/临时武器普通攻击（含投掷）或施放环位 0 的种族戏法。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [
      { key: '等级', label: '角色等级（10/30/60/120 提升可用次数）', type: 'number', default: 1 },
      { key: '模式', label: '进入 / 延长 / 结束 / 附赠攻击 / 种族戏法', type: 'string', default: '进入' }
    ],
    statuses: [
      st('狂怒', {
        lossOnTurn: 1,
        abilitySaveMdf: { 力量: 1 },
        abilityCheckMdf: { 力量: 1 },
        typeMdf: { 钝击: -1, 挥砍: -1, 穿刺: -1 },
        tags: ['增益']
      })
    ],
    cast: `
const lv = Number(等级) || 0
const mode = String(模式)
const uses = lv >= 120 ? 5 : lv >= 60 ? 4 : lv >= 30 ? 3 : lv >= 10 ? 2 : 1
if (mode === "延长") {
  resource(caster, "bonusAction", -1)
  hint("狂怒：消耗 1 附赠动作延长狂怒，持续至你的下下回合开始（期间仍需避免整回合未攻击也未受伤）。")
} else if (mode === "结束") {
  removeStatus(caster, "狂怒")
  hint("狂怒：消耗 1 附赠动作主动结束狂怒状态。")
} else if (mode === "附赠攻击") {
  resource(caster, "bonusAction", -1)
  hint("狂怒：消耗 1 附赠动作作为 1 个攻击动作，发动一次近战武器普通攻击、近战徒手普通攻击或临时武器普通攻击（包括投掷普通攻击）。")
} else if (mode === "种族戏法") {
  resource(caster, "bonusAction", -1)
  hint("狂怒：消耗 1 附赠动作作为 1 个动作，发动一次种族戏法（环位为 0 的种族招式）。")
} else {
  resource(caster, "bonusAction", -1)
  status(caster, "狂怒", 10)
  nextAttackMod(caster, { adv: 1, uses: 99 })
  hint("狂怒：消耗 1 附赠动作进入 1 分钟狂怒：使用力量的动作获得优势（已注入下一次攻击优势；持续攻击请按优势结算）、力量技术检定与豁免优势、钝击/挥砍/穿刺 +1 抗性；不能施放以智力/感知/魅力为施法属性的招式与专注；除首回合外整回合未攻击敌对生物也未受伤则提前结束（迫使敌人豁免或附赠动作可延续至下下回合）；每长休可用 " + uses + " 次；期间可用 1 附赠动作发动近战武器/徒手/临时武器普通攻击（含投掷）或施放环位 0 种族戏法。")
}
`
  }),
  extra({
    id: 'official.class.kuang-bao',
    name: '狂暴',
    desc: '狂战士动作（1 附赠动作，自身，1 分钟，每长休 2 次起阶梯）：进入狂暴：未着装重甲时力量动作优势、力量技术检定与豁免优势、钝击/挥砍/穿刺 +1 抗性；不能施放智/感/魅施法属性招式与专注；除首回合外整回合未攻击敌对生物也未受伤则提前结束；可用附赠动作延长或迫使敌人豁免延续至下下回合；10/30/60/120 级每长休 2/3/4/5 次。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [
      { key: '等级', label: '角色等级（10/30/60/120 提升可用次数）', type: 'number', default: 1 },
      { key: '模式', label: '进入 / 延长 / 结束', type: 'string', default: '进入' }
    ],
    statuses: [
      st('狂暴', {
        lossOnTurn: 1,
        abilitySaveMdf: { 力量: 1 },
        abilityCheckMdf: { 力量: 1 },
        typeMdf: { 钝击: -1, 挥砍: -1, 穿刺: -1 },
        tags: ['增益']
      })
    ],
    cast: `
const lv = Number(等级) || 0
const mode = String(模式)
const uses = lv >= 120 ? 5 : lv >= 60 ? 4 : lv >= 30 ? 3 : lv >= 10 ? 2 : 1
if (mode === "延长") {
  resource(caster, "bonusAction", -1)
  hint("狂暴：消耗 1 附赠动作延长狂暴，持续至你的下下回合开始（期间仍需避免整回合未攻击也未受伤）。")
} else if (mode === "结束") {
  removeStatus(caster, "狂暴")
  hint("狂暴：消耗 1 附赠动作主动结束狂暴状态。")
} else {
  resource(caster, "bonusAction", -1)
  status(caster, "狂暴", 10)
  nextAttackMod(caster, { adv: 1, uses: 99 })
  hint("狂暴：消耗 1 附赠动作进入 1 分钟狂暴：未着装重甲时使用力量的动作获得优势（已注入下一次攻击优势；持续攻击请按优势结算）、力量技术检定与豁免优势、钝击/挥砍/穿刺 +1 抗性；不能施放以智力/感知/魅力为施法属性的招式与专注；除首回合外整回合未攻击敌对生物也未受伤或陷入昏迷则提前结束（迫使敌人豁免或附赠动作可延续至下下回合）；每长休可用 " + uses + " 次。")
}
`
  }),
  extra({
    id: 'official.class.kuang-bao-huo-li-zhi-yong',
    name: '狂暴：活力之涌',
    desc: '世界树动作（1 附赠动作，自身，1 分钟，每长休 3 次起阶梯）：进入狂暴并立即获得 120 威力治疗（任意属性，体质；60 级 150 / 100 级 180）；狂暴期间整回合内有对任意生物造成治疗则不会提前结束；狂暴期间可用 1 附赠动作与 1 次狂暴次数再次获得该治疗；10/30/60/120 级每长休 2/3/4/5 次狂暴。',
    ring: null,
    power: 120,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [
      { key: '等级', label: '角色等级（60 级 150 / 100 级 180）', type: 'number', default: 1 },
      { key: '模式', label: '进入狂暴 / 再次治疗 / 延长 / 结束', type: 'string', default: '进入狂暴' }
    ],
    statuses: [
      st('狂暴', {
        lossOnTurn: 1,
        abilitySaveMdf: { 力量: 1 },
        abilityCheckMdf: { 力量: 1 },
        typeMdf: { 钝击: -1, 挥砍: -1, 穿刺: -1 },
        tags: ['增益']
      })
    ],
    cast: `
const lv = Number(等级) || 0
const mode = String(模式)
const hp = lv >= 100 ? 180 : lv >= 60 ? 150 : 120
const uses = lv >= 120 ? 5 : lv >= 60 ? 4 : lv >= 30 ? 3 : lv >= 10 ? 2 : 1
if (mode === "再次治疗") {
  if (!caster.hasStatus("狂暴")) hint("狂暴：活力之涌：需处于狂暴状态才能再次获得该治疗。")
  else {
    resource(caster, "bonusAction", -1)
    heal(caster, hp, { power: true, mod: "体质" })
    hint("狂暴：活力之涌：消耗 1 附赠动作与 1 次狂暴次数 → 再次获得 " + hp + " 威力治疗（任意属性，体质）。")
  }
} else if (mode === "延长") {
  resource(caster, "bonusAction", -1)
  hint("狂暴：活力之涌：消耗 1 附赠动作延长狂暴，持续至你的下下回合开始。")
} else if (mode === "结束") {
  removeStatus(caster, "狂暴")
  hint("狂暴：活力之涌：消耗 1 附赠动作主动结束狂暴。")
} else {
  resource(caster, "bonusAction", -1)
  status(caster, "狂暴", 10)
  nextAttackMod(caster, { adv: 1, uses: 99 })
  heal(caster, hp, { power: true, mod: "体质" })
  hint("狂暴：活力之涌：消耗 1 附赠动作进入 1 分钟狂暴并立即获得 " + hp + " 威力治疗（任意属性，体质）：未着装重甲时力量动作优势（已注入下一次攻击优势）、力量技术检定与豁免优势、钝击/挥砍/穿刺 +1 抗性；不能施放智/感/魅施法属性招式与专注；整回合内对任意生物造成过治疗则不会提前结束，否则除首回合外整回合未攻击也未受伤则提前结束；每长休 " + uses + " 次狂暴；狂暴期间可用 1 附赠动作与 1 次狂暴次数再次获得该治疗。")
}
`
  }),
  extra({
    id: 'official.class.kuang-re-wei-yi',
    name: '狂热威仪',
    desc: '狂热者动作（1 附赠动作，自身 12m，每长休 1 次）：选择至多 10 名位于你 12m 内的生物，直至你的下个回合开始，他们的攻击掷骰与豁免检定具有优势；可消耗一次狂暴使用次数（无需动作）获得一次该特性的使用次数（不能超过上限）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [{ key: '模式', label: '施放 / 用狂暴次数补充', type: 'string', default: '施放' }],
    statuses: [st('狂热威仪', { lossOnTurn: 1, onAttackMdf: 1, abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 }, tags: ['增益'] })],
    cast: `
if (String(模式) === "用狂暴次数补充") {
  hint("狂热威仪：消耗一次狂暴使用次数（无需动作）→ 获得一次本特性使用次数（不能超过上限 1 次；请手动调整次数面板）。")
} else {
  resource(caster, "bonusAction", -1)
  if (targets.length === 0) hint("狂热威仪：请选择至多 10 名位于你 12m 内的生物。")
  let count = 0
  for (const t of targets) {
    if (count < 10) {
      count = count + 1
      nextAttackMod(t, { adv: 1, uses: 99, tags: ["狂热威仪"] })
      status(t, "狂热威仪", 1)
      hint("狂热威仪：" + t.name + " 直至你的下个回合开始，攻击掷骰具有优势（已注入攻击优势），豁免检定具有优势（请手动应用；已附加状态近似 +1）。")
    }
  }
}
`
  }),
  extra({
    id: 'official.class.kuang-ye-lang-chao',
    name: '狂野浪潮',
    desc: '狂野魔法动作（进入狂暴时）：投掷 1d8，按狂野魔法：狂野浪潮表触发其中一种效应；所有效应使用体质调整值作为攻击加值和豁免 DC，属性一致加成与造成伤害的属性相同。',
    ring: null,
    target: { mode: 'self' },
    cast: `
const con = Number(caster.mod("体质")) || 0
const d = randInt(1, 8)
hint("狂野浪潮：进入狂暴时投 1d8 = " + d + "，按表格触发对应的一种魔法效应（1 传送 / 2 射线 / 3 武器附魔 / 4 爆破 / 5 阴暗卷须 / 6 魔法反击 / 7-8 由 DM 按表确定）；所有效应使用体质调整值（" + con + "）作为攻击加值与豁免 DC，属性一致加成与造成伤害的属性相同。")
`
  }),
  extra({
    id: 'official.class.kuang-ye-lang-chao-chuan-song',
    name: '狂野浪潮：传送',
    desc: '狂野浪潮（1 附赠动作，12m）：直至狂暴结束，每回合可用 1 附赠动作传送至多 12m 远一个未被占据且可见的空间；进入狂暴时可触发一次。',
    ring: null,
    target: { mode: 'self' },
    cast: `
resource(caster, "bonusAction", -1)
if (ctx.aimPoint) teleportToFree(caster, ctx.aimPoint.x, ctx.aimPoint.y, { noOpportunity: true })
hint("狂野浪潮：传送：消耗 1 附赠动作，传送至多 12m 远一个未被占据且你可见的空间（已按瞄准点传送；若未瞄准请手动移动棋子）；进入狂暴时可免费触发一次，直至狂暴结束每回合可用 1 附赠动作再次传送。")
`
  }),
  extra({
    id: 'official.class.kuang-ye-lang-chao-she-xian',
    name: '狂野浪潮：射线',
    desc: '狂野浪潮（1 附赠动作，6m，30 威力光耀特殊）：从胸前射出一道光芒，对一个 6m 内目标造成 30 威力光耀特殊伤害（物攻，体质），目标体质豁免失败则获得 1 回合目盲；进入狂暴时可触发一次，直至狂暴结束每回合可用 1 附赠动作再次使用。',
    ring: null,
    power: 30,
    elemType: '光耀',
    psType: '特殊',
    target: { mode: 'manual' },
    cast: `
resource(caster, "bonusAction", -1)
if (targets.length === 0) hint("狂野浪潮：射线：请选择 6m 内的一个目标。")
for (const t of targets) {
  damage(t, 30, { type: "光耀", attack: "物攻", def: "特防", upcastBonus: false })
  if (!save(t, "体质").ok) {
    status(t, "目盲", 1)
    hint("狂野浪潮：射线：" + t.name + " 受到 30 威力光耀特殊伤害（物攻，体质），体质豁免失败 → 目盲 1 回合。")
  } else {
    hint("狂野浪潮：射线：" + t.name + " 受到 30 威力光耀特殊伤害（物攻，体质），体质豁免成功，未目盲。")
  }
}
`
  }),
  extra({
    id: 'official.class.kuang-ye-lang-chao-wu-qi-fu-mo',
    name: '狂野浪潮：武器附魔',
    desc: '狂野浪潮：直至狂暴结束，你手中的武器获得轻型和投掷标签，且武器攻击额外造成 30 威力力场特殊伤害（物攻，体质）；进入狂暴时可触发。',
    ring: null,
    power: 30,
    elemType: '力场',
    psType: '特殊',
    target: { mode: 'self' },
    cast: `hint("狂野浪潮：武器附魔：直至狂暴结束，你手中武器获得轻型与投掷标签，且武器攻击额外造成 30 威力力场特殊伤害（物攻，体质调整值 " + (Number(caster.mod("体质")) || 0) + "；请为每次武器攻击追加该附伤）。") `
  }),
  extra({
    id: 'official.class.kuang-ye-lang-chao-bao-po',
    name: '狂野浪潮：爆破',
    desc: '狂野浪潮（1 附赠动作，9m，30 威力力场物理）：在 9m 内可见位置产生半径 1.5m 爆炸，对范围内目标造成 30 威力力场物理伤害；进入狂暴时可触发一次，直至狂暴结束每回合可用 1 附赠动作再次使用。',
    ring: null,
    power: 30,
    elemType: '力场',
    psType: '物理',
    target: { mode: 'manual' },
    cast: `
resource(caster, "bonusAction", -1)
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? { x: targets[0].x, y: targets[0].y } : { x: caster.x, y: caster.y }
hint("狂野浪潮：爆破：在 " + centerPt.x + ", " + centerPt.y + " 产生半径 1.5m 爆炸，请选中范围内所有目标。")
for (const t of targets) {
  damage(t, 30, { type: "力场", def: "物防", noAttackRoll: true, upcastBonus: false })
  hint("狂野浪潮：爆破：" + t.name + " 受到 30 威力力场物理伤害（半径 1.5m 爆炸）。")
}
`
  }),
  extra({
    id: 'official.class.kuang-ye-lang-chao-yin-an-juan-xu',
    name: '狂野浪潮：阴暗卷须',
    desc: '狂野浪潮：你能看到的 6m 内所有生物进行体质豁免，失败受到 60 威力黯蚀物理钝击伤害；你获得 120 威力护盾（黯蚀，体质）；进入狂暴时可触发。',
    ring: null,
    power: 60,
    elemType: '黯蚀',
    psType: '物理',
    target: { mode: 'self' },
    aim: { shape: 'circle', range: 6, side: 'any', centered: true },
    cast: `
shield(caster, 120, { power: true, type: "黯蚀", mod: "体质" })
for (const t of allCreatures()) {
  if (t.code !== caster.code && distance(caster, t) <= 6) {
    if (!save(t, "体质").ok) {
      damage(t, 60, { type: "黯蚀", aspect: "钝击", def: "物防", noAttackRoll: true, upcastBonus: false })
      hint("狂野浪潮：阴暗卷须：" + t.name + " 体质豁免失败 → 受到 60 威力黯蚀物理钝击伤害。")
    } else {
      hint("狂野浪潮：阴暗卷须：" + t.name + " 体质豁免成功，不受伤害。")
    }
  }
}
hint("狂野浪潮：阴暗卷须：你获得 120 威力护盾（黯蚀，体质）；6m 内所有可见生物的体质豁免已结算。")
`
  }),
  extra({
    id: 'official.class.kuang-ye-lang-chao-mo-fa-fan-ji',
    name: '狂野浪潮：魔法反击',
    desc: '狂野浪潮：直至狂暴结束，每当一个生物的攻击掷骰击中你，其受到 30 威力力场物理伤害（无论其身处何方）；一次攻击内的每个多段攻击掷骰都会分别触发一次。',
    ring: null,
    power: 30,
    elemType: '力场',
    psType: '物理',
    target: { mode: 'self' },
    cast: `hint("狂野浪潮：魔法反击：直至狂暴结束，每当一个生物的攻击掷骰击中你，其受到 30 威力力场物理伤害（无论其身处何方；多段攻击的每个攻击掷骰分别触发，已挂在受到伤害后的处理器上）。") `,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (attacker && attacker.code && attacker.code !== caster.code) {
  damage(attacker, 30, { type: "力场", def: "物防", noAttackRoll: true, upcastBonus: false })
  hint("狂野浪潮：魔法反击：" + attacker.name + " 的攻击命中你 → 对其造成 30 威力力场物理伤害。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.shen-xing-zhi-nu',
    name: '神性之怒',
    desc: '狂热者动作：狂暴激活期间，你每个回合的首次攻击额外造成 40 威力神祇属性特殊伤害（物攻，力量）；不因使用攻击动作而继承 -1 伤害修正（仍继承其他加减值与特效）；有多个神祇属性时每次造成该伤害均可选择其一。',
    ring: null,
    power: 40,
    elemType: '无属性',
    psType: '特殊',
    target: { mode: 'self' },
    params: [{ key: '神祇属性', label: '你的神祇属性（自行修改）', type: 'string', default: '光耀' }],
    cast: `hint("神性之怒：狂暴激活期间，你每个回合的首次攻击额外造成 40 威力" + String(神祇属性) + "属性特殊伤害（物攻，力量；不因使用攻击动作继承 -1 伤害修正，仍继承其他加减值与特效；若有多个神祇属性，每次造成该伤害时可任选其一）；请手动为每回合首次攻击追加该附伤。")`
  }),
  extra({
    id: 'official.class.shen-guo',
    name: '神果',
    desc: '狂热者动作（1 附赠动作，自身，每长休 4 颗起阶梯）：每长休获得 4/5/6 颗神果（60/100 级提升），下次长休结束时消失；服用一颗视为给予自身一次 75 威力治疗（任意属性，体质；60 级 90 / 100 级 105）。',
    ring: null,
    power: 75,
    metaExtra: { maxCharge: 4, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '等级', label: '角色等级（60 级 90 / 100 级 105）', type: 'number', default: 1 }],
    cast: `
resource(caster, "bonusAction", -1)
const lv = Number(等级) || 0
const hp = lv >= 100 ? 105 : lv >= 60 ? 90 : 75
const count = lv >= 100 ? 6 : lv >= 60 ? 5 : 4
heal(caster, hp, { power: true, mod: "体质" })
hint("神果：消耗 1 附赠动作服用 1 颗神果 → 视为给予自身一次 " + hp + " 威力治疗（任意属性，体质）；每长休获得 " + count + " 颗神果，下次长休结束时消失。")
`
  }),
  extra({
    id: 'official.class.xu-li-zhong-ji',
    name: '蓄力重击',
    desc: '蓄能重击动作（1 附赠动作或进入激昂时免费，自身，专注 2 回合；60 级 3 回合、100 级 4 回合）：持用同时具有重型与双手词条的武器进入重击蓄力专注；带专注的武器攻击或可随武器改性相的招式可获得等于蓄力回合数的伤害修正（生效后专注自动结束）；60 级额外 +1 优势、可产生冲击波（伤害修正 -2，半径 2m×蓄力回合数内所有目标）；100 级每蓄力 1 回合暴击阈值 -1；100 级激昂中专注时每次受攻击掷骰伤害使强化攻击再 +2（最多 +10）。',
    ring: null,
    target: { mode: 'self' },
    params: [
      { key: '等级', label: '角色等级（60/100 级阶梯）', type: 'number', default: 1 },
      { key: '蓄力回合数', label: '当前已蓄力回合数（0 起）', type: 'number', default: 0 },
      { key: '释放', label: '释放蓄力增益（否则进入蓄力专注）', type: 'bool', default: false },
      { key: '冲击波', label: '60 级起让强化单体攻击产生冲击波', type: 'bool', default: false }
    ],
    cast: `
const lv = Number(等级) || 0
const rounds = Math.max(0, Math.floor(Number(蓄力回合数) || 0))
const maxR = lv >= 100 ? 4 : lv >= 60 ? 3 : 2
if (!释放) {
  concentrate(caster)
  hint("蓄力重击：进入重击蓄力专注（最多维持 " + maxR + " 回合；需持用同时具有重型与双手词条的武器，或进入激昂时免费进入）；蓄力回合数在回合开始时统计，当前 " + rounds + "。")
} else {
  const bonus = rounds
  hint("蓄力重击（释放）：本次武器攻击/蓄力类招式获得伤害修正 +" + bonus + (冲击波 && lv >= 60 ? "，但因冲击波改为伤害修正 -2，并对半径 " + (2 * rounds) + "m 内除你外所有目标造成伤害与追加效应" : "") + (lv >= 60 ? "；自身获得额外 +1 优势" : "") + (lv >= 100 ? "；暴击阈值 -" + bonus : "") + "；本次增幅生效后重击蓄力专注自动结束" + (lv >= 100 ? "（激昂中每受到一次攻击掷骰伤害，本次强化攻击/蓄力招式再 +2 攻击掷骰，最多 +10）" : "") + "。")
  endConcentrate(caster)
}
`
  }),
  extra({
    id: 'official.class.ci-ming-zhi-yuan',
    name: '赐命之源',
    desc: '世界树动作（冷却 1 回合）：狂暴激活期间每回合一次，可用 1 附赠动作或对 6m 内友方（不含自己）即将受到攻击前使用 1 反应，对其进行 40 威力治疗（任意属性，感知；60 级 55、100 级 70）。',
    ring: null,
    power: 40,
    metaExtra: { cooldown: 1 },
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（60 级 55 / 100 级 70）', type: 'number', default: 1 },
      { key: '使用反应', label: '使用 1 反应（不勾=1 附赠动作）', type: 'bool', default: false }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 70 : lv >= 60 ? 55 : 40
if (使用反应) resource(caster, "reaction", -1)
else resource(caster, "bonusAction", -1)
if (targets.length === 0) hint("赐命之源：请选择 6m 内一名友方目标（不含自己）。")
for (const t of targets) {
  heal(t, p, { power: true, mod: "感知" })
  hint("赐命之源（" + (使用反应 ? "反应" : "附赠动作") + "）：狂暴激活期间每回合一次，对 " + t.name + " 进行一次 " + p + " 威力治疗（任意属性，感知）；冷却 1 回合。")
}
`
  }),
  extra({
    id: 'official.class.feng-bao-ling-guang-dong-yuan',
    name: '风暴灵光：冻原',
    desc: '风暴守卫动作（1 附赠动作，自身 3m）：此效应激活时，灵光中你选择的每个生物获得来自你的 50 威力护盾（任意属性，物防，体质；60 级 75、100 级 100），享受与你自身某一种属性的属性一致加成。',
    ring: null,
    power: 50,
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（60 级 75 / 100 级 100）', type: 'number', default: 1 }],
    cast: `
resource(caster, "bonusAction", -1)
const lv = Number(等级) || 0
const p = lv >= 100 ? 100 : lv >= 60 ? 75 : 50
if (targets.length === 0) hint("风暴灵光：冻原：请选择自身 3m 灵光内你选择的所有生物。")
for (const t of targets) {
  shield(t, p, { power: true, mod: "体质" })
  hint("风暴灵光：冻原：" + t.name + " 获得来自你的 " + p + " 威力护盾（任意属性，物防，体质；该护盾享受你自身某一种属性的属性一致加成）。")
}
`
  }),
  extra({
    id: 'official.class.feng-bao-ling-guang-hai-yang',
    name: '风暴灵光：海洋',
    desc: '风暴守卫动作（1 附赠动作，自身 3m）：此效应激活时，可选择灵光内一个你能看到的其他生物，敏捷豁免失败则受到来自你的 100 威力水/电属性（开启灵光时自选）特殊伤害（物攻，体质；60 级 125、100 级 150）。',
    ring: null,
    power: 100,
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（60 级 125 / 100 级 150）', type: 'number', default: 1 },
      { key: '属性', label: '水 / 电', type: 'string', default: '水' }
    ],
    cast: `
resource(caster, "bonusAction", -1)
const lv = Number(等级) || 0
const p = lv >= 100 ? 150 : lv >= 60 ? 125 : 100
const elem = String(属性) === "电" ? "电" : "水"
if (targets.length === 0) hint("风暴灵光：海洋：请选择自身 3m 灵光内一个你能看到的其他生物。")
for (const t of targets) {
  if (!save(t, "敏捷").ok) {
    damage(t, p, { type: elem, def: "特防", attack: "特攻", mod: "体质", noAttackRoll: true, upcastBonus: false })
    hint("风暴灵光：海洋：消耗 1 附赠动作，" + t.name + " 敏捷豁免失败 → 受到来自你的 " + p + " 威力" + elem + "属性特殊伤害（物攻，体质）。")
  } else {
    hint("风暴灵光：海洋：" + t.name + " 敏捷豁免成功，不受伤害。")
  }
}
`
  }),
  extra({
    id: 'official.class.feng-bao-ling-guang-huang-mo',
    name: '风暴灵光：荒漠',
    desc: '风暴守卫动作（1 附赠动作，自身 3m）：此效应激活时，灵光中所有其他生物受到来自你的 40 威力火/地面/岩石属性（开启灵光时自选）特殊伤害（物攻，体质；60 级 50、100 级 60）。',
    ring: null,
    power: 40,
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（60 级 50 / 100 级 60）', type: 'number', default: 1 },
      { key: '属性', label: '火 / 地面 / 岩石', type: 'string', default: '火' }
    ],
    cast: `
resource(caster, "bonusAction", -1)
const lv = Number(等级) || 0
const p = lv >= 100 ? 60 : lv >= 60 ? 50 : 40
const elem = String(属性)
if (targets.length === 0) hint("风暴灵光：荒漠：请选择自身 3m 灵光内所有其他生物。")
for (const t of targets) {
  if (t.code === caster.code) hint("风暴灵光：荒漠：不影响你自己。")
  else {
    damage(t, p, { type: elem, def: "特防", attack: "特攻", mod: "体质", noAttackRoll: true, upcastBonus: false })
    hint("风暴灵光：荒漠：" + t.name + " 受到来自你的 " + p + " 威力" + elem + "属性特殊伤害（物攻，体质）。")
  }
}
`
  })
]
