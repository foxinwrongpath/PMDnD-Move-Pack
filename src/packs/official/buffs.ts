/**
 * 强化 / 治疗 / 护盾：龙之舞、剑舞、健美、铁壁、冥想、自我再生。
 * 严格对齐《PMDnD 招式手册 v1.0.1》。
 */
import { IR_SCHEMA, type MoveProgram } from '../../ir'

export const BUFF_MOVES: MoveProgram[] = [
  {
    schema: IR_SCHEMA,
    id: 'official.dragon-dance',
    name: '龙之舞',
    description: '1 环起（每短休 1 次）：耗 1m 移动力，物攻 +35（4 环 +45）、移动力 +2m（4 环 +4m），首暴 +5；3 环起下次攻击优势。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '龙',
      psType: '物理',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { '1': 1, '2': 2, '5': 3 },
      chargeAt: '每短休'
    },
    params: [],
    vars: [
      { key: '下次攻击优势', scope: 'caster', initial: 0, min: 0, max: 1, lifetime: 'encounter' },
      { key: '首暴加值', scope: 'caster', initial: 0, min: 0, max: 1, lifetime: 'encounter' },
      { key: '首暴疾走', scope: 'caster', initial: 0, min: 0, max: 1, lifetime: 'encounter' }
    ],
    target: { mode: 'self' },
    statuses: [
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
      },
      {
        name: '龙舞狂步',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        movMdf: 4
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("剧情效果：进行舞蹈表演时表演检定获得优势。2 环每短休 2 次，5 环每短休 3 次；6 环可用附赠动作施放。")',
          'resource(caster, "mov", -1)',
          'levelMod(caster, "物攻", ring >= 4 ? 45 : 35)',
          'if (ring >= 4) {',
          '  removeStatus(caster, "龙舞疾步")',
          '  status(caster, "龙舞狂步", 10)',
          '} else {',
          '  status(caster, "龙舞疾步", 10)',
          '}',
          'vars.首暴加值 = 1',
          'if (ring >= 3) vars.下次攻击优势 = 1',
          'if (ring >= 6) vars.首暴疾走 = 1',
          'remind("龙之舞增益", "1 分钟内第一个暴击的攻击掷骰额外 +5" + (ring >= 6 ? "，并获得疾走效果。" : "。"), { turns: 10, unit: "round" })'
        ].join('\n')
      },
      {
        on: 'onBeforeAttack',
        code: 'if (vars.下次攻击优势 > 0) { vars.下次攻击优势 = 0; attackAdv(1); log("龙之舞（3 环起）：本次攻击获得优势") }'
      },
      {
        on: 'onDealtCrit',
        code: [
          'if (vars.首暴加值 > 0) {',
          '  vars.首暴加值 = 0',
          '  hint("龙之舞：本次暴击的攻击掷骰额外 +5（请确认结算）。")',
          '}',
          'if (vars.首暴疾走 > 0) {',
          '  vars.首暴疾走 = 0',
          '  hint("龙之舞（6 环）：本次暴击触发疾走效果。")',
          '}'
        ].join('\n')
      }
    ]
  },
  {
    schema: IR_SCHEMA,
    id: 'official.swords-dance',
    name: '剑舞',
    description: '1 环起（每短休 1 次）：耗 1m 移动力，物攻 +45（3 环 +55，5 环 +65），下次攻击命中减值无效。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '一般',
      psType: '物理',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { '1': 1, '2': 2, '4': 3 },
      chargeAt: '每短休'
    },
    params: [],
    vars: [
      { key: '免劣势', scope: 'caster', initial: 0, min: 0, max: 1, lifetime: 'encounter' },
      { key: '剑舞增伤', scope: 'caster', initial: 0, min: 0, max: 1, lifetime: 'encounter' },
      { key: '剑舞优势', scope: 'caster', initial: 0, min: 0, max: 1, lifetime: 'encounter' }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("2 环每短休 2 次，4 环每短休 3 次；增益持续至下下回合开始。")',
          'resource(caster, "mov", -1)',
          'levelMod(caster, "物攻", ring >= 5 ? 65 : ring >= 3 ? 55 : 45)',
          'vars.免劣势 = 1',
          'if (ring >= 3) vars.剑舞增伤 = 1',
          'if (ring >= 6) vars.剑舞优势 = 1',
          'remind("剑舞增益", "至下下回合开始前：第一次攻击命中减值无效" + (ring >= 3 ? "、伤害修正 +0.5" : "") + (ring >= 6 ? "、获得优势" : "") + "。", { turns: 2, unit: "turn" })'
        ].join('\n')
      },
      {
        on: 'onBeforeAttack',
        code: [
          'if (vars.免劣势 > 0) {',
          '  vars.免劣势 = 0',
          '  ignoreDis()',
          '  log("剑舞：本次攻击命中减值无效")',
          '}',
          'if (vars.剑舞增伤 > 0) {',
          '  vars.剑舞增伤 = 0',
          '  hint("剑舞（3 环起）：本次攻击伤害修正 +0.5。")',
          '}',
          'if (vars.剑舞优势 > 0) {',
          '  vars.剑舞优势 = 0',
          '  attackAdv(1)',
          '  log("剑舞（6 环）：本次攻击获得优势")',
          '}'
        ].join('\n')
      }
    ]
  },
  {
    schema: IR_SCHEMA,
    id: 'official.bulk-up',
    name: '健美',
    description: '1 环起（每短休 1 次）：先抵消物攻/物防弱化（至多 20，3 环 40），再各 +35（4 环 +45）。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '格斗',
      psType: '物理',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { '1': 1, '2': 2, '5': 3 },
      chargeAt: '每短休'
    },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      {
        name: '健美护体',
        accumulate: false,
        stack: 3,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        lockDefense: true
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("剧情效果：威吓或表演检定获得优势。2 环每短休 2 次，5 环每短休 3 次。")',
          'const recoverCap = ring >= 3 ? 40 : 20',
          'const boost = ring >= 4 ? 45 : 35',
          'for (const t of targets) {',
          '  for (const stat of ["物攻", "物防"]) {',
          '    const lv = levelOf(t, stat)',
          '    if (lv < 0) levelMod(t, stat, Math.min(recoverCap, -lv))',
          '    levelMod(t, stat, boost)',
          '  }',
          '  if (ring >= 6) {',
          '    status(t, "健美护体", 3)',
          '    hint("6 环健美：3 回合内物攻与物防无法被其他生物降低。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },
  {
    schema: IR_SCHEMA,
    id: 'official.iron-defense',
    name: '铁壁',
    description: '1 环起（每短休 1 次）：物防 +45（3 环 +55，5 环 +65），并获得种族等级层「刚毅」。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '钢',
      psType: '物理',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { '1': 1, '2': 2, '4': 3 },
      chargeAt: '每短休'
    },
    params: [
      { key: '种族等级', label: '获取本招式的种族等级', type: 'number', default: 1 }
    ],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      {
        name: '铁壁回避',
        accumulate: false,
        stack: 1,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: -10
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("2 环每短休 2 次，4 环每短休 3 次。")',
          'const boost = ring >= 5 ? 65 : ring >= 3 ? 55 : 45',
          'const fortify = ring >= 6 ? Math.floor(Math.max(0, 种族等级) * 2) : Math.max(0, 种族等级)',
          'for (const t of targets) {',
          '  levelMod(t, "物防", boost)',
          '  if (fortify > 0) {',
          '    removeStatus(t, "刚毅")',
          '    status(t, "刚毅", fortify)',
          '    remind("铁壁刚毅", "刚毅持续 " + (ring >= 6 ? "1 分钟（10 轮）" : "3 回合") + "，多次使用仅刷新时间不叠加。", { turns: ring >= 6 ? 10 : 3, unit: "round" })',
          '  }',
          '  if (ring >= 3) status(t, "铁壁回避", 1)',
          '}'
        ].join('\n')
      }
    ]
  },
  {
    schema: IR_SCHEMA,
    id: 'official.calm-mind',
    name: '冥想',
    description: '1 环起（每短休 1 次）：特攻特防 +35（4 环 +45）并移除困惑/畏缩/恍惚各 10 层；3 环起可选专注模式。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '超能力',
      psType: '特殊',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { '1': 1, '2': 2, '5': 3 },
      chargeAt: '每短休'
    },
    params: [
      { key: '专注模式', label: '3 环起使用专注蓄力模式', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("2 环每短休 2 次，5 环每短休 3 次。")',
          'for (const t of targets) {',
          '  if (ring >= 3 && 专注模式) {',
          '    concentrate(t)',
          '    const formula = ring >= 6 ? "40 + 20×回合数" : ring >= 4 ? "40 + 10×回合数" : "30 + 10×回合数"',
          '    hint("冥想专注模式：期间不可行动/移动/视听，力敏豁免自动失败，智感豁免优势" + (ring >= 6 ? "，专注豁免优势" : "") + "。主动结束时特攻/特防 +" + formula + "，并各移除 10+回合数 层困惑/畏缩/恍惚/迷离。")',
          '    remind("冥想专注", "主动或超时结束时结算增益（公式：" + formula + "）；被打断则无增益。", { turns: 10, unit: "turn" })',
          '  } else {',
          '    const boost = ring >= 4 ? 45 : 35',
          '    levelMod(t, "特攻", boost)',
          '    levelMod(t, "特防", boost)',
          '    for (const st of ["困惑", "畏缩", "恍惚"]) {',
          '      const cur = t.status(st)',
          '      if (cur > 0 && cur <= 10) {',
          '        removeStatus(t, st)',
          '      } else if (cur > 10) {',
          '        hint(t.name + " 的「" + st + "」当前 " + cur + " 层，请手动减少 10 层。")',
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
    id: 'official.recover',
    name: '自我再生',
    description: '1 环起回复自身 HP（100 威力起），按环位提升威力并支持低血增疗与细胞再生。',
    meta: { ring: 1, power: 100, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [
      { key: '细胞再生', label: '3 环起启用细胞再生（修正 -2，获持续再生）', type: 'bool', default: false },
      { key: '额外投入', label: '4 环起耗 1 附赠动作或 6m 移动力（修正 +0.5）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      {
        name: '细胞再生',
        accumulate: false,
        stack: 2,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 175 : ring >= 5 ? 165 : ring >= 4 ? 150 : ring >= 3 ? 135 : ring >= 2 ? 110 : 100',
          'for (const t of targets) {',
          '  const ratio = t.hp / Math.max(1, t.maxHP)',
          '  let mod = 0',
          '  if (ring >= 5 && ratio <= 0.5) mod += 0.5',
          '  else if (ring >= 2 && ratio <= 0.25) mod += 0.5',
          '  if (ring >= 4 && 额外投入) mod += 0.5',
          '  if (ring >= 3 && 细胞再生) mod -= 2',
          '  heal(t, p, { power: true, modifier: mod })',
          '  if (ring >= 3 && 细胞再生) {',
          '    const turns = ring >= 6 ? 3 : 2',
          '    status(t, "细胞再生", turns)',
          '    remind("细胞再生", "每回合开始（结算负面状态前）自疗 " + p + " 威力（体质，特防，修正 -4），共触发 " + turns + " 次。", { turns, unit: "turn" })',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  }
]
