/** PMDnD 官方包 · 法师 & 奥术传承（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

export const WIZARD_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.bu-si-nu-pu',
    name: '不死奴仆',
    desc: '死灵学派动作（1 附赠动作）：消耗自身全部护盾获得等量 HP 的仆从（最多 1 个）；仆从存在时你即将受到的伤害先由仆从承受，超出部分再由你承受；可 1 附赠动作指挥其徒手打击或戏法。',
    ring: null,
    target: { mode: 'self' },
    vars: [{ key: '仆从HP', label: '仆从当前 HP', scope: 'caster', initial: 0, lifetime: 'encounter' }],
    cast: `
const sh = removeShield(caster)
vars.仆从HP = sh
hint("不死奴仆：消耗自身全部护盾（" + sh + "）获得等量 HP 的仆从（最多 1 个）；仆从存在时你即将受到的伤害先由仆从承受（超出部分再由你承受）；可消耗 1 附赠动作指挥其徒手打击或使用戏法；战斗开始时若无仆从获得 1 HP 仆从；仆从存在时再获护盾可转化为新仆从或等量治疗。")
`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.code === caster.code && Number(vars.仆从HP) > 0) {
  const cur = Number(vars.仆从HP) || 0
  const dmg = Number(amount) || 0
  if (dmg <= cur) {
    preventDamage()
    vars.仆从HP = cur - dmg
  } else {
    modifyDamage(cur)
    vars.仆从HP = 0
  }
  hint("不死奴仆：仆从先承受本次伤害（剩余仆从 HP " + vars.仆从HP + "）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.cui-mian-ning-shi',
    name: '催眠凝视',
    desc: '附魔学派动作（1 动作，触及，2 回合）：指定触及内可见生物，感知豁免（智力或魅力 DC 自选）失败则陷入 2 回合催眠凝视（视为同时被魅惑与失能）；对已催眠目标使用则豁免自动失败并延长至 2 回合；目标每回合开始可再感知豁免（劣势）提前结束。',
    ring: null,
    params: [{ key: '方式', label: '目光 / 语言', type: 'string', default: '目光' }],
    cast: `
if (targets.length === 0) hint("催眠凝视：请选择触及范围内可见且能看见你或听见你声音的 1 个生物。")
for (const t of targets) {
  const already = t.hasStatus("魅惑") && t.hasStatus("失能")
  if (already) {
    status(t, "魅惑", 2)
    status(t, "失能", 2)
    hint("催眠凝视（" + 方式 + "）：" + t.name + " 已处于催眠凝视 → 豁免直接失败并延长至 2 回合。")
  } else if (!save(t, "感知").ok) {
    status(t, "魅惑", 2)
    status(t, "失能", 2)
    hint("催眠凝视（" + 方式 + "）：" + t.name + " 感知豁免失败 → 陷入 2 回合催眠凝视（同时视为魅惑+失能）；每回合开始可再感知豁免（劣势）提前结束，队友可用协助使其再豁免。")
  } else {
    hint("催眠凝视（" + 方式 + "）：" + t.name + " 感知豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.jian-ge',
    name: '剑歌',
    desc: '剑咏者动作（每长休 2 次，1 分钟）：消耗 1 剑歌充能进入 10 回合剑歌状态：回避与专注豁免 +2（50 级 +3、90 级 +4）、体操检定优势、+2m 移动力；需未穿中甲/重甲且未持盾、单手使用指定武器、不双手攻击；期间可获沉郁/激昂/间奏。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '等级', label: '角色等级（50 级 +3 / 90 级 +2 详见规则）', type: 'number', default: 1 }],
    statuses: [
      st('剑歌', {
        lossOnTurn: 1,
        movMdf: 2,
        underAttackMdf: -2,
        abilityCheckMdf: { 敏捷: 1 },
        tags: ['增益']
      })
    ],
    cast: `
const lv = Number(等级) || 0
const bonus = lv >= 90 ? 4 : lv >= 50 ? 3 : 2
status(caster, "剑歌", 10)
hint("剑歌：进入 10 回合剑歌状态：回避与专注豁免 +" + bonus + "（状态已按基础回避 +2 近似，差额请手动调整）、体操检定优势、移动力 +2m。持续条件：未着装中甲/重甲且未使用盾牌、单手使用匕首/长剑/刺剑/弯刀/短剑/镰刀之一、不双手使用武器攻击；状态下可每回合选择获得沉郁/激昂/间奏之一，附赠动作可消耗触发奏剑歌。")
`
  }),
  extra({
    id: 'official.class.jian-ge-chen-yu',
    name: '剑歌：沉郁',
    desc: '剑咏者动作（1 附赠动作，消耗 1 沉郁）：对自身进行 70 威力治疗（智力；50 级 95、90 级 120）；可选治疗 3m 内所有友方但修正 -2；额外消耗沉郁/间奏每层修正 +1.5。',
    ring: null,
    power: 70,
    target: { mode: 'self' },
    params: [
      { key: '等级', label: '角色等级', type: 'number', default: 1 },
      { key: '群体治疗', label: '治疗自身周围 3m 内所有友方', type: 'bool', default: false },
      { key: '额外层数', label: '额外消耗的沉郁或间奏层数', type: 'number', default: 0 }
    ],
    aim: { shape: 'circle', range: 3, side: 'enemy', centered: true },
    cast: `
const lv = Number(等级) || 0
const p = lv >= 90 ? 120 : lv >= 50 ? 95 : 70
const extra = Math.max(0, Math.floor(Number(额外层数) || 0))
const mod = (群体治疗 ? -2 : 0) + extra * 1.5
heal(caster, p, { power: true, modifier: mod })
if (群体治疗) {
  for (const c of allCreatures()) {
    if (c.code !== caster.code && isAlly(caster, c) && distance(caster, c) <= 3) heal(c, p, { power: true, modifier: mod })
  }
}
hint("剑歌：沉郁：消耗 1 层沉郁（额外 " + extra + " 层），治疗威力 " + p + "（修正 " + mod + "）" + (群体治疗 ? "，并治疗 3m 内所有友方" : "") + "；触发后获得撤离至回合结束。")
`
  }),
  extra({
    id: 'official.class.jian-ge-ji-ang',
    name: '剑歌：激昂',
    desc: '剑咏者动作（1 附赠动作，消耗 1 激昂）：本回合下一次攻击额外造成 70 威力无属性特殊伤害（智力；50 级 95、90 级 120）；额外消耗激昂/间奏每层修正 +1.5。',
    ring: null,
    power: 70,
    elemType: '无属性',
    psType: '特殊',
    target: { mode: 'self' },
    params: [
      { key: '等级', label: '角色等级', type: 'number', default: 1 },
      { key: '额外层数', label: '额外消耗的激昂或间奏层数', type: 'number', default: 0 }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 90 ? 120 : lv >= 50 ? 95 : 70
const extra = Math.max(0, Math.floor(Number(额外层数) || 0))
const mod = extra * 1.5
hint("剑歌：激昂：消耗 1 层激昂（额外 " + extra + " 层），本回合下一次攻击额外造成 " + p + " 威力无属性特殊伤害（智力；修正 +" + mod + "；不继承攻击动作 -1 修正；攻击类型须为可获取沉郁的类型）；请手动追加，触发后获得撤离至回合结束。")
`
  }),
  extra({
    id: 'official.class.bian-huan-shen-xing',
    name: '变换身形',
    desc: '变化学派动作（1 动作，自身，专注 1 小时，使用额外专注位）：变形为宝可梦形态（机制同变形术）；60 级 8 小时、100 级 24 小时；不因受击进行专注豁免；跨卡数据变更主要交 DM。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('变换身形', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
concentrate(caster)
status(caster, "变换身形", 1)
hint("变换身形：使用 1 动作进入变形（需专注 1 小时；60 级 8 小时 / 100 级 24 小时）；使用专用额外专注位且不因受击进行专注豁免；种族属性/HP 变化、招式与装备限制等跨卡规则请 DM 手动处理；可动作解除。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  removeStatus(caster, "变换身形")
  hint("变换身形：专注结束，解除变形。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.fen-zhong-zhi-li',
    name: '坟冢之力',
    desc: '死灵学派动作：自身 12m 内（不含迷宫幻影）有生物 HP 降至 0 时，可选择获得 150 威力状态治疗或状态护盾；每个生物每战限一次；选护盾且无仆从可免费将其转化为仆从。',
    ring: null,
    power: 150,
    elemType: '无属性',
    psType: '物理',
    target: { mode: 'self' },
    params: [{ key: '模式', label: '治疗 / 护盾', type: 'string', default: '治疗' }],
    cast: `
if (String(模式) === "护盾") {
  shield(caster, 150, { power: true })
  hint("坟冢之力：获得 150 威力状态护盾（若没有不死奴仆的仆从，可免费将其转化为仆从）。")
} else {
  heal(caster, 150, { power: true })
  hint("坟冢之力：获得 150 威力状态治疗。")
}
`,
    handlers: [
      {
        on: 'onDeath',
        code: `
if (distance(caster, target) <= 12) {
  hint("坟冢之力：" + target.name + " 在 12m 内 HP 降至 0 → 可选择获得 150 威力状态治疗或护盾（每个生物每场战斗限一次；请通过本条目选择模式结算）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.tian-yan-tong',
    name: '天眼通',
    desc: '预言学派动作（1 动作，每长休 1 次）：选择一种持续到长休的效应：12m 黑暗视觉；看到 2m 内视线中的隐形生物/物件；读懂绝大部分语言。陷入失能时结束。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '模式', label: '黑暗视觉 / 识破隐形 / 通晓语言', type: 'string', default: '黑暗视觉' }],
    statuses: [st('天眼通', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
status(caster, "天眼通", 1)
hint("天眼通：选择「" + 模式 + "」持续至长休（黑暗视觉 12m / 2m 内视线中隐形 / 通晓绝大部分语言）；陷入失能时结束。")
`
  }),
  extra({
    id: 'official.class.ao-shu-hui-xiang',
    name: '奥术回想',
    desc: '法师动作（1 附赠动作，每长休 30 充能，每 10 级 +30）：消耗 1–180 点充能，每消耗 1 点恢复 1 点 PP。',
    ring: null,
    metaExtra: { maxCharge: 30, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '消耗充能数量', label: '消耗奥术回想充能点数（1–180）', type: 'number', default: 1 }],
    cast: `
const n = Math.max(0, Math.min(180, Math.floor(Number(消耗充能数量) || 0)))
if (n <= 0) hint("奥术回想：请输入 1–180 点消耗充能数量。")
else {
  resource(caster, "pp", n)
  hint("奥术回想：消耗 1 附赠动作与 " + n + " 点奥术回想充能 → 恢复 " + n + " 点 PP（每长休 30 点，每 10 级 +30）。")
}
`
  }),
  extra({
    id: 'official.class.ao-shu-hui-xiang-fen-zhong-zhi-li',
    name: '奥术回想：坟冢之力',
    desc: '死灵学派动作（1 附赠动作，每长休 60 充能）：使用奥术回想恢复 PP 时，获得等同于恢复 PP 量的状态护盾（威力 30 状态护盾）；若无仆从可免费转化为不死奴仆。',
    ring: null,
    power: 30,
    elemType: '无属性',
    psType: '物理',
    metaExtra: { maxCharge: 60, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '消耗充能数量', label: '消耗奥术回想充能点数（1–180）', type: 'number', default: 1 }],
    cast: `
const n = Math.max(0, Math.min(180, Math.floor(Number(消耗充能数量) || 0)))
if (n <= 0) hint("奥术回想：坟冢之力：请输入 1–180 点消耗充能数量。")
else {
  resource(caster, "pp", n)
  shield(caster, n, {})
  hint("奥术回想：坟冢之力：消耗 " + n + " 点充能 → 恢复 " + n + " 点 PP 并获得 " + n + " 威力状态护盾；若没有不死奴仆的仆从，可免费将其转化为仆从。")
}
`
  }),
  extra({
    id: 'official.class.ao-shu-shou-yu',
    name: '奥术守御',
    desc: '防护学派动作：施展 1 环或更高防护系法术时，可选择给予自己威力 = 20 + 10×环阶的护盾（1 环 30 … 6 环 80；智力）。',
    ring: null,
    power: 30,
    elemType: '无属性',
    psType: '物理',
    target: { mode: 'self' },
    params: [{ key: '法术环位', label: '施放的防护系法术环阶（1–6）', type: 'number', default: 1 }],
    cast: `
const r = Math.max(1, Math.min(6, Math.floor(Number(法术环位) || 1)))
const p = 20 + 10 * r
shield(caster, p, { power: true })
hint("奥术守御：施放 " + r + " 环防护系法术 → 给予自己 " + p + " 威力护盾（20 + 10×" + r + "；智力）。")
`
  }),
  extra({
    id: 'official.class.ao-fa-zan-zhi',
    name: '奥法暂滞',
    desc: '时间魔法动作（1 附赠动作，自身）：直到你下回合开始前，你释放的第一个需要使用反应的法术或招式无需消耗反应（仍耗 PP 等其他资源）；环位不得高于 4 环，不满足则不被消耗。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('奥法暂滞', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "奥法暂滞", 1)
hint("奥法暂滞：直到你下回合开始前，第一个需要使用反应的招式/法术无需消耗反应（仍消耗 PP 等资源）；环位不得高于 4 环；不满足条件则不生效也不消耗。")
`
  }),
  extra({
    id: 'official.class.shou-yu-zhi-ge',
    name: '守御之歌',
    desc: '剑咏者动作（1 反应或 1 层间奏）：剑歌激活期间受到伤害时，消耗最少 30 最多等于剑咏者等级的 PP（或 1 层间奏），每 1 点 PP 降低 2 点伤害。',
    ring: null,
    target: { mode: 'self' },
    params: [
      { key: '消耗PP', label: '消耗的 PP（至少 30，最多等于剑咏者等级）', type: 'number', default: 30 },
      { key: '使用间奏', label: '改为消耗 1 层间奏', type: 'bool', default: false }
    ],
    cast: `
if (使用间奏) {
  hint("守御之歌：消耗 1 层间奏或 1 反应（需处于剑歌状态），请按所消耗 PP 数每 1 点降低本次伤害 2 点（请手动调整伤害；若选间奏请该回合结束前手动移除 1 层间奏）。")
} else {
  const cost = Math.floor(Number(消耗PP) || 0)
  if (cost < 30) hint("守御之歌：至少需要消耗 30 PP（最多等于剑咏者等级），请输入 30 或以上。")
  else {
    resource(caster, "pp", -cost)
    hint("守御之歌：消耗 1 反应（或 1 层间奏）与 " + cost + " PP，本次伤害降低 " + cost * 2 + " 点（每 1 PP 降 2 点；需处于剑歌状态）。")
  }
}
`
  }),
  extra({
    id: 'official.class.huan-ying-hua-xing',
    name: '幻影化形',
    desc: '幻术学派动作（1 反应，每短休 1 次）：被攻击命中前，消耗等量移动力与 6m 内由你召唤的未被识破幻影互换位置（传送）；若击中幻影则幻影消散；自己回合可用 1 附赠动作进行；每次进入隐形 +1 次（最多持 1）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("幻影化形：每短休 1 次；被攻击命中前可用 1 反应消耗等量移动力与 6m 内未被识破的自身幻影互换位置（视为传送，击中幻影则幻影消散）；自己回合可用 1 附赠动作进行；每次进入隐形额外 +1 次（最多持有 1 次）。请手动处理位置互换。")`
  }),
  extra({
    id: 'official.class.huan-ying-mi-zong',
    name: '幻影迷踪',
    desc: '幻术学派动作（每短休 1 次）：进入隐形时可免费对自身位置使用次级幻影隐藏进入隐形；隐形时攻击可从幻影处发出（目标须同时处于你与幻影攻击范围）；攻击从幻影发出且未被识破时可不解除隐形；每次进入隐形 +1 次（最多 1）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("幻影迷踪：进入隐形时可免费对自身位置使用次级幻影隐藏进入隐形的事实；隐形时攻击可从幻影处发出（目标须同时在二者攻击范围）；每短休 1 次，攻击从尚未被识破的次级幻影发出时可不解除隐形；每次进入隐形额外 +1 次（最多持有 1 次）。") `
  }),
  extra({
    id: 'official.class.huan-ying-mi-zong-shi-po-yin-xing',
    name: '幻影迷踪：识破隐形',
    desc: '幻术学派动作（2 环，1 动作，PP 0，自身，1 小时）：看见隐形生物与物件如同正常可见，并看见反转位面的半透明生物与物件。',
    ring: 2,
    elemType: '超能力',
    psType: '物理',
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('幻影迷踪·识破隐形', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
status(caster, "幻影迷踪·识破隐形", 600)
hint("幻影迷踪：识破隐形：1 小时内能看见隐形生物与物件（如正常可见），并看见反转位面的半透明生物与物件（消耗每短休 1 次；PP 0）。")
`
  }),
  extra({
    id: 'official.class.ju-bu-shou-ge',
    name: '惧怖收割',
    desc: '死灵学派动作（1 附赠动作或 1 反应）：不死奴仆的仆从自爆：以其为中心 3m（反应自爆 1.5m）所有目标敏捷豁免（智力 DC）失败受 130 威力黯蚀特殊伤害（成功 -2），失败者再感知豁免失败获恐慌 1 回合；被伤害者直到下回合开始对你给予的豁免劣势；反应自爆额外 -2 且不触发附加效果。',
    ring: null,
    power: 130,
    elemType: '黯蚀',
    psType: '特殊',
    params: [{ key: '反应自爆', label: '仆从被击倒时以反应自爆（范围 1.5m、额外 -2、无附加）', type: 'bool', default: false }],
    cast: `
resource(caster, 反应自爆 ? "reaction" : "bonusAction", -1)
for (const t of targets) {
  const sv = save(t, "敏捷")
  const mod = (sv.ok ? -2 : 0) - (反应自爆 ? 2 : 0)
  damage(t, 130, { type: "黯蚀", def: "特防", noAttackRoll: true, modifier: mod, upcastBonus: false })
  if (!反应自爆 && !sv.ok) {
    if (!save(t, "感知").ok) status(t, "恐慌", 1)
  }
  hint("惧怖收割：" + t.name + " 受到 130 威力黯蚀特殊伤害（敏捷豁免成功 -2" + (反应自爆 ? "，反应自爆额外 -2 且不触发附加效果" : "") + "）；直到其下回合开始，其对来自你的所有豁免具有劣势（请手动应用）。")
}
hint("惧怖收割：" + (反应自爆 ? "仆从被击倒以 1 反应自爆，范围 1.5m。" : "消耗 1 附赠动作令仆从自爆，范围 3m；敏捷失败者还需感知豁免，失败恐慌 1 回合。"))
`
  }),
  extra({
    id: 'official.class.tou-she-shou-yu',
    name: '投射守御',
    desc: '防护学派动作（1 反应，6m）：6m 内可见生物受到攻击伤害且伤害 ≤ 你当前护盾量时，用你的护盾替目标吸收该伤害（不被任何减免）；若你与目标同为该攻击目标，先为他人抵挡再为你抵挡。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '伤害量', label: '本次攻击伤害量', type: 'number', default: 0 }],
    cast: `
const d = Math.max(0, Number(伤害量) || 0)
hint("投射守御：若 6m 内可见目标所受攻击伤害 " + d + " ≤ 你当前护盾量，可消耗 1 反应用你的护盾代为吸收（该转移伤害不被任何减免；若你与目标同为该攻击目标，先替目标抵挡再为你抵挡；请手动移除你的护盾并抵消目标伤害）。")
`
  }),
  extra({
    id: 'official.class.shou-shu-wei-lai',
    name: '收束未来',
    desc: '时间魔法动作（1 反应，12m）：你或 12m 内可见生物进行技术检定/豁免时，跳过掷骰直接令其骰出恰好成功的最低骰值或低 1 点；进行攻击掷骰时直接令原始骰为 1；使用后获得 1 级力竭（仅长休消除），仅力竭 <1 时可用。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '类型', label: '技术检定 / 豁免 / 攻击', type: 'string', default: '豁免' },
      { key: '结果', label: '成功 / 失败1', type: 'string', default: '成功' }
    ],
    cast: `
if (String(类型) === "攻击") {
  hint("收束未来：跳过本次攻击掷骰，直接令其原始骰为 1（请手动处理）；使用后你获得 1 级力竭（仅长休消除）。")
} else {
  hint("收束未来：跳过本次" + 类型 + "掷骰，直接令骰值为「" + (String(结果) === "失败1" ? "恰好成功的最低骰值 - 1" : "恰好成功的最低骰值") + "」（请与 DC 比较手动确定骰值）；使用后你获得 1 级力竭（仅长休消除）。")
}
`
  }),
  extra({
    id: 'official.class.xing-zuo-jiao-cuo',
    name: '星座交错',
    desc: '占星者动作（每短休 3 次）：拥有星座效果的角色自己的一次 d20 掷骰原始值 ≠7 时，可将其改为 7。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'manual' },
    cast: `hint("星座交错：拥有星座效果时，当自己的 d20 原始掷骰不为 7，可消耗 1 次令其改为 7（每短休 3 次）。") `
  }),
  extra({
    id: 'official.class.xing-chen-zhi-yin',
    name: '星辰指引',
    desc: '占星者动作（1 动作，自身，6m；90 级 12m；110 级可附赠）：搜索附近躲藏/隐形生物，其魅力豁免（智力 DC，DM 暗骰）失败则躲藏与隐形效果消失并获 1 回合曳光弹；110 级用动作时目标豁免劣势。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（90/110 强化）', type: 'number', default: 1 },
      { key: '附赠施放', label: '110 级使用附赠动作施放（动作施放则豁免劣势）', type: 'bool', default: false }
    ],
    statuses: [st('曳光弹', { lossOnTurn: 1, underAttackMdf: 2, tags: ['负面'] })],
    cast: `
const lv = Number(等级) || 0
const svOpts = {}
if (lv >= 110 && !附赠施放) svOpts.dis = 1
hint("星辰指引：搜索你周围 " + (lv >= 90 ? "12m" : "6m") + " 内躲藏或隐形的生物（请选中目标）。")
for (const t of targets) {
  if (!save(t, "魅力", svOpts).ok) {
    removeStatus(t, "隐形")
    status(t, "曳光弹", 1)
    hint("星辰指引：" + t.name + " 魅力豁免失败 → 躲藏与隐形效果消失，并获得 1 回合曳光弹。")
  } else {
    hint("星辰指引：" + t.name + " 魅力豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.class.ci-ji-zhou-shu',
    name: '次级咒术',
    desc: '咒法学派动作：1 动作在手中或 2m 内未占据空间召唤物件（每边 ≤1m、≤5kg，1 小时，微光 1.5m，受击/造成伤害/再次使用消失）；或 1 附赠动作创造至多 1 块 1×1×3m 障碍物 1 分钟（最多 3 块，50 级 2 块/6 块，90 级 3 块/9 块）。',
    ring: null,
    target: { mode: 'self' },
    params: [
      { key: '模式', label: '物件 / 障碍物', type: 'string', default: '障碍物' },
      { key: '等级', label: '角色等级（50/90 强化障碍物）', type: 'number', default: 1 }
    ],
    cast: `
const lv = Number(等级) || 0
if (String(模式) === "物件") {
  hint("次级咒术（物件）：使用 1 动作在手中或 2m 内可见未占据空间召唤一件无生命物件（每边 ≤1m，≤5kg，1 小时，发散 1.5m 微光；受伤害或造成伤害/再次使用时消失）。")
} else {
  hint("次级咒术（障碍物）：使用 1 附赠动作创造至多 " + (lv >= 90 ? 3 : lv >= 50 ? 2 : 1) + " 块 1×1×3m 魔法障碍物，最多持续 1 分钟；最多同时存在 " + (lv >= 90 ? 9 : lv >= 50 ? 6 : 3) + " 块；可透明/不透明、受重力/不受、任意可行形状；直接攻击可摧毁，范围伤害可掩护后方；可用附赠动作/回合外反应解除。")
}
`
  }),
  extra({
    id: 'official.class.ci-ji-zhou-shu-yun-wu-shu',
    name: '次级咒术：云雾术',
    desc: '1 环咒法（1 动作，PP 0，12m，专注 1 小时，每短休 1 次）：半径 4m 球状浓雾，重度遮蔽，可被至少 4 级风势吹散。',
    ring: 1,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
concentrate(caster)
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? { x: targets[0].x, y: targets[0].y } : { x: caster.x, y: caster.y }
zone.create({ name: "次级咒术·云雾术", radius: 4, center: centerPt, rounds: 600, maxPerOwner: 1 })
hint("次级咒术：云雾术：以指定点为中心半径 4m 球状浓雾（重度遮蔽），专注至多 1 小时；可被至少 4 级风势（20 km/h）吹散。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) zone.remove("次级咒术·云雾术", { caster: caster.code })
`
      }
    ]
  }),
  extra({
    id: 'official.class.ci-ji-zhou-shu-bing-ren',
    name: '次级咒术：冰刃',
    desc: '1 环咒法（1 动作，PP 0，12m，每短休 1 次）：远程攻击 40 威力冰物理穿刺（特攻）；随后目标与周围 1.5m 生物敏捷豁免失败受 50 威力冰物理穿刺（特攻）；升环每环两部分各 +5。',
    ring: 1,
    power: 40,
    elemType: '冰',
    psType: '物理',
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'manual' },
    cast: `
let first = true
for (const t of targets) {
  if (first) {
    damage(t, 40, { type: "冰", aspect: "穿刺", attack: "特攻", def: "物防", upcastBonus: false })
    first = false
  }
  if (!save(t, "敏捷").ok) damage(t, 50, { type: "冰", aspect: "穿刺", attack: "特攻", def: "物防", noAttackRoll: true, upcastBonus: false })
}
hint("次级咒术：冰刃：对主目标远程攻击 40 威力冰物理穿刺（特攻）；随后目标与周围 1.5m 内生物敏捷豁免失败受 50 威力（特攻）；升环每环两部分各 +5。")
`
  }),
  extra({
    id: 'official.class.ci-ji-zhou-shu-chuang-sheng',
    name: '次级咒术：创生',
    desc: '咒法学派动作（1 附赠动作）：创造至多 1 块 1×1×3m 魔法障碍物，最多 1 分钟；最多同时存在 3 块（50 级 2 块/6 块，90 级 3 块/9 块）；可被直接攻击摧毁，范围伤害可掩护后方。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '等级', label: '角色等级（50/90 强化障碍物）', type: 'number', default: 1 }],
    cast: `
const lv = Number(等级) || 0
hint("次级咒术：创生：使用 1 附赠动作创造至多 " + (lv >= 90 ? 3 : lv >= 50 ? 2 : 1) + " 块 1×1×3m 魔法障碍物，持续至多 1 分钟；同时最多存在 " + (lv >= 90 ? 9 : lv >= 50 ? 6 : 3) + " 块；可透明/不透明、受重力/不受、任意可行形状；直接攻击可摧毁，范围伤害可掩护后方；可用附赠/反应解除。")
`
  }),
  extra({
    id: 'official.class.ci-ji-zhou-shu-you-ni-shu',
    name: '次级咒术：油腻术',
    desc: '1 环咒法（1 动作，PP 0，12m，1 分钟，每短休 1 次）：半径 3m 油腻区域（困难地形，不燃烧）；出现时范围内生物敏捷豁免失败倒地；进入或在区域内开始回合也需敏捷豁免。',
    ring: 1,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? { x: targets[0].x, y: targets[0].y } : { x: caster.x, y: caster.y }
zone.create({ name: "次级咒术·油腻术", radius: 3, center: centerPt, rounds: 10, maxPerOwner: 1 })
hint("次级咒术：油腻术：以指定点为中心半径 3m 区域（困难地形、不燃烧，持续 1 分钟）。")
for (const t of targets) {
  if (!save(t, "敏捷").ok) status(t, "倒地", 1)
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.code !== caster.code && zone.inZone(target, "次级咒术·油腻术")) {
  if (!save(target, "敏捷").ok) status(target, "倒地", 1)
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.ci-ji-zhou-shu-zao-shui-shu',
    name: '次级咒术：造水术',
    desc: '1 环变化（1 动作，PP 0，6m，每短休 1 次）：造水/枯水：容器 40 升水，或 3m 半径区域降雨（3 层潮湿）/枯水（3 层干燥）；升环每环 +40 升或半径 +1m 且层数 +1。',
    ring: 1,
    costPP: 0,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    params: [{ key: '模式', label: '造水容器 / 造水降雨 / 枯水容器 / 枯水区域', type: 'string', default: '造水降雨' }],
    cast: `
if (String(模式) === "造水容器") hint("次级咒术：造水术：在施法距离内一个打开的容器里创造 40 升干净的水（升环每环 +40 升）。")
else if (String(模式) === "枯水容器") hint("次级咒术：造水术：使容器里 40 升水分枯竭（升环每环 +40 升）。")
else if (String(模式) === "枯水区域") {
  for (const t of targets) status(t, "干燥", 3)
  hint("次级咒术：造水术（枯水区域）：3m 半径 1m 高柱状区域水面/浓雾消失；区域内物体获得 3 层干燥。")
} else {
  for (const t of targets) status(t, "潮湿", 3)
  hint("次级咒术：造水术（造水降雨）：3m 半径区域降雨并浇灭未遮盖火苗；区域内物体获得 3 层潮湿。")
}
`
  }),
  extra({
    id: 'official.class.wang-che-yi-wei',
    name: '王车易位',
    desc: '咒法学派动作（1 附赠动作，6m，每长休 1 次）：不消耗移动力传送至 6m 内可见未占据空间，或指定 6m 内一个生物与其交换位置（非自愿目标魅力豁免（智力 DC）成功则交换失败但次数仍消耗）；完成长休或施展不低于 1 环的咒法系法术（不含专注期间免费重施）后恢复。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [{ key: '模式', label: '传送 / 交换', type: 'string', default: '传送' }],
    cast: `
resource(caster, "bonusAction", -1)
if (String(模式) === "交换") {
  if (targets.length === 0) hint("王车易位：请选择 6m 内一个要交换位置的生物。")
  for (const t of targets) {
    if (t.code === caster.code) hint("王车易位：不能与自身交换位置。")
    else if (isEnemy(caster, t) && save(t, "魅力").ok) {
      hint("王车易位：" + t.name + " 魅力豁免（智力 DC）成功 → 交换失败（本次使用次数仍被消耗）。")
    } else {
      const cx = Number(caster.x) || 0
      const cy = Number(caster.y) || 0
      const tx = Number(t.x) || 0
      const ty = Number(t.y) || 0
      moveToken(caster.code, tx, ty)
      moveToken(t.code, cx, cy)
      hint("王车易位：与 " + t.name + " 交换位置（已交换棋子；请确认）。")
    }
  }
} else {
  if (ctx.aimPoint) teleportToFree(caster, ctx.aimPoint.x, ctx.aimPoint.y, { noOpportunity: true })
  hint("王车易位（传送）：消耗 1 附赠动作，不消耗移动力传送至 6m 内一处可见且未被占据的空间（已按瞄准点传送；若未瞄准请手动移动棋子）。")
}
`
  }),
  extra({
    id: 'official.class.zhi-jue-mei-huo',
    name: '直觉魅惑',
    desc: '附魔学派动作（1 反应，6m）：当一个 6m 内可见生物对你发动攻击时，尝试偏转本次攻击（需有另一生物在攻击范围内且攻击者视野内）：攻击者智力豁免（智力或魅力 DC 自选）失败则必须改攻距你最近的另一生物；目标失败获得 5 层困惑，成功也获得 3 层困惑。',
    ring: null,
    target: { mode: 'manual' },
    cast: `
resource(caster, "reaction", -1)
if (targets.length === 0) hint("直觉魅惑：请选择对你发动攻击的攻击者。")
for (const t of targets) {
  const sv = save(t, "智力")
  status(t, "困惑", sv.ok ? 3 : 5)
  if (!sv.ok) {
    hint("直觉魅惑：" + t.name + " 智力豁免失败 → 本次攻击必须转而攻击距你最近的另一生物（不含你或他自身；并列最近则由其自选；需有另一生物在本次攻击范围且在其视野内；已获 5 层困惑）。")
  } else {
    hint("直觉魅惑：" + t.name + " 智力豁免成功 → 攻击照常进行（已获 3 层困惑）。")
  }
}
`
  }),
  extra({
    id: 'official.class.jing-tong-ci-ji-huan-ying',
    name: '精通次级幻影',
    desc: '幻术学派动作（每短休 2 次）：你的幻术系法术射程增加 50% 远且至少变为 3m 远（含近战法术，不含施法范围为自身的法术），不会改变该法术是否受威胁。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '原射程', label: '幻术系法术原射程（米）', type: 'number', default: 6 }],
    cast: `
const base = Math.max(0, Number(原射程) || 0)
const range = Math.max(3, Math.floor(base * 1.5))
hint("精通次级幻影：每短休 2 次；幻术系法术射程增加 50% 且至少 3m（原 " + base + "m → " + range + "m；含近战法术，不含施法范围为自身的法术；不改变该法术是否受威胁）。")
`
  }),
  extra({
    id: 'official.class.jing-tong-fang-hu',
    name: '精通防护',
    desc: '防护学派动作：短休或长休时除恢复 HP/PP 外，给予自身一个 130 威力护盾（任意属性，智力）；战斗开始时若身上没有护盾，可不消耗资源给予自身一个相同护盾。',
    ring: null,
    power: 130,
    target: { mode: 'self' },
    cast: `
shield(caster, 130, { power: true, mod: "智力" })
hint("精通防护：短休或长休恢复 HP/PP 时，给予自身一个 130 威力护盾（任意属性，智力）；战斗开始时若身上没有护盾，可不消耗资源获得相同护盾（已结算护盾）。")
`
  }),
  extra({
    id: 'official.class.yu-zhao',
    name: '预兆',
    desc: '预言学派动作（每长休 2/2，冷却 1 回合，30m）：每次长休投 2 个 d20 作为预知骰（60 级 3 个且短休获 1 个；100 级其中一个 ≥16 或 ≤4）；每回合一次消耗 1 预知骰替代 30m 内任意一次由你或你能看见生物进行的攻击掷骰、技术检定或豁免检定（须检定开始前决定，所有优势/劣势骰全部换成该值）。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每长休', cooldown: 1 },
    target: { mode: 'self' },
    params: [
      { key: '模式', label: '长休生成 / 使用预知骰', type: 'string', default: '长休生成' },
      { key: '等级', label: '角色等级（60/100 级强化）', type: 'number', default: 1 },
      { key: '骰值', label: '使用预知骰时替代的 d20 值', type: 'number', default: 0 }
    ],
    cast: `
const lv = Number(等级) || 0
if (String(模式) === "使用预知骰") {
  const v = Math.max(1, Math.min(20, Math.floor(Number(骰值) || 0)))
  hint("预兆：使用 1 个预知骰（值 " + v + "）替代 30m 内任意一次由你或你能看见的生物进行的攻击掷骰/技术检定/豁免检定（须在检定开始前决定）；所有优势与劣势骰全部变为该值 " + v + "；每回合一次、冷却 1 回合。")
} else {
  const n = lv >= 60 ? 3 : 2
  const parts = []
  for (let i = 0; i < n; i++) {
    let r = randInt(1, 20)
    if (lv >= 100 && i === 0) r = randInt(1, 5) <= 4 ? randInt(1, 4) : randInt(16, 20)
    parts[parts.length] = r
  }
  hint("预兆：完成长休投 " + n + " 个 d20 作为预知骰 → [" + parts.join(", ") + "]，每长休获得数量即持有上限" + (lv >= 60 ? "；60 级起短休额外获得 1 个预知骰（不能超过上限）" : "") + (lv >= 100 ? "；100 级起 3 个预知骰中其中一个总是不小于 16 或不大于 4" : "") + "。")
}
`
  })
]
