/**
 * batch-14：第七世代（20 招）。
 * 含多环攻击（流星闪冲 / 深渊突刺 / 火焰鞭 / 热带踢 / 燃尽 / 狂舞挥打 / 猛扑 / 等离子闪电拳两式 /
 * 精神之牙 / 缝影 / 自然之怒 / 花朵加农炮 / 花粉团）、辅助/治疗/场地（泪眼汪汪 / 碉堡 / 精神场地 /
 * 花疗 / 薄雾场地 / 觉醒之舞）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_14: MoveProgram[] = [
  // 泪眼汪汪
  {
    schema: IR_SCHEMA,
    id: 'official.lei-yan-wang-wang',
    name: '泪眼汪汪',
    description:
      '1 环（每短休 1 次，2 环 2 次、6 环 3 次，12m）：感知豁免失败物攻与特攻 -25（4 环 -35），并对你的攻击具有劣势 1 回合（6 环 1 分钟且每回合可再豁免）；3 环可改为反应施放；5 环目标感知豁免劣势；6 环反应施放时豁免自动失败。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 6: 3 }, chargeAt: '每短休' },
    params: [{ key: '反应施放', label: '3 环起：在目标即将攻击你前以 1 反应施放（6 环时目标感知豁免自动失败）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const drop = ring >= 4 ? 35 : 25',
          'hint("泪眼汪汪：12m 内能看见你的单体目标（目标也需能看见你）；剧情上以卖可怜/博同情进行游说检定时可获得优势（可选是否产生实际效果）。")',
          'for (const t of targets) {',
          '  let fail = false',
          '  if (ring >= 6 && 反应施放) {',
          '    fail = true',
          '  } else {',
          '    const svOpts = {}',
          '    if (ring >= 5) svOpts.dis = 1',
          '    fail = !save(t, "感知", svOpts).ok',
          '  }',
          '  if (fail) {',
          '    attrMod(t, "物攻", -drop)',
          '    attrMod(t, "特攻", -drop)',
          '    hint(t.name + " 感知豁免失败：物攻与特攻 -" + drop + "；对你的攻击具有劣势，持续 " + (ring >= 6 ? "1 分钟（每回合开始可再进行感知豁免，成功解除但至少持续 1 回合）" : "1 回合") + "（请手动追踪）。")',
          '  }',
          '}',
          'if (ring >= 6 && 反应施放) hint("6 环反应施放：目标的感知豁免自动失败。")'
        ].join('\n')
      }
    ]
  },

  // 流星闪冲
  {
    schema: IR_SCHEMA,
    id: 'official.liu-xing-shan-chong',
    name: '流星闪冲',
    description:
      '2 环 90→140 钢物理钝击（6m）：消耗移动力直线突进至目标触及内（不招致借机），目标攻击前反应延后至攻击后；3 环可选光耀属性；4 环可附赠动作 + 每环 15 PP 跃至高空发光，12m 敌方感知豁免失败目盲 1 回合（6 环 3 回合）并获高地加成，6 环友方获 3 层祝福；5 环高空冲撞时主目标周围 2m 其他敌方豁免失败也受攻击（修正 -2）；6 环攻击目盲目标优势且命中减值无效。',
    meta: { ring: 2, power: 90, elemType: '钢', psType: '物理', costPP: 60 },
    params: [
      { key: '光耀属性', label: '3 环起：改为造成光耀属性伤害', type: 'bool', default: false },
      { key: '高空冲锋', label: '4 环起：额外消耗 1 附赠动作与每环 15 PP 跃至高空发光后再自高空冲撞目标', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'const type = 光耀属性 && ring >= 3 ? "光耀" : "钢"',
          'if (ring >= 4 && 高空冲锋) {',
          '  resource(caster, "bonusAction", -1)',
          '  resource(caster, "pp", -(ring * 15))',
          '  const blindTurns = ring >= 6 ? 3 : 1',
          '  for (const c of allCreatures()) {',
          '    if (isEnemy(caster, c) && distance(c, caster) <= 12) {',
          '      if (!save(c, "感知").ok) status(c, "目盲", blindTurns)',
          '    }',
          '  }',
          '  if (ring >= 6) {',
          '    for (const c of allCreatures()) {',
          '      if ((c.code === caster.code || isAlly(caster, c)) && distance(c, caster) <= 12) status(c, "祝福", 3)',
          '    }',
          '  }',
          '  hint("流星闪冲 " + ring + " 环：额外消耗 1 附赠动作与 " + (ring * 15) + " PP 跃至高空（3m 或更高）发光：12m 内敌方感知豁免失败陷入目盲 " + blindTurns + " 回合" + (ring >= 6 ? "，12m 内友方（含自己）获得 3 层祝福" : "") + "；随后自高空冲向目标，按高空最大海拔享受高地攻击掷骰与效应强度加值（移动力消耗按地表投影到目标距离计）。")',
          '} else {',
          '  hint("流星闪冲：3m" + (ring >= 2 ? " / 6m" : "") + " 内目标直线突进至其触及内（消耗等量移动力，不招致周围目标借机攻击；请手动移动）；目标所有攻击前生效的反应延后至攻击后生效。")',
          '}',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const main = i === 0',
          '  const opts = { type: type, aspect: "钝击", upcastBonus: false, noPreAttackReactions: true }',
          '  if (ring >= 5 && 高空冲锋 && !main) opts.modifier = -2',
          '  if (ring >= 6 && t.hasStatus("目盲")) {',
          '    opts.adv = 1',
          '    opts.ignoreMissPenalty = true',
          '  }',
          '  damage(t, p, opts)',
          '}',
          'if (ring >= 5 && 高空冲锋) hint("5 环高空冲撞：请把主目标放在目标列表第一位，其余为周围 2m 内其他敌方目标（敏捷豁免失败则受本招式攻击，伤害修正 -2；本工具对非主目标直接按 -2 结算，请先确认其豁免失败）。")'
        ].join('\n')
      }
    ]
  },

  // 深渊突刺
  {
    schema: IR_SCHEMA,
    id: 'official.shen-yuan-tu-ci',
    name: '深渊突刺',
    description:
      '2 环 90→140 恶物理穿刺（3m）：消耗移动力冲刺至目标触及内（不招致借机）；体质豁免失败无法发出声音（不能使用含 V 成分的招式/法术）1 回合（4 环起 2 回合，5 环起需高等复原）；3 环施法关键属性可选力量/敏捷；6 环可作为反应打断即将使用 V 成分招式的目标（伤害修正 -6，豁免失败则打断且资源不返还）。',
    meta: { ring: 2, power: 90, elemType: '恶', psType: '物理', costPP: 60 },
    params: [
      { key: '施法属性', label: '3 环起：施法关键属性（力量 / 敏捷）', type: 'string', default: '力量' },
      { key: '反应打断', label: '6 环：立即以反应打断目标即将使用的含 V 成分招式/法术（本招式伤害修正 -6）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'hint("深渊突刺：向 3m 内目标消耗等量移动力冲刺至其触及之内（不招致借机攻击；请手动移动）。")',
          'for (const t of targets) {',
          '  const opts = { type: "恶", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 3) opts.mod = 施法属性',
          '  if (ring >= 6 && 反应打断) opts.modifier = -6',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "体质").ok) {',
          '    const turns = ring >= 4 ? 2 : 1',
          '    hint(t.name + " 体质豁免失败：无法发出声音、无法使用任何含言语(V)成分的招式/法术，持续 " + turns + " 回合（" + (ring >= 5 ? "需高等复原术或更强效果解除" : "可被次级复原术或更强效果解除") + "；请手动标记）。")',
          '    if (ring >= 6 && 反应打断) hint("6 环反应打断：" + t.name + " 即将使用的招式/法术被打断，且其资源不返还。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 火焰鞭
  {
    schema: IR_SCHEMA,
    id: 'official.huo-yan-bian',
    name: '火焰鞭',
    description:
      '3 环 120→150 火物理挥砍（4m，6 环 6m，不受受威胁影响）：敏捷豁免失败物防 -20；4 环起对体型 ≤ 大型且重量达标目标可力量豁免失败拉至触及内；5 环起可用攻击动作；6 环目标对该力量豁免与敏捷豁免均具劣势。',
    meta: { ring: 3, power: 120, elemType: '火', psType: '物理', costPP: 90 },
    params: [{ key: '拉近', label: '4 环起：目标体型 ≤ 大型且重量 ≤ 你的最大拾取重量，令其力量豁免失败则被拉至触及范围', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 120, 130, 140, 150][ring] ?? 120',
          'hint("火焰鞭：施法距离 4m" + (ring >= 6 ? " / 6m" : "") + " 单体；本招式攻击不受受威胁状态影响" + (ring >= 5 ? "；5 环起可用攻击动作施放" : "") + "。")',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "火", aspect: "挥砍", ignoreMissPenalty: true, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  const dexOpts = {}',
          '  if (ring >= 6) dexOpts.dis = 1',
          '  if (!save(t, "敏捷", dexOpts).ok) attrMod(t, "物防", -20)',
          '  if (ring >= 4 && 拉近) {',
          '    const strOpts = {}',
          '    if (ring >= 6) strOpts.dis = 1',
          '    if (!save(t, "力量", strOpts).ok) {',
          '      pull(t, 2)',
          '      hint(t.name + " 力量豁免失败：被拉至你的触及范围内（请手动核对位置与体型/重量条件）。")',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 热带踢
  {
    schema: IR_SCHEMA,
    id: 'official.re-dai-ti',
    name: '热带踢',
    description:
      '1 环 85→175 草物理钝击（触及）：力量豁免失败物攻 -20（3 环 -30）；2 环起感知豁免失败 2 层迷离（5 环 3 层，6 环目标物攻下降则豁免劣势且 5 层），对迷离目标伤害修正 +0.5（6 环对魅惑目标 +1）；4 环起可用攻击动作。',
    meta: { ring: 1, power: 85, elemType: '草', psType: '物理', costPP: 30 },
    params: [{ key: '目标物攻下降', label: '6 环：目标处于物攻能力下降状态（对本招式的感知豁免具有劣势）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const opts = { type: "草", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 6 && t.hasStatus("魅惑")) opts.modifier = 1',
          '  else if (ring >= 2 && t.hasStatus("迷离")) opts.modifier = 0.5',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "力量").ok) attrMod(t, "物攻", ring >= 3 ? -30 : -20)',
          '  if (ring >= 2) {',
          '    const svOpts = {}',
          '    if (ring >= 6 && 目标物攻下降) svOpts.dis = 1',
          '    if (!save(t, "感知", svOpts).ok) {',
          '      const layers = ring >= 6 ? 5 : ring >= 5 ? 3 : 2',
          '      status(t, "迷离", layers)',
          '    }',
          '  }',
          '}',
          'if (ring >= 4) hint("热带踢 4 环起可用攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 燃尽
  {
    schema: IR_SCHEMA,
    id: 'official.ran-jin',
    name: '燃尽',
    description:
      '3 环 115（6 环 150）火特殊伤害（前方 6m 锥状，6 环 12m）：吸收自身及周围 3m 目标的严重灼伤/灼伤/炎热（严重灼伤记 20 层灼伤，各最多记录 10 层）并驱散对应层数；前方锥状目标敏捷豁免失败受伤并获得等量灼伤与炎热，成功修正 -2 且不附加；可消耗火 STAB（每 5 点吸收 3/5 层，STAB 临时减少，6 环 5 回合/通常 1 分钟）；6 环至少附加 3 层。',
    meta: { ring: 3, power: 115, elemType: '火', psType: '特殊', costPP: 90 },
    params: [{ key: '消耗火STAB', label: '消耗的火属性一致加成（5 的倍数；每 5 点吸收 3 层灼伤+炎热，6 环 5 层）', type: 'number', default: 0 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 150 : 115',
          'const cone = ring >= 6 ? 12 : 6',
          'const perFive = ring >= 6 ? 5 : 3',
          'const pool = [caster]',
          'for (const t of targets) {',
          '  if (t.code !== caster.code) pool.push(t)',
          '}',
          'let burnPool = 0',
          'let heatPool = 0',
          'for (const c of pool) {',
          '  burnPool += c.status("严重灼伤") * 20 + c.status("灼伤")',
          '  heatPool += c.status("炎热")',
          '}',
          'let burn = Math.min(10, burnPool)',
          'let heat = Math.min(10, heatPool)',
          'const usedRaw = Math.max(0, Math.floor(Number(消耗火STAB) || 0) / 5) * 5',
          'const used = Math.min(usedRaw, 30)',
          'const add = Math.floor(used / 5) * perFive',
          'burn = Math.min(10, burn + add)',
          'heat = Math.min(10, heat + add)',
          'if (ring >= 6) {',
          '  burn = Math.min(10, Math.max(3, burn))',
          '  heat = Math.min(10, Math.max(3, heat))',
          '}',
          'for (const c of pool) {',
          '  if (c.hasStatus("严重灼伤") || c.hasStatus("灼伤")) {',
          '    removeStatus(c, "严重灼伤")',
          '    removeStatus(c, "灼伤")',
          '  }',
          '  if (c.hasStatus("炎热")) removeStatus(c, "炎热")',
          '}',
          'if (used > 0) {',
          '  stabMod(caster, "火", -used)',
          '  remind("燃尽·火 STAB 回复", "已消耗 " + used + " 点火属性一致加成，持续 " + (ring >= 6 ? "5 回合" : "1 分钟") + "，到期请手动恢复。", { turns: ring >= 6 ? 5 : 10, unit: "round" })',
          '}',
          'hint("燃尽：吸收自身及周围 3m 目标的状态，记录灼伤 " + burn + " 层、炎热 " + heat + " 层（各上限 10；已清除范围 3m 内目标及自身的灼伤/严重灼伤/炎热，若记录达上限请手动补回未吸收部分）；向自身前方 " + cone + "m 锥状喷出（请选中锥状范围内目标）。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "火", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.hit && !sv.ok) {',
          '    if (burn > 0) status(t, "灼伤", burn)',
          '    if (heat > 0) status(t, "炎热", heat)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 狂舞挥打
  {
    schema: IR_SCHEMA,
    id: 'official.kuang-wu-hui-da',
    name: '狂舞挥打',
    description:
      '1 环 90→140 恶物理钝击（自身触及范围内所有目标）：2 环起感知豁免失败 2 层恍惚（5 环 3 层）；3 环起可用攻击动作；4 环起失败目标直到下一回合开始不能使用反应；6 环可用 1 附赠动作不消耗 PP 再使用一次（该次修正 -4）。',
    meta: { ring: 1, power: 90, elemType: '恶', psType: '物理', costPP: 30 },
    params: [{ key: '追加挥打', label: '6 环：以 1 附赠动作不消耗 PP 追加使用一次（本次伤害修正 -4）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 100, 110, 120, 130, 140][ring] ?? 90',
          'let mod = 0',
          'if (ring >= 6 && 追加挥打) {',
          '  mod = -4',
          '  resource(caster, "bonusAction", -1)',
          '  resource(caster, "pp", ring * 30)',
          '}',
          'hint("狂舞挥打：对自身触及范围内所有目标结算（请选中范围内目标，含友方时请按 DM 判断是否剔除）。")',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "恶", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !save(t, "感知").ok) {',
          '    status(t, "恍惚", ring >= 5 ? 3 : 2)',
          '    if (ring >= 4) hint(t.name + " 直到其下一回合开始之前不能使用反应（请手动标记）。")',
          '  }',
          '}',
          'if (ring >= 3) hint("狂舞挥打 3 环起可用攻击动作施放。")',
          'if (ring >= 6 && !追加挥打) hint("狂舞挥打 6 环：使用后可立即用 1 附赠动作不消耗 PP 再次使用一次（伤害修正 -4），请勾选「追加挥打」再次施放结算。")'
        ].join('\n')
      }
    ]
  },

  // 猛扑
  {
    schema: IR_SCHEMA,
    id: 'official.meng-pu',
    name: '猛扑',
    description:
      '2 环 90→140 虫物理钝击（3m；3 环 4m、5 环 6m）：消耗 3m 移动力猛扑（不招致借机）；力量豁免失败物攻 -20；4 环起感知豁免失败恐慌 1 回合；6 环改为敏捷豁免失败物攻 -30，目标感知豁免劣势，攻击恐慌目标修正 +1 且具有优势。',
    meta: { ring: 2, power: 90, elemType: '虫', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'hint("猛扑：消耗 1 动作与 3m 移动力，向 3m" + (ring >= 5 ? " / 6m" : ring >= 3 ? " / 4m" : "") + " 内目标猛扑（本次移动不招致周围目标借机攻击；请手动移动）。")',
          'for (const t of targets) {',
          '  const opts = { type: "虫", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 6 && t.hasStatus("恐慌")) {',
          '    opts.modifier = 1',
          '    opts.adv = 1',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 6) {',
          '    if (!save(t, "敏捷").ok) attrMod(t, "物攻", -30)',
          '    const svOpts = { dis: 1 }',
          '    if (!save(t, "感知", svOpts).ok) status(t, "恐慌", 1)',
          '  } else {',
          '    if (!save(t, "力量").ok) attrMod(t, "物攻", -20)',
          '    if (ring >= 4 && !save(t, "感知").ok) status(t, "恐慌", 1)',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环起恐慌目标每回合中必须使用疾走并消耗所有移动力沿安全路线远离你，不能进行其他操作。")'
        ].join('\n')
      }
    ]
  },

  // 碉堡
  {
    schema: IR_SCHEMA,
    id: 'official.diao-bao-2',
    name: '碉堡',
    description:
      '2 环反应（每短休 1 次，至下回合开始）：进入「碉堡」状态：回避 +20（underAttackMdf -20 近似）、物防与特防无法被降低；若攻击来自触及内，每个攻击掷骰后攻击者体质豁免失败获得 5 层中毒；与守住类共用每短休使用次数上限。',
    meta: { ring: 2, power: 0, elemType: '毒', psType: '特殊', costPP: 60, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      {
        name: '碉堡',
        accumulate: false,
        stack: 1,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: -20,
        lockDefense: true
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "碉堡", 1)',
          'hint("碉堡：进入「碉堡」状态至你下回合开始：回避 +20（已用 underAttackMdf -20 近似）、物防与特防无法被降低（lockDefense）；若攻击来自你的触及范围内，每个攻击掷骰后攻击者体质豁免失败则获得 5 层中毒（已在本招式挂载时通过受击反应自动结算）。本招式与守住及等价招式共用每短休使用次数上限（请手动共享次数）。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (target.code === caster.code && target.hasStatus("碉堡") && attacker && attacker.code !== caster.code) {',
          '  if (distance(attacker, caster) <= 1.5) {',
          '    if (!save(attacker, "体质").ok) status(attacker, "中毒", 5)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 等离子闪电拳
  {
    schema: IR_SCHEMA,
    id: 'official.deng-li-zi-shan-dian-quan',
    name: '等离子闪电拳',
    description:
      '3 环 115→145 电物理钝击（6m 受威胁，目标点半径 3m 内除你之外）：敏捷豁免失败受伤（5 环起再获 5 层麻痹），成功修正 -2；不受受威胁影响；生成 3 回合「等离子场」（最多 1 片，新场覆盖旧场）：场内除你之外生物对麻痹/完全麻痹易伤 +1（6 环 +2）且麻痹不自然衰减（4 环起按麻痹层数失去移动力、≥10 层视为困难地形）；预备时自动获得同环位固有招式「等离子闪电拳：普通攻击」。',
    meta: { ring: 3, power: 115, elemType: '电', psType: '物理', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 135, 145][ring] ?? 115',
          'hint("等离子闪电拳：6m（受威胁）内指定点半径 3m 内除你之外所有目标（请选中范围目标）；本招式攻击不受受威胁影响；预备本招式时自动获得同环位固有招式「等离子闪电拳：普通攻击」（解除预备时移除，请手动管理）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "电", aspect: "钝击", modifier: sv.ok ? -2 : 0, ignoreMissPenalty: true, upcastBonus: false })',
          '  if (ring >= 5 && !sv.ok && r.hit) status(t, "麻痹", 5)',
          '}',
          'env.set("等离子场", 3)',
          'remind("等离子场（3 回合）", "等离子场持续 3 回合（以你的回合计时，最多同时 1 片）：除你之外生物对麻痹/完全麻痹易伤 +" + (ring >= 6 ? 2 : 1) + "（每次新获得麻痹多 +" + (ring >= 6 ? 2 : 1) + " 层，完全麻痹豁免 -" + (ring >= 6 ? 2 : 1) + " 劣势），麻痹不自然衰减" + (ring >= 4 ? "；回合开始按麻痹层数失去至多 0.5×层数移动力（可被疾走恢复），≥10 层视为困难地形" : "") + "。", { turns: 3, unit: "round" })',
          'hint("等离子场：已在环境中记录 3 回合；场内易伤、麻痹不衰减、移动力削减与困难地形请手动结算。")'
        ].join('\n')
      }
    ]
  },

  // 等离子闪电拳：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.deng-li-zi-shan-dian-quan-pu-tong-gong-ji',
    name: '等离子闪电拳：普通攻击',
    description:
      '3 环 100→130 电物理钝击（触及，攻击动作，视为近战徒手/武器普通攻击）：目标处于等离子场内则受伤后获得 1 层麻痹（6 环 2 层）；4 环起攻击麻痹目标修正 +0.5、完全麻痹 +1；5 环起处于等离子场内时攻击范围扩至整个场且不受威胁。',
    meta: { ring: 3, power: 100, elemType: '电', psType: '物理', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 100, 115, 125, 130][ring] ?? 100',
          'const field = (Number(env.get("等离子场")) || 0) > 0',
          'hint("等离子闪电拳：普通攻击：1 攻击动作，视为一次近战徒手或武器普通攻击；5 环起若你处于等离子场内，攻击范围扩大至整个等离子场且不受受威胁影响。本工具以环境中存在等离子场近似目标处于场内，请按实际位置核对。")',
          'for (const t of targets) {',
          '  const opts = { type: "电", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 4) {',
          '    if (t.hasStatus("完全麻痹")) opts.modifier = 1',
          '    else if (t.hasStatus("麻痹")) opts.modifier = 0.5',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && field) status(t, "麻痹", ring >= 6 ? 2 : 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 精神之牙
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-zhi-ya',
    name: '精神之牙',
    description:
      '3 环 135→175 超能力物理穿刺（触及）：每 1 点伤害消耗目标护盾 2 点 HP（5 环 3 点，溢出不转移本体）；可击破环位不高于本招式的屏障，否则需施法属性对抗（+屏障环位）；4 环起感知豁免失败 2 层破防（击破护盾/屏障则 5 层）；6 环若减少目标 HP，且其物防或特防等级 >0，则体质豁免失败使其归 0（击破护盾/屏障时该豁免劣势）。',
    meta: { ring: 3, power: 135, elemType: '超能力', psType: '物理', costPP: 90 },
    params: [{ key: '击破护盾或屏障', label: '4 环起：本次攻击已击破目标的护盾或屏障（破防改为 5 层；6 环体质豁免劣势）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 135, 150, 165, 175][ring] ?? 135',
          'const ratio = ring >= 5 ? 3 : 2',
          'hint("精神之牙：触及；每 1 点伤害消耗目标护盾 " + ratio + " 点 HP（护盾不足 2/3 点时溢出不转移到本体）；对屏障：环位不低于创造屏障法术环位可直接击破，否则需施法属性对抗（+屏障环位）成功才可击破，无施法者由 DM 定难度。")',
          'for (const t of targets) {',
          '  const hadShield = t.tempHP > 0',
          '  const beforeHP = t.hp',
          '  const r = damage(t, p, { type: "超能力", aspect: "穿刺", shieldRatio: ratio, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  const hurtHP = t.hp < beforeHP',
          '  const broke = ring >= 4 && 击破护盾或屏障',
          '  if (ring >= 4) {',
          '    if (!save(t, "感知").ok) status(t, "破防", broke ? 5 : 2)',
          '  }',
          '  if (ring >= 6 && hurtHP) {',
          '    const dPos = Math.max(0, levelOf(t, "物防"))',
          '    const sPos = Math.max(0, levelOf(t, "特防"))',
          '    if (dPos > 0 || sPos > 0) {',
          '      const svOpts = {}',
          '      if (broke) svOpts.dis = 1',
          '      if (!save(t, "体质", svOpts).ok) {',
          '        if (dPos > 0) levelMod(t, "物防", -dPos)',
          '        if (sPos > 0) levelMod(t, "特防", -sPos)',
          '        hint(t.name + " 体质豁免失败：物防/特防高于 0 的能力变化等级归 0（已扣除）。")',
          '      }',
          '    }',
          '  }',
          '  if (hadShield) hint("精神之牙：目标持有护盾，已按每 1 伤害消耗 " + ratio + " 点护盾结算（护盾吸收情况请核对；击破护盾或屏障时请勾选对应参数）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 精神场地
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-chang-di',
    name: '精神场地',
    description: '2 环（自身）：以自身为中心 30m 展开 5 层精神场地（5 环 10 层），持续 1 分钟；迷宫内房间影响整间，走廊沿走廊扩散且不进入房间。',
    meta: { ring: 2, power: 0, elemType: '超能力', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const layers = ring >= 5 ? 10 : 5',
          'env.set("精神场地", layers)',
          'log("精神场地：以你为中心 30m 内展开 " + layers + " 层精神场地，持续 1 分钟")',
          'hint("精神场地：在不可思议迷宫内，若你在房间则影响整个房间；若在走廊则沿走廊扩散计算距离且不进入房间。")',
          'remind("精神场地（1 分钟）", layers + " 层精神场地持续 1 分钟（10 回合），到期请手动移除。", { turns: 10, unit: "round" })'
        ].join('\n')
      }
    ]
  },

  // 缝影
  {
    schema: IR_SCHEMA,
    id: 'official.feng-ying',
    name: '缝影',
    description:
      '1 环 50→110 幽灵物理穿刺（12m 受威胁，3 环 18m）：敏捷豁免失败束缚 2 回合（4 环 3 回合，可用力量豁免/协助挣脱）；2 环起可用附赠动作拉弓专注，改为前方 1m 宽 3m 远穿透箭（不束缚，修正 -1，可延长射程）；3 环穿透箭首个目标也判束缚；5 环射程延长至 12m 时修正 +1（净 0）且目标豁免劣势；6 环可用攻击动作，穿透箭所有目标均判束缚。',
    meta: { ring: 1, power: 50, elemType: '幽灵', psType: '物理', costPP: 30 },
    params: [
      { key: '蓄力射击', label: '2 环起：已拉弓专注，改为前方 1m 宽 3m 远穿透箭形态（伤害修正 -1）', type: 'bool', default: false },
      { key: '射程延长至12m', label: '5 环：蓄力箭射程已延长至 12m（伤害修正 +1 抵消为 0，目标敏捷豁免劣势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 85, 95, 100, 110][ring] ?? 50',
          'const bindTurns = ring >= 4 ? 3 : 2',
          'if (蓄力射击 && ring >= 2) {',
          '  const disSave = ring >= 5 && 射程延长至12m',
          '  const mod = disSave ? 0 : -1',
          '  hint("缝影·蓄力穿透箭：前方 1m 宽 3m 远（可通过动作 +6m / 附赠 +3m 延长，最多至施法距离 2 倍）所有目标受伤害（基础不附带束缚）；须先以附赠动作拉弓专注（本工具未自动开始专注）。" + (disSave ? "5 环：射程已延长至 12m，伤害修正 +1 与基础 -1 抵消为 0，目标敏捷豁免劣势。" : ""))',
          '  for (let i = 0; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    const r = damage(t, p, { type: "幽灵", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '    if (!r.hit) continue',
          '    if ((ring >= 3 && i === 0) || ring >= 6) {',
          '      const svOpts = {}',
          '      if (disSave) svOpts.dis = 1',
          '      if (!save(t, "敏捷", svOpts).ok) status(t, "束缚", bindTurns)',
          '    }',
          '  }',
          '} else {',
          '  hint("缝影：12m" + (ring >= 3 ? " / 18m" : "") + "（受威胁）单体；视为远程武器或徒手普通攻击；2 环起可用附赠动作（不耗 PP）拉弓专注最多 1 分钟并改用穿透箭（请勾选「蓄力射击」）；" + (ring >= 6 ? "6 环起可用攻击动作使用常规攻击模式；" : "") + "受缚目标每回合开始可力量豁免解除，队友可用协助动作或让其再豁免。")',
          '  for (const t of targets) {',
          '    const r = damage(t, p, { type: "幽灵", aspect: "穿刺", upcastBonus: false })',
          '    if (r.hit && !save(t, "敏捷").ok) status(t, "束缚", bindTurns)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 自然之怒
  {
    schema: IR_SCHEMA,
    id: 'official.zi-ran-zhi-nu',
    name: '自然之怒',
    description:
      '3 环（自身周围 6m 所有敌方）：魅力豁免失败受 80 威力妖精特殊伤害、成功修正 -2；目标 HP 每比 0% 高 10% 伤害修正 +0.2；HP > 50% 时魅力豁免劣势。',
    meta: { ring: 3, power: 80, elemType: '妖精', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("自然之怒：自身周围 6m 内所有敌方目标（请选中范围内敌人）；魅力豁免失败受伤，成功修正 -2；目标 HP 每高于 0% 10% 伤害修正 +0.2；HP > 50% 时魅力豁免劣势。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const svOpts = {}',
          '  if (t.hpRatio > 0.5) svOpts.dis = 1',
          '  const sv = save(t, "魅力", svOpts)',
          '  const ratioMod = Math.floor(t.hpRatio * 10) * 0.2',
          '  const mod = (sv.ok ? -2 : 0) + ratioMod',
          '  damage(t, 80, { type: "妖精", modifier: mod, upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 花朵加农炮
  {
    schema: IR_SCHEMA,
    id: 'official.hua-duo-jia-nong-pao',
    name: '花朵加农炮',
    description:
      '3 环 170→215 妖精特殊伤害（自身前方 3m 宽 12m 远，6 环 20m）：敏捷豁免失败受伤并获 5 层迷离（4 环起失败需再感知豁免失败才获 5 层、成功也获 3 层），成功修正 -2；使用后自身获得可叠加特攻 -60；5 环起附加迷离后立即进行迷离转魅惑豁免（DC=层数+15）；6 环可操控迷离目标移动。',
    meta: { ring: 3, power: 170, elemType: '妖精', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 170, 190, 200, 215][ring] ?? 170',
          'hint("花朵加农炮：前方 3m 宽 12m" + (ring >= 6 ? " / 20m" : "") + " 范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "妖精", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  let gained = false',
          '  if (!sv.ok) {',
          '    if (ring >= 4) {',
          '      if (!save(t, "感知").ok) {',
          '        status(t, "迷离", 5)',
          '        gained = true',
          '      }',
          '    } else {',
          '      status(t, "迷离", 5)',
          '      gained = true',
          '    }',
          '  } else if (ring >= 4) {',
          '    status(t, "迷离", 3)',
          '    gained = true',
          '  }',
          '  if (gained && ring >= 5) statusConvertCheck(t, "迷离", "魅惑")',
          '}',
          'attrMod(caster, "特攻", -60)',
          'hint("花朵加农炮：使用后自身获得可叠加的特攻 -60（已施加）。" + (ring >= 6 ? "6 环：可消耗附赠动作或在该目标回合开始后自由移动前以反应，令其感知豁免失败则操控其移动（最长 = 迷离层数 m，消耗等量移动力、招致借机、不可前往明显危险地点），请手动处理。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 花疗
  {
    schema: IR_SCHEMA,
    id: 'official.hua-liao',
    name: '花疗',
    description:
      '1 环 80→140 治疗（12m，属性学习时选草/妖精）：2 环起你或目标处于 ≥5 层青草/薄雾场地修正 +0.5；3 环起可消耗采摘鲜花 +0.5（5 环起可与场地叠加 +1）；4 环治疗触及内目标 +0.5 并可使一项能力弱化向基准恢复 20；6 环可保留 3 朵并额外消耗 1 朵再恢复一项弱化。',
    meta: { ring: 1, power: 80, elemType: '草', psType: '特殊', costPP: 30 },
    params: [
      { key: '属性', label: '花疗属性（学习时选择：草 / 妖精）', type: 'string', default: '草' },
      { key: '消耗鲜花', label: '3 环起：消耗采摘鲜花数量（0–1，6 环 0–3）；每朵 +0.5，6 环第 2 朵起额外恢复一项弱化', type: 'number', default: 0 },
      { key: '在场地内', label: '2 环起：你或目标处于 ≥5 层青草场地或薄雾场地上（修正 +0.5）', type: 'bool', default: false },
      { key: '目标在触及内', label: '4 环起：目标处于你的触及范围内（修正 +0.5）', type: 'bool', default: false },
      { key: '能力', label: '4 环起：可使目标一项能力弱化向基准恢复 20（留空不处理）', type: 'string', default: '' },
      { key: '能力2', label: '6 环：额外消耗 1 朵鲜花再恢复的一项不同于「能力」的弱化（留空不处理）', type: 'string', default: '' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const maxFlowers = ring >= 6 ? 3 : 1',
          'const flowers = Math.min(maxFlowers, Math.max(0, Math.floor(Number(消耗鲜花) || 0)))',
          'const inField = ring >= 2 && 在场地内',
          'let mod = 0',
          'if (flowers > 0) {',
          '  mod += 0.5',
          '  if (ring >= 5 && inField) mod += 0.5',
          '} else if (inField) {',
          '  mod += 0.5',
          '}',
          'if (ring >= 4 && 目标在触及内) mod += 0.5',
          'hint("花疗：12m 单体治疗；属性 " + 属性 + "；" + (ring >= 3 ? "3 环起可消耗采摘鲜花（战斗开始获 1 朵，6 环 3 朵，请手动记录库存）" : "") + "；修正 " + (mod >= 0 ? "+" : "") + mod + "。")',
          'for (const t of targets) {',
          '  heal(t, p, { power: true, type: 属性, modifier: mod })',
          '  if (ring >= 4 && 能力) {',
          '    const cur = levelOf(t, 能力)',
          '    const base = levelBaseOf(t, 能力)',
          '    if (cur < base) levelMod(t, 能力, Math.min(20, base - cur))',
          '  }',
          '  if (ring >= 6 && flowers >= 2 && 能力2) {',
          '    const cur2 = levelOf(t, 能力2)',
          '    const base2 = levelBaseOf(t, 能力2)',
          '    if (cur2 < base2) levelMod(t, 能力2, Math.min(20, base2 - cur2))',
          '  }',
          '  hint("花疗：" + t.name + " 治疗 " + p + " 威力（修正 " + (mod >= 0 ? "+" : "") + mod + "）；消耗鲜花 " + flowers + " 朵。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 花粉团
  {
    schema: IR_SCHEMA,
    id: 'official.hua-fen-tuan',
    name: '花粉团',
    description:
      '1 环 70→140（12m 受威胁）：敌方受虫物理钝击伤害、友方受同威力治疗（感知，不受受威胁影响）；2 环起敌方敏捷豁免失败 3 层信息素（5 环 5 层）；3 环起友方可使身上一种次级复原范围累积状态减少 3 层；4 环起可保存花粉团最多 1 分钟（最多 1 个），之后附赠动作不耗 PP 施放；6 环起可爆炸（1.5m 范围，伤害/治疗修正 -1）。',
    meta: { ring: 1, power: 70, elemType: '虫', psType: '特殊', costPP: 30 },
    params: [
      { key: '驱散状态', label: '3 环起（对友方）：使目标身上该累积型状态减少 3 层（留空不处理）', type: 'string', default: '' },
      { key: '爆炸范围', label: '6 环：让团子爆炸，对 1.5m 范围内所有目标结算（伤害/治疗修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const mod = ring >= 6 && 爆炸范围 ? -1 : 0',
          'hint("花粉团：12m（受威胁）单体；敌方受伤害、友方受治疗（感知，不受受威胁影响）；" + (ring >= 6 ? "6 环可爆炸（1.5m 范围，请选中范围内目标，修正 -1）" : "") + (ring >= 4 ? "；4 环起可保存花粉团 1 分钟（最多 1 个），之后用 1 附赠动作不耗 PP 施放（请手动记录）" : "") + "。")',
          'for (const t of targets) {',
          '  const ally = t.code === caster.code || isAlly(caster, t)',
          '  if (ally) {',
          '    heal(t, p, { power: true, type: "虫", mod: "感知", modifier: mod })',
          '    if (ring >= 3 && 驱散状态) {',
          '      removeStatus(t, 驱散状态, 3)',
          '      hint("花粉团 3 环：" + t.name + " 的「" + 驱散状态 + "」减少 3 层（须在次级复原效应范围内）。")',
          '    }',
          '  } else {',
          '    const r = damage(t, p, { type: "虫", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '    if (r.hit && ring >= 2 && !save(t, "敏捷").ok) status(t, "信息素", ring >= 5 ? 5 : 3)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 薄雾场地
  {
    schema: IR_SCHEMA,
    id: 'official.bo-wu-chang-di',
    name: '薄雾场地',
    description: '2 环（自身）：以自身为中心 30m 展开 5 层薄雾场地（5 环 10 层），持续 1 分钟；迷宫内房间影响整间，走廊沿走廊扩散且不进入房间。',
    meta: { ring: 2, power: 0, elemType: '妖精', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const layers = ring >= 5 ? 10 : 5',
          'env.set("薄雾场地", layers)',
          'log("薄雾场地：以你为中心 30m 内展开 " + layers + " 层薄雾场地，持续 1 分钟")',
          'hint("薄雾场地：在不可思议迷宫内，若你在房间则影响整个房间；若在走廊则沿走廊扩散计算距离且不进入房间。")',
          'remind("薄雾场地（1 分钟）", layers + " 层薄雾场地持续 1 分钟（10 回合），到期请手动移除。", { turns: 10, unit: "round" })'
        ].join('\n')
      }
    ]
  },

  // 觉醒之舞
  {
    schema: IR_SCHEMA,
    id: 'official.jue-xing-zhi-wu',
    name: '觉醒之舞',
    description:
      '2 环（1 附赠动作 + 3m 移动力，专注至多 1 分钟）：专注期间徒手普通攻击与武器普通攻击享受该招式属性的属性一致加成（伤害属性不变，通常为无属性）；4 环起可在造成伤害前选择让这些攻击的伤害属性变为该招式属性；不同属性版本视为不同招式，可多次学习。',
    meta: { ring: 2, power: 0, elemType: '无属性', psType: '特殊', costPP: 60 },
    params: [{ key: '属性', label: '觉醒之舞的属性（学习时选择）', type: 'string', default: '一般' }],
    vars: [
      { key: '觉醒之舞属性', label: '本次觉醒之舞属性', scope: 'caster', initial: '一般', lifetime: 'encounter' },
      { key: '觉醒之舞加成', label: '本次已附加的无属性 STAB 近似值', scope: 'caster', initial: 0, lifetime: 'encounter' }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "mov", -3)',
          'concentrate(caster)',
          'stabMod(caster, "无属性", 30)',
          'vars.觉醒之舞属性 = 属性',
          'vars.觉醒之舞加成 = 30',
          'hint("觉醒之舞：消耗 1 附赠动作与 3m 移动力，专注至多 1 分钟；期间徒手与武器普通攻击享受「" + 属性 + "」属性一致加成（伤害属性不变，通常为无属性——已对无属性附加 STAB +30 近似，若原已有 STAB 请手动调整）。" + (ring >= 4 ? "4 环起专注期间造成伤害前可选择让徒手/武器普通攻击的伤害属性变为「" + 属性 + "」。" : "") + "不同属性版本视为本质不同的招式，可多次学习。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && vars.觉醒之舞加成 > 0) {',
          '  stabMod(target, "无属性", -vars.觉醒之舞加成)',
          '  vars.觉醒之舞加成 = 0',
          '  hint("觉醒之舞专注结束：已移除属性一致加成。")',
          '}'
        ].join('\n')
      }
    ]
  }
]
