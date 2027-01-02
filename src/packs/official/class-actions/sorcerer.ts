/** PMDnD 官方包 · 术士 & 术法起源（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

export const SORCERER_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.zhong-shen-juan-en',
    name: '众神眷恩',
    desc: '神圣之魂动作（冷却 1 回合）：每回合一次，豁免失败或攻击掷骰原始值 ≤5 时，投掷 2d4 并将合计加到本次掷骰中（可能改变结果）；60 级起治疗/护盾也可用；110 级改为 2d6。',
    ring: null,
    metaExtra: { cooldown: 1 },
    target: { mode: 'self' },
    params: [
      { key: '类型', label: '豁免 / 攻击 / 治疗或护盾', type: 'string', default: '豁免' },
      { key: '骰子', label: '使用的骰子（2d4 或 110 级 2d6）', type: 'string', default: '2d4' }
    ],
    cast: `
const roll = Number(dice(骰子)) || 0
hint("众神眷恩：投掷 " + 骰子 + " = " + roll + " → 请将该值加到本次" + 类型 + "结果中（可能改变结果）；每回合一次；60 级起治疗/护盾时即使攻击原始值 >5 也可使用；110 级改为 2d6。")
`
  }),
  extra({
    id: 'official.class.yuan-su-qin-he',
    name: '元素亲和',
    desc: '先祖血脉动作（每长休可用总次数 = 魅力调整值，至少 1 次）：施展与先祖属性相同的招式/法术时攻击掷骰获额外魅力调整值加值；与自身属性相同时额外获得其一半（向下取整）；也可消耗 1 术法点获得 1 小时对应抗性。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [
      { key: '匹配', label: '先祖属性 / 自身属性 / 其他', type: 'string', default: '先祖属性' },
      { key: '术法点抗性', label: '消耗 1 术法点获得 1 小时抗性', type: 'bool', default: false },
      { key: '抗性属性', label: '抗性属性（如先祖属性）', type: 'string', default: '' }
    ],
    cast: `
const cha = Math.max(0, Number(caster.mod("魅力")) || 0)
const match = String(匹配)
const bonus = match === "先祖属性" ? cha : match === "自身属性" ? Math.floor(cha / 2) : 0
if (bonus > 0) nextAttackMod(caster, { naturalBonus: bonus, uses: 1 })
if (术法点抗性 && 抗性属性) {
  typeMdfMod(caster, 抗性属性, -1)
  remind("元素亲和·抗性（1 小时）", "消耗 1 术法点获得「" + 抗性属性 + "」抗性（+1 或 +2），持续 1 小时；到期请手动移除。", { turns: 600, unit: "round" })
}
hint("元素亲和：" + match + " → 本次招式攻击掷骰额外 +" + bonus + "（已注入下一次攻击自然掷骰加值）；每长休总次数 = max(1, 魅力调整值) = " + Math.max(1, cha) + " 次；110 级起次数不受限制。")
`
  }),
  extra({
    id: 'official.class.yuan-su-kuang-nu',
    name: '元素狂怒',
    desc: '风暴术法动作（1 反应）：被一次近战攻击命中时，对攻击者造成 80 威力风暴属性特殊伤害（施法属性）；攻击者力量豁免失败则被推开至多 4m。',
    ring: null,
    power: 80,
    elemType: '无属性',
    psType: '特殊',
    params: [{ key: '属性', label: '你的风暴属性', type: 'string', default: '无属性' }],
    cast: `
if (targets.length === 0) hint("元素狂怒：请选择命中你的近战攻击者。")
for (const t of targets) {
  damage(t, 80, { type: 属性, def: "特防", noAttackRoll: true, upcastBonus: false })
  if (!save(t, "力量").ok) push(t, 4)
  hint("元素狂怒：对 " + t.name + " 造成 80 威力" + 属性 + "属性特殊伤害（施法属性）；若力量豁免失败则推开至多 4m（已处理）。")
}
`
  }),
  extra({
    id: 'official.class.xu-lie-yi-shi',
    name: '序列意识',
    desc: '时械术法动作（1 附赠动作，每长休 1 次，1 分钟）：对你具有优势的攻击获得 -1 劣势；你具有劣势的攻击获得 +1 优势；d20 掷出 ≤9 视为 10；进入时可选择翻倍衰减或停止衰减；每回合可用附赠动作切换；可消耗 6 术法点获得一次使用次数。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '选项', label: '不触发 / 翻倍衰减 / 停止衰减', type: 'string', default: '不触发' }],
    statuses: [st('序列意识', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "序列意识", 10)
hint("序列意识：进入 1 分钟状态：对你具有优势的攻击获得 -1 劣势；你具有劣势的攻击获得 +1 优势；d20 掷出 ≤9 视为 10。当前附加选项：「" + 选项 + "」（每回合可用 1 附赠动作切换；可消耗 6 术法点获得一次使用次数，不超过上限；请手动应用掷骰规则与衰减变化）。")
`
  }),
  extra({
    id: 'official.class.yi-jie-guang-yi',
    name: '异界光翼',
    desc: '神圣之魂动作（1 附赠动作，自身，专注 10 分钟）：获得飞行能力；可用 1 附赠动作对自己使用飞行术（0.5 倍移动力消耗）；战斗中常规飞行最多离地 3m（视作高空生物），终止时仍在空中则坠落。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('异界光翼', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
concentrate(caster)
status(caster, "异界光翼", 1)
hint("异界光翼：获得飞行能力（专注至多 10 分钟；可用 1 附赠动作免费对自己使用飞行术，0.5 倍移动力消耗）；战斗中常规飞行最多离地 3m（视作高空生物）；专注结束仍在空中则坠落。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  removeStatus(caster, "异界光翼")
  hint("异界光翼：专注结束，飞行终止；若你仍在空中则坠落（请手动处理）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.qiang-xiao-zhi-liao',
    name: '强效治疗',
    desc: '神圣之魂动作（每回合一次，冷却 1，触及）：当自己或触及内盟友使用有攻击掷骰的治疗/护盾招式时，可消耗该招式环阶一半的术法点（至少 1）令本次治疗/护盾攻击掷骰获得优势。',
    ring: null,
    metaExtra: { cooldown: 1 },
    target: { mode: 'manual' },
    params: [{ key: '环位', label: '该治疗/护盾招式的环位（戏法为 0）', type: 'number', default: 0 }],
    cast: `
const r = Math.max(0, Math.floor(Number(环位) || 0))
const cost = Math.max(1, Math.floor(r / 2))
hint("强效治疗：消耗 " + cost + " 点术法点（环位 " + r + " 的一半向下取整至少 1），令本次治疗/护盾招式的攻击掷骰获得优势（每回合一次；请手动应用优势）。")
`
  }),
  extra({
    id: 'official.class.gui-fu-ping-heng',
    name: '归复平衡',
    desc: '时械术法动作（1 反应，每长休可用 = 魅力调整值至少 1 次；60 级短休恢复；110 级无限）：12m 内可见生物即将带优/劣势检定（属性检定/豁免/攻击）时，使该次检定减少 1 层优势或劣势影响。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    params: [{ key: '类型', label: '优势 / 劣势', type: 'string', default: '优势' }],
    cast: `
const cha = Math.max(1, Number(caster.mod("魅力")) || 0)
hint("归复平衡：使 12m 内可见生物本次「" + 类型 + "」检定减少 1 层影响（请手动减少对应优/劣势层数）；每长休可用 = 魅力调整值（至少 1，当前 " + cha + " 次）；60 级短休恢复；110 级无限制。")
`
  }),
  extra({
    id: 'official.class.l-ling-zhi-bi',
    name: '律令之壁',
    desc: '时械术法动作（1 动作或附赠动作，至多 5 术法点）：创造环绕你或 6m 内可见生物的屏障；消耗 X 点获得 X 颗 d6（110 级 d8）骰，受守护生物即将受伤时可消耗 1 颗骰作为伤害命中减值后重算；持续至目标完成长休。',
    ring: null,
    params: [
      { key: '消耗术法点', label: '消耗的术法点数（1–5）', type: 'number', default: 1 },
      { key: '等级', label: '角色等级（110 级 d8）', type: 'number', default: 1 }
    ],
    cast: `
const n = Math.max(1, Math.min(5, Math.floor(Number(消耗术法点) || 1)))
const faces = (Number(等级) || 0) >= 110 ? 8 : 6
if (targets.length === 0) hint("律令之壁：请选择你或 6m 内可见的一个生物。")
for (const t of targets) {
  hint("律令之壁：" + t.name + " 获得具有 " + n + " 颗 d" + faces + " 的屏障（消耗 " + n + " 点术法点）；即将受伤时可消耗 1 颗骰将其结果作为本次伤害的命中减值后重算（暴击不适用）；持续至目标完成长休。")
}
`
  }),
  extra({
    id: 'official.class.niu-qu-xing-yun',
    name: '扭曲幸运',
    desc: '狂野魔法动作（1 反应，1 术法点）：可见生物进行攻击掷骰/技术检定/豁免时，掷 1d4 作为加值或减值加入结果；可额外消耗至多 2 术法点，每点再增加一次 1d4。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '模式', label: '+ / -', type: 'string', default: '+' },
      { key: '额外术法点', label: '额外消耗的术法点（0–2）', type: 'number', default: 0 }
    ],
    cast: `
const extra = Math.max(0, Math.min(2, Math.floor(Number(额外术法点) || 0)))
const n = 1 + extra
let total = 0
for (let i = 0; i < n; i++) total += Number(dice("1d4")) || 0
const delta = String(模式) === "-" ? -total : total
hint("扭曲幸运：消耗 1 反应与 " + n + " 点术法点，掷 " + n + "d4 = " + total + " → 请将该次检定结果 " + (delta >= 0 ? "+" + delta : delta) + "（可在看到掷骰结果后、生效前声明）。")
`
  }),
  extra({
    id: 'official.class.cao-kong-hun-dun',
    name: '操控混沌',
    desc: '狂野魔法动作（1 反应）：附近 3m 内有生物使用法术时，立即触发一次狂野魔法浪涌效果。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("操控混沌：附近 3m 内有生物使用了 1 个法术时，可消耗 1 反应立即触发一次狂野魔法浪涌效果（请 DM 手动掷表结算）。") `
  }),
  extra({
    id: 'official.class.shu-fa-dian',
    name: '术法点',
    desc: '术士动作（每长休 2 点，不累加；20 级起，每 10 级 +1）：每长休获得术法点，也是术法点上限。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每长休' },
    target: { mode: 'self' },
    cast: `hint("术法点：20 级起每长休获得 2 点（每 10 级 +1；未用不累加，也是上限；请查看次数面板）。") `
  }),
  extra({
    id: 'official.class.bo-dao-qi-chang',
    name: '波导气场',
    desc: '先祖血脉动作（1 附赠动作，自身，专注 10 分钟）：获得飞行能力，最多停留于脚下地面 3m 高（视作高空生物）；可用 1 附赠动作不消耗资源对自身使用飞行术（0.5 倍移动力消耗飞行，终止时仍在空中则坠落）。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('波导气场', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
resource(caster, "bonusAction", -1)
concentrate(caster)
status(caster, "波导气场", 1)
const extraMov = Math.floor(Number(caster.maxMov()) || 0)
resource(caster, "mov", extraMov)
remind("波导气场（专注 10 分钟）", caster.name + " 获得贴地飞行（最多离脚下地面 3m 高，视作高空生物）；可用 1 附赠动作免费对自身使用飞行术（0.5 倍移动力消耗飞行，等效移动力翻倍）；专注结束或到期时仍在空中则坠落。", { turns: 100, unit: "round", targets: [caster] })
hint("波导气场：消耗 1 附赠动作并开始专注（至多 10 分钟），获得飞行能力，常规飞行最多停留于脚下地面 3m 高（视作高空生物）；可用 1 附赠动作不消耗其他资源对自己使用飞行术（已补充 " + extraMov + " 移动力近似 0.5 倍消耗；请手动标记飞行）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  removeStatus(caster, "波导气场")
  hint("波导气场：专注结束 → 失去飞行能力；若仍在空中请手动结算坠落。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.hun-luan-zhi-chao',
    name: '混乱之潮',
    desc: '狂野魔法动作（每长休 1 次，60 级 2 次）：使一次攻击掷骰、技术检定或豁免检定获得优势；剩余使用次数不满时，d20 掷出不大于 10 即触发狂野魔法浪涌；触发浪涌时恢复 1 次使用（不超过上限）。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [
      { key: '类型', label: '攻击 / 检定 / 豁免', type: 'string', default: '攻击' },
      { key: '等级', label: '角色等级（60 级每长休 2 次）', type: 'number', default: 1 }
    ],
    cast: `
const lv = Number(等级) || 0
const kind = String(类型)
const uses = lv >= 60 ? 2 : 1
if (kind === "攻击") nextAttackMod(caster, { adv: 1, uses: 1 })
hint("混乱之潮：消耗 1 次使用（每长休 " + uses + " 次）；使本次" + kind + "获得优势" + (kind === "攻击" ? "（已注入下一次攻击）" : "，请在对应检定/豁免中手动选择优势") + "。剩余使用次数不满时，d20 掷出不大于 10 即触发狂野魔法浪涌；触发浪涌时恢复 1 次使用（不超过上限）。")
`
  }),
  extra({
    id: 'official.class.kuang-ye-mo-fa-lang-yong-yun-wu-shu',
    name: '狂野魔法浪涌：云雾术',
    desc: '狂野魔法浪涌：以自身为中心施展云雾术，半径 4m 球状浓雾（重度遮蔽，持续 1 回合，可被至少 4 级风力吹散）。',
    ring: null,
    target: { mode: 'self' },
    cast: `
zone.create({ name: "云雾术", radius: 4, center: { x: caster.x, y: caster.y }, rounds: 1, maxPerOwner: 5 })
hint("狂野魔法浪涌：云雾术：以自身为中心产生半径 4m 球状浓雾（重度遮蔽），持续 1 回合；可被至少 4 级风力（20 km/h）吹散。")
`
  }),
  extra({
    id: 'official.class.kuang-ye-mo-fa-lang-yong-bian-xing-shu',
    name: '狂野魔法浪涌：变形术',
    desc: '狂野魔法浪涌：对自身施展变形术，若豁免失败则到下回合开始前变为蹬蹬果（非橙橙果）；变形规则见原文（种族值/特性替换、保留职业心智个性、装备失效等）。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('变形术', { lossOnTurn: 1, tags: ['状态'] })],
    cast: `
status(caster, "变形术", 1)
hint("狂野魔法浪涌：变形术：对自身施展变形术，持续至你的下回合开始前（已附加 1 回合状态）；变形期间种族值/种族特性替换为新形态（此处为蹬蹬果），保留职业/心智/个性，无法使用职业法术与职业动作，装备失效（上下身防御增益改为新形态固有防御增益）；可用 1 动作解除专注及变形。")
`
  }),
  extra({
    id: 'official.class.kuang-ye-mo-fa-lang-yong-kun-huo-shu',
    name: '狂野魔法浪涌：困惑术',
    desc: '狂野魔法浪涌：以自身为中心施展困惑术，2m 半径内生物智力豁免失败陷入混乱状态；混乱目标回合开始掷 d10 决定行为（1 随机方向耗尽移动、2–6 停滞、7–8 随机近战攻击、9–10 随机攻击招式）。',
    ring: null,
    target: { mode: 'self' },
    cast: `
for (const t of allCreatures()) {
  if (distance(caster, t) <= 2) {
    if (!save(t, "智力").ok) {
      status(t, "混乱", 1)
      hint("狂野魔法浪涌：困惑术：" + t.name + " 智力豁免失败 → 陷入混乱 1 回合（回合开始掷 d10 决定行为：1 随机方向耗尽移动力；2–6 停滞；7–8 随机近战普通攻击；9–10 随机招式/法术）。")
    } else {
      hint("狂野魔法浪涌：困惑术：" + t.name + " 智力豁免成功，不受影响。")
    }
  }
}
`
  }),
  extra({
    id: 'official.class.kuang-ye-mo-fa-lang-yong-shou-zhu',
    name: '狂野魔法浪涌：守住',
    desc: '狂野魔法浪涌：立即获得「守住」增益（不计算使用次数限制），并结束自己的回合；守状态下回避 +30，物防与特防能力变化等级不会下降。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('守住', { lossOnTurn: 1, underAttackMdf: -30, lockDefense: true, tags: ['增益'] })],
    cast: `
status(caster, "守住", 1)
endTurn()
hint("狂野魔法浪涌：守住：立即获得 1 回合「守住」（回避 +30、物防与特防能力变化等级不会下降，不计算使用次数限制），并立即结束自己的回合。")
`
  }),
  extra({
    id: 'official.class.kuang-ye-mo-fa-lang-yong-bao-xiang-zhui-luo',
    name: '狂野魔法浪涌：宝箱坠落',
    desc: '狂野魔法浪涌（120 威力无属性物理钝击）：以你为原点，在 1d360-1 度方向、1d6-1 m 远处的 3m 高空出现一个空宝箱，坠落时视为你对目标造成 120 威力无属性物理钝击伤害（施法关键属性），宝箱坠落后消失。',
    ring: null,
    power: 120,
    elemType: '无属性',
    psType: '物理',
    target: { mode: 'manual' },
    cast: `
const dir = randInt(1, 360) - 1
const dist = randInt(1, 6) - 1
hint("狂野魔法浪涌：宝箱坠落：以你为原点，方向 " + dir + " 度、距离 " + dist + "m 处的 3m 高空出现空宝箱；请选中落点下方目标。")
for (const t of targets) {
  damage(t, 120, { type: "无属性", aspect: "钝击", def: "物防", noAttackRoll: true, upcastBonus: false })
  hint("狂野魔法浪涌：宝箱坠落：" + t.name + " 受到 120 威力无属性物理钝击伤害（施法关键属性）；宝箱坠落后消失。")
}
`
  }),
  extra({
    id: 'official.class.kuang-ye-mo-fa-lang-yong-sa-jiao',
    name: '狂野魔法浪涌：撒娇',
    desc: '狂野魔法浪涌（6m）：指定至多 3 个 6m 内生物，对其使用 3 环撒娇：感知豁免失败则物攻 -45（高阶版本 -55），且目标接下来 1 回合内对你的攻击获得劣势。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '强化版', label: '使用物攻 -55 的高阶版本', type: 'bool', default: false }],
    cast: `
const pen = 强化版 ? 55 : 45
if (targets.length === 0) hint("狂野魔法浪涌：撒娇：请选择至多 3 个 6m 内的生物。")
let count = 0
for (const t of targets) {
  if (count < 3) {
    count = count + 1
    if (!save(t, "感知").ok) {
      levelMod(t, "物攻", -pen)
      nextAttackMod(t, { dis: 1, uses: 99, tags: ["撒娇"] })
      hint("狂野魔法浪涌：撒娇：" + t.name + " 感知豁免失败 → 物攻 -" + pen + "；接下来 1 回合内对你的攻击获得劣势（已注入攻击劣势）。")
    } else {
      hint("狂野魔法浪涌：撒娇：" + t.name + " 感知豁免成功。")
    }
  }
}
`
  }),
  extra({
    id: 'official.class.kuang-ye-mo-fa-lang-yong-ji-teng-bang',
    name: '狂野魔法浪涌：棘藤棒',
    desc: '狂野魔法浪涌（12m，130 威力草物理穿刺，6 环）：对 12m 内一个生物施展棘藤棒（攻击优势、视作近战武器普通攻击）；命中且目标体质豁免失败获得 2 层流血（至多 10 层），并按属性追加 6 环效果（草倒地 / 火 3 炎热 / 水 3 潮湿 / 岩石 3 干燥）。',
    ring: null,
    power: 130,
    elemType: '草',
    psType: '物理',
    target: { mode: 'manual' },
    params: [{ key: '属性', label: '棘藤棒属性（草 / 火 / 水 / 岩石）', type: 'string', default: '草' }],
    cast: `
if (targets.length === 0) hint("狂野魔法浪涌：棘藤棒：请选择 12m 内一个生物。")
for (const t of targets) {
  const r = damage(t, 130, { type: 属性, aspect: "穿刺", def: "物防", adv: 1, upcastBonus: false })
  if (r.hit) {
    if (!save(t, "体质").ok) {
      status(t, "流血", 2)
      if (String(属性) === "火") status(t, "炎热", 3)
      else if (String(属性) === "水") status(t, "潮湿", 3)
      else if (String(属性) === "岩石") status(t, "干燥", 3)
      else status(t, "倒地", 1)
      hint("狂野魔法浪涌：棘藤棒：" + t.name + " 受到 130 威力" + String(属性) + "物理穿刺伤害（攻击优势、视作近战武器普通攻击），体质豁免失败 → 2 层流血（至多 10 层）并追加 6 环效果（草倒地 / 火 3 炎热 / 水 3 潮湿 / 岩石 3 干燥）。")
    } else {
      hint("狂野魔法浪涌：棘藤棒：" + t.name + " 受到 130 威力" + String(属性) + "物理穿刺伤害，体质豁免成功，未附加流血与属性效果。")
    }
  } else {
    hint("狂野魔法浪涌：棘藤棒：对 " + t.name + " 的攻击未命中。")
  }
}
`
  }),
  extra({
    id: 'official.class.kuang-ye-mo-fa-lang-yong-you-ni-shu',
    name: '狂野魔法浪涌：油腻术',
    desc: '狂野魔法浪涌：以自身为中心施展油腻术，3m 半径区域变为困难地形（不会燃烧，持续 1 回合）；出现时范围内生物敏捷豁免失败倒地；进入或在区域内开始回合也需敏捷豁免失败倒地。',
    ring: null,
    target: { mode: 'self' },
    cast: `
zone.create({ name: "油腻术", radius: 3, center: { x: caster.x, y: caster.y }, rounds: 1, maxPerOwner: 5 })
for (const t of allCreatures()) {
  if (distance(caster, t) <= 3) {
    if (!save(t, "敏捷").ok) {
      status(t, "倒地", 1)
      hint("狂野魔法浪涌：油腻术：" + t.name + " 敏捷豁免失败 → 失足倒地。")
    } else {
      hint("狂野魔法浪涌：油腻术：" + t.name + " 敏捷豁免成功。")
    }
  }
}
hint("狂野魔法浪涌：油腻术：以自身为中心 3m 半径区域变为困难地形（不会燃烧，持续 1 回合）。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.code !== caster.code && zone.inZone(target, "油腻术")) {
  if (!save(target, "敏捷").ok) {
    status(target, "倒地", 1)
    hint("狂野魔法浪涌：油腻术：" + target.name + " 在油脂区域内开始回合 → 敏捷豁免失败，倒地。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.kuang-ye-mo-fa-lang-yong-fu-kong-shu',
    name: '狂野魔法浪涌：浮空术',
    desc: '狂野魔法浪涌：对自身施展浮空术，垂直上升至多 4m 并悬浮至持续时间结束（1 回合）；可悬浮至多 250kg；可每回合改变高度至多 4m；法术终止时若仍在空中则缓缓飘落（2m/s）。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('浮空术', { lossOnTurn: 1, tags: ['状态'] })],
    cast: `
setElevation(caster, 4)
status(caster, "浮空术", 1)
hint("狂野魔法浪涌：浮空术：对自身施展浮空术，垂直上升至多 4m（已设为 4m 高度）并悬浮 1 回合；可移动时以 1 倍速度消耗改变高度至多 4m；法术终止时若仍在空中则缓缓飘落（2m/s）；可悬浮总重至多 250kg。")
`
  }),
  extra({
    id: 'official.class.kuang-ye-mo-fa-lang-yong-huo-qiu-shu',
    name: '狂野魔法浪涌：火球术',
    desc: '狂野魔法浪涌：以自身为爆发中心施放火球术（环位 = 最大环位且至少 3 环），半径 4m 内每个生物敏捷豁免失败受 130 威力火特殊伤害（每比 3 环高 1 环 +10），成功伤害修正 -2。',
    ring: null,
    power: 130,
    elemType: '火',
    psType: '特殊',
    target: { mode: 'self' },
    cast: `
const r = Math.max(3, Number(maxRing()) || 3)
const p = 130 + (r - 3) * 10
for (const t of allCreatures()) {
  if (distance(caster, t) <= 4) {
    const sv = save(t, "敏捷")
    damage(t, p, { type: "火", def: "特防", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })
    hint("狂野魔法浪涌：火球术（" + r + " 环，威力 " + p + "）：" + t.name + " 敏捷豁免" + (sv.ok ? "成功 → 伤害修正 -2，受到 " + p + " 威力伤害减半结算" : "失败 → 受到 " + p + " 威力火特殊伤害") + "。")
  }
}
hint("狂野魔法浪涌：火球术：以自身为爆发中心，半径 4m 内所有生物进行敏捷豁免（含你自身）；环位 = 最大环位 " + r + "（至少 3 环），每比 3 环高 1 环威力 +10；当前威力 " + p + " 火特殊伤害，成功伤害修正 -2；会点燃区域内未被着装或携带的可燃物件。")
`
  }),
  extra({
    id: 'official.class.kuang-ye-mo-fa-lang-yong-fei-xing-shu',
    name: '狂野魔法浪涌：飞行术',
    desc: '狂野魔法浪涌：对 12m 内随机一个生物施展飞行术，目标在 1 回合内可以 0.5 倍移动力消耗飞行（最多离地 3m，视作高空生物），法术终止时若仍在空中则坠落。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('飞行术', { lossOnTurn: 1, tags: ['状态'] })],
    cast: `
const pool = []
for (const c of allCreatures()) {
  if (c.code !== caster.code && distance(caster, c) <= 12) pool[pool.length] = c
}
const t = pick(pool)
if (t) {
  status(t, "飞行术", 1)
  const extraMov = Math.floor(Number(t.maxMov()) || 0)
  resource(t, "mov", extraMov)
  hint("狂野魔法浪涌：飞行术：12m 内随机选中 " + t.name + " → 获得飞行能力（0.5 倍移动力消耗飞行，最多离地 3m，视作高空生物），持续 1 回合；法术终止时若仍在空中则随即坠落（已补充 " + extraMov + " 移动力近似 0.5 倍消耗）。")
} else {
  hint("狂野魔法浪涌：飞行术：12m 内没有可指定的其他生物。")
}
`
  }),
  extra({
    id: 'official.class.kuang-ye-mo-fa-lang-yong-an-shi',
    name: '狂野魔法浪涌：黯蚀',
    desc: '狂野魔法浪涌：距离你 6m 内所有生物受到 10 威力黯蚀特殊状态伤害；你恢复等于伤害总和的 HP。',
    ring: null,
    target: { mode: 'self' },
    aim: { shape: 'circle', range: 6, side: 'any', centered: true },
    cast: `
let total = 0
for (const t of allCreatures()) {
  if (distance(caster, t) <= 6) {
    const before = Number(t.hp) || 0
    statusDamage(t, 10, { type: "黯蚀" })
    const after = Number(t.hp) || 0
    total += Math.max(0, before - after)
    hint("狂野魔法浪涌：黯蚀：" + t.name + " 受到 10 威力黯蚀特殊状态伤害。")
  }
}
heal(caster, total, { type: "无属性" })
hint("狂野魔法浪涌：黯蚀：6m 内所有生物结算完毕，伤害总和 " + total + "；你恢复 " + total + " 点 HP。")
`
  }),
  extra({
    id: 'official.class.chao-mo-fa-sheng-jie-fa-shu',
    name: '超魔法：升阶法术',
    desc: '术士动作：使用等于法术环阶一半（向上取整；戏法 1 点）的术法点，使被该法术影响的所有目标进行对抗该法术的所有豁免时具有劣势。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '环位', label: '法术环位（0 = 戏法）', type: 'number', default: 0 }],
    cast: `
const r = Math.max(0, Math.floor(Number(环位) || 0))
const cost = r === 0 ? 1 : Math.ceil(r / 2)
hint("超魔法：升阶法术：消耗 " + cost + " 点术法点（" + (r === 0 ? "戏法按 1 点" : r + " 环的一半向上取整") + "）→ 被该法术影响的所有目标进行对抗该法术的所有豁免时具有劣势。")
`
  }),
  extra({
    id: 'official.class.chao-mo-fa-luan-sheng-fa-shu',
    name: '超魔法：孪生法术',
    desc: '术士动作：施展以一个或多个生物为目标且施法距离并非自身的法术时，使用等于法术环阶的术法点（戏法 1 点），并在施法距离内再指定一个目标。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '环位', label: '法术环位（0 = 戏法）', type: 'number', default: 1 }],
    cast: `
const r = Math.max(0, Math.floor(Number(环位) || 0))
const cost = r === 0 ? 1 : r
hint("超魔法：孪生法术：消耗 " + cost + " 点术法点（" + (r === 0 ? "戏法按 1 点" : "等于法术环阶") + "），在施法距离内额外指定另一个目标（要求该法术以一个或多个生物为目标且施法距离非自身）。")
`
  }),
  extra({
    id: 'official.class.chao-mo-fa-yan-xiao-fa-shu',
    name: '超魔法：延效法术',
    desc: '术士动作（1 术法点）：若法术会施加有时间限制的效果，可使其时间限制翻倍，但最多延长到 1 天（如 10 回合→20 回合；持续到短休→持续到长休；持续到长休仍为持续到长休）。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '原持续回合', label: '原效果持续回合数（0 表示不换算，仅提示规则）', type: 'number', default: 0 }],
    cast: `
const base = Math.max(0, Math.floor(Number(原持续回合) || 0))
const doubled = Math.min(1440, base * 2)
if (base > 0) hint("超魔法：延效法术：消耗 1 术法点 → 时间限制翻倍（" + base + " 回合 → " + doubled + " 回合；最多延长到 1 天 = 1440 回合；「持续到短休」翻倍为「持续到长休」，「持续到长休」仍为「持续到长休」）。")
else hint("超魔法：延效法术：消耗 1 术法点 → 该法术施加的有时间限制效果时间限制翻倍（最多延长到 1 天；持续到短休→持续到长休；持续到长休仍不变）。")
`
  }),
  extra({
    id: 'official.class.chao-mo-fa-shun-fa-fa-shu',
    name: '超魔法：瞬发法术',
    desc: '术士动作：使用等于法术环阶一半（向上取整；戏法按 1 点）的术法点，使本来需要 1 个动作施放的法术改为只用 1 个附赠动作施放。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '环位', label: '法术环位（0 = 戏法）', type: 'number', default: 0 }],
    cast: `
const r = Math.max(0, Math.floor(Number(环位) || 0))
const cost = r === 0 ? 1 : Math.ceil(r / 2)
hint("超魔法：瞬发法术：消耗 " + cost + " 点术法点（" + (r === 0 ? "戏法按 1 点" : "环阶一半向上取整") + "）→ 该法术改为只用 1 个附赠动作施放（原本需要 1 个动作）。")
`
  }),
  extra({
    id: 'official.class.chao-mo-fa-jing-miao-fa-shu',
    name: '超魔法：精妙法术',
    desc: '术士动作（环阶 -2 的术法点，戏法与 1/2 环按 1 点）：该法术本次不需要言语（V）与姿势（S）成分，也无需消耗 PP，且期间若有攻击掷骰所有攻击原始掷骰至少为 5；以声音为载体起效的法术仍不能避免该部分 V 成分。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '环位', label: '法术环位（0 = 戏法）', type: 'number', default: 1 }],
    cast: `
const r = Math.max(0, Math.floor(Number(环位) || 0))
const cost = Math.max(1, r - 2)
nextAttackMod(caster, { naturalFloor: 5, uses: 99, tags: ["精妙法术"] })
hint("超魔法：精妙法术：消耗 " + cost + " 点术法点（环阶 -2，最低 1 点）→ 本次法术无需 V/S 成分且无需消耗 PP；期间若有攻击掷骰，所有攻击原始掷骰至少为 5（已注入下一次攻击）；若法术以声音为载体起效，仍不能避免该部分 V 成分。")
`
  }),
  extra({
    id: 'official.class.chao-mo-fa-jin-shen-fa-shu',
    name: '超魔法：谨慎法术',
    desc: '术士动作（1 术法点）：使该法术无视你选择的任意个目标（如队友），这些目标不会受到该法术影响与伤害。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '规避目标', label: '被法术无视的目标名称（描述）', type: 'string', default: '' }],
    cast: `hint("超魔法：谨慎法术：消耗 1 术法点 → 该法术无视你选择的任意个目标（" + String(规避目标 || "所选目标") + "）：这些目标不会成为法术目标，也不会受到其影响与伤害（请手动从范围效果中排除）。") `
  }),
  extra({
    id: 'official.class.chao-mo-fa-yuan-cheng-fa-shu',
    name: '超魔法：远程法术',
    desc: '术士动作（1 术法点）：使该法术射程增加 50% 远，并且至少变为 6m 远（包括近战法术）。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '原射程', label: '法术原射程（米）', type: 'number', default: 6 }],
    cast: `
const base = Math.max(0, Number(原射程) || 0)
const range = Math.max(6, Math.floor(base * 1.5))
hint("超魔法：远程法术：消耗 1 术法点 → 该法术射程增加 50% 且至少 6m（原 " + base + "m → " + range + "m；含近战法术）。")
`
  }),
  extra({
    id: 'official.class.feng-bao-zhi-xin',
    name: '风暴之心',
    desc: '风暴术法动作：每当你开始施展 1 环或以上、属性为你的风暴属性的法术时，距离你 3m 内由你选择的所有可见生物受到 60 威力你的风暴属性特殊伤害（风暴属性，施法属性）；110 级起 80 威力。',
    ring: null,
    power: 60,
    elemType: '无属性',
    psType: '特殊',
    target: { mode: 'manual' },
    params: [
      { key: '风暴属性', label: '你的风暴属性', type: 'string', default: '无属性' },
      { key: '等级', label: '角色等级（110 级起 80 威力）', type: 'number', default: 1 }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 110 ? 80 : 60
if (targets.length === 0) hint("风暴之心：请选择距离你 3m 内由你选择的所有可见生物。")
for (const t of targets) {
  damage(t, p, { type: String(风暴属性), def: "特防", attack: "特攻", mod: "魅力", noAttackRoll: true, upcastBonus: false })
  hint("风暴之心：开始施展 1 环以上风暴属性法术 → 爆发，" + t.name + " 受到 " + p + " 威力" + String(风暴属性) + "特殊伤害（施法属性）。")
}
`
  }),
  extra({
    id: 'official.class.feng-bao-dao-xiang-zhao-lei-shu',
    name: '风暴导向：召雷术',
    desc: '风暴导向（3 环，电属性，1 动作，90PP，24m，专注 10 分钟，每短休 1 次，V/S）：在可见高空生成高 2m 半径 12m 柱状雷云；指定雷云下一可见点，1.5m 内生物敏捷豁免失败受 130 威力电特殊伤害（成功 -2）；每回合可用动作（不耗 PP）再次发射闪电（受威胁时劣势）；室外且下雨≥10 层可操控暴雨云且伤害修正 +1；每升 1 环 +10 威力。',
    ring: 3,
    power: 130,
    elemType: '电',
    psType: '特殊',
    costPP: 90,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'manual' },
    params: [
      { key: '环位', label: '施放环位（3 环起，每环 +10 威力）', type: 'number', default: 3 },
      { key: '天气下雨', label: '室外且下雨 ≥10 层（操控暴雨云，伤害修正 +1）', type: 'bool', default: false },
      { key: '受威胁', label: '发射闪电时你受威胁（攻击劣势）', type: 'bool', default: false }
    ],
    cast: `
concentrate(caster)
const r = Math.max(3, Math.floor(Number(环位) || 3))
const p = 130 + (r - 3) * 10
const mod = 天气下雨 ? 1 : 0
if (targets.length === 0) hint("风暴导向：召雷术：请选择雷击点 1.5m 范围内的目标（威力 " + p + "）。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  damage(t, p, { type: "电", def: "特防", noAttackRoll: true, modifier: (sv.ok ? -2 : 0) + mod, upcastBonus: false })
  hint("风暴导向：召雷术（" + r + " 环，威力 " + p + "）：" + t.name + " 敏捷豁免" + (sv.ok ? "成功 → 伤害修正 -2" : "失败 → 受到 " + p + " 威力电特殊伤害") + (天气下雨 ? "；操控暴雨云伤害修正 +1" : "") + (受威胁 ? "；发射时受威胁 → 攻击劣势" : "") + "。")
}
hint("风暴导向：召雷术：在可见高空生成高 2m、半径 12m 柱状雷云（专注 10 分钟）；每回合可用动作（不耗 PP）再次向同一点或另一点发射闪电；若无法看到空中雷云位置则法术失败。")
`
  }),
  extra({
    id: 'official.class.feng-bao-dao-xiang-zao-shui-shu-ku-shui-shu',
    name: '风暴导向：造水术/枯水术',
    desc: '风暴导向（1 环，水属性，1 动作，30PP，6m，每短休 1 次，V/S）：造水可在开口容器造 40 升清水或以降雨在 3m 半径区域降水、浇灭未遮盖火苗并使物体获 3 层潮湿；枯水则使容器 40 升水枯竭或使 3m 半径 1m 高柱状区域水/雾消失并使物体获 3 层干燥；每升 1 环额外 40 升或半径 +1m 且层数 +1。',
    ring: 1,
    elemType: '水',
    psType: '特殊',
    costPP: 30,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'manual' },
    params: [
      { key: '环位', label: '施放环位（1 环起）', type: 'number', default: 1 },
      { key: '模式', label: '造水-容器 / 造水-降雨 / 枯水-容器 / 枯水-区域', type: 'string', default: '造水-降雨' }
    ],
    cast: `
const r = Math.max(1, Math.floor(Number(环位) || 1))
const up = r - 1
const liters = 40 * (1 + up)
const rad = 3 + up
const lay = 3 + up
const mode = String(模式)
if (mode === "造水-容器") {
  hint("风暴导向：造水术：在 6m 内一个打开的容器里创造 " + liters + " 升干净的水（" + r + " 环）。")
} else if (mode === "枯水-容器") {
  hint("风暴导向：枯水术：使 6m 内一个打开的容器里的 " + liters + " 升水分枯竭不见（" + r + " 环）。")
} else if (mode === "枯水-区域") {
  if (targets.length === 0) hint("风暴导向：枯水术：请选择 6m 内半径 " + rad + "m、高 1m 柱状区域内的物体/生物。")
  for (const t of targets) {
    status(t, "干燥", lay)
    hint("风暴导向：枯水术：" + t.name + " 所在区域水面/浓雾消失，获得 " + lay + " 层干燥（区域半径 " + rad + "m）。")
  }
} else {
  if (targets.length === 0) hint("风暴导向：造水术：请选择 6m 内半径 " + rad + "m 区域内的物体/生物。")
  for (const t of targets) {
    status(t, "潮湿", lay)
    hint("风暴导向：造水术：" + t.name + " 所在区域降雨（浇灭未遮盖火苗），获得 " + lay + " 层潮湿（区域半径 " + rad + "m）。")
  }
}
`
  }),
  extra({
    id: 'official.class.feng-bao-dao-xiang-zao-feng-shu',
    name: '风暴导向：造风术',
    desc: '风暴导向（2 环，飞行属性，1 动作，60PP，自身 3m 宽 12m 远，专注 1 分钟，每短休 1 次，V/S）：吹出线状强风（8 级 62 km/h）；区域内开始回合的生物力量豁免失败沿风向被推开 3m；逆风移动多花 1 倍移动力；可吹散毒气雾气、吹熄无保护火焰（有保护火焰 50% 熄灭）；每回合可用 1 附赠动作改变风向或再次吹出强风。',
    ring: 2,
    elemType: '飞行',
    psType: '特殊',
    costPP: 60,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
concentrate(caster)
zone.create({ name: "造风术", radius: 3, center: { x: caster.x, y: caster.y }, rounds: 10, maxPerOwner: 1 })
hint("风暴导向：造风术：3m 宽 12m 远线状强风（8 级，62 km/h）从你吹向你指定方向，持续专注 1 分钟；区域内开始回合的生物力量豁免失败沿风向被推开 3m（已挂在区域回合开始处理器）；逆风移动多花 1 倍移动力；吹散毒气雾气、吹熄无保护火焰（有保护火焰 50% 熄灭）；每回合可用 1 附赠动作改变风向或再次吹出强风。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.code !== caster.code && zone.inZone(target, "造风术")) {
  if (!save(target, "力量").ok) {
    push(target, 3)
    hint("风暴导向：造风术：" + target.name + " 力量豁免失败 → 沿风向被推开 3m。")
  }
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) zone.remove("造风术", { caster: caster.code })
`
      }
    ]
  }),
  extra({
    id: 'official.class.feng-bao-dao-xiang-xue-yu-bao',
    name: '风暴导向：雪雨暴',
    desc: '风暴导向（3 环，冰属性，1 动作，90PP，12m，专注 1 分钟，每短休 1 次，V/S）：以 12m 内一点为中心半径 6m 高 4m 区域降下冻雨冰雹：获得 5 层下雨与 5 层冰雹（冰雹伤害触发专注豁免 DC 从该法术 DC 起算）；重度遮蔽并浇熄明火；地面变困难地形；生物回合内首次进入或在区域内开始回合须敏捷豁免，失败倒地；专注结束后天气停止。',
    ring: 3,
    elemType: '冰',
    psType: '特殊',
    costPP: 90,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
concentrate(caster)
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? { x: targets[0].x, y: targets[0].y } : { x: caster.x, y: caster.y }
zone.create({ name: "雪雨暴", radius: 6, center: centerPt, rounds: 10, maxPerOwner: 1 })
for (const t of targets) {
  if (!save(t, "敏捷").ok) status(t, "倒地", 1)
}
hint("风暴导向：雪雨暴：12m 内一点为中心、半径 6m 高 4m 区域获得 5 层下雨与 5 层冰雹（冰雹触发专注豁免 DC 从该法术 DC 起算），重度遮蔽、浇熄明火、地面困难地形；回合内首次进入或在区域内开始回合须敏捷豁免失败倒地；专注结束天气立刻停止。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.code !== caster.code && zone.inZone(target, "雪雨暴")) {
  if (!save(target, "敏捷").ok) {
    status(target, "倒地", 1)
    hint("风暴导向：雪雨暴：" + target.name + " 在区域内开始回合 → 敏捷豁免失败，失足倒地。")
  }
}
`
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) zone.remove("雪雨暴", { caster: caster.code })
`
      }
    ]
  }),
  extra({
    id: 'official.class.feng-bao-dao-xiang-lei-ming-bo',
    name: '风暴导向：雷鸣波',
    desc: '风暴导向（1 环，力场属性，1 动作，30PP，自身面前 3m 宽 3m 远，每短休 1 次，V/S）：前方范围内每个生物力量豁免失败受 90 威力力场特殊伤害并被推离 2m（成功 -2 不推离）；未固定的物件被自动推离 2m；60m 内可听见巨响；每升 1 环 +10 威力。',
    ring: 1,
    power: 90,
    elemType: '力场',
    psType: '特殊',
    costPP: 30,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'manual' },
    params: [{ key: '环位', label: '施放环位（1 环起，每环 +10 威力）', type: 'number', default: 1 }],
    cast: `
const r = Math.max(1, Math.floor(Number(环位) || 1))
const p = 90 + (r - 1) * 10
if (targets.length === 0) hint("风暴导向：雷鸣波：请选择面前 3m 宽 3m 远范围内的生物（威力 " + p + "）。")
for (const t of targets) {
  const sv = save(t, "力量")
  damage(t, p, { type: "力场", def: "特防", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })
  if (!sv.ok) push(t, 2)
  hint("风暴导向：雷鸣波（" + r + " 环，威力 " + p + "）：" + t.name + " 力量豁免" + (sv.ok ? "成功 → 伤害修正 -2，不被推离" : "失败 → 受到 " + p + " 威力力场特殊伤害并被推离 2m") + "；未固定物件被推离 2m，60m 内可听见巨响。")
}
`
  })
]
