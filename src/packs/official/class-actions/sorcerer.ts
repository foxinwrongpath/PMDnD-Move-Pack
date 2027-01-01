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
  })
]
