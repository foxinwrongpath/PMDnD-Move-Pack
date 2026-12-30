/**
 * 天气 / 气候 / 场地：设定环境层数（高环增加层数）。
 * 移植自主仓库 catalog/commonMoves.ts（id 命名空间 catalog.* → official.*）。
 */
import type { MoveProgram } from '../../ir'
import { makeEnvMove } from '../../factory'

export const ENV_MOVES: MoveProgram[] = [
  makeEnvMove({
    id: 'official.rain-dance',
    name: '求雨',
    description: '将天气「下雨」设为 5 层（高环增加层数）。',
    meta: { ring: 2, power: 0, elemType: '水', psType: '特殊', costPP: 60 },
    envName: '下雨',
    layers: 5,
    layersByRing: { 4: 7, 6: 10 }
  }),
  makeEnvMove({
    id: 'official.sandstorm',
    name: '沙暴',
    description: '将天气「沙尘暴」设为 5 层（高环增加层数）。',
    meta: { ring: 2, power: 0, elemType: '岩石', psType: '特殊', costPP: 60 },
    envName: '沙尘暴',
    layers: 5,
    layersByRing: { 4: 7, 6: 10 }
  }),
  makeEnvMove({
    id: 'official.electric-terrain',
    name: '电气场地',
    description: '将「电气场地」设为 5 层（高环增加层数）。',
    meta: { ring: 2, power: 0, elemType: '电', psType: '特殊', costPP: 60 },
    envName: '电气场地',
    layers: 5,
    layersByRing: { 4: 7, 6: 10 }
  })
]