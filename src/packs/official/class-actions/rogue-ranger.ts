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
  })
]
