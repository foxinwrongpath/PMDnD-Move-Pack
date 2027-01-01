/**
 * 批次 32（20 招）：毒菱 / 毒镖 / 毒雨 / 气场之翼 / 气场轮 / 气象球 / 水之波动 / 水泡箭 /
 * 水波刀 / 水波刀：普通攻击 / 水流喷射 / 水流尾 / 水流环 / 水流连打 / 水蒸气 / 沥青射击 /
 * 治愈之愿 / 泄愤 / 波动冲 / 波导光束。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_32: MoveProgram[] = [
  // 毒菱
  {
    schema: IR_SCHEMA,
    id: 'official.du-ling',
    name: '毒菱',
    description:
      '1 环（仪式）1 动作 6m：布置 1m³ 毒菱区域（敌方隐形，1.5m 内智力/感知对抗发现；最多 5 片）；未发现时首个进入者受 100（3 环 200）威力毒物理穿刺状态伤害并获 5 层中毒后显形；显形后困难地形，区域内开始回合或首次进入敏捷豁免失败受 50 威力毒物理穿刺状态伤害并 2 层中毒；5 环未发现命中后感知豁免失败立即结束回合并打断冲刺招式。',
    meta: { ring: 1, power: 100, elemType: '毒', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }',
          'zone.create({ name: "毒菱", radius: 0.5, center: centerPt, rounds: 100, maxPerOwner: 5 })',
          'hint("毒菱：已布置 1m×1m×1m 毒菱区域（最多 5 片，超出最早消失）；未发现时首个进入者受 " + (ring >= 3 ? 200 : 100) + " 威力毒物理穿刺状态伤害并获 5 层中毒，随后显形（请手动结算首次触发）。显形后困难地形：回合开始/首次进入敏捷豁免失败受 50 威力毒物理穿刺状态伤害并 2 层中毒（已挂载回合开始结算）。" + (ring >= 5 ? "5 环：未发现命中后若感知豁免失败，目标立即结束回合并打断冲刺招式。" : ""))'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "毒菱")) {',
          '  const sv = save(target, "敏捷")',
          '  if (!sv.ok) {',
          '    damage(target, 50, { type: "毒", aspect: "穿刺", noAttackRoll: true, upcastBonus: false })',
          '    status(target, "中毒", 2)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 毒镖
  {
    schema: IR_SCHEMA,
    id: 'official.du-biao',
    name: '毒镖',
    description:
      '1 环 75→155 毒物理穿刺（6m 受威胁，远程武器普通攻击）：体质豁免失败 2/3/5 层中毒；3 环可用攻击动作；4 环不受受威胁影响，使用后可免费无借机移动 1m；6 环攻击优势层数同步为目标体质豁免劣势，攻击 ≥8 层中毒目标具有优势。',
    meta: { ring: 1, power: 75, elemType: '毒', psType: '物理', costPP: 30 },
    params: [
      { key: '攻击优势层数', label: '6 环：本次攻击已有的优势层数（目标体质豁免获得等量劣势）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 100, 120, 135, 145, 155][ring] ?? 75',
          'const advIn = ring >= 6 ? Math.max(0, Math.floor(Number(攻击优势层数) || 0)) : 0',
          'for (const t of targets) {',
          '  const opts = { type: "毒", aspect: "穿刺", upcastBonus: false }',
          '  let adv = advIn',
          '  if (ring >= 6 && t.status("中毒") >= 8) adv += 1',
          '  if (adv > 0) opts.adv = adv',
          '  if (ring >= 4) opts.ignoreMissPenalty = true',
          '  const r = damage(t, p, opts)',
          '  if (r.hit) {',
          '    const lay = ring >= 5 ? 5 : ring >= 2 ? 3 : 2',
          '    if (!save(t, "体质", { dis: advIn }).ok) status(t, "中毒", lay)',
          '  }',
          '}',
          'if (ring >= 3) hint("毒镖：3 环起可使用 1 个攻击动作施放。")',
          'if (ring >= 4) hint("毒镖（4 环）：不受受威胁影响；使用后可不耗移动力立即移动 1m 且不招致借机攻击。")'
        ].join('\n')
      }
    ]
  },

  // 毒雨
  {
    schema: IR_SCHEMA,
    id: 'official.du-yu',
    name: '毒雨',
    description:
      '3 环（每短休 1 次，5 环 2 次）6m 指定点 3m（4 环 4m）所有敌方：魅力豁免失败特防 -35（6 环 -55 且豁免劣势），成功特防 -15（6 环 -25）。',
    meta: { ring: 3, power: 0, elemType: '毒', costPP: 90, maxCharge: 1, maxChargeByRing: { 5: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "魅力", { dis: ring >= 6 ? 1 : 0 })',
          '  const down = ring >= 6 ? (sv.ok ? -25 : -55) : (sv.ok ? -15 : -35)',
          '  attrMod(t, "特防", down)',
          '}',
          'hint("毒雨：6m 指定点周围 " + (ring >= 4 ? 4 : 3) + "m 内所有敌方目标（请选中）；6 环魅力豁免劣势。")'
        ].join('\n')
      }
    ]
  },

  // 气场之翼
  {
    schema: IR_SCHEMA,
    id: 'official.qi-chang-zhi-yi',
    name: '气场之翼',
    description:
      '1 环 65→130 超能力特殊挥砍（触及，攻击优势）：暴击获得移动力 +4m（4 环 +6m 且不招致借机 3 回合）；2 环可选飞行属性；3 环感知豁免失败 3 层畏缩（6 环 5 层），攻击畏缩目标 +0.5；5 环可用攻击动作；6 环可选额外 +1 优势（敌人也获得优势）。',
    meta: { ring: 1, power: 65, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [
      { key: '飞行属性', label: '2 环：改为飞行属性伤害（属性一致也变为飞行）', type: 'bool', default: false },
      { key: '鲁莽优势', label: '6 环：额外 +1 优势，但直到下回合敌人对你的攻击也有优势', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '气场之翼·加速4', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 },
      { name: '气场之翼·加速6', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 6, noOpportunity: true }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 110, 120, 130][ring] ?? 65',
          'const elem = ring >= 2 && 飞行属性 ? "飞行" : "超能力"',
          'const advN = 1 + (ring >= 6 && 鲁莽优势 ? 1 : 0)',
          'let gotCrit = false',
          'for (const t of targets) {',
          '  const opts = { type: elem, aspect: "挥砍", adv: advN, upcastBonus: false }',
          '  if (ring >= 3 && t.hasStatus("畏缩")) opts.modifier = 0.5',
          '  const r = damage(t, p, opts)',
          '  if (r.crit) gotCrit = true',
          '  if (r.hit && ring >= 3) {',
          '    if (!save(t, "感知").ok) status(t, "畏缩", ring >= 6 ? 5 : 3)',
          '  }',
          '}',
          'if (gotCrit) {',
          '  if (ring >= 4) status(caster, "气场之翼·加速6", 3)',
          '  else status(caster, "气场之翼·加速4", 2)',
          '  hint("气场之翼：暴击 → 获得移动力 +" + (ring >= 4 ? "6m（不招致借机攻击，3 回合）" : "4m（2 回合）") + "。")',
          '}',
          'if (ring >= 5) hint("气场之翼：5 环起可使用 1 个攻击动作施放。")',
          'if (ring >= 6 && 鲁莽优势) hint("气场之翼（6 环）：本次额外 +1 优势；直到你的下回合开始，敌人对你的攻击也具有优势。")'
        ].join('\n')
      }
    ]
  },

  // 气场轮
  {
    schema: IR_SCHEMA,
    id: 'official.qi-chang-lun',
    name: '气场轮',
    description:
      '1 环 70→140 物理钝击（3m 冲刺至触及，不耗移动力/不招致借机）：满腹形态为电、空腹形态为恶；使用后移动力 +2m（6 环 3 回合可叠加至 +6m）；2 环敏捷豁免失败物防 -20；3 环另 2 层麻痹（6 环 3 层麻痹 +3 层恍惚）；5 环可额外消耗至多 3m 移动力扩大突进范围。',
    meta: { ring: 1, power: 70, elemType: '电', psType: '物理', costPP: 30 },
    params: [
      { key: '形态', label: '莫鲁贝可形态：满腹（电属性）或 空腹（恶属性）', type: 'string', default: '满腹' }
    ],
    vars: [],
    statuses: [
      { name: '气场轮·加速', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 2 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const elem = String(形态 || "满腹") === "空腹" ? "恶" : "电"',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: elem, aspect: "钝击", noAttackRoll: true, upcastBonus: false })',
          '  if (ring >= 2 && !sv.ok) {',
          '    attrMod(t, "物防", -20)',
          '    if (ring >= 3) status(t, "麻痹", ring >= 6 ? 3 : 2)',
          '    if (ring >= 6) status(t, "恍惚", 3)',
          '  }',
          '}',
          'status(caster, "气场轮·加速", ring >= 6 ? 3 : 2)',
          'hint("气场轮：不耗移动力直线冲向目标至触及（不招致借机攻击）；当前形态「" + (String(形态 || "满腹")) + "」→ " + elem + "属性物理钝击；获得移动力 +2m（" + (ring >= 6 ? "3 回合，可叠加至 +6m" : "2 回合") + "）；受变圆增益。")',
          'if (ring >= 5) hint("气场轮（5 环）：可额外消耗至多 3m 移动力，扩大突进范围。")'
        ].join('\n')
      }
    ]
  },

  // 气象球
  {
    schema: IR_SCHEMA,
    id: 'official.qi-xiang-qiu',
    name: '气象球',
    description:
      '1 环 70（3 环 110）一般特殊（12m 受威胁）：若环境存在选定天气（≥5 层）则触发对应属性与额外效果并伤害修正 +1：暴晒→火+2层炎热；下雨→水+2潮湿；下雪/冰雹→冰+2寒冷；沙尘暴→岩石+2干燥；起风/气压上升→飞行+移动力 -2m；起雾→一般+命中 -2；3 环起另可选电气场地→电+2麻痹、薄雾场地→妖精+2迷离、精神场地→超能力+2困惑、青草场地→草+束缚1回合（敏捷豁免）、幽暗场地→幽灵+2恍惚、龙之场地→龙+2畏缩。',
    meta: { ring: 1, power: 70, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [
      { key: '环境', label: '触发哪个环境（无/暴晒/下雨/下雪或冰雹/沙尘暴/起风或气压上升/起雾/电气场地/薄雾场地/精神场地/青草场地/幽暗场地/龙之场地）', type: 'string', default: '无' }
    ],
    vars: [],
    statuses: [
      { name: '气象球·迟滞', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 },
      { name: '气象球·迷雾', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: -2, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 3 ? 110 : 70',
          'const envName = String(环境 || "无")',
          'let elem = "一般"',
          'let active = false',
          'if (envName === "暴晒" && (Number(env.get("暴晒")) || 0) >= 5) { active = true; elem = "火" }',
          'else if (envName === "下雨" && (Number(env.get("下雨")) || 0) >= 5) { active = true; elem = "水" }',
          'else if (envName === "下雪或冰雹" && Math.max(Number(env.get("下雪")) || 0, Number(env.get("冰雹")) || 0, Number(env.get("下雪")) || 0) >= 5) { active = true; elem = "冰" }',
          'else if (envName === "沙尘暴" && (Number(env.get("沙尘暴")) || 0) >= 5) { active = true; elem = "岩石" }',
          'else if (envName === "起风或气压上升" && Math.max(Number(env.get("起风")) || 0, Number(env.get("气压上升")) || 0) >= 5) { active = true; elem = "飞行" }',
          'else if (envName === "起雾" && (Number(env.get("起雾")) || 0) >= 5) { active = true; elem = "一般" }',
          'else if (ring >= 3 && envName === "电气场地" && (Number(env.get("电气场地")) || 0) >= 5) { active = true; elem = "电" }',
          'else if (ring >= 3 && envName === "薄雾场地" && (Number(env.get("薄雾场地")) || 0) >= 5) { active = true; elem = "妖精" }',
          'else if (ring >= 3 && envName === "精神场地" && (Number(env.get("精神场地")) || 0) >= 5) { active = true; elem = "超能力" }',
          'else if (ring >= 3 && envName === "青草场地" && (Number(env.get("青草场地")) || 0) >= 5) { active = true; elem = "草" }',
          'else if (ring >= 3 && envName === "幽暗场地" && (Number(env.get("幽暗场地")) || 0) >= 5) { active = true; elem = "幽灵" }',
          'else if (ring >= 3 && envName === "龙之场地" && (Number(env.get("龙之场地")) || 0) >= 5) { active = true; elem = "龙" }',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: elem, modifier: active ? 1 : 0, upcastBonus: false })',
          '  if (!active || !r.hit) continue',
          '  if (envName === "暴晒") status(t, "炎热", 2)',
          '  else if (envName === "下雨") status(t, "潮湿", 2)',
          '  else if (envName === "下雪或冰雹") status(t, "寒冷", 2)',
          '  else if (envName === "沙尘暴") status(t, "干燥", 2)',
          '  else if (envName === "起风或气压上升") status(t, "气象球·迟滞", 10)',
          '  else if (envName === "起雾") status(t, "气象球·迷雾", 2)',
          '  else if (envName === "电气场地") status(t, "麻痹", 2)',
          '  else if (envName === "薄雾场地") status(t, "迷离", 2)',
          '  else if (envName === "精神场地") status(t, "困惑", 2)',
          '  else if (envName === "青草场地") { if (!save(t, "敏捷").ok) status(t, "束缚", 1) }',
          '  else if (envName === "幽暗场地") status(t, "恍惚", 2)',
          '  else if (envName === "龙之场地") status(t, "畏缩", 2)',
          '}',
          'hint("气象球：选择环境「" + envName + "」→ " + (active ? "已触发（" + elem + "属性，伤害修正 +1 并施加额外效果）" : "当前环境不满足 ≥5 层或未选择，按一般属性无额外效果结算") + "。")'
        ].join('\n')
      }
    ]
  },

  // 水之波动
  {
    schema: IR_SCHEMA,
    id: 'official.shui-zhi-bo-dong',
    name: '水之波动',
    description:
      '1 环 70→140 水特殊（12m 受威胁）：智力豁免失败 2 层困惑（3 环 3 层），攻击困惑目标 +0.5；2 环穿透障碍无视掩护（提示）；4 环声呐脉冲揭露目标点 3m 内隐藏目标；5 环造成伤害直接 +1 层困惑；6 环命中后敏捷豁免失败 1 分钟声呐揭露（目标攻击对其优势、周围 3m 揭露），每回合可再豁免结束。',
    meta: { ring: 1, power: 70, elemType: '水', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    statuses: [
      { name: '水之波动·声呐', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -5 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'for (const t of targets) {',
          '  const mod = t.hasStatus("困惑") ? 0.5 : 0',
          '  const r = damage(t, p, { type: "水", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (!save(t, "智力").ok) status(t, "困惑", ring >= 3 ? 3 : 2)',
          '  if (ring >= 5) status(t, "困惑", 1)',
          '  if (ring >= 6) {',
          '    if (!save(t, "敏捷").ok) status(t, "水之波动·声呐", 10)',
          '  }',
          '}',
          'if (ring >= 2) hint("水之波动：2 环起可穿透障碍物，无视目标掩护。")',
          'if (ring >= 4) hint("水之波动（4 环）：目标点周围 3m 内因隐匿/隐形的隐藏目标位置被揭露（不解除隐形，请手动标记）。")',
          'if (ring >= 6) hint("水之波动（6 环）：声呐状态下目标无法从隐匿/隐形受益，周围 3m 持续揭露隐藏目标，且受到的所有攻击具有优势（已用受击修正 -5 近似），每回合开始可再敏捷豁免提前结束。")'
        ].join('\n')
      }
    ]
  },

  // 水泡箭
  {
    schema: IR_SCHEMA,
    id: 'official.shui-pao-jian',
    name: '水泡箭',
    description:
      '1 环 80→140 水物理穿刺（12m 受威胁，远程武器普通攻击）：2 环体质豁免失败 3 层潮湿（5 环 5 层）；3 环可用攻击动作；4 环命中后主目标周围 3m 其他目标敏捷豁免失败获得同层潮湿（无伤害，可主动失败）；6 环攻击潮湿目标 +1 修正，附加潮湿者下回合开始损失一半层数移动力。',
    meta: { ring: 1, power: 80, elemType: '水', psType: '物理', costPP: 30 },
    params: [
      { key: '主动失败', label: '4 环：周围目标可主动选择让敏捷豁免失败', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'let mainLayers = 0',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (i > 0) {',
          '    if (ring >= 4 && mainLayers > 0) {',
          '      if (主动失败 || !save(t, "敏捷").ok) status(t, "潮湿", mainLayers)',
          '    }',
          '    continue',
          '  }',
          '  const mod = ring >= 6 && t.hasStatus("潮湿") ? 1 : 0',
          '  const r = damage(t, p, { type: "水", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '  if (r.hit && ring >= 2) {',
          '    const lay = ring >= 5 ? 5 : 3',
          '    if (!save(t, "体质").ok) {',
          '      status(t, "潮湿", lay)',
          '      mainLayers = lay',
          '      if (ring >= 6) hint(t.name + "：下回合开始损失 " + Math.floor(lay / 2) + " 点移动力。")',
          '    }',
          '  }',
          '}',
          'if (ring >= 3) hint("水泡箭：3 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 水波刀
  {
    schema: IR_SCHEMA,
    id: 'official.shui-bo-dao',
    name: '水波刀',
    description:
      '1 环 75→130 水物理挥砍（触及，攻击优势）：2 环起预备获得同环位水波刀：普通攻击；3 环体质豁免失败 3 层潮湿（普通攻击命中直接 +1 潮湿）；4 环可选水波剑气攻击远处目标并溅射路径其余目标（修正 -2）；5 环每 4 层潮湿 +1 优势；6 环可消耗潮湿层数（最多 5 层）使暴击阈值 -等量且至多 -5。',
    meta: { ring: 1, power: 75, elemType: '水', psType: '物理', costPP: 30 },
    params: [
      { key: '水波剑气', label: '4 环：对远处潮湿目标挥出剑气，路径其余目标伤害修正 -2', type: 'bool', default: false },
      { key: '消耗潮湿', label: '6 环：攻击前消耗目标潮湿层数（每层暴击阈值 -1，最多 -5）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 85, 100, 110, 120, 130][ring] ?? 75',
          'const qi = ring >= 4 && 水波剑气',
          'const consume = ring >= 6 ? Math.max(0, Math.floor(Number(消耗潮湿) || 0)) : 0',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const wet = t.status("潮湿")',
          '  let advN = 1',
          '  if (ring >= 5) advN += Math.min(3, Math.floor(wet / 4))',
          '  const opts = { type: "水", aspect: "挥砍", adv: advN, upcastBonus: false }',
          '  if (qi && i > 0) opts.modifier = -4',
          '  if (consume > 0) {',
          '    const used = Math.min(wet, consume, 5)',
          '    if (used > 0) {',
          '      opts.critThreshold = 20 - used',
          '      removeStatus(t, "潮湿", used)',
          '    }',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && ring >= 3) {',
          '    if (!save(t, "体质").ok) status(t, "潮湿", 3)',
          '  }',
          '}',
          'if (qi) hint("水波刀（4 环剑气）：列表第一位为主目标，其余为路径溅射目标（伤害修正 -2）。")',
          'if (ring >= 2) hint("水波刀：预备 2 环及以上自动获得同环位「水波刀：普通攻击」（解除预备时移除；请手动管理）。")'
        ].join('\n')
      }
    ]
  },

  // 水波刀：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.shui-bo-dao-pu-tong-gong-ji',
    name: '水波刀：普通攻击',
    description: '2 环 110→175 水物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击；3 环起命中直接附加 1 层潮湿。',
    meta: { ring: 2, power: 110, elemType: '水', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "水", aspect: "挥砍", upcastBonus: false })',
          '  if (r.hit && ring >= 3) status(t, "潮湿", 1)',
          '}',
          'hint("水波刀：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 水流喷射
  {
    schema: IR_SCHEMA,
    id: 'official.shui-liu-pen-she',
    name: '水流喷射',
    description: '戏法：1 动作 + 等量移动力冲向 3m 内目标至触及，造成 40 威力水物理钝击；移动不招致借机攻击。',
    meta: { ring: 0, power: 40, elemType: '水', psType: '物理', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) damage(t, 40, { type: "水", aspect: "钝击", upcastBonus: false })',
          'hint("水流喷射：消耗等量移动力冲向 3m 内目标至触及，移动不招致借机攻击。")'
        ].join('\n')
      }
    ]
  },

  // 水流尾
  {
    schema: IR_SCHEMA,
    id: 'official.shui-liu-wei',
    name: '水流尾',
    description:
      '2 环 90→140 水物理钝击（前方 3m 宽 1m 远，6 环 5m 宽 2m 远所有目标）：3 环体质豁免失败 3 层潮湿；4 环可用攻击动作；5 环力量豁免失败击退 3m；6 环力量豁免劣势。',
    meta: { ring: 2, power: 90, elemType: '水', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "水", aspect: "钝击", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 3) {',
          '    if (!save(t, "体质").ok) status(t, "潮湿", 3)',
          '  }',
          '  if (ring >= 5) {',
          '    if (!save(t, "力量", { dis: ring >= 6 ? 1 : 0 }).ok) push(t, 3)',
          '  }',
          '}',
          'hint("水流尾：前方 " + (ring >= 6 ? "5m 宽 2m 远" : "3m 宽 1m 远") + "范围内所有目标（请选中）。")',
          'if (ring >= 4) hint("水流尾：4 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 水流环
  {
    schema: IR_SCHEMA,
    id: 'official.shui-liu-huan',
    name: '水流环',
    description:
      '2 环 85→130 专注至多 1 分钟（触及，自己或自愿目标）：施放及目标回合开始：严重灼伤转 15 层灼伤（否则驱散 5 层灼伤）；无护盾则获得同威力护盾，否则获得同威力治疗（溢出转护盾）；3 环护盾存在时体质豁免优势；4 环每次可选给 2 层潮湿；5 环 HP≤50% 时修正 +1；6 环可自由选择治疗或护盾，并可在目标濒死时牺牲效果保留 1 HP。',
    meta: { ring: 2, power: 85, elemType: '水', costPP: 60 },
    params: [
      { key: '给潮湿', label: '4 环：每次给予治疗/护盾时使目标获得 2 层潮湿', type: 'bool', default: false },
      { key: '六环模式', label: '6 环：选择「治疗」或「护盾」或「自动」', type: 'string', default: '自动' }
    ],
    vars: [
      { key: '水流环目标', label: '水流环目标代码', scope: 'caster', initial: '', lifetime: 'encounter' }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 115, 125, 130][ring] ?? 85',
          'const dest = targets.length > 0 ? targets[0] : caster',
          'vars.水流环目标 = dest.code',
          'concentrate(caster)',
          'const severe = dest.status("严重灼伤")',
          'if (severe > 0) { removeStatus(dest, "严重灼伤", severe); status(dest, "灼伤", 15) }',
          'else removeStatus(dest, "灼伤", 5)',
          'const mod = ring >= 5 && dest.hp / Math.max(1, dest.maxHP) <= 0.5 ? 1 : 0',
          'if (ring >= 6 && String(六环模式 || "自动") === "护盾") shield(dest, p, { power: true, type: "水", modifier: mod })',
          'else heal(dest, p, { modifier: mod })',
          'if (ring >= 4 && 给潮湿) status(dest, "潮湿", 2)',
          'hint("水流环：目标 " + dest.name + " 被水幕包裹，专注至多 1 分钟；每回合开始重复净化灼伤与治疗/护盾。" + (ring >= 3 ? "3 环护盾存在时目标体质豁免优势。" : "") + (ring >= 4 ? "4 环可每次给予 2 层潮湿。" : "") + (ring >= 6 ? "6 环可自由选择治疗或护盾；目标濒死时可结束专注使其保留 1 HP。" : "") + " 水幕提供灼伤/干燥抗性（请手动应用）。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (vars.水流环目标 !== "" && target.code === String(vars.水流环目标)) {',
          '  const p = [0, 0, 85, 100, 115, 125, 130][ring] ?? 85',
          '  const severe = target.status("严重灼伤")',
          '  if (severe > 0) { removeStatus(target, "严重灼伤", severe); status(target, "灼伤", 15) }',
          '  else removeStatus(target, "灼伤", 5)',
          '  const mod = ring >= 5 && target.hp / Math.max(1, target.maxHP) <= 0.5 ? 1 : 0',
          '  heal(target, p, { modifier: mod })',
          '  if (ring >= 4 && 给潮湿) status(target, "潮湿", 2)',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  vars.水流环目标 = ""',
          '  hint("水流环专注结束：水幕消散。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 水流连打
  {
    schema: IR_SCHEMA,
    id: 'official.shui-liu-lian-da',
    name: '水流连打',
    description:
      '1 环 20（3 环 25、4 环 30）水物理钝击 ×3 次近战徒手攻击，+2 优势：2 环起至少命中 1 次后体质豁免失败获得 2+暴击次数层潮湿（3 环 25 威力、4 环 3+2×暴击、6 环 4+2×暴击）；3 环按潮湿层数每层 +0.1（上限 +1）；5 环可附赠追加一次打击（暴击阈值 -目标潮湿层数）。',
    meta: { ring: 1, power: 20, elemType: '水', psType: '物理', costPP: 30 },
    params: [
      { key: '追加打击', label: '5 环：体质豁免失败获得潮湿后，消耗 1 附赠动作追加一次打击', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 4 ? 30 : ring >= 3 ? 25 : 20',
          'for (const t of targets) {',
          '  const preWet = t.status("潮湿")',
          '  let mod = 0',
          '  if (ring >= 3) mod = Math.min(1, Math.round(preWet * 0.1 * 10) / 10)',
          '  let hits = 0',
          '  let crits = 0',
          '  for (let i = 0; i < 3; i++) {',
          '    const r = damage(t, p, { type: "水", aspect: "钝击", adv: 2, modifier: mod, upcastBonus: false })',
          '    if (r.hit) hits += 1',
          '    if (r.crit) crits += 1',
          '  }',
          '  if (ring >= 2 && hits > 0) {',
          '    if (!save(t, "体质").ok) {',
          '      const base = ring >= 6 ? 4 : ring >= 4 ? 3 : 2',
          '      const mult = ring >= 4 ? 2 : 1',
          '      const add = base + mult * crits',
          '      status(t, "潮湿", add)',
          '      if (ring >= 5 && 追加打击) {',
          '        resource(caster, "bonusAction", -1)',
          '        const wetNow = t.status("潮湿")',
          '        const opts = { type: "水", aspect: "钝击", adv: 2, upcastBonus: false }',
          '        if (wetNow > 0) opts.critThreshold = 20 - Math.min(10, wetNow)',
          '        damage(t, p, opts)',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("水流连打：3 次攻击均具 +2 优势。")'
        ].join('\n')
      }
    ]
  },

  // 水蒸气
  {
    schema: IR_SCHEMA,
    id: 'official.shui-zheng-qi',
    name: '水蒸气',
    description:
      '2 环 90→140 水特殊（12m 受威胁）：对炎热/干燥目标各 +0.5（可叠加）；不会因湿度下降降伤；3 环可选前方 6m 锥状范围（修正 -2）；4 环体质豁免失败 3 层灼伤（6 环 5 层）；5 环单体附加灼伤前先令目标灼伤立即结算一次伤害；6 环单体失败目盲 3 回合，范围可生成 1 回合雾气（重度遮蔽，进入/开始体质失败 3 层灼伤）。',
    meta: { ring: 2, power: 90, elemType: '水', psType: '特殊', costPP: 60 },
    params: [
      { key: '范围喷射', label: '3 环：改为前方 6m 锥状范围（伤害修正 -2）', type: 'bool', default: false },
      { key: '六环雾气', label: '6 环范围形态：攻击后在范围内生成 1 回合雾气', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'const aoe = ring >= 3 && 范围喷射',
          'for (const t of targets) {',
          '  let mod = aoe ? -2 : 0',
          '  if (t.hasStatus("炎热")) mod += 0.5',
          '  if (t.hasStatus("干燥")) mod += 0.5',
          '  const sv = save(t, "体质")',
          '  const r = damage(t, p, { type: "水", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (ring >= 5 && !aoe && t.status("灼伤") > 0) tickStatus(t, "灼伤")',
          '  if (!sv.ok) {',
          '    if (ring >= 4) status(t, "灼伤", ring >= 6 ? 5 : 3)',
          '    if (ring >= 6 && !aoe) status(t, "目盲", 3)',
          '  }',
          '}',
          'if (aoe && ring >= 6 && 六环雾气) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : caster',
          '  zone.create({ name: "水蒸气雾气", radius: 3, center: centerPt, rounds: 1, maxPerOwner: 1 })',
          '  hint("水蒸气雾气：重度遮蔽 1 回合；区域内开始/首次进入体质豁免失败 3 层灼伤（请手动结算）。")',
          '}',
          'if (aoe) hint("水蒸气：前方 6m 锥状范围（请选中范围内目标），伤害修正 -2。")',
          'if (ring >= 6) hint("水蒸气：命中冻结敌人时解冻（如同火属性伤害）；不会因湿度下降降低伤害。")'
        ].join('\n')
      }
    ]
  },

  // 沥青射击
  {
    schema: IR_SCHEMA,
    id: 'official.li-qing-she-ji',
    name: '沥青射击',
    description:
      '2 环 1 动作 6m（4 环 12m，6 环 1.5m 范围）：敏捷豁免失败进入「沥青粘附」至多 10 回合（每回合开始敏捷或力量豁免成功解除；移动力 -3m（5 环 -6m），受到火属性伤害修正 +1；3 环被火焰伤害点燃则每回合开始受 75 威力火特殊状态伤害，受水/冰攻击熄灭）。',
    meta: { ring: 2, power: 0, elemType: '火', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    statuses: [
      { name: '沥青粘附', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -3, typeMdf: { 火: 1 } },
      { name: '沥青粘附·强', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -6, typeMdf: { 火: 1 } }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const stName = ring >= 5 ? "沥青粘附·强" : "沥青粘附"',
          'for (const t of targets) {',
          '  if (ring >= 6 || t === targets[0]) {',
          '    if (!save(t, "敏捷").ok) {',
          '      status(t, stName, 10)',
          '      hint(t.name + "：获得「" + stName + "」10 回合（移动力 " + (ring >= 5 ? "-6m" : "-3m") + "，火属性伤害修正 +1）；每回合开始可敏捷或力量豁免成功解除" + (ring >= 3 ? "；受火属性伤害后被点燃，每回合开始受 75 威力火特殊状态伤害，受水/冰伤害熄灭" : "") + "。")',
          '    }',
          '  }',
          '}',
          'hint("沥青射击：6 环对目标点周围 1.5m 所有目标生效（请选中全部）；4 环施法距离 12m。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.hasStatus("沥青粘附") || target.hasStatus("沥青粘附·强")) {',
          '  if (save(target, "敏捷").ok || save(target, "力量").ok) {',
          '    removeStatus(target, "沥青粘附")',
          '    removeStatus(target, "沥青粘附·强")',
          '    hint(target.name + "：沥青粘附解除。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 治愈之愿
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-yu-zhi-yuan',
    name: '治愈之愿',
    description:
      '4 环 160（5 环 175、6 环 185）超能力治疗：12m 内一点周围 4m 所有友方（含自己）受次级复原术影响（5 环高等复原）、低于基准的能力弱化向基准变化 40，并获治疗；自身陷入无法驱散昏迷 2 回合（6 环可反应施放且自身昏迷改为 1 回合）。',
    meta: { ring: 4, power: 160, elemType: '超能力', costPP: 120 },
    params: [
      { key: '反应施放', label: '6 环：改以 1 反应在友方受击前/后以其为中心施放（自身昏迷 1 回合）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 160, 175, 185][ring] ?? 160',
          'const stats = ["物攻", "物防", "特攻", "特防"]',
          'const affected = [caster]',
          'for (const t of targets) {',
          '  if (t.code !== caster.code && isAlly(caster, t)) affected.push(t)',
          '}',
          'for (const t of affected) {',
          '  for (const st of stats) {',
          '    const cur = levelOf(t, st)',
          '    const base = levelBaseOf(t, st)',
          '    if (cur < base) levelMod(t, st, Math.min(40, base - cur))',
          '  }',
          '  heal(t, p, {})',
          '}',
          'status(caster, "昏迷", ring >= 6 && 反应施放 ? 1 : 2)',
          'hint("治愈之愿：12m 内一点周围 4m 所有友方（含你）受" + (ring >= 5 ? "高等复原术" : "次级复原术") + "影响、弱化能力向基准恢复 40、治疗 " + p + " 威力；你陷入无法被驱散的昏迷 " + (ring >= 6 && 反应施放 ? 1 : 2) + " 回合。")'
        ].join('\n')
      }
    ]
  },

  // 泄愤
  {
    schema: IR_SCHEMA,
    id: 'official.xie-fen',
    name: '泄愤',
    description:
      '2 环 100→175 恶物理（触及，近战武器攻击，性相随武器）：若自你上回合起能力被降低/被施负面状态/受重击，则伤害修正 +1（4 环 +1、5 环 +1.5、6 环 +2 且攻击优势、命中减值无效）；3 环感知豁免失败 3 层恍惚（有加成则豁免劣势）。',
    meta: { ring: 2, power: 100, elemType: '恶', psType: '物理', costPP: 60 },
    params: [
      { key: '被削弱', label: '自你上回合起被降低能力/附加负面状态/单次受击 ≥20% 最大 HP', type: 'bool', default: false },
      { key: '性相', label: '武器/徒手性相（挥砍/穿刺/钝击）', type: 'string', default: '钝击' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 100, 135, 150, 165, 175][ring] ?? 100',
          'const boosted = Boolean(被削弱)',
          'const mod = boosted ? (ring >= 6 ? 2 : ring >= 5 ? 1.5 : 1) : 0',
          'const aspect = String(性相 || "钝击")',
          'for (const t of targets) {',
          '  const opts = { type: "恶", aspect: aspect, modifier: mod, upcastBonus: false }',
          '  if (boosted && ring >= 6) { opts.adv = 1; opts.ignoreMissPenalty = true }',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && ring >= 3) {',
          '    if (!save(t, "感知", { dis: boosted ? 1 : 0 }).ok) status(t, "恍惚", 3)',
          '  }',
          '}',
          'if (boosted) hint("泄愤：获得伤害修正 +" + mod + "。")'
        ].join('\n')
      }
    ]
  },

  // 波动冲
  {
    schema: IR_SCHEMA,
    id: 'official.bo-dong-chong',
    name: '波动冲',
    description:
      '2 环 150→200 水物理钝击（触及）：命中后自身受同威力无属性物理钝击（修正 -4，5 环 -6）；自身 HP≤50% 时双方修正 +1，4 环起 ≤25% 再 +1；6 环反作用力不会使自身 HP 低于 1，≤25% 时攻击优势。',
    meta: { ring: 2, power: 150, elemType: '水', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 150, 155, 175, 190, 200][ring] ?? 150',
          'const ratio = caster.hp / Math.max(1, caster.maxHP)',
          'let bonus = 0',
          'if (ratio <= 0.5) bonus += 1',
          'if (ring >= 4 && ratio <= 0.25) bonus += 1',
          'for (const t of targets) {',
          '  const opts = { type: "水", aspect: "钝击", modifier: bonus, upcastBonus: false }',
          '  if (ring >= 6 && ratio <= 0.25) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  const recoilOpts = { type: "无属性", aspect: "钝击", noAttackRoll: true, modifier: (ring >= 5 ? -6 : -4) + bonus, upcastBonus: false }',
          '  if (ring >= 6) recoilOpts.hpFloor = 1',
          '  damage(caster, p, recoilOpts)',
          '}',
          'if (ring >= 5) hint("波动冲（5 环）：反作用力修正 -6，可选择优先扣除自身 HP 而非护盾。")'
        ].join('\n')
      }
    ]
  },

  // 波导光束
  {
    schema: IR_SCHEMA,
    id: 'official.bo-dao-guang-shu',
    name: '波导光束',
    description:
      '2 环 90→150 格斗特殊（前方 1m 宽 12m，6 环 3m 宽）：敏捷豁免失败受伤并获 2 层看破（3 环 3 层、5 环 5 层），成功 -2；4 环失败另 +3 层破防；6 环给予看破后立即以 DC=层数+15 智力豁免尝试转为超会心（失败失去全部看破）。',
    meta: { ring: 2, power: 90, elemType: '格斗', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "格斗", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    const lay = ring >= 5 ? 5 : ring >= 3 ? 3 : 2',
          '    status(t, "看破", lay)',
          '    if (ring >= 4) status(t, "破防", 3)',
          '    if (ring >= 6) {',
          '      if (!save(t, "智力", { dc: lay + 15 }).ok) {',
          '        removeStatus(t, "看破", lay)',
          '        status(t, "超会心", 1)',
          '        hint(t.name + "：看破转化超会心失败 → 失去本次全部看破层数，获得 1 层超会心。")',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("波导光束：前方 " + (ring >= 6 ? "3m 宽 12m 远" : "1m 宽 12m 远") + "所有目标（请选中）。")'
        ].join('\n')
      }
    ]
  }
]
