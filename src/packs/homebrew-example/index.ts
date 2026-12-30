/**
 * 房规 / 团内示例包：演示一个招式的完整 IR 写法——
 * 参数（处理器顶层变量）、变量（vars）、自定义函数（functions）、自定义状态（statuses）与回合事件。
 *
 * 建自己的团包：复制本目录 → 改 PACK_META（packName / fileName / idPrefix，如 hb.mygroup）→ 写招式。
 */
import { IR_SCHEMA, type MoveProgram } from '../../ir'
import type { PackMeta } from '../../pack-types'

export const PACK_META: PackMeta = {
  packName: '房规示例包',
  packVersion: '0.1.0',
  description: '展示房规/团内招式写法：参数、变量、自定义函数、自定义状态与回合事件。',
  fileName: 'homebrew-example',
  idPrefix: 'hb'
}

export const PROGRAMS: MoveProgram[] = [
  {
    schema: IR_SCHEMA,
    id: 'hb.demo.charged-slam',
    name: '蓄力重击',
    description:
      '房规示例：自身回合开始叠加蓄力（至多 3 层），施放时消耗全部蓄力打出递增威力的格斗攻击，命中施加「重压」（移动力 -2m，持续 1 回合）。',
    meta: { ring: 2, power: 70, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [{ key: '每层威力', label: '每层威力加成', type: 'number', default: 20 }],
    vars: [
      { key: '蓄力', label: '蓄力层数', scope: 'caster', initial: 0, min: 0, max: 3, lifetime: 'encounter' }
    ],
    target: { mode: 'manual' },
    statuses: [
      {
        name: '重压',
        accumulate: false,
        stack: 1,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        movMdf: -2
      }
    ],
    functions: [
      {
        name: '总威力',
        params: ['base', 'layers', 'perLayer'],
        code: 'return base + layers * perLayer'
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const layers = vars.蓄力',
          'if (layers <= 0) hint("蓄力不足，本次只有基础威力（回合开始会 +1 层）")',
          'for (const t of targets) {',
          '  const p = 总威力(power, layers, 每层威力)',
          '  const r = damage(t, p, { type: "格斗" })',
          '  if (r.hit && layers > 0) status(t, "重压", 1)',
          '}',
          'vars.蓄力 = 0'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: 'if (vars.蓄力 < 3) {\n  vars.蓄力 = vars.蓄力 + 1\n  log("蓄力 +1（当前 " + vars.蓄力 + " 层）")\n}'
      }
    ]
  }
]