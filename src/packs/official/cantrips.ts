/**
 * 戏法（0 环）：基础直伤与属性戏法。
 * 移植自主仓库 catalog/commonMoves.ts（id 命名空间 catalog.* → official.*）。
 */
import type { MoveProgram } from '../../ir'
import { makeAttackMove } from '../../factory'

export const CANTRIP_MOVES: MoveProgram[] = [
  makeAttackMove({
    id: 'official.tackle',
    name: '撞击',
    description: '一般属性近战戏法，造成 50 威力物理伤害。',
    meta: { ring: 0, power: 50, elemType: '一般', psType: '物理', costPP: 0 }
  }),
  makeAttackMove({
    id: 'official.ember',
    name: '火花',
    description: '火属性远程戏法，造成 40 威力特殊伤害。',
    meta: { ring: 0, power: 40, elemType: '火', psType: '特殊', costPP: 0 }
  }),
  makeAttackMove({
    id: 'official.water-gun',
    name: '水枪',
    description: '水属性远程戏法，造成 40 威力特殊伤害。',
    meta: { ring: 0, power: 40, elemType: '水', psType: '特殊', costPP: 0 }
  }),
  makeAttackMove({
    id: 'official.gust',
    name: '微风',
    description: '飞行属性远程戏法，即使大失败也会命中。',
    meta: { ring: 0, power: 40, elemType: '飞行', psType: '特殊', costPP: 0 },
    noFumble: true
  }),
  makeAttackMove({
    id: 'official.bug-buzz',
    name: '虫鸣',
    description: '虫属性戏法，即使大失败也会命中。',
    meta: { ring: 0, power: 40, elemType: '虫', psType: '特殊', costPP: 0 },
    noFumble: true
  })
]