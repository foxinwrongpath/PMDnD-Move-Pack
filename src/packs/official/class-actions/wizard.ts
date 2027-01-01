/** PMDnD 官方包 · 法师 & 奥术传承（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra } from '../extras-kit'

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
  })
]
