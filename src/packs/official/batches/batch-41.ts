/**
 * 批次 41（20 招）：虚空镖 / 虫之抵抗 / 虫咬 / 虫啸 / 虫扑 / 虫群指令 / 蛮力 / 蛮干 /
 * 蛸固 / 蜕变之刺 / 蜕变之刺：普通攻击 / 蝶翼箭 / 蝶舞 / 血月 / 血月：攻击 / 装饰 /
 * 觉醒之刃 / 觉醒之愈 / 觉醒之盾 / 觉醒之箭。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_41: MoveProgram[] = [
  // 虚空镖
  {
    schema: IR_SCHEMA,
    id: 'official.xu-kong-biao',
    name: '虚空镖',
    description:
      '1 环 90→155（黯蚀物理穿刺，6m 受威胁，1 动作）：视为远程武器普通攻击；2 环起体质豁免失败 2 层流血（5 环 3 层、上限 10），3 环起可用攻击动作施放，4 环再魅力豁免失败 3 层诅咒；6 环可选附赠动作施放（仅每环 15 PP，伤害修正 -1）。',
    meta: { ring: 1, power: 90, elemType: '黯蚀', psType: '物理', costPP: 30 },
    params: [
      { key: '六环附赠', label: '6 环：改用 1 附赠动作施放，此时仅消耗每环 15 PP，伤害修正 -1', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 100, 120, 135, 145, 155][ring] ?? 90',
          'const bonusCast = ring >= 6 && 六环附赠',
          'const mod = bonusCast ? -1 : 0',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "黯蚀", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !save(t, "体质").ok) {',
          '    status(t, "流血", ring >= 5 ? 3 : 2)',
          '  }',
          '  if (ring >= 4 && !save(t, "魅力").ok) status(t, "诅咒", 3)',
          '}',
          'hint("虚空镖视为一次远程武器普通攻击" + (ring >= 2 ? "；流血上限 10 层（请手动控制）" : "") + (ring >= 3 ? "；3 环起可用攻击动作施放" : "") + "。")',
          'if (bonusCast) hint("6 环附赠施放：消耗 1 附赠动作与每环 15 PP，伤害修正 -1。")'
        ].join('\n')
      }
    ]
  },

  // 虫之抵抗
  {
    schema: IR_SCHEMA,
    id: 'official.chong-zhi-di-kang',
    name: '虫之抵抗',
    description:
      '1 环（12m 受威胁，1 反应）：受到敌方攻击后对攻击者造成 50 威力虫特殊伤害，感知豁免失败其特攻 -20；升环每环豁免 DC +1。',
    meta: { ring: 1, power: 50, elemType: '虫', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "reaction", -1)',
          'hint("虫之抵抗：1 反应（在你受到一次来自敌方的攻击后），对 12m 内攻击者使用。")',
          'for (const t of targets) {',
          '  damage(t, 50, { type: "虫", upcastBonus: false })',
          '  if (!save(t, "感知").ok) attrMod(t, "特攻", -20)',
          '}',
          'if (ring > 1) hint("升环：本招式豁免 DC 每环 +1（当前 +" + (ring - 1) + "）。")'
        ].join('\n')
      }
    ]
  },

  // 虫咬
  {
    schema: IR_SCHEMA,
    id: 'official.chong-yao',
    name: '虫咬',
    description:
      '1 环 65→130（虫物理穿刺，触及）：魅力豁免失败则夺取目标一项大于 0 的能力变化等级（最多 25 层，4 环 35），2 环其被夺取能力向基准变化 25 层；3 环豁免前移、可夺取种类每多 1 种 +1 优势；5 环暴击可额外夺 1 项；6 环可多夺 1 项且暴击掷骰每多 1 种 +5。',
    meta: { ring: 1, power: 65, elemType: '虫', psType: '物理', costPP: 30 },
    params: [
      { key: '夺取能力', label: '不填写为自动（按物攻→物防→特攻→特防取首个 >0）；也可指定单项，由 DM 裁定', type: 'string', default: '自动' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 115, 125, 130][ring] ?? 65',
          'const cap = ring >= 4 ? 35 : 25',
          'const maxTake = ring >= 6 ? 2 : 1',
          'for (const t of targets) {',
          '  const charmOk = save(t, "魅力").ok',
          '  let extra = 0',
          '  if (levelOf(t, "物攻") > 0) extra += 1',
          '  if (levelOf(t, "物防") > 0) extra += 1',
          '  if (levelOf(t, "特攻") > 0) extra += 1',
          '  if (levelOf(t, "特防") > 0) extra += 1',
          '  const opts = { type: "虫", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 3 && extra > maxTake) opts.adv = extra - maxTake',
          '  const r = damage(t, p, opts)',
          '  if (!charmOk && r.hit) {',
          '    const list = ["物攻", "物防", "特攻", "特防"]',
          '    let count = 0',
          '    for (let i = 0; i < list.length; i++) {',
          '      if (count >= maxTake) break',
          '      const ab = list[i]',
          '      if (夺取能力 !== "自动" && 夺取能力 !== ab) continue',
          '      const cur = levelOf(t, ab)',
          '      if (cur > 0) {',
          '        const amt = Math.min(cur, cap)',
          '        levelMod(t, ab, -amt)',
          '        levelMod(caster, ab, amt)',
          '        count += 1',
          '        hint("虫咬：从 " + t.name + " 夺取「" + ab + "」" + amt + " 层（目标 -" + amt + "，你 +" + amt + "）。")',
          '      }',
          '    }',
          '    if (count === 0) hint("虫咬：" + t.name + " 没有符合条件的可夺取能力变化等级。")',
          '  }',
          '}',
          'hint("虫咬：随机夺取可手动改选；3 环起魅力豁免在攻击前判定。")',
          'if (ring >= 2) hint("2 环起：被夺取的每种能力向基准变化 25 层（不会低于基准）。")',
          'if (ring >= 5) hint("5 环：暴击后可在攻击后额外夺取另一项能力（无论目标是否豁免成功）。")',
          'if (ring >= 6) hint("6 环：可多夺取 1 项；暴击时按可夺取种类超出数量每多 1 种攻击掷骰 +5。")'
        ].join('\n')
      }
    ]
  },

  // 虫啸
  {
    schema: IR_SCHEMA,
    id: 'official.chong-xiao',
    name: '虫啸',
    description:
      '3 环 115→150（自身周围 3m，5 环 5m）力场特殊：感知豁免失败 2 层共振（4 环 3 层），成功伤害修正 -2 且不附加；4 环可选改为虫属性并改附加等量信息素；5 环可选友方自动通过；6 环命中减值无效并无视掩护、失败目标无法使用反应 1 回合。',
    meta: { ring: 3, power: 115, elemType: '力场', psType: '特殊', costPP: 90 },
    params: [
      { key: '虫属性', label: '4 环起：改为造成虫属性伤害，共振改为等量信息素', type: 'bool', default: false },
      { key: '友方自动成功', label: '5 环起：友方目标自动通过感知豁免', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '虫啸·禁反', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, reactionMdf: -1 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'const useBug = ring >= 4 && 虫属性',
          'const dmgType = useBug ? "虫" : "力场"',
          'const layers = ring >= 4 ? 3 : 2',
          'hint("虫啸：自身周围 " + (ring >= 5 ? "5" : "3") + "m 所有听得见你声音的目标（不分敌我）；听不见的目标自动通过感知豁免（仍会受到伤害）。")',
          'for (const t of targets) {',
          '  let ok = save(t, "感知").ok',
          '  if (ring >= 5 && 友方自动成功 && (t.code === caster.code || isAlly(caster, t))) ok = true',
          '  const opts = { type: dmgType, modifier: ok ? -2 : 0, upcastBonus: false }',
          '  if (ring >= 6) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '  if (!ok) {',
          '    if (useBug) status(t, "信息素", layers)',
          '    else status(t, "共振", layers)',
          '    if (ring >= 6) status(t, "虫啸·禁反", 1)',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：本招式无视掩护，未通过感知豁免的目标 1 回合内无法使用反应。")'
        ].join('\n')
      }
    ]
  },

  // 虫扑
  {
    schema: IR_SCHEMA,
    id: 'official.chong-pu',
    name: '虫扑',
    description:
      '1 环 70→140（虫物理钝击，3m/5 环 6m，1 动作 + 3m 移动力）：直线跳跃至多 3m（3 环距 4m、5 环 6m）不招致借机，3 环起不受受威胁影响；力量豁免失败倒地（先判定）；感知豁免失败移动力 -2m 5 回合（6 环 -4m），4 环起额外 5 层恍惚（6 环 8 层）且对恍惚目标 +0.5；6 环可用攻击动作、对倒地目标感知豁免劣势。',
    meta: { ring: 1, power: 70, elemType: '虫', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '虫扑·减速', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 },
      { name: '虫扑·重减速', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -4 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const rng = ring >= 5 ? 6 : ring >= 3 ? 4 : 3',
          'hint("虫扑：消耗 1 动作与 3m 移动力，直线跳跃至多 " + rng + "m，不招致借机攻击" + (ring >= 3 ? "；不受受威胁影响" : "") + "；仅当跳跃未被中途物体拦截时受重力加速度系数影响。")',
          'for (const t of targets) {',
          '  if (ring >= 2 && !save(t, "力量").ok) status(t, "倒地", 1)',
          '  const svOpts = {}',
          '  if (ring >= 6 && t.hasStatus("倒地")) svOpts.dis = 1',
          '  const okS = save(t, "感知", svOpts).ok',
          '  const opts = { type: "虫", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 3) opts.ignoreMissPenalty = true',
          '  if (ring >= 4 && t.hasStatus("恍惚")) opts.modifier = 0.5',
          '  damage(t, p, opts)',
          '  if (!okS) {',
          '    status(t, ring >= 6 ? "虫扑·重减速" : "虫扑·减速", 5)',
          '    if (ring >= 4) status(t, "恍惚", ring >= 6 ? 8 : 5)',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：可用攻击动作施放；被本招式附加倒地的目标对本招式感知豁免劣势，减速变为 -4m、恍惚 8 层。")'
        ].join('\n')
      }
    ]
  },

  // 虫群指令
  {
    schema: IR_SCHEMA,
    id: 'official.chong-qun-zhi-ling',
    name: '虫群指令',
    description:
      '2 环变化（虫）：每回合开始获得 1 层「虫群」（上限 3，5 环 5，短/长休补满）；可消耗虫群使用「指令：攻击/防御/回复」并额外消耗至多 2 层（6 环 4 层）获得增益；3 环受伤时自动消耗 1 层使该次伤害命中 -3（6 环 -5）；4 环可附赠动作主动获得；5 环可动作 60PP 获得 2 层。',
    meta: { ring: 2, power: 0, elemType: '虫', psType: '特殊', costPP: 60 },
    params: [
      { key: '主动获得', label: '主动获得虫群方式：不获得 / 动作 30PP / 附赠 30PP（4 环起）/ 动作 60PP 得 2 层（5 环起）', type: 'string', default: '不获得' }
    ],
    vars: [{ key: '虫群', label: '当前虫群层数', scope: 'caster', initial: 0, lifetime: 'encounter' }],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const cap = ring >= 5 ? 5 : 3',
          'if (主动获得 === "动作 30PP") {',
          '  if (Number(vars.虫群) < cap) addVar(caster, "虫群", 1)',
          '  resource(caster, "action", -1)',
          '  resource(caster, "pp", -30)',
          '} else if (主动获得 === "附赠 30PP" && ring >= 4) {',
          '  if (Number(vars.虫群) < cap) addVar(caster, "虫群", 1)',
          '  resource(caster, "bonusAction", -1)',
          '  resource(caster, "pp", -30)',
          '} else if (主动获得 === "动作 60PP" && ring >= 5) {',
          '  const n = Math.min(2, cap - Number(vars.虫群))',
          '  if (n > 0) addVar(caster, "虫群", n)',
          '  resource(caster, "action", -1)',
          '  resource(caster, "pp", -60)',
          '}',
          'hint("虫群指令：当前虫群 " + (Number(vars.虫群) || 0) + " / " + cap + " 层（上限 3 层，5 环起 5 层；短休/长休补满）。")',
          'hint("使用「指令：攻击 / 指令：防御 / 指令：回复」时消耗 1 层虫群＋对应 PP，并可额外消耗至多 " + (ring >= 6 ? "4" : "2") + " 层虫群获得额外增益（各指令见对应招式）。")',
          'if (ring >= 3) hint("3 环：受到伤害时可直接消耗 1 层虫群，使该次伤害的命中额外 -" + (ring >= 6 ? "5" : "3") + "（是否开启可在自己回合自由决定，回合外用 1 反应更改；请手动处理）。")'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'const cap = ring >= 5 ? 5 : 3',
          'if (Number(vars.虫群) < cap) addVar(caster, "虫群", 1)'
        ].join('\n')
      }
    ]
  },

  // 蛮力
  {
    schema: IR_SCHEMA,
    id: 'official.man-li',
    name: '蛮力',
    description:
      '4 环 175→200（格斗物理钝击，触及，1 动作）：命中后进入「蛮力」状态 3 回合（6 环 4 回合，可延至 5 回合），期间力量 +4（5 环可改 +6 且伤害修正 +1）并获得力量豁免优势，期间不能再施放本招式；状态结束时物攻 -45 叠 10 回合移动力 -2m（可叠加并刷新）；5 环改 +6 或 6 环延长则结束额外 1 层力竭。',
    meta: { ring: 4, power: 175, elemType: '格斗', psType: '物理', costPP: 120 },
    params: [
      { key: '五环增伤', label: '5 环起：本次伤害修正 +1，蛮力状态力量加成改为 +6，状态结束时额外获得 1 层力竭', type: 'bool', default: false },
      { key: '延长蛮力', label: '6 环：将蛮力状态延长至 5 回合（结束时额外获得 1 层力竭）', type: 'bool', default: false }
    ],
    vars: [
      { key: '蛮力力量', label: '本次蛮力提供的力量加成', scope: 'caster', initial: 0, lifetime: 'encounter' },
      { key: '蛮力五环', label: '最近一次蛮力是否使用五环增伤/延长（1=是）', scope: 'caster', initial: 0, lifetime: 'encounter' }
    ],
    target: { mode: 'manual' },
    statuses: [
      { name: '蛮力', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 力量: 1 } }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 175, 190, 200][ring] ?? 175',
          'if (caster.hasStatus("蛮力")) {',
          '  hint("蛮力：处于「蛮力」状态期间不能再次使用本招式。")',
          '} else {',
          '  const boost = ring >= 5 && 五环增伤',
          '  const str = boost ? 6 : 4',
          '  const ext = ring >= 6 && 延长蛮力',
          '  const turns = ext ? 5 : (ring >= 6 ? 4 : 3)',
          '  for (const t of targets) {',
          '    const r = damage(t, p, { type: "格斗", aspect: "钝击", modifier: boost ? 1 : 0, upcastBonus: false })',
          '    if (!r.hit) continue',
          '    status(caster, "蛮力", turns)',
          '    if (Number(vars.蛮力力量) > 0) attrMod(caster, "力量", -Number(vars.蛮力力量))',
          '    attrMod(caster, "力量", str)',
          '    vars.蛮力力量 = str',
          '    vars.蛮力五环 = boost || ext ? 1 : 0',
          '    hint("蛮力：进入「蛮力」状态 " + turns + " 回合，力量 +" + str + "、力量豁免优势；期间不能再次使用本招式。")',
          '    if (caster.hasStatus("力竭")) hint("力竭：使用本招式期间与蛮力状态期间暂时无视力竭的攻击/技术/豁免劣势与移动力下降（请手动核对）。")',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "蛮力") {',
          '  const str = Number(vars.蛮力力量) || 0',
          '  if (str > 0) attrMod(target, "力量", -str)',
          '  vars.蛮力力量 = 0',
          '  attrMod(caster, "物攻", -45)',
          '  hint("蛮力状态结束：物攻 -45（可叠加），并获得 10 回合移动力 -2m 状态（请手动施加；可叠加且每次叠加刷新至 10 回合）。" + (Number(vars.蛮力五环) > 0 ? "额外获得 1 层力竭。" : ""))',
          '  vars.蛮力五环 = 0',
          '}'
        ].join('\n')
      }
    ]
  },

  // 蛮干
  {
    schema: IR_SCHEMA,
    id: 'official.man-gan',
    name: '蛮干',
    description:
      '4 环（一般物理，触及，1 动作）：你剩余 HP 百分比 ≥ 目标则本次不造成伤害；低于目标时每低 2% 伤害修正 +0.1（最多 +5）；剧情上可无害使用使一次力量技术检定具有优势。',
    meta: { ring: 4, power: 115, elemType: '一般', psType: '物理', costPP: 120 },
    params: [
      { key: '无害使用', label: '剧情效果：无害使用本招式，使一次力量技术检定获得优势', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (无害使用) {',
          '  hint("蛮干（剧情）：不造成伤害，你的一次力量技术检定获得优势（请手动处理）。")',
          '} else {',
          '  const myRatio = caster.hp / Math.max(1, caster.maxHP)',
          '  for (const t of targets) {',
          '    const ratio = t.hp / Math.max(1, t.maxHP)',
          '    if (myRatio >= ratio) {',
          '      hint("蛮干：" + t.name + " 剩余 HP 百分比（" + Math.round(ratio * 100) + "%）不高于你（" + Math.round(myRatio * 100) + "%），本次不造成伤害。")',
          '      continue',
          '    }',
          '    const diff = (ratio - myRatio) * 100',
          '    let mod = Math.floor(diff / 2) * 0.1',
          '    if (mod > 5) mod = 5',
          '    damage(t, 115, { type: "一般", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '    hint("蛮干：" + t.name + " 修正 +" + Math.round(mod * 10) / 10 + "（HP 百分比差 " + Math.round(diff) + "%）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 蛸固
  {
    schema: IR_SCHEMA,
    id: 'official.shao-gu',
    name: '蛸固',
    description:
      '1 环变化（格斗，触及，1 攻击动作）：运动对抗尝试擒抱，成功使目标物防、特防 -20（3 环 -30，5 环 -40）；2 环起目标回合开始时仍被你擒抱则再次施加（不叠加）；6 环目标对本招式擒抱/脱逃检定与豁免劣势，你力量豁免优势并免疫击退。',
    meta: { ring: 1, power: 0, elemType: '格斗', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const drop = ring >= 5 ? 40 : ring >= 3 ? 30 : 20',
          'for (const t of targets) {',
          '  const mine = check(caster, "运动", ring >= 6 ? { adv: 1 } : {})',
          '  const theirs = check(t, "运动", ring >= 6 ? { dis: 1 } : {})',
          '  if (mine.total >= theirs.total) {',
          '    grapple(t, caster)',
          '    attrMod(t, "物防", -drop)',
          '    attrMod(t, "特防", -drop)',
          '    hint(t.name + " 被擒抱：物防、特防 -" + drop + "（运动 " + mine.total + " vs " + theirs.total + "）。")',
          '  } else {',
          '    hint(t.name + " 抵抗了擒抱（你的运动 " + mine.total + " vs 对方 " + theirs.total + "）。")',
          '  }',
          '}',
          'if (ring >= 2) hint("2 环起：目标回合开始时若仍被你擒抱，可再次施加物防/特防 -" + drop + "（不与已有能力变化等级下降叠加，请手动核对）。")',
          'if (ring >= 4) hint("4 环：以本招式擒抱目标后，移动被擒抱者不再受移动力惩罚。")',
          'if (ring >= 6) hint("6 环：目标对本招式擒抱及脱逃的各项检定与豁免具有劣势；你擒抱时力量豁免优势且免疫击退。")'
        ].join('\n')
      }
    ]
  },

  // 蜕变之刺
  {
    schema: IR_SCHEMA,
    id: 'official.tui-bian-zhi-ci',
    name: '蜕变之刺',
    description:
      '1 环 85→175（虫物理穿刺，触及，1 动作）：敏捷豁免失败 2 层信息素；2 环预备时自动获得「蜕变之刺：普通攻击」；3 环起命中叠 1 层化蝶（5 层触发永久 +1，5 环 10 层解锁飞行，6 环 15 层触发 +2 优势并清空），4 环目标有信息素改 2 层、锁定改 5 层；6 环可消耗化蝶每层 +0.2。',
    meta: { ring: 1, power: 85, elemType: '虫', psType: '物理', costPP: 30 },
    params: [
      { key: '消耗化蝶', label: '6 环：本次攻击消耗的化蝶层数（每层伤害修正 +0.2）', type: 'number', default: 0 }
    ],
    vars: [
      { key: '化蝶', label: '当前化蝶层数', scope: 'caster', initial: 0, lifetime: 'encounter' },
      { key: '化蝶增益', label: '3 环永久伤害修正 +1 是否已获得（1=是）', scope: 'caster', initial: 0, lifetime: 'encounter' },
      { key: '化蝶飞行', label: '5 环飞行增益是否已获得（1=是）', scope: 'caster', initial: 0, lifetime: 'encounter' },
      { key: '化蝶优势', label: '6 环永久 +2 优势是否已获得（1=是）', scope: 'caster', initial: 0, lifetime: 'encounter' }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'if (ring >= 2) hint("2 环：预备本招式时自动获得相同环位的固有招式「蜕变之刺：普通攻击」；解除预备时自动移除。")',
          'for (const t of targets) {',
          '  const opts = { type: "虫", aspect: "穿刺", upcastBonus: false }',
          '  if (Number(vars.化蝶增益) > 0) opts.modifier = 1',
          '  if (Number(vars.化蝶优势) > 0) opts.adv = 2',
          '  if (ring >= 6 && 消耗化蝶 > 0 && Number(vars.化蝶) > 0) {',
          '    const use = Math.min(消耗化蝶, Number(vars.化蝶))',
          '    opts.modifier = (opts.modifier || 0) + 0.2 * use',
          '    vars.化蝶 = Number(vars.化蝶) - use',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "敏捷").ok) status(t, "信息素", 2)',
          '  if (ring >= 3) {',
          '    let gain = 1',
          '    if (ring >= 4) {',
          '      if (t.hasStatus("信息素")) gain = 2',
          '      if (t.hasStatus("锁定")) gain = 5',
          '    }',
          '    addVar(caster, "化蝶", gain)',
          '  }',
          '}',
          'const n = Number(vars.化蝶) || 0',
          'if (ring >= 3 && n >= 5 && Number(vars.化蝶增益) === 0) {',
          '  vars.化蝶增益 = 1',
          '  hint("蜕变之刺：化蝶达到 5 层 → 本场战斗本招式与「蜕变之刺：普通攻击」永久伤害修正 +1（已记录）。")',
          '}',
          'if (ring >= 5 && n >= 10 && Number(vars.化蝶增益) === 1 && Number(vars.化蝶飞行) === 0) {',
          '  vars.化蝶飞行 = 1',
          '  hint("蜕变之刺：化蝶达到 10 层且已获 3 环增益 → 本场战斗可随时以 0.5 倍移动力飞行（已记录）。")',
          '}',
          'if (ring >= 6 && n >= 15 && Number(vars.化蝶增益) === 1 && Number(vars.化蝶飞行) === 1 && Number(vars.化蝶优势) === 0) {',
          '  vars.化蝶优势 = 1',
          '  vars.化蝶 = 0',
          '  hint("蜕变之刺：化蝶达到 15 层且已获 5 环增益 → 本招式与「蜕变之刺：普通攻击」永久获得 +2 优势，化蝶层数清空。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 蜕变之刺：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.tui-bian-zhi-ci-pu-tong-gong-ji',
    name: '蜕变之刺：普通攻击',
    description: '2 环 110→175（虫物理穿刺，触及，1 攻击动作）：视为近战徒手/近战武器普通攻击；3 环起命中叠 1 层化蝶并共享本招式的化蝶增益。',
    meta: { ring: 2, power: 110, elemType: '虫', psType: '物理', costPP: 60 },
    params: [],
    vars: [
      { key: '化蝶', label: '当前化蝶层数', scope: 'caster', initial: 0, lifetime: 'encounter' },
      { key: '化蝶增益', label: '3 环永久伤害修正 +1 是否已获得（1=是）', scope: 'caster', initial: 0, lifetime: 'encounter' },
      { key: '化蝶飞行', label: '5 环飞行增益是否已获得（1=是）', scope: 'caster', initial: 0, lifetime: 'encounter' },
      { key: '化蝶优势', label: '6 环永久 +2 优势是否已获得（1=是）', scope: 'caster', initial: 0, lifetime: 'encounter' }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  const opts = { type: "虫", aspect: "穿刺", upcastBonus: false }',
          '  if (Number(vars.化蝶增益) > 0) opts.modifier = 1',
          '  if (Number(vars.化蝶优势) > 0) opts.adv = 2',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 3) addVar(caster, "化蝶", 1)',
          '}',
          'const n = Number(vars.化蝶) || 0',
          'if (ring >= 3 && n >= 5 && Number(vars.化蝶增益) === 0) {',
          '  vars.化蝶增益 = 1',
          '  hint("化蝶达到 5 层 → 本招式与「蜕变之刺」永久伤害修正 +1（已记录）。")',
          '}',
          'if (ring >= 5 && n >= 10 && Number(vars.化蝶增益) === 1 && Number(vars.化蝶飞行) === 0) {',
          '  vars.化蝶飞行 = 1',
          '  hint("化蝶达到 10 层 → 本场战斗可随时以 0.5 倍移动力飞行（已记录）。")',
          '}',
          'if (ring >= 6 && n >= 15 && Number(vars.化蝶增益) === 1 && Number(vars.化蝶飞行) === 1 && Number(vars.化蝶优势) === 0) {',
          '  vars.化蝶优势 = 1',
          '  vars.化蝶 = 0',
          '  hint("化蝶达到 15 层 → 本招式与「蜕变之刺」永久 +2 优势，化蝶层数清空。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 蝶翼箭
  {
    schema: IR_SCHEMA,
    id: 'official.die-yi-jian',
    name: '蝶翼箭',
    description:
      '1 环 80→140（虫物理穿刺，12m 受威胁，1 动作）：视为远程武器普通攻击；2 环敏捷豁免失败 3 层信息素；3 环起可用攻击动作；4 环再感知豁免失败 3 层瞌睡；5 环可额外消耗移动力等量延长射程，或对友方无伤射击使其下回合 1 倍移动力飞行至多 4m；6 环每额外消耗 2m 移动力本次攻击原始掷骰 +1（至多到 19）。',
    meta: { ring: 1, power: 80, elemType: '虫', psType: '物理', costPP: 30 },
    params: [
      { key: '额外移动力', label: '5 环：额外消耗的移动力米数（等量延长射程）；6 环每 2m 使本次攻击原始掷骰 +1（至多到 19）', type: 'number', default: 0 },
      { key: '友方目标', label: '5 环：对友方目标（可以是自己）射出，不造成伤害并使其下回合可 1 倍移动力飞行至多 4m', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'for (const t of targets) {',
          '  if (ring >= 5 && 友方目标) {',
          '    hint("蝶翼箭（友方）：对 " + t.name + " 不造成伤害与追加效果，使其接下来一回合可以 1 倍移动力飞行至多 4m（不叠加；射击自己则本回合获得）。")',
          '    continue',
          '  }',
          '  const opts = { type: "虫", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 6 && 额外移动力 > 0) {',
          '    const bonus = Math.min(9, Math.floor(额外移动力 / 2))',
          '    if (bonus > 0) {',
          '      opts.naturalBonus = bonus',
          '      hint("蝶翼箭 6 环：额外消耗移动力 " + 额外移动力 + "m → 本次攻击原始掷骰 +" + bonus + "（至多到 19）。")',
          '    }',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !save(t, "敏捷").ok) status(t, "信息素", 3)',
          '  if (ring >= 4 && !save(t, "感知").ok) status(t, "瞌睡", 3)',
          '}',
          'hint("蝶翼箭视为一次远程武器普通攻击" + (ring >= 3 ? "；3 环起可用攻击动作施放" : "") + (ring >= 5 ? "；5 环起可额外消耗移动力等量延长射程" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 蝶舞
  {
    schema: IR_SCHEMA,
    id: 'official.die-wu',
    name: '蝶舞',
    description:
      '2 环（每短休 1 次，4 环 2 次；1 动作 + 3m 移动力）：特攻、特防 +35（6 环 +45），1 分钟内移动力 +2m（6 环 +4m）；3 环期间可附赠撤离；5 环期间每回合可附赠飞行至多 6m（消耗移动力、会招致借机、需着陆），6 环不招致借机且可附赠回避。',
    meta: { ring: 2, power: 0, elemType: '虫', psType: '特殊', costPP: 60, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [{ key: '蝶舞加成', label: '本次蝶舞提供的特攻/特防加值', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'self' },
    statuses: [
      { name: '蝶舞', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 2 },
      { name: '蝶舞·高阶', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const b = ring >= 6 ? 45 : 35',
          'const st = ring >= 6 ? "蝶舞·高阶" : "蝶舞"',
          'if (Number(vars.蝶舞加成) > 0) {',
          '  attrMod(caster, "特攻", -Number(vars.蝶舞加成))',
          '  attrMod(caster, "特防", -Number(vars.蝶舞加成))',
          '}',
          'attrMod(caster, "特攻", b)',
          'attrMod(caster, "特防", b)',
          'vars.蝶舞加成 = b',
          'status(caster, st, 10)',
          'hint("蝶舞：特攻、特防 +" + b + "（持续 1 分钟，已用 " + st + " 10 回合标记），移动力 +" + (ring >= 6 ? "4" : "2") + "m。" + (ring >= 3 ? "3 环：期间可用附赠动作撤离。" : "") + (ring >= 5 ? "5 环：期间每回合一次可用附赠动作飞行至多 6m（消耗等量移动力，需着陆" + (ring >= 6 ? "，不招致借机攻击并可附赠回避" : "，会招致借机攻击") + "）。" : ""))'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && (statusName === "蝶舞" || statusName === "蝶舞·高阶")) {',
          '  const b = Number(vars.蝶舞加成) || 0',
          '  if (b > 0) {',
          '    attrMod(target, "特攻", -b)',
          '    attrMod(target, "特防", -b)',
          '  }',
          '  vars.蝶舞加成 = 0',
          '}'
        ].join('\n')
      }
    ]
  },

  // 血月
  {
    schema: IR_SCHEMA,
    id: 'official.xue-yue',
    name: '血月',
    description:
      '2 环（1 附赠动作 + 每环 15 PP，专注至多 2 回合）：蓄力后下回合可使用「血月：攻击」并结束专注；3 环进入专注时触及内目标感知豁免失败恐慌 1 回合；4 环进入专注获 120 威力护盾（一般，体质），6 环 175；5 环持有护盾时专注豁免优势。',
    meta: { ring: 2, power: 120, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [],
    vars: [{ key: '血月护盾', label: '4 环起血月提供的护盾威力', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "bonusAction", -1)',
          'resource(caster, "pp", -(ring * 15))',
          'concentrate(caster)',
          'if (ring >= 3) {',
          '  for (const t of targets) {',
          '    if (distance(caster, t) <= 1.5 && !save(t, "感知").ok) status(t, "恐慌", 1)',
          '  }',
          '}',
          'const sh = ring >= 6 ? 175 : ring >= 4 ? 120 : 0',
          'if (sh > 0) {',
          '  shield(caster, sh, { power: true, type: "一般", mod: "体质" })',
          '  vars.血月护盾 = sh',
          '} else {',
          '  vars.血月护盾 = 0',
          '}',
          'hint("血月：消耗 1 附赠动作与每环 15 PP，专注至多 2 回合；成功保持专注至下一回合后可使用对应环位的「血月：攻击」，使用后结束专注。" + (sh > 0 ? "持有 " + sh + " 威力护盾（一般，体质），专注结束时消失。" : "") + (ring >= 5 && sh > 0 ? "5 环：持有该护盾时本招式专注豁免优势（请手动处理）。" : ""))'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  const sp = Number(vars.血月护盾) || 0',
          '  if (sp > 0) {',
          '    removeShield(caster, sp)',
          '    vars.血月护盾 = 0',
          '    hint("血月专注结束：已移除护盾。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 血月：攻击
  {
    schema: IR_SCHEMA,
    id: 'official.xue-yue-gong-ji',
    name: '血月：攻击',
    description:
      '2 环 125→215（光耀特殊，1m×12m 线，1 动作，使用后结束血月专注）：敏捷豁免失败受伤并 3 层诅咒，成功修正 -2；不受受威胁影响；3 环可选恶/力场/黯蚀属性；4 环恶改恍惚、力场改共振，对恍惚/恐慌或共振/震荡目标 +0.5/+1；5 环 3m×20m；6 环回复有效伤害 50% HP。',
    meta: { ring: 2, power: 125, elemType: '光耀', psType: '特殊', costPP: 60 },
    params: [
      { key: '属性', label: '3 环起：光耀 / 恶 / 力场 / 黯蚀（属性一致也变为对应属性）', type: 'string', default: '光耀' },
      { key: '转化', label: '4 环：恶属性可改恍惚 / 力场属性可改共振（其余保持诅咒）', type: 'string', default: '诅咒' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 125, 155, 180, 200, 215][ring] ?? 125',
          'const type = ring >= 3 && (属性 === "恶" || 属性 === "力场" || 属性 === "黯蚀") ? 属性 : "光耀"',
          'let total = 0',
          'for (const t of targets) {',
          '  let mod = 0',
          '  if (type !== "恶" && (t.hasStatus("恍惚") || t.hasStatus("恐慌"))) mod += 0.5',
          '  if (type !== "力场" && (t.hasStatus("共振") || t.hasStatus("震荡"))) mod += 1',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: type, modifier: mod + (sv.ok ? -2 : 0), ignoreMissPenalty: true, upcastBonus: false })',
          '  if (r.damage > 0) total += r.damage',
          '  if (!sv.ok) {',
          '    if (ring >= 4 && type === "恶" && 转化 === "恍惚") status(t, "恍惚", 3)',
          '    else if (ring >= 4 && type === "力场" && 转化 === "共振") status(t, "共振", 3)',
          '    else status(t, "诅咒", 3)',
          '  }',
          '}',
          'if (ring >= 6 && total > 0) {',
          '  heal(caster, Math.floor(total * 0.5))',
          '  hint("血月：攻击 6 环：回复有效伤害总量 50% 的 HP（" + Math.floor(total * 0.5) + "）。")',
          '}',
          'hint("血月：攻击 使用后结束对「血月」的专注；范围 " + (ring >= 5 ? "3m 宽 20m 远" : "1m 宽 12m 远") + "，属性 " + type + "。")'
        ].join('\n')
      }
    ]
  },

  // 装饰
  {
    schema: IR_SCHEMA,
    id: 'official.zhuang-shi',
    name: '装饰',
    description:
      '3 环（每短休 1 次，1 动作，触及）：为目标制作装饰物，使其物攻、特攻 +35，并获得所有魅力检定与魅力豁免优势（装饰于下一次长休结束消失、被取下或破坏，或持有者无法使用 M 成分时失效）；同一时间只能使一人享受效果；剧情上可在战斗外无消耗给予仅魅力优势的装饰。',
    meta: { ring: 3, power: 0, elemType: '妖精', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  attrMod(t, "物攻", 35)',
          '  attrMod(t, "特攻", 35)',
          '  hint("装饰：" + t.name + " 物攻、特攻 +35；获得装饰期间所有魅力检定与魅力豁免具有优势。装饰持续至下一次长休结束、被取下/破坏，或持有者无法使用 M 成分（如烧尽）时暂时失效；同一时间只能有一个人享受装饰效果。剧情上可在战斗外无消耗给予他人仅魅力优势的装饰（不触发 +35）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 觉醒之刃
  {
    schema: IR_SCHEMA,
    id: 'official.jue-xing-zhi-ren',
    name: '觉醒之刃',
    description:
      '1 环 100（任意属性，物攻，触及，1 攻击动作）：属性一致加成属性与性相（钝击/挥砍/穿刺）在学习时选择；视为近战徒手/近战武器普通攻击；升环 6 环前每环 +15 威力，超过 6 环每环 +10。',
    meta: { ring: 1, power: 100, elemType: '无属性', psType: '物理', costPP: 30 },
    params: [
      { key: '属性', label: '学习时选定的属性一致加成属性（任选一项，如 无属性/火/水/草…）', type: 'string', default: '无属性' },
      { key: '性相', label: '学习时选定的攻击性相：钝击 / 挥砍 / 穿刺', type: 'string', default: '钝击' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring <= 6 ? 100 + 15 * (ring - 1) : 175 + 10 * (ring - 6)',
          'const type = 属性 || "无属性"',
          'const asp = 性相 === "挥砍" || 性相 === "穿刺" ? 性相 : "钝击"',
          'for (const t of targets) {',
          '  damage(t, p, { type: type, aspect: asp, upcastBonus: false })',
          '}',
          'hint("觉醒之刃：属性「" + type + "」、性相「" + asp + "」，视为近战徒手/近战武器普通攻击；属性与性相不同视为本质不同的招式（可重复学习）。")'
        ].join('\n')
      }
    ]
  },

  // 觉醒之愈
  {
    schema: IR_SCHEMA,
    id: 'official.jue-xing-zhi-yu',
    name: '觉醒之愈',
    description: '1 环（12m，1 动作）：将力量凝聚为治愈能量，进行一次 80→165 威力的治疗（2 环 105 / 3 环 130 / 4 环 145 / 5 环 155 / 6 环 165）。',
    meta: { ring: 1, power: 80, elemType: '无属性', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 105, 130, 145, 155, 165][ring] ?? 80',
          'for (const t of targets) heal(t, p)'
        ].join('\n')
      }
    ]
  },

  // 觉醒之盾
  {
    schema: IR_SCHEMA,
    id: 'official.jue-xing-zhi-dun',
    name: '觉醒之盾',
    description: '1 环（12m，1 动作）：将力量凝聚为护盾保护友方，给予 90→190 威力护盾（2 环 120 / 3 环 150 / 4 环 165 / 5 环 180 / 6 环 190）。',
    meta: { ring: 1, power: 90, elemType: '无属性', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 120, 150, 165, 180, 190][ring] ?? 90',
          'for (const t of targets) shield(t, p, true)'
        ].join('\n')
      }
    ]
  },

  // 觉醒之箭
  {
    schema: IR_SCHEMA,
    id: 'official.jue-xing-zhi-jian',
    name: '觉醒之箭',
    description:
      '1 环 65（任意属性，物攻，12m 受威胁，1 攻击动作）：属性一致加成属性与性相（钝击/挥砍/穿刺）在学习时选择；视为远程武器普通攻击；升环 6 环前每环 +15 威力，超过 6 环每环 +10。',
    meta: { ring: 1, power: 65, elemType: '无属性', psType: '物理', costPP: 30 },
    params: [
      { key: '属性', label: '学习时选定的属性一致加成属性（任选一项，如 无属性/火/水/草…）', type: 'string', default: '无属性' },
      { key: '性相', label: '学习时选定的攻击性相：钝击 / 挥砍 / 穿刺', type: 'string', default: '穿刺' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring <= 6 ? 65 + 15 * (ring - 1) : 140 + 10 * (ring - 6)',
          'const type = 属性 || "无属性"',
          'const asp = 性相 === "钝击" || 性相 === "挥砍" ? 性相 : "穿刺"',
          'for (const t of targets) {',
          '  damage(t, p, { type: type, aspect: asp, upcastBonus: false })',
          '}',
          'hint("觉醒之箭：属性「" + type + "」、性相「" + asp + "」，视为远程武器普通攻击；属性与性相不同视为本质不同的招式（可重复学习）。")'
        ].join('\n')
      }
    ]
  }
]
