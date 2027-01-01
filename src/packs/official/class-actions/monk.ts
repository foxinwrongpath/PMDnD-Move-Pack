/** PMDnD 官方包 · 武斗家 & 武术范型（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

export const MONK_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-fan-ji',
    name: '卓越战技：反击',
    desc: '战斗大师动作（1 反应 + 1 卓越骰）：某生物对你发动近战攻击后，立即对其发动一次借机攻击，并将卓越骰结果加到攻击掷骰中；若为宝可梦可选普通攻击或符合条件的招式。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 }],
    cast: `
const d = Math.max(0, Number(卓越骰) || 0)
if (targets.length === 0) hint("卓越战技：反击：请选择对你发动近战攻击的生物。")
for (const t of targets) {
  nextAttackMod(caster, { naturalBonus: d, uses: 1 })
  hint("卓越战技：反击：消耗 1 反应与 1 卓越骰，立即对 " + t.name + " 发动一次借机攻击，卓越骰 +" + d + " 已注入本次攻击掷骰（宝可梦可选普通攻击或符合条件的招式）。")
}
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-kong-he-gong-ji',
    name: '卓越战技：恐吓攻击',
    desc: '战斗大师动作（1 卓越骰）：徒手或武器普通攻击命中敌人时，将卓越骰结果加到攻击掷骰中；目标感知豁免（力量/敏捷 DC 取最高）失败则恐慌 1 回合。',
    ring: null,
    params: [{ key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 }],
    cast: `
const d = Math.max(0, Number(卓越骰) || 0)
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "恐慌", 1)
    hint("卓越战技：恐吓攻击：消耗 1 卓越骰（+" + d + " 加到攻击掷骰）；" + t.name + " 感知豁免失败 → 恐慌 1 回合。")
  } else {
    hint("卓越战技：恐吓攻击：消耗 1 卓越骰（+" + d + " 加到攻击掷骰）；" + t.name + " 感知豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-rao-luan-da-ji',
    name: '卓越战技：扰乱打击',
    desc: '战斗大师动作（1 卓越骰）：徒手或武器普通攻击命中敌人时，将卓越骰结果加到攻击掷骰中，并给予目标 1 回合「被扰乱打击」状态（针对他的下一次攻击获得优势，生效后消失）。',
    ring: null,
    params: [{ key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 }],
    statuses: [st('被扰乱打击', { lossOnTurn: 1, underAttackMdf: 2, tags: ['负面'] })],
    cast: `
const d = Math.max(0, Number(卓越骰) || 0)
for (const t of targets) {
  status(t, "被扰乱打击", 1)
  hint("卓越战技：扰乱打击：消耗 1 卓越骰（+" + d + " 加到攻击掷骰）；" + t.name + " 获得 1 回合「被扰乱打击」：针对他的下一次攻击获得优势，生效后状态消失。")
}
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-zhi-hui-guan-qi-xi',
    name: '卓越战技：指挥官奇袭',
    desc: '战斗大师动作（执行攻击动作时放弃一次普通攻击，1 附赠动作 + 1 卓越骰）：指挥 6m 内可见或可听见的队友立即以 1 反应发动借机攻击，并将卓越骰加到该攻击掷骰中。',
    ring: null,
    params: [{ key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 }],
    cast: `
const d = Math.max(0, Number(卓越骰) || 0)
if (targets.length === 0) hint("卓越战技：指挥官奇袭：请选择 6m 内能看见你或听到你声音的队友。")
for (const t of targets) {
  nextAttackMod(t, { naturalBonus: d, uses: 1 })
  resource(t, "reaction", -1)
  hint("卓越战技：指挥官奇袭：放弃一次普通攻击并使用 1 附赠动作与 1 卓越骰，指挥 " + t.name + " 立即以 1 反应发动一次借机攻击（卓越骰 +" + d + " 已注入其下一次攻击；请手动结算借机攻击）。")
}
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-tiao-xin-gong-ji',
    name: '卓越战技：挑衅攻击',
    desc: '战斗大师动作（1 卓越骰）：徒手或武器普通攻击命中敌人时，将卓越骰结果加到攻击掷骰中；目标智力豁免（力量/敏捷 DC 取最高）失败则获得 3 回合「被挑衅」状态（攻击须以你或自身为目标；每回合开始可再豁免解除，首个自身回合不可豁免）。',
    ring: null,
    params: [{ key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 }],
    statuses: [st('被挑衅', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
const d = Math.max(0, Number(卓越骰) || 0)
for (const t of targets) {
  if (!save(t, "智力").ok) {
    status(t, "被挑衅", 3)
    hint("卓越战技：挑衅攻击：消耗 1 卓越骰（+" + d + " 加到攻击掷骰）；" + t.name + " 智力豁免失败 → 获得 3 回合「被挑衅」（普通攻击/职业与种族动作/招式法术必须以你或自身为目标；首个自身回合不可豁免，之后每回合开始可再智力豁免解除）。")
  } else {
    hint("卓越战技：挑衅攻击：消耗 1 卓越骰（+" + d + "）；" + t.name + " 智力豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-tui-ban-gong-ji',
    name: '卓越战技：推绊攻击',
    desc: '战斗大师动作（1 卓越骰）：徒手或武器普通攻击命中敌人时，将卓越骰结果加到攻击掷骰中；目标力量豁免（力量/敏捷 DC 取最高）失败则沿远离你的方向被推动至多 3m；若目标体型不比你大超过两级，你还可以让其倒地。',
    ring: null,
    params: [
      { key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 },
      { key: '倒地', label: '推动后是否使其倒地（体型条件允许时）', type: 'bool', default: false }
    ],
    cast: `
const d = Math.max(0, Number(卓越骰) || 0)
for (const t of targets) {
  if (!save(t, "力量").ok) {
    push(t, 3)
    if (倒地) status(t, "倒地", 1)
    hint("卓越战技：推绊攻击：消耗 1 卓越骰（+" + d + "）；" + t.name + " 力量豁免失败 → 沿远离你的方向被推动至多 3m" + (倒地 ? "并被击倒（体型符合时）" : "") + "。")
  } else {
    hint("卓越战技：推绊攻击：消耗 1 卓越骰（+" + d + "）；" + t.name + " 力量豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-ge-dang',
    name: '卓越战技：格挡',
    desc: '战斗大师动作（1 反应 + 1 卓越骰）：其他生物的攻击要对你造成伤害时，减少本次伤害的攻击掷骰，减少值 = 敏捷调整值 + 卓越骰结果。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 }],
    cast: `
const dex = Number(caster.mod("敏捷")) || 0
const d = Math.max(0, Number(卓越骰) || 0)
hint("卓越战技：格挡：消耗 1 反应与 1 卓越骰，本次对你造成伤害的攻击掷骰降低 " + (dex + d) + "（敏捷调整值 " + dex + " + 卓越骰 " + d + "）；请重新结算伤害。")
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-heng-sao-gong-ji',
    name: '卓越战技：横扫攻击',
    desc: '战斗大师动作（1 卓越骰）：进行近战徒手或近战武器普通攻击时，将攻击范围变为以你为中心、朝向你面前的 90° 扇形区域（触及范围为半径）。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 }],
    cast: `
nextAttackMod(caster, { tags: ["横扫攻击"], uses: 1 })
hint("卓越战技：横扫攻击：消耗 1 卓越骰，本次近战徒手/武器普通攻击改为以你为中心、面前 90° 扇形触及范围（请按扇形选择目标并分别结算）。")
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-ling-dong-gong-ji',
    name: '卓越战技：灵动攻击',
    desc: '战斗大师动作（1 卓越骰）：徒手或武器普通攻击命中敌人时，将卓越骰结果加到攻击掷骰中，随后立即移动最多一半最大移动力（不耗移动力且不触发借机）；或改为让 6m 内一名队友以 1 反应移动其一半最大移动力。',
    ring: null,
    params: [
      { key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 },
      { key: '模式', label: '自身 / 队友', type: 'string', default: '自身' }
    ],
    cast: `
const d = Math.max(0, Number(卓越骰) || 0)
const half = Math.floor(Number(caster.maxMov()) / 2)
if (String(模式) === "队友") {
  if (targets.length === 0) hint("卓越战技：灵动攻击：请选择 6m 内一名队友。")
  for (const t of targets) {
    resource(t, "reaction", -1)
    nextAttackMod(caster, { naturalBonus: d, uses: 1 })
    hint("卓越战技：灵动攻击：卓越骰 +" + d + " 已注入攻击掷骰；" + t.name + " 可立即使用 1 反应移动其一半最大移动力（约 " + half + "m，不消耗移动力且不触发借机攻击；若其为自身最大移动力的一半请手动计算）。")
  }
} else {
  setNoOpportunity(caster, true)
  nextAttackMod(caster, { naturalBonus: d, uses: 1 })
  hint("卓越战技：灵动攻击：卓越骰 +" + d + " 已注入攻击掷骰；随后可立即移动最多一半最大移动力（" + half + "m，不消耗移动力，已设置不触发借机攻击）。")
}
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-ling-qiao-bu-fa',
    name: '卓越战技：灵巧步法',
    desc: '战斗大师动作（1 卓越骰）：立即同时获得一次撤离与疾走的效果。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 }],
    cast: `
setNoOpportunity(caster, true)
const extraMov = Math.floor(Number(caster.maxMov()) || 0)
resource(caster, "mov", extraMov)
hint("卓越战技：灵巧步法：消耗 1 卓越骰，立即获得撤离效果（不触发借机攻击）与疾走效果（已恢复 " + extraMov + " 移动力）。")
`
  })
]
