/**
 * 批次 36（20 招）：琉光冲激 / 瓦片射击 / 生命水滴 / 甩肉 / 电光双击 / 电光束 / 电光束：发射 /
 * 电击波 / 电力上升 / 电喙 / 电磁悬浮 / 画龙点睛 / 疯狂植物 / 疾速转轮 / 疾风斩 /
 * 疾风斩：普通攻击 / 疾风突击 / 病毒突击 / 盐水 / 盐腌。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_36: MoveProgram[] = [
  // 琉光冲激
  {
    schema: IR_SCHEMA,
    id: 'official.liu-guang-chong-ji',
    name: '琉光冲激',
    description:
      '1 环 75→170 超能力特殊（前方 3m 锥状，3 环 4m、6 环 6m）：感知豁免失败受伤并特防 -30（6 环 -50）；2 环受伤目标智力失败 3 层困惑；4 环已有困惑的目标感知豁免劣势；5 环智力失败另 +3 破防；3 环不受受威胁影响。',
    meta: { ring: 1, power: 75, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 105, 130, 140, 155, 170][ring] ?? 75',
          'for (const t of targets) {',
          '  const sv = save(t, "感知", { dis: ring >= 4 && t.hasStatus("困惑") ? 1 : 0 })',
          '  if (!sv.ok) {',
          '    damage(t, p, { type: "超能力", noAttackRoll: true, upcastBonus: false })',
          '    attrMod(t, "特防", ring >= 6 ? -50 : -30)',
          '    if (ring >= 2) {',
          '      if (!save(t, "智力").ok) status(t, "困惑", 3)',
          '    }',
          '    if (ring >= 5) {',
          '      if (!save(t, "智力").ok) status(t, "破防", 3)',
          '    }',
          '  }',
          '}',
          'hint("琉光冲激：前方 " + (ring >= 6 ? 6 : ring >= 3 ? 4 : 3) + "m 锥状范围所有目标（请选中）" + (ring >= 3 ? "；3 环起不受受威胁影响" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 瓦片射击
  {
    schema: IR_SCHEMA,
    id: 'official.wa-pian-she-ji',
    name: '瓦片射击',
    description:
      '1 环 90→155 地面物理穿刺（6m 受威胁，远程武器普通攻击；6 环 12m）：2 环敏捷豁免失败 2 层流血（5 环 3 层，上限 10）；3 环可用攻击动作；4 环体质失败 3 层干燥；6 环可碎裂对主目标周围 1.5m 其他目标造成相同效应（修正 -6）。',
    meta: { ring: 1, power: 90, elemType: '地面', psType: '物理', costPP: 30 },
    params: [
      { key: '碎裂', label: '6 环：命中后碎裂，对主目标周围 1.5m 其他目标也造成效应（修正 -6）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 100, 120, 135, 145, 155][ring] ?? 90',
          'const shatter = ring >= 6 && 碎裂',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (i > 0 && !shatter) continue',
          '  const mod = i > 0 ? -6 : 0',
          '  const r = damage(t, p, { type: "地面", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    const sv = save(t, "敏捷")',
          '    if (!sv.ok) {',
          '      const cur = t.status("流血")',
          '      const want = ring >= 5 ? 3 : 2',
          '      const add = cur >= 10 ? 0 : Math.min(10 - cur, want)',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '  if (ring >= 4) {',
          '    if (!save(t, "体质").ok) status(t, "干燥", 3)',
          '  }',
          '}',
          'if (ring >= 3) hint("瓦片射击：3 环起可使用 1 个攻击动作施放。")',
          'if (ring >= 6) hint("瓦片射击：6 环射程 12m，可按参数碎裂 1.5m 范围。")'
        ].join('\n')
      }
    ]
  },

  // 生命水滴
  {
    schema: IR_SCHEMA,
    id: 'official.sheng-ming-shui-di',
    name: '生命水滴',
    description:
      '1 环 50→110 水治疗（3m 内友方含自己，5 环 4m/湿度上升 ≥5 层 6m）：治疗并驱散灼伤/严重灼伤/炎热/融化；2 环可选使任意数量目标获得 3 层潮湿（6 环 5 层，不愿者敏捷豁免）；3 环可以 6m 内一点为中心（6 环 12m）；4/6 环下回合（6 环下下回合）对仍在范围内者额外治疗（修正 -4/-2）。',
    meta: { ring: 1, power: 50, elemType: '水', costPP: 30 },
    params: [
      { key: '给潮湿', label: '2 环：给予范围内目标潮湿（3 层，6 环 5 层）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 80, 90, 100, 110][ring] ?? 50',
          'const humid = (Number(env.get("湿度上升")) || 0) >= 5',
          'const group = targets.length > 0 ? targets : [caster]',
          'for (const t of group) {',
          '  heal(t, p, {})',
          '  removeStatus(t, "灼伤")',
          '  removeStatus(t, "严重灼伤")',
          '  removeStatus(t, "炎热")',
          '  removeStatus(t, "融化")',
          '  if (ring >= 2 && 给潮湿) {',
          '    const ok = t.code === caster.code || !save(t, "敏捷").ok',
          '    if (ok) status(t, "潮湿", ring >= 6 ? 5 : 3)',
          '  }',
          '}',
          'const rad = ring >= 5 && humid ? 6 : ring >= 5 ? 4 : 3',
          'hint("生命水滴：治疗 " + p + " 威力（半径 " + rad + "m，请选中范围内友方含自己）；驱散灼伤/严重灼伤/炎热/融化；3 环可指定 6m 内一点为中心，6 环 12m。" + (ring >= 4 ? "4 环起下回合开始时对仍在范围内目标再治疗一次（修正 " + (ring >= 6 ? "-2，6 环下下回合再结算一次" : "-4") + "，不耗 PP，请手动结算）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 甩肉
  {
    schema: IR_SCHEMA,
    id: 'official.shuai-rou',
    name: '甩肉',
    description:
      '2 环（每短休 1 次，6 环 2 次）：1 动作对自身造成 170（4 环 225、6 环 260）无属性物理挥砍状态伤害，随后物攻/特攻 +45、移动力 +4m 持续 10 回合；4 环 6m 敌方感知失败恐慌 1 回合；6 环自伤有效伤害转为护盾（下回合开始消失）。',
    meta: { ring: 2, power: 170, elemType: '无属性', psType: '物理', costPP: 60, maxCharge: 1, maxChargeByRing: { 6: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    statuses: [
      { name: '甩肉·加速', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 170, 170, 225, 225, 260][ring] ?? 170',
          'const r = damage(caster, p, { type: "无属性", aspect: "挥砍", noAttackRoll: true, upcastBonus: false })',
          'if (r.damage > 0) {',
          '  if (ring >= 6) {',
          '    shield(caster, r.damage, true)',
          '    hint("甩肉（6 环）：自身承受的 " + r.damage + " 有效伤害已转为等量护盾（下回合开始消失）。")',
          '  } else hint("甩肉：自身受到 " + r.damage + " 有效伤害。")',
          '}',
          'attrMod(caster, "物攻", 45)',
          'attrMod(caster, "特攻", 45)',
          'status(caster, "甩肉·加速", 10)',
          'if (ring >= 4) {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || isAlly(caster, t)) continue',
          '    if (!save(t, "感知").ok) status(t, "恐慌", 1)',
          '  }',
          '}',
          'hint("甩肉：物攻/特攻 +45、移动力 +4m 持续 10 回合；4 环 6m 内敌方感知失败恐慌 1 回合（请选中）。")'
        ].join('\n')
      }
    ]
  },

  // 电光双击
  {
    schema: IR_SCHEMA,
    id: 'official.dian-guang-shuang-ji',
    name: '电光双击',
    description:
      '2 环 85→115 电物理钝击 ×2 次（触及，4 环 3m）：使用后失去全部电属性一致加成 1 分钟（4 环 5 回合；每回合使用电 STAB 种族招式额外流逝 1 回合）；3 环每次命中体质失败 5 层麻痹（6 环 10 层）；5 环失败且未失能则失能 1 回合；6 环可选生成 6m 5 层电气场地至 STAB 恢复；需电 STAB ≥30。',
    meta: { ring: 2, power: 85, elemType: '电', psType: '物理', costPP: 60 },
    params: [
      { key: '生成电气场地', label: '6 环：以目标脚下为中心生成 6m 5 层电气场地（至电 STAB 恢复）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 90, 100, 110, 115][ring] ?? 85',
          'for (const t of targets) {',
          '  for (let i = 0; i < 2; i++) {',
          '    const r = damage(t, p, { type: "电", aspect: "钝击", upcastBonus: false })',
          '    if (!r.hit) continue',
          '    if (ring >= 3) {',
          '      const sv = save(t, "体质")',
          '      if (!sv.ok) {',
          '        status(t, "麻痹", ring >= 6 ? 10 : 5)',
          '        if (ring >= 5 && !t.hasStatus("失能")) status(t, "失能", 1)',
          '      }',
          '    }',
          '  }',
          '}',
          'stabMod(caster, "电", -30)',
          'remind("电光双击·电 STAB 恢复", "失去全部电属性一致加成（按 -30 计，可按实际调整），持续 " + (ring >= 4 ? "5 回合（每回合使用电 STAB 种族招式额外流逝 1 回合）" : "1 分钟") + "。", { turns: ring >= 4 ? 5 : 10, unit: "round" })',
          'if (ring >= 6 && 生成电气场地) {',
          '  const centerPt = targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "电气场地", radius: 6, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          '  env.set("电气场地", 5)',
          '}',
          'hint("电光双击：需电属性一致加成 ≥30；使用后失去电 STAB（已扣 -30，4 环 5 回合，6 环可生成电气场地）。")'
        ].join('\n')
      }
    ]
  },

  // 电光束
  {
    schema: IR_SCHEMA,
    id: 'official.dian-guang-shu',
    name: '电光束',
    description:
      '1 环（每环 15 PP）1 附赠动作：专注至多 2 回合蓄力；湿度上升 <5 时获得 1 回合「电光束·准备」；准备消失后可施放对应环位「电光束：发射」并结束专注；2/4 环进入专注时特攻低于基准向基准 +15/+25；3 环可跳准备但专注结束失去电 STAB 1 分钟；5 环电气场地 ≥5 层免准备；6 环进入时 12m 内敌方体质失败目盲 1 回合。',
    meta: { ring: 1, power: 0, elemType: '电', costPP: 15 },
    params: [
      { key: '跳过准备', label: '3 环：电 STAB≥30 时跳过准备状态（专注结束失去电 STAB 1 分钟）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '电光束·准备', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "bonusAction", -1)',
          'concentrate(caster)',
          'const humid = (Number(env.get("湿度上升")) || 0) >= 5',
          'const field = (Number(env.get("电气场地")) || 0) >= 5',
          'const skip = ring >= 3 && 跳过准备',
          'if (!humid && !field && !skip && ring < 5) status(caster, "电光束·准备", 1)',
          'if (ring >= 2) {',
          '  const cur = levelOf(caster, "特攻")',
          '  const base = levelBaseOf(caster, "特攻")',
          '  if (cur < base) levelMod(caster, "特攻", Math.min(ring >= 4 ? 25 : 15, base - cur))',
          '}',
          'if (ring >= 6) {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || isAlly(caster, t)) continue',
          '    if (!save(t, "体质").ok) status(t, "目盲", 1)',
          '  }',
          '}',
          'if (skip && ring >= 3) {',
          '  stabMod(caster, "电", -30)',
          '  remind("电光束·电 STAB 恢复", "跳过准备消耗电 STAB，持续 1 分钟（按 -30 计）。", { turns: 10, unit: "round" })',
          '}',
          'hint("电光束：每环 15 PP + 1 附赠动作；进入专注至多 2 回合；" + (humid || field ? "当前湿度/电气场地满足，无准备状态。" : "无准备状态时可施放「电光束：发射」并结束专注。") + (ring >= 6 ? "6 环闪光：12m 内可见敌方体质失败目盲 1 回合（请选中）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 电光束：发射
  {
    schema: IR_SCHEMA,
    id: 'official.dian-guang-shu-fa-she',
    name: '电光束：发射',
    description:
      '1 环 110→215 电特殊（前方 1m 宽 12m，5 环 3m 宽 20m，不受受威胁）：敏捷豁免失败受伤、成功 -2；2/4/6 环失败 +2/3/5 层麻痹；3 环每层湿度上升 +0.1 修正（每 5 层效应强度 +2，与电气场地取高）。',
    meta: { ring: 1, power: 110, elemType: '电', psType: '特殊', costPP: 15 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 110, 125, 155, 180, 200, 215][ring] ?? 110',
          'const humid = Number(env.get("湿度上升")) || 0',
          'const mod = ring >= 3 ? Math.round(Math.min(20, humid) * 0.1 * 10) / 10 : 0',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "电", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (ring >= 2 && !sv.ok) status(t, "麻痹", ring >= 6 ? 5 : ring >= 4 ? 3 : 2)',
          '}',
          'hint("电光束：发射：前方 " + (ring >= 5 ? "3m 宽 20m" : "1m 宽 12m") + " 远所有目标（请选中）；不受受威胁影响；3 环湿度修正 +" + mod + "。")'
        ].join('\n')
      }
    ]
  },

  // 电击波
  {
    schema: IR_SCHEMA,
    id: 'official.dian-ji-bo',
    name: '电击波',
    description:
      '1 环 60→110 电特殊（自身周围 3m，4 环 4m，原始掷骰至少 5）：2 环伤害前敏捷豁免失败则命中减值无效；3 环命中后体质失败施加「电磁标记」（弹道/光束无视阻挡与掩护、命中减值无效；受到一次完整攻击后消失；6 环不消失）；5 环可不伤友方；6 环目标敏捷豁免劣势。',
    meta: { ring: 1, power: 60, elemType: '电', psType: '特殊', costPP: 30 },
    params: [
      { key: '不伤友方', label: '5 环：对友方生物完全不造成影响', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '电磁标记', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 60, 70, 80, 90, 100, 110][ring] ?? 60',
          'for (const t of targets) {',
          '  if (ring >= 5 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  let ignore = false',
          '  let failDex = false',
          '  if (ring >= 2) {',
          '    const svDex = save(t, "敏捷", { dis: ring >= 6 ? 1 : 0 })',
          '    if (!svDex.ok) { failDex = true; ignore = true }',
          '  }',
          '  const opts = { type: "电", naturalFloor: 5, upcastBonus: false }',
          '  if (ignore) opts.ignoreMissPenalty = true',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && ring >= 3) {',
          '    if (!save(t, "体质", { dis: failDex ? 1 : 0 }).ok) status(t, "电磁标记", 2)',
          '  }',
          '}',
          'hint("电击波：自身周围 " + (ring >= 4 ? 4 : 3) + "m 内所有目标（请选中）；原始掷骰至少 5。" + (ring >= 3 ? "3 环目标被电磁标记：相关弹道/光束攻击可无视阻挡与掩护且命中减值无效，受到一次完整攻击后消失（6 环不消失）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 电力上升
  {
    schema: IR_SCHEMA,
    id: 'official.dian-li-shang-sheng',
    name: '电力上升',
    description:
      '2 环 70→110 电特殊（12m 内 2m×2m 地面，3 环可扩至 3m×3m 但修正 -1，6 环 3m×3m/扩至 5m×5m）：伤害并体质失败 3 层麻痹（6 环 5 层）；低空飞行自动豁免成功且修正 -2，带电地表或 ≥5 层电气场地修正 +1 且取消飞行减免；场地高于 5 层每 5 层额外 +1。',
    meta: { ring: 2, power: 70, elemType: '电', psType: '特殊', costPP: 60 },
    params: [
      { key: '目标低空飞行', label: '目标处于低空/飞行状态（自动豁免成功、伤害修正 -2，除非带电地表）', type: 'bool', default: false },
      { key: '带电地表', label: '区域处于带电地表或 ≥5 层电气场地（修正 +1 且取消飞行减免）', type: 'bool', default: false },
      { key: '扩大范围', label: '3 环：扩大至 3m×3m（6 环 5m×5m），伤害修正 -1', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 70, 80, 90, 100, 110][ring] ?? 70',
          'let mod = 0',
          'let autoOk = false',
          'if (目标低空飞行 && !带电地表) { autoOk = true; mod -= 2 }',
          'if (带电地表) mod += 1',
          'if (ring >= 5 && 带电地表) {',
          '  const field = Number(env.get("电气场地")) || 0',
          '  if (field > 5) mod += Math.floor((field - 5) / 5)',
          '}',
          'if (ring >= 3 && 扩大范围) mod -= 1',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  damage(t, p, { type: "电", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (autoOk) {',
          '  } else if (!save(t, "体质").ok) {',
          '    status(t, "麻痹", ring >= 6 ? 5 : 3)',
          '  }',
          '}',
          'hint("电力上升：12m 内地面区域上方目标（请选中）；最高 12m；修正 " + mod + (autoOk ? "（低空飞行自动豁免）" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 电喙
  {
    schema: IR_SCHEMA,
    id: 'official.dian-hui',
    name: '电喙',
    description:
      '2 环 110→175 电物理穿刺（触及）：先攻先于目标时修正 +0.5；3 环敏捷豁免失败 2 层麻痹，4 环另物防 -20；5 环可消耗最多 20m 移动力每米 +0.1 修正；6 环若目标自其上回合起未被你攻击/影响，攻击优势且修正 +1。',
    meta: { ring: 2, power: 110, elemType: '电', psType: '物理', costPP: 60 },
    params: [
      { key: '先攻更快', label: '你的先攻排序先于目标（伤害修正 +0.5）', type: 'bool', default: false },
      { key: '消耗移动力', label: '5 环：额外消耗的移动力米数（每 1m 修正 +0.1，至多 +2）', type: 'number', default: 0 },
      { key: '未被攻击', label: '6 环：目标自其上回合起未被你攻击或影响（优势且修正 +1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'const extra = ring >= 5 ? Math.min(2, Math.max(0, Number(消耗移动力) || 0) * 0.1) : 0',
          'for (const t of targets) {',
          '  let mod = (先攻更快 ? 0.5 : 0) + extra',
          '  if (ring >= 6 && 未被攻击) mod += 1',
          '  const opts = { type: "电", aspect: "穿刺", modifier: Math.round(mod * 10) / 10, upcastBonus: false }',
          '  if (ring >= 6 && 未被攻击) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && ring >= 3) {',
          '    const sv = save(t, "敏捷")',
          '    if (!sv.ok) {',
          '      status(t, "麻痹", 2)',
          '      if (ring >= 4) attrMod(t, "物防", -20)',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 电磁悬浮
  {
    schema: IR_SCHEMA,
    id: 'official.dian-ci-xuan-fu',
    name: '电磁悬浮',
    description:
      '1 环（仪式）1 动作：专注至多 1 分钟（2 环 1 小时）获得飘浮与低空悬浮；3 环可对触及内友方使用，也可不保持专注（仅 3 回合）；4 环可使目标 1.5m 内所有生物受益。',
    meta: { ring: 1, power: 0, elemType: '电', costPP: 30 },
    params: [
      { key: '不保持专注', label: '3 环：不保持专注（效果仅 3 回合）', type: 'bool', default: false },
      { key: '周围范围', label: '4 环：使目标 1.5m 范围内所有生物受益', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '电磁悬浮', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const dest = ring >= 3 && targets.length > 0 ? targets[0] : caster',
          'const dur = ring >= 3 && 不保持专注 ? 3 : 10',
          'status(dest, "电磁悬浮", dur)',
          'if (!(ring >= 3 && 不保持专注)) concentrate(caster)',
          'if (ring >= 4 && 周围范围) {',
          '  for (const t of targets) {',
          '    if (t.code !== dest.code) status(t, "电磁悬浮", dur)',
          '  }',
          '}',
          'hint("电磁悬浮：目标获得飘浮特性与低空悬浮 " + dur + " 回合" + (ring >= 2 ? "（2 环持续至多 1 小时）" : "（至多 1 分钟）") + "；多个效果不叠加；3 环可对触及内友方使用，4 环可覆盖目标 1.5m 内所有生物。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  hint("电磁悬浮专注结束：若未提前结束，请手动移除目标悬浮状态。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 画龙点睛
  {
    schema: IR_SCHEMA,
    id: 'official.hua-long-dian-jing',
    name: '画龙点睛',
    description:
      '2 环 120→190 飞行物理钝击：非高空时以 1 附赠动作 + ≥3m 移动力飞入高空（不耗 PP）；高空时 1 动作 + PP 俯冲，造成伤害、感知失败 3/5 层畏缩、对畏缩 +0.5，随后落地并物防/特防 -45；3 环可再次升空；4 环风环境移动 0.5 倍；5 环主目标 2m 其他目标敏捷豁免失败 -2/成功 -4；6 环对震慑 +1，失败震慑 1 回合/成功 5 畏缩。',
    meta: { ring: 2, power: 120, elemType: '飞行', psType: '物理', costPP: 60 },
    params: [
      { key: '在高空', label: '当前位于高空（否则仅飞入高空不攻击）', type: 'bool', default: true },
      { key: '六环强化', label: '6 环：感知失败改为震慑 1 回合，成功仍获 5 层畏缩', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 120, 150, 165, 180, 190][ring] ?? 120',
          'if (!在高空) {',
          '  resource(caster, "bonusAction", -1)',
          '  hint("画龙点睛：已消耗 1 附赠动作与至少 3m 移动力飞入高空（不耗 PP）；离开敌人触及会招致借机攻击；高空持续至你下回合开始，若仍在高空则强制降落。")',
          '} else {',
          '  const splash = ring >= 5',
          '  for (let i = 0; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    const isMain = i === 0',
          '    if (!isMain && !splash) continue',
          '    let mod = 0',
          '    if (isMain) {',
          '      if (t.hasStatus("畏缩")) mod += 0.5',
          '      if (ring >= 6 && t.hasStatus("震慑")) mod = 1',
          '    } else {',
          '      const svSplash = save(t, "敏捷")',
          '      mod = svSplash.ok ? -4 : -2',
          '    }',
          '    const r = damage(t, p, { type: "飞行", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '    if (!isMain) continue',
          '    if (!r.hit) continue',
          '    if (ring >= 6 && 六环强化) {',
          '      if (!save(t, "感知").ok) status(t, "震慑", 1)',
          '      else status(t, "畏缩", 5)',
          '    } else {',
          '      if (!save(t, "感知").ok) status(t, "畏缩", ring >= 4 ? 5 : 3)',
          '    }',
          '  }',
          '  attrMod(caster, "物防", -45)',
          '  attrMod(caster, "特防", -45)',
          '  hint("画龙点睛：俯冲落地，物防/特防 -45（可叠加）；高地规则加值、3 环再次升空、4 环风环境消耗 0.5 倍请手动处理。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 疯狂植物
  {
    schema: IR_SCHEMA,
    id: 'official.feng-kuang-zhi-wu',
    name: '疯狂植物',
    description:
      '5 环 200（6 环 215）草特殊钝击（12m 指定点半径 4m）：敏捷豁免失败受伤、成功 -2；区域困难地形，每移动 1m 受 50 草特殊穿刺状态伤害 1 分钟；自身失能 2 回合（不可驱散）；6 环失败束缚至区域解除，且你的回合开始时植物抽打区域内所有目标（85 威力草物理钝击用特攻，敏捷失败束缚）。',
    meta: { ring: 5, power: 200, elemType: '草', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 215 : 200',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "草", aspect: "钝击", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (ring >= 6 && !sv.ok) status(t, "束缚", 10)',
          '}',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "疯狂植物", radius: 4, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'status(caster, "失能", 2)',
          'hint("疯狂植物：半径 4m 困难地形 1 分钟；区域内每主动/被动移动 1m 受 50 威力草特殊穿刺状态伤害（请手动结算）；你陷入 2 回合无法驱散的失能。" + (ring >= 6 ? "6 环：失败目标束缚至区域解除，每回合可力量豁免解除；你的回合开始时植物抽打区域内所有目标（85 威力草特殊钝击用特攻，敏捷失败则束缚）。" : ""))'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'if (ring >= 6) {',
          '  for (const c of zone.creaturesIn("疯狂植物")) {',
          '    if (c.code === caster.code) continue',
          '    const sv = save(c, "敏捷")',
          '    damage(c, 85, { type: "草", aspect: "钝击", attack: "特攻", noAttackRoll: true, upcastBonus: false })',
          '    if (!sv.ok) status(c, "束缚", 10)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 疾速转轮
  {
    schema: IR_SCHEMA,
    id: 'official.ji-su-zhuan-lun',
    name: '疾速转轮',
    description:
      '2 环 85→130 钢物理钝击（触及，至少耗 1m 移动力）：每多耗 1m 修正 +0.1（至多 +2）；4 环可先冲刺至多 6m 无借机；5 环本次消耗移动力 ≥10m 时攻击优势；6 环可附赠动作获得本回合 +3m 移动力且冲刺移动力也计入修正；受变圆加成；3 环可透支下回合移动力。',
    meta: { ring: 2, power: 85, elemType: '钢', psType: '物理', costPP: 60 },
    params: [
      { key: '消耗移动力', label: '用于本招式的移动力（至少 1m；每多 1m 修正 +0.1，至多 +2）', type: 'number', default: 1 },
      { key: '冲刺', label: '4 环：先消耗移动力直线冲刺至多 6m 无借机撞击首个目标', type: 'bool', default: false },
      { key: '六环附赠移动', label: '6 环：消耗 1 附赠动作获得本回合 +3m 移动力，冲刺消耗全额计入修正', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 115, 125, 130][ring] ?? 85',
          'const spent = Math.max(1, Number(消耗移动力) || 1)',
          'const extra = ring >= 6 ? spent - 1 : spent - 1',
          'const mod = Math.min(2, Math.round(Math.max(0, extra) * 0.1 * 10) / 10)',
          'if (ring >= 6 && 六环附赠移动) { resource(caster, "bonusAction", -1); resource(caster, "mov", 3) }',
          'for (const t of targets) {',
          '  const opts = { type: "钢", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '  if (ring >= 5 && spent >= 10) opts.adv = 1',
          '  damage(t, p, opts)',
          '}',
          'hint("疾速转轮：消耗 " + spent + "m 移动力 → 伤害修正 +" + mod + (ring >= 5 && spent >= 10 ? "，攻击优势" : "") + "；受变圆加成；4 环起可先冲刺至多 6m 无借机；3 环可透支下回合移动力（请手动扣减）。")'
        ].join('\n')
      }
    ]
  },

  // 疾风斩
  {
    schema: IR_SCHEMA,
    id: 'official.ji-feng-zhan',
    name: '疾风斩',
    description:
      '1 环 85→175 飞行物理挥砍（触及，原始掷骰至少 5）：3 环使用后免费无借机移动 3m；4 环目标每被普通攻击命中一次，本招式修正 +0.5（最多 +2）；5 环可先免费移动 3m；6 环可额外消耗移动力延长位移（每次最多 +2m），从 4 个不同角度普通攻击后可用本招式并获得优势；2 环起预备获得同环位普通攻击。',
    meta: { ring: 1, power: 85, elemType: '飞行', psType: '物理', costPP: 30 },
    params: [
      { key: '普通攻击命中次数', label: '4 环：目标被疾风斩：普通攻击命中过的次数（每次修正 +0.5，最多 +2）', type: 'number', default: 0 },
      { key: '四角度', label: '6 环：目标被 4 个不同角度的普通攻击命中过（本次优势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const hitCnt = Math.min(4, Math.max(0, Math.floor(Number(普通攻击命中次数) || 0)))',
          'const mod = ring >= 4 ? Math.min(2, hitCnt * 0.5) : 0',
          'for (const t of targets) {',
          '  const opts = { type: "飞行", aspect: "挥砍", naturalFloor: 5, modifier: mod, upcastBonus: false }',
          '  if (ring >= 6 && 四角度) opts.adv = 1',
          '  damage(t, p, opts)',
          '}',
          'hint("疾风斩：原始掷骰至少 5；3/5 环使用后/前可无消耗无借机移动 3m；2 环起预备获得同环位「疾风斩：普通攻击」（请手动管理）；6 环可额外消耗移动力延长位移（每次至多 +2m）。")'
        ].join('\n')
      }
    ]
  },

  // 疾风斩：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.ji-feng-zhan-pu-tong-gong-ji',
    name: '疾风斩：普通攻击',
    description: '2 环 110→175 飞行物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击；3 环使用后免费无借机移动 1m。',
    meta: { ring: 2, power: 110, elemType: '飞行', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) damage(t, p, { type: "飞行", aspect: "挥砍", upcastBonus: false })',
          'if (ring >= 3) hint("疾风斩：普通攻击：使用后可无消耗无借机移动 1m。")',
          'else hint("疾风斩：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 疾风突击
  {
    schema: IR_SCHEMA,
    id: 'official.ji-feng-tu-ji',
    name: '疾风突击',
    description:
      '1 环 80→140 格斗物理钝击（4m 突进至目标，3 环 6m 不招致借机）：2 环智力豁免失败 3 层看破（5 环 5 层）；4 环可用攻击动作；6 环可附赠施放（每环 15 PP，修正 -1）。',
    meta: { ring: 1, power: 80, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [
      { key: '附赠施放', label: '6 环：改用 1 附赠动作（每环 15 PP，伤害修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const bonusCast = ring >= 6 && 附赠施放',
          'if (bonusCast) resource(caster, "bonusAction", -1)',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "格斗", aspect: "钝击", modifier: bonusCast ? -1 : 0, upcastBonus: false })',
          '  if (r.hit && ring >= 2) {',
          '    if (!save(t, "智力").ok) status(t, "看破", ring >= 5 ? 5 : 3)',
          '  }',
          '}',
          'hint("疾风突击：4m（3 环 6m）突进不招致借机。" + (ring >= 4 ? "4 环起可攻击动作施放。" : "") + (bonusCast ? "6 环附赠：每环 15 PP（共 " + (ring * 15) + " PP），修正 -1。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 病毒突击
  {
    schema: IR_SCHEMA,
    id: 'official.bing-du-tu-ji',
    name: '病毒突击',
    description:
      '1 环 80→140 毒物理钝击（4m 突进，3 环 6m）：2 环体质豁免失败 2 层中毒（5 环 3 层）；4 环另 +3 层腐蚀；6 环路径 1m 宽其他敌人也受效应（修正 -1）。',
    meta: { ring: 1, power: 80, elemType: '毒', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (i > 0 && ring < 6) continue',
          '  const mod = i > 0 ? -1 : 0',
          '  const r = damage(t, p, { type: "毒", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "体质").ok) status(t, "中毒", ring >= 5 ? 3 : 2)',
          '  }',
          '  if (ring >= 4) {',
          '    if (!save(t, "体质").ok) status(t, "腐蚀", 3)',
          '  }',
          '}',
          'hint("病毒突击：4m（3 环 6m）突进不招致借机" + (ring >= 6 ? "；列表其余目标视为路径敌人（修正 -1）" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 盐水
  {
    schema: IR_SCHEMA,
    id: 'official.yan-shui',
    name: '盐水',
    description:
      '1 环 50→110 水特殊（6m 目标点半径 2m，3 环 3m、5 环 4m）：目标 HP ≤ 50% 时伤害修正 +1（4 环 +2）；2 环体质豁免失败 2 层潮湿；6 环 HP ≤ 50% 额外体质失败昏迷 1 回合（≤25% 豁免劣势）。',
    meta: { ring: 1, power: 50, elemType: '水', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 80, 90, 100, 110][ring] ?? 50',
          'const rad = ring >= 5 ? 4 : ring >= 3 ? 3 : 2',
          'for (const t of targets) {',
          '  const ratio = t.hp / Math.max(1, t.maxHP)',
          '  let mod = 0',
          '  if (ratio <= 0.5) mod = ring >= 4 ? 2 : 1',
          '  damage(t, p, { type: "水", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (ring >= 2) {',
          '    if (!save(t, "体质").ok) {',
          '      status(t, "潮湿", 2)',
          '      if (ring >= 6 && ratio <= 0.5) {',
          '        const dis = ratio <= 0.25 ? 1 : 0',
          '        if (!save(t, "体质", { dis: dis }).ok) status(t, "昏迷", 1)',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("盐水：目标点周围 " + rad + "m 内所有目标（请选中）。")'
        ].join('\n')
      }
    ]
  },

  // 盐腌
  {
    schema: IR_SCHEMA,
    id: 'official.yan-yan',
    name: '盐腌',
    description:
      '1 环 40→130 岩石特殊（触及；6 环 3m 点 1m 范围）：敏捷豁免失败进入「盐腌」5 回合（4 环 10 回合）；每回合开始体质失败受 40→130 岩石特殊状态伤害（钢/水属性各 +1 修正）；2 环受伤 +2 层干燥（5 环回合开始 +2 干燥）；3 环移动力 -2m；可被次级复原术解除。',
    meta: { ring: 1, power: 40, elemType: '岩石', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    statuses: [
      { name: '盐腌', accumulate: false, stack: 5, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 },
      { name: '盐腌·重', accumulate: false, stack: 5, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const stName = ring >= 3 ? "盐腌·重" : "盐腌"',
          'const dur = ring >= 4 ? 10 : 5',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (ring >= 6 && t.code === caster.code) continue',
          '  if (i > 0 && ring < 6) continue',
          '  if (!save(t, "敏捷").ok) status(t, stName, dur)',
          '}',
          'hint("盐腌：成功施加「" + stName + "」" + dur + " 回合；每回合开始体质豁免失败受 40→130 岩石特殊状态伤害（钢/水属性各 +1 修正，已挂载回合开始结算）；2 环伤害时 +2 层干燥；3 环移动力 -2m；5 环回合开始 +2 层干燥。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'const stName = target.hasStatus("盐腌·重") ? "盐腌·重" : target.hasStatus("盐腌") ? "盐腌" : ""',
          'if (stName !== "") {',
          '  const p = [0, 40, 60, 80, 100, 120, 130][ring] ?? 40',
          '  if (ring >= 5) status(target, "干燥", 2)',
          '  if (!save(target, "体质").ok) {',
          '    let mod = 0',
          '    if (target.hasType("钢")) mod += 1',
          '    if (target.hasType("水")) mod += 1',
          '    damage(target, p, { type: "岩石", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '    if (ring >= 2) status(target, "干燥", 2)',
          '  }',
          '  removeStatus(target, stName, 1)',
          '}'
        ].join('\n')
      }
    ]
  }
]
