/**
 * 第五世代批次 16（20 招）：冰冻伏特 / 冰冻伏特：攻击 / 冰封世界 / 冰息 / 冰柱坠击 / 击落 /
 * 力量平分 / 单纯光束 / 古老之歌 / 同步干扰 / 回声 / 圣剑 / 圣剑：普通攻击 / 大声咆哮 /
 * 奇妙空间 / 山岚摔 / 巴投 / 广域防守 / 延后 / 快速防守。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_16: MoveProgram[] = [
  // 冰冻伏特
  {
    schema: IR_SCHEMA,
    id: 'official.bing-dong-fu-te',
    name: '冰冻伏特',
    description:
      '3 环（1 附赠动作 + 每环位 15 PP，专注至多 2 回合）：获得「寒电蓄力」1 回合；专注中且无寒电蓄力时可用「冰冻伏特：攻击」并结束专注；4 环起专注开始时获 130（6 环 175）威力冰/体质护盾，专注结束时消失；护盾存在时对本法术专注豁免具有优势。',
    meta: { ring: 3, power: 130, elemType: '冰', costPP: 45 },
    params: [],
    vars: [{ key: '护盾值', label: '本次冰冻伏特护盾威力', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'self' },
    statuses: [
      { name: '寒电蓄力', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'status(caster, "寒电蓄力", 1)',
          'if (ring >= 4) {',
          '  const sp = ring >= 6 ? 175 : 130',
          '  shield(caster, sp, true)',
          '  vars.护盾值 = sp',
          '  hint("冰冻伏特：给予自身 " + sp + " 威力护盾（冰，体质），专注结束时消失；护盾存在时你对本招式的专注豁免具有优势（包括一次攻击击破护盾时的那次豁免）。")',
          '} else {',
          '  vars.护盾值 = 0',
          '}',
          'hint("冰冻伏特：1 附赠动作 + 每环位 15 PP，专注至多 2 回合；已获得 1 回合「寒电蓄力」。当你专注且不具有寒电蓄力时，可使用对应环位的「冰冻伏特：攻击」（同施法关键属性）并结束专注。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  const sp = Number(vars.护盾值) || 0',
          '  if (sp > 0) {',
          '    removeShield(caster, sp)',
          '    vars.护盾值 = 0',
          '    hint("冰冻伏特专注结束：已移除对应护盾。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 冰冻伏特：攻击
  {
    schema: IR_SCHEMA,
    id: 'official.bing-dong-fu-te-gong-ji',
    name: '冰冻伏特：攻击',
    description:
      '3 环（1 动作，6m）：90→120 冰物理钝击 + 70→120 电物理钝击（升环各 +10，4 环起两部分相同）；消耗等量移动力移动至目标身旁且不招致借机攻击；不受受威胁状态影响；受到伤害目标体质豁免失败获 5 层寒冷与 5 层麻痹（5 环 10+10，且豁免成功也得 5+5）。',
    meta: { ring: 3, power: 90, elemType: '冰', psType: '物理', costPP: 45 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const pIce = 90 + 10 * (ring - 3)',
          'const pEle = ring >= 4 ? 100 + 10 * (ring - 4) : 70',
          'for (const t of targets) {',
          '  const a = damage(t, pIce, { type: "冰", aspect: "钝击", ignoreMissPenalty: true, upcastBonus: false })',
          '  const b = damage(t, pEle, { type: "电", aspect: "钝击", ignoreMissPenalty: true, upcastBonus: false })',
          '  if (a.hit || b.hit) {',
          '    const fail = !save(t, "体质").ok',
          '    const layers = fail ? (ring >= 5 ? 10 : 5) : (ring >= 5 ? 5 : 0)',
          '    if (layers > 0) {',
          '      status(t, "寒冷", layers)',
          '      status(t, "麻痹", layers)',
          '    }',
          '  }',
          '}',
          'hint("冰冻伏特：攻击时消耗等量移动力移动至目标身旁（不触发目标的借机攻击）；本招式不受受威胁状态影响；若目标为 5 环以下且体质豁免成功，则不获得寒冷/麻痹。")'
        ].join('\n')
      }
    ]
  },

  // 冰封世界
  {
    schema: IR_SCHEMA,
    id: 'official.bing-feng-shi-jie',
    name: '冰封世界',
    description:
      '3 环 80→110 冰特殊（自身周围 3m，体质豁免失败受伤并移动力 -2m 1 回合，成功修正 -2 且不减速）：制造半径 60m 天气「冰封世界」2 层（最多 10 层，每轮开始 -1 层）；可选保持专注至多 10 回合，期间每回合可用 1 附赠动作（不耗 PP）再制造 1 层；4 环起范围内生物每回合开始 +1 层寒冷；5 环起专注期间不衰减；6 环改 +floor(层数/2) 至少 1 层，敌方 ≥10 层再获寒冷需体质豁免失败进入冻结。',
    meta: { ring: 3, power: 80, elemType: '冰', psType: '特殊', costPP: 90 },
    params: [{ key: '保持专注', label: '施放前选择保持专注（至多 10 回合；期间每回合可用 1 附赠动作再制造 1 层冰封世界）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '冰封寒滞', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 80, 90, 100, 110][ring] ?? 80',
          'if (保持专注) {',
          '  concentrate(caster)',
          '  hint("冰封世界：专注至多 10 回合；专注期间每回合可用 1 附赠动作（不消耗 PP）向周围再散发寒气制造 1 层冰封世界，也可常规施放本招式。")',
          '}',
          'env.set("冰封世界", 2)',
          'for (const t of targets) {',
          '  const sv = save(t, "体质")',
          '  damage(t, p, { type: "冰", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(t, "冰封寒滞", 1)',
          '}',
          'hint("冰封世界：半径 60m 天气「冰封世界」2 层（最多 10 层，每轮开始时 -1 层；迷宫房间内范围为整个房间）；范围内获得等层数气温下降且寒冷不自然衰减；4 环起范围内所有生物（含你和队友）每回合开始 +1 层寒冷；5 环起专注期间层数不自然衰减；6 环起每回合开始改为获得 floor(层数/2) 至少 1 层寒冷，且敌方回合开始已有 ≥10 层寒冷时再获寒冷需体质豁免失败进入冻结（寒冷仍按叠加上限处理）。")'
        ].join('\n')
      }
    ]
  },

  // 冰息
  {
    schema: IR_SCHEMA,
    id: 'official.bing-xi',
    name: '冰息',
    description:
      '1 环 60→110 冰特殊（面前 3m 锥状，2 环 4m、4 环 5m）：敏捷豁免失败受伤、成功修正 -2；3 环起受伤目标额外体质豁免失败 +3 层寒冷（6 环 5 层）；5 环起暴击则目标后续体质豁免劣势且成功也 +2 层寒冷；6 环可改为不造成伤害的寒流模式（体质豁免 -2 劣势失败 10 层寒冷并追加寒冷转冻结豁免 DC=层数+15）。',
    meta: { ring: 1, power: 60, elemType: '冰', psType: '特殊', costPP: 30 },
    params: [{ key: '寒流模式', label: '6 环：不造成伤害，改为强化寒冷（体质豁免 -2 劣势，失败 10 层寒冷并追加寒冷转冻结豁免）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 60, 70, 80, 90, 100, 110][ring] ?? 60',
          'hint("冰息：面前 " + (ring >= 4 ? "5m" : ring >= 2 ? "4m" : "3m") + " 锥状范围内所有目标（请选中范围内目标）。")',
          'if (ring >= 6 && 寒流模式) {',
          '  for (const t of targets) {',
          '    const sv = save(t, "体质", { dis: 2 })',
          '    if (!sv.ok) {',
          '      status(t, "寒冷", 10)',
          '      if (!save(t, "体质", { dc: 25 }).ok) hint(t.name + "：寒冷转化为冻结的体质豁免（DC=寒冷层数+15=25）失败 → 进入冻结状态（请手动处理；层数不足 20 时寒冷全部消失）。")',
          '    }',
          '  }',
          '  hint("冰息（6 环寒流模式）：不造成伤害；目标体质豁免具有 -2 劣势，失败获得 10 层寒冷（叠加一般上限 10 层），并追加一次寒冷转冻结的体质豁免（DC=层数+15）。")',
          '} else {',
          '  for (const t of targets) {',
          '    const sv = save(t, "敏捷")',
          '    const r = damage(t, p, { type: "冰", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '    if (!sv.ok && ring >= 3) {',
          '      if (!save(t, "体质").ok) status(t, "寒冷", ring >= 6 ? 5 : 3)',
          '    }',
          '    if (ring >= 5 && r.crit) hint(t.name + "：本招式产生暴击 → 其接下来的体质豁免具有劣势，且即使通过也获得 2 层寒冷（请手动追加）。")',
          '  }',
          '  hint("冰息：手册注明本招式攻击具有 +2 优势（豁免类招式，请由 DM 裁定为攻击方有利；全自动结算按标准豁免进行）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 冰柱坠击
  {
    schema: IR_SCHEMA,
    id: 'official.bing-zhu-zhui-ji',
    name: '冰柱坠击',
    description:
      '3 环 120→160 冰物理穿刺（3m）：感知豁免失败 +3 层畏缩（5 环 5 层），对畏缩目标伤害修正 +0.5；4 环起额外体质豁免失败 +2 层流血（上限 10）；6 环力量施法：额外力量豁免失败钉地（倒地 + 1 分钟束缚）；6 环敏捷施法：改为四根冰柱各 -6 修正，流程结束各一次感知/敏捷豁免叠 3 层/次。',
    meta: { ring: 3, power: 120, elemType: '冰', psType: '物理', costPP: 90 },
    params: [{ key: '施法属性', label: '6 环：选择施法属性——「力量」钉地 / 「敏捷」四根冰柱', type: 'string', default: '力量' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 120, 135, 145, 160][ring] ?? 120',
          'const four = ring >= 6 && String(施法属性) === "敏捷"',
          'for (const t of targets) {',
          '  if (four) {',
          '    let hits = 0',
          '    for (let i = 0; i < 4; i++) {',
          '      const r = damage(t, p, { type: "冰", aspect: "穿刺", modifier: -6, upcastBonus: false })',
          '      if (r.hit) hits++',
          '    }',
          '    if (hits > 0) {',
          '      if (!save(t, "感知").ok) status(t, "畏缩", 3 * hits)',
          '      if (!save(t, "敏捷").ok) status(t, "流血", Math.min(10, 3 * hits))',
          '    }',
          '    hint("冰柱坠击（6 环敏捷分支）：四根冰柱投向同一目标、分别投掷攻击掷骰（每根伤害修正 -6）；体质与感知豁免在攻击流程结束时各进行一次——感知失败则每次冰柱伤害各 +3 层畏缩，敏捷失败则每次冰柱伤害各 +3 层流血（流血上限 10，请手动核对）。")',
          '  } else {',
          '    const mod = t.hasStatus("畏缩") ? 0.5 : 0',
          '    damage(t, p, { type: "冰", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '    if (!save(t, "感知").ok) status(t, "畏缩", ring >= 5 ? 5 : 3)',
          '    if (ring >= 4 && !save(t, "体质").ok) status(t, "流血", 2)',
          '    if (ring >= 6 &&!four && String(施法属性) !== "敏捷" && !save(t, "力量").ok) {',
          '      status(t, "倒地", 1)',
          '      status(t, "束缚", 10)',
          '      hint(t.name + "：被冰锥钉在地上——倒地 + 束缚 1 分钟；束缚期间力量技术检定与力量豁免具有劣势；被束缚者每回合开始可力量豁免解除束缚（不解除倒地），队友可用协助动作进行力量对抗（对抗施法者施法关键属性检定）或让其再豁免一次。")',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 击落
  {
    schema: IR_SCHEMA,
    id: 'official.ji-luo',
    name: '击落',
    description:
      '1 环 105→215 岩石物理钝击（12m 受威胁）：敏捷豁免失败受伤并将高空飞行目标击落（坠落伤害 + 倒地并立即结算落地场地效果），成功不击落；2 环起漂浮/近地飞行也会被击落；3 环浮空目标豁免劣势且不受高地减益；4 环高空（≥3m）目标伤害修正 +1；5 环坠落 ≥3m 目标体质豁免失败昏迷 1 回合；6 环豁免成功也受伤（修正 -2）但不会被击落，失败时即使不在高空也倒地。',
    meta: { ring: 1, power: 105, elemType: '岩石', psType: '物理', costPP: 30 },
    params: [
      { key: '飞行状态', label: '目标飞行状态：无 / 漂浮 / 近地 / 高空（离地≥3m）', type: 'string', default: '无' },
      { key: '因他方效应浮空', label: '目标因非自身效应浮空（如心灵遥控）时不会被击落', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 105, 135, 170, 190, 200, 215][ring] ?? 105',
          'const state = String(飞行状态)',
          'const high = state === "高空"',
          'const low = state === "漂浮" || state === "近地"',
          'const canKnock = (high || (ring >= 2 && low)) && !因他方效应浮空',
          'for (const t of targets) {',
          '  const svOpts = {}',
          '  if (ring >= 3 && (high || low)) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  const mod = (ring >= 4 && high ? 1 : 0) + (sv.ok && ring >= 6 ? -2 : 0)',
          '  damage(t, p, { type: "岩石", aspect: "钝击", noAttackRoll: true, modifier: mod, ignoreMissPenalty: ring >= 3 && (high || low), upcastBonus: false })',
          '  if (sv.ok && ring < 6) continue',
          '  if (canKnock && !(ring >= 6 && sv.ok)) {',
          '    if (high) {',
          '      const h = Math.max(3, Number(t.elevation) || 3)',
          '      fallDamage(t, h)',
          '      if (ring >= 5 && h >= 3 && !save(t, "体质").ok) status(t, "昏迷", 1)',
          '      hint(t.name + "：被击落至地面（约 " + h + "m），请手动移动至落点并立即结算落地位置的场地效果（如燃烧地表等）。")',
          '    } else {',
          '      status(t, "倒地", 1)',
          '      hint(t.name + "：被击落至地面并陷入倒地（2 环起适用于漂浮/近地飞行），请立即结算落地位置的场地效果。")',
          '    }',
          '  } else if (ring >= 6 && !sv.ok && !high && !low) {',
          '    status(t, "倒地", 1)',
          '  }',
          '}',
          'hint("击落：12m 内（受威胁状态）单体目标；3 环起对浮空目标不受高地减益影响（高地为增益时照常获得）。")'
        ].join('\n')
      }
    ]
  },

  // 力量平分
  {
    schema: IR_SCHEMA,
    id: 'official.li-liang-ping-fen',
    name: '力量平分',
    description:
      '2 环（12m）：选择物攻或特攻，将你与目标该项能力变化等级求和后平分（向下取整，若不是 5 的倍数则各自朝自身基准调整到 5 的倍数）；非自愿目标可魅力豁免成功则平分失败；升环每环 DC +1。',
    meta: { ring: 2, power: 0, elemType: '超能力', costPP: 60 },
    params: [{ key: '能力', label: '选择「物攻」或「特攻」', type: 'string', default: '物攻' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const stat = String(能力) === "特攻" ? "特攻" : "物攻"',
          'for (const t of targets) {',
          '  if (t.code !== caster.code && !isAlly(caster, t)) {',
          '    if (save(t, "魅力").ok) { hint(t.name + " 魅力豁免成功：力量平分失败（升环每环 DC +1）。"); continue }',
          '  }',
          '  const a = levelOf(caster, stat)',
          '  const b = levelOf(t, stat)',
          '  const sum = a + b',
          '  const avg = Math.floor(sum / 2)',
          '  const v = Math.floor(avg / 5) * 5',
          '  levelMod(caster, stat, v - a)',
          '  levelMod(t, stat, v - b)',
          '  hint("力量平分（" + stat + "）：你 " + a + "、目标 " + b + "，合计 " + sum + "，平分并向下取整为 " + avg + "；已统一按 5 的倍数取 " + v + "（若某一方应朝自身基准调整到其他 5 的倍数，请手动修正该方的等级）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 单纯光束
  {
    schema: IR_SCHEMA,
    id: 'official.dan-chun-guang-shu',
    name: '单纯光束',
    description:
      '2 环（12m）：魅力豁免失败获得「单纯」状态 1 分钟；期间目标每次受到能力变化等级的直接上升或下降时，幅度（绝对值）增加 10。',
    meta: { ring: 2, power: 0, elemType: '一般', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '单纯', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code !== caster.code && !isAlly(caster, t)) {',
          '    if (save(t, "魅力").ok) { hint(t.name + " 魅力豁免成功：不受单纯光束影响。"); continue }',
          '  }',
          '  status(t, "单纯", 10)',
          '  hint(t.name + " 获得「单纯」状态 1 分钟：期间每次受到能力变化等级的直接上升或下降时，上升与下降的幅度（绝对值）均增加 10（请手动在每次能力变化时额外多施加 10 层）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 古老之歌
  {
    schema: IR_SCHEMA,
    id: 'official.gu-lao-zhi-ge',
    name: '古老之歌',
    description:
      '1 环 70→150 超能力特殊（自身周围 3m 所有敌方）：感知豁免失败受伤并 +3 层瞌睡，成功修正 -2 且无瞌睡；2 环起驱散范围内友方（含自己）的瞌睡/困惑/畏缩/恍惚/迷离各 5 层（4 环 10 层，可改为将 5 种持续状态转化为 10 层累积状态）；3 环起失败 5 层、成功也 +2 层瞌睡；5 环起失败目标额外感知豁免失败则被魅惑 2 回合；6 环魅惑目标再次命中转为 2 回合特殊魅惑（原地跳舞等）。',
    meta: { ring: 1, power: 70, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 115, 125, 140, 150][ring] ?? 70',
          'hint("古老之歌：自身周围 3m 内所有生物（敌方受影响，队友享驱散；请选中范围内目标，含友方）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (isAlly(caster, t)) {',
          '    if (ring >= 2) {',
          '      const cap = ring >= 4 ? 10 : 5',
          '      for (const s of ["瞌睡", "困惑", "畏缩", "恍惚", "迷离"]) {',
          '        if (t.hasStatus(s)) removeStatus(t, s, cap)',
          '      }',
          '    }',
          '    continue',
          '  }',
          '  const sv = save(t, "感知")',
          '  if (sv.ok) {',
          '    damage(t, p, { type: "超能力", noAttackRoll: true, modifier: -2, upcastBonus: false })',
          '    if (ring >= 3) status(t, "瞌睡", 2)',
          '  } else {',
          '    damage(t, p, { type: "超能力", noAttackRoll: true, upcastBonus: false })',
          '    status(t, "瞌睡", ring >= 3 ? 5 : 3)',
          '    if (ring >= 5 && !save(t, "感知").ok) {',
          '      status(t, "魅惑", 2)',
          '      hint(t.name + "：被魅惑 2 回合（可在自己回合开始时感知豁免成功使其自然结束）；6 环中该魅惑被本招式再次命中时转为「特殊魅惑」2 回合——原地跳舞、用尽移动力、无法完成复杂动作（含 S 成分招式/法术）、敏捷豁免与攻击劣势、其他目标对其攻击优势。")',
          '    }',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环：可选择将范围内友方的 睡眠/混乱/震慑/恐慌/迷离 直接转化为 10 层对应累积型状态（视为驱散 10 层而非自然结束）。")',
          'hint("古老之歌：手册属性栏作「力场」，正文伤害为超能力属性；本实现按超能力结算。")'
        ].join('\n')
      }
    ]
  },

  // 同步干扰
  {
    schema: IR_SCHEMA,
    id: 'official.tong-bu-gan-rao',
    name: '同步干扰',
    description:
      '4 环 140→170 超能力特殊：对自身周围 12m 内与你至少共享一个属性的敌方目标造成伤害；5 环起若你身上有常规负面累积/持续状态，目标魅力豁免失败可转移其中一种（累积至多 20 层，持续至多 3 回合）；6 环可对属性不同者施放但不造成伤害且目标豁免优势；属性完全一致时伤害修正 +1 且豁免劣势，且失能/魅惑中也可施放。',
    meta: { ring: 4, power: 140, elemType: '超能力', psType: '特殊', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 140, 155, 170][ring] ?? 140',
          'const mine = caster.types || []',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const theirs = t.types || []',
          '  let shared = false',
          '  for (const ty of mine) { if (theirs.indexOf(ty) >= 0) shared = true }',
          '  let same = mine.length > 0 && mine.length === theirs.length',
          '  for (const ty of mine) { if (theirs.indexOf(ty) < 0) same = false }',
          '  if (!shared) {',
          '    if (ring >= 6) hint(t.name + "：属性不同，6 环下不造成伤害，可尝试施放（目标魅力豁免具有优势）。")',
          '    else hint(t.name + "：与你无相同属性，不受影响。")',
          '    continue',
          '  }',
          '  const svOpts = {}',
          '  if (ring >= 6 && same) svOpts.dis = 1',
          '  damage(t, p, { type: "超能力", noAttackRoll: true, modifier: ring >= 6 && same ? 1 : 0, upcastBonus: false })',
          '  if (ring >= 5) {',
          '    const sv = save(t, "魅力", svOpts)',
          '    if (!sv.ok) hint(t.name + " 魅力豁免失败：若你身上有常规负面累积/持续状态，可选择将其中一种转移给该目标（累积至多 20 层、持续至多 3 回合，来源随你；专注类状态视为同一来源，占用同一专注）。")',
          '  }',
          '}',
          'if (ring >= 6) hint("同步干扰 6 环：即使你处于失能、魅惑等通常无法行动的状态也可施放；目标与你的属性完全一致时伤害修正 +1 且其魅力豁免具有劣势。")'
        ].join('\n')
      }
    ]
  },

  // 回声
  {
    schema: IR_SCHEMA,
    id: 'official.hui-sheng',
    name: '回声',
    description:
      '2 环 90 力场特殊（前方 6m 锥状）：感知豁免失败受伤、成功修正 -2；自上回合起 12m 内每个除你外的队友或挑战等级不低于你一半的生物使用过回声或轮唱（任意环位），半径 +3m 且伤害修正 +0.5（最多 4 次）。',
    meta: { ring: 2, power: 90, elemType: '力场', psType: '特殊', costPP: 60 },
    params: [{ key: '叠加次数', label: '自上回合起 12m 内符合条件的同伴使用过回声/轮唱的次数（0–4，每次半径 +3m、伤害修正 +0.5）', type: 'number', default: 0 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const n = Math.max(0, Math.min(4, Number(叠加次数) || 0))',
          'hint("回声：前方 " + (6 + 3 * n) + "m 锥状范围内所有目标（请选中范围内目标）；叠加次数 " + n + " → 伤害修正 +" + (0.5 * n) + "。")',
          'for (const t of targets) {',
          '  const sv = save(t, "感知")',
          '  damage(t, 90, { type: "力场", noAttackRoll: true, modifier: 0.5 * n + (sv.ok ? -2 : 0), upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 圣剑
  {
    schema: IR_SCHEMA,
    id: 'official.sheng-jian',
    name: '圣剑',
    description:
      '1 环 85→175 格斗物理挥砍（触及）：攻击原始掷骰至少为 5；2 环起预备时自动获得固有招式「圣剑：普通攻击」；3 环起满 HP 或上回合起未受伤时获得「圣剑解封」（攻击具有优势且命中减值无效），可付 1 附赠动作进入；4 环起解封时可选剑气（前方 3m 宽 6m 远，6 环 12m，修正 -2）；5 环起解封时可选剑阵（自身半径 2m，6 环 3m，修正 -1）；6 环护盾未击穿 HP 视为未受伤。',
    meta: { ring: 1, power: 85, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [
      { key: '剑气形态', label: '4 环：解封时向前斩出剑气（3m 宽 6m 远，6 环 12m；范围内所有敌人，修正 -2）', type: 'bool', default: false },
      { key: '剑阵形态', label: '5 环：解封时以自身为中心剑阵（半径 2m，6 环 3m；范围内所有敌人，修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '圣剑解封', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 1, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const 解封 = ring >= 3 && (caster.hpRatio >= 1 || caster.hasStatus("圣剑解封"))',
          'if (ring >= 3 && caster.hpRatio >= 1 && !caster.hasStatus("圣剑解封")) status(caster, "圣剑解封", 1)',
          'if (ring >= 2) hint("圣剑：预备 2 环或以上本招式时自动获得 2 环固有招式「圣剑：普通攻击」，解除预备时移除。")',
          'const 剑气 = ring >= 4 && 剑气形态',
          'const 剑阵 = !剑气 && ring >= 5 && 剑阵形态',
          'const mod = 剑气 ? -2 : 剑阵 ? -1 : 0',
          'if (解封) hint("圣剑解封：本招式与圣剑：普通攻击攻击具有优势且命中减值无效（请手动处理，或使用 nextAttackMod 注入）。")',
          'if (剑气) hint("剑气：前方 3m 宽 " + (ring >= 6 ? "12m" : "6m") + " 远范围内所有敌人（友方不受影响，不受受威胁影响），伤害修正 -2。")',
          'if (剑阵) hint("剑阵：以自身为中心半径 " + (ring >= 6 ? "3m" : "2m") + " 所有敌人（友方不受影响），伤害修正 -1；被剑阵命中的目标 1 回合内受到圣剑：普通攻击时属性相克伤害修正至少 +1。")',
          'for (const t of targets) {',
          '  damage(t, p, { type: "格斗", aspect: "挥砍", modifier: mod, naturalFloor: 5, upcastBonus: false })',
          '}',
          'if (ring >= 6) hint("6 环：当你持有护盾且伤害未击穿护盾伤及 HP 时，对 3 环解封判定视为未受到伤害。")'
        ].join('\n')
      }
    ]
  },

  // 圣剑：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.sheng-jian-pu-tong-gong-ji',
    name: '圣剑：普通攻击',
    description:
      '2 环 110→175 格斗物理挥砍（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '格斗', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  damage(t, p, { type: "格斗", aspect: "挥砍", upcastBonus: false })',
          '}',
          'hint("圣剑：普通攻击：1 个攻击动作，视为一次近战徒手或近战武器普通攻击（可与其他普通攻击增益叠加）。")'
        ].join('\n')
      }
    ]
  },

  // 大声咆哮
  {
    schema: IR_SCHEMA,
    id: 'official.da-sheng-pao-xiao',
    name: '大声咆哮',
    description:
      '1 环 75→170 恶特殊（自身周围 3m，4 环 4m、6 环 6m）：能听见声音的目标感知豁免失败受伤并特攻 -20（5 环 -30），成功或智力 ≤4 不受影响；2 环可让友方自动通过；3 环受伤目标额外感知豁免失败 +3 层恍惚；6 环成功或智力 ≤4 改为受伤修正 -2 且特攻 -15，并可令友方不受影响。',
    meta: { ring: 1, power: 75, elemType: '恶', psType: '特殊', costPP: 30 },
    params: [
      { key: '友方自动通过', label: '2 环起：范围内友方自动通过本次感知豁免', type: 'bool', default: false },
      { key: '友方不受影响', label: '6 环：友方不受本招式任何影响', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 105, 130, 140, 155, 170][ring] ?? 75',
          'const drop = ring >= 5 ? 30 : 20',
          'const rad = ring >= 6 ? 6 : ring >= 4 ? 4 : 3',
          'hint("大声咆哮：自身周围 " + rad + "m 内所有能听见声音的生物（含友方，请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const ally = isAlly(caster, t)',
          '  if (ally && ((ring >= 2 && 友方自动通过) || (ring >= 6 && 友方不受影响))) continue',
          '  const lowInt = (Number(t.attr("智力")) || 0) <= 4',
          '  const sv = save(t, "感知")',
          '  if (sv.ok || lowInt) {',
          '    if (ring >= 6) {',
          '      damage(t, p, { type: "恶", noAttackRoll: true, modifier: -2, upcastBonus: false })',
          '      attrMod(t, "特攻", -15)',
          '    }',
          '    continue',
          '  }',
          '  damage(t, p, { type: "恶", noAttackRoll: true, upcastBonus: false })',
          '  attrMod(t, "特攻", -drop)',
          '  if (ring >= 3 && !save(t, "感知").ok) status(t, "恍惚", 3)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 奇妙空间
  {
    schema: IR_SCHEMA,
    id: 'official.qi-miao-kong-jian',
    name: '奇妙空间',
    description:
      '3 环（每短休 1 次，30m 内所有生物 3 回合，升环每环 +1 回合）：状态期间仅在计算伤害时物防与特防互换（能力变化等级不互换）；非自愿目标在空间创造时或自身回合开始时可魅力豁免免除至下回合开始。',
    meta: { ring: 3, power: 0, elemType: '超能力', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '奇妙空间', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const dur = 3 + Math.max(0, ring - 3)',
          'hint("奇妙空间：使你与 30m 范围内所有生物进入「奇妙空间」" + dur + " 回合（状态已施加，请为范围内所有生物选中）。状态期间仅在计算伤害时物防与特防互换（能力变化等级不互换，例如获得物防变化等级不会加到特防上）。")',
          'for (const t of targets) {',
          '  if (t.code !== caster.code && !isAlly(caster, t)) {',
          '    if (save(t, "魅力").ok) { hint(t.name + " 魅力豁免成功：免受奇妙空间影响，持续至其下回合开始（其回合开始时可再豁免）。"); continue }',
          '  }',
          '  status(t, "奇妙空间", dur)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 山岚摔
  {
    schema: IR_SCHEMA,
    id: 'official.shan-lan-shuai',
    name: '山岚摔',
    description:
      '1 环 60→105 格斗物理钝击（触及）：攻击具有 +2 优势；2 环力量豁免失败被擒抱；3 环暴击时目标体质豁免失败昏迷 1 回合；4 环攻击掷骰最终值 ≥10+环位可无视豁免直接擒抱；5 环目标已被你擒抱时暴击阈值 -2；6 环暴击时攻击掷骰额外加一次力量调整值（至少 0）。',
    meta: { ring: 1, power: 60, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 60, 65, 80, 90, 95, 105][ring] ?? 60',
          'for (const t of targets) {',
          '  const held = grappledBy(t)',
          '  const opts = { type: "格斗", aspect: "钝击", adv: 2, upcastBonus: false }',
          '  if (ring >= 5 && held && held.code === caster.code) opts.critThreshold = 18',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !save(t, "力量").ok) grapple(t, caster)',
          '  if (ring >= 3 && r.crit && !t.hasStatus("昏迷") && !save(t, "体质").ok) status(t, "昏迷", 1)',
          '  if (ring >= 4 && Number(r.rawRoll) >= 10 + ring) {',
          '    if (!held || held.code !== caster.code) grapple(t, caster)',
          '    hint(t.name + "：攻击掷骰最终值 " + r.rawRoll + " ≥ " + (10 + ring) + " → 直接擒抱（无视 2 环力量豁免结果）。")',
          '  }',
          '  if (ring >= 6 && r.crit) hint(t.name + " 被 6 环山岚摔暴击：攻击掷骰额外增加一次你的力量调整值（至少 0），请手动加值。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 巴投
  {
    schema: IR_SCHEMA,
    id: 'official.ba-tou',
    name: '巴投',
    description:
      '2 环（1 附赠动作，自身）：本回合内将敌方生物作为临时武器投掷时，运动对抗具有优势，投掷重量上限与投掷距离翻倍；成功投掷造成伤害修正 +1、属性变为格斗且享受格斗属性一致加成，被击中的目标无视投掷物重量直接击退并倒地，作为投掷物的生物落地体操检定直接失败并倒地（投掷友方则其落地体操自动成功）。',
    meta: { ring: 2, power: 0, elemType: '格斗', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '巴投', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "巴投", 1)',
          'hint("巴投（本回合）：将敌方生物作为临时武器投掷时——运动对抗检定具有优势；投掷重量上限与投掷距离翻倍；投掷造成伤害修正 +1、伤害属性变为格斗并享受格斗属性一致加成；被击中的目标无视投掷物重量直接击退并倒地；作为投掷物的生物落地体操检定直接失败并倒地（若投掷的是友方，其落地体操检定自动成功）。")'
        ].join('\n')
      }
    ]
  },

  // 广域防守
  {
    schema: IR_SCHEMA,
    id: 'official.guang-yu-fang-shou',
    name: '广域防守',
    description:
      '3 环（每短休 1 次，5 环 2 次）：你与周围 3m 内所有友方物防 +35，或仅强化 1 名友方（可以是自己）物防 +45；4 环范围 6m；6 环改为 +55 / 单体 +65。',
    meta: { ring: 3, power: 0, elemType: '岩石', costPP: 90, maxCharge: 1, maxChargeByRing: { 5: 2 }, chargeAt: '每短休' },
    params: [{ key: '仅单体', label: '改为仅强化 1 名友方（可以是自己）：物防 +45（6 环 +65）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const rng = ring >= 4 ? 6 : 3',
          'const solo = 仅单体',
          'const add = ring >= 6 ? (solo ? 65 : 55) : (solo ? 45 : 35)',
          'hint("广域防守：你与周围 " + rng + "m 内" + (solo ? " 1 名友方（请只选中 1 名友方，可以是自己）" : "所有友方（请选中范围内友方，含自己）") + "物防 +" + add + "。")',
          'for (const t of targets) {',
          '  attrMod(t, "物防", add)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 延后
  {
    schema: IR_SCHEMA,
    id: 'official.yan-hou',
    name: '延后',
    description:
      '3 环（1 反应，6m，战斗开始先攻检定之前）：指定一个你能看见的生物，魅力豁免失败则其本次先攻检定 -1d10；升环每环豁免 DC +1。',
    meta: { ring: 3, power: 0, elemType: '恶', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("延后：战斗开始时、先攻检定之前以 1 个反应指定 6m 内你能看见的一个生物。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "魅力").ok) hint(t.name + " 魅力豁免失败：本次先攻检定 -1d10（请手动在先攻检定中减去 1d10）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 快速防守
  {
    schema: IR_SCHEMA,
    id: 'official.kuai-su-fang-shou',
    name: '快速防守',
    description:
      '2 环反应（6m，5 环 12m；6 环可用 1 动作主动施放）：目标受击前给予 70→110 威力护盾；3 环起受护盾保护时所有豁免具有优势至目标下回合开始；4 环可选护盾修正 +2 但失去 3 环豁免优势；5 环可消耗移动力位移至目标身旁（最多 3m，6 环 6m，不招致借机攻击，位移成功则修正额外 +1）。',
    meta: { ring: 2, power: 70, elemType: '格斗', costPP: 60 },
    params: [
      { key: '额外修正', label: '4 环：护盾伤害修正 +2（不再给予 3 环的豁免优势）', type: 'bool', default: false },
      { key: '位移', label: '5 环：消耗移动力位移至目标身旁（最多 3m，6 环 6m；不招致借机攻击，成功则修正额外 +1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '快速防守·庇佑', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 } }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 70, 85, 95, 100, 110][ring] ?? 70',
          'const bonus = ring >= 4 && 额外修正 ? 2 : 0',
          'const mb = ring >= 5 && 位移 ? 1 : 0',
          'const rng = ring >= 5 ? 12 : 6',
          'hint("快速防守：当目标即将受到攻击时以 1 个反应施放（6 环可用 1 个动作主动施放；范围为 " + rng + "m 内友方或自己）；在其受击前给予护盾。")',
          'for (const t of targets) {',
          '  shield(t, p + bonus + mb, true)',
          '  if (ring >= 3 && !(ring >= 4 && 额外修正)) status(t, "快速防守·庇佑", 1)',
          '}',
          'if (ring >= 5 && 位移) hint("5 环位移：若移动力足够且路径通畅，可消耗移动力位移至目标身旁（最多 " + (ring >= 6 ? "6m" : "3m") + "，不招致借机攻击）；成功位移则本招式伤害修正额外 +1（已计入护盾值）；对自身使用时无法触发。")',
          'if (ring >= 6) hint("6 环：3 环的「所有豁免具有优势」效果持续至护盾被击破（不再限于目标下回合开始前）。")'
        ].join('\n')
      }
    ]
  }
]
