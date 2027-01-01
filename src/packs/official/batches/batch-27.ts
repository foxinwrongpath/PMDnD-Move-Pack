/**
 * 批次 27（20 招）：广域破坏 / 异次元洞 / 弹幕天堂 / 弹跳 / 弹跳：冲坠攻击 / 强刃攻击 /
 * 强刃攻击：普通攻击 / 强力崩解 / 强力钻 / 强力鞭打 / 归天之翼 / 归无之光 / 彗星拳 /
 * 彗星拳：普通攻击 / 彩蝶幻梦 / 影子偷袭 / 征服预言 / 快手还击 / 快速折返 / 念力打击。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_27: MoveProgram[] = [
  // 广域破坏
  {
    schema: IR_SCHEMA,
    id: 'official.guang-yu-po-huai',
    name: '广域破坏',
    description:
      '1 环 70→140 龙物理钝击（自身触及范围所有目标，4 环触及 +1m，≥5 层龙之场地 +2m）：力量豁免失败物攻 -20（5 环 -30）；2 环起失败 +2 层畏缩（6 环 5 层）；3 环失败沿连线击退 3m；6 环击退后倒地且可用攻击动作。',
    meta: { ring: 1, power: 70, elemType: '龙', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const down = ring >= 5 ? -30 : -20',
          'const dragonField = (Number(env.get("龙之场地")) || 0) >= 5',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "龙", aspect: "钝击", upcastBonus: false })',
          '  if (!save(t, "力量").ok) {',
          '    attrMod(t, "物攻", down)',
          '    if (ring >= 2) status(t, "畏缩", ring >= 6 ? 5 : 2)',
          '    if (ring >= 3) {',
          '      push(t, 3)',
          '      if (ring >= 6) status(t, "倒地", 1)',
          '    }',
          '  }',
          '}',
          'hint("广域破坏：自身触及范围内所有目标（4 环起触及 +1m" + (dragonField ? "，当前龙之场地 ≥5 层 → +2m" : "，≥5 层龙之场地时 +2m") + "）。" + (ring >= 6 ? "6 环起可用 1 个攻击动作施放。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 异次元洞
  {
    schema: IR_SCHEMA,
    id: 'official.yi-ci-yuan-dong',
    name: '异次元洞',
    description:
      '1 环 70→140 超能力特殊钝击（12m 受威胁）：视为近战普通攻击，无视掩护且原始掷骰至少 5；攻击后可耗等量移动力传送至目标身旁（招致借机，6 环免费）；2 环起双方触及内无其他敌方时命中减值无效；3 环可选力量施法（恶属性、物攻物理）；4 环可整轮连续攻击（修正 -0.5、每次额外 -5、命中自身物防/特防 -15）；5 环可改对目标点 3m 敌方全体（修正 -2）。',
    meta: { ring: 1, power: 70, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [
      { key: '力量施法', label: '3 环：使用力量作为施法属性（属性一致与伤害变为恶，用物攻造成物理伤害）', type: 'bool', default: false },
      { key: '整轮攻击', label: '4 环：对同一目标进行整轮连续攻击（修正 -0.5，每次额外攻击 -5，命中自身物防/特防 -15）', type: 'bool', default: false },
      { key: '范围攻击', label: '5 环：改为对 12m 内指定点周围 3m 所有敌方生效（修正 -2，无法传送）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const strCast = ring >= 3 && 力量施法',
          'const elem = strCast ? "恶" : "超能力"',
          'const aoe = ring >= 5 && 范围攻击',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const baseOpts = { type: elem, aspect: "钝击", naturalFloor: 5, upcastBonus: false }',
          '  if (strCast) { baseOpts.attack = "物攻"; baseOpts.def = "物防" }',
          '  if (aoe) baseOpts.modifier = -2',
          '  if (ring >= 2) baseOpts.ignoreMissPenalty = true',
          '  if (ring >= 4 && 整轮攻击) {',
          '    for (let k = 0; k < 6; k++) {',
          '      const opts = { type: elem, aspect: "钝击", naturalFloor: 5, naturalBonus: -5 * k, modifier: -0.5 + (baseOpts.modifier || 0), upcastBonus: false }',
          '      if (strCast) { opts.attack = "物攻"; opts.def = "物防" }',
          '      if (ring >= 2) opts.ignoreMissPenalty = true',
          '      const r = damage(t, p, opts)',
          '      if (!r.hit || r.damage <= 0) break',
          '      if (ring >= 6) {',
          '        if (strCast) attrMod(caster, "物防", -10)',
          '        else attrMod(caster, "特防", -10)',
          '      } else {',
          '        attrMod(caster, "物防", -15)',
          '        attrMod(caster, "特防", -15)',
          '      }',
          '    }',
          '    hint("异次元洞（整轮攻击）：连续攻击同一目标（每次额外攻击减值累计 -5、总伤害修正 -0.5），直至大失败或攻击掷骰最终值 ≤0；每次命中使你获得 6 环" + (strCast ? "物防 -10" : "特防 -10") + "（否则物防/特防 -15）可叠加。")',
          '  } else {',
          '    damage(t, p, baseOpts)',
          '  }',
          '}',
          'hint("异次元洞：视为一次近战徒手/武器普通攻击，无视掩护且攻击原始掷骰至少 5；攻击后可选择消耗等量移动力经异次元洞传送至目标身旁最近可占据位置（视为传送但会招致借机攻击" + (ring >= 6 ? "；6 环起不再消耗移动力" : "") + "），也可原地不动。" + (aoe ? "范围形式无法传送至目标点附近。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 弹幕天堂
  {
    schema: IR_SCHEMA,
    id: 'official.tan-mu-tian-tang',
    name: '弹幕天堂',
    description:
      '1 环（6m/18m，6 环 12m/30m；受威胁）：1+1d4（4 环 2+1d4）颗钢物理穿刺各 25→50（每升一环 +5），每层「弹幕天堂：连发」子弹 +1（最多 4 层，6 环 5 层）；2 环可耗 6m 移动力使攻击优势；3 环起每次使用 +1 层连发；5 环有连发状态时子弹穿透（每层多穿 1 个目标，每次 -2 修正）。',
    meta: { ring: 1, power: 25, elemType: '钢', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '弹幕天堂：连发', accumulate: false, stack: 5, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 25 + 5 * (ring - 1)',
          'const maxLay = ring >= 6 ? 5 : 4',
          'const layers = Math.min(maxLay, Number(caster.status("弹幕天堂：连发")) || 0)',
          'const bullets = (ring >= 4 ? 2 : 1) + randInt(1, 4) + layers',
          'const pen = ring >= 5 && layers > 0 ? 1 + layers : 1',
          'const maxN = Math.min(targets.length, pen)',
          'for (let ti = 0; ti < maxN; ti++) {',
          '  const t = targets[ti]',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const mod = -2 * ti',
          '  for (let k = 0; k < bullets; k++) {',
          '    damage(t, p, { type: "钢", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '  }',
          '}',
          'if (ring >= 3) {',
          '  const cur = Number(caster.status("弹幕天堂：连发")) || 0',
          '  if (cur < maxLay) status(caster, "弹幕天堂：连发", 1)',
          '}',
          'hint("弹幕天堂：共射出 " + bullets + " 颗子弹（含连发状态 " + layers + " 层加成" + (ring >= 5 && layers > 0 ? "，穿透最多 " + pen + " 个目标，每个后续目标修正 -2" : "") + "）。两段施法距离同远程武器常规/最大射程，超过常规射程攻击具有劣势。" + (ring >= 2 ? "2 环：可消耗 6m 移动力使本次攻击获得优势。" : "") + (ring >= 3 ? "3 环起每次使用叠加 1 层「弹幕天堂：连发」（最多 " + maxLay + " 层，每回合未使用则下回合开始失去全部）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 弹跳
  {
    schema: IR_SCHEMA,
    id: 'official.tan-tiao',
    name: '弹跳',
    description:
      '2 环（1 动作 + 至少 3m 移动力 + 每环位 15 PP，自身，2 回合）：跳入高空（至少 3m，可消耗更多移动力更高），高空移动消耗 0.5 倍；获得「弹跳：冲坠攻击」；最多至下下回合开始；可随时落下；3 环可跳更高并按高空抛物造成额外伤害；5 环移动不招致借机。',
    meta: { ring: 2, power: 0, elemType: '飞行', costPP: 30 },
    params: [{ key: '高空高度', label: '跳入高空的高度（米，至少 3m）', type: 'number', default: 3 }],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '弹跳·高空', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const h = Math.max(3, Number(高空高度) || 3)',
          'status(caster, "弹跳·高空", 2)',
          'hint("弹跳：1 动作 + 至少 3m 移动力（+ 每环位 15 PP）跳入高空（当前约 " + h + "m，可额外消耗移动力更高）；高空移动消耗为 0.5 倍、可无视大部分障碍物移动，并获得招式「弹跳：冲坠攻击」；可随时不耗动作落回地面；状态至多持续至你的下下回合开始（届时强行降落，落点被占则随机最近空位）。在敌人触及内起飞会引发其借机攻击（反应）。" + (ring >= 3 ? "3 环：可跳更高并按高空抛物规则造成额外伤害；使用冲坠攻击时可消耗未使用移动力减免自身坠落高度。" : "") + (ring >= 5 ? "5 环：本次移动不会招致借机攻击。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 弹跳：冲坠攻击
  {
    schema: IR_SCHEMA,
    id: 'official.tan-tiao-chong-zhui-gong-ji',
    name: '弹跳：冲坠攻击',
    description:
      '2 环 170→260 飞行物理钝击（1 动作 + 每环位 15 PP）：从高空冲坠，消耗水平距离等量移动力；体质豁免失败 +2 层麻痹；3 环高度 >3m 时按高空抛物对目标与自己造成高坠伤害；4 环敏捷豁免失败倒地；6 环落地对坠落点直径=高度圆形范围其他目标造成力场物理（飞行，力量）伤害（威力 = 本招式/2 + 坠落威力，至少计 4m）。',
    meta: { ring: 2, power: 170, elemType: '飞行', psType: '物理', costPP: 30 },
    params: [{ key: '高度', label: '冲坠时所在高空高度（米）', type: 'number', default: 3 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 170, 200, 225, 245, 260][ring] ?? 170',
          'const h = Math.max(3, Number(高度) || 3)',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "飞行", aspect: "钝击", upcastBonus: false })',
          '  if (!save(t, "体质").ok) status(t, "麻痹", 2)',
          '  if (ring >= 4 && !save(t, "敏捷").ok) status(t, "倒地", 1)',
          '}',
          'if (ring >= 3 && h > 3) hint("3 环：高度 " + h + "m（>3m）→ 按高空抛物规则对目标与你自身造成高坠伤害（可消耗未使用移动力减免自身坠落高度，降至 ≤3m 则不受坠落伤害）。")',
          'if (ring >= 6) hint("6 环：落地时对坠落点直径 " + h + "m 圆形范围内除自身与目标外所有目标造成力场物理伤害（飞行，力量），威力 = " + Math.floor(p / 2) + "（本招式/2）+ 高度 " + Math.max(4, h) + "m 的坠落威力（至少计 4m，请手动按坠落规则结算）。")',
          'hint("弹跳：冲坠攻击：消耗水平距离等量移动力；降落至目标身旁一处你选择的未被占据位置；根据发动位置享受高地规则攻击掷骰与效应强度加值（受重力加速度系数影响）。")'
        ].join('\n')
      }
    ]
  },

  // 强刃攻击
  {
    schema: IR_SCHEMA,
    id: 'official.qiang-ren-gong-ji',
    name: '强刃攻击',
    description:
      '2 环 110/150/165/175 岩石物理挥砍（触及）：可附赠动作（不耗 PP）使本回合本招式命中减值无效（3 环起普通攻击也获得）；4 环体质豁免失败 +3 层流血（上限 5）；5 环可顺劈前方两倍触及宽 × 触及远范围（修正 -1）；6 环两者互打后攻击优势 3 回合。',
    meta: { ring: 2, power: 110, elemType: '岩石', psType: '物理', costPP: 60 },
    params: [
      { key: '附赠强化', label: '2 环：消耗 1 附赠动作（不耗 PP）使本回合本招式（3 环起含普通攻击）命中减值无效', type: 'bool', default: false },
      { key: '顺劈', label: '5 环：改为顺劈前方两倍触及距离宽 × 触及距离远范围内所有目标（伤害修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 110, 150, 165, 175][ring] ?? 110',
          'const sweep = ring >= 5 && 顺劈',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "岩石", aspect: "挥砍", modifier: sweep ? -1 : 0, upcastBonus: false }',
          '  if (附赠强化) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '  if (ring >= 4 && !save(t, "体质").ok) status(t, "流血", 3)',
          '}',
          'if (ring >= 2) hint("2 环：预备本招式时自动获得 2 环固有招式「强刃攻击：普通攻击」，解除预备时移除；可用 1 附赠动作（不耗 PP）使本回合本招式攻击命中减值无效" + (ring >= 3 ? "（3 环起普通攻击也获得）" : "") + "。")',
          'if (sweep) hint("顺劈：前方两倍触及距离宽、触及距离远范围内所有目标（伤害修正 -1）。")',
          'if (ring >= 6) hint("6 环：受到本招式伤害的目标，你对其使用强刃攻击：普通攻击获得优势 3 回合；受到普通攻击伤害的目标，你对其使用本招式获得优势 3 回合。")'
        ].join('\n')
      }
    ]
  },

  // 强刃攻击：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.qiang-ren-gong-ji-pu-tong-gong-ji',
    name: '强刃攻击：普通攻击',
    description: '2 环 110→175 岩石物理挥砍（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '岩石', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  damage(t, p, { type: "岩石", aspect: "挥砍", upcastBonus: false })',
          '}',
          'hint("强刃攻击：普通攻击：视为一次近战徒手或近战武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 强力崩解
  {
    schema: IR_SCHEMA,
    id: 'official.qiang-li-beng-jie',
    name: '强力崩解',
    description:
      '5 环（1 动作，12m 受威胁）：体质豁免失败受 180 威力酸特殊伤害并陷入严重溶解；成功伤害修正 -2 并改为获得 10 层溶解。',
    meta: { ring: 5, power: 180, elemType: '酸', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "体质")',
          '  damage(t, 180, { type: "酸", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(t, "严重溶解", 1)',
          '  else status(t, "溶解", 10)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 强力钻
  {
    schema: IR_SCHEMA,
    id: 'official.qiang-li-zuan',
    name: '强力钻',
    description:
      '1 环 70→140 一般物理穿刺（6m 直线冲锋）：命中第一个目标位移至其身边；至少冲刺 3m 则命中减值无效；不受受威胁影响且不招致借机；2 环体质失败 +2 层流血（5 环 5 层，上限 10）；3 环 ≥5m 时目标豁免劣势；4 环可贯穿多目标（每个额外 -1，≤-4 必须停）；6 环每记穿透再 -1 且可原地花 3m 移动力追加一次攻击。',
    meta: { ring: 1, power: 70, elemType: '一般', psType: '物理', costPP: 30 },
    params: [
      { key: '冲刺距离', label: '本次冲刺距离（米）', type: 'number', default: 3 },
      { key: '追加攻击次数', label: '6 环：原地消耗 3m 移动力的追加攻击次数（0–3）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const dist = Math.max(0, Number(冲刺距离) || 0)',
          'const per = -1',
          'const n = ring >= 4 ? Math.min(targets.length, 3) : Math.min(1, targets.length)',
          'for (let i = 0; i < n; i++) {',
          '  const t = targets[i]',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "一般", aspect: "穿刺", modifier: per * i, ignoreMissPenalty: dist >= 3, upcastBonus: false }',
          '  damage(t, p, opts)',
          '  if (ring >= 2) {',
          '    const svOpts = {}',
          '    if (ring >= 3 && dist >= 5) svOpts.dis = 1',
          '    if (!save(t, "体质", svOpts).ok) status(t, "流血", ring >= 5 ? 5 : 2)',
          '  }',
          '  if (per * (i + 1) <= -4) { hint("强力钻：伤害修正已达 " + (per * (i + 1)) + "（≤-4）→ 必须停下。"); break }',
          '}',
          'if (ring >= 6 && Number(追加攻击次数) > 0 && targets.length > 0) {',
          '  const main = targets[0]',
          '  for (let k = 0; k < Math.min(3, Number(追加攻击次数)); k++) {',
          '    damage(main, p, { type: "一般", aspect: "穿刺", modifier: per * (1 + k), upcastBonus: false })',
          '  }',
          '  hint("6 环：已对首个目标追加 " + Math.min(3, Number(追加攻击次数)) + " 次原地旋转穿刺（每次消耗 3m 移动力，修正累计 -1）。")',
          '}',
          'hint("强力钻：6m 内直线冲锋（消耗等量移动力，不招致借机攻击，不受受威胁影响）；命中第一个目标后位移至其身边；至少冲刺 3m 时命中减值无效。")'
        ].join('\n')
      }
    ]
  },

  // 强力鞭打
  {
    schema: IR_SCHEMA,
    id: 'official.qiang-li-bian-da',
    name: '强力鞭打',
    description:
      '4 环 120（5 环 12m，6 环 140）草物理钝击（6m）：三选一效应——抽打（伤害）；缠绕（力量对抗失败视为远程擒抱，可附赠动作拉动 6m）；交互（拿取物品等，由 DM 裁定）；6 环对触及内敌人 +1 修正、远程擒抱力量对抗优势且目标挣脱劣势。',
    meta: { ring: 4, power: 120, elemType: '草', psType: '物理', costPP: 120 },
    params: [{ key: '模式', label: '选择效应：「抽打」/「缠绕」/「交互」', type: 'string', default: '抽打' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 120, 130, 140][ring] ?? 120',
          'const mode = String(模式)',
          'if (mode === "缠绕") {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || isAlly(caster, t)) continue',
          '    if (!check(t, "力量").ok) {',
          '      grapple(t, caster)',
          '      hint(t.name + "：力量对抗失败 → 视为被你远程擒抱（你可在自己回合随时无消耗终止）；可用附赠动作将其相对你移动最多 6m（不超出招式范围，" + (ring >= 5 ? "2" : "1") + " 倍距离；5 环射程 12m）或作为临时武器攻击。")',
          '    }',
          '  }',
          '  if (ring >= 6) hint("6 环：远程擒抱的力量对抗具有优势，目标后续摆脱该擒抱的相关豁免与检定具有劣势。")',
          '} else if (mode === "交互") {',
          '  hint("强力鞭打（交互）：尝试与目标互动（如拿取物品等），按情况可能需要不同检定，部分检定可能具有优势（由 DM 裁定）。")',
          '} else {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || isAlly(caster, t)) continue',
          '    const mod = ring >= 6 && distance(caster, t) <= 1.5 ? 1 : 0',
          '    damage(t, p, { type: "草", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  }',
          '  hint("强力鞭打（抽打）：" + (ring >= 5 ? "12m" : "6m") + " 内目标，造成 " + p + " 威力草物理钝击。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 归天之翼
  {
    schema: IR_SCHEMA,
    id: 'official.gui-tian-zhi-yi',
    name: '归天之翼',
    description:
      '2 环 70→110 黯蚀特殊（12m 受威胁）：造成有效伤害 75% 治疗自身（6 环 100%）；3 环体质豁免失败进入束缚（每回合开始再豁免，累计 3 成功终止、3 失败石化永久）；4 环目标 HP ≤25% 时修正 +1 且对特效豁免劣势；5 环可扫射前方 1m 宽 12m（敏捷豁免失败，修正 -2）；6 环 HP ≤25% 且最初束缚豁免失败直接石化。',
    meta: { ring: 2, power: 70, elemType: '黯蚀', psType: '特殊', costPP: 60 },
    params: [{ key: '扫射', label: '5 环：改为扫射自身前方 1m 宽 12m 范围（敏捷豁免失败，伤害修正 -2）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '归天之翼·束缚', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 70, 85, 95, 100, 110][ring] ?? 70',
          'const sweep = ring >= 5 && 扫射',
          'let total = 0',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!sweep && i > 0) continue',
          '  if (sweep && save(t, "敏捷").ok) continue',
          '  const low = t.hpRatio <= 0.25',
          '  const mod = (ring >= 4 && low ? 1 : 0) + (sweep ? -2 : 0)',
          '  const r = damage(t, p, { type: "黯蚀", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (r.damage > 0) total += r.damage',
          '  if (ring >= 3 && r.damage > 0) {',
          '    const svOpts = {}',
          '    if (ring >= 4 && low) svOpts.dis = 1',
          '    if (!save(t, "体质", svOpts).ok) {',
          '      if (ring >= 6 && low) hint(t.name + "：HP ≤25% 且最初束缚豁免失败 → 直接进入石化状态（永久，可由高等复原术以上解除）。")',
          '      else {',
          '        status(t, "归天之翼·束缚", 10)',
          '        hint(t.name + "：体质豁免失败 → 进入束缚（每回合开始再体质豁免，累计 3 次成功则终止、累计 3 次失败则变为永久石化；请手动计数）。")',
          '      }',
          '    }',
          '  }',
          '}',
          'if (total > 0) {',
          '  const amt = Math.floor(total * (ring >= 6 ? 1 : 0.75))',
          '  heal(caster, amt)',
          '  hint("归天之翼：有效伤害 " + total + " → 治疗自身 " + amt + "（" + (ring >= 6 ? "100%" : "75%") + "）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 归无之光
  {
    schema: IR_SCHEMA,
    id: 'official.gui-wu-zhi-guang',
    name: '归无之光',
    description:
      '1 环 70→150 龙特殊（自身前方 1m 宽 12m，2 环 3m 宽，5 环 5m 宽 20m 受威胁）：敏捷豁免失败受伤、成功修正 -2；相克修正不低于 0；3 环无视目标 >0 能力等级；4 环摧毁路径障碍/法术屏障/普通场地/困难地形；6 环命中者魅力豁免失败则所有正向能力等级向 0 变化 30。',
    meta: { ring: 1, power: 70, elemType: '龙', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 115, 125, 140, 150][ring] ?? 70',
          'hint("归无之光：自身前方 " + (ring >= 5 ? "5m 宽 20m 远" : ring >= 2 ? "3m 宽 12m 远" : "1m 宽 12m 远") + " 范围内所有目标（请选中范围内目标）；由属性相克带来的伤害修正不会低于 0。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "龙", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (ring >= 6 && !save(t, "魅力").ok) {',
          '    for (const stat of ["物攻", "物防", "特攻", "特防", "速度"]) {',
          '      const cur = levelOf(t, stat)',
          '      if (cur > 0) levelMod(t, stat, -Math.min(30, cur))',
          '    }',
          '  }',
          '}',
          'if (ring >= 3) hint("3 环：攻击时无视目标 >0 的能力变化等级（均视为 0）。")',
          'if (ring >= 4) hint("4 环：发射后直接摧毁路径上的所有普通障碍物掩体、法术屏障、普通场地状态（失序场地除外）或困难地形，甚至房间墙壁等（由 DM 裁定）。")'
        ].join('\n')
      }
    ]
  },

  // 彗星拳
  {
    schema: IR_SCHEMA,
    id: 'official.hui-xing-quan',
    name: '彗星拳',
    description:
      '1 环 85→175 钢物理钝击（触及）：之后可进行 DC 12+环位 力量技术检定，成功物攻 +35（每短休 1 次，失败不消耗）；2 环预备获普通攻击；3 环体质豁免失败 +3 层共振；4 环起可消耗等量移动力飞至 3m 内目标身前（招致借机，不受受威胁影响）；6 环飞行不招致借机且普通攻击飞向共振目标移动力 0.5 倍。',
    meta: { ring: 1, power: 85, elemType: '钢', psType: '物理', costPP: 30 },
    params: [
      { key: '力量检定成功', label: '使用后的力量技术检定（DC 12+环位）成功', type: 'bool', default: false },
      { key: '飞行', label: '4 环：消耗等量移动力飞至 3m 内目标身前并攻击', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "钢", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 4 && 飞行) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '  if (ring >= 3 && !save(t, "体质").ok) status(t, "共振", 3)',
          '}',
          'if (力量检定成功) {',
          '  attrMod(caster, "物攻", 35)',
          '  hint("彗星拳：力量技术检定（DC " + (12 + ring) + "）成功 → 物攻 +35（每短休仅一次，失败不消耗次数）。")',
          '}',
          'if (ring >= 2) hint("2 环起：预备本招式时自动获得 2 环固有招式「彗星拳：普通攻击」，解除预备时移除。")',
          'if (ring >= 4) hint("4 环：可消耗等量移动力飞至 3m 内目标身前攻击（可飞越峡谷/上高台；会招致借机攻击；不受受威胁影响）；普通攻击对带共振目标飞行时距离不限（移动力足够）。" + (ring >= 6 ? "6 环：飞行不再招致借机攻击；普通攻击飞向带共振目标时移动力消耗 0.5 倍。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 彗星拳：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.hui-xing-quan-pu-tong-gong-ji',
    name: '彗星拳：普通攻击',
    description: '2 环 110→175 钢物理钝击（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '钢', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  damage(t, p, { type: "钢", aspect: "钝击", upcastBonus: false })',
          '}',
          'hint("彗星拳：普通攻击：视为一次近战徒手或近战武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 彩蝶幻梦
  {
    schema: IR_SCHEMA,
    id: 'official.cai-die-huan-meng',
    name: '彩蝶幻梦',
    description:
      '2 环 90→150 虫特殊（12m 受威胁，点半径 3m，5 环 4m）：敏捷豁免失败受伤 +2 层信息素（3 环 3 层），成功修正 -2；4 环失败者额外感知豁免失败睡眠 1 回合（6 环成功者也需感知豁免）；6 环信息素后追加信息素转锁定敏捷豁免（DC=层数+15）。',
    meta: { ring: 2, power: 90, elemType: '虫', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'const rad = ring >= 5 ? 4 : 3',
          'const info = ring >= 3 ? 3 : 2',
          'hint("彩蝶幻梦：12m 内指定点周围 " + rad + "m 范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "虫", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "信息素", info)',
          '    if (ring >= 6) {',
          '      const total = Number(t.status("信息素")) || 0',
          '      if (total > 0 && !save(t, "敏捷", { dc: total + 15 }).ok) hint(t.name + "：信息素转锁定敏捷豁免（DC " + (total + 15) + "）失败 → 进入锁定（层数不足 20 时信息素全部消失，请手动处理）。")',
          '    }',
          '    if (ring >= 4 && !save(t, "感知").ok) status(t, "睡眠", 1)',
          '  } else if (ring >= 6) {',
          '    if (!save(t, "感知").ok) status(t, "睡眠", 1)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 影子偷袭
  {
    schema: IR_SCHEMA,
    id: 'official.ying-zi-tou-xi',
    name: '影子偷袭',
    description:
      '0 环戏法（3m）：30 威力幽灵物理钝击，视为近战普通攻击；消耗等量移动力传送至目标周围 1.5m 内任意未被占据空间（不触发借机）；目标与施法者同处于一片相连的 ≥15 层光照不足区域时攻击范围延伸至整片区域。',
    meta: { ring: 0, power: 30, elemType: '幽灵', psType: '物理', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, 30, { type: "幽灵", aspect: "钝击", upcastBonus: false })',
          '}',
          'hint("影子偷袭：3m 内目标；消耗等量移动力传送至目标周围 1.5m 内任意未被占据空间（不触发借机攻击）；视为一次近战普通攻击；若你与目标同处于相连的 ≥15 层光照不足区域（非自然黑暗），攻击范围延伸至整片区域。")'
        ].join('\n')
      }
    ]
  },

  // 征服预言
  {
    schema: IR_SCHEMA,
    id: 'official.zheng-fu-yu-yan',
    name: '征服预言',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次，6m，6 环 12m）：使目标特攻 +35（3 环 +45、6 环 +70）；4 环起目标本场战斗下一次攻击获得优势。',
    meta: { ring: 1, power: 0, elemType: '黯蚀', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const buff = ring >= 6 ? 70 : ring >= 3 ? 45 : 35',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  attrMod(t, "特攻", buff)',
          '  if (ring >= 4) hint(t.name + "：4 环 — 本场战斗其下一次攻击获得优势。")',
          '}',
          'hint("征服预言：使目标特攻 +" + buff + "（每短休次数随环位 1/2/3；6 环施法距离 12m）。")'
        ].join('\n')
      }
    ]
  },

  // 快手还击
  {
    schema: IR_SCHEMA,
    id: 'official.kuai-shou-huan-ji',
    name: '快手还击',
    description:
      '3 环（每短休 1 次，4 环 2 次，1 反应，触及）：即将受到触及内攻击时进行敏捷对抗检定，成功则造成 100（4 环 115、5 环 125、6 环 130）格斗物理钝击（近战徒手）；目标感知豁免失败则打断攻击（不返还资源）；5 环打断者另获震慑或超会心 1 回合；6 环可选是否尝试打断，次数耗尽仍可使用但无法打断。',
    meta: { ring: 3, power: 100, elemType: '格斗', psType: '物理', costPP: 90, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [
      { key: '对抗成功', label: '与目标施法关键属性的敏捷对抗检定成功', type: 'bool', default: false },
      { key: '尝试打断', label: '6 环：尝试打断攻击（选择不尝试则即使命中也不消耗次数）', type: 'bool', default: true },
      { key: '五环状态', label: '5 环：被打断目标陷入「震慑」或「超会心」1 回合', type: 'string', default: '震慑' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 100, 115, 125, 130][ring] ?? 100',
          'const stName = String(五环状态) === "超会心" ? "超会心" : "震慑"',
          'if (对抗成功) {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || isAlly(caster, t)) continue',
          '    damage(t, p, { type: "格斗", aspect: "钝击", upcastBonus: false })',
          '    if (ring >= 6 && !尝试打断) continue',
          '    if (!save(t, "感知").ok) {',
          '      hint(t.name + "：本次攻击被打断（不返还任何资源）。" + (ring >= 5 ? "另陷入「" + stName + "」1 回合。" : ""))',
          '      if (ring >= 5) status(t, stName, 1)',
          '    }',
          '  }',
          '} else {',
          '  hint("快手还击：敏捷对抗检定失败 → 不造成伤害也无法打断。")',
          '}',
          'hint("快手还击：每短休 1 次（4 环 2 次）；6 环：次数耗尽仍可使用但无法再尝试打断；仅当选择尝试并成功打断时才消耗次数。")'
        ].join('\n')
      }
    ]
  },

  // 快速折返
  {
    schema: IR_SCHEMA,
    id: 'official.kuai-su-zhe-fan',
    name: '快速折返',
    description:
      '2 环 110→175 水物理钝击（触及）：使用后可不招致借机攻击移动最多 3m；3 环可用附赠动作改为特殊跳跃（距离与高度 +3m，消耗为跳跃消耗 -3m）；4 环体质豁免失败 +3 层潮湿；5 环获得撤离效果 2 回合；6 环可 1 反应（3m 移动力，修正 -4，反向移动 3m，2 回合冷却）。',
    meta: { ring: 2, power: 110, elemType: '水', psType: '物理', costPP: 60 },
    params: [{ key: '反应反击', label: '6 环：目标即将对你近战攻击时以 1 反应反向折返（伤害修正 -4，需消耗 3m 移动力，2 回合冷却）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '快速折返·撤离', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, noOpportunity: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'const re = ring >= 6 && 反应反击',
          'const mod = re ? -4 : 0',
          'if (re) {',
          '  resource(caster, "reaction", -1)',
          '  setCooldown(caster, moveName, 2)',
          '}',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "水", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (ring >= 4 && !save(t, "体质").ok) status(t, "潮湿", 3)',
          '}',
          'if (ring >= 5 && !re) status(caster, "快速折返·撤离", 2)',
          'hint("快速折返：使用后可立即不招致借机攻击地移动最多 3m（不额外消耗移动力，不可叠加）。" + (ring >= 3 ? "3 环：可改用 1 附赠动作进行特殊跳跃（最大距离与高度 +3m，移动力消耗 -3m 至少 0m，不招致借机）。" : "") + (ring >= 5 ? "5 环：获得撤离效果，持续 2 回合。" : "") + (re ? "6 环（反应反击）：伤害修正 -4，只能朝攻击方向反方向移动最多 3m（消耗下回合等量移动力），已设置冷却 2 回合。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 念力打击
  {
    schema: IR_SCHEMA,
    id: 'official.nian-li-da-ji',
    name: '念力打击',
    description:
      '1 环 100→175 超能力物理钝击（触及，6 环 3m）：视为近战普通攻击；2 环智力豁免失败 +3 层困惑（5 环 5 层）；4 环魅力豁免失败 +3 层破防；6 环目标同时有破防与困惑时伤害修正 +1。',
    meta: { ring: 1, power: 100, elemType: '超能力', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const both = t.hasStatus("破防") && t.hasStatus("困惑")',
          '  const mod = ring >= 6 && both ? 1 : 0',
          '  damage(t, p, { type: "超能力", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (ring >= 2 && !save(t, "智力").ok) status(t, "困惑", ring >= 5 ? 5 : 3)',
          '  if (ring >= 4 && !save(t, "魅力").ok) status(t, "破防", 3)',
          '}',
          'hint("念力打击：视为一次近战徒手或武器普通攻击；3 环起可用 1 个攻击动作施放；6 环施法距离 3m 且目标同时具有破防与困惑时伤害修正 +1。")'
        ].join('\n')
      }
    ]
  }
]
