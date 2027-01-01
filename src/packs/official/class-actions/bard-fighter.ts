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
  })
]
