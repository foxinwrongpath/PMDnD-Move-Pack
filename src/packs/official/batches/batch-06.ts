/**
 * batch-06：第一世代（20 招）。
 * 含区域（暴风雪 / 毒瓦斯 / 火焰旋涡 / 烟幕）、专注防御（溶化 / 替身）、
 * 多段与状态（极光束 / 极落钳 / 汲取 / 泡沫光线 / 泰山压顶 / 火焰拳 / 污泥攻击 / 深渊翻滚 / 水炮 / 玉石俱碎）与边界型（模仿）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_06: MoveProgram[] = [
  // 暴风雪
  {
    schema: IR_SCHEMA,
    id: 'official.bao-feng-xue',
    name: '暴风雪',
    description:
      '3 环起（每短休 1 次）12m 指定点半径 3m（5 环 4m）暴风雪：敏捷豁免失败受 150→190 威力冰特殊伤害并获 3 层寒冷，成功伤害修正 -2；气温下降 ≥5 层时豁免劣势；4 环起区域持续并在你回合开始再结算（伤害修正 -6）；6 环取消短休限制改 5 回合冷却（区域寒冷不衰减等提示）。',
    meta: { ring: 3, power: 150, elemType: '冰', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 150, 165, 180, 190][ring] ?? 150',
          'const rad = ring >= 5 ? 4 : 3',
          'const cold = (Number(env.get("气温下降")) || 0) >= 5',
          'for (const t of targets) {',
          '  const svOpts = {}',
          '  if (cold) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  const r = damage(t, p, { type: "冰", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.hit && !sv.ok) status(t, "寒冷", 3)',
          '}',
          'if (ring >= 4) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  const rounds = ring >= 5 && cold ? undefined : 4',
          '  zone.create({ name: "暴风雪", radius: rad, center: centerPt, rounds: rounds, maxPerOwner: 1 })',
          '  remind("暴风雪后续结算", "你回合开始时对区域内所有目标再次结算本招式全部效应（伤害修正 -6），持续 " + (rounds || "按环境气温下降层数") + "；多个区域不叠加。", { turns: 4, unit: "round" })',
          '}',
          'if (ring >= 6) hint("6 环：本招式不再受每短休一次限制，改为 5 回合冷却；暴风雪区域内目标寒冷不自然减少，区域内开始回合的体质豁免失败再获 2 层寒冷。")'
        ].join('\n')
      }
    ]
  },

  // 替身
  {
    schema: IR_SCHEMA,
    id: 'official.ti-shen',
    name: '替身',
    description:
      '1 环起（每短休 1 次：4 环反应可用）消耗 25% 最大 HP 制造替身持续 10 回合：被攻击时 d20 需达到阈值（1 个 11、2 个 14、3 个 16）才命中本体，替身 HP=25% 最大 HP；2/3/6 环等差异由提示交 DM。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [{ key: '以附赠动作施放', label: '2 环起：用附赠动作施放（替身 HP 变为 1）', type: 'bool', default: false }],
    vars: [{ key: '替身数量', label: '当前替身数量', scope: 'caster', initial: 0, min: 0, max: 3, lifetime: 'encounter' }],
    target: { mode: 'self' },
    statuses: [
      { name: '替身', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const maxN = ring >= 6 ? 3 : ring >= 3 ? 2 : 1',
          'const n = Math.min(maxN, (Number(vars.替身数量) || 0) + 1)',
          'vars.替身数量 = n',
          'const cost = Math.max(1, Math.floor(caster.maxHP * 0.25))',
          'resource(caster, "hp", -cost)',
          'status(caster, "替身", 10)',
          'const threshold = [0, 11, 14, 16, 17, 18, 19][n] ?? 11',
          'const subHP = 2 <= ring && 以附赠动作施放 ? 1 : Math.max(1, Math.floor(caster.maxHP * 0.25))',
          'hint("替身：消耗 " + cost + " HP，当前 " + n + " 个替身（阈值 d20 ≥ " + threshold + " 命中本体）；替身 HP 约 " + subHP + "；替身不承受状态/附带效应；无视觉/盲视/真实视觉无效；可随时无消耗解除。")',
          'if (ring >= 4) hint("4 环起：可在即将受击时以 1 反应施放替身。")',
          'if (ring >= 6) hint("6 环：每个替身使你命中 +2、效应强度 +2（请手动追加修正）。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (target.code === caster.code) {',
          '  const n = Number(vars.替身数量) || 0',
          '  if (n > 0) {',
          '    const threshold = [0, 11, 14, 16, 17, 18, 19][n] ?? 11',
          '    hint("替身：本次攻击需 d20 ≥ " + threshold + " 才命中本体，否则命中替身（请按替身 HP 结算）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 极光束
  {
    schema: IR_SCHEMA,
    id: 'official.ji-guang-shu',
    name: '极光束',
    description:
      '1 环起冰特殊光束（80→140）：2 环力量豁免失败物攻 -20；4 环智力豁免失败特攻 -20；3 环起气温下降 ≥5 时给予目标点附近友方同威力护盾（修正 -2 / 5 环 -1 / 6 环无修正且 3m），提示手算。',
    meta: { ring: 1, power: 80, elemType: '冰', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "冰", upcastBonus: false })',
          '  if (r.hit && ring >= 2 && !save(t, "力量").ok) attrMod(t, "物攻", -20)',
          '  if (r.hit && ring >= 4 && !save(t, "智力").ok) attrMod(t, "特攻", -20)',
          '}',
          'const cold = (Number(env.get("气温下降")) || 0) >= 5',
          'if (ring >= 3 && (cold || ring >= 6)) hint("极光束护盾：给予目标点附近 " + (ring >= 6 && cold ? 3 : 1.5) + "m 内友方 " + p + " 威力护盾（修正 " + (ring >= 6 && cold ? "0" : ring >= 5 ? "-1" : "-2") + "），持续至你的下回合开始（6 环 5 回合）；持盾者处于气温下降 ≥5 层时受伤修正 -1。")'
        ].join('\n')
      }
    ]
  },

  // 极落钳
  {
    schema: IR_SCHEMA,
    id: 'official.ji-luo-qian',
    name: '极落钳',
    description: '5 环近战巨钳（触及）：只能对被擒抱或束缚的目标使用；敏捷豁免失败受 245 威力一般物理挥砍伤害，成功伤害修正 -2；被自身或队友擒抱的目标豁免具有劣势。',
    meta: { ring: 5, power: 245, elemType: '一般', psType: '物理', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const held = grappledBy(t)',
          '  const isHeld = !!held',
          '  if (!isHeld && !t.hasStatus("束缚")) {',
          '    hint(t.name + " 未被擒抱或束缚，极落钳无法对其使用。")',
          '    continue',
          '  }',
          '  const svOpts = {}',
          '  if (isHeld && isAlly(caster, held)) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  damage(t, 245, { type: "一般", aspect: "挥砍", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 模仿（边界型）
  {
    schema: IR_SCHEMA,
    id: 'official.mo-fang',
    name: '模仿',
    description: '1 环（边界型）：附赠动作复制 30m 内见过的种族招式或职业法术（环位低于本招式），覆盖本招式 1 分钟后还原；复制不改写招式库，仅提示与计时。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("模仿：手动复制一个自你上回合开始至今见过（30m 内）的种族招式或职业法术（环位必须低于本招式环位），覆盖本招式并在招式库中记录。")',
          'hint("复制招式继承原施术者的施法关键属性；伤害修正 -2；目标对其豁免具有优势；施放不消耗 PP；1 分钟后还原为「模仿」。不能复制种族/职业动作、专有动作与传奇动作。")',
          'remind("模仿（1 分钟）", "1 分钟后本招式变回「模仿」；复制招式施放不耗 PP、伤害修正 -2、目标豁免优势。", { turns: 10, unit: "round" })'
        ].join('\n')
      }
    ]
  },

  // 毒瓦斯
  {
    schema: IR_SCHEMA,
    id: 'official.du-wa-si',
    name: '毒瓦斯',
    description:
      '2 环起 12m 指定点半径 2m（3 环 3m、6 环 4m）毒瓦斯区域 3 回合：重度遮蔽；区域内开始回合或每回合首次进入者体质豁免失败获 3 层中毒并被下毒（5 环失败 7 层/成功 3 层）；4 环起可选择专注维持；6 环离开后仍被下毒 3 回合。',
    meta: { ring: 2, power: 0, elemType: '毒', psType: '特殊', costPP: 60 },
    params: [{ key: '保持专注', label: '4 环起：保持专注使毒瓦斯持续至主动终止或失去专注', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const rad = ring >= 6 ? 4 : ring >= 3 ? 3 : 2',
          'const conc = ring >= 4 && 保持专注',
          'if (conc) concentrate(caster)',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "毒瓦斯", radius: rad, center: centerPt, rounds: conc ? undefined : 3 })',
          'hint("已生成「毒瓦斯」区域（半径 " + rad + "m）：重度遮蔽；每回合首次进入或在区域内开始回合的目标体质豁免，失败 " + (ring >= 5 ? "7" : "3") + " 层中毒" + (ring >= 5 ? "（成功仍 3 层）" : "") + " 并进入被下毒状态" + (ring >= 6 ? "（离开后仍持续 3 回合）" : "（持续至离开）") + "；请手动结算。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  zone.remove("毒瓦斯", { owner: caster })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 毒针
  {
    schema: IR_SCHEMA,
    id: 'official.du-zhen',
    name: '毒针',
    description: '0 环毒属性远程戏法（12m）：造成 10 威力物理穿刺伤害；体质豁免失败获得 3 层中毒。',
    meta: { ring: 0, power: 10, elemType: '毒', psType: '物理', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const r = damage(t, 10, { type: "毒", aspect: "穿刺" })',
          '  if (r.hit && !save(t, "体质").ok) status(t, "中毒", 3)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 水炮
  {
    schema: IR_SCHEMA,
    id: 'official.shui-pao',
    name: '水炮',
    description:
      '3 环起（每短休 1 次）前方 3m 宽 12m 远洪流：敏捷豁免失败受 150→190 威力水特殊伤害并被击退 6m，成功伤害修正 -2；5 环失败获 5 层潮湿且成功也被击退；4 环撞墙受 60 威力状态伤害（每击退 1m -5）并倒地；6 环每击退 1m 受 5 威力水状态伤害 + 1 层潮湿（冷却 5 回合）。',
    meta: { ring: 3, power: 150, elemType: '水', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 150, 165, 180, 190][ring] ?? 150',
          'hint("水炮范围：你前方 3m 宽 12m 远洪流（受威胁）；请选中范围内目标。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "水", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    push(t, 6)',
          '    if (ring >= 5) status(t, "潮湿", 5)',
          '  } else if (ring >= 5) {',
          '    push(t, 6)',
          '  }',
          '}',
          'if (ring >= 4) hint("撞击墙面：受 60 威力无属性物理钝击状态伤害（每已被击退 1m，威力 -5；5 环豁免成功被击退时改为 30 威力）并倒地（6 环每击退 1m 改为 5 威力水特殊状态伤害 + 1 层潮湿），请手动结算位移与碰撞。")',
          'if (ring >= 6) hint("6 环：本招式不再受每短休一次限制，改为 5 回合冷却。")'
        ].join('\n')
      }
    ]
  },

  // 污泥攻击
  {
    schema: IR_SCHEMA,
    id: 'official.wu-ni-gong-ji',
    name: '污泥攻击',
    description:
      '1 环起毒特殊（80→140）：2 环体质豁免失败 2 层中毒；3 环起失败附加「污泥」状态（最多 10 回合，每回合开始 +2 层中毒）；4 环污泥期间中毒不衰减（提示）；6 环污泥不自消且每回合 +5 层（提示）。',
    meta: { ring: 1, power: 80, elemType: '毒', psType: '特殊', costPP: 30 },
    params: [],
    vars: [{ key: '污泥强度', label: '污泥每回合附加中毒层数', scope: 'caster', initial: 2, lifetime: 'encounter' }],
    target: { mode: 'manual' },
    statuses: [
      {
        name: '污泥',
        accumulate: false,
        stack: 10,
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
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'vars.污泥强度 = ring >= 6 ? 5 : 2',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "毒", upcastBonus: false })',
          '  if (r.hit && ring >= 2 && !save(t, "体质").ok) {',
          '    status(t, "中毒", 2)',
          '    if (ring >= 3) status(t, "污泥", ring >= 6 ? 99 : 10)',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环：污泥粘附期间目标的中毒层数不会自然衰减（请勿自动扣减）。")',
          'if (ring >= 5) hint("5 环：协助解除污泥需力量/敏捷对抗或目标敏捷豁免（DC=施法 DC）。")',
          'if (ring >= 6) hint("6 环：污泥不会自行消失，每回合开始改为附加 5 层中毒；需高等复原术或类似效应解除。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code === caster.code) {',
          '} else if (target.hasStatus("污泥")) {',
          '  status(target, "中毒", Math.max(2, Number(vars.污泥强度) || 2))',
          '}'
        ].join('\n')
      }
    ]
  },

  // 汲取
  {
    schema: IR_SCHEMA,
    id: 'official.ji-qu',
    name: '汲取',
    description:
      '2 环起虫物理穿刺（85→130）并回复造成伤害的 50%（4 环攻击流血目标有优势且回复 75%）：3 环起体质豁免失败 2 层流血（上限 10）；5 环起另加 2 层信息素；6 环对 HP≥50% 目标伤害 +1 且其豁免劣势，对 HP<50% 目标施加四维 -15。',
    meta: { ring: 2, power: 85, elemType: '虫', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 115, 125, 130][ring] ?? 85',
          'for (const t of targets) {',
          '  const bleed = t.hasStatus("流血")',
          '  const opts = { type: "虫", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 4 && bleed) opts.adv = 1',
          '  const highHP = t.hp * 2 >= t.maxHP',
          '  if (ring >= 6 && highHP) opts.modifier = 1',
          '  const r = damage(t, p, opts)',
          '  if (r.damage > 0) heal(caster, Math.floor(r.damage * (ring >= 4 && bleed ? 0.75 : 0.5)))',
          '  if (ring >= 3 && r.hit) {',
          '    const svOpts = {}',
          '    if (ring >= 6 && highHP) svOpts.dis = 1',
          '    if (!save(t, "体质", svOpts).ok) {',
          '      const cur = t.status("流血")',
          '      const add = Math.max(0, Math.min(10 - cur, 2))',
          '      if (add > 0) status(t, "流血", add)',
          '      if (ring >= 5) status(t, "信息素", 2)',
          '    }',
          '  }',
          '  if (ring >= 6 && !highHP && r.hit) {',
          '    attrMod(t, "物攻", -15)',
          '    attrMod(t, "物防", -15)',
          '    attrMod(t, "特攻", -15)',
          '    attrMod(t, "特防", -15)',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：濒死状态目标受到伤害时获得 1 层力竭（未自动化，请 DM 手动记录）。")'
        ].join('\n')
      }
    ]
  },

  // 泡沫光线
  {
    schema: IR_SCHEMA,
    id: 'official.pao-mo-guang-xian',
    name: '泡沫光线',
    description:
      '1 环起水特殊（80→140）：2 环敏捷豁免失败下回合移动力 -2m（5 环 -4m）；3 环起命中附加泡泡（2 回合，受击破裂时体质豁免失败 2 层潮湿，6 环 5 层并额外受 40 威力水特殊伤害）；4 环路径 1m 内其他目标也会被粘附（提示）。',
    meta: { ring: 1, power: 80, elemType: '水', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '泡沫减速2', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 },
      { name: '泡沫减速4', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -4 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "水", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !save(t, "敏捷").ok) status(t, ring >= 5 ? "泡沫减速4" : "泡沫减速2", 1)',
          '  if (ring >= 3) hint(t.name + " 附着泡泡（持续 2 回合，隐身也不消失）；其受击或持续时间结束时泡泡破裂：体质豁免失败获得 " + (ring >= 6 ? 5 : 2) + " 层潮湿" + (ring >= 6 ? "，且 6 环破裂视为额外受到 40 威力水特殊伤害（非附伤）" : "") + "，请手动触发与结算。")',
          '}',
          'if (ring >= 4) hint("4 环：路径 1m 内除目标外的其他目标也需敏捷豁免，失败同样被泡泡粘附（请手动选择路径目标）。")'
        ].join('\n')
      }
    ]
  },

  // 泰山压顶
  {
    schema: IR_SCHEMA,
    id: 'official.tai-shan-ya-ding',
    name: '泰山压顶',
    description:
      '2 环起近战碾压（110→175 一般物理钝击）：体质豁免失败 2 层麻痹；3 环对体型小于自身目标攻击优势；4 环额外伤害修正 +1；5 环其豁免劣势；6 环体重 ≥ 目标 2 倍时再 +1 优势与 +1 修正。',
    meta: { ring: 2, power: 110, elemType: '一般', psType: '物理', costPP: 60 },
    params: [{ key: '体型小于自身', label: '目标体型小于你（3 环起优势、4 环起伤害 +1、5 环起豁免劣势）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  let mod = 0',
          '  const opts = { type: "一般", aspect: "钝击", upcastBonus: false }',
          '  if (体型小于自身) {',
          '    if (ring >= 3) opts.adv = 1',
          '    if (ring >= 4) mod += 1',
          '  }',
          '  if (ring >= 6 && (Number(caster.weight) || 0) >= (Number(t.weight) || 0) * 2) {',
          '    opts.adv = (opts.adv || 0) + 1',
          '    mod += 1',
          '  }',
          '  opts.modifier = mod',
          '  const r = damage(t, p, opts)',
          '  const svOpts = {}',
          '  if (ring >= 5 && 体型小于自身) svOpts.dis = 1',
          '  if (r.hit && !save(t, "体质", svOpts).ok) status(t, "麻痹", 2)',
          '}',
          'hint("泰山压顶：该招式攻击受重力加速度系数影响（请按桌面规则手动调整）。")'
        ].join('\n')
      }
    ]
  },

  // 泼沙
  {
    schema: IR_SCHEMA,
    id: 'official.po-sha',
    name: '泼沙',
    description: '1 环起（每短休 1 次，4 环 2 次）附赠动作前方 2m（4 环 4m）锥状：敌方敏捷豁免失败命中 -2 持续 10 回合；正在专注的目标额外进行专注豁免（DC 12+2×施法属性调整值）失败则断专注。',
    meta: { ring: 1, power: 0, elemType: '岩石', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '泼沙·命中下降', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: -2, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const dc = 12 + 2 * Math.floor(Number(caster.attr(castStat)) || 0)',
          'hint("泼沙范围：你前方 " + (ring >= 4 ? 4 : 2) + "m 锥状范围内的敌方单位（请选中范围内敌人）。")',
          'for (const t of targets) {',
          '  if (isAlly(caster, t)) continue',
          '  if (!save(t, "敏捷").ok) status(t, "泼沙·命中下降", 10)',
          '  if (t.concentrating) {',
          '    if (!concentrationSave(t, 0, dc).ok) log(t.name + " 专注豁免失败（DC " + dc + "）：专注被打断")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 浊雾
  {
    schema: IR_SCHEMA,
    id: 'official.zhuo-wu',
    name: '浊雾',
    description: '0 环前方 2m 锥状浊雾：体质豁免失败受 20 威力毒特殊伤害并获得 2 层中毒；豁免成功伤害修正 -2 且不中毒。',
    meta: { ring: 0, power: 20, elemType: '毒', psType: '特殊', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("浊雾范围：你前方 2m 锥状范围内的所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  const sv = save(t, "体质")',
          '  const r = damage(t, 20, { type: "毒", modifier: sv.ok ? -2 : 0 })',
          '  if (r.hit && !sv.ok) status(t, "中毒", 2)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 深渊翻滚
  {
    schema: IR_SCHEMA,
    id: 'official.shen-yuan-fan-gun',
    name: '深渊翻滚',
    description:
      '2 环起抓住触及内目标尝试擒抱（运动对抗），成功则连同自身摔向地面：对目标造成 170→230 格斗物理钝击，自身受等威力无属性物理钝击（修正 -4），随后解除擒抱（6 环不解除且目标力量豁免失败倒地）；3 / 4 环位移等由 DM 裁定。',
    meta: { ring: 2, power: 170, elemType: '格斗', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 170, 180, 200, 220, 230][ring] ?? 170',
          'for (const t of targets) {',
          '  const held = grappledBy(t)',
          '  const heldByMe = !!(held && held.code === caster.code)',
          '  if (!heldByMe) {',
          '    const mine = check(caster, "运动")',
          '    const theirs = check(t, "运动")',
          '    if (mine.total < theirs.total) {',
          '      hint("深渊翻滚：擒抱失败（运动 " + mine.total + " vs " + theirs.total + "），招式失败且不返还 PP。")',
          '      continue',
          '    }',
          '    grapple(t, caster)',
          '  }',
          '  damage(t, p, { type: "格斗", aspect: "钝击", upcastBonus: false })',
          '  damage(caster, p, { type: "无属性", aspect: "钝击", modifier: -4, upcastBonus: false })',
          '  if (ring >= 6) {',
          '    if (!save(t, "力量").ok) status(t, "倒地", 1)',
          '  } else {',
          '    releaseGrapple(t)',
          '  }',
          '}',
          'if (ring >= 3) hint("3 环起：擒抱成功后可在伤害前选择与你及目标一起沿连线突进至多 3m（5 环任意方向）；4 环：伤害后可将目标移至触及内任意空位（请手动移动）。")'
        ].join('\n')
      }
    ]
  },

  // 溶化
  {
    schema: IR_SCHEMA,
    id: 'official.rong-hua',
    name: '溶化',
    description:
      '1 环起（每短休 1 次：2 环 2 次）专注至多 5 回合：物防 +45（3 环 +55、5 环 +65），对钝击/穿刺/挥砍 +1 抗性，视为微型生物，液体中永久隐形；4 环可不保持专注获得 2 回合增益或专注至多 1 小时；6 环敏捷豁免优势。',
    meta: { ring: 1, power: 0, elemType: '酸', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2 }, chargeAt: '每短休' },
    params: [{ key: '不保持专注', label: '4 环起：不保持专注施放（只获得 2 回合增益）', type: 'bool', default: false }],
    vars: [{ key: '溶化物防', label: '本次溶化提供的物防修正', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'self' },
    statuses: [
      {
        name: '溶化',
        accumulate: false,
        stack: 5,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        typeMdf: { 钝击: -0.5, 穿刺: -0.5, 挥砍: -0.5 },
        abilitySaveMdf: { 敏捷: 1 }
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const def = ring >= 5 ? 65 : ring >= 3 ? 55 : 45',
          'const noConc = ring >= 4 && 不保持专注',
          'if (!noConc) concentrate(caster)',
          'attrMod(caster, "物防", def)',
          'vars.溶化物防 = def',
          'status(caster, "溶化", noConc ? 2 : (ring >= 4 ? 10 : 5))',
          'hint("溶化：物防 +" + def + "；对钝击/穿刺/挥砍获得抗性（状态 typeMdf -0.5 近似 +1 抗性）；视为微型生物；液体中永久隐形。6 环专注期间敏捷豁免优势；4 环可专注至多 1 小时。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (ring >= 6 && target.code === caster.code && !target.hasStatus("溶化")) {',
          '  hint("溶化（6 环）：可用 1 反应主动施放（只能选择不保持专注的 2 回合版本）。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && target.hasStatus("溶化")) {',
          '  if (vars.溶化物防 > 0) attrMod(target, "物防", -vars.溶化物防)',
          '  vars.溶化物防 = 0',
          '  removeStatus(target, "溶化")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 火焰拳
  {
    schema: IR_SCHEMA,
    id: 'official.huo-yan-quan',
    name: '火焰拳',
    description:
      '1 环起火属性近战徒手攻击（85→175 威力物理钝击）：体质豁免失败附加灼伤（2 环 3 层、5 环 5 层）；3 环暴击阈值 -1；4 / 6 环目标每 5 / 3 层灼伤使攻击原始掷骰 +1（至多 +20）。',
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
          '  const opts = { type: "火", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 3) opts.critThreshold = 19',
          '  if (ring >= 4) {',
          '    const burn = t.status("灼伤")',
          '    const per = ring >= 6 ? 3 : 5',
          '    opts.naturalBonus = Math.min(20, Math.floor(burn / per))',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && !save(t, "体质").ok) {',
          '    const n = ring >= 5 ? 5 : ring >= 2 ? 3 : 2',
          '    status(t, "灼伤", n)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 火焰旋涡
  {
    schema: IR_SCHEMA,
    id: 'official.huo-yan-xuan-wo',
    name: '火焰旋涡',
    description:
      '1 环起专注至多 1 分钟：12m 指定点半径 1.5m（2 环 1.5–3m、5 环 1.5–5m）火焰漩涡（困难地形）：敏捷豁免失败受 50→110 威力火特殊伤害，成功修正 -2；3 环失败束缚 1 回合；4 环束缚目标受伤后再力量豁免失败拉近 1.5m（6 环 3m）；6 环受伤附加 3 层灼伤；区域内开始/进入重复结算由 DM 处理。',
    meta: { ring: 1, power: 50, elemType: '火', psType: '特殊', costPP: 30 },
    params: [{ key: '漩涡半径', label: '2 / 5 环自选半径（1.5–3m / 1.5–5m）', type: 'number', default: 1.5 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 80, 90, 100, 110][ring] ?? 50',
          'const maxR = ring >= 5 ? 5 : ring >= 2 ? 3 : 1.5',
          'const rad = Math.max(1.5, Math.min(maxR, Number(漩涡半径) || 1.5))',
          'concentrate(caster)',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "火焰旋涡", radius: rad, center: centerPt })',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "火", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    if (ring >= 3) status(t, "束缚", 1)',
          '    if (ring >= 4 && r.hit && t.hasStatus("束缚") && !save(t, "力量").ok) hint(t.name + " 被拉向漩涡中心 " + (ring >= 6 ? 3 : 1.5) + "m（请手动移动）。")',
          '  }',
          '  if (ring >= 6 && r.hit) status(t, "灼伤", 3)',
          '}',
          'hint("火焰旋涡（半径 " + rad + "m，困难地形）：区域内开始回合或每回合首次进入的目标同样需敏捷豁免（每回合每目标最多一次）；若施法者受威胁则攻击具有劣势（请手动处理）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  zone.remove("火焰旋涡", { owner: caster })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 烟幕
  {
    schema: IR_SCHEMA,
    id: 'official.yan-mu',
    name: '烟幕',
    description: '1 环起（每短休 1 次，4 环 2 次）：12m 指定点 3m 范围内目标敏捷豁免失败命中 -2 持续 10 回合；该范围重度遮蔽 10 回合（风力吹散由 DM 裁定）；4 环起范围内开始/进入目标体质豁免失败也获命中 -2。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '烟幕·命中下降', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: -2, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (!save(t, "敏捷").ok) status(t, "烟幕·命中下降", 10)',
          '}',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "烟幕", radius: 3, center: centerPt, rounds: 10 })',
          'hint("烟幕（半径 3m，重度遮蔽 10 回合）：被至少 4 级风力吹袭 4 轮或 6 级风力 1 轮后消散（由 DM 判断）。")',
          'if (ring >= 4) hint("4 环起：烟雾范围内开始回合或每回合首次进入的目标体质豁免，失败同样获得命中 -2（与基础效果不叠加，取更久者）。")'
        ].join('\n')
      }
    ]
  },

  // 玉石俱碎
  {
    schema: IR_SCHEMA,
    id: 'official.yu-shi-ju-sui',
    name: '玉石俱碎',
    description:
      '2 环起以自身为中心 3m（6 环 6m）爆炸（120→195 力场物理）：范围内需敏捷豁免，成功修正 -2；自身自动失败且无法免伤；3 环失败物防/特防 -35；4 环失败再体质豁免（4 环优势、5 环起无优势）失败昏迷 1 回合；6 环其他目标豁免劣势；不受受威胁影响，对场景物品自动暴击。',
    meta: { ring: 2, power: 120, elemType: '力场', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 120, 150, 165, 180, 195][ring] ?? 120',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const svOpts = {}',
          '  if (ring >= 6) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  const r = damage(t, p, { type: "力场", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok && r.hit) {',
          '    if (ring >= 3) {',
          '      attrMod(t, "物防", -35)',
          '      attrMod(t, "特防", -35)',
          '    }',
          '    if (ring >= 4) {',
          '      const cOpts = {}',
          '      if (ring === 4) cOpts.adv = 1',
          '      if (!save(t, "体质", cOpts).ok) status(t, "昏迷", 1)',
          '    }',
          '  }',
          '}',
          'damage(caster, p, { type: "力场", noAttackRoll: true, upcastBonus: false })',
          'hint("玉石俱碎：你自己自动豁免失败（伤害无法免除）；攻击场景物品自动暴击；不受受威胁影响；请确认已选中半径 " + (ring >= 6 ? 6 : 3) + "m 内所有其他目标。")'
        ].join('\n')
      }
    ]
  }
]
