/** PMDnD 官方包 · 游荡者/游荡者范型 & 游侠/游侠范型（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra } from '../extras-kit'

export const ROGUE_RANGER_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.tou-xi',
    name: '偷袭',
    desc: '游荡者动作（每回合一次，冷却 1 回合）：攻击命中受其他敌方威胁且自身无劣势、或具有优势的生物时，攻击掷骰额外 +2（每 10 级游荡者再 +1）。',
    ring: null,
    metaExtra: { cooldown: 1 },
    target: { mode: 'self' },
    params: [{ key: '游荡者等级', label: '游荡者等级（每 10 级 +1）', type: 'number', default: 1 }],
    cast: `
const lv = Math.max(0, Number(游荡者等级) || 0)
const bonus = 2 + Math.floor(lv / 10)
nextAttackMod(caster, { naturalBonus: bonus, uses: 1 })
hint("偷袭：满足条件（目标受其他敌方威胁且本次攻击无劣势，或本次攻击有优势）时，本次命中攻击掷骰额外 +" + bonus + "（已注入下一次攻击；每回合一次，本回合已消耗）。")
`
  }),
  extra({
    id: 'official.class.jian-ren-feng-bao',
    name: '剑刃风暴',
    desc: '猎人动作（1 动作）：指定一种近战武器普通攻击，对攻击范围内选中的任意数量生物发动该攻击，每个目标独立进行攻击掷骰（需有足够 PP）。',
    ring: null,
    params: [
      { key: '威力', label: '所选近战武器普通攻击威力', type: 'number', default: 50 },
      { key: '属性', label: '武器伤害属性', type: 'string', default: '无属性' },
      { key: '性相', label: '武器伤害性相', type: 'string', default: '挥砍' }
    ],
    cast: `
const p = Math.max(0, Number(威力) || 0)
for (const t of targets) {
  damage(t, p, { type: 属性, aspect: 性相, upcastBonus: false })
}
hint("剑刃风暴：对攻击范围内选中的 " + targets.length + " 个生物分别独立进行所选近战武器普通攻击（每个目标独立攻击掷骰；PP 消耗按对应攻击计算）。")
`
  })
]
