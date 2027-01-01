/**
 * batch-15：第七世代收尾 13 招 + 第五世代前 7 招（共 20 招）。
 * 含多环攻击（跺脚 / 迎头一击 / 钢拳双击 / 陷阱甲壳 / 麻麻刺刺 / 龙锤 / V 热焰 / 下盘踢 /
 * 交错火焰 / 交错闪电 / 伏特替换 / 元素誓约）、场地（青草 / 龙之）、辅助治疗（速度互换 / 集沙 /
 * 鸟嘴加农炮两式 / 交换场地 / 鳞片噪音）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_15: MoveProgram[] = [
  // 跺脚
  {
    schema: IR_SCHEMA,
    id: 'official.duo-jiao',
    name: '跺脚',
    description:
      '2 环 70（4 环 90）地面物理钝击（自身周围 3m，4 环 6m 全部目标）：自你上回合起骰出过大失败则修正 +2 且攻击优势，否则攻击劣势；4 环有大失败时受伤目标敏捷豁免失败倒地。',
    meta: { ring: 2, power: 70, elemType: '地面', psType: '物理', costPP: 60 },
    params: [{ key: '有大失败', label: '自你上个回合开始至今，任意攻击掷骰/豁免/检定中骰出过大失败', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 4 ? 90 : 70',
          'const had = 有大失败',
          'const rad = ring >= 4 && had ? 6 : 3',
          'hint("跺脚：自身周围 " + rad + "m 范围内所有目标（请选中范围内目标）；" + (had ? "有大失败 → 伤害修正 +2 且攻击具有优势" : "无大失败 → 攻击具有劣势") + "。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const opts = { type: "地面", aspect: "钝击", modifier: had ? 2 : 0, upcastBonus: false }',
          '  if (had) opts.adv = 1',
          '  else opts.dis = 1',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 4 && had && r.damage > 0 && !save(t, "敏捷").ok) status(t, "倒地", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 迎头一击
  {
    schema: IR_SCHEMA,
    id: 'official.ying-tou-yi-ji',
    name: '迎头一击',
    description:
      '3 环（1 动作或作为借机攻击的 1 反应，触及）：敏捷豁免失败受 135 威力虫物理钝击伤害、成功修正 -2（视为近战徒手/武器普通攻击）；未通过敏捷豁免的目标受伤后额外感知豁免，失败则震慑 1 回合（每生物每长休仅一次）。',
    meta: { ring: 3, power: 135, elemType: '虫', psType: '物理', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("迎头一击：3 环触及；可用 1 动作，或作为借机攻击以 1 反应发动（不受环位限制）；伤害视为近战徒手或武器普通攻击，性相随武器/肢体（默认钝击）。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, 135, { type: "虫", aspect: "钝击", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok && r.damage > 0) {',
          '    if (!save(t, "感知").ok) {',
          '      status(t, "震慑", 1)',
          '      hint(t.name + " 额外感知豁免失败：陷入震慑 1 回合（每个生物每长休只会因迎头一击震慑一次，不管来自哪个施术者，请手动确认）。")',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 速度互换（边界型）
  {
    schema: IR_SCHEMA,
    id: 'official.su-du-hu-huan',
    name: '速度互换',
    description:
      '1 环（1 附赠动作，12m，每短休次数 = 环位）：仅下一轮内你与目标的先攻检定结果值互换；非自愿目标可魅力豁免成功则互换失败；永久升环提升次数，临时升环无效。',
    meta: { ring: 1, power: 0, elemType: '超能力', psType: '特殊', costPP: 30, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("速度互换：1 附赠动作，12m 内你能看见的目标；仅在下一轮中你与目标的先攻检定结果值互换（请手动记录并在下一轮应用）；非自愿目标可进行魅力豁免，成功则互换失败；每短休使用次数等于该招式环位（永久升环提升次数，临时升环无效；本工具次数先按 1 次记录，请手动按环位核对）。")',
          'for (const t of targets) {',
          '  if (!save(t, "魅力").ok) hint(t.name + " 魅力豁免失败：下一轮先攻与你互换（请手动处理）。")',
          '  else hint(t.name + " 魅力豁免成功：互换失败。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 钢拳双击
  {
    schema: IR_SCHEMA,
    id: 'official.gang-quan-shuang-ji',
    name: '钢拳双击',
    description:
      '3 环 65→85 钢物理钝击（触及）×2 次：受伤 ≥1 次的目标结束后体质豁免失败，每次受伤获得 2 层共振（5 环 3 层）；4 环起可打 2 个不同目标，或附赠动作 + 6m 移动力回旋攻击触及内所有目标两次（修正 -1）；6 环单一目标双拳全中时豁免失败改为震荡 1 回合，回旋时还可移动至多 3m。',
    meta: { ring: 3, power: 65, elemType: '钢', psType: '物理', costPP: 90 },
    params: [
      { key: '回旋攻击', label: '4 环起：额外消耗 1 附赠动作与 6m 移动力，对触及内所有目标各攻击两次（伤害修正 -1）', type: 'bool', default: false },
      { key: '额外移动', label: '6 环回旋：额外消耗的移动力（最多 3m）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 65, 75, 80, 85][ring] ?? 65',
          'if (ring >= 4 && 回旋攻击) {',
          '  resource(caster, "bonusAction", -1)',
          '  resource(caster, "mov", -6)',
          '  if (ring >= 6) {',
          '    const extra = Math.min(3, Math.max(0, Number(额外移动) || 0))',
          '    if (extra > 0) resource(caster, "mov", -extra)',
          '  }',
          '}',
          'const mod = ring >= 4 && 回旋攻击 ? -1 : 0',
          'hint("钢拳双击：对被选中的每个目标各进行两次近战普通攻击" + (ring >= 4 ? "（4 环起可分配给触及内不同目标；回旋攻击消耗 1 附赠 + 6m 移动力，修正 -1）" : "") + "；击颤（震荡）等请手动处理。")',
          'for (const t of targets) {',
          '  let hits = 0',
          '  for (let i = 0; i < 2; i++) {',
          '    const r = damage(t, p, { type: "钢", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '    if (r.hit) hits += 1',
          '  }',
          '  if (hits > 0 && !save(t, "体质").ok) {',
          '    const single = targets.length === 1 && !回旋攻击',
          '    if (ring >= 6 && single && hits === 2) {',
          '      status(t, "震荡", 1)',
          '    } else {',
          '      const per = ring >= 5 ? 3 : 2',
          '      status(t, "共振", per * hits)',
          '    }',
          '  }',
          '  hint("钢拳双击：" + t.name + " 命中 " + hits + " 次。")',
          '}',
          'if (ring >= 6 && 回旋攻击) hint("钢拳双击 6 环回旋：若还有额外移动力可再消耗等量移动力移动至多 3m，期间进入你触及范围的目标也受到本招式攻击（不招致借机攻击；请手动处理）。")'
        ].join('\n')
      }
    ]
  },

  // 陷阱甲壳
  {
    schema: IR_SCHEMA,
    id: 'official.xian-jing-jia-qiao',
    name: '陷阱甲壳',
    description:
      '2 环 70（4 环 120、6 环 140）火物理钝击：受触及内攻击后可用反应引爆甲壳，对触及内除你外所有目标结算；或 1 动作在 6m 内未被占据地点放置持续 1 分钟的地雷甲壳（最多 1 个，6 环 3 个且隐形），目标进入时 1.5m 内爆炸（敏捷豁免失败受伤、成功修正 -2）；4 环起敌方站在甲壳上自动豁免失败、友方伤害 -2 且自动通过豁免。',
    meta: { ring: 2, power: 70, elemType: '火', psType: '物理', costPP: 60 },
    params: [
      { key: '形态', label: '形态：地雷（放置）/ 反应引爆 / 地雷引爆（对 1.5m 内目标结算）', type: 'string', default: '地雷' },
      { key: '目标在甲壳上', label: '地雷引爆 4 环起：敌方目标站在甲壳占据空间上（敏捷豁免自动失败）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 140 : ring >= 4 ? 120 : 70',
          'if (形态 === "反应引爆") {',
          '  hint("陷阱甲壳·反应引爆：受到来自触及范围内的攻击后以 1 反应引爆甲壳，对触及范围内除你之外所有目标造成伤害（请选中范围内其他目标）。")',
          '  for (const t of targets) {',
          '    if (t.code === caster.code) continue',
          '    const mod = ring >= 4 && isAlly(caster, t) ? -2 : 0',
          '    damage(t, p, { type: "火", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  }',
          '} else if (形态 === "地雷") {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "陷阱甲壳", radius: 0.5, center: centerPt, rounds: 10, maxPerOwner: ring >= 6 ? 3 : 1 })',
          '  hint("陷阱甲壳·地雷：在 6m 内未被占据地点放置地雷甲壳（占据 1m×1m，持续至多 1 分钟/10 回合，最多同时 " + (ring >= 6 ? 3 : 1) + " 个，新放置时最旧的失效）。当任意目标进入其空间时爆炸：1.5m 内所有目标敏捷豁免失败受 " + p + " 威力火物理钝击、成功修正 -2（4 环：站在甲壳上的敌方自动失败；友方受到伤害修正 -2 且自动通过所有豁免；6 环：甲壳隐形，1.5m 内目标需智力/感知对抗你的施法属性检定成功才发现）。触发时请再次施放并选择「地雷引爆」结算。")',
          '} else {',
          '  hint("陷阱甲壳·地雷引爆：对 1.5m 内所有目标结算爆炸（请选中范围内目标）。")',
          '  for (const t of targets) {',
          '    const ally = t.code === caster.code || isAlly(caster, t)',
          '    const fail = !ally && ring >= 4 && 目标在甲壳上',
          '    const ok = ally ? true : fail ? false : save(t, "敏捷").ok',
          '    let mod = ok ? -2 : 0',
          '    if (ring >= 4 && ally) mod -= 2',
          '    damage(t, p, { type: "火", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 集沙
  {
    schema: IR_SCHEMA,
    id: 'official.ji-sha',
    name: '集沙',
    description:
      '2 环 110→175 治疗自身（地面）：环境 ≥5 层沙尘暴时修正 +1（4 环起每 5 层 +1 最多 +2）；6 环可用附赠动作施放（修正 -2），并可消耗至多 5 层沙尘暴（每层 +0.4，若有施术者需先对抗检定）。',
    meta: { ring: 2, power: 110, elemType: '地面', psType: '特殊', costPP: 60 },
    params: [
      { key: '附赠动作施放', label: '6 环：改为 1 附赠动作施放（伤害修正 -2）', type: 'bool', default: false },
      { key: '消耗沙尘暴', label: '6 环：消耗的环境沙尘暴层数（最多 5，每层 +0.4；有施术者需先对抗成功）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 175 : ring >= 4 ? 150 : 110',
          'const dust = Number(env.get("沙尘暴")) || 0',
          'let mod = 0',
          'if (ring >= 4) mod += Math.min(2, Math.floor(dust / 5))',
          'else if (dust >= 5) mod += 1',
          'if (ring >= 6 && 附赠动作施放) {',
          '  resource(caster, "bonusAction", -1)',
          '  mod -= 2',
          '}',
          'const use = ring >= 6 ? Math.min(5, Math.max(0, Math.min(dust, Math.floor(Number(消耗沙尘暴) || 0)))) : 0',
          'mod += use * 0.4',
          'if (use > 0) env.add("沙尘暴", -use)',
          'heal(caster, p, { power: true, type: "地面", modifier: mod })',
          'hint("集沙：对自身治疗 " + p + " 威力地面（当前沙尘暴 " + dust + " 层，伤害修正 " + (mod >= 0 ? "+" : "") + mod.toFixed(1) + "）；" + (use > 0 ? "已消耗 " + use + " 层沙尘暴（若有对应施术者需先进行施法关键属性对抗，请手动确认）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 青草场地
  {
    schema: IR_SCHEMA,
    id: 'official.qing-cao-chang-di',
    name: '青草场地',
    description: '2 环（自身）：以自身为中心 30m 展开 5 层青草场地（5 环 10 层），持续 1 分钟；迷宫内房间影响整间，走廊沿走廊扩散且不进入房间。',
    meta: { ring: 2, power: 0, elemType: '草', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const layers = ring >= 5 ? 10 : 5',
          'env.set("青草场地", layers)',
          'log("青草场地：以你为中心 30m 内展开 " + layers + " 层青草场地，持续 1 分钟")',
          'hint("青草场地：在不可思议迷宫内，若你在房间则影响整个房间；若在走廊则沿走廊扩散计算距离且不进入房间。")',
          'remind("青草场地（1 分钟）", layers + " 层青草场地持续 1 分钟（10 回合），到期请手动移除。", { turns: 10, unit: "round" })'
        ].join('\n')
      }
    ]
  },

  // 鳞片噪音
  {
    schema: IR_SCHEMA,
    id: 'official.lin-pian-zao-yin',
    name: '鳞片噪音',
    description:
      '2 环 105→170 力场特殊伤害（前方 6m 锥状，4 环 9m）：感知豁免失败受伤并获 2 层畏缩（5 环改为震慑 1 回合），成功修正 -2；无法听见者自动通过；使用后自身物防 -45（可叠加）；3 环可选龙属性且不影响友方；4 环可选力量/敏捷改为力场物理伤害；6 环伤害 ≥1 目标获 85 威力龙/体质护盾（每多 1 目标修正 +1 最多 +4，3 回合）。',
    meta: { ring: 2, power: 105, elemType: '力场', psType: '特殊', costPP: 60 },
    params: [
      { key: '龙属性', label: '3 环起：改为造成龙属性伤害', type: 'bool', default: false },
      { key: '不影响友方', label: '3 环起：范围内友方不受本招式影响', type: 'bool', default: false },
      { key: '施法属性', label: '4 环起：施法关键属性（力量/敏捷/智力/感知/魅力；力量或敏捷改为力场物理伤害）', type: 'string', default: '力量' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 105, 130, 140, 155, 170][ring] ?? 105',
          'const type = ring >= 3 && 龙属性 ? "龙" : "力场"',
          'const physical = ring >= 4 && (施法属性 === "力量" || 施法属性 === "敏捷")',
          'const radius = ring >= 4 ? 9 : 6',
          'let damaged = 0',
          'hint("鳞片噪音：自身前方 " + radius + "m 锥状范围内所有目标（请选中范围目标）；无法听到声音的目标自动通过豁免；使用后自身获得物防 -45（可叠加）。")',
          'for (const t of targets) {',
          '  if (ring >= 3 && 不影响友方 && isAlly(caster, t) && t.code !== caster.code) continue',
          '  const sv = save(t, "感知")',
          '  const opts = { type: type, modifier: sv.ok ? -2 : 0, upcastBonus: false }',
          '  if (physical) opts.attack = "物攻"',
          '  if (ring >= 4) opts.mod = 施法属性',
          '  const r = damage(t, p, opts)',
          '  if (r.damage > 0) damaged += 1',
          '  if (!sv.ok && r.hit) {',
          '    if (ring >= 5) status(t, "震慑", 1)',
          '    else status(t, "畏缩", 2)',
          '  }',
          '}',
          'attrMod(caster, "物防", -45)',
          'if (ring >= 6 && damaged >= 1) {',
          '  const bonus = Math.min(4, damaged - 1)',
          '  shield(caster, 85, { power: true, type: "龙", mod: "体质", modifier: bonus })',
          '  hint("鳞片噪音 6 环：对 " + damaged + " 个生物造成伤害，获得 85 威力护盾（龙，体质，修正 +" + bonus + "，持续 3 回合）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 鸟嘴加农炮
  {
    schema: IR_SCHEMA,
    id: 'official.niao-zui-jia-nong-pao',
    name: '鸟嘴加农炮',
    description:
      '1 环（1 附赠动作 + 每环位 15 PP，专注至多 2 回合，6 环 1 分钟）：获得 1 回合「鸟嘴加热」；专注期间触及内目标攻击你时体质豁免失败获 2 层灼伤（3 环 3 层、5 环 5 层）；2 环专注期间获炎热/融化、灼伤/严重灼伤 +2 抗性；4 环专注豁免优势；6 环发射不再强制结束专注。',
    meta: { ring: 1, power: 0, elemType: '飞行', psType: '特殊', costPP: 15 },
    params: [],
    vars: [
      { key: '鸟嘴灼伤层数', label: '本次鸟嘴加农炮附加的灼伤层数', scope: 'caster', initial: 2, lifetime: 'encounter' },
      { key: '鸟嘴专注', label: '是否正在专注鸟嘴加农炮（1=是）', scope: 'caster', initial: 0, lifetime: 'encounter' }
    ],
    target: { mode: 'self' },
    statuses: [
      { name: '鸟嘴加热', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'const layers = ring >= 5 ? 5 : ring >= 3 ? 3 : 2',
          'status(caster, "鸟嘴加热", 1)',
          'vars.鸟嘴灼伤层数 = layers',
          'vars.鸟嘴专注 = 1',
          'hint("鸟嘴加农炮：消耗 " + (ring * 15) + " PP 与 1 附赠动作，开始加热鸟嘴（获得 1 回合「鸟嘴加热」状态），专注至多 " + (ring >= 6 ? "1 分钟" : "2 回合") + "。专注期间你的鸟嘴炽热：触及范围内目标攻击你时体质豁免失败获得 " + layers + " 层灼伤" + (ring >= 2 ? "；专注期间获得对炎热/融化、灼伤/严重灼伤的 +2 抗性" : "") + (ring >= 4 ? "；专注豁免优势" : "") + "。专注于本招式且不具有「鸟嘴加热」状态时，可使用对应环位的「鸟嘴加农炮：发射」" + (ring >= 6 ? "（发射不再强制结束专注，可一直发射）" : "并结束专注") + "。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (target.code === caster.code && Number(vars.鸟嘴专注) === 1 && attacker && attacker.code !== caster.code) {',
          '  if (distance(attacker, caster) <= 1.5) {',
          '    if (!save(attacker, "体质").ok) status(attacker, "灼伤", Math.max(2, Number(vars.鸟嘴灼伤层数) || 2))',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  vars.鸟嘴专注 = 0',
          '  hint("鸟嘴加农炮专注结束。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 鸟嘴加农炮：发射
  {
    schema: IR_SCHEMA,
    id: 'official.niao-zui-jia-nong-pao-fa-she',
    name: '鸟嘴加农炮：发射',
    description:
      '1 环 95→200 飞行物理穿刺（12m 受威胁，对应环位 PP 15/环）：体质豁免失败 2 层灼伤（3 环 3 层、5 环 5 层）；2 环可选火属性伤害；4 环起可用攻击动作；6 环可选爆开对目标点周围 1.5m 所有目标造成伤害（修正 -2）。',
    meta: { ring: 1, power: 95, elemType: '飞行', psType: '物理', costPP: 15 },
    params: [
      { key: '火属性', label: '2 环起：改为造成火属性伤害（STAB 随之改变）', type: 'bool', default: false },
      { key: '爆开', label: '6 环：命中时爆开，对目标点周围 1.5m 内所有目标造成伤害（修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 95, 125, 160, 175, 190, 200][ring] ?? 95',
          'const type = ring >= 2 && 火属性 ? "火" : "飞行"',
          'const layers = ring >= 5 ? 5 : ring >= 3 ? 3 : 2',
          'hint("鸟嘴加农炮：发射：12m（受威胁）单体（对应环位 PP " + (ring * 15) + "，需在专注鸟嘴加农炮且无「鸟嘴加热」时使用）；属性 " + type + "，命中后体质豁免失败获得 " + layers + " 层灼伤" + (ring >= 6 ? "；6 环爆开请把主目标放第一位并一并选中 1.5m 内目标（全部修正 -2）" : "") + "。")',
          'for (const t of targets) {',
          '  const opts = { type: type, aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 6 && 爆开) opts.modifier = -2',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && !save(t, "体质").ok) status(t, "灼伤", layers)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 麻麻刺刺
  {
    schema: IR_SCHEMA,
    id: 'official.ma-ma-ci-ci',
    name: '麻麻刺刺',
    description:
      '2 环 110→175 电物理钝击（触及）：感知豁免失败 3 层畏缩（5 环 5 层）；对畏缩目标修正 +0.5；3 环起额外体质豁免失败 3 层麻痹（5 环 5 层）、对麻痹目标修正 +0.5；4 环可用攻击动作；6 环预备时受触及内攻击可用反应消耗同 PP 使本次攻击修正 -2 并以修正 -6 反击。',
    meta: { ring: 2, power: 110, elemType: '电', psType: '物理', costPP: 60 },
    params: [{ key: '反应反击', label: '6 环：作为反应反击本次攻击（伤害修正 -6）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'hint("麻麻刺刺：触及目标；对畏缩目标伤害修正 +0.5，3 环起对麻痹目标再加 +0.5；6 环预备时受到触及内攻击可用 1 反应消耗同 PP 使本次攻击伤害修正 -2，并在每个攻击掷骰后以修正 -6 反击（请勾选「反应反击」结算本次反击）。")',
          'for (const t of targets) {',
          '  let mod = 0',
          '  if (t.hasStatus("畏缩")) mod += 0.5',
          '  if (ring >= 3 && t.hasStatus("麻痹")) mod += 0.5',
          '  if (ring >= 6 && 反应反击) mod -= 6',
          '  const r = damage(t, p, { type: "电", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  const layers = ring >= 5 ? 5 : 3',
          '  if (!save(t, "感知").ok) status(t, "畏缩", layers)',
          '  if (ring >= 3 && !save(t, "体质").ok) status(t, "麻痹", layers)',
          '}',
          'if (ring >= 4) hint("麻麻刺刺 4 环起可用攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 龙之场地
  {
    schema: IR_SCHEMA,
    id: 'official.long-zhi-chang-di',
    name: '龙之场地',
    description: '2 环（自身）：以自身为中心 30m 展开 5 层龙之场地（5 环 10 层），持续 1 分钟；迷宫内房间影响整间，走廊沿走廊扩散且不进入房间。',
    meta: { ring: 2, power: 0, elemType: '龙', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const layers = ring >= 5 ? 10 : 5',
          'env.set("龙之场地", layers)',
          'log("龙之场地：以你为中心 30m 内展开 " + layers + " 层龙之场地，持续 1 分钟")',
          'hint("龙之场地：在不可思议迷宫内，若你在房间则影响整个房间；若在走廊则沿走廊扩散计算距离且不进入房间。")',
          'remind("龙之场地（1 分钟）", layers + " 层龙之场地持续 1 分钟（10 回合），到期请手动移除。", { turns: 10, unit: "round" })'
        ].join('\n')
      }
    ]
  },

  // 龙锤
  {
    schema: IR_SCHEMA,
    id: 'official.long-chui',
    name: '龙锤',
    description:
      '3 环 135（6 环 175）龙物理钝击（触及）：单体伤害；或身体倾倒攻击前方区域（宽=占据空间边长、长=身高）所有目标（敏捷豁免失败受伤、成功修正 -2），之后自身倒地；6 环倾倒后额外感知豁免失败震慑 1 回合，并可进行 DC=12+环位 敏捷检定成功下回合不耗移动力站起。',
    meta: { ring: 3, power: 135, elemType: '龙', psType: '物理', costPP: 90 },
    params: [{ key: '身体倾倒', label: '改为身体倾倒攻击前方区域所有目标（之后自身倒地）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 175 : 135',
          'if (身体倾倒) {',
          '  hint("龙锤·身体倾倒：攻击前方区域（宽 = 你占据空间的边长，长 = 你的身高）内所有目标（请选中范围目标）；攻击后你进入倒地状态。")',
          '  for (const t of targets) {',
          '    const sv = save(t, "敏捷")',
          '    const r = damage(t, p, { type: "龙", aspect: "钝击", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '    if (ring >= 6 && r.hit && !sv.ok && !save(t, "感知").ok) status(t, "震慑", 1)',
          '  }',
          '  status(caster, "倒地", 1)',
          '  if (ring >= 6) {',
          '    if (check(caster, "敏捷", { dc: 12 + ring }).ok) hint("敏捷检定成功（DC " + (12 + ring) + "）：你下一回合可不消耗移动力地站起来（请手动处理）。")',
          '    else hint("敏捷检定失败（DC " + (12 + ring) + "）：下一回合站起仍需正常消耗移动力。")',
          '  }',
          '} else {',
          '  for (const t of targets) {',
          '    damage(t, p, { type: "龙", aspect: "钝击", upcastBonus: false })',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // V 热焰（V热焰）
  {
    schema: IR_SCHEMA,
    id: 'official.v-re-yan',
    name: 'V 热焰（V热焰）',
    description:
      '1 环 90→190 火物理钝击（3m，2 环 4m、4 环 6m）：消耗移动力冲刺至目标触及内（不招致借机）；使用后自身物防与特防 -45（可叠加），若将目标 HP 降至 0 则不下降；2 环不受受威胁影响；3 环可选优势/修正 +1/原始掷骰至少 10，但双防改为 -70（5 环允许双防低于 -45 时使用并获 1 层力竭）；4 环可跨地形冲刺；6 环可令目标体质豁免失败昏迷 1 回合（可选目标劣势、自身也豁免失败则同昏迷）。',
    meta: { ring: 1, power: 90, elemType: '火', psType: '物理', costPP: 30 },
    params: [
      { key: '全力一击', label: '3 环起：攻击优势 + 伤害修正 +1 + 原始掷骰至少 10，但本次双防下降改为 -70', type: 'bool', default: false },
      { key: '双防低于负45', label: '5 环：你的双防能力变化等级有一项低于 -45（仅 5 环起可配合全力一击）', type: 'bool', default: false },
      { key: '昏迷判定', label: '6 环：目标未处于昏迷时进行 DC=专注豁免难度 的体质豁免，失败昏迷 1 回合', type: 'bool', default: false },
      { key: '目标昏迷劣势', label: '6 环：令目标该体质豁免具有劣势（你也因此进行 DC=招式DC 的体质豁免，失败也昏迷 1 回合）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 120, 155, 165, 180, 190][ring] ?? 90',
          'hint("V 热焰：向 3m" + (ring >= 4 ? " / 6m" : ring >= 2 ? " / 4m" : "") + " 内目标冲刺至其触及内（消耗等量移动力，不招致周围目标借机攻击；4 环起可跨峡谷/高台等不可行走地形冲刺；请手动移动）。")',
          'const opts = { type: "火", aspect: "钝击", upcastBonus: false }',
          'if (ring >= 2) opts.ignoreMissPenalty = true',
          'if (ring >= 3 && 全力一击) {',
          '  opts.adv = 1',
          '  opts.modifier = 1',
          '  opts.naturalFloor = 10',
          '}',
          'let ko = false',
          'for (const t of targets) {',
          '  const before = t.hp',
          '  const r = damage(t, p, opts)',
          '  if (before > 0 && t.hp <= 0) ko = true',
          '  if (ring >= 6 && 昏迷判定 && r.damage > 0 && !t.hasStatus("昏迷")) {',
          '    const dc = concentrationDC(t, r.damage)',
          '    const svOpts = { dc: dc }',
          '    if (目标昏迷劣势) svOpts.dis = 1',
          '    if (!save(t, "体质", svOpts).ok) status(t, "昏迷", 1)',
          '  }',
          '}',
          'let drop = ring >= 3 && 全力一击 ? 70 : 45',
          'if (ring >= 3 && 全力一击 && 双防低于负45) {',
          '  if (ring < 5) hint("3 环特效：你的双防能力变化等级有一项低于 -45 时不能使用（本工具按参数判定，请确认）。")',
          '  else hint("V 热焰 5 环：双防低于 -45 时使用全力一击，你获得 1 层力竭（只能靠一次长休每次解除 1 层，请手动记录）。")',
          '}',
          'if (!ko) {',
          '  attrMod(caster, "物防", -drop)',
          '  attrMod(caster, "特防", -drop)',
          '  hint("V 热焰：使用后自身物防与特防 -" + drop + "（可叠加，已施加）。")',
          '} else {',
          '  hint("V 热焰：本次攻击将目标 HP 降至 0 或更低，不获得物防/特防下降。")',
          '}',
          'if (ring >= 6 && 昏迷判定 && 目标昏迷劣势) {',
          '  if (!save(caster, "体质", { dc: moveDC(), dis: 1 }).ok) status(caster, "昏迷", 1)',
          '  hint("V 热焰 6 环：你因令目标豁免劣势而进行 DC " + moveDC() + " 的体质豁免（劣势）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 下盘踢
  {
    schema: IR_SCHEMA,
    id: 'official.xia-pan-ti',
    name: '下盘踢',
    description:
      '1 环 65（3 环 100、5 环 125）格斗物理钝击（触及）：敏捷豁免失败倒地，即使成功也获得「踉跄」2 回合（5 环 3 回合）；3 环施法属性可选力量/敏捷并用攻击动作；5 环拥有踉跄的目标对本招式敏捷豁免劣势。',
    meta: { ring: 1, power: 65, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [{ key: '施法属性', label: '3 环起：施法关键属性（力量 / 敏捷）', type: 'string', default: '力量' }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '踉跄', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 敏捷: -1 } }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 65, 100, 100, 125, 125][ring] ?? 65',
          'hint("下盘踢：触及单体；3 环起施法属性可选力量/敏捷并用攻击动作施放；踉跄：移动消耗 +1 倍、敏捷豁免与体操检定劣势，陷入倒地/束缚/失能或协助动作可解除。")',
          'for (const t of targets) {',
          '  const svOpts = {}',
          '  if (ring >= 5 && t.hasStatus("踉跄")) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  const opts = { type: "格斗", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 3) opts.mod = 施法属性',
          '  damage(t, p, opts)',
          '  if (!sv.ok) status(t, "倒地", 1)',
          '  status(t, "踉跄", ring >= 5 ? 3 : 2)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 交换场地（边界型）
  {
    schema: IR_SCHEMA,
    id: 'official.jiao-huan-chang-di',
    name: '交换场地',
    description:
      '3 环（3m，6 环 6m）：1 动作与 3m 内自己或一个目标交换位置；或在自己/目标即将受攻击时以 1 反应与其交换（反应目标须为友方，6 环可对敌方但其魅力豁免 +1 优势）；不愿者可魅力豁免成功则失败。',
    meta: { ring: 3, power: 0, elemType: '超能力', psType: '特殊', costPP: 90 },
    params: [
      { key: '反应交换', label: '以 1 反应进行交换（须友方目标；6 环可对敌方）', type: 'bool', default: false },
      { key: '目标为敌方', label: '6 环反应：以敌方为目标（敌方魅力豁免 +1 优势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const dist = ring >= 6 ? 6 : 3',
          'hint("交换场地：施法距离 " + dist + "m；1 动作：与自己或距离内的一个目标交换位置；或在你自己/距离内目标即将受到攻击时以 1 反应与其交换位置（反应交换时目标必须是友方" + (ring >= 6 ? "；6 环起可以敌方为目标，但敌方魅力豁免获得 +1 优势" : "") + "）。位置交换请手动移动棋子。")',
          'for (const t of targets) {',
          '  const ally = t.code === caster.code || isAlly(caster, t)',
          '  if (反应交换 && ring < 6 && !ally) {',
          '    hint("3 环反应交换只能以友方为目标。")',
          '    continue',
          '  }',
          '  if (反应交换 || 目标为敌方) {',
          '    const svOpts = {}',
          '    if (ring >= 6 && 目标为敌方) svOpts.adv = 1',
          '    if (!save(t, "魅力", svOpts).ok) hint(t.name + " 魅力豁免失败：与你交换位置（请手动交换双方棋子位置）。")',
          '    else hint(t.name + " 魅力豁免成功：位置交换失败。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 交错火焰
  {
    schema: IR_SCHEMA,
    id: 'official.jiao-cuo-huo-yan',
    name: '交错火焰',
    description:
      '2 环 90→150 火特殊伤害（12m 受威胁，指定点 3m 半径）：敏捷豁免失败受伤、成功修正 -2；若自你上回合起 30m 内有生物使用交错闪电则强化（范围 6m/6 环 9m，修正 +1/+2）或使用环位达标攻击型电属性招式则部分强化（4m/6 环 6m，修正 +0.5/+1）；3 环起主目标失败 2 层灼伤（强化时全部失败目标 4 层灼伤与麻痹）；4 环强化时无视命中减值且目标豁免劣势；5/6 环属性相克修正下限与原始掷骰保底。',
    meta: { ring: 2, power: 90, elemType: '火', psType: '特殊', costPP: 60 },
    params: [
      { key: '强化来源', label: '强化来源：无 / 交错闪电 / 电属性招式（自你上回合起 30m 内满足条件的招式）', type: 'string', default: '无' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'const enh = 强化来源 === "交错闪电" ? 2 : 强化来源 === "电属性招式" ? 1 : 0',
          'let rad = 3',
          'let mod = 0',
          'if (enh === 2) { rad = ring >= 6 ? 9 : 6; mod = ring >= 6 ? 2 : 1 }',
          'else if (enh === 1) { rad = ring >= 6 ? 6 : 4; mod = ring >= 6 ? 1 : 0.5 }',
          'hint("交错火焰：12m（受威胁）内指定点半径 " + rad + "m 范围内所有敌方目标（请把直接命中的目标放第一位，其余为溅射目标）；" + (enh > 0 ? "强化状态（" + 强化来源 + "）：伤害修正 +" + mod + "；使用后从此时间点重新统计强化条件。" : "未强化：若自你上回合起 30m 内有生物使用交错闪电或环位不低于本招式的攻击型电属性招式（需以属性一致加成属性为准，不含自选属性招式），可用参数指定强化。"))',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (isAlly(caster, t) && t.code !== caster.code) continue',
          '  const svOpts = {}',
          '  if (ring >= 4 && enh > 0) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  const opts = { type: "火", modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false }',
          '  if (ring >= 4 && enh > 0) opts.ignoreMissPenalty = true',
          '  if (ring >= 6) {',
          '    if (enh > 0) { opts.adv = 1; opts.naturalFloor = 10 }',
          '    else opts.naturalFloor = 2',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 3 && !sv.ok && r.hit) {',
          '    if (enh > 0) {',
          '      status(t, "灼伤", 4)',
          '      status(t, "麻痹", 4)',
          '    } else if (i === 0) {',
          '      status(t, "灼伤", 2)',
          '    }',
          '  }',
          '}',
          'if (ring >= 5) hint("交错火焰 5 环：直接命中目标的属性相克伤害修正下限提升至 " + (enh > 0 ? "0" : "-0.5") + "（本工具无法自动钳制属性相克修正，请手动核对）。")'
        ].join('\n')
      }
    ]
  },

  // 交错闪电
  {
    schema: IR_SCHEMA,
    id: 'official.jiao-cuo-shan-dian',
    name: '交错闪电',
    description:
      '2 环 105→170 电物理钝击（6m，指定点 3m 半径内除自身所有敌方）：消耗等量移动力冲刺至该点（不招致借机），敏捷豁免失败受伤、成功修正 -2；不受受威胁影响；若自你上回合起 30m 内有生物使用交错火焰则强化（范围 6m/6 环 9m，修正 +1/+2）或使用环位达标攻击型火属性招式则部分强化（4m/6 环 6m，修正 +0.5/+1）；3 环起主目标失败 2 层麻痹（强化时全部失败目标 4 层灼伤与麻痹）；4/5/6 环同交错火焰。',
    meta: { ring: 2, power: 105, elemType: '电', psType: '物理', costPP: 60 },
    params: [
      { key: '强化来源', label: '强化来源：无 / 交错火焰 / 火属性招式（自你上回合起 30m 内满足条件的招式）', type: 'string', default: '无' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 105, 130, 145, 160, 170][ring] ?? 105',
          'const enh = 强化来源 === "交错火焰" ? 2 : 强化来源 === "火属性招式" ? 1 : 0',
          'let rad = 3',
          'let mod = 0',
          'if (enh === 2) { rad = ring >= 6 ? 9 : 6; mod = ring >= 6 ? 2 : 1 }',
          'else if (enh === 1) { rad = ring >= 6 ? 6 : 4; mod = ring >= 6 ? 1 : 0.5 }',
          'hint("交错闪电：消耗等量移动力冲向 6m 内一点（不招致借机攻击，请手动移动），对该点半径 " + rad + "m 内除自身外所有敌方目标结算（请把直接命中的目标放第一位）；" + (enh > 0 ? "强化状态（" + 强化来源 + "）：伤害修正 +" + mod + "；使用后从此时间点重新统计强化条件。" : "未强化：若自你上回合起 30m 内有生物使用交错火焰或环位不低于本招式的攻击型火属性招式（以属性一致加成属性为准，不含自选属性招式），可用参数指定强化。"))',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const svOpts = {}',
          '  if (ring >= 4 && enh > 0) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  const opts = { type: "电", aspect: "钝击", modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false, ignoreMissPenalty: true }',
          '  if (ring >= 4 && enh > 0) opts.ignoreMissPenalty = true',
          '  if (ring >= 6) {',
          '    if (enh > 0) { opts.adv = 1; opts.naturalFloor = 10 }',
          '    else opts.naturalFloor = 2',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 3 && !sv.ok && r.hit) {',
          '    if (enh > 0) {',
          '      status(t, "灼伤", 4)',
          '      status(t, "麻痹", 4)',
          '    } else if (i === 0) {',
          '      status(t, "麻痹", 2)',
          '    }',
          '  }',
          '}',
          'if (ring >= 5) hint("交错闪电 5 环：直接命中目标的属性相克伤害修正下限提升至 " + (enh > 0 ? "0" : "-0.5") + "（本工具无法自动钳制属性相克修正，请手动核对）。")'
        ].join('\n')
      }
    ]
  },

  // 伏特替换
  {
    schema: IR_SCHEMA,
    id: 'official.fu-te-ti-huan',
    name: '伏特替换',
    description:
      '2 环 110→175 电物理钝击（触及）：使用后可立即不招致借机攻击移动最多 3m（不额外消耗移动力）；3 环可改为附赠动作特殊跳跃；4 环敏捷豁免失败 3 层麻痹；5 环后获撤离效果 2 回合；6 环可作为反应在触及内目标即将攻击你时使用（伤害修正 -4，朝反方向移动最多 3m）。',
    meta: { ring: 2, power: 110, elemType: '电', psType: '物理', costPP: 60 },
    params: [{ key: '反应反击', label: '6 环：作为反应反击本次攻击（伤害修正 -4）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '伏特替换·撤离', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, noOpportunity: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'const mod = ring >= 6 && 反应反击 ? -4 : 0',
          'hint("伏特替换：触及单体" + (ring >= 6 ? "；可作为反应在触及内目标即将攻击你时使用（伤害修正 -4，随后朝攻击方向反方向移动最多 3m，消耗下回合等量移动力，2 回合冷却）" : "") + "；使用后可立即不招致借机攻击地移动最多 3m（不额外消耗移动力，效果不可叠加；3 环起可改为附赠动作特殊跳跃并延长 3m，跳跃移动力消耗 -3m；请手动移动）。")',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "电", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (ring >= 4 && r.hit && !save(t, "敏捷").ok) status(t, "麻痹", 3)',
          '}',
          'if (ring >= 5) status(caster, "伏特替换·撤离", 2)'
        ].join('\n')
      }
    ]
  },

  // 元素誓约
  {
    schema: IR_SCHEMA,
    id: 'official.yuan-su-shi-yue',
    name: '元素誓约',
    description:
      '4 环 125 水/火/草特殊伤害（12m 受威胁，指定点 4m 半径 12m 高柱）：敌方敏捷豁免失败受伤、成功修正 -2；招式后留下对应誓约场 5 回合；若范围内有另一属性誓约场则目标修正 +1 且不生成新地形而是转化整片地形（不延长）；组合地形：彩虹（水+火，友方豁免优势/敌方劣势）、湿地（水+草，敌方移动 2 倍/回合开始力量失败束缚 1 回合）、火海（草+火，回合开始 100 威力火特殊状态伤害 + 4 层灼伤与炎热）。',
    meta: { ring: 4, power: 125, elemType: '火', psType: '特殊', costPP: 120 },
    params: [
      { key: '属性', label: '选择属性：水 / 火 / 草（作为本招式属性一致加成属性）', type: 'string', default: '火' },
      { key: '转化已有地形', label: '范围内存在另一属性的誓约场（目标修正 +1 且转化整片地形，不生成新地形）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const type = 属性 === "水" ? "水" : 属性 === "草" ? "草" : "火"',
          'const mod = 转化已有地形 ? 1 : 0',
          'hint("元素誓约：12m（受威胁）内指定点半径 4m、12m 高的 " + type + " 柱；范围内所有敌方目标（请选中范围内敌人）敏捷豁免失败受伤、成功修正 -2。" + (转化已有地形 ? "范围内存在另一属性的誓约场：目标受到伤害修正 +1，且不生成新地形，而是将范围内的整片地形转化为「" + type + "之誓约场」（不延长持续时间）。" : "招式过后在 4m 范围内留下「" + type + "之誓约场」（持续 5 回合）。"))',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, 125, { type: type, modifier: (sv.ok ? -2 : 0) + mod, upcastBonus: false })',
          '}',
          'env.set(type + "之誓约场", 5)',
          'remind("誓约场（5 回合）", type + "之誓约场持续 5 回合（转化地形不延长）；组合：彩虹（水+火，友方所有豁免优势/敌方劣势）、湿地（水+草，敌方移动消耗 2 倍、回合开始力量豁免失败束缚 1 回合）、火海（草+火，敌方回合开始受 100 威力火特殊状态伤害 + 4 层灼伤与炎热）。组合规则请手动结算。", { turns: 5, unit: "round" })'
        ].join('\n')
      }
    ]
  }
]
