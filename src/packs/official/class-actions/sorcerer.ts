/** PMDnD 官方包 · 术士 & 术法起源（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra } from '../extras-kit'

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
  })
]
