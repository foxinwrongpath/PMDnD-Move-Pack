/**
 * batch-09：第一世代收尾 6 招 + 第二世代前 14 招（共 20 招）。
 * 含状态/天气（高速移动 / 冰雹 / 大晴天 / 原始之力）、多段/连携（飞膝踢 / 高速星星 / 围攻）、
 * 治疗（光合作用 / 光愈 / 喝牛奶）与边界型（再来一次 / 骨头回力镖）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_09: MoveProgram[] = [
  // 飞膝踢
  {
    schema: IR_SCHEMA,
    id: 'official.fei-xi-ti',
    name: '飞膝踢',
    description:
      '1 环起飞身膝撞（115→230 格斗物理钝击）：攻击自然掷骰 ≤4（6 环 ≤3）时反受同威力自伤（修正 -2）；2 环可敏捷检定（DC 12+环位）免除；4 环起低骰仍伤害目标（修正 -2）；5 环触及内仅大失败自伤；6 环目标智力豁免失败获 3 回合超会心。',
    meta: { ring: 1, power: 115, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [{ key: '目标在触及内', label: '5 环起：目标在触及范围内（无需位移，仅大失败才自伤）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 115, 150, 180, 200, 220, 230][ring] ?? 115',
          'const nat = rollAttackNatural()',
          'const threshold = ring >= 6 ? 3 : 4',
          'const trigger = nat <= threshold && !(ring >= 5 && 目标在触及内 && nat !== 1)',
          'let negated = false',
          'if (trigger && ring >= 2) negated = check(caster, "敏捷", { dc: 12 + ring }).ok',
          'const dealTarget = nat > threshold || ring >= 4',
          'for (const t of targets) {',
          '  if (!dealTarget) continue',
          '  const opts = { type: "格斗", aspect: "钝击", natural: nat, upcastBonus: false }',
          '  if (ring >= 4 && nat <= threshold) opts.modifier = -2',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 6 && r.damage > 0 && !save(t, "智力").ok) status(t, "超会心", 3)',
          '}',
          'if (dealTarget) hint("飞膝踢：攻击原始掷骰 " + nat + (nat <= threshold ? "（≤" + threshold + "）" : "") + "；若 ≤" + threshold + "，4 环起仍对目标造成伤害（修正 -2）。")',
          'if (trigger && !negated) {',
          '  damage(caster, p, { type: ring >= 6 ? "一般" : "无属性", aspect: "钝击", modifier: -2, upcastBonus: false })',
          '  hint("飞膝踢反伤：原始掷骰 " + nat + " 过低，自身受到 " + p + " 威力反伤（修正 -2）。")',
          '} else if (trigger && negated) {',
          '  hint("飞膝踢 2 环：敏捷检定成功（DC " + (12 + ring) + "），免除自身反伤。")',
          '}',
          'if (ring >= 3) hint("3 环起：本招式位移不再触发借机攻击；6 环施法距离扩大到 6m。")'
        ].join('\n')
      }
    ]
  },

  // 骨头回力镖
  {
    schema: IR_SCHEMA,
    id: 'official.gu-tou-hui-li-biao',
    name: '骨头回力镖',
    description:
      '3 环起掷出回旋骨棒（65→85 地面物理钝击）：首个目标全伤，后续目标修正 -4（6 环 -2）；下一回合开始骨棒沿返回路径再结算一次；5 环起首个目标敏捷豁免失败移动力 -2m 持续 10 回合；接住/回程落点/武器化等由提示处理。',
    meta: { ring: 3, power: 65, elemType: '地面', psType: '物理', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '骨头回力镖·减速', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 65, 75, 80, 85][ring] ?? 65',
          'for (let i = 0; i < targets.length; i++) {',
          '  if (i > 0) {',
          '    hint("骨头回力镖：后续目标按修正 " + (ring >= 6 ? "-2" : "-4") + " 结算（其敏捷检定成功可接住骨棒），请手动核对。")',
          '    damage(targets[i], p, { type: "地面", aspect: "钝击", modifier: ring >= 6 ? -2 : -4, upcastBonus: false })',
          '  } else {',
          '    const r = damage(targets[i], p, { type: "地面", aspect: "钝击", upcastBonus: false })',
          '    if (ring >= 5 && r.hit && !save(targets[i], "敏捷").ok) status(targets[i], "骨头回力镖·减速", 10)',
          '  }',
          '}',
          'hint("骨头回力镖：下一回合开始时骨棒将沿返回路径再次结算一次（对返回路径首个目标同伤害，5 环起同样判定减速）；4 环起可指定回程落点；接住后可作为武器或收起（不耗动作）；6 环每次成功接住使本招式后续伤害 +1（可叠加，未接住清空，先攻检定后清空）。")',
          'remind("骨头回力镖：回程", "下一回合开始时沿返回路径再次结算一次（首个目标 " + p + " 威力地面物理钝击；5 环起失败移动力 -2m 10 回合；若命中同一目标记得合并减速）。", { turns: 1, unit: "round" })'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'hint("骨头回力镖：若骨棒上回合未被接住/已到回程时机，请在下一回合开始时结算返回路径上的攻击。")'
        ].join('\n')
      }
    ]
  },

  // 高速星星
  {
    schema: IR_SCHEMA,
    id: 'official.gao-su-xing-xing',
    name: '高速星星',
    description:
      '1 环起发射 5→10 颗星星（每颗 15 威力一般特殊穿刺，共用一次攻击掷骰且原始掷骰至少 5）：2 环可无视路径与掩护；3 环命中后体质豁免（DC+2×星数、目标优势）失败获 10 回合「星光浸染」；5 环可分配多目标；6 环 3 颗以上命中附加「曳光」。',
    meta: { ring: 1, power: 15, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '星光浸染', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 },
      { name: '曳光', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const count = [0, 5, 6, 7, 8, 9, 10][ring] ?? 5',
          'const nat = Math.max(5, rollAttackNatural())',
          'if (targets.length === 0) {',
          '  hint("高速星星需要至少选择 1 个目标。")',
          '} else {',
          '  if (targets.length > 1 && ring < 5) hint("高速星星 5 环前仅命中第一个目标（其余目标已忽略）。")',
          '  const list = ring >= 5 ? targets : [targets[0]]',
          '  const per = Math.floor(count / list.length)',
          '  const extra = count - per * list.length',
          '  for (let k = 0; k < list.length; k++) {',
          '    const t = list[k]',
          '    const shots = per + (k === 0 ? extra : 0)',
          '    let hits = 0',
          '    for (let s = 0; s < shots; s++) {',
          '      const r = damage(t, 15, { type: "一般", aspect: "穿刺", natural: nat, naturalFloor: 5, upcastBonus: false })',
          '      if (r.hit && r.damage > 0) hits += 1',
          '    }',
          '    if (ring >= 3 && hits > 0) {',
          '      if (!save(t, "体质", { adv: 1, dc: moveDC() + hits * 2 }).ok) status(t, "星光浸染", 10)',
          '    }',
          '    if (ring >= 6 && hits >= 3) status(t, "曳光", 1)',
          '  }',
          '}',
          'if (ring >= 2) hint("2 环起：只要路径存在，星星可无视阻挡自动寻路命中并无视掩护。")',
          'hint("高速星星：可改为保留星星（附赠动作 +30 PP，1 环最多 3 颗 / 4 环最多 4 颗，最多保留 5 / 8 颗，需专注至多 10 回合），常规施放时可额外射出已保留星星。")'
        ].join('\n')
      }
    ]
  },

  // 高速移动
  {
    schema: IR_SCHEMA,
    id: 'official.gao-su-yi-dong',
    name: '高速移动',
    description: '1 环起（每短休 1 次：2 环 2 次、4 环 3 次）：移动力 +4m（3 环 +6m、5 环 +8m）持续 10 回合，重复施放刷新；回合开始/施放后移动力大于初始移动力时回避 +1（6 环改为 +2 且移动不招致借机、可花 6m 移动力使用回避）。',
    meta: { ring: 1, power: 0, elemType: '飞行', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '高速移动·4', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 },
      { name: '高速移动·6', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 6 },
      { name: '高速移动·8', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 8 },
      { name: '高速移动·8无借机', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 8, noOpportunity: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const st = ring >= 6 ? "高速移动·8无借机" : ring >= 5 ? "高速移动·8" : ring >= 3 ? "高速移动·6" : "高速移动·4"',
          'status(caster, st, 10)',
          'hint("高速移动：移动力提升状态持续 10 回合（重复施放刷新）；若本回合开始或施放后当前移动力大于初始移动力，回避 +1（6 环改为回避 +2 且移动不触发借机，并可花 6m 移动力使用回避动作）。")',
          'if (ring >= 3) hint("3 环起：施放后获得一次疾走动作的增益（在移动力提升后触发）。")'
        ].join('\n')
      }
    ]
  },

  // 黑夜魔影（反应/反制）
  {
    schema: IR_SCHEMA,
    id: 'official.hei-ye-mo-ying',
    name: '黑夜魔影',
    description: '3 环反应（看见 12m 内生物施放招式时）：目标感知豁免失败受 85→110 威力幽灵特殊伤害并恐慌 1 回合，成功伤害修正 -2 且不恐慌；5 环成功也获 3 层恍惚；4 环高环压制可打断施法（提示）；6 环触发恐慌或伤害恐慌目标回复 1 反应。',
    meta: { ring: 3, power: 85, elemType: '幽灵', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 85, 95, 100, 110][ring] ?? 85',
          'for (const t of targets) {',
          '  const sv = save(t, "感知")',
          '  const r = damage(t, p, { type: "幽灵", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(t, "恐慌", 1)',
          '  else if (ring >= 5) status(t, "恍惚", 3)',
          '}',
          'if (ring >= 4) hint("4 环：目标因本招式陷入恐慌且本招式环位高于其正在施放的种族招式环位时，可直接打断该招式（不返还动作与 PP）；职业法术不受影响。")',
          'if (ring >= 6) hint("6 环：造成恐慌或对恐慌目标造成伤害时，你可以回复 1 个反应。")'
        ].join('\n')
      },
      {
        on: 'onEnemyCast',
        code: [
          'hint("黑夜魔影：看见 " + target.name + " 正在施放「" + moveName + "」——可使用 1 个反应主动施放黑夜魔影反制（需在 12m 内且其正对你使用种族招式）。")'
        ].join('\n')
      }
    ]
  },

  // 黑雾
  {
    schema: IR_SCHEMA,
    id: 'official.hei-wu',
    name: '黑雾',
    description: '4 环（每短休 2 次）：12m 内一点半径 5m 黑雾；范围内目标能力变化等级各向基准值回归最多 70 层，不愿被影响者体质豁免成功则不受影响。',
    meta: { ring: 4, power: 0, elemType: '冰', psType: '特殊', costPP: 120, maxCharge: 2, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("黑雾：12m 内一点半径 5m 的神秘黑雾（请选中范围内所有目标；不愿被影响者需体质豁免，成功不受影响）。")',
          'const stats = ["物攻", "物防", "特攻", "特防", "速度"]',
          'for (const t of targets) {',
          '  if (!save(t, "体质").ok) continue',
          '  for (const st of stats) {',
          '    const cur = levelOf(t, st)',
          '    const base = levelBaseOf(t, st)',
          '    const diff = base - cur',
          '    const step = Math.max(-70, Math.min(70, diff))',
          '    if (step !== 0) levelMod(t, st, step)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 借力摔
  {
    schema: IR_SCHEMA,
    id: 'official.jie-li-shuai',
    name: '借力摔',
    description: '2 环起（动作或受近战后反应）：触及内目标受 85 威力格斗物理钝击，随后运动对抗失败则将其投掷至多 6m（临时武器伤害由 DM 处理）。',
    meta: { ring: 2, power: 85, elemType: '格斗', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  damage(t, 85, { type: "格斗", aspect: "钝击", upcastBonus: false })',
          '  const mine = check(caster, "运动")',
          '  const theirs = check(t, "运动")',
          '  if (mine.total >= theirs.total) {',
          '    hint(t.name + " 运动对抗失败（" + theirs.total + " vs " + mine.total + "）：可将其投掷至最远 6m 的位置（受威胁）；砸中目标/物体按临时武器攻击结算，请手动移动与结算。")',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'hint("借力摔：若 " + (attacker ? attacker.name : "目标") + " 对你进行近身攻击，可用 1 个反应施放借力摔反击。")'
        ].join('\n')
      }
    ]
  },

  // 光合作用
  {
    schema: IR_SCHEMA,
    id: 'official.guang-he-zuo-yong',
    name: '光合作用',
    description: '1 环起治疗自身（85→175 威力）：强烈光照 +0.5（4 环 ≥10 层 +1）、光照不足/黑暗 -0.5；2 环起可用附赠动作（修正 -2，6 环 -1）；3 / 5 环可移除自身一项能力弱化 10 / 20；6 环可耗全部移动力 +2（提示）。',
    meta: { ring: 1, power: 85, elemType: '草', psType: '特殊', costPP: 30 },
    params: [
      { key: '附赠动作施放', label: '2 环起：用附赠动作施放（修正 -2；6 环改为 -1）', type: 'bool', default: false },
      { key: '消耗移动力加值', label: '6 环：消耗全部移动力使治疗修正 +2（提示后续限制）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const glow = Number(env.get("强烈光照")) || 0',
          'const dim = (Number(env.get("光照不足")) || 0) > 0 || (Number(env.get("黑暗")) || 0) > 0',
          'let mod = 0',
          'if (ring >= 4 && glow >= 10) mod = 1',
          'else if (glow > 0) mod = 0.5',
          'else if (dim) mod = -0.5',
          'if (ring >= 2 && 附赠动作施放) mod += ring >= 6 ? -1 : -2',
          'if (ring >= 6 && 消耗移动力加值) mod += 2',
          'heal(caster, p, { power: true, modifier: mod })',
          'if (ring >= 3) hint("3 / 5 环：治疗后可令自身一项能力弱化向基准值回归 10 / 20（请手动调整）。")',
          'if (ring >= 6 && 消耗移动力加值) hint("6 环：本次消耗全部移动力换取治疗 +2；直到你的下回合开始不能主动移动/获得移动力，且受到的攻击具有优势。")'
        ].join('\n')
      }
    ]
  },

  // 光愈
  {
    schema: IR_SCHEMA,
    id: 'official.guang-yu',
    name: '光愈',
    description: '2 环起治疗 3m 内所有友方（70→110 威力）：强光 +0.5（4 环 ≥10 层 +1）、光照不足/黑暗 -0.5；3 环起每短休可选追加（移除一项能力弱化 / 次级复原术，5 环 2 次）；6 环可用附赠动作并可维持专注每回合再治疗（修正 -4）。',
    meta: { ring: 2, power: 70, elemType: '妖精', psType: '特殊', costPP: 60 },
    params: [
      { key: '三环追加', label: '3 环起：无 / 移除弱化 / 次级复原（每短休 1 次，5 环 2 次）', type: 'string', default: '无' },
      { key: '六环附赠施放', label: '6 环：用附赠动作代替动作施放（每短休 1 次）', type: 'bool', default: false },
      { key: '六环保持专注', label: '6 环：施放后保持专注至多 10 回合，每回合开始再治疗（修正 -4）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '光愈·持续', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 70, 80, 90, 100, 110][ring] ?? 70',
          'if (ring >= 6 && 六环附赠施放) resource(caster, "bonusAction", -1)',
          'const glow = Number(env.get("强烈光照")) || 0',
          'const dim = (Number(env.get("光照不足")) || 0) > 0 || (Number(env.get("黑暗")) || 0) > 0',
          'let mod = 0',
          'if (ring >= 4 && glow >= 10) mod = 1',
          'else if (glow > 0) mod = 0.5',
          'else if (dim) mod = -0.5',
          'for (const t of targets) {',
          '  if (!isAlly(caster, t) && t.code !== caster.code) continue',
          '  heal(t, p, { power: true, modifier: mod })',
          '  if (ring >= 3 && 三环追加 === "次级复原") restore(t, "次级")',
          '}',
          'if (ring >= 3 && 三环追加 === "移除弱化") hint("3 环追加：移除受到治疗的友方身上各一项能力弱化（请手动处理）。")',
          'if (ring >= 6 && 六环保持专注) {',
          '  concentrate(caster)',
          '  status(caster, "光愈·持续", 10)',
          '  remind("光愈·持续", "每回合开始对周围 3m 友方再次治疗（威力 " + p + "，伤害修正 -4），持续至专注结束（至多 10 回合）。", { turns: 10, unit: "round" })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 再来一次
  {
    schema: IR_SCHEMA,
    id: 'official.zai-lai-yi-ci',
    name: '再来一次',
    description: '2 环 6m 内目标魅力豁免（每升一环 DC +1）失败后，其接下来 1 回合只能使用你指定的招式或法术（restrictMoves 近似）。',
    meta: { ring: 2, power: 0, elemType: '妖精', psType: '特殊', costPP: 60 },
    params: [{ key: '指定招式', label: '目标上一回合使用过的招式或法术名', type: 'string', default: '' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const dc = moveDC() + Math.max(0, ring - 2)',
          'if (!指定招式) hint("再来一次：请在参数中填写目标上一回合用过的招式/法术名，再对其施放。")',
          'for (const t of targets) {',
          '  if (!save(t, "魅力", { dc }).ok) {',
          '    if (指定招式) restrictMoves(t, { allow: [指定招式], reason: "再来一次", turns: 1 })',
          '    hint(t.name + " 魅力豁免失败（DC " + dc + "）：接下来 1 回合只能使用「" + (指定招式 || "指定招式") + "」，其他招式/法术均不可用。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 冰冻之风
  {
    schema: IR_SCHEMA,
    id: 'official.bing-dong-zhi-feng',
    name: '冰冻之风',
    description: '0 环前方 3m 锥状：体质豁免失败受 35 威力冰特殊伤害并下回合移动力 -3m。',
    meta: { ring: 0, power: 35, elemType: '冰', psType: '特殊', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '冰冻之风·减速', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -3 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("冰冻之风范围：你前方 3m 锥状范围内的所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (!save(t, "体质").ok) {',
          '    damage(t, 35, { type: "冰" })',
          '    status(t, "冰冻之风·减速", 1)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 冰雹
  {
    schema: IR_SCHEMA,
    id: 'official.bing-bao',
    name: '冰雹',
    description: '1 环起（每短休 1 次：2 环 2 次、5 环 3 次）：露天/迷宫获得 60m 内 5 层冰雹（4 环 10 层）持续 1 分钟；否则改为 5 / 10 层光照不足。',
    meta: { ring: 1, power: 0, elemType: '冰', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [{ key: '露天或迷宫', label: '当前为露天环境或不可思议迷宫内（否则改为光照不足）', type: 'bool', default: true }],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const layers = ring >= 4 ? 10 : 5',
          'const envName = 露天或迷宫 ? "冰雹" : "光照不足"',
          'env.set(envName, layers)',
          'log("冰雹：以你为中心 60m 内（迷宫整层）获得 " + layers + " 层" + envName + "，持续 1 分钟")',
          'remind("冰雹 / 光照不足（1 分钟）", layers + " 层" + envName + "持续 1 分钟（10 回合），到期请手动移除。", { turns: 10, unit: "round" })'
        ].join('\n')
      }
    ]
  },

  // 十字劈
  {
    schema: IR_SCHEMA,
    id: 'official.shi-zi-pi',
    name: '十字劈',
    description: '3 环格斗物理挥砍：选单体（115 威力，触及，优势）或锥形（145 威力，前方 2m，劣势）。',
    meta: { ring: 3, power: 115, elemType: '格斗', psType: '物理', costPP: 90 },
    params: [{ key: '模式', label: '模式：单体（115 优势）/ 锥形（145 劣势）', type: 'string', default: '单体' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const cone = 模式 === "锥形"',
          'if (cone) hint("十字劈（锥形）：前方 2m 锥状范围内所有目标受 145 威力伤害，攻击具有劣势。")',
          'for (const t of targets) {',
          '  if (cone) damage(t, 145, { type: "格斗", aspect: "挥砍", dis: 1, upcastBonus: false })',
          '  else damage(t, 115, { type: "格斗", aspect: "挥砍", adv: 1, upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 原始之力
  {
    schema: IR_SCHEMA,
    id: 'official.yuan-shi-zhi-li',
    name: '原始之力',
    description:
      '1 环起 6m 岩石特殊（70→140）：造成伤害后作 DC 99 施法属性技术检定，成功获得四维 +35 与 1 分钟移动力 +2（每长休 1 次）；2 环可对 1.5m 范围（修正 -2，6 环 3m）；3 / 5 环体质豁免失败 2 / 3 层干燥；4 环范围不含友方、触及内单体豁免劣势且检定优势；6 环失败后检定 DC 累计 -20。',
    meta: { ring: 1, power: 70, elemType: '岩石', psType: '特殊', costPP: 30 },
    params: [
      { key: '范围攻击', label: '2 环起：对目标点 1.5m（6 环 3m）范围攻击（伤害修正 -2）', type: 'bool', default: false },
      { key: '触及内单体', label: '4 环：单体攻击触及内目标（其体质豁免劣势、检定优势）', type: 'bool', default: false }
    ],
    vars: [
      { key: '原始之力DC', label: '原始之力技术检定当前 DC', scope: 'caster', initial: 99, lifetime: 'encounter' },
      { key: '原始之力已获得', label: '本长休是否已获得过增益', scope: 'caster', initial: false, lifetime: 'encounter' }
    ],
    target: { mode: 'manual' },
    statuses: [
      { name: '原始之力增益', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 2 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const area = ring >= 2 && 范围攻击',
          'for (const t of targets) {',
          '  if (area && ring >= 4 && t.code !== caster.code && isAlly(caster, t)) continue',
          '  const opts = { type: "岩石", upcastBonus: false }',
          '  if (area) opts.modifier = -2',
          '  const r = damage(t, p, opts)',
          '  if (r.damage > 0 && ring >= 3) {',
          '    const svOpts = {}',
          '    if (ring >= 4 && !area && 触及内单体) svOpts.dis = 1',
          '    if (!save(t, "体质", svOpts).ok) status(t, "干燥", ring >= 5 ? 3 : 2)',
          '  }',
          '}',
          'const dc = ring >= 6 ? Math.max(1, Number(vars.原始之力DC) || 99) : 99',
          'const techOpts = { dc: dc }',
          'if (ring >= 4 && !area && 触及内单体) techOpts.adv = 1',
          'const tech = check(caster, castStat, techOpts)',
          'if (tech.ok) {',
          '  if (!vars.原始之力已获得) {',
          '    vars.原始之力已获得 = true',
          '    attrMod(caster, "物攻", 35)',
          '    attrMod(caster, "物防", 35)',
          '    attrMod(caster, "特攻", 35)',
          '    attrMod(caster, "特防", 35)',
          '    status(caster, "原始之力增益", 10)',
          '    hint("原始之力：技术检定成功（DC " + dc + "），获得物攻/物防/特攻/特防 +35 与 1 分钟移动力 +2（每长休仅一次）。")',
          '  }',
          '  if (ring >= 6) vars.原始之力DC = 99',
          '} else if (ring >= 6) {',
          '  vars.原始之力DC = Math.max(1, dc - 20)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 可怕面孔
  {
    schema: IR_SCHEMA,
    id: 'official.ke-pa-mian-kong',
    name: '可怕面孔',
    description: '1 环 6m 恶：目标感知豁免（每升一环 DC +1）失败获 5 层恍惚（3 环 10 层）；5 环失败改为 3 回合恐慌、成功也获 5 层恍惚。',
    meta: { ring: 1, power: 0, elemType: '恶', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const dc = moveDC() + Math.max(0, ring - 1)',
          'for (const t of targets) {',
          '  const sv = save(t, "感知", { dc })',
          '  if (ring >= 5) {',
          '    if (!sv.ok) status(t, "恐慌", 3)',
          '    else status(t, "恍惚", 5)',
          '  } else if (!sv.ok) {',
          '    status(t, "恍惚", ring >= 3 ? 10 : 5)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 同命
  {
    schema: IR_SCHEMA,
    id: 'official.tong-ming',
    name: '同命',
    description: '2 环反应（受到有来源攻击后）：对 12m 内攻击者造成 60 威力黯蚀物理穿刺（力/敏）或黯蚀特殊（智/感/魅）伤害（每升一环 +10），魅力豁免失败获 2 层（每升一环 +1）诅咒。',
    meta: { ring: 2, power: 60, elemType: '黯蚀', psType: '物理', costPP: 60 },
    params: [{ key: '伤害类型', label: '伤害类型：物理（力/敏施法）或 特殊（智/感/魅施法）', type: 'string', default: '物理' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 60 + Math.max(0, ring - 2) * 10',
          'const special = 伤害类型 === "特殊"',
          'for (const t of targets) {',
          '  const opts = special',
          '    ? { type: "黯蚀", upcastBonus: false }',
          '    : { type: "黯蚀", aspect: "穿刺", upcastBonus: false }',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && !save(t, "魅力").ok) status(t, "诅咒", 2 + Math.max(0, ring - 2))',
          '}'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'hint("同命：受到来自 " + (attacker ? attacker.name : "攻击者") + " 的攻击后，可用 1 个反应主动施放同命（12m 内），对其造成黯蚀伤害并尝试附加诅咒。")'
        ].join('\n')
      }
    ]
  },

  // 喝牛奶（喝羊奶）
  {
    schema: IR_SCHEMA,
    id: 'official.he-niu-nai-he-yang-nai',
    name: '喝牛奶（喝羊奶）',
    description: '1 环（每短休 1 次，边界型）：10 分钟/每分钟 1 动作产生 100ml 奶（哞哞牛奶 / 坐骑山羊奶）；附赠动作饮用恢复 50+5d10 HP 与 5 饱腹度，保质期 12 小时。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("喝牛奶：产生一瓶奶（哞哞牛奶或坐骑山羊奶，100ml），保质期 12 小时；饮用者以 1 附赠动作内服恢复 50 + 5d10 HP 与 5 饱腹度（失能目标不能饮用）。")',
          'remind("牛奶保质期（12 小时）", "该瓶奶 12 小时后可能变质。", { turns: 10, unit: "round" })'
        ].join('\n')
      }
    ]
  },

  // 围攻
  {
    schema: IR_SCHEMA,
    id: 'official.wei-gong',
    name: '围攻',
    description: '3 环 12m 内目标受 65 威力恶特殊伤害（6 环 85），随后其 3m（6 环 6m）内敌对其可各用 1 反应发动借机攻击；6 环可先围攻后结算本伤害（每次围攻伤害 +1）。',
    meta: { ring: 3, power: 65, elemType: '恶', psType: '特殊', costPP: 90 },
    params: [
      { key: '暂缓自身伤害', label: '6 环：先让其他目标围攻，再结算本招式伤害', type: 'bool', default: false },
      { key: '围攻次数', label: '6 环暂缓时：目标受到的围攻伤害次数（每 1 次伤害修正 +1）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 85 : 65',
          'const rad = ring >= 6 ? 6 : 3',
          'const defer = ring >= 6 && 暂缓自身伤害',
          'for (const t of targets) {',
          '  if (!defer) damage(t, p, { type: "恶", upcastBonus: false })',
          '  hint(t.name + "：其 " + rad + "m 内看得见攻击或听得见号令且未失能的敌对生物可各用 1 反应对其发动借机攻击（远程亦可）；" + (ring >= 6 ? "6 环可先移动 3m（不耗移动力但招致借机）再攻击。" : ""))',
          '}',
          'if (defer) {',
          '  const mod = Math.max(0, Math.floor(Number(围攻次数) || 0))',
          '  for (const t of targets) damage(t, p, { type: "恶", modifier: mod, upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 大晴天
  {
    schema: IR_SCHEMA,
    id: 'official.da-qing-tian',
    name: '大晴天',
    description: '1 环起（每短休 1 次：2 环 2 次、5 环 3 次）：露天/迷宫获得 60m 内 5 层暴晒（4 环 10 层）持续 1 分钟；否则改为 5 / 10 层强烈光照；无法驱散法术黑暗。',
    meta: { ring: 1, power: 0, elemType: '火', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [{ key: '露天或迷宫', label: '当前为露天环境或不可思议迷宫内（否则改为强烈光照）', type: 'bool', default: true }],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const layers = ring >= 4 ? 10 : 5',
          'const envName = 露天或迷宫 ? "暴晒" : "强烈光照"',
          'env.set(envName, layers)',
          'log("大晴天：以你为中心 60m 内（迷宫整层）获得 " + layers + " 层" + envName + "，持续 1 分钟")',
          'hint("大晴天：无法驱散已有法术创造的黑暗。")',
          'remind("暴晒 / 强烈光照（1 分钟）", layers + " 层" + envName + "持续 1 分钟（10 回合），到期请手动移除。", { turns: 10, unit: "round" })'
        ].join('\n')
      }
    ]
  },

  // 天使之吻
  {
    schema: IR_SCHEMA,
    id: 'official.tian-shi-zhi-wen',
    name: '天使之吻',
    description: '1 环起触及目标感知豁免（劣势，每升一环 DC +1）失败获 5 层迷离（3 环 10 层）；5 环失败改为 3 回合魅惑、成功也获 5 层迷离。',
    meta: { ring: 1, power: 0, elemType: '妖精', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const dc = moveDC() + Math.max(0, ring - 1)',
          'for (const t of targets) {',
          '  const sv = save(t, "感知", { dc, dis: 1 })',
          '  if (ring >= 5) {',
          '    if (!sv.ok) status(t, "魅惑", 3)',
          '    else status(t, "迷离", 5)',
          '  } else if (!sv.ok) {',
          '    status(t, "迷离", ring >= 3 ? 10 : 5)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  }
]
