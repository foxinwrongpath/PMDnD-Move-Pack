/**
 * 直伤攻击（1 环及以上）：暴击阈值、反伤、按环位升环威力等变体。
 * 移植自主仓库 catalog/commonMoves.ts（id 命名空间 catalog.* → official.*）。
 */
import type { MoveProgram } from '../../ir'
import { makeAttackMove } from '../../factory'

export const ATTACK_MOVES: MoveProgram[] = [
  makeAttackMove({
    id: 'official.razor-leaf',
    name: '飞叶快刀',
    description: '草属性攻击，暴击阈值提高（19–20 暴击）。',
    meta: { ring: 1, power: 55, elemType: '草', psType: '物理', costPP: 30 },
    critThreshold: 19
  }),
  makeAttackMove({
    id: 'official.double-edge',
    name: '舍身冲撞',
    description: '高威力撞击，命中后自身承受同一次掷骰的反伤（修正 -4）。',
    meta: { ring: 3, power: 155, elemType: '一般', psType: '物理', costPP: 90 },
    recoil: { amount: 155, type: '一般', modifier: -4 }
  }),
  makeAttackMove({
    id: 'official.dragon-claw',
    name: '龙爪',
    description: '龙属性近战攻击，按环位提升威力。',
    meta: { ring: 1, power: 85, elemType: '龙', psType: '物理', costPP: 30 },
    powerByRing: { 2: 110, 3: 135, 4: 150, 5: 165, 6: 175 }
  })
]