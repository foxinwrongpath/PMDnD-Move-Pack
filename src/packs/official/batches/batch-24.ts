/**
 * 批次 24（20 招）：复生祈祷 / 大地之力 / 大地之拳 / 大地之盾 / 大地掌控 / 大地波动 / 大地神力 /
 * 大快朵颐 / 大愤慨 / 大愤慨：攻击 / 大扫除 / 大灾难 / 太晶爆发 / 太阳拳 / 奇异之风 / 奔雷祝福 /
 * 妒火 / 妖媚打击 / 妖精之锁 / 妖魅诅咒。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_24: MoveProgram[] = [
  // 复生祈祷
  {
    schema: IR_SCHEMA,
    id: 'official.fu-sheng-qi-dao',
    name: '复生祈祷',
    description:
      '5 环 130（6 环 140）治疗（12m，1 动作）：治疗濒死目标，脱离濒死时不丢动作且可立即解除倒地；可额外耗 1 附赠 + 1 反应 + 全部剩余移动力改为 3m 范围所有濒死目标（修正 -2），之后强制结束回合且至下回合开始检定豁免劣势、受攻击优势；6 环可对非濒死生物改为赋予 1 回合「自动复活」。',
    meta: { ring: 5, power: 130, elemType: '无属性', costPP: 150 },
    params: [
      { key: '额外资源群体', label: '额外消耗 1 附赠 + 1 反应 + 本回合剩余移动力：3m 范围内所有濒死目标治疗（修正 -2）并强制结束回合', type: 'bool', default: false },
      { key: '预先复活', label: '6 环：对非濒死生物使用，赋予其 1 回合「自动复活」状态', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '复生祈祷·待命', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 140 : 130',
          'if (额外资源群体) {',
          '  resource(caster, "bonusAction", -1)',
          '  resource(caster, "reaction", -1)',
          '  for (const t of targets) heal(t, p, { modifier: -2 })',
          '  hint("复生祈祷（群体模式）：3m 范围内所有濒死目标获得 " + p + " 威力治疗（修正 -2）。招式结束后你强制结束自己的回合，且直到你的下一回合开始，你所有属性检定与豁免具有劣势、受到的所有攻击具有优势。")',
          '} else if (ring >= 6 && 预先复活) {',
          '  for (const t of targets) status(t, "复生祈祷·待命", 1)',
          '  hint("复生祈祷 6 环：目标获得 1 回合「自动复活」——期间其陷入濒死时自动受到一次来自你的本招式治疗效果（无需再消耗资源，即使你处于失能也可触发），随后移除；若其一次攻击的多个攻击掷骰间陷入濒死，则在攻击完全结束后再生效（前提未死亡）。")',
          '} else {',
          '  for (const t of targets) {',
          '    heal(t, p, {})',
          '    hint(t.name + "：获得 " + p + " 威力治疗；若因本招式脱离濒死状态，则不会丢失动作，且其可以选择立即解除自身的倒地状态。")',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：你处于濒死状态时，每长休一次可对自己使用本招式。")'
        ].join('\n')
      }
    ]
  },

  // 大地之力
  {
    schema: IR_SCHEMA,
    id: 'official.da-di-zhi-li',
    name: '大地之力',
    description:
      '2 环 90→150 地面特殊（12m 受威胁，点源 3m 半径 3m 高，6 环 4m 半径 12m 高）：敏捷豁免失败受伤 +2 层干燥（3 环 3 层、5 环 5 层），成功修正 -2；4 环对飞行属性 +2 修正且失败后魅力豁免失败特防 -20；6 环不伤友方，改为给予友方同威力护盾（地面，魅力，修正 -2）。',
    meta: { ring: 2, power: 90, elemType: '地面', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'const dry = ring >= 5 ? 5 : ring >= 3 ? 3 : 2',
          'hint("大地之力：12m 内地面指定点源 " + (ring >= 6 ? "4m 半径 12m 高" : "3m 半径 3m 高") + " 柱状范围内目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 6 && isAlly(caster, t)) {',
          '    shield(t, p, { power: true, type: "地面", mod: "魅力", modifier: -2 })',
          '    continue',
          '  }',
          '  const sv = save(t, "敏捷")',
          '  let mod = sv.ok ? -2 : 0',
          '  if (ring >= 4 && (t.types || []).indexOf("飞行") >= 0) mod += 2',
          '  damage(t, p, { type: "地面", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "干燥", dry)',
          '    if (ring >= 4 && !save(t, "魅力").ok) attrMod(t, "特防", -20)',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：本招式不会对友方造成伤害或负面效果，友方（选入列表）改为获得 " + p + " 威力护盾（地面，魅力，修正 -2）。")'
        ].join('\n')
      }
    ]
  },

  // 大地之拳
  {
    schema: IR_SCHEMA,
    id: 'official.da-di-zhi-quan',
    name: '大地之拳',
    description:
      '1 环 100→175 地面物理钝击（触及，6 环 3m）：视为近战普通攻击；2 环起体质豁免失败 +3 层干燥（5 环 5 层）；4 环力量豁免失败击退至多 3m；6 环攻击触及外目标时改为向自身方向牵引至多 3m。',
    meta: { ring: 1, power: 100, elemType: '地面', psType: '物理', costPP: 30 },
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
          '  const near = distance(caster, t) <= 1.5',
          '  damage(t, p, { type: "地面", aspect: "钝击", upcastBonus: false })',
          '  if (ring >= 2 && !save(t, "体质").ok) status(t, "干燥", ring >= 5 ? 5 : 3)',
          '  if (ring >= 4 && !save(t, "力量").ok) {',
          '    if (ring >= 6 && !near) pull(t, 3)',
          '    else push(t, 3)',
          '  }',
          '}',
          'hint("大地之拳：视为一次近战徒手或武器普通攻击。" + (ring >= 3 ? "3 环起可用 1 个攻击动作施放。" : "") + (ring >= 6 ? "6 环：可带动大地攻击 3m 内目标；攻击触及范围外目标且其力量豁免失败时，击退改为朝自身方向牵引至多 3m。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 大地之盾
  {
    schema: IR_SCHEMA,
    id: 'official.da-di-zhi-dun',
    name: '大地之盾',
    description:
      '3 环 100→130 地面护盾（自身周围 3m 友方，4 环 6m，5 环可 6m 内指定点）：沙尘暴 ≥5 层时伤害修正 +1；4 环持有者视为拥有沙暴适应；6 环沙尘暴 ≥5 层时回避 +3，可用 1 附赠动作施放（修正 -2）。',
    meta: { ring: 3, power: 100, elemType: '地面', costPP: 90 },
    params: [{ key: '附赠施放', label: '6 环：改用 1 个附赠动作施放（伤害修正 -2）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 100, 110, 120, 130][ring] ?? 100',
          'const bonus = ring >= 6 && 附赠施放',
          'const dustMod = (Number(env.get("沙尘暴")) || 0) >= 5 ? 1 : 0',
          'const mod = dustMod + (bonus ? -2 : 0)',
          'if (bonus) resource(caster, "bonusAction", -1)',
          'const rad = ring >= 4 ? 6 : 3',
          'hint("大地之盾：给予 " + rad + "m 范围内所有友方 " + p + " 威力护盾（地面）" + (ring >= 5 ? "；5 环起可在 6m 内指定任意一点，该点附近所有友方获得效果（请选中范围内友方，含自己）" : "（含自己，请选中范围内友方）") + (dustMod > 0 ? "；当前沙尘暴 ≥5 层 → 护盾修正 +1" : "") + (bonus ? "；6 环附赠施放 → 修正 -2" : "") + "。")',
          'for (const t of targets) {',
          '  shield(t, p, { power: true, type: "地面", modifier: mod })',
          '}',
          'if (ring >= 4) hint("4 环：持有该护盾的目标视为拥有沙暴适应。" + (ring >= 6 ? "6 环：持有护盾且处于 ≥5 层沙尘暴天气下时拥有回避 +3。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 大地掌控
  {
    schema: IR_SCHEMA,
    id: 'official.da-di-zhang-kong',
    name: '大地掌控',
    description:
      '2 环（每短休 1 次，4 环 2 次）：1 附赠 + 每环 15 PP 专注并获得 1 回合「蓄力」；专注且无蓄力时 1 动作 + 每环 30 PP 吸收大地之力：特攻/特防 +55、移动力 +4m 1 分钟（专注被打断无增益）；3 环起失去蓄力后可继续专注至多 10 回合，主动结束按回合数获得 35+10×回合 至多 +140 与 2×回合 至多 +10m；4 环专注期间每回合开始治疗自身 100；6 环周围 3m 友方也生效（治疗 -2，增益减半）。',
    meta: { ring: 2, power: 0, elemType: '光耀', costPP: 30, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [
      { key: '阶段', label: '选择阶段：「蓄力」（专注 + 1 回合蓄力）/「吸收」（获得 +55 与移动力 +4m）/「释放」（3 环起主动结束专注按回合数结算）', type: 'string', default: '蓄力' },
      { key: '专注回合数', label: '3 环「释放」/4 环：当前已专注的回合数（1–10）', type: 'number', default: 1 }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '大地掌控·蓄力', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 },
      { name: '大地掌控·增益', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const stage = String(阶段)',
          'if (stage === "蓄力") {',
          '  concentrate(caster)',
          '  status(caster, "大地掌控·蓄力", 1)',
          '  hint("大地掌控：1 附赠动作 + 每环位 15 PP，专注并获得 1 回合「大地掌控：蓄力」；专注且无蓄力时可用 1 动作 + 每环位 30 PP 吸收大地之力（特攻、特防 +55，移动力 +4m，持续 1 分钟）。专注被打断则不会获得增益。")',
          '} else if (stage === "吸收") {',
          '  attrMod(caster, "特攻", 55)',
          '  attrMod(caster, "特防", 55)',
          '  status(caster, "大地掌控·增益", 10)',
          '  hint("大地掌控（吸收）：特攻、特防 +55，移动力 +4m，持续 1 分钟。" + (ring >= 4 ? "4 环：专注期间每回合开始治疗自身 100 威力（光耀，体质）。" : "") + (ring >= 5 ? "5 环：HP 大于一半时专注豁免具有优势。" : "") + (ring >= 6 ? "6 环：效果同时作用于周围 3m 友方（治疗修正 -2，特攻/特防上升减半至 25，移动力上升减半至 +2m）。" : ""))',
          '  if (ring >= 6) {',
          '    for (const t of targets) {',
          '      if (t.code === caster.code || isAlly(caster, t)) continue',
          '      attrMod(t, "特攻", 25)',
          '      attrMod(t, "特防", 25)',
          '    }',
          '    hint("6 环：周围 3m 内友方（请选中）同时获得特攻/特防 +25、移动力 +2m（减半）与每回合 100 威力治疗（修正 -2）。")',
          '  }',
          '} else {',
          '  const rounds = Math.max(1, Math.min(10, Number(专注回合数) || 1))',
          '  const gain = Math.min(140, 35 + 10 * rounds)',
          '  const mov = Math.min(10, 2 * rounds)',
          '  attrMod(caster, "特攻", gain)',
          '  attrMod(caster, "特防", gain)',
          '  hint("大地掌控（3 环起主动结束专注）：专注 " + rounds + " 回合 → 特攻、特防 +" + gain + "（35+10×回合，至多 +140），移动力 +" + mov + "m（2×回合，至多 +10m），持续 1 分钟。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 大地波动
  {
    schema: IR_SCHEMA,
    id: 'official.da-di-bo-dong',
    name: '大地波动',
    description:
      '1 环 70（3 环 110）力场特殊（12m 受威胁）：若所在环境有 ≥5 层可触发场地/天气（电气/薄雾/精神/青草/幽暗/龙之场地，3 环起暴晒/下雨/下雪或冰雹/沙尘暴/起风或气压上升/起雾），效果对应属性 +1 修正并令目标豁免失败附加对应状态。',
    meta: { ring: 1, power: 70, elemType: '力场', psType: '特殊', costPP: 30 },
    params: [{ key: '环境状态', label: '≥5 层的环境状态名（「无」或 电气场地/薄雾场地/精神场地/青草场地/幽暗场地/龙之场地；3 环起 暴晒/下雨/下雪或冰雹/沙尘暴/起风或气压上升/起雾）', type: 'string', default: '无' }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '大地波动·迟滞', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -4 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 3 ? 110 : 70',
          'const key = String(环境状态)',
          'const infoMap = { "电气场地": ["电", "麻痹", "体质"], "薄雾场地": ["妖精", "迷离", "感知"], "精神场地": ["超能力", "困惑", "智力"], "青草场地": ["草", "束缚", "力量"], "幽暗场地": ["幽灵", "恍惚", "感知"], "龙之场地": ["龙", "畏缩", "感知"], "暴晒": ["火", "炎热", "体质"], "下雨": ["水", "潮湿", "体质"], "下雪或冰雹": ["冰", "寒冷", "体质"], "沙尘暴": ["岩石", "干燥", "体质"], "起风或气压上升": ["飞行", "移动力", "敏捷"], "起雾": ["一般", "命中", "体质"] }',
          'const info = infoMap[key]',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (info) {',
          '    damage(t, p, { type: info[0], modifier: 1, upcastBonus: false })',
          '    if (!save(t, info[2]).ok) {',
          '      if (info[1] === "束缚") status(t, "束缚", 2)',
          '      else if (info[1] === "移动力") { status(t, "大地波动·迟滞", 1); hint(t.name + "：移动力 -4m 持续 1 回合。") }',
          '      else if (info[1] === "命中") hint(t.name + "：命中 -5 持续 1 回合（请手动处理）。")',
          '      else status(t, info[1], 5)',
          '    }',
          '  } else {',
          '    damage(t, p, { type: "力场", upcastBonus: false })',
          '  }',
          '}',
          'if (info) hint("大地波动：触发「" + key + "」效果 → 伤害属性与属性一致加成变为 " + info[0] + "，伤害修正 +1。")',
          'if (ring >= 3) hint("3 环起额外可选：暴晒/下雨/下雪或冰雹/沙尘暴/起风或气压上升/起雾。")'
        ].join('\n')
      }
    ]
  },

  // 大地神力
  {
    schema: IR_SCHEMA,
    id: 'official.da-di-shen-li',
    name: '大地神力',
    description:
      '1 环 60→110 地面物理钝击（自身周围 3m，5 环 5m，仅敌方）：2 环可有背景场地时造成对应属性伤害（加成仍为地面）；3 环体质豁免失败 +3 层干燥或对应场地状态；4 环可集中 1 个目标（修正 +1、其豁免劣势、状态 6 层/束缚 2 回合）；6 环可调整某背景场地 ±2 层。',
    meta: { ring: 1, power: 60, elemType: '地面', psType: '物理', costPP: 30 },
    params: [
      { key: '背景场地', label: '2 环起：背景场地状态名（「无」/青草场地/电气场地/薄雾场地/精神场地/幽暗场地/龙之场地/失序场地）', type: 'string', default: '无' },
      { key: '集中精力', label: '4 环：集中攻击列表第一个目标（修正 +1、其体质豁免劣势、状态层数 6/束缚 2 回合）', type: 'bool', default: false },
      { key: '调整强度', label: '6 环：对背景场地强度调整值（-2 至 +2）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 60, 70, 80, 90, 100, 110][ring] ?? 60',
          'const rad = ring >= 5 ? 5 : 3',
          'const field = String(背景场地)',
          'const typeMap = { "青草场地": "草", "电气场地": "电", "薄雾场地": "妖精", "精神场地": "超能力", "幽暗场地": "幽灵", "龙之场地": "龙", "失序场地": "力场" }',
          'const stMap = { "青草场地": "束缚", "电气场地": "麻痹", "薄雾场地": "迷离", "精神场地": "困惑", "幽暗场地": "恍惚", "龙之场地": "畏缩", "失序场地": "共振" }',
          'const dmgType = ring >= 2 && typeMap[field] ? typeMap[field] : "地面"',
          'const main = targets[0]',
          'hint("大地神力：自身周围 " + rad + "m 内所有敌方目标（请选中范围内敌人）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const focus = ring >= 4 && 集中精力 && main && t.code === main.code',
          '  const opts = { type: dmgType, aspect: "钝击", modifier: focus ? 1 : 0, upcastBonus: false }',
          '  damage(t, p, opts)',
          '  if (ring >= 3) {',
          '    const svOpts = {}',
          '    if (focus) svOpts.dis = 1',
          '    if (!save(t, "体质", svOpts).ok) {',
          '      const st = stMap[field] ? stMap[field] : "干燥"',
          '      if (st === "束缚") status(t, "束缚", focus ? 2 : 1)',
          '      else status(t, st, focus ? 6 : 3)',
          '    }',
          '  }',
          '}',
          'if (ring >= 6 && stMap[field] && (Number(调整强度) || 0) !== 0) {',
          '  env.add(field, Number(调整强度) || 0)',
          '  hint("大地神力 6 环：背景场地「" + field + "」强度调整 " + (Number(调整强度) || 0) + " 层（限制在 0–10 层，调整到 0 层则直接消失）。")',
          '}',
          'if (dmgType !== "地面") hint("大地神力（2 环起）：造成 " + dmgType + " 属性伤害（属性一致加成仍为地面）。")'
        ].join('\n')
      }
    ]
  },

  // 大快朵颐
  {
    schema: IR_SCHEMA,
    id: 'official.da-kuai-duo-yi',
    name: '大快朵颐',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次，1 附赠动作，自身）：吃下树果或可食用物品发挥效果，物防 +35（4 环 +45、6 环 +55）；3 环起效果生效 2 次（6 环 4 次）；可用附赠动作使用原本需 1 动作的道具。',
    meta: { ring: 1, power: 0, elemType: '一般', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const buff = ring >= 6 ? 55 : ring >= 4 ? 45 : 35',
          'attrMod(caster, "物防", buff)',
          'hint("大快朵颐：物防 +" + buff + "；吃下的树果/道具效果生效 " + (ring >= 6 ? 4 : ring >= 3 ? 2 : 1) + " 次（特殊效果可否重复触发由 DM 判断）；可用 1 附赠动作使用原本需 1 动作的道具。")'
        ].join('\n')
      }
    ]
  },

  // 大愤慨
  {
    schema: IR_SCHEMA,
    id: 'official.da-fen-kai',
    name: '大愤慨',
    description:
      '4 环（1 附赠动作，触及）：进入「大愤慨」3 回合：获得 1 个额外攻击动作，但只能使用对应环位的「大愤慨：攻击」，不能使用其他招式/普通攻击/道具/专注；状态结束进入混乱 3 回合；可用于借机攻击且不受环位限制。',
    meta: { ring: 4, power: 0, elemType: '火', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '大愤慨', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const turns = ring >= 6 ? 3 : 3',
          'status(caster, "大愤慨", turns)',
          'resource(caster, "attackAction", 1)',
          'hint("大愤慨：进入状态 3 回合——期间获得 1 个额外攻击动作，但只能使用环位等于本招式环位的「大愤慨：攻击」，无法进行常规普通攻击、使用道具、职业技能或其他招式/法术，也不能专注；状态结束时进入混乱 3 回合。可用于借机攻击且不受环位限制（可永久/临时升环以使用更高环位的大愤慨：攻击）。")'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "大愤慨") {',
          '  status(caster, "混乱", 3)',
          '  hint("大愤慨状态结束：进入混乱 3 回合。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 大愤慨：攻击
  {
    schema: IR_SCHEMA,
    id: 'official.da-fen-kai-gong-ji',
    name: '大愤慨：攻击',
    description:
      '4 环（1 攻击动作，每环 0 PP，触及）：对触及内目标进行一次近战徒手普通攻击，造成 115 威力火物理钝击（升环每环 +15），视为徒手普通攻击但可获得属性一致加成；不能直接升环施放，只能通过升环大愤慨使用。',
    meta: { ring: 4, power: 115, elemType: '火', psType: '物理', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 115 + 15 * Math.max(0, ring - 4)',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "火", aspect: "钝击", upcastBonus: false })',
          '}',
          'hint("大愤慨：攻击：视为一次徒手普通攻击（伤害性相可随武器/肢体变化），可获得属性一致加成；只能通过临时升环「大愤慨」来使用更高环位版本。")'
        ].join('\n')
      }
    ]
  },

  // 大扫除
  {
    schema: IR_SCHEMA,
    id: 'official.da-sao-chu',
    name: '大扫除',
    description:
      '2 环（1 动作，自身）：清理 3m（4 环 4m、6 环 6m）半径内所有陷阱、替身类效果与普通场地状态（每个进行敏捷对抗检定）；每成功清理 1 个获得可叠加物攻 +10（6 环 +15）；4 环获得移动力 +2m 3 回合（每清理 1 个额外 +1m）；6 环可位移至范围内任一可到达地点（不招致借机）。',
    meta: { ring: 2, power: 0, elemType: '一般', costPP: 60 },
    params: [{ key: '清理数量', label: '成功清理的陷阱/场地/替身数量', type: 'number', default: 0 }],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '大扫除·轻身', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 2 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const count = Math.max(0, Math.floor(Number(清理数量) || 0))',
          'const gain = ring >= 6 ? 15 : 10',
          'const rad = ring >= 6 ? 6 : ring >= 4 ? 4 : 3',
          'if (count > 0) attrMod(caster, "物攻", gain * count)',
          'if (ring >= 4) status(caster, "大扫除·轻身", 3)',
          'hint("大扫除：清理自身 " + rad + "m 半径内所有陷阱、替身类效果与普通场地状态——对每个目标进行一次敏捷对抗检定（对抗施法者施法关键属性，无施法者由 DM 设定），成功则解除/清除（失败不会触发陷阱）。成功清理 " + count + " 个 → 物攻 +" + (gain * count) + "（可叠加）" + (ring >= 4 ? "；获得移动力 +" + (2 + count) + "m，持续 3 回合（多次仅保留一个）" : "") + "。" + (ring >= 6 ? "6 环：使用后可消耗等量移动力位移至招式范围内任一可到达地点（不招致借机攻击）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 大灾难
  {
    schema: IR_SCHEMA,
    id: 'official.da-zai-nan',
    name: '大灾难',
    description:
      '3 环 170→215 恶特殊（12m 受威胁，点周围 3m）：每目标各进行敏捷、体质、感知豁免一次——通过 1 次伤害 -2、通过 2 次 -6、通过 3 次不受伤害；HP 大于一半时三次豁免均劣势；4 环可选黯蚀伤害；5 环受伤者额外感知豁免失败按未通过次数 +3 层恍惚（全未通过则改为恐慌 1 回合并强制离开区域）；6 环自动触发且全未通过触发时范围扩至 5m 且修正 +1。',
    meta: { ring: 3, power: 170, elemType: '恶', psType: '特殊', costPP: 90 },
    params: [
      { key: '黯蚀属性', label: '4 环：改为造成黯蚀属性伤害（属性一致加成随之变为黯蚀）', type: 'bool', default: false },
      { key: '六环全未通过触发', label: '6 环：有目标前三次豁免均未通过（范围扩至 5m 且伤害修正 +1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 170, 190, 200, 215][ring] ?? 170',
          'const elem = ring >= 4 && 黯蚀属性 ? "黯蚀" : "恶"',
          'const fullFail = ring >= 6 && 六环全未通过触发',
          'const rad = fullFail ? 5 : 3',
          'hint("大灾难：12m 内指定点周围 " + rad + "m 范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const svOpts = {}',
          '  if (t.hpRatio > 0.5) svOpts.dis = 1',
          '  let fails = 0',
          '  if (!save(t, "敏捷", svOpts).ok) fails++',
          '  if (!save(t, "体质", svOpts).ok) fails++',
          '  if (!save(t, "感知", svOpts).ok) fails++',
          '  if (fails === 0) continue',
          '  const mod = (fails === 2 ? -2 : fails === 1 ? -6 : 0) + (fullFail ? 1 : 0)',
          '  damage(t, p, { type: elem, noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (ring >= 5) {',
          '    const trigger = ring >= 6 || !save(t, "感知").ok',
          '    if (trigger) {',
          '      if (fails === 3) {',
          '        status(t, "恐慌", 1)',
          '        hint(t.name + "：三次豁免全未通过 → 恐慌 1 回合（期间自身回合开始若处于伤害区域内，必须用足够移动力沿最短安全路线离开，期间只能跳跃/疾走/撤离）。")',
          '      } else {',
          '        status(t, "恍惚", fails * (ring >= 6 ? 5 : 3))',
          '      }',
          '    }',
          '  }',
          '}',
          'if (fullFail) hint("6 环：有目标前三次豁免均未通过 → 伤害范围扩大至 5m 且本次伤害修正 +1（每次施放仅生效一次）。")'
        ].join('\n')
      }
    ]
  },

  // 太晶爆发
  {
    schema: IR_SCHEMA,
    id: 'official.tai-jing-bao-fa',
    name: '太晶爆发',
    description:
      '1 环 80 一般物理钝击或特殊（6m 受威胁；升环至 6 环每环 +15、超过 6 环每环 +10）：太晶化时属性与伤害变为太晶属性；星晶时自选一致属性、造成无属性伤害、+1 修正且对太晶化目标额外 +1，使用后获得可叠加物攻/特攻 -15。',
    meta: { ring: 1, power: 80, elemType: '一般', psType: '物理', costPP: 30 },
    params: [
      { key: '伤害类别', label: '选择「物理（钝击）」或「特殊」', type: 'string', default: '物理' },
      { key: '太晶属性', label: '太晶化时的太晶属性（「无」/属性名/「星晶」）', type: 'string', default: '无' },
      { key: '目标太晶化', label: '目标处于太晶化状态（星晶时额外 +1 修正）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring <= 6 ? 80 + 15 * (ring - 1) : 155 + 10 * (ring - 6)',
          'const phys = String(伤害类别) !== "特殊"',
          'const cryst = String(太晶属性)',
          'const star = cryst === "星晶"',
          'const type = star ? "无属性" : cryst !== "无" ? cryst : "一般"',
          'const mod = star ? 1 + (目标太晶化 ? 1 : 0) : 0',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: type, modifier: mod, upcastBonus: false }',
          '  if (phys) { opts.aspect = "钝击"; opts.attack = "物攻"; opts.def = "物防" }',
          '  else { opts.attack = "特攻"; opts.def = "特防" }',
          '  damage(t, p, opts)',
          '}',
          'if (star) {',
          '  attrMod(caster, "物攻", -15)',
          '  attrMod(caster, "特攻", -15)',
          '  hint("太晶爆发（星晶）：自选一致属性、造成无属性伤害、伤害修正 +1" + (目标太晶化 ? "（对太晶化目标再 +1）" : "") + "；使用后获得可叠加的物攻、特攻 -15。")',
          '} else if (cryst !== "无") hint("太晶爆发：" + cryst + " 太晶化 → 伤害属性与属性一致加成变为 " + cryst + "。")'
        ].join('\n')
      }
    ]
  },

  // 太阳拳
  {
    schema: IR_SCHEMA,
    id: 'official.tai-yang-quan',
    name: '太阳拳',
    description:
      '1 环 85→175 光耀物理钝击（触及）：视为徒手近战普通攻击；魅力豁免失败 +2 层破防（2 环 3 层、5 环 5 层）；3 环暴击阈值 -1；4 环目标每 5 层破防攻击原始掷骰 +1（最多 20），6 环每 3 层。',
    meta: { ring: 1, power: 85, elemType: '光耀', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const brk = ring >= 5 ? 5 : ring >= 2 ? 3 : 2',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "光耀", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 3) opts.critThreshold = 19',
          '  if (ring >= 4) {',
          '    const b = Number(t.status("破防")) || 0',
          '    const bonus = Math.min(20, Math.floor(b / (ring >= 6 ? 3 : 5)))',
          '    if (bonus > 0) opts.naturalBonus = bonus',
          '  }',
          '  damage(t, p, opts)',
          '  if (!save(t, "魅力").ok) status(t, "破防", brk)',
          '}',
          'hint("太阳拳：视为一次徒手近战普通攻击（伤害性相可随拳头变化）。")'
        ].join('\n')
      }
    ]
  },

  // 奇异之风
  {
    schema: IR_SCHEMA,
    id: 'official.qi-yi-zhi-feng',
    name: '奇异之风',
    description:
      '1 环 50→110 属性特殊（自身 3m，2 环 6m 指定点，4 环 12m；指定点时受受威胁影响）：进行 DC 99 施法属性技术检定，成功获得物攻/物防/特攻/特防 +35 与移动力 +2m 1 分钟（每长休一次，失败不消耗次数）；3 环起感知豁免失败 +2 层恍惚（6 环 5 层）；4 环可选目标不受影响；5 环每长休一次产生 8 层起风 3 回合；6 环起风 ≥8 可攻击范围内任意目标且失败后 DC -20。',
    meta: { ring: 1, power: 50, elemType: '黯蚀', psType: '特殊', costPP: 30 },
    params: [
      { key: '属性', label: '招式属性与属性一致加成：「黯蚀」/「幽灵」/「飞行」', type: 'string', default: '黯蚀' },
      { key: '技术检定成功', label: 'DC 99 施法属性技术检定成功（大成功）', type: 'bool', default: false },
      { key: '产生起风', label: '5 环：每长休一次，施放后产生 60m 内指定方向 8 层起风 3 回合', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '奇异之风·轻步', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 2 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 80, 90, 100, 110][ring] ?? 50',
          'const elem = ["飞行", "幽灵", "黯蚀"].indexOf(String(属性)) >= 0 ? String(属性) : "黯蚀"',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  let svOk = true',
          '  if (ring >= 3) svOk = save(t, "感知").ok',
          '  damage(t, p, { type: elem, noAttackRoll: true, upcastBonus: false })',
          '  if (ring >= 3 && !svOk) status(t, "恍惚", ring >= 6 ? 5 : 2)',
          '}',
          'if (技术检定成功) {',
          '  attrMod(caster, "物攻", 35)',
          '  attrMod(caster, "物防", 35)',
          '  attrMod(caster, "特攻", 35)',
          '  attrMod(caster, "特防", 35)',
          '  status(caster, "奇异之风·轻步", 10)',
          '  hint("奇异之风：DC 99 技术检定成功 → 物攻、物防、特攻、特防 +35，移动力 +2m，持续 1 分钟（每长休仅一次，失败不消耗次数）。")',
          '}',
          'if (ring >= 5 && 产生起风) hint("奇异之风 5 环：以你为中心 60m 内获得指定方向 8 层起风气候 3 回合（你与友方不受实体飞行物射程减半与困难地形影响；每长休一次）。")',
          'if (ring >= 2) hint("2 环起施法距离 6m 指定点（4 环 12m）；施法点不是自身时本招式受受威胁状态影响。")',
          'if (ring >= 6) hint("6 环：在 ≥8 层起风或气压上升下可攻击起风范围内任意目标；每次使用后若技术检定未成功，后续该检定 DC -20（可叠加直到成功，成功后可选择是否重置回 99）。")'
        ].join('\n')
      }
    ]
  },

  // 奔雷祝福
  {
    schema: IR_SCHEMA,
    id: 'official.ben-lei-zhu-fu',
    name: '奔雷祝福',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次，6m，6 环 12m）：使目标移动力 +4m 持续 5 回合（3 环 +6m、6 环 +8m）；4 环先解除目标的减速/踉跄/束缚/擒抱等状态再给予加成。',
    meta: { ring: 1, power: 0, elemType: '电', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '奔雷祝福·4', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 },
      { name: '奔雷祝福·6', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 6 },
      { name: '奔雷祝福·8', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 8 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const mov = ring >= 6 ? 8 : ring >= 3 ? 6 : 4',
          'const stName = mov === 8 ? "奔雷祝福·8" : mov === 6 ? "奔雷祝福·6" : "奔雷祝福·4"',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 4) {',
          '    if (t.hasStatus("束缚")) removeStatus(t, "束缚")',
          '    if (t.hasStatus("擒抱")) releaseGrapple(t)',
          '    hint(t.name + "：4 环 — 先解除移动力减少/踉跄/束缚/擒抱等状态，再获得移动力加成。")',
          '  }',
          '  status(t, stName, 5)',
          '}',
          'hint("奔雷祝福：目标移动力 +" + mov + "m，持续 5 回合；" + (ring >= 6 ? "6 环施法距离 12m。" : "施法距离 6m。"))'
        ].join('\n')
      }
    ]
  },

  // 妒火
  {
    schema: IR_SCHEMA,
    id: 'official.du-huo',
    name: '妒火',
    description:
      '1 环 50（2 环 70、3 环 85、4 环 95）火特殊（12m 受威胁）：感知豁免失败 +5 层灼伤（2 环 8 层、4 环 10 层）；若目标自上回合起（3 环起两回合）获得过能力等级提升，则豁免劣势且灼伤翻倍，否则豁免优势。',
    meta: { ring: 1, power: 50, elemType: '火', psType: '特殊', costPP: 30 },
    params: [{ key: '目标获得过提升', label: '目标自规定时间起获得过任意能力变化等级提升', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 85, 95, 95, 95][ring] ?? 50',
          'const base = ring >= 4 ? 10 : ring >= 2 ? 8 : 5',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "火", upcastBonus: false })',
          '  const svOpts = {}',
          '  if (目标获得过提升) svOpts.dis = 1',
          '  else svOpts.adv = 1',
          '  if (!save(t, "感知", svOpts).ok) status(t, "灼伤", 目标获得过提升 ? base * 2 : base)',
          '}',
          'hint("妒火：3 环起判定时间范围为自你上两回合开始起；目标获得过能力变化等级提升则感知豁免劣势且灼伤翻倍，否则豁免优势。")'
        ].join('\n')
      }
    ]
  },

  // 妖媚打击
  {
    schema: IR_SCHEMA,
    id: 'official.yao-mei-da-ji',
    name: '妖媚打击',
    description:
      '1 环 100→175 妖精物理钝击（触及）：视为近战普通攻击；2 环感知豁免失败 +3 层迷离（5 环 5 层）；4 环敏捷豁免失败物防 -20；6 环魅力豁免失败特防 -20，且目标处于迷离时攻击原始掷骰不低于其迷离层数（最多计 15 层）。',
    meta: { ring: 1, power: 100, elemType: '妖精', psType: '物理', costPP: 30 },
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
          '  const opts = { type: "妖精", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 6) {',
          '    const lay = Math.min(15, Number(t.status("迷离")) || 0)',
          '    if (lay > 0) opts.naturalFloor = lay',
          '  }',
          '  damage(t, p, opts)',
          '  if (ring >= 2 && !save(t, "感知").ok) status(t, "迷离", ring >= 5 ? 5 : 3)',
          '  if (ring >= 4 && !save(t, "敏捷").ok) attrMod(t, "物防", -20)',
          '  if (ring >= 6 && !save(t, "魅力").ok) attrMod(t, "特防", -20)',
          '}',
          'hint("妖媚打击：视为一次近战徒手或武器普通攻击；3 环起可用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 妖精之锁
  {
    schema: IR_SCHEMA,
    id: 'official.yao-jing-zhi-suo',
    name: '妖精之锁',
    description:
      '3 环（12m 受威胁，1 动作，专注至多 10 回合）：指定一点创造半径 0.5–3m 封锁区域，区域内所有目标（含友方不含自己）无法离开；区域可被攻击，受攻击时进行等同专注豁免，失败则区域被打破。',
    meta: { ring: 3, power: 0, elemType: '妖精', costPP: 90 },
    params: [{ key: '半径', label: '封锁区域半径（0.5–3m）', type: 'number', default: 1.5 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const rad = Math.max(0.5, Math.min(3, Number(半径) || 1.5))',
          'concentrate(caster)',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "妖精之锁", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'hint("妖精之锁：在 12m 内指定点创造半径 " + rad + "m 的封锁区域（专注至多 10 回合）：区域内所有目标（含友方，不含你自己）都无法离开此区域。区域内外的目标均可攻击该区域，区域也会被敌方范围攻击影响；区域受到攻击时你需进行一次等同若受到该伤害时的专注豁免，若失败则区域被打破（请手动移除区域并结束专注）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) zone.remove("妖精之锁", { owner: caster })'
        ].join('\n')
      }
    ]
  },

  // 妖魅诅咒
  {
    schema: IR_SCHEMA,
    id: 'official.yao-mei-zu-zhou',
    name: '妖魅诅咒',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次，6m，6 环 12m）：魅力豁免失败特防 -35（3 环 -45、6 环 -70）；豁免成功则本次使用次数不被消耗；4 环起失败者本场战斗受到的下一次攻击获得优势。',
    meta: { ring: 1, power: 0, elemType: '妖精', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const drop = ring >= 6 ? 70 : ring >= 3 ? 45 : 35',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "魅力").ok) {',
          '    attrMod(t, "特防", -drop)',
          '    if (ring >= 4) hint(t.name + "：4 环 — 本场战斗其受到的下一次攻击获得优势。")',
          '  } else {',
          '    hint(t.name + " 魅力豁免成功：本招式本次使用次数不会被消耗（请手动返还次数）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  }
]
