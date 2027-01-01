/**
 * 批次 28（20 招）：怒火中烧 / 怒牛 / 急速折返 / 怨影弹 / 怨毒腐蚀 / 怪异电波 / 恶之波动 /
 * 恶意之盾 / 恶意满贯 / 恶意追击 / 恶毒投掷 / 悔念剑 / 意念头锤 / 愤怒之拳 / 戏法 / 戏法空间 /
 * 战吼 / 扎根 / 扑击 / 打嗝。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_28: MoveProgram[] = [
  // 怒火中烧
  {
    schema: IR_SCHEMA,
    id: 'official.nu-huo-zhong-shao',
    name: '怒火中烧',
    description:
      '1 环 70→140 恶特殊（2 环可选火属性，属性一致随变为火）：3 环起按自身灼伤层数（严重灼伤记 20）每层伤害修正 +0.1（6 环 +0.2，上限 +1/+2），并可耗 1 附赠动作自选获得 1–3（5 环 1–6）层灼伤；感知豁免失败 3 层恍惚（6 环额外加自身灼伤层数一半，最多 10）；4 环自身有灼伤时目标额外体质豁免失败获得等量灼伤（最多 10）。',
    meta: { ring: 1, power: 70, elemType: '恶', psType: '特殊', costPP: 30 },
    params: [
      { key: '火属性', label: '2 环起：改为火属性伤害（属性一致加成也变为火）', type: 'bool', default: false },
      { key: '附加灼伤', label: '3 环起：攻击前消耗 1 附赠动作，使自身获得指定层数灼伤（3 环 1–3，5 环 1–6；0=不发动）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'if (ring >= 3 && Number(附加灼伤) > 0) {',
          '  const n = Math.min(ring >= 5 ? 6 : 3, Math.max(1, Math.floor(Number(附加灼伤))))',
          '  resource(caster, "bonusAction", -1)',
          '  status(caster, "灼伤", n)',
          '  hint("怒火中烧：消耗 1 个附赠动作（不消耗 PP），自身获得 " + n + " 层灼伤。")',
          '}',
          'const burn = caster.status("灼伤") + caster.status("严重灼伤") * 20',
          'const rate = ring >= 6 ? 0.2 : 0.1',
          'const cap = ring >= 6 ? 2 : 1',
          'const mod = ring >= 3 ? Math.min(cap, Math.round(burn * rate * 10) / 10) : 0',
          'const elem = ring >= 2 && 火属性 ? "火" : "恶"',
          'if (mod > 0) hint("怒火中烧：自身灼伤 " + burn + " 层（严重灼伤按 20 层计）→ 伤害修正 +" + mod + "（上限 +" + cap + "）。")',
          'for (const t of targets) {',
          '  const sv = save(t, "感知")',
          '  damage(t, p, { type: elem, noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    const extra = ring >= 6 ? Math.min(10, Math.floor(burn / 2)) : 0',
          '    status(t, "恍惚", 3 + extra)',
          '    if (extra > 0) hint(t.name + "：恍惚层数额外 +" + extra + "（来自自身灼伤 " + burn + " 层的一半，最多 10）。")',
          '  }',
          '  if (ring >= 4 && burn > 0) {',
          '    if (!save(t, "体质").ok) status(t, "灼伤", Math.min(10, burn))',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 怒牛
  {
    schema: IR_SCHEMA,
    id: 'official.nu-niu',
    name: '怒牛',
    description:
      '1 环 70→140 一般物理钝击（4m，2 环 6m）：消耗等量移动力冲锋、不招致借机攻击、不受受威胁影响；每 1 点伤害消耗目标/屏障护盾 2 点 HP；3 环目标体质豁免（优势）失败且非失能则失能 1 回合；4 环若目标自你上回合起攻击过你或施放过负面效果，可选获得优势；5 环可用攻击动作施放；6 环暴击时攻击掷骰额外 +5，攻击前可选获得优势但直到下回合开始敌人对你的攻击也有优势。',
    meta: { ring: 1, power: 70, elemType: '一般', psType: '物理', costPP: 30 },
    params: [
      { key: '曾被攻击', label: '4 环：目标自你上回合起攻击过你或施放过负面效果（本次获得优势）', type: 'bool', default: false },
      { key: '鲁莽优势', label: '6 环：攻击前选择获得优势（直到你的下回合开始敌人对你的攻击也有优势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const advN = (ring >= 4 && 曾被攻击 ? 1 : 0) + (ring >= 6 && 鲁莽优势 ? 1 : 0)',
          'for (const t of targets) {',
          '  const opts = { type: "一般", aspect: "钝击", shieldRatio: 2, ignoreMissPenalty: true, upcastBonus: false }',
          '  if (advN > 0) opts.adv = advN',
          '  if (ring >= 6) opts.critRollBonus = 5',
          '  damage(t, p, opts)',
          '  if (ring >= 3 && !t.hasStatus("失能")) {',
          '    if (!save(t, "体质", { adv: 1 }).ok) status(t, "失能", 1)',
          '  }',
          '}',
          'hint("怒牛：范围 " + (ring >= 2 ? 6 : 4) + "m；消耗等量移动力冲锋（不招致借机攻击、不受受威胁影响）；伤害每 1 点消耗护盾/屏障 2 点 HP，溢出伤害不转移；护盾不足 2 点时按规则结算。" + (ring >= 5 ? "5 环起可使用 1 个攻击动作施放。" : "") + (ring >= 6 && 鲁莽优势 ? "已选择鲁莽优势：直到你的下回合开始，敌人对你的攻击也具有优势。" : "") + "肯泰罗种族可改变属性一致与伤害属性，请手动确认。")'
        ].join('\n')
      }
    ]
  },

  // 急速折返
  {
    schema: IR_SCHEMA,
    id: 'official.ji-su-zhe-fan',
    name: '急速折返',
    description:
      '2 环 110→175 虫物理钝击（触及）：使用后可不招致借机攻击地最多移动 3m（不额外耗移动力）；3 环可改为立即用附赠动作跳跃（距离/高度 +3m，消耗 -3m，不招致借机）；4 环敏捷豁免失败 3 层信息素；5 环获得 2 回合撤离（不招致借机）；6 环可用 1 反应 + 3m 移动力在受击前反打（修正 -4，反方向退 3m，冷却 2 回合）。',
    meta: { ring: 2, power: 110, elemType: '虫', psType: '物理', costPP: 60 },
    params: [
      { key: '反应施放', label: '6 环：使用 1 反应 + 3m 移动力在目标攻击你前反打（伤害修正 -4，冷却 2 回合）', type: 'bool', default: false },
      { key: '跳跃离场', label: '3 环：之后改为以附赠动作跳跃离场（距离/高度 +3m，消耗 -3m）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '急速折返·撤离', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, noOpportunity: true }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'const reactionCast = ring >= 6 && 反应施放',
          'const mod = reactionCast ? -4 : 0',
          'for (const t of targets) {',
          '  damage(t, p, { type: "虫", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (ring >= 4 && !reactionCast && !save(t, "敏捷").ok) status(t, "信息素", 3)',
          '}',
          'if (reactionCast) {',
          '  setCooldown(caster, moveName, 2)',
          '  hint("急速折返（反应）：消耗 1 反应与 3m 移动力，对触及内即将攻击你的目标反打（伤害修正 -4）；随后只能朝攻击方向的反方向移动最多 3m（消耗等量下回合移动力），若移出目标攻击范围则其攻击可能打空；冷却 2 回合。")',
          '} else {',
          '  if (ring >= 5) status(caster, "急速折返·撤离", 2)',
          '  if (ring >= 3 && 跳跃离场) hint("急速折返：使用后立即以附赠动作跳跃离场（最大距离与高度 +3m，移动力消耗 -3m，不招致借机攻击）。")',
          '  else hint("急速折返：使用后可不招致借机攻击地最多移动 3m，期间不额外消耗移动力（3 环起可改为附赠动作跳跃离场）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 怨影弹
  {
    schema: IR_SCHEMA,
    id: 'official.yuan-ying-tan',
    name: '怨影弹',
    description:
      '1 环 80→140 黯蚀特殊（12m 受威胁）：2 环魅力豁免失败 3 层诅咒；3 环可选 1.5m 范围爆炸（修正 -2）；4 环额外体质豁免失败 2 层溶解；5 环主目标对本招式豁免均具劣势且诅咒 5 层、溶解 4 层；6 环可选 3m 范围爆炸（仅敌方，修正 -1）。',
    meta: { ring: 1, power: 80, elemType: '黯蚀', psType: '特殊', costPP: 30 },
    params: [
      { key: '扩大爆炸', label: '3 环：扩大至目标点周围 1.5m 所有目标（伤害修正 -2）', type: 'bool', default: false },
      { key: '大范围爆炸', label: '6 环：扩大至目标点周围 3m 所有敌方目标（伤害修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const big = ring >= 6 && 大范围爆炸',
          'const small = !big && ring >= 3 && 扩大爆炸',
          'const mod = big ? -1 : small ? -2 : 0',
          'const list = targets',
          'for (let i = 0; i < list.length; i++) {',
          '  const t = list[i]',
          '  const isMain = i === 0',
          '  if (!isMain && big && (t.code === caster.code || isAlly(caster, t))) continue',
          '  const svCha = save(t, "魅力", { dis: isMain && ring >= 5 ? 1 : 0 })',
          '  damage(t, p, { type: "黯蚀", modifier: mod, upcastBonus: false })',
          '  if (ring >= 2 && !svCha.ok) status(t, "诅咒", ring >= 5 && isMain ? 5 : 3)',
          '  if (ring >= 4) {',
          '    const svCon = save(t, "体质", { dis: isMain && ring >= 5 ? 1 : 0 })',
          '    if (!svCon.ok) status(t, "溶解", ring >= 5 && isMain ? 4 : 2)',
          '  }',
          '}',
          'if (small) hint("怨影弹：已按 1.5m 范围爆炸结算（所有选中目标伤害修正 -2）。")',
          'if (big) hint("怨影弹：已按 3m 范围爆炸结算（仅敌方目标，伤害修正 -1）。")',
          'if (ring >= 5) hint("怨影弹：主目标（列表第一位）对本招式的魅力/体质豁免具有劣势，诅咒 5 层、溶解 4 层。")'
        ].join('\n')
      }
    ]
  },

  // 怨毒腐蚀
  {
    schema: IR_SCHEMA,
    id: 'official.yuan-du-fu-shi',
    name: '怨毒腐蚀',
    description:
      '5 环 180 黯蚀特殊（12m 受威胁）：魅力豁免失败受 180 威力伤害并陷入严重溶解；豁免成功伤害修正 -2 并改为获得 10 层溶解。',
    meta: { ring: 5, power: 180, elemType: '黯蚀', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const sv = save(t, "魅力")',
          '  damage(t, 180, { type: "黯蚀", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(t, "严重溶解", 1)',
          '  else status(t, "溶解", 10)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 怪异电波
  {
    schema: IR_SCHEMA,
    id: 'official.guai-yi-dian-bo',
    name: '怪异电波',
    description:
      '1 环（每短休 1 次，2/4 环 2/3 次）12m 单体：感知豁免失败特攻 -35（3 环 -45，5 环 -55）；3 环起额外智力豁免失败 5 层困惑；1 环起若目标该电属性抗性 ≥+1 则获得电属性 +1 易伤 3 回合（6 环自选属性、5 回合）。',
    meta: { ring: 1, power: 0, elemType: '电', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [
      { key: '易伤属性', label: '6 环：选择检查抗性并施加易伤的属性', type: 'string', default: '电' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const down = ring >= 5 ? -55 : ring >= 3 ? -45 : -35',
          'const elem = ring >= 6 ? String(易伤属性 || "电") : "电"',
          'for (const t of targets) {',
          '  if (!save(t, "感知").ok) {',
          '    attrMod(t, "特攻", down)',
          '    hint(t.name + "：感知豁免失败，特攻 " + down + "；若其「" + elem + "」抗性 ≥+1，则获得该属性 +1 易伤 " + (ring >= 6 ? 5 : 3) + " 回合（请手动核对抗性并施加）。")',
          '  }',
          '  if (ring >= 3) {',
          '    if (!save(t, "智力").ok) status(t, "困惑", 5)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 恶之波动
  {
    schema: IR_SCHEMA,
    id: 'official.e-zhi-bo-dong',
    name: '恶之波动',
    description:
      '2 环 90→150 恶特殊（前方 1m 宽 12m 远所有目标）：敏捷豁免失败受伤并获 2 层恍惚（4 环 3 层、6 环 5 层；3 环另获 3 层破防），成功伤害修正 -2 且无恍惚；5 环命中恐慌目标时若其额外感知豁免失败，周围 1.5m 其他目标恐慌 1 回合；6 环给予恍惚时立即以 DC=层数+15 感知豁免转化为恐慌（失败则失去全部本次恍惚）。',
    meta: { ring: 2, power: 90, elemType: '恶', psType: '特殊', costPP: 60 },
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
          '  damage(t, p, { type: "恶", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    const lay = ring >= 6 ? 5 : ring >= 4 ? 3 : 2',
          '    status(t, "恍惚", lay)',
          '    if (ring >= 3) status(t, "破防", 3)',
          '    if (ring >= 6) {',
          '      if (!save(t, "感知", { dc: lay + 15 }).ok) {',
          '        removeStatus(t, "恍惚", lay)',
          '        status(t, "恐慌", 1)',
          '        hint(t.name + "：恍惚转化恐慌失败 → 失去本次全部 " + lay + " 层恍惚，改为恐慌 1 回合。")',
          '      }',
          '    }',
          '  }',
          '  if (ring >= 5 && t.hasStatus("恐慌")) {',
          '    if (!save(t, "感知").ok) {',
          '      for (const o of targets) {',
          '        if (o.code !== t.code && o.code !== caster.code) status(o, "恐慌", 1)',
          '      }',
          '      hint("恶之波动：命中恐慌目标并使其额外感知豁免失败 → 周围 1.5m 内其他目标恐慌 1 回合（恐慌对象为 " + t.name + "）。")',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 恶意之盾
  {
    schema: IR_SCHEMA,
    id: 'official.e-yi-zhi-dun',
    name: '恶意之盾',
    description:
      '1 环 80→165 威力护盾（12m）：受护盾目标被一次完整攻击后，攻击者命中 -3（5 环 -5；3 环同时回避 -3），持续 1 回合、同一攻击者不叠加（6 环可叠加）；2 环护盾被击破时周围 2.5m 敌方感知豁免失败 3 层恍惚（6 环 5 层且击破者豁免劣势）；4 环目标回合开始若上回合未受攻击可免费对触及内目标施加命中 -3。',
    meta: { ring: 1, power: 80, elemType: '恶', costPP: 30 },
    params: [
      { key: '触发四环效果', label: '4 环：护盾目标回合开始且上回合未受攻击时，对触及内目标施加命中 -3（1 回合）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '恶意之盾·威压', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -3 },
      { name: '恶意之盾·强威压', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -5 },
      { name: '恶意之盾·回避', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -3 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 105, 130, 145, 155, 165][ring] ?? 80',
          'const stName = ring >= 5 ? "恶意之盾·强威压" : "恶意之盾·威压"',
          'for (const t of targets) {',
          '  shield(t, p, { power: true, type: "恶" })',
          '  status(t, stName, 1)',
          '  if (ring >= 3) status(t, "恶意之盾·回避", 1)',
          '  hint(t.name + "：获得 " + p + " 威力恶属性护盾；受击修正 -" + (ring >= 5 ? 5 : 3) + "（以攻击者命中下降近似）" + (ring >= 3 ? "，并附带回避 -3" : "") + "，持续 1 回合；同一攻击者不可重复叠加（6 环改为可叠加、仅刷新持续时间）。")',
          '}',
          'if (ring >= 2) hint("恶意之盾：护盾因受击消失时，周围 2.5m 敌方感知豁免失败获得 " + (ring >= 6 ? 5 : 3) + " 层恍惚" + (ring >= 6 ? "（击破护盾者该豁免劣势）" : "") + "；请手动在护盾消失时结算。")',
          'if (ring >= 4 && 触发四环效果) {',
          '  if (targets.length >= 2) {',
          '    status(targets[1], stName, 1)',
          '    hint("恶意之盾（4 环）：已对第二个选中目标施加命中下降效果；目标回合开始若上回合未受敌方攻击可免费发动（触及内一名目标，持续 1 回合）。")',
          '  } else hint("恶意之盾（4 环）：目标回合开始且上回合未受攻击时，可免费对其触及内一名目标施加命中 -3（请手动选择目标）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 恶意满贯
  {
    schema: IR_SCHEMA,
    id: 'official.e-yi-man-guan',
    name: '恶意满贯',
    description:
      '3 环（每短休 1 次，5 环 2 次）6m 指定点 3m（4 环 4m）范围所有敌方：力量豁免失败物攻 -35（6 环 -55 且豁免劣势），成功物攻 -15（6 环 -25）。',
    meta: { ring: 3, power: 0, elemType: '恶', costPP: 90, maxCharge: 1, maxChargeByRing: { 5: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "力量", { dis: ring >= 6 ? 1 : 0 })',
          '  const down = ring >= 6 ? (sv.ok ? -25 : -55) : (sv.ok ? -15 : -35)',
          '  attrMod(t, "物攻", down)',
          '}',
          'hint("恶意满贯：6m 指定点周围 " + (ring >= 4 ? 4 : 3) + "m 范围内所有敌方目标（请选中）；6 环目标力量豁免劣势。")'
        ].join('\n')
      }
    ]
  },

  // 恶意追击
  {
    schema: IR_SCHEMA,
    id: 'official.e-yi-zhui-ji',
    name: '恶意追击',
    description:
      '1 反应：触及内敌方目标被除你之外的目标攻击后追打，60 威力恶物理（3 环 100）；3 环若目标在触及外但 6m 内，可改用远程武器攻击。每短休次数等于环位（永久升环提升次数，临时升环无效）。',
    meta: { ring: 1, power: 60, elemType: '恶', psType: '物理', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 }, chargeAt: '每短休' },
    params: [
      { key: '远程攻击', label: '3 环：目标在触及外但在 6m 内，改用远程武器攻击', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 3 ? 100 : 60',
          'const ranged = ring >= 3 && 远程攻击',
          'for (const t of targets) {',
          '  damage(t, p, { type: "恶", aspect: "钝击", upcastBonus: false })',
          '}',
          'hint("恶意追击：1 反应，仅在触及内敌方目标被除你之外的目标攻击后触发" + (ranged ? "；3 环已按 6m 内远程武器攻击结算（视为远程武器普通攻击）" : "；本次视为近战徒手/武器普通攻击，伤害性相与施法关键属性随武器或身体部位变化") + "；每短休使用次数 = 永久环位。")'
        ].join('\n')
      }
    ]
  },

  // 恶毒投掷
  {
    schema: IR_SCHEMA,
    id: 'official.e-du-tou-zhi',
    name: '恶毒投掷',
    description:
      '1 附赠动作：为下一次投掷攻击附魔，使其对主目标伤害修正 +0.5、效应强度（豁免 DC）+1；每临时升 1 环额外 +0.5 伤害与 +1 DC。',
    meta: { ring: 1, power: 0, elemType: '恶', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const bonus = 0.5 + 0.5 * Math.max(0, ring - 1)',
          'const dcBonus = 1 + Math.max(0, ring - 1)',
          'nextAttackMod(caster, { modifier: bonus, tags: ["投掷"], uses: 1 })',
          'hint("恶毒投掷：下一次投掷攻击对主目标伤害修正 +" + bonus + "，效应强度（豁免 DC）+" + dcBonus + "（已注入下一次攻击的伤害修正；DC 加值请手动应用）。")'
        ].join('\n')
      }
    ]
  },

  // 悔念剑
  {
    schema: IR_SCHEMA,
    id: 'official.hui-nian-jian',
    name: '悔念剑',
    description:
      '2 环 85→130 火物理挥砍（触及）：造成有效伤害后回复其一半 HP；3 环可顺劈（触及两倍宽、触及范围远，所有目标，伤害修正 -1）；4 环受到伤害目标体质豁免失败 5 层灼伤；5 环可选择不回复，改为给予目标 3 层灼伤；6 环可用攻击动作施放，且治疗可转为等量护盾（多目标可叠加）。',
    meta: { ring: 2, power: 85, elemType: '火', psType: '物理', costPP: 60 },
    params: [
      { key: '顺劈', label: '3 环：顺劈攻击触及两倍宽/触及范围远的所有目标（伤害修正 -1）', type: 'bool', default: false },
      { key: '转灼伤', label: '5 环：不回复 HP，改为给予目标 3 层灼伤', type: 'bool', default: false },
      { key: '转护盾', label: '6 环：将本应回复的 HP 转为等量护盾（多目标可叠加）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 115, 125, 130][ring] ?? 85',
          'const mod = ring >= 3 && 顺劈 ? -1 : 0',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "火", aspect: "挥砍", modifier: mod, upcastBonus: false })',
          '  if (r.damage > 0) {',
          '    if (ring >= 4 && !save(t, "体质").ok) status(t, "灼伤", 5)',
          '    if (ring >= 5 && 转灼伤) {',
          '      status(t, "灼伤", 3)',
          '      hint("悔念剑：放弃对 " + t.name + " 的回复，改为给予 3 层灼伤。")',
          '    } else if (ring >= 6 && 转护盾) {',
          '      shield(caster, r.damage / 2, true)',
          '      hint("悔念剑：将 " + t.name + " 的一半有效伤害 " + (r.damage / 2) + " 转为等量护盾。")',
          '    } else {',
          '      heal(caster, r.damage / 2)',
          '    }',
          '  }',
          '}',
          'if (ring >= 6) hint("悔念剑：6 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 意念头锤
  {
    schema: IR_SCHEMA,
    id: 'official.yi-nian-tou-chui',
    name: '意念头锤',
    description:
      '1 环 85→175 超能力物理钝击（触及）：智力豁免失败 2 层困惑（5 环 5 层）；2 环可选力量/智力施法（智力按特攻结算）；3 环攻击后无论命中均获得同威力超能力护盾（体质），但伤害修正 -4（6 环 -2）；4/6 环拥有该护盾时视为特防 +25/+35。',
    meta: { ring: 1, power: 85, elemType: '超能力', psType: '物理', costPP: 30 },
    params: [
      { key: '智力施法', label: '2 环：改为智力施法（伤害按特攻结算）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const useInt = ring >= 2 && 智力施法',
          'const mod = ring >= 3 ? (ring >= 6 ? -2 : -4) : 0',
          'for (const t of targets) {',
          '  const opts = { type: "超能力", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '  if (useInt) opts.attack = "特攻"',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && !save(t, "智力").ok) status(t, "困惑", ring >= 5 ? 5 : 2)',
          '}',
          'if (ring >= 3) {',
          '  shield(caster, p, { power: true, type: "超能力", mod: "体质" })',
          '  hint("意念头锤：获得 " + p + " 威力超能力护盾（体质）；本次伤害修正 " + mod + "。" + (ring >= 4 ? "拥有该护盾时视为特防 +" + (ring >= 6 ? 35 : 25) + "（请手动应用或记录）。" : ""))',
          '}'
        ].join('\n')
      }
    ]
  },

  // 愤怒之拳
  {
    schema: IR_SCHEMA,
    id: 'official.fen-nu-zhi-quan',
    name: '愤怒之拳',
    description:
      '1 环 65→130 幽灵物理钝击（触及）：每层「怨念拳锋」使伤害修正 +0.1（6 环 +0.2，上限 +2/+4）；本场战斗每次被一整个招式攻击后叠 1 层（多段算一次；4 环每段各 1 层；2 环负面非伤害招式、5 环状态伤害也可叠层），每回合开始自然 -1 层（6 环不再衰减），短/长休与战斗开始结束时清零。',
    meta: { ring: 1, power: 65, elemType: '幽灵', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    statuses: [
      { name: '怨念拳锋', accumulate: false, stack: 1, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, maxStack: 30 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 115, 125, 130][ring] ?? 65',
          'const stack = caster.status("怨念拳锋")',
          'const rate = ring >= 6 ? 0.2 : 0.1',
          'const cap = ring >= 3 ? 4 : 2',
          'const mod = Math.min(cap, Math.round(stack * rate * 10) / 10)',
          'for (const t of targets) {',
          '  damage(t, p, { type: "幽灵", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '}',
          'if (stack > 0) hint("愤怒之拳：当前「怨念拳锋」" + stack + " 层 → 伤害修正 +" + mod + "（上限 +" + cap + "）。")',
          'hint("愤怒之拳：本场战斗每次受到一整个招式的攻击叠 1 层（4 环起多段每个攻击掷骰各 1 层）；2 环负面非伤害招式与 5 环状态伤害也可叠层（请手动补层）；每回合开始自然 -1 层" + (ring >= 6 ? "（6 环已取消自然衰减）" : "") + "；短/长休或战斗开始结束时清空（请手动清除）。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (target.code === caster.code && attacker && attacker.code !== caster.code) {',
          '  status(caster, "怨念拳锋", 1)',
          '}'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'if (ring < 6 && caster.hasStatus("怨念拳锋")) removeStatus(caster, "怨念拳锋", 1)'
        ].join('\n')
      }
    ]
  },

  // 戏法
  {
    schema: IR_SCHEMA,
    id: 'official.xi-fa',
    name: '戏法',
    description:
      '2 环 1 动作（12m，两个目标可为自身）：交换其中一个目标与另一个目标同一项能力变化等级（物攻/物防/特攻/特防）；非自愿目标可魅力豁免抵抗，双方均未通过才生效；每比 2 环多 1 环多交换一项能力（各需单独豁免）。',
    meta: { ring: 2, power: 0, elemType: '超能力', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const stats = ["物攻", "物防", "特攻", "特防"]',
          'const cnt = Math.min(4, Math.max(1, ring - 1))',
          'if (targets.length < 2) {',
          '  hint("戏法：请依次选择两个目标（可以是自己）。")',
          '} else {',
          '  const a = targets[0]',
          '  const b = targets[1]',
          '  for (let i = 0; i < cnt; i++) {',
          '    const st = stats[i]',
          '    const okA = a.code === caster.code || !save(a, "魅力").ok',
          '    const okB = b.code === caster.code || !save(b, "魅力").ok',
          '    if (okA && okB) {',
          '      const la = levelOf(a, st)',
          '      const lb = levelOf(b, st)',
          '      if (la !== lb) {',
          '        levelMod(a, st, lb - la)',
          '        levelMod(b, st, la - lb)',
          '      }',
          '      hint("戏法：已交换 " + a.name + " 与 " + b.name + " 的「" + st + "」能力变化等级（" + la + " ↔ " + lb + "）。")',
          '    } else {',
          '      hint("戏法：" + st + " 交换失败（至少一方魅力豁免成功）。")',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 戏法空间
  {
    schema: IR_SCHEMA,
    id: 'official.xi-fa-kong-jian',
    name: '戏法空间',
    description:
      '3 环（每短休 1 次）1 动作：使自身与 30m 内（迷宫房间内为整个房间）生物获得「戏法空间」状态（仅下一轮生效）：受影响生物之间先攻顺序颠倒并在原先攻位置重排。',
    meta: { ring: 3, power: 0, elemType: '超能力', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    statuses: [
      { name: '戏法空间', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "戏法空间", 1)',
          'for (const t of targets) {',
          '  if (t.code !== caster.code) status(t, "戏法空间", 1)',
          '}',
          'remind("戏法空间（下一轮生效）", "所有带「戏法空间」状态的生物在下一轮先攻顺序颠倒，并在原先攻顺序位置重排（例如 AB1C234DEF → FE1D234CBA）；已记录「戏法空间」状态 1 回合。", { turns: 1, unit: "round" })',
          'hint("戏法空间：30m 内（迷宫房间内为整个房间）所有目标（请选中，含友方）；下一轮先攻顺序反转仅在带状态者之间进行，请手动调整先攻列表。")'
        ].join('\n')
      }
    ]
  },

  // 战吼
  {
    schema: IR_SCHEMA,
    id: 'official.zhan-hou',
    name: '战吼',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次）1 动作：6m 内敌方感知豁免失败物攻/特攻 -25（4 环 -35）；驱散范围内我方瞌睡/困惑/畏缩/恍惚/迷离各 5 层（3 环 10 层，并可选择改为驱散对应严重状态）；6 环直接驱散上述心智类状态并给友方物攻/特攻 +25。',
    meta: { ring: 1, power: 0, elemType: '一般', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [
      { key: '严重驱散', label: '3 环：改为驱散对应严重状态（睡眠/混乱/震慑/恐慌/魅惑，各 10 层）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const down = ring >= 4 ? -35 : -25',
          'const layers = ring >= 3 ? 10 : 5',
          'const mental = ["瞌睡", "困惑", "畏缩", "恍惚", "迷离"]',
          'const severe = ["睡眠", "混乱", "震慑", "恐慌", "魅惑"]',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) {',
          '    if (ring >= 6) {',
          '      for (const s of mental) removeStatus(t, s)',
          '      for (const s of severe) removeStatus(t, s)',
          '      attrMod(t, "物攻", 25)',
          '      attrMod(t, "特攻", 25)',
          '    } else {',
          '      for (const s of mental) removeStatus(t, s, layers)',
          '      if (ring >= 3 && 严重驱散) {',
          '        for (const s of severe) removeStatus(t, s, 10)',
          '        hint(t.name + "：已驱散严重状态（睡眠/混乱/震慑/恐慌/魅惑）各 10 层（或转为对应累积状态 10 层，具体按 DM 裁定）。")',
          '      }',
          '    }',
          '  } else {',
          '    if (!save(t, "感知").ok) {',
          '      attrMod(t, "物攻", down)',
          '      attrMod(t, "特攻", down)',
          '    }',
          '  }',
          '}',
          'hint("战吼：6m 内敌方目标与友方目标请一并选中；友方驱散 " + (ring >= 6 ? "上述五类累积+严重状态并物攻/特攻 +25" : "瞌睡/困惑/畏缩/恍惚/迷离各 " + layers + " 层") + "。剧情效果：下一次威吓检定具有优势（可自由选择是否触发，请手动记录）。")'
        ].join('\n')
      }
    ]
  },

  // 扎根
  {
    schema: IR_SCHEMA,
    id: 'official.zha-gen',
    name: '扎根',
    description:
      '2 环 85→130 专注至多 1 分钟：施放时及每回合开始治疗自身；2 环不能主动移动、敏捷豁免劣势、力量/体质豁免优势并视为掩护；3 环改为移动消耗 +1 倍；4 环视为阻挡视线的障碍物为后方队友提供掩护；5 环不再有敏捷豁免劣势；6 环专注豁免额外 +1 优势、触及内友方视为接受掩护；被击退可额外力量豁免抵抗，被强制移动/传送结束专注。',
    meta: { ring: 2, power: 85, elemType: '草', costPP: 60 },
    params: [],
    vars: [
      { key: '扎根环位', label: '扎根生效环位（0=未生效）', scope: 'caster', initial: 0, min: 0, max: 6, lifetime: 'encounter' }
    ],
    statuses: [
      { name: '扎根', accumulate: false, stack: 1, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 力量: 1, 体质: 1 } },
      { name: '扎根·定身', accumulate: false, stack: 1, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, cannotMove: true, abilitySaveMdf: { 力量: 1, 体质: 1, 敏捷: -1 } },
      { name: '扎根·缠足', accumulate: false, stack: 1, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 力量: 1, 体质: 1, 敏捷: -1 } }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 115, 125, 130][ring] ?? 85',
          'concentrate(caster)',
          'vars.扎根环位 = ring',
          'if (ring === 2) status(caster, "扎根·定身", 1)',
          'else if (ring < 5) status(caster, "扎根·缠足", 1)',
          'else status(caster, "扎根", 1)',
          'heal(caster, p, {})',
          'hint("扎根：专注至多 1 分钟；施放时及每回合开始治疗自身 " + p + " 威力。2 环不能主动移动；3–4 环移动消耗 +1 倍；5 环起不再有敏捷豁免劣势。力量/体质豁免优势；视为拥有掩护（4 环起视为阻挡视线的障碍物，为后方队友提供掩护；6 环触及内友方视为接受掩护）。被击退时可额外力量豁免抵抗；被强制移动/传送将中止专注；回合外可主动使用 1 个反应提前结束专注。")'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'const r0 = Number(vars.扎根环位) || 0',
          'if (r0 > 0) {',
          '  const p0 = [0, 0, 85, 100, 115, 125, 130][r0] ?? 85',
          '  heal(caster, p0, {})',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  vars.扎根环位 = 0',
          '  removeStatus(caster, "扎根")',
          '  removeStatus(caster, "扎根·定身")',
          '  removeStatus(caster, "扎根·缠足")',
          '  hint("扎根：专注已结束，移除扎根状态。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 扑击
  {
    schema: IR_SCHEMA,
    id: 'official.pu-ji',
    name: '扑击',
    description:
      '2 环 110→175 格斗物理钝击（触及，使用物防计算攻击）：敏捷豁免失败倒地；3 环对体型更小目标优势；4 环自身体重更大时额外 +1 优势；5 环可选伤害修正 +1，但攻击后自身倒地并立刻结束回合；6 环可耗附赠动作+移动力飞跃 4m 扑击（必选 5 环追加效果，高度差追加坠落伤害），攻击倒地目标暴击阈值 -2。',
    meta: { ring: 2, power: 110, elemType: '格斗', psType: '物理', costPP: 60 },
    params: [
      { key: '体型更小', label: '3 环：目标体型小于自身（攻击获得优势）', type: 'bool', default: false },
      { key: '体重更大', label: '4 环：自身体重大于目标（额外 +1 优势）', type: 'bool', default: false },
      { key: '追加效果', label: '5 环：伤害修正 +1，攻击后自身倒地并立刻结束回合', type: 'bool', default: false },
      { key: '飞跃扑击', label: '6 环：耗 1 附赠动作+等量移动力飞跃 4m 扑击（必须触发 5 环追加效果）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'const mustExtra = (ring >= 5 && 追加效果) || (ring >= 6 && 飞跃扑击)',
          'for (const t of targets) {',
          '  const opts = { type: "格斗", aspect: "钝击", attack: "物防", upcastBonus: false }',
          '  let advN = 0',
          '  if (ring >= 3 && 体型更小) advN += 1',
          '  if (ring >= 4 && 体重更大) advN += 1',
          '  if (advN > 0) opts.adv = advN',
          '  if (mustExtra) opts.modifier = 1',
          '  if (ring >= 6 && t.hasStatus("倒地")) opts.critThreshold = 18',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && !save(t, "敏捷").ok) status(t, "倒地", 1)',
          '}',
          'if (mustExtra) {',
          '  status(caster, "倒地", 1)',
          '  hint("扑击：本次伤害修正 +1；攻击后自身倒地并立刻结束自身回合。")',
          '}',
          'if (ring >= 6 && 飞跃扑击) hint("扑击（6 环飞跃）：消耗 1 附赠动作与等量移动力，扑向 4m 内目标；与目标存在高度差时追加坠落效果（请手动结算）。")'
        ].join('\n')
      }
    ]
  },

  // 打嗝
  {
    schema: IR_SCHEMA,
    id: 'official.da-ge',
    name: '打嗝',
    description:
      '3 环（每短休 1 次，6 环 2 次）100（6 环 130）威力毒/酸属性特殊伤害（触及）：体质豁免失败获得中毒、溶解、破防、麻痹、困惑、畏缩、恍惚、腐蚀、信息素各 5 层（6 环 10 层），成功改为各 2 层（6 环 3 层）。',
    meta: { ring: 3, power: 100, elemType: '毒', costPP: 90, maxCharge: 1, maxChargeByRing: { 6: 2 }, chargeAt: '每短休' },
    params: [
      { key: '酸属性', label: '改为酸属性伤害（否则为毒属性）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 130 : 100',
          'const elem = 酸属性 ? "酸" : "毒"',
          'const list = ["中毒", "溶解", "破防", "麻痹", "困惑", "畏缩", "恍惚", "腐蚀", "信息素"]',
          'for (const t of targets) {',
          '  damage(t, p, { type: elem, attack: "特攻", noAttackRoll: true, upcastBonus: false })',
          '  const sv = save(t, "体质")',
          '  const n = ring >= 6 ? (sv.ok ? 3 : 10) : (sv.ok ? 2 : 5)',
          '  for (const s of list) status(t, s, n)',
          '}'
        ].join('\n')
      }
    ]
  }
]
