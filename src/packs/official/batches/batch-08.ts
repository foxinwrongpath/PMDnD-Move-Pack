/**
 * batch-08：第一世代（20 招）。
 * 含持续擒抱（绑紧 / 藤鞭）、护盾型（缩入壳中 / 纹理）、区域（蘑菇孢子）、多段（飞弹针）、
 * 连携（飞翔两式）与若干边界提示（跃起 / 闪光等）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'
import { makeAttackMove, makeSaveMove } from '../../../factory'

export const BATCH_08: MoveProgram[] = [
  // 纹理
  {
    schema: IR_SCHEMA,
    id: 'official.wen-li',
    name: '纹理',
    description: '0 环专注至多 1 小时：选择已预备招式的属性，获得该属性一致加成 +30（上限 +40）；专注结束恢复；环境隐匿优势交 DM。',
    meta: { ring: 0, power: 0, elemType: '一般', psType: '特殊', costPP: 0 },
    params: [{ key: '属性', label: '选择纹理属性（火/水/电/草/… 任意属性名）', type: 'string', default: '火' }],
    vars: [
      { key: '纹理属性', label: '纹理选定的属性', scope: 'caster', initial: '火', lifetime: 'cast' },
      { key: '纹理加成', label: '本次纹理的 STAB 加成值', scope: 'caster', initial: 0, lifetime: 'cast' }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'const delta = 30',
          'stabMod(caster, 属性, delta)',
          'vars.纹理属性 = 属性',
          'vars.纹理加成 = delta',
          'hint("纹理：" + 属性 + " 属性一致加成 +30（最高不超过 +40，若原 STAB 已有 +30 请手动只加 +10）；环境隐匿优势由 DM 判定。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && vars.纹理加成 > 0) {',
          '  stabMod(target, vars.纹理属性, -vars.纹理加成)',
          '  vars.纹理加成 = 0',
          '}'
        ].join('\n')
      }
    ]
  },

  // 绑紧
  {
    schema: IR_SCHEMA,
    id: 'official.bang-jin',
    name: '绑紧',
    description:
      '1 环起近战缠绕（65→130 一般物理钝击）：命中后运动对抗尝试擒抱，成功则目标每回合开始再受本招式伤害（修正 -2）；2 环起受伤时力量豁免失败物攻 -10（可叠至 -50，提示）；6 环起每回合开始受伤时体质豁免失败获 1 层窒息。',
    meta: { ring: 1, power: 65, elemType: '一般', psType: '物理', costPP: 30 },
    params: [],
    vars: [{ key: '绑紧环位', label: '施放绑紧时的环位', scope: 'caster', initial: 1, lifetime: 'encounter' }],
    target: { mode: 'manual' },
    statuses: [
      { name: '绑紧', accumulate: false, stack: 99, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 115, 125, 130][ring] ?? 65',
          'vars.绑紧环位 = ring',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "一般", aspect: "钝击", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  const mine = ring >= 3 ? check(caster, "运动", { adv: 1 }) : check(caster, "运动")',
          '  const theirs = ring >= 3 ? check(t, "运动", { dis: 1 }) : check(t, "运动")',
          '  if (mine.total >= theirs.total) {',
          '    grapple(t, caster)',
          '    status(t, "绑紧", 99)',
          '  }',
          '  if (ring >= 2 && !save(t, "力量").ok) attrMod(t, "物攻", -10)',
          '}',
          'if (ring >= 2) hint("2 环起：每次受伤力量豁免失败物攻叠加 -10，最多 -50（请手动控制上限）。")',
          'if (ring >= 4) hint("4 环起：可用攻击动作施放绑紧。")',
          'if (ring >= 6) hint("6 环：脱离绑紧擒抱时移除该招式附加的窒息状态；每回合开始受绑紧伤害时体质豁免失败获 1 层窒息。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && target.hasStatus("绑紧")) {',
          '  const held = grappledBy(target)',
          '  if (held && held.code === caster.code) {',
          '    const r0 = Math.max(1, Number(vars.绑紧环位) || 1)',
          '    const p = [0, 65, 85, 100, 115, 125, 130][r0] ?? 65',
          '    const r = damage(target, p, { type: "一般", aspect: "钝击", modifier: -2, upcastBonus: false })',
          '    if (r0 >= 6 && r.hit && !save(target, "体质").ok) status(target, "窒息", 1)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 缩入壳中
  {
    schema: IR_SCHEMA,
    id: 'official.suo-ru-ke-zhong',
    name: '缩入壳中',
    description: '1 环起（每短休 1 次，4 环 2 次）附赠动作或反应：5 回合内物防 +35（4 环 +45）并获得（30 / 60 + 战斗等级）层刚毅；期间移动消耗增加且攻击劣势（提示），可提前解除。',
    meta: { ring: 1, power: 0, elemType: '水', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [{ key: '缩壳物防', label: '本次缩壳提供的物防修正', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'self' },
    statuses: [
      { name: '缩入壳中', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const def = ring >= 4 ? 45 : 35',
          'const n = (ring >= 4 ? 60 : 30) + Math.max(0, Math.floor(Number(caster.lv) || 0))',
          'attrMod(caster, "物防", def)',
          'vars.缩壳物防 = def',
          'status(caster, "刚毅", n)',
          'status(caster, "缩入壳中", 5)',
          'hint("缩入壳中：物防 +" + def + "，获得 " + n + " 层刚毅；期间攻击掷骰具有劣势，1 环移动消耗 +3 倍且不能跳跃（4 环无额外消耗）。可主动提前解除。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (!target.hasStatus("缩入壳中")) hint("缩入壳中：可用 1 反应主动施放本招式（视为即将受攻时触发）。")'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "缩入壳中") {',
          '  if (vars.缩壳物防 > 0) attrMod(target, "物防", -vars.缩壳物防)',
          '  vars.缩壳物防 = 0',
          '}'
        ].join('\n')
      }
    ]
  },

  // 翅膀攻击
  {
    schema: IR_SCHEMA,
    id: 'official.chi-bang-gong-ji',
    name: '翅膀攻击',
    description:
      '1 环起飞行物理钝击（100→175）：4 环起敏捷豁免失败倒地；5 环起力量豁免失败击退 3m（可对自愿友方使用）；2 / 4 / 6 环施放后位移 1.5m / 3m / 免移动力且不招致借机（提示）。',
    meta: { ring: 1, power: 100, elemType: '飞行', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "飞行", aspect: "钝击", upcastBonus: false })',
          '  if (ring >= 4 && r.hit && !save(t, "敏捷").ok) status(t, "倒地", 1)',
          '  if (ring >= 5 && r.hit && !save(t, "力量").ok) push(t, 3)',
          '}',
          'if (ring >= 2) hint("2 / 4 / 6 环：施放后可消耗（2 环至多 1.5m、4 环至多 3m、6 环免移动力并可拆分到攻击前后）移动，且不招致借机攻击；5 环可对自愿队友使用（只击退无伤害）。")',
          'if (ring >= 3) hint("3 环起：可用攻击动作施放翅膀攻击。")'
        ].join('\n')
      }
    ]
  },

  // 舌舔
  {
    schema: IR_SCHEMA,
    id: 'official.she-tian',
    name: '舌舔',
    description: '0 环幽灵属性近战戏法（触及）：造成 30 威力物理钝击伤害；体质豁免失败获得 2 层恍惚。',
    meta: { ring: 0, power: 30, elemType: '幽灵', psType: '物理', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const r = damage(t, 30, { type: "幽灵", aspect: "钝击" })',
          '  if (r.hit && !save(t, "体质").ok) status(t, "恍惚", 2)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 花瓣舞
  {
    schema: IR_SCHEMA,
    id: 'official.hua-ban-wu',
    name: '花瓣舞',
    description:
      '4 环对周围 4m 敌方：敏捷豁免失败受 140 威力草特殊伤害、成功修正 -2；随后进入「花瓣舞」3 回合（移动力 +2m、消耗 0.5 倍、回避 +5、敏捷豁免优势、移动不招致借机、每回合可无 PP 再施放）；结束时混乱 3 回合。',
    meta: { ring: 4, power: 140, elemType: '草', psType: '特殊', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      {
        name: '花瓣舞',
        accumulate: false,
        stack: 3,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: -5,
        movMdf: 2,
        noOpportunity: true,
        abilitySaveMdf: { 敏捷: 1 }
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, 140, { type: "草", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '}',
          'status(caster, "花瓣舞", 3)',
          'hint("花瓣舞状态：期间移动力 +2m、消耗 0.5 倍、回避 +5、敏捷豁免优势、移动不招致借机，每回合一次可用 1 动作再次施放本招式（不耗 PP）；无法进行普通攻击、道具、其他招式或专注；状态结束进入混乱 3 回合。")'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "花瓣舞") {',
          '  status(target, "混乱", 3)',
          '  log(target.name + " 的花瓣舞结束：陷入混乱 3 回合")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 藤鞭
  {
    schema: IR_SCHEMA,
    id: 'official.teng-bian',
    name: '藤鞭',
    description: '0 环 6m 戏法，自选效应：伤害（40 威力草物理钝击）或 缠绕（力量对抗劣势，失败则远程擒抱，可用附赠动作拖动 6m）或 交互（提示）。',
    meta: { ring: 0, power: 40, elemType: '草', psType: '物理', costPP: 0 },
    params: [{ key: '模式', label: '模式：伤害 / 缠绕 / 交互', type: 'string', default: '伤害' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (模式 === "缠绕") {',
          '  for (const t of targets) {',
          '    const mine = check(caster, "力量", { dis: 1 })',
          '    const theirs = check(t, "力量")',
          '    if (theirs.total <= mine.total) {',
          '      grapple(t, caster)',
          '      hint(t.name + " 被藤鞭远程擒抱：其脱离擒抱的检定/对抗具有优势；你可随时无消耗终止，并可用附赠动作将其相对你移动最多 6m（不超过 6m 范围）。")',
          '    }',
          '  }',
          '} else if (模式 === "交互") {',
          '  hint("藤鞭（交互）：可拿取物品等操作，视情况可能需要额外检定（由 DM 决定）。")',
          '} else {',
          '  for (const t of targets) {',
          '    damage(t, 40, { type: "草", aspect: "钝击" })',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 蘑菇孢子
  {
    schema: IR_SCHEMA,
    id: 'official.mo-gu-bao-zi',
    name: '蘑菇孢子',
    description:
      '4 环 12m 指定点半径 4m 孢子区域 2 回合（6 环 3 回合，可选专注至多 10 回合）：区域内目标体质豁免失败睡眠 3 回合、成功 5 层瞌睡；5 环瞌睡目标豁免劣势；6 环睡眠自然结束再豁免失败重回睡眠（提示）。',
    meta: { ring: 4, power: 0, elemType: '草', psType: '特殊', costPP: 120 },
    params: [{ key: '保持专注', label: '6 环：保持专注使孢子区域最多持续 10 回合（断专注仍至少 3 回合）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const conc = ring >= 6 && 保持专注',
          'if (conc) concentrate(caster)',
          'const rounds = conc ? 10 : ring >= 6 ? 3 : 2',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "蘑菇孢子", radius: 4, center: centerPt, rounds: rounds })',
          'for (const t of targets) {',
          '  const svOpts = {}',
          '  if (ring >= 5 && t.status("瞌睡") > 0) svOpts.dis = 1',
          '  if (!save(t, "体质", svOpts).ok) status(t, "睡眠", 3)',
          '  else status(t, "瞌睡", 5)',
          '}',
          'hint("蘑菇孢子区域（半径 4m，持续 " + rounds + " 回合）：每回合首次进入或在区域内开始回合的未睡眠目标同样需体质豁免（失败睡眠 3 回合 / 成功 5 层瞌睡）；可收集孢子制作粉末瓶。")',
          'if (ring >= 6) hint("6 环：区域内睡眠自然结束的目标需额外体质豁免，失败则重新陷入睡眠至其下回合开始；专注被打断仍至少持续 3 回合。")'
        ].join('\n')
      }
    ]
  },

  // 蟹钳锤
  {
    schema: IR_SCHEMA,
    id: 'official.xie-qian-chui',
    name: '蟹钳锤',
    description: '3 环起水属性物理钝击（115→130），攻击具有优势；5 环对正被擒抱（不含束缚）目标伤害 +1 且额外 +1 优势；6 环暴击时体质豁免（劣势）失败震慑 1 回合、成功 10 层畏缩。',
    meta: { ring: 3, power: 115, elemType: '水', psType: '物理', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 120, 125, 130][ring] ?? 115',
          'for (const t of targets) {',
          '  const held = grappledBy(t)',
          '  const opts = { type: "水", aspect: "钝击", adv: 1, modifier: 0, upcastBonus: false }',
          '  if (ring >= 5 && held) {',
          '    opts.adv = 2',
          '    opts.modifier = 1',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 6 && r.crit) {',
          '    if (!save(t, "体质", { dis: 1 }).ok) status(t, "震慑", 1)',
          '    else status(t, "畏缩", 10)',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环起：可用攻击动作施放蟹钳锤。")'
        ].join('\n')
      }
    ]
  },

  // 角撞
  {
    schema: IR_SCHEMA,
    id: 'official.jiao-zhuang',
    name: '角撞',
    description:
      '1 环起一般物理穿刺（100→175）：2 / 4 环敏捷豁免失败物防 -20 / -30（4 环起可叠加至 -50）；3 环起未过敏捷豁免者再体质豁免失败获 3 层流血（上限 10）；5 环起对物防等级 < 0 目标攻击优势；6 环目标豁免劣势、可用攻击动作。',
    meta: { ring: 1, power: 100, elemType: '一般', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const opts = { type: "一般", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 5 && levelOf(t, "物防") < 0) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  const svOpts = {}',
          '  if (ring >= 6) svOpts.dis = 1',
          '  if (!save(t, "敏捷", svOpts).ok) {',
          '    attrMod(t, "物防", ring >= 4 ? -30 : -20)',
          '    if (ring >= 3 && !save(t, "体质").ok) {',
          '      const cur = t.status("流血")',
          '      const add = Math.max(0, Math.min(10 - cur, 3))',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环起：本招式的物防下降可叠加，最多 -50（请手动控制）。")',
          'if (ring >= 6) hint("6 环起：可用攻击动作施放角撞。")'
        ].join('\n')
      }
    ]
  },

  // 角钻
  makeSaveMove({
    id: 'official.jiao-zuan',
    name: '角钻',
    description: '5 环近战角刺：攻击具有劣势；目标敏捷豁免失败受 285 威力一般物理穿刺伤害，成功伤害修正 -2。',
    meta: { ring: 5, power: 285, elemType: '一般', psType: '物理', costPP: 150 },
    dis: 1,
    aspect: '穿刺',
    save: { skill: '敏捷', beforeDamage: true, onSuccessModifier: -2 }
  }),

  // 超音波
  {
    schema: IR_SCHEMA,
    id: 'official.chao-yin-bo',
    name: '超音波',
    description: '3 环起（每短休 1 次，6 环 2 次）：周围 6m（6 环 12m）能听见声音的敌方目标智力豁免失败进入混乱 3 回合；6 环成功改为 5 层困惑并可发现范围内隐形目标位置（提示）。',
    meta: { ring: 3, power: 0, elemType: '力场', psType: '特殊', costPP: 90, maxCharge: 1, maxChargeByRing: { 6: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("超音波范围：你周围 " + (ring >= 6 ? 12 : 6) + "m 内能听见声音的敌方目标（请选中范围内敌人）。")',
          'for (const t of targets) {',
          '  if (isAlly(caster, t)) continue',
          '  if (!save(t, "智力").ok) status(t, "混乱", 3)',
          '  else if (ring >= 6) status(t, "困惑", 5)',
          '}',
          'if (ring >= 6) hint("6 环：可发现范围内隐形目标当前位置（不解除隐形；目标移动改变位置前对你无法受益于隐形）。")'
        ].join('\n')
      }
    ]
  },

  // 跃起
  {
    schema: IR_SCHEMA,
    id: 'official.yue-qi',
    name: '跃起',
    description: '0 环自身：直到下回合开始，跳跃不再消耗附赠动作、最大跳跃高度 +2m、移动不招致借机攻击。',
    meta: { ring: 0, power: 0, elemType: '一般', psType: '特殊', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '跃起', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, noOpportunity: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "跃起", 1)',
          'hint("跃起：直到下回合开始，跳跃不再消耗附赠动作、最大跳跃高度 +2m，移动不招致借机攻击。")'
        ].join('\n')
      }
    ]
  },

  // 踢倒
  {
    schema: IR_SCHEMA,
    id: 'official.ti-dao',
    name: '踢倒',
    description:
      '1 环起格斗物理钝击（65→130）+ 敏捷豁免失败视为从 6m（3 环 9m、6 环 12m）坠落；4 环起豁免成功也会进入「踉跄」2 回合（可主动令豁免成功）；5 环豁免劣势；6 环可用攻击动作。',
    meta: { ring: 1, power: 65, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [{ key: '令豁免成功', label: '4 环起：主动选择让目标的敏捷豁免成功（进入踉跄）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '踉跄', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 敏捷: -1 } }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 115, 125, 130][ring] ?? 65',
          'const fall = ring >= 6 ? 12 : ring >= 3 ? 9 : 6',
          'for (const t of targets) {',
          '  damage(t, p, { type: "格斗", aspect: "钝击", upcastBonus: false })',
          '  const svOpts = {}',
          '  if (ring >= 5) svOpts.dis = 1',
          '  const forcedOk = ring >= 4 && 令豁免成功',
          '  const passed = forcedOk ? true : save(t, "敏捷", svOpts).ok',
          '  if (!passed) {',
          '    fallDamage(t, fall)',
          '  } else if (ring >= 4) {',
          '    status(t, "踉跄", 2)',
          '  }',
          '}',
          'if (ring >= 4) hint("踉跄：移动消耗 +1 倍、敏捷豁免与体操检定劣势；陷入倒地/束缚/失能或协助动作可解除。")',
          'if (ring >= 6) hint("6 环起：可用攻击动作施放踢倒。")'
        ].join('\n')
      }
    ]
  },

  // 踩踏
  {
    schema: IR_SCHEMA,
    id: 'official.cai-ta',
    name: '踩踏',
    description:
      '1 环起一般物理钝击（85→175）：感知豁免失败 2 层畏缩（6 环 5 层）；2 环对体型更小目标优势；4 环敏捷豁免失败倒地；5 环体重 ≥ 目标 2 倍时优势；3 环跳跃踩踏 +0.5 修正与 6 环周围溅射提示。',
    meta: { ring: 1, power: 85, elemType: '一般', psType: '物理', costPP: 30 },
    params: [{ key: '体型小于自身', label: '2 环起：目标体型小于你（攻击具有优势）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const opts = { type: "一般", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 2 && 体型小于自身) opts.adv = 1',
          '  if (ring >= 5 && (Number(caster.weight) || 0) >= (Number(t.weight) || 0) * 2) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "感知").ok) status(t, "畏缩", ring >= 6 ? 5 : 2)',
          '  if (ring >= 4 && !save(t, "敏捷").ok) status(t, "倒地", 1)',
          '}',
          'if (ring >= 3) hint("3 环起：可额外消耗 1 附赠动作与移动力跳跃踩踏（伤害修正 +0.5，可能触发借机与坠落判定）；6 环起落点周围你触及内其他目标也受伤（修正 -1）。")'
        ].join('\n')
      }
    ]
  },

  // 闪光
  {
    schema: IR_SCHEMA,
    id: 'official.shan-guang',
    name: '闪光',
    description: '2 环起（仪式）：周围 6m 看得见你的目标体质豁免失败目盲 1 回合（4 环 2 回合、6 环 3 回合）；清除范围内不高/低环位黑暗并产生明亮光照 1 分钟（仪式 1 小时可跟随）；4 环起友方自动豁免成功。',
    meta: { ring: 2, power: 0, elemType: '光耀', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("闪光范围：你周围 6m 内看得见你的目标；同时清除环位不高于本招式的黑暗效果并产生明亮光照（1 分钟；仪式施法可跟随至多 1 小时：8 小时）。")',
          'for (const t of targets) {',
          '  if (ring >= 4 && isAlly(caster, t)) continue',
          '  if (!save(t, "体质").ok) status(t, "目盲", ring >= 6 ? 3 : ring >= 4 ? 2 : 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 雷电拳
  {
    schema: IR_SCHEMA,
    id: 'official.lei-dian-quan',
    name: '雷电拳',
    description:
      '1 环起电属性近战徒手攻击（85→175 威力物理钝击）：体质豁免失败附加麻痹（2 环 3 层、5 环 5 层）；3 环暴击阈值 -1；4 / 6 环目标每 5 / 3 层麻痹使攻击原始掷骰 +1（至多 +20）。',
    meta: { ring: 1, power: 85, elemType: '电', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const opts = { type: "电", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 3) opts.critThreshold = 19',
          '  if (ring >= 4) {',
          '    const para = t.status("麻痹")',
          '    const per = ring >= 6 ? 3 : 5',
          '    opts.naturalBonus = Math.min(20, Math.floor(para / per))',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && !save(t, "体质").ok) {',
          '    const n = ring >= 5 ? 5 : ring >= 2 ? 3 : 2',
          '    status(t, "麻痹", n)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 飞弹针
  {
    schema: IR_SCHEMA,
    id: 'official.fei-dan-zhen',
    name: '飞弹针',
    description:
      '2 环起连续发射 1+1d4 根虫物理穿刺针（35→45 威力）：3 环敏捷检定（DC 12+环位）成功可穿阻挡并无视掩护、修正 +0.5；4 环起全部射击后若造成伤害则体质豁免失败获 2×（6 环 3×）伤害次数层信息素；5 环按目标信息素层数给检定优势。',
    meta: { ring: 2, power: 35, elemType: '虫', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 35, 35, 40, 40, 45][ring] ?? 35',
          'const total = 1 + dice("1d4")',
          'let phe = 0',
          'for (const t of targets) phe += t.status("信息素")',
          'let pathOk = false',
          'if (ring >= 3) {',
          '  if (ring >= 5 && phe >= 10) {',
          '    pathOk = true',
          '  } else {',
          '    const ckOpts = { dc: 12 + ring }',
          '    if (ring >= 5 && phe >= 5) ckOpts.adv = 2',
          '    else if (ring >= 5 && phe >= 1) ckOpts.adv = 1',
          '    pathOk = check(caster, "敏捷", ckOpts).ok',
          '  }',
          '  if (pathOk) hint("飞弹针 3 环：敏捷检定成功（DC " + (12 + ring) + "），本次飞针无视阻挡与掩护，伤害修正 +0.5。")',
          '}',
          'const bonus = pathOk ? 0.5 : 0',
          'for (const t of targets) {',
          '  let hurt = 0',
          '  for (let i = 0; i < total; i++) {',
          '    const r = damage(t, p, { type: "虫", aspect: "穿刺", modifier: bonus, upcastBonus: false })',
          '    if (r.hit && r.damage > 0) hurt += 1',
          '  }',
          '  if (ring >= 4 && hurt > 0 && !save(t, "体质").ok) status(t, "信息素", (ring >= 6 ? 3 : 2) * hurt)',
          '}',
          'if (ring >= 6) hint("6 环：可预知针数并把任意数量分配给多个目标（请多选目标分别结算；信息素层数按所有目标之和计算）。")'
        ].join('\n')
      }
    ]
  },

  // 飞翔
  {
    schema: IR_SCHEMA,
    id: 'official.fei-xiang',
    name: '飞翔',
    description: '3 环（15 PP/环，costPPCustom）：飞入 3m 高空（可额外消耗移动力更高），获得「飞翔：俯冲攻击」，最多持续至下下回合开始；高空移动消耗 0.5 倍；升空触发借机等提示。',
    meta: { ring: 3, power: 0, elemType: '飞行', psType: '特殊', costPP: 45 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '飞翔（高空）', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "飞翔（高空）", 2)',
          'hint("飞翔：飞入 3m 以上高空（可额外消耗移动力更高），获得「飞翔：俯冲攻击」；高空移动消耗 0.5 倍移动力；最多持续至你的下下回合开始（届时若仍在高空强行降落至最近空位）；在敌人触及内升空会触发其借机攻击。")',
          'remind("飞翔（高空）", "处于高空至多到你的下下回合开始；记得使用「飞翔：俯冲攻击」或随时免费落回地面。", { turns: 2, unit: "round" })'
        ].join('\n')
      }
    ]
  },

  // 飞翔：俯冲攻击
  makeAttackMove({
    id: 'official.fei-xiang-fu-chong-gong-ji',
    name: '飞翔：俯冲攻击',
    description: '3 环（15 PP/环，costPPCustom）：从高空俯冲 12m 内目标，造成 200 威力飞行物理钝击伤害并落至目标身旁最近空位；受高地规则加成。',
    meta: { ring: 3, power: 200, elemType: '飞行', psType: '物理', costPP: 45 },
    aspect: '钝击'
  })
]
