/**
 * 批次 34（20 招）：潜水 / 潜水：潜水突袭 / 潜灵奇袭 / 潜灵奇袭：暗影突袭 / 火焰守护 / 火焰牙 /
 * 火焰球 / 火焰踢 / 火焰镖 / 灵骚 / 灵魂冲击 / 灾厄射线 / 灾厄箭 / 点穴 / 炽阳打击 /
 * 烈日射线 / 烦恼种子 / 热沙大地 / 热沙风暴 / 热风。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_34: MoveProgram[] = [
  // 潜水
  {
    schema: IR_SCHEMA,
    id: 'official.qian-shui',
    name: '潜水',
    description:
      '3 环（每环 15 PP）：1 动作潜入地下水中至多 10 回合：直接攻击伤害修正 -1（不含状态伤害）、特殊隐形、可无视地面障碍移动；获得同环位「潜水：潜水突袭」；可无消耗专注隐蔽潜泳（3m 内感知对抗你的敏捷），被打出需做专注豁免难度的施法属性豁免；出水后移除。',
    meta: { ring: 3, power: 0, elemType: '水', costPP: 45 },
    params: [],
    vars: [],
    statuses: [
      { name: '潜水', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, incomingDamageMod: -1 }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "潜水", 10)',
          'concentrate(caster)',
          'remind("潜水", "潜入地下水中至多 10 回合：特殊隐形、直接攻击伤害修正 -1、可无视地面障碍移动；获得同环位「潜水：潜水突袭」。", { turns: 10, unit: "round" })',
          'hint("潜水：每环 15 PP；状态持续 10 回合（直接攻击伤害修正 -1 近似为 incomingDamageMod -1；不含状态伤害）；可无消耗解除专注隐蔽；3m 内生物感知对抗你的敏捷（DM 暗骰）可发现；受到攻击时需做专注豁免 DC 的施法属性豁免，失败被打出；出水后请手动移除「潜水」状态。")'
        ].join('\n')
      }
    ]
  },

  // 潜水：潜水突袭
  {
    schema: IR_SCHEMA,
    id: 'official.qian-shui-qian-shui-tu-xi',
    name: '潜水：潜水突袭',
    description:
      '3 环 200（每升 1 环 +10）水物理钝击（自身/触及从水下突袭，每环 15 PP）：处于特殊隐形且未被发现时命中减值无效。',
    meta: { ring: 3, power: 200, elemType: '水', psType: '物理', costPP: 45 },
    params: [
      { key: '未被发现', label: '处于潜水特殊隐形且未被发现（命中减值无效）', type: 'bool', default: true }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 200 + 10 * Math.max(0, ring - 3)',
          'for (const t of targets) {',
          '  const opts = { type: "水", aspect: "钝击", upcastBonus: false }',
          '  if (未被发现) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '}',
          'hint("潜水：潜水突袭：消耗每环 15 PP 从地下水中突袭；每比 3 环高 1 环威力 +10。")'
        ].join('\n')
      }
    ]
  },

  // 潜灵奇袭
  {
    schema: IR_SCHEMA,
    id: 'official.qian-ling-qi-xi',
    name: '潜灵奇袭',
    description:
      '3 环（每环 15 PP）：1 动作与阴影融合蓄力至多 10 回合：直接攻击伤害修正 -1；若环境 ≥10 层光照不足或幽暗场地（5 环 5 层）可专注遁入阴影，特殊隐形、可穿狭缝；获得同环位「潜灵奇袭：暗影突袭」；4 环专注时移动消耗 0.5 倍；6 环可反应进入阴影并获得回避 +20。',
    meta: { ring: 3, power: 0, elemType: '幽灵', costPP: 45 },
    params: [
      { key: '遁入阴影', label: '环境满足光照不足/幽暗场地层数时专注进入阴影（特殊隐形）', type: 'bool', default: false },
      { key: '反应施放', label: '6 环：受击前 1 反应进入阴影并获得回避 +20 至下回合开始', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '潜灵奇袭', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, incomingDamageMod: -1 }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "潜灵奇袭", 10)',
          'const need = ring >= 5 ? 5 : 10',
          'const dark = (Number(env.get("光照不足")) || 0) >= need || (Number(env.get("幽暗场地")) || 0) >= need',
          'if (遁入阴影 || 反应施放) {',
          '  concentrate(caster)',
          '  hint("潜灵奇袭：已遁入阴影（特殊隐形、可穿过狭小缝隙，受击劣势/攻击优势）；环境不满足 " + need + " 层光照不足或幽暗场地时阴影结束；周围 1.5m 移动时生物感知对抗你的敏捷可发现；被打断需专注豁免 DC 的施法属性豁免。")',
          '}',
          'remind("潜灵奇袭", "蓄力至多 10 回合：直接攻击伤害修正 -1；获得同环位「潜灵奇袭：暗影突袭」。", { turns: 10, unit: "round" })',
          'hint("潜灵奇袭：每环 15 PP；环境光照不足 " + (Number(env.get("光照不足")) || 0) + " 层、幽暗场地 " + (Number(env.get("幽暗场地")) || 0) + " 层（需要 " + need + " 层才能遁入阴影）。" + (ring >= 4 ? "4 环专注时基础移动力消耗 0.5 倍。" : "") + (ring >= 6 ? "6 环：5 层即可反应进入阴影并获得回避 +20 至下回合开始。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 潜灵奇袭：暗影突袭
  {
    schema: IR_SCHEMA,
    id: 'official.qian-ling-qi-xi-an-ying-tu-xi',
    name: '潜灵奇袭：暗影突袭',
    description:
      '3 环 180→230 幽灵物理钝击（触及，每环 15 PP）：处于潜灵奇袭特殊隐形且未被发现时命中减值无效。',
    meta: { ring: 3, power: 180, elemType: '幽灵', psType: '物理', costPP: 45 },
    params: [
      { key: '未被发现', label: '处于阴影特殊隐形且未被发现（命中减值无效）', type: 'bool', default: true }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 180, 200, 220, 230][ring] ?? 180',
          'for (const t of targets) {',
          '  const opts = { type: "幽灵", aspect: "钝击", upcastBonus: false }',
          '  if (未被发现) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '}',
          'hint("潜灵奇袭：暗影突袭：消耗每环 15 PP 从阴影中突袭。")'
        ].join('\n')
      }
    ]
  },

  // 火焰守护
  {
    schema: IR_SCHEMA,
    id: 'official.huo-yan-shou-hu',
    name: '火焰守护',
    description:
      '2 环（每短休 1 次，与守住等价招式共用次数）1 反应：受击时进入「火焰守护」至下回合开始：回避 +20、物防/特防无法被降低；来自触及内的攻击每个攻击掷骰后攻击者体质豁免失败获得 5 层灼伤。',
    meta: { ring: 2, power: 0, elemType: '火', costPP: 60, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    statuses: [
      { name: '火焰守护', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -20, lockDefense: true }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "火焰守护", 1)',
          'hint("火焰守护：至你下回合开始，回避 +20（以受击修正 -20 近似）、物防/特防无法被降低；来自触及内的攻击每个攻击掷骰后攻击者体质豁免失败获得 5 层灼伤（已挂载受击反应）。与守住及等价招式共用每短休次数（请手动共享）。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (target.code === caster.code && target.hasStatus("火焰守护") && attacker && attacker.code !== caster.code) {',
          '  if (distance(attacker, caster) <= 1.5) {',
          '    if (!save(attacker, "体质").ok) status(attacker, "灼伤", 5)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 火焰牙
  {
    schema: IR_SCHEMA,
    id: 'official.huo-yan-ya',
    name: '火焰牙',
    description:
      '1 环 85→175 火物理穿刺（触及，2 环? 3 环 3m 飞扑，4 环攻击动作）：感知豁免失败 2 层畏缩（6 环 4 层）；2 环体质豁免失败 2 层流血（6 环 4 层，上限 10）；对畏缩目标 +0.5；5 环飞扑不招致借机；6 环对畏缩+流血合计 ≥10 的目标优势且飞扑 6m。',
    meta: { ring: 1, power: 85, elemType: '火', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const opts = { type: "火", aspect: "穿刺", upcastBonus: false }',
          '  if (t.hasStatus("畏缩")) opts.modifier = 0.5',
          '  const total = t.status("畏缩") + t.status("流血")',
          '  if (ring >= 6 && total >= 10) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "感知").ok) status(t, "畏缩", ring >= 6 ? 4 : 2)',
          '  if (ring >= 2) {',
          '    if (!save(t, "体质").ok) {',
          '      const cur = t.status("流血")',
          '      const want = ring >= 6 ? 4 : 2',
          '      const add = cur >= 10 ? 0 : Math.min(10 - cur, want)',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '}',
          'if (ring >= 3) hint("火焰牙：3 环起施法距离 3m，可飞扑至目标（5 环起不招致借机）；4 环起可使用攻击动作。")'
        ].join('\n')
      }
    ]
  },

  // 火焰球
  {
    schema: IR_SCHEMA,
    id: 'official.huo-yan-qiu',
    name: '火焰球',
    description:
      '1 环 105→215 火物理钝击（12m 受威胁）：敏捷豁免失败受伤，成功不受影响；2/4 环受伤目标 +2/3 层灼伤；3 环可储存「点燃的小石子」（最多 2 回合、同时 1 个；5 环 3 回合、同时 2 个），施放时可消耗至多 2 个石子追加相同效应（不耗 PP）；6 环按攻击优势层数给目标敏捷豁免等量劣势、≥1 优势时暴击阈值 -2；可附赠+反应+1 倍移动力换优势并结束回合。',
    meta: { ring: 1, power: 105, elemType: '火', psType: '物理', costPP: 30 },
    params: [
      { key: '储存石子', label: '3 环：不攻击，储存一颗「点燃的小石子」（强度=当前环位）', type: 'bool', default: false },
      { key: '消耗石子', label: '3 环：本次施放消耗已储存石子的数量（0–2）', type: 'number', default: 0 },
      { key: '优势层数', label: '6 环：本次攻击具有的优势层数（同步目标敏捷豁免劣势；≥1 时暴击阈值 -2）', type: 'number', default: 0 },
      { key: '聚精会神', label: '6 环：消耗 1 附赠动作+1 反应+1 倍移动力使本次攻击获得优势，攻击后立即结束回合', type: 'bool', default: false }
    ],
    vars: [
      { key: '火焰球石子强度', label: '储存的点燃小石子强度（0=无）', scope: 'caster', initial: 0, lifetime: 'encounter' }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 105, 135, 170, 190, 200, 215][ring] ?? 105',
          'if (ring >= 3 && 储存石子) {',
          '  vars.火焰球石子强度 = ring',
          '  hint("火焰球：已储存「点燃的小石子」（强度 " + ring + "，最多持续 " + (ring >= 5 ? 3 : 2) + " 回合，同时最多 " + (ring >= 5 ? 2 : 1) + " 个）。")',
          '} else {',
          '  const advIn = ring >= 6 ? Math.max(0, Math.floor(Number(优势层数) || 0)) : 0',
          '  const focus = ring >= 6 && 聚精会神',
          '  const advN = advIn + (focus ? 1 : 0)',
          '  const dis = advN',
          '  const useStones = ring >= 3 ? Math.min(2, Math.max(0, Math.floor(Number(消耗石子) || 0))) : 0',
          '  const stone = Number(vars.火焰球石子强度) || 0',
          '  for (const t of targets) {',
          '    const sv = dis > 0 ? save(t, "敏捷", { dis: dis }) : save(t, "敏捷")',
          '    if (!sv.ok) {',
          '      const opts = { type: "火", aspect: "钝击", noAttackRoll: true, upcastBonus: false }',
          '      if (advN >= 1) opts.critThreshold = 18',
          '      damage(t, p, opts)',
          '      if (ring >= 2) status(t, "灼伤", ring >= 4 ? 3 : 2)',
          '    }',
          '  }',
          '  if (useStones > 0 && stone > 0) {',
          '    const pStone = [0, 105, 135, 170, 190, 200, 215][stone] ?? 105',
          '    for (const t of targets) {',
          '      if (!save(t, "敏捷").ok) damage(t, pStone, { type: "火", aspect: "钝击", noAttackRoll: true, upcastBonus: false })',
          '    }',
          '    vars.火焰球石子强度 = 0',
          '    hint("火焰球：消耗 " + useStones + " 颗强度 " + stone + " 的点燃石子，额外结算相同效应（不消耗 PP）。")',
          '  }',
          '  if (focus) hint("火焰球（6 环聚精会神）：已消耗 1 附赠动作 + 1 反应 + 1 倍移动力；本次攻击获得优势，攻击后立即结束你的回合。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 火焰踢
  {
    schema: IR_SCHEMA,
    id: 'official.huo-yan-ti',
    name: '火焰踢',
    description:
      '2 环 85→130 火物理钝击（触及，攻击优势）：敏捷豁免失败 2 层灼伤（3 环另倒地）；4 环可用攻击动作；5 环先力量豁免失败击退 3m（6 环 12m），被击退者下次火焰踢暴击阈值 -1 1 回合；6 环暴击时目标所有豁免劣势。',
    meta: { ring: 2, power: 85, elemType: '火', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 110, 120, 130][ring] ?? 85',
          'for (const t of targets) {',
          '  let pushed = false',
          '  if (ring >= 5) {',
          '    if (!save(t, "力量").ok) {',
          '      push(t, ring >= 6 ? 12 : 3)',
          '      pushed = true',
          '    }',
          '  }',
          '  const r = damage(t, p, { type: "火", aspect: "钝击", adv: 1, upcastBonus: false })',
          '  if (r.hit) {',
          '    const sv = save(t, "敏捷")',
          '    if (!sv.ok) {',
          '      status(t, "灼伤", 2)',
          '      if (ring >= 3) status(t, "倒地", 1)',
          '    }',
          '    if (r.crit && ring >= 6) hint(t.name + "：火焰踢暴击 → 其所有豁免具有劣势（请手动记录）。")',
          '  }',
          '  if (pushed) hint(t.name + "：被击退 → 你下次火焰踢对其暴击阈值 -1，持续 1 回合。")',
          '}',
          'if (ring >= 4) hint("火焰踢：4 环起可使用 1 个攻击动作施放。")',
          'if (ring >= 6) hint("火焰踢（6 环）：暴击时目标所有豁免劣势；击退至多 12m，可消耗等量移动力随目标移动（不招致借机）。")'
        ].join('\n')
      }
    ]
  },

  // 火焰镖
  {
    schema: IR_SCHEMA,
    id: 'official.huo-yan-biao',
    name: '火焰镖',
    description:
      '1 环 90→155 火物理挥砍（6m 受威胁，远程武器普通攻击）：2 环体质豁免失败 2 层流血（5 环 3 层，上限 10）；3 环可用攻击动作；4 环体质失败 +3 层炎热；6 环可改用附赠动作（每环 15 PP，伤害修正 -1）。',
    meta: { ring: 1, power: 90, elemType: '火', psType: '物理', costPP: 30 },
    params: [
      { key: '附赠施放', label: '6 环：改用 1 个附赠动作施放（每环 15 PP，伤害修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 100, 120, 135, 145, 155][ring] ?? 90',
          'const bonusCast = ring >= 6 && 附赠施放',
          'if (bonusCast) resource(caster, "bonusAction", -1)',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "火", aspect: "挥砍", modifier: bonusCast ? -1 : 0, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "体质").ok) {',
          '      const cur = t.status("流血")',
          '      const want = ring >= 5 ? 3 : 2',
          '      const add = cur >= 10 ? 0 : Math.min(10 - cur, want)',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '  if (ring >= 4) {',
          '    if (!save(t, "体质").ok) status(t, "炎热", 3)',
          '  }',
          '}',
          'if (ring >= 3) hint("火焰镖：3 环起可使用 1 个攻击动作施放。")',
          'if (bonusCast) hint("火焰镖（6 环附赠）：消耗 1 附赠动作与每环 15 PP（共 " + (ring * 15) + " PP），伤害修正 -1。")'
        ].join('\n')
      }
    ]
  },

  // 灵骚
  {
    schema: IR_SCHEMA,
    id: 'official.ling-sao',
    name: '灵骚',
    description:
      '3 环 专注至多 10 回合（12m，6 环 30m）：以幽灵之力操弄无生命物体（重量不超过最大拾取重量，6 环 2 倍）：飘浮移动 6m（6 环 12m）、临时武器攻击、熟练武器普通攻击、对敌方武器力量豁免失败缴械、对服饰/护甲力量豁免失败束缚、反应格挡获得掩护；进入专注回合可免费操弄一次。',
    meta: { ring: 3, power: 0, elemType: '幽灵', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'remind("灵骚", "专注至多 10 回合：每回合可用 1 动作（不耗 PP）操弄一件无生命物体（飘浮移动/临时武器攻击/熟练武器攻击/缴械/束缚/反应格挡）；进入专注回合可免费操弄一次。", { turns: 10, unit: "round" })',
          'hint("灵骚：12m（6 环 30m）内一件无生命物体（重量不超过最大拾取重量，6 环 2 倍）；可使其飘浮移动至多 6m（6 环 12m）、作临时武器攻击、若为熟练武器可作普通攻击、对敌方持有武器力量豁免失败缴械、对服饰/护甲力量豁免失败束缚、反应格挡获得掩护。敌方武器/护甲需力量豁免；束缚目标可用 1 动作再豁免或协助对抗解除。")'
        ].join('\n')
      }
    ]
  },

  // 灵魂冲击
  {
    schema: IR_SCHEMA,
    id: 'official.ling-hun-chong-ji',
    name: '灵魂冲击',
    description:
      '2 环 150→230 妖精物理钝击（触及）：感知豁免失败受伤并特攻 -20，成功 -2 且无下降；3 环失败 +2 层迷离（5 环 3 层），可选改为特殊伤害（用特攻）；4 环失败 +3 层破防；6 环按目标 6 类负面状态层数每层 +0.1（最多 +2），合计每 5 层豁免 -1 劣势，≥-4 自动失败。',
    meta: { ring: 2, power: 150, elemType: '妖精', psType: '物理', costPP: 60 },
    params: [
      { key: '特殊伤害', label: '3 环：改为特殊伤害（使用特攻）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 150, 180, 200, 220, 230][ring] ?? 150',
          'const special = ring >= 3 && 特殊伤害',
          'for (const t of targets) {',
          '  const names = ["破防", "困惑", "瞌睡", "畏缩", "恍惚", "迷离"]',
          '  let total = 0',
          '  for (const s of names) total += t.status(s)',
          '  let mod = 0',
          '  if (ring >= 6) mod = Math.min(2, Math.round(total * 0.1 * 10) / 10)',
          '  const dis = ring >= 6 ? Math.min(4, Math.floor(total / 5)) : 0',
          '  const sv = dis >= 4 ? { ok: false } : save(t, "感知", { dis: dis })',
          '  const opts = { type: "妖精", aspect: "钝击", noAttackRoll: true, modifier: (sv.ok ? -2 : 0) + mod, upcastBonus: false }',
          '  if (special) opts.attack = "特攻"',
          '  damage(t, p, opts)',
          '  if (!sv.ok) {',
          '    attrMod(t, "特攻", -20)',
          '    if (ring >= 3) status(t, "迷离", ring >= 5 ? 3 : 2)',
          '    if (ring >= 4) status(t, "破防", 3)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 灾厄射线
  {
    schema: IR_SCHEMA,
    id: 'official.zai-e-she-xian',
    name: '灾厄射线',
    description:
      '1 环 80→140 恶特殊（12m 受威胁）：2 环感知豁免失败 3 层恍惚（4 环 5 层）；3 环命中后魅力失败获得 +1 恍惚/恐慌易伤 3 回合（5 环对 ≥5 层恍惚目标该魅力豁免劣势）；6 环改为 +1 所有常规负面状态易伤 3 回合，且攻击拥有该易伤的目标具有优势。',
    meta: { ring: 1, power: 80, elemType: '恶', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    statuses: [
      { name: '灾厄·易伤', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 },
      { name: '灾厄·全易伤', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'for (const t of targets) {',
          '  const opts = { type: "恶", upcastBonus: false }',
          '  if (ring >= 6 && (t.hasStatus("灾厄·全易伤") || t.hasStatus("灾厄·易伤"))) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "感知").ok) status(t, "恍惚", ring >= 4 ? 5 : 3)',
          '  }',
          '  if (ring >= 3) {',
          '    const dis = ring >= 5 && t.status("恍惚") >= 5 ? 1 : 0',
          '    if (!save(t, "魅力", { dis: dis }).ok) {',
          '      if (ring >= 6) status(t, "灾厄·全易伤", 3)',
          '      else status(t, "灾厄·易伤", 3)',
          '    }',
          '  }',
          '}',
          'if (ring >= 6) hint("灾厄射线（6 环）：命中后目标获得所有常规负面累积/持续状态易伤 +1（3 回合，用「灾厄·全易伤」标记），攻击具有该状态的目标时优势。")'
        ].join('\n')
      }
    ]
  },

  // 灾厄箭
  {
    schema: IR_SCHEMA,
    id: 'official.zai-e-jian',
    name: '灾厄箭',
    description:
      '1 环 80→140 恶物理穿刺（12m 受威胁，远程武器普通攻击）：2 环感知豁免失败 3 层恍惚（5 环 5 层）；3 环可用攻击动作；4 环伤害前魅力豁免失败缴械（无物可缴则伤害前判定，失败伤害修正 +1；6 环缴械持续 3 回合）；6 环攻击后若目标恍惚 ≥5 层可消耗 5 层使其下一次攻击伤害修正 -1 2 回合（恐慌则免消耗）。',
    meta: { ring: 1, power: 80, elemType: '恶', psType: '物理', costPP: 30 },
    params: [
      { key: '无物可缴', label: '4 环：目标无法被缴械或无物可缴（伤害前判定，失败修正 +1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'for (const t of targets) {',
          '  let bonus = 0',
          '  let disarmed = false',
          '  if (ring >= 4) {',
          '    if (无物可缴) {',
          '      if (!save(t, "魅力").ok) bonus = 1',
          '    } else {',
          '      if (!save(t, "魅力").ok) { disarmed = true }',
          '    }',
          '  }',
          '  const r = damage(t, p, { type: "恶", aspect: "穿刺", modifier: bonus, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (disarmed) hint(t.name + "：魅力豁免失败被缴械（持续至其下回合；6 环 3 回合内捡起需再通过同 DC 魅力豁免）。")',
          '  if (ring >= 2) {',
          '    if (!save(t, "感知").ok) status(t, "恍惚", ring >= 5 ? 5 : 3)',
          '  }',
          '  if (ring >= 6) {',
          '    if (t.status("恍惚") >= 5 || t.hasStatus("恐慌")) {',
          '      if (t.hasStatus("恐慌")) hint(t.name + "：处于恐慌 → 下一次攻击伤害修正 -1（2 回合）生效，不消耗恍惚。")',
          '      else {',
          '        removeStatus(t, "恍惚", 5)',
          '        hint(t.name + "：消耗 5 层恍惚 → 2 回合内下一次攻击伤害修正 -1（请手动记录）。")',
          '      }',
          '    }',
          '  }',
          '}',
          'if (ring >= 3) hint("灾厄箭：3 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 点穴
  {
    schema: IR_SCHEMA,
    id: 'official.dian-xue',
    name: '点穴',
    description:
      '3 环（每短休次数=环位，永久升环提升次数，临时升环无效）1 动作（触及）：DC 16 施法属性技术检定，成功随机获得：随机一项能力 +45 / 移动力 +4m 5 回合 / 命中 +4 5 回合 / 回避 +4 5 回合；失败不消耗次数与 PP，且下次检定 +1 优势（可叠加，成功清空）。',
    meta: { ring: 3, power: 0, elemType: '一般', costPP: 90, maxCharge: 3, chargeAt: '每短休' },
    params: [],
    vars: [
      { key: '点穴优势', label: '点穴检定累计优势', scope: 'caster', initial: 0, lifetime: 'encounter' }
    ],
    statuses: [
      { name: '点穴·轻身', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 },
      { name: '点穴·命中', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 4, underAttackMdf: 0 },
      { name: '点穴·回避', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -4 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const adv = Math.max(0, Math.min(5, Number(vars.点穴优势) || 0))',
          'const ok = check(caster, "奥秘", { dc: 16, adv: adv }).ok',
          'const t = targets.length > 0 ? targets[0] : caster',
          'if (!ok) {',
          '  vars.点穴优势 = adv + 1',
          '  hint("点穴：DC 16 施法属性技术检定失败（不消耗使用次数与 PP）；下次点穴检定获得 +1 优势（当前累计 +" + vars.点穴优势 + "）。")',
          '} else {',
          '  vars.点穴优势 = 0',
          '  const roll = randInt(1, 4)',
          '  if (roll === 1) {',
          '    const stats = ["物攻", "物防", "特攻", "特防"]',
          '    const st = stats[randInt(0, 3)]',
          '    attrMod(t, st, 45)',
          '    hint("点穴成功：随机能力「" + st + "」+45 → " + t.name + "。")',
          '  } else if (roll === 2) {',
          '    status(t, "点穴·轻身", 5)',
          '    hint("点穴成功：移动力 +4m，持续 5 回合 → " + t.name + "。")',
          '  } else if (roll === 3) {',
          '    status(t, "点穴·命中", 5)',
          '    hint("点穴成功：命中 +4，持续 5 回合 → " + t.name + "。")',
          '  } else {',
          '    status(t, "点穴·回避", 5)',
          '    hint("点穴成功：回避 +4，持续 5 回合 → " + t.name + "。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 炽阳打击
  {
    schema: IR_SCHEMA,
    id: 'official.chi-yang-da-ji',
    name: '炽阳打击',
    description:
      '1 环 100→175 光耀物理钝击（触及，视为近战徒手/武器普通攻击）：2 环魅力豁免失败 3 层诅咒（5 环 5 层）；3 环可用攻击动作；4 环体质失败目盲 1 回合；6 环目标对本招式所有豁免劣势，且有效伤害 50% 回复自身 HP。',
    meta: { ring: 1, power: 100, elemType: '光耀', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "光耀", aspect: "钝击", upcastBonus: false })',
          '  if (r.damage > 0 && ring >= 6) heal(caster, r.damage * 0.5, {})',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "魅力", { dis: ring >= 6 ? 1 : 0 }).ok) status(t, "诅咒", ring >= 5 ? 5 : 3)',
          '  }',
          '  if (ring >= 4) {',
          '    if (!save(t, "体质", { dis: ring >= 6 ? 1 : 0 }).ok) status(t, "目盲", 1)',
          '  }',
          '}',
          'if (ring >= 3) hint("炽阳打击：3 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 烈日射线
  {
    schema: IR_SCHEMA,
    id: 'official.lie-ri-she-xian',
    name: '烈日射线',
    description:
      '2 环 95→150 光耀特殊（前方 1m 宽 12m 远）：敏捷豁免失败受伤并 2 层破防（4 环 3 层），成功 -2 且无破防；3 环按目标破防层数每层伤害修正 +0.1；5 环额外魅力失败 +2 层破防；6 环额外魅力失败改为先令破防立即结算一次伤害（不扣层数）再 +2 层破防。',
    meta: { ring: 2, power: 95, elemType: '光耀', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 95, 115, 120, 140, 150][ring] ?? 95',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  let mod = sv.ok ? -2 : 0',
          '  if (ring >= 3) mod += Math.round(t.status("破防") * 0.1 * 10) / 10',
          '  damage(t, p, { type: "光耀", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "破防", ring >= 4 ? 3 : 2)',
          '    if (ring >= 5) {',
          '      if (!save(t, "魅力").ok) {',
          '        if (ring >= 6) {',
          '          if (t.status("破防") > 0) tickStatus(t, "破防")',
          '          status(t, "破防", 2)',
          '        } else status(t, "破防", 2)',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("烈日射线：前方 1m 宽 12m 远所有目标（请选中）。")'
        ].join('\n')
      }
    ]
  },

  // 烦恼种子
  {
    schema: IR_SCHEMA,
    id: 'official.fan-nao-zhong-zi',
    name: '烦恼种子',
    description:
      '2 环 1 动作（12m）：驱散目标睡眠/瞌睡/主动睡眠并附着种子 5 回合（6 环 1 分钟）；种子期间不眠、不能主动进入主动睡眠；敏捷豁免成功不被附着（6 环劣势）；每回合开始力量豁免成功解除（协助可再豁免）；3 环解除时获 2×附着回合并清醒瞌睡；4 环附着期间命中 -2 且智力/感知检定豁免劣势；5 环解除时另获 2×回合困惑；6 环解除时可将效果传给触及内友方，附赠动作可解除任意数量。',
    meta: { ring: 2, power: 0, elemType: '草', costPP: 60 },
    params: [
      { key: '亢奋疲劳', label: '3 环：种子解除时给予 2×附着回合的瞌睡', type: 'bool', default: false },
      { key: '心烦意乱', label: '4 环：附着期间命中 -2，智力/感知检定与豁免劣势', type: 'bool', default: false },
      { key: '附加困惑', label: '5 环：种子解除时另给予 2×附着回合的困惑', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '烦恼种子', accumulate: false, stack: 5, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 },
      { name: '烦恼种子·心烦', accumulate: false, stack: 5, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: -2, underAttackMdf: 0, abilitySaveMdf: { 智力: -1, 感知: -1 }, abilityCheckMdf: { 智力: -1, 感知: -1 } }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const stName = ring >= 4 && 心烦意乱 ? "烦恼种子·心烦" : "烦恼种子"',
          'const total = ring >= 6 ? 10 : 5',
          'for (const t of targets) {',
          '  removeStatus(t, "睡眠")',
          '  removeStatus(t, "瞌睡")',
          '  const sv = save(t, "敏捷", { dis: ring >= 6 ? 1 : 0 })',
          '  if (!sv.ok) {',
          '    status(t, stName, total)',
          '    hint(t.name + "：被种下烦恼种子（" + total + " 回合）；期间不眠、无法主动进入主动睡眠；每回合开始力量豁免成功可解除（协助可再豁免）；返还后按参数结算瞌睡/困惑。")',
          '  }',
          '}',
          'if (ring >= 6) hint("烦恼种子（6 环）：目标对本招式所有豁免劣势；敌方种子被解除时若触及内有友方，可将种子效果传给其中一名友方；自己回合可附赠动作解除任意数量。")',
          'else hint("烦恼种子：自己回合可消耗 1 附赠动作解除一名可见目标身上的种子。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'const stName = target.hasStatus("烦恼种子·心烦") ? "烦恼种子·心烦" : target.hasStatus("烦恼种子") ? "烦恼种子" : ""',
          'if (stName !== "") {',
          '  const rem = target.status(stName)',
          '  const maxR = ring >= 6 ? 10 : 5',
          '  const elapsed = Math.max(1, maxR - rem + 1)',
          '  if (save(target, "力量").ok) {',
          '    removeStatus(target, stName)',
          '    if (ring >= 3 && 亢奋疲劳) status(target, "瞌睡", 2 * elapsed)',
          '    if (ring >= 5 && 附加困惑) status(target, "困惑", 2 * elapsed)',
          '    if (ring >= 6) hint("烦恼种子：解除时可传给触及内一名友方角色（请手动处理）。")',
          '  } else {',
          '    removeStatus(target, stName, 1)',
          '    if (rem <= 1) {',
          '      removeStatus(target, stName)',
          '      if (ring >= 3 && 亢奋疲劳) status(target, "瞌睡", 2 * elapsed)',
          '      if (ring >= 5 && 附加困惑) status(target, "困惑", 2 * elapsed)',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 热沙大地
  {
    schema: IR_SCHEMA,
    id: 'official.re-sha-da-di',
    name: '热沙大地',
    description:
      '1 环 70→140 地面特殊钝击（12m 受威胁）：体质豁免失败 2 层灼伤；2 环另 +2 层炎热；3 环可选火属性；4/6 环改为 3/5 层灼伤 + 3/5 层炎热（或干燥，参数）；5 环若沙尘暴 ≥5 层，路径（1m 宽）其他目标受相同效果（修正 -6）；6 环可用攻击动作。',
    meta: { ring: 1, power: 70, elemType: '地面', psType: '特殊', costPP: 30 },
    params: [
      { key: '火属性', label: '3 环：改为火属性伤害', type: 'bool', default: false },
      { key: '选择干燥', label: '4/6 环：体质豁免失败改为附加干燥而非炎热', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const elem = ring >= 3 && 火属性 ? "火" : "地面"',
          'const sand = (Number(env.get("沙尘暴")) || 0) >= 5',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const path = i > 0 && ring >= 5 && sand',
          '  if (i > 0 && !path) continue',
          '  const mod = path ? -6 : 0',
          '  const r = damage(t, p, { type: elem, aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  const sv = save(t, "体质")',
          '  if (!sv.ok) {',
          '    if (ring >= 4) {',
          '      const n = ring >= 6 ? 5 : 3',
          '      status(t, "灼伤", n)',
          '      if (选择干燥) status(t, "干燥", n)',
          '      else status(t, "炎热", n)',
          '    } else {',
          '      status(t, "灼伤", 2)',
          '      if (ring >= 2) status(t, "炎热", 2)',
          '    }',
          '  }',
          '}',
          'if (ring >= 5) hint("热沙大地（5 环）：当前沙尘暴 " + (Number(env.get("沙尘暴")) || 0) + " 层；≥5 层时列表其余目标视为路径目标（修正 -6）。")',
          'if (ring >= 6) hint("热沙大地：6 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 热沙风暴
  {
    schema: IR_SCHEMA,
    id: 'official.re-sha-feng-bao',
    name: '热沙风暴',
    description:
      '3 环（每短休 1 次）专注至多 1 分钟：自身 60m 内追加 5 层沙尘暴（6 环 10 层）、8 层起风、5 层气温上升；范围内开始回合的非地面/火属性生物体质豁免失败 2 层灼伤；失去专注消失；专注期间每回合 1 次可用 1 动作不耗 PP 对范围内目标施放 5 环热沙大地。',
    meta: { ring: 3, power: 0, elemType: '地面', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [
      { key: '热沙风暴中', label: '热沙风暴生效中', scope: 'caster', initial: 0, lifetime: 'encounter' }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'vars.热沙风暴中 = 1',
          'const sand = ring >= 6 ? 10 : 5',
          'env.set("沙尘暴", sand)',
          'env.set("起风", 8)',
          'env.set("气温上升", 5)',
          'remind("热沙风暴", "专注至多 1 分钟：60m 内沙尘暴 " + sand + " 层、起风 8 层、气温上升 5 层；范围内开始回合的非地面/火属性生物体质豁免失败 2 层灼伤；每回合可用 1 动作不耗 PP 施放 5 环热沙大地。", { turns: 10, unit: "round" })',
          'hint("热沙风暴：已记录天气（沙尘暴 " + sand + "、起风 8、气温上升 5）；专注结束消失。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (Number(vars.热沙风暴中) === 1 && target.code !== caster.code) {',
          '  if (!target.hasType("地面") && !target.hasType("火")) {',
          '    if (!save(target, "体质").ok) status(target, "灼伤", 2)',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  vars.热沙风暴中 = 0',
          '  env.set("沙尘暴", 0)',
          '  env.set("起风", 0)',
          '  env.set("气温上升", 0)',
          '  hint("热沙风暴专注结束：沙尘暴、起风与气温上升消失。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 热风
  {
    schema: IR_SCHEMA,
    id: 'official.re-feng',
    name: '热风',
    description:
      '3 环 115→150 火特殊（12m 指定点半径 3m，5 环 4m）：敏捷豁免失败受伤并 2 层炎热，成功 -2 且无炎热；4 环起炽热风暴留场 3 回合（回合开始/首次进入体质失败 2 层炎热；每短休 1 区域，可无消耗结束）；6 环区域视为 5 层气温上升且可不限个（不叠加）。',
    meta: { ring: 3, power: 115, elemType: '火', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "火", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(t, "炎热", 2)',
          '}',
          'if (ring >= 4) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "炽热风暴", radius: ring >= 5 ? 4 : 3, center: centerPt, rounds: 3, maxPerOwner: ring >= 6 ? 99 : 1 })',
          '  hint("炽热风暴区域（半径 " + (ring >= 5 ? 4 : 3) + "m，持续 3 回合）：回合开始/首次进入体质豁免失败 2 层炎热" + (ring >= 6 ? "；区域内视为 5 层气温上升；可存在多个但不叠加" : "；每短休仅 1 个，可无消耗结束") + "。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (zone.inZone(target, "炽热风暴")) {',
          '  if (!save(target, "体质").ok) status(target, "炎热", 2)',
          '}'
        ].join('\n')
      }
    ]
  }
]
