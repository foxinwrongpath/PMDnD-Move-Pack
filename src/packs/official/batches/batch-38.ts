/**
 * 批次 38（20 招）：种子炸弹 / 种子闪光 / 秘剑 千重涛 / 秽土诅咒 / 空气之刃 / 空气利刃 /
 * 突袭 / 突飞猛扑 / 等离子护盾 / 粉尘 / 精神利刃 / 精神利刃：普通攻击 / 精神剑 / 精神噪音 /
 * 精神突击 / 精神突进 / 精神镖 / 糖浆炸弹 / 紧咬不放 / 纠缠不休。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_38: MoveProgram[] = [
  // 种子炸弹
  {
    schema: IR_SCHEMA,
    id: 'official.zhong-zi-zha-dan',
    name: '种子炸弹',
    description:
      '2 环 60+45（3 环 70+55、4 环 80+60、5 环 90+65、6 环 100+70）草物理钝击 + 2m（4 环 3m）力场物理爆炸：首次攻击命中后爆炸范围内所有目标敏捷豁免失败受第二段伤害（成功 -2）；3/5 环失败 +2/3 层共振；4 环首次命中目标爆炸豁免劣势；6 环首次攻击对共振/震荡目标 +1，可选延迟爆炸（占用同一空间至多 10 回合，附赠/反应引爆修正 +2 且豁免劣势 +1）。',
    meta: { ring: 2, power: 60, elemType: '草', psType: '物理', costPP: 60 },
    params: [
      { key: '延迟爆破', label: '6 环：命中后不立刻爆炸，种子停留原地（最多 3 颗）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p1 = [0, 0, 60, 70, 80, 90, 100][ring] ?? 60',
          'const p2 = [0, 0, 45, 55, 60, 65, 70][ring] ?? 45',
          'const main = targets.length > 0 ? targets[0] : null',
          'let mainHit = false',
          'if (main) {',
          '  const opts = { type: "草", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 6 && (main.hasStatus("共振") || main.hasStatus("震荡"))) opts.modifier = 1',
          '  const r = damage(main, p1, opts)',
          '  mainHit = r.hit',
          '}',
          'if (ring >= 6 && 延迟爆破) {',
          '  hint("种子炸弹（6 环）：首次命中后未引爆，种子停留在目标空间至多 10 回合（最多 3 颗）；下回合起可用 1 附赠动作或反应引爆（修正 +2、目标所有豁免劣势 +1）。")',
          '} else {',
          '  for (let i = 0; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    const dis = i === 0 && ring >= 4 && mainHit ? 1 : 0',
          '    const sv = save(t, "敏捷", { dis: dis })',
          '    damage(t, p2, { type: "力场", aspect: "钝击", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '    if (!sv.ok && ring >= 3) status(t, "共振", ring >= 5 ? 3 : 2)',
          '  }',
          '}',
          'hint("种子炸弹：爆炸范围 " + (ring >= 4 ? 3 : 2) + "m（请选中范围内所有目标，第一位为首次攻击目标）。")'
        ].join('\n')
      }
    ]
  },

  // 种子闪光
  {
    schema: IR_SCHEMA,
    id: 'official.zhong-zi-shan-guang',
    name: '种子闪光',
    description:
      '3 环 115→150 草特殊（自身周围 3m）：敏捷豁免失败受伤并特防 -20，成功 -2 且无下降；4 环可驱散自身最多 5 层累积状态（每层修正 +0.2）；5 环可不伤友方并改为驱散自身/3m 友方最多共用 5 层（高等复原范围）；6 环驱散上限 10 层、持续状态可转 10 层累积。',
    meta: { ring: 3, power: 115, elemType: '草', psType: '特殊', costPP: 90 },
    params: [
      { key: '驱散层数', label: '4/5/6 环：实际驱散的负面累积状态层数（修正 +0.2/层，上限 5/10）', type: 'number', default: 0 },
      { key: '不伤友方', label: '5 环：不再对友方造成伤害', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'const disp = Math.min(ring >= 6 ? 10 : 5, Math.max(0, Math.floor(Number(驱散层数) || 0)))',
          'const mod = ring >= 4 ? Math.round(disp * 0.2 * 10) / 10 : 0',
          'for (const t of targets) {',
          '  if (ring >= 5 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "草", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (!sv.ok) attrMod(t, "特防", -20)',
          '}',
          'hint("种子闪光：自身周围 3m 所有目标（请选中）；4 环起按驱散 " + disp + " 层获得伤害修正 +" + mod + "（请手动移除自身/友方对应状态）。")'
        ].join('\n')
      }
    ]
  },

  // 秘剑 千重涛
  {
    schema: IR_SCHEMA,
    id: 'official.mi-jian-qian-chong-tao',
    name: '秘剑 千重涛',
    description:
      '1 环 100→175 恶物理挥砍（触及，近战武器普通攻击）：2 环可选水属性；3 环可于命中目标周围 1.5m 放置一片 3 环撒菱（最多 3 片，5 环不碎剑，6 环 5 环撒菱/最多 5 片，回收每片下次攻击 +0.5 等）；4 环可用攻击动作；5 环攻击处于撒菱上的目标具有优势；回收撒菱可用附赠动作。',
    meta: { ring: 1, power: 100, elemType: '恶', psType: '物理', costPP: 30 },
    params: [
      { key: '水属性', label: '2 环：改为水属性伤害（属性一致也变为水）', type: 'bool', default: false },
      { key: '生成撒菱', label: '3 环：命中后于目标周围 1.5m 放置一片撒菱（不耗资源）', type: 'bool', default: false },
      { key: '撒菱优势', label: '5 环：目标处于撒菱场地上（攻击具有优势）', type: 'bool', default: false },
      { key: '回收数量', label: '6 环：回收的撒菱片数（每片下次攻击 +0.5）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'const elem = ring >= 2 && 水属性 ? "水" : "恶"',
          'const advN = ring >= 5 && 撒菱优势 ? 1 : 0',
          'const rec = ring >= 6 ? Math.min(5, Math.max(0, Math.floor(Number(回收数量) || 0))) : 0',
          'const mod = Math.round(rec * 0.5 * 10) / 10',
          'for (const t of targets) {',
          '  const opts = { type: elem, aspect: "挥砍", modifier: mod, upcastBonus: false }',
          '  if (advN > 0) opts.adv = advN',
          '  if (ring >= 6 && rec >= 5) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '}',
          'if (ring >= 3 && 生成撒菱) {',
          '  const centerPt = targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "秘剑撒菱", radius: 0.5, center: centerPt, rounds: 100, maxPerOwner: ring >= 6 ? 5 : 3 })',
          '  hint("秘剑 千重涛：在目标位置周围 1.5m 放置一片撒菱（" + (ring >= 6 ? "5 环撒菱，最多 5 片" : "3 环撒菱，最多 3 片") + "）；" + (ring >= 5 ? "5 环不碎剑。" : "秘传剑部分破碎，后续使用其攻击获得劣势。"))',
          '}',
          'if (ring >= 4) hint("秘剑 千重涛：4 环起可使用 1 个攻击动作施放。")',
          'if (ring >= 6 && rec > 0) hint("秘剑 千重涛（6 环）：回收 " + rec + " 片撒菱 → 下次攻击伤害修正 +" + mod + (rec >= 5 ? "、优势且命中减值无效。" : "。"))'
        ].join('\n')
      }
    ]
  },

  // 秽土诅咒
  {
    schema: IR_SCHEMA,
    id: 'official.hui-tu-zu-zhou',
    name: '秽土诅咒',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次）6m（6 环 12m）：敏捷豁免失败物防 -35（3 环 -45、6 环 -70）；豁免成功不消耗使用次数；4 环失败者本场战斗下一次攻击具有劣势。',
    meta: { ring: 1, power: 0, elemType: '地面', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const down = ring >= 6 ? -70 : ring >= 3 ? -45 : -35',
          'for (const t of targets) {',
          '  if (!save(t, "敏捷").ok) {',
          '    attrMod(t, "物防", down)',
          '    if (ring >= 4) hint(t.name + "：本场战斗下一次攻击具有劣势（请手动记录）。")',
          '  } else {',
          '    hint(t.name + "：敏捷豁免成功，本招式使用次数不消耗（请手动返还）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 空气之刃
  {
    schema: IR_SCHEMA,
    id: 'official.kong-qi-zhi-ren',
    name: '空气之刃',
    description:
      '2 环：力量施法为触及 110→175 飞行物理挥砍；否则为 12m 内 90→140 飞行特殊挥砍（用特攻）；感知豁免失败 2 层畏缩（5 环额外体质失败 3 流血上限 5），对畏缩目标 +0.5；3 环敏捷也可近战；4 环对 ≥5 层畏缩/震慑（视作 20 层）优势；6 环可用攻击动作，且物攻/特攻形态交替使用获得优势与目标豁免劣势。',
    meta: { ring: 2, power: 110, elemType: '飞行', psType: '物理', costPP: 60 },
    params: [
      { key: '施法属性', label: '施法关键属性：力量/敏捷/智力/感知/魅力（力量/敏捷为近战物理形态）', type: 'string', default: '力量' },
      { key: '交叉强化', label: '6 环：上次使用另一形态后本次获得优势且目标豁免劣势', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const attr = String(施法属性 || "力量")',
          'const melee = attr === "力量" || (ring >= 3 && attr === "敏捷")',
          'const p = melee ? ([0, 0, 110, 135, 150, 165, 175][ring] ?? 110) : ([0, 0, 90, 110, 120, 130, 140][ring] ?? 90)',
          'for (const t of targets) {',
          '  const opts = { type: "飞行", aspect: "挥砍", upcastBonus: false }',
          '  if (!melee) opts.attack = "特攻"',
          '  else opts.attack = "物攻"',
          '  if (t.hasStatus("畏缩")) opts.modifier = 0.5',
          '  const fearLay = t.status("畏缩") + (t.hasStatus("震慑") ? 20 : 0)',
          '  if (ring >= 4 && fearLay >= 5) opts.adv = 1',
          '  if (ring >= 6 && 交叉强化) opts.adv = (opts.adv || 0) + 1',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && !save(t, "感知", { dis: ring >= 6 && 交叉强化 ? 1 : 0 }).ok) status(t, "畏缩", 2)',
          '  if (ring >= 5 && !save(t, "体质", { dis: ring >= 6 && 交叉强化 ? 1 : 0 }).ok) {',
          '    const cur = t.status("流血")',
          '    const add = cur >= 5 ? 0 : Math.min(5 - cur, 3)',
          '    if (add > 0) status(t, "流血", add)',
          '  }',
          '}',
          'if (ring >= 6) hint("空气之刃：6 环起可使用 1 个攻击动作；物攻/特攻形态交替使用可获交叉强化（用参数声明）。")'
        ].join('\n')
      }
    ]
  },

  // 空气利刃
  {
    schema: IR_SCHEMA,
    id: 'official.kong-qi-li-ren',
    name: '空气利刃',
    description:
      '1 环 70→130 飞行特殊挥砍（12m 指定点半径 2m，3 环 3m、5 环 4m、6 环 5m）：敏捷豁免失败受伤、成功 -2；2 环失败 +2 流血（5 环 3 层，上限 5/暴击 10）；3 环可不伤友方；4 环可选三连斩（每次修正 -4）；6 环单体可消耗目标流血使暴击阈值 -1/层。',
    meta: { ring: 1, power: 70, elemType: '飞行', psType: '特殊', costPP: 30 },
    params: [
      { key: '不伤友方', label: '3 环：不对友方造成影响', type: 'bool', default: false },
      { key: '三连斩', label: '4 环：改为三次较弱斩击（每次伤害修正 -4）', type: 'bool', default: false },
      { key: '消耗流血', label: '6 环单体：攻击前消耗目标流血层数（每层暴击阈值 -1）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 80, 100, 110, 120, 130][ring] ?? 70',
          'const tri = ring >= 4 && 三连斩',
          'const slashes = tri ? 3 : 1',
          'const consume = ring >= 6 && !tri ? Math.max(0, Math.floor(Number(消耗流血) || 0)) : 0',
          'for (const t of targets) {',
          '  if (ring >= 3 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  let critRed = 0',
          '  if (consume > 0) {',
          '    const used = Math.min(t.status("流血"), consume)',
          '    if (used > 0) { removeStatus(t, "流血", used); critRed = Math.min(6, used) }',
          '  }',
          '  for (let s = 0; s < slashes; s++) {',
          '    const sv = save(t, "敏捷", { dis: ring >= 6 && tri ? 1 : 0 })',
          '    const mod = (tri ? -4 : 0) + (sv.ok ? -2 : 0)',
          '    const opts = { type: "飞行", aspect: "挥砍", noAttackRoll: true, modifier: mod, upcastBonus: false }',
          '    if (critRed > 0) opts.critThreshold = 20 - critRed',
          '    damage(t, p, opts)',
          '    if (!sv.ok && ring >= 2) {',
          '      const cur = t.status("流血")',
          '      const cap = ring >= 5 ? 10 : 5',
          '      const want = ring >= 5 ? 3 : 2',
          '      const add = cur >= cap ? 0 : Math.min(cap - cur, want)',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '}',
          'hint("空气利刃：范围半径 " + (ring >= 6 ? 5 : ring >= 5 ? 4 : ring >= 3 ? 3 : 2) + "m（请选中范围内目标）。")'
        ].join('\n')
      }
    ]
  },

  // 突袭
  {
    schema: IR_SCHEMA,
    id: 'official.tu-xi',
    name: '突袭',
    description:
      '2 环（每短休 1 次）1 反应 + 3m 移动力（3m，5 环 4m 不受受威胁）：在目标攻击/施负面效果前突进至其身旁，造成 70→110 恶物理钝击（不招致借机）；3 环感知失败 2 层恍惚；4 环也可拦截治疗/增益；6 环感知失败另失能 1 回合。',
    meta: { ring: 2, power: 70, elemType: '恶', psType: '物理', costPP: 60, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 70, 80, 90, 100, 110][ring] ?? 70',
          'for (const t of targets) {',
          '  const opts = { type: "恶", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 5) opts.ignoreMissPenalty = true',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && ring >= 3) {',
          '    if (!save(t, "感知").ok) {',
          '      status(t, "恍惚", 2)',
          '      if (ring >= 6) status(t, "失能", 1)',
          '    }',
          '  }',
          '}',
          'hint("突袭：1 反应 + 3m 移动力（5 环 4m），在目标攻击/施负面效果/（4 环）治疗增益前突进至触及内，不招致借机；可能使目标受威胁或拦截攻击。")'
        ].join('\n')
      }
    ]
  },

  // 突飞猛扑
  {
    schema: IR_SCHEMA,
    id: 'official.tu-fei-meng-pu',
    name: '突飞猛扑',
    description:
      '1 环 105→215 地面物理钝击：1 动作 + 1 附赠动作 + 3m 移动力飞扑 3m（4 环 4m、6 环 6m），撞到首个目标造成伤害并停在身前（不招致借机），之后自身物防/特防 -45（可叠加）；2 环力量失败倒地；3 环体重大于目标其豁免劣势；5 环额外体质失败昏迷 1 回合；6 环对倒地目标全豁免劣势且伤害修正 +1。',
    meta: { ring: 1, power: 105, elemType: '地面', psType: '物理', costPP: 30 },
    params: [
      { key: '体重更大', label: '3 环：你的体重大于目标（目标力量豁免劣势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 105, 135, 170, 190, 200, 215][ring] ?? 105',
          'resource(caster, "bonusAction", -1)',
          'for (const t of targets) {',
          '  const opts = { type: "地面", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 6 && t.hasStatus("倒地")) opts.modifier = 1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    const dis = (ring >= 3 && 体重更大 ? 1 : 0) + (ring >= 6 && t.hasStatus("倒地") ? 1 : 0)',
          '    if (!save(t, "力量", { dis: dis }).ok) status(t, "倒地", 1)',
          '  }',
          '  if (ring >= 5) {',
          '    if (!t.hasStatus("昏迷")) {',
          '      if (!save(t, "体质").ok) status(t, "昏迷", 1)',
          '    }',
          '  }',
          '}',
          'attrMod(caster, "物防", -45)',
          'attrMod(caster, "特防", -45)',
          'hint("突飞猛扑：消耗 1 动作 + 1 附赠动作 + 3m 移动力，飞扑 " + (ring >= 6 ? 6 : ring >= 4 ? 4 : 3) + "m；自身物防/特防 -45（可叠加）。")'
        ].join('\n')
      }
    ]
  },

  // 等离子护盾
  {
    schema: IR_SCHEMA,
    id: 'official.deng-li-zi-hu-dun',
    name: '等离子护盾',
    description:
      '3 环 100→130 电护盾：给予自身周围 3m（6 环 6m）内所有友方（含自己）威力护盾；持有者回合开始若上回合起未受伤可免费重获护盾；4 环可专注（修正 +1，护盾破仍可重获，断专注移除）；5 环可反应转移护盾给 3m 内持盾队友；6 环可选额外 +2 修正但 HP 上限减少 20%。',
    meta: { ring: 3, power: 100, elemType: '电', costPP: 90 },
    params: [
      { key: '保持专注', label: '4 环：保持专注（伤害修正 +1，护盾破仍可重获）', type: 'bool', default: false },
      { key: '额外强化', label: '6 环：伤害修正额外 +2，但自身 HP 上限 -20%（可叠加）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 100, 110, 120, 130][ring] ?? 100',
          'let mod = ring >= 4 && 保持专注 ? 1 : 0',
          'if (ring >= 6 && 额外强化) mod += 2',
          'const list = targets.length > 0 ? targets : [caster]',
          'for (const t of list) {',
          '  if (t.code === caster.code || isAlly(caster, t)) shield(t, p, { power: true, type: "电", modifier: mod })',
          '}',
          'if (ring >= 4 && 保持专注) concentrate(caster)',
          'if (ring >= 6 && 额外强化) hint("等离子护盾（6 环）：额外 +2 修正，但你 HP 上限减少 20%（可叠加，持续至战斗结束，请手动记录）。")',
          'hint("等离子护盾：范围 " + (ring >= 6 ? 6 : 3) + "m 内所有友方（含自己，请选中）获得 " + p + " 威力护盾（修正 +" + mod + "）；持有者回合开始若上回合起未受伤可免费重获。")'
        ].join('\n')
      }
    ]
  },

  // 粉尘
  {
    schema: IR_SCHEMA,
    id: 'official.fen-chen',
    name: '粉尘',
    description:
      '3 环（每长休 2 次）1 动作：前方 6m 锥状粉尘持续至下下回合开始；区域内火属性招式/点燃伤害引发爆炸，对所有生物造成 130 威力火特殊状态伤害后消散；区域内目标使用种族招式须体质豁免，失败打断且资源不返还；可制粉末瓶（72 小时）。',
    meta: { ring: 3, power: 130, elemType: '火', psType: '特殊', costPP: 90, maxCharge: 2, chargeAt: '每长休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }',
          'zone.create({ name: "粉尘", radius: 6, center: centerPt, rounds: 2, maxPerOwner: 1 })',
          'hint("粉尘：前方 6m 锥状粉尘区持续至你下下回合开始；区域内火属性招式/点燃效果会引发爆炸：所有生物受 130 威力火特殊状态伤害后粉尘消散；区域内目标使用种族招式需体质豁免（施法 DC），失败招式打断且资源不返还；可制作粉末瓶（72 小时，请手动管理）。")'
        ].join('\n')
      }
    ]
  },

  // 精神利刃
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-li-ren',
    name: '精神利刃',
    description:
      '1 环 75→130 超能力物理挥砍（触及，攻击优势）：3 环可选 6m/12m 剑气（修正 -2），命中施加「精神撕裂」（1 回合，6 环近战 3 回合：期间受普通攻击额外受同威力超能力挥砍伤害修正 -2）；4 环智力失败 3 层困惑；2 环起预备获得同环位普通攻击；6 环剑气打 1m 宽 12m 所有敌方。',
    meta: { ring: 1, power: 75, elemType: '超能力', psType: '物理', costPP: 30 },
    params: [
      { key: '剑气', label: '3 环：改为 6m/12m 剑气攻击（伤害修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '精神撕裂', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 85, 100, 110, 125, 130][ring] ?? 75',
          'const sword = ring >= 3 && 剑气',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (i > 0 && !(sword && ring >= 6)) continue',
          '  const mod = sword ? -2 : 0',
          '  const r = damage(t, p, { type: "超能力", aspect: "挥砍", adv: 1, modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  status(t, "精神撕裂", ring >= 6 && !sword ? 3 : 1)',
          '  if (ring >= 4) {',
          '    if (!save(t, "智力").ok) status(t, "困惑", 3)',
          '  }',
          '}',
          'if (ring >= 2) hint("精神利刃：预备 2 环及以上自动获得同环位「精神利刃：普通攻击」（解除预备移除）；3 环起剑气 6m/12m（6 环 1m 宽 12m 所有敌方），命中附加「精神撕裂」。")'
        ].join('\n')
      }
    ]
  },

  // 精神利刃：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-li-ren-pu-tong-gong-ji',
    name: '精神利刃：普通攻击',
    description: '2 环 110→175 超能力物理挥砍（触及），1 攻击动作；攻击「精神撕裂」目标具有优势（5 环）。',
    meta: { ring: 2, power: 110, elemType: '超能力', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  const opts = { type: "超能力", aspect: "挥砍", upcastBonus: false }',
          '  if (ring >= 5 && t.hasStatus("精神撕裂")) opts.adv = 1',
          '  damage(t, p, opts)',
          '}',
          'hint("精神利刃：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 精神剑
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-jian',
    name: '精神剑',
    description:
      '2 环 1 附赠动作专注至多 1 分钟：召唤精神之剑（单手/轻型/灵巧，熟练），攻击 95→160 超能力物理挥砍并享受超能力 STAB；3 环可投掷与附赠重召；4 环可选电属性；5 环专注豁免优势；6 环命中体质失败 3 层困惑（超能力）/麻痹（电）。',
    meta: { ring: 2, power: 95, elemType: '超能力', psType: '物理', costPP: 60 },
    params: [
      { key: '电属性', label: '4 环：改为电属性挥砍伤害（仍用超能力属性一致）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '精神剑', accumulate: false, stack: 10, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 95, 110, 125, 140, 160][ring] ?? 95',
          'resource(caster, "bonusAction", -1)',
          'concentrate(caster)',
          'status(caster, "精神剑", 10)',
          'hint("精神剑：消耗 1 附赠动作并专注至多 1 分钟；召唤/替换武器：精神之剑（单手/轻型/灵巧，熟练），攻击造成 " + p + " 威力超能力物理挥砍并享受超能力属性一致加成；" + (ring >= 4 && 电属性 ? "已选电属性（4 环）。" : "") + (ring >= 6 ? "6 环：命中体质失败获得 3 层" + (电属性 ? "麻痹" : "困惑") + "。" : "") + " 3 环可投掷/附赠重召；5 环专注豁免优势。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  removeStatus(caster, "精神剑")',
          '  hint("精神剑专注结束：精神之剑消散。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 精神噪音
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-zao-yin',
    name: '精神噪音',
    description:
      '2 环 90→150 超能力特殊（前方 3m 锥状，5 环 5m）：感知豁免失败受伤并禁疗 2 回合（4 环 3、6 环 5；次级复原及类似可解除），成功 -2 且不禁疗；听不见自动成功；3 环失败 +2 破防；5 环不受受威胁且可选友方自动成功；6 环对已禁疗目标额外智力失败失能 1 回合。',
    meta: { ring: 2, power: 90, elemType: '超能力', psType: '特殊', costPP: 60 },
    params: [
      { key: '友方自动成功', label: '5 环：友方自动通过本招式所有豁免', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '精神噪音·禁疗', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, noHeal: true }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'for (const t of targets) {',
          '  if (ring >= 5 && 友方自动成功 && isAlly(caster, t)) continue',
          '  const had = t.hasStatus("精神噪音·禁疗")',
          '  const sv = save(t, "感知")',
          '  damage(t, p, { type: "超能力", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "精神噪音·禁疗", ring >= 6 ? 5 : ring >= 4 ? 3 : 2)',
          '    if (ring >= 3) status(t, "破防", 2)',
          '    if (ring >= 6 && had) {',
          '      if (!save(t, "智力").ok) status(t, "失能", 1)',
          '    }',
          '  }',
          '}',
          'hint("精神噪音：前方 " + (ring >= 5 ? 5 : 3) + "m 锥状范围（请选中）；听不见声音的目标自动豁免成功。")'
        ].join('\n')
      }
    ]
  },

  // 精神突击
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-tu-ji',
    name: '精神突击',
    description:
      '1 环 80→140 超能力物理钝击（4m 突进，3 环 6m，不招致借机）：2 环智力豁免失败 2 层困惑（5 环 3 层）；4 环另 +3 破防；6 环改为传送且目标攻击前反应延后，目标同时有破防与困惑时攻击优势。',
    meta: { ring: 1, power: 80, elemType: '超能力', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'for (const t of targets) {',
          '  const opts = { type: "超能力", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 6 && t.hasStatus("破防") && t.hasStatus("困惑")) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "智力").ok) {',
          '      status(t, "困惑", ring >= 5 ? 3 : 2)',
          '      if (ring >= 4) status(t, "破防", 3)',
          '    }',
          '  }',
          '}',
          'hint("精神突击：4m（3 环 6m）突进不招致借机" + (ring >= 6 ? "；6 环改为传送，目标攻击前反应延后" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 精神突进
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-tu-jin',
    name: '精神突进',
    description:
      '1 环 105→215 超能力特殊：对目标造成伤害，2m 内其他目标敏捷豁免失败受同威力伤害 -1、成功 -3；使用后自身特攻 -60（可叠加）；3 环可选力量/敏捷施法改为物理形态（6m 冲锋、物攻 -60）；6 环自身特攻/物攻不低于 0 时对应形态优势。',
    meta: { ring: 1, power: 105, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [
      { key: '物理形态', label: '3 环：力量/敏捷施法，改为物理钝击形态（使用物攻，6m 冲锋）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 105, 135, 170, 190, 200, 215][ring] ?? 105',
          'const phys = ring >= 3 && 物理形态',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const isMain = i === 0',
          '  if (isMain) {',
          '    const opts = { type: "超能力", upcastBonus: false }',
          '    if (phys) { opts.aspect = "钝击"; opts.attack = "物攻"; if (ring >= 6 && levelOf(caster, "物攻") >= 0) opts.adv = 1 }',
          '    else { opts.attack = "特攻"; if (ring >= 6 && levelOf(caster, "特攻") >= 0) opts.adv = 1 }',
          '    damage(t, p, opts)',
          '  } else {',
          '    const sv = save(t, "敏捷")',
          '    const opts = { type: "超能力", noAttackRoll: true, modifier: sv.ok ? -3 : -1, upcastBonus: false }',
          '    if (phys) opts.aspect = "钝击"',
          '    damage(t, p, opts)',
          '  }',
          '}',
          'attrMod(caster, phys ? "物攻" : "特攻", -60)',
          'hint("精神突进：主目标列表第一位，其余为 2m 内其他目标（失败 -1 / 成功 -3）；自身" + (phys ? "物攻" : "特攻") + " -60（可叠加）。")'
        ].join('\n')
      }
    ]
  },

  // 精神镖
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-biao',
    name: '精神镖',
    description:
      '1 环 90→155 超能力物理挥砍（6m 受威胁，远程武器普通攻击）：2 环体质失败 2 层流血（5 环 3 层，上限 10）；3 环可用攻击动作；4 环智力失败 3 层困惑；6 环可附赠施放（每环 15 PP，修正 -1）。',
    meta: { ring: 1, power: 90, elemType: '超能力', psType: '物理', costPP: 30 },
    params: [
      { key: '附赠施放', label: '6 环：改用 1 个附赠动作（每环 15 PP，伤害修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 100, 120, 135, 145, 155][ring] ?? 90',
          'const bonusCast = ring >= 6 && 附赠施放',
          'if (bonusCast) resource(caster, "bonusAction", -1)',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "超能力", aspect: "挥砍", modifier: bonusCast ? -1 : 0, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "体质").ok) {',
          '      const cur = t.status("流血")',
          '      const want = ring >= 5 ? 3 : 2',
          '      const add = cur >= 10 ? 0 : Math.min(10 - cur, want)',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '  if (ring >= 4) {',
          '    if (!save(t, "智力").ok) status(t, "困惑", 3)',
          '  }',
          '}',
          'if (ring >= 3) hint("精神镖：3 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 糖浆炸弹
  {
    schema: IR_SCHEMA,
    id: 'official.tang-jiang-zha-dan',
    name: '糖浆炸弹',
    description:
      '1 环 50→110 草特殊钝击（12m 受威胁）：敏捷豁免失败 1 层「满身糖」（2 环 2 层，6 环 3 层；每层移动力 -1，上限 5/5 环 10；每回合开始敏捷豁免失败 +1/2/3 层，成功减 1；次要复原可清除）；4 环可留下 1.5m（6 环 3m）麦芽糖地面 3 回合（困难地形，身处其上该豁免劣势）。',
    meta: { ring: 1, power: 50, elemType: '草', psType: '特殊', costPP: 30 },
    params: [
      { key: '糖浆地面', label: '4 环：在目标点留下 1.5m（6 环 3m）麦芽糖地面 3 回合', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '满身糖', accumulate: false, stack: 1, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdfPerStack: -1, maxStack: 10 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 85, 95, 100, 110][ring] ?? 50',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "草", aspect: "钝击", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (!save(t, "敏捷").ok) {',
          '    const add = ring >= 6 ? 3 : ring >= 2 ? 2 : 1',
          '    const cur = t.status("满身糖")',
          '    const cap = ring >= 5 ? 10 : 5',
          '    if (cur < cap) status(t, "满身糖", Math.min(add, cap - cur))',
          '  }',
          '}',
          'if (ring >= 4 && 糖浆地面) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "麦芽糖地面", radius: ring >= 6 ? 3 : 1.5, center: centerPt, rounds: 3, maxPerOwner: 1 })',
          '}',
          'hint("糖浆炸弹：每层「满身糖」移动力 -1（上限 " + (ring >= 5 ? 10 : 5) + "）；每回合开始敏捷豁免失败 +" + (ring >= 6 ? 3 : ring >= 3 ? 2 : 1) + " 层、成功 -1 层（已挂载回合开始结算）。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.hasStatus("满身糖")) {',
          '  const dis = zone.inZone(target, "麦芽糖地面") ? 1 : 0',
          '  if (!save(target, "敏捷", { dis: dis }).ok) {',
          '    const cap = ring >= 5 ? 10 : 5',
          '    const cur = target.status("满身糖")',
          '    if (cur < cap) status(target, "满身糖", Math.min(ring >= 6 ? 3 : ring >= 3 ? 2 : 1, cap - cur))',
          '  } else removeStatus(target, "满身糖", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 紧咬不放
  {
    schema: IR_SCHEMA,
    id: 'official.jin-yao-bu-fang',
    name: '紧咬不放',
    description:
      '1 环 65→130 恶物理穿刺（触及）：命中后力量豁免（2 环劣势）失败被擒抱，施法者专注（每回合可用 1 动作不耗 PP 再用）；命中直接 +1 层流血（3 环体质失败改为 2 层，上限 10）；4 环对方脱离擒抱运动对抗劣势；5 环每次解除失败 +1 流血；6 环命中 +1 恍惚，每回合开始再受一次伤害（修正 -4）。',
    meta: { ring: 1, power: 65, elemType: '恶', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 115, 125, 130][ring] ?? 65',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "恶", aspect: "穿刺", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  let bleed = 1',
          '  if (ring >= 3) {',
          '    if (!save(t, "体质").ok) bleed = 2',
          '  }',
          '  const cur = t.status("流血")',
          '  const add = cur >= 10 ? 0 : Math.min(10 - cur, bleed)',
          '  if (add > 0) status(t, "流血", add)',
          '  if (ring >= 6) status(t, "恍惚", 1)',
          '  if (!save(t, "力量", { dis: ring >= 2 ? 1 : 0 }).ok) {',
          '    grapple(t, caster)',
          '    concentrate(caster)',
          '    hint(t.name + "：被擒抱（紧咬不放）；专注期间你无法说话，可用 1 动作不耗 PP 再次使用本招式" + (ring >= 4 ? "；对方脱离擒抱的运动对抗具有劣势" : "") + "；6 环每回合开始再受一次伤害修正 -4。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 纠缠不休
  {
    schema: IR_SCHEMA,
    id: 'official.jiu-chan-bu-xiu',
    name: '纠缠不休',
    description:
      '1 环 50→110 虫特殊（12m 指定点半径 1.5m，2 环 1.5–3m、5 环 1.5–5m，专注至多 1 分钟，困难地形）：敏捷豁免失败受伤、成功 -2；3 环失败束缚 1 回合；4/6 环束缚目标再受伤力量失败拉向中心 1.5/3m；6 环每次受伤 +3 层信息素；回合开始/首次进入同结算。',
    meta: { ring: 1, power: 50, elemType: '虫', psType: '特殊', costPP: 30 },
    params: [
      { key: '半径', label: '飞虫区域半径（1 环 1.5；2 环 1.5–3；5 环 1.5–5）', type: 'number', default: 1.5 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 80, 90, 100, 110][ring] ?? 50',
          'const maxR = ring >= 5 ? 5 : ring >= 2 ? 3 : 1.5',
          'const rad = Math.max(1.5, Math.min(maxR, Number(半径) || 1.5))',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'concentrate(caster)',
          'zone.create({ name: "纠缠不休", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "虫", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.damage > 0) {',
          '    if (ring >= 6) status(t, "信息素", 3)',
          '    if (!sv.ok && ring >= 3) {',
          '      status(t, "束缚", 1)',
          '      if (ring >= 4) {',
          '        if (!save(t, "力量").ok) pull(t, ring >= 6 ? 3 : 1.5)',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("纠缠不休：半径 " + rad + "m 困难地形，专注至多 1 分钟；区域内开始回合/首次进入受相同效应（已挂载回合开始结算）。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "纠缠不休")) {',
          '  const p = [0, 50, 70, 80, 90, 100, 110][ring] ?? 50',
          '  const sv = save(target, "敏捷")',
          '  const r = damage(target, p, { type: "虫", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.damage > 0) {',
          '    if (ring >= 6) status(target, "信息素", 3)',
          '    if (!sv.ok && ring >= 3) status(target, "束缚", 1)',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  zone.remove("纠缠不休", { caster: caster.code })',
          '  hint("纠缠不休专注结束：飞虫消散。")',
          '}'
        ].join('\n')
      }
    ]
  }
]
