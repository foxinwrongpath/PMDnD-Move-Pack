/**
 * 伤害 + 豁免 / 状态 / 位移：豁免成败改变伤害、施加状态或击退。
 * 移植自主仓库 catalog/commonMoves.ts（id 命名空间 catalog.* → official.*）。
 */
import type { MoveProgram } from '../../ir'
import { makeSaveMove } from '../../factory'

export const SAVE_MOVES: MoveProgram[] = [
  makeSaveMove({
    id: 'official.poison-liquid',
    name: '毒液',
    description: '毒属性远程戏法，体质豁免失败施加 2 层中毒。',
    meta: { ring: 0, power: 20, elemType: '毒', psType: '特殊', costPP: 0 },
    save: { skill: '体质', onFailStatus: { name: '中毒', stacks: 2 } }
  }),
  makeSaveMove({
    id: 'official.thundershock',
    name: '电击',
    description: '电属性远程戏法，体质豁免失败施加 2 层麻痹。',
    meta: { ring: 0, power: 20, elemType: '电', psType: '特殊', costPP: 0 },
    save: { skill: '体质', onFailStatus: { name: '麻痹', stacks: 2 } }
  }),
  makeSaveMove({
    id: 'official.astonish',
    name: '惊吓',
    description: '幽灵属性戏法，感知豁免成功则伤害修正 -2。',
    meta: { ring: 0, power: 50, elemType: '幽灵', psType: '特殊', costPP: 0 },
    save: { skill: '感知', beforeDamage: true, onSuccessModifier: -2 }
  }),
  makeSaveMove({
    id: 'official.confusion',
    name: '念力',
    description: '超能力属性戏法，智力豁免成功则伤害修正 -2。',
    meta: { ring: 0, power: 50, elemType: '超能力', psType: '特殊', costPP: 0 },
    save: { skill: '智力', beforeDamage: true, onSuccessModifier: -2 }
  }),
  makeSaveMove({
    id: 'official.flamethrower',
    name: '喷射火焰',
    description: '火属性特殊攻击，体质豁免失败施加灼伤。',
    meta: { ring: 2, power: 90, elemType: '火', psType: '特殊', costPP: 60 },
    powerByRing: { 3: 110, 4: 120, 5: 130, 6: 140 },
    save: { skill: '体质', onFailStatus: { name: '灼伤', stacks: 2 } }
  }),
  makeSaveMove({
    id: 'official.thunderbolt',
    name: '十万伏特',
    description: '电属性特殊攻击，体质豁免失败施加麻痹。',
    meta: { ring: 2, power: 90, elemType: '电', psType: '特殊', costPP: 60 },
    powerByRing: { 3: 110, 4: 120, 5: 130, 6: 140 },
    save: { skill: '体质', onFailStatus: { name: '麻痹', stacks: 2 } }
  }),
  makeSaveMove({
    id: 'official.ice-beam',
    name: '冰冻光束',
    description: '冰属性特殊攻击，体质豁免失败施加冻伤。',
    meta: { ring: 2, power: 90, elemType: '冰', psType: '特殊', costPP: 60 },
    powerByRing: { 3: 110, 4: 120, 5: 130, 6: 140 },
    save: { skill: '体质', onFailStatus: { name: '冻伤', stacks: 2 } }
  }),
  makeSaveMove({
    id: 'official.earthquake',
    name: '地震',
    description: '地面属性范围攻击（周围 3m 敌方），力量豁免失败击退 1m。',
    meta: { ring: 3, power: 100, elemType: '地面', psType: '物理', costPP: 90 },
    target: { mode: 'inRange', side: 'enemy', range: 3 },
    save: { skill: '力量', beforeDamage: true, onSuccessModifier: -2, push: 1 }
  })
]