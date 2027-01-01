/**
 * batch-02：剩余种族戏法（15 招）+ 第一世代前 5 招（三重攻击 / 乱击 / 乱抓 / 二连踢 / 催眠术）。
 * 种族戏法以工厂直伤为主；第一世代 5 招为多段 / 多环 / 专注类复杂实现。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'
import { makeAttackMove } from '../../../factory'

export const BATCH_02: MoveProgram[] = [
  // ══════════ 种族戏法（剩余 15 招）══════════
  makeAttackMove({
    id: 'official.rong-jie-ye',
    name: '溶解液',
    description: '0 环酸属性远程戏法（12m）：造成 40 威力特殊伤害。',
    meta: { ring: 0, power: 40, elemType: '酸', psType: '特殊', costPP: 0 }
  }),
  makeAttackMove({
    id: 'official.zhuo-re-quan',
    name: '灼热拳',
    description: '0 环火属性近战戏法（触及）：造成 60 威力物理钝击伤害。',
    meta: { ring: 0, power: 60, elemType: '火', psType: '物理', costPP: 0 },
    aspect: '钝击'
  }),
  makeAttackMove({
    id: 'official.dian-mai-chong',
    name: '电脉冲',
    description: '0 环电属性近战戏法（触及）：造成 60 威力物理钝击伤害。',
    meta: { ring: 0, power: 60, elemType: '电', psType: '物理', costPP: 0 },
    aspect: '钝击'
  }),
  makeAttackMove({
    id: 'official.zhen-kong-zhan',
    name: '真空斩',
    description: '0 环飞行属性近战戏法（触及）：造成 60 威力物理挥砍伤害。',
    meta: { ring: 0, power: 60, elemType: '飞行', psType: '物理', costPP: 0 },
    aspect: '挥砍'
  }),
  makeAttackMove({
    id: 'official.kong-shou-pi',
    name: '空手劈',
    description: '0 环格斗属性近战戏法（触及，1 攻击动作，视为徒手打击）：造成 50 威力物理挥砍伤害。',
    meta: { ring: 0, power: 50, elemType: '格斗', psType: '物理', costPP: 0 },
    aspect: '挥砍'
  }),
  makeAttackMove({
    id: 'official.xi-xue',
    name: '细雪',
    description: '0 环冰属性远程戏法（12m）：造成 40 威力特殊伤害。',
    meta: { ring: 0, power: 40, elemType: '冰', psType: '特殊', costPP: 0 }
  }),
  makeAttackMove({
    id: 'official.fu-shi-chong-ji',
    name: '腐蚀冲击',
    description: '0 环酸属性近战戏法（触及）：视为徒手打击，造成 60 威力物理钝击伤害（伤害性相可随肢体变化，默认钝击）。',
    meta: { ring: 0, power: 60, elemType: '酸', psType: '物理', costPP: 0 },
    aspect: '钝击'
  }),
  makeAttackMove({
    id: 'official.luo-shi',
    name: '落石',
    description: '0 环岩石属性远程戏法（12m，不受受威胁状态影响）：造成 50 威力物理钝击伤害。',
    meta: { ring: 0, power: 50, elemType: '岩石', psType: '物理', costPP: 0 },
    aspect: '钝击'
  }),
  makeAttackMove({
    id: 'official.chong-zhu',
    name: '虫蛀',
    description: '0 环虫属性近战戏法（触及）：造成 60 威力物理穿刺伤害。',
    meta: { ring: 0, power: 60, elemType: '虫', psType: '物理', costPP: 0 },
    aspect: '穿刺'
  }),
  makeAttackMove({
    id: 'official.jian-ta',
    name: '践踏',
    description: '0 环地面属性近战戏法（触及）：造成 60 威力物理钝击伤害。',
    meta: { ring: 0, power: 60, elemType: '地面', psType: '物理', costPP: 0 },
    aspect: '钝击'
  }),

  // 身体硬化：给自身附加「刚毅」层数（= 自身种族等级）
  {
    schema: IR_SCHEMA,
    id: 'official.shen-ti-ying-hua',
    name: '身体硬化',
    description: '0 环钢属性自身戏法：直到你的下回合开始，获得等同于自身种族等级的「刚毅」层数（可与其他刚毅层数叠加）。',
    meta: { ring: 0, power: 0, elemType: '钢', psType: '特殊', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const n = Math.max(1, Math.floor(Number(caster.raceLevel) || 0))',
          'status(caster, "刚毅", n)',
          'log(caster.name + " 获得 " + n + " 层刚毅（持续至下回合开始）")'
        ].join('\n')
      }
    ]
  },

  makeAttackMove({
    id: 'official.jin-shu-shan-guang',
    name: '金属闪光',
    description: '0 环钢属性远程戏法（12m）：造成 40 威力特殊伤害。',
    meta: { ring: 0, power: 40, elemType: '钢', psType: '特殊', costPP: 0 }
  }),

  // 音爆：物理伤害但按特攻结算
  {
    schema: IR_SCHEMA,
    id: 'official.yin-bao',
    name: '音爆',
    description: '0 环力场属性远程戏法（12m）：造成 40 威力物理伤害，伤害结算使用特攻。',
    meta: { ring: 0, power: 40, elemType: '力场', psType: '物理', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: ['for (const t of targets) {', '  damage(t, 40, { type: "力场", attack: "特攻" })', '}'].join('\n')
      }
    ]
  },

  makeAttackMove({
    id: 'official.long-zhi-nu',
    name: '龙之怒',
    description: '0 环龙属性远程戏法（12m）：造成 40 威力特殊伤害。',
    meta: { ring: 0, power: 40, elemType: '龙', psType: '特殊', costPP: 0 }
  }),
  makeAttackMove({
    id: 'official.long-zhi-quan',
    name: '龙之拳',
    description: '0 环龙属性近战戏法（触及）：造成 60 威力物理钝击伤害。',
    meta: { ring: 0, power: 60, elemType: '龙', psType: '物理', costPP: 0 },
    aspect: '钝击'
  }),

  // ══════════ 第一世代（5 招）══════════

  // 三重攻击：火/电/冰三道光束，每道光束独立命中与豁免
  {
    schema: IR_SCHEMA,
    id: 'official.san-chong-gong-ji',
    name: '三重攻击',
    description:
      '3 环起向最多 3 个目标发射火 / 电 / 冰三道 35 威力特殊光束（每升一环各 +5，每道光束命中后体质豁免失败附加 2 层对应异常）；4 环起可改一道光束属性，5 环状态 3 层且三道光束同目标时改为 5 / 4 / 3 层，6 环追加后续 150 威力能量光束（提示与提醒）。',
    meta: { ring: 3, power: 35, elemType: '一般', psType: '特殊', costPP: 90 },
    params: [
      { key: '改属性光束', label: '4 环起：要改变属性的光束（不改 / 火 / 电 / 冰）', type: 'string', default: '不改' },
      { key: '改为属性', label: '4 环起：该光束改为火 / 电 / 冰', type: 'string', default: '火' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 35 + Math.max(0, ring - 3) * 5',
          'if (ring >= 6) hint("三重攻击 6 环：正文写「每道光束威力增加到 45」与升环规则「每升一环 +5」冲突，当前按 " + p + " 威力结算，请 DM 确认。")',
          'if (ring >= 6) {',
          '  remind("三重攻击：后续光束（6 环）", "施放后至你的下下回合开始前，可花费 1 动作 + 180 PP 发射 1m 宽 12m 远能量光束：范围内目标敏捷豁免，失败受 150 威力（本招式属性一致加成属性）特殊伤害，成功伤害修正 -2；目标每有灼伤 / 麻痹 / 冻伤之一，该光束伤害修正 +0.5。", { turns: 2, unit: "round" })',
          '}',
          'const elems = ["火", "电", "冰"]',
          'const sts = ["灼伤", "麻痹", "冻伤"]',
          'if (ring >= 4 && elems.indexOf(改属性光束) >= 0 && elems.indexOf(改为属性) >= 0 && 改为属性 !== 改属性光束) {',
          '  const i = elems.indexOf(改属性光束)',
          '  elems[i] = 改为属性',
          '  sts[i] = 改为属性 === "火" ? "灼伤" : 改为属性 === "电" ? "麻痹" : "冻伤"',
          '}',
          'if (targets.length === 0) {',
          '  hint("三重攻击需要至少选择 1 个目标（最多 3 个）：选中 1 个目标时三道光束均命中该目标。")',
          '} else {',
          '  if (targets.length > 3) hint("三重攻击最多指定 3 个目标，仅使用前 3 个。")',
          '  const ts = [targets[0], targets[1] ?? targets[0], targets[2] ?? targets[1] ?? targets[0]]',
          '  const same = targets.length === 1',
          '  if (ring >= 5 && same) hint("5 环三道光束射向同一目标：默认第 1 道 5 层、第 2 道 4 层、第 3 道 3 层，可按需手动调整。")',
          '  for (let i = 0; i < 3; i++) {',
          '    const t = ts[i]',
          '    const r = damage(t, p, { type: elems[i], upcastBonus: false })',
          '    if (!r.hit) continue',
          '    if (save(t, "体质").ok) continue',
          '    let n = ring >= 5 ? 3 : 2',
          '    if (ring >= 5 && same) n = i === 0 ? 5 : i === 1 ? 4 : 3',
          '    status(t, sts[i], n)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 乱击：1+1d4 / 2+1d4 段穿刺，多环附加物防等级下降 / 暴击阈值 / 优势
  {
    schema: IR_SCHEMA,
    id: 'official.luan-ji',
    name: '乱击',
    description:
      '1 环起用角或喙连续刺击 1+1d4 次（4 环改为 2+1d4 次），每次 25 威力一般物理穿刺；2 环起攻击后目标体质豁免失败则物防变化等级 -5×命中次数（6 环计入暴击且限制在 -20 至 -70）；3 环起目标物防等级每低 20 暴击阈值 -1；5 环攻击前目标敏捷豁免失败则本次攻击具有优势。',
    meta: { ring: 1, power: 25, elemType: '一般', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 25, 35, 45, 50, 50, 50][ring] ?? 25',
          'for (const t of targets) {',
          '  const low = Math.max(0, -levelOf(t, "物防"))',
          '  const opts = { type: "一般", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 3) opts.critThreshold = Math.max(2, 20 - Math.floor(low / 20))',
          '  if (ring >= 5 && !save(t, "敏捷").ok) opts.adv = 1',
          '  const total = (ring >= 4 ? 2 : 1) + dice("1d4")',
          '  let hits = 0',
          '  let crits = 0',
          '  for (let i = 0; i < total; i++) {',
          '    const r = damage(t, p, opts)',
          '    if (r.hit) hits += 1',
          '    if (r.crit) crits += 1',
          '  }',
          '  if (ring >= 2 && hits > 0 && !save(t, "体质").ok) {',
          '    let loss = 5 * hits',
          '    if (ring >= 6) loss = Math.max(20, Math.min(70, 5 * (hits + crits * 2)))',
          '    levelMod(t, "物防", -loss)',
          '    log(t.name + " 体质豁免失败：物防变化等级 -" + loss + "（命中 " + hits + " 次）")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 乱抓：1+1d4 / 2+1d4 / 2+1d6 段挥砍，豁免失败叠流血（上限 5/10，DC 追踪伤害次数）
  {
    schema: IR_SCHEMA,
    id: 'official.luan-zhua',
    name: '乱抓',
    description:
      '1 环起疯狂抓击 1+1d4 次（3 环起 2+1d4，6 环 2+1d6），每次 25 威力一般物理挥砍；造成伤害后目标敏捷豁免失败获得等于命中伤害次数的流血（上限 5 层，4 环起 10 层；2 环 DC + 伤害次数，6 环 DC +2×次数；5 环流血翻倍）。',
    meta: { ring: 1, power: 25, elemType: '一般', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 25, 30, 30, 35, 35, 35][ring] ?? 25',
          'if (ring >= 4) hint("乱抓 4 环：本招式造成伤害后不会触发流血的受击衰减（其他来源仍会减少），请勿在本次结算中扣减流血层数。")',
          'for (const t of targets) {',
          '  const total = ring >= 6 ? 2 + dice("1d6") : ring >= 3 ? 2 + dice("1d4") : 1 + dice("1d4")',
          '  let hurt = 0',
          '  for (let i = 0; i < total; i++) {',
          '    const r = damage(t, p, { type: "一般", aspect: "挥砍", upcastBonus: false })',
          '    if (r.hit && r.damage > 0) hurt += 1',
          '  }',
          '  if (hurt > 0) {',
          '    const dc = moveDC() + (ring >= 6 ? hurt * 2 : ring >= 2 ? hurt : 0)',
          '    if (!save(t, "敏捷", { dc }).ok) {',
          '      const want = (ring >= 5 ? 2 : 1) * hurt',
          '      const cap = ring >= 4 ? 10 : 5',
          '      const cur = t.status("流血")',
          '      const add = Math.max(0, Math.min(cap - cur, want))',
          '      if (add > 0) {',
          '        status(t, "流血", add)',
          '        log(t.name + " 敏捷豁免失败（DC " + dc + "）：获得 " + add + " 层流血（上限 " + cap + " 层）")',
          '      }',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 二连踢：2 段钝击，2 环全命中降物防，4/6 环暴击给额外攻击动作，5 环附赠动作+移动换优势
  {
    schema: IR_SCHEMA,
    id: 'official.er-lian-ti',
    name: '二连踢',
    description:
      '1 环起连续踢击 2 次，每次按环位提升的格斗物理钝击伤害（1–6 环：50/55/65/75/80/85）；2 环起两次均命中则目标敏捷豁免失败物防 -20；4 / 6 环暴击获得额外攻击动作（每回合 1 / 2 次，用该动作施放不耗 PP）；5 环可额外消耗附赠动作与 1 倍移动力换本次攻击优势。',
    meta: { ring: 1, power: 50, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [
      {
        key: '消耗附赠与移动换优势',
        label: '5 环起：额外消耗 1 附赠动作与 1 倍移动力，使本次二连踢两次攻击均获得优势',
        type: 'bool',
        default: false
      }
    ],
    vars: [
      { key: '额外攻击次数', label: '本回合暴击获得的额外攻击次数', scope: 'caster', initial: 0, min: 0, max: 2, lifetime: 'turn' }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 55, 65, 75, 80, 85][ring] ?? 50',
          'let adv = 0',
          'if (ring >= 5 && 消耗附赠与移动换优势) {',
          '  adv = 1',
          '  resource(caster, "bonusAction", -1)',
          '  resource(caster, "mov", -caster.maxMov())',
          '}',
          'for (const t of targets) {',
          '  const opts = { type: "格斗", aspect: "钝击", upcastBonus: false }',
          '  if (adv) opts.adv = 1',
          '  const r1 = damage(t, p, opts)',
          '  const r2 = damage(t, p, opts)',
          '  if (ring >= 2 && r1.hit && r2.hit && !save(t, "敏捷").ok) {',
          '    attrMod(t, "物防", -20)',
          '    log(t.name + " 敏捷豁免失败：物防 -20")',
          '  }',
          '  const crits = (r1.crit ? 1 : 0) + (r2.crit ? 1 : 0)',
          '  if (ring >= 4 && crits > 0) {',
          '    const limit = ring >= 6 ? 2 : 1',
          '    const used = vars.额外攻击次数',
          '    const gain = Math.min(crits, Math.max(0, limit - used))',
          '    if (gain > 0) {',
          '      vars.额外攻击次数 = used + gain',
          '      resource(caster, "attackAction", gain)',
          '      hint("二连踢暴击：获得 " + gain + " 个额外攻击动作（每回合上限 " + limit + " 次，本回合已触发 " + (used + gain) + " 次）；用该攻击动作施放二连踢不消耗 PP。")',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 催眠术：专注 + 睡眠/瞌睡 + 专注结束按来源清理
  {
    schema: IR_SCHEMA,
    id: 'official.cui-mian-shu',
    name: '催眠术',
    description:
      '2 环起专注至多 1 分钟：目标感知豁免失败陷入睡眠 3 回合（3 环豁免成功也获得 5 层瞌睡）；专注期间每回合可再施放（5 环起动作或附赠动作）；6 环首次目标豁免劣势且目标每层瞌睡使 DC +1；专注结束时驱散本招式造成的睡眠 / 瞌睡。',
    meta: { ring: 2, power: 0, elemType: '超能力', psType: '特殊', costPP: 60 },
    params: [
      {
        key: '首次目标',
        label: '6 环：本回合对该目标是否为本次专注期间首次施放（是则目标感知豁免劣势）',
        type: 'bool',
        default: true
      }
    ],
    vars: [
      { key: '专注中', label: '是否正在维持催眠术专注', scope: 'caster', initial: false, lifetime: 'encounter' }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (!vars.专注中) {',
          '  concentrate(caster)',
          '  vars.专注中 = true',
          '}',
          'if (ring >= 4) hint("催眠术 4 环：被催眠目标的睡眠状态自然结束时会额外获得 5 层瞌睡（共 10 层），请在睡眠自然结束时由 DM 补加。")',
          'if (ring >= 5) hint("催眠术 5 环：专注期间每回合一次，可用 1 动作或 1 附赠动作再次施放本招式（不消耗 PP）。")',
          'for (const t of targets) {',
          '  const opts = { dc: moveDC() + (ring >= 6 ? t.status("瞌睡") : 0) }',
          '  if (ring >= 6 && 首次目标) opts.dis = 1',
          '  const sv = save(t, "感知", opts)',
          '  if (!sv.ok) {',
          '    status(t, "睡眠", 3)',
          '    log(t.name + " 感知豁免失败：陷入睡眠 3 回合")',
          '  } else if (ring >= 3) {',
          '    status(t, "瞌睡", 5)',
          '    log(t.name + " 感知豁免成功：获得 5 层瞌睡")',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && vars.专注中) {',
          '  vars.专注中 = false',
          '  let removed = 0',
          '  for (const c of allCreatures()) {',
          '    removed += removeStatusBySource(c, { caster: caster.code, move: moveName })',
          '  }',
          '  if (removed > 0) log("催眠术专注结束：驱散本招式造成的 " + removed + " 层瞌睡 / 睡眠")',
          '}'
        ].join('\n')
      }
    ]
  }
]
