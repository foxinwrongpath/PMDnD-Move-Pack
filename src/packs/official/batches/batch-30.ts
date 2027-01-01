/**
 * 批次 30（20 招）：摇晃舞 / 撕裂爪 / 放电 / 斗气战魂 / 断尾 / 断崖之剑 / 新月祈祷 / 新月舞 /
 * 新月舞：传奇动作 / 旋风涡流 / 无极光束 / 无理取闹 / 时光咆哮 / 时间凝滞 / 星碎 / 晶光星群 /
 * 晶光转转 / 暗冥强击 / 暗影之魂 / 暗影拳。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_30: MoveProgram[] = [
  // 摇晃舞
  {
    schema: IR_SCHEMA,
    id: 'official.yao-huang-wu',
    name: '摇晃舞',
    description:
      '3 环：1 动作 + 1m 移动力，自身 12m 内所有能看见你的目标智力豁免失败进入混乱 1 回合，成功获得 5 层困惑；若你拥有 ≥10 层困惑，目标豁免劣势且混乱 2 回合；若你处于混乱，目标豁免 -2 劣势且混乱 3 回合。可在使用前主动获得至多 5 层（6 环 10 层）困惑；6 环被混乱的目标临时获得 3 环摇晃舞使用能力。剧情：表演检定优势。',
    meta: { ring: 3, power: 0, elemType: '一般', costPP: 90 },
    params: [
      { key: '预先困惑', label: '使用前主动获得困惑层数（3 环至多 5，6 环至多 10；0=不获得）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "mov", -1)',
          'const maxPre = ring >= 6 ? 10 : 5',
          'const pre = Math.min(maxPre, Math.max(0, Math.floor(Number(预先困惑) || 0)))',
          'if (pre > 0) {',
          '  status(caster, "困惑", pre)',
          '  hint("摇晃舞：使用前主动获得 " + pre + " 层困惑（无视负面状态抗性；若因此转化为混乱则自动成功，本招式仍可正常使出）。")',
          '}',
          'const confused = caster.hasStatus("混乱")',
          'const highConf = caster.status("困惑") >= 10',
          'const dis = confused ? 2 : highConf ? 1 : 0',
          'const dur = confused ? 3 : highConf ? 2 : 1',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (!save(t, "智力", { dis: dis }).ok) {',
          '    status(t, "混乱", dur)',
          '    if (ring >= 6) hint(t.name + "：混乱期间临时获得 3 环「摇晃舞」使用能力。")',
          '  } else {',
          '    status(t, "困惑", 5)',
          '  }',
          '}',
          'hint("摇晃舞：自身 12m 范围内所有能看见你的目标（请选中）；当前自身混乱=" + (confused ? "是" : "否") + "、困惑 " + caster.status("困惑") + " 层 → 目标豁免劣势 " + dis + "，混乱持续 " + dur + " 回合。剧情效果：表演检定时使用可无害化并使表演检定获得优势（请手动记录）。")'
        ].join('\n')
      }
    ]
  },

  // 撕裂爪
  {
    schema: IR_SCHEMA,
    id: 'official.si-lie-zhua',
    name: '撕裂爪',
    description:
      '3 环 100 一般物理挥砍（触及，视为徒手攻击，每回合一次）：体质豁免失败 4 层流血（上限 10 层）；当同一动作中多个攻击动作使出不小于 3 环的宝可梦招式时，可用同环位本招式（高于 3 环临时升环）替代其中一次且不额外消耗 PP。',
    meta: { ring: 3, power: 100, elemType: '一般', psType: '物理', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const r = damage(t, 100, { type: "一般", aspect: "挥砍", upcastBonus: false })',
          '  if (r.hit && !save(t, "体质").ok) {',
          '    const cur = t.status("流血")',
          '    const add = cur >= 10 ? 0 : Math.min(10 - cur, 4)',
          '    if (add > 0) status(t, "流血", add)',
          '  }',
          '}',
          'hint("撕裂爪：每回合一次，视为徒手近战攻击；同一动作中多个攻击动作使出 ≥3 环宝可梦招式时，可用同环位本招式替代其中一次且不额外消耗 PP（高于 3 环按临时升环处理）。")'
        ].join('\n')
      }
    ]
  },

  // 放电
  {
    schema: IR_SCHEMA,
    id: 'official.fang-dian',
    name: '放电',
    description:
      '3 环 115→150 电特殊（自身周围 3m，6 环 6m）：敏捷豁免失败受伤并 3 层麻痹（5 环 5 层），成功 -2 且无麻痹；若电属性一致加成 ≥30 可选择猛烈放电（攻击优势、命中减值无效、目标豁免劣势、麻痹层数翻倍，但失去全部电属性一致加成 1 分钟，4 环 3 回合）；4 环可不伤友方；6 环可生成 5 层电气场地 2 回合，或消耗脚下 ≥5 层电气场地避免失去 STAB。',
    meta: { ring: 3, power: 115, elemType: '电', psType: '特殊', costPP: 90 },
    params: [
      { key: '猛烈放电', label: '电 STAB≥30 时选择猛烈放电（攻击优势、命中减值无效、目标豁免劣势、麻痹翻倍，失去电 STAB）', type: 'bool', default: false },
      { key: '不伤友方', label: '4 环：范围内友方不受影响', type: 'bool', default: false },
      { key: '生成电气场地', label: '6 环：脚下没有电气场地时生成 5 层电气场地（2 回合）', type: 'bool', default: false },
      { key: '消耗电气场地', label: '6 环：消耗脚下 ≥5 层电气场地以免失去电 STAB', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'const fierce = ring >= 3 && 猛烈放电',
          'const field = Number(env.get("电气场地")) || 0',
          'const consumed = ring >= 6 && 消耗电气场地 && field >= 5',
          'for (const t of targets) {',
          '  if (ring >= 4 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  const sv = save(t, "敏捷", { dis: fierce ? 1 : 0 })',
          '  damage(t, p, { type: "电", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    const base = ring >= 5 ? 5 : 3',
          '    status(t, "麻痹", fierce ? base * 2 : base)',
          '  }',
          '}',
          'if (ring >= 6 && 生成电气场地 && field < 5) {',
          '  env.set("电气场地", 5)',
          '  remind("电气场地（5 层）", "由放电生成，持续 2 回合。", { turns: 2, unit: "round" })',
          '}',
          'if (fierce) {',
          '  if (consumed) {',
          '    env.add("电气场地", -5)',
          '    hint("放电（猛烈）：已消耗脚下 5 层电气场地，本次不失去电属性一致加成（若场地非你所创，需先通过覆盖对抗检定，请手动确认）。")',
          '  } else {',
          '    stabMod(caster, "电", -30)',
          '    remind("放电·电 STAB 恢复", "失去的电属性一致加成（按 -30 计，若实际更高请手动调整）持续 " + (ring >= 4 ? "3 回合" : "1 分钟") + "；使用升至本招式环位的充电可提前恢复。", { turns: ring >= 4 ? 3 : 10, unit: "round" })',
          '    hint("放电（猛烈）：失去全部电属性一致加成（已扣 -30，可按实际值调整）；攻击优势与命中减值无效近似为自动命中/无减值，目标豁免已按劣势处理。")',
          '  }',
          '  hint("放电（猛烈）：需电属性一致加成 ≥30；攻击获得优势且命中减值无效，基础麻痹层数翻倍。")',
          '}',
          'hint("放电：自身周围 " + (ring >= 6 ? 6 : 3) + "m 内所有目标（请选中，4 环起可排除友方）。")'
        ].join('\n')
      }
    ]
  },

  // 斗气战魂
  {
    schema: IR_SCHEMA,
    id: 'official.dou-qi-zhan-hun',
    name: '斗气战魂',
    description:
      '3 环（每短休 1 次，5 环 2 次）：自身与 3m（4 环 6m）内友方物攻 +35（6 环 +55）；也可选择仅强化范围内一名友方（可为自身），物攻 +45（6 环 +65）。',
    meta: { ring: 3, power: 0, elemType: '格斗', costPP: 90, maxCharge: 1, maxChargeByRing: { 5: 2 }, chargeAt: '每短休' },
    params: [
      { key: '单体目标', label: '仅强化一名友方目标（可为自身），物攻 +45（6 环 +65）', type: 'bool', default: false }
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
          '  attrMod(t, "物攻", amt)',
          '  hint("斗气战魂：仅强化 " + t.name + "，物攻 +" + amt + "。")',
          '} else {',
          '  const amt = ring >= 6 ? 55 : 35',
          '  attrMod(caster, "物攻", amt)',
          '  for (const t of targets) {',
          '    if (t.code !== caster.code && isAlly(caster, t)) attrMod(t, "物攻", amt)',
          '  }',
          '  hint("斗气战魂：你与范围内 " + (ring >= 4 ? 6 : 3) + "m 所有友方物攻 +" + amt + "（请选中范围内友方）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 断尾
  {
    schema: IR_SCHEMA,
    id: 'official.duan-wei',
    name: '断尾',
    description:
      '2 环（每短休 1 次）：1 动作或即将受击时 1 反应，消耗 25% 最大 HP 制造持续 10 回合的尾巴替身（HP=25% 最大 HP，PP=0，跟随你移动并模仿动作；敌人以 d20≥11 才命中你本体，否则击中替身）。4 环可用附赠动作移动替身并共享其感官、可转移给友方；6 环替身可接受治疗（修正 -6）且不再因距离或无所依附而消失。',
    meta: { ring: 2, power: 0, elemType: '一般', costPP: 60, maxCharge: 1, chargeAt: '每短休' },
    params: [
      { key: '反应施放', label: '即将受到攻击时使用 1 个反应施放', type: 'bool', default: false }
    ],
    vars: [
      { key: '断尾替身HP', label: '尾巴替身当前 HP', scope: 'caster', initial: 0, min: 0, max: 9999, lifetime: 'encounter' }
    ],
    statuses: [
      { name: '断尾', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const cost = Math.max(1, Math.floor(caster.maxHP * 0.25))',
          'resource(caster, "hp", -cost)',
          'vars.断尾替身HP = cost',
          'status(caster, "断尾", 10)',
          'hint("断尾：消耗 " + cost + " HP（最大 HP 25%），制造持续 10 回合的尾巴替身（HP=" + cost + "，PP=0）；敌人瞄准你时投 d20，结果 ≥11 才命中你，否则击中替身（请手动选择目标并扣替身 HP）。替身同步你的战斗数据，不提供受威胁、不主动攻击、不受心智效应影响，无法恢复 HP/PP。")',
          'if (ring >= 4) hint("断尾（4 环）：可用 1 附赠动作移动替身至多其移动力距离；可获得替身周围感官；替身可转移给相邻友方（无友方依附则消失）。")',
          'if (ring >= 6) hint("断尾（6 环）：替身可回复 HP 但治疗修正 -6；距离超过 1.5m 或无所依附也不会消失，经过/友方进入其空间可重新依附。")',
          'if (反应施放) hint("断尾：已按 1 个反应施放。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (target.code === caster.code && caster.hasStatus("断尾")) {',
          '  const hp = Number(vars.断尾替身HP) || 0',
          '  if (hp > 0) hint("断尾：本次攻击需 d20 ≥ 11 才命中你本体，否则击中尾巴替身（当前替身 HP " + hp + "，请手动结算）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 断崖之剑
  {
    schema: IR_SCHEMA,
    id: 'official.duan-ya-zhi-jian',
    name: '断崖之剑',
    description:
      '2 环 90→150 地面物理穿刺（12m 指定点周围 3m，6 环 3m 半径 20m 高）：敏捷豁免失败受伤、成功 -2；无视飞行/飘浮带来的地面抗性（6 环反转为飞行 +2、飘浮每特性 +1）；3 环体质失败 3 层干燥；4 环体质失败共 5 层干燥/灼伤可自由分配；5 环体质失败另 +3 层流血（上限 10）；6 环可用攻击动作。',
    meta: { ring: 2, power: 90, elemType: '地面', psType: '物理', costPP: 60 },
    params: [
      { key: '干燥分配', label: '4 环：体质豁免失败时 5 层中分配给干燥的层数（其余为灼伤，0–5）', type: 'number', default: 5 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  let mod = sv.ok ? -2 : 0',
          '  if (ring >= 6) {',
          '    if (t.hasType("飞行")) mod += 2',
          '    hint(t.name + "：6 环反转地面抗性——飞行属性地面伤害修正 +2；每个飘浮特性地面伤害修正 +1（请手动核对特性）。")',
          '  }',
          '  damage(t, p, { type: "地面", aspect: "穿刺", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    if (ring >= 3) {',
          '      if (!save(t, "体质").ok) {',
          '        if (ring >= 4) {',
          '          const dryN = Math.min(5, Math.max(0, Math.floor(Number(干燥分配) || 0)))',
          '          const burnN = 5 - dryN',
          '          if (dryN > 0) status(t, "干燥", dryN)',
          '          if (burnN > 0) status(t, "灼伤", burnN)',
          '        } else status(t, "干燥", 3)',
          '        if (ring >= 5) {',
          '          const cur = t.status("流血")',
          '          const add = cur >= 10 ? 0 : Math.min(10 - cur, 3)',
          '          if (add > 0) status(t, "流血", add)',
          '        }',
          '      }',
          '    }',
          '  }',
          '}',
          'if (ring >= 6) hint("断崖之剑（6 环）：作用范围为 12m 内指定点半径 3m、高 20m 内所有生物；可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 新月祈祷
  {
    schema: IR_SCHEMA,
    id: 'official.xin-yue-qi-dao',
    name: '新月祈祷',
    description:
      '1 环 20（3 环 35，5/6 环沿用 40）超能力治疗：3m（2 环 6m、4 环 12m）内选一名目标治疗，并驱散次级复原术范围内累积状态共 2 层，重复 4 次（可选自己、可重复选目标）；3 环精神场地 ≥5 层时修正 +1；5 环改为高等复原术范围驱散共 3 层；6 环可额外选 1 目标（治疗修正 -2），每短休 2 次可赐「新月祈祷」状态（下次豁免优势、下次受击攻击掷骰劣势，不叠加），每长休 1 次可仪式施放。',
    meta: { ring: 1, power: 20, elemType: '超能力', costPP: 30 },
    params: [
      { key: '新月赐福', label: '6 环：使受术者获得「新月祈祷」状态（下次豁免优势、下次受击攻击劣势，不叠加）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '新月祈祷', accumulate: false, stack: 1, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 } }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 20, 25, 35, 40, 40, 40][ring] ?? 20',
          'const mod = ring >= 3 && (Number(env.get("精神场地")) || 0) >= 5 ? 1 : 0',
          'const pool = targets.length > 0 ? targets : [caster]',
          'for (let i = 0; i < 4; i++) {',
          '  let idx = i',
          '  if (idx >= pool.length) idx -= pool.length',
          '  if (idx >= pool.length) idx -= pool.length',
          '  if (idx >= pool.length) idx -= pool.length',
          '  const t = pool[idx]',
          '  heal(t, p, { modifier: mod })',
          '  if (ring >= 6 && 新月赐福) status(t, "新月祈祷", 1)',
          '}',
          'hint("新月祈祷：4 次治疗，每次威力 " + p + (mod > 0 ? "（精神场地 ≥5 层 → 修正 +1）" : "") + "，并驱散" + (ring >= 5 ? "高等复原术" : "次级复原术") + "范围内累积状态共 " + (ring >= 5 ? 3 : 2) + " 层（请手动选择驱散的状态）；范围 " + (ring >= 4 ? 12 : ring >= 2 ? 6 : 3) + "m。")',
          'if (ring >= 6) hint("新月祈祷（6 环）：可额外选择 1 个范围为施法对象（该目标治疗修正 -2）；每短休 2 次可为所有受术者附加「新月祈祷」状态（下次豁免优势、下次受击时攻击方攻击掷骰劣势，不叠加，持续至下次长休）；每长休 1 次可用仪式施放。")'
        ].join('\n')
      }
    ]
  },

  // 新月舞
  {
    schema: IR_SCHEMA,
    id: 'official.xin-yue-wu',
    name: '新月舞',
    description:
      '2 环 90→150 超能力治疗：1 动作 + 3m 移动力，自身 3m 内所有友方（不含自己）将次级复原术范围对应持续状态变为 15 层累积状态，然后驱散该范围累积状态各 5 层；治疗 90→150，溢出转护盾；使用后自身陷入无法被驱散的 2 回合昏迷。3 环受治疗者获 5 层祝福；4 环每短休一次可选隐形术（无专注 10 回合）；5 环改为高等复原术范围；6 环额外使一项低于基准的弱化恢复 30，可选高等隐形术。',
    meta: { ring: 2, power: 90, elemType: '超能力', costPP: 60 },
    params: [
      { key: '隐形选择', label: '4 环/6 环：受治疗目标选择获得隐形（无专注 10 回合；6 环高等隐形）', type: 'bool', default: false },
      { key: '恢复能力', label: '6 环：选择恢复的能力项（物攻/物防/特攻/特防）', type: 'string', default: '物攻' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'resource(caster, "mov", -3)',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  heal(t, p, {})',
          '  if (ring >= 3) status(t, "祝福", 5)',
          '  if (ring >= 4 && 隐形选择) {',
          '    status(t, "隐形", 10)',
          '    hint(t.name + "：获得" + (ring >= 6 ? "高等隐形术" : "隐形术") + "效果（无需专注，持续至多 10 回合）。")',
          '  }',
          '  if (ring >= 6) {',
          '    const st = String(恢复能力 || "物攻")',
          '    const cur = levelOf(t, st)',
          '    const base = levelBaseOf(t, st)',
          '    if (cur < base) levelMod(t, st, Math.min(30, base - cur))',
          '  }',
          '}',
          'status(caster, "昏迷", 2)',
          'hint("新月舞：消耗 1 动作 + 3m 移动力；3m 内所有友方（不含自己）治疗 " + p + " 威力（溢出转为护盾，请手动结算）；" + (ring >= 5 ? "高等复原术" : "次级复原术") + "范围内持续状态先转为对应 15 层累积状态、再各驱散 5 层（请手动处理）。你陷入无法被驱散的 2 回合昏迷。")'
        ].join('\n')
      }
    ]
  },

  // 新月舞：传奇动作
  {
    schema: IR_SCHEMA,
    id: 'official.xin-yue-wu-chuan-qi-dong-zuo',
    name: '新月舞：传奇动作',
    description:
      '10 环：1 动作 + 3m 移动力，自身 1km 内友方（不含自己）驱散自然环境或不高于 9 环法术施加的负面状态；10 环以上来源逐个 DC 25+2×环位 感知检定驱散；治疗 225 威力（溢出转护盾），接下来 1 分钟所有豁免自动成功；获得高等隐形与 100 层「快速回复」（每层回合开始回复 1 HP，持续 1 分钟）；1km 内敌方感知豁免失败陷入 24 小时不可驱散睡眠，成功则 1 分钟睡眠；每次使用获得 1 层不可驱散力竭（长休 -1）。',
    meta: { ring: 10, power: 225, elemType: '超能力', costPP: 300 },
    params: [],
    vars: [],
    statuses: [
      { name: '快速回复', accumulate: true, stack: 100, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 },
      { name: '力竭', accumulate: false, stack: 1, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "mov", -3)',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (isAlly(caster, t)) {',
          '    heal(t, 225, {})',
          '    status(t, "快速回复", 100)',
          '    status(t, "隐形", 10)',
          '    hint(t.name + "：驱散友方 1km 内负面状态（自然环境或 ≤9 环来源直接驱散；≥10 环来源需逐个 DC 25+2×环位 感知检定，请手动处理）；治疗 225 威力（溢出转护盾），接下来 1 分钟所有豁免自动成功；获得高等隐形术与 100 层「快速回复」（每层回合开始回复 1 HP，持续 1 分钟）。")',
          '  } else {',
          '    if (!save(t, "感知").ok) status(t, "睡眠", 100)',
          '    else status(t, "睡眠", 10)',
          '    hint(t.name + "：敌方 1km 内——感知豁免失败陷入 24 小时不可驱散睡眠；成功则 1 分钟睡眠（请手动管理不可驱散与时长）。")',
          '  }',
          '}',
          'status(caster, "力竭", 1)',
          'hint("新月舞：传奇动作——范围 1km 内友方与敌方（请选中）；每次使用使你获得 1 层无法被驱散的力竭（长休后 -1 层）。")'
        ].join('\n')
      }
    ]
  },

  // 旋风涡流
  {
    schema: IR_SCHEMA,
    id: 'official.xuan-feng-wo-liu',
    name: '旋风涡流',
    description:
      '2 环 90→150 飞行特殊（12m 指定点周围 3m，3 环 4m、5 环 5m、6 环 6m）：敏捷豁免失败受伤并倒地，成功 -2；对倒地目标远程攻击由劣势转为优势（提示）；3 环可不伤友方；4 环额外力量豁免失败沿连线击退或吸引至多 3m（6 环 6m，全场统一方向），6 环倒地目标该力量豁免劣势。',
    meta: { ring: 2, power: 90, elemType: '飞行', psType: '特殊', costPP: 60 },
    params: [
      { key: '不伤友方', label: '3 环：范围内友方不受伤害与其他效应', type: 'bool', default: false },
      { key: '方向', label: '4 环：向外击退或朝中心吸引（全部目标统一方向）', type: 'string', default: '击退' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'const rad = ring >= 6 ? 6 : ring >= 5 ? 5 : ring >= 3 ? 4 : 3',
          'const dir = String(方向 || "击退")',
          'for (const t of targets) {',
          '  if (ring >= 3 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "飞行", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "倒地", 1)',
          '    if (ring >= 4) {',
          '      const svStr = save(t, "力量", { dis: ring >= 6 ? 1 : 0 })',
          '      if (!svStr.ok) {',
          '        const dist = ring >= 6 ? 6 : 3',
          '        if (dir === "吸引") pull(t, dist)',
          '        else push(t, dist)',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("旋风涡流：作用范围 " + rad + "m（请选中范围内所有目标）；对本招式攻击倒地的目标，远程攻击不获得劣势而是获得优势（请手动处理）。" + (ring >= 4 ? "4 环击退/吸引方向：" + dir + "（全部目标统一，至多 " + (ring >= 6 ? 6 : 3) + "m，不会越过中心点）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 无极光束
  {
    schema: IR_SCHEMA,
    id: 'official.wu-ji-guang-shu',
    name: '无极光束',
    description:
      '3 环 170→215 龙特殊（12m 指定点周围 3m，4 环 5m）：敏捷豁免失败受伤、成功 -2；使用后可选择生成 5 层（5 环 10 层）特殊龙之场地 10 回合；自身陷入 2 回合无法驱散失能；5 环失败目标额外感知豁免失败 5 层畏缩；6 环不再伤害友方，若不生成龙之场地可改为生成 10 层失序场地 10 回合。',
    meta: { ring: 3, power: 170, elemType: '龙', psType: '特殊', costPP: 90 },
    params: [
      { key: '生成龙之场地', label: '生成 5/10 层特殊龙之场地（持续 10 回合）', type: 'bool', default: true },
      { key: '生成失序场地', label: '6 环：不生成龙之场地时改为生成 10 层失序场地（持续 10 回合）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 170, 190, 200, 215][ring] ?? 170',
          'for (const t of targets) {',
          '  if (ring >= 6 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "龙", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (ring >= 5 && !sv.ok) {',
          '    if (!save(t, "感知").ok) status(t, "畏缩", 5)',
          '  }',
          '}',
          'if (ring >= 3 && 生成龙之场地) {',
          '  const layers = ring >= 5 ? 10 : 5',
          '  env.set("龙之场地", layers)',
          '  remind("龙之场地（" + layers + " 层）", "由无极光束生成，持续 10 回合：敌方受龙属性伤害/效应强度提高；友方受妖精伤害/效应降低并免疫迷离/魅惑。", { turns: 10, unit: "round" })',
          '} else if (ring >= 6 && 生成失序场地) {',
          '  env.set("失序场地", 10)',
          '  remind("失序场地（10 层）", "由无极光束生成，持续 10 回合：敌方受力场伤害与任意属性效应强度提高。", { turns: 10, unit: "round" })',
          '}',
          'status(caster, "失能", 2)',
          'hint("无极光束：伤害半径 " + (ring >= 4 ? 5 : 3) + "m；使用后自身陷入 2 回合失能（无法被驱散）。")'
        ].join('\n')
      }
    ]
  },

  // 无理取闹
  {
    schema: IR_SCHEMA,
    id: 'official.wu-li-qu-nao',
    name: '无理取闹',
    description:
      '2 环 1 动作（12m）：目标智力豁免失败进入「无理取闹」10 回合：除跳跃、普通攻击、协助、推撞、临时武器攻击等基础动作外，其招式与法术均受「每短休一次」限制；每回合开始可再智力豁免结束，结束时移除限制。剧情：纠缠他人的魅力技术检定优势。',
    meta: { ring: 2, power: 0, elemType: '恶', costPP: 60 },
    params: [],
    vars: [],
    statuses: [
      { name: '无理取闹', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (!save(t, "智力").ok) {',
          '    status(t, "无理取闹", 10)',
          '    hint(t.name + "：进入「无理取闹」10 回合——除基础动作外招式/法术均变为每短休一次；每回合开始可再智力豁免（成功立即结束并移除限制，请手动处理）。")',
          '  }',
          '}',
          'hint("无理取闹剧情效果：进行纠缠他人的魅力技术检定时使用可获得优势（可选择是否产生实际效果，请手动记录）。")'
        ].join('\n')
      }
    ]
  },

  // 时光咆哮
  {
    schema: IR_SCHEMA,
    id: 'official.shi-guang-pao-xiao',
    name: '时光咆哮',
    description:
      '3 环 115→150 龙特殊（前方 3m 宽 12m 远）：敏捷豁免失败受伤并 2 回合无法反应、移动消耗 +1 倍、回避与敏捷豁免 -3，成功 -2 且无额外效果；自身 2 回合无法驱散失能。4 环失败目标额外魅力豁免失败下回合失去 1 动作与附赠动作，且不再伤友方；5 环友方消耗移动力仅 0.5 倍、回避与敏捷豁免 +3 持续 2 回合；6 环豁免成功也获 -3 回避/敏捷豁免，且处于本招式负面效果的目标再次受击且 4 环魅力豁免失败时获「时间静止」1 回合（昏迷不倒地、所有检定豁免自动失败、受击全自动暴击）。',
    meta: { ring: 3, power: 115, elemType: '龙', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    statuses: [
      { name: '时光咆哮·迟滞', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 3, reactionMdf: -1, abilitySaveMdf: { 敏捷: -1 } },
      { name: '时光咆哮·衰弱', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 3, abilitySaveMdf: { 敏捷: -1 } },
      { name: '时光咆哮·加速', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -3, abilitySaveMdf: { 敏捷: 1 } },
      { name: '时间静止', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 20 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'for (const t of targets) {',
          '  const friendly = t.code === caster.code || isAlly(caster, t)',
          '  if (friendly) {',
          '    if (ring >= 5) {',
          '      status(t, "时光咆哮·加速", 2)',
          '      hint(t.name + "：5 环友方增益——移动力消耗 0.5 倍，回避 +3（近似受击修正 -3）、敏捷豁免 +3，持续 2 回合。")',
          '    }',
          '    continue',
          '  }',
          '  if (ring >= 4) hint(t.name + "：4 环起本招式不再对友方造成伤害与负面效果（已跳过）。")',
          '  const had = t.hasStatus("时光咆哮·迟滞") || t.hasStatus("时光咆哮·衰弱") || t.hasStatus("时间静止")',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "龙", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "时光咆哮·迟滞", 2)',
          '    if (ring >= 4 && ring < 6) {',
          '      if (!save(t, "魅力").ok) hint(t.name + "：额外魅力豁免失败，其接下来一回合失去 1 个动作和 1 个附赠动作。")',
          '    }',
          '    if (ring >= 6) {',
          '      if (!save(t, "魅力").ok) {',
          '        if (had) {',
          '          status(t, "时间静止", 1)',
          '          hint(t.name + "：再次受击且魅力豁免失败 → 获得「时间静止」1 回合（视同昏迷：不放下手持物、不倒地；所有检定与豁免自动失败，受到所有攻击自动暴击）。")',
          '        }',
          '      }',
          '    }',
          '  } else if (ring >= 6) {',
          '    status(t, "时光咆哮·衰弱", 2)',
          '    if (!save(t, "魅力").ok) {',
          '      if (!save(t, "魅力").ok && had) {',
          '        status(t, "时间静止", 1)',
          '        hint(t.name + "：已有本招式负面效果，额外魅力豁免失败 → 获得「时间静止」1 回合。")',
          '      }',
          '    }',
          '  }',
          '}',
          'status(caster, "失能", 2)',
          'hint("时光咆哮：作用范围前方 3m 宽 12m 远（请选中范围内目标）；使用后自身陷入 2 回合无法被驱散的失能。")'
        ].join('\n')
      }
    ]
  },

  // 时间凝滞
  {
    schema: IR_SCHEMA,
    id: 'official.shi-jian-ning-zhi',
    name: '时间凝滞',
    description:
      '3 环（每短休 1 次，5 环 2 次）6m 指定点周围 3m（4 环 4m）所有敌方：魅力豁免失败移动力 -2m 5 回合（不会低于 1m），成功仍 -1m；6 环失败 -6m 且豁免劣势，成功 -2m。',
    meta: { ring: 3, power: 0, elemType: '超能力', costPP: 90, maxCharge: 1, maxChargeByRing: { 5: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    statuses: [
      { name: '时间凝滞·减速1', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -1 },
      { name: '时间凝滞·减速2', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 },
      { name: '时间凝滞·减速6', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -6 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "魅力", { dis: ring >= 6 ? 1 : 0 })',
          '  let st = "时间凝滞·减速1"',
          '  if (ring >= 6) st = sv.ok ? "时间凝滞·减速2" : "时间凝滞·减速6"',
          '  else st = sv.ok ? "时间凝滞·减速1" : "时间凝滞·减速2"',
          '  status(t, st, 5)',
          '}',
          'hint("时间凝滞：6m 指定点周围 " + (ring >= 4 ? 4 : 3) + "m 内所有敌方目标（请选中）；移动力下降不会使目标移动力低于 1m。")'
        ].join('\n')
      }
    ]
  },

  // 星碎
  {
    schema: IR_SCHEMA,
    id: 'official.xing-sui',
    name: '星碎',
    description:
      '1 环 90→155 幽灵特殊（6m，4 环 12m 受威胁）：2 环感知豁免失败 3 层恍惚（5 环 5 层）；3 环对主目标周围 1.5m 其他敌方目标造成相同效应（伤害修正 -6，目标豁免优势）；6 环溅射范围 3m（无豁免优势），并可选择射出 3 次较弱灵体（伤害修正额外 -4，可为不同目标）。',
    meta: { ring: 1, power: 90, elemType: '幽灵', psType: '特殊', costPP: 30 },
    params: [
      { key: '三连射击', label: '6 环：射出 3 次较弱小灵体（伤害修正额外 -4，可为不同目标）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 100, 120, 135, 145, 155][ring] ?? 90',
          'const triple = ring >= 6 && 三连射击',
          'const lay = ring >= 5 ? 5 : 3',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const isMain = i === 0',
          '  if (t.code === caster.code) continue',
          '  if (triple) {',
          '    const r = damage(t, p, { type: "幽灵", modifier: -4, upcastBonus: false })',
          '    if (r.hit && ring >= 2 && !save(t, "感知").ok) status(t, "恍惚", lay)',
          '  } else {',
          '    const mod = isMain ? 0 : -6',
          '    const r = damage(t, p, { type: "幽灵", modifier: mod, upcastBonus: false })',
          '    if (r.hit && ring >= 2) {',
          '      const svOpts = { adv: !isMain && ring < 6 ? 1 : 0 }',
          '      if (!save(t, "感知", svOpts).ok) status(t, "恍惚", lay)',
          '    }',
          '  }',
          '}',
          'hint("星碎：主目标为列表第一位；3 环起列表其余目标视为主目标周围 1.5m 内其他敌方（伤害修正 -6、豁免优势），6 环范围 3m 且无豁免优势；射程 " + (ring >= 4 ? 12 : 6) + "m。")'
        ].join('\n')
      }
    ]
  },

  // 晶光星群
  {
    schema: IR_SCHEMA,
    id: 'official.jing-guang-xing-qun',
    name: '晶光星群',
    description:
      '2 环 20（3 环 25、4 环 35、5 环 40、6 环 40）一般特殊（12m 受威胁，目标点 1.5m，6 环 3m）：4 颗流星（5 环可附赠多射 1 颗），每颗对范围内目标敏捷豁免失败受伤、成功 -2；3 环受伤害目标攻击后体质豁免失败目盲 1 回合；4 环敏捷失败者可选附加 2 层次级复原可驱散负面状态（每颗指定一种，参数）；5 环受伤目标感知豁免失败获得 2×受伤次数层困惑；6 环不伤友方，受伤目标获「曳光弹」1 回合（下一次受击优势）。',
    meta: { ring: 2, power: 20, elemType: '一般', psType: '特殊', costPP: 60 },
    params: [
      { key: '每目标流星数', label: '每名目标被几颗流星命中（1–5）', type: 'number', default: 1 },
      { key: '附赠多射', label: '5 环：消耗 1 附赠动作多射出 1 颗流星', type: 'bool', default: false },
      { key: '附加状态', label: '4 环：敏捷豁免失败时附加的负面状态名称（次级复原可驱散）', type: 'string', default: '灼伤' },
      { key: '不伤友方', label: '6 环：不对友方造成伤害与其他效果', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '曳光弹', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -5 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 20, 25, 35, 40, 40][ring] ?? 20',
          'const hits = Math.min(5, Math.max(1, Math.floor(Number(每目标流星数) || 1)))',
          'const extra = ring >= 5 && 附赠多射 ? 1 : 0',
          'if (extra > 0) resource(caster, "bonusAction", -1)',
          'const totalHits = Math.min(5, hits + extra)',
          'const stAdd = String(附加状态 || "灼伤")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 6 && 不伤友方 && isAlly(caster, t)) continue',
          '  let cnt = 0',
          '  let anyFailDex = false',
          '  for (let i = 0; i < totalHits; i++) {',
          '    const sv = save(t, "敏捷")',
          '    const r = damage(t, p, { type: "一般", aspect: "钝击", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '    if (r.damage > 0) cnt += 1',
          '    if (!sv.ok) anyFailDex = true',
          '  }',
          '  if (cnt > 0) {',
          '    if (ring >= 3) {',
          '      if (!save(t, "体质").ok) status(t, "目盲", 1)',
          '    }',
          '    if (ring >= 4 && anyFailDex) status(t, stAdd, 2)',
          '    if (ring >= 5) {',
          '      if (!save(t, "感知").ok) status(t, "困惑", 2 * cnt)',
          '    }',
          '    if (ring >= 6) status(t, "曳光弹", 1)',
          '  }',
          '}',
          'hint("晶光星群：每颗流星目标点范围 " + (ring >= 6 ? 3 : 1.5) + "m；每目标受击 " + totalHits + " 次（5 环附赠多射：" + (extra > 0 ? "已使用" : "未使用") + "）；6 环受伤目标「曳光弹」1 回合内下一次受到攻击具有优势（以受击修正 -5 近似）。")'
        ].join('\n')
      }
    ]
  },

  // 晶光转转
  {
    schema: IR_SCHEMA,
    id: 'official.jing-guang-zhuan-zhuan',
    name: '晶光转转',
    description:
      '1 环 70→140（2 环 90、3 环 110、4 环 120、5 环 130、6 环 140）毒物理挥砍（自身触及范围，6 环 +1.5m）：敏捷豁免失败 2 层中毒（4 环 3 层）；若自身束缚/擒抱可立即以优势尝试摆脱；2 环可尝试解除一个移动力下降状态；3 环可专注至多 1 分钟持续旋转（移动消耗 +1 倍、不招致借机、力量豁免优势；范围内目标回合开始或首次进入时敏捷豁免失败受攻击）；6 环不伤友方、范围困难地形且每移动 1m 再受攻击（修正 -8）。',
    meta: { ring: 1, power: 70, elemType: '毒', psType: '物理', costPP: 30 },
    params: [
      { key: '专注旋转', label: '3 环：攻击后对招式保持专注至多 1 分钟持续旋转', type: 'bool', default: false },
      { key: '解除移动下降', label: '2 环：尝试以施法属性对抗解除自身一个移动力下降状态', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '晶光转转', accumulate: false, stack: 10, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 力量: 1 }, noOpportunity: true }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const reach = ring >= 6 ? 3 : 1.5',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 6 && isAlly(caster, t)) continue',
          '  const r = damage(t, p, { type: "毒", aspect: "挥砍", upcastBonus: false })',
          '  if (r.hit && !save(t, "敏捷").ok) status(t, "中毒", ring >= 4 ? 3 : 2)',
          '}',
          'hint("晶光转转：自身周围 " + reach + "m 内所有目标（请选中；6 环起不伤友方）。若你处于束缚或擒抱，可立即以优势进行一次摆脱检定（失败招式仍照常使出）。")',
          'if (ring >= 2 && 解除移动下降) hint("晶光转转（2 环）：已尝试解除自身一个纯移动力下降状态（以施法属性对抗施加者施法关键属性，成功解除，请手动结算）。")',
          'if (ring >= 3 && 专注旋转) {',
          '  concentrate(caster)',
          '  status(caster, "晶光转转", 10)',
          '  remind("晶光转转·专注旋转", "专注至多 1 分钟：保持旋转，移动力消耗 +1 倍" + (ring >= 5 ? "（5 环起不再增加）" : "") + "，不招致借机攻击，力量豁免优势；范围内目标回合开始或首次进入时敏捷豁免失败受 " + p + " 威力毒物理挥砍攻击（已挂载每回合开始结算；首次进入请手动结算）；每回合开始可尝试解除一个移动力下降状态。", { turns: 10, unit: "round" })',
          '}',
          'if (ring >= 6) hint("晶光转转（6 环）：范围 +1.5m，不伤友方；专注时专注豁免优势，范围视为困难地形，目标每移动 1m 再受一次攻击（伤害修正 -8）。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (caster.hasStatus("晶光转转") && target.code !== caster.code) {',
          '  const rr = ring',
          '  const reach = rr >= 6 ? 3 : 1.5',
          '  if (distance(caster, target) <= reach && !(rr >= 6 && isAlly(caster, target))) {',
          '    const p = [0, 70, 90, 110, 120, 130, 140][rr] ?? 70',
          '    if (!save(target, "敏捷").ok) damage(target, p, { type: "毒", aspect: "挥砍", noAttackRoll: true, upcastBonus: false })',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  removeStatus(caster, "晶光转转")',
          '  hint("晶光转转专注结束：停止旋转。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 暗冥强击
  {
    schema: IR_SCHEMA,
    id: 'official.an-ming-qiang-ji',
    name: '暗冥强击',
    description:
      '1 环 65→105 恶物理钝击（触及，近战徒手普通攻击，+2 优势）：2 环感知豁免失败 3 层恍惚；3 环可耗附赠动作专注蓄力至多 10 回合，每保持 1 回合暴击阈值 -1（最多 -6），蓄力后可用动作（不耗 PP）释放强力一击且目标所有豁免劣势；4 环力量豁免失败倒地或击退 3m；5 环蓄力 ≥1 时蓄力拳额外命中主目标外前方敌人（修正 -4；≥2 时为 4m 锥状）；6 环恍惚 5 层/成功 2 层且每 -1 额外 +3 层，蓄力拳命中减值无效。',
    meta: { ring: 1, power: 65, elemType: '恶', psType: '物理', costPP: 30 },
    params: [
      { key: '蓄力施放', label: '3 环：消耗 1 附赠动作并专注开始蓄力（不进行攻击）', type: 'bool', default: false },
      { key: '蓄力回合数', label: '已保持专注的回合数（用于暴击阈值与追加层数，0–10）', type: 'number', default: 0 },
      { key: '蓄力释放', label: '3 环：使用蓄力后的强力一击（伤害修正命中减值无效，目标所有豁免劣势）', type: 'bool', default: false },
      { key: '击退方式', label: '4 环：力量豁免失败时选择「倒地」或「击退」', type: 'string', default: '倒地' }
    ],
    vars: [],
    statuses: [
      { name: '暗冥蓄力', accumulate: false, stack: 10, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 65, 85, 95, 100, 105][ring] ?? 65',
          'const rounds = ring >= 3 ? Math.min(10, Math.max(0, Math.floor(Number(蓄力回合数) || 0))) : 0',
          'if (ring >= 3 && 蓄力施放 && !蓄力释放) {',
          '  resource(caster, "bonusAction", -1)',
          '  concentrate(caster)',
          '  status(caster, "暗冥蓄力", 10)',
          '  hint("暗冥强击（蓄力）：消耗 1 附赠动作并专注开始蓄力，至多 10 回合；每保持 1 回合暴击阈值 -1（最多 -6）。请在下回合以「蓄力释放」开关（并填写蓄力回合数）用 1 个动作（不耗 PP）打出蓄力拳。")',
          '} else {',
          '  const charged = ring >= 3 && 蓄力释放',
          '  const critRed = charged ? Math.min(6, rounds) : 0',
          '  const wm = String(击退方式 || "倒地")',
          '  for (let i = 0; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    const splash = charged && ring >= 5 && critRed >= 1 && i > 0',
          '    const opts = { type: "恶", aspect: "钝击", adv: 2, upcastBonus: false }',
          '    if (charged && critRed > 0) opts.critThreshold = 20 - critRed',
          '    if (charged && ring >= 6) opts.ignoreMissPenalty = true',
          '    if (splash) opts.modifier = -4',
          '    const r = damage(t, p, opts)',
          '    if (r.damage > 0) {',
          '      if (ring >= 2) {',
          '        const svW = save(t, "感知", { dis: charged ? 1 : 0 })',
          '        if (ring >= 6) {',
          '          const lay = (svW.ok ? 2 : 5) + critRed * 3',
          '          status(t, "恍惚", lay)',
          '        } else if (!svW.ok) {',
          '          status(t, "恍惚", 3)',
          '        }',
          '      }',
          '      if (ring >= 4) {',
          '        if (!save(t, "力量", { dis: charged ? 1 : 0 }).ok) {',
          '          if (wm === "击退") push(t, 3)',
          '          else status(t, "倒地", 1)',
          '        }',
          '      }',
          '    }',
          '  }',
          '  if (charged) {',
          '    endConcentrate(caster)',
          '    hint("暗冥强击（蓄力释放）：1 动作且不消耗 PP；暴击阈值 -" + critRed + "，目标所有豁免劣势（已对感知/力量豁免应用劣势）；" + (ring >= 6 ? "蓄力拳命中减值无效。" : ""))',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  removeStatus(caster, "暗冥蓄力")',
          '  hint("暗冥强击：蓄力专注结束，清除蓄力状态。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 暗影之魂
  {
    schema: IR_SCHEMA,
    id: 'official.an-ying-zhi-hun',
    name: '暗影之魂',
    description:
      '2 环 95→150 黯蚀特殊（前方 1m 宽 12m 远所有目标）：敏捷豁免失败受伤并 2 层溶解（4 环 3 层），成功 -2 且无溶解；3 环目标每有 1 层溶解，伤害修正 +0.1；5 环失败目标额外魅力豁免失败 +2 层溶解；6 环该额外魅力豁免失败改为先使目标溶解立即结算一次伤害（不扣层数），再获得 2 层溶解。',
    meta: { ring: 2, power: 95, elemType: '黯蚀', psType: '特殊', costPP: 60 },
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
          '  if (ring >= 3) {',
          '    const dis = t.status("溶解")',
          '    if (dis > 0) mod += Math.round(dis * 0.1 * 10) / 10',
          '  }',
          '  damage(t, p, { type: "黯蚀", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "溶解", ring >= 4 ? 3 : 2)',
          '    if (ring >= 5) {',
          '      if (!save(t, "魅力").ok) {',
          '        if (ring >= 6) {',
          '          if (t.status("溶解") > 0) tickStatus(t, "溶解")',
          '          status(t, "溶解", 2)',
          '        } else {',
          '          status(t, "溶解", 2)',
          '        }',
          '      }',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 暗影拳
  {
    schema: IR_SCHEMA,
    id: 'official.an-ying-quan',
    name: '暗影拳',
    description:
      '1 环 100→175 幽灵物理钝击（触及；2 环 3m）：原始掷骰至少 5，视为徒手近战攻击；3 环可用攻击动作；4 环目标受他人威胁时命中减值无效；5 环处于幽暗场地或光照不足 ≥5 时攻击范围扩大到该区域；6 环目标在施法范围但不在触及时，可附赠动作 + 等量移动力传送至其周围并攻击，并对路径上 1m 宽内其他敌人造成一次相同效果（修正 -4）。',
    meta: { ring: 1, power: 100, elemType: '幽灵', psType: '物理', costPP: 30 },
    params: [
      { key: '被他人威胁', label: '4 环：目标拥有除你之外的其他目标附加的受威胁状态（命中减值无效）', type: 'bool', default: false },
      { key: '六环位移', label: '6 环：消耗 1 附赠动作与等量移动力传送至目标周围（路径其他敌人伤害修正 -4）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'const teleport = ring >= 6 && 六环位移',
          'if (teleport) resource(caster, "bonusAction", -1)',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const opts = { type: "幽灵", aspect: "钝击", naturalFloor: 5, upcastBonus: false }',
          '  if (ring >= 4 && 被他人威胁) opts.ignoreMissPenalty = true',
          '  if (teleport && i > 0) opts.modifier = -4',
          '  damage(t, p, opts)',
          '}',
          'if (ring >= 3) hint("暗影拳：3 环起可使用 1 个攻击动作施放；2 环起施法距离 3m；本招式视为徒手近战攻击。")',
          'if (ring >= 5) hint("暗影拳（5 环）：若你处于幽暗场地或光照不足 ≥5 层区域，攻击范围扩大到整个区域（请手动确认范围）。")',
          'if (teleport) hint("暗影拳（6 环）：消耗 1 附赠动作与等量移动力，直线传送至目标周围未被占据处（无视障碍、不触发借机攻击），并对路径 1m 宽内其他敌方生物造成一次相同效果（伤害修正 -4，已按列表其余目标结算）。")'
        ].join('\n')
      }
    ]
  }
]
