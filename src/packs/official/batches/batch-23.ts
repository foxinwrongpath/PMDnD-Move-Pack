/**
 * 批次 23（20 招）：喷水 / 喷水：暴雨 / 喷水：水柱 / 喷火 / 喷火：熔岩巨石 / 喷火：熔岩柱 /
 * 喷烟 / 回复封锁 / 回收利用 / 圆瞳 / 圣光冲锋 / 圣光弹 / 圣光箭 / 圣光镖 / 地脉圣剑 /
 * 地脉圣剑：普通攻击 / 地脉细胞 / 垃圾射击 / 增强拳 / 复仇。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_23: MoveProgram[] = [
  // 喷水
  {
    schema: IR_SCHEMA,
    id: 'official.pen-shui',
    name: '喷水',
    description:
      '5 环（1 动作，自身，专注至多 1 分钟）：施放时可立即不耗动作与 PP 使用同环位「喷水：水柱」与「喷水：暴雨」；后续回合不能移动、敏捷豁免劣势，可用对应资源使用上述两种攻击；可临时升环以使用更高环位子招式。',
    meta: { ring: 5, power: 0, elemType: '水', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '喷水', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, cannotMove: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'status(caster, "喷水", 10)',
          'hint("喷水：专注至多 1 分钟。施放时可立即不消耗动作与 PP 使用同环位的「喷水：水柱」与「喷水：暴雨」；后续回合在持续时间内你不能移动且敏捷豁免具有劣势，可以以对应资源使用上述两种攻击（可临时升环以使用更高环位子招式）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && caster.hasStatus("喷水")) removeStatus(caster, "喷水")'
        ].join('\n')
      }
    ]
  },

  // 喷水：暴雨
  {
    schema: IR_SCHEMA,
    id: 'official.pen-shui-bao-yu',
    name: '喷水：暴雨',
    description:
      '5 环 140 水特殊（12m 受威胁，目标点半径 4m 高 30m 柱状，每升一环半径 +1m）：敏捷豁免失败受伤并倒地 +5 层潮湿（非魔法高空者被击落），成功修正 -2；地表覆盖至长休的潮湿地表（潮湿基准 +5）；自身 HP 每少 1% 伤害修正 -0.01。',
    meta: { ring: 5, power: 140, elemType: '水', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 140',
          'const rad = 4 + Math.max(0, ring - 5)',
          'const hpLoss = Math.max(0, Math.min(100, Math.round((1 - caster.hpRatio) * 100)))',
          'const hpMod = -0.01 * hpLoss',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'hint("喷水：暴雨：12m 内指定点周围半径 " + rad + "m、高 30m 的柱状区域（请用瞄准点并把范围内目标选中）；当前 HP 缺失 " + hpLoss + "% → 伤害修正 " + hpMod + "。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "水", noAttackRoll: true, modifier: hpMod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "倒地", 1)',
          '    status(t, "潮湿", 5)',
          '    if ((Number(t.elevation) || 0) >= 3 || t.hasStatus("飞行")) hint(t.name + "：若其因非魔法状态处于高空（如种族飞行/飘浮），被击落至地面并可能受到高坠伤害（请手动结算）。")',
          '  }',
          '}',
          'zone.create({ name: "湿潮地表", radius: rad, center: centerPt })',
          'hint("喷水：暴雨：范围内地表覆盖潮湿地表（普通场地状态，持续至下一次长休，重叠不叠加；站在其中的目标潮湿基准值 +5）。")'
        ].join('\n')
      }
    ]
  },

  // 喷水：水柱
  {
    schema: IR_SCHEMA,
    id: 'official.pen-shui-shui-zhu',
    name: '喷水：水柱',
    description:
      '5 环 155+5/环 水特殊（自身前方 1m 宽 12m，受威胁）：敏捷豁免失败受伤 +5 层潮湿，成功修正 -2；水柱区域内生物可用 1 反应移动 0.5 倍移动力（不消耗移动力）；自身 HP 每少 1% 修正 -0.01；喷水专注期间每回合须用动作维持、可用移动力转向扫射同一目标至多一次；水柱区域持续存在，区域内开始回合或首次进入者受攻击。',
    meta: { ring: 5, power: 155, elemType: '水', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 155 + 5 * Math.max(0, ring - 5)',
          'const hpLoss = Math.max(0, Math.min(100, Math.round((1 - caster.hpRatio) * 100)))',
          'const hpMod = -0.01 * hpLoss',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'hint("喷水：水柱：自身前方 1m 宽 12m 远范围内所有目标（请选中范围内目标）；当前 HP 缺失 " + hpLoss + "% → 伤害修正 " + hpMod + "。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "水", noAttackRoll: true, modifier: hpMod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (!sv.ok) status(t, "潮湿", 5)',
          '}',
          'zone.create({ name: "水柱", radius: 0.5, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'hint("水柱：区域内生物可用 1 个反应移动至多 0.5 倍移动力的距离（不消耗移动力）。喷水专注期间使用后：每回合必须将动作用于本招式（否则自动消耗 1 动作停止喷射）；可用移动力转向（每 1° 耗 0.1m），扫到的目标每次最多受击一次；水柱区域持续存在，区域内开始回合或每回合首次进入的目标也会被攻击一次（不可用反应移动，闭气时间消耗×10）。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "水柱")) {',
          '  const p = 155 + 5 * Math.max(0, ring - 5)',
          '  const sv = save(target, "敏捷")',
          '  damage(target, p, { type: "水", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(target, "潮湿", 5)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 喷火
  {
    schema: IR_SCHEMA,
    id: 'official.pen-huo',
    name: '喷火',
    description:
      '5 环（1 动作，自身，专注至多 1 分钟）：施放时可立即不耗动作与 PP 使用同环位「喷火：熔岩柱」与「喷火：熔岩巨石」；后续回合不能移动、敏捷豁免劣势，可用对应资源使用上述攻击；可临时升环以使用更高环位子招式。',
    meta: { ring: 5, power: 0, elemType: '火', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '喷火', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, cannotMove: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'status(caster, "喷火", 10)',
          'hint("喷火：专注至多 1 分钟。施放时可立即不消耗动作与 PP 使用同环位的「喷火：熔岩柱」与「喷火：熔岩巨石」；后续回合在持续时间内你不能移动且敏捷豁免具有劣势，可以以对应资源使用上述攻击（可临时升环以使用更高环位子招式）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && caster.hasStatus("喷火")) removeStatus(caster, "喷火")'
        ].join('\n')
      }
    ]
  },

  // 喷火：熔岩巨石
  {
    schema: IR_SCHEMA,
    id: 'official.pen-huo-rong-yan-ju-shi',
    name: '喷火：熔岩巨石',
    description:
      '5 环（12m 受威胁，目标点周围 4m 球状）：敏捷豁免失败受 90+5/环 火特殊 + 50+5/环 岩石物理钝击（特攻，未命中不另掷），并倒地 +5 层灼伤；成功修正 -2 且改为 2 层灼伤；自身 HP 每少 1% 修正 -0.01。',
    meta: { ring: 5, power: 90, elemType: '火', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const pFire = 90 + 5 * Math.max(0, ring - 5)',
          'const pRock = 50 + 5 * Math.max(0, ring - 5)',
          'const hpLoss = Math.max(0, Math.min(100, Math.round((1 - caster.hpRatio) * 100)))',
          'const hpMod = -0.01 * hpLoss',
          'hint("喷火：熔岩巨石：12m 内指定点周围 4m 球状范围内所有目标（请选中范围内目标）；当前 HP 缺失 " + hpLoss + "% → 伤害修正 " + hpMod + "。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  const mod = hpMod + (sv.ok ? -2 : 0)',
          '  damage(t, pFire, { type: "火", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  damage(t, pRock, { type: "岩石", aspect: "钝击", attack: "特攻", def: "物防", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "倒地", 1)',
          '    status(t, "灼伤", 5)',
          '  } else status(t, "灼伤", 2)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 喷火：熔岩柱
  {
    schema: IR_SCHEMA,
    id: 'official.pen-huo-rong-yan-zhu',
    name: '喷火：熔岩柱',
    description:
      '5 环 155+5/环 火特殊（自身前方 1m 宽 12m，受威胁）：敏捷豁免失败受伤 +5 层灼伤，成功修正 -2 且改为 2 层灼伤；熔岩柱区域内生物可用 1 反应移动 0.5 倍移动力；自身 HP 每少 1% 修正 -0.01；喷火专注期间每回合须用动作维持、可用移动力转向最多一次命中；熔岩柱区域持续存在并攻击区域内开始回合或首次进入者。',
    meta: { ring: 5, power: 155, elemType: '火', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 155 + 5 * Math.max(0, ring - 5)',
          'const hpLoss = Math.max(0, Math.min(100, Math.round((1 - caster.hpRatio) * 100)))',
          'const hpMod = -0.01 * hpLoss',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'hint("喷火：熔岩柱：自身前方 1m 宽 12m 远范围内所有目标（请选中范围内目标）；当前 HP 缺失 " + hpLoss + "% → 伤害修正 " + hpMod + "。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "火", noAttackRoll: true, modifier: hpMod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (!sv.ok) status(t, "灼伤", 5)',
          '  else status(t, "灼伤", 2)',
          '}',
          'zone.create({ name: "熔岩柱", radius: 0.5, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'hint("熔岩柱：区域内生物可用 1 反应移动至多 0.5 倍移动力（不消耗移动力）。喷火专注期间使用后：每回合必须将动作用于本招式，否则自动消耗 1 动作停止喷射；可用移动力转向（每 1° 耗 0.1m），扫到的目标每次最多受击一次；熔岩柱区域持续存在，区域内开始回合或每回合首次进入的目标也会被攻击一次。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "熔岩柱")) {',
          '  const p = 155 + 5 * Math.max(0, ring - 5)',
          '  const sv = save(target, "敏捷")',
          '  damage(target, p, { type: "火", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(target, "灼伤", 5)',
          '  else status(target, "灼伤", 2)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 喷烟
  {
    schema: IR_SCHEMA,
    id: 'official.pen-yan',
    name: '喷烟',
    description:
      '2 环 90→150 火特殊（自身周围 3m，5 环 5m）：敏捷豁免失败受伤 +2 层灼伤（6 环 4 层），成功修正 -2；3 环可留下灼热火烟雾 3 回合（6 环 5 回合，重度遮蔽，内开始回合或首次进入体质豁免失败 +2 层灼伤，风力 ≥4 吹散）；4 环可选烟雾不伤队友；6 环可选本招式与烟雾均不影响队友。',
    meta: { ring: 2, power: 90, elemType: '火', psType: '特殊', costPP: 60 },
    params: [
      { key: '留下烟雾', label: '3 环：在攻击范围内留下灼热火烟雾（持续 3 回合，6 环 5 回合）', type: 'bool', default: false },
      { key: '烟雾不伤队友', label: '4 环：火烟雾不会再让你和队友获得灼伤（仍受重度遮蔽）', type: 'bool', default: false },
      { key: '不影响队友', label: '6 环：本招式与火烟雾均不对你和队友造成任何影响', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'const rad = ring >= 5 ? 5 : 3',
          'const burn = ring >= 6 ? 4 : 2',
          'hint("喷烟：自身周围 " + rad + "m 范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 6 && 不影响队友 && isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "火", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(t, "灼伤", burn)',
          '}',
          'if (ring >= 3 && 留下烟雾) {',
          '  const rounds = ring >= 6 ? 5 : 3',
          '  const centerPt = { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }',
          '  zone.create({ name: "火烟雾", radius: rad, center: centerPt, rounds: rounds, maxPerOwner: 1 })',
          '  hint("火烟雾：已生成半径 " + rad + "m 的灼热火烟雾（普通场地状态，持续 " + rounds + " 回合，内部重度遮蔽；可被至少 4 级风力吹散）。在烟雾内开始回合或每回合首次进入的目标（含你自己）体质豁免失败则获得 " + burn + " 层灼伤。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (zone.inZone(target, "火烟雾")) {',
          '  const friendly = target.code === caster.code || isAlly(caster, target)',
          '  const skip = friendly && ((ring >= 6 && 不影响队友) || (ring >= 4 && 烟雾不伤队友))',
          '  if (!skip && !save(target, "体质").ok) status(target, "灼伤", ring >= 6 ? 4 : 2)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 回复封锁
  {
    schema: IR_SCHEMA,
    id: 'official.hui-fu-feng-suo',
    name: '回复封锁',
    description:
      '2 环（1 动作，12m）：魅力豁免失败进入「回复封锁」5 回合（6 环直到长休，豁免劣势），期间任何形式回复 HP 无效；4 环起也无法治疗其他目标；可被次级复原术尝试解除（施术者施法属性对抗）；6 环仅能由高等复原术以上尝试解除。',
    meta: { ring: 2, power: 0, elemType: '超能力', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '回复封锁', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, noHeal: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const svOpts = {}',
          '  if (ring >= 6) svOpts.dis = 1',
          '  if (!save(t, "魅力", svOpts).ok) {',
          '    status(t, "回复封锁", ring >= 6 ? 10 : 5)',
          '    hint(t.name + "：进入「回复封锁」" + (ring >= 6 ? "直到下一次短休或长休" : " 5 回合") + "——期间任何形式的 HP 回复均无效" + (ring >= 4 ? "，也无法对其他目标造成任何形式的治疗" : "") + "。解除：次级复原术尝试驱散时施术者需进行施法属性对抗检定（对抗施术者属性）成功才可解除" + (ring >= 6 ? "；6 环起只能被高等复原术或更高级效应尝试解除" : "") + "。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 回收利用
  {
    schema: IR_SCHEMA,
    id: 'official.hui-shou-li-yong',
    name: '回收利用',
    description:
      '1 环（1 动作，触及，仪式）：从混合物质中分离出想要的物质（不能对生物使用；对构装生物则其体质豁免失败时下回合获得「分解」——所有攻击/技术/豁免劣势，直至受到一次治疗或自然消失；累计 3 次失败则持续至详尽修复）。',
    meta: { ring: 1, power: 0, elemType: '一般', costPP: 30 },
    params: [{ key: '目标为构装生物', label: '对构装生物使用（其体质豁免失败则获得「分解」状态）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '分解', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'if (目标为构装生物) {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code) continue',
          '    if (!save(t, "体质").ok) {',
          '      status(t, "分解", 1)',
          '      hint(t.name + "：体质豁免失败 → 其下回合获得「分解」状态：所有攻击、技术及豁免检定具有劣势，持续至其受到一次治疗或自然消失；若累计 3 次豁免失败，则「分解」一直持续（除非经历创造者的详尽修复）。豁免难度与构装强度有关，由 DM 调整。")',
          '    }',
          '  }',
          '} else {',
          '  hint("回收利用：仪式法术。触碰一堆混合物质，将想要的物质逐渐分离到手中/容器/身前（不能对非构装生物使用）；可分离的精度取决于施法者等级与对物质的了解，物品有魔法保护或结构精密时加大难度（由 DM 裁定）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 圆瞳
  {
    schema: IR_SCHEMA,
    id: 'official.yuan-tong',
    name: '圆瞳',
    description:
      '1 环（每短休 1 次，1 动作，12m）：感知豁免失败则物攻 -25 且被魅惑 2 回合（期间不能主动攻击你或将你纳入招式范围；你对其造成伤害/负面效应则魅惑立刻结束；其每回合开始可再豁免）；剧情上可提升好感使下一次相关检定优势。',
    meta: { ring: 1, power: 0, elemType: '妖精', costPP: 30, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "感知").ok) {',
          '    attrMod(t, "物攻", -25)',
          '    status(t, "魅惑", 2)',
          '    hint(t.name + "：物攻 -25 并被魅惑 2 回合（不能主动攻击你或把你纳入招式范围；你对其造成伤害或负面效应则魅惑立刻结束；其每回合开始可再感知豁免解除）。")',
          '  }',
          '}',
          'hint("剧情：可让对方觉得你很可爱，使你在下一次游说、表演、欺瞒及其他合理检定中获得优势。")'
        ].join('\n')
      }
    ]
  },

  // 圣光冲锋
  {
    schema: IR_SCHEMA,
    id: 'official.sheng-guang-chong-feng',
    name: '圣光冲锋',
    description:
      '4 环 145→165 光耀物理钝击（6m，1 动作）：消耗等量移动力沿任意轨迹冲锋至第一个目标（不招致借机），命中则自身受同威力无属性物理钝击（修正 -4）；魅力豁免失败 +3 层破防；5 环起可继续冲锋多目标（每个敏捷失败受攻击 -2，自伤 -6）；6 环可用跳跃与多次伤害同一目标（间隔 3m）。',
    meta: { ring: 4, power: 145, elemType: '光耀', psType: '物理', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 145, 155, 165][ring] ?? 145',
          'const main = targets[0]',
          'if (main) {',
          '  const r = damage(main, p, { type: "光耀", aspect: "钝击", upcastBonus: false })',
          '  if (!save(main, "魅力").ok) status(main, "破防", 3)',
          '  if (r.hit) {',
          '    damage(caster, p, { type: "无属性", aspect: "钝击", noAttackRoll: true, modifier: -4, upcastBonus: false })',
          '    hint("圣光冲锋：命中 " + main.name + "，自身受到 " + p + " 威力无属性物理钝击伤害（修正 -4）。")',
          '  }',
          '}',
          'if (ring >= 5) {',
          '  for (let i = 1; i < targets.length; i++) {',
          '    const o = targets[i]',
          '    if (o.code === caster.code || isAlly(caster, o)) continue',
          '    if (save(o, "敏捷").ok) continue',
          '    const r2 = damage(o, p, { type: "光耀", aspect: "钝击", modifier: -2, upcastBonus: false })',
          '    if (r2.hit) damage(caster, p, { type: "无属性", aspect: "钝击", noAttackRoll: true, modifier: -6, upcastBonus: false })',
          '  }',
          '  hint("圣光冲锋 5 环：撞到第一个目标后可继续消耗等量移动力冲锋且不再停下（列表其余目标依次判定：敏捷豁免失败受攻击修正 -2 且不触发额外效果，自伤修正 -6；每个目标每次施放仅被攻击一次）。")',
          '}',
          'hint("圣光冲锋：6m 内任意轨迹冲锋至第一个目标（列表第一个），消耗等量移动力，不招致借机攻击，不能超出施法距离。" + (ring >= 6 ? "6 环：冲锋期间可不消耗附赠动作使用跳跃（长度/高度不限但不能超出施法距离）；同一目标可多次伤害，但需在上次撞到后至少再冲锋 3m。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 圣光弹
  {
    schema: IR_SCHEMA,
    id: 'official.sheng-guang-tan',
    name: '圣光弹',
    description:
      '1 环 80→140 光耀特殊（12m 受威胁）：2 环魅力豁免失败 +3 层诅咒（5 环 5 层）；3 环可选目标点 1.5m 范围爆炸（修正 -2；6 环 3m 范围内敌方，修正 -1）；4 环额外感知豁免失败 +2 层破防（5 环 4 层）；5 环主目标豁免劣势。',
    meta: { ring: 1, power: 80, elemType: '光耀', psType: '特殊', costPP: 30 },
    params: [{ key: '范围爆炸', label: '3 环：目标点 1.5m（6 环 3m 敌方）范围内目标也受伤害（3 环 -2、6 环 -1 修正）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const aoe = ring >= 3 && 范围爆炸',
          'const aoeMod = ring >= 6 ? -1 : -2',
          'const main = targets[0]',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (t.code === caster.code) continue',
          '  const isMain = main && t.code === main.code',
          '  if (aoe && !isMain && isAlly(caster, t)) continue',
          '  const mod = aoe && !isMain ? aoeMod : 0',
          '  damage(t, p, { type: "光耀", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  const svOpts = {}',
          '  if (ring >= 5 && isMain) svOpts.dis = 1',
          '  if (ring >= 2 && !save(t, "魅力", svOpts).ok) status(t, "诅咒", ring >= 5 ? 5 : 3)',
          '  if (ring >= 4 && !save(t, "感知", svOpts).ok) status(t, "破防", ring >= 5 ? 4 : 2)',
          '}',
          'if (aoe) hint("圣光弹：范围爆炸 — 3 环 1.5m（修正 -2）；6 环 3m 范围内所有敌方目标（修正 -1，不伤友方）。")'
        ].join('\n')
      }
    ]
  },

  // 圣光箭
  {
    schema: IR_SCHEMA,
    id: 'official.sheng-guang-jian',
    name: '圣光箭',
    description:
      '1 环 70→140 光耀物理穿刺（12m 受威胁，远程武器普通攻击）：魅力豁免失败 +2 层诅咒（3 环 3 层、6 环 5 层）；2 环起还需 2 层破防（5 环 3 层、6 环 5 层）；4 环对同时有诅咒与破防的目标攻击优势；6 环诅咒+破防合计每 10 层暴击阈值 -1（最多 -4）。',
    meta: { ring: 1, power: 70, elemType: '光耀', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const curseL = ring >= 6 ? 5 : ring >= 3 ? 3 : 2',
          'const breakL = ring >= 6 ? 5 : ring >= 5 ? 3 : 2',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const both = t.hasStatus("诅咒") && t.hasStatus("破防")',
          '  const opts = { type: "光耀", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 4 && both) opts.adv = 1',
          '  if (ring >= 6) {',
          '    const total = (Number(t.status("诅咒")) || 0) + (Number(t.status("破防")) || 0)',
          '    const cut = Math.min(4, Math.floor(total / 10))',
          '    if (cut > 0) opts.critThreshold = 20 - cut',
          '  }',
          '  damage(t, p, opts)',
          '  if (!save(t, "魅力").ok) {',
          '    status(t, "诅咒", curseL)',
          '    if (ring >= 2) status(t, "破防", breakL)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 圣光镖
  {
    schema: IR_SCHEMA,
    id: 'official.sheng-guang-biao',
    name: '圣光镖',
    description:
      '1 环 90→155 光耀物理穿刺（6m 受威胁，远程武器普通攻击）：2 环体质豁免失败 +2 层流血（5 环 3 层，上限 10）；3 环可用攻击动作；4 环魅力豁免失败 +3 层诅咒；6 环可用附赠动作施放（每环 15 PP，修正 -1）。',
    meta: { ring: 1, power: 90, elemType: '光耀', psType: '物理', costPP: 30 },
    params: [{ key: '附赠施放', label: '6 环：改用 1 个附赠动作施放（每环 15 PP，伤害修正 -1）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 100, 120, 135, 145, 155][ring] ?? 90',
          'const bonus = ring >= 6 && 附赠施放',
          'const mod = bonus ? -1 : 0',
          'if (bonus) resource(caster, "bonusAction", -1)',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "光耀", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '  if (ring >= 2 && !save(t, "体质").ok) status(t, "流血", ring >= 5 ? 3 : 2)',
          '  if (ring >= 4 && !save(t, "魅力").ok) status(t, "诅咒", 3)',
          '}',
          'hint("圣光镖：视为一次远程武器普通攻击；本招式流血最多叠加至 10 层。" + (ring >= 3 ? "3 环起可用 1 个攻击动作施放。" : "") + (bonus ? "6 环：已以附赠动作施放（每环 15 PP），伤害修正 -1。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 地脉圣剑
  {
    schema: IR_SCHEMA,
    id: 'official.di-mai-sheng-jian',
    name: '地脉圣剑',
    description:
      '1 环 85→175 地面物理挥砍（触及）：体质豁免失败 +2 层干燥（5 环 3 层）；2 环预备自动获普通攻击；3 环普通攻击命中干燥目标 2 次后下次本招式变范围斩击（触及 +1m，6 环 +2.5m）；4 环可选剑气（1m 宽 6m，-2；强化后 1m 宽 12m，-1；6 环 3m 宽 12m，附加 5 层干燥）。',
    meta: { ring: 1, power: 85, elemType: '地面', psType: '物理', costPP: 30 },
    params: [
      { key: '剑气', label: '4 环：挥出 1m 宽 6m 远剑气（修正 -2；强化后 1m 宽 12m，-1；6 环 3m 宽 12m，5 层干燥）', type: 'bool', default: false },
      { key: '强化斩击', label: '3 环：已被普通攻击强化（本次为范围斩击，触及 +1m，6 环 +2.5m）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const slash = ring >= 4 && 剑气',
          'const mod = slash ? (强化斩击 ? -1 : -2) : 0',
          'const dry = ring >= 6 && (slash || 强化斩击) ? 5 : ring >= 5 ? 3 : 2',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "地面", aspect: "挥砍", modifier: mod, upcastBonus: false })',
          '  if (!save(t, "体质").ok) status(t, "干燥", dry)',
          '}',
          'if (ring >= 2) hint("2 环起：预备本招式时自动获得相同环位的固有招式「地脉圣剑：普通攻击」，解除预备时移除。")',
          'if (ring >= 3) hint("3 环：地脉圣剑：普通攻击每对干燥目标成功命中 2 次，下一次地脉圣剑变为范围斩击（攻击你触及范围 +" + (ring >= 6 ? "2.5" : "1") + "m 内所有敌人，可用「强化斩击」参数标记）。")',
          'if (slash) hint("剑气：1m 宽 " + (ring >= 6 ? "3m 宽" : 强化斩击 ? "" : "6m") + " 远范围内所有目标（" + (ring >= 6 ? "12m 远" : 强化斩击 ? "12m 远" : "6m 远") + "），伤害修正 " + mod + (ring >= 6 ? "，附加 5 层干燥" : "") + "，受威胁状态。")',
          'if (ring >= 6) hint("6 环：地脉圣剑：普通攻击造成伤害后附加 1 层干燥（不视为本招式附加的干燥）。")'
        ].join('\n')
      }
    ]
  },

  // 地脉圣剑：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.di-mai-sheng-jian-pu-tong-gong-ji',
    name: '地脉圣剑：普通攻击',
    description: '2 环 110→175 地面物理挥砍（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '地面', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  damage(t, p, { type: "地面", aspect: "挥砍", upcastBonus: false })',
          '}',
          'hint("地脉圣剑：普通攻击：视为一次近战徒手或近战武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 地脉细胞
  {
    schema: IR_SCHEMA,
    id: 'official.di-mai-xi-bao',
    name: '地脉细胞',
    description:
      '1 环（1 动作或 1 附赠动作，每环位 0 PP）：动作汇聚 2 群 / 附赠汇聚 1 群基格尔德细胞（储存上限 3 群，3 环 4 群、5 环 5 群）；结束短休/长休时若预备则获得 3 群；2/4 环上回合未消耗则回合开始获得 1/2 群；6 环每回合开始额外 +1 群。',
    meta: { ring: 1, power: 0, elemType: '地面', costPP: 0 },
    params: [{ key: '附赠动作', label: '改用 1 个附赠动作汇聚 1 群（默认动作为 2 群）', type: 'bool', default: false }],
    vars: [{ key: '细胞', label: '当前储存的基格尔德细胞群数', scope: 'caster', initial: 0, min: 0, max: 5, lifetime: 'encounter' }],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const cap = ring >= 5 ? 5 : ring >= 3 ? 4 : 3',
          'const gain = 附赠动作 ? 1 : 2',
          'if (附赠动作) resource(caster, "bonusAction", -1)',
          'const cur = Math.max(0, Number(vars.细胞) || 0)',
          'const add = Math.max(0, Math.min(gain, cap - cur))',
          'vars.细胞 = cur + add',
          'hint("地脉细胞：汇聚 " + add + " 群（" + (附赠动作 ? "1 附赠动作" : "1 动作") + "，每环位 0 PP）→ 当前储存 " + (cur + add) + " / " + cap + " 群。结束短休/长休时若预备本招式则获得 3 群；" + (ring >= 2 ? "上回合未消耗细胞的回合开始获得 " + (ring >= 4 ? 2 : 1) + " 群；" : "") + (ring >= 6 ? "6 环起每回合开始额外 +1 群；" : "") + "可使用对应环位的「千箭齐发」或「千波激荡」消耗细胞。")'
        ].join('\n')
      }
    ]
  },

  // 垃圾射击
  {
    schema: IR_SCHEMA,
    id: 'official.la-ji-she-ji',
    name: '垃圾射击',
    description:
      '3 环 150→190 毒物理钝击（每短休 1 次，6 环 5 回合冷却；12m 受威胁，点周围 3m，5 环 4m）：敏捷豁免失败受伤并 +3 层中毒 +5 层腐蚀，成功修正 -2 无腐蚀；4 环起生成 2 回合（6 环 5 回合）垃圾场（困难地形，内开始回合或首次进入体质失败 +3 层中毒与腐蚀；5 环内部对中毒/腐蚀 +1 易伤；6 环内部移动触发中毒伤害）。',
    meta: { ring: 3, power: 150, elemType: '毒', psType: '物理', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 150, 165, 180, 190][ring] ?? 150',
          'const rad = ring >= 5 ? 4 : 3',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'hint("垃圾射击：12m 内指定点周围 " + rad + "m 范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "毒", aspect: "钝击", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) { status(t, "中毒", 3); status(t, "腐蚀", 5) }',
          '}',
          'if (ring >= 4) {',
          '  const rounds = ring >= 6 ? 5 : 2',
          '  zone.create({ name: "垃圾场", radius: rad, center: centerPt, rounds: rounds, maxPerOwner: 1 })',
          '  hint("垃圾场：已生成半径 " + rad + "m 的垃圾场（普通场地状态，持续 " + rounds + " 回合，困难地形，对近地飞行目标也生效）。每回合首次进入或在内开始回合的目标体质豁免失败则 +3 层中毒与 +3 层腐蚀；多个区域不叠加。" + (ring >= 5 ? "5 环：区域内目标对中毒/剧毒、腐蚀/腐化状态获得 +1 易伤。" : "") + (ring >= 6 ? "6 环：区域内目标每主动移动 1m，其中毒/剧毒/腐化状态立即产生一次伤害（不消耗层数）。" : ""))',
          '}',
          'if (ring >= 6) {',
          '  setCooldown(caster, moveName, 5)',
          '  hint("6 环：本招式不受每短休一次限制，改为 5 回合冷却（已设置冷却 5 回合）。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (ring >= 4 && target.code !== caster.code && zone.inZone(target, "垃圾场")) {',
          '  if (!save(target, "体质").ok) { status(target, "中毒", 3); status(target, "腐蚀", 3) }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 增强拳
  {
    schema: IR_SCHEMA,
    id: 'official.zeng-qiang-quan',
    name: '增强拳',
    description:
      '1 环（每短休 1 次，1 攻击动作，触及）：发动一次徒手近战普通攻击，造成 85 威力格斗物理钝击（性相随拳头）；招式结束后自身物攻 +25。',
    meta: { ring: 1, power: 85, elemType: '格斗', psType: '物理', costPP: 30, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, 85, { type: "格斗", aspect: "钝击", upcastBonus: false })',
          '}',
          'attrMod(caster, "物攻", 25)',
          'hint("增强拳：发动一次徒手近战普通攻击（伤害性相可随拳头变化）；招式结束后自身物攻 +25。")'
        ].join('\n')
      }
    ]
  },

  // 复仇
  {
    schema: IR_SCHEMA,
    id: 'official.fu-chou',
    name: '复仇',
    description:
      '1 环（每短休 1 次，3 环 2 次、5 环 3 次，1 动作）：对目标进行一次普通攻击并额外附带 100（3 环 155、5 环 190）威力恶物理伤害（性相跟随该次普通攻击）；只能对自上回合起对你直接造成过伤害（3 环起含干扰/负面招式）的目标使用；5 环命中过的目标濒死/死亡时回复 1 次使用次数。',
    meta: { ring: 1, power: 100, elemType: '恶', psType: '物理', costPP: 30, maxCharge: 1, maxChargeByRing: { 3: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 5 ? 190 : ring >= 3 ? 155 : 100',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "恶", aspect: "钝击", upcastBonus: false })',
          '}',
          'hint("复仇：该次普通攻击额外附带 " + p + " 威力恶属性物理伤害（伤害性相跟随该次普通攻击）。仅可对自上回合起对你直接造成过伤害" + (ring >= 3 ? "或使用过干扰/负面法术与招式" : "") + "的目标使用；使用过后需目标再次满足条件才可再次使用。" + (ring >= 5 ? "5 环：被本招式命中过的目标进入濒死或死亡时回复一次使用次数（不能超过上限；每目标每长休一次）。" : ""))'
        ].join('\n')
      }
    ]
  }
]
