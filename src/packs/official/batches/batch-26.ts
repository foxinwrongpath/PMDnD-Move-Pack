/**
 * 批次 26（20 招）：岩石打磨 / 岩石炮 / 岩石爆击 / 岩石铠甲 / 巨兽弹 / 巨兽斩 / 巨剑突击 /
 * 巨力锤 / 巨力锤：攻击 / 巨声 / 巨龙威能 / 巨龙威能：光束 / 巨龙威能：能量爆破 / 帮助 /
 * 幽冥光束 / 幽冥狙击 / 幽冥镖 / 幽影盾 / 幽影背刺 / 广域战力。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_26: MoveProgram[] = [
  // 岩石打磨
  {
    schema: IR_SCHEMA,
    id: 'official.yan-shi-da-mo',
    name: '岩石打磨',
    description:
      '1 环（每短休 1 次，2 环 2 次、4 环 3 次，1 动作，自身）：移动力 +4m（3 环 +6m、5 环 +8m）持续 1 分钟；使用前可使物攻/物防/特攻/特防弱化朝基准回归至多 25 层（6 环 70 层，每 5 层一档）；3 环可移除自身直接的回避下降与移动力下降状态。',
    meta: { ring: 1, power: 0, elemType: '岩石', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [{ key: '弱化回归', label: '使用前使物攻/物防/特攻/特防弱化朝基准回归的层数（0–25，6 环 0–70，按 5 层一档）', type: 'number', default: 0 }],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '岩石打磨·轻身4', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 },
      { name: '岩石打磨·轻身6', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 6 },
      { name: '岩石打磨·轻身8', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 8 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const mov = ring >= 5 ? 8 : ring >= 3 ? 6 : 4',
          'const cap = ring >= 6 ? 70 : 25',
          'let reg = Math.max(0, Math.min(cap, Math.floor((Number(弱化回归) || 0) / 5) * 5))',
          'let healed = 0',
          'for (const stat of ["物攻", "物防", "特攻", "特防"]) {',
          '  if (reg <= 0) break',
          '  const cur = levelOf(caster, stat)',
          '  const base = levelBaseOf(caster, stat)',
          '  if (cur < base) {',
          '    const step = Math.min(reg, base - cur)',
          '    levelMod(caster, stat, step)',
          '    reg -= step',
          '    healed += step',
          '  }',
          '}',
          'const stName = mov === 8 ? "岩石打磨·轻身8" : mov === 6 ? "岩石打磨·轻身6" : "岩石打磨·轻身4"',
          'status(caster, stName, 10)',
          'hint("岩石打磨：移动力 +" + mov + "m，持续 1 分钟；已使能力弱化向基准回归 " + healed + " 层。" + (ring >= 3 ? "3 环：使用前可移除自身所有直接的回避下降与移动力下降状态（请手动移除）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 岩石炮
  {
    schema: IR_SCHEMA,
    id: 'official.yan-shi-pao',
    name: '岩石炮',
    description:
      '5 环 200（6 环 215）岩石物理钝击（12m 受威胁，路径 3m 宽 + 落点 5m 范围）：敏捷豁免失败受伤、成功修正 -2；爆炸范围获得 5 层沙尘暴 5 回合；使用后自身失能 2 回合（无法驱散）；6 环不伤友方，失败 +10 层干燥并倒地、成功 5 层干燥。',
    meta: { ring: 5, power: 200, elemType: '岩石', psType: '物理', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 215 : 200',
          'hint("岩石炮：12m 内指定点（路径 3m 宽及落点 5m 范围内所有目标，重叠不累加，请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 6 && isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "岩石", aspect: "钝击", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (ring >= 6) {',
          '    if (!sv.ok) { status(t, "干燥", 10); status(t, "倒地", 1) }',
          '    else status(t, "干燥", 5)',
          '  }',
          '}',
          'env.set("沙尘暴", 5)',
          'status(caster, "失能", 2)',
          'hint("岩石炮：爆炸范围内获得 5 层沙尘暴，持续 5 回合；使用后自身陷入失能 2 回合（无法被驱散）。" + (ring >= 6 ? "6 环：不对友方造成伤害；路径上命中的目标若力量豁免（劣势）失败则被岩石带至目标点，并在爆炸时统一结算敏捷豁免与伤害；失败者 +10 层干燥并倒地，成功者 +5 层干燥。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 岩石爆击
  {
    schema: IR_SCHEMA,
    id: 'official.yan-shi-bao-ji',
    name: '岩石爆击',
    description:
      '1 环（6m 受威胁）：连续发射 1+1d4（4 环 2+1d4）颗岩石，每颗 25→50 岩石物理钝击（每升一环 +5）；2 环连续攻击中至少 4 次原始掷骰 ≥10（5 环起为掷骰结果 ≥10）且伤害>0 则目标体质豁免失败昏迷 1 回合；3 环 ≥1 次伤害则体质豁免失败干燥=受击次数；6 环对目标周围 1.5m 其他目标同威力 -1（仅伤害）。',
    meta: { ring: 1, power: 25, elemType: '岩石', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 25 + 5 * (ring - 1)',
          'const count = (ring >= 4 ? 2 : 1) + randInt(1, 4)',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (t.code === caster.code) continue',
          '  if (i > 0 && !(ring >= 6)) continue',
          '  if (i > 0) {',
          '    damage(t, p, { type: "岩石", aspect: "穿刺", modifier: -1, upcastBonus: false })',
          '    continue',
          '  }',
          '  let hits = 0',
          '  let high = 0',
          '  for (let k = 0; k < count; k++) {',
          '    const nat = rollAttackNatural()',
          '    const r = damage(t, p, { type: "岩石", aspect: "钝击", natural: nat, upcastBonus: false })',
          '    if (r.damage > 0) {',
          '      hits++',
          '      if (ring >= 5 ? Number(r.rawRoll) >= 10 : nat >= 10) high++',
          '    }',
          '  }',
          '  if (ring >= 2 && high >= 4 && !save(t, "体质").ok) status(t, "昏迷", 1)',
          '  if (ring >= 3 && hits > 0 && !save(t, "体质").ok) status(t, "干燥", hits)',
          '}',
          'hint("岩石爆击：向单一目标发射 " + count + " 颗岩石（每颗 " + p + " 威力）；6 环对目标周围 1.5m 其他目标（列表其余目标）造成同威力 -1 穿刺伤害。")'
        ].join('\n')
      }
    ]
  },

  // 岩石铠甲
  {
    schema: IR_SCHEMA,
    id: 'official.yan-shi-kai-jia',
    name: '岩石铠甲',
    description:
      '1 环 100→200 岩石护盾（自身）：存在期间回避 +2（4 环 +4）；2 环起触及内友方也获同威力护盾（修正 -4，5 环 -2）；3 环护盾存在期间受地形/天气/场地/持续型招式伤害 -2；6 环友方范围扩大至触及 +1.5m 且属性克制伤害修正不超过 +0.5。',
    meta: { ring: 1, power: 100, elemType: '岩石', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 130, 155, 175, 190, 200][ring] ?? 100',
          'shield(caster, p, { power: true, type: "岩石", mod: "体质" })',
          'if (ring >= 2) {',
          '  const fmod = ring >= 5 ? -2 : -4',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || !isAlly(caster, t)) continue',
          '    shield(t, p, { power: true, type: "岩石", mod: "体质", modifier: fmod })',
          '  }',
          '}',
          'hint("岩石铠甲：给予自身 " + p + " 威力护盾（岩石，体质），存在期间回避 +" + (ring >= 4 ? 4 : 2) + "（请手动应用回避修正）。" + (ring >= 2 ? "2 环起触及内其他友方（请选中）也获得同威力护盾（修正 " + (ring >= 5 ? -2 : -4) + "，无其他特殊效果）" + (ring >= 6 ? "，6 环范围扩大至触及 +1.5m" : "") + "。" : "") + (ring >= 3 ? "3 环：护盾存在期间受到地形/天气/场地/大范围持续型招式的伤害修正 -2。" : "") + (ring >= 6 ? "6 环：护盾存在期间受到的属性克制伤害修正不会大于 +0.5。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 巨兽弹
  {
    schema: IR_SCHEMA,
    id: 'official.ju-shou-tan',
    name: '巨兽弹',
    description:
      '1 环 115→230 钢物理钝击（触及，1 动作）：敏捷豁免失败受伤、成功修正 -2；目标大型+ 豁免劣势、巨型+ 自动失败且伤害修正额外 +2；2 环起失败 +3 层共振（5 环 5 层且成功也 2 层）；3 环可蓄力专注 10 回合（冲击波范围加成）；4 环对护盾/屏障伤害翻倍；6 环可用物防代替物攻击算且专注时获得 2×种族等级 刚毅与专注优势。',
    meta: { ring: 1, power: 115, elemType: '钢', psType: '物理', costPP: 30 },
    params: [
      { key: '目标体型', label: '目标体型：「中型及以下」/「大型」/「巨型」', type: 'string', default: '中型及以下' },
      { key: '物防计算', label: '6 环：改用物防代替物攻计算伤害', type: 'bool', default: false },
      { key: '蓄力冲撞', label: '3 环：蓄力后冲撞（对目标周围 1.5m 其他单位额外结算，修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 115, 150, 180, 200, 220, 230][ring] ?? 115',
          'const size = String(目标体型)',
          'hint("巨兽弹：触及内目标（1 动作，近战徒手/武器攻击）。")',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const isMain = i === 0',
          '  if (!isMain && !(ring >= 3 && 蓄力冲撞)) continue',
          '  let ok = false',
          '  if (isMain) {',
          '    if (size === "巨型") ok = false',
          '    else {',
          '      const svOpts = {}',
          '      if (size === "大型") svOpts.dis = 1',
          '      ok = save(t, "敏捷", svOpts).ok',
          '    }',
          '  } else {',
          '    ok = save(t, "敏捷").ok',
          '  }',
          '  const mod = (isMain && size === "巨型" ? 2 : 0) + (ok ? -2 : 0) + (isMain ? 0 : -2)',
          '  const opts = { type: "钢", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '  if (ring >= 4) opts.shieldRatio = 2',
          '  if (ring >= 6 && 物防计算) { opts.attack = "物防"; opts.def = "物防" }',
          '  else { opts.attack = "物攻"; opts.def = "物防" }',
          '  damage(t, p, opts)',
          '  if (isMain) {',
          '    if (!ok && ring >= 2) {',
          '      status(t, "共振", ring >= 5 ? 5 : 3)',
          '    }',
          '    if (ring >= 5 && ok) status(t, "共振", 2)',
          '  }',
          '}',
          'hint("巨兽弹：目标体型大型及以上敏捷豁免劣势，巨型及以上自动失败且伤害修正额外 +2；2 环起失败 +3 层共振（5 环 5 层，成功也 2 层）。" + (ring >= 3 ? "3 环蓄力：1 附赠动作 + PP 专注至多 10 回合，期间可用 1 动作（不耗 PP）冲撞目标并产生冲击波（周围 1.5m 其他单位同效果修正 -2），冲撞后结束专注；每保持 1 回合或主动延长可增加施法距离（最多 9m）。" : "") + (ring >= 6 ? "6 环：专注时获得 " + (2 * (Number(caster.raceLevel) || 1)) + " 层刚毅且专注豁免具有优势。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 巨兽斩
  {
    schema: IR_SCHEMA,
    id: 'official.ju-shou-zhan',
    name: '巨兽斩',
    description:
      '1 环 115→230 钢物理挥砍（触及，1 动作）：敏捷豁免失败受伤、成功修正 -2；目标大型+ 劣势、巨型+ 自动失败且 +2；2/5 环共振；3 环可蓄力专注 10 回合后横扫（2 倍宽 × 施法距离范围，修正 -2）；4 环对护盾/屏障伤害翻倍；6 环命中后能量爆炸（目标及周围 2m 除你外，力场物理 钢/力量，修正 -6，主目标自动失败并倒地）。',
    meta: { ring: 1, power: 115, elemType: '钢', psType: '物理', costPP: 30 },
    params: [
      { key: '目标体型', label: '目标体型：「中型及以下」/「大型」/「巨型」', type: 'string', default: '中型及以下' },
      { key: '横扫形态', label: '3 环：蓄力后横向斩击，对前方 2 倍施法距离宽 × 施法距离远所有目标结算（修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 115, 150, 180, 200, 220, 230][ring] ?? 115',
          'const size = String(目标体型)',
          'const sweep = ring >= 3 && 横扫形态',
          'hint("巨兽斩：触及内目标（1 动作，近战武器攻击）。")',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const isMain = i === 0',
          '  let ok = false',
          '  if (isMain && !sweep) {',
          '    if (size === "巨型") ok = false',
          '    else {',
          '      const svOpts = {}',
          '      if (size === "大型") svOpts.dis = 1',
          '      ok = save(t, "敏捷", svOpts).ok',
          '    }',
          '  } else {',
          '    ok = save(t, "敏捷").ok',
          '  }',
          '  const mod = (isMain && !sweep && size === "巨型" ? 2 : 0) + (ok ? -2 : 0) + (sweep ? -2 : 0)',
          '  const opts = { type: "钢", aspect: "挥砍", modifier: mod, upcastBonus: false }',
          '  if (ring >= 4) opts.shieldRatio = 2',
          '  damage(t, p, opts)',
          '  if (!ok && ring >= 2) status(t, "共振", ring >= 5 ? 5 : 3)',
          '  else if (ok && ring >= 5) status(t, "共振", 2)',
          '  if (ring >= 6) {',
          '    const eOk = isMain && !sweep ? false : save(t, "敏捷").ok',
          '    if (!eOk) {',
          '      damage(t, p, { type: "力场", aspect: "钝击", attack: "力量", def: "物防", noAttackRoll: true, modifier: sweep ? -8 : -6, upcastBonus: false })',
          '      status(t, "倒地", 1)',
          '    }',
          '  }',
          '}',
          'hint("巨兽斩：目标体型大型及以上敏捷豁免劣势，巨型及以上自动失败且伤害修正额外 +2。" + (ring >= 3 ? "3 环蓄力：1 附赠动作 + PP 专注至多 10 回合，期间可用 1 动作不耗 PP 横扫前方 2 倍施法距离宽 × 施法距离远区域（修正 -2），之后结束专注；每保持 1 回合或主动延长可增加施法距离（最多 9m）。" : "") + (ring >= 6 ? "6 环：能量爆炸（力场物理，钢，力量，修正 -6）；蓄力横扫时爆炸范围变为整个横扫范围（无主目标，额外 -2）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 巨剑突击
  {
    schema: IR_SCHEMA,
    id: 'official.ju-jian-tu-ji',
    name: '巨剑突击',
    description:
      '2 环 110→175 龙物理挥砍（触及）：可选鲁莽攻击（本攻击优势，但直到下回合开始敌人对你所有攻击也优势）；3 环可甩剑突进 4m（性相改穿刺、招致借机、DC 12+环 敏捷检定失败则攻击后倒地）；4 环感知豁免失败 +3 层畏缩（暴击 5 层）；5 环可用攻击动作；6 环本回合所有攻击优势可叠加至多 3。',
    meta: { ring: 2, power: 110, elemType: '龙', psType: '物理', costPP: 60 },
    params: [
      { key: '鲁莽攻击', label: '2/6 环：本攻击优势（直到下回合开始敌人对你所有攻击也优势）', type: 'bool', default: false },
      { key: '甩剑突进', label: '3 环：不耗移动力地向 4m 内目标突进（性相变穿刺，招致借机攻击）', type: 'bool', default: false },
      { key: '敏捷检定失败', label: '3 环突进时 DC 12+环位 敏捷检定失败（攻击后倒地）', type: 'bool', default: false },
      { key: '六环叠加', label: '6 环：本回合所有攻击优势的叠加层数（0–3）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'const asp = ring >= 3 && 甩剑突进 ? "穿刺" : "挥砍"',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "龙", aspect: asp, upcastBonus: false }',
          '  let advN = 0',
          '  if (鲁莽攻击 && ring >= 2) advN += 1',
          '  if (ring >= 6) advN += Math.min(3, Math.max(0, Number(六环叠加) || 0))',
          '  if (advN > 0) opts.adv = advN',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 4 && !save(t, "感知").ok) status(t, "畏缩", r.crit ? 5 : 3)',
          '}',
          'if (ring >= 3 && 甩剑突进 && 敏捷检定失败) status(caster, "倒地", 1)',
          'if (鲁莽攻击) hint("巨剑突击：鲁莽攻击 — 本次攻击具有优势，但直到你下一回合开始，敌人对你的所有攻击也具有优势（可与狂战士等类似效果叠加，但不能与自己叠加）。" + (ring >= 6 ? "6 环：改为本回合内你的所有攻击具有优势，可与自身叠加至多 3 层。" : ""))',
          'if (ring >= 3) hint("3 环：可向 4m 内目标甩剑突进（不耗移动力；性相由挥砍改穿刺；招致借机攻击；DC " + (12 + ring) + " 敏捷检定失败则攻击后倒地）。5 环起可用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 巨力锤
  {
    schema: IR_SCHEMA,
    id: 'official.ju-li-chui',
    name: '巨力锤',
    description:
      '1 环（1 附赠动作 + 每环位 15 PP，自身）：举锤蓄力专注至多 2 回合（3 环 5 回合），维持到下回合可用「巨力锤：攻击」并结束专注；2 环失能类状态 +1 抗性（5 环全负面状态 +1 抗性）；3 环每多保持 1 回合伤害修正 +1（最多 +3）；4 环专注期间力量豁免优势；6 环专注豁免优势。',
    meta: { ring: 1, power: 0, elemType: '钢', costPP: 15 },
    params: [{ key: '保持回合数', label: '3 环：已保持专注的回合数（超过 1 回合的每回合 +1 修正，最多 +3）', type: 'number', default: 0 }],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const extra = ring >= 3 ? Math.max(0, Math.min(3, (Number(保持回合数) || 0))) : 0',
          'concentrate(caster)',
          'hint("巨力锤：1 附赠动作 + 每环位 15 PP 举锤蓄力，专注至多 " + (ring >= 3 ? "5" : "2") + " 回合；维持到下一回合后可用「巨力锤：攻击」并结束专注。当前已额外保持 " + extra + " 回合 → 攻击伤害修正 +" + extra + "。" + (ring >= 2 ? "2 环：专注期间获得失能类（震慑/昏迷等）状态 +1 抗性。" : "") + (ring >= 3 ? "3 环：每多保持 1 回合伤害修正 +1（最多 +3）。" : "") + (ring >= 4 ? "4 环：专注期间力量豁免具有优势。" : "") + (ring >= 5 ? "5 环：获得所有常见负面累积/持续状态 +1 抗性（不与失能抗性叠加）。" : "") + (ring >= 6 ? "6 环：对本招式的专注豁免具有优势。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 巨力锤：攻击
  {
    schema: IR_SCHEMA,
    id: 'official.ju-li-chui-gong-ji',
    name: '巨力锤：攻击',
    description:
      '1 环 140→255 钢物理钝击（触及，1 动作，近战武器普通攻击）：2 环体质豁免失败 +3 层共振（4 环 5 层）；3 环可选横扫（前方 3m 宽 3m 远，修正 -2，6 环 -1）；5 环按蓄力修正每 +1 使触及/范围各 +1m；6 环普通形态力量失败击退 6m（每修正 +2m）。',
    meta: { ring: 1, power: 140, elemType: '钢', psType: '物理', costPP: 0 },
    params: [
      { key: '横扫形态', label: '3 环：攻击前方 3m 宽 3m 远范围内所有目标（修正 -2，6 环 -1）', type: 'bool', default: false },
      { key: '蓄力修正', label: '3 环：通过专注获得的伤害修正（0–3）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 140, 155, 185, 210, 235, 255][ring] ?? 140',
          'const charge = ring >= 3 ? Math.max(0, Math.min(3, Number(蓄力修正) || 0)) : 0',
          'const sweep = ring >= 3 && 横扫形态',
          'const mod = (sweep ? (ring >= 6 ? -1 : -2) : 0) + charge',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "钢", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (ring >= 2 && !save(t, "体质").ok) status(t, "共振", ring >= 4 ? 5 : 3)',
          '  if (!sweep && ring >= 6 && !save(t, "力量").ok) push(t, 6 + 2 * charge)',
          '}',
          'hint("巨力锤：攻击：视为一次近战武器普通攻击；当前伤害修正 " + (mod >= 0 ? "+" : "") + mod + "（蓄力修正 +" + charge + "）。" + (sweep ? "横扫形态：前方 " + (3 + charge) + "m 宽 " + (3 + charge) + "m 远范围。" : "普通形态：" + (ring >= 5 ? "触及范围 +" + charge + "m" : "触及内单体") + "。") + (ring >= 6 && !sweep ? "6 环：力量豁免失败击退至多 " + (6 + 2 * charge) + "m。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 巨声
  {
    schema: IR_SCHEMA,
    id: 'official.ju-sheng',
    name: '巨声',
    description:
      '3 环 115→150 力场物理（特攻，自身前方 6m 锥状，6 环 12m）：感知豁免失败受伤、成功修正 -2，耳聋者自动成功；之后范围内目标可用 1 反应移动 1 倍移动力；专注维持每回合 1 动作，范围内开始回合或首次进入也受效果（不能反应移动）；期间不能用其他招式，移动消耗 +1 倍且不能转向；4 环受伤者体质豁免失败 +5 层共振（6 环成功也 3 层）；5 环可选友方自动通过。',
    meta: { ring: 3, power: 115, elemType: '力场', psType: '物理', costPP: 90 },
    params: [{ key: '友方自动通过', label: '5 环：友方目标自动通过感知豁免', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'const rad = ring >= 6 ? 6 : 3',
          'concentrate(caster)',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "巨声", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'hint("巨声：自身前方 " + (ring >= 6 ? "12m" : "6m") + " 锥状范围内所有目标（请选中范围内目标）。专注至多 1 分钟并每回合消耗 1 动作维持；范围内开始回合或首次进入的目标也会受到一次效果（此时不能用反应移动）；期间你不能使用其他招式/法术，可移动但移动消耗 +1 倍且不能改变朝向。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 5 && 友方自动通过 && isAlly(caster, t)) continue',
          '  if (t.hasStatus("耳聋")) continue',
          '  const sv = save(t, "感知")',
          '  damage(t, p, { type: "力场", attack: "特攻", def: "物防", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (ring >= 4) {',
          '    const svC = save(t, "体质")',
          '    if (!svC.ok) status(t, "共振", 5)',
          '    else if (ring >= 6) status(t, "共振", 3)',
          '  }',
          '}',
          'hint("巨声：耳聋目标感知豁免自动成功；受到效果的目标（无论是否受伤）可用 1 个反应最多移动 1 倍移动力。剧情：可传播 6 个音节（约 6 个汉字）的信息。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "巨声") && !target.hasStatus("耳聋")) {',
          '  const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          '  const sv = save(target, "感知")',
          '  damage(target, p, { type: "力场", attack: "特攻", def: "物防", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (ring >= 4) {',
          '    const svC = save(target, "体质")',
          '    if (!svC.ok) status(target, "共振", 5)',
          '    else if (ring >= 6) status(target, "共振", 3)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 巨龙威能
  {
    schema: IR_SCHEMA,
    id: 'official.ju-long-wei-neng',
    name: '巨龙威能',
    description:
      '5 环（1 动作，自身，专注至多 1 分钟）：施放时可立即不耗动作与 PP 使用同环位「巨龙威能：光束」与「巨龙威能：能量爆破」；后续回合不能移动、敏捷豁免劣势，可用对应资源使用上述两种攻击；可临时升环使用更高环位子招式。',
    meta: { ring: 5, power: 0, elemType: '龙', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '巨龙威能', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, cannotMove: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'status(caster, "巨龙威能", 10)',
          'hint("巨龙威能：专注至多 1 分钟。施放时可立即不消耗动作与 PP 使用同环位的「巨龙威能：光束」与「巨龙威能：能量爆破」；后续回合在持续时间内你不能移动且敏捷豁免具有劣势，可以对应资源使用上述两种攻击（可临时升环以使用更高环位子招式）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && caster.hasStatus("巨龙威能")) removeStatus(caster, "巨龙威能")'
        ].join('\n')
      }
    ]
  },

  // 巨龙威能：光束
  {
    schema: IR_SCHEMA,
    id: 'official.ju-long-wei-neng-guang-shu',
    name: '巨龙威能：光束',
    description:
      '5 环 155+5/环 龙特殊（自身前方 1m 宽 12m，受威胁）：敏捷豁免失败受伤 +5 层畏缩，成功修正 -2 且改为 2 层畏缩；光柱区域内生物可用 1 反应移动 0.5 倍移动力；HP 每少 1% 修正 -0.01；巨龙威能专注期间每回合须用动作维持、可用移动力转向最多一次命中；光柱区域持续存在并攻击区域内开始回合或首次进入者。',
    meta: { ring: 5, power: 155, elemType: '龙', psType: '特殊', costPP: 150 },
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
          'hint("巨龙威能：光束：自身前方 1m 宽 12m 远范围内所有目标（请选中范围内目标）；当前 HP 缺失 " + hpLoss + "% → 伤害修正 " + hpMod + "。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "龙", noAttackRoll: true, modifier: hpMod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (!sv.ok) status(t, "畏缩", 5)',
          '  else status(t, "畏缩", 2)',
          '}',
          'zone.create({ name: "巨龙光柱", radius: 0.5, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'hint("光柱：区域内生物可用 1 个反应移动至多 0.5 倍移动力（不消耗移动力）。巨龙威能专注期间使用后：每回合必须将动作用于本招式，否则自动消耗 1 动作停止喷射；可用移动力转向（每 1° 耗 0.1m），扫到的目标每次最多受击一次；光柱区域持续存在，区域内开始回合或每回合首次进入的目标也会被攻击一次。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "巨龙光柱")) {',
          '  const p = 155 + 5 * Math.max(0, ring - 5)',
          '  const sv = save(target, "敏捷")',
          '  damage(target, p, { type: "龙", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(target, "畏缩", 5)',
          '  else status(target, "畏缩", 2)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 巨龙威能：能量爆破
  {
    schema: IR_SCHEMA,
    id: 'official.ju-long-wei-neng-neng-liang-bao-po',
    name: '巨龙威能：能量爆破',
    description:
      '5 环 140+5/环 龙特殊（12m 受威胁，目标点周围 4m 球状）：敏捷豁免失败受伤并倒地 +5 层畏缩，成功修正 -2 且改为 2 层畏缩、不倒地；HP 每少 1% 修正 -0.01；非魔法高空者被击落并可能受到高坠伤害。',
    meta: { ring: 5, power: 140, elemType: '龙', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 140 + 5 * Math.max(0, ring - 5)',
          'const hpLoss = Math.max(0, Math.min(100, Math.round((1 - caster.hpRatio) * 100)))',
          'const hpMod = -0.01 * hpLoss',
          'hint("巨龙威能：能量爆破：12m 内指定点周围 4m 球状范围内所有目标（请选中范围内目标）；当前 HP 缺失 " + hpLoss + "% → 伤害修正 " + hpMod + "。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "龙", noAttackRoll: true, modifier: hpMod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "倒地", 1)',
          '    status(t, "畏缩", 5)',
          '    if ((Number(t.elevation) || 0) >= 3 || t.hasStatus("飞行")) hint(t.name + "：若其因非魔法状态处于高空（如种族飞行/飘浮），被击落至地面并可能受到高坠伤害（请手动结算）。")',
          '  } else {',
          '    status(t, "畏缩", 2)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 帮助
  {
    schema: IR_SCHEMA,
    id: 'official.bang-zhu',
    name: '帮助',
    description:
      '1 环（每短休 1 次，3 环 2 次，3m，5 环 6m，专注至多 1 分钟）：目标下一次攻击或技术检定获得 +1 优势并加施法关键属性调整值（至少 +0），触发后结束专注；2 环视为一次协助动作；4 环豁免也可发动；6 环可仅给优势且不计次数。',
    meta: { ring: 1, power: 0, elemType: '一般', costPP: 30, maxCharge: 1, maxChargeByRing: { 3: 2 }, chargeAt: '每短休' },
    params: [
      { key: '施法调整值', label: '你的施法关键属性调整值（加值至少为 +0）', type: 'number', default: 0 },
      { key: '仅优势', label: '6 环：仅给予掷骰优势，不给予属性调整值加值（不计入每短休次数）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const mod = Math.max(0, Number(施法调整值) || 0)',
          'const onlyAdv = ring >= 6 && 仅优势',
          'concentrate(caster)',
          'hint("帮助：选择 3" + (ring >= 5 ? "（6m）" : "") + "m 内能互相看见或听见的一名队友并专注至多 1 分钟。其下一次攻击或技术检定" + (ring >= 4 ? "（或豁免检定）" : "") + "可获得 +1 优势" + (onlyAdv ? "（6 环仅优势模式，不计每短休次数）" : "并额外加 " + mod + "（施法关键属性调整值，至少 +0）") + "，触发后你结束专注；专注期间双方需持续可互相看见/听见且距离不超过施法距离，否则专注中断。多个帮助可叠加优势，但加值只取最高（6 环起可叠加）。" + (ring >= 2 ? "2 环：生效前视为对被帮助目标进行了一次协助动作" + (ring >= 5 ? "（该协助动作的相关检定与豁免具有优势）" : "") + "。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 幽冥光束
  {
    schema: IR_SCHEMA,
    id: 'official.you-ming-guang-shu',
    name: '幽冥光束',
    description:
      '2 环 90→150 幽灵特殊（自身前方 1m 宽 12m，受威胁）：敏捷豁免失败受伤 +2 层恍惚（3 环 3 层、6 环 5 层），成功修正 -2；4 环受伤者魅力豁免失败特防 -20；5 环光束附近 2m 目标感知豁免失败 +2 层恍惚（不受伤）；6 环恍惚后追加恍惚转恐慌感知豁免（DC=层数+15）。',
    meta: { ring: 2, power: 90, elemType: '幽灵', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'const daze = ring >= 6 ? 5 : ring >= 3 ? 3 : 2',
          'hint("幽冥光束：自身前方 1m 宽 12m 远范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "幽灵", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "恍惚", daze)',
          '    if (ring >= 4 && !save(t, "魅力").ok) attrMod(t, "特防", -20)',
          '    if (ring >= 6) {',
          '      const total = Number(t.status("恍惚")) || 0',
          '      if (total > 0 && !save(t, "感知", { dc: total + 15 }).ok) hint(t.name + "：恍惚转恐慌感知豁免（DC " + (total + 15) + "）失败 → 进入恐慌（层数不足 20 时恍惚全部消失，请手动处理）。")',
          '    }',
          '  }',
          '}',
          'if (ring >= 5) hint("5 环：光束附近 2m（距中心线直线距离）的目标也进行感知豁免，失败获得 2 层恍惚（不受伤害；请手动选择这些目标）。")'
        ].join('\n')
      }
    ]
  },

  // 幽冥狙击
  {
    schema: IR_SCHEMA,
    id: 'official.you-ming-ju-ji',
    name: '幽冥狙击',
    description:
      '1 环 70→140 幽灵物理穿刺（12m 受威胁，远程武器普通攻击）：感知豁免失败 +2 层恍惚（5 环 3 层、暴击 8 层）；2 环可耗 6m 移动力使攻击优势；3 环可附赠动作进入狙击模式（暴击阈值 -2、射程 24m，不能移动/疾走）；4 环暴击攻击掷骰 +5；6 环狙击模式可耗 90 PP 获隐形 2 回合，且对 ≥10 层恍惚目标命中减值无效。',
    meta: { ring: 1, power: 70, elemType: '幽灵', psType: '物理', costPP: 30 },
    params: [
      { key: '额外移动力', label: '2 环：额外消耗 6m 移动力使本招式攻击获得优势', type: 'bool', default: false },
      { key: '狙击模式', label: '3 环：处于狙击模式（暴击阈值 -2，射程 24m）', type: 'bool', default: false },
      { key: '狙击隐形', label: '6 环：进入狙击模式时消耗 90 PP 给予自身隐形 2 回合', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "幽灵", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 2 && 额外移动力) {',
          '    opts.adv = 1',
          '    resource(caster, "mov", -6)',
          '  }',
          '  if (ring >= 3 && 狙击模式) opts.critThreshold = 18',
          '  if (ring >= 6 && 狙击模式 && (Number(t.status("恍惚")) || 0) >= 10) opts.ignoreMissPenalty = true',
          '  const r = damage(t, p, opts)',
          '  if (r.crit && ring >= 4) hint("幽冥狙击：暴击 → 攻击掷骰额外 +5（请手动计入）。")',
          '  if (!save(t, "感知").ok) {',
          '    let lay = ring >= 5 ? 3 : 2',
          '    if (ring >= 5 && r.crit) lay = 8',
          '    status(t, "恍惚", lay)',
          '  }',
          '}',
          'if (ring >= 3 && 狙击模式) {',
          '  hint("狙击模式：暴击阈值 -2（已设置 18），射程 24m；期间不能疾走/跳跃/主动移动，敏捷豁免劣势、受击优势；可用 1 附赠动作（不耗 PP）或 1 反应（受击前）结束。" + (ring >= 6 ? "6 环：狙击模式下可主动移动（消耗 +1 倍）。" : ""))',
          '  if (ring >= 6 && 狙击隐形) status(caster, "隐形", 2)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 幽冥镖
  {
    schema: IR_SCHEMA,
    id: 'official.you-ming-biao',
    name: '幽冥镖',
    description:
      '1 环 90→155 幽灵物理穿刺（6m 受威胁，远程武器普通攻击）：2 环体质豁免失败 +2 层流血（5 环 3 层，上限 10）；3 环可用攻击动作；4 环感知豁免失败 +3 层恍惚；6 环可用附赠动作施放（每环 15 PP，修正 -1）。',
    meta: { ring: 1, power: 90, elemType: '幽灵', psType: '物理', costPP: 30 },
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
          '  damage(t, p, { type: "幽灵", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '  if (ring >= 2 && !save(t, "体质").ok) status(t, "流血", ring >= 5 ? 3 : 2)',
          '  if (ring >= 4 && !save(t, "感知").ok) status(t, "恍惚", 3)',
          '}',
          'hint("幽冥镖：视为一次远程武器普通攻击；本招式流血最多叠加至 10 层。" + (ring >= 3 ? "3 环起可用 1 个攻击动作施放。" : "") + (bonus ? "6 环：以附赠动作施放（每环 15 PP），伤害修正 -1。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 幽影盾
  {
    schema: IR_SCHEMA,
    id: 'official.you-ying-dun',
    name: '幽影盾',
    description:
      '1 环 80→165 幽灵护盾（12m，1 动作）：持有者处于躲藏/隐形/黑暗/重度遮蔽或 ≥5 层幽暗场地时敏捷豁免优势；2 环受击时可 1 反应回避 +5（每次护盾一次）；3 环可用附赠动作施放（修正 -2）；4 环该回避持续至下回合开始；5 环上述条件下受击劣势；6 环持有者可用附赠动作不耗 PP 隐形 2 回合（每次护盾一次）。',
    meta: { ring: 1, power: 80, elemType: '幽灵', costPP: 30 },
    params: [{ key: '附赠施放', label: '3 环：改用 1 个附赠动作施放（伤害修正 -2）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 105, 130, 145, 155, 165][ring] ?? 80',
          'const bonus = ring >= 3 && 附赠施放',
          'const mod = bonus ? -2 : 0',
          'if (bonus) resource(caster, "bonusAction", -1)',
          'for (const t of targets) {',
          '  shield(t, p, { power: true, type: "幽灵", modifier: mod })',
          '}',
          'hint("幽影盾：给予 " + p + " 威力护盾（幽灵）" + (bonus ? "（已用附赠动作施放，修正 -2）" : "") + "；护盾持有者处于躲藏/隐形/黑暗/重度遮蔽或 ≥5 层幽暗场地时敏捷豁免具有优势。" + (ring >= 2 ? "2 环：受击时可使用 1 个反应使本次攻击回避 +5（每次获得护盾仅一次" + (ring >= 4 ? "，4 环起持续至其下回合开始" : "") + "）。" : "") + (ring >= 5 ? "5 环：上述条件下目标受到的攻击掷骰具有劣势。" : "") + (ring >= 6 ? "6 环：持有者可用 1 附赠动作不消耗 PP 进入隐形 2 回合（攻击或施法提前解除；每次获得护盾仅一次）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 幽影背刺
  {
    schema: IR_SCHEMA,
    id: 'official.you-ying-bei-ci',
    name: '幽影背刺',
    description:
      '1 环 80→140 幽灵物理穿刺（3m，3 环 6m）：消耗等量移动力直线突进至目标身旁（不招致借机）；2 环感知豁免失败 +2 层恍惚（5 环 3 层）；4 环体质豁免失败 +3 层流血（上限 10）；6 环对有恍惚目标命中减值无效，命中后可无移动力移至目标触及内空位；≥5 层幽暗场地时射程 12m 且改为阴影传送。',
    meta: { ring: 1, power: 80, elemType: '幽灵', psType: '物理', costPP: 30 },
    params: [{ key: '幽暗场地', label: '6 环：处于 ≥5 层幽暗场地（射程 12m，改为阴影传送）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const dark = ring >= 6 && 幽暗场地',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "幽灵", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 6 && t.hasStatus("恍惚")) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '  if (ring >= 2 && !save(t, "感知").ok) status(t, "恍惚", ring >= 5 ? 3 : 2)',
          '  if (ring >= 4 && !save(t, "体质").ok) status(t, "流血", 3)',
          '}',
          'hint("幽影背刺：" + (dark ? "12m 内目标（阴影传送）" : ring >= 3 ? "6m" : "3m") + "；消耗等量移动力直线突进至目标身旁（不招致借机攻击）。流血最多叠加至 10 层。" + (ring >= 6 ? "6 环：命中并突进后可无移动力移至目标触及内任意未被占据空间；处于 ≥5 层幽暗场地时射程 12m 且改为通过阴影传送至目标身旁。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 广域战力
  {
    schema: IR_SCHEMA,
    id: 'official.guang-yu-zhan-li',
    name: '广域战力',
    description:
      '2 环 90→150 超能力特殊（12m 受威胁，点周围 1.5m，4 环 2.5m）：敏捷豁免失败受伤、成功修正 -2；目标点处于 ≥5 层精神场地时范围 3m（4 环 5m）且修正 +0.5；3 环不伤友方；5 环 ≥10 层影响 30m 内任意目标；6 环强化时 5m 内目标修正 +1 且优势、可攻击高空。',
    meta: { ring: 2, power: 90, elemType: '超能力', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'const ps = Number(env.get("精神场地")) || 0',
          'const boost = ps >= 5',
          'const rad = ring >= 4 ? (boost ? 5 : 2.5) : (boost ? 3 : 1.5)',
          'const mod = boost ? (ring >= 6 ? 1 : 0.5) : 0',
          'hint("广域战力：12m 内指定点周围 " + rad + "m 范围内所有目标（请选中范围内目标）。" + (boost ? "处于 ≥5 层精神场地 → 范围扩大、伤害修正 +" + mod + (ring >= 6 ? " 且具有优势" : "") + "。" : ""))',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 3 && isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  const opts = { type: "超能力", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false }',
          '  if (boost && ring >= 6) opts.adv = 1',
          '  damage(t, p, opts)',
          '}',
          'if (ring >= 5 && ps >= 10) hint("5 环：≥10 层精神场地 → 还会影响 30m 半径精神场地上所有你想攻击的生物（重叠不重复攻击，请手动选择）。")',
          'if (ring >= 6 && boost) hint("6 环：强化时目标点周围 5m 内目标伤害修正 +1 且具有优势；能量柱高至 12m，可攻击高空飞行目标。")'
        ].join('\n')
      }
    ]
  }
]
