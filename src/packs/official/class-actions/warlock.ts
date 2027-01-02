/** PMDnD 官方包 · 契术师 & 契约宗主（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

export const WARLOCK_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.bu-si-tu-teng',
    name: '不死图腾',
    desc: '契术师动作（1 反应，每长休 1 次）：护符结界区域内友方（含自己）即将因攻击 HP 降至不高于 0 时，使其 HP 变为 1 并获得等于最大 HP 的护盾 1 回合；触发后需 1 附赠动作 + 180PP 重新注能或长休。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    vars: [{ key: '不死图腾就绪', label: '护符是否已注能（1/0）', scope: 'caster', initial: 1, lifetime: 'encounter' }],
    cast: `
setVar(caster, "不死图腾就绪", 1)
hint("不死图腾：已重新为护符注能（消耗 1 附赠动作与 180PP；长休自动恢复）。当护符结界区域内友方（含自己）即将因攻击 HP 降到不高于 0 时自动触发。")
`,
    handlers: [
      {
        on: 'onRest',
        code: `setVar(caster, "不死图腾就绪", 1)`
      },
      {
        on: 'onDamageIncoming',
        code: `
if (Number(vars.不死图腾就绪) === 1 && (target.code === caster.code || isAlly(caster, target)) && Number(target.hp) - Number(amount) <= 0) {
  vars.不死图腾就绪 = 0
  hpFloor(1)
  shield(target, Number(target.maxHP) || 0, true)
  hint("不死图腾：" + target.name + " 即将因攻击 HP ≤0 → HP 变为 1 并获得等于其最大 HP 的护盾 1 回合（请确认消耗 1 反应；护符触发后失效，需重新注能）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.yuan-su-zhi-nu',
    name: '元素之怒',
    desc: '神柱巨人动作（冷却 1 回合）：每回合一次，攻击掷骰命中时可对一个目标追加 20 威力特殊伤害（60 级 30、100 级 40），属性每次使用自选，伤害继承该攻击掷骰最终值。',
    ring: null,
    metaExtra: { cooldown: 1 },
    params: [
      { key: '属性', label: '追加伤害属性（宗主属性）', type: 'string', default: '火' },
      { key: '等级', label: '角色等级（60/100 提升威力）', type: 'number', default: 60 }
    ],
    cast: `
const lv = Number(等级) || 0
const p = 20 + (lv >= 100 ? 20 : lv >= 60 ? 10 : 0)
for (const t of targets) {
  damage(t, p, { type: 属性, attack: "特攻", mod: "魅力", def: "特防", noAttackRoll: true, upcastBonus: false })
  hint("元素之怒：对 " + t.name + " 追加 " + p + " 威力" + 属性 + "属性特殊伤害（魅力；应继承本次攻击掷骰最终值，请 DM 按该攻击骰结果手动核对；每回合一次）。")
}
`
  }),
  extra({
    id: 'official.class.yuan-su-ci-fu',
    name: '元素赐福',
    desc: '神柱巨人动作（1 附赠动作，每长休 2 次，持续 3 回合）：获得飞行能力，以 0.5 倍基础移动力消耗飞行（离地最多 3m）并可悬浮；空中受击需专注豁免，失败被击落；状态结束仍在空中或失能则坠落。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每长休' },
    target: { mode: 'self' },
    statuses: [st('元素赐福', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "元素赐福", 3)
hint("元素赐福：获得 3 回合飞行能力（0.5 倍基础移动力消耗，离地最多 3m，可悬浮）；空中受击时需进行等同上伤害专注 DC 的专注豁免，失败被击落至脚下最近未被占据地面（不解除状态）；状态结束仍在空中或陷入失能则坠落。")
`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && caster.hasStatus("元素赐福")) {
  const dc = concentrationDC(caster, Number(amount) || 0)
  const sv = save(caster, "体质", { dc: dc })
  if (!sv.ok) {
    removeStatus(caster, "元素赐福")
    hint("元素赐福：空中受击专注豁免失败（" + sv.total + " < DC " + dc + "）→ 被击落至脚下最近未占据地面（请手动移动棋子）。")
  } else {
    hint("元素赐福：空中受击专注豁免成功（" + sv.total + " ≥ DC " + dc + "），未被击落。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.guang-yao-zhi-hun',
    name: '光耀之魂',
    desc: '至高之界动作（每长休可使用 = 魅力调整值，至少 1 次，冷却 1 回合）：使用光耀或火属性招式/法术造成伤害时，将魅力调整值再次加到该攻击对其中一个目标的攻击掷骰上。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休', cooldown: 1 },
    target: { mode: 'self' },
    cast: `
const cha = Math.max(0, Number(caster.mod("魅力")) || 0)
nextAttackMod(caster, { naturalBonus: cha, uses: 1 })
hint("光耀之魂：若本次攻击为光耀或火属性招式/法术，可将魅力调整值 +" + cha + " 再次加到对其中一个目标的攻击掷骰上（已注入下一次攻击；每长休可用总次数 max(1, 魅力调整值) = " + Math.max(1, cha) + " 次；每回合一次）。")
`
  }),
  extra({
    id: 'official.class.chuang-zao-huan-ying-hu-fu',
    name: '创造幻影护符',
    desc: '魔能祈唤（1 附赠动作，3m）：在自身周围 3m 内未占据空间或友方背包中生成 1 个与你的护符完全一致的幻影护符（结界延伸，重合不叠加；专注同步强化）；同时只能存在 1 个；可 1 附赠动作主动销毁。',
    ring: null,
    params: [{ key: '模式', label: '创造 / 销毁', type: 'string', default: '创造' }],
    statuses: [st('幻影护符', { lossOnTurn: 0, tags: ['状态'] })],
    aim: { shape: 'circle', range: 3, side: 'ally', centered: true },
    cast: `
if (String(模式) === "销毁") {
  removeStatus(caster, "幻影护符")
  hint("创造幻影护符：已使用 1 附赠动作主动销毁幻影护符。")
} else if (caster.hasStatus("幻影护符")) {
  hint("创造幻影护符：同时只能存在 1 个幻影护符，创造新的会销毁旧的（请先销毁）。")
} else {
  status(caster, "幻影护符", 1)
  hint("创造幻影护符：消耗 1 附赠动作，在 3m 内未占据空间或友方背包生成幻影护符（与你的护符一致；结界视为延伸，重合不叠加；专注同步强化；同时只能存在 1 个）。")
}
`
  }),
  extra({
    id: 'official.class.zhi-zuo-tian-tian-quan',
    name: '制作甜甜圈',
    desc: '顽皮魔神动作（1 动作，30PP）：消耗一种风味制作对应效果的甜甜圈，变到自身或触及内可见生物嘴里令其效果生效；60 级 3m，100 级 6m。',
    ring: null,
    costPP: 30,
    params: [{ key: '风味', label: '使用的一种风味', type: 'string', default: '风味' }],
    cast: `hint("制作甜甜圈：消耗 1 动作与 30PP 及一种「" + 风味 + "」风味，制作对应效果的甜甜圈并使其在自身/触及内可见生物（60 级 3m、100 级 6m）嘴里生效；具体风味效果请 DM 结算。")`
  }),
  extra({
    id: 'official.class.zhou-jian-zu-zhou',
    name: '咒剑诅咒',
    desc: '咒剑动作（1 附赠动作，每短休 2 次，12m）：使可见目标获得 10 回合「咒剑诅咒」：你对其攻击 +2、契约武器普通攻击暴击阈值 -1、其攻击你 -2；你对其暴击或将其 HP 打至 0 时回复 100 威力治疗（施法属性）；60/100 级 +3/-3、+4/-4 与暴击阈值 -2。',
    ring: null,
    power: 100,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    statuses: [
      st('咒剑诅咒', { lossOnTurn: 1, onAttackMdf: -2, underAttackMdf: 2, tags: ['诅咒', '负面'] })
    ],
    cast: `
if (targets.length === 0) hint("咒剑诅咒：请选择 12m 范围内可见的 1 个生物。")
for (const t of targets) {
  status(t, "咒剑诅咒", 10)
  hint("咒剑诅咒：" + t.name + " 获得 10 回合「咒剑诅咒」（攻击掷骰 -2、受击 +2 已近似；你对其契约武器普通攻击暴击阈值 -1；你对其暴击或将其 HP 打至 0 时治疗自身 100 威力）。")
}
`,
    handlers: [
      {
        on: 'onDealtCrit',
        code: `
if (attacker && attacker.code === caster.code && target && target.hasStatus("咒剑诅咒")) {
  heal(caster, 100, { power: true })
  hint("咒剑诅咒：对受诅咒目标暴击 → 治疗自身 100 威力（请确认触发一次）。")
}
`
      },
      {
        on: 'onDeath',
        code: `
if (target.hasStatus("咒剑诅咒")) {
  heal(caster, 100, { power: true })
  hint("咒剑诅咒：受诅咒目标 HP 降至 0 → 治疗自身 100 威力。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.huan-xing-xin-ling',
    name: '唤醒心灵',
    desc: '悠远神祇动作（1 附赠动作，自身，专注 1 分钟）：进入/退出/切换「唤醒心灵（物理/特殊）」状态；状态下所有攻击掷骰（含治疗/护盾）具有优势、效应强度 +2，但困惑不可自然减少或驱散，每次使用招式/法术/造成伤害的职业动作后获得 3 层困惑；专注被打断需智力豁免（自身魅力 DC）失败获 10 层困惑；物理形态物攻 +25 物防 -25，特殊形态特攻 +25 特防 -25。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '模式', label: '物理 / 特殊 / 退出', type: 'string', default: '物理' }],
    statuses: [
      st('唤醒心灵·物理', { lossOnTurn: 0, tags: ['状态'] }),
      st('唤醒心灵·特殊', { lossOnTurn: 0, tags: ['状态'] })
    ],
    cast: `
if (String(模式) === "退出") {
  removeStatus(caster, "唤醒心灵·物理")
  removeStatus(caster, "唤醒心灵·特殊")
  endConcentrate(caster)
  hint("唤醒心灵：退出状态并结束专注（请手动撤销物攻/特攻 +25 与物防/特防 -25 修正）。")
} else if (String(模式) === "特殊") {
  removeStatus(caster, "唤醒心灵·物理")
  status(caster, "唤醒心灵·特殊", 1)
  concentrate(caster)
  nextAttackMod(caster, { adv: 1, uses: 99 })
  hint("唤醒心灵（特殊）：特攻 +25、特防 -25（已自动追加；退出时请手动撤销）；所有攻击（含治疗/护盾）具优势并已注入后续攻击；效应强度 +2；每次使用招式/法术/造成伤害职业动作后获 3 层困惑；30 级暴击 -1/60 级命中减值无效/100 级暴击 -2 与效应强度 +4 请手动。")
} else {
  removeStatus(caster, "唤醒心灵·特殊")
  status(caster, "唤醒心灵·物理", 1)
  concentrate(caster)
  nextAttackMod(caster, { adv: 1, uses: 99 })
  hint("唤醒心灵（物理）：物攻 +25、物防 -25（已自动追加；退出时请手动撤销）；所有攻击（含治疗/护盾）具优势并已注入后续攻击；效应强度 +2；每次使用招式/法术/造成伤害职业动作后获 3 层困惑；30 级暴击 -1/60 级命中减值无效/100 级暴击 -2 与效应强度 +4 请手动。")
}
`
  }),
  extra({
    id: 'official.class.zong-zhu-zhi-ming',
    name: '宗主之命',
    desc: '幻影霸者动作（1 附赠动作）：积累至多 5 个幻影骰（长/短休或战斗开始/结束清空）；10 级起回合开始投 d4 获得宗主之命（1 招式攻击且 STAB≥30；2 优势攻击；3 攻击/招式/法术施加状态或能力变化；4 属性相克修正≥0 且非无属性攻击）；完成获 1 幻影骰（上回合也完成则 2 颗），持续到下回合开始；可用 1 附赠动作刷新（与之前相同则视为直接完成）。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '模式', label: '抽取 / 刷新', type: 'string', default: '抽取' }],
    cast: `
const d = randInt(1, 4)
const texts = {
  1: "使用一个能造成直接伤害的招式/法术进行攻击，其属性一致加成属性须为你拥有的且至少 +30",
  2: "发起一次具有优势的攻击",
  3: "使用攻击、招式或法术成功施加任何状态或能力强弱化（不限目标，可为自己）",
  4: "发起一次属性相克伤害修正不小于 0、且伤害属性不为无属性的攻击"
}
hint("宗主之命（" + 模式 + "）：d4 = " + d + " → " + texts[d] + "；完成获得 1 颗幻影骰（若上回合也完成则为 2 颗），持续到你下回合开始；幻影骰最多 5 颗，长/短休及战斗开始/结束时清空。")
`
  }),
  extra({
    id: 'official.class.wu-zhou-kui-jia',
    name: '巫咒盔甲',
    desc: '咒剑动作（1 反应）：被咒剑诅咒目标的一次攻击命中你时，使该次攻击掷骰获得 -2 劣势。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("巫咒盔甲：当被你咒剑诅咒的目标的攻击命中你时，可消耗 1 反应使该次攻击掷骰获得 -2 劣势（请手动调整命中与伤害）。")`,
    handlers: [
      {
        on: 'onAttackRolled',
        code: `
if (target.code === caster.code && attacker && attacker.hasStatus("咒剑诅咒") && ctx.hit) {
  hint("巫咒盔甲：被咒剑诅咒目标命中 → 可消耗 1 反应使该次攻击掷骰获得 -2 劣势（请 DM 手动改为未命中或调整伤害）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.huan-ying-kuang-xi',
    name: '幻影狂袭',
    desc: '幻影霸者动作（1 附赠动作）：持有幻影骰时消耗等量移动力位移至多 3m（不招致借机、可穿生物不可穿障碍），对触及内一名敌人造成 20 威力任意属性物理穿刺/特殊伤害（STAB，魅力；60 级 30、100 级 35）；可追加消耗幻影骰重复至多 5 颗，第 5 颗时移动无限制并攻击周围 3m 所有敌人。',
    ring: null,
    power: 20,
    elemType: '无属性',
    psType: '物理',
    params: [
      { key: '属性', label: '选用的伤害属性（须拥有 ≥30 STAB）', type: 'string', default: '一般' },
      { key: '物理', label: '物理穿刺（否则特殊）', type: 'bool', default: true },
      { key: '消耗幻影骰', label: '本次狂袭消耗的幻影骰数（1–5）', type: 'number', default: 1 },
      { key: '等级', label: '角色等级（60 级 30 / 100 级 35）', type: 'number', default: 1 }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 35 : lv >= 60 ? 30 : 20
const n = Math.max(1, Math.min(5, Math.floor(Number(消耗幻影骰) || 1)))
if (targets.length === 0) hint("幻影狂袭：请选择位移后触及范围内的 1 名敌人（若移动后无可攻击目标则不能移动）。")
for (const t of targets) {
  if (物理) damage(t, p, { type: 属性, aspect: "穿刺", attack: "物攻", mod: "魅力", def: "物防", noAttackRoll: true, upcastBonus: false })
  else damage(t, p, { type: 属性, attack: "特攻", mod: "魅力", def: "特防", noAttackRoll: true, upcastBonus: false })
  hint("幻影狂袭：" + t.name + " 受到 " + p + " 威力" + 属性 + "属性" + (物理 ? "物理穿刺" : "特殊") + "伤害（魅力；消耗 " + n + " 颗幻影骰，位移至多 " + n * 3 + "m 不招致借机；请手动移动；若消耗 5 颗则最后移动无限制并攻击周围 3m 所有敌人）。")
}
`
  }),
  extra({
    id: 'official.class.huan-xiang-zhang-kong-yi-rong-shu',
    name: '幻象掌控：易容术',
    desc: '幻影霸者动作（PP 0，自身，1 小时）：改变自身及衣物/护甲/武器的外观（身高 ±20% 至多 20cm、体态可改、不可改变身体形状）；物理检查无法识破，需 1 动作调查检定对抗法术豁免 DC。',
    ring: null,
    costPP: 0,
    target: { mode: 'self' },
    cast: `hint("幻象掌控：易容术：消耗 1 动作或附赠动作（PP 0）改变自身与衣物/护甲/武器的外观，持续 1 小时（主动解除用 1 动作）；身高可 ±20%（至多 20cm）、体态可胖瘦匀称但不能改变身体形状；物理触摸无法识破，需 1 动作调查对抗你的法术豁免 DC。") `
  }),
  extra({
    id: 'official.class.e-zuo-ju-da-wang-ba',
    name: '恶作剧大王吧',
    desc: '顽皮魔神动作（每短休 1 次，1 附赠动作，PP 0）：不消耗 PP 使用迷踪步，不会被法术反制打断，传送上限变为 12m；本招式有 2 回合冷却。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休', cooldown: 2 },
    target: { mode: 'self' },
    cast: `hint("恶作剧大王吧：消耗 1 附赠动作（每短休 1 次，不消耗 PP）使用迷踪步：传送至至多 12m 内一个可见且未被占据的位置；不会被法术反制打断；该迷踪步有 2 回合冷却（请手动移动棋子）。") `
  }),
  extra({
    id: 'official.class.wu-jin-zhou-fu',
    name: '无尽咒缚',
    desc: '咒剑动作（1 反应）：当你攻击一个生物后其 HP 不高于 0（包括原本即为 0）时，可将来自你的咒剑诅咒转移给 12m 内可见的另一生物。',
    ring: null,
    target: { mode: 'manual' },
    cast: `
if (targets.length === 0) hint("无尽咒缚：请选择 12m 内可见的、接收咒剑诅咒的新目标。")
for (const t of targets) {
  hint("无尽咒缚：消耗 1 反应，将来自你的咒剑诅咒从 HP ≤0 的受击生物转移给 " + t.name + "（请手动移除原目标身上的咒剑诅咒并给新目标添加）。")
}
`
  }),
  extra({
    id: 'official.class.xing-luo-qi-bu',
    name: '星罗棋布',
    desc: '契术师动作（1 动作）：处于你的护符结界区域内时，将结界内一名角色传送到结界内另一处未占据空间（可跨越非结界区，不能空中/地下）；非自愿目标魅力豁免成功则不被传送；每消耗 15PP 移动 1m，最多 12m；不能移动自己或持有护符/幻影护符的角色。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '消耗PP', label: '消耗的 PP（须为 15 的倍数，最多 180）', type: 'number', default: 15 },
      { key: '自愿', label: '目标自愿（否则魅力豁免）', type: 'bool', default: true }
    ],
    cast: `
const pp = Math.max(15, Math.min(180, Math.floor(Number(消耗PP) / 15) * 15))
const dist = Math.min(12, Math.floor(pp / 15))
if (targets.length === 0) hint("星罗棋布：请选择结界区域内要传送的角色（不能是你自己或持有护符者）。")
for (const t of targets) {
  if (t.code === caster.code) continue
  if (自愿 || !save(t, "魅力").ok) {
    hint("星罗棋布：" + t.name + " 被传送至护符结界区域内另一处未占据空间（消耗 " + pp + " PP，可移动至多 " + dist + "m；不能传送至空中/地下；请手动移动棋子）。")
  } else {
    hint("星罗棋布：" + t.name + " 魅力豁免成功，未被传送。")
  }
}
`
  }),
  extra({
    id: 'official.class.zhi-yu-zhi-guang',
    name: '治愈之光',
    desc: '至高之界动作（1 附赠动作，12m，每长休 2 充能）：给予 12m 内可见生物 40 威力治疗或护盾（光耀，魅力；60 级 60/100 级 80）；可额外消耗最多 floor(魅力调整值/2) 充能使修正 +1；60 级起未消耗充能时获得 1 充能（不超上限）。',
    ring: null,
    power: 40,
    elemType: '无属性',
    psType: '物理',
    metaExtra: { maxCharge: 2, chargeAt: '每长休' },
    params: [
      { key: '模式', label: '治疗 / 护盾', type: 'string', default: '治疗' },
      { key: '等级', label: '角色等级（60/100 提升威力）', type: 'number', default: 1 },
      { key: '额外充能', label: '额外消耗的治愈之光充能数', type: 'number', default: 0 }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 80 : lv >= 60 ? 60 : 40
const extra = Math.max(0, Math.floor(Number(额外充能) || 0))
if (targets.length === 0) hint("治愈之光：请选择 12m 内可见的一名生物（40/60/80 威力治疗或护盾）。")
for (const t of targets) {
  if (String(模式) === "护盾") shield(t, p, { power: true, modifier: extra })
  else heal(t, p, { power: true, modifier: extra })
    hint("治愈之光：" + t.name + " 获得 " + p + " 威力" + (String(模式) === "护盾" ? "护盾" : "治疗") + "（光耀，魅力；修正 +" + extra + "）；每长休充能 = 契术师等级÷10 +1。")
}
`
  }),
  extra({
    id: 'official.class.bo-dao-kan-po',
    name: '波导看破',
    desc: '波导之眼动作（1 附赠动作，每短休 1 次；60 级 2 次、100 级 3 次）：对 12m 内可察觉的敌人施加 1 分钟「波导看破」诅咒：你对其获得真实视觉、攻击其暴击阈值 -1（可叠加）；目标 HP 归零、你死亡或失能时提前结束；状态提前结束或被驱散时恢复 1 次使用。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（60 级 2 次 / 100 级 3 次）', type: 'number', default: 1 }],
    statuses: [st('波导看破', { lossOnTurn: 1, tags: ['诅咒', '负面'] })],
    cast: `
resource(caster, "bonusAction", -1)
const lv = Number(等级) || 0
const uses = lv >= 100 ? 3 : lv >= 60 ? 2 : 1
if (targets.length === 0) hint("波导看破：请选择 12m 内一个可察觉的敌人。")
for (const t of targets) {
  status(t, "波导看破", 10)
  nextAttackMod(caster, { critThreshold: -1, uses: 99, tags: ["波导看破"] })
  hint("波导看破：消耗 1 附赠动作，" + t.name + " 获得 10 回合「波导看破」诅咒：你仅对该目标获得真实视觉（不视为目盲；可用 1 附赠动作向队友指示其位置，目标未移动则队友也不因躲藏/隐身获益）；你攻击其远程施法距离恢复正常但仍会被阻挡，暴击阈值 -1（已注入攻击修正，可与类似效应叠加）；目标 HP 归零、你死亡或失能时提前结束；提前结束或被高等复原术驱散时恢复 1 次使用。每短休 " + uses + " 次。")
}
`
  }),
  extra({
    id: 'official.class.shang-guang-jie-jie',
    name: '熵光结界',
    desc: '悠远神祇动作（1 反应）：一个生物攻击你时，使该次攻击获得劣势；且你本回合（若现在是你的回合）或下一回合内对该生物的下一次攻击获得优势。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("熵光结界：当有生物攻击你时，消耗 1 反应 → 该次攻击获得劣势，且你本回合（若现在是你的回合）或下一回合内对其下一次攻击获得优势（已挂载受击处理器自动施加；若手动结算请按此执行）。")`,
    handlers: [
      {
        on: 'onAttacked',
        code: `
if (attacker && attacker.code) {
  attackDis(1)
  nextAttackMod(caster, { adv: 1, uses: 1, tags: ["熵光结界"] })
  hint("熵光结界：消耗 1 反应，使 " + attacker.name + " 本次攻击获得劣势（已施加），且你对其下一次攻击获得优势（已注入下一次攻击）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.xuan-ao-mi-fa',
    name: '玄奥秘法',
    desc: '契术师动作（每短休 1 次）：选择 1 个 6 环契术师法术（之后不能更改）；每短休可施放 1 次秘法，不消耗 PP 地使用该法术；以此方式使用过后，可选择以契约魔法形式再次使出该法术。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '秘法法术', label: '选择的 6 环契术师法术', type: 'string', default: '' }],
    cast: `
hint("玄奥秘法：已选择 6 环契术师法术「" + String(秘法法术 || "未指定") + "」（之后不能更改）；每短休可免费施放 1 次（不消耗 PP），使用过后可选择以契约魔法形式再次施放该法术（需消耗契约魔法次数）。")
`
  }),
  extra({
    id: 'official.class.tian-tian-quan-zhi-zhu',
    name: '甜甜圈之主',
    desc: '顽皮魔神动作（1 附赠动作，冷却 1 回合）：战斗中每个你的回合开始获得一种风味；每回合一次可用附赠动作抽取风味（d22：22 视为 0 → 种类 0–21；d20 非质数且非 1 为正位，1 或质数为逆位）；同时最多保留 2 个（60 级 3 个），可丢弃或替换；长休/短休与战斗开始结束时失去全部风味。',
    ring: null,
    metaExtra: { cooldown: 1 },
    target: { mode: 'self' },
    params: [{ key: '等级', label: '角色等级（60 级可保留 3 个风味）', type: 'number', default: 1 }],
    cast: `
resource(caster, "bonusAction", -1)
const lv = Number(等级) || 0
const d22 = randInt(1, 22)
const idx = d22 === 22 ? 0 : d22
const roll20 = randInt(1, 20)
const rev = roll20 === 1 || roll20 === 2 || roll20 === 3 || roll20 === 5 || roll20 === 7 || roll20 === 11 || roll20 === 13 || roll20 === 17 || roll20 === 19
hint("甜甜圈之主：消耗 1 附赠动作抽取 1 种风味（每回合一次、冷却 1 回合）：d22 = " + d22 + " → 风味种类 " + idx + "；d20 = " + roll20 + " → " + (rev ? "逆位（1 或质数）" : "正位（非质数且非 1）") + "。同时最多保留 " + (lv >= 60 ? 3 : 2) + " 个风味（超出需替换或丢弃；部分风味无法被替换）；长休/短休与战斗开始结束时失去全部风味。")
`
  }),
  extra({
    id: 'official.class.shen-zhu-zu-zhou',
    name: '神柱诅咒',
    desc: '神柱巨人动作（1 动作，12m）：选择周围 12m 内一个生物，其魅力豁免失败则物攻/特攻/物防/特防其中一项 -35（由你自选）；60 级起目标对该豁免具有劣势，100 级起弱化量提高至 -50。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（60 级豁免劣势 / 100 级 -50）', type: 'number', default: 1 },
      { key: '属性', label: '物攻 / 特攻 / 物防 / 特防', type: 'string', default: '物防' }
    ],
    cast: `
resource(caster, "action", -1)
const lv = Number(等级) || 0
const pen = lv >= 100 ? 50 : 35
const key = String(属性)
if (targets.length === 0) hint("神柱诅咒：请选择周围 12m 内一个生物。")
for (const t of targets) {
  const svOpts = {}
  if (lv >= 60) svOpts.dis = 1
  if (!save(t, "魅力", svOpts).ok) {
    attrMod(t, key, -pen)
    hint("神柱诅咒：消耗 1 动作，" + t.name + " 魅力豁免失败 → " + key + " -" + pen + (lv >= 60 ? "（60 级起对该豁免具有劣势）" : "") + "。")
  } else {
    hint("神柱诅咒：" + t.name + " 魅力豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.fu-zhi-qi-yue',
    name: '符之契约',
    desc: '契术师动作（每长休 1 + 契术师等级÷30 次）：处于自己护符结界区域（护符周围 1.5m）中时，结界内友方（含自己）技术检定或豁免失败可在结果上加 1d4；可用 1 动作或附赠动作手持护符开始专注至多 1 分钟：专注期间结界扩大至触及 +1.5m，骰子改为 d6；回合中可不消耗资源解除专注。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [
      { key: '模式', label: '加骰 / 开始专注 / 解除专注', type: 'string', default: '加骰' },
      { key: '等级', label: '契术师等级（次数 = 1 + 等级÷30）', type: 'number', default: 1 },
      { key: '专注中', label: '当前处于护符专注（范围扩大且 d4→d6）', type: 'bool', default: false },
      { key: '骰值', label: '本次掷出的 d4/d6 结果（0=自动随机）', type: 'number', default: 0 }
    ],
    statuses: [st('符之契约·专注', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
const lv = Number(等级) || 0
const mode = String(模式)
const uses = 1 + Math.floor(lv / 30)
if (mode === "开始专注") {
  concentrate(caster)
  status(caster, "符之契约·专注", 1)
  hint("符之契约：消耗 1 动作或附赠动作并手持护符/幻影护符开始专注（至多 1 分钟）：专注期间护符结界区域由 1.5m 扩大为你的触及 +1.5m，且本特性的加骰由 d4 变为 d6；回合中可无消耗解除专注。")
} else if (mode === "解除专注") {
  endConcentrate(caster)
  removeStatus(caster, "符之契约·专注")
  hint("符之契约：解除护符专注（无需消耗资源）。")
} else {
  const die = 专注中 ? 6 : 4
  const val = Math.max(1, Number(骰值) || 0) > 0 ? Math.floor(Number(骰值)) : randInt(1, die)
  hint("符之契约：对一次失败的技术检定/豁免结果增加 1d" + die + " = +" + val + "（可能将结果变为成功）；每长休可用 " + uses + " 次（1 + 契术师等级÷30）。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) removeStatus(caster, "符之契约·专注")
`
      }
    ]
  }),
  extra({
    id: 'official.class.zi-ran-shou-hu',
    name: '自然守护',
    desc: '秩序守护者动作（每长休充能 = 契术师等级÷10，上限同）：10 级起 3m 内队友即将受攻击时，可消耗 1 反应与任意充能，每充能使该攻击掷骰 -2（60 级 -3，100 级 -4）；每 1 群基格尔德细胞可代替 1 反应或 1 充能；60 级起可用 1 动作使周围 1.5m 内指定目标（含自己）获次级复原术效果，每目标耗 3 充能（100 级改高等复原术）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [
      { key: '模式', label: '减攻 / 复原', type: 'string', default: '减攻' },
      { key: '等级', label: '契术师等级', type: 'number', default: 1 },
      { key: '充能数', label: '本次消耗的自然守护充能数', type: 'number', default: 1 },
      { key: '细胞代替', label: '用基格尔德细胞代替的充能/反应数（仅提示）', type: 'number', default: 0 }
    ],
    cast: `
const lv = Number(等级) || 0
const mode = String(模式)
const cell = Math.max(0, Math.floor(Number(细胞代替) || 0))
const cellNote = cell > 0 ? "（已用 " + cell + " 群基格尔德细胞代替充能/反应）" : ""
if (mode === "复原") {
  if (lv < 60) hint("自然守护：60 级起可使用复原模式。")
  else {
    resource(caster, "action", -1)
    if (targets.length === 0) hint("自然守护（复原）：请选择周围 1.5m 内目标（含自己）。")
    for (const t of targets) {
      restore(t, lv >= 100 ? "高等" : "次级")
      hint("自然守护（复原）：消耗 1 动作，使 " + t.name + " 获得" + (lv >= 100 ? "高等复原术" : "次级复原术") + "效果；每目标需消耗 3 个自然守护充能（可用基格尔德细胞代替）" + cellNote + "。")
    }
  }
} else {
  if (lv < 10) hint("自然守护（减攻）：10 级起可用。")
  resource(caster, "reaction", -1)
  const n = Math.max(1, Math.floor(Number(充能数) || 1))
  const per = lv >= 100 ? 4 : lv >= 60 ? 3 : 2
  hint("自然守护（减攻）：消耗 1 反应与 " + n + " 个自然守护充能 → 使该次对 3m 内队友的攻击掷骰获得 -" + (per * n) + "（每充能 -" + per + "；每 1 群基格尔德细胞可代替 1 反应或 1 充能；每长休充能 = 契术师等级÷10）" + cellNote + "。")
}
`
  }),
  extra({
    id: 'official.class.zhi-gao-ren-xing',
    name: '至高韧性',
    desc: '至高之界动作：完成长休或短休后给予自身 200 威力护盾（光耀，魅力，物防或特防自选）；并可选择自身 6m 内最多 5 个可见生物给予各 130 威力护盾；战斗中可用 1 动作与 6 个治愈之光充能再次触发该效果。',
    ring: null,
    power: 200,
    target: { mode: 'manual' },
    params: [{ key: '模式', label: '休息 / 消耗充能', type: 'string', default: '休息' }],
    cast: `
if (String(模式) === "消耗充能") {
  resource(caster, "action", -1)
  hint("至高韧性：消耗 1 动作与 6 个治愈之光充能再次触发：给予自身 200 威力护盾，并可给予 6m 内最多 5 个可见生物各 130 威力护盾（光耀，魅力，物防或特防自选；请手动处理队友护盾与充能）。")
}
shield(caster, 200, { power: true, type: "光耀", mod: "魅力" })
if (targets.length > 0) {
  let count = 0
  for (const t of targets) {
    if (count < 5) {
      count = count + 1
      shield(t, 130, { power: true, type: "光耀", mod: "魅力" })
    }
  }
}
hint("至高韧性：给予自身 200 威力护盾（光耀，魅力，物防或特防自选）；可给予 6m 内最多 5 个可见生物各 130 威力护盾（已结算选中目标）；战斗中消耗 1 动作与 6 个治愈之光充能可再次触发。")
`
  }),
  extra({
    id: 'official.class.rong-shen-ru-ying',
    name: '融身入影',
    desc: '契术师动作（魔能祈唤，1 动作）：当你处于轻度或重度遮蔽时，进入持续到长休的隐形状态（离开遮蔽后仍持续）；攻击或施法时随即显形。',
    ring: null,
    target: { mode: 'self' },
    cast: `
resource(caster, "action", -1)
status(caster, "隐形", 600)
hint("融身入影：当你处于轻度或重度遮蔽时，消耗 1 动作进入持续到长休的隐形状态（离开轻度/重度遮蔽后仍持续；已附加 600 回合隐形近似长休）；攻击或施法时随即显形。")
`
  }),
  extra({
    id: 'official.class.yin-ming-zhe',
    name: '饮命者',
    desc: '契术师动作：你使用契约武器的武器攻击某个生物时，额外造成 30 威力黯蚀特殊伤害（黯蚀，魅力）。',
    ring: null,
    power: 30,
    elemType: '黯蚀',
    psType: '特殊',
    target: { mode: 'manual' },
    cast: `
if (targets.length === 0) hint("饮命者：请选择被契约武器攻击命中的生物。")
for (const t of targets) {
  damage(t, 30, { type: "黯蚀", def: "特防", attack: "特攻", mod: "魅力", upcastBonus: false })
  hint("饮命者：契约武器攻击 " + t.name + " 时额外造成 30 威力黯蚀特殊伤害（黯蚀，魅力；与契约武器攻击共用攻击掷骰）。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-zhan',
    name: '魔能斩',
    desc: '契术师动作（1 环起，60PP，近战武器攻击范围；魔能祈唤）：近战武器普通攻击（不含视为武器攻击的招式）时使用，环阶等于契术师法术最大环位一半向下取整；1 环 60PP、之后每环 +90PP；额外造成 30+30×环位 威力力场物理挥砍或力场特殊伤害（力场，武器攻击加值）；同一动作拆出的其他攻击发动魔能斩不再额外消耗 PP。',
    ring: 1,
    power: 60,
    elemType: '力场',
    psType: '物理',
    costPP: 60,
    target: { mode: 'manual' },
    params: [
      { key: '环位', label: '魔能斩环位（1–5）', type: 'number', default: 1 },
      { key: '形态', label: '物理挥砍 / 特殊', type: 'string', default: '物理挥砍' },
      { key: '同动作续斩', label: '同一动作拆出的其他攻击（不再额外消耗 PP）', type: 'bool', default: false }
    ],
    cast: `
const r = Math.max(1, Math.min(5, Math.floor(Number(环位) || 1)))
const pp = 60 + (r - 1) * 90
if (!同动作续斩) resource(caster, "pp", -pp)
const p = 30 + 30 * r
const special = String(形态) === "特殊"
if (targets.length === 0) hint("魔能斩：请选择被此次近战武器普通攻击击中的目标。")
for (const t of targets) {
  const opts = { type: "力场", upcastBonus: false }
  if (special) opts.def = "特防"
  else {
    opts.aspect = "挥砍"
    opts.def = "物防"
  }
  damage(t, p, opts)
  hint("魔能斩（" + r + " 环，PP " + pp + "，" + (同动作续斩 ? "同动作续斩不额外消耗 PP" : "已消耗 PP") + "）：对 " + t.name + " 额外造成 " + p + " 威力力场" + (special ? "特殊" : "物理挥砍") + "伤害（力场，武器攻击加值）。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-bu-xie-di-yu',
    name: '魔能祈唤：不谐低语',
    desc: '魔能祈唤（1 环，60PP，1 动作，12m，V，超能力）：对一个能听见你的生物：感知豁免失败受 90 威力超能力特殊伤害并立即以反应向远离你方向移动其移动力允许距离（不进明显危险）；成功伤害修正 -2；耳聋目标豁免直接成功。',
    ring: 1,
    power: 90,
    elemType: '超能力',
    psType: '特殊',
    costPP: 60,
    target: { mode: 'manual' },
    params: [{ key: '目标耳聋', label: '目标处于耳聋状态（豁免直接成功）', type: 'bool', default: false }],
    cast: `
if (targets.length === 0) hint("魔能祈唤：不谐低语：请选择 12m 内一个能听见你的生物。")
for (const t of targets) {
  if (目标耳聋) {
    damage(t, 90, { type: "超能力", def: "特防", noAttackRoll: true, modifier: -2, upcastBonus: false })
    hint("魔能祈唤：不谐低语：" + t.name + " 耳聋 → 感知豁免直接判定成功，伤害修正 -2，不执行远离反应。")
  } else if (!save(t, "感知").ok) {
    damage(t, 90, { type: "超能力", def: "特防", noAttackRoll: true, upcastBonus: false })
    push(t, Math.max(0, Math.floor(Number(t.maxMov()) || 0)))
    hint("魔能祈唤：不谐低语：" + t.name + " 感知豁免失败 → 受到 90 威力超能力特殊伤害，并立即以反应向远离你的方向移动其移动力允许的距离（不会进入明显危险地域；可手动调整位移）。")
  } else {
    damage(t, 90, { type: "超能力", def: "特防", noAttackRoll: true, modifier: -2, upcastBonus: false })
    hint("魔能祈唤：不谐低语：" + t.name + " 感知豁免成功 → 伤害修正 -2，不执行远离反应。")
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-jiao-you-shu',
    name: '魔能祈唤：交友术',
    desc: '魔能祈唤（0 环，1 动作，6m，专注 1 分钟，S，超能力）：指定对你非敌对的生物，持续时间内你对其魅力技术检定具有优势；终止时其意识到被魔法操弄，态度转为敌对（后果由 DM 决定）。',
    ring: 0,
    costPP: 0,
    target: { mode: 'manual' },
    cast: `
resource(caster, "action", -1)
concentrate(caster)
hint("魔能祈唤：交友术：指定 6m 内一个对你非敌对的生物（已选择目标 " + targets.length + " 个）：专注 1 分钟内你对其魅力技术检定具有优势；法术终止时其意识到你曾用魔法操弄其情绪，态度转为敌对（暴力倾向者可能直接攻击，由 DM 决定）。")
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-zhen-ce-shan-e',
    name: '魔能祈唤：侦测善恶',
    desc: '魔能祈唤（1 环，0PP，1 动作，自身，专注 10 分钟，V/S，光耀）：感测 6m 内异怪、天界、元素、精类、邪魔、不死或迷宫幻影的存在与位置；知晓 6m 内物件/地点是否被祝福或亵渎；可穿透大多数障碍（限厚石20cm/金属2cm/铅0.5mm/木泥60cm）。',
    ring: 1,
    costPP: 0,
    target: { mode: 'self' },
    cast: `
resource(caster, "action", -1)
concentrate(caster)
hint("魔能祈唤：侦测善恶：专注 10 分钟，感测 6m 内异怪/天界生物/元素生物/精类/邪魔/不死生物/迷宫幻影的出现与具体位置，并知晓 6m 内物件或地点是否被祝福或亵渎；可穿透大部分障碍（限 20cm 石、2cm 金属、0.5mm 铅、60cm 木/泥）。")
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-zhen-ce-du-su',
    name: '魔能祈唤：侦测毒素',
    desc: '魔能祈唤（1 环，0PP，1 动作，自身，专注 10 分钟，V/S，草属性，仪式）：感测并定位 6m 内毒素、有毒生物（含毒属性宝可梦）与疾病，并判断具体类别；可穿透大部分障碍（限厚石20cm/金属2cm/铅0.5mm/木泥60cm）。',
    ring: 1,
    costPP: 0,
    target: { mode: 'self' },
    cast: `
resource(caster, "action", -1)
concentrate(caster)
hint("魔能祈唤：侦测毒素：专注 10 分钟，感测并定位 6m 内毒素、有毒生物（含毒属性宝可梦）与疾病，并判断具体类别；可穿透大部分障碍（限 20cm 石、2cm 金属、0.5mm 铅、60cm 木/泥）。")
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-zhen-ce-mo-fa',
    name: '魔能祈唤：侦测魔法',
    desc: '魔能祈唤（1 环，0PP，1 动作，自身，专注 10 分钟，V/S，超能力，仪式）：感测 6m 内存在的魔法；感测到后可用动作看到可见生物/物件周围灵光并分辨魔法学派与属性；可穿透大部分障碍（限厚石20cm/金属2cm/铅0.5mm/木泥60cm）。',
    ring: 1,
    costPP: 0,
    target: { mode: 'self' },
    cast: `
resource(caster, "action", -1)
concentrate(caster)
hint("魔能祈唤：侦测魔法：专注 10 分钟，感测 6m 内存在的魔法；可用动作观察可见生物或物件周围灵光并分辨魔法学派与法术属性；可穿透大部分障碍（限 20cm 石、2cm 金属、0.5mm 铅、60cm 木/泥）。")
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-jia-su-shu',
    name: '魔能祈唤：加速术',
    desc: '魔能祈唤（3 环，180PP，1 动作，6m，专注 1 分钟，每长休 1 次，V/S，飞行属性）：指定 6m 内一个可见的自愿生物，直至终止每回合可作出 1 个额外动作；法术终止时目标陷入与受术回合数相同回合的睡眠（至少 1 回合，无法被任何方式驱散）。',
    ring: 3,
    costPP: 180,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    statuses: [st('加速术', { lossOnTurn: 0, actionMdf: 1, tags: ['增益'] })],
    cast: `
resource(caster, "action", -1)
concentrate(caster)
if (targets.length === 0) hint("魔能祈唤：加速术：请选择 6m 内一个你能看见的自愿生物。")
for (const t of targets) {
  status(t, "加速术", 10)
  hint("魔能祈唤：加速术：" + t.name + " 在专注 1 分钟内每回合可作出 1 个额外动作（已附加状态）；法术终止时其陷入与受术回合数相同回合的睡眠（至少 1 回合，无法被任何方式驱散）。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-dong-wu-jiao-tan',
    name: '魔能祈唤：动物交谈',
    desc: '魔能祈唤（1 环，0PP，1 动作，自身，10 分钟，V/S，超能力，仪式）：获得理解并与野兽（智力≤4）、迷宫幻影、未获高级语言的宝可梦等沟通的能力；可获取其周围情报并尝试说服小忙（游说技术检定，DM 裁定）。',
    ring: 1,
    costPP: 0,
    target: { mode: 'self' },
    cast: `
resource(caster, "action", -1)
hint("魔能祈唤：动物交谈：10 分钟内获得理解并与野兽（智力≤4）、迷宫幻影及未获高级语言的宝可梦等沟通的能力；可获取其感知到的周围情报，并可用游说技术检定说服小忙（由 DM 判断）。")
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-yi-liao-shu',
    name: '魔能祈唤：医疗术',
    desc: '魔能祈唤（6 环，360PP，1 动作，12m，每长休 1 次，V/S，塑能任意属性）：对 12m 内一个可见生物造成 165 威力治疗（施法关键属性），治疗掷骰至少 19；终止目盲、耳聋及任何疾病；对构装体、不死生物与迷宫幻影无效；每升 1 环 +10 威力。',
    ring: 6,
    power: 165,
    costPP: 360,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [{ key: '环位', label: '施放环位（6 环起，每环 +10 威力）', type: 'number', default: 6 }],
    cast: `
const r = Math.max(6, Math.floor(Number(环位) || 6))
const p = 165 + (r - 6) * 10
resource(caster, "action", -1)
if (targets.length === 0) hint("魔能祈唤：医疗术：请选择 12m 内一个可见生物（构装体、不死生物与迷宫幻影无效）。")
for (const t of targets) {
  heal(t, p, { power: true, mod: "魅力" })
  removeStatus(t, "目盲")
  removeStatus(t, "耳聋")
  hint("魔能祈唤：医疗术（" + r + " 环）：" + t.name + " 获得 " + p + " 威力治疗（施法关键属性，掷骰至少 19），并终止目盲、耳聋与疾病；对构装体、不死生物与迷宫幻影无效。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-bian-xing-shu',
    name: '魔能祈唤：变形术',
    desc: '魔能祈唤（4 环，240PP，1 动作，12m，专注 1 小时，每长休 1 次，V/S，一般属性）：将可见生物变为曾触摸至少 1 小时的宝可梦形态；非自愿目标魅力豁免；不能对已变形或 HP 0 生效；可用 1 动作解除专注及变形；目标可 1 动作魅力豁免解除；变形期间种族/种族值/特性改变，保留职业/心智/个性；变回时 HP 不变。',
    ring: 4,
    costPP: 240,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [{ key: '自愿', label: '目标自愿被变形', type: 'bool', default: false }],
    statuses: [st('变形术', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
resource(caster, "action", -1)
concentrate(caster)
if (targets.length === 0) hint("魔能祈唤：变形术：请选择 12m 内一个可见生物。")
for (const t of targets) {
  if (!自愿 && save(t, "魅力").ok) {
    hint("魔能祈唤：变形术：" + t.name + " 魅力豁免成功，不受变形影响。")
  } else {
    status(t, "变形术", 600)
    hint("魔能祈唤：变形术（专注 1 小时）：" + t.name + " 变为所选的曾触摸 1 小时以上的宝可梦形态（种族/种族值/特性替换，保留职业/心智/个性；装备失效；变回时 HP 不变）；可用 1 动作解除专注及变形；目标可用 1 动作魅力豁免解除；已被变形或 HP 0 的目标无效。")
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-hui-sheng-shu',
    name: '魔能祈唤：回生术',
    desc: '魔能祈唤（3 环，180PP，1 动作，触及，每长休 1 次，V/S/M 钻石，死灵任意属性）：触碰一个濒死生物使其获得 180 威力治疗（施法关键属性）；因治疗脱离濒死时不丢失动作并可立即解除倒地。',
    ring: 3,
    power: 180,
    costPP: 180,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    cast: `
resource(caster, "action", -1)
if (targets.length === 0) hint("魔能祈唤：回生术：请选择触及内一个处于濒死状态的生物。")
for (const t of targets) {
  heal(t, 180, { power: true, mod: "魅力" })
  hint("魔能祈唤：回生术：触碰 " + t.name + " 使其获得 180 威力治疗（施法关键属性）；若因此脱离濒死，其不丢失动作并可立即解除倒地状态。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-kun-huo-shu',
    name: '魔能祈唤：困惑术',
    desc: '魔能祈唤（4 环，240PP，1 动作，12m，专注 1 分钟，每长休 1 次，V/S，超能力）：指定点 2m 半径球状区域内生物智力豁免失败陷入混乱状态（回合开始 d10 决定行为）；5 环起每环半径 +1m。',
    ring: 4,
    costPP: 240,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [{ key: '环位', label: '施放环位（4 环起，5 环起每环半径 +1m）', type: 'number', default: 4 }],
    cast: `
resource(caster, "action", -1)
concentrate(caster)
const r = Math.max(4, Math.floor(Number(环位) || 4))
const rad = 2 + Math.max(0, r - 4)
if (targets.length === 0) hint("魔能祈唤：困惑术：请选择 12m 内指定点半径 " + rad + "m 球状区域内的目标。")
for (const t of targets) {
  if (!save(t, "智力").ok) {
    status(t, "混乱", 10)
    hint("魔能祈唤：困惑术：" + t.name + " 智力豁免失败 → 陷入混乱（专注 1 分钟；受协助时需再次智力豁免成功才能自然结束；回合开始掷 d10 决定行为：1 随机方向耗尽移动力；2–6 停滞；7–8 随机近战普通攻击；9–10 随机招式/法术）。")
  } else {
    hint("魔能祈唤：困惑术：" + t.name + " 智力豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-da-bu-ben-xing',
    name: '魔能祈唤：大步奔行',
    desc: '魔能祈唤（1 环，0PP，1 动作，自身，1 小时，V/S，飞行属性）：触碰一个生物使其进入「大步奔行」状态（移动力 +2m）；2 环起每翻倍多指定一个目标。',
    ring: 1,
    costPP: 0,
    target: { mode: 'manual' },
    statuses: [st('大步奔行', { lossOnTurn: 0, movMdf: 2, tags: ['增益'] })],
    cast: `
resource(caster, "action", -1)
if (targets.length === 0) hint("魔能祈唤：大步奔行：请选择要触碰的生物（可为自己）。")
for (const t of targets) {
  status(t, "大步奔行", 600)
  hint("魔能祈唤：大步奔行：" + t.name + " 进入「大步奔行」状态：移动力 +2m，持续 1 小时。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-qiang-po-shu',
    name: '魔能祈唤：强迫术',
    desc: '魔能祈唤（4 环，240PP，1 动作，6m，专注 1 分钟，每长休 1 次，V/S，妖精）：6m 内能听见你的若干生物感知豁免，不可被魅惑者直接成功；失败视为受魅惑状态；每回合可用附赠动作指向方向，受术目标下回合开始后须用全部移动力向该方向移动（可在移动前后 1 动作感知豁免终止）；不会走向明显致命危害，移动可引借机。',
    ring: 4,
    costPP: 240,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    cast: `
resource(caster, "action", -1)
concentrate(caster)
if (targets.length === 0) hint("魔能祈唤：强迫术：请选择 6m 内能听见你的若干生物。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "魅惑", 10)
    hint("魔能祈唤：强迫术：" + t.name + " 感知豁免失败 → 视为受魅惑状态（专注 1 分钟）；你每回合可用附赠动作指向地点/方向，其下回合开始后必须用全部移动力向该方向移动（不会走向明显致命危害；移动可引借机攻击；移动前或后可 1 动作感知豁免成功终止）。")
  } else {
    hint("魔能祈唤：强迫术：" + t.name + " 感知豁免成功（或无法被魅惑），不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-e-du-chao-xiao',
    name: '魔能祈唤：恶毒嘲笑',
    desc: '魔能祈唤（0 环，0PP，1 动作，12m，V，超能力）：对 12m 内一个能听见你的生物：感知豁免失败受 40 威力超能力特殊伤害且其下一回合第一次攻击获得劣势；可以契约魔法施放。',
    ring: 0,
    power: 40,
    elemType: '超能力',
    psType: '特殊',
    costPP: 0,
    target: { mode: 'manual' },
    cast: `
resource(caster, "action", -1)
if (targets.length === 0) hint("魔能祈唤：恶毒嘲笑：请选择 12m 内一个能听见你说话的目标。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    damage(t, 40, { type: "超能力", def: "特防", attack: "特攻", mod: "魅力", noAttackRoll: true, upcastBonus: false })
    nextAttackMod(t, { dis: 1, uses: 1, tags: ["恶毒嘲笑"] })
    hint("魔能祈唤：恶毒嘲笑：" + t.name + " 感知豁免失败 → 受到 40 威力超能力特殊伤害，且其下一回合第一次攻击获得劣势（已注入下一次攻击）；可以契约魔法施放。")
  } else {
    hint("魔能祈唤：恶毒嘲笑：" + t.name + " 感知豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-wu-sheng-huan-ying',
    name: '魔能祈唤：无声幻影',
    desc: '魔能祈唤（1 环，0PP，1 动作，12m，专注 10 分钟，V/S，超能力）：创造不大于 3m×3m×3m 的纯粹视觉影像（仅视觉）；可用动作移动影像；物理互动或 1 动作调查检定（对抗法术 DC）可看穿。',
    ring: 1,
    costPP: 0,
    target: { mode: 'self' },
    cast: `
resource(caster, "action", -1)
concentrate(caster)
hint("魔能祈唤：无声幻影：专注 10 分钟，在 12m 内创造不大于 3m×3m×3m 的纯粹视觉影像（无听觉/嗅觉）；可用动作移动影像并改变外观；物理互动会暴露幻象，生物可用 1 动作调查检定对抗你的法术 DC 看穿。")
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-yi-rong-shu',
    name: '魔能祈唤：易容术',
    desc: '魔能祈唤（1 环，0PP，1 动作，自身，1 小时，V/S，妖精）：改变自身与随身衣物/护甲/武器外观：身高 ±20%（≤20cm）、体态胖瘦；不能改变身体形状；无法应对物理检查；生物用 1 动作调查检定对抗法术 DC 揭穿。',
    ring: 1,
    costPP: 0,
    target: { mode: 'self' },
    cast: `
resource(caster, "action", -1)
hint("魔能祈唤：易容术：持续 1 小时（可动作解除），改变自身与随身衣物/护甲/武器外观：身高 ±20%（最多 20cm）、体态可胖可瘦可匀称，不能改变身体形状；无法应对物理检查；生物可用 1 动作调查检定对抗你的法术 DC 揭穿伪装。")
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-si-yun-shu',
    name: '魔能祈唤：死云术',
    desc: '魔能祈唤（5 环，300PP，1 动作，12m，专注 10 分钟，每长休 1 次，V/S，毒）：创造 4m 半径球状剧毒浓雾（重度遮蔽，可绕角扩散，强风吹散，每回合向你回合开始远离你 2m）；回合内首次进入或区域内开始回合生物体质豁免：失败 120 威力毒特殊伤害 + 被下毒 3 回合 + 5 层中毒/溶解/腐蚀；成功 -2 + 被下毒 1 回合 + 2 层；无视屏息；每升 1 环 +10。',
    ring: 5,
    power: 120,
    elemType: '毒',
    psType: '特殊',
    costPP: 300,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [
      { key: '环位', label: '施放环位（5 环起，每环 +10 威力）', type: 'number', default: 5 },
      { key: '受威胁', label: '造成伤害时你受威胁（攻击劣势）', type: 'bool', default: false }
    ],
    cast: `
resource(caster, "action", -1)
concentrate(caster)
const r = Math.max(5, Math.floor(Number(环位) || 5))
const p = 120 + (r - 5) * 10
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? { x: targets[0].x, y: targets[0].y } : { x: caster.x, y: caster.y }
zone.create({ name: "死云术", radius: 4, center: centerPt, rounds: 100, maxPerOwner: 1 })
hint("魔能祈唤：死云术（" + r + " 环，威力 " + p + "）：12m 内指定点创造 4m 半径球状剧毒浓雾（重度遮蔽、绕角扩散、强风吹散、每回合远离你移动 2m）；回合内首次进入或区域内开始回合的生物体质豁免：失败受 " + p + " 威力毒特殊伤害并获被下毒 3 回合与 5 层中毒/溶解/腐蚀；成功伤害修正 -2 并获被下毒 1 回合与 2 层；屏息或无需呼吸也会受影响" + (受威胁 ? "；你受威胁时攻击劣势" : "") + "。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.code !== caster.code && zone.inZone(target, "死云术")) {
  const sv = save(target, "体质")
  damage(target, 120, { type: "毒", def: "特防", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })
  if (sv.ok) {
    status(target, "被下毒", 1)
    status(target, "中毒", 2)
    status(target, "溶解", 2)
    status(target, "腐蚀", 2)
  } else {
    status(target, "被下毒", 3)
    status(target, "中毒", 5)
    status(target, "溶解", 5)
    status(target, "腐蚀", 5)
  }
  hint("魔能祈唤：死云术：" + target.name + " 在区域内开始回合 → 体质豁免" + (sv.ok ? "成功（伤害修正 -2，被下毒 1 回合，2 层中毒/溶解/腐蚀）" : "失败（120 威力毒特殊伤害，被下毒 3 回合，5 层中毒/溶解/腐蚀）") + "。")
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) zone.remove("死云术", { caster: caster.code })
`
      }
    ]
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-si-zhe-jiao-tan',
    name: '魔能祈唤：死者交谈',
    desc: '魔能祈唤（3 环，0PP，1 动作，2m，10 分钟，V/S，黯蚀）：给一具具嘴且非不死生物的尸体赋予生命与智力，可问最多 5 个问题；回答限于生前所知，可能简短含糊或不说真话；同一尸体 10 日内只能生效一次。',
    ring: 3,
    costPP: 0,
    target: { mode: 'manual' },
    cast: `
resource(caster, "action", -1)
hint("魔能祈唤：死者交谈：10 分钟内可向 2m 内一具具嘴且非不死生物的尸体提出最多 5 个问题（尸体的回答限于生前所知，可能简短含糊或不真实）；同一尸体最近 10 日内被本法术作为目标则施法失败。")
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-si-zhe-fu-huo',
    name: '魔能祈唤：死者复活',
    desc: '魔能祈唤（5 环，300PP，1 动作，触及，每长休 1 次，V/S/M 钻石，死灵任意属性）：触碰濒死生物使其获得 220 威力治疗（施法关键属性），并驱散其身上所有在高等复原术效应范围内的常见负面状态；因治疗脱离濒死时不丢动作并可立即解除倒地。',
    ring: 5,
    power: 220,
    costPP: 300,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    cast: `
resource(caster, "action", -1)
if (targets.length === 0) hint("魔能祈唤：死者复活：请选择触及内一个处于濒死状态的生物。")
for (const t of targets) {
  heal(t, 220, { power: true, mod: "魅力" })
  restore(t, "高等")
  hint("魔能祈唤：死者复活：触碰 " + t.name + " 使其获得 220 威力治疗（施法关键属性），并驱散其身上所有高等复原术效应范围内的常见负面状态（已执行高等复原）；因治疗脱离濒死时不丢动作并可立即解除倒地。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-zhi-liao-dao-yan',
    name: '魔能祈唤：治疗祷言',
    desc: '魔能祈唤（2 环，120PP，1 动作，6m，每长休 1 次，V，任意属性）：契约魔法施放，至多六个可见生物各获 130 威力治疗（施法关键属性，掷骰至少 10）；战斗内可咏唱专注至下回合后用 1 附赠动作免 PP 施放（掷骰至少 5）；不死/迷宫幻影/构装无效；每升 1 环 +20 威力。',
    ring: 2,
    power: 130,
    costPP: 120,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [
      { key: '环位', label: '施放环位（2 环起，每环 +20 威力）', type: 'number', default: 2 },
      { key: '咏唱完成', label: '咏唱至下回合后用附赠动作免 PP 施放（掷骰至少 5）', type: 'bool', default: false }
    ],
    cast: `
const r = Math.max(2, Math.floor(Number(环位) || 2))
const p = 130 + (r - 2) * 20
if (!咏唱完成) resource(caster, "pp", -120)
if (targets.length === 0) hint("魔能祈唤：治疗祷言：请选择 6m 内至多六个你能看见的生物（威力 " + p + "）。")
let count = 0
for (const t of targets) {
  if (count < 6) {
    count = count + 1
    heal(t, p, { power: true, mod: "魅力" })
    hint("魔能祈唤：治疗祷言（" + r + " 环）：" + t.name + " 获得 " + p + " 威力治疗（施法关键属性；掷骰至少 " + (咏唱完成 ? "5" : "10") + "）；对不死生物、迷宫幻影与构装生物无效" + (咏唱完成 ? "；已通过咏唱完成免 PP 施放" : "；每长休 1 次") + "。")
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-fa-shi-hu-jia',
    name: '魔能祈唤：法师护甲',
    desc: '魔能祈唤（1 环，0PP，1 动作，自身，1 小时，V/S，力场）：触碰一个自愿生物使其被保护性力场环绕：回避 +1（与是否穿甲无关）；可用 1 动作解散法术。',
    ring: 1,
    costPP: 0,
    target: { mode: 'manual' },
    cast: `
resource(caster, "action", -1)
if (targets.length === 0) hint("魔能祈唤：法师护甲：请选择要触碰的自愿生物（可为自己）。")
for (const t of targets) {
  attrMod(t, "闪避", 1)
  remind("法师护甲（1 小时）", t.name + " 受保护性魔法力场环绕：回避 +1（与是否穿甲无关），持续 1 小时；可用 1 动作解散，到期请移除。", { turns: 600, unit: "round", targets: [t] })
  hint("魔能祈唤：法师护甲：" + t.name + " 获得回避 +1（已追加固定属性），持续 1 小时；与是否穿甲无关；可用 1 动作解散。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-fa-shu-wu-xiao-jie-jie',
    name: '魔能祈唤：法术无效结界',
    desc: '魔能祈唤（6 环，360PP，1 动作，自身 2m/3m 半径，专注 1 小时，每长休 1 次，V/S/M 玻璃或水晶珠，一般属性）：生成半径 3m 不移动的微光屏障；任何从屏障外施放的 5 环或更低环阶法术（不含种族招式）无法影响屏障内生物或物件（即使升环施法）；每升 1 环可阻挡法术环阶 +1。',
    ring: 6,
    costPP: 360,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '环位', label: '施放环位（6 环起，每环可阻挡环阶 +1）', type: 'number', default: 6 }],
    cast: `
resource(caster, "action", -1)
concentrate(caster)
const r = Math.max(6, Math.floor(Number(环位) || 6))
const maxRingBlocked = 5 + (r - 6)
hint("魔能祈唤：法术无效结界（" + r + " 环）：专注 1 小时，生成半径 3m 不移动微光屏障；任何从屏障外施放的 " + maxRingBlocked + " 环或更低环阶法术（不含种族招式）无法影响屏障内生物或物件（即使以升环施法施放也无法突破）；屏障内区域也被这些法术排除在范围外；珠子在法术终止时破碎。")
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-zai-huo-shu',
    name: '魔能祈唤：灾祸术',
    desc: '魔能祈唤（1 环，60PP，1 动作，6m，专注 1 分钟，每长休 1 次，V/S，黯蚀）：指定至多三个可见生物魅力豁免；失败者获得 3 层诅咒，且直至终止其攻击掷骰 -2、豁免掷骰 -2；2 环起每翻倍多 1 目标。',
    ring: 1,
    costPP: 60,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [{ key: '环位', label: '施放环位（2 环起每翻倍 +1 目标）', type: 'number', default: 1 }],
    statuses: [
      st('灾祸术', {
        lossOnTurn: 0,
        onAttackMdf: -2,
        abilitySaveMdf: { 力量: -2, 敏捷: -2, 体质: -2, 智力: -2, 感知: -2, 魅力: -2 },
        tags: ['诅咒', '负面']
      })
    ],
    cast: `
resource(caster, "action", -1)
concentrate(caster)
const r = Math.max(1, Math.floor(Number(环位) || 1))
const maxTargets = r >= 8 ? 6 : r >= 4 ? 5 : r >= 2 ? 4 : 3
if (targets.length === 0) hint("魔能祈唤：灾祸术：请选择 6m 内至多 " + maxTargets + " 个你能看见的生物。")
let count = 0
for (const t of targets) {
  if (count < maxTargets) {
    count = count + 1
    if (!save(t, "魅力").ok) {
      status(t, "诅咒", 3)
      status(t, "灾祸术", 10)
      hint("魔能祈唤：灾祸术：" + t.name + " 魅力豁免失败 → 获得 3 层诅咒，专注 1 分钟内攻击掷骰 -2、豁免掷骰 -2（已附加状态）。")
    } else {
      hint("魔能祈唤：灾祸术：" + t.name + " 魅力豁免成功，不受影响。")
    }
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-yi-bing-chong-qun',
    name: '魔能祈唤：疫病虫群',
    desc: '魔能祈唤（5 环，300PP，1 动作，12m，专注 10 分钟，每长休 1 次，V/S，虫）：以指定点为中心半径 4m 球状虫群（困难地形、轻度遮蔽、绕角扩散）；回合内首次进入或区域内开始回合生物体质豁免：失败受 120 威力虫物理穿刺（特攻）并获 5 层信息素，成功伤害修正 -2。',
    ring: 5,
    power: 120,
    elemType: '虫',
    psType: '物理',
    costPP: 300,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '环位', label: '施放环位（5 环起）', type: 'number', default: 5 }],
    cast: `
resource(caster, "action", -1)
concentrate(caster)
const castRing = Math.max(5, Number(环位) || ring || 5)
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? { x: targets[0].x, y: targets[0].y } : { x: caster.x, y: caster.y }
zone.create({ name: "疫病虫群", radius: 4, center: centerPt, rounds: 100, maxPerOwner: 1 })
hint("魔能祈唤：疫病虫群（" + castRing + " 环）：12m 内指定点半径 4m 球状虫群（困难地形、轻度遮蔽、绕角扩散、专注 10 分钟）；回合内首次进入或区域内开始回合的生物体质豁免：失败受 120 威力虫物理穿刺（特攻）并获 5 层信息素；成功伤害修正 -2。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.code !== caster.code && zone.inZone(target, "疫病虫群")) {
  const sv = save(target, "体质")
  damage(target, 120, { type: "虫", aspect: "穿刺", attack: "特攻", def: "物防", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })
  if (!sv.ok) status(target, "信息素", 5)
  hint("魔能祈唤：疫病虫群：" + target.name + " 在区域内开始回合 → 体质豁免" + (sv.ok ? "成功（伤害修正 -2）" : "失败（120 威力虫物理穿刺，5 层信息素）") + "。")
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) zone.remove("疫病虫群", { caster: caster.code })
`
      }
    ]
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-duan-xun-shu',
    name: '魔能祈唤：短讯术',
    desc: '魔能祈唤（3 环，0PP，1 动作，无限，1 轮，V/S，超能力）：向熟识生物发送不超过 200 字节的信息（UTF-8），对方可立即回复；目标智力至少 1；跨位面有 5% 概率无法到达。',
    ring: 3,
    costPP: 0,
    target: { mode: 'self' },
    params: [
      { key: '讯息', label: '发送的信息（不超过 200 字节）', type: 'string', default: '' },
      { key: '同面位', label: '目标与你处于同一存在位面', type: 'bool', default: true }
    ],
    cast: `
resource(caster, "action", -1)
const bytes = String(讯息).length * 3
if (!同面位 && randInt(1, 100) <= 5) {
  hint("魔能祈唤：短讯术：目标与你不在同一存在位面，本次传讯未能到达（5% 失败）。")
} else {
  hint("魔能祈唤：短讯术：向熟识生物发送信息「" + String(讯息) + "」（UTF-8 约 " + bytes + " 字节 ≤ 200）；对方可在心中听到并认出你（若认识你），也可立即回复；目标智力须至少 1；可跨任意距离与位面。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-zhu-fu-shu',
    name: '魔能祈唤：祝福术',
    desc: '魔能祈唤（1 环，60PP，1 动作，6m，专注 1 分钟，每长休 1 次，V/S，光耀）：祝福至多三个生物，使其获得 3 层祝福（攻击掷骰 +2、豁免掷骰 +2）；2 环起每翻倍多 1 目标。',
    ring: 1,
    costPP: 60,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [{ key: '环位', label: '施放环位（2 环起每翻倍 +1 目标）', type: 'number', default: 1 }],
    cast: `
resource(caster, "action", -1)
concentrate(caster)
const r = Math.max(1, Math.floor(Number(环位) || 1))
const maxTargets = r >= 8 ? 6 : r >= 4 ? 5 : r >= 2 ? 4 : 3
if (targets.length === 0) hint("魔能祈唤：祝福术：请选择 6m 内至多 " + maxTargets + " 个生物。")
let count = 0
for (const t of targets) {
  if (count < maxTargets) {
    count = count + 1
    status(t, "祝福", 3)
    hint("魔能祈唤：祝福术：" + t.name + " 获得 3 层祝福（攻击掷骰 +2、豁免掷骰 +2，专注 1 分钟）。")
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-huan-man-shu',
    name: '魔能祈唤：缓慢术',
    desc: '魔能祈唤（3 环，180PP，1 动作，12m，专注 1 分钟，每长休 1 次，V/S，超能力）：至多六个生物感知豁免失败：移动力消耗增加 1 倍、回避 -2、敏捷豁免 -2、不能反应、每回合只能动作或附赠动作之一、每回合只能攻击一次、1 动作法术需 d20≥11 否则延迟；每回合开始可再豁免终止。',
    ring: 3,
    costPP: 180,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    statuses: [
      st('缓慢术', {
        lossOnTurn: 0,
        abilitySaveMdf: { 敏捷: -2 },
        reactionMdf: -1,
        tags: ['负面']
      })
    ],
    cast: `
resource(caster, "action", -1)
concentrate(caster)
if (targets.length === 0) hint("魔能祈唤：缓慢术：请选择 12m 内至多六个生物。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "缓慢术", 10)
    attrMod(t, "闪避", -2)
    hint("魔能祈唤：缓慢术：" + t.name + " 感知豁免失败 → 移动力消耗增加 1 倍、回避 -2（已追加）、敏捷豁免 -2、不能反应、每回合只能动作或附赠动作之一、每回合只能攻击一次；1 动作法术需掷 d20 ≥ 11 否则延迟到其下一回合；其回合开始可再感知豁免终止。")
  } else {
    hint("魔能祈唤：缓慢术：" + t.name + " 感知豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-qun-ti-zhi-yu-zhen-yan',
    name: '魔能祈唤：群体治愈真言',
    desc: '魔能祈唤（3 环，180PP，1 附赠动作，12m，每长休 1 次，V，任意属性）：至多六个可见生物各获 50 威力治疗（施法关键属性）；不死/迷宫幻影/构装无效；4 环起每环 +5 治疗量。',
    ring: 3,
    power: 50,
    costPP: 180,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [{ key: '环位', label: '施放环位（3 环起，每环 +5 治疗）', type: 'number', default: 3 }],
    cast: `
resource(caster, "bonusAction", -1)
const r = Math.max(3, Math.floor(Number(环位) || 3))
const p = 50 + (r - 3) * 5
if (targets.length === 0) hint("魔能祈唤：群体治愈真言：请选择 12m 内至多六个你能看见的生物（治疗威力 " + p + "）。")
let count = 0
for (const t of targets) {
  if (count < 6) {
    count = count + 1
    heal(t, p, { power: true, mod: "魅力" })
    hint("魔能祈唤：群体治愈真言（" + r + " 环）：" + t.name + " 获得 " + p + " 威力治疗（施法关键属性）；对不死生物、迷宫幻影与构装生物无效。")
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-qun-ti-liao-shang-shu',
    name: '魔能祈唤：群体疗伤术',
    desc: '魔能祈唤（5 环，300PP，1 动作，12m，每长休 1 次，V/S，任意属性）：指定点 6m 半径球状区域内至多六个生物各获 120 威力治疗（施法关键属性）；构装/不死/迷宫幻影无效；6 环起每环 +10 治疗威力。',
    ring: 5,
    power: 120,
    costPP: 300,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [{ key: '环位', label: '施放环位（5 环起，每环 +10 治疗）', type: 'number', default: 5 }],
    cast: `
resource(caster, "action", -1)
const r = Math.max(5, Math.floor(Number(环位) || 5))
const p = 120 + (r - 5) * 10
if (targets.length === 0) hint("魔能祈唤：群体疗伤术：请选择 12m 内指定点半径 6m 区域内至多六个生物（治疗威力 " + p + "）。")
let count = 0
for (const t of targets) {
  if (count < 6) {
    count = count + 1
    heal(t, p, { power: true, mod: "魅力" })
    hint("魔能祈唤：群体疗伤术（" + r + " 环）：" + t.name + " 获得 " + p + " 威力治疗（施法关键属性）；对构装生物、不死生物与迷宫幻影无效。")
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-xu-jia-sheng-ming',
    name: '魔能祈唤：虚假生命',
    desc: '魔能祈唤（1 环，0PP，1 动作，自身，1 小时，V/S，黯蚀）：给予自己 115 威力护盾（施法关键属性）；每升 1 环 +10 威力。',
    ring: 1,
    power: 115,
    costPP: 0,
    target: { mode: 'self' },
    params: [{ key: '环位', label: '施放环位（1 环起，每环 +10 护盾）', type: 'number', default: 1 }],
    cast: `
resource(caster, "action", -1)
const r = Math.max(1, Math.floor(Number(环位) || 1))
const p = 115 + (r - 1) * 10
shield(caster, p, { power: true, mod: "魅力" })
hint("魔能祈唤：虚假生命（" + r + " 环）：给予自己 " + p + " 威力护盾（施法关键属性），持续 1 小时。")
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-tiao-yue-shu',
    name: '魔能祈唤：跳跃术',
    desc: '魔能祈唤（1 环，0PP，1 附赠动作，自身，1 分钟，V/S，飞行）：触碰一个生物使其最大跳跃距离与最大跳跃高度在持续时间内增加 2 倍（即 3 倍）；若对自己使用可立即免费进行一次跳跃。',
    ring: 1,
    costPP: 0,
    target: { mode: 'manual' },
    statuses: [st('跳跃术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
resource(caster, "bonusAction", -1)
if (targets.length === 0) hint("魔能祈唤：跳跃术：请选择要触碰的生物（可为自己）。")
for (const t of targets) {
  status(t, "跳跃术", 10)
  hint("魔能祈唤：跳跃术：" + t.name + " 的最大跳跃距离与最大跳跃高度在 1 分钟内增加 2 倍（即变为 3 倍）" + (t.code === caster.code ? "；可立即不消耗附赠动作进行一次跳跃" : "") + "。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-tong-xiao-yu-yan',
    name: '魔能祈唤：通晓语言',
    desc: '魔能祈唤（1 环，0PP，1 动作，自身，1 小时，V/S，超能力，仪式）：知晓所听到所有语言的字面意义；可触碰文字阅读（每页 1 分钟）；不能破译密语符文。',
    ring: 1,
    costPP: 0,
    target: { mode: 'self' },
    cast: `
resource(caster, "action", -1)
hint("魔能祈唤：通晓语言：持续 1 小时，知晓所听到所有语言的字面意义；可通过触碰书写文字读懂字面意义（每页约 1 分钟）；密语符文等非书写语言无法破译。")
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-zhong-shang-shu',
    name: '魔能祈唤：重伤术',
    desc: '魔能祈唤（6 环，360PP，1 动作，12m，V/S，黯蚀）：目标体质豁免失败受 215 威力黯蚀特殊伤害（成功伤害修正 -2）；伤害不能将 HP 降至低于 1；失败则 HP 上限减少等量（维持 1 小时，可由至少高等复原术级别移除疾病效应移除）。',
    ring: 6,
    power: 215,
    elemType: '黯蚀',
    psType: '特殊',
    costPP: 360,
    target: { mode: 'manual' },
    cast: `
resource(caster, "action", -1)
if (targets.length === 0) hint("魔能祈唤：重伤术：请选择 12m 内一个你能看见的生物。")
for (const t of targets) {
  const before = Number(t.maxHP) || 0
  const hpBefore = Number(t.hp) || 0
  if (!save(t, "体质").ok) {
    damage(t, 215, { type: "黯蚀", def: "特防", noAttackRoll: true, hpFloor: 1, upcastBonus: false })
    const hurt = Math.max(0, hpBefore - (Number(t.hp) || 0))
    hint("魔能祈唤：重伤术：" + t.name + " 体质豁免失败 → 受到 215 威力黯蚀特殊伤害（不能将其 HP 降至低于 1）；其 HP 上限减少 " + hurt + "（与其他 HP 上限减损叠加，维持 1 小时，可由高等复原术级别移除疾病效应移除）。")
  } else {
    damage(t, 215, { type: "黯蚀", def: "特防", noAttackRoll: true, modifier: -2, hpFloor: 1, upcastBonus: false })
    hint("魔能祈唤：重伤术：" + t.name + " 体质豁免成功 → 伤害修正 -2（不能将 HP 降至低于 1），不减少 HP 上限。")
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-yin-guang-rui-yu',
    name: '魔能祈唤：银光锐语',
    desc: '魔能祈唤（5 环，300PP，1 反应，12m，每短休 1 次，V，妖精）：可见且能听见你的生物进行攻击掷骰/技术检定/豁免时，使其该次掷骰获得 -1 劣势；之后可选择 12m 内另一生物（可自己）使其 1 分钟内第一次攻击掷骰/技术检定/豁免获得 +1 优势。',
    ring: 5,
    costPP: 300,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'manual' },
    params: [{ key: '类型', label: '攻击 / 技术检定 / 豁免', type: 'string', default: '攻击' }],
    cast: `
resource(caster, "reaction", -1)
if (targets.length === 0) hint("魔能祈唤：银光锐语：请选择 12m 内一个可见且能听见你的生物（可分心目标），并可将第二个目标设为受益者。")
const disTarget = targets.length > 0 ? targets[0] : null
const buffTarget = targets.length > 1 ? targets[1] : caster
if (disTarget) {
  if (String(类型) === "攻击") nextAttackMod(disTarget, { dis: 1, uses: 1, tags: ["银光锐语"] })
  hint("魔能祈唤：银光锐语：消耗 1 反应，" + disTarget.name + " 本次" + String(类型) + "获得 -1 劣势。")
  if (String(类型) === "攻击") nextAttackMod(buffTarget, { adv: 1, uses: 1, tags: ["银光锐语"] })
  hint("魔能祈唤：银光锐语：" + buffTarget.name + " 接下来 1 分钟内的第一次" + String(类型) + "获得 +1 优势（已注入下一次攻击；同一生物同时只拥有一次该增益）。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-jiang-zhou-shu',
    name: '魔能祈唤：降咒术',
    desc: '魔能祈唤（3 环，180PP，1 动作，触及，专注 1 分钟，每长休 1 次，V/S，黯蚀）：触碰生物魅力豁免失败被诅咒，从 5 种诅咒中选一（属性豁免/检定劣势；一项能力 -30；对你攻击劣势；每回合开始感知豁免失败浪费动作；你的攻击对其额外 +20 黯蚀特殊）；4 环 10 分钟、5 环 8 小时且 5 环免专注。',
    ring: 3,
    power: 20,
    elemType: '黯蚀',
    psType: '特殊',
    costPP: 180,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [
      { key: '诅咒类型', label: '检定劣势 / 能力-30 / 攻击劣势 / 浪费动作 / 额外黯蚀', type: 'string', default: '攻击劣势' },
      { key: '环位', label: '施放环位（3 环起）', type: 'number', default: 3 },
      { key: '属性', label: '选择的能力属性（能力-30 用）', type: 'string', default: '物防' }
    ],
    statuses: [st('降咒术·诅咒', { lossOnTurn: 0, tags: ['诅咒', '负面'] })],
    cast: `
resource(caster, "action", -1)
const r = Math.max(3, Math.floor(Number(环位) || 3))
if (r < 5) concentrate(caster)
if (targets.length === 0) hint("魔能祈唤：降咒术：请选择触及范围内一个生物。")
for (const t of targets) {
  if (!save(t, "魅力").ok) {
    status(t, "降咒术·诅咒", r >= 5 ? 4800 : r >= 4 ? 100 : 10, { source: caster.code })
    const kind = String(诅咒类型)
    if (kind === "能力-30") attrMod(t, String(属性), -30)
    if (kind === "攻击劣势") nextAttackMod(t, { dis: 1, uses: 99, tags: ["降咒术"] })
    let dur = r >= 5 ? "8 小时（5 环起免专注）" : r >= 4 ? "专注至多 10 分钟" : "专注 1 分钟"
    hint("魔能祈唤：降咒术（" + r + " 环，" + dur + "）：" + t.name + " 魅力豁免失败被诅咒 → " + kind + (kind === "能力-30" ? "（" + String(属性) + " -30 已追加）" : "（请手动应用对应规则）") + "；移除诅咒可终止；DM 可裁定其他诅咒。")
  } else {
    hint("魔能祈唤：降咒术：" + t.name + " 魅力豁免成功，不受影响。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "魔能祈唤：降咒术" })
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-gao-deng-fu-yuan-shu',
    name: '魔能祈唤：高等复原术',
    desc: '魔能祈唤（5 环，300PP，1 动作，触及，每长休 1 次，V/S，一般）：解除一项弱化效应：力竭等级 -1，或终止魅惑/石化/普通失能昏迷/诅咒/属性值减损/HP 上限降低/PP 上限降低/普通负面持续或累积状态（100 层）/能力弱化（最多向基准变化 40）/移动命中回避弱化等。',
    ring: 5,
    costPP: 300,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [{ key: '解除类型', label: '要解除的弱化效应描述', type: 'string', default: '' }],
    cast: `
resource(caster, "action", -1)
if (targets.length === 0) hint("魔能祈唤：高等复原术：请选择触及范围内一个生物。")
for (const t of targets) {
  const n = restore(t, "高等")
  hint("魔能祈唤：高等复原术：解除 " + t.name + " 的一项弱化效应（" + String(解除类型 || "所选效应") + "，已执行高等复原移除 " + n + " 项）；若为力竭等级 -1 或能力弱化向基准变化最多 40 / PP 上限等请手动处理。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-qi-huan-mei-huo-bao-ke-meng',
    name: '魔能祈唤：魅惑宝可梦',
    desc: '魔能祈唤（1 环，0PP，1 动作，6m，1 小时，V/S，妖精）：尝试魅惑 6m 内可见的宝可梦生物：感知豁免（若你或同伴正与其战斗则优势）失败则被魅惑至终止或直到你/同伴伤害它；2 环起每翻倍多 1 目标（目标间距离不超过 6m）。',
    ring: 1,
    costPP: 0,
    target: { mode: 'manual' },
    params: [
      { key: '环位', label: '施放环位（2 环起每翻倍 +1 目标）', type: 'number', default: 1 },
      { key: '正在战斗', label: '你或同伴正在与该生物战斗（其豁免优势）', type: 'bool', default: false }
    ],
    cast: `
resource(caster, "action", -1)
const r = Math.max(1, Math.floor(Number(环位) || 1))
const maxTargets = r >= 4 ? 3 : r >= 2 ? 2 : 1
if (targets.length === 0) hint("魔能祈唤：魅惑宝可梦：请选择 6m 内至多 " + maxTargets + " 个可见的宝可梦生物。")
let count = 0
for (const t of targets) {
  if (count < maxTargets) {
    count = count + 1
    const svOpts = {}
    if (正在战斗) svOpts.adv = 1
    if (!save(t, "感知", svOpts).ok) {
      status(t, "魅惑", 600)
      hint("魔能祈唤：魅惑宝可梦：" + t.name + " 感知豁免失败 → 被魅惑至 1 小时或直到你/同伴对其做出伤害行为；期间视你为友方且熟悉的人；法术终止后会发觉曾被魅惑。")
    } else {
      hint("魔能祈唤：魅惑宝可梦：" + t.name + " 感知豁免成功" + (正在战斗 ? "（正在战斗具有优势）" : "") + "，不受影响。")
    }
  }
}
`
  }),
  extra({
    id: 'official.class.mo-neng-xun-jie',
    name: '魔能迅捷',
    desc: '契术师动作（1 附赠动作，30PP）：同时使出撤离和躲藏，并获得仅在本回合可用的 3m 移动力（不算在本回合的一倍移动力里）。',
    ring: null,
    costPP: 30,
    target: { mode: 'self' },
    cast: `
resource(caster, "bonusAction", -1)
resource(caster, "pp", -30)
setNoOpportunity(caster, true)
resource(caster, "mov", 3)
hint("魔能迅捷：消耗 1 附赠动作与 30PP，同时使出撤离（已设置不触发借机）与躲藏，并获得仅本回合可用的 3m 移动力（已追加，不计入一倍移动力）。")
`
  })
]
