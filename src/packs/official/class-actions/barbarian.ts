/** PMDnD 官方包 · 狂战士 & 原初道途（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

export const BARBARIAN_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.zhuan-xin-chi-zhi',
    name: '专心炽志',
    desc: '狂热者动作（每次狂暴 1 次，服用神果可恢复，最多储存 1 次）：某次豁免失败时可重掷该检定并获得等于力量调整值的加值，必须采用重掷结果。',
    ring: null,
    metaExtra: { maxCharge: 1 },
    target: { mode: 'self' },
    params: [{ key: '豁免属性', label: '本次豁免所用属性', type: 'string', default: '体质' }],
    cast: `
const first = save(caster, 豁免属性)
if (first.ok) {
  hint("专心炽志：" + 豁免属性 + "豁免原本成功（" + first.total + "），无需重掷。")
} else {
  const bonus = Number(caster.mod("力量")) || 0
  const second = save(caster, 豁免属性)
  hint("专心炽志：原豁免失败（" + first.total + "）→ 重掷结果 " + second.total + " + 力量调整值 " + bonus + " = " + (second.total + bonus) + "；请与 DC 比较并采用重掷结果（每次狂暴 1 次；服用神果可恢复，最多储存 1 次）。")
}
`
  }),
  extra({
    id: 'official.class.wei-li-tui-dong',
    name: '伟力推动',
    desc: '巨人动作（1 附赠动作，触及）：在巨人狂暴期间，选择触及内不超过中型体型的生物，力量豁免（力量 DC）失败则无视体重对其使用范围 6m 的投掷。',
    ring: null,
    target: { mode: 'self' },
    cast: `
if (targets.length === 0) hint("伟力推动：请选择触及范围内不超过中型体型的 1 个生物。")
for (const t of targets) {
  if (!save(t, "力量").ok) {
    hint("伟力推动：需在巨人狂暴期间；" + t.name + " 力量豁免失败 → 可无视体重对其使用范围 6m 的投掷（请手动结算投掷落点与伤害）。")
  } else {
    hint("伟力推动：" + t.name + " 力量豁免成功，未被投掷。")
  }
}
`
  }),
  extra({
    id: 'official.class.yuan-su-zhan-ren',
    name: '元素战刃',
    desc: '巨人动作：在巨人狂暴期间，你的武器攻击（包括可发动的招式与法术）每个攻击掷骰额外造成 30 威力特殊伤害（物攻，武器攻击加值），属性在岩石/冰/钢/电/龙/一般中自选，属性一致加成与伤害属性相同。',
    ring: null,
    power: 30,
    elemType: '无属性',
    psType: '特殊',
    params: [{ key: '属性', label: '岩石 / 冰 / 钢 / 电 / 龙 / 一般', type: 'string', default: '岩石' }],
    cast: `hint("元素战刃：巨人狂暴期间，你的武器攻击（含可发动的招式与法术）每个攻击掷骰额外造成 30 威力" + 属性 + "属性特殊伤害（物攻，武器攻击加值；属性一致加成与伤害属性相同；每次可选属性；请手动为每次攻击追加）。")`
  }),
  extra({
    id: 'official.class.jian-ren-kuang-bao',
    name: '坚韧狂暴',
    desc: '狂战士动作（每短休 1 次）：一个攻击掷骰使你的 HP 降至 0 或以下且未即时死亡时，可将 HP 回到 1 而不是被击倒。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("坚韧狂暴：当一个攻击掷骰使你的 HP 降到不高于 0 且未即时死亡时，可让 HP 回到 1 而不是被击倒（每短休 1 次；濒死时会自动设置 HP 下限）。")`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.code === caster.code) {
  const curHp = Number(target.hp) || 0
  const dmg = Number(amount) || 0
  const maxHp = Number(target.maxHP) || 0
  if (curHp - dmg <= 0 && dmg < curHp + maxHp) {
    hpFloor(1)
    hint("坚韧狂暴：本次伤害将使你的 HP 降至 0 或以下 → 已设定 HP 下限为 1（请确认并消耗 1 次次数，每短休 1 次；即时死亡不适用）。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.wei-she-zhi-zi',
    name: '威慑之姿',
    desc: '无畏斗士动作（1 动作，自身，3 回合）：6m 内能看见或听见你的敌方感知豁免（力量/魅力 DC 自选）失败陷入 3 回合威慑之姿（对你攻击劣势；3m 内豁免劣势；触及内豁免额外 -1 劣势；离开视线/12m 或每回合开始成功豁免则结束；你攻击其暴击阈值 -2）。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('威慑之姿', { lossOnTurn: 1, onAttackMdf: -2, tags: ['负面'] })],
    cast: `
hint("威慑之姿：自身周围 6m 内能看见你或听见你声音的敌方目标（请选中目标）。")
for (const t of targets) {
  if (isAlly(caster, t)) continue
  const svOpts = {}
  if (distance(caster, t) <= 3) svOpts.dis = 1
  if (distance(caster, t) <= 1.5) svOpts.dis = 2
  if (!save(t, "感知", svOpts).ok) {
    status(t, "威慑之姿", 3)
    hint("威慑之姿：" + t.name + " 感知豁免失败 → 陷入 3 回合威慑之姿（对其攻击具有劣势、3m 内豁免劣势、触及内额外 -1 劣势；你攻击其暴击阈值 -2；回合开始可再豁免，离开视线或 12m 外提前结束）。")
  } else {
    hint("威慑之姿：" + t.name + " 感知豁免成功，不受影响。")
  }
}
`
  })
]
