/**
 * 第五世代批次 17（20 招）：您先请 / 愤怒粉 / 扫尾拍打 / 找伙伴 / 报仇 / 换档 / 搏命 /
 * 暗黑爆破 / 暴风 / 木角 / 杂技 / 极寒冰焰：攻击 / 极寒冷焰 / 棉花防守 / 欺诈 / 毒液冲击 /
 * 污泥波 / 治愈波动 / 清除之烟 / 火之舞。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_17: MoveProgram[] = [
  // 您先请
  {
    schema: IR_SCHEMA,
    id: 'official.nin-xian-qing',
    name: '您先请',
    description:
      '3 环（每短休 1 次，6 环 2 次，12m）：指定一个仍拥有反应的自愿友方，其消耗 1 个反应立即施放一个 1 动作、持续时间为立即的攻击/招式/法术（6 环可含 1 附赠动作且无持续时间限制）。',
    meta: { ring: 3, power: 0, elemType: '妖精', costPP: 90, maxCharge: 1, maxChargeByRing: { 6: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("您先请：请在 12m 内选择一名仍拥有反应的友方生物作为目标。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  resource(t, "reaction", -1)',
          '  hint(t.name + "：消耗 1 个反应，立即施放其接下来一回合的动作——" + (ring >= 6 ? "施法资源为 1 动作或 1 附赠动作、持续时间不限（可专注/持续多回合）的招式或法术" : "施法资源为 1 动作、持续时间为立即的攻击、招式或法术") + "（PP 等资源照常消耗）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 愤怒粉
  {
    schema: IR_SCHEMA,
    id: 'official.fen-nu-fen',
    name: '愤怒粉',
    description:
      '2 环附赠（触及；3 环 3m）：感知豁免失败进入「恼怒」（2 回合，5 环 1 分钟）：优先用威力最高招式攻击你、对你伤害修正 +1、每个动作 +1 攻击拆解（6 环取消）、智力豁免劣势/感知豁免优势、不受魅惑恐慌畏缩行动限制、三类状态 +2 抗性；4 环命中降低 2+施法调整值一半（至少 2）；5 环成功则下次本招式豁免额外 -1 劣势；6 环可用 1 动作向 3m 锥状所有敌方撒粉（豁免劣势）。',
    meta: { ring: 2, power: 0, elemType: '虫', costPP: 60 },
    params: [
      { key: '群体撒粉', label: '6 环：改用 1 个动作向前方 3m 锥状范围内所有敌方撒粉（所有目标感知豁免劣势）', type: 'bool', default: false },
      { key: '施法调整值', label: '4 环：施法关键属性调整值（用于计算命中降低 2 + 调整值一半，向下取整，至少 2）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '恼怒', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const dur = ring >= 5 ? 10 : 2',
          'const group = ring >= 6 && 群体撒粉',
          'const drop = Math.max(2, 2 + Math.floor((Number(施法调整值) || 0) / 2))',
          'hint("愤怒粉：" + (group ? "6 环群体模式——前方 3m 锥状范围内所有敌方（请选中范围内敌人），其感知豁免具有劣势。" : "触及内单体目标（3 环起 3m）。"))',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (group && isAlly(caster, t)) continue',
          '  const svOpts = {}',
          '  if (group) svOpts.dis = 1',
          '  if (!save(t, "感知", svOpts).ok) {',
          '    status(t, "恼怒", dur)',
          '    if (ring >= 4) attrMod(t, "命中", -drop)',
          '    hint(t.name + " 进入「恼怒」" + dur + " 回合：必须优先使用威力最高的招式/法术攻击你（无法攻击时用尽移动力沿安全路线靠近）；对你造成的伤害修正 +1；" + (ring >= 6 ? "不获得额外攻击动作" : "每个动作可多拆 1 个攻击动作") + "；智力豁免劣势、感知豁免优势；不受魅惑/恐慌/畏缩的行动限制（不直接移除状态）；获得迷离/魅惑、恍惚/恐慌、畏缩/震慑 +2 抗性" + (ring >= 4 ? "；命中 -" + drop : "") + "；每回合开始可再感知豁免解除（被附加后的第一个自身回合不可）。")',
          '  } else if (ring >= 5) {',
          '    hint(t.name + " 感知豁免成功：5 环起其对下次本招式的感知豁免具有额外 -1 劣势（持续 1 回合）。")',
          '  }',
          '}',
          'hint("愤怒粉：每个角色同时只能被一个嘲讽类效应影响；与庇护术等阻止接触/攻击的效应不能共存；不被发现地使用时改为剧情心烦意乱效果（由 DM 裁定）。")'
        ].join('\n')
      }
    ]
  },

  // 扫尾拍打
  {
    schema: IR_SCHEMA,
    id: 'official.sao-wei-pai-da',
    name: '扫尾拍打',
    description:
      '1 环 30/35/45 一般物理钝击（触及）：1+1d4（4 环 1d3+1d4、6 环 2d4）次；2 环起攻击后 ≥1 次伤害则感知豁免失败叠等同伤害次数的畏缩（5 环 ×2），对畏缩目标 +0.5；3 环 ≥5 次伤害则豁免劣势；6 环对震慑目标 +1 且攻击次数掷两次取高。',
    meta: { ring: 1, power: 30, elemType: '一般', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const pFirst = ring <= 3 ? [0, 30, 35, 45][ring] : 45 + 10 * (ring - 3)',
          'const pOther = [0, 30, 35, 45, 45, 45, 45][ring] ?? 30',
          'for (const t of targets) {',
          '  let hits = 0',
          '  if (ring >= 6) {',
          '    const a = randInt(1, 4) + randInt(1, 4)',
          '    hits = t.hasStatus("震慑") ? Math.max(a, randInt(1, 4) + randInt(1, 4)) : a',
          '  } else if (ring >= 4) {',
          '    hits = randInt(1, 3) + randInt(1, 4)',
          '  } else {',
          '    hits = 1 + randInt(1, 4)',
          '  }',
          '  const mod = ring >= 6 && t.hasStatus("震慑") ? 1 : t.hasStatus("畏缩") ? 0.5 : 0',
          '  let hurt = 0',
          '  for (let i = 0; i < hits; i++) {',
          '    const r = damage(t, i === 0 ? pFirst : pOther, { type: "一般", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '    if (r.damage > 0) hurt++',
          '  }',
          '  if (ring >= 2 && hurt > 0) {',
          '    const svOpts = {}',
          '    if (ring >= 3 && hurt >= 5) svOpts.dis = 1',
          '    if (!save(t, "感知", svOpts).ok) status(t, "畏缩", ring >= 5 ? hurt * 2 : hurt)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 找伙伴
  {
    schema: IR_SCHEMA,
    id: 'official.zhao-huo-ban',
    name: '找伙伴',
    description:
      '4 环（12m，专注至多 1 分钟）：与目标建立连接，魅力豁免可抵抗；期间你或目标受到能力等级/移动力直接升降或获得常见累积/持续状态时对方同步获得；你因失能等中断专注时先让目标获得该状态再中断；临时来源状态在连接断开且不再满足条件时立刻消失；升环每多 1 环多连接 1 个目标。',
    meta: { ring: 4, power: 0, elemType: '妖精', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '找伙伴·连接', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (!isAlly(caster, t) && save(t, "魅力").ok) { hint(t.name + " 魅力豁免成功：不受找伙伴连接影响。"); continue }',
          '  status(t, "找伙伴·连接", 10)',
          '  hint("找伙伴：" + t.name + " 与你建立连接（专注至多 1 分钟；每比 4 环多升 1 环可多连接 1 个目标）。期间你或目标受到能力等级/移动力直接上升或下降、或获得常见累积/持续状态时，对方同步获得同样效果；你因失能等中断专注时先让目标获得该状态再中断专注；因专注/环境等临时来源获得的状态在连接断开时若目标不再满足条件立刻消失。请手动同步。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  for (const c of allCreatures()) {',
          '    if (c.hasStatus("找伙伴·连接")) removeStatus(c, "找伙伴·连接")',
          '  }',
          '  hint("找伙伴专注结束：已断开与所有目标的连接（临时来源状态请按规则手动移除）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 报仇
  {
    schema: IR_SCHEMA,
    id: 'official.bao-chou',
    name: '报仇',
    description:
      '3 环（每短休 3 次，触及）：135 威力一般或格斗属性的物理穿刺/特殊伤害（自选）；按队友死亡/濒死/半血等条件自动计算伤害修正（玩家方 +20 至 -12，中立方 0 至 +2）。',
    meta: { ring: 3, power: 135, elemType: '格斗', psType: '物理', costPP: 90, maxCharge: 3, chargeAt: '每短休' },
    params: [
      { key: '属性', label: '选择伤害属性：「一般」或「格斗」', type: 'string', default: '格斗' },
      { key: '类型', label: '选择伤害类型：「物理」或「特殊」', type: 'string', default: '物理' },
      { key: '中立或敌方', label: '施法者为中立或敌方角色时使用简化修正表', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'let n = 0',
          'let dead = 0',
          'let zero = 0',
          'let half = 0',
          'let allFull = true',
          'let allAbove75 = true',
          'let allAbove50 = true',
          'for (const c of allCreatures()) {',
          '  if (c.code === caster.code || !isAlly(caster, c)) continue',
          '  n++',
          '  const isDead = c.dead || c.hp <= 0',
          '  if (isDead) dead++',
          '  if (c.hp <= 0) zero++',
          '  if (c.hpRatio <= 0.5) half++',
          '  if (c.hpRatio < 1) allFull = false',
          '  if (c.hpRatio <= 0.75) allAbove75 = false',
          '  if (c.hpRatio <= 0.5) allAbove50 = false',
          '}',
          'let mod = 0',
          'if (中立或敌方) {',
          '  if (dead > 0) mod = 2',
          '  else if (zero === 1 && half >= 1) mod = 1',
          '  else if (allAbove50) mod = 0',
          '} else {',
          '  const team = n + 1',
          '  if (team >= 4 && n > 0 && dead === n) mod = 20',
          '  else if (team >= 3 && n > 0 && dead === n) mod = 16',
          '  else if (dead >= 1 && zero >= 1) mod = 12',
          '  else if (dead >= 1) mod = 8',
          '  else if (zero >= 2) mod = 6',
          '  else if (zero === 1) mod = 3',
          '  else if (half >= 2) mod = 2',
          '  else if (half === 1) mod = 1',
          '  else if (n > 0 && allFull) mod = -12',
          '  else if (n > 0 && allAbove75) mod = -4',
          '  else mod = 0',
          '}',
          'const elem = String(属性) === "一般" ? "一般" : "格斗"',
          'const phys = String(类型) !== "特殊"',
          'for (const t of targets) {',
          '  if (phys) damage(t, 135, { type: elem, aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '  else damage(t, 135, { type: elem, modifier: mod, attack: "特攻", upcastBonus: false })',
          '}',
          'hint("报仇：按当前队友状态判定伤害修正 " + (mod >= 0 ? "+" : "") + mod + "（" + elem + (phys ? "物理穿刺" : "特殊") + "）。")'
        ].join('\n')
      }
    ]
  },

  // 换档
  {
    schema: IR_SCHEMA,
    id: 'official.huan-dang',
    name: '换档',
    description: '2 环附赠（每短休 1 次，自身）：物攻 +35，且接下来 1 分钟内移动力上升 4m。',
    meta: { ring: 2, power: 0, elemType: '钢', costPP: 60, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '换档', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'attrMod(caster, "物攻", 35)',
          'status(caster, "换档", 10)',
          'hint("换档：物攻 +35，移动力上升 4m，持续 1 分钟。")'
        ].join('\n')
      }
    ]
  },

  // 搏命
  {
    schema: IR_SCHEMA,
    id: 'official.bo-ming',
    name: '搏命',
    description:
      '4 环（触及，每环位 0 PP）：仅在濒死状态可用；0 HP 回合开始死亡豁免前用 1 动作，或目标进入触及范围时用 1 反应，造成 150 威力格斗物理伤害；使用后记一次失败的死亡豁免（若伤势稳定则失去稳定，无需再进行回合开始的死亡豁免）。',
    meta: { ring: 4, power: 150, elemType: '格斗', psType: '物理', costPP: 0 },
    params: [{ key: '反应施放', label: '以 1 个反应施放（目标进入你的触及范围时）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (Number(caster.hp) > 0) hint("搏命：只能在你处于濒死状态（0 HP）时使用；即使濒死也能使用本招式。")',
          'for (const t of targets) {',
          '  damage(t, 150, { type: "格斗", upcastBonus: false })',
          '}',
          'hint("搏命（" + (反应施放 ? "1 反应" : "1 动作 + 每环位 0 PP") + "）：使用后记一次失败的死亡豁免；若此时处于伤势稳定则失去伤势稳定，但不需要再进行一次回合开始的死亡豁免。")'
        ].join('\n')
      }
    ]
  },

  // 暗黑爆破
  {
    schema: IR_SCHEMA,
    id: 'official.an-hei-bao-po',
    name: '暗黑爆破',
    description:
      '1 环 70→130 恶特殊（自身周围 2m，4 环 3m、6 环 5m）：感知豁免失败受伤并命中 -2 1 回合，成功修正 -2；2 环起生成 2 回合（5 环 3 回合）「幻影场」，场内你视为永久隐形（攻击/施法后消失，可 1 附赠或 1 反应重获）；3 环失败 +3 层恍惚且可选不影响队友；5 环场内移动消耗 0.5 倍；6 环对外重度遮蔽/内部 20 层光照不足。',
    meta: { ring: 1, power: 70, elemType: '恶', psType: '特殊', costPP: 30 },
    params: [{ key: '不影响队友', label: '3 环：本招式与幻影场不对你的队友造成影响', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '暗黑爆破·目眩', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: -2, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 80, 100, 110, 120, 130][ring] ?? 70',
          'const rad = ring >= 6 ? 5 : ring >= 4 ? 3 : 2',
          'hint("暗黑爆破：自身周围 " + rad + "m 范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 3 && 不影响队友 && isAlly(caster, t)) continue',
          '  const sv = save(t, "感知")',
          '  damage(t, p, { type: "恶", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "暗黑爆破·目眩", 1)',
          '    if (ring >= 3) status(t, "恍惚", 3)',
          '  }',
          '}',
          'if (ring >= 2) {',
          '  const rounds = ring >= 5 ? 3 : 2',
          '  const centerPt = { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }',
          '  zone.create({ name: "幻影场", radius: rad, center: centerPt, rounds: rounds, maxPerOwner: 1 })',
          '  hint("暗黑爆破：已生成「幻影场」（普通场地状态，半径 " + rad + "m，持续 " + rounds + " 回合，同一施术者最多 1 片）。场内你视为永久隐形（受击不解除，受识破隐形/妖火等影响除外；攻击、施法或使用招式后消失，可用 1 附赠动作或 1 反应重获）" + (ring >= 5 ? "；场内移动基础移动力消耗 0.5 倍" : "") + (ring >= 6 ? "；幻影场对外界视为重度遮蔽，内部拥有 20 层光照不足（你无视，3 环效果可让队友也无视）" : "") + "。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 暴风
  {
    schema: IR_SCHEMA,
    id: 'official.bao-feng',
    name: '暴风',
    description:
      '3 环 150→190 飞行特殊（每短休 1 次，6 环 5 回合冷却；12m 点半径 3m，5 环 4m）：敏捷豁免失败受伤 +2 层困惑，成功修正 -2；对困惑目标 +0.5；风力 ≥6 层时豁免劣势；4 环起生成 1 分钟暴风区域（8 层起风仅敌 / 8 层气压上升仅友，6 环 10 层）；5 环失败后力量豁免失败被拉向中心 6m。',
    meta: { ring: 3, power: 150, elemType: '飞行', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [{ key: '区域效果', label: '4 环：暴风区域效果——「起风」（仅敌方受影响，8 层；6 环 10 层）或「气压上升」（仅友方受益）', type: 'string', default: '起风' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 150, 165, 180, 190][ring] ?? 150',
          'const rad = ring >= 5 ? 4 : 3',
          'const windUp = Number(env.get("气压上升")) || 0',
          'const windDown = Number(env.get("气压下降")) || 0',
          'const windy = windUp >= 6 || windDown >= 6',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'hint("暴风：12m 内指定点周围 " + rad + "m 半径范围内所有目标（请用瞄准点并把范围内目标选中）。" + (windy ? "当前风力 ≥6 层，目标敏捷豁免具有劣势。" : ""))',
          'for (const t of targets) {',
          '  const svOpts = {}',
          '  if (windy) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  const conf = t.hasStatus("困惑") ? 0.5 : 0',
          '  damage(t, p, { type: "飞行", noAttackRoll: true, modifier: conf + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "困惑", 2)',
          '    if (ring >= 5 && !save(t, "力量").ok) push(t, 6)',
          '  }',
          '}',
          'if (ring >= 4) {',
          '  const layers = ring >= 6 ? 10 : 8',
          '  const kind = String(区域效果) === "气压上升" ? "气压上升" : "起风"',
          '  zone.create({ name: "暴风区域", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          '  hint("暴风：已生成「暴风区域」（普通场地状态，半径 " + rad + "m，持续 1 分钟，同一施术者最多 1 片）。区域内视为拥有 " + layers + " 层「" + kind + "」：" + (kind === "起风" ? "只有敌方生物会受到该状态的负面影响" : "只有友方生物才能享受该状态的正面影响") + "。")',
          '}',
          'if (ring >= 5) hint("5 环：未通过敏捷豁免的目标若力量豁免失败，则被暴风中心吸引向中心强制位移 6m（不会越过中心，停留在最近的未被占据位置）。")',
          'if (ring >= 6) {',
          '  setCooldown(caster, moveName, 5)',
          '  hint("6 环：本招式不受每短休一次限制，改为 5 回合冷却（已设置冷却 5 回合）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 木角
  {
    schema: IR_SCHEMA,
    id: 'official.mu-jiao',
    name: '木角',
    description:
      '2 环 85→130 草物理穿刺（触及）：回复有效伤害 50% HP（4 环起攻击流血目标改为 75%，≥5 层流血 100%）；体质豁免失败 +2 层流血（3 环 3 层，上限 10；6 环成功也 +1 层）；5 环对流血目标伤害后物攻与特攻 -15；6 环可用攻击动作。',
    meta: { ring: 2, power: 85, elemType: '草', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 115, 125, 130][ring] ?? 85',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "草", aspect: "穿刺", upcastBonus: false })',
          '  if (r.damage > 0) {',
          '    const had = Number(t.status("流血")) || 0',
          '    let ratio = 0.5',
          '    if (ring >= 4 && had > 0) ratio = had >= 5 ? 1 : 0.75',
          '    heal(caster, Math.floor(r.damage * ratio))',
          '    if (ring >= 5 && had > 0) {',
          '      attrMod(t, "物攻", -15)',
          '      attrMod(t, "特攻", -15)',
          '    }',
          '  }',
          '  if (r.damage > 0) {',
          '    const sv = save(t, "体质")',
          '    if (!sv.ok) status(t, "流血", ring >= 3 ? 3 : 2)',
          '    else if (ring >= 6) status(t, "流血", 1)',
          '  }',
          '}',
          'hint("木角：回复量为本次有效伤害的 50%" + (ring >= 4 ? "（攻击流血目标 75%、≥5 层流血 100%）" : "") + "；流血上限 10 层" + (ring >= 6 ? "；6 环可用攻击动作使用本招式" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 杂技
  {
    schema: IR_SCHEMA,
    id: 'official.za-ji',
    name: '杂技',
    description:
      '1 环 85→175 飞行物理钝击（触及，1 动作 + 3m 移动力）：可先进行 DC 12+环位 敏捷技术检定，成功伤害修正 +1 否则 -1；成功时 2 环移动不耗移动力且无借机、4 环 +1 优势、5 环回避 +5、6 环命中减值无效并获得回避动作效果。',
    meta: { ring: 1, power: 85, elemType: '飞行', psType: '物理', costPP: 30 },
    params: [{ key: '敏捷检定', label: '施放前的敏捷技术检定（DC 12+环位）结果：「未检定」/「成功」/「失败」', type: 'string', default: '未检定' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const res = String(敏捷检定)',
          'const ok = res === "成功"',
          'const tried = ok || res === "失败"',
          'const mod = tried ? (ok ? 1 : -1) : 0',
          'if (tried) hint("杂技：敏捷技术检定 DC " + (12 + ring) + " " + res + " → 伤害修正 " + (mod >= 0 ? "+" : "") + mod + "。")',
          'for (const t of targets) {',
          '  const opts = { type: "飞行", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '  if (ok && ring >= 4) opts.adv = 1',
          '  if (ok && ring >= 6) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '}',
          'if (ring >= 2) hint("2 环" + (ok ? "（检定成功）" : "") + "：施放时可不消耗移动力直线移动到目标附近直至其进入触及（施法资源仍需 3m 移动力）" + (ok ? "，且该移动不会招致借机攻击" : "") + "。")',
          'if (ring >= 3) hint("3 环：可用 1 个攻击动作（+3m 移动力）施放本招式。")',
          'if (ok && ring >= 5) hint("5 环：直到你的下一回合开始，获得回避 +5。")',
          'if (ok && ring >= 6) hint("6 环：本次攻击命中减值无效，并获得一次回避动作的效果。")'
        ].join('\n')
      }
    ]
  },

  // 极寒冰焰：攻击
  {
    schema: IR_SCHEMA,
    id: 'official.ji-han-bing-yan-gong-ji',
    name: '极寒冰焰：攻击',
    description:
      '3 环（1 动作，自身前方 3m 宽 12m 远）：敏捷豁免失败受 65→105 冰特殊 + 85→105 火特殊伤害并获 5 层冻伤与 5 层灼伤（5 环 10+10，且成功也 5+5），成功修正 -2；不受受威胁影响。',
    meta: { ring: 3, power: 65, elemType: '冰', psType: '特殊', costPP: 45 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const pIce = 65 + 10 * (ring - 3)',
          'const pFire = ring >= 4 ? 95 + 10 * (ring - 4) : 85',
          'hint("极寒冰焰：前方 3m 宽 12m 远范围内所有目标（请选中范围内目标）；不受受威胁状态影响。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const mod = sv.ok ? -2 : 0',
          '  damage(t, pIce, { type: "冰", noAttackRoll: true, modifier: mod, ignoreMissPenalty: true, upcastBonus: false })',
          '  damage(t, pFire, { type: "火", noAttackRoll: true, modifier: mod, ignoreMissPenalty: true, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "冻伤", ring >= 5 ? 10 : 5)',
          '    status(t, "灼伤", ring >= 5 ? 10 : 5)',
          '  } else if (ring >= 5) {',
          '    status(t, "冻伤", 5)',
          '    status(t, "灼伤", 5)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 极寒冷焰
  {
    schema: IR_SCHEMA,
    id: 'official.ji-han-leng-yan',
    name: '极寒冷焰',
    description:
      '3 环（1 附赠动作 + 每环位 15 PP，专注至多 2 回合）：获得 1 回合「冷焰蓄力」；专注中且无冷焰蓄力时可用「极寒冰焰：攻击」并结束专注；4 环起专注开始时获 130（6 环 175）威力冰/体质护盾，专注结束时消失；护盾存在时专注豁免具有优势。',
    meta: { ring: 3, power: 130, elemType: '冰', costPP: 45 },
    params: [],
    vars: [{ key: '护盾值', label: '本次极寒冷焰护盾威力', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'self' },
    statuses: [
      { name: '冷焰蓄力', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'status(caster, "冷焰蓄力", 1)',
          'if (ring >= 4) {',
          '  const sp = ring >= 6 ? 175 : 130',
          '  shield(caster, sp, true)',
          '  vars.护盾值 = sp',
          '  hint("极寒冷焰：给予自身 " + sp + " 威力护盾（冰，体质），专注结束时消失；护盾存在时你对本招式的专注豁免具有优势（包括一次攻击击破护盾时的那次豁免）。")',
          '} else {',
          '  vars.护盾值 = 0',
          '}',
          'hint("极寒冷焰：1 附赠动作 + 每环位 15 PP，专注至多 2 回合；已获得 1 回合「冷焰蓄力」。当你专注且不具有冷焰蓄力时，可使用对应环位的「极寒冰焰：攻击」（同施法关键属性）并结束专注。")'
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
          '    hint("极寒冷焰专注结束：已移除对应护盾。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 棉花防守
  {
    schema: IR_SCHEMA,
    id: 'official.mian-hua-fang-shou',
    name: '棉花防守',
    description: '2 环（每短休 2 次，1 动作，自身）：用绒毛包裹自身，获得物防 +55。',
    meta: { ring: 2, power: 0, elemType: '草', costPP: 60, maxCharge: 2, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: ['attrMod(caster, "物防", 55)', 'hint("棉花防守：自身物防 +55。")'].join('\n')
      }
    ]
  },

  // 欺诈
  {
    schema: IR_SCHEMA,
    id: 'official.qi-zha',
    name: '欺诈',
    description:
      '1 环附赠（每短休 1 次，3 环 2 次，触及）：智力豁免失败——若你的物攻变化等级低于目标则提升至与目标相同（5 环目标等量下降，最多降至其基准）；否则本回合内你对目标的近战攻击相关豁免具有劣势（3 环获得优势，5 环持续 1 回合并作用于所有近战攻击）。',
    meta: { ring: 1, power: 0, elemType: '恶', costPP: 30, maxCharge: 1, maxChargeByRing: { 3: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (save(t, "智力").ok) { hint(t.name + " 智力豁免成功：欺诈失败。"); continue }',
          '  const mine = levelOf(caster, "物攻")',
          '  const theirs = levelOf(t, "物攻")',
          '  if (mine < theirs) {',
          '    const diff = theirs - mine',
          '    levelMod(caster, "物攻", diff)',
          '    if (ring >= 5) {',
          '      const base = levelBaseOf(t, "物攻")',
          '      const cur = levelOf(t, "物攻")',
          '      const drop = Math.min(diff, Math.max(0, cur - base))',
          '      if (drop > 0) levelMod(t, "物攻", -drop)',
          '      hint(t.name + "：你的物攻变化等级 +" + diff + "（提升至与目标相同）；5 环起目标等量下降 " + drop + "（最多降至其基准值 " + base + "）。")',
          '    } else {',
          '      hint(t.name + "：你的物攻变化等级 +" + diff + "（提升至与目标相同）。")',
          '    }',
          '  } else {',
          '    if (ring >= 5) {',
          '      nextAttackMod(caster, { adv: 1, uses: 1 })',
          '      hint(t.name + "：5 环——本回合你对目标的近战攻击具有优势，且目标对该攻击相关豁免具有劣势（持续至目标下下回合开始）。")',
          '    } else if (ring >= 3) {',
          '      nextAttackMod(caster, { adv: 1, uses: 1 })',
          '      hint(t.name + "：本回合你对目标（处于触及内）的近战攻击具有优势。")',
          '    } else {',
          '      hint(t.name + "：本回合你对其下一次近战攻击（目标处于触及内）的相关豁免具有劣势。")',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 毒液冲击
  {
    schema: IR_SCHEMA,
    id: 'official.du-ye-chong-ji',
    name: '毒液冲击',
    description:
      '3 环 65（6 环 85）毒特殊（12m 受威胁）：目标每有 1 层中毒伤害修正 +0.2（剧毒视为 20 层），每有 1 种「被下毒」状态 +1，总加成上限 +4（6 环 +8）。',
    meta: { ring: 3, power: 65, elemType: '毒', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 85 : 65',
          'const cap = ring >= 6 ? 8 : 4',
          'for (const t of targets) {',
          '  const pos = (Number(t.status("中毒")) || 0) + ((Number(t.status("剧毒")) || 0) > 0 ? 20 : 0)',
          '  let m = 0.2 * pos',
          '  if (t.hasStatus("被下毒")) m += 1',
          '  const mod = Math.min(cap, m)',
          '  damage(t, p, { type: "毒", modifier: mod, upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 污泥波
  {
    schema: IR_SCHEMA,
    id: 'official.wu-ni-bo',
    name: '污泥波',
    description:
      '3 环 115→150 毒特殊（自身周围 3m）：敏捷豁免失败受伤并 +3 层中毒，成功修正 -2；4 环每层中毒伤害修正 +0.1（最多 +1）；5 环失败后体质豁免失败再 +3 层中毒；6 环该次失败改为立即结算中毒与剧毒伤害（不扣层数）再 +5 层中毒。',
    meta: { ring: 3, power: 115, elemType: '毒', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'hint("污泥波：自身周围 3m 范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const sv = save(t, "敏捷")',
          '  let mod = sv.ok ? -2 : 0',
          '  if (ring >= 4) mod += Math.min(1, 0.1 * (Number(t.status("中毒")) || 0))',
          '  damage(t, p, { type: "毒", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (sv.ok) continue',
          '  status(t, "中毒", 3)',
          '  if (ring >= 5 && !save(t, "体质").ok) {',
          '    if (ring >= 6) {',
          '      if ((Number(t.status("中毒")) || 0) > 0) tickStatus(t, "中毒")',
          '      if ((Number(t.status("剧毒")) || 0) > 0) tickStatus(t, "剧毒")',
          '      status(t, "中毒", 5)',
          '    } else {',
          '      status(t, "中毒", 3)',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 治愈波动
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-yu-bo-dong',
    name: '治愈波动',
    description:
      '1 环 80→140 治疗（12m 单体）：2 环可改为目标点 1.5m 范围群体治疗（修正 -2）；4 环治疗后驱散一种常见负面累积状态 5 层；5 环可用附赠动作施放（修正 -2）；6 环治疗后一项低于基准的能力弱化向基准回归 10，群体范围改为 3m 及波动路径。',
    meta: { ring: 1, power: 80, elemType: '超能力', costPP: 30 },
    params: [
      { key: '群体治疗', label: '2 环：改为治疗目标点 1.5m 范围内所有友方（6 环 3m 及路径，治疗修正 -2）', type: 'bool', default: false },
      { key: '附赠施放', label: '5 环：改用 1 个附赠动作施放（治疗修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const bonus = ring >= 5 && 附赠施放',
          'const group = ring >= 2 && 群体治疗',
          'const mod = (group ? -2 : 0) + (bonus ? -2 : 0)',
          'if (bonus) resource(caster, "bonusAction", -1)',
          'hint("治愈波动：" + (group ? "目标点周围 " + (ring >= 6 ? "3m 及波动路径宽 1m 内的友方" : "1.5m 内的所有友方") + "（请选中范围内友方）" : "12m 内单个目标") + "；治疗" + (mod !== 0 ? "修正 " + mod : "") + (bonus ? "（已扣除 1 附赠动作）" : "") + "。")',
          'const negs = ["中毒", "灼伤", "冻伤", "溶解", "破防", "麻痹", "瞌睡", "潮湿", "干燥", "寒冷", "炎热", "困惑", "畏缩", "恍惚", "迷离", "腐蚀", "信息素", "看破", "共振", "诅咒", "流血"]',
          'for (const t of targets) {',
          '  heal(t, p, { modifier: mod })',
          '  if (ring >= 4) {',
          '    for (const s of negs) {',
          '      if ((Number(t.status(s)) || 0) > 0) { removeStatus(t, s, 5); break }',
          '    }',
          '  }',
          '  if (ring >= 6) {',
          '    for (const stat of ["物攻", "物防", "特攻", "特防", "速度"]) {',
          '      const cur = levelOf(t, stat)',
          '      const base = levelBaseOf(t, stat)',
          '      if (cur < base) { levelMod(t, stat, Math.min(10, base - cur)); break }',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 清除之烟
  {
    schema: IR_SCHEMA,
    id: 'official.qing-chu-zhi-yan',
    name: '清除之烟',
    description:
      '1 环 40→85 毒特殊（自身周围 3m，2 环 4m、5 环 6m）：魅力豁免失败使各项能力变化等级朝各自基准值回归 20 层（4 环 30、6 环 40）；2 环不受受威胁影响；3 环可选不伤害友方（其魅力豁免自动成功）；升环 DC +1。',
    meta: { ring: 1, power: 40, elemType: '毒', psType: '特殊', costPP: 30 },
    params: [{ key: '不伤害友方', label: '3 环：不对友方造成伤害（友方魅力豁免视为自动成功）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 40, 50, 65, 70, 80, 85][ring] ?? 40',
          'const rad = ring >= 5 ? 6 : ring >= 2 ? 4 : 3',
          'const reduce = ring >= 6 ? 40 : ring >= 4 ? 30 : 20',
          'hint("清除之烟：距离你 " + rad + "m 范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  const ally = t.code !== caster.code && isAlly(caster, t)',
          '  if (ally && ring >= 3 && 不伤害友方) continue',
          '  const opts = { type: "毒", noAttackRoll: true, upcastBonus: false }',
          '  if (ring >= 2) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '  if (save(t, "魅力").ok) continue',
          '  for (const stat of ["物攻", "物防", "特攻", "特防", "速度"]) {',
          '    const cur = levelOf(t, stat)',
          '    const base = levelBaseOf(t, stat)',
          '    if (cur === base) continue',
          '    const step = Math.min(reduce, Math.abs(cur - base))',
          '    levelMod(t, stat, cur > base ? -step : step)',
          '  }',
          '  hint(t.name + " 魅力豁免失败：各项能力变化等级朝各自基准值回归 " + reduce + " 层。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 火之舞
  {
    schema: IR_SCHEMA,
    id: 'official.huo-zhi-wu',
    name: '火之舞',
    description:
      '1 环 85→175 火特殊（触及，1 动作 + 1m 移动力）：之后可进行 DC 12+环位 敏捷检定，成功特攻 +35（6 环 +45；每短休限 1 次，6 环 2 次，失败不耗次数）；3 环成功移动不招致借机 1 回合；4 环可用攻击动作；5 环成功获得回避动作效果至下回合开始；6 环可攻击前检定并选择攻击触及内所有目标（修正 -2）。',
    meta: { ring: 1, power: 85, elemType: '火', psType: '特殊', costPP: 30 },
    params: [
      { key: '敏捷检定', label: '攻击后的敏捷检定（DC 12+环位）结果：「未检定」/「成功」/「失败」', type: 'string', default: '未检定' },
      { key: '群体攻击', label: '6 环：检定成功时可改为攻击触及范围内所有目标（伤害修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '火之舞·无影', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, noOpportunity: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const res = String(敏捷检定)',
          'const ok = res === "成功"',
          'const group = ring >= 6 && 群体攻击 && ok',
          'const mod = group ? -2 : 0',
          'if (group) hint("火之舞 6 环：攻击触及范围内所有目标，伤害修正 -2。")',
          'for (const t of targets) {',
          '  damage(t, p, { type: "火", modifier: mod, upcastBonus: false })',
          '}',
          'if (ok) {',
          '  const gain = ring >= 6 ? 45 : 35',
          '  attrMod(caster, "特攻", gain)',
          '  hint("火之舞：敏捷检定成功（DC " + (12 + ring) + "）→ 特攻 +" + gain + "（每短休限享受 " + (ring >= 6 ? "2" : "1") + " 次增益，检定失败不消耗次数）。")',
          '  if (ring >= 3) status(caster, "火之舞·无影", 1)',
          '  if (ring >= 5) hint("5 环：直到你的下一回合开始，获得一次回避动作的效果。")',
          '} else if (res === "失败") {',
          '  hint("火之舞：敏捷检定失败（DC " + (12 + ring) + "）→ 未获得特攻增益，且不消耗每短休次数。")',
          '}',
          'if (ring >= 2) hint("2 环：施法关键属性可选择 敏捷/智力/感知/魅力。")',
          'if (ring >= 4) hint("4 环：可用 1 个攻击动作（+1m 移动力）施放本招式。")'
        ].join('\n')
      }
    ]
  }
]
