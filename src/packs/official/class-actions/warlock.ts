/** PMDnD 官方包 · 契术师 & 契约宗主（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra } from '../extras-kit'

export const WARLOCK_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.bu-si-tu-teng',
    name: '不死图腾',
    desc: '契术师动作（1 反应，每长休 1 次）：护符结界区域内友方（含自己）即将因攻击 HP 降至不高于 0 时，使其 HP 变为 1 并获得等于最大 HP 的护盾 1 回合；触发后需 1 附赠动作 + 180PP 重新注能或长休。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    vars: [{ key: '不死图腾就绪', label: '护符是否已注能（1/0）', scope: 'caster', initial: 1, lifetime: 'encounter' }],
    cast: `
setVar(caster, "不死图腾就绪", 1)
hint("不死图腾：已重新为护符注能（消耗 1 附赠动作与 180PP；长休自动恢复）。当护符结界区域内友方（含自己）即将因攻击 HP 降到不高于 0 时自动触发。")
`,
    handlers: [
      {
        on: 'onRest',
        code: `setVar(caster, "不死图腾就绪", 1)`
      },
      {
        on: 'onDamageIncoming',
        code: `
if (Number(vars.不死图腾就绪) === 1 && (target.code === caster.code || isAlly(caster, target)) && Number(target.hp) - Number(amount) <= 0) {
  vars.不死图腾就绪 = 0
  hpFloor(1)
  shield(target, Number(target.maxHP) || 0, true)
  hint("不死图腾：" + target.name + " 即将因攻击 HP ≤0 → HP 变为 1 并获得等于其最大 HP 的护盾 1 回合（请确认消耗 1 反应；护符触发后失效，需重新注能）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.yuan-su-zhi-nu',
    name: '元素之怒',
    desc: '神柱巨人动作（冷却 1 回合）：每回合一次，攻击掷骰命中时可对一个目标追加 20 威力特殊伤害（60 级 30、100 级 40），属性每次使用自选，伤害继承该攻击掷骰最终值。',
    ring: null,
    metaExtra: { cooldown: 1 },
    params: [
      { key: '属性', label: '追加伤害属性（宗主属性）', type: 'string', default: '火' },
      { key: '等级', label: '角色等级（60/100 提升威力）', type: 'number', default: 60 }
    ],
    cast: `
const lv = Number(等级) || 0
const p = 20 + (lv >= 100 ? 20 : lv >= 60 ? 10 : 0)
for (const t of targets) {
  damage(t, p, { type: 属性, attack: "魅力", def: "特防", noAttackRoll: true, upcastBonus: false })
  hint("元素之怒：对 " + t.name + " 追加 " + p + " 威力" + 属性 + "属性特殊伤害（魅力；应继承本次攻击掷骰最终值，请 DM 按该攻击骰结果手动核对；每回合一次）。")
}
`
  })
]
