/**
 * batch-05：第一世代（20 招）。
 * 含区域（岩崩 / 打雷 / 挖洞）、专注增益（怪力 / 挖洞 / 旋风刀 / 日光蓄力）、
 * 多环状态（睡眠 / 魅惑 / 折弯汤匙）与若干边界型（挥指 / 影子分身等，以 hint 收口）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'
import { makeAttackMove } from '../../../factory'

export const BATCH_05: MoveProgram[] = [
  // 岩崩
  {
    schema: IR_SCHEMA,
    id: 'official.yan-beng',
    name: '岩崩',
    description:
      '2 环起（6m，6 环 4m 半径）岩石物理钝击（105→170）：敏捷豁免失败受伤并获 2 层畏缩，成功伤害修正 -2；对畏缩目标伤害修正 +0.5；3 环起留尖锐岩石区域（困难地形，每移动 1m 受 50 威力状态伤害）；4 环附加 2 层干燥；5 环无岩石属性生物在区域内攻击具优势；6 环区域内移动叠流血（提示）。',
    meta: { ring: 2, power: 105, elemType: '岩石', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 105, 130, 145, 160, 170][ring] ?? 105',
          'const rad = ring >= 6 ? 4 : 3',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const mod = (sv.ok ? -2 : 0) + (t.hasStatus("畏缩") ? 0.5 : 0)',
          '  const r = damage(t, p, { type: "岩石", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (!sv.ok) status(t, "畏缩", 2)',
          '  if (r.damage > 0 && ring >= 4) status(t, "干燥", 2)',
          '}',
          'if (ring >= 3) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "尖锐岩石", radius: rad, center: centerPt, maxPerOwner: 1 })',
          '  hint("已生成「尖锐岩石」区域（半径 " + rad + "m）：非岩石属性生物视为困难地形，每移动 1m 受 50 威力岩石物理穿刺状态伤害；可用 1 附赠动作清除（6 环清除时可选择对范围内生物造成 100 威力状态伤害）；每名施术者最多 1 个。")',
          '}',
          'if (ring >= 5) hint("5 环：无岩石属性生物处于尖锐岩石区域内时，本招式攻击掷骰获得优势。")',
          'if (ring >= 6) hint("6 环：无岩石属性生物在尖锐岩石区域内每移动 1m 另获 1 层流血（上限 10）。")'
        ].join('\n')
      }
    ]
  },

  // 幻象光线
  {
    schema: IR_SCHEMA,
    id: 'official.huan-xiang-guang-xian',
    name: '幻象光线',
    description:
      '1 环起超能力特殊光束（80→140）：2 环智力豁免失败获 2 层困惑；3 环体质豁免失败目盲 1 回合；4 环混乱目标 2 环豁免失败再延长混乱 1 回合；5 环体质豁免劣势；6 环 2 环豁免失败改为 2 + 施法属性调整值层困惑。',
    meta: { ring: 1, power: 80, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "超能力", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !save(t, "智力").ok) {',
          '    const n = ring >= 6 ? 2 + Math.max(0, Math.floor(Number(caster.attr(castStat)) || 0)) : 2',
          '    status(t, "困惑", n)',
          '    if (ring >= 4 && t.hasStatus("混乱")) status(t, "混乱", 1)',
          '  }',
          '  if (ring >= 3) {',
          '    const svOpts = {}',
          '    if (ring >= 5) svOpts.dis = 1',
          '    if (!save(t, "体质", svOpts).ok) status(t, "目盲", 1)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 影子分身
  {
    schema: IR_SCHEMA,
    id: 'official.ying-zi-fen-shen',
    name: '影子分身',
    description:
      '1 环（每短休 1 次）：附赠动作或看到攻击时反应，创造 1 个（每升 1 环 +1，至多 6 个）持续 1 分钟的幻影分身；被攻击时 d20 需达到阈值（1 个 11、2 个 14、3 个 16、4 个 17、5 个 18、6 个 19）才命中本体，命中分身则分身破碎；无视觉/盲视/真实视觉无视（提示）。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [{ key: '分身数量', label: '当前幻影分身数量', scope: 'caster', initial: 0, min: 0, max: 6, lifetime: 'encounter' }],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const n = Math.min(6, 1 + Math.max(0, ring - 1))',
          'vars.分身数量 = n',
          'const threshold = [0, 11, 14, 16, 17, 18, 19][n] ?? 11',
          'hint("影子分身：已创造 " + n + " 个幻影（持续 1 分钟）；被攻击时目标需掷 d20 ≥ " + threshold + " 才命中本体，否则命中分身并摧毁该分身；无视觉/盲视/真实视觉生物不受影响；不可与镜影术/替身叠加；可随时无消耗解除。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (target.code === caster.code) {',
          '  const n = Number(vars.分身数量) || 0',
          '  if (n > 0) {',
          '    const threshold = [0, 11, 14, 16, 17, 18, 19][n] ?? 11',
          '    hint("影子分身：本次攻击需 d20 ≥ " + threshold + " 才命中本体；若命中分身则分身 -1（当前 " + n + " 个）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 怪力
  {
    schema: IR_SCHEMA,
    id: 'official.guai-li',
    name: '怪力',
    description: '3 环专注至多 1 分钟：力量提高（= 施放时施法属性调整值，至少 +0），并获得力量豁免优势；狂暴衍生效果由 DM 裁定。',
    meta: { ring: 3, power: 0, elemType: '格斗', psType: '特殊', costPP: 90 },
    params: [],
    vars: [{ key: '怪力力量', label: '本次怪力提高的力量值', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'self' },
    statuses: [
      {
        name: '怪力',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        abilitySaveMdf: { 力量: 1 }
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const bonusVal = Math.max(0, Math.floor(Number(caster.attr(castStat)) || 0))',
          'concentrate(caster)',
          'attrMod(caster, "力量", bonusVal)',
          'vars.怪力力量 = bonusVal',
          'status(caster, "怪力", 10)',
          'hint("怪力：力量 +" + bonusVal + "，力量豁免优势；重复施放时提高量以施放时属性值为准（不计入上一次怪力）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && target.hasStatus("怪力")) {',
          '  if (vars.怪力力量 > 0) attrMod(target, "力量", -vars.怪力力量)',
          '  vars.怪力力量 = 0',
          '  removeStatus(target, "怪力")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 恶魔之吻
  {
    schema: IR_SCHEMA,
    id: 'official.e-mo-zhi-wen',
    name: '恶魔之吻',
    description:
      '2 环近战亲吻：感知豁免失败陷入睡眠 10 回合；3 环目标魅力低于你时豁免劣势；4 环醒来后恐慌 2 回合（提示）；5 环豁免成功且魅力低于你时直接恐慌；6 环睡眠中每回合开始受 150 威力恶特殊状态伤害（自定义状态「噩梦」）。',
    meta: { ring: 2, power: 150, elemType: '恶', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      {
        name: '噩梦',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        damageOnTurn: { power: 150, elemType: '恶' }
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  let chaLower = false',
          '  if (ring >= 3) {',
          '    chaLower = Number(t.attr("魅力")) < Number(caster.attr("魅力"))',
          '  }',
          '  const opts = {}',
          '  if (ring >= 3 && chaLower) opts.dis = 1',
          '  const sv = save(t, "感知", opts)',
          '  if (!sv.ok) {',
          '    status(t, "睡眠", 10)',
          '    if (ring >= 6) status(t, "噩梦", 10)',
          '  } else if (ring >= 5 && chaLower) {',
          '    status(t, "恐慌", 2)',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环：被催眠的目标醒来后进入对你的恐慌 2 回合（每回合开始感知豁免，失败须用全部移动力远离你；成功则恐慌自然结束），请手动添加。")',
          'if (ring >= 6) hint("6 环：梦想状态中的目标每回合开始受 150 威力恶属性特殊状态伤害（已用「噩梦」状态近似，其自然流逝与睡眠同步请核对）；睡眠被强制解除时恐慌延长至 5 回合。")'
        ].join('\n')
      }
    ]
  },

  // 愤怒门牙
  {
    schema: IR_SCHEMA,
    id: 'official.fen-nu-men-ya',
    name: '愤怒门牙',
    description:
      '4 环近战撕咬（200→230 一般物理穿刺）：敏捷豁免失败受伤、成功伤害修正 -2；自上回合起受过直接伤害则修正 +1 否则 -2；5 环若本回合开始受过状态伤害 +1；6 环若 HP ≤ 50% +1。',
    meta: { ring: 4, power: 200, elemType: '一般', psType: '物理', costPP: 120 },
    params: [
      { key: '受直接伤害', label: '自你上回合开始至今受到过敌方直接伤害（修正 +1，否则 -2）', type: 'bool', default: false },
      { key: '受状态伤害', label: '5 环：本回合开始时受到过状态伤害（修正 +1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 200, 220, 230][ring] ?? 200',
          'let base = 受直接伤害 ? 1 : -2',
          'if (ring >= 5 && 受状态伤害) base += 1',
          'if (ring >= 6 && caster.hp <= caster.maxHP * 0.5) base += 1',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const mod = base + (sv.ok ? -2 : 0)',
          '  damage(t, p, { type: "一般", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 打雷
  {
    schema: IR_SCHEMA,
    id: 'official.da-lei',
    name: '打雷',
    description:
      '3 环起（每短休 1 次）12m 指定点半径 3m（5 环 4m）雷云：敏捷豁免失败受 150→190 威力电特殊伤害并获 3 层麻痹（6 环 5 层），成功伤害修正 -2；每 5 层下雨使豁免 -1 劣势、每 5 层暴晒 +1 优势；4 环起雷云持续 2 / 5 回合，后续回合开始再劈（修正 -6 / -3）；6 环取消每短休限制改 5 回合冷却。',
    meta: { ring: 3, power: 150, elemType: '电', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 150, 165, 180, 190][ring] ?? 150',
          'const rad = ring >= 5 ? 4 : 3',
          'const rain = Math.floor((Number(env.get("下雨")) || 0) / 5)',
          'const sun = Math.floor((Number(env.get("暴晒")) || 0) / 5)',
          'for (const t of targets) {',
          '  const svOpts = {}',
          '  if (rain > 0) svOpts.dis = rain',
          '  if (sun > 0) svOpts.adv = sun',
          '  const sv = save(t, "敏捷", svOpts)',
          '  const r = damage(t, p, { type: "电", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.hit && !sv.ok) status(t, "麻痹", ring >= 6 ? 5 : 3)',
          '}',
          'if (ring >= 4) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "雷云", radius: rad, center: centerPt, rounds: ring >= 5 ? 5 : 2, maxPerOwner: 1 })',
          '  remind("雷云后续落雷", "雷云持续 " + (ring >= 5 ? 5 : 2) + " 回合：你后续回合开始对范围内所有目标再次结算本招式全部效应，伤害修正 " + (ring >= 6 ? "-3" : "-6") + "（请手动结算）。", { turns: ring >= 5 ? 5 : 2, unit: "round" })',
          '}',
          'if (ring >= 6) hint("6 环：本招式不再受每短休一次限制，改为 5 回合冷却；每回合一次可用 1 附赠动作不耗 PP 移动雷云。")'
        ].join('\n')
      }
    ]
  },

  // 抓
  {
    schema: IR_SCHEMA,
    id: 'official.zhua',
    name: '抓',
    description: '0 环一般属性近战戏法（触及）：造成 40 威力物理挥砍伤害；体质豁免失败获得 1 层流血（本招式最多叠至 5 层）。',
    meta: { ring: 0, power: 40, elemType: '一般', psType: '物理', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const r = damage(t, 40, { type: "一般", aspect: "挥砍" })',
          '  if (r.hit && !save(t, "体质").ok) {',
          '    const cur = t.status("流血")',
          '    if (cur < 5) status(t, "流血", 1)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 折弯汤匙
  {
    schema: IR_SCHEMA,
    id: 'official.zhe-wan-tang-chi',
    name: '折弯汤匙',
    description: '1 环起（每短休 1 次：2 环 2 次、4 环 3 次）：12m 内能看见你动作的目标智力豁免失败命中 -1（4 环 -2、6 环 -3）持续 10 回合；2 / 5 环另获 5 / 10 层困惑；3 环起自身特攻 +45；6 环追加感知豁免失败被魅惑（提示）。',
    meta: { ring: 1, power: 0, elemType: '超能力', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '折弯汤匙·-1', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: -1, underAttackMdf: 0 },
      { name: '折弯汤匙·-2', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: -2, underAttackMdf: 0 },
      { name: '折弯汤匙·-3', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: -3, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const pen = ring >= 6 ? 3 : ring >= 4 ? 2 : 1',
          'const st = pen === 3 ? "折弯汤匙·-3" : pen === 2 ? "折弯汤匙·-2" : "折弯汤匙·-1"',
          'if (ring >= 3) attrMod(caster, "特攻", 45)',
          'for (const t of targets) {',
          '  if (!save(t, "智力").ok) {',
          '    status(t, st, 10)',
          '    if (ring >= 2) status(t, "困惑", ring >= 5 ? 10 : 5)',
          '    if (ring >= 6 && !save(t, "感知").ok) hint(t.name + " 被魅惑（10 回合）：其回合内被迫用全部移动力沿最近路径靠近你且无法执行其他操作；每回合开始可感知豁免解除（请手动处理）。")',
          '  }',
          '}',
          'if (ring >= 3) hint("3 环起：施放后自身获得特攻 +45（无持续时间说明，请按桌面需要手动移除）。")'
        ].join('\n')
      }
    ]
  },

  // 拍击
  makeAttackMove({
    id: 'official.pai-ji',
    name: '拍击',
    description: '1 环一般属性近战攻击（触及，视为徒手打击）：造成 100 威力物理钝击伤害。',
    meta: { ring: 1, power: 100, elemType: '一般', psType: '物理', costPP: 30 },
    aspect: '钝击'
  }),

  // 挖洞（边界型）
  {
    schema: IR_SCHEMA,
    id: 'official.wa-dong',
    name: '挖洞',
    description:
      '3 环（15 PP/环）：进入地下至多 10 回合，直接攻击伤害修正 -1，可无视地面障碍移动并获得同环位「挖洞：掘地攻击」；专注期间视为特殊隐形；被发现、地道、被打出地面等规则由 DM 裁定。',
    meta: { ring: 3, power: 0, elemType: '地面', psType: '特殊', costPP: 45 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      {
        name: '挖洞（地下）',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        incomingDamageMod: -1
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'status(caster, "挖洞（地下）", 10)',
          'hint("挖洞：处于地下（最多 10 回合）：直接攻击伤害修正 -1，可无视地面障碍移动；可随时无消耗回到地面（请手动移除状态）；可用同环位「挖洞：掘地攻击」；专注时视为特殊隐形（受击劣势/攻击优势，非视觉感官仍可发现）；被打出地面需按专注 DC 作施法属性豁免。")',
          'remind("挖洞（地下）", "处于地下至多 10 回合；可随时无消耗回到地面并解除状态；记得使用同环位「挖洞：掘地攻击」。", { turns: 10, unit: "round" })'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  hint("挖洞专注结束：地下状态仍可维持；若离开地下请手动移除「挖洞（地下）」状态。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 挖洞：掘地攻击
  {
    schema: IR_SCHEMA,
    id: 'official.wa-dong-jue-di-gong-ji',
    name: '挖洞：掘地攻击',
    description: '3 环（15 PP/环）：在地下从敌人脚下突袭，造成 200 威力地面物理钝击伤害；若处于挖洞特殊隐形且未被发现，本次攻击命中减值无效。',
    meta: { ring: 3, power: 200, elemType: '地面', psType: '物理', costPP: 45 },
    params: [{ key: '隐形未被发现', label: '处于挖洞的特殊隐形且未被发现（命中减值无效）', type: 'bool', default: true }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const opts = { type: "地面", aspect: "钝击", upcastBonus: false }',
          '  if (隐形未被发现) opts.ignoreMissPenalty = true',
          '  damage(t, 200, opts)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 挥指（边界型）
  {
    schema: IR_SCHEMA,
    id: 'official.hui-zhi',
    name: '挥指',
    description: '1 环（边界型）：随机施放一个环位低于本招式的宝可梦招式；随机抽取、面朝方向与目标选择均交 DM 人工执行，仅提供提示。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("挥指：由 DM 随机抽取一个环位低于本招式当前环位的宝可梦招式并施放（排除挥指及类似随机招式、专有/传奇动作、会直接导致自己死亡的招式等）。")',
          'hint("选取规则：范围招式中心点在你面朝方向延长线上（不超过施法距离）随机一点；需指定目标的招式自动选中面朝方向延长线上最近的合理目标。")'
        ].join('\n')
      }
    ]
  },

  // 摇尾巴
  {
    schema: IR_SCHEMA,
    id: 'official.yao-wei-ba',
    name: '摇尾巴',
    description: '1 环起（每短休 1 次，4 环 2 次）：12m 内所有看得见你的敌方目标智力豁免失败物防 -35；4 环起豁免具有劣势（手册写「感知豁免」，按智力豁免处理，存疑）。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("摇尾巴范围：你周围 12m 内看得见你的敌方目标（请选中范围内敌人）。")',
          'for (const t of targets) {',
          '  if (isAlly(caster, t)) continue',
          '  const opts = {}',
          '  if (ring >= 4) opts.dis = 1',
          '  if (!save(t, "智力", opts).ok) attrMod(t, "物防", -35)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 摔打
  {
    schema: IR_SCHEMA,
    id: 'official.shuai-da',
    name: '摔打',
    description:
      '2 环起因劣势的鞭打（170→230 一般物理钝击）：3 环起敏捷豁免失败倒地；4 环攻击前力量豁免失败缴械，若目标无法/已被缴械本次伤害修正 +1；6 环敏捷豁免提前进行且对倒地敌人改为优势。',
    meta: { ring: 2, power: 170, elemType: '一般', psType: '物理', costPP: 60 },
    params: [{ key: '已缴械或无法缴械', label: '4 环：目标未能通过力量豁免且无法被缴械或已被缴械（伤害修正 +1）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 170, 180, 200, 220, 230][ring] ?? 170',
          'if (ring >= 5) hint("5 环起：可用攻击动作施放摔打。")',
          'for (const t of targets) {',
          '  let mod = 0',
          '  if (ring >= 4) {',
          '    if (!save(t, "力量").ok) {',
          '      hint(t.name + " 未通过力量豁免：请手动缴械" + (已缴械或无法缴械 ? "。" : "（若其无法被缴械或已被缴械，则本次伤害修正 +1，请勾选参数）。"))',
          '      if (已缴械或无法缴械) mod += 1',
          '    }',
          '  }',
          '  let downed = t.hasStatus("倒地")',
          '  if (ring >= 6) {',
          '    if (!save(t, "敏捷").ok) { status(t, "倒地", 1); downed = true }',
          '  }',
          '  const opts = { type: "一般", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '  if (ring >= 6 && downed) opts.adv = 1',
          '  else opts.dis = 1',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 3 && ring < 6 && r.hit && !save(t, "敏捷").ok) status(t, "倒地", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 攀瀑
  {
    schema: IR_SCHEMA,
    id: 'official.pan-pu',
    name: '攀瀑',
    description:
      '1 环起冲向 3m 内目标（4 环 5m、6 环 6m，不触发借机）造成 80→140 威力水物理钝击：2 环感知豁免失败 2 层畏缩；3 环体质豁免失败 2 层潮湿；5 环均改为 4 层；6 环触及内目标时攻击优势且目标豁免劣势。',
    meta: { ring: 1, power: 80, elemType: '水', psType: '物理', costPP: 30 },
    params: [{ key: '触及范围内', label: '6 环：目标处于触及范围内（攻击优势且目标豁免劣势）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const inTouch = ring >= 6 && 触及范围内',
          'for (const t of targets) {',
          '  const opts = { type: "水", aspect: "钝击", upcastBonus: false }',
          '  if (inTouch) opts.adv = 1',
          '  damage(t, p, opts)',
          '  const svOpts = {}',
          '  if (inTouch) svOpts.dis = 1',
          '  const stacks = ring >= 5 ? 4 : 2',
          '  if (ring >= 2 && !save(t, "感知", svOpts).ok) status(t, "畏缩", stacks)',
          '  if (ring >= 3 && !save(t, "体质", svOpts).ok) status(t, "潮湿", stacks)',
          '}',
          'hint("攀瀑位移：向目标直线移动等量距离并消耗移动力（4 环起消耗 0.5 倍），不触发借机攻击。")'
        ].join('\n')
      }
    ]
  },

  // 旋风刀
  {
    schema: IR_SCHEMA,
    id: 'official.xuan-feng-dao',
    name: '旋风刀',
    description:
      '3 环（总 45 PP/环）：附赠动作蓄力专注至下回合后用动作释放面前 9m 宽 6m 远风刃（115→150 一般特殊挥砍，攻击具有优势）；4 环可改飞行属性（仍用一般 STAB）；5 环 15m 宽 9m 远且可跳过友方；6 环敏捷豁免失败 10 层 / 成功 5 层流血（上限 10）。',
    meta: { ring: 3, power: 115, elemType: '一般', psType: '特殊', costPP: 135 },
    params: [
      { key: '属性', label: '4 环起：伤害属性（一般 / 飞行，均使用一般属性一致加成）', type: 'string', default: '一般' },
      { key: '不影响友方', label: '5 环起：不对友方生物造成影响', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'const dmgType = ring >= 4 && 属性 === "飞行" ? "飞行" : "一般"',
          'hint("旋风刀：须先以 1 附赠动作 +15 PP/环蓄力并专注至下一回合，再用 1 动作 +30 PP/环释放；范围 " + (ring >= 5 ? "15m 宽 9m 远" : "9m 宽 6m 远") + "，不受受威胁影响；请选中范围内目标。")',
          'for (const t of targets) {',
          '  if (ring >= 5 && 不影响友方 && isAlly(caster, t)) continue',
          '  const opts = { type: dmgType, aspect: "挥砍", adv: 1, upcastBonus: false }',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 6 && r.hit) {',
          '    const cur = t.status("流血")',
          '    const want = save(t, "敏捷").ok ? 5 : 10',
          '    const add = Math.max(0, Math.min(10 - cur, want))',
          '    if (add > 0) status(t, "流血", add)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 日光刃
  {
    schema: IR_SCHEMA,
    id: 'official.ri-guang-ren',
    name: '日光刃',
    description:
      '4 环光耀属性物理挥砍巨剑（290→330）：敏捷豁免失败受伤、成功伤害修正 -2；光照不足 ≥5 层时攻击具有劣势；5 环可选改为草属性伤害（仍可用光耀 STAB）；6 环强烈光照 ≥10 层时射程 4m 且不受受威胁影响。',
    meta: { ring: 4, power: 290, elemType: '光耀', psType: '物理', costPP: 120 },
    params: [{ key: '属性', label: '5 环起：伤害属性（光耀 / 草，均可用光耀属性一致加成）', type: 'string', default: '光耀' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 290, 315, 330][ring] ?? 290',
          'const dmgType = ring >= 5 && 属性 === "草" ? "草" : "光耀"',
          'const dim = (Number(env.get("光照不足")) || 0) >= 5',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const opts = { type: dmgType, aspect: "挥砍", modifier: sv.ok ? -2 : 0, upcastBonus: false }',
          '  if (dim) opts.dis = 1',
          '  damage(t, p, opts)',
          '}',
          'if (ring >= 6 && (Number(env.get("强烈光照")) || 0) >= 10) hint("6 环强烈光照 ≥10：施法距离变为 4m 且攻击不受受威胁状态影响。")'
        ].join('\n')
      }
    ]
  },

  // 日光束
  {
    schema: IR_SCHEMA,
    id: 'official.ri-guang-shu',
    name: '日光束',
    description:
      '4 环前方 3m 宽 12m 远光耀特殊光束（190→215）：敏捷豁免失败受伤、成功伤害修正 -2；不受受威胁影响；光照不足 ≥5 层时攻击具有劣势；5 环可选改为草属性；6 环强烈光照 ≥10 层时范围 5m 宽 20m 远。',
    meta: { ring: 4, power: 190, elemType: '光耀', psType: '特殊', costPP: 120 },
    params: [{ key: '属性', label: '5 环起：伤害属性（光耀 / 草，均可用光耀属性一致加成）', type: 'string', default: '光耀' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 190, 200, 215][ring] ?? 190',
          'const dmgType = ring >= 5 && 属性 === "草" ? "草" : "光耀"',
          'const dim = (Number(env.get("光照不足")) || 0) >= 5',
          'hint("日光束范围：前方 3m 宽 12m 远（6 环强烈光照 ≥10 层时改为 5m 宽 20m 远），不受受威胁影响；请选中范围内所有目标。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const opts = { type: dmgType, modifier: sv.ok ? -2 : 0, upcastBonus: false }',
          '  if (dim) opts.dis = 1',
          '  damage(t, p, opts)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 日光蓄力
  {
    schema: IR_SCHEMA,
    id: 'official.ri-guang-xu-li',
    name: '日光蓄力',
    description:
      '4 环（15 PP/环）：附赠动作专注至多 2 回合吸收阳光；强烈光照 <5 层时先获得 1 回合「准备」状态；蓄力完成后可用对应环位日光束 / 日光刃并结束专注；5 环蓄力期间未受伤/异常则本次伤害修正 +1；6 环专注豁免优势。',
    meta: { ring: 4, power: 0, elemType: '草', psType: '特殊', costPP: 45 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      {
        name: '日光蓄力·准备',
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
          'concentrate(caster)',
          'const bright = Number(env.get("强烈光照")) || 0',
          'if (bright < 5) {',
          '  status(caster, "日光蓄力·准备", 1)',
          '  hint("日光蓄力：强烈光照不足 5 层，获得 1 回合「准备」状态；该状态消失后（下回合起）方可用对应环位日光束 / 日光刃并结束专注。")',
          '} else {',
          '  hint("日光蓄力：强烈光照充足，可立即用对应环位日光束 / 日光刃并结束对日光蓄力的专注。")',
          '}',
          'if (ring >= 5) hint("5 环：蓄力期间未受到任何招式伤害或异常效果时，本次日光束 / 日光刃伤害修正 +1。")',
          'if (ring >= 6) hint("6 环：对日光蓄力的专注豁免具有优势。")'
        ].join('\n')
      }
    ]
  }
]
