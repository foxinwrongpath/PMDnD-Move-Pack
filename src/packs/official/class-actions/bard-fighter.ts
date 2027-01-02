/** PMDnD 官方包 · 吟游诗人/吟游诗人学院 & 战士（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

export const BARD_FIGHTER_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.bu-qu',
    name: '不屈',
    desc: '战士动作（每短休 1 次）：重掷一次失败的豁免检定，必须采用重掷结果。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '豁免属性', label: '本次豁免所用属性', type: 'string', default: '体质' }],
    cast: `
const first = save(caster, 豁免属性)
if (first.ok) {
  hint("不屈：" + 豁免属性 + "豁免原本成功（" + first.total + "），无需重掷。")
} else {
  const second = save(caster, 豁免属性)
  hint("不屈：原豁免失败（" + first.total + "）→ 重掷结果 " + second.total + "（" + (second.ok ? "成功" : "失败") + "）；必须采用重掷结果（每短休 1 次）。")
}
`
  }),
  extra({
    id: 'official.class.luan-ji-jian-wu',
    name: '乱击剑舞',
    desc: '剑舞学院动作：消耗 1 诗人激励，本回合内近战武器攻击命中时，可对范围内另一个生物复用这次武器攻击（另掷攻击骰，不额外消耗资源；诗人激励加值不生效）。',
    ring: null,
    cast: `hint("乱击剑舞：消耗 1 诗人激励；本回合内你的近战武器攻击命中时，可对攻击范围内另一个生物复用这次武器攻击（视为同一次武器攻击，不额外消耗资源；诗人激励加值不生效；需另掷攻击骰；请手动处理）。")`
  }),
  extra({
    id: 'official.class.dong-zuo-ru-chao',
    name: '动作如潮',
    desc: '战士动作（每短休 1 次）：短时间内突破极限，获得一个额外的动作。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
resource(caster, "action", 1)
hint("动作如潮：消耗每短休 1 次，获得 1 个额外的动作（已为 action 资源 +1）。")
`
  }),
  extra({
    id: 'official.class.xie-tong-wu-bu',
    name: '协同舞步',
    desc: '舞蹈学院动作（1 附赠动作 + 1 诗人激励，触及，专注至多 10 回合）：选定触及内一名友方，其以 1 反应接受并共同保持专注；期间一方主动移动时另一方以相同移动跟随且不消耗移动力，继承借机判定；任一方失去专注或不再互相触及则结束。',
    ring: null,
    target: { mode: 'manual' },
    statuses: [st('协同舞步', { lossOnTurn: 1, tags: ['状态'] })],
    cast: `
concentrate(caster)
status(caster, "协同舞步", 10)
if (targets.length === 0) hint("协同舞步：请选择触及范围内的一名友方（其需用 1 反应接受并一同保持专注）。")
for (const t of targets) {
  if (t.code === caster.code) continue
  status(t, "协同舞步", 10)
  hint("协同舞步：" + t.name + " 需使用 1 个反应接受并保持专注；专注期间你或目标主动移动时，对方跟随相同移动且不消耗移动力并继承借机攻击判定；任意一方失去专注或双方不再互相处于触及范围则该效果结束（最多 10 回合）。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "协同舞步" })
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.fan-mei-huo',
    name: '反魅惑',
    desc: '吟游诗人动作（1 动作，自身，持续至下下回合开始）：开始演出；期间你与身边 6m 内能听到你的友方对抗恍惚/恐慌、迷离/魅惑、困惑/混乱、畏缩/震慑效应的豁免具有优势；陷入失能/沉默或主动终止时结束。',
    ring: null,
    target: { mode: 'manual' },
    statuses: [st('反魅惑·表演', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "反魅惑·表演", 2)
for (const t of targets) {
  if (t.code === caster.code) continue
  if (isAlly(caster, t) && distance(caster, t) <= 6) status(t, "反魅惑·表演", 2)
}
hint("反魅惑：开始持续至你下下回合开始的演出（下一回合无需资源继续）；期间你与 6m 内能听到你的友方对抗恍惚/恐慌、迷离/魅惑、困惑/混乱、畏缩/震慑的豁免具有优势（请 DM 手动应用；陷入失能/沉默或主动终止时结束）。")
`
  }),
  extra({
    id: 'official.class.shi-shi-feng-ge-zhuang-kuo',
    name: '史诗风格：壮阔',
    desc: '构史学院动作/构颂史诗风格：获得该次诗人激励的目标获得来自你的 50 威力护盾（魅力）。',
    ring: null,
    power: 50,
    elemType: '无属性',
    psType: '物理',
    cast: `
if (targets.length === 0) hint("史诗风格：壮阔：请选择获得该次诗人激励的目标。")
for (const t of targets) {
  shield(t, 50, { power: true })
  hint("史诗风格：壮阔：" + t.name + " 获得来自你的 50 威力护盾（魅力；按威力公式已结算）。")
}
`
  }),
  extra({
    id: 'official.class.shi-shi-feng-ge-shen-sheng',
    name: '史诗风格：神圣',
    desc: '构史学院动作/构颂史诗风格：获得该次诗人激励的目标获得来自你的 50 威力治疗（魅力）。',
    ring: null,
    power: 50,
    elemType: '无属性',
    psType: '物理',
    cast: `
if (targets.length === 0) hint("史诗风格：神圣：请选择获得该次诗人激励的目标。")
for (const t of targets) {
  heal(t, 50, { power: true })
  hint("史诗风格：神圣：" + t.name + " 获得来自你的 50 威力治疗（魅力；按威力公式已结算）。")
}
`
  }),
  extra({
    id: 'official.class.hui-qi',
    name: '回气',
    desc: '战士动作（1 附赠动作，每短休 1 次，自身）：给予自己一次威力 100 的治疗（体质；50 级 125、90 级 150）。',
    ring: null,
    power: 100,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '等级', label: '角色等级（50/90 提升治疗威力）', type: 'number', default: 1 }],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 90 ? 150 : lv >= 50 ? 125 : 100
heal(caster, p, { power: true })
hint("回气：消耗 1 附赠动作与每短休 1 次，治疗自身 " + p + " 威力（任意属性，体质）。")
`
  }),
  extra({
    id: 'official.class.shou-yu-jian-wu',
    name: '守御剑舞',
    desc: '剑舞学院动作：消耗 1 诗人激励，使本回合内近战武器攻击命中时攻击掷骰获得诗人激励提升，且直到自己的下一回合开始获得回避 +5。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '诗人激励加值', label: '本次诗人激励骰加值', type: 'number', default: 0 }],
    statuses: [st('守御剑舞·回避', { lossOnTurn: 1, underAttackMdf: -5, tags: ['增益'] })],
    cast: `
const d = Math.max(0, Number(诗人激励加值) || 0)
if (d > 0) nextAttackMod(caster, { naturalBonus: d, uses: 1 })
status(caster, "守御剑舞·回避", 1)
hint("守御剑舞：消耗 1 诗人激励；本回合近战武器命中时攻击掷骰 +" + d + "（已注入下一次攻击），直到你下回合开始回避 +5（已附加 1 回合状态）。")
`
  }),
  extra({
    id: 'official.class.zhan-dou-ji-li',
    name: '战斗激励',
    desc: '勇气学院动作（1 附赠动作，每长休 3 充能，12m）：指定 12m 内能听见你声音的非自身生物获得强度 1 的战斗激励（50 级 2/100 级 3）：攻击 +1d8（技术/豁免 +1d6）或升级骰；且 3 回合内下一次攻击原始掷骰至少为 10（50 级命中减值无效，100 级暴击阈值 -1）。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    params: [{ key: '等级', label: '角色等级（50/100 提升强度与骰子）', type: 'number', default: 1 }],
    cast: `
const lv = Number(等级) || 0
const die = lv >= 100 ? "1d12" : lv >= 50 ? "1d10" : "1d8"
const skDie = lv >= 100 ? "1d10" : lv >= 50 ? "1d8" : "1d6"
if (targets.length === 0) hint("战斗激励：请选择 12m 内能听见你声音的一名其他生物。")
for (const t of targets) {
  if (t.code === caster.code) continue
  const val = Number(dice(die)) || 0
  hint("战斗激励：" + t.name + " 获得强度 " + (lv >= 100 ? 3 : lv >= 50 ? 2 : 1) + " 的战斗激励（攻击掷骰 +" + die + " = " + val + "，或技术/豁免 +" + skDie + "；请手动选用）；3 回合内下一次攻击原始掷骰至少为 10" + (lv >= 50 ? "且命中减值无效" : "") + (lv >= 100 ? "、暴击阈值 -1" : "") + "（即使激励已消耗）。")
}
`
  }),
  extra({
    id: 'official.class.rao-shen-zhi-ci',
    name: '扰神之词',
    desc: '雄辩学院动作（1 反应 + 1 诗人激励，12m）：指定 12m 内即将迫使另一目标豁免的生物，掷诗人激励骰（豁免数值），使本次豁免 DC 减少该值，且该生物下一次豁免检定数值减少该值。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '激励骰', label: '诗人激励骰（如 1d6 / 1d8）', type: 'string', default: '1d6' }],
    cast: `
const v = Number(dice(激励骰)) || 0
if (targets.length === 0) hint("扰神之词：请选择 12m 内即将令他人豁免的生物。")
for (const t of targets) {
  hint("扰神之词：掷 " + 激励骰 + " = " + v + " → 本次豁免 DC -" + v + "；" + t.name + " 下一次豁免检定数值 -" + v + "（请手动调整；视为诗人激励类加成）。")
}
`
  }),
  extra({
    id: 'official.class.tui-ji-jian-wu',
    name: '推击剑舞',
    desc: '剑舞学院动作：消耗 1 诗人激励，本回合近战武器攻击命中时攻击掷骰获得该激励提升，并将目标沿远离你的方向推离至多 3m；之后可消耗等量移动力移动到目标触及内任一未占据位置，不招致借机攻击。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '诗人激励加值', label: '本次诗人激励骰加值', type: 'number', default: 0 }],
    cast: `
const d = Math.max(0, Number(诗人激励加值) || 0)
if (d > 0) nextAttackMod(caster, { naturalBonus: d, uses: 1 })
if (targets.length === 0) hint("推击剑舞：请选择被近战武器攻击命中的目标（或仅记录激励加值）。")
for (const t of targets) {
  push(t, 3)
  hint("推击剑舞：消耗 1 诗人激励；本回合近战武器命中 " + t.name + " 时攻击掷骰 +" + d + "（已注入），并将 " + t.name + " 沿远离你的方向推离至多 3m；之后可消耗等量移动力移动到目标触及内未占据位置（不招致借机攻击）。")
}
`
  }),
  extra({
    id: 'official.class.gou-song-shi-shi-chong-neng',
    name: '构颂史诗充能',
    desc: '构史学院动作（每长休 1 充能，上限 = 魅力调整值至少 1）：使用诗人激励时可附加史诗风格（投 d20 决定）；只有成功赋予风格效果才消耗次数。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    cast: `
const cha = Math.max(1, Number(caster.mod("魅力")) || 0)
const d = randInt(1, 20)
hint("构颂史诗充能：每长休获得 " + cha + " 点（上限同 = 魅力调整值至少 1）；使用诗人激励时可投 d20 = " + d + " 决定附加的史诗风格；仅成功赋予风格时才消耗次数。")
`
  }),
  extra({
    id: 'official.class.ji-li-guang-huan',
    name: '激励光环',
    desc: '迷惑学院动作（1 附赠动作 + 1 诗人激励充能，自身周围 3m，3 回合）：范围内我方（含自己）效应强度 +1（100 级 +2，诗人激励类加成）；开启时范围内友方获得 40 威力护盾（60 级 50 / 100 级 60，任意属性，魅力）直到长休；持盾者被攻击时若护盾未耗尽，攻击者感知豁免（魅力 DC）失败则被魅惑 1 回合；60 级起回合开始给范围内其他友方诗人激励（强度 -1）；100 级光环半径 6m；60 级起范围内敌方效应强度与所有豁免 -1（100 级 -2）。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '等级', label: '角色等级（60/100 级强化）', type: 'number', default: 1 }],
    statuses: [
      st('激励光环·干扰', {
        lossOnTurn: 1,
        abilitySaveMdf: { 力量: -1, 敏捷: -1, 体质: -1, 智力: -1, 感知: -1, 魅力: -1 },
        tags: ['负面']
      })
    ],
    aim: { shape: 'circle', range: 3, side: 'enemy', centered: true },
    cast: `
resource(caster, "bonusAction", -1)
const lv = Number(等级) || 0
const rad = lv >= 100 ? 6 : 3
const aura = lv >= 100 ? 2 : 1
const sp = lv >= 100 ? 60 : lv >= 60 ? 50 : 40
zone.create({ name: "激励光环", radius: rad, center: { x: caster.x, y: caster.y }, rounds: 3, maxPerOwner: 1 })
for (const a of allies(caster)) {
  if (distance(caster, a) <= rad) {
    attrMod(a, "效应强度", aura)
    shield(a, sp, { power: true, mod: "魅力" })
    hint("激励光环：" + a.name + " 获得 " + sp + " 威力护盾（任意属性，魅力，直到长休），并在此期间效应强度 +" + aura + "（诗人激励类加成）。")
  }
}
if (lv >= 60) {
  for (const e of enemies(caster)) {
    if (distance(caster, e) <= rad) {
      const pen = lv >= 100 ? 2 : 1
      attrMod(e, "效应强度", -pen)
      status(e, "激励光环·干扰", 1)
      hint("激励光环（60 级）：范围内敌方 " + e.name + " 效应强度 -" + pen + "，所有豁免检定 -" + pen + "（已附加干扰状态 -1 与效应强度 -" + pen + "；100 级请按 -2 应用）。")
    }
  }
}
remind("激励光环（3 回合）", "自身周围 " + rad + "m 激励光环持续 3 回合：范围内我方效应强度 +" + aura + "（含自己，诗人激励类加成）；60 级起范围内敌方效应强度与所有豁免 -" + (lv >= 100 ? 2 : 1) + "。持盾者被攻击且护盾未耗尽时，攻击者感知豁免（你的魅力 DC）失败被魅惑 1 回合。光环到期请移除对应修正。" + (lv >= 60 ? "60 级起每回合开始给予光环内其他友方 1 次强度为当前诗人激励强度 -1 的诗人激励。" : ""), { turns: 3, unit: "round", targets: [caster] })
hint("激励光环：消耗 1 附赠动作与 1 诗人激励充能，开启 " + rad + "m 光环（3 回合）；范围内友方（含自己）效应强度 +" + aura + "，并给予 " + sp + " 威力护盾（魅力）直到长休；持盾者被攻击时若护盾在攻击开始前未耗尽，攻击者攻击后感知豁免（你的魅力 DC）失败则被魅惑 1 回合。")
`
  }),
  extra({
    id: 'official.class.tong-yu-mo-fa-ming-ling-shu',
    name: '统御魔法：命令术',
    desc: '迷惑学院动作（1 附赠动作，每短休 1 次）：施放命令术（不能临时升环、不消耗 PP）；若目标已被你或队友魅惑，则该次命令术其豁免直接失败。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'manual' },
    params: [
      { key: '命令', label: '过来 / 放下 / 走开 / 趴下 / 立定', type: 'string', default: '趴下' },
      { key: '目标已魅惑', label: '目标已被你或队友魅惑（豁免直接失败）', type: 'bool', default: false }
    ],
    cast: `
resource(caster, "bonusAction", -1)
const cmd = String(命令)
if (targets.length === 0) hint("统御魔法：命令术：请选择施法距离内一个你能看见的生物。")
for (const t of targets) {
  if (目标已魅惑 || !save(t, "感知").ok) {
    if (cmd === "趴下") {
      status(t, "倒地", 1)
      hint("统御魔法：命令术：" + t.name + (目标已魅惑 ? " 已被魅惑，豁免直接失败" : " 感知豁免失败") + " → 趴下倒地并结束其回合。")
    } else {
      hint("统御魔法：命令术：" + t.name + (目标已魅惑 ? " 已被魅惑，豁免直接失败" : " 感知豁免失败") + " → 必须在其接下来一回合服从「" + cmd + "」（过来/放下/走开/趴下/立定，具体效果见原文；若无法完成则法术终止）。")
    }
  } else {
    hint("统御魔法：命令术：" + t.name + " 感知豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.shi-ren-ji-li',
    name: '诗人激励',
    desc: '吟游诗人动作（1 附赠动作，12m，每长休 3 充能起阶梯）：消耗 1 诗人激励充能，指定 12m 内一个能听到你声音的生物（不能是自己），使其获得诗人激励：攻击掷骰 +1d4 或技术检定/豁免 +1d6（每短休/长休未使用则消失）；50 级强度 2（+1d6/+1d8，4 充能）、80 级 5 充能、100 级强度 3（+1d8/+1d10）、120 级 6 充能。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（50/80/100/120 级阶梯）', type: 'number', default: 1 },
      { key: '类型', label: '攻击 / 检定或豁免', type: 'string', default: '攻击' }
    ],
    cast: `
resource(caster, "bonusAction", -1)
const lv = Number(等级) || 0
const str = lv >= 100 ? 3 : lv >= 50 ? 2 : 1
const atkDie = str === 3 ? 8 : str === 2 ? 6 : 4
const chkDie = str === 3 ? 10 : str === 2 ? 8 : 6
const charges = lv >= 120 ? 6 : lv >= 80 ? 5 : lv >= 50 ? 4 : 3
if (targets.length === 0) hint("诗人激励：请选择 12m 内一个能听到你声音的生物（不能指定你自己）。")
for (const t of targets) {
  if (t.code === caster.code) {
    hint("诗人激励：不能指定你自身为诗人激励目标。")
  } else if (String(类型) === "攻击") {
    const v = randInt(1, atkDie)
    nextAttackMod(t, { naturalBonus: v, uses: 1, tags: ["诗人激励"] })
    hint("诗人激励：消耗 1 附赠动作与 1 充能，" + t.name + " 获得强度 " + str + " 的诗人激励：下一次攻击掷骰 +1d" + atkDie + "（本次掷出 " + v + "，已注入下一次攻击）；每长休 " + charges + " 充能。")
  } else {
    hint("诗人激励：消耗 1 附赠动作与 1 充能，" + t.name + " 获得强度 " + str + " 的诗人激励：下一次技术检定或豁免检定 +1d" + chkDie + "（须在掷骰结果宣布前决定使用；每长休 " + charges + " 充能）。")
  }
}
`
  }),
  extra({
    id: 'official.class.yu-chu-jing-ren',
    name: '语出惊人',
    desc: '逸闻学院动作（1 反应 + 1 诗人激励充能，或 1 附赠动作 + 1 充能，12m）：对 12m 内将要进行攻击/技术/豁免检定的生物施加反向诗人激励（-1d4 攻击或 -1d6 检定/豁免；50 级强度 2 为 -1d6/-1d8，100 级强度 3 为 -1d8/-1d10）；目标最多持有一个反向激励（可与正向共存）；目标无法听见你时无效。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '使用附赠动作', label: '使用 1 附赠动作（不勾=1 反应）', type: 'bool', default: false },
      { key: '检定或豁免', label: '作用于检定或豁免（不勾=攻击掷骰）', type: 'bool', default: false },
      { key: '等级', label: '角色等级（50/100 级强度阶梯）', type: 'number', default: 1 }
    ],
    statuses: [
      st('语出惊人·检定', { lossOnTurn: 1, abilitySaveMdf: { 力量: -1, 敏捷: -1, 体质: -1, 智力: -1, 感知: -1, 魅力: -1 }, abilityCheckMdf: { 力量: -1, 敏捷: -1, 体质: -1, 智力: -1, 感知: -1, 魅力: -1 }, tags: ['负面'] })
    ],
    cast: `
const lv = Number(等级) || 0
const str = lv >= 100 ? 3 : lv >= 50 ? 2 : 1
const atkDie = str === 3 ? 8 : str === 2 ? 6 : 4
const chkDie = str === 3 ? 10 : str === 2 ? 8 : 6
const actLabel = 使用附赠动作 ? "附赠动作" : "反应"
if (使用附赠动作) resource(caster, "bonusAction", -1)
else resource(caster, "reaction", -1)
if (targets.length === 0) hint("语出惊人：请选择 12m 内一个能听见你的生物。")
for (const t of targets) {
  if (!检定或豁免) {
    const v = randInt(1, atkDie)
    nextAttackMod(t, { naturalBonus: -v, uses: 1, tags: ["语出惊人"] })
    hint("语出惊人：消耗 1 " + actLabel + "与 1 诗人激励充能，" + t.name + " 本次/下一次攻击掷骰获得反向激励 -1d" + atkDie + "（本次掷出 -" + v + "，已注入）；目标最多持有一个反向激励；无法听见你时无效。")
  } else {
    status(t, "语出惊人·检定", 1)
    hint("语出惊人：消耗 1 " + actLabel + "与 1 诗人激励充能，" + t.name + " 本次/下一次技术检定或豁免检定获得反向激励 -1d" + chkDie + "（已附加状态近似所有检定/豁免 -1 层劣势，请手动应用骰值）。")
  }
}
`
  }),
  extra({
    id: 'official.class.gu-wu-zhi-yi',
    name: '鼓舞之移',
    desc: '舞蹈学院动作（1 反应 + 1 诗人激励）：当一名你可见的敌人位于你触及范围内结束其回合时，以反应移动至多等于你移动力一半的距离；位于你 6m 内的一名盟友（由你选择）也可用反应移动至多其移动力一半的距离；两种移动均不引发借机攻击且不消耗移动力。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '你的移动力', label: '你当前最大移动力（米）', type: 'number', default: 30 }],
    cast: `
resource(caster, "reaction", -1)
const myMov = Math.max(0, Number(你的移动力) || Number(caster.maxMov()) || 0)
const half = Math.floor(myMov / 2)
setNoOpportunity(caster, true)
hint("鼓舞之移：消耗 1 反应与 1 诗人激励，" + caster.name + " 可移动至多 " + half + "m（其移动力 " + myMov + " 的一半，不引发借机攻击且不消耗移动力）；6m 内一名盟友可由你选择并以其反应移动其移动力的一半。")
for (const t of targets) {
  if (t.code === caster.code) hint("鼓舞之移：盟友须为自身以外、位于你 6m 内的生物。")
  else {
    resource(t, "reaction", -1)
    setNoOpportunity(t, true)
    const halfAlly = Math.floor((Number(t.maxMov()) || 0) / 2)
    hint("鼓舞之移：盟友 " + t.name + " 消耗 1 反应，可移动至多 " + halfAlly + "m（其移动力的一半，不引发借机攻击且不消耗移动力）。")
  }
}
`
  })
]
