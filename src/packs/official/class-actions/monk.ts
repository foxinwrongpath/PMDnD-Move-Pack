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
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-tu-ci-gong-ji',
    name: '卓越战技：突刺攻击',
    desc: '战斗大师动作（1 卓越骰）：发动近战武器普通攻击时，使该攻击触及范围 +1.5m，并将卓越骰结果加到攻击掷骰中。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 }],
    cast: `
const d = Math.max(0, Number(卓越骰) || 0)
nextAttackMod(caster, { naturalBonus: d, uses: 1 })
hint("卓越战技：突刺攻击：消耗 1 卓越骰，本次近战武器普通攻击触及范围 +1.5m，攻击掷骰 +" + d + "（已注入下一次攻击）。")
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-jing-zhun-gong-ji',
    name: '卓越战技：精准攻击',
    desc: '战斗大师动作（1 卓越骰）：进行徒手或武器普通攻击时，将卓越骰结果加到攻击掷骰中并使本次攻击获得优势。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 }],
    cast: `
const d = Math.max(0, Number(卓越骰) || 0)
nextAttackMod(caster, { adv: 1, naturalBonus: d, uses: 1 })
hint("卓越战技：精准攻击：消耗 1 卓越骰，本次徒手/武器普通攻击获得优势且攻击掷骰 +" + d + "（已注入下一次攻击）。")
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-jiao-xie-gong-ji',
    name: '卓越战技：缴械攻击',
    desc: '战斗大师动作（1 卓越骰）：徒手或武器普通攻击命中敌人时，将卓越骰结果加到攻击掷骰中；目标力量豁免（力量/敏捷 DC 取最高）失败则丢弃手中一件物品到脚下；若无缴械目标则改在攻击前豁免，失败则本次攻击伤害修正 +1。',
    ring: null,
    params: [
      { key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 },
      { key: '有可缴械物品', label: '目标手中有可缴械物品', type: 'bool', default: true }
    ],
    cast: `
const d = Math.max(0, Number(卓越骰) || 0)
for (const t of targets) {
  if (有可缴械物品) {
    if (!save(t, "力量").ok) {
      hint("卓越战技：缴械攻击：消耗 1 卓越骰（+" + d + "）；" + t.name + " 力量豁免失败 → 你选择其丢弃手中持握的一件物品到脚下（请手动处理）。")
    } else {
      hint("卓越战技：缴械攻击：消耗 1 卓越骰（+" + d + "）；" + t.name + " 力量豁免成功，未被缴械。")
    }
  } else {
    const sv = save(t, "力量")
    hint("卓越战技：缴械攻击：消耗 1 卓越骰（+" + d + "）；" + t.name + " 没有被缴械的物品 → 改为攻击前进行力量豁免（" + (sv.ok ? "成功" : "失败") + "，失败则本次攻击伤害修正 +1；请手动调整）。")
  }
}
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-gui-zha-gong-ji',
    name: '卓越战技：诡诈攻击',
    desc: '战斗大师动作（1 附赠动作 + 1 卓越骰，触及，本回合）：对触及内一个目标虚晃一招，本回合内针对该目标的下一次攻击（任意招式/法术）获得优势并获得卓越骰加值。',
    ring: null,
    params: [{ key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 }],
    cast: `
const d = Math.max(0, Number(卓越骰) || 0)
nextAttackMod(caster, { adv: 1, naturalBonus: d, uses: 1 })
if (targets.length === 0) hint("卓越战技：诡诈攻击：请选择触及范围内的目标。")
for (const t of targets) {
  hint("卓越战技：诡诈攻击：消耗 1 附赠动作与 1 卓越骰，本回合内对 " + t.name + " 的下一次攻击获得优势且攻击掷骰 +" + d + "（已注入下一次攻击；仅对该目标生效）。")
}
`
  }),
  extra({
    id: 'official.class.zhuo-yue-zhan-ji-chong-zheng-qi-gu',
    name: '卓越战技：重整旗鼓',
    desc: '战斗大师动作（1 附赠动作 + 1 卓越骰）：选择自己或 12m 内可见/可听见的盟友，给予 60 威力护盾（70 级 80、100 级 100；魅力），卓越骰加到护盾掷骰；使其低于基准的能力弱化向基准变化 25 层，并驱散负面心智效应。',
    ring: null,
    power: 60,
    elemType: '无属性',
    psType: '物理',
    params: [
      { key: '卓越骰', label: '卓越骰结果', type: 'number', default: 4 },
      { key: '等级', label: '角色等级（70/100 提升护盾威力）', type: 'number', default: 1 }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 100 : lv >= 70 ? 80 : 60
const d = Math.max(0, Number(卓越骰) || 0)
if (targets.length === 0) hint("卓越战技：重整旗鼓：请选择你自己或 12m 内能看见你或听到你声音的盟友。")
for (const t of targets) {
  shield(t, p, { power: true, modifier: d })
  for (const s of ["物攻", "物防", "特攻", "特防", "速度"]) {
    const cur = levelOf(t, s)
    const base = levelBaseOf(t, s)
    if (cur < base) levelMod(t, s, Math.min(25, base - cur))
  }
  for (const n of ["困惑", "混乱", "畏缩", "震慑", "恍惚", "恐慌", "迷离", "魅惑"]) removeStatus(t, n)
  hint("卓越战技：重整旗鼓：" + t.name + " 获得 " + p + " 威力护盾（魅力；卓越骰 +" + d + "），低于基准的能力向基准变化 25 层，并驱散负面心智效应。")
}
`
  }),
  extra({
    id: 'official.class.zhuo-yue-tou-ji-shu',
    name: '卓越骰计数',
    desc: '战斗大师动作（被动）：每短休/长休获得 5 个 d6 卓越骰（未用完不累加）；70 级 7 个；100 级变为 d8。',
    ring: null,
    metaExtra: { maxCharge: 5, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("卓越骰计数：每短休或长休获得 5 个 d6 卓越骰（70 级 7 个，100 级变为 d8），未用完不累加；当前次数见技能次数面板。")`
  }),
  extra({
    id: 'official.class.fan-she-shan-bi',
    name: '反射闪避',
    desc: '武斗家动作（1 反应，每短休 1 次）：成为范围效应目标时，使本次效应针对你的攻击掷骰具有劣势（若有）且你的敏捷豁免具有优势；次数用完后可用 1 反应 + 1 气再次触发。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [
      st('反射闪避', { lossOnTurn: 1, abilitySaveMdf: { 敏捷: 1 }, underAttackMdf: -2, tags: ['增益'] })
    ],
    cast: `
status(caster, "反射闪避", 1)
hint("反射闪避：本次范围效应针对你的攻击掷骰具有劣势、敏捷豁免具有优势（已附加 1 回合状态；次数用完后可用 1 反应 + 1 气再次触发；可与拨挡攻击同一反应触发）。")
`
  }),
  extra({
    id: 'official.class.hui-ying-xian-xian',
    name: '回影显现',
    desc: '回影骑士动作（1 附赠动作，3m）：在 3m 内未占据可见空间显现一个与你可区分的自身幻象；回避与豁免与你同步并有相同触及威胁范围；命中即摧毁；可思想移动 6m、附赠动作 3m 移动力与幻象换位、从幻象位置发出攻击、消耗反应借机攻击；70 级起攻击动作可从本体或幻象发出。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('回影幻象', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
status(caster, "回影幻象", 1)
hint("回影显现：在 3m 内未占据可见空间显现自身幻象（回避与豁免与你同步、威胁范围同触及、单次攻击命中即摧毁、与影子分身/镜影术/替身不叠加）；你的回合可思想令其移动至多 6m（无需动作、会受借机攻击）；距离 >6m 或你失能则消失；可用 1 附赠动作消耗 3m 移动力与幻象换位；攻击可从幻象位置发出；可用 1 反应由幻象发动借机攻击；可同时从本体与幻象发出攻击（伤害修正 -2）；70 级起攻击动作亦可从幻象位置发出。")
`
  }),
  extra({
    id: 'official.class.hui-ying-xian-shen',
    name: '回影现身',
    desc: '回影骑士动作（1 附赠动作，10 分钟）：将意识转移到幻象上，通过幻象视物/聆听并可用幻象行动；本体陷入目盲与耳聋但能感知接近者；可随时终止；幻象可距本体 200m 且不随时间消失。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('回影现身', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
status(caster, "回影现身", 1)
status(caster, "目盲", 100)
status(caster, "耳聋", 100)
hint("回影现身：意识转移至幻象，持续 10 分钟（200 回合）；可通过幻象视物/聆听并用幻象执行行动，但接触的生物会立即确认你是幻象；本体陷入目盲与耳聋（可如警报术感知有人接近本体）；幻象可距本体至多 200m 且不随时间自动消失；可随时免费终止（请手动移除状态）。")
`
  }),
  extra({
    id: 'official.class.jian-qiang-fang-shou',
    name: '坚强防守',
    desc: '武斗家动作（1 附赠动作，消耗 1 气，自身）：获得一次“回避”动作的效果。',
    ring: null,
    target: { mode: 'self' },
    statuses: [
      st('坚强防守·回避', { lossOnTurn: 1, underAttackMdf: -2, abilitySaveMdf: { 敏捷: 1 }, tags: ['增益'] })
    ],
    cast: `
status(caster, "坚强防守·回避", 1)
hint("坚强防守：消耗 1 附赠动作与 1 气，获得回避动作效果（攻击掷骰劣势、敏捷豁免优势；已附加 1 回合状态）。")
`
  }),
  extra({
    id: 'official.class.ao-shu-she-ji-fang-zhu-she-ji',
    name: '奥术射击：放逐射击',
    desc: '魔射手动作（消耗 1 魔箭充能）：本次远程武器攻击额外造成 60 威力超能力特殊伤害（物攻；70 级 70、100 级 80）；目标魅力豁免（优势）失败则被放逐 1 回合（失能、移动力 0），下下回合开始回到原位。',
    ring: null,
    power: 60,
    elemType: '超能力',
    psType: '特殊',
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（70/100 提升威力）', type: 'number', default: 1 }],
    statuses: [st('放逐', { lossOnTurn: 1, cannotMove: true, tags: ['负面'] })],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 80 : lv >= 70 ? 70 : 60
for (const t of targets) {
  damage(t, p, { type: "超能力", attack: "物攻", def: "特防", noAttackRoll: true, upcastBonus: false })
  if (!save(t, "魅力", { adv: 1 }).ok) {
    status(t, "失能", 1)
    status(t, "放逐", 1)
    hint("奥术射击：放逐射击：" + t.name + " 魅力豁免失败 → 被放逐至宝可梦梦境世界 1 回合（失能、移动力 0），下下回合开始回到原位或最近未被占据位置。")
  }
}
hint("奥术射击：放逐射击：本次远程武器攻击追加 " + p + " 威力超能力特殊伤害（物攻；消耗 1 魔箭充能；目标豁免具有优势）。")
`
  }),
  extra({
    id: 'official.class.ao-shu-she-ji-qi-zha-she-ji',
    name: '奥术射击：欺诈射击',
    desc: '魔射手动作（消耗 1 魔箭充能）：本次远程武器攻击额外造成 60 威力超能力特殊伤害（物攻；70 级 70、100 级 80）；目标感知豁免失败则使你选择的 6m 内一名友方（可自己）魅惑目标 1 回合。',
    ring: null,
    power: 60,
    elemType: '超能力',
    psType: '特殊',
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（70/100 提升威力）', type: 'number', default: 1 }],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 80 : lv >= 70 ? 70 : 60
for (const t of targets) {
  damage(t, p, { type: "超能力", attack: "物攻", def: "特防", noAttackRoll: true, upcastBonus: false })
  if (!save(t, "感知").ok) {
    status(t, "魅惑", 1)
    hint("奥术射击：欺诈射击：" + t.name + " 感知豁免失败 → 被你选择的 6m 内一名友方（可以是你自己）魅惑 1 回合。")
  }
}
hint("奥术射击：欺诈射击：本次远程武器攻击追加 " + p + " 威力超能力特殊伤害（物攻；消耗 1 魔箭充能）。")
`
  }),
  extra({
    id: 'official.class.ao-shu-she-ji-bao-lie-she-ji',
    name: '奥术射击：爆裂射击',
    desc: '魔射手动作（消耗 1 魔箭充能）：本次远程武器攻击额外造成 2m 半径 60 威力力场物理伤害（70/100 级 70/80；可选用特攻）。',
    ring: null,
    power: 60,
    elemType: '力场',
    psType: '物理',
    params: [
      { key: '等级', label: '角色等级（70/100 提升威力）', type: 'number', default: 1 },
      { key: '特攻', label: '使用特攻计算物理伤害', type: 'bool', default: false }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 80 : lv >= 70 ? 70 : 60
const atkStat = 特攻 ? "特攻" : "物攻"
for (const t of targets) {
  damage(t, p, { type: "力场", aspect: "钝击", attack: atkStat, def: "物防", noAttackRoll: true, upcastBonus: false })
}
hint("奥术射击：爆裂射击：2m 半径内目标受到 " + p + " 威力力场物理伤害（消耗 1 魔箭充能；请确认攻击命中与范围）。")
`
  }),
  extra({
    id: 'official.class.ao-shu-she-ji-chuan-suo-she-ji',
    name: '奥术射击：穿梭射击',
    desc: '魔射手动作（消耗 1 魔箭充能）：本次远程武器攻击范围变为面前 1m 宽 6m 远矩形（100 级 12m），无害穿过物品、无视掩护、仅攻击生物。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '等级', label: '角色等级（100 级 12m）', type: 'number', default: 1 }],
    cast: `
const dist = (Number(等级) || 0) >= 100 ? 12 : 6
hint("奥术射击：穿梭射击：本次远程武器攻击变为面前 1m 宽 " + dist + "m 远矩形区域，无害穿过物品、无视掩护、仅攻击生物（消耗 1 魔箭充能；请按矩形线选目标）。")
`
  }),
  extra({
    id: 'official.class.ao-shu-she-ji-chan-rao-she-ji',
    name: '奥术射击：缠绕射击',
    desc: '魔射手动作（消耗 1 魔箭充能）：本次远程武器攻击额外造成 60 威力毒特殊伤害（物攻；70/100 级 70/80）；目标力量豁免失败则下回合移动力 -2m，主动移动时受到 60 威力无属性物理挥砍伤害。',
    ring: null,
    power: 60,
    elemType: '毒',
    psType: '特殊',
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（70/100 提升威力）', type: 'number', default: 1 }],
    statuses: [st('缠绕射击·缚', { lossOnTurn: 1, movMdf: -2, tags: ['负面'] })],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 80 : lv >= 70 ? 70 : 60
for (const t of targets) {
  damage(t, p, { type: "毒", attack: "物攻", def: "特防", noAttackRoll: true, upcastBonus: false })
  if (!save(t, "力量").ok) {
    status(t, "缠绕射击·缚", 1)
    hint("奥术射击：缠绕射击：" + t.name + " 力量豁免失败 → 下一回合移动力 -2m（已附加状态 1 回合）；主动移动（不含传送）时受到来自你的 60 威力无属性物理挥砍伤害（请手动触发）。")
  }
}
`
  }),
  extra({
    id: 'official.class.ao-shu-she-ji-xu-ruo-she-ji',
    name: '奥术射击：虚弱射击',
    desc: '魔射手动作（消耗 1 魔箭充能）：本次远程武器攻击额外造成 60 威力黯蚀特殊伤害（物攻；70/100 级 70/80）；目标体质豁免失败陷入 1 回合虚弱（力量攻击/检定/豁免劣势，移动力额外消耗 1 倍）。',
    ring: null,
    power: 60,
    elemType: '黯蚀',
    psType: '特殊',
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（70/100 提升威力）', type: 'number', default: 1 }],
    statuses: [
      st('虚弱', {
        lossOnTurn: 1,
        onAttackMdf: -2,
        abilityCheckMdf: { 力量: -1 },
        abilitySaveMdf: { 力量: -1 },
        tags: ['负面']
      })
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 80 : lv >= 70 ? 70 : 60
for (const t of targets) {
  damage(t, p, { type: "黯蚀", attack: "物攻", def: "特防", noAttackRoll: true, upcastBonus: false })
  if (!save(t, "体质").ok) {
    status(t, "虚弱", 1)
    hint("奥术射击：虚弱射击：" + t.name + " 体质豁免失败 → 陷入 1 回合「虚弱」：力量调整值攻击/力量检定/力量豁免劣势、主动移动消耗额外 +1 倍（已附加状态近似）。")
  }
}
`
  }),
  extra({
    id: 'official.class.ao-shu-she-ji-zhui-zong-she-ji',
    name: '奥术射击：追踪射击',
    desc: '魔射手动作（消耗 1 魔箭充能）：本次远程武器攻击只要有路径即可攻击到，原始掷骰至少为 5（100 级至少 10）；命中且目标敏捷豁免失败则获得 1 回合妖火（无法隐形、所有攻击对其优势）。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（100 级原始掷骰保底 10）', type: 'number', default: 1 }],
    statuses: [st('妖火', { lossOnTurn: 1, underAttackMdf: 2, tags: ['负面'] })],
    cast: `
const lv = Number(等级) || 0
const floor = lv >= 100 ? 10 : 5
nextAttackMod(caster, { naturalFloor: floor, uses: 1 })
for (const t of targets) {
  if (!save(t, "敏捷").ok) {
    status(t, "妖火", 1)
    removeStatus(t, "隐形")
    hint("奥术射击：追踪射击：" + t.name + " 敏捷豁免失败 → 获得 1 回合「妖火」（无法隐形、所有对其攻击具有优势；消耗 1 魔箭充能）。")
  }
}
hint("奥术射击：追踪射击：本次远程武器攻击原始掷骰至少为 " + floor + "（已注入下一次攻击）。")
`
  }),
  extra({
    id: 'official.class.ao-shu-she-ji-zhe-ying-she-ji',
    name: '奥术射击：遮影射击',
    desc: '魔射手动作（消耗 1 魔箭充能）：本次远程武器攻击额外造成 60 威力超能力特殊伤害（物攻；70/100 级 70/80）；目标体质豁免失败则目盲 1 回合。',
    ring: null,
    power: 60,
    elemType: '超能力',
    psType: '特殊',
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（70/100 提升威力）', type: 'number', default: 1 }],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 80 : lv >= 70 ? 70 : 60
for (const t of targets) {
  damage(t, p, { type: "超能力", attack: "物攻", def: "特防", noAttackRoll: true, upcastBonus: false })
  if (!save(t, "体质").ok) {
    status(t, "目盲", 1)
    hint("奥术射击：遮影射击：" + t.name + " 体质豁免失败 → 目盲 1 回合（消耗 1 魔箭充能）。")
  }
}
`
  }),
  extra({
    id: 'official.class.dian-feng-zhan-dou-feng-ge-dian-feng-shou-hu',
    name: '巅峰战斗风格：巅峰守护',
    desc: '冠军勇士动作（1 反应或 3m 移动力，触及）：你看见的生物攻击你身边触及内除你外的目标时，迫使该攻击对该目标的所有攻击掷骰获得 +2 劣势；须持用盾牌；直到你下回合开始你对该目标视为拥有掩护。',
    ring: null,
    target: { mode: 'manual' },
    cast: `hint("巅峰战斗风格：巅峰守护：消耗 1 反应或 3m 移动力（必须持用盾牌）：使该生物对目标的所有攻击掷骰获得 +2 劣势（请手动施加）；直到你下回合开始，你对该目标视为拥有掩护。") `
  }),
  extra({
    id: 'official.class.ying-zhi-xun-nan',
    name: '影之殉难',
    desc: '回影骑士动作（1 反应，6m）：若 6m 内可见生物（可自己）被指定为非范围攻击目标且你通过回影显现创造的幻象存在，可在攻击掷骰前令幻象传送至目标触及内未占据空间；目标须 d20 ≥11 才能命中，否则命中幻象；不与镜影术等叠加；幻象已在目标触及内时可自动生效。',
    ring: null,
    target: { mode: 'manual' },
    cast: `hint("影之殉难：消耗 1 反应（幻象已在目标触及内时可不消耗反应自动生效），令回影幻象传送至即将受非范围攻击的目标触及内未占据空间；攻击方须掷 d20 ≥11 才能命中目标，否则命中幻象（请手动处理；不与影子分身/镜影术/替身叠加，取幻象数量最多者）。") `
  }),
  extra({
    id: 'official.class.ying-zhi-xun-nan-hu-huan',
    name: '影之殉难：互换',
    desc: '回影骑士动作（1 反应，每短休 1 次）：传送幻象时可选择与自愿目标直接交换位置（即使攻击为范围效应也可），传送后重新判定目标是否受攻击影响。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("影之殉难：互换：传送幻象时可消耗该效果将幻象与自愿目标直接交换位置（即使攻击为范围效应亦可）；传送后重新判定幻象与目标是否受该攻击影响（请手动处理位置与结算）。") `
  }),
  extra({
    id: 'official.class.xin-ru-zhi-shui',
    name: '心如止水',
    desc: '武斗家动作（1 动作，自身）：驱散一个影响你的魅惑或恐慌状态，或驱散 20 层迷离或 20 层恍惚；即使在魅惑/恐慌无法控制行动时仍可使用。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '模式', label: '魅惑 / 恐慌 / 迷离 / 恍惚', type: 'string', default: '魅惑' }],
    cast: `
const mode = String(模式)
if (mode === "迷离" || mode === "恍惚") {
  removeStatus(caster, mode, 20)
  hint("心如止水：消耗 1 动作驱散 20 层「" + mode + "」（即使处于魅惑/恐慌也可使用）。")
} else {
  removeStatus(caster, mode)
  hint("心如止水：消耗 1 动作驱散「" + mode + "」状态（即使处于魅惑/恐慌也可使用）。")
}
`
  }),
  extra({
    id: 'official.class.zhan-yi-chong-neng',
    name: '战意充能',
    desc: '士族领袖动作（每短休 3 充能，不累加）：每短休获得 3 点战意充能，也是充能上限。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("战意充能：每短休获得 3 点战意充能（未用完不累加，也是上限；请查看次数面板）。") `
  }),
  extra({
    id: 'official.class.zhan-yi-hui-qi',
    name: '战意：回气',
    desc: '士族领袖动作（1 附赠动作，每短休 1 次，自身）：给予自己 100 威力治疗（50 级 125/90 级 150；任意属性，体质）；也可改为护盾（修正 +1，计算属性改为物防）；使用后恢复 1 点战意充能。',
    ring: null,
    power: 100,
    elemType: '无属性',
    psType: '物理',
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [
      { key: '等级', label: '角色等级（50/90 提升威力）', type: 'number', default: 1 },
      { key: '模式', label: '治疗 / 护盾', type: 'string', default: '治疗' }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 90 ? 150 : lv >= 50 ? 125 : 100
if (String(模式) === "护盾") shield(caster, p, { power: true, modifier: 1 })
else heal(caster, p, { power: true })
hint("战意：回气：" + (String(模式) === "护盾" ? "获得 " : "获得 ") + p + " 威力" + (String(模式) === "护盾" ? "护盾（修正 +1，计算属性物防）" : "治疗（任意属性，体质）") + "；同时恢复 1 点战意充能（不超上限）；每短休 1 次。")
`
  }),
  extra({
    id: 'official.class.zhan-yi-hu-dun',
    name: '战意：护盾',
    desc: '士族领袖动作（1 附赠动作 + 1 战意充能，12m）：给予 12m 内最多 3 个能看见/听见你的友方（可自己）100 威力护盾（70 级 125/100 级 150；任意属性，魅力）；100 级起每个获得护盾者同时获高等复原术效果。',
    ring: null,
    power: 100,
    elemType: '无属性',
    psType: '物理',
    params: [{ key: '等级', label: '角色等级（70/100 提升威力）', type: 'number', default: 1 }],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 150 : lv >= 70 ? 125 : 100
if (targets.length === 0) hint("战意：护盾：请选择 12m 内至多 3 个能看见或听见你的友方（可自己）。")
let n = 0
for (const t of targets) {
  if (n >= 3) break
  if (t.code !== caster.code && !isAlly(caster, t)) continue
  shield(t, p, { power: true })
  if (lv >= 100) restore(t, "高等")
  n++
  hint("战意：护盾：" + t.name + " 获得 " + p + " 威力护盾（任意属性，魅力" + (lv >= 100 ? "；并获高等复原术效果" : "") + "）。")
}
`
  }),
  extra({
    id: 'official.class.zhan-yi-gu-wu',
    name: '战意：鼓舞',
    desc: '士族领袖动作（1 附赠动作 + 1 战意充能，3m，本回合）：使自身或 3m 内一名友方本回合发动的所有武器攻击（含视为武器攻击的招式/法术）具有优势。',
    ring: null,
    target: { mode: 'manual' },
    cast: `
if (targets.length === 0) hint("战意：鼓舞：请选择自己或 3m 内一名友方。")
for (const t of targets) {
  nextAttackMod(t, { adv: 1, uses: 99, tags: ["武器攻击"] })
  hint("战意：鼓舞：" + t.name + " 本回合所有武器攻击（含视为武器攻击的招式/法术）具有优势（已注入后续攻击优势）。")
}
`
  }),
  extra({
    id: 'official.class.bo-dang-gong-ji',
    name: '拨挡攻击',
    desc: '武斗家动作（1 反应，消耗 1 气，自身）：某次攻击即将对你造成伤害时，降低其攻击掷骰，降低值 = 敏捷调整值后重算伤害；降低后 ≤0 则不受伤害；可与反射闪避同一反应触发（分别耗气）。',
    ring: null,
    target: { mode: 'self' },
    cast: `
const dex = Number(caster.mod("敏捷")) || 0
hint("拨挡攻击：消耗 1 反应与 1 点气，本次攻击掷骰降低 " + dex + "（敏捷调整值）；若降低后 ≤0 则你不受伤害（请手动重算；可与反射闪避同一反应触发，分别耗气）。")
`
  }),
  extra({
    id: 'official.class.zhen-fen-zhi-chao',
    name: '振奋之潮',
    desc: '士族领袖动作（12m）：使用动作如潮时获得 1 战意充能，并可使 12m 内一名友方（非自己）立刻以反应发动借机攻击；可额外消耗 1 战意充能让其攻击具有优势且伤害修正 +0.5。',
    ring: null,
    params: [{ key: '额外战意', label: '额外消耗 1 战意充能（优势 + 修正 +0.5）', type: 'bool', default: false }],
    cast: `
if (targets.length === 0) hint("振奋之潮：请选择 12m 内能看见或听见你的 1 名友方（不能是自己）。")
for (const t of targets) {
  if (t.code === caster.code) continue
  resource(t, "reaction", -1)
  if (额外战意) nextAttackMod(t, { adv: 1, modifier: 0.5, uses: 1 })
  hint("振奋之潮：获得 1 战意充能；" + t.name + " 立刻以反应发动一次借机攻击" + (额外战意 ? "（额外消耗 1 战意充能：优势 + 伤害修正 +0.5 已注入）" : "") + "。")
}
`
  }),
  extra({
    id: 'official.class.ji-zhi-chuan-ci',
    name: '极致穿刺',
    desc: '重盾近卫动作（每短休 2 次）：进行只指定一个目标的武器攻击时，可同时攻击面前 1m 宽 3m 远范围内所有目标；触及内目标不会因骑枪特性获得劣势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
nextAttackMod(caster, { tags: ["极致穿刺"], uses: 1 })
hint("极致穿刺：本次只能指定一个目标的武器攻击同时攻击你面前 1m 宽 3m 远范围内所有目标；对触及内目标不因骑枪特性获得劣势（请按范围选中目标）。")
`
  }),
  extra({
    id: 'official.class.qi',
    name: '气',
    desc: '武斗家动作（每短休 2 点，不累加；10 级起，每 10 级 +1）：每短休或长休获得气；每长休一次可在战斗开始时立即回复所有气点。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("气：10 级起每短休或长休获得 2 点气（每 10 级 +1，如 20 级 3 点/30 级 4 点；未用不累加）；每长休一次可在战斗开始时立即回复所有气点。") `
  }),
  extra({
    id: 'official.class.bo-dao-li-bi-hu-li-chang',
    name: '波导力：庇护力场',
    desc: '波导战士动作（1 反应，消耗 1 波导骰，6m）：你或 6m 内可见生物受到攻击掷骰伤害时，使该攻击掷骰获得等同波导骰结果的减值。',
    ring: null,
    params: [{ key: '波导骰', label: '本次消耗的波导骰结果', type: 'number', default: 4 }],
    cast: `
const d = Math.max(0, Number(波导骰) || 0)
hint("波导力：庇护力场：消耗 1 反应与 1 波导骰（" + d + "）→ 使该攻击掷骰降低 " + d + "（如同瞬间念力盾牌；请重新结算伤害）。")
`
  }),
  extra({
    id: 'official.class.bo-dao-li-nian-li-kong-wu',
    name: '波导力：念力控物',
    desc: '波导战士动作（1 动作，消耗 1 波导骰，6m）：将 6m 内可见的非自身自愿生物或至多大型未固定物件移动至多 6m 至可见未占据空间（不招致借机攻击）；70 级起可对非自愿生物使用，目标力量豁免（智力/感知/魅力 DC 自选）失败则被强制移动。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（70 级起可对非自愿目标使用）', type: 'number', default: 1 },
      { key: '自愿', label: '目标是自愿生物 / 物件', type: 'bool', default: true },
      { key: '距离', label: '移动距离（至多 6m）', type: 'number', default: 6 },
      { key: '方向角度', label: '地图方向角（0=东，顺时针；仅地图控制下生效）', type: 'number', default: 0 }
    ],
    cast: `
const lv = Number(等级) || 0
const dist = Math.max(0, Math.min(6, Number(距离) || 6))
const dir = Number(方向角度) || 0
if (targets.length === 0) hint("波导力：念力控物：消耗 1 波导骰，选择 6m 内可见的非自身自愿生物或至多大型的未固定物件移动至多 6m（不招致借机攻击；微型物件可自由给出或收回手中）。")
for (const t of targets) {
  if (!自愿) {
    if (lv < 70) {
      hint("波导力：念力控物：70 级前只能移动自愿生物或物件；若 " + t.name + " 为自愿目标请勾选「自愿」。")
    } else if (!save(t, "力量").ok) {
      push(t, dist, { noOpportunity: true, dir: dir })
      hint("波导力：念力控物（70 级）：" + t.name + " 力量豁免失败 → 被强制移动至多 " + dist + "m 至你可见的未占据空间（已按方向角 " + dir + " 位移，请按地图确认落点；不招致借机攻击）。")
    } else {
      hint("波导力：念力控物（70 级）：" + t.name + " 力量豁免成功，未被移动。")
    }
  } else {
    push(t, dist, { noOpportunity: true, dir: dir })
    hint("波导力：念力控物：消耗 1 波导骰，" + t.name + " 可移动至多 " + dist + "m 至你可见的未占据空间（已按方向角 " + dir + " 位移，请按地图确认落点；不招致借机攻击；若是微型物件可自由给出或收回手中）。")
  }
}
`
  }),
  extra({
    id: 'official.class.bo-dao-li-bo-dao-gong-ming',
    name: '波导力：波导共鸣',
    desc: '波导战士动作（额外消耗 1 波导骰）：在使用任意动作（含其他波导力）时额外消耗 1 波导骰，使该次动作期间获得效应强度 +2。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '结束', label: '结束本次动作并移除效应强度加成', type: 'bool', default: false }],
    cast: `
if (结束) {
  attrMod(caster, "效应强度", -2)
  hint("波导力：波导共鸣：本次动作结束，移除效应强度 +2。")
} else {
  attrMod(caster, "效应强度", 2)
  remind("波导共鸣（本次动作）", "消耗 1 波导骰：本次动作期间（含其他波导力）获得效应强度 +2；动作结束后请移除（可用本招式「结束」开关移除）。", { turns: 1, unit: "turn", targets: [caster] })
  hint("波导力：波导共鸣：额外消耗 1 波导骰，使本次动作（含其他波导力）期间获得效应强度 +2（已追加固定属性；动作结束请移除）。")
}
`
  }),
  extra({
    id: 'official.class.bo-dao-li-bo-dao-da-ji',
    name: '波导力：波导打击',
    desc: '波导战士动作（消耗 1 波导骰，冷却 1 回合）：每回合一次，用武器命中 6m 内目标并造成伤害时，消耗 1 波导骰使该攻击掷骰获得等同波导骰结果的加值；70 级起可令目标力量豁免（智力/感知/魅力 DC 自选），失败则倒地或水平移动至多 2m。',
    ring: null,
    metaExtra: { cooldown: 1 },
    params: [
      { key: '波导骰', label: '本次消耗的波导骰结果', type: 'number', default: 4 },
      { key: '等级', label: '角色等级（70 级起追加豁免效果）', type: 'number', default: 1 },
      { key: '效果', label: '70 级：倒地 / 移位', type: 'string', default: '倒地' },
      { key: '方向', label: '移位方向：击退 / 牵引', type: 'string', default: '击退' }
    ],
    cast: `
const d = Math.max(0, Number(波导骰) || 0)
const lv = Number(等级) || 0
nextAttackMod(caster, { naturalBonus: d, uses: 1, tags: ["波导打击"] })
hint("波导力：波导打击：消耗 1 波导骰（" + d + "），使本次武器攻击掷骰 +" + d + "（已注入下一次攻击）；每回合一次、冷却 1 回合。")
if (lv >= 70) {
  if (targets.length === 0) hint("波导力：波导打击（70 级）：请选择被该武器攻击命中的 6m 内目标。")
  for (const t of targets) {
    if (!save(t, "力量").ok) {
      if (String(效果) === "移位") {
        if (String(方向) === "牵引") pull(t, 2)
        else push(t, 2)
        hint("波导力：波导打击（70 级）：" + t.name + " 力量豁免失败 → 沿" + String(方向) + "方向水平移动至多 2m（不消耗额外波导骰）。")
      } else {
        status(t, "倒地", 1)
        hint("波导力：波导打击（70 级）：" + t.name + " 力量豁免失败 → 倒地（不消耗额外波导骰）。")
      }
    } else {
      hint("波导力：波导打击（70 级）：" + t.name + " 力量豁免成功。")
    }
  }
}
`
  }),
  extra({
    id: 'official.class.bo-dao-li-ling-li-yue-dong',
    name: '波导力：灵力跃动',
    desc: '波导战士动作（1 附赠动作，消耗 1 波导骰）：本回合内可以 0.5 倍移动力消耗来飞行。',
    ring: null,
    target: { mode: 'self' },
    cast: `
resource(caster, "bonusAction", -1)
const extraMov = Math.floor(Number(caster.maxMov()) || 0)
resource(caster, "mov", extraMov)
hint("波导力：灵力跃动：消耗 1 附赠动作与 1 波导骰，本回合内可以 0.5 倍移动力消耗来飞行（等效可用移动力翻倍，已补充 " + extraMov + " 移动力；请手动标记飞行）。")
`
  }),
  extra({
    id: 'official.class.bo-dao-tou-ji-shu-bo-dao-zhan-shi',
    name: '波导骰计数（波导战士）',
    desc: '波导战士动作（4/4 枚 d4，每短休）：波导骰共 4 枚 d4，完成短休或长休时重获所有已消耗的波导骰。',
    ring: null,
    metaExtra: { maxCharge: 4, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("波导骰计数（波导战士）：共有 4 枚 d4 波导骰（每枚消耗后掷 1d4 用于波导力）；完成短休或长休时重获所有已消耗的波导骰（剩余次数见次数面板）。") `
  }),
  extra({
    id: 'official.class.ji-feng-lian-ji',
    name: '疾风连击',
    desc: '武斗家动作（1 附赠动作 + 1 点气，触及）：对一个触及范围内的目标发动两次副手徒手普通攻击；该攻击可发动其他动作（不能使用需要动作或攻击动作的攻击）。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '徒手威力', label: '徒手攻击威力（自行填写）', type: 'number', default: 0 }],
    cast: `
resource(caster, "bonusAction", -1)
const p = Math.max(0, Number(徒手威力) || 0)
if (targets.length === 0) hint("疾风连击：消耗 1 附赠动作与 1 点气，请选择触及范围内一个目标发动两次副手徒手普通攻击（威力请填「徒手威力」）。")
for (const t of targets) {
  let hits = 0
  if (p > 0) {
    for (let i = 0; i < 2; i++) {
      const r = damage(t, p, { type: "无属性", aspect: "钝击", upcastBonus: false })
      if (r.hit) hits += 1
    }
  }
  hint("疾风连击：消耗 1 附赠动作与 1 点气，对 " + t.name + " 发动两次副手徒手普通攻击" + (p > 0 ? "（已按威力 " + p + " 结算，命中 " + hits + " 次）" : "（请在「徒手威力」填写威力）") + "；该攻击可发动其他动作，但不能使用需要动作或攻击动作的攻击。")
}
`
  }),
  extra({
    id: 'official.class.dun-qiang',
    name: '盾墙',
    desc: '重盾近卫动作（1 动作，自身，冷却 2 回合）：消耗剩余所有移动力并立即结束自己的回合，进入「盾墙」直到下回合开始：物防和特防 +50（来自状态），每消耗 1m 移动力获得 +1 回避；借机攻击 +1 伤害修正与 +1 优势；始终处于施加掩护状态且掩护转移敌方攻击的对抗检定无需反应或移动力。',
    ring: null,
    metaExtra: { cooldown: 2 },
    target: { mode: 'self' },
    statuses: [st('盾墙', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
resource(caster, "action", -1)
const mov = Math.max(0, Math.floor(Number(caster.currentMov) || 0))
resource(caster, "mov", -mov)
levelMod(caster, "物防", 50)
levelMod(caster, "特防", 50)
attrMod(caster, "闪避", mov)
status(caster, "盾墙", 1)
endTurn()
remind("盾墙（直到下回合开始）", caster.name + " 进入盾墙：物防/特防 +50（已追加），回避 +" + mov + "（按消耗移动力 " + mov + "m，已追加）；借机攻击 +1 伤害修正与 +1 优势；始终处于施加掩护状态，掩护转移敌方攻击的对抗检定无需反应或移动力。到期请手动移除属性修正。", { turns: 1, unit: "round", targets: [caster] })
hint("盾墙：消耗 1 动作与剩余全部移动力（" + mov + "m）并立即结束本回合，进入「盾墙」直到下回合开始：物防与特防 +50（已追加），回避 +" + mov + "（已追加）；借机攻击 +1 伤害修正与 +1 优势；始终处于施加掩护状态且掩护对抗检定无需反应或移动力。冷却 2 回合。")
`
  }),
  extra({
    id: 'official.class.zhen-qi-zhu-quan',
    name: '真气驻拳',
    desc: '武斗家动作（消耗 1 点气，本回合）：本回合徒手普通攻击（不含视为徒手普通攻击的招式）无视目标钝击/挥砍/穿刺抗性、攻击距离翻倍（不受威胁），命中且目标力量豁免失败时沿你与目标方向击退或牵引至多 2m。',
    ring: null,
    target: { mode: 'self' },
    cast: `
nextAttackMod(caster, { tags: ["真气驻拳"], uses: 99 })
hint("真气驻拳：消耗 1 点气，本回合徒手普通攻击（不含视为徒手普通攻击的招式）无视目标的钝击/挥砍/穿刺抗性、攻击距离增加一倍（不受威胁）；命中且目标力量豁免失败时，沿你与目标的方向击退或牵引至多 2m（请手动结算）。")
`
  }),
  extra({
    id: 'official.class.mi-fa-chong-feng',
    name: '秘法冲锋',
    desc: '奥法骑士动作（冷却 2 回合）：当你使用动作如潮时，可选择同时获得迷踪步效应：传送到至多 6m 内一个你能看见且未被占据的位置；使用后需等到下下回合才能再次获得该效应。',
    ring: null,
    metaExtra: { cooldown: 2 },
    target: { mode: 'self' },
    cast: `
if (ctx.aimPoint) teleportToFree(caster, ctx.aimPoint.x, ctx.aimPoint.y, { noOpportunity: true })
hint("秘法冲锋：当你使用动作如潮时，可同时获得迷踪步效应 → 传送至至多 6m 内一个你能看见且未被占据的位置（已按瞄准点传送；若未瞄准请手动移动棋子）；冷却 2 回合（用后需等到下下回合才能再次使用）。")
`
  }),
  extra({
    id: 'official.class.qing-shen-zhui',
    name: '轻身坠',
    desc: '武斗家动作（1 反应，自身）：当你将承受坠地伤害时，使计算伤害时坠落高度视作减半（降到 3m 及以下不受坠地伤害），且本次伤害获得 -2 修正。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '坠落高度', label: '实际坠落高度（米）', type: 'number', default: 6 }],
    cast: `
resource(caster, "reaction", -1)
const h = Math.max(0, Number(坠落高度) || 0)
const halfH = h / 2
hint("轻身坠：消耗 1 反应，本次计算坠地伤害时坠落高度视作减半（" + h + "m → " + halfH + "m；降低到 3m 及以下即可不受坠落伤害），且本次坠地伤害获得 -2 修正。")
`
  }),
  extra({
    id: 'official.class.zhen-she-quan',
    name: '震慑拳',
    desc: '武斗家动作（1 气，冷却 1 回合）：每回合一次，近战徒手或武器普通攻击命中时，消耗 1 点气使目标体质豁免（力量或敏捷 DC 取最高），失败则获得 1 回合震慑。',
    ring: null,
    metaExtra: { cooldown: 1 },
    target: { mode: 'manual' },
    cast: `
if (targets.length === 0) hint("震慑拳：请选择被近战徒手或武器普通攻击命中的目标。")
for (const t of targets) {
  if (!save(t, "体质").ok) {
    status(t, "震慑", 1)
    hint("震慑拳：消耗 1 点气，" + t.name + " 体质豁免（力量或敏捷 DC 取最高）失败 → 震慑 1 回合；每回合一次、冷却 1 回合。")
  } else {
    hint("震慑拳：" + t.name + " 体质豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.fei-yan-zou-bi',
    name: '飞檐走壁',
    desc: '武斗家动作（1 附赠动作 + 1 点气，自身）：获得撤离或疾走效果，且本回合内跳跃不再消耗附赠动作。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '效果', label: '撤离 / 疾走', type: 'string', default: '撤离' }],
    cast: `
resource(caster, "bonusAction", -1)
if (String(效果) === "疾走") {
  const extraMov = Math.floor(Number(caster.maxMov()) || 0)
  resource(caster, "mov", extraMov)
  hint("飞檐走壁：消耗 1 附赠动作与 1 点气 → 获得疾走效果（已补充 " + extraMov + " 移动力），且本回合内跳跃不再消耗附赠动作。")
} else {
  setNoOpportunity(caster, true)
  hint("飞檐走壁：消耗 1 附赠动作与 1 点气 → 获得撤离效果（不触发借机攻击已设置），且本回合内跳跃不再消耗附赠动作。")
}
`
  }),
  extra({
    id: 'official.class.mo-jian-chong-neng',
    name: '魔箭充能',
    desc: '魔射手动作（每短休 3/3）：每有 10 级魔射手，每长休或短休获得 1 点魔箭充能，未使用的不累加（如 30 级 3 点、40 级 4 点）。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '魔射手等级', label: '魔射手等级（每 10 级 1 点）', type: 'number', default: 30 }],
    cast: `
const lv = Math.max(0, Number(魔射手等级) || 0)
const charges = Math.floor(lv / 10)
hint("魔箭充能：每有 10 级魔射手，每长休或短休获得 1 点魔箭充能，未使用不累加（当前等级 " + lv + " → 每短休 " + charges + " 点，上限同）。")
`
  })
]

