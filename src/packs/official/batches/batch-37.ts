/**
 * 批次 37（20 招）：看我嘛 / 真气弹 / 真气拳 / 真气爆 / 真气猛击 / 真空波 / 破灭之光 / 破灭之愿 /
 * 破音 / 硬压 / 硬撑 / 磁场操控 / 磁暴射线 / 磁铁炸弹 / 磷火 / 祈愿 / 神奇蒸汽 / 神秘之力 /
 * 神通力 / 种子机关枪。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_37: MoveProgram[] = [
  // 看我嘛
  {
    schema: IR_SCHEMA,
    id: 'official.kan-wo-ma',
    name: '看我嘛',
    description:
      '1 环 1 动作：自身 6m 内所有可见敌方感知豁免失败，目光锁定你至其下下回合开始：只能朝你方向（夹角 ≤45°）移动/选目标，偏离连线时攻击/治疗/护盾掷骰劣势；3 环偏离时目标对该次攻击的豁免与检定优势；4 环可预备后以 1 反应 +90 PP 在 6m 内友方受击时转移目标；6 环动作豁免劣势、可附赠动作施放。',
    meta: { ring: 1, power: 0, elemType: '妖精', costPP: 30 },
    params: [
      { key: '反应施放', label: '4 环：以 1 反应 +90 PP 将 6m 内友方受击目标转移给你', type: 'bool', default: false },
      { key: '附赠施放', label: '6 环：改为 1 个附赠动作施放', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '看我嘛·锁定', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const dis = ring >= 6 && !附赠施放 ? 1 : 0',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "感知", { dis: dis }).ok) status(t, "看我嘛·锁定", 2)',
          '}',
          'if (ring >= 6 && 附赠施放) resource(caster, "bonusAction", -1)',
          'if (反应施放) hint("看我嘛（4 环反应）：消耗 1 反应与 90 PP，目标若感知豁免失败则本次攻击目标改为你或你与目标的连线方向。")',
          'hint("看我嘛：6m 内所有可见敌方（请选中）感知豁免失败陷入「看我嘛·锁定」至其下下回合开始：只能朝你方向（≤45°）移动与选目标，偏离时掷骰劣势" + (ring >= 3 ? "；3 环偏离时目标对该次攻击的豁免与检定具有优势" : "") + "；同类似嘲讽效应互斥。剧情：可无害施放使 12m 内所有人看向你。")'
        ].join('\n')
      }
    ]
  },

  // 真气弹
  {
    schema: IR_SCHEMA,
    id: 'official.zhen-qi-tan',
    name: '真气弹',
    description:
      '3 环（每短休 1 次，6 环改 5 回合冷却）180→230 格斗特殊（12m 目标点半径 3m，蓄力后 5m）：敏捷豁免失败受伤并特防 -35/-55（5 环成功也 -25；蓄力 -70/-40），成功 -2；攻击具劣势；4 环可专注蓄力 2 回合，蓄力后附赠动作投掷（自然掷骰至少 10、豁免劣势）；6 环不伤友方、可传递真气每 30 PP +0.4 修正（最多 +2.4，≥+2 时自然掷骰至少 15）。',
    meta: { ring: 3, power: 180, elemType: '格斗', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [
      { key: '蓄力', label: '4 环：不投掷，专注蓄力（至多 2 回合）', type: 'bool', default: false },
      { key: '蓄力释放', label: '4 环：投掷已蓄力的真气弹（范围 5m，自然掷骰至少 10，目标豁免劣势）', type: 'bool', default: false },
      { key: '传递真气', label: '6 环：已传递的真气份数（每份 30 PP → 伤害修正 +0.4）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 180, 200, 220, 230][ring] ?? 180',
          'if (ring >= 4 && 蓄力 && !蓄力释放) {',
          '  concentrate(caster)',
          '  hint("真气弹：专注蓄力至多 2 回合；下回合可用 1 附赠动作（不耗 PP）投掷：范围 5m、原始掷骰至少 10、目标敏捷豁免劣势；专注超时或被打断则随机方向 1d12m 发射并获得强化效果。")',
          '} else {',
          '  const charged = ring >= 4 && 蓄力释放',
          '  const units = ring >= 6 ? Math.max(0, Math.floor(Number(传递真气) || 0)) : 0',
          '  const bonus = Math.min(2.4, units * 0.4)',
          '  const mod = Math.round(bonus * 10) / 10',
          '  for (const t of targets) {',
          '    if (ring >= 6 && (t.code === caster.code || isAlly(caster, t))) continue',
          '    const sv = charged ? save(t, "敏捷", { dis: 1 }) : save(t, "敏捷")',
          '    damage(t, p, { type: "格斗", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '    if (!sv.ok) {',
          '      attrMod(t, "特防", ring >= 5 ? (charged ? -70 : -55) : -35)',
          '    } else if (ring >= 5) {',
          '      attrMod(t, "特防", charged ? -40 : -25)',
          '    }',
          '  }',
          '  if (charged) hint("真气弹（蓄力释放）：范围 5m，目标敏捷豁免劣势，伤害修正 +" + mod + "。")',
          '  if (ring >= 6 && units > 0) hint("真气弹（6 环）：传递真气 " + units + " 份 → 伤害修正 +" + mod + "（达到 +2 时原始掷骰至少 15）。")',
          '  if (ring >= 6) { setCooldown(caster, moveName, 5); hint("真气弹（6 环）：改为 5 回合冷却。") }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 真气拳
  {
    schema: IR_SCHEMA,
    id: 'official.zhen-qi-quan',
    name: '真气拳',
    description:
      '4 环：1 附赠动作 + 每环 15 PP 专注蓄力至多 2 回合；保持到下一回合后可用 1 动作 + 每环 30 PP 挥拳造成 310（5 环 335、6 环 350）威力格斗物理钝击（徒手）；专注期间每受一次非状态伤害使最终伤害修正 -1（5 环 -0.8），累计 -4 打断；6 环最终修正 > -1 时攻击优势。',
    meta: { ring: 4, power: 310, elemType: '格斗', psType: '物理', costPP: 120 },
    params: [
      { key: '蓄力', label: '消耗 1 附赠动作 + 每环 15 PP 专注蓄力（不攻击）', type: 'bool', default: false },
      { key: '释放', label: '消耗 1 动作 + 每环 30 PP 挥出蓄力拳', type: 'bool', default: false },
      { key: '受击次数', label: '蓄力期间受到的非状态伤害次数', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 310, 335, 350][ring] ?? 310',
          'if (蓄力 && !释放) {',
          '  resource(caster, "bonusAction", -1)',
          '  concentrate(caster)',
          '  hint("真气拳：消耗 1 附赠动作与每环 15 PP 开始专注蓄力；下回合可用 1 动作 + 每环 30 PP 挥拳；每受一次非状态伤害最终修正 -" + (ring >= 5 ? "0.8" : "1") + "，累计 -4 专注打断。")',
          '} else if (释放) {',
          '  const hits = Math.max(0, Math.floor(Number(受击次数) || 0))',
          '  const mod = Math.round(-hits * (ring >= 5 ? 0.8 : 1) * 10) / 10',
          '  if (mod <= -4) {',
          '    hint("真气拳：蓄力期间受击累计修正 " + mod + " ≤ -4，专注被打断，无法挥拳。")',
          '  } else {',
          '    for (const t of targets) {',
          '      const opts = { type: "格斗", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '      if (ring >= 6 && mod > -1) opts.adv = 1',
          '      damage(t, p, opts)',
          '    }',
          '    endConcentrate(caster)',
          '    hint("真气拳：释放（每环 30 PP），伤害修正 " + mod + "。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 真气爆
  {
    schema: IR_SCHEMA,
    id: 'official.zhen-qi-bao',
    name: '真气爆',
    description:
      '2 环 95→150 力场特殊（前方 1m 宽 12m 远）：敏捷豁免失败受伤并 2 层破防（4 环 3 层），成功 -2 且无破防；3 环按目标破防层数每层 +0.1 修正；5 环额外体质豁免失败 +2 破防；6 环额外体质失败改为先令破防结算一次伤害（不扣层数）再 +2 破防。',
    meta: { ring: 2, power: 95, elemType: '力场', psType: '特殊', costPP: 60 },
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
          '  if (ring >= 3) mod += Math.round(t.status("破防") * 0.1 * 10) / 10',
          '  damage(t, p, { type: "力场", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "破防", ring >= 4 ? 3 : 2)',
          '    if (ring >= 5) {',
          '      if (!save(t, "体质").ok) {',
          '        if (ring >= 6) {',
          '          if (t.status("破防") > 0) tickStatus(t, "破防")',
          '          status(t, "破防", 2)',
          '        } else status(t, "破防", 2)',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("真气爆：前方 1m 宽 12m 远所有目标（请选中）。")'
        ].join('\n')
      }
    ]
  },

  // 真气猛击
  {
    schema: IR_SCHEMA,
    id: 'official.zhen-qi-meng-ji',
    name: '真气猛击',
    description:
      '1 环 100→175 格斗物理钝击（触及，近战徒手/武器普通攻击）：2 环智力豁免失败 3 层看破（5 环 5 层）；3 环可用攻击动作；4 环力量豁免失败击退 3m；6 环额外体质豁免失败物防 -20 且 2 回合体质豁免劣势。',
    meta: { ring: 1, power: 100, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "格斗", aspect: "钝击", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "智力").ok) status(t, "看破", ring >= 5 ? 5 : 3)',
          '  }',
          '  if (ring >= 4) {',
          '    if (!save(t, "力量").ok) push(t, 3)',
          '  }',
          '  if (ring >= 6) {',
          '    if (!save(t, "体质").ok) {',
          '      attrMod(t, "物防", -20)',
          '      hint(t.name + "：2 回合内体质豁免具有劣势（请手动记录）。")',
          '    }',
          '  }',
          '}',
          'if (ring >= 3) hint("真气猛击：3 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 真空波
  {
    schema: IR_SCHEMA,
    id: 'official.zhen-kong-bo',
    name: '真空波',
    description: '戏法：1 动作 12m（受威胁），35 威力格斗特殊伤害（用物攻），智力豁免失败 1 层看破。',
    meta: { ring: 0, power: 35, elemType: '格斗', psType: '特殊', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const r = damage(t, 35, { type: "格斗", attack: "物攻", upcastBonus: false })',
          '  if (r.hit && !save(t, "智力").ok) status(t, "看破", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 破灭之光
  {
    schema: IR_SCHEMA,
    id: 'official.po-mie-zhi-guang',
    name: '破灭之光',
    description:
      '2 环 105→170 妖精特殊（前方 1m 宽 12m，6 环 3m 宽 20m；或收束 12m/20m 单体）：敏捷豁免失败受伤 +3 层破防（6 环 5 破防+5 迷离；收束 6 层破防，6 环 10+10），成功 -2；之后自身受同威力无属性特殊伤害（修正 -4；收束 +1 修正即 -3）；3 环收束：单目标 12m、修正 +1、目标所有豁免劣势；4 环可耗 15% HP 使攻击优势（不能进濒死）。',
    meta: { ring: 2, power: 105, elemType: '妖精', psType: '特殊', costPP: 60 },
    params: [
      { key: '收束', label: '3 环：收束为 12m（6 环 20m）单体光线（伤害修正 +1，目标所有豁免劣势）', type: 'bool', default: false },
      { key: '消耗生命', label: '4 环：额外消耗 15% 最大 HP（不进入濒死）使攻击具有优势', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 105, 130, 140, 155, 170][ring] ?? 105',
          'const focus = ring >= 3 && 收束',
          'if (ring >= 4 && 消耗生命) {',
          '  const cost = Math.max(1, Math.floor(caster.maxHP * 0.15))',
          '  if (caster.hp - cost > 0) resource(caster, "hp", -cost)',
          '  else hint("破灭之光：HP 不足，无法消耗 15% 最大 HP 获得优势。")',
          '}',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (i > 0 && focus) continue',
          '  const sv = focus ? save(t, "敏捷", { dis: 1 }) : save(t, "敏捷")',
          '  const mod = focus ? 1 : 0',
          '  damage(t, p, { type: "妖精", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (!sv.ok) {',
          '    if (focus) {',
          '      if (ring >= 6) { status(t, "破防", 10); status(t, "迷离", 10) }',
          '      else status(t, "破防", 6)',
          '    } else {',
          '      status(t, "破防", ring >= 6 ? 5 : 3)',
          '      if (ring >= 6) status(t, "迷离", 5)',
          '    }',
          '  }',
          '}',
          'damage(caster, p, { type: "无属性", noAttackRoll: true, modifier: focus ? -3 : -4, upcastBonus: false })',
          'hint("破灭之光：" + (focus ? "收束单体" : "前方 " + (ring >= 6 ? "3m 宽 20m" : "1m 宽 12m")) + "；自身受到同威力无属性特殊伤害（修正 " + (focus ? "-3" : "-4") + "）。")'
        ].join('\n')
      }
    ]
  },

  // 破灭之愿
  {
    schema: IR_SCHEMA,
    id: 'official.po-mie-zhi-yuan',
    name: '破灭之愿',
    description:
      '1 环 75→170 钢特殊：专注至多 1 分钟，连续保持到下一回合开始化为实体持续 10 回合；每回合可用 1 动作或附赠动作（附赠修正 -2，5 环 -1）射向 12m 内一点，3m 范围敏捷豁免失败受伤、成功 -2；最多 5 条光束（4 环 7；3 环每多蓄力 1 回合 +3 条）；2 环专注期间每回合开始获得护盾（不溢出则专注豁免免检）；5 环护盾持续且可消耗 3 次光束强化下一招式。',
    meta: { ring: 1, power: 75, elemType: '钢', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 105, 130, 140, 170, 170][ring] ?? 75',
          'concentrate(caster)',
          'if (ring >= 2) shield(caster, p, { power: true, type: "钢", mod: "体质", modifier: ring >= 5 ? -1 : -2 })',
          'remind("破灭之愿", "专注至多 1 分钟；连续保持到下一回合开始后化为实体（10 回合）：每回合可用 1 动作或附赠动作（附赠修正 -1/-2，5 环）射向 12m 内一点，3m 范围敏捷豁免失败受 " + p + " 钢特殊伤害、成功 -2；最多 " + (ring >= 4 ? 7 : 5) + " 条光束" + (ring >= 3 ? "（每多蓄力 1 回合 +3 条）" : "") + "。", { turns: 10, unit: "round" })',
          'hint("破灭之愿：已开始专注；2 环起回合开始获得 " + p + " 威力钢护盾（修正 " + (ring >= 5 ? "-1 且专注结束后持续至战斗结束" : "-2") + "），护盾未溢出时受伤不触发专注豁免；5 环可消耗 1 附赠动作 +3 次光束使下一招式获得强化（请手动选择）。")'
        ].join('\n')
      }
    ]
  },

  // 破音
  {
    schema: IR_SCHEMA,
    id: 'official.po-yin',
    name: '破音',
    description:
      '3 环（每回合 1 动作维持）专注至多 1 分钟：自身周围 3m（5 环每专注回合 +1m 至多 6m）所有目标感知豁免（耳聋自动成功）失败受伤并 3 层共振（力场）/3 层麻痹（电），成功 -2；区域开始/进入也生效；每专注回合 +3 层（4 环）、伤害修正 +1（6 环至多 +2）；5 环友方自动成功；6 环专注豁免优势。',
    meta: { ring: 3, power: 115, elemType: '力场', psType: '特殊', costPP: 90 },
    params: [
      { key: '电属性', label: '选择电属性伤害与麻痹（否则为力场与共振）', type: 'bool', default: false },
      { key: '专注回合数', label: '已保持专注的回合数（4 环每回合 +3 层；5 环半径 +1m；6 环修正 +1）', type: 'number', default: 0 },
      { key: '友方自动成功', label: '5 环：友方目标自动通过豁免', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'const rounds = Math.max(0, Math.floor(Number(专注回合数) || 0))',
          'const elem = 电属性 ? "电" : "力场"',
          'const mod = ring >= 6 ? Math.min(2, rounds) : 0',
          'const layers = 3 + (ring >= 4 ? rounds * 3 : 0)',
          'const rad = 3 + (ring >= 5 ? Math.min(3, rounds) : 0)',
          'concentrate(caster)',
          'const centerPt = { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }',
          'zone.create({ name: "破音", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 5 && 友方自动成功 && isAlly(caster, t)) continue',
          '  if (t.hasStatus("耳聋")) continue',
          '  const sv = save(t, "感知")',
          '  damage(t, p, { type: elem, noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (!sv.ok) status(t, 电属性 ? "麻痹" : "共振", layers)',
          '}',
          'hint("破音：半径 " + rad + "m（每专注回合 1 动作维持）；耳聋目标自动豁免成功；6 环专注豁免优势；范围内目标可用 1 反应移动至多 1 倍移动力（请手动处理）。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "破音") && !target.hasStatus("耳聋")) {',
          '  if (ring >= 5 && 友方自动成功 && isAlly(caster, target)) {',
          '  } else {',
          '    const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          '    const rounds = Math.max(0, Math.floor(Number(专注回合数) || 0))',
          '    const mod = ring >= 6 ? Math.min(2, rounds) : 0',
          '    const layers = 3 + (ring >= 4 ? rounds * 3 : 0)',
          '    const sv = save(target, "感知")',
          '    damage(target, p, { type: 电属性 ? "电" : "力场", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '    if (!sv.ok) status(target, 电属性 ? "麻痹" : "共振", layers)',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  zone.remove("破音", { caster: caster.code })',
          '  hint("破音专注结束：响声停止。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 硬压
  {
    schema: IR_SCHEMA,
    id: 'official.ying-ya',
    name: '硬压',
    description:
      '3 环 160→200 钢物理钝击（触及）：目标当前 HP 每低 5% 伤害修正 -0.1（6 环至多 -1）；4 环力量豁免失败可在伤害后专注至多 10 回合视为擒抱（每回合 1 动作不耗 PP 再用本招式；解除擒抱则专注中断）；5 环 HP ≤ 50% 目标力量豁免及擒抱对抗劣势；6 环豁免额外 +1 劣势。',
    meta: { ring: 3, power: 160, elemType: '钢', psType: '物理', costPP: 90 },
    params: [
      { key: '保持擒抱', label: '4 环：力量豁免失败后专注保持擒抱（至多 10 回合）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 160, 175, 190, 200][ring] ?? 160',
          'for (const t of targets) {',
          '  const ratio = t.hp / Math.max(1, t.maxHP)',
          '  const steps = Math.max(0, Math.floor((1 - ratio) * 20))',
          '  let mod = -Math.round(steps * 0.1 * 10) / 10',
          '  if (ring >= 6) mod = Math.max(-1, mod)',
          '  const sv = save(t, "力量")',
          '  damage(t, p, { type: "钢", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (ring >= 4 && !sv.ok) {',
          '    grapple(t, caster)',
          '    if (保持擒抱) concentrate(caster)',
          '  }',
          '}',
          'if (ring >= 4 && 保持擒抱) hint("硬压（4 环）：专注保持擒抱至多 10 回合，每回合可用 1 动作不耗 PP 再用本招式；需保持双手姿势；目标解除擒抱则专注中断。")'
        ].join('\n')
      }
    ]
  },

  // 硬撑
  {
    schema: IR_SCHEMA,
    id: 'official.ying-cheng',
    name: '硬撑',
    description:
      '2 环 85→130 一般物理（触及，近战武器攻击，性相随武器）：自身每 2 层负面累积状态 +0.1、每 1 种负面持续状态 +1（上限 +1.5，4 环 +2.5）；3 环加值 ≥+0.5 时命中减值无效；5 环攻击时忽略自身负面状态带来的劣势/减值；6 环每低 10% HP 修正 +0.1。剧情：不攻击时使一次体质豁免优势。',
    meta: { ring: 2, power: 85, elemType: '一般', psType: '物理', costPP: 60 },
    params: [
      { key: '负面累积层数', label: '自身常见负面累积型状态总层数（高等复原术范围）', type: 'number', default: 0 },
      { key: '负面持续种数', label: '自身常见负面持续型状态种类数（高等复原术范围）', type: 'number', default: 0 },
      { key: '性相', label: '当前近战武器伤害性相（挥砍/穿刺/钝击）', type: 'string', default: '钝击' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 115, 125, 130][ring] ?? 85',
          'const layers = Math.max(0, Math.floor(Number(负面累积层数) || 0))',
          'const kinds = Math.max(0, Math.floor(Number(负面持续种数) || 0))',
          'const cap = ring >= 4 ? 2.5 : 1.5',
          'let bonus = Math.min(cap, Math.floor(layers / 2) * 0.1 + kinds * 1)',
          'if (ring >= 6) {',
          '  const miss = Math.max(0, Math.floor((1 - caster.hp / Math.max(1, caster.maxHP)) / 0.1))',
          '  bonus = Math.round((bonus + miss * 0.1) * 10) / 10',
          '}',
          'const aspect = String(性相 || "钝击")',
          'for (const t of targets) {',
          '  const opts = { type: "一般", aspect: aspect, modifier: bonus, upcastBonus: false }',
          '  if (ring >= 3 && bonus >= 0.5) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '}',
          'hint("硬撑：伤害修正 +" + bonus + "（上限 " + cap + "，6 环另计低血）；视为近战武器攻击。剧情：不攻击时可使一次体质豁免获得优势。")'
        ].join('\n')
      }
    ]
  },

  // 磁场操控
  {
    schema: IR_SCHEMA,
    id: 'official.ci-chang-cao-kong',
    name: '磁场操控',
    description:
      '戏法：1 动作 12m，目标魅力豁免失败获得「正电」或「负电」3 回合（互斥，附赠动作可清除）；同种极性互相造成的伤害/治疗/护盾修正 -1，异种 +1。',
    meta: { ring: 0, power: 0, elemType: '电', costPP: 0 },
    params: [
      { key: '极性', label: '选择极性：正电 或 负电', type: 'string', default: '正电' }
    ],
    vars: [],
    statuses: [
      { name: '正电', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 },
      { name: '负电', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const pos = String(极性 || "正电") !== "负电"',
          'for (const t of targets) {',
          '  if (!save(t, "魅力").ok) {',
          '    removeStatus(t, pos ? "负电" : "正电")',
          '    status(t, pos ? "正电" : "负电", 3)',
          '  }',
          '}',
          'hint("磁场操控：施加「" + (pos ? "正电" : "负电") + "」3 回合；同极性之间伤害/治疗/护盾修正 -1，异极性 +1（请手动计算）；自己回合附赠动作可清除。")'
        ].join('\n')
      }
    ]
  },

  // 磁暴射线
  {
    schema: IR_SCHEMA,
    id: 'official.ci-bao-she-xian',
    name: '磁暴射线',
    description:
      '1 环 80→140 电特殊（12m 受威胁）：2 环体质豁免失败 3 层麻痹（4 环 5 层）；3 环对目标周围 1.5m 内 1 名随机目标追加伤害（修正 -4）；5 环改为 2 名随机目标；6 环 3m 内 2 名自选目标、可用攻击动作。',
    meta: { ring: 1, power: 80, elemType: '电', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const extraMax = ring >= 5 ? 2 : ring >= 3 ? 1 : 0',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const isMain = i === 0',
          '  const isExtra = i > 0 && i <= extraMax',
          '  if (i > 0 && !isExtra) continue',
          '  const mod = isExtra ? -4 : 0',
          '  const r = damage(t, p, { type: "电", modifier: mod, upcastBonus: false })',
          '  if (!isMain || !r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "体质").ok) status(t, "麻痹", ring >= 4 ? 5 : 3)',
          '  }',
          '}',
          'if (ring >= 6) hint("磁暴射线：6 环附带目标可从周围 3m 内自选（列表其余目标，修正 -4）；可使用 1 个攻击动作施放。")',
          'else if (ring >= 3) hint("磁暴射线：" + (ring >= 5 ? "2 名" : "1 名") + "随机附带目标请在 1.5m 内选择（列表其余目标，修正 -4）。")'
        ].join('\n')
      }
    ]
  },

  // 磁铁炸弹
  {
    schema: IR_SCHEMA,
    id: 'official.ci-tie-zha-dan',
    name: '磁铁炸弹',
    description:
      '1 环 80→140 钢物理钝击（12m 受威胁，原始掷骰至少 5）：2 环魅力豁免失败获得正/负电 3 回合（由你选）；3 环可用攻击动作；4 环可对友方免伤仅施加极性；5 环每回合 1 附赠可翻转范围内任意数量极性；6 环可令 3m 内另一极性目标同极击退 3m / 异极互吸。',
    meta: { ring: 1, power: 80, elemType: '钢', psType: '物理', costPP: 30 },
    params: [
      { key: '极性', label: '施加的极性：正电 或 负电', type: 'string', default: '正电' },
      { key: '友方免伤', label: '4 环：对友方目标不造成伤害和负面效果，仅施加极性', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '正电', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 },
      { name: '负电', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const pos = String(极性 || "正电") !== "负电"',
          'for (const t of targets) {',
          '  const friendly = t.code === caster.code || isAlly(caster, t)',
          '  if (ring >= 4 && 友方免伤 && friendly) {',
          '    removeStatus(t, pos ? "负电" : "正电")',
          '    status(t, pos ? "正电" : "负电", 3)',
          '    continue',
          '  }',
          '  const r = damage(t, p, { type: "钢", aspect: "钝击", naturalFloor: 5, upcastBonus: false })',
          '  if (r.hit && ring >= 2) {',
          '    if (!save(t, "魅力").ok) {',
          '      removeStatus(t, pos ? "负电" : "正电")',
          '      status(t, pos ? "正电" : "负电", 3)',
          '    }',
          '  }',
          '}',
          'if (ring >= 3) hint("磁铁炸弹：3 环起可使用 1 个攻击动作施放。")',
          'if (ring >= 5) hint("磁铁炸弹（5 环）：每回合 1 次可用 1 附赠动作翻转范围内任意数量目标的正/负电状态。")',
          'if (ring >= 6) hint("磁铁炸弹（6 环）：命中后可在 3m 内选择另一带极性目标：同极击退合计至多 3m，异极互相吸引至多 3m（力量豁免抵抗，请手动结算）。")'
        ].join('\n')
      }
    ]
  },

  // 磷火
  {
    schema: IR_SCHEMA,
    id: 'official.lin-huo',
    name: '磷火',
    description:
      '1 环（仪式）1 动作 6m：目标体质豁免失败 5 层灼伤（3 环目标 10 层；5 环豁免劣势）；或放置 1.5m 磷火区域（最多 6 个）：区域内开始/首次进入敏捷豁免失败 3 层灼伤（3 环 6 层）后区域消失；3 环仪式可隐形；5 环触发时波及范围内其他目标 3 层。',
    meta: { ring: 1, power: 0, elemType: '火', costPP: 30 },
    params: [
      { key: '放置区域', label: '改为在 6m 内未占据微型区域放置磷火区域（不直接攻击目标）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (放置区域) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }',
          '  zone.create({ name: "磷火", radius: 1.5, center: centerPt, rounds: 100, maxPerOwner: 6 })',
          '  hint("磷火：已放置 1.5m 磷火区域（同时最多 6 个，8 小时）；区域内开始回合/首次进入敏捷豁免失败获得 " + (ring >= 3 ? 6 : 3) + " 层灼伤后区域消失（请手动移除）。" + (ring >= 3 ? "3 环仪式可使其隐形（察觉对抗施法属性）。" : ""))',
          '} else {',
          '  for (const t of targets) {',
          '    if (!save(t, "体质", { dis: ring >= 5 ? 1 : 0 }).ok) status(t, "灼伤", ring >= 3 ? 10 : 5)',
          '  }',
          '}',
          'if (ring >= 5) hint("磷火（5 环）：目标对本招式所有豁免劣势；区域触发时同时波及范围内其他目标（失败 3 层灼伤）。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (zone.inZone(target, "磷火")) {',
          '  const sv = save(target, "敏捷", { dis: ring >= 5 ? 1 : 0 })',
          '  if (!sv.ok) status(target, "灼伤", ring >= 3 ? 6 : 3)',
          '  zone.remove("磷火", { caster: caster.code })',
          '  hint("磷火区域触发并消失（请按范围重新放置剩余区域）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 祈愿
  {
    schema: IR_SCHEMA,
    id: 'official.qi-yuan',
    name: '祈愿',
    description:
      '1 环 90→165 一般治疗（12m，目标可为自己）：给予 1 回合祈愿状态，结束时（目标下回合开始）回复 90→165 治疗量；2 环可延长至 3 回合，每多 1 回合治疗修正 +2；4 环可附赠/反应提前结束（按 1 回合）；5 环目标 HP ≤ 50% 时修正 +1；6 环溢出转为等量护盾（不叠加现有护盾）。',
    meta: { ring: 1, power: 90, elemType: '一般', costPP: 30 },
    params: [
      { key: '持续回合', label: '祈愿状态持续回合数（1–3；每多 1 回合治疗修正 +2）', type: 'number', default: 1 },
      { key: '立即触发', label: '4 环：立即结束祈愿状态并回复（按 1 回合收益，不享受 2 环加成）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '祈愿', accumulate: false, stack: 3, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 105, 130, 145, 155, 165][ring] ?? 90',
          'const dur = Math.max(1, Math.min(3, Math.floor(Number(持续回合) || 1)))',
          'const mod = ring >= 5 && ring >= 2 ? 0 : 0',
          'for (const t of targets) {',
          '  if (ring >= 4 && 立即触发) {',
          '    let m = 0',
          '    if (ring >= 5 && t.hp / Math.max(1, t.maxHP) <= 0.5) m += 1',
          '    heal(t, p, { modifier: m })',
          '  } else {',
          '    status(t, "祈愿", dur)',
          '    hint(t.name + "：获得祈愿状态 " + dur + " 回合（每多 1 回合治疗修正 +2，5 环低血 +1；6 环溢出转护盾）。")',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.hasStatus("祈愿")) {',
          '  const rem = target.status("祈愿")',
          '  if (rem <= 1) {',
          '    const p = [0, 90, 105, 130, 145, 155, 165][ring] ?? 90',
          '    let m = ring >= 2 ? Math.max(0, rem - 1) * 2 : 0',
          '    if (ring >= 5 && target.hp / Math.max(1, target.maxHP) <= 0.5) m += 1',
          '    heal(target, p, { modifier: m })',
          '    removeStatus(target, "祈愿")',
          '  } else removeStatus(target, "祈愿", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 神奇蒸汽
  {
    schema: IR_SCHEMA,
    id: 'official.shen-qi-zheng-qi',
    name: '神奇蒸汽',
    description:
      '1 环 70→150 妖精特殊（前方 1m 宽 6m，2 环 1m×12m，6 环 3m×12m）：智力豁免失败受伤并 2 层困惑（5 环 5 层），成功 -2 且无困惑；对困惑目标 +0.5；3 环失败另特攻 -20；4 环可选范围扩散（修正 -2，6–9m 锥状）；6 环不伤友方、困惑转混乱智力豁免 DC=层数+15。',
    meta: { ring: 1, power: 70, elemType: '妖精', psType: '特殊', costPP: 30 },
    params: [
      { key: '范围扩散', label: '4 环：造成伤害修正 -2，改为 6–9m 锥状范围（6 环 6–12m）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 115, 125, 140, 150][ring] ?? 70',
          'const spread = ring >= 4 && 范围扩散',
          'for (const t of targets) {',
          '  if (ring >= 6 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  let mod = t.hasStatus("困惑") ? 0.5 : 0',
          '  if (spread) mod -= 2',
          '  const sv = save(t, "智力")',
          '  damage(t, p, { type: "妖精", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (!sv.ok) {',
          '    const lay = ring >= 5 ? 5 : 2',
          '    status(t, "困惑", lay)',
          '    if (ring >= 3) attrMod(t, "特攻", -20)',
          '    if (ring >= 6) {',
          '      if (!save(t, "智力", { dc: lay + 15 }).ok) {',
          '        removeStatus(t, "困惑", lay)',
          '        status(t, "混乱", 1)',
          '        hint(t.name + "：困惑转化混乱失败 → 失去全部 " + lay + " 层困惑，改为混乱 1 回合。")',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("神奇蒸汽：" + (spread ? "扩散锥状范围" : (ring >= 6 ? "3m 宽 12m" : ring >= 2 ? "1m 宽 12m" : "1m 宽 6m")) + "（请选中范围内目标）。")'
        ].join('\n')
      }
    ]
  },

  // 神秘之力
  {
    schema: IR_SCHEMA,
    id: 'official.shen-mi-zhi-li',
    name: '神秘之力',
    description:
      '1 环 50→110 超能力特殊（12m 受威胁）：选择攻击（伤害，DC=12+环位 施法属性技术检定成功获得物攻/特攻 +10，6 环 +15）或治疗（治疗友方，检定成功给物防/特防 +10/+15）；2 环攻击魅力失败移除一个正面状态 / 治疗驱散累积负面 5 层；3 环攻击附加按种族 5 层困惑/破防/恍惚（其他 2 层，6 环 8/3 层）；5 环攻击可令目标能力向基准变化 20 / 治疗驱散 10 层或持续转累积。',
    meta: { ring: 1, power: 50, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [
      { key: '模式', label: '选择「攻击」或「治疗」', type: 'string', default: '攻击' },
      { key: '强化属性', label: '检定成功时提升的能力：攻击选物攻/特攻，治疗选物防/特防', type: 'string', default: '特攻' },
      { key: '种族', label: '攻击附加状态种族：由克希（困惑）/艾姆利多（破防）/亚克诺姆（恍惚）/其他', type: 'string', default: '由克希' },
      { key: '驱散变化', label: '2/5 环治疗驱散的状态名称，或攻击时向基准变化的能力名称', type: 'string', default: '灼伤' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 85, 95, 100, 110][ring] ?? 50',
          'const healMode = String(模式 || "攻击") === "治疗"',
          'const st = String(强化属性 || (healMode ? "物防" : "特攻"))',
          'const up = ring >= 6 ? 15 : 10',
          'for (const t of targets) {',
          '  if (!healMode) {',
          '    const r = damage(t, p, { type: "超能力", upcastBonus: false })',
          '    if (r.hit) {',
          '      const ok = check(caster, "奥秘", { dc: 12 + ring }).ok',
          '      if (ok) attrMod(caster, st, up)',
          '      if (ring >= 2) {',
          '        if (!save(t, "魅力").ok) {',
          '          if (ring >= 3) {',
          '            const race = String(种族 || "由克希")',
          '            const n = ring >= 6 ? (race === "其他" ? 3 : 8) : (race === "其他" ? 2 : 5)',
          '            if (race === "艾姆利多") status(t, "破防", n)',
          '            else if (race === "亚克诺姆") status(t, "恍惚", n)',
          '            else status(t, "困惑", n)',
          '          }',
          '          if (ring >= 5) {',
          '            const cur = levelOf(t, st)',
          '            const base = levelBaseOf(t, st)',
          '            if (cur !== base) levelMod(t, st, cur > base ? -Math.min(20, cur - base) : Math.min(20, base - cur))',
          '          }',
          '        }',
          '      }',
          '    }',
          '  } else {',
          '    heal(t, p, {})',
          '    if (check(caster, "奥秘", { dc: 12 + ring }).ok) attrMod(t, st, up)',
          '    if (ring >= 2) {',
          '      const targetSt = String(驱散变化 || "灼伤")',
          '      removeStatus(t, targetSt, ring >= 5 ? 10 : 5)',
          '    }',
          '  }',
          '}',
          'hint("神秘之力：" + (healMode ? "治疗友方" : "攻击敌方") + "；检定成功给予 " + st + " +" + up + "；具体移除正面状态/持续转累积请手动核对。")'
        ].join('\n')
      }
    ]
  },

  // 神通力
  {
    schema: IR_SCHEMA,
    id: 'official.shen-tong-li',
    name: '神通力',
    description:
      '2 环 120→190 超能力特殊（12m 受威胁）：感知豁免失败受伤并 2/3 层破防，成功 -2 且无破防；3 环可选钝击/挥砍/穿刺性相；4 环失败到下下回合开始不能使用反应；5 环另智力豁免失败 3 层困惑；6 环另感知豁免失败打断专注，施法属性高于目标感知时其豁免劣势。',
    meta: { ring: 2, power: 120, elemType: '超能力', psType: '特殊', costPP: 60 },
    params: [
      { key: '性相', label: '3 环：选择伤害性相：无 / 钝击 / 挥砍 / 穿刺', type: 'string', default: '无' },
      { key: '施法属性更高', label: '6 环：你的施法属性高于目标的感知（目标豁免劣势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 120, 150, 165, 180, 190][ring] ?? 120',
          'const aspect = ring >= 3 && String(性相 || "无") !== "无" ? String(性相) : ""',
          'for (const t of targets) {',
          '  const sv = save(t, "感知", { dis: ring >= 6 && 施法属性更高 ? 1 : 0 })',
          '  const opts = { type: "超能力", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false }',
          '  if (aspect !== "") opts.aspect = aspect',
          '  damage(t, p, opts)',
          '  if (sv.ok) continue',
          '  status(t, "破防", ring >= 5 ? 3 : 2)',
          '  if (ring >= 4) hint(t.name + "：到下下回合开始不能使用反应（请手动记录）。")',
          '  if (ring >= 5) {',
          '    if (!save(t, "智力").ok) status(t, "困惑", 3)',
          '  }',
          '  if (ring >= 6) {',
          '    if (!save(t, "感知", { dis: 施法属性更高 ? 1 : 0 }).ok) hint(t.name + "：专注被打断。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 种子机关枪
  {
    schema: IR_SCHEMA,
    id: 'official.zhong-zi-ji-guan-qiang',
    name: '种子机关枪',
    description:
      '1 环 25（2 环 30、3 环 35）草物理穿刺 × (1+1d4，4 环 2+1d4，+连发层数) 颗（6m/18m，超射程劣势）：2 环可耗 6m 移动力使本次攻击优势；3 环起获得「种子机关枪：连发」状态（最多 4 层，6 环 5 层，未使用次回合开始清空）；5 环连发时种子穿透（每穿透 1 目标修正 -2，最多穿透层数目标）。',
    meta: { ring: 1, power: 25, elemType: '草', psType: '物理', costPP: 30 },
    params: [
      { key: '消耗移动力', label: '2 环：消耗 6m 移动力使本次攻击获得优势', type: 'bool', default: false },
      { key: '穿透', label: '5 环：连发时种子穿透至后续目标（每穿透 1 目标修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '种子机关枪·连发', accumulate: false, stack: 1, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, maxStack: 5 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 3 ? 35 : ring >= 2 ? 30 : 25',
          'const layers = ring >= 5 && 穿透 ? caster.status("种子机关枪·连发") : 0',
          'let hits = (ring >= 4 ? 2 : 1) + randInt(1, 4) + (ring >= 3 ? caster.status("种子机关枪·连发") : 0)',
          'let advN = 0',
          'if (ring >= 2 && 消耗移动力) { resource(caster, "mov", -6); advN = 1 }',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (i > 0 && !(ring >= 5 && 穿透 && i <= layers)) continue',
          '  for (let h = 0; h < hits; h++) {',
          '    const opts = { type: "草", aspect: "穿刺", modifier: i > 0 ? -2 * i : 0, upcastBonus: false }',
          '    if (advN > 0) opts.adv = advN',
          '    damage(t, p, opts)',
          '  }',
          '}',
          'if (ring >= 3) status(caster, "种子机关枪·连发", 1)',
          'hint("种子机关枪：共 " + hits + " 颗种子（" + p + " 威力）；" + (ring >= 5 && 穿透 ? "连发穿透最多 " + layers + " 个后续目标（列表其余目标，每穿透 1 个修正 -2）。" : "") + "6m/18m（6 环 12m/30m），超常规射程攻击劣势。")'
        ].join('\n')
      }
    ]
  }
]
