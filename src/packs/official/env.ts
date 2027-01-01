/**
 * 天气 / 气候 / 场地：求雨、沙暴、电气场地。
 * 严格对齐《PMDnD 招式手册 v1.0.1》。
 */
import { IR_SCHEMA, type MoveProgram } from '../../ir'
import { makeEnvMove } from '../../factory'

export const ENV_MOVES: MoveProgram[] = [
  {
    schema: IR_SCHEMA,
    id: 'official.rain-dance',
    name: '求雨',
    description: '1 环起（每短休 1 次）：露天/迷宫设为 5 层「下雨」（4 环 10 层），否则设为「光照不足」。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '水',
      psType: '特殊',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { '1': 1, '2': 2, '5': 3 },
      chargeAt: '每短休'
    },
    params: [
      { key: '露天或迷宫', label: '露天环境或不可思议迷宫内', type: 'bool', default: true }
    ],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const layers = ring >= 4 ? 10 : 5',
          'const targetEnv = 露天或迷宫 ? "下雨" : "光照不足"',
          'env.set(targetEnv, layers)',
          'hint("2 环每短休 2 次，5 环每短休 3 次；范围自身 60m（迷宫为整层），持续 1 分钟。")',
          'log(targetEnv + " 已设为 " + layers + " 层")'
        ].join('\n')
      }
    ]
  },
  {
    schema: IR_SCHEMA,
    id: 'official.sandstorm',
    name: '沙暴',
    description: '1 环起（每短休 1 次）：设为 5 层「沙尘暴」及「光照不足」（4 环 10 层），并自带 6~8 层「起风」。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '岩石',
      psType: '特殊',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { '1': 1, '2': 2, '5': 3 },
      chargeAt: '每短休'
    },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const layers = ring >= 4 ? 10 : 5',
          'env.set("沙尘暴", layers)',
          'env.set("光照不足", layers)',
          'hint("沙尘暴自带 6~8 层「起风」（由施法者决定层数与方向）。2 环每短休 2 次，5 环每短休 3 次；范围自身 60m，持续 1 分钟。")',
          'log("沙尘暴与光照不足已设为 " + layers + " 层")'
        ].join('\n')
      }
    ]
  },
  makeEnvMove({
    id: 'official.electric-terrain',
    name: '电气场地',
    description: '2 环起在自身周围 30m 展开 5 层「电气场地」（5 环 10 层），持续 1 分钟。',
    meta: { ring: 2, power: 0, elemType: '电', psType: '特殊', costPP: 60 },
    envName: '电气场地',
    layers: 5,
    layersByRing: { 5: 10 }
  })
]
