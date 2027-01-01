/**
 * 批次 20（20 招）：偷懒 / 充电 / 充电光束 / 光能脉冲 / 克命爪 / 全开猛撞 / 公正裁决 / 共振牵引 /
 * 冤冤相报 / 冰冷视线 / 冰冻牙 / 冰山风 / 冰旋 / 冰球 / 冰砾 / 冰锥 / 冷冻干燥 / 冷笑话 /
 * 冷锋 / 冷锋：普通攻击。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_20: MoveProgram[] = [
  // 偷懒
  {
    schema: IR_SCHEMA,
    id: 'official.tou-lan',
    name: '偷懒',
    description: '4 环（1 动作或 1 附赠动作，自身）：治疗自身 165 威力；若使用附赠动作，治疗修正 -1。',
    meta: { ring: 4, power: 165, elemType: '一般', costPP: 120 },
    params: [{ key: '附赠动作', label: '改用 1 个附赠动作施放（治疗修正 -1）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const mod = 附赠动作 ? -1 : 0',
          'if (附赠动作) resource(caster, "bonusAction", -1)',
          'heal(caster, 165, { modifier: mod })',
          'hint("偷懒：治疗自身 165 威力" + (mod !== 0 ? "（附赠动作施放，治疗修正 -1）" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 充电
  {
    schema: IR_SCHEMA,
    id: 'official.chong-dian',
    name: '充电',
    description:
      '1 环（1 动作，自身，专注至多 1 分钟）：专注期间当你使用不需要专注的电属性招式时，该招式伤害修正 +1 且攻击获得优势，随后终止对本招式的专注。',
    meta: { ring: 1, power: 0, elemType: '电', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '充电', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'status(caster, "充电", 10)',
          'hint("充电：专注至多 1 分钟。专注期间你使用不需要专注的电属性招式时，该招式伤害修正 +1 且攻击获得优势，随后终止对本招式的专注（请手动结束专注）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && caster.hasStatus("充电")) removeStatus(caster, "充电")'
        ].join('\n')
      }
    ]
  },

  // 充电光束
  {
    schema: IR_SCHEMA,
    id: 'official.chong-dian-guang-shu',
    name: '充电光束',
    description:
      '1 环 50→100 电特殊（12m 受威胁）：发射后进行 DC 12+环位 施法属性技术检定，成功获得可叠加特攻 +15（3 环 +20），上限 +35（3 环 +50）；5 环检定掷骰 ≥20 时额外视为不耗动作与 PP 使用一次 1 环「充电」（仅持续 2 回合）。',
    meta: { ring: 1, power: 50, elemType: '电', psType: '特殊', costPP: 30 },
    params: [
      { key: '检定结果', label: '发射后施法属性技术检定（DC 12+环位）：「未检定」/「成功」/「失败」', type: 'string', default: '未检定' },
      { key: '检定掷骰', label: '5 环：技术检定最终掷骰值（≥20 时额外获得瞬发充电）', type: 'number', default: 0 }
    ],
    vars: [{ key: '充电特攻', label: '充电光束累计获得的特攻修正', scope: 'caster', initial: 0, lifetime: 'encounter' }],
    target: { mode: 'manual' },
    statuses: [
      { name: '充电·瞬发', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 5 ? 100 : ring >= 3 ? 85 : 50',
          'const gain = ring >= 3 ? 20 : 15',
          'const cap = ring >= 3 ? 50 : 35',
          'for (const t of targets) {',
          '  damage(t, p, { type: "电", upcastBonus: false })',
          '}',
          'if (String(检定结果) === "成功") {',
          '  const cur = Number(vars.充电特攻) || 0',
          '  const add = Math.max(0, Math.min(gain, cap - cur))',
          '  if (add > 0) {',
          '    vars.充电特攻 = cur + add',
          '    attrMod(caster, "特攻", add)',
          '  }',
          '  hint("充电光束：技术检定成功（DC " + (12 + ring) + "）→ 特攻 +" + add + "（累计 " + (cur + add) + " / 上限 " + cap + "）。")',
          '  if (ring >= 5 && (Number(检定掷骰) || 0) >= 20) {',
          '    status(caster, "充电·瞬发", 2)',
          '    hint("5 环：属性检定最终掷骰 ≥ 20 → 额外视为不消耗动作与 PP 对自身使用一次 1 环「充电」（不需专注，仅持续 2 回合，强化一次电属性招式后提前结束）。")',
          '  }',
          '} else if (String(检定结果) === "失败") {',
          '  hint("充电光束：技术检定失败（DC " + (12 + ring) + "）→ 未获得特攻提升。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 光能脉冲
  {
    schema: IR_SCHEMA,
    id: 'official.guang-neng-mai-chong',
    name: '光能脉冲',
    description:
      '3 环（每短休 1 次）150→190 光耀特殊（12m 指定点半径 3m，5 环 4m）：敏捷豁免失败受伤并获 3 层破防，成功修正 -2；4 环起生成 5 回合「耀光区域」：区域内开始回合或首次进入者受 50 威力光耀特殊状态伤害，感知豁免失败 +3 层破防；6 环改为 5 回合冷却，区域内破防/诅咒不自然衰减且每次受光耀伤害 +1 层破防。',
    meta: { ring: 3, power: 150, elemType: '光耀', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 150, 165, 180, 190][ring] ?? 150',
          'const rad = ring >= 5 ? 4 : 3',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'hint("光能脉冲：12m 内指定点周围 " + rad + "m 半径范围内所有目标（请用瞄准点并把范围内目标选中）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "光耀", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(t, "破防", 3)',
          '}',
          'if (ring >= 4) {',
          '  zone.create({ name: "耀光区域", radius: rad, center: centerPt, rounds: 5, maxPerOwner: 1 })',
          '  hint("光能脉冲：已生成与伤害范围等大的「耀光区域」（最多持续 5 回合）。区域内开始回合或每回合首次进入者受 50 威力光耀特殊状态伤害，若感知豁免失败则 +3 层破防。" + (ring >= 6 ? "6 环：区域内目标破防与诅咒层数不会自然减少，且每受到一次光耀属性伤害会 +1 层破防（请手动追加）。" : ""))',
          '}',
          'if (ring >= 6) {',
          '  setCooldown(caster, moveName, 5)',
          '  hint("6 环：本招式不受每短休一次限制，改为 5 回合冷却（已设置冷却 5 回合）。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "耀光区域")) {',
          '  damage(target, 50, { type: "光耀", noAttackRoll: true, upcastBonus: false })',
          '  if (!save(target, "感知").ok) status(target, "破防", 3)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 克命爪
  {
    schema: IR_SCHEMA,
    id: 'official.ke-ming-zhua',
    name: '克命爪',
    description:
      '1 环 85→175 毒物理挥砍（触及）：受伤目标体质豁免失败 +2 层自选状态（中毒/麻痹/瞌睡，2 环 3 层、6 环 5 层，3 环起可选灼伤/冻伤、5 环起可选溶解/破防，6 环可自选两种）；3 环起豁免成功则目标下一次体质豁免劣势；4 环可用攻击动作。',
    meta: { ring: 1, power: 85, elemType: '毒', psType: '物理', costPP: 30 },
    params: [
      { key: '状态1', label: '体质豁免失败时附加的状态：中毒/麻痹/瞌睡（3 环 +灼伤/冻伤；5 环 +溶解/破防）', type: 'string', default: '中毒' },
      { key: '状态2', label: '6 环：第二个附加状态（「无」表示不附加）', type: 'string', default: '无' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const layers = ring >= 6 ? 5 : ring >= 2 ? 3 : 2',
          'const optsList = ["中毒", "麻痹", "瞌睡", "灼伤", "冻伤", "溶解", "破防"]',
          'const s1 = optsList.indexOf(String(状态1)) >= 0 ? String(状态1) : "中毒"',
          'const s2 = optsList.indexOf(String(状态2)) >= 0 ? String(状态2) : ""',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  damage(t, p, { type: "毒", aspect: "挥砍", upcastBonus: false })',
          '  const sv = save(t, "体质")',
          '  if (!sv.ok) {',
          '    status(t, s1, layers)',
          '    if (ring >= 6 && s2 && s2 !== s1) status(t, s2, layers)',
          '  } else if (ring >= 3) {',
          '    hint(t.name + "：3 环体质豁免成功 → 其下一次体质豁免（不限于本招式）具有劣势。")',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环起：可用 1 个攻击动作施放本招式。")'
        ].join('\n')
      }
    ]
  },

  // 全开猛撞
  {
    schema: IR_SCHEMA,
    id: 'official.quan-kai-meng-zhuang',
    name: '全开猛撞',
    description:
      '2 环 90→140 格斗物理钝击（3m，3 环 4m、6 环 6m）：消耗等量移动力冲撞第一个目标，不触发借机攻击；若属性克制加成 >0 则伤害修正 +0.5；3 环不受受威胁影响且撞击后可继续移动；4 环撞击后对目标周围 1.5m（6 环 3m，不伤友方）其他目标造成本招式效果（修正 -6）；5 环目标智力豁免失败 +5 层看破。',
    meta: { ring: 2, power: 90, elemType: '格斗', psType: '物理', costPP: 60 },
    params: [{ key: '属性克制加成大于0', label: '本次攻击由属性克制带来的伤害修正加成 > 0（伤害修正 +0.5）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'const mod = 属性克制加成大于0 ? 0.5 : 0',
          'const main = targets[0]',
          'if (main) {',
          '  const opts = { type: "格斗", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '  if (ring >= 3) opts.ignoreMissPenalty = true',
          '  damage(main, p, opts)',
          '  if (ring >= 5 && !save(main, "智力").ok) status(main, "看破", 5)',
          '}',
          'if (ring >= 4) {',
          '  const rad = ring >= 6 ? 3 : 1.5',
          '  for (const o of targets) {',
          '    if (o.code === caster.code) continue',
          '    if (main && o.code === main.code) continue',
          '    if (ring >= 6 && isAlly(caster, o)) continue',
          '    damage(o, p, { type: "格斗", aspect: "钝击", modifier: mod - 6, upcastBonus: false })',
          '    if (ring >= 5 && !save(o, "智力").ok) status(o, "看破", 5)',
          '  }',
          '  hint("古老的大爆炸：第一个目标周围 " + rad + "m 内除目标与你外的所有目标（列表其余目标）受到本招式效果（伤害修正 " + (mod - 6) + "）" + (ring >= 6 ? "；6 环范围 3m 且不再伤害友方" : "") + "。")',
          '}',
          'hint("全开猛撞：" + (ring >= 6 ? "6m" : ring >= 3 ? "4m" : "3m") + " 内冲撞路径上第一个目标（列表第一个），消耗等量移动力且不触发借机攻击" + (ring >= 3 ? "；3 环起不受受威胁影响，撞击后可继续消耗移动力移动（无视主目标阻挡）" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 公正裁决
  {
    schema: IR_SCHEMA,
    id: 'official.gong-zheng-cai-jue',
    name: '公正裁决',
    description:
      '5 环（1 动作，12m 受威胁）：感知豁免失败受 180 威力光耀特殊伤害并进入严重破防，成功伤害修正 -2 且改为获得 10 层破防；必须属于守序侧或善良侧才能使用。',
    meta: { ring: 5, power: 180, elemType: '光耀', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("公正裁决：你必须属于守序侧或善良侧才能使用该招式。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "感知")',
          '  damage(t, 180, { type: "光耀", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) status(t, "严重破防", 1)',
          '  else status(t, "破防", 10)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 共振牵引
  {
    schema: IR_SCHEMA,
    id: 'official.gong-zhen-qian-yin',
    name: '共振牵引',
    description:
      '1 环（6m）：体质豁免失败 +5 层共振（3 环 10 层；5 环改为 1 回合震荡、成功也 +5 层共振）；升环环位每翻倍多指定 1 个目标。',
    meta: { ring: 1, power: 0, elemType: '力场', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const sv = save(t, "体质")',
          '  if (ring >= 5) {',
          '    if (!sv.ok) status(t, "震荡", 1)',
          '    else status(t, "共振", 5)',
          '  } else if (!sv.ok) {',
          '    status(t, "共振", ring >= 3 ? 10 : 5)',
          '  }',
          '}',
          'hint("共振牵引：升环施法时环位每翻倍可多指定 1 个目标。")'
        ].join('\n')
      }
    ]
  },

  // 冤冤相报
  {
    schema: IR_SCHEMA,
    id: 'official.yuan-yuan-xiang-bao',
    name: '冤冤相报',
    description:
      '1 环 70→140 幽灵特殊（12m 受威胁）：力量豁免失败物攻 -20；2 环起感知豁免失败 +3 层恍惚（6 环 5 层）；3 环起自上回合起目标伤害过你则 +0.5（5 环队友也可）；4 环可作反应反击（修正 -2）；6 环重创/严重状态则优势 +1 且豁免劣势，目标负面累积每 5 层 +0.5（至多 +3），可选 1.5m 范围攻击（修正 -2）。',
    meta: { ring: 1, power: 70, elemType: '幽灵', psType: '特殊', costPP: 30 },
    params: [
      { key: '目标上回合伤害我方', label: '3/5 环：自上回合起目标对你（5 环起含队友）造成过伤害或负面效果', type: 'bool', default: false },
      { key: '严重伤害或重创', label: '6 环：目标自上回合起造成伤害超过受击者最大 HP 20% 或施加严重状态', type: 'bool', default: false },
      { key: '负面状态层数', label: '6 环：目标身上高等复原术范围内负面累积状态层数（每 5 层 +0.5，至多 +3）', type: 'number', default: 0 },
      { key: '范围攻击', label: '6 环：改为对目标点周围 1.5m 所有目标生效（伤害修正 -2）', type: 'bool', default: false },
      { key: '反应反击', label: '4 环：受到攻击后以 1 个反应对攻击者施放（伤害修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'let mod = 0',
          'let adv = 0',
          'let disSave = 0',
          'if (ring >= 6 && 严重伤害或重创) { mod = 1; adv = 1; disSave = 1 }',
          'else if (ring >= 3 && 目标上回合伤害我方) mod = 0.5',
          'if (ring >= 6) mod += Math.min(3, Math.floor((Number(负面状态层数) || 0) / 5) * 0.5)',
          'if (ring >= 4 && 反应反击) mod -= 2',
          'if (ring >= 6 && 范围攻击) mod -= 2',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "力量").ok) attrMod(t, "物攻", -20)',
          '  const opts = { type: "幽灵", modifier: mod, upcastBonus: false }',
          '  if (adv > 0) opts.adv = adv',
          '  damage(t, p, opts)',
          '  if (ring >= 2) {',
          '    const svOpts = {}',
          '    if (disSave > 0) svOpts.dis = 1',
          '    if (!save(t, "感知", svOpts).ok) status(t, "恍惚", ring >= 6 ? 5 : 3)',
          '  }',
          '}',
          'hint("冤冤相报：伤害修正 " + (mod >= 0 ? "+" : "") + mod + (adv > 0 ? "，攻击具有优势" : "") + (disSave > 0 ? "，目标感知豁免具有劣势" : "") + "。" + (范围攻击 ? "范围攻击：1.5m 内所有其他目标（请选中）均受本招式影响。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 冰冷视线
  {
    schema: IR_SCHEMA,
    id: 'official.bing-leng-shi-xian',
    name: '冰冷视线',
    description:
      '1 环 70→140 超能力特殊（12m 受威胁）：智力豁免失败 +3 层寒冷（6 环 5 层，4 环再 +3/5 层困惑）；2 环可选冰属性；3 环可专注至多 1 分钟，专注期间每回合一次攻击动作可再用且优势、命中减值无效、目标豁免自动失败；5 环专注期间每成功一次后续伤害 +0.5（至多 +2）；6 环离开视野不中断专注。',
    meta: { ring: 1, power: 70, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [
      { key: '属性', label: '2 环起：选择伤害属性「超能力」或「冰」（属性一致加成随之变化）', type: 'string', default: '超能力' },
      { key: '保持专注', label: '3 环：使用后对本招式保持专注（至多 1 分钟）', type: 'bool', default: false },
      { key: '强化攻击', label: '3 环：专注期间每回合一次，本次攻击具有优势且命中减值无效、目标豁免自动失败', type: 'bool', default: false }
    ],
    vars: [{ key: '视线连击', label: '本次专注期间已成功使用次数', scope: 'caster', initial: 0, lifetime: 'encounter' }],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const ice = ring >= 2 && String(属性) === "冰"',
          'const type = ice ? "冰" : "超能力"',
          'const layers = ring >= 6 ? 5 : 3',
          'if (ring >= 3 && 保持专注) {',
          '  concentrate(caster)',
          '  vars.视线连击 = 0',
          '  hint("冰冷视线：专注至多 1 分钟，目标需一直在视野内" + (ring >= 6 ? "（6 环离开视野也不会中断）" : "（回合开始不在视野则专注自动中断）") + "；专注期间可用 1 个攻击动作对该目标再次使用本招式，每回合一次可使其优势、命中减值无效且目标豁免自动失败。")',
          '}',
          'let mod = 0',
          'if (ring >= 5) {',
          '  const n = Math.max(0, Math.min(4, Number(vars.视线连击) || 0))',
          '  mod = 0.5 * n',
          '}',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: type, modifier: mod, upcastBonus: false }',
          '  const powerUp = ring >= 3 && 强化攻击',
          '  if (powerUp) { opts.adv = 1; opts.ignoreMissPenalty = true }',
          '  damage(t, p, opts)',
          '  if (powerUp || !save(t, "智力").ok) {',
          '    status(t, "寒冷", layers)',
          '    if (ring >= 4) status(t, "困惑", layers)',
          '  }',
          '}',
          'if (ring >= 5) {',
          '  vars.视线连击 = Math.min(4, (Number(vars.视线连击) || 0) + 1)',
          '  hint("5 环：本次伤害修正 +" + mod + "（专注期间每次成功使用后后续 +0.5，至多 +2）。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) vars.视线连击 = 0'
        ].join('\n')
      }
    ]
  },

  // 冰冻牙
  {
    schema: IR_SCHEMA,
    id: 'official.bing-dong-ya',
    name: '冰冻牙',
    description:
      '1 环 85→175 冰物理穿刺（触及）：感知豁免失败 +2 层畏缩（6 环 4 层），对畏缩目标 +0.5；2 环体质豁免失败 +2 层流血（6 环 4 层，上限 10）；3 环 3m 且可飞扑（不耗移动力，5 环不招致借机）；4 环可用攻击动作；6 环畏惧+流血合计 ≥10 时飞扑 6m 且攻击优势。',
    meta: { ring: 1, power: 85, elemType: '冰', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const layers = ring >= 6 ? 4 : 2',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "冰", aspect: "穿刺", modifier: t.hasStatus("畏缩") ? 0.5 : 0, upcastBonus: false }',
          '  if (ring >= 6) {',
          '    const total = (Number(t.status("畏缩")) || 0) + (Number(t.status("流血")) || 0)',
          '    if (total >= 10) opts.adv = 1',
          '  }',
          '  damage(t, p, opts)',
          '  if (!save(t, "感知").ok) status(t, "畏缩", layers)',
          '  if (ring >= 2 && !save(t, "体质").ok) status(t, "流血", layers)',
          '}',
          'hint("冰冻牙：" + (ring >= 3 ? "施法距离 3m，目标不在触及内时不耗移动力飞扑至其身边" + (ring >= 5 ? "（不招致借机攻击）" : "（会招致借机攻击）") + "；" : "") + (ring >= 6 ? "6 环目标畏缩+流血合计 ≥10 层时飞扑距离延长至 6m 且本招式攻击具有优势；" : "") + (ring >= 4 ? "4 环起可用攻击动作施放。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 冰山风
  {
    schema: IR_SCHEMA,
    id: 'official.bing-shan-feng',
    name: '冰山风',
    description:
      '1 环 70→150 冰物理钝击（12m 受威胁，半径 3m，5 环 4m）：敏捷豁免失败伤害 +2 层畏缩（6 环 5 层），成功 -2，对畏缩 +0.5；2 环失败 +2 层寒冷（6 环 5 层）；3 环结冰地表 1 分钟；4 环力量豁免失败击退 3m；5 环可选不伤友方，或改为升起 2m×2m×2m 冰山（6 环可调尺寸）。',
    meta: { ring: 1, power: 70, elemType: '冰', psType: '物理', costPP: 30 },
    params: [
      { key: '冰山形态', label: '5 环：不造成伤害，改为在指定点升起冰山（6 环可调尺寸）', type: 'bool', default: false },
      { key: '不伤友方', label: '5 环：不对友方造成伤害与其他效果', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 115, 125, 140, 150][ring] ?? 70',
          'const rad = ring >= 5 ? 4 : 3',
          'if (ring >= 5 && 冰山形态) {',
          '  hint("冰山形态：改为在 12m 内指定点升起 2m×2m×2m 冰山（6 环尺寸 长/宽 2–4m、高 2–6m），区域内物体被抬升到冰山顶部；冰山表面视为结冰地表；冰山视为冰+岩石属性、拥有钝击易伤、复制你的战斗数据（HP/最大 HP 为你的 2 倍、PP 为 0）；同一施术者最多 1 座，一次长休后消失；被摧毁时上方生物过体操检定（友方 DC 10，中立/敌方 DC 等于法术豁免 DC）失败则倒地；可用 1 附赠动作直接破坏自己创造的冰山。")',
          '} else {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code) continue',
          '    if (ring >= 5 && 不伤友方 && isAlly(caster, t)) continue',
          '    const sv = save(t, "敏捷")',
          '    const mod = (t.hasStatus("畏缩") ? 0.5 : 0) + (sv.ok ? -2 : 0)',
          '    damage(t, p, { type: "冰", aspect: "钝击", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '    if (!sv.ok) {',
          '      status(t, "畏缩", ring >= 6 ? 5 : 2)',
          '      if (ring >= 2) status(t, "寒冷", ring >= 6 ? 5 : 2)',
          '      if (ring >= 4 && !save(t, "力量").ok) push(t, 3)',
          '    }',
          '  }',
          '  hint("冰山风：12m 内指定点周围 " + rad + "m 半径范围内所有目标（请选中范围内目标）。" + (ring >= 3 ? "3 环：范围内地面变为结冰地表，持续 1 分钟。" : ""))',
          '  if (ring >= 5) hint("5 环：可选择不对友方造成伤害与其他效果（请取消选择友方目标）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 冰旋
  {
    schema: IR_SCHEMA,
    id: 'official.bing-xuan',
    name: '冰旋',
    description:
      '2 环 50→85 冰物理钝击（4m，4 环 6m、6 环 12m；1 动作 + 等量移动力）：冲撞路径上所有目标，不受受威胁影响；可消除覆盖的普通/背景场地状态（敏捷对抗施法者，无施术者 DC 10）；3 环起冲撞范围变「滑冰地表」（DC = 法术豁免 DC，持续至长休，其上移动力 0.5 倍且不会因该地表倒地）；5 环范围宽度 +2m 且滑冰上移动不触发借机；6 环体质豁免失败 +5 层寒冷、滑冰上冲撞获得优势。',
    meta: { ring: 2, power: 50, elemType: '冰', psType: '物理', costPP: 60 },
    params: [{ key: '在滑冰地表冲撞', label: '6 环：在滑冰地表上冲撞（本招式攻击获得优势）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 50, 65, 70, 80, 85][ring] ?? 50',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "冰", aspect: "钝击", ignoreMissPenalty: true, upcastBonus: false }',
          '  if (ring >= 6 && 在滑冰地表冲撞) opts.adv = 1',
          '  damage(t, p, opts)',
          '  if (ring >= 6 && !save(t, "体质").ok) status(t, "寒冷", 5)',
          '}',
          'hint("冰旋：向 " + (ring >= 6 ? "12m" : ring >= 4 ? "6m" : "4m") + " 内冲撞至多该距离（消耗等量移动力），路径上所有目标（宽度为你占地宽度）受伤害；冲撞将影响路径上的普通场地状态，覆盖背景场地中心也可消除：" + (ring >= 5 ? "5 环起滑冰地表宽度为你占地宽度 +2m" : "3 环起冲撞范围变为滑冰地表（DC = 法术豁免 DC，持续至长休，其上移动力消耗 0.5 倍且不会因该地表倒地，4 环预备时体操自动成功）") + "；对每种场地状态进行一次敏捷对抗检定（无施术者 DC 10）成功则消除。" + (ring >= 5 ? "5 环：你在滑冰地表上移动不会触发借机攻击。" : "") + (ring >= 6 ? "6 环：滑冰地表上冲撞可 180 度掉头重复冲撞同一目标（需先冲锋至少 3m）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 冰球
  {
    schema: IR_SCHEMA,
    id: 'official.bing-qiu',
    name: '冰球',
    description:
      '0 环戏法（1 动作 + 1 附赠动作）：进入「冰球」状态至多 10 回合（可随时无消耗结束），期间无法使用其他招式/投掷/道具（可跳跃），移动不招致借机攻击；你的回合内首次进入触及范围或回合外每回合首次进入的目标受 60 威力冰物理钝击，每保持 1 回合伤害修正 +1；变圆状态再 +1 且优势；无法主动移动时中断。',
    meta: { ring: 0, power: 60, elemType: '冰', psType: '物理', costPP: 0 },
    params: [],
    vars: [{ key: '冰球回合数', label: '冰球已保持的回合数', scope: 'caster', initial: 0, lifetime: 'encounter' }],
    target: { mode: 'self' },
    statuses: [
      { name: '冰球', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, noOpportunity: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "冰球", 10)',
          'resource(caster, "bonusAction", -1)',
          'vars.冰球回合数 = 0',
          'hint("冰球：消耗 1 动作 + 1 附赠动作进入「冰球」状态（最多 10 回合，可在自己回合不消耗资源结束）；期间无法使用其他大部分招式/法术与投掷、使用道具，但可跳跃，移动不招致借机攻击。你的回合内首次进入你触及范围、或回合外每回合首次进入的目标受 60 威力冰物理钝击（每保持 1 回合伤害修正 +1；变圆时再 +1 且攻击具有优势）。若陷入束缚/倒地/移动力 0/被擒抱等无法主动移动，请手动移除「冰球」状态。")'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: ['if (caster.hasStatus("冰球")) addVar(caster, "冰球回合数", 1)'].join('\n')
      },
      {
        on: 'onEnterReach',
        code: [
          'if (caster.hasStatus("冰球") && target.code !== caster.code) {',
          '  const held = Math.min(10, Number(vars.冰球回合数) || 0)',
          '  const isBall = caster.hasStatus("变圆")',
          '  const mod = held + (isBall ? 1 : 0)',
          '  const opts = { type: "冰", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '  if (isBall) opts.adv = 1',
          '  damage(target, 60, opts)',
          '  hint("冰球：" + target.name + " 进入触及范围，受到 60 威力冰物理钝击（修正 +" + mod + (isBall ? "，含变圆 +1 与优势" : "") + "）。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "冰球") {',
          '  vars.冰球回合数 = 0',
          '  hint("冰球状态结束。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 冰砾
  {
    schema: IR_SCHEMA,
    id: 'official.bing-li',
    name: '冰砾',
    description: '0 环戏法（1 动作，12m 受威胁）：35 威力冰物理挥砍；体质豁免失败 +1 层寒冷。',
    meta: { ring: 0, power: 35, elemType: '冰', psType: '物理', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  damage(t, 35, { type: "冰", aspect: "挥砍", upcastBonus: false })',
          '  if (!save(t, "体质").ok) status(t, "寒冷", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 冰锥
  {
    schema: IR_SCHEMA,
    id: 'official.bing-zhui',
    name: '冰锥',
    description:
      '1 环（6m 受威胁）：生成 1+1d4（4 环 2+1d4）枚冰锥各 25→50 冰物理穿刺（每升一环 +5）；2 环可专注储存至多 5（4 环 6、6 环 8）枚，受击前消耗 1 枚回避 +2（6 环 +5）；3 环攻击后敏捷豁免失败每命中 1 层流血（上限 10）；5 环体质豁免失败每命中 1 层寒冷。',
    meta: { ring: 1, power: 25, elemType: '冰', psType: '物理', costPP: 30 },
    params: [{ key: '储存数量', label: '2 环：不立即射出的冰锥储存数量（最多 5，4 环 6、6 环 8）', type: 'number', default: 0 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 25 + 5 * (ring - 1)',
          'const total = (ring >= 4 ? 2 : 1) + randInt(1, 4)',
          'const storeMax = ring >= 6 ? 8 : ring >= 4 ? 6 : 5',
          'const store = ring >= 2 ? Math.max(0, Math.min(storeMax, total, Number(储存数量) || 0)) : 0',
          'const fire = total - store',
          'for (const t of targets) {',
          '  let hits = 0',
          '  for (let i = 0; i < fire; i++) {',
          '    const r = damage(t, p, { type: "冰", aspect: "穿刺", upcastBonus: false })',
          '    if (r.hit) hits++',
          '  }',
          '  if (ring >= 3 && hits > 0 && !save(t, "敏捷").ok) status(t, "流血", Math.min(10, hits))',
          '  if (ring >= 5 && hits > 0 && !save(t, "体质").ok) status(t, "寒冷", hits)',
          '}',
          'hint("冰锥：生成 " + total + " 枚，射出 " + fire + " 枚" + (store > 0 ? "，储存 " + store + " 枚（专注维持，最多 " + storeMax + " 枚；受击前消耗 1 枚使该次攻击回避 +" + (ring >= 6 ? 5 : 2) + "；可用 1 附赠动作射出任意数量，一回合最多 5 枚；中断专注全部消失）" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 冷冻干燥
  {
    schema: IR_SCHEMA,
    id: 'official.leng-dong-gan-zao',
    name: '冷冻干燥',
    description:
      '2 环 90→140 冰特殊（12m 受威胁）：体质豁免失败 +2 层寒冷（5 环 3 层）；对水属性目标相克伤害修正 +2；3 环目标有干燥时 +0.5 且可改为赋予干燥；4/6 环目标有潮湿时可在伤害前豁免并消耗潮湿（最多 10 层），每层额外 +1（6 环 +2）层寒冷/干燥且伤害修正 +0.1（6 环 +0.2）；6 环叠加可突破 10 层至 20 层。',
    meta: { ring: 2, power: 90, elemType: '冰', psType: '特殊', costPP: 60 },
    params: [
      { key: '转为干燥', label: '3 环：体质豁免失败改为赋予干燥而非寒冷', type: 'bool', default: false },
      { key: '消耗潮湿', label: '4 环：目标有潮湿时在伤害前消耗其潮湿层数换取额外寒冷/干燥与伤害修正', type: 'bool', default: false },
      { key: '消耗层数', label: '4 环：消耗的潮湿层数（最多 10 层）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'const dry = ring >= 3 && 转为干燥',
          'const layers = ring >= 5 ? 3 : 2',
          'const stName = dry ? "干燥" : "寒冷"',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const water = (t.types || []).indexOf("水") >= 0',
          '  let mod = water ? 2 : 0',
          '  if (ring >= 3 && t.hasStatus("干燥")) mod += 0.5',
          '  let consume = 0',
          '  if (ring >= 4 && 消耗潮湿 && t.hasStatus("潮湿")) {',
          '    const have = Number(t.status("潮湿")) || 0',
          '    consume = Math.max(0, Math.min(10, have, Number(消耗层数) || 0))',
          '    if (consume > 0) {',
          '      mod += (ring >= 6 ? 0.2 : 0.1) * consume',
          '      removeStatus(t, "潮湿", consume)',
          '    }',
          '  }',
          '  damage(t, p, { type: "冰", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (!save(t, "体质").ok) {',
          '    status(t, stName, layers)',
          '    if (consume > 0) status(t, stName, consume * (ring >= 6 ? 2 : 1))',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环/6 环：消耗潮湿 " + (ring >= 4 ? "每层额外 1 层（6 环 2 层）寒冷或干燥并 +0.1（6 环 +0.2）伤害修正" : "") + "；6 环通过转化潮湿赋予的寒冷/干燥可突破 10 层上限至 20 层（20 层寒冷将转化为冻结）。")'
        ].join('\n')
      }
    ]
  },

  // 冷笑话
  {
    schema: IR_SCHEMA,
    id: 'official.leng-xiao-hua',
    name: '冷笑话',
    description:
      '1 环（触及）：感知豁免失败 +5 层寒冷且直到其下一回合开始不能使用任何反应（智力≥4 且能听懂）；2 环追加移动力 -4m 2 回合；3 环追加专注豁免失败中断专注；4 环禁反应用延长至下下回合开始；5 环施放后获得本回合 3m 移动力且本回合移动不招致借机；6 环禁反应用期间智力/感知/魅力检定与豁免劣势。',
    meta: { ring: 1, power: 0, elemType: '冰', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '冷笑话·冻僵', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -4 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("冷笑话：目标智力必须 ≥4 且能听懂你的话。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "感知").ok) {',
          '    status(t, "寒冷", 5)',
          '    if (ring >= 2) status(t, "冷笑话·冻僵", 2)',
          '    if (ring >= 3) concentrationSave(t, 0, moveDC())',
          '    hint(t.name + "：直到其" + (ring >= 4 ? "下下" : "下一") + "回合开始不能使用任何反应" + (ring >= 6 ? "；期间其智力/感知/魅力相关技术检定与豁免具有劣势（请手动处理）" : "") + "。")',
          '  }',
          '}',
          'if (ring >= 5) {',
          '  resource(caster, "mov", 3)',
          '  setNoOpportunity(caster, true)',
          '  hint("5 环：获得本回合额外 3m 移动力，且本回合移动不会招致借机攻击。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 冷锋
  {
    schema: IR_SCHEMA,
    id: 'official.leng-feng',
    name: '冷锋',
    description:
      '1 环 85→175 冰物理穿刺（触及）：体质豁免失败 +2 层寒冷（5 环 3 层）；2 环预备自动获冷锋：普通攻击；3 环起普通攻击对有本招式寒冷的目标 +1 层流血（上限 5）；4 环目标有寒冷时其流血不自然减少（驱散流血可耗 3 层寒冷无效化）；6 环普通攻击额外 +1 层寒冷且流血伤害修正改为 +0.5+0.1×流血层数（最多 5 层）。',
    meta: { ring: 1, power: 85, elemType: '冰', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const cold = ring >= 5 ? 3 : 2',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "冰", aspect: "穿刺", upcastBonus: false })',
          '  if (!save(t, "体质").ok) status(t, "寒冷", cold)',
          '}',
          'if (ring >= 2) hint("2 环起：预备本招式时自动获得相同环位的固有招式「冷锋：普通攻击」，解除预备时移除。")',
          'if (ring >= 3) hint("3 环起：受到冷锋：普通攻击的目标若身上有本招式附加的寒冷，则获得 1 层流血（普通攻击最多叠加至 5 层）。")',
          'if (ring >= 4) hint("4 环：被本招式施加寒冷的目标只要仍有寒冷，其流血不会自然减少；流血即将被驱散时（含协助/次级复原术），可消耗 3 层寒冷使该次驱散无效化。")',
          'if (ring >= 6) hint("6 环：冷锋：普通攻击造成伤害后额外 +1 层寒冷（不视为本招式附加）；若目标同时有流血与本招式附加的寒冷，流血带来的伤害修正改为 +(0.5 + 0.1×流血层数)，最多计入 5 层。")'
        ].join('\n')
      }
    ]
  },

  // 冷锋：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.leng-feng-pu-tong-gong-ji',
    name: '冷锋：普通攻击',
    description: '2 环 110→175 冰物理穿刺（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '冰', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  damage(t, p, { type: "冰", aspect: "穿刺", upcastBonus: false })',
          '}',
          'hint("冷锋：普通攻击：视为一次近战徒手或近战武器普通攻击。")'
        ].join('\n')
      }
    ]
  }
]
