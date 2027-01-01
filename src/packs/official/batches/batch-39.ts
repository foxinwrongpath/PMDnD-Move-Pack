/**
 * 批次 39（20 招）：红莲护佑 / 线阱 / 终极冲击 / 终焉之拳 / 终焉打击 / 绝对零度 / 缠绕诅咒 /
 * 群魔乱舞 / 羽栖 / 羽毛舞 / 耕地 / 聚焦射线 / 胃液 / 背水一战 / 胜利之舞 / 能量涌动 /
 * 能量球 / 能量蓄积 / 腐汁泽 / 腐蚀之刃。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_39: MoveProgram[] = [
  // 红莲护佑
  {
    schema: IR_SCHEMA,
    id: 'official.hong-lian-hu-you',
    name: '红莲护佑',
    description:
      '1 环 80→165 火属性护盾（12m）：护盾持有者周围 1.5m（5 环 2.5m）内敌方回合开始受同威力火物理穿刺伤害（用物防，修正 -2）；2 环失败体质 +2 炎热；3 环另 +2 灼伤；4 环护盾持有者获寒冷/冻结抗性；6 环每次伤害使后续附加炎热/灼伤 +1 层（可叠加）。',
    meta: { ring: 1, power: 80, elemType: '火', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    statuses: [
      { name: '红莲护佑', accumulate: false, stack: 10, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 105, 130, 145, 155, 165][ring] ?? 80',
          'for (const t of targets) {',
          '  shield(t, p, { power: true, type: "火" })',
          '  status(t, "红莲护佑", 10)',
          '}',
          'hint("红莲护佑：给予目标 " + p + " 威力火属性护盾；护盾持有者周围 " + (ring >= 5 ? 2.5 : 1.5) + "m 内敌方回合开始受同威力火物理穿刺伤害（用物防、修正 -2，已挂载持盾者回合开始结算近似）。" + (ring >= 4 ? "4 环：护盾持有者获寒冷/冻结 +2 抗性。" : "") + (ring >= 6 ? "6 环：每次伤害使后续附加炎热/灼伤 +1 层（可叠加，请手动记录）。" : ""))'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.hasStatus("红莲护佑")) {',
          '  const p = [0, 80, 105, 130, 145, 155, 165][ring] ?? 80',
          '  const rad = ring >= 5 ? 2.5 : 1.5',
          '  for (const c of allCreatures()) {',
          '    if (c.code === target.code || c.code === caster.code || isAlly(caster, c)) continue',
          '    if (distance(target, c) <= rad) {',
          '      damage(c, p, { type: "火", aspect: "穿刺", attack: "物防", noAttackRoll: true, modifier: -2, upcastBonus: false })',
          '      if (ring >= 2) {',
          '        if (!save(c, "体质").ok) {',
          '          status(c, "炎热", 2)',
          '          if (ring >= 3) status(c, "灼伤", 2)',
          '        }',
          '      }',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 线阱
  {
    schema: IR_SCHEMA,
    id: 'official.xian-jing',
    name: '线阱',
    description:
      '2 环（每短休 1 次，与守住等价招式共用次数）1 反应：进入「线阱」至下回合开始：回避 +20、物防/特防无法降低；来自触及内的攻击者力量豁免失败移动力 -2m 持续 10 回合。',
    meta: { ring: 2, power: 0, elemType: '虫', costPP: 60, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    statuses: [
      { name: '线阱', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -20, lockDefense: true },
      { name: '线阱·减速', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "线阱", 1)',
          'hint("线阱：至你下回合开始，回避 +20（以受击修正 -20 近似）、物防/特防无法被降低；来自触及内的攻击者力量豁免失败移动力 -2m 持续 10 回合（已挂载受击反应）。与守住及等价招式共用每短休次数。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (target.code === caster.code && target.hasStatus("线阱") && attacker && attacker.code !== caster.code) {',
          '  if (distance(attacker, caster) <= 1.5) {',
          '    if (!save(attacker, "力量").ok) status(attacker, "线阱·减速", 10)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 终极冲击
  {
    schema: IR_SCHEMA,
    id: 'official.zhong-ji-chong-ji',
    name: '终极冲击',
    description:
      '5 环 200（6 环 230）一般物理钝击（12m 冲锋主目标，不招致借机）：主目标倒地，体质豁免（劣势）失败且非失能则失能 1 回合；路径敌人敏捷豁免失败受伤（修正 -2，体质豁免优势）；自身失能 2 回合（不可驱散）；6 环可选强击：攻击优势，失败且非昏迷改为昏迷 1 回合，自身改为昏迷 2 回合。',
    meta: { ring: 5, power: 200, elemType: '一般', psType: '物理', costPP: 150 },
    params: [
      { key: '六环强化', label: '6 环：攻击优势；体质失败且非昏迷改为昏迷 1 回合，自身改为昏迷 2 回合', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 230 : 200',
          'const boost = ring >= 6 && 六环强化',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const isMain = i === 0',
          '  if (isMain) {',
          '    const opts = { type: "一般", aspect: "钝击", upcastBonus: false }',
          '    if (boost) opts.adv = 1',
          '    const r = damage(t, p, opts)',
          '    if (!r.hit) continue',
          '    status(t, "倒地", 1)',
          '    if (!t.hasStatus("失能")) {',
          '      if (!save(t, "体质", { dis: 1 }).ok) {',
          '        if (boost) {',
          '          if (!t.hasStatus("昏迷")) status(t, "昏迷", 1)',
          '        } else status(t, "失能", 1)',
          '      }',
          '    }',
          '  } else {',
          '    if (!save(t, "敏捷").ok) {',
          '      const r = damage(t, p, { type: "一般", aspect: "钝击", modifier: -2, upcastBonus: false })',
          '      if (r.hit) status(t, "倒地", 1)',
          '    }',
          '  }',
          '}',
          'status(caster, boost ? "昏迷" : "失能", 2)',
          'hint("终极冲击：消耗 1 动作向 12m 内目标直线冲锋（不招致借机）；主目标倒地并体质失败" + (boost ? "昏迷" : "失能") + " 1 回合；路径敌人（列表其余目标）敏捷失败受 -2 伤害并倒地；自身陷入 2 回合无法驱散的" + (boost ? "昏迷" : "失能") + "。")'
        ].join('\n')
      }
    ]
  },

  // 终焉之拳
  {
    schema: IR_SCHEMA,
    id: 'official.zhong-yan-zhi-quan',
    name: '终焉之拳',
    description:
      '1 环 85→175 黯蚀物理钝击（触及，徒手近战普通攻击）：魅力豁免失败 2/3/5 层溶解；3 环暴击阈值 -1；4 环目标每 5 层溶解攻击原始掷骰 +1（6 环每 3 层，至多 +20）。',
    meta: { ring: 1, power: 85, elemType: '黯蚀', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const disLay = t.status("溶解")',
          '  const opts = { type: "黯蚀", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 3) opts.critThreshold = 19',
          '  if (ring >= 4 && disLay > 0) opts.naturalBonus = Math.min(20, Math.floor(disLay / (ring >= 6 ? 3 : 5)))',
          '  const r = damage(t, p, opts)',
          '  if (r.hit) {',
          '    if (!save(t, "魅力").ok) status(t, "溶解", ring >= 5 ? 5 : ring >= 2 ? 3 : 2)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 终焉打击
  {
    schema: IR_SCHEMA,
    id: 'official.zhong-yan-da-ji',
    name: '终焉打击',
    description:
      '1 环 100→175 黯蚀物理钝击（触及，近战徒手/武器普通攻击）：2/5 环魅力豁免失败 3/5 层诅咒；3 环可用攻击动作；4 环体质豁免失败目盲 1 回合；6 环目标豁免劣势，有效伤害 50% 回复自身 HP。',
    meta: { ring: 1, power: 100, elemType: '黯蚀', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "黯蚀", aspect: "钝击", upcastBonus: false })',
          '  if (r.damage > 0 && ring >= 6) heal(caster, r.damage * 0.5, {})',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "魅力", { dis: ring >= 6 ? 1 : 0 }).ok) status(t, "诅咒", ring >= 5 ? 5 : 3)',
          '  }',
          '  if (ring >= 4) {',
          '    if (!save(t, "体质", { dis: ring >= 6 ? 1 : 0 }).ok) status(t, "目盲", 1)',
          '  }',
          '}',
          'if (ring >= 3) hint("终焉打击：3 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 绝对零度
  {
    schema: IR_SCHEMA,
    id: 'official.jue-dui-ling-du',
    name: '绝对零度',
    description:
      '5 环 180（6 环 190）冰特殊（12m 受威胁）：体质豁免失败受伤并严重冻伤（6 环可选冻结），成功 -2 并改为 10 层冻伤（6 环 10 层寒冷）；若冰属性一致加成不足 30，攻击劣势且目标豁免优势。',
    meta: { ring: 5, power: 180, elemType: '冰', psType: '特殊', costPP: 150 },
    params: [
      { key: '冰STAB不足', label: '冰属性一致加成不足 30（攻击劣势、目标豁免优势）', type: 'bool', default: false },
      { key: '六环冻结', label: '6 环：豁免失败改为冻结，成功改为 10 层寒冷', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 190 : 180',
          'for (const t of targets) {',
          '  const sv = save(t, "体质", { adv: 冰STAB不足 ? 1 : 0 })',
          '  damage(t, p, { type: "冰", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(t, ring >= 6 && 六环冻结 ? "冻结" : "严重冻伤", 1)',
          '  else status(t, ring >= 6 && 六环冻结 ? "寒冷" : "冻伤", 10)',
          '}',
          'if (冰STAB不足) hint("绝对零度：冰属性一致加成不足 30 → 攻击具有劣势（本实现为豁免型伤害），目标体质豁免具有优势。")'
        ].join('\n')
      }
    ]
  },

  // 缠绕诅咒
  {
    schema: IR_SCHEMA,
    id: 'official.chan-rao-zu-zhou',
    name: '缠绕诅咒',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次）6m（6 环 12m）：敏捷豁免失败移动力 -4m（3 环 -6m、6 环 -10m）5 回合（不低于 1m）；豁免成功不消耗使用次数；4 环先驱散目标直接移动力上升状态。',
    meta: { ring: 1, power: 0, elemType: '虫', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    statuses: [
      { name: '缠绕诅咒·减速4', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -4 },
      { name: '缠绕诅咒·减速6', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -6 },
      { name: '缠绕诅咒·减速10', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -10 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const stName = ring >= 6 ? "缠绕诅咒·减速10" : ring >= 3 ? "缠绕诅咒·减速6" : "缠绕诅咒·减速4"',
          'for (const t of targets) {',
          '  if (!save(t, "敏捷").ok) {',
          '    if (ring >= 4) hint(t.name + "：4 环先驱散其直接移动力上升状态（请手动移除）。")',
          '    status(t, stName, 5)',
          '  } else hint(t.name + "：敏捷豁免成功，本招式使用次数不消耗（请手动返还）。")',
          '}',
          'hint("缠绕诅咒：移动力下降不使目标移动力低于 1m；距离 " + (ring >= 6 ? 12 : 6) + "m。")'
        ].join('\n')
      }
    ]
  },

  // 群魔乱舞
  {
    schema: IR_SCHEMA,
    id: 'official.qun-mo-luan-wu',
    name: '群魔乱舞',
    description:
      '1 环 50→110 幽灵特殊（12m 受威胁）：体质豁免失败受伤并 3 层灼伤（4 环 5 层）；目标高等复原范围内负面累积状态每 5 层（严重状态按 20 层）修正 +0.5（3 环上限 +1.5，6 环 +3；1 环 ≥5 层 +0.5）；2 环失败 +2 恍惚；5 环 ≥10 层时体质与感知豁免劣势。',
    meta: { ring: 1, power: 50, elemType: '幽灵', psType: '特殊', costPP: 30 },
    params: [
      { key: '负面累积层数', label: '目标身上高等复原术范围内的负面累积状态总层数（严重状态按 20 计）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 85, 95, 100, 110][ring] ?? 50',
          'const layers = Math.max(0, Math.floor(Number(负面累积层数) || 0))',
          'let mod = 0',
          'if (ring >= 3) mod = Math.min(ring >= 6 ? 3 : 1.5, Math.floor(layers / 5) * 0.5)',
          'else if (layers >= 5) mod = 0.5',
          'for (const t of targets) {',
          '  const dis = ring >= 5 && layers >= 10 ? 1 : 0',
          '  const sv = save(t, "体质", { dis: dis })',
          '  damage(t, p, { type: "幽灵", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "灼伤", ring >= 4 ? 5 : 3)',
          '    if (ring >= 2) status(t, "恍惚", 2)',
          '  }',
          '}',
          'if (mod > 0) hint("群魔乱舞：目标负面累积状态 " + layers + " 层 → 伤害修正 +" + mod + "。")'
        ].join('\n')
      }
    ]
  },

  // 羽栖
  {
    schema: IR_SCHEMA,
    id: 'official.yu-qi',
    name: '羽栖',
    description:
      '1 环 115→200 飞行治疗（自身）：降落休息治疗；直到下回合开始失去飞行、视为站立地面；2 环可额外附赠动作结束回合（修正 +1）；3/6 环低于基准能力向基准 +10/+20；4 环可维持状态（每环 15 PP 再治疗）；5 环可不降落（修正 -2 且仅治疗）；6 环下回合 +1 倍移动力、敏捷豁免优势。',
    meta: { ring: 1, power: 115, elemType: '飞行', costPP: 30 },
    params: [
      { key: '不降落', label: '5 环：不降落使用（治疗修正 -2，不触发其他效果）', type: 'bool', default: false },
      { key: '附赠结束回合', label: '2 环：额外消耗 1 附赠动作并在治疗后结束本回合（治疗修正 +1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 115, 130, 155, 175, 190, 200][ring] ?? 115',
          'if (ring >= 5 && 不降落) {',
          '  heal(caster, p, { modifier: -2 })',
          '  hint("羽栖（5 环不降落）：仅治疗（修正 -2），不触发失去飞行等效果。")',
          '} else {',
          '  let mod = 0',
          '  if (ring >= 2 && 附赠结束回合) { mod = 1; resource(caster, "bonusAction", -1) }',
          '  heal(caster, p, { modifier: mod })',
          '  if (ring >= 3) {',
          '    const step = ring >= 6 ? 20 : 10',
          '    for (const st of ["物攻", "物防", "特攻", "特防", "速度"]) {',
          '      const cur = levelOf(caster, st)',
          '      const base = levelBaseOf(caster, st)',
          '      if (cur < base) levelMod(caster, st, Math.min(step, base - cur))',
          '    }',
          '  }',
          '  if (ring >= 6) hint("羽栖（6 环）：下回合开始额外获得 1 倍移动力，且至下下回合开始敏捷豁免优势。")',
          '  if (ring >= 2 && 附赠结束回合) hint("羽栖（2 环）：已消耗 1 附赠动作，治疗后立即结束你的回合。")',
          '  hint("羽栖：治疗 " + p + " 威力；直到你下回合开始视为站立在地面，失去飞行能力与飞行属性抗性/易伤。4 环可维持状态（每回合 15 PP 再治疗，不能主动移动）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 羽毛舞
  {
    schema: IR_SCHEMA,
    id: 'official.yu-mao-wu',
    name: '羽毛舞',
    description:
      '1 环（每短休 1 次，2 环 2 次、4 环 3 次）1 动作 + 1m 移动力（12m）：指定点半径 2m（3 环 3m）力量豁免失败物攻 -35（5 环 -45）；6 环失败另粘附羽毛 1 分钟（移动力 -4m、隐身也被揭露，可动作力量豁免或协助解除）。剧情：表演检定优势。',
    meta: { ring: 1, power: 0, elemType: '飞行', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    statuses: [
      { name: '羽毛粘附', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -4 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "mov", -1)',
          'const down = ring >= 5 ? -45 : -35',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "力量").ok) {',
          '    attrMod(t, "物攻", down)',
          '    if (ring >= 6) status(t, "羽毛粘附", 10)',
          '  }',
          '}',
          'hint("羽毛舞：12m 内指定点半径 " + (ring >= 3 ? 3 : 2) + "m 内所有目标（请选中）；力量豁免失败物攻 " + down + (ring >= 6 ? "，并粘附羽毛 1 分钟（移动力 -4m、隐身被揭露；动作力量豁免/协助解除）。" : "。") + "剧情效果：舞蹈可使表演检定获得优势。")'
        ].join('\n')
      }
    ]
  },

  // 耕地
  {
    schema: IR_SCHEMA,
    id: 'official.geng-di',
    name: '耕地',
    description:
      '3 环 1 动作：自身周围 30m（迷宫房间整间）内所有背景/普通场地状态与屏障分别进行施法属性对抗（无施术者 DC 10），成功清除；环境因素由 DM 裁定；每升 1 环检定 +2。',
    meta: { ring: 3, power: 0, elemType: '地面', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("耕地：30m 内所有背景/普通场地状态与屏障（含友方）分别进行施法属性对抗（无施术者 DC 10），成功清除；当前环位 " + ring + " 检定 +" + (Math.max(0, ring - 3) * 2) + "；环境/地理因素由 DM 裁定（请手动移除对应场地/屏障）。")'
        ].join('\n')
      }
    ]
  },

  // 聚焦射线
  {
    schema: IR_SCHEMA,
    id: 'official.ju-jiao-she-xian',
    name: '聚焦射线',
    description:
      '1 环 80→140 火特殊（12m 受威胁）：2 环体质豁免失败 3 层炎热；3 环可专注至多 10 回合，对同一目标第二次起修正 +1（上限 +2，6 环 +4），可用攻击动作；4/6 环失败另 3/5 层灼伤；5 环可耗 6m 移动力（敏捷豁免劣势至下回合）使本回合攻击优势且目标豁免劣势。',
    meta: { ring: 1, power: 80, elemType: '火', psType: '特殊', costPP: 30 },
    params: [
      { key: '专注回合数', label: '3 环：对同一目标已连续命中的次数（每次修正 +1，上限 +2，6 环 +4）', type: 'number', default: 0 },
      { key: '优势消耗', label: '5 环：消耗 6m 移动力并使自身敏捷豁免劣势至下回合，本回合本招式攻击优势、目标豁免劣势', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const cnt = Math.max(0, Math.floor(Number(专注回合数) || 0))',
          'const mod = ring >= 3 ? Math.min(ring >= 6 ? 4 : 2, cnt) : 0',
          'const advOn = ring >= 5 && 优势消耗',
          'if (advOn) { resource(caster, "mov", -6); hint("聚焦射线（5 环）：已消耗 6m 移动力，本回合本招式攻击优势、目标豁免劣势；直到下回合开始你的敏捷豁免劣势。") }',
          'for (const t of targets) {',
          '  const sv = save(t, "体质", { dis: advOn ? 1 : 0 })',
          '  damage(t, p, { type: "火", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (ring >= 2 && !sv.ok) {',
          '    status(t, "炎热", 3)',
          '    if (ring >= 4) status(t, "灼伤", ring >= 6 ? 5 : 3)',
          '  }',
          '}',
          'if (ring >= 3 && cnt > 0) hint("聚焦射线：连续聚焦修正 +" + mod + "（3 环上限 +2，6 环 +4）。")'
        ].join('\n')
      }
    ]
  },

  // 胃液
  {
    schema: IR_SCHEMA,
    id: 'official.wei-ye',
    name: '胃液',
    description:
      '4 环 1 动作（12m 目标点半径 1.5m，5 环 3m）：敏捷豁免失败（6 环劣势）进入「胃液」1 分钟：腐蚀不自然减少，每回合开始受 70→85 威力酸物理穿刺伤害（用特攻）并 +6 层腐蚀（6 环 +8 腐蚀 +8 溶解），魅力检定/豁免劣势且无法用反应；每回合开始受伤后可再敏捷豁免移除；入净水或被 ≥本环位水属性攻击移除。',
    meta: { ring: 4, power: 70, elemType: '酸', psType: '物理', costPP: 120 },
    params: [],
    vars: [],
    statuses: [
      { name: '胃液', accumulate: false, stack: 10, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilityCheckMdf: { 魅力: -1 }, abilitySaveMdf: { 魅力: -1 } }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (!save(t, "敏捷", { dis: ring >= 6 ? 1 : 0 }).ok) status(t, "胃液", 10)',
          '}',
          'hint("胃液：半径 " + (ring >= 5 ? 3 : 1.5) + "m 内所有目标（请选中）；每回合开始受酸物理穿刺伤害并 +6 层腐蚀（6 环 8 层腐蚀 +8 溶解）；入净水或受 ≥" + ring + " 环水属性攻击移除（请手动处理）。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.hasStatus("胃液")) {',
          '  const p = [0, 0, 0, 0, 70, 80, 85][ring] ?? 70',
          '  damage(target, p, { type: "酸", aspect: "穿刺", attack: "特攻", noAttackRoll: true, upcastBonus: false })',
          '  status(target, "腐蚀", ring >= 6 ? 8 : 6)',
          '  if (ring >= 6) status(target, "溶解", 8)',
          '  if (save(target, "敏捷", { dis: ring >= 6 ? 1 : 0 }).ok) removeStatus(target, "胃液")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 背水一战
  {
    schema: IR_SCHEMA,
    id: 'official.bei-shui-yi-zhan',
    name: '背水一战',
    description:
      '1 环（每短休 1 次，2 环 2 次、4 环 3 次）：1 动作 + 4m 移动力，物攻/特攻/物防/特防 +35（3 环 +45）持续 1 分钟：期间移动消耗 +1 倍且不能疾走/回避/撤离（5 环恢复动作，6 环移动不再额外耗）；6 环可选 1 分钟内双方攻击互有优势。',
    meta: { ring: 1, power: 0, elemType: '格斗', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [
      { key: '鲁莽战意', label: '6 环：1 分钟内你的攻击有优势，敌人对你的攻击也有优势', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '背水一战', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "mov", -4)',
          'const up = ring >= 3 ? 45 : 35',
          'attrMod(caster, "物攻", up)',
          'attrMod(caster, "特攻", up)',
          'attrMod(caster, "物防", up)',
          'attrMod(caster, "特防", up)',
          'status(caster, "背水一战", 10)',
          'hint("背水一战：物攻/特攻/物防/特防 +" + up + " 持续 1 分钟；移动消耗 +1 倍且不能疾走/回避/撤离" + (ring >= 5 ? "（5 环已恢复疾走/回避/撤离）" : "") + (ring >= 6 ? "；6 环移动不再额外耗" : "") + "。")',
          'if (ring >= 6 && 鲁莽战意) hint("背水一战（6 环）：1 分钟内你的攻击具有优势，敌人对你的攻击也具有优势。")'
        ].join('\n')
      }
    ]
  },

  // 胜利之舞
  {
    schema: IR_SCHEMA,
    id: 'official.sheng-li-zhi-wu',
    name: '胜利之舞',
    description:
      '2 环（每短休 1 次，4 环 2 次）1 动作 + 1m 移动力：物攻/物防 +35（6 环 +45），1 分钟内移动力 +2m（6 环 +4m）；3 环期间可附赠撤离；5 环可专注 10 回合（回避 +5、敏捷检定/豁免优势；倒地/束缚/擒抱解除）；6 环下一次攻击优势、专注期间攻击优势、可耗 4m 移动力免疫一次倒地/束缚。',
    meta: { ring: 2, power: 0, elemType: '格斗', costPP: 60, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [
      { key: '保持专注', label: '5 环：对招式保持专注至多 10 回合（回避 +5，敏捷检定/豁免优势）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '胜利之舞·加速2', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 2 },
      { name: '胜利之舞·加速4', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 },
      { name: '胜利之舞·专注', accumulate: false, stack: 10, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -5, abilitySaveMdf: { 敏捷: 1 }, abilityCheckMdf: { 敏捷: 1 } }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "mov", -1)',
          'const up = ring >= 6 ? 45 : 35',
          'attrMod(caster, "物攻", up)',
          'attrMod(caster, "物防", up)',
          'status(caster, ring >= 6 ? "胜利之舞·加速4" : "胜利之舞·加速2", 10)',
          'if (ring >= 5 && 保持专注) {',
          '  concentrate(caster)',
          '  status(caster, "胜利之舞·专注", 10)',
          '}',
          'if (ring >= 6) nextAttackMod(caster, { adv: 1, uses: 1 })',
          'hint("胜利之舞：物攻/物防 +" + up + "，1 分钟内移动力 +" + (ring >= 6 ? 4 : 2) + "m；3 环期间可附赠撤离；6 环下一次攻击优势（至下下回合开始）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  removeStatus(caster, "胜利之舞·专注")',
          '  hint("胜利之舞专注结束：回避与敏捷优势移除。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 能量涌动
  {
    schema: IR_SCHEMA,
    id: 'official.neng-liang-yong-dong',
    name: '能量涌动',
    description:
      '3 环（每短休 1 次，5 环 2 次）：自身与 3m（4 环 6m）内友方特攻 +35（6 环 +55）；也可仅强化一名友方（可为自身）特攻 +45（6 环 +65）。',
    meta: { ring: 3, power: 0, elemType: '力场', costPP: 90, maxCharge: 1, maxChargeByRing: { 5: 2 }, chargeAt: '每短休' },
    params: [
      { key: '单体目标', label: '仅强化一名友方（可为自身），特攻 +45（6 环 +65）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (单体目标) {',
          '  const t = targets.length > 0 ? targets[0] : caster',
          '  const amt = ring >= 6 ? 65 : 45',
          '  attrMod(t, "特攻", amt)',
          '  hint("能量涌动：仅强化 " + t.name + "，特攻 +" + amt + "。")',
          '} else {',
          '  const amt = ring >= 6 ? 55 : 35',
          '  attrMod(caster, "特攻", amt)',
          '  for (const t of targets) {',
          '    if (t.code !== caster.code && isAlly(caster, t)) attrMod(t, "特攻", amt)',
          '  }',
          '  hint("能量涌动：你与 " + (ring >= 4 ? 6 : 3) + "m 内所有友方特攻 +" + amt + "（请选中范围内友方）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 能量球
  {
    schema: IR_SCHEMA,
    id: 'official.neng-liang-qiu',
    name: '能量球',
    description:
      '1 环 80→140 草特殊（12m 受威胁）：HP >75% 时修正 +0.5（6 环未损血 +1.5 共 +2）；3/6 环魅力失败特防 -20/-30；4 环可用攻击动作；5 环 HP >75% 时目标魅力豁免劣势；6 环未损血时目标魅力豁免自动失败。',
    meta: { ring: 1, power: 80, elemType: '草', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const ratio = caster.hp / Math.max(1, caster.maxHP)',
          'const high = ratio > 0.75',
          'const full = caster.hp >= caster.maxHP',
          'for (const t of targets) {',
          '  let mod = 0',
          '  if (ring >= 2 && high) mod += 0.5',
          '  if (ring >= 6 && full) mod += 1.5',
          '  const autoFail = ring >= 6 && full',
          '  const dis = ring >= 5 && high ? 1 : 0',
          '  const r = damage(t, p, { type: "草", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 3) {',
          '    if (autoFail || !save(t, "魅力", { dis: dis }).ok) attrMod(t, "特防", ring >= 6 ? -30 : -20)',
          '  }',
          '}',
          'if (ring >= 4) hint("能量球：4 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 能量蓄积
  {
    schema: IR_SCHEMA,
    id: 'official.neng-liang-xu-ji',
    name: '能量蓄积',
    description:
      '2 环 1 动作专注至多 1 分钟：获得物防/特防 +25 与 1 层「储存的能量」（最多 3 层）；专注期间获得喷出/吞下动作（每层 50 威力，3/4/5/6 环 70/80/90/100）；第 2 回合起可附赠动作再蓄积；专注超时/打断时自动喷出；4 环专注豁免优势；6 环力量/体质豁免 +1 优势。',
    meta: { ring: 2, power: 0, elemType: '一般', costPP: 60 },
    params: [],
    vars: [],
    statuses: [
      { name: '储存的能量', accumulate: false, stack: 3, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'attrMod(caster, "物防", 25)',
          'attrMod(caster, "特防", 25)',
          'status(caster, "储存的能量", 1)',
          'const per = [0, 0, 50, 70, 80, 90, 100][ring] ?? 50',
          'hint("能量蓄积：专注至多 1 分钟；物防/特防 +25，获得 1 层「储存的能量」（最多 3 层，当前 " + caster.status("储存的能量") + "）；每层对应喷出/吞下 " + per + " 威力；第 2 回合起可附赠动作再蓄积；专注超时/打断自动喷出；4 环专注豁免优势，6 环力量/体质豁免 +1 优势。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  const layers = caster.status("储存的能量")',
          '  hint("能量蓄积专注结束：自动对当前朝向使用喷出（" + layers + " 层）。")',
          '  removeStatus(caster, "储存的能量")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 腐汁泽
  {
    schema: IR_SCHEMA,
    id: 'official.fu-zhi-ze',
    name: '腐汁泽',
    description:
      '3 环（每短休 1 次，6 环改 5 回合冷却）150→190 酸特殊（12m 目标点半径 3m，5 环 4m）：敏捷豁免失败受伤 +3 溶解，成功 -2 无溶解；4 环产生 5 回合酸雾区域（回合开始/进入受 50 酸特殊状态伤害，体质失败 +3 溶解）；6 环区域内溶解/腐蚀不自然减少，每次酸伤 +1 溶解。',
    meta: { ring: 3, power: 150, elemType: '酸', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 150, 165, 180, 190][ring] ?? 150',
          'const rad = ring >= 5 ? 4 : 3',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "酸", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(t, "溶解", 3)',
          '}',
          'if (ring >= 4) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "酸雾区域", radius: rad, center: centerPt, rounds: 5, maxPerOwner: 1 })',
          '  hint("酸雾区域（半径 " + rad + "m，5 回合）：回合开始/首次进入受 50 酸特殊状态伤害，体质失败 +3 溶解（已挂载回合开始结算）。" + (ring >= 6 ? "6 环：区域内溶解/腐蚀不自然减少，每次受酸属性伤害 +1 溶解。" : ""))',
          '}',
          'if (ring >= 6) { setCooldown(caster, moveName, 5); hint("腐汁泽（6 环）：改为 5 回合冷却。") }'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "酸雾区域")) {',
          '  damage(target, 50, { type: "酸", noAttackRoll: true, upcastBonus: false })',
          '  if (!save(target, "体质").ok) status(target, "溶解", 3)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 腐蚀之刃
  {
    schema: IR_SCHEMA,
    id: 'official.fu-shi-zhi-ren',
    name: '腐蚀之刃',
    description:
      '1 环 75→130 酸物理挥砍（触及，攻击优势）：3 环体质豁免失败 3 层腐蚀；4 环对腐蚀目标额外优势；5 环暴击攻击掷骰 +5；6 环按目标每 10 层腐蚀暴击阈值 -1（最多 -2）；2 环起预备获得同环位普通攻击（6 环命中直接 +1 腐蚀）。',
    meta: { ring: 1, power: 75, elemType: '酸', psType: '物理', costPP: 30 },
    params: [
      { key: '目标腐蚀', label: '4 环：目标已被本招式附加腐蚀（额外 +1 优势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 85, 100, 110, 120, 130][ring] ?? 75',
          'for (const t of targets) {',
          '  const opts = { type: "酸", aspect: "挥砍", adv: 1 + (ring >= 4 && 目标腐蚀 ? 1 : 0), upcastBonus: false }',
          '  if (ring >= 5) opts.critRollBonus = 5',
          '  if (ring >= 6) opts.critThreshold = 20 - Math.min(2, Math.floor(t.status("腐蚀") / 10))',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && ring >= 3) {',
          '    if (!save(t, "体质").ok) status(t, "腐蚀", 3)',
          '  }',
          '}',
          'if (ring >= 2) hint("腐蚀之刃：预备 2 环及以上自动获得同环位「腐蚀之刃：普通攻击」（解除预备移除；6 环普通攻击命中直接 +1 腐蚀；请手动管理）。")'
        ].join('\n')
      }
    ]
  }
]
