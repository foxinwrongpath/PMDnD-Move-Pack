/** PMDnD 官方包 · 吟游诗人/吟游诗人学院 & 战士（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra } from '../extras-kit'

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
  })
]
