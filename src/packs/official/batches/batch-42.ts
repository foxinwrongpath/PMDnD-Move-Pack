/**
 * 批次 42（20 招）：觉醒复苏 / 觉醒屏障 / 诡异咒语 / 诡计 / 豁出去 / 贝壳刃 / 质量射击 /
 * 质量效应 / 起草 / 蹭蹭脸颊 / 轮唱 / 辅助力量 / 辉耀斩 / 辉耀斩：普通攻击 / 输电 /
 * 辣椒精华 / 迅子利刃 / 迅雷 / 过热 / 近身战。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_42: MoveProgram[] = [
  // 觉醒复苏
  {
    schema: IR_SCHEMA,
    id: 'official.jue-xing-fu-su',
    name: '觉醒复苏',
    description: '3 环（自身周围 3m 所有友方含自己，1 动作）：一次 100→130 威力的治疗（4 环 110 / 5 环 120 / 6 环 130）。',
    meta: { ring: 3, power: 100, elemType: '无属性', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 100, 110, 120, 130][ring] ?? 100',
          'for (const t of targets) heal(t, p)'
        ].join('\n')
      }
    ]
  },

  // 觉醒屏障
  {
    schema: IR_SCHEMA,
    id: 'official.jue-xing-ping-zhang',
    name: '觉醒屏障',
    description: '3 环（自身周围 3m 所有友方含自己，1 动作）：给予 115→150 威力护盾（4 环 125 / 5 环 140 / 6 环 150）。',
    meta: { ring: 3, power: 115, elemType: '无属性', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'for (const t of targets) shield(t, p, true)'
        ].join('\n')
      }
    ]
  },

  // 诡异咒语
  {
    schema: IR_SCHEMA,
    id: 'official.gui-yi-zhou-yu',
    name: '诡异咒语',
    description:
      '1 环 50→110（超能力特殊，12m 受威胁）：魅力豁免失败受伤并陷入「诡异咒语」5 回合（4 环持续至短/长休；离开可被移除诅咒解除）；2 环起受伤者智力豁免失败 2 层困惑；3 环目标在状态下使用低环种族招式需额外魅力豁免；5 环可同时诅咒 2 人；6 环每回合解除豁免劣势，使用过的种族招式直到状态结束都不可再用。',
    meta: { ring: 1, power: 50, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [],
    vars: [
      { key: '诡异威力', label: '当前诡异咒语威力', scope: 'caster', initial: 50, lifetime: 'encounter' },
      { key: '诡异环位', label: '当前诡异咒语环位', scope: 'caster', initial: 1, lifetime: 'encounter' }
    ],
    target: { mode: 'manual' },
    statuses: [
      { name: '诡异咒语', accumulate: false, stack: 20, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 85, 95, 100, 110][ring] ?? 50',
          'vars.诡异威力 = p',
          'vars.诡异环位 = ring',
          'if (ring < 5) hint("本招式只能同时对 1 名目标降下诡异咒语。")',
          'if (ring < 5 && targets.length > 1) hint("当前环位不足 5 环：仅对列表第一个目标生效，其余请忽略。")',
          'for (let i = 0; i < targets.length; i++) {',
          '  if (ring < 5 && i > 0) break',
          '  const t = targets[i]',
          '  if (save(t, "魅力").ok) {',
          '    hint("诡异咒语：" + t.name + " 通过魅力豁免，未中咒。")',
          '    continue',
          '  }',
          '  damage(t, p, { type: "超能力", upcastBonus: false })',
          '  status(t, "诡异咒语", ring >= 4 ? 30 : 5)',
          '  if (ring >= 2 && !save(t, "智力").ok) status(t, "困惑", 2)',
          '  hint("诡异咒语：" + t.name + " 陷入「诡异咒语」（持续 " + (ring >= 4 ? "至下一次短休/长休结束，已用 30 层标记" : "5 回合") + "）：每回合开始魅力豁免失败则再受本招式伤害及效应，成功则解除；可被移除诅咒解除。状态期间使用过的种族招式（不含职业法术）在 " + (ring >= 6 ? "状态结束前" : "其下下回合开始前") + " 无法再次使用（请手动追踪）。" + (ring >= 3 ? "3 环：使用低环种族招式时需额外魅力豁免，失败则招式失败且不返还资源。" : "") + (ring >= 6 ? "6 环：每回合解除豁免具有劣势。" : ""))',
          '}'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.hasStatus("诡异咒语")) {',
          '  const p = Number(vars.诡异威力) || 50',
          '  const r0 = Number(vars.诡异环位) || 1',
          '  const svOpts = {}',
          '  if (r0 >= 6) svOpts.dis = 1',
          '  if (save(target, "魅力", svOpts).ok) {',
          '    removeStatus(target, "诡异咒语")',
          '    hint(target.name + " 通过魅力豁免，「诡异咒语」解除。")',
          '  } else {',
          '    damage(target, p, { type: "超能力", upcastBonus: false })',
          '    if (r0 >= 2 && !save(target, "智力").ok) status(target, "困惑", 2)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 诡计
  {
    schema: IR_SCHEMA,
    id: 'official.gui-ji',
    name: '诡计',
    description:
      '1 环（每短休 1 次，2 环 2 次、4 环 3 次；1 动作）：特攻 +45（3 环 +55、5 环 +65），直到下下回合开始智力技术检定与智力豁免优势；3 环起可改反应（60PP + 次数）使攻击你的目标智力豁免失败则你对其所有攻击优势至其下回合开始；6 环可额外智力技术检定 DC10 换取下一次攻击优势（每超 5 多 1 次，至多至下次诡计或休整）；剧情上可使一次智力检定优势。',
    meta: { ring: 1, power: 0, elemType: '恶', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [
      { key: '反应施放', label: '3 环起：以 1 反应施放（消耗 60PP 与使用次数，目标智力豁免失败则你对其所有攻击优势至其下回合开始；不触发原有效果）', type: 'bool', default: false },
      { key: '额外检定', label: '6 环：额外进行一次 DC 10 智力技术检定，成功则获得下一次攻击优势（检定每超 10 达 5 点额外 +1 次）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const up = ring >= 5 ? 65 : ring >= 3 ? 55 : 45',
          'if (反应施放 && ring >= 3) {',
          '  resource(caster, "reaction", -1)',
          '  resource(caster, "pp", -60)',
          '  for (const t of targets) {',
          '    if (!save(t, "智力").ok) {',
          '      nextAttackMod(caster, { adv: 1, uses: 99 })',
          '      hint("诡计（反应）：" + t.name + " 智力豁免失败 → 你对其所有攻击具有优势，直到其下一个回合开始（请手动在到期后清除）。")',
          '    } else {',
          '      hint("诡计（反应）：" + t.name + " 通过智力豁免。")',
          '    }',
          '  }',
          '  hint("反应施放：消耗 1 反应、60PP 与使用次数，不触发原有效果与升环效果。")',
          '} else {',
          '  attrMod(caster, "特攻", up)',
          '  hint("诡计：" + caster.name + " 特攻 +" + up + "（可叠加）；直到下下回合开始，智力技术检定与智力豁免优势（请手动处理到期）。")',
          '  if (ring >= 6 && 额外检定) {',
          '    const ck = check(caster, "智力", { dc: 10 })',
          '    if (ck.ok) {',
          '      const bonus = 1 + Math.floor((ck.total - 10) / 5)',
          '      nextAttackMod(caster, { adv: 1, uses: bonus })',
          '      hint("诡计 6 环：额外检定成功（" + ck.total + "）→ 下 " + bonus + " 次攻击掷骰获得优势（持续至下次释放诡计或短/长休）。")',
          '    } else {',
          '      hint("诡计 6 环：额外智力技术检定失败（" + ck.total + "），不获得攻击优势。")',
          '    }',
          '  }',
          '}',
          'hint("剧情效果：使用本招式可让你在一次智力检定中获得优势（可选是否发动原有效果）。")'
        ].join('\n')
      }
    ]
  },

  // 豁出去
  {
    schema: IR_SCHEMA,
    id: 'official.huo-chu-qu',
    name: '豁出去',
    description:
      '2 环 110→175（4 环 150 / 6 环 175，火物理钝击，触及，1 动作）：自上个回合开始你有大失败则伤害修正 +1 且攻击优势，否则攻击劣势；4 环有大失败可消耗 0.5 倍移动力直线冲锋至多 6m（不招致借机）；6 环每 1 次大失败使目标获 10 层灼伤与 10 层炎热（可无视 10 层上限）。',
    meta: { ring: 2, power: 110, elemType: '火', psType: '物理', costPP: 60 },
    params: [
      { key: '大失败次数', label: '从上回合开始至今，你攻击掷骰/豁免/技术检定出现的大失败次数', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 175 : ring >= 4 ? 150 : 110',
          'const failN = Number(大失败次数) || 0',
          'const hasFail = failN > 0',
          'for (const t of targets) {',
          '  const opts = { type: "火", aspect: "钝击", upcastBonus: false }',
          '  if (hasFail) {',
          '    opts.modifier = 1',
          '    opts.adv = 1',
          '  } else {',
          '    opts.dis = 1',
          '  }',
          '  damage(t, p, opts)',
          '  if (hasFail && ring >= 6) {',
          '    status(t, "灼伤", 10 * failN)',
          '    status(t, "炎热", 10 * failN)',
          '    hint("豁出去 6 环：大失败 " + failN + " 次 → " + t.name + " 获得 " + (10 * failN) + " 层灼伤与 " + (10 * failN) + " 层炎热（炎热可无视常规 10 层上限）。")',
          '  }',
          '}',
          'if (hasFail && ring >= 4) hint("4 环：可额外消耗 0.5 倍移动力直线冲锋至多 6m 至目标身旁再攻击（不招致借机攻击）。")',
          'if (!hasFail) hint("豁出去：自上个回合开始至今没有大失败 → 攻击劣势、无伤害修正。")'
        ].join('\n')
      }
    ]
  },

  // 贝壳刃
  {
    schema: IR_SCHEMA,
    id: 'official.bei-ke-ren',
    name: '贝壳刃',
    description:
      '2 环 110→175（水物理挥砍，触及，1 动作）：敏捷豁免失败物防 -20；4 环目标物防等级 ≤ -10 改 -30；5 环 ≤ -30 改可叠物防 -10；6 环目标物防等级每低 20 攻击 +1 优势；3 环起可用攻击动作施放。',
    meta: { ring: 2, power: 110, elemType: '水', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  const lv = levelOf(t, "物防")',
          '  const opts = { type: "水", aspect: "挥砍", upcastBonus: false }',
          '  if (ring >= 6 && lv < 0) opts.adv = Math.floor(-lv / 20)',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "敏捷").ok) {',
          '    if (ring >= 5 && lv <= -30) {',
          '      attrMod(t, "物防", -10)',
          '      hint("贝壳刃 5 环：" + t.name + " 物防等级已 ≤ -30，改为叠加物防 -10。")',
          '    } else if (ring >= 4 && lv <= -10) {',
          '      attrMod(t, "物防", -30)',
          '    } else {',
          '      attrMod(t, "物防", -20)',
          '    }',
          '  }',
          '}',
          'hint("贝壳刃视为一次近战武器攻击" + (ring >= 3 ? "；3 环起可用攻击动作施放" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 质量射击
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-liang-she-ji',
    name: '质量射击',
    description:
      '1 环 80→140（一般物理，12m 受威胁，1 动作）：视为远程武器普通攻击；2 环可选钝击/穿刺/挥砍并智力豁免失败 3 层看破（5 环 5 层）；3 环无视钝击/挥砍/穿刺抗性；4 环起可用攻击动作；6 环体质失败（非昏迷）昏迷 1 回合，攻击看破目标命中减值无效。',
    meta: { ring: 1, power: 80, elemType: '一般', psType: '物理', costPP: 30 },
    params: [
      { key: '形态', label: '2 环起：物质形态 钝击 / 穿刺 / 挥砍', type: 'string', default: '钝击' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const asp = ring >= 2 && (形态 === "穿刺" || 形态 === "挥砍") ? 形态 : "钝击"',
          'for (const t of targets) {',
          '  const opts = { type: "一般", aspect: asp, upcastBonus: false }',
          '  if (ring >= 6 && t.hasStatus("看破")) opts.ignoreMissPenalty = true',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !save(t, "智力").ok) status(t, "看破", ring >= 5 ? 5 : 3)',
          '  if (ring >= 6 && !t.hasStatus("昏迷") && !save(t, "体质").ok) status(t, "昏迷", 1)',
          '}',
          'if (ring >= 3) hint("3 环：本招式攻击无视目标的钝击/挥砍/穿刺抗性（请手动核对）。")',
          'hint("质量射击视为一次远程武器普通攻击" + (ring >= 4 ? "；4 环起可用攻击动作施放" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 质量效应
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-liang-xiao-ying',
    name: '质量效应',
    description:
      '2 环 90→150（一般特殊，12m 受威胁，1 动作）：2m（3 环起 3m）范围敏捷豁免失败受伤并 2 层看破（5 环 3 层、6 环 5 层），成功修正 -2；4 环失败倒地且对倒地目标改为优势；6 环获得看破后立即智力豁免（DC=层数+15）转超会心。',
    meta: { ring: 2, power: 90, elemType: '一般', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'const rad = ring >= 3 ? 3 : 2',
          'hint("质量效应：目标点 " + rad + "m 内所有目标（请将范围内目标加入列表）。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "一般", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    const layers = ring >= 6 ? 5 : ring >= 5 ? 3 : 2',
          '    status(t, "看破", layers)',
          '    if (ring >= 4) status(t, "倒地", 1)',
          '    if (ring >= 6) {',
          '      if (!save(t, "智力", { dc: layers + 15 }).ok) {',
          '        status(t, "超会心", 1)',
          '        removeStatus(t, "看破", 5)',
          '        hint("质量效应 6 环：" + t.name + " 智力豁免失败 → 看破转为超会心，看破层数清空。")',
          '      }',
          '    }',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环：本招式远程攻击倒地目标时不会劣势而是优势。")'
        ].join('\n')
      }
    ]
  },

  // 起草
  {
    schema: IR_SCHEMA,
    id: 'official.qi-cao',
    name: '起草',
    description:
      '1 环 85→175（草物理钝击，触及，1 附赠动作）：进入「奔跑」移动力 +2m 至下回合开始（5 环 3 回合），期间仅可疾走；用 1 动作（不耗 PP）停止奔跑并对触及内一名目标进行一次攻击（不受受威胁影响）；2 环可无附赠跳跃；3 环青草场地每 4m 敏捷检定隐形（DC=12+环位）；4 环借机时敏捷对抗成功回避 +20；6 环可用攻击动作并多次攻击间继续奔跑（每 2m 检定）。',
    meta: { ring: 1, power: 85, elemType: '草', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '起草·奔跑', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 2 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'status(caster, "起草·奔跑", ring >= 5 ? 3 : 1)',
          'if (targets.length > 0) {',
          '  removeStatus(caster, "起草·奔跑")',
          '  for (const t of targets) {',
          '    damage(t, p, { type: "草", aspect: "钝击", ignoreMissPenalty: true, upcastBonus: false })',
          '  }',
          '  hint("起草：停止奔跑并对触及内目标进行了一次草物理钝击（不受受威胁影响）；狂奔结束。")',
          '} else {',
          '  resource(caster, "bonusAction", -1)',
          '  hint("起草：消耗 1 附赠动作进入「奔跑」（移动力 +2m，持续至" + (ring >= 5 ? "下下下回合开始" : "下回合开始") + "）；奔跑期间只能使用疾走动作，仍会招致借机攻击。可用 1 动作（不耗 PP）停止奔跑并攻击触及内一名目标（85→175 草物理钝击，选中该目标后再次施放本招式即可结算）。")',
          '}',
          'if (ring >= 2) hint("2 环：每次施放后，狂奔期间可进行一次不消耗附赠动作的跳跃。")',
          'if (ring >= 3) hint("3 环：青草场地上连续移动 4m 可进行 DC " + (12 + ring) + " 敏捷检定，成功进入隐形直至攻击或奔跑结束。")',
          'if (ring >= 4) hint("4 环：奔跑期间遭到借机攻击时，可消耗 2m 移动力进行敏捷对抗，成功则该次借机攻击对你回避 +20（每次借机限一次）。")',
          'if (ring >= 6) hint("6 环：可用攻击动作施放并在多个攻击动作间继续奔跑；青草场地每 2m 即可检定隐形，4 环对抗成功且处于青草场地时也直接进入隐形。")'
        ].join('\n')
      }
    ]
  },

  // 蹭蹭脸颊
  {
    schema: IR_SCHEMA,
    id: 'official.ceng-ceng-lian-jia',
    name: '蹭蹭脸颊',
    description: '1 环（电物理钝击，触及，1 动作）：敏捷豁免失败受到 130 威力伤害并获得 3 层麻痹。',
    meta: { ring: 1, power: 130, elemType: '电', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (save(t, "敏捷").ok) {',
          '    hint("蹭蹭脸颊：" + t.name + " 通过敏捷豁免，不受伤害与麻痹。")',
          '    continue',
          '  }',
          '  damage(t, 130, { type: "电", aspect: "钝击", upcastBonus: false })',
          '  status(t, "麻痹", 3)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 轮唱
  {
    schema: IR_SCHEMA,
    id: 'official.lun-chang',
    name: '轮唱',
    description:
      '1 环 70→110（力场特殊，12m 受威胁，1 动作）：自你上回合开始每有 1 个 12m 内队友或 CR≥你一半的生物用过本招式则伤害修正 +1（至多 +4）；2 环起使用后 12m 内友方获得 1 回合「轮唱：和声」（强度=环位-1，可消耗资源再唱一次）；3 环起 1 分钟内每回合可附赠表演（DC=10+2×环位）成功再施加和声（强度=环位-2）；4 环起类似魔法飞弹无视掩护；5 环不受受威胁影响。',
    meta: { ring: 1, power: 70, elemType: '力场', psType: '特殊', costPP: 30 },
    params: [
      { key: '轮唱人数', label: '自你上回合开始至今，12m 内使用过本招式的队友或 CR≥你一半的生物数量（每个伤害修正 +1，至多 +4）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '轮唱·和声', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 70, 85, 95, 100, 110][ring] ?? 70',
          'const bonus = Math.min(4, Number(轮唱人数) || 0)',
          'for (const t of targets) {',
          '  const opts = { type: "力场", modifier: bonus, upcastBonus: false }',
          '  if (ring >= 5) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '}',
          'if (ring >= 2) {',
          '  const str = Math.max(1, ring - 1)',
          '  for (const c of allCreatures()) {',
          '    if (distance(caster, c) <= 12 && (c.code === caster.code || isAlly(caster, c))) {',
          '      status(c, "轮唱·和声", 1)',
          '    }',
          '  }',
          '  hint("轮唱 " + ring + " 环：12m 内友方获得 1 回合「轮唱：和声」，强度 " + (ring - 1) + "（可消耗对应资源用 1 次该环位轮唱，不需学习；强度更高者覆盖较低者，不叠加）。")',
          '}',
          'if (ring >= 3) hint("3 环：使用后 1 分钟内每回合可附赠表演检定（DC " + (10 + 2 * ring) + "），成功则 12m 内友方获得 1 回合和声（强度 " + (ring - 2) + "）。")',
          'if (ring >= 4) hint("4 环：只要存在通向目标的路径即可命中，无视掩护（类似魔法飞弹）。")'
        ].join('\n')
      }
    ]
  },

  // 辅助力量
  {
    schema: IR_SCHEMA,
    id: 'official.fu-zhu-li-liang',
    name: '辅助力量',
    description: '3 环（超能力特殊，12m 受威胁，1 动作）：65 威力；自身能力变化等级总和每比 0 高 10 伤害修正 +0.3，每低 10 修正 -0.3。',
    meta: { ring: 3, power: 65, elemType: '超能力', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'let sum = 0',
          'for (const st of ["物攻", "物防", "特攻", "特防", "速度"]) sum += levelOf(caster, st)',
          'let mod = 0',
          'if (sum >= 10) mod = Math.floor(sum / 10) * 0.3',
          'else if (sum <= -10) mod = -Math.floor(-sum / 10) * 0.3',
          'for (const t of targets) {',
          '  damage(t, 65, { type: "超能力", modifier: mod, upcastBonus: false })',
          '}',
          'hint("辅助力量：自身能力变化等级总和 " + sum + " → 伤害修正 " + (mod >= 0 ? "+" : "") + Math.round(mod * 10) / 10 + "。")'
        ].join('\n')
      }
    ]
  },

  // 辉耀斩
  {
    schema: IR_SCHEMA,
    id: 'official.hui-yao-zhan',
    name: '辉耀斩',
    description:
      '1 环 75→130（光耀物理挥砍，触及，1 动作）：攻击具有优势；2 环起预备时自动获得「辉耀斩：普通攻击」（解除预备移除）；3 环魅力豁免失败 3 层诅咒；5 环暴击时攻击掷骰额外 +5；6 环按目标诅咒层数每 10 层暴击阈值 -1（至多 -2）。',
    meta: { ring: 1, power: 75, elemType: '光耀', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 85, 100, 110, 120, 130][ring] ?? 75',
          'for (const t of targets) {',
          '  const opts = { type: "光耀", aspect: "挥砍", adv: 1, upcastBonus: false }',
          '  if (ring >= 5) opts.critRollBonus = 5',
          '  if (ring >= 6) {',
          '    const cu = Number(t.status("诅咒")) || 0',
          '    const ct = Math.min(2, Math.floor(cu / 10))',
          '    if (ct > 0) opts.critThreshold = 20 - ct',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && ring >= 3 && !save(t, "魅力").ok) status(t, "诅咒", 3)',
          '}',
          'if (ring >= 2) hint("2 环：预备本招式时自动获得相同环位的固有招式「辉耀斩：普通攻击」；解除预备时自动移除。")'
        ].join('\n')
      }
    ]
  },

  // 辉耀斩：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.hui-yao-zhan-pu-tong-gong-ji',
    name: '辉耀斩：普通攻击',
    description: '2 环 110→175（光耀物理挥砍，触及，1 攻击动作）：视为近战徒手/近战武器普通攻击；4 环攻击带诅咒目标具有优势；5 环暴击掷骰额外 +5；6 环命中直接附加 1 层诅咒且按诅咒层数暴击阈值 -1（至多 -2）。',
    meta: { ring: 2, power: 110, elemType: '光耀', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  const opts = { type: "光耀", aspect: "挥砍", upcastBonus: false }',
          '  if (ring >= 4 && t.hasStatus("诅咒")) opts.adv = 1',
          '  if (ring >= 5) opts.critRollBonus = 5',
          '  if (ring >= 6) {',
          '    const cu = Number(t.status("诅咒")) || 0',
          '    const ct = Math.min(2, Math.floor(cu / 10))',
          '    if (ct > 0) opts.critThreshold = 20 - ct',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 6 && r.hit) status(t, "诅咒", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 输电
  {
    schema: IR_SCHEMA,
    id: 'official.shu-dian',
    name: '输电',
    description:
      '1 环（电，触及，1 动作，专注至多 3 回合）：使你或目标的武器/攻击肢体主动造成的伤害享受电属性一致加成且属性覆盖为电；对他者输电需至少 30 电一致加成并转移 30–50（5 的倍数），目标超过 3m 时失效、回到 3m 内恢复；专注结束时归还转移值。',
    meta: { ring: 1, power: 0, elemType: '电', psType: '特殊', costPP: 30 },
    params: [
      { key: '给予数值', label: '对自身以外目标输电时转移的电属性一致加成（30–50，5 的倍数；0=对自身输电）', type: 'number', default: 0 }
    ],
    vars: [{ key: '输电数值', label: '本次转移的电属性一致加成', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'manual' },
    statuses: [
      { name: '输电', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'const give = Number(给予数值) || 0',
          'vars.输电数值 = give',
          'if (give > 0) {',
          '  for (const t of targets) {',
          '    status(t, "输电", 3)',
          '    hint("输电：" + t.name + " 获得输电状态（转移 " + give + " 点电属性一致加成，你减少等量）；距离超过 3m 时失效、回到 3m 内重新获得；可用附赠动作更改给予数值。")',
          '  }',
          '  if (give < 30 || give > 50 || give % 5 !== 0) hint("注意：对其他目标输电需转移 30–50 且为 5 的倍数，且你至少拥有 30 电属性一致加成。")',
          '} else {',
          '  hint("输电（自身）：你的武器/攻击肢体主动造成的伤害享受电属性一致加成且属性覆盖为电，持续至专注结束（最多 3 回合）；不享受一致加成的伤害不生效。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  const give = Number(vars.输电数值) || 0',
          '  if (give > 0) hint("输电专注结束：目标失去输电状态，你重新获得转移的 " + give + " 点电属性一致加成。")',
          '  vars.输电数值 = 0',
          '}'
        ].join('\n')
      }
    ]
  },

  // 辣椒精华
  {
    schema: IR_SCHEMA,
    id: 'official.la-jiao-jing-hua',
    name: '辣椒精华',
    description:
      '1 环（火，触及，1 动作，每短休 1 次；3 环 2 次、6 环 3 次）：感知豁免通过则物攻 +35；体质豁免失败则物防 -35（2 环起附加 5 层灼伤、5 环 10 层）；4 环对友方感知豁免优势、对敌方体质豁免劣势；6 环距离 3m 且 +45/-45。',
    meta: { ring: 1, power: 0, elemType: '火', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 3: 2, 6: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const up = ring >= 6 ? 45 : 35',
          'const down = ring >= 6 ? 45 : 35',
          'for (const t of targets) {',
          '  const ally = t.code === caster.code || isAlly(caster, t)',
          '  const wisOpts = {}',
          '  if (ring >= 4 && ally) wisOpts.adv = 1',
          '  if (save(t, "感知", wisOpts).ok) attrMod(t, "物攻", up)',
          '  const conOpts = {}',
          '  if (ring >= 4 && !ally) conOpts.dis = 1',
          '  if (!save(t, "体质", conOpts).ok) {',
          '    attrMod(t, "物防", -down)',
          '    if (ring >= 2) status(t, "灼伤", ring >= 5 ? 10 : 5)',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：施法距离改为 3m。")'
        ].join('\n')
      }
    ]
  },

  // 迅子利刃
  {
    schema: IR_SCHEMA,
    id: 'official.xun-zi-li-ren',
    name: '迅子利刃',
    description:
      '2 环（钢特殊挥砍，12m 受威胁，1 动作）：两道利刃各 50→70 威力（3 环 55 / 4 环 60 / 5 环 65 / 6 环 70），原始掷骰至少为 5；命中体质豁免失败 2 层共振（5 环再 2 层流血至多 5 层）；3 环可分别射向 2 个目标（同目标第二道优势）；4 环可附赠动作专注凝聚钢剑（140/155 特殊挥砍，6 环 160/175）；5 环无视掩护；6 环路径上宽 1m 敌人亦受伤害（修正 -1），持钢剑命中减值无效。',
    meta: { ring: 2, power: 50, elemType: '钢', psType: '特殊', costPP: 60 },
    params: [
      { key: '同目标', label: '3 环：勾选则两道利刃射向同一目标（第二道优势）；否则前两个目标各一道', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 50, 55, 60, 65, 70][ring] ?? 50',
          'if (targets.length > 0) {',
          '  const first = targets[0]',
          '  let second = first',
          '  if (ring >= 3 && !同目标 && targets.length > 1) second = targets[1]',
          '  const r1 = damage(first, p, { type: "钢", aspect: "挥砍", naturalFloor: 5, upcastBonus: false })',
          '  if (r1.damage > 0) {',
          '    if (!save(first, "体质").ok) {',
          '      status(first, "共振", 2)',
          '      if (ring >= 5) status(first, "流血", 2)',
          '    }',
          '  }',
          '  const opts2 = { type: "钢", aspect: "挥砍", naturalFloor: 5, upcastBonus: false }',
          '  if (ring >= 3 && second.code === first.code) opts2.adv = 1',
          '  const r2 = damage(second, p, opts2)',
          '  if (r2.damage > 0) {',
          '    if (!save(second, "体质").ok) {',
          '      status(second, "共振", 2)',
          '      if (ring >= 5) status(second, "流血", 2)',
          '    }',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环：可用 1 附赠动作与对应环位 PP 专注至多 1 分钟，凝聚钢剑（单手持 140 特殊挥砍 / 双手 155，5 环 150/165，6 环 160/175，钢属性、享受钢一致加成）；持钢剑命中体质豁免失败也附加 2 层共振。")',
          'if (ring >= 5) hint("5 环：本招式无视掩护且可穿透掩体；流血最多累加到 5 层。")',
          'if (ring >= 6) hint("6 环：飞行路径上宽 1m 范围内所有敌人也受本招式伤害（修正 -1）；持钢剑以常规方式使出时命中减值无效。")'
        ].join('\n')
      }
    ]
  },

  // 迅雷
  {
    schema: IR_SCHEMA,
    id: 'official.xun-lei',
    name: '迅雷',
    description:
      '2 环（电特殊，6m 受威胁，1 反应，每短休 1 次；4 环 2 次、6 环 3 次）：看到 6m 内目标正准备攻击/施加负面效果前对其造成 70→110 电特殊伤害；感知豁免失败使本次攻击掷骰 -5（5 环 -10，6 环再减其麻痹层数）；3 环起体质豁免失败 3 层麻痹（6 环改伤害前判定且 5 层）。',
    meta: { ring: 2, power: 70, elemType: '电', psType: '特殊', costPP: 60, maxCharge: 1, maxChargeByRing: { 4: 2, 6: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "reaction", -1)',
          'hint("迅雷：1 反应（看见 6m 内目标正准备对另一目标攻击或施加负面效果前）。")',
          'const p = [0, 0, 70, 85, 95, 100, 110][ring] ?? 70',
          'for (const t of targets) {',
          '  if (ring >= 6) {',
          '    if (!save(t, "体质").ok) status(t, "麻痹", 5)',
          '  }',
          '  damage(t, p, { type: "电", upcastBonus: false })',
          '  if (ring >= 3 && ring < 6) {',
          '    if (!save(t, "体质").ok) status(t, "麻痹", 3)',
          '  }',
          '  if (!save(t, "感知").ok) {',
          '    const pen = ring >= 5 ? 10 : 5',
          '    const pois = Number(t.status("麻痹")) || 0',
          '    hint("迅雷：" + t.name + " 感知豁免失败 → 本次攻击掷骰 -" + pen + (ring >= 6 ? "，并额外减少其麻痹层数 " + pois : "") + "（请手动应用于目标即将进行的攻击）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 过热
  {
    schema: IR_SCHEMA,
    id: 'official.guo-re',
    name: '过热',
    description:
      '4 环 190→215（火特殊，自身周围 5m 所有其他目标，1 动作）：敏捷豁免失败受伤并 5 层炎热，成功修正 -2 且 3 层炎热；4 环后自身特攻 -60（可叠加）；5 环友方自动通过且失败 5 层灼伤 / 成功 3 层；6 环残留 5 回合过热区域（炎热基准 +5，区域内你特攻每回合向基准变化 10）。',
    meta: { ring: 4, power: 190, elemType: '火', psType: '特殊', costPP: 120 },
    params: [
      { key: '友方自动成功', label: '5 环：友方目标自动通过本招式敏捷豁免', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 190, 200, 215][ring] ?? 190',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  let ok = save(t, "敏捷").ok',
          '  if (ring >= 5 && 友方自动成功 && isAlly(caster, t)) ok = true',
          '  damage(t, p, { type: "火", modifier: ok ? -2 : 0, ignoreMissPenalty: true, upcastBonus: false })',
          '  if (!ok) {',
          '    status(t, "炎热", 5)',
          '    if (ring >= 5) status(t, "灼伤", 5)',
          '  } else {',
          '    status(t, "炎热", 3)',
          '    if (ring >= 5) status(t, "灼伤", 3)',
          '  }',
          '}',
          'attrMod(caster, "特攻", -60)',
          'hint("过热：你周围 5m 内除你外所有目标（请全部选中且不要包含自己）；使用后自身特攻 -60（可叠加）；不受受威胁影响。")',
          'if (ring >= 6) {',
          '  const centerPt = { x: caster.x, y: caster.y }',
          '  zone.create({ name: "过热区域", radius: 5, center: centerPt, rounds: 5, maxPerOwner: 1 })',
          '  hint("6 环：残留「过热区域」5 回合（炎热基准值 +5，区域内你每回合开始特攻向基准变化 10；同一施术者最多同时 1 片，请手动结算）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 近身战
  {
    schema: IR_SCHEMA,
    id: 'official.jin-shen-zhan',
    name: '近身战',
    description:
      '4 环 200→230（格斗物理钝击，触及，1 动作）：自身物防、特防 -45（可叠加），目标智力豁免失败 5 层看破；5 环可整轮攻击同一目标（伤害修正 -1，每次追加 -5 攻击减值，防降只一次，看破=攻击次数×2）；6 环每多命中 1 次昏迷豁免 DC +2，失败昏迷 1 回合。',
    meta: { ring: 4, power: 200, elemType: '格斗', psType: '物理', costPP: 120 },
    params: [
      { key: '整轮攻击', label: '5 环：进行整轮攻击（同一目标多次攻击，伤害修正 -1，每击追加 -5 攻击减值）', type: 'bool', default: false },
      { key: '攻击次数', label: '5/6 环整轮攻击时的攻击次数', type: 'number', default: 1 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 200, 220, 230][ring] ?? 200',
          'const hits = ring >= 5 && 整轮攻击 ? Math.max(1, Math.floor(Number(攻击次数) || 1)) : 1',
          'let landed = 0',
          'for (const t of targets) {',
          '  for (let i = 0; i < hits; i++) {',
          '    const opts = { type: "格斗", aspect: "钝击", upcastBonus: false }',
          '    if (hits > 1) opts.modifier = -1 - 5 * i',
          '    const r = damage(t, p, opts)',
          '    if (r.hit || r.damage > 0) landed += 1',
          '    else if (hits > 1) break',
          '  }',
          '}',
          'attrMod(caster, "物防", -45)',
          'attrMod(caster, "特防", -45)',
          'hint("近身战：自身物防、特防 -45（可叠加）。")',
          'if (landed > 0) {',
          '  for (const t of targets) {',
          '    const seen = hits > 1 && ring >= 5 ? landed * 2 : 5',
          '    if (!save(t, "智力").ok) status(t, "看破", seen)',
          '    if (ring >= 6 && !t.hasStatus("昏迷")) {',
          '      const dc = moveDC() + 2 * Math.max(0, landed - 1)',
          '      if (!save(t, "体质", { dc: dc }).ok) status(t, "昏迷", 1)',
          '    }',
          '  }',
          '}',
          'if (hits > 1) hint("整轮攻击：" + hits + " 次攻击，伤害修正自 -1 起每次追加 -5，命中 " + landed + " 次。")'
        ].join('\n')
      }
    ]
  }
]
