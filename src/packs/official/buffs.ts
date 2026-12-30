/**
 * 强化 / 治疗 / 护盾：能力变化等级、固定属性修正、回复与自定义状态。
 * 移植自主仓库 catalog/commonMoves.ts（id 命名空间 catalog.* → official.*）。
 */
import type { MoveProgram } from '../../ir'
import { makeBuffMove } from '../../factory'

export const BUFF_MOVES: MoveProgram[] = [
  makeBuffMove({
    id: 'official.dragon-dance',
    name: '龙之舞',
    description: '每短休 2 次：物攻 +35，获得 10 轮移动力 +2m 状态，并让下一次攻击获得优势。',
    meta: { ring: 2, power: 0, elemType: '龙', psType: '物理', costPP: 0, maxCharge: 2, chargeAt: '每短休' },
    attrMods: [{ stat: '物攻', delta: 35 }],
    statuses: [{ name: '龙舞疾步', stacks: 10 }],
    customStatuses: [
      {
        name: '龙舞疾步',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        movMdf: 2
      }
    ],
    vars: [{ key: '下次攻击优势', scope: 'caster', initial: 0, min: 0, max: 1, lifetime: 'encounter' }],
    extraInitCode: 'vars.下次攻击优势 = 1',
    extraHandlers: [
      {
        on: 'onBeforeAttack',
        code: 'if (vars.下次攻击优势 > 0) { vars.下次攻击优势 = 0; attackAdv(1); log("龙之舞：本次攻击获得优势") }'
      }
    ],
    hint: '剧情效果：进行舞蹈表演时，表演检定获得优势；如使用附赠动作请手动扣除。'
  }),
  makeBuffMove({
    id: 'official.swords-dance',
    name: '剑舞',
    description: '大幅提升自身物攻能力变化等级（+35）。',
    meta: { ring: 2, power: 0, elemType: '一般', psType: '物理', costPP: 60 },
    levelMods: [{ stat: '物攻', delta: 35 }]
  }),
  makeBuffMove({
    id: 'official.bulk-up',
    name: '健美',
    description: '提升自身物攻与物防能力变化等级（各 +20）。',
    meta: { ring: 1, power: 0, elemType: '格斗', psType: '物理', costPP: 30 },
    levelMods: [
      { stat: '物攻', delta: 20 },
      { stat: '物防', delta: 20 }
    ]
  }),
  makeBuffMove({
    id: 'official.iron-defense',
    name: '铁壁',
    description: '大幅提升自身物防能力变化等级（+35）。',
    meta: { ring: 2, power: 0, elemType: '钢', psType: '物理', costPP: 60 },
    levelMods: [{ stat: '物防', delta: 35 }]
  }),
  makeBuffMove({
    id: 'official.calm-mind',
    name: '冥想',
    description: '提升自身特攻与特防能力变化等级（各 +20）。',
    meta: { ring: 1, power: 0, elemType: '超能力', psType: '特殊', costPP: 30 },
    levelMods: [
      { stat: '特攻', delta: 20 },
      { stat: '特防', delta: 20 }
    ]
  }),
  makeBuffMove({
    id: 'official.recover',
    name: '自我再生',
    description: '回复自身 HP（按威力公式结算）。',
    meta: { ring: 2, power: 80, elemType: '一般', psType: '特殊', costPP: 60 },
    heal: 80,
    healPower: true
  })
]