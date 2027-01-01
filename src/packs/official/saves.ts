/**
 * 伤害 + 豁免 / 状态 / 位移：毒液、电击、惊吓、念力、喷射火焰、十万伏特、冰冻光束、地震。
 * 严格对齐《PMDnD 招式手册 v1.0.1》。
 */
import { IR_SCHEMA, type MoveProgram } from '../../ir'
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
  {
    schema: IR_SCHEMA,
    id: 'official.flamethrower',
    name: '喷射火焰',
    description: '2 环起前方 1m 宽 12m 远火线：敏捷豁免失败受伤并灼伤，成功伤害修正 -2 且不灼伤。',
    meta: { ring: 2, power: 95, elemType: '火', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    aim: { shape: 'line', range: 12, width: 1, side: 'enemy' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 150 : ring >= 5 ? 140 : ring >= 4 ? 120 : ring >= 3 ? 115 : 95',
          'hint("喷射火焰范围：前方 1m 宽、12m 远线形区域（自身受威胁）。")',
          'for (const t of targets) {',
          '  const burnBefore = t.status("灼伤")',
          '  const sv = save(t, "敏捷")',
          '  const bonus = ring >= 3 ? burnBefore * 0.1 : 0',
          '  const mod = sv.ok ? -2 + bonus : bonus',
          '  const r = damage(t, p, { type: "火", modifier: mod, upcastBonus: false })',
          '  if (r.hit && !sv.ok) {',
          '    if (ring >= 6) {',
          '      if (!save(t, "体质").ok) {',
          '        if (t.hasStatus("严重灼伤")) {',
          '          hint(t.name + " 已处于严重灼伤：对其周围 3m 内其他敌方触发一次严重灼伤伤害，并附加 5 层灼伤。")',
          '        } else {',
          '          const cur = t.status("灼伤")',
          '          hint(t.name + " 立即触发一次灼伤伤害（不减层数），该次灼伤伤害修正 +" + (cur * 0.3).toFixed(1) + "。")',
          '        }',
          '        status(t, "灼伤", 2)',
          '      } else {',
          '        status(t, "灼伤", 3)',
          '      }',
          '    } else if (ring >= 5) {',
          '      status(t, "灼伤", 3)',
          '      if (!save(t, "体质").ok) status(t, "灼伤", 2)',
          '    } else if (ring >= 4) {',
          '      status(t, "灼伤", 3)',
          '    } else {',
          '      status(t, "灼伤", 2)',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },
  {
    schema: IR_SCHEMA,
    id: 'official.thunderbolt',
    name: '十万伏特',
    description: '2 环起电属性单体强击并溅射周围目标（2 环 1.5m，3 环起 3m 且不伤友方）。',
    meta: { ring: 2, power: 105, elemType: '电', psType: '特殊', costPP: 60 },
    params: [
      { key: '目标为溅射', label: '所选目标为周围溅射单位（需敏捷豁免）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 150 : ring >= 5 ? 140 : ring >= 4 ? 125 : ring >= 3 ? 115 : 105',
          'hint(ring >= 3 ? "溅射范围 3m 且不伤害友方；请对周围单位单独勾选「目标为溅射」结算。" : "溅射范围 1.5m（包括其余单位）；请对周围单位单独勾选「目标为溅射」结算。")',
          'for (const t of targets) {',
          '  const paraBefore = t.status("麻痹")',
          '  const bonus = ring >= 4 ? paraBefore * 0.1 : 0',
          '  let splashSaved = false',
          '  if (目标为溅射) {',
          '    const svDex = save(t, "敏捷")',
          '    if (svDex.ok) {',
          '      if (ring >= 6) {',
          '        splashSaved = true',
          '      } else {',
          '        log(t.name + " 敏捷豁免成功，躲开十万伏特溅射")',
          '        continue',
          '      }',
          '    }',
          '  }',
          '  const mod = splashSaved ? -2 + bonus : bonus',
          '  const r = damage(t, p, { type: "电", modifier: mod, upcastBonus: false })',
          '  if (ring >= 3 && r.hit && !splashSaved) {',
          '    if (!save(t, "体质").ok) {',
          '      const add = ring >= 5 && paraBefore > 0 ? 5 : 2',
          '      const after = status(t, "麻痹", add)',
          '      if (ring >= 6 && after < 20) {',
          '        const paraDC = after + 15',
          '        const svPara = save(t, "体质", { dc: paraDC })',
          '        if (!svPara.ok) {',
          '          removeStatus(t, "麻痹")',
          '          status(t, "完全麻痹", 1)',
          '          log(t.name + " 未通过 DC " + paraDC + " 体质豁免，麻痹转为完全麻痹")',
          '        }',
          '      }',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },
  {
    schema: IR_SCHEMA,
    id: 'official.ice-beam',
    name: '冰冻光束',
    description: '2 环起前方 1m 宽 12m 远寒光：敏捷豁免失败受伤并冻伤，成功伤害修正 -2 且不冻伤。',
    meta: { ring: 2, power: 95, elemType: '冰', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    aim: { shape: 'line', range: 12, width: 1, side: 'enemy' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 150 : ring >= 5 ? 140 : ring >= 4 ? 120 : ring >= 3 ? 115 : 95',
          'hint("冰冻光束范围：前方 1m 宽、12m 远线形区域（自身受威胁）。")',
          'for (const t of targets) {',
          '  const frostBefore = t.status("冻伤")',
          '  const sv = save(t, "敏捷")',
          '  const bonus = ring >= 3 ? frostBefore * 0.1 : 0',
          '  const mod = sv.ok ? -2 + bonus : bonus',
          '  const r = damage(t, p, { type: "冰", modifier: mod, upcastBonus: false })',
          '  if (r.hit && !sv.ok) {',
          '    if (ring >= 6) {',
          '      if (!save(t, "体质").ok) {',
          '        if (t.hasStatus("严重冻伤")) {',
          '          hint(t.name + " 已处于严重冻伤：对其周围 3m 内其他敌方触发一次严重冻伤伤害，并附加 5 层冻伤。")',
          '        } else {',
          '          const cur = t.status("冻伤")',
          '          hint(t.name + " 立即触发一次冻伤伤害（不减层数），该次冻伤伤害修正 +" + (cur * 0.3).toFixed(1) + "。")',
          '        }',
          '        status(t, "冻伤", 2)',
          '      } else {',
          '        status(t, "冻伤", 3)',
          '      }',
          '    } else if (ring >= 5) {',
          '      status(t, "冻伤", 3)',
          '      if (!save(t, "体质").ok) status(t, "冻伤", 2)',
          '    } else if (ring >= 4) {',
          '      status(t, "冻伤", 3)',
          '    } else {',
          '      status(t, "冻伤", 2)',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },
  {
    schema: IR_SCHEMA,
    id: 'official.earthquake',
    name: '地震',
    description: '4 环起自身 12m 地面范围震荡：敏捷豁免失败受伤并倒地，成功伤害修正 -2 且不倒地。',
    meta: { ring: 4, power: 140, elemType: '地面', psType: '物理', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'inRange', side: 'any', range: 12 },
    aim: { shape: 'circle', range: 12, centered: true, side: 'any' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 170 : ring >= 5 ? 155 : 140',
          'const grassPenalty = env.get("青草场地") > 0 ? -2 : 0',
          'const aftermathTurns = ring >= 6 ? 5 : 2',
          'hint("地震不受「受威胁」影响；高空生物免疫；近地生物伤害修正 -2 且敏捷豁免优势；地下目标与建筑/障碍物伤害修正 +2。")',
          'if (ring < 6) hint("可进行施法属性技术检定以划分不受影响的连续扇形安全区。")',
          'remind("地震余波", ring >= 6 ? "12m 范围内持续 5 回合地震余波（困难地形），余波内开始回合者需敏捷豁免否则倒地。" : "12m 范围内持续 2 回合地震余波（困难地形）。", { turns: aftermathTurns, unit: "round" })',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const sv = save(t, "敏捷")',
          '  const mod = (sv.ok ? -2 : 0) + grassPenalty',
          '  const r = damage(t, p, { type: "地面", modifier: mod, upcastBonus: false })',
          '  if (r.hit && !sv.ok) {',
          '    log(t.name + " 敏捷豁免失败，陷入倒地状态")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  }
]
