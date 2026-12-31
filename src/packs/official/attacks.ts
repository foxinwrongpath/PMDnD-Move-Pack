/**
 * 直伤攻击（1 环及以上）：飞叶快刀、舍身冲撞、龙爪。
 * 严格对齐《PMDnD 招式手册 v1.0.1》。
 */
import { IR_SCHEMA, type MoveProgram } from '../../ir'

export const ATTACK_MOVES: MoveProgram[] = [
  {
    schema: IR_SCHEMA,
    id: 'official.razor-leaf',
    name: '飞叶快刀',
    description: '草属性远程攻击（6m，4 环 12m），攻击具有优势；高环附加流血并按流血层数增伤。',
    meta: { ring: 1, power: 55, elemType: '草', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 115 : ring >= 5 ? 110 : ring >= 4 ? 100 : ring >= 3 ? 90 : ring >= 2 ? 75 : 55',
          'if (ring >= 3) hint("3 环起可使用攻击动作施放飞叶快刀（攻击动作伤害修正 -1）。")',
          'if (ring >= 4) hint("4 环起施法距离改为 12m（受威胁）。")',
          'if (ring >= 6) hint("6 环手册原文写为敏捷豁免且在伤害前结算；请核对是否按体质豁免处理。")',
          'const bleedCap = ring >= 6 ? 10 : 5',
          'for (const t of targets) {',
          '  const curBleed = t.status("流血")',
          '  let sv = null',
          '  if (ring >= 6) {',
          '    sv = save(t, "敏捷", { dis: 1 })',
          '  }',
          '  const dmgOpts = { type: "草", adv: 1, upcastBonus: false }',
          '  if (ring >= 6 && curBleed > 0) dmgOpts.modifier = curBleed * 0.2',
          '  const r = damage(t, p, dmgOpts)',
          '  if (ring >= 2 && r.hit) {',
          '    if (!sv) sv = save(t, "体质", ring >= 5 ? { dis: 1 } : undefined)',
          '    if (!sv.ok) {',
          '      const cur = t.status("流血")',
          '      const add = Math.max(0, Math.min(2, bleedCap - cur))',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '  if (ring >= 6 && r.crit) {',
          '    status(t, "流血", 5)',
          '    log(t.name + " 因飞叶快刀暴击额外获得 5 层流血")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },
  {
    schema: IR_SCHEMA,
    id: 'official.double-edge',
    name: '舍身冲撞',
    description: '2 环起高威力近战撞击，命中后自身承受同一次掷骰的无属性反伤（修正 -4，5 环起 -6）。',
    meta: { ring: 2, power: 150, elemType: '一般', psType: '物理', costPP: 60 },
    params: [
      { key: '优先扣HP', label: '5 环起反伤优先扣除 HP 而非护盾', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 200 : ring >= 5 ? 190 : ring >= 4 ? 175 : ring >= 3 ? 155 : 150',
          'const ratio = clamp(caster.hp / Math.max(1, caster.maxHP), 0, 1)',
          'const lossBonus = ring >= 3 ? Math.min(2, Math.floor((1 - ratio) * 25) * 0.1) : 0',
          'const adv = ring >= 6 && ratio <= 0.25 ? 1 : 0',
          'const recoilBase = ring >= 5 ? -6 : -4',
          'const recoilMod = ring === 3 ? recoilBase + lossBonus : recoilBase',
          'if (ring >= 5 && 优先扣HP) hint("5 环舍身冲撞：本次自身反伤选择优先扣除当前 HP 而非护盾（请确认护盾未抵扣）。")',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "一般", modifier: lossBonus, adv, upcastBonus: false })',
          '  if (r.hit) {',
          '    damage(caster, p, { linked: true, type: "无属性", modifier: recoilMod, upcastBonus: false })',
          '    if (ring >= 6 && caster.hp < 1) {',
          '      resource(caster, "hp", 1 - caster.hp)',
          '      log(caster.name + " 因 6 环舍身冲撞挺住，HP 保留为 1")',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },
  {
    schema: IR_SCHEMA,
    id: 'official.dragon-claw',
    name: '龙爪',
    description: '1 环起龙属性近战攻击（100 威力），按环位提升威力并附加流血、飞行、畏缩与顺劈效果。',
    meta: { ring: 1, power: 100, elemType: '龙', psType: '物理', costPP: 30 },
    params: [
      { key: '顺劈模式', label: '6 环顺劈前方 180°（伤害修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 175 : ring >= 5 ? 165 : ring >= 4 ? 150 : ring >= 3 ? 135 : ring >= 2 ? 110 : 100',
          'if (ring >= 3) hint("3 环起可使用攻击动作施放龙爪（攻击动作伤害修正 -1）。")',
          'if (ring >= 4 && ring < 6) hint("4 环起生成龙翼：本回合可用附赠动作飞行至多 4m。")',
          'if (ring >= 6) hint("6 环龙爪：本回合可用 1 倍移动力消耗进行飞行。")',
          'const mod = ring >= 6 && 顺劈模式 ? -2 : 0',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "龙", modifier: mod, upcastBonus: false })',
          '  if (ring >= 2 && r.hit) {',
          '    if (!save(t, "体质").ok) {',
          '      const cur = t.status("流血")',
          '      const add = Math.max(0, Math.min(2, 5 - cur))',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '  if (ring >= 5 && r.hit) {',
          '    if (!save(t, "感知").ok) status(t, "畏缩", 3)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  }
]
