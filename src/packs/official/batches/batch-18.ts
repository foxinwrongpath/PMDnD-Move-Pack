/**
 * 第五世代批次 18（20 招）：火焰弹 / 烈火深渊 / 烈焰溅射 / 烧尽 / 热水 / 爆炸头突击 /
 * 电球 / 电网 / 疯狂伏特 / 盘蜷 / 直冲钻 / 破壳 / 磨爪 / 神秘之剑 / 祸不单行 /
 * 精神冲击 / 精神击破 / 自我激励 / 自由落体 / 自由落体：投掷攻击。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_18: MoveProgram[] = [
  // 火焰弹
  {
    schema: IR_SCHEMA,
    id: 'official.huo-yan-tan',
    name: '火焰弹',
    description:
      '2 环 70→105 火特殊（12m 受威胁）：主目标受伤后炸裂，周围 2.5m（6 环 4m）其余单位敏捷豁免失败受 40→75 火特殊伤害；受伤至少一次者体质豁免失败 +2 层灼伤（4 环 3 层）；3 环起你与友方不受伤害，处于范围内改为获得物攻/特攻 +10（5 环 +20）；6 环范围内友方驱散一种常见负面累积状态 5 层。',
    meta: { ring: 2, power: 70, elemType: '火', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const pMain = [0, 0, 70, 85, 95, 100, 105][ring] ?? 70',
          'const pSplash = [0, 0, 40, 50, 60, 70, 75][ring] ?? 40',
          'const rad = ring >= 6 ? 4 : 2.5',
          'const burn = ring >= 4 ? 3 : 2',
          'const buff = ring >= 5 ? 20 : 10',
          'const negs = ["中毒", "灼伤", "冻伤", "溶解", "破防", "麻痹", "瞌睡", "潮湿", "干燥", "寒冷", "炎热", "困惑", "畏缩", "恍惚", "迷离", "腐蚀", "信息素", "看破", "共振", "诅咒", "流血"]',
          'hint("火焰弹：12m 内指定目标为主目标（列表第一个），其周围 " + rad + "m 内的其余单位请一并选中；3 环起你与友方不受伤害，若选入列表则改为获得增益。")',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const isFriend = t.code === caster.code || isAlly(caster, t)',
          '  if (i > 0 && isFriend && ring >= 3) {',
          '    attrMod(t, "物攻", buff)',
          '    attrMod(t, "特攻", buff)',
          '    if (ring >= 6) {',
          '      for (const s of negs) {',
          '        if ((Number(t.status(s)) || 0) > 0) { removeStatus(t, s, 5); break }',
          '      }',
          '    }',
          '    continue',
          '  }',
          '  if (i === 0) {',
          '    const r = damage(t, pMain, { type: "火", upcastBonus: false })',
          '    if (r.damage > 0 && !save(t, "体质").ok) status(t, "灼伤", burn)',
          '  } else {',
          '    const sv = save(t, "敏捷")',
          '    if (!sv.ok) {',
          '      const r = damage(t, pSplash, { type: "火", noAttackRoll: true, upcastBonus: false })',
          '      if (r.damage > 0 && !save(t, "体质").ok) status(t, "灼伤", burn)',
          '    }',
          '  }',
          '}',
          'if (ring >= 3) hint("3 环起：处于爆炸范围内的你/友方获得物攻、特攻 +" + buff + "（持续 1 分钟）。")'
        ].join('\n')
      }
    ]
  },

  // 烈火深渊
  {
    schema: IR_SCHEMA,
    id: 'official.lie-huo-shen-yuan',
    name: '烈火深渊',
    description:
      '5 环 180（6 环 190）火特殊（12m 受威胁）：体质豁免失败进入严重灼伤（6 环可选改为融化），成功获得 10 层灼伤（6 环融化形态改 10 层炎热）；若火属性一致加成不足 30，攻击具有劣势且目标体质豁免具有优势。',
    meta: { ring: 5, power: 180, elemType: '火', psType: '特殊', costPP: 150 },
    params: [
      { key: '属性一致不足30', label: '火属性一致加成不足 30：本招式攻击劣势、目标体质豁免优势', type: 'bool', default: false },
      { key: '六环形态', label: '6 环：豁免失败改为「融化」、成功改为 10 层炎热', type: 'string', default: '严重灼伤' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 190 : 180',
          'const melt = ring >= 6 && String(六环形态) === "融化"',
          'for (const t of targets) {',
          '  const opts = { type: "火", noAttackRoll: true, upcastBonus: false }',
          '  if (属性一致不足30) opts.dis = 1',
          '  damage(t, p, opts)',
          '  const svOpts = {}',
          '  if (属性一致不足30) svOpts.adv = 1',
          '  if (!save(t, "体质", svOpts).ok) status(t, melt ? "融化" : "严重灼伤", 1)',
          '  else status(t, melt ? "炎热" : "灼伤", 10)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 烈焰溅射
  {
    schema: IR_SCHEMA,
    id: 'official.lie-yan-jian-she',
    name: '烈焰溅射',
    description:
      '1 环 50→105 火特殊（12m 受威胁）：主目标受伤后爆裂，周围 1.5m（2 环 2.5m、4 环 4m）其余单位敏捷豁免失败受 30→75 火特殊伤害；受伤者体质豁免失败 +2 层炎热（5 环主 5/溅射 3）；3 环主目标体质豁免劣势；4 环起不伤友方；6 环可选窄域（1.5m、修正 +1、溅射同威力、成功也受伤 -2、5 层炎热且豁免劣势）或广域（6m、10/5 层、成功 5/3 层并追加炎热转融化豁免）。',
    meta: { ring: 1, power: 50, elemType: '火', psType: '特殊', costPP: 30 },
    params: [{ key: '六环形态', label: '6 环：选择形态——「普通」/「窄域」/「广域」', type: 'string', default: '普通' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const pMain = [0, 50, 70, 85, 95, 100, 105][ring] ?? 50',
          'const pSplash = [0, 30, 40, 50, 60, 70, 75][ring] ?? 30',
          'const shape = ring >= 6 ? String(六环形态) : "普通"',
          'const narrow = shape === "窄域"',
          'const wide = shape === "广域"',
          'const rad = wide ? 6 : narrow ? 1.5 : ring >= 4 ? 4 : ring >= 2 ? 2.5 : 1.5',
          'const hotMain = wide ? 10 : ring >= 5 ? 5 : 2',
          'const hotSplash = wide ? 5 : ring >= 5 ? 3 : 2',
          'hint("烈焰溅射：12m 内主目标为列表第一个，周围 " + rad + "m 内的其余单位请一并选中。")',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (i > 0 && ring >= 4 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  if (i === 0) {',
          '    damage(t, pMain, { type: "火", modifier: narrow ? 1 : 0, upcastBonus: false })',
          '    const svOpts = {}',
          '    if (ring >= 3 || narrow) svOpts.dis = 1',
          '    const sv = save(t, "体质", svOpts)',
          '    if (!sv.ok) {',
          '      status(t, "炎热", hotMain)',
          '      if (wide) {',
          '        if (!save(t, "体质", { dc: hotMain + 15 }).ok) hint(t.name + "：炎热转化为融化的体质豁免（DC " + (hotMain + 15) + "）失败 → 进入融化状态（层数不足 20 时炎热全部消失）。")',
          '      }',
          '    } else if (wide) {',
          '      status(t, "炎热", 5)',
          '    }',
          '  } else if (narrow) {',
          '    const sv = save(t, "敏捷")',
          '    damage(t, pMain, { type: "火", noAttackRoll: true, modifier: sv.ok ? -2 : 1, upcastBonus: false })',
          '    if (!save(t, "体质", { dis: 1 }).ok) status(t, "炎热", 5)',
          '  } else {',
          '    const sv = save(t, "敏捷")',
          '    if (!sv.ok) {',
          '      damage(t, pSplash, { type: "火", noAttackRoll: true, upcastBonus: false })',
          '      if (!save(t, "体质").ok) status(t, "炎热", hotSplash)',
          '    }',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环起：溅射不再对友方造成伤害和其他影响（友方可选择自行获得对应层数的炎热）。")',
          'if (narrow) hint("6 环窄域：溅射范围缩小至 1.5m，本招式伤害修正 +1，溅射威力与主目标一致，目标即使通过敏捷豁免也受伤害（修正 -2），周围目标获得 5 层炎热且体质豁免具有劣势。")',
          'if (wide) hint("6 环广域：溅射范围扩大至 6m；体质豁免失败主目标 10 层、溅射 5 层炎热，成功主目标 5 层、溅射 3 层炎热。")'
        ].join('\n')
      }
    ]
  },

  // 烧尽
  {
    schema: IR_SCHEMA,
    id: 'official.shao-jin',
    name: '烧尽',
    description:
      '1 环 50 火特殊（12m 受威胁）：魅力豁免失败进入「烧尽」状态 1 分钟——目标无法使用带材料（M）成分的招式与法术；每回合开始可敏捷豁免解除，队友可协助动作敏捷对抗或令其再豁免。',
    meta: { ring: 1, power: 50, elemType: '火', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '烧尽', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  damage(t, 50, { type: "火", upcastBonus: false })',
          '  if (!save(t, "魅力").ok) {',
          '    status(t, "烧尽", 10)',
          '    hint(t.name + " 进入「烧尽」状态 1 分钟：无法使用带材料（M）成分的招式及法术（不是烧毁其身上的施法材料）；每回合开始可敏捷豁免解除，队友可用协助动作进行敏捷对抗检定（对抗施法者施法关键属性检定）或令其再豁免一次。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 热水
  {
    schema: IR_SCHEMA,
    id: 'official.re-shui',
    name: '热水',
    description:
      '2 环 45→70 水特殊 + 45→70 火特殊（12m 受威胁，同一攻击掷骰）：受到火属性伤害者体质豁免失败 +3 层灼伤（4 环 5 层）；3 环可任选水/火为属性一致加成属性；5 环不受受威胁影响；6 环主目标周围 1.5m 其他目标体质豁免失败 +3 层灼伤（不受伤），主目标获得灼伤后立即追加灼伤转严重灼伤豁免（DC=层数+15）。',
    meta: { ring: 2, power: 45, elemType: '水', psType: '特殊', costPP: 60 },
    params: [{ key: '属性一致', label: '3 环：属性一致加成属性选「水」或「火」', type: 'string', default: '水' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 45, 55, 60, 65, 70][ring] ?? 45',
          'const burn = ring >= 4 ? 5 : 3',
          'hint("热水：" + (ring >= 5 ? "本招式不受受威胁状态影响。" : "12m 受威胁。") + "3 环起可在水/火中选择属性一致加成属性（当前参数：" + String(属性一致) + "）。")',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (i > 0) {',
          '    if (ring < 6) continue',
          '    if (!save(t, "体质").ok) status(t, "灼伤", 3)',
          '    continue',
          '  }',
          '  const nat = rollAttackNatural()',
          '  damage(t, p, { type: "水", natural: nat, ignoreMissPenalty: ring >= 5, upcastBonus: false })',
          '  const rf = damage(t, p, { type: "火", natural: nat, ignoreMissPenalty: ring >= 5, upcastBonus: false })',
          '  if (rf.damage > 0) {',
          '    if (!save(t, "体质").ok) {',
          '      status(t, "灼伤", burn)',
          '      if (ring >= 6) {',
          '        const layers = Number(t.status("灼伤")) || 0',
          '        if (layers > 0 && !save(t, "体质", { dc: layers + 15 }).ok) hint(t.name + "：灼伤转严重灼伤体质豁免（DC " + (layers + 15) + "）失败 → 进入严重灼伤（层数不足 20 时灼伤全部消失，请手动处理）。")',
          '      }',
          '    }',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：主目标周围 1.5m 的其他目标也进行体质豁免（可选入列表），失败获得 3 层灼伤（不受伤）；列表第一个以外的目标按此处理。")'
        ].join('\n')
      }
    ]
  },

  // 爆炸头突击
  {
    schema: IR_SCHEMA,
    id: 'official.bao-zha-tou-tu-ji',
    name: '爆炸头突击',
    description:
      '1 环 115→200 一般物理钝击（触及）：命中后自身受同威力反伤（修正 -4）；2 环敏捷豁免成功免自伤；3 环命中额外对周围 1.5m（5 环 2.5m）其他目标造成同威力力场物理伤害（修正 -2）；4 环自豁免优势且成功获得同威力护盾（一般体质，修正 -2）；6 环豁免成功时冲击波内友方改为获护盾（一般魅力），可选伤害修正 -1 换自豁免自动成功。',
    meta: { ring: 1, power: 115, elemType: '一般', psType: '物理', costPP: 30 },
    params: [{ key: '减伤换自动成功', label: '6 环：本招式伤害修正 -1，你对本招式的敏捷豁免自动成功', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 115, 130, 155, 175, 190, 200][ring] ?? 115',
          'const rad = ring >= 5 ? 2.5 : 1.5',
          'const autoSave = ring >= 6 && 减伤换自动成功',
          'const mod = autoSave ? -1 : 0',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const r = damage(t, p, { type: "一般", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  let selfSaved = autoSave',
          '  if (ring >= 2) {',
          '    const svOpts = {}',
          '    if (ring >= 4) svOpts.adv = 1',
          '    if (!selfSaved) selfSaved = save(caster, "敏捷", svOpts).ok',
          '  }',
          '  if (ring >= 2 && selfSaved) {',
          '    if (ring >= 4) {',
          '      shield(caster, p, { power: true, type: "一般", mod: "体质", modifier: -2 })',
          '      hint("爆炸头突击：" + t.name + " 命中，你对反作用力的敏捷豁免成功 → 获得 " + p + " 威力护盾（一般，体质，修正 -2）。")',
          '    } else {',
          '      hint("爆炸头突击：" + t.name + " 命中，敏捷豁免成功 → 免除本次反作用力伤害。")',
          '    }',
          '  } else {',
          '    damage(caster, p, { type: "一般", aspect: "钝击", noAttackRoll: true, modifier: mod - 4, upcastBonus: false })',
          '    hint("爆炸头突击：命中 " + t.name + "，自身受到 " + p + " 威力反伤（修正 -4）。")',
          '  }',
          '  if (ring >= 3) {',
          '    for (const o of targets) {',
          '      if (o.code === caster.code || o.code === t.code) continue',
          '      if (ring >= 6 && selfSaved && isAlly(caster, o)) {',
          '        shield(o, p, { power: true, type: "一般", mod: "魅力", modifier: -2 })',
          '      } else {',
          '        damage(o, p, { type: "力场", aspect: "钝击", modifier: -2, upcastBonus: false })',
          '      }',
          '    }',
          '    hint("冲击波：" + t.name + " 周围 " + rad + "m 内除你与目标外的所有目标（列表中其余目标）受到 " + p + " 威力力场物理伤害（修正 -2）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 电球
  {
    schema: IR_SCHEMA,
    id: 'official.dian-qiu',
    name: '电球',
    description:
      '1 环 70→140 电特殊（12m 受威胁）：与目标敏捷对抗检定成功则本招式命中减值无效；2 环起攻击被突袭目标自动暴击；3 环体质豁免失败 +3 层麻痹；4 环先攻靠前伤害修正 +0.5；5 环先攻靠前或敏捷高于目标 +0.5；6 环两者同时存在叠加，且对抗成功额外麻痹 floor(敏捷调整值/2) 层。',
    meta: { ring: 1, power: 70, elemType: '电', psType: '特殊', costPP: 30 },
    params: [
      { key: '敏捷对抗成功', label: '与目标的敏捷对抗检定成功（本招式命中减值无效）', type: 'bool', default: false },
      { key: '先攻靠前', label: '你的先攻顺序在目标之前', type: 'bool', default: false },
      { key: '目标被突袭', label: '2 环：目标被突袭（自动暴击）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'for (const t of targets) {',
          '  const dexHigher = Number(caster.attr("敏捷")) > Number(t.attr("敏捷"))',
          '  let mod = 0',
          '  if (ring >= 6) mod = (先攻靠前 ? 0.5 : 0) + (dexHigher ? 0.5 : 0)',
          '  else if (ring >= 5) mod = 先攻靠前 || dexHigher ? 0.5 : 0',
          '  else if (ring >= 4) mod = 先攻靠前 ? 0.5 : 0',
          '  const opts = { type: "电", modifier: mod, upcastBonus: false }',
          '  if (敏捷对抗成功) opts.ignoreMissPenalty = true',
          '  if (ring >= 2 && 目标被突袭) opts.tags = ["突袭自动暴击"]',
          '  damage(t, p, opts)',
          '  if (ring >= 3) {',
          '    if (!save(t, "体质").ok) {',
          '      let layers = 3',
          '      if (ring >= 6 && 敏捷对抗成功) layers += Math.max(0, Math.floor((Number(caster.mod("敏捷")) || 0) / 2))',
          '      status(t, "麻痹", layers)',
          '    }',
          '  }',
          '}',
          'if (ring >= 2 && 目标被突袭) hint("2 环：目标被突袭 → 本招式自动暴击（请手动确认暴击结算）。")',
          'if (ring >= 2) hint("2 环起施法关键属性可选 敏捷/智力/感知/魅力。")'
        ].join('\n')
      }
    ]
  },

  // 电网
  {
    schema: IR_SCHEMA,
    id: 'official.dian-wang',
    name: '电网',
    description:
      '3 环 90 电特殊（6m 受威胁）：敏捷豁免失败受伤并进入 1 分钟电气束缚（「电网」）；被束缚者每回合开始力量豁免，失败受 50 威力电特殊状态伤害并 +3 层麻痹，成功解除（队友可用协助动作力量对抗或令其再豁免，失败同样受伤害与麻痹）。',
    meta: { ring: 3, power: 90, elemType: '电', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '电网', accumulate: false, stack: 10, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (save(t, "敏捷").ok) continue',
          '  damage(t, 90, { type: "电", noAttackRoll: true, upcastBonus: false })',
          '  status(t, "电网", 10)',
          '  hint(t.name + " 被电网束缚 1 分钟：每回合开始可力量豁免解除，失败受 50 威力电特殊状态伤害并 +3 层麻痹；队友可用协助动作力量对抗（对抗施法者施法关键属性检定）或令其再豁免，检定失败同样受上述伤害与麻痹。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && target.hasStatus("电网")) {',
          '  const svOpts = { dc: moveDC() }',
          '  if (save(target, "力量", svOpts).ok) {',
          '    removeStatus(target, "电网")',
          '    log(target.name + " 挣脱了电网")',
          '  } else {',
          '    damage(target, 50, { type: "电", noAttackRoll: true, upcastBonus: false })',
          '    status(target, "麻痹", 3)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 疯狂伏特
  {
    schema: IR_SCHEMA,
    id: 'official.feng-kuang-fu-te',
    name: '疯狂伏特',
    description:
      '3 环 175→200 电物理钝击（触及）：命中后自身受同威力无属性物理钝击反伤（修正 -4，不重掷）；4 环可每回合一次发动狂乱攻击（本回合所有攻击优势，直到下回合开始你受的所有攻击也优势）；5/6 环 HP≤50% 时伤害修正 +1/+2（含反伤）；6 环暴击时目标体质豁免失败完全麻痹 1 回合（HP≤50% 时豁免劣势）。',
    meta: { ring: 3, power: 175, elemType: '电', psType: '物理', costPP: 90 },
    params: [{ key: '狂乱攻击', label: '4 环：本回合发动狂乱攻击（你本回合所有攻击优势，直到下回合开始你受到的所有攻击也优势）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 175, 175, 190, 200][ring] ?? 175',
          'const lowHp = caster.hpRatio <= 0.5',
          'const bonus = ring >= 6 ? (lowHp ? 2 : 0) : ring >= 5 ? (lowHp ? 1 : 0) : 0',
          'if (ring >= 4 && 狂乱攻击) {',
          '  nextAttackMod(caster, { adv: 1, uses: 1 })',
          '  hint("4 环狂乱攻击：本回合你的所有攻击具有优势，直到你下一回合开始前你受到的所有攻击也具有优势（可与狂战士类似特性叠加）。")',
          '}',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "电", aspect: "钝击", modifier: bonus, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  damage(caster, p, { type: "无属性", aspect: "钝击", noAttackRoll: true, modifier: bonus - 4, upcastBonus: false })',
          '  hint("疯狂伏特：命中 " + t.name + "，自身受到 " + p + " 威力无属性物理钝击反伤（修正 " + (bonus - 4) + "）。")',
          '  if (ring >= 6 && r.crit) {',
          '    const svOpts = {}',
          '    if (lowHp) svOpts.dis = 1',
          '    if (!save(t, "体质", svOpts).ok) status(t, "完全麻痹", 1)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 盘蜷
  {
    schema: IR_SCHEMA,
    id: 'official.pan-quan',
    name: '盘蜷',
    description:
      '2 环（每短休 1 次，4 环 2 次，1 动作，自身）：物攻、物防 +35（6 环 +45）且 1 分钟命中 +2（6 环 +4）；3 环起可选进入「盘蜷」状态：获得 2×种族等级 层刚毅、所受伤害修正 -1，移动/改姿势/倒地等解除；6 环进入状态时获 130 威力护盾（体质，状态结束消失，力量豁免优势）。',
    meta: { ring: 2, power: 130, elemType: '无属性', costPP: 60, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [{ key: '盘蜷状态', label: '3 环起：使用后进入「盘蜷」状态（刚毅 + 伤害修正 -1，6 环附 130 威力护盾）', type: 'bool', default: false }],
    vars: [{ key: '护盾值', label: '盘蜷状态护盾威力', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'self' },
    statuses: [
      { name: '盘蜷', accumulate: false, stack: 10, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, incomingDamageMod: -1 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const buff = ring >= 6 ? 45 : 35',
          'const hitBonus = ring >= 6 ? 4 : 2',
          'attrMod(caster, "物攻", buff)',
          'attrMod(caster, "物防", buff)',
          'attrMod(caster, "命中", hitBonus)',
          'hint("盘蜷：物攻、物防 +" + buff + "，命中 +" + hitBonus + "，持续 1 分钟。")',
          'if (ring >= 3 && 盘蜷状态) {',
          '  const layers = Math.max(1, 2 * (Number(caster.raceLevel) || 1))',
          '  status(caster, "刚毅", layers)',
          '  status(caster, "盘蜷", 10)',
          '  if (ring >= 6) {',
          '    shield(caster, 130, { power: true, type: "无属性", mod: "体质" })',
          '    vars.护盾值 = 130',
          '  }',
          '  hint("盘蜷状态：获得 " + layers + " 层刚毅（2×种族等级），受到的所有伤害修正 -1；视为需要保持 S 成分；移动（含被动/被击退，不含传送）或使用会改变身体姿势的普通攻击/招式/法术/基础动作（含疾走、回避）或陷入倒地/恐慌/魅惑/失能时解除（可保持至长休；5 环起不含 S 成分的动作不解除）" + (ring >= 6 ? "；6 环：给予自身 130 威力护盾（体质），护盾存在期间力量豁免具有优势，状态结束时护盾消失；状态期间可用 1 动作（不耗 PP）再次获得该护盾" : "") + "。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "盘蜷") {',
          '  const sp = Number(vars.护盾值) || 0',
          '  if (sp > 0) {',
          '    removeShield(caster, sp)',
          '    vars.护盾值 = 0',
          '    hint("盘蜷状态结束：对应护盾立即消失。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 直冲钻
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-chong-zuan',
    name: '直冲钻',
    description:
      '2 环 70→105 地面物理穿刺（3m，4 环 6m；1 动作 + 等量移动力）：攻击具有优势且不受受威胁影响，直线移动至目标身旁不触发借机攻击；3 环体质豁免失败 +3 层流血（5 环 4 层，上限 10；暴击时豁免劣势）；6 环主目标每 2 层流血暴击阈值 -1（最多 -5）。',
    meta: { ring: 2, power: 70, elemType: '地面', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 70, 85, 95, 100, 105][ring] ?? 70',
          'const layer = ring >= 5 ? 4 : 3',
          'hint("直冲钻：" + (ring >= 4 ? "6m" : "3m") + " 内单体目标；直线移动至其身旁（不触发借机攻击）；攻击具有优势且不受受威胁状态影响。")',
          'for (const t of targets) {',
          '  const opts = { type: "地面", aspect: "穿刺", adv: 1, ignoreMissPenalty: true, upcastBonus: false }',
          '  if (ring >= 6) {',
          '    const bleed = Number(t.status("流血")) || 0',
          '    const cut = Math.min(5, Math.floor(bleed / 2))',
          '    if (cut > 0) opts.critThreshold = 20 - cut',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 3 && r.damage > 0) {',
          '    const svOpts = {}',
          '    if (ring >= 5 && r.crit) svOpts.dis = 1',
          '    if (!save(t, "体质", svOpts).ok) status(t, "流血", layer)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 破壳
  {
    schema: IR_SCHEMA,
    id: 'official.po-ke',
    name: '破壳',
    description: '3 环（每短休 1 次，1 动作，自身）：物攻、特攻 +45，物防、特防 -45，接下来 1 分钟移动力上升 4m。',
    meta: { ring: 3, power: 0, elemType: '一般', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '破壳', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'attrMod(caster, "物攻", 45)',
          'attrMod(caster, "特攻", 45)',
          'attrMod(caster, "物防", -45)',
          'attrMod(caster, "特防", -45)',
          'status(caster, "破壳", 10)',
          'hint("破壳：物攻、特攻 +45，物防、特防 -45，移动力上升 4m，持续 1 分钟。")'
        ].join('\n')
      }
    ]
  },

  // 磨爪
  {
    schema: IR_SCHEMA,
    id: 'official.mo-zhua',
    name: '磨爪',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次，1 动作，自身）：物攻 +35（4 环 +45）且 1 分钟命中 +2（4 环 +3）；命中加成生效期间对触及内生物近战攻击原始掷骰至少 5；3 环起 3 回合内第一次近战命中减值无效（6 环用动作施放则 3 回合内所有近战命中减值无效）。',
    meta: { ring: 1, power: 0, elemType: '恶', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [{ key: '附赠动作', label: '6 环：改用 1 个附赠动作施放（不再获得「3 回合内所有近战命中减值无效」）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const atk = ring >= 4 ? 45 : 35',
          'const hit = ring >= 4 ? 3 : 2',
          'attrMod(caster, "物攻", atk)',
          'attrMod(caster, "命中", hit)',
          'hint("磨爪：物攻 +" + atk + "，命中 +" + hit + "，持续 1 分钟；命中加成生效期间，你对触及范围内生物发动的近战攻击原始掷骰至少为 5（请手动核对）。")',
          'if (ring >= 3) {',
          '  if (ring >= 6 && !附赠动作) hint("6 环（1 动作施放）：3 回合内你对触及范围内生物发动的所有近战攻击命中减值无效。")',
          '  else {',
          '    nextAttackMod(caster, { ignoreMissPenalty: true, uses: 1 })',
          '    hint("3 环起：3 回合内你对触及范围内生物发动的第一次近战攻击命中减值无效（已注入下一次攻击修正）。")',
          '  }',
          '}',
          'if (ring >= 6 && 附赠动作) hint("6 环：已以 1 个附赠动作施放本招式。")'
        ].join('\n')
      }
    ]
  },

  // 神秘之剑
  {
    schema: IR_SCHEMA,
    id: 'official.shen-mi-zhi-jian',
    name: '神秘之剑',
    description:
      '1 环 100→175 格斗物理挥砍（触及，1 动作，特攻）：2 环起无视掩护；3 环可用攻击动作；4 环攻击前目标魅力豁免失败则目标物防 -15 且你特攻 +15；5 环攻击具有优势时命中减值无效；6 环施法距离 3m、触及内攻击优势、触及外目标的 4 环魅力豁免劣势。',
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
          '  const near = distance(caster, t) <= 1.5',
          '  if (ring >= 4) {',
          '    const svOpts = {}',
          '    if (ring >= 6 && !near) svOpts.dis = 1',
          '    if (!save(t, "魅力", svOpts).ok) {',
          '      attrMod(t, "物防", -15)',
          '      attrMod(caster, "特攻", 15)',
          '    }',
          '  }',
          '  const opts = { type: "格斗", aspect: "挥砍", attack: "特攻", def: "物防", upcastBonus: false }',
          '  if (ring >= 6 && near) opts.adv = 1',
          '  damage(t, p, opts)',
          '}',
          'if (ring >= 2) hint("2 环起：攻击无视掩护，可直接攻击触及内被掩体/墙壁遮挡的目标。")',
          'if (ring >= 3) hint("3 环起：可用 1 个攻击动作施放本招式。")',
          'if (ring >= 5) hint("5 环：当本招式攻击具有优势时，同时获得命中减值无效。")',
          'if (ring >= 6) hint("6 环：施法距离改为 3m；攻击触及范围内目标时获得优势；攻击触及范围外目标时，目标对 4 环的魅力豁免具有劣势。")'
        ].join('\n')
      }
    ]
  },

  // 祸不单行
  {
    schema: IR_SCHEMA,
    id: 'official.huo-bu-dan-hang',
    name: '祸不单行',
    description:
      '2 环 70→110 幽灵特殊（12m 受威胁）：目标每有一种常见负面累积型状态伤害修正 +0.1（严重状态视为 20 层），上限 +2（4 环 +3、6 环 +4）；3 环起可在幽灵/黯蚀中选属性并改为该属性伤害；5 环起感知豁免失败 1 回合恐慌（修正 ≥3 时自动失败）；6 环修正 ≥2 时命中减值无效。',
    meta: { ring: 2, power: 70, elemType: '幽灵', psType: '特殊', costPP: 60 },
    params: [{ key: '属性', label: '3 环起：选择属性「幽灵」或「黯蚀」（同时决定伤害属性）', type: 'string', default: '幽灵' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 70, 85, 95, 100, 110][ring] ?? 70',
          'const cap = ring >= 6 ? 4 : ring >= 4 ? 3 : 2',
          'const elem = ring >= 3 && String(属性) === "黯蚀" ? "黯蚀" : "幽灵"',
          'const negs = ["中毒", "灼伤", "冻伤", "溶解", "破防", "麻痹", "瞌睡", "潮湿", "干燥", "寒冷", "炎热", "困惑", "畏缩", "恍惚", "迷离", "腐蚀", "信息素", "看破", "共振", "诅咒", "流血"]',
          'const sevs = ["严重灼伤", "严重冻伤", "剧毒", "严重溶解", "严重破防"]',
          'for (const t of targets) {',
          '  let kinds = 0',
          '  let sev = 0',
          '  for (const s of negs) { if ((Number(t.status(s)) || 0) > 0) kinds++ }',
          '  for (const s of sevs) { if ((Number(t.status(s)) || 0) > 0) sev++ }',
          '  const bonus = Math.min(cap, 0.1 * kinds + 2 * sev)',
          '  const opts = { type: elem, modifier: bonus, upcastBonus: false }',
          '  if (ring >= 6 && bonus >= 2) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '  if (ring >= 5) {',
          '    if (bonus >= 3) {',
          '      status(t, "恐慌", 1)',
          '      hint(t.name + "：负面状态修正 " + bonus + " ≥ 3 → 5 环感知豁免自动失败，获得 1 回合恐慌（可设为自动失败）。")',
          '    } else if (!save(t, "感知").ok) {',
          '      status(t, "恐慌", 1)',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 精神冲击
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-chong-ji',
    name: '精神冲击',
    description:
      '2 环 105→140 超能力物理钝击（12m 受威胁，特攻）：3 环可任选钝击/穿刺/挥砍性相，且可改为目标点 2m 范围内所有目标（修正 -2）；4 环可用攻击动作；5 环受伤目标智力豁免失败 +3 层困惑；6 环范围 3m，且按自身物攻变化等级与目标特防变化等级每 5 层 +0.1。',
    meta: { ring: 2, power: 105, elemType: '超能力', psType: '物理', costPP: 60 },
    params: [
      { key: '性相', label: '3 环起：选择伤害性相「钝击」/「穿刺」/「挥砍」', type: 'string', default: '钝击' },
      { key: '范围攻击', label: '3 环起：改为攻击目标点附近 2m（6 环 3m）范围内所有目标，伤害修正 -2', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 105, 110, 120, 130, 140][ring] ?? 105',
          'const aspList = ["钝击", "穿刺", "挥砍"]',
          'const asp = aspList.indexOf(String(性相)) >= 0 ? String(性相) : "钝击"',
          'const aoe = ring >= 3 && 范围攻击',
          'let baseMod = aoe ? -2 : 0',
          'if (ring >= 6) {',
          '  const myAtk = levelOf(caster, "物攻")',
          '  if (myAtk > 0) baseMod += Math.floor(myAtk / 5) * 0.1',
          '}',
          'if (aoe) hint("精神冲击范围攻击：" + (ring >= 6 ? "3m" : "2m") + " 范围内所有目标（请选中），伤害修正 -2。")',
          'for (const t of targets) {',
          '  let mod = baseMod',
          '  if (ring >= 6) {',
          '    const theirDef = levelOf(t, "特防")',
          '    if (theirDef < 0) mod += Math.floor(Math.abs(theirDef) / 5) * 0.1',
          '  }',
          '  damage(t, p, { type: "超能力", aspect: asp, attack: "特攻", def: "物防", modifier: mod, upcastBonus: false })',
          '  if (ring >= 5 && !save(t, "智力").ok) status(t, "困惑", 3)',
          '}',
          'if (ring >= 4) hint("4 环起：可用 1 个攻击动作施放本招式。")'
        ].join('\n')
      }
    ]
  },

  // 精神击破
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-ji-po',
    name: '精神击破',
    description:
      '1 环 80→140 超能力物理穿刺（12m 受威胁，特攻）：2 环可选施法属性；选力量/敏捷时改为触及、不受受威胁、超能力特殊穿刺（物攻）且伤害修正 +1；3 环物理形态失败智力豁免 +3 层困惑（6 环 5 层），特殊形态失败感知豁免 +3 层畏缩（6 环 5 层），对畏缩目标 +0.5；4 环可用攻击动作；5 环同回合两形态各一次可叠物攻/特攻 +15；6 环物理后受特殊伤害 -1、特殊后受物理伤害 -1 至下回合开始。',
    meta: { ring: 1, power: 80, elemType: '超能力', psType: '物理', costPP: 30 },
    params: [{ key: '施法属性', label: '2 环起：选择施法属性「力量」/「敏捷」/「智力」/「感知」/「魅力」（力量/敏捷时改为触及与特殊形态）', type: 'string', default: '智力' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const stat = String(施法属性)',
          'const specialForm = ring >= 2 && (stat === "力量" || stat === "敏捷")',
          'for (const t of targets) {',
          '  let opts',
          '  if (specialForm) opts = { type: "超能力", aspect: "穿刺", attack: "物攻", def: "特防", modifier: 1, ignoreMissPenalty: true, upcastBonus: false }',
          '  else opts = { type: "超能力", aspect: "穿刺", attack: "特攻", def: "物防", modifier: 0, upcastBonus: false }',
          '  if (ring >= 3 && t.hasStatus("畏缩")) opts.modifier += 0.5',
          '  damage(t, p, opts)',
          '  if (ring >= 3) {',
          '    const layers = ring >= 6 ? 5 : 3',
          '    if (specialForm) {',
          '      if (!save(t, "感知").ok) status(t, "畏缩", layers)',
          '    } else {',
          '      if (!save(t, "智力").ok) status(t, "困惑", layers)',
          '    }',
          '  }',
          '}',
          'if (specialForm) hint("精神击破（" + stat + "）：施法范围触及、不受受威胁影响，改为超能力特殊穿刺（物攻），伤害修正 +1。")',
          'if (ring >= 4) hint("4 环起：可用 1 个攻击动作施放本招式。")',
          'if (ring >= 5) hint("5 环：每回合一次，若你在同一回合内用本招式造成过物理与特殊两种伤害，获得可叠加的物攻、特攻 +15。")',
          'if (ring >= 6) hint("6 环：造成物理伤害后你受到的所有特殊伤害修正 -1；造成特殊伤害后你受到的所有物理伤害修正 -1；均持续至你的下一回合开始或再次使用本招式。")'
        ].join('\n')
      }
    ]
  },

  // 自我激励
  {
    schema: IR_SCHEMA,
    id: 'official.zi-wo-ji-li',
    name: '自我激励',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次，1 动作，自身）：物攻、特攻 +35（4 环 +45）；可选周围 12m 内目标满足条件则进行 DC 12+环位 技术检定，成功改为 +45（4 环 +55，3 环特殊条件 +55/4 环 +65，6 环四维两项满足触发 3 环额外效果并复制目标一项能力变化）。',
    meta: { ring: 1, power: 0, elemType: '一般', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [
      { key: '检定结果', label: '目标满足条件时的技术检定（DC 12+环位）结果：「未检定」/「成功」/「失败」', type: 'string', default: '未检定' },
      { key: '目标两项均高', label: '3 环：目标的物攻与特攻变化等级均高于你', type: 'bool', default: false },
      { key: '四维两项满足', label: '6 环：目标物攻/特攻/物防/特防四项中有两项高于你（可触发检定与 3 环额外效果）', type: 'bool', default: false },
      { key: '复制能力', label: '6 环：检定成功后复制目标的一项能力变化到自身（「无」/「物攻」/「物防」/「特攻」/「特防」）', type: 'string', default: '无' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const base = ring >= 4 ? 45 : 35',
          'const bonus = ring >= 4 ? 55 : 45',
          'const triple = ring >= 4 ? 65 : 55',
          'const ok = String(检定结果) === "成功"',
          'const trig3 = ring >= 3 && 目标两项均高',
          'const trig6 = ring >= 6 && 四维两项满足',
          'let gain = base',
          'if (ok) {',
          '  if (trig3 || trig6) gain = triple',
          '  else gain = bonus',
          '}',
          'attrMod(caster, "物攻", gain)',
          'attrMod(caster, "特攻", gain)',
          'hint("自我激励：物攻、特攻 +" + gain + (ok ? "（技术检定成功，DC " + (12 + ring) + "）" : "") + "。")',
          'if (ring >= 6 && ok && String(复制能力) !== "无" && targets.length > 0) {',
          '  const t = targets[0]',
          '  const stList = ["物攻", "物防", "特攻", "特防"]',
          '  const st = stList.indexOf(String(复制能力)) >= 0 ? String(复制能力) : "物攻"',
          '  const cur = levelOf(caster, st)',
          '  const tv = levelOf(t, st)',
          '  levelMod(caster, st, tv - cur)',
          '  hint("6 环：已把 " + t.name + " 的" + st + "能力变化等级（" + tv + "）复制到自身（原 " + cur + "）。")',
          '}',
          'if (!ok && String(检定结果) === "失败") hint("自我激励：技术检定失败，仅获得基础增益 " + base + "。")'
        ].join('\n')
      }
    ]
  },

  // 自由落体
  {
    schema: IR_SCHEMA,
    id: 'official.zi-you-luo-ti',
    name: '自由落体',
    description:
      '3 环（触及，1 动作）：对触及内目标擒抱，成功后消耗等量移动力带其飞至高空（至少 3m）；高空期间无视大部分障碍物移动并获得「自由落体：投掷攻击」；可随时落回；至多至下下回合开始强行降落；敌人在高空失去擒抱则直接坠落；起飞可被借机攻击。',
    meta: { ring: 3, power: 0, elemType: '飞行', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '自由落体·高空', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const held = grappledBy(t)',
          '  if (held && held.code === caster.code) {',
          '    hint("自由落体：" + t.name + " 已被你擒抱，可直接消耗 PP 带其进入高空（无需擒抱检定）。")',
          '  } else if (check(caster, "运动").ok) {',
          '    grapple(t, caster)',
          '  } else {',
          '    hint("自由落体：对 " + t.name + " 的擒抱检定失败（运动检定未通过），未能起飞。")',
          '    continue',
          '  }',
          '  status(caster, "自由落体·高空", 2)',
          '  hint("自由落体：你带着 " + t.name + " 进入高空（至少 3m，可消耗更多移动力飞得更高；消耗等量移动力）。高空期间可无视大部分障碍物移动并获得招式「自由落体：投掷攻击」；可随时不耗动作一同落回地面；状态至多持续至你的下下回合开始，届时若仍在高空则一起强行降落（落点被占则随机最近空位）" + "；敌人在高空失去受擒抱状态则直接坠落（按高度结算坠落伤害，砸到其他目标时一并结算）；在敌人触及内起飞会引发其借机攻击（反应）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 自由落体：投掷攻击
  {
    schema: IR_SCHEMA,
    id: 'official.zi-you-luo-ti-tou-zhi-gong-ji',
    name: '自由落体：投掷攻击',
    description:
      '3 环（1 动作，每环位 0 PP，12m）：将擒抱的目标扔向 12m 内指定点，造成 155 威力飞行物理钝击伤害并位移至该点（被占则最近空位），攻击后立即降落至地面；投掷高度 >3m 时目标额外受到对应高度坠落效应；目标点有其他目标时其也受到砸击效应。',
    meta: { ring: 3, power: 155, elemType: '飞行', psType: '物理', costPP: 0 },
    params: [{ key: '投掷高度', label: '投掷时所在高空高度（米；>3m 时目标额外受到坠落效应）', type: 'number', default: 3 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const h = Number(投掷高度) || 3',
          'for (const t of targets) {',
          '  damage(t, 155, { type: "飞行", aspect: "钝击", upcastBonus: false })',
          '  if (h > 3) fallDamage(t, h)',
          '  hint(t.name + "：被投掷至 12m 内指定点（落点被占则移动至最近空位）；攻击后你立即降落至地面。")',
          '}',
          'if (h > 3) hint("投掷高度 " + h + "m（>3m）：已对目标额外结算坠落伤害；若目标点存在其他目标，其也会受到高空坠落砸击的相关效应（请手动结算）。")',
          'else hint("若投掷时高度大于 3m，目标还会受到额外坠落效应；目标点存在其他目标时其也会受到砸击效应。")'
        ].join('\n')
      }
    ]
  }
]
