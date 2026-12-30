/**
 * 防御 / 反击 / 反应拦截：以反应事件（onAttacked 等）被动触发的招式。
 * 移植自主仓库 catalog/commonMoves.ts（id 命名空间 catalog.* → official.*）。
 */
import type { MoveProgram } from '../../ir'
import { makeReactionMove } from '../../factory'

export const REACTION_MOVES: MoveProgram[] = [
  makeReactionMove({
    id: 'official.protect',
    name: '守住',
    description: '每短休 1 次：开启守势，即将受到攻击时消耗守势并取消本次攻击。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30, maxCharge: 1, chargeAt: '每短休' },
    vars: [{ key: '守势', scope: 'caster', initial: 0, min: 0, max: 1, lifetime: 'round' }],
    castCode: 'vars.守势 = 1\nlog(caster.name + " 摆出了守住姿态")',
    reactionEvent: 'onAttacked',
    reactionCode: 'if (vars.守势 > 0) { vars.守势 = 0; preventDamage() }'
  })
]