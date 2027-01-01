/**
 * 防御 / 反击 / 反应拦截：守住。
 * 严格对齐《PMDnD 招式手册 v1.0.1》。
 */
import type { MoveProgram } from '../../ir'
import { makeReactionMove } from '../../factory'

export const REACTION_MOVES: MoveProgram[] = [
  makeReactionMove({
    id: 'official.protect',
    name: '守住',
    description: '2 环（每短休 1 次，所有守住类共用）：以反应进入「守住」状态（回避 +30，双防无法下降），持续至下回合开始。',
    meta: {
      ring: 2,
      power: 0,
      elemType: '一般',
      psType: '特殊',
      costPP: 60,
      maxCharge: 1,
      chargeAt: '每短休',
      chargeGroup: 'protect'
    },
    statuses: [
      {
        name: '守住',
        accumulate: false,
        stack: 1,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: -30,
        lockDefense: true
      }
    ],
    castCode: 'status(caster, "守住", 1)\nlog(caster.name + " 进入了守住状态（回避 +30，双防无法下降）")',
    reactionEvent: 'onAttacked',
    reactionCode: 'if (!target.hasStatus("守住")) { hint("即将受到攻击：如需消耗反应与 1 次/短休使用「守住」，请主动施放（回避 +30，双防无法下降）。") }',
    hint: '所有「守住」类招式（如火焰守护、尖刺防守）共用「每短休 1 次」的使用次数限制。'
  })
]
