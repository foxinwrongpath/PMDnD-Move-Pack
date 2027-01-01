/**
 * batch-03：第一世代（20 招）。
 * 含屏障类（光墙 / 反射壁）、多段/多环攻击、反应类（双倍奉还）、专注增益（变圆/变小/变硬/变身/冲浪）与 6 环特殊条款（以 hint 收口）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'
import { makeAttackMove } from '../../../factory'

/** 光墙 / 反射壁 共用的屏障生成器：专注 + 范围护盾 + 固定属性加成 + 专注结束清理 */
function makeBarrierMove(spec: { id: string; name: string; stat: '物防' | '特防'; description: string }): MoveProgram {
  return {
    schema: IR_SCHEMA,
    id: spec.id,
    name: spec.name,
    description: spec.description,
    meta: {
      ring: 3,
      power: 170,
      elemType: '超能力',
      psType: '特殊',
      costPP: 90,
      maxCharge: 1,
      maxChargeByRing: { 5: 2 },
      chargeAt: '每短休'
    },
    params: [],
    vars: [
      { key: '屏障护盾', label: '本次施放的护盾值', scope: 'caster', initial: 0, lifetime: 'cast' },
      { key: '屏障属性加成', label: '本次施放的属性加成', scope: 'caster', initial: 0, lifetime: 'cast' }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          `const p = [0, 0, 0, 170, 190, 200, 215][ring] ?? 170`,
          `const bonusVal = ring >= 6 ? 100 : 50`,
          `const rad = ring >= 5 ? 6 : 3`,
          `vars.屏障护盾 = p`,
          `vars.屏障属性加成 = bonusVal`,
          `concentrate(caster)`,
          `for (const t of targets) {`,
          `  shield(t, p)`,
          `  attrMod(t, ${JSON.stringify(spec.stat)}, bonusVal)`,
          `}`,
          `hint(${JSON.stringify(spec.name)} + "：请选中范围内（" + rad + "m）的所有友方（含自己）；护盾持续 10 回合，目标回合开始时若离开中心超过 " + rad + "m，请手动移除其护盾与 " + ${JSON.stringify(spec.stat)} + " +" + bonusVal + " 修正。")`
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          `if (target.code === caster.code) {`,
          `  const p = vars.屏障护盾`,
          `  const b = vars.屏障属性加成`,
          `  if (p > 0 || b > 0) {`,
          `    for (const c of allCreatures()) {`,
          `      if (c.code === caster.code || isAlly(caster, c)) {`,
          `        removeShield(c, p)`,
          `        attrMod(c, ${JSON.stringify(spec.stat)}, -b)`,
          `      }`,
          `    }`,
          `    vars.屏障护盾 = 0`,
          `    vars.屏障属性加成 = 0`,
          `    hint(${JSON.stringify(spec.name)} + " 专注结束：已移除所有友方的护盾与 " + ${JSON.stringify(spec.stat)} + " 加成（若同时存在其他来源护盾，请手动核对剩余值）。")`,
          `  }`,
          `}`
        ].join('\n')
      }
    ]
  }
}

export const BATCH_03: MoveProgram[] = [
  makeBarrierMove({
    id: 'official.guang-qiang',
    name: '光墙',
    stat: '特防',
    description:
      '3 环起（每短休 1 次，5 环起 2 次）：专注至多 10 回合，给予 3m（5 环 6m）内友方 170 威力护盾（逐环 190/200/215），护盾存在时特防 +50（6 环 +100）；专注中断时全部消失。'
  }),

  // 冰冻拳
  {
    schema: IR_SCHEMA,
    id: 'official.bing-dong-quan',
    name: '冰冻拳',
    description:
      '1 环起冰属性近战徒手攻击（85→175 威力物理钝击）：体质豁免失败附加冻伤（2 环 3 层、5 环 5 层）；3 环暴击阈值 -1；4 / 6 环目标每 5 / 3 层冻伤使攻击原始掷骰 +1（至多 +20）。',
    meta: { ring: 1, power: 85, elemType: '冰', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const opts = { type: "冰", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 3) opts.critThreshold = 19',
          '  if (ring >= 4) {',
          '    const frost = t.status("冻伤")',
          '    const per = ring >= 6 ? 3 : 5',
          '    opts.naturalBonus = Math.min(20, Math.floor(frost / per))',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && !save(t, "体质").ok) {',
          '    const n = ring >= 5 ? 5 : ring >= 2 ? 3 : 2',
          '    status(t, "冻伤", n)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 冲浪
  {
    schema: IR_SCHEMA,
    id: 'official.chong-lang',
    name: '冲浪',
    description:
      '3 环起自选：巨浪冲向选中的目标（敏捷豁免失败受 115→150 威力水特殊伤害，成功伤害修正 -2；5 环失败加 3 层潮湿），或进入专注「冲浪」状态（移动力 +2m、敏捷豁免优势）；巨浪受妨碍/专注中断后的体操检定等由 DM 裁定。',
    meta: { ring: 3, power: 115, elemType: '水', psType: '特殊', costPP: 90 },
    params: [{ key: '模式', label: '模式：攻击（巨浪冲击）/ 乘浪（进入冲浪状态）', type: 'string', default: '攻击' }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      {
        name: '冲浪',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        movMdf: 2,
        abilitySaveMdf: { 敏捷: 1 }
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'if (模式 === "乘浪") {',
          '  concentrate(caster)',
          '  status(caster, "冲浪", 10)',
          '  hint("冲浪状态：移动力 +2m、不受困难地形影响、敏捷豁免优势；受伤时的专注豁免使用敏捷调整值；巨浪受妨碍或专注中断时进行体操检定（DC=专注 DC 或 10），失败则倒地。")',
          '  if (ring >= 4) hint("4 环起：可承载友方/物品；友方近身时可花 0.5 倍移动力登上巨浪，或你以 1 附赠动作抬起目标。")',
          '  if (ring >= 6) hint("6 环：巨浪可继续乘坐并冲撞目标；巨浪高度至多 3m（高地优势）。")',
          '} else {',
          '  for (const t of targets) {',
          '    const sv = save(t, "敏捷")',
          '    const r = damage(t, p, { type: "水", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '    if (ring >= 5 && !sv.ok && r.hit) status(t, "潮湿", 3)',
          '  }',
          '  hint("冲浪攻击范围：你前方 5m 宽 3m 远矩形；若地图可控请自行框选范围内目标。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && target.hasStatus("冲浪")) {',
          '  removeStatus(target, "冲浪")',
          '  hint("冲浪专注结束：请进行 DC=专注 DC（非专注失败则 DC 10）的体操检定，失败则倒地；若仍保持专注可再次花费 1 动作乘上巨浪。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 刺耳声
  {
    schema: IR_SCHEMA,
    id: 'official.ci-er-sheng',
    name: '刺耳声',
    description:
      '1 环起（每短休 1 次：2 环 2 次、4 环 3 次）：周围 3m（4 环 6m、6 环 12m）内其他目标感知豁免（劣势）失败则物防 -35（3 环 -45、5 / 6 环 -55）；6 环对敌方且失败者下回合开始前无法使用反应，通过仍物防 -25。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '力场',
      psType: '特殊',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { 2: 2, 4: 3 },
      chargeAt: '每短休'
    },
    params: [{ key: '不影响友方', label: '4 环起：不对友方生物造成影响', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      {
        name: '刺耳声·禁反应',
        accumulate: false,
        stack: 1,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        reactionMdf: -1
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const pen = ring >= 5 ? 55 : ring >= 3 ? 45 : 35',
          'const radius = ring >= 6 ? 12 : ring >= 4 ? 6 : 3',
          'hint("刺耳声范围：你周围 " + radius + "m 内能听见声音的其他目标（选多个目标分别结算）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (不影响友方 && isAlly(caster, t)) continue',
          '  const sv = save(t, "感知", { dis: 1 })',
          '  if (!sv.ok) {',
          '    attrMod(t, "物防", -pen)',
          '    if (ring >= 6) status(t, "刺耳声·禁反应", 1)',
          '  } else if (ring >= 6) {',
          '    attrMod(t, "物防", -25)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 剧毒
  {
    schema: IR_SCHEMA,
    id: 'official.ju-du',
    name: '剧毒',
    description:
      '3 环起对 12m 内目标施加毒素：体质豁免失败获得 10 层中毒（5 环改为剧毒，成功仍 5 层中毒；6 环成功仍 10 层）；4 环附加「被下毒」；6 环对已剧毒目标失败时立即结算剧毒伤害并产生 2m 毒素迸发（提示）。',
    meta: { ring: 3, power: 0, elemType: '毒', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (ring >= 3) hint("剧毒：若你拥有至少 30 点毒属性一致加成（STAB），目标的体质豁免具有劣势，请手动改为劣势或自行判断。")',
          'if (ring >= 6) hint("6 环：若目标处于剧毒状态且本次体质豁免失败，其剧毒立即结算一次伤害，并对目标周围 2m 其他目标产生毒素迸发（体质豁免失败 10 层中毒 / 成功 5 层中毒），请手动选择范围目标结算。")',
          'for (const t of targets) {',
          '  const alreadyToxic = t.hasStatus("剧毒")',
          '  const sv = save(t, "体质")',
          '  if (!sv.ok) {',
          '    if (ring >= 5) {',
          '      status(t, "剧毒", 1)',
          '    } else {',
          '      status(t, "中毒", 10)',
          '    }',
          '    if (ring >= 4) status(t, "被下毒", 1)',
          '    if (ring >= 6 && alreadyToxic) {',
          '      tickStatus(t, "剧毒")',
          '      hint(t.name + " 的剧毒立即结算一次伤害，并请结算 2m 毒素迸发。")',
          '    }',
          '  } else {',
          '    if (ring >= 6) {',
          '      status(t, "中毒", 10)',
          '    } else if (ring >= 5) {',
          '      status(t, "中毒", 5)',
          '    }',
          '  }',
          '}',
          'hint("剧毒对食物/水源的污染效果（使饮用者获得被下毒至下一次长休）请由 DM 手动记录。")'
        ].join('\n')
      }
    ]
  },

  // 劈开
  {
    schema: IR_SCHEMA,
    id: 'official.pi-kai',
    name: '劈开',
    description:
      '1 环起带优势的近战挥砍（75→130 威力一般物理）：3 环起命中后体质豁免失败附加 3 层流血（叠加上限 5）；4 环起目标每 2 层流血暴击阈值 -1（至多 -2）；6 环对无流血目标豁免劣势、对有流血目标每 2 层额外 +1 优势（至多 +2）。',
    meta: { ring: 1, power: 75, elemType: '一般', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 85, 100, 110, 120, 130][ring] ?? 75',
          'if (ring >= 2) hint("2 环起：预备本招式时获得同环位派生招式「劈开：普通攻击」，解除预备时移除（请在招式库手动添加/移除）。")',
          'for (const t of targets) {',
          '  const bleed = t.status("流血")',
          '  const opts = { type: "一般", aspect: "挥砍", adv: 1, upcastBonus: false }',
          '  if (ring >= 4 && bleed > 0) opts.critThreshold = 20 - Math.min(2, Math.floor(bleed / 2))',
          '  if (ring >= 6 && bleed > 0) opts.adv = 1 + Math.min(2, Math.floor(bleed / 2))',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 3 && r.hit) {',
          '    const svOpts = {}',
          '    if (ring >= 6 && bleed === 0) svOpts.dis = 1',
          '    if (!save(t, "体质", svOpts).ok) {',
          '      const cur = t.status("流血")',
          '      const add = Math.max(0, Math.min(5 - cur, 3))',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '  if (ring >= 5 && r.crit) hint("5 环：劈开暴击时攻击掷骰额外 +5（请手动在掷骰结果上追加）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 劈开：普通攻击
  makeAttackMove({
    id: 'official.pi-kai-pu-tong-gong-ji',
    name: '劈开：普通攻击',
    description: '2 环起专用普通攻击（1 攻击动作，视为近战徒手或武器普通攻击）：造成 110→175 威力一般物理挥砍伤害。',
    meta: { ring: 2, power: 110, elemType: '一般', psType: '物理', costPP: 60 },
    powerByRing: { 2: 110, 3: 135, 4: 150, 5: 165, 6: 175 },
    aspect: '挥砍'
  }),

  // 双倍奉还
  {
    schema: IR_SCHEMA,
    id: 'official.shuang-bei-feng-huan',
    name: '双倍奉还',
    description:
      '3 环反应：进入「双倍奉还」状态（至下回合开始），期间记录每次受到的物理伤害；状态结束时自动以记录的伤害量换算额外威力（每 0.25% 最大 HP = 1 威力）进行一次反击（4 环可远程、6 环加成 +1 等由 DM 确认）。',
    meta: { ring: 3, power: 0, elemType: '格斗', psType: '特殊', costPP: 90 },
    params: [],
    vars: [
      { key: '奉还伤害', label: '本次状态期间记录的物理伤害总量', scope: 'caster', initial: 0, lifetime: 'encounter' },
      { key: '奉还对象', label: '最后攻击你的生物代码', scope: 'caster', initial: '', lifetime: 'encounter' }
    ],
    target: { mode: 'self' },
    statuses: [
      {
        name: '双倍奉还',
        accumulate: false,
        stack: 1,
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
          'status(caster, "双倍奉还", 1)',
          'vars.奉还伤害 = 0',
          'vars.奉还对象 = ""',
          'hint("双倍奉还：状态持续至你的下回合开始（6 环至下下回合开始）；期间每次受到物理伤害会记录伤害量；可主动结束状态（移除状态时自动触发反击）；失能则移除且不反击。")'
        ].join('\n')
      },
      {
        on: 'onDamageIncoming',
        code: [
          'if (target.code === caster.code && target.hasStatus("双倍奉还") && ctx.damageDef === "物防") {',
          '  addVar(caster, "奉还伤害", amount)',
          '  if (attacker && attacker.code) setVar(caster, "奉还对象", attacker.code)',
          '}'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "双倍奉还") {',
          '  const total = vars.奉还伤害',
          '  if (total > 0) {',
          '    const bonus = Math.floor(total * 400 / Math.max(1, target.maxHP))',
          '    const foe = getCreature(vars.奉还对象)',
          '    if (foe && bonus > 0) {',
          '      damage(foe, bonus, { type: "格斗", aspect: "钝击", upcastBonus: false })',
          '      hint("双倍奉还反击：对 " + foe.name + " 追加 " + bonus + " 威力额外伤害（继承徒手/武器普通攻击掷骰，请核对普通攻击部分）。")',
          '    } else if (bonus > 0) {',
          '      hint("双倍奉还反击：额外伤害威力 " + bonus + "，请手动对目标结算（未找到最后攻击者）。")',
          '    }',
          '  }',
          '  setVar(caster, "奉还伤害", 0)',
          '  setVar(caster, "奉还对象", "")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 双针
  {
    schema: IR_SCHEMA,
    id: 'official.shuang-zhen',
    name: '双针',
    description:
      '1 环起向最多 2 个目标各射出 1 根针（35→70 威力虫物理穿刺）：受到伤害的目标体质豁免失败获得 2 层中毒（3 环 3 层、6 环 6 层）；2 环起另一次体质豁免失败获得麻痹（5 环 3 层、6 环 6 层）；4 / 6 环双针同目标或 6 环单针均使豁免劣势。',
    meta: { ring: 1, power: 35, elemType: '虫', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 35, 45, 55, 60, 65, 70][ring] ?? 35',
          'if (targets.length === 0) {',
          '  hint("双针需要至少选择 1 个目标；选择 1 个目标时两根针均射向它，选择 2 个目标时各射 1 根。")',
          '} else {',
          '  const t1 = targets[0]',
          '  const t2 = targets[1] ?? targets[0]',
          '  damage(t1, p, { type: "虫", aspect: "穿刺", upcastBonus: false })',
          '  damage(t2, p, { type: "虫", aspect: "穿刺", upcastBonus: false })',
          '  const uniq = t2.code === t1.code ? [t1] : [t1, t2]',
          '  for (const t of uniq) {',
          '    const hits = (t1.code === t.code ? 1 : 0) + (t2.code === t.code ? 1 : 0)',
          '    let dis = 0',
          '    if (ring >= 6) dis = hits',
          '    else if (ring >= 4 && hits === 2) dis = 1',
          '    const svOpts = {}',
          '    if (dis > 0) svOpts.dis = dis',
          '    if (!save(t, "体质", svOpts).ok) {',
          '      const n = ring >= 6 ? 6 : ring >= 3 ? 3 : 2',
          '      status(t, "中毒", n)',
          '    }',
          '    if (ring >= 2 && !save(t, "体质", svOpts).ok) {',
          '      const n = ring >= 6 ? 6 : ring >= 5 ? 3 : 2',
          '      status(t, "麻痹", n)',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  makeBarrierMove({
    id: 'official.fan-she-bi',
    name: '反射壁',
    stat: '物防',
    description:
      '3 环起（每短休 1 次，5 环起 2 次）：专注至多 10 回合，给予 3m（5 环 6m）内友方 170 威力护盾（逐环 190/200/215），护盾存在时物防 +50（6 环 +100）；专注中断时全部消失。'
  }),

  // 变圆
  {
    schema: IR_SCHEMA,
    id: 'official.bian-yuan',
    name: '变圆',
    description:
      '1 环附赠动作（每短休 1 次，4 环 2 次）：专注至多 1 分钟，物防 +35（4 环 +45），每回合开始再获得物防 +25（4 环不叠加的 +30），敏捷豁免优势；滚动/冰球等联动伤害修正 +1（提示）。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '一般',
      psType: '特殊',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { 4: 2 },
      chargeAt: '每短休'
    },
    params: [],
    vars: [
      { key: '变圆已加物防', label: '本次变圆累计提供的物防修正', scope: 'caster', initial: 0, lifetime: 'cast' },
      { key: '变圆回合', label: '变圆持续回合计数', scope: 'caster', initial: 0, lifetime: 'cast' }
    ],
    target: { mode: 'self' },
    statuses: [
      {
        name: '变圆',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        abilitySaveMdf: { 敏捷: 1 }
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const base = ring >= 4 ? 45 : 35',
          'concentrate(caster)',
          'status(caster, "变圆", 10)',
          'attrMod(caster, "物防", base)',
          'vars.变圆已加物防 = base',
          'vars.变圆回合 = 0',
          'hint("变圆：持续期间敏捷豁免优势；使用滚动 / 冰球等联动招式时伤害修正 +1（请在对应招式结算时手动追加）。")'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'if (caster.hasStatus("变圆")) {',
          '  const gain = ring >= 4 ? 30 : 25',
          '  if (ring < 4 || vars.变圆回合 === 0) {',
          '    attrMod(caster, "物防", gain)',
          '    vars.变圆已加物防 = vars.变圆已加物防 + gain',
          '  }',
          '  vars.变圆回合 = vars.变圆回合 + 1',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && target.hasStatus("变圆")) {',
          '  const back = vars.变圆已加物防',
          '  if (back > 0) attrMod(target, "物防", -back)',
          '  removeStatus(target, "变圆")',
          '  vars.变圆已加物防 = 0',
          '  vars.变圆回合 = 0',
          '}'
        ].join('\n')
      }
    ]
  },

  // 变小
  {
    schema: IR_SCHEMA,
    id: 'official.bian-xiao',
    name: '变小',
    description:
      '1 环起（每短休 1 次：2 环 2 次、4 环 3 次）：专注至多 1 分钟，获得缩小术效果与回避 +2（3 环 +4、5 环 +6），移动不招致借机攻击；3 环起敏捷豁免优势；6 环半身/全身掩护等由 DM 裁定。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '一般',
      psType: '特殊',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { 2: 2, 4: 3 },
      chargeAt: '每短休'
    },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      {
        name: '变小',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: -2,
        noOpportunity: true,
        abilitySaveMdf: { 敏捷: 1 }
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'const eva = ring >= 5 ? 6 : ring >= 3 ? 4 : 2',
          'status(caster, "变小", 10)',
          'hint("变小：回避 +" + eva + "（状态自带回避 +2，3 环起请再手动追加回避 -" + (eva - 2) + "）、移动不招致借机攻击；缩小术效果（体型变为小一级等）与 6 环掩护规则请由 DM 手动处理。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && target.hasStatus("变小")) {',
          '  removeStatus(target, "变小")',
          '  hint("变小结束：请同步移除由变小提供的体型变化与额外回避修正。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 变硬
  {
    schema: IR_SCHEMA,
    id: 'official.bian-ying',
    name: '变硬',
    description:
      '1 环起（每短休 1 次：2 环 2 次、4 环 3 次）：物防 +45（3 环 +55、5 环 +65），直到下回合开始受到的非状态伤害修正 -0.5（3 环 -1）；6 环可在被攻击前以反应发动且持续至下下回合开始。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '钢',
      psType: '特殊',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { 2: 2, 4: 3 },
      chargeAt: '每短休'
    },
    params: [],
    vars: [{ key: '变硬物防', label: '本次变硬提供的物防修正', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'self' },
    statuses: [
      {
        name: '变硬',
        accumulate: false,
        stack: 1,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        incomingDamageMod: -0.5
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const def = ring >= 5 ? 65 : ring >= 3 ? 55 : 45',
          'attrMod(caster, "物防", def)',
          'vars.变硬物防 = def',
          'status(caster, "变硬", ring >= 6 ? 2 : 1)',
          'hint("变硬：物防 +" + def + "；非状态伤害修正 " + (ring >= 3 ? "-1" : "-0.5") + "（已通过状态 incomingDamageMod 施加，6 环请手动核对至下下回合开始的持续时间）。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (ring >= 6 && target.code === caster.code && !target.hasStatus("变硬")) {',
          '  hint("变硬（6 环）：你可以使用 1 个反应主动施放「变硬」，在本次攻击前使物防 +65 并获得非状态伤害修正 -1。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "变硬") {',
          '  if (vars.变硬物防 > 0) attrMod(target, "物防", -vars.变硬物防)',
          '  vars.变硬物防 = 0',
          '}'
        ].join('\n')
      }
    ]
  },

  // 变身（边界型）
  {
    schema: IR_SCHEMA,
    id: 'official.bian-shen',
    name: '变身',
    description: '1 环（边界型）：专注至多 1 小时，变成 12m 内一个可见生物（挑战等级受限），替换战斗数据但保留思想与智/感/魅；跨卡数据替换不自动化，仅提示与计时提醒。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'hint("变身：请手动在角色卡中替换战斗数据为目标生物（挑战等级 ≤ 环位×30 且不超过自身挑战等级）；保留自身思想与智力/感知/魅力，HP/PP 与上限不变；变身期间不能使用自身职业动作与招式（仍可用种族特性），可随时无消耗结束。")',
          'hint("伪装成物体：请由 DM 按调查检定（对抗你的法术 DC）裁定是否识破；升环提升可变形挑战等级与精细度。")',
          'remind("变身（专注）", "变身持续至专注结束（至多 1 小时）；结束或专注中断时恢复原形态并还原战斗数据。", { turns: 10, unit: "round" })'
        ].join('\n')
      }
    ]
  },

  // 叫声
  {
    schema: IR_SCHEMA,
    id: 'official.jiao-sheng',
    name: '叫声',
    description: '1 环起（每短休 1 次，4 环 2 次）：周围 12m 内能听见的敌人感知豁免（劣势）失败则物攻 -25；4 环起失败者额外获得 5 层共振。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '力场',
      psType: '特殊',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { 4: 2 },
      chargeAt: '每短休'
    },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("叫声范围：你周围 12m 内能听见声音的敌方目标（请选中范围内敌人分别结算）。")',
          'for (const t of targets) {',
          '  if (!save(t, "感知", { dis: 1 }).ok) {',
          '    attrMod(t, "物攻", -25)',
          '    if (ring >= 4) status(t, "共振", 5)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 吐丝
  {
    schema: IR_SCHEMA,
    id: 'official.tu-si',
    name: '吐丝',
    description:
      '1 环起（每短休 1 次：2 环 2 次、4 环 3 次）：目标力量豁免（劣势）失败移动力 -4m 持续 10 回合；3 环改为敏捷豁免且 -6m；5 环 -8m；6 环可叠加并使移动力 ≤0m 的目标额外束缚（提示）。',
    meta: {
      ring: 1,
      power: 0,
      elemType: '虫',
      psType: '特殊',
      costPP: 30,
      maxCharge: 1,
      maxChargeByRing: { 2: 2, 4: 3 },
      chargeAt: '每短休'
    },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      {
        name: '吐丝·减速4',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        movMdf: -4
      },
      {
        name: '吐丝·减速6',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        movMdf: -6
      },
      {
        name: '吐丝·减速8',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        movMdf: -8
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const skill = ring >= 3 ? "敏捷" : "力量"',
          'const st = ring >= 5 ? "吐丝·减速8" : ring >= 3 ? "吐丝·减速6" : "吐丝·减速4"',
          'for (const t of targets) {',
          '  if (!save(t, skill, { dis: 1 }).ok) {',
          '    status(t, st, 10)',
          '    hint(t.name + " 被吐丝缠绕：移动力下降（" + (ring >= 5 ? "-8" : ring >= 3 ? "-6" : "-4") + "m）持续 10 回合；目标可花 1 动作重试" + skill + "豁免（劣势）解除，或由队友协助解除。")',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：吐丝减速可叠加（仅限 6 环吐丝来源，刷新持续时间）；移动力 ≤0m 时额外进入束缚，直至移动力恢复或所有本招式减速解除。")',
          'if (ring >= 4) hint("4 环起：可用 1 动作或 1 附赠动作施放吐丝。")'
        ].join('\n')
      }
    ]
  },

  // 吸取
  {
    schema: IR_SCHEMA,
    id: 'official.xi-qu',
    name: '吸取',
    description:
      '1 环起造成草特殊伤害（50→110）并治疗造成伤害的 50%（5 环 75%）；2 环起可令目标力量/智力豁免失败物攻/特攻 -20（4 环 -30）；3 环起目标 HP 比例每多 10% 伤害修正 +0.1；5 环可放弃治疗使豁免劣势；6 环力竭由 DM 处理。',
    meta: { ring: 1, power: 50, elemType: '草', psType: '特殊', costPP: 30 },
    params: [
      { key: '豁免属性', label: '2 环起附加的豁免（力量 / 智力 / 无）', type: 'string', default: '力量' },
      { key: '放弃治疗换劣势', label: '5 环起：不治疗自身，改为使目标上述豁免具有劣势', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 85, 95, 100, 110][ring] ?? 50',
          'const ratio = ring >= 5 ? 0.75 : 0.5',
          'const skipHeal = ring >= 5 && 放弃治疗换劣势',
          'for (const t of targets) {',
          '  const hpRatio = t.hp / Math.max(1, t.maxHP)',
          '  const mod = ring >= 3 ? Math.max(0, Math.floor(hpRatio * 10 - 1)) * 0.1 : 0',
          '  const r = damage(t, p, { type: "草", modifier: mod, upcastBonus: false })',
          '  if (!skipHeal && r.damage > 0) heal(caster, Math.floor(r.damage * ratio))',
          '  if (ring >= 2 && (豁免属性 === "力量" || 豁免属性 === "智力")) {',
          '    const svOpts = {}',
          '    if (skipHeal) svOpts.dis = 1',
          '    if (!save(t, 豁免属性, svOpts).ok) {',
          '      const drop = ring >= 4 ? 30 : 20',
          '      if (豁免属性 === "力量") attrMod(t, "物攻", -drop)',
          '      else attrMod(t, "特攻", -drop)',
          '    }',
          '  }',
          '}',
          'if (skipHeal) hint("吸取 5 环：已放弃治疗；目标的力量/智力豁免获得劣势。")',
          'if (ring >= 6) hint("吸取 6 环：目标 HP≤50% 受到伤害时需体质豁免，失败获得 1 层力竭（HP≤25% 自动失败；力竭未自动化，请 DM 手动记录与解除）。")'
        ].join('\n')
      }
    ]
  },

  // 吹飞
  {
    schema: IR_SCHEMA,
    id: 'official.chui-fei',
    name: '吹飞',
    description:
      '1 环起吹出 1m 宽 12m 远（4 环 3m 宽）强风（风力 8 级）：范围内单位力量豁免失败沿风向击退至多 3m（6 环动作 6m）；2 环起敏捷豁免失败倒地；6 环可附赠动作施放。',
    meta: { ring: 1, power: 0, elemType: '飞行', psType: '特殊', costPP: 30 },
    params: [{ key: '不影响友方', label: '2 环起：不对友方单位造成影响', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const dist = ring >= 6 ? 6 : 3',
          'hint("吹飞范围：你前方 " + (ring >= 4 ? 3 : 1) + "m 宽 12m 远的强风（风力 8 级，可吹散毒气/雾气、吹熄无保护火焰）；击退沿风向前方，请选中范围内单位分别结算。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (不影响友方 && isAlly(caster, t)) continue',
          '  if (!save(t, "力量").ok) push(t, dist)',
          '  if (ring >= 2 && !save(t, "敏捷").ok) status(t, "倒地", 1)',
          '}',
          'if (ring >= 6) hint("6 环：可用 1 附赠动作施放；用动作施放时击退距离为 6m 且可为每个目标单独决定击退距离。")'
        ].join('\n')
      }
    ]
  },

  // 吼叫
  {
    schema: IR_SCHEMA,
    id: 'official.hou-jiao',
    name: '吼叫',
    description:
      '3 环起（每短休 1 次，6 环 2 次）：前方 6m（6 环 12m）锥形范围内能听见的敌人感知豁免失败进入恐慌 3 回合（强制疾走等由 DM 裁定）；6 环豁免成功也获得 5 层恍惚。',
    meta: { ring: 3, power: 0, elemType: '力场', psType: '特殊', costPP: 90, maxCharge: 1, maxChargeByRing: { 6: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("吼叫范围：你前方 " + (ring >= 6 ? 12 : 6) + "m 锥形范围内能听见声音的敌方目标。")',
          'for (const t of targets) {',
          '  const sv = save(t, "感知")',
          '  if (!sv.ok) {',
          '    status(t, "恐慌", 3)',
          '    hint(t.name + " 陷入恐慌：回合开始时需再次感知豁免，失败则必须用全部动作疾走远离你（请 DM 在先攻面板手动处理）。")',
          '  } else if (ring >= 6) {',
          '    status(t, "恍惚", 5)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 咬碎
  {
    schema: IR_SCHEMA,
    id: 'official.yao-sui',
    name: '咬碎',
    description:
      '1 环起恶属性近战穿刺（100→175）：2 环感知豁免失败 2 层恍惚；4 环敏捷豁免失败物防 -20；5 环另一次敏捷豁免失败被擒抱；6 环回复造成伤害 50%（已擒抱目标 100%），且对已擒抱目标攻击优势、其对抗本招式豁免劣势。',
    meta: { ring: 1, power: 100, elemType: '恶', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const held = grappledBy(t)',
          '  const heldByMe = !!(held && held.code === caster.code)',
          '  const opts = { type: "恶", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 6 && heldByMe) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  const svOpts = {}',
          '  if (ring >= 6 && heldByMe) svOpts.dis = 1',
          '  if (ring >= 2 && !save(t, "感知", svOpts).ok) status(t, "恍惚", 2)',
          '  if (ring >= 4 && !save(t, "敏捷", svOpts).ok) attrMod(t, "物防", -20)',
          '  if (ring >= 5 && !heldByMe && !save(t, "敏捷", svOpts).ok) grapple(t, caster)',
          '  if (ring >= 6 && r.damage > 0) heal(caster, Math.floor(r.damage * (heldByMe ? 1 : 0.5)))',
          '}',
          'if (ring >= 3) hint("3 环起：可用攻击动作施放咬碎。")',
          'if (ring >= 5) hint("5 环起：维持擒抱需保持咬住目标，可能限制含言语成分的招式或其他动作（请 DM 裁定）。")'
        ].join('\n')
      }
    ]
  }
]
