/** PMDnD 官方包 · 宗派 / 教练 / 农艺师 / 通用及其他（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

export const MISC_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.ren-jian-he-yi',
    name: '人剑合一',
    desc: '兵圣宗动作（消耗 1 气）：本回合兵圣武器普通攻击获得无视钝击/挥砍/穿刺抗性、攻击距离翻倍、命中力量豁免失败沿连线击退或牵引至多 2m，并激活真气驻拳。',
    ring: null,
    cast: `hint("人剑合一：消耗 1 点气，使你本回合的兵圣武器普通攻击获得：①无视目标的钝击/挥砍/穿刺抗性（可作用于视为武器普通攻击的招式）；②攻击距离翻倍（近战武器保持不受威胁，远程武器仍受威胁；不作用于视为武器普通攻击的招式）；③命中且目标力量豁免失败时，沿你与目标的方向击退或牵引至多 2m（不作用于视为武器普通攻击的招式）；④激活职业特性真气驻拳。请 DM 手动应用上述效果。")`
  }),
  extra({
    id: 'official.class.jie-li-da-li',
    name: '借力打力',
    desc: '醉拳宗动作（1 反应，消耗 1 点气，触及）：被单体近战攻击时，若触及内有其他可见生物，以力量或敏捷对抗攻击掷骰最终值；成功则让攻击改打在触及内另一可见生物（攻击者除外）上。',
    ring: null,
    params: [
      { key: '对抗属性', label: '力量 / 敏捷', type: 'string', default: '力量' },
      { key: '攻击掷骰总值', label: '本次攻击掷骰的最终数值', type: 'number', default: 10 }
    ],
    cast: `
const mine = check(caster, 对抗属性)
const atkTotal = Math.max(0, Number(攻击掷骰总值) || 0)
if (mine.total >= atkTotal) {
  if (targets.length === 0) hint("借力打力：对抗成功（" + mine.total + " ≥ " + atkTotal + "），请选择触及范围内可被改打的目标。")
  for (const t of targets) {
    hint("借力打力：以「" + 对抗属性 + "」对抗成功（" + mine.total + " ≥ " + atkTotal + "）→ 本次单体近战攻击改为打在 " + t.name + " 上（请手动转移伤害；消耗 1 反应与 1 点气）。")
  }
} else {
  hint("借力打力：以「" + 对抗属性 + "」对抗失败（" + mine.total + " < " + atkTotal + "），攻击仍打向你。")
}
`
  }),
  extra({
    id: 'official.class.yuan-su-you-ti',
    name: '元素佑体',
    desc: '万法宗动作（1 附赠动作，消耗 5 气，自身）：将属性改为指定的一种属性组合（1–2 种不同属性），持续 1 分钟；仅影响属性一致加成与抗性。',
    ring: null,
    costPP: 0,
    target: { mode: 'self' },
    params: [
      { key: '属性1', label: '第一种属性', type: 'string', default: '一般' },
      { key: '属性2', label: '第二种属性（可空，不能相同）', type: 'string', default: '' }
    ],
    statuses: [st('元素佑体', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
const a = String(属性1 || "一般")
const b = String(属性2 || "")
if (b && b === a) {
  hint("元素佑体：两种属性不能相同，请修改属性2。")
} else if (b) {
  setType(caster, [a, b])
  status(caster, "元素佑体", 10)
  hint("元素佑体：属性组合变为「" + a + "/" + b + "」，持续 1 分钟（仅影响属性一致加成与抗性）。")
} else {
  setType(caster, a)
  status(caster, "元素佑体", 10)
  hint("元素佑体：属性变为「" + a + "」，持续 1 分钟（仅影响属性一致加成与抗性）。")
}
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-bing-dong-quan',
    name: '元素凝身：冰冻拳',
    desc: '1 环万法宗动作（1 动作，PP 30，触及，1 气）：徒手近战普通攻击，造成 85 威力冰属性物理钝击伤害；目标体质豁免失败获得 2 层冻伤。',
    ring: 1,
    power: 85,
    elemType: '冰',
    psType: '物理',
    costPP: 30,
    cast: `
for (const t of targets) {
  const r = damage(t, 85, { type: "冰", aspect: "钝击", upcastBonus: false })
  if (r.hit && !save(t, "体质").ok) status(t, "冻伤", 2)
}
hint("元素凝身：冰冻拳：本招式视为一次徒手近战普通攻击；伤害性相可能随你的拳头而改变，请按实际拳头调整。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-shuang-bei-feng-huan',
    name: '元素凝身：双倍奉还',
    desc: '3 环万法宗动作（1 反应，PP 90，1 气，自身）：即将受到物理伤害时进入「双倍奉还」状态（至多至下回合开始）；期间记录每次物理伤害；状态结束时立即进行一次近战徒手/武器普通攻击，首段额外威力 = floor(记录伤害 / 最大 HP×0.25%)；失能则移除且不触发。',
    ring: 3,
    costPP: 90,
    target: { mode: 'self' },
    vars: [{ key: '奉还伤害', label: '双倍奉还状态期间记录的物理伤害总量', scope: 'caster', initial: 0, lifetime: 'encounter' }],
    statuses: [st('双倍奉还', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
vars.奉还伤害 = 0
status(caster, "双倍奉还", 1)
hint("元素凝身：双倍奉还：进入状态（至多持续至你下回合开始；主动或被动结束时立即进行一次近战徒手或武器普通攻击）。期间每次受到物理伤害会被记录；状态结束时首段额外威力 = floor(记录伤害 / (最大 HP×0.25%))。陷入失能将移除状态且不触发。")
`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.code === caster.code && ctx.damageDef === "物防" && caster.hasStatus("双倍奉还")) {
  addVar(caster, "奉还伤害", Number(amount) || 0)
}
`
      },
      {
        on: 'onTurnStart',
        code: `
if (target.code === caster.code && caster.hasStatus("双倍奉还")) removeStatus(caster, "双倍奉还")
`
      },
      {
        on: 'onStatusApplied',
        code: `
if (target.code === caster.code && ctx.statusName === "失能" && caster.hasStatus("双倍奉还")) removeStatus(caster, "双倍奉还")
`
      },
      {
        on: 'onStatusExpire',
        code: `
if (target.code === caster.code && statusName === "双倍奉还") {
  const rec = Number(vars.奉还伤害) || 0
  const maxHp = Number(caster.maxHP) || 1
  const extra = Math.floor(rec / (maxHp * 0.0025))
  vars.奉还伤害 = 0
  if (!caster.hasStatus("失能")) {
    hint("双倍奉还：状态结束 → 立即进行一次近战徒手/武器普通攻击，首段额外威力 +" + extra + "（记录物理伤害 " + rec + "）；请手动结算该次攻击。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-sheng-jian',
    name: '元素凝身：圣剑',
    desc: '5 环万法宗动作（1 动作，PP 150，触及，1 气）：造成 165 威力格斗物理挥砍伤害，命中减值无效；HP 满或上次受伤前获「圣剑解封」，解封时攻击优势；可选剑气（3m 宽 6m 远，范围内敌人，伤害修正 -2）或剑阵（半径 2m，伤害修正 -1，受击目标对圣剑：普通攻击相克修正至少 +1 1 回合）。',
    ring: 5,
    power: 165,
    elemType: '格斗',
    psType: '物理',
    costPP: 150,
    params: [
      { key: '形态', label: '单体 / 剑气 / 剑阵（剑气剑阵需圣剑解封）', type: 'string', default: '单体' },
      { key: '强制解封', label: '视为处于圣剑解封状态', type: 'bool', default: false }
    ],
    statuses: [
      st('圣剑解封', { lossOnTurn: 1, tags: ['增益'] }),
      st('圣剑·剑阵', { lossOnTurn: 1, tags: ['负面'] })
    ],
    cast: `
if (强制解封 && !caster.hasStatus("圣剑解封")) status(caster, "圣剑解封", 1)
const unsealed = caster.hasStatus("圣剑解封")
const form = String(形态)
if (form === "剑气" && unsealed) {
  for (const t of targets) {
    if (isAlly(caster, t)) continue
    damage(t, 165, { type: "格斗", aspect: "挥砍", adv: 1, ignoreMissPenalty: true, modifier: -2, upcastBonus: false })
  }
  hint("圣剑·剑气：前方 3m 宽 6m 远范围内所有敌人（不含友方；不受受威胁影响；伤害修正 -2）。")
} else if (form === "剑阵" && unsealed) {
  for (const t of targets) {
    if (isAlly(caster, t)) continue
    damage(t, 165, { type: "格斗", aspect: "挥砍", adv: 1, ignoreMissPenalty: true, modifier: -1, upcastBonus: false })
    status(t, "圣剑·剑阵", 1)
  }
  hint("圣剑·剑阵：以自身为中心半径 2m 内所有敌人（不含友方；不受受威胁影响；伤害修正 -1）；受击目标 1 回合内受到圣剑：普通攻击时属性相克伤害修正至少 +1。")
} else {
  for (const t of targets) {
    damage(t, 165, { type: "格斗", aspect: "挥砍", adv: unsealed ? 1 : 0, ignoreMissPenalty: true, upcastBonus: false })
  }
  hint("元素凝身：圣剑：物理挥砍 165 威力，命中减值无效" + (unsealed ? "；圣剑解封状态下攻击具有优势。" : "；未处于圣剑解封状态（仅限下一回合可用 1 附赠动作不耗 PP 进入解封状态）。"))
}
`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && caster.hasStatus("圣剑解封")) removeStatus(caster, "圣剑解封")
`
      }
    ]
  })
]
