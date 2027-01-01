/**
 * 批次 33（20 招）：波导弹 / 泥巴射击 / 泼冷水 / 洁净光芒 / 流星光束 / 流星光束：发射 /
 * 流星突击 / 流星群 / 流水旋舞 / 流水祝福 / 流沙深渊 / 浊流 / 浸水 / 涌拳 / 淘金潮 /
 * 深渊尖啸 / 清除浓雾 / 渴望 / 溶解冲锋 / 漫天飞羽。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_33: MoveProgram[] = [
  // 波导弹
  {
    schema: IR_SCHEMA,
    id: 'official.bo-dao-dan',
    name: '波导弹',
    description:
      '1 环 70→140 格斗特殊钝击（12m 受威胁，原始掷骰至少 5）：2 环起可专注至多 1 分钟蓄力，每回合可用动作 +0.5（5 环 +0.7）、附赠动作 +0.2（+0.3）叠加修正（上限 +2，6 环 +4），每保持 1 回合原始掷骰保底 +2；蓄力后附赠动作发射；3 环可选性相、触及内不受受威胁；4 环无视阻挡与掩护；5 环修正 ≥1 时命中减值无效；6 环 +2 优势、+3 爆开 3m。',
    meta: { ring: 1, power: 70, elemType: '格斗', psType: '特殊', costPP: 30 },
    params: [
      { key: '蓄力', label: '2 环：不立即发射，改为专注蓄力（消耗 PP）', type: 'bool', default: false },
      { key: '蓄力回合数', label: '已保持专注的回合数（原始掷骰保底 +2/回合）', type: 'number', default: 0 },
      { key: '蓄力修正', label: '蓄力累计的伤害修正（2 环上限 +2，6 环 +4）', type: 'number', default: 0 },
      { key: '性相', label: '3 环：选择攻击性相（无性相/钝击/挥砍/穿刺）', type: 'string', default: '钝击' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 105, 110, 120, 130, 140][ring] ?? 70',
          'if (ring >= 2 && 蓄力) {',
          '  concentrate(caster)',
          '  hint("波导弹：进入蓄力（已支付 PP）；每回合可用动作 +" + (ring >= 5 ? "0.7" : "0.5") + " 或附赠动作 +" + (ring >= 5 ? "0.3" : "0.2") + " 提高伤害修正（上限 +" + (ring >= 6 ? "4" : "2") + "）；蓄力后可附赠动作发射并结束专注；每保持 1 回合原始掷骰保底 +2。")',
          '} else {',
          '  const rounds = ring >= 2 ? Math.max(0, Math.floor(Number(蓄力回合数) || 0)) : 0',
          '  const cap = ring >= 6 ? 4 : 2',
          '  const bonus = Math.min(cap, Math.max(0, Number(蓄力修正) || 0))',
          '  const aspect = ring >= 3 ? String(性相 || "钝击") : "钝击"',
          '  const floorV = 5 + rounds * 2',
          '  const aoe = ring >= 6 && bonus >= 2',
          '  for (let i = 0; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    const opts = { type: "格斗", aspect: aspect, noAttackRoll: false, naturalFloor: floorV, modifier: bonus, upcastBonus: false }',
          '    if (aoe) opts.adv = 1',
          '    if (ring >= 5 && bonus >= 1) opts.ignoreMissPenalty = true',
          '    if (aoe && i > 0) opts.modifier = bonus',
          '    damage(t, p, opts)',
          '  }',
          '}',
          'if (ring >= 4) hint("波导弹：4 环起自动寻找路径，无视阻挡与目标掩护（请手动确认可命中路径）。")',
          'if (ring >= 6) hint("波导弹（6 环）：蓄力修正达到 +2 时攻击具有优势；达到 +3 时命中后对主目标周围 3m 所有目标造成相同效应（请选中范围目标）。")'
        ].join('\n')
      }
    ]
  },

  // 泥巴射击
  {
    schema: IR_SCHEMA,
    id: 'official.ni-ba-she-ji',
    name: '泥巴射击',
    description:
      '1 环 70→110 地面特殊（12m 受威胁）：敏捷豁免失败移动力 -2m 1 分钟（可叠加，3/5/6 环上限 6/8/12m；层数达 4m 起每回合可再豁免减 2m；移动力 ≤0 额外束缚 1 回合）；2 环失败额外目盲 1 回合；4 环攻击被泥巴减速 ≥4m 或束缚目标具有优势；6 环可用攻击动作且每层 -3m。',
    meta: { ring: 1, power: 70, elemType: '地面', psType: '特殊', costPP: 30 },
    params: [
      { key: '目标被减速', label: '4 环：目标已被本招式降低 ≥4m 或处于束缚（攻击具有优势）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '泥巴·减速1', accumulate: false, stack: 1, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdfPerStack: -2 },
      { name: '泥巴·减速3', accumulate: false, stack: 3, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdfPerStack: -2 },
      { name: '泥巴·减速4', accumulate: false, stack: 4, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdfPerStack: -2 },
      { name: '泥巴·减速6', accumulate: false, stack: 6, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdfPerStack: -2 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 90, 95, 100, 110][ring] ?? 70',
          'const stName = ring >= 6 ? "泥巴·减速6" : ring >= 5 ? "泥巴·减速4" : ring >= 3 ? "泥巴·减速3" : "泥巴·减速1"',
          'const per = ring >= 6 ? 3 : 2',
          'for (const t of targets) {',
          '  const opts = { type: "地面", noAttackRoll: true, upcastBonus: false }',
          '  if (ring >= 4 && 目标被减速) opts.adv = 1',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "地面", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    const add = Math.min(per, t.status("泥巴·减速1") * 2 + t.status("泥巴·减速3") * 2 + t.status("泥巴·减速4") * 2 + t.status("泥巴·减速6") * 2 + per)',
          '    status(t, stName, 1)',
          '    hint(t.name + "：移动力下降效果叠加（" + stName + "，每层 -" + per + "m）；3 环起达到 4m 可每回合再豁免减 2m；移动力 ≤0 时额外束缚 1 回合。")',
          '  }',
          '  if (ring >= 2 && !sv.ok) status(t, "目盲", 1)',
          '}',
          'if (ring >= 6) hint("泥巴射击：6 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 泼冷水
  {
    schema: IR_SCHEMA,
    id: 'official.po-leng-shui',
    name: '泼冷水',
    description:
      '1 环 50→110 水特殊（12m，不受受威胁影响）：体质豁免失败 2 层寒冷（4 环 5 层）且物攻 -20（3 环 -30）；2 环失败移动力 -2m 2 回合（5 环 -4m，6 环 5 回合）；6 环对目标点周围 2.5m 所有敌方生效。',
    meta: { ring: 1, power: 50, elemType: '水', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    statuses: [
      { name: '泼冷水·迟滞', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 },
      { name: '泼冷水·迟滞4', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -4 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 85, 95, 100, 110][ring] ?? 50',
          'for (const t of targets) {',
          '  if (ring >= 6 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  damage(t, p, { type: "水", ignoreMissPenalty: true, upcastBonus: false })',
          '  if (!save(t, "体质").ok) {',
          '    status(t, "寒冷", ring >= 4 ? 5 : 2)',
          '    attrMod(t, "物攻", ring >= 3 ? -30 : -20)',
          '    if (ring >= 2) status(t, ring >= 5 ? "泼冷水·迟滞4" : "泼冷水·迟滞", ring >= 6 ? 5 : 2)',
          '  }',
          '}',
          'hint("泼冷水：不受受威胁影响" + (ring >= 6 ? "；对目标点周围 2.5m 所有敌方生效（请选中）" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 洁净光芒
  {
    schema: IR_SCHEMA,
    id: 'official.jie-jing-guang-mang',
    name: '洁净光芒',
    description:
      '3 环 115→150 光耀特殊（自身周围 3m，4 环可选直线 1m×12m 与超能力属性）：敏捷豁免失败受伤并特防 -20，成功 -2 且无下降；5 环失败额外体质豁免失败目盲 1 回合；6 环受到伤害目标所有高于基准的能力等级向基准驱散 20 层。',
    meta: { ring: 3, power: 115, elemType: '光耀', psType: '特殊', costPP: 90 },
    params: [
      { key: '超能力属性', label: '4 环：改为超能力属性伤害', type: 'bool', default: false },
      { key: '直线形态', label: '4 环：改为前方 1m 宽 12m 远区域', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'const elem = ring >= 4 && 超能力属性 ? "超能力" : "光耀"',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: elem, noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    attrMod(t, "特防", -20)',
          '    if (ring >= 5) {',
          '      if (!save(t, "体质").ok) status(t, "目盲", 1)',
          '    }',
          '  }',
          '  if (ring >= 6) {',
          '    for (const st of ["物攻", "物防", "特攻", "特防"]) {',
          '      const cur = levelOf(t, st)',
          '      const base = levelBaseOf(t, st)',
          '      if (cur > base) levelMod(t, st, -Math.min(20, cur - base))',
          '    }',
          '  }',
          '}',
          'hint("洁净光芒：" + (ring >= 4 && 直线形态 ? "前方 1m 宽 12m 远区域" : "自身周围 3m") + " 内所有目标（请选中）。")'
        ].join('\n')
      }
    ]
  },

  // 流星光束
  {
    schema: IR_SCHEMA,
    id: 'official.liu-xing-guang-shu',
    name: '流星光束',
    description:
      '4 环（每环 15 PP）1 附赠动作：专注至多 2 回合（6 环 5 回合），获得特攻 +20 与 1 回合「流星光束：准备」；准备状态消失后可施放同环位「流星光束：发射」并结束专注；5 环专注豁免优势；6 环第 2 回合起每多保持 1 回合额外特攻 +20 与伤害修正 +0.5（可叠加）。',
    meta: { ring: 4, power: 0, elemType: '岩石', costPP: 60 },
    params: [],
    vars: [
      { key: '流星光束蓄力', label: '流星光束额外蓄力回合数', scope: 'caster', initial: 0, lifetime: 'encounter' },
      { key: '流星光束修正', label: '流星光束额外伤害修正', scope: 'caster', initial: 0, lifetime: 'encounter' }
    ],
    statuses: [
      { name: '流星光束·准备', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "bonusAction", -1)',
          'concentrate(caster)',
          'attrMod(caster, "特攻", 20)',
          'status(caster, "流星光束·准备", 1)',
          'vars.流星光束蓄力 = 0',
          'vars.流星光束修正 = 0',
          'hint("流星光束：消耗每环 15 PP（4 环 60 PP）与 1 附赠动作，专注至多 " + (ring >= 6 ? 5 : 2) + " 回合；获得特攻 +20 与 1 回合「流星光束：准备」；准备状态消失后可施放对应环位「流星光束：发射」并结束专注。" + (ring >= 5 ? "5 环：专注豁免优势。" : "") + (ring >= 6 ? "6 环：第 2 回合起每多保持 1 回合，回合开始额外特攻 +20、伤害修正 +0.5（可叠加）。" : ""))'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'if (caster.hasStatus("流星光束·准备") && ring >= 6) {',
          '  const n = Number(vars.流星光束蓄力) || 0',
          '  if (n >= 1) {',
          '    attrMod(caster, "特攻", 20)',
          '    vars.流星光束修正 = (Number(vars.流星光束修正) || 0) + 0.5',
          '    hint("流星光束（6 环）：额外蓄力 1 回合 → 特攻 +20，伤害修正 +" + vars.流星光束修正 + "。")',
          '  }',
          '  vars.流星光束蓄力 = n + 1',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  removeStatus(caster, "流星光束·准备")',
          '  hint("流星光束专注结束。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 流星光束：发射
  {
    schema: IR_SCHEMA,
    id: 'official.liu-xing-guang-shu-fa-she',
    name: '流星光束：发射',
    description:
      '4 环 180→215 光耀特殊（前方 3m 宽 12m 远，不受受威胁影响）：敏捷豁免失败受伤、成功 -2；5 环可选岩石属性（光耀属性一致仍可用）；6 环不再影响友方。',
    meta: { ring: 4, power: 180, elemType: '光耀', psType: '特殊', costPP: 60 },
    params: [
      { key: '岩石属性', label: '5 环：改为岩石属性伤害（可使用光耀属性一致）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 180, 200, 215][ring] ?? 180',
          'const elem = ring >= 5 && 岩石属性 ? "岩石" : "光耀"',
          'for (const t of targets) {',
          '  if (ring >= 6 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: elem, noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '}',
          'hint("流星光束：发射：前方 3m 宽 12m 远所有目标（请选中）；不受受威胁影响；施放后请手动结束「流星光束」专注。")'
        ].join('\n')
      }
    ]
  },

  // 流星突击
  {
    schema: IR_SCHEMA,
    id: 'official.liu-xing-tu-ji',
    name: '流星突击',
    description:
      '2 环 150→210 格斗物理穿刺（6m 冲锋至触及，不招致借机、不受受威胁）：主目标力量豁免失败击退 6m 并倒地；路径其他目标受攻击（修正 -4，不击退仍倒地）；自身失能 2 回合（不可驱散）；3 环敏捷失败物防 -20；4 环敏捷失败 3 层流血（上限 10）；6 环可选强化：攻击优势、目标豁免劣势、路径修正 -2、自身改为昏迷。',
    meta: { ring: 2, power: 150, elemType: '格斗', psType: '物理', costPP: 60 },
    params: [
      { key: '六环强化', label: '6 环：攻击优势、目标豁免劣势、路径伤害修正 -2、自身改为昏迷', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 150, 165, 180, 195, 210][ring] ?? 150',
          'const boost = ring >= 6 && 六环强化',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const isMain = i === 0',
          '  const opts = { type: "格斗", aspect: "穿刺", modifier: isMain ? 0 : (boost ? -2 : -4), ignoreMissPenalty: true, upcastBonus: false }',
          '  if (boost) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (isMain) {',
          '    if (!save(t, "力量", { dis: boost ? 1 : 0 }).ok) {',
          '      push(t, 6)',
          '      status(t, "倒地", 1)',
          '    }',
          '  } else {',
          '    if (!save(t, "力量", { dis: boost ? 1 : 0 }).ok) status(t, "倒地", 1)',
          '  }',
          '  if (ring >= 3) {',
          '    if (!save(t, "敏捷", { dis: boost ? 1 : 0 }).ok) attrMod(t, "物防", -20)',
          '  }',
          '  if (ring >= 4) {',
          '    if (!save(t, "敏捷", { dis: boost ? 1 : 0 }).ok) {',
          '      const cur = t.status("流血")',
          '      const add = cur >= 10 ? 0 : Math.min(10 - cur, 3)',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '}',
          'status(caster, boost ? "昏迷" : "失能", 2)',
          'hint("流星突击：消耗等量移动力冲锋（不招致借机、不受受威胁）；主目标列表第一位，其余视为路径目标；使用后自身陷入 2 回合无法驱散的" + (boost ? "昏迷" : "失能") + "。" + (ring >= 5 ? "5 环可携带路径目标一起冲锋，请手动处理位置。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 流星群
  {
    schema: IR_SCHEMA,
    id: 'official.liu-xing-qun',
    name: '流星群',
    description:
      '4 环 45→55 龙特殊钝击（12m，目标点 3m，不受受威胁）：敏捷豁免失败受伤、成功 -2；使用后自身特攻 -60（可叠加）；5 环可附赠多射 1 颗流星，受伤目标感知失败获得 2×受伤次数层畏缩；6 环 ≥4 次伤害感知豁免劣势；可选专注至下回合再放巨型流星（380 威力 20m 范围，自身 -140 特攻并昏迷 3 回合）。',
    meta: { ring: 4, power: 45, elemType: '龙', psType: '特殊', costPP: 120 },
    params: [
      { key: '每目标流星数', label: '每名目标被几颗流星命中（1–5）', type: 'number', default: 1 },
      { key: '附赠多射', label: '5 环：消耗 1 附赠动作多射 1 颗流星', type: 'bool', default: false },
      { key: '专注蓄力', label: '6 环：不立即给予特攻下降，改为专注至下回合准备巨型流星', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 55 : ring >= 5 ? 50 : 45',
          'let hits = Math.min(5, Math.max(1, Math.floor(Number(每目标流星数) || 1)))',
          'if (ring >= 5 && 附赠多射) { resource(caster, "bonusAction", -1); hits = Math.min(5, hits + 1) }',
          'for (const t of targets) {',
          '  let cnt = 0',
          '  for (let i = 0; i < hits; i++) {',
          '    const sv = save(t, "敏捷")',
          '    const r = damage(t, p, { type: "龙", aspect: "钝击", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '    if (r.damage > 0) cnt += 1',
          '  }',
          '  if (cnt > 0 && ring >= 5) {',
          '    if (!save(t, "感知", { dis: ring >= 6 && cnt >= 4 ? 1 : 0 }).ok) {',
          '      const base = ring >= 6 && cnt >= 4 ? Math.max(1, cnt - 1) : cnt',
          '      status(t, "畏缩", 2 * base)',
          '    }',
          '  }',
          '}',
          'if (ring >= 6 && 专注蓄力) {',
          '  concentrate(caster)',
          '  hint("流星群（6 环）：改为专注至下回合开始（期间不能移动/其他动作）；下回合可用 1 动作再次消耗同环位 PP，释放以自身为中心 20m 巨型流星：380 威力龙特殊钝击（触及内为安全区；敏捷失败震慑 1 回合，成功 -2 并 10 层畏缩；命中减值无效），之后特攻 -140 并昏迷 3 回合（不可驱散）。")',
          '} else {',
          '  attrMod(caster, "特攻", -60)',
          '  hint("流星群：使用后自身特攻 -60（可叠加）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 流水旋舞
  {
    schema: IR_SCHEMA,
    id: 'official.liu-shui-xuan-wu',
    name: '流水旋舞',
    description:
      '1 环 85→175 水物理钝击（触及，消耗 1m 移动力）：使用后本回合额外获得 2m 移动力（5 环 4m，3 环可叠加）；2 环可攻击触及内所有目标（修正 -2）；3 环可用攻击动作；4 环可消耗移动力无借机位移至多 3m 后攻击；6 环位移不耗移动力，可额外消耗至多 1 倍移动力每 1m 使修正 +0.2。',
    meta: { ring: 1, power: 85, elemType: '水', psType: '物理', costPP: 30 },
    params: [
      { key: '群体攻击', label: '2 环：攻击触及范围内所有目标（伤害修正 -2）', type: 'bool', default: false },
      { key: '预先位移', label: '4 环：攻击前消耗等量移动力无借机移动至多 3m', type: 'bool', default: false },
      { key: '额外消耗移动力', label: '6 环：攻击前额外消耗移动力米数（每 1m 伤害修正 +0.2）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const extraMove = Math.min(1, Math.max(0, Number(额外消耗移动力) || 0))',
          'const maxMov = caster.maxMov()',
          'const spend = ring >= 6 ? Math.min(maxMov, Math.max(0, Number(额外消耗移动力) || 0)) : 0',
          'const mod = (ring >= 2 && 群体攻击 ? -2 : 0) + (ring >= 6 ? Math.round(spend * 0.2 * 10) / 10 : 0)',
          'for (const t of targets) {',
          '  damage(t, p, { type: "水", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '}',
          'if (ring >= 4 && 预先位移) { if (ring < 6) resource(caster, "mov", -3); hint("流水旋舞：攻击前已无借机位移至多 3m" + (ring >= 6 ? "（6 环位移不耗移动力）。" : "（消耗等量移动力，至多 3m）。")) }',
          'resource(caster, "mov", ring >= 5 ? 4 : 2)',
          'hint("流水旋舞：消耗 1m 移动力；本回合额外获得 " + (ring >= 5 ? 4 : 2) + "m 移动力。" + (ring >= 4 ? "4 环可先消耗等量移动力无借机移动至多 3m（6 环不耗移动力）。" : ""))',
          'if (ring >= 3) hint("流水旋舞：3 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 流水祝福
  {
    schema: IR_SCHEMA,
    id: 'official.liu-shui-zhu-fu',
    name: '流水祝福',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次）6m（6 环 12m）：目标特防 +35（3 环 +45、6 环 +70）；4 环目标本场战斗受到的下一次攻击具有劣势。',
    meta: { ring: 1, power: 0, elemType: '水', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    statuses: [
      { name: '流水祝福·庇佑', accumulate: false, stack: 1, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -5 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const amt = ring >= 6 ? 70 : ring >= 3 ? 45 : 35',
          'for (const t of targets) {',
          '  attrMod(t, "特防", amt)',
          '  if (ring >= 4) status(t, "流水祝福·庇佑", 1)',
          '}',
          'hint("流水祝福：目标特防 +" + amt + "；距离 " + (ring >= 6 ? 12 : 6) + "m。" + (ring >= 4 ? "4 环：目标本场战斗受到的下一次攻击具有劣势（已施加受击修正 -5，触发后请手动移除）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 流沙深渊
  {
    schema: IR_SCHEMA,
    id: 'official.liu-sha-shen-yuan',
    name: '流沙深渊',
    description:
      '1 环 50→110 地面物理钝击（12m 指定点半径 1.5m，2 环 1.5–3m、5 环至 5m，专注至多 1 分钟，困难地形）：敏捷豁免失败受伤、成功 -2；3 环失败束缚 1 回合；4 环束缚目标再受伤力量失败拉向中心 1.5m（6 环 3m）；6 环每次受伤 +3 层干燥；回合开始/首次进入同样结算。',
    meta: { ring: 1, power: 50, elemType: '地面', psType: '物理', costPP: 30 },
    params: [
      { key: '半径', label: '流沙半径（米）：1 环 1.5；2 环 1.5–3；5 环 1.5–5', type: 'number', default: 1.5 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 80, 90, 100, 110][ring] ?? 50',
          'const rad = Math.max(1.5, Math.min(ring >= 5 ? 5 : ring >= 2 ? 3 : 1.5, Number(半径) || 1.5))',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'concentrate(caster)',
          'zone.create({ name: "流沙深渊", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "地面", aspect: "钝击", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.damage > 0) {',
          '    if (ring >= 6) status(t, "干燥", 3)',
          '    if (!sv.ok && ring >= 3) {',
          '      status(t, "束缚", 1)',
          '      if (ring >= 4) {',
          '        if (!save(t, "力量").ok) pull(t, ring >= 6 ? 3 : 1.5)',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("流沙深渊：半径 " + rad + "m 困难地形，专注至多 1 分钟；区域内开始回合/首次进入目标受到相同效应（已挂载回合开始结算）；施术者受威胁时攻击劣势。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "流沙深渊")) {',
          '  const p = [0, 50, 70, 80, 90, 100, 110][ring] ?? 50',
          '  const sv = save(target, "敏捷")',
          '  const r = damage(target, p, { type: "地面", aspect: "钝击", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.damage > 0) {',
          '    if (ring >= 6) status(target, "干燥", 3)',
          '    if (!sv.ok && ring >= 3) status(target, "束缚", 1)',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  zone.remove("流沙深渊", { caster: caster.code })',
          '  hint("流沙深渊专注结束：流沙消散。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 浊流
  {
    schema: IR_SCHEMA,
    id: 'official.zhuo-liu',
    name: '浊流',
    description:
      '3 环 70+45（4 环 75+50、5 环 85+55、6 环 90+60）水+所选属性特殊（前方 5m 宽 3m，5 环 7m 宽 5m）：敏捷豁免失败受两段伤害并命中 -1 1 分钟，成功 -2 无命中下降；4 环起失败额外按属性施加效果（水→3 潮湿、地面→倒地、毒→3 中毒、酸→3 腐蚀，各自体质/力量豁免）；6 环可选两种属性并施加两个效应。',
    meta: { ring: 3, power: 70, elemType: '水', psType: '特殊', costPP: 90 },
    params: [
      { key: '属性1', label: '3 环选择属性（水/地面/毒/酸；6 环为第一属性）', type: 'string', default: '水' },
      { key: '属性2', label: '6 环：第二属性', type: 'string', default: '水' },
      { key: '不伤友方', label: '5 环：不再影响友方角色', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '浊流·命中下降', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: -1, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p1 = [0, 0, 0, 70, 75, 85, 90][ring] ?? 70',
          'const p2 = [0, 0, 0, 45, 50, 55, 60][ring] ?? 45',
          'const a1 = String(属性1 || "水")',
          'const a2 = ring >= 6 ? String(属性2 || "水") : a1',
          'const e1 = ring >= 6 ? a1 : "水"',
          'for (const t of targets) {',
          '  if (ring >= 5 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p1, { type: e1, noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  damage(t, p2, { type: a2, noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "浊流·命中下降", 10)',
          '    if (ring >= 4) {',
          '      if (a1 === "水" && !save(t, "体质").ok) status(t, "潮湿", 3)',
          '      else if (a1 === "地面" && !save(t, "力量").ok) status(t, "倒地", 1)',
          '      else if (a1 === "毒" && !save(t, "体质").ok) status(t, "中毒", 3)',
          '      else if (a1 === "酸" && !save(t, "体质").ok) status(t, "腐蚀", 3)',
          '      if (ring >= 6 && a2 !== a1) {',
          '        if (a2 === "水" && !save(t, "体质").ok) status(t, "潮湿", 3)',
          '        else if (a2 === "地面" && !save(t, "力量").ok) status(t, "倒地", 1)',
          '        else if (a2 === "毒" && !save(t, "体质").ok) status(t, "中毒", 3)',
          '        else if (a2 === "酸" && !save(t, "体质").ok) status(t, "腐蚀", 3)',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("浊流：前方 " + (ring >= 5 ? "7m 宽 5m" : "5m 宽 3m") + " 远区域（请选中）；属性：「" + a1 + (ring >= 6 ? " + " + a2 : "") + "」。")',
          'if (ring >= 6) hint("浊流（6 环）：不再受受威胁影响。")'
        ].join('\n')
      }
    ]
  },

  // 浸水
  {
    schema: IR_SCHEMA,
    id: 'official.jin-shui',
    name: '浸水',
    description:
      '2 环 1 动作（6m）：目标魅力豁免失败（可自愿失败）获得「浸水」1 分钟：计算属性相克时追加一次水属性修正；视为诅咒，可被移除诅咒/高等复原术移除。',
    meta: { ring: 2, power: 0, elemType: '水', costPP: 60 },
    params: [
      { key: '目标自愿失败', label: '目标主动选择让豁免失败', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '浸水', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (目标自愿失败 || !save(t, "魅力").ok) {',
          '    status(t, "浸水", 10)',
          '    hint(t.name + "：获得「浸水」1 分钟——属性相克追加一次水属性修正（可被移除诅咒/高等复原术移除）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 涌拳
  {
    schema: IR_SCHEMA,
    id: 'official.yong-quan',
    name: '涌拳',
    description:
      '1 环 100→175 水物理钝击（触及，视为近战徒手/武器普通攻击）：2 环体质豁免失败 2 层潮湿（5 环 3 层）；3 环可用攻击动作；4 环目标有 ≥5 层潮湿时伤害修正 +1；6 环可选自身周围 3m（或前方 1m 宽 3m 修正 -1）。',
    meta: { ring: 1, power: 100, elemType: '水', psType: '物理', costPP: 30 },
    params: [
      { key: '六环形态', label: '6 环：单体 / 自身周围 3m / 前方 1m 宽 3m（前方修正 -1）', type: 'string', default: '单体' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'const form = String(六环形态 || "单体")',
          'const mod = ring >= 6 && form === "前方" ? -1 : 0',
          'for (const t of targets) {',
          '  let m = mod',
          '  if (ring >= 4 && t.status("潮湿") >= 5) m += 1',
          '  const r = damage(t, p, { type: "水", aspect: "钝击", modifier: m, upcastBonus: false })',
          '  if (r.hit && ring >= 2) {',
          '    if (!save(t, "体质").ok) status(t, "潮湿", ring >= 5 ? 3 : 2)',
          '  }',
          '}',
          'if (ring >= 3) hint("涌拳：3 环起可使用 1 个攻击动作施放。")',
          'if (ring >= 6) hint("涌拳（6 环）：形态「" + form + "」。")'
        ].join('\n')
      }
    ]
  },

  // 淘金潮
  {
    schema: IR_SCHEMA,
    id: 'official.tao-jin-chao',
    name: '淘金潮',
    description:
      '1 环 105→215 钢特殊钝击（前方 5m 宽 3m，3 环 7m 宽 5m）：敏捷豁免失败受伤；使用后自身特攻 -60（可叠加）；可消耗宝可元提高修正（每 +0.5 减少 5 点特攻下降，5 环每 +0.5 多 1 层共振）；4 环不伤队友；5 环失败体质豁免 +5 层共振；6 环浪潮留场 10 回合（冲浪不耗移动、无借机、敏捷豁免优势）。',
    meta: { ring: 1, power: 105, elemType: '钢', psType: '特殊', costPP: 30 },
    params: [
      { key: '宝可元', label: '额外消耗的宝可元数量（0 或 ≥1000；修正 = floor(log10(X)-2, 0.1) 至少 +0）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 105, 135, 170, 190, 200, 215][ring] ?? 105',
          'const coins = Math.max(0, Number(宝可元) || 0)',
          'let bonus = 0',
          'if (coins >= 1000) bonus = Math.min(4, Math.max(0, Math.floor((Math.log10(coins) - 2) * 10) / 10))',
          'for (const t of targets) {',
          '  if (ring >= 4 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  const sv = save(t, "敏捷")',
          '  if (!sv.ok) {',
          '    const r = damage(t, p, { type: "钢", aspect: "钝击", noAttackRoll: true, modifier: bonus, upcastBonus: false })',
          '    if (ring >= 5 && r.damage > 0) {',
          '      if (!save(t, "体质").ok) status(t, "共振", 5 + Math.floor(bonus / 0.5))',
          '    }',
          '  }',
          '}',
          'const reduction = Math.floor(bonus / 0.5) * 5',
          'attrMod(caster, "特攻", -60 + (ring >= 4 ? reduction : 0))',
          'if (ring >= 6) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : caster',
          '  zone.create({ name: "金币浪潮", radius: 3, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          '}',
          'hint("淘金潮：前方 " + (ring >= 3 ? "7m 宽 5m" : "5m 宽 3m") + " 远区域（请选中）；宝可元加成 +" + bonus + "；自身特攻下降 " + (-60 + (ring >= 4 ? reduction : 0)) + "。" + (ring >= 2 ? "2 环可在浪潮上冲浪移动至范围内任意点（不招致借机）。" : "") + (ring >= 6 ? "6 环浪潮留场 10 回合。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 深渊尖啸
  {
    schema: IR_SCHEMA,
    id: 'official.shen-yuan-jian-xiao',
    name: '深渊尖啸',
    description:
      '3 环（每短休 1 次，6 环改为 5 回合冷却）150→190 黯蚀特殊（12m 指定点 3m，5 环 4m）：力量豁免失败受伤 +3 层溶解，成功 -2 无溶解；4 环起产生 5 回合虚空区域（回合开始/首次进入受 50 黯蚀特殊状态伤害，魅力失败 3 层溶解）；6 环区域内溶解/诅咒不自然减少，每次受黯蚀伤害 +1 溶解。',
    meta: { ring: 3, power: 150, elemType: '黯蚀', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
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
          '  const sv = save(t, "力量")',
          '  damage(t, p, { type: "黯蚀", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(t, "溶解", 3)',
          '}',
          'if (ring >= 4) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "虚空区域", radius: rad, center: centerPt, rounds: 5, maxPerOwner: 1 })',
          '  hint("虚空区域（半径 " + rad + "m，5 回合）：区域内开始回合/首次进入受 50 威力黯蚀特殊状态伤害，魅力失败 3 层溶解（已挂载回合开始结算）。" + (ring >= 6 ? "6 环：区域内目标溶解/诅咒不自然减少，每次受到黯蚀伤害 +1 溶解。" : ""))',
          '}',
          'if (ring >= 6) {',
          '  setCooldown(caster, moveName, 5)',
          '  hint("深渊尖啸（6 环）：不再受每短休一次限制，改为 5 回合冷却（每短休标记仍会限制，请以冷却为准）。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "虚空区域")) {',
          '  damage(target, 50, { type: "黯蚀", noAttackRoll: true, upcastBonus: false })',
          '  if (!save(target, "魅力").ok) status(target, "溶解", 3)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 清除浓雾
  {
    schema: IR_SCHEMA,
    id: 'official.qing-chu-nong-wu',
    name: '清除浓雾',
    description:
      '3 环 1 动作（自身周围 30m，迷宫房间为整间）：对范围内所有背景/普通场地状态与屏障分别进行施法关键属性对抗，成功清除；无施术者 DC 10；环境因素由 DM 裁定；每比 3 环多 1 环检定 +2。',
    meta: { ring: 3, power: 0, elemType: '飞行', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("清除浓雾：30m 内所有背景/普通场地状态与屏障（含友方）分别进行施法关键属性对抗（无施术者 DC 10），成功清除；当前环位 " + ring + " 对抗检定获得 +" + (Math.max(0, ring - 3) * 2) + "；环境/地理因素能否清除及时间由 DM 裁定（请手动移除对应场地/屏障）。")'
        ].join('\n')
      }
    ]
  },

  // 渴望
  {
    schema: IR_SCHEMA,
    id: 'official.ke-wang',
    name: '渴望',
    description:
      '1 环 65→135 一般物理钝击（触及，武器/徒手近战普通攻击）：魅力豁免失败可夺取目标一项高于你的能力变化等级（上限 30/40/50）加给自己并等量降低目标；2 环额外力量豁免失败缴械（无物可缴时改为伤害前判定，失败修正 +1）；3 环无能力可夺取时改为伤害前魅力判定，失败修正 +1；6 环目标该项每高于你 5 层 DC +1（最多 +5）。',
    meta: { ring: 1, power: 65, elemType: '一般', costPP: 30 },
    params: [
      { key: '夺取能力', label: '尝试夺取的能力项：物攻/物防/特攻/特防', type: 'string', default: '物攻' },
      { key: '无物可缴', label: '2 环：目标无法被缴械或不持有可缴械物品（伤害前判定，失败修正 +1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 115, 125, 135][ring] ?? 65',
          'const st = String(夺取能力 || "物攻")',
          'const cap = ring >= 6 ? 50 : ring >= 4 ? 40 : 30',
          'for (const t of targets) {',
          '  const diff = levelOf(t, st) - levelOf(caster, st)',
          '  let bonus = 0',
          '  const noSteal = diff <= 0',
          '  if (ring >= 3 && noSteal) {',
          '    if (save(t, "魅力").ok) bonus += 1',
          '  } else if (ring >= 2 && 无物可缴) {',
          '    if (!save(t, "力量").ok) bonus += 1',
          '  }',
          '  const r = damage(t, p, { type: "一般", aspect: "钝击", modifier: bonus, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !noSteal && !无物可缴) {',
          '    if (!save(t, "力量").ok) hint(t.name + "：力量豁免失败被缴械（请手动移除其武器/物品）。")',
          '  }',
          '  if (diff > 0) {',
          '    const dcBonus = ring >= 6 ? Math.min(5, Math.floor(diff / 5)) : 0',
          '    if (!save(t, "魅力", { dc: moveDC() + dcBonus }).ok) {',
          '      const take = Math.min(cap, diff)',
          '      levelMod(t, st, -take)',
          '      levelMod(caster, st, take)',
          '      hint("渴望：夺取 " + t.name + " 的「" + st + "」能力变化等级 " + take + " 层（你 +" + take + "，目标 -" + take + "）。")',
          '    }',
          '  }',
          '}',
          'if (ring >= 5) hint("渴望（5 环）：成功缴械时可立即取走被缴械物品；受击时需通过同专注豁免难度的敏捷豁免，否则物品掉落。")'
        ].join('\n')
      }
    ]
  },

  // 溶解冲锋
  {
    schema: IR_SCHEMA,
    id: 'official.rong-jie-chong-feng',
    name: '溶解冲锋',
    description:
      '4 环 145→165 酸物理钝击（6m 冲锋，不招致借机）：首个目标体质豁免失败 3 层溶解；命中后自身也受同威力无属性物理钝击（修正 -4）；5 环撞到首个目标后可继续冲锋，后续目标敏捷豁免失败受伤（修正 -2，无附加效果，自身反伤修正 -6）；6 环冲锋中可附赠跳跃并多次伤害同一目标（需间隔 3m）。',
    meta: { ring: 4, power: 145, elemType: '酸', psType: '物理', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 145, 155, 165][ring] ?? 145',
          'let hitAny = false',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (i === 0) {',
          '    const r = damage(t, p, { type: "酸", aspect: "钝击", upcastBonus: false })',
          '    if (!r.hit) continue',
          '    hitAny = true',
          '    if (!save(t, "体质").ok) status(t, "溶解", 3)',
          '  } else if (ring >= 5) {',
          '    if (!save(t, "敏捷").ok) {',
          '      const r = damage(t, p, { type: "酸", aspect: "钝击", modifier: -2, upcastBonus: false })',
          '      if (r.hit) hitAny = true',
          '    }',
          '  }',
          '}',
          'if (hitAny) {',
          '  const recoilMod = ring >= 5 && targets.length > 1 ? -6 : -4',
          '  damage(caster, p, { type: "无属性", aspect: "钝击", noAttackRoll: true, modifier: recoilMod, upcastBonus: false })',
          '}',
          'if (ring >= 5) hint("溶解冲锋（5 环）：列表第一位为首个目标，其余为继续冲锋撞到的目标（敏捷豁免失败才受击，修正 -2、无附加效果）；自身反伤修正 -6。")',
          'if (ring >= 6) hint("溶解冲锋（6 环）：冲锋中可附赠跳跃（长度高度不受限，不超出施法范围）；同一目标间隔至少 3m 后可再次受击。")'
        ].join('\n')
      }
    ]
  },

  // 漫天飞羽
  {
    schema: IR_SCHEMA,
    id: 'official.man-tian-fei-yu',
    name: '漫天飞羽',
    description:
      '1 环 90→155 飞行物理穿刺（6m 受威胁，远程武器普通攻击）：2 环体质豁免失败 2 层流血（5 环 3 层，上限 10）；3 环可附赠动作施放（修正 -2）；4 环可用攻击动作；6 环对 ≥5 层流血目标攻击优势，每次攻击后免费无借机移动 1.5m。',
    meta: { ring: 1, power: 90, elemType: '飞行', psType: '物理', costPP: 30 },
    params: [
      { key: '附赠施放', label: '3 环：改用 1 个附赠动作施放（伤害修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 100, 120, 135, 145, 155][ring] ?? 90',
          'const bonusCast = ring >= 3 && 附赠施放',
          'if (bonusCast) resource(caster, "bonusAction", -1)',
          'for (const t of targets) {',
          '  const opts = { type: "飞行", aspect: "穿刺", modifier: bonusCast ? -2 : 0, upcastBonus: false }',
          '  if (ring >= 6 && t.status("流血") >= 5) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && ring >= 2) {',
          '    if (!save(t, "体质").ok) {',
          '      const cur = t.status("流血")',
          '      const want = ring >= 5 ? 3 : 2',
          '      const add = cur >= 10 ? 0 : Math.min(10 - cur, want)',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '}',
          'if (ring >= 4) hint("漫天飞羽：4 环起可使用 1 个攻击动作施放。")',
          'if (ring >= 6) hint("漫天飞羽（6 环）：每次攻击后可不耗移动力且不招致借机地移动 1.5m。")'
        ].join('\n')
      }
    ]
  }
]
