/** PMDnD 官方包 · 牧师/神圣领域 & 圣武士/神圣誓言（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra } from '../extras-kit'

export const CLERIC_PALADIN_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.sheng-liao',
    name: '圣疗',
    desc: '圣武士动作（1 动作，每长休 3 次）：消耗 1 充能触碰自身或触及内生物进行 100 威力治疗（光耀，魅力；40/70/100 级 125/150/175）；可额外消耗充能每点治疗修正 +1；或以 1 充能产生次级复原术效应（70 级起 3 充能高等复原术）。',
    ring: null,
    power: 100,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    params: [
      { key: '模式', label: '治疗 / 次级复原 / 高等复原', type: 'string', default: '治疗' },
      { key: '等级', label: '角色等级（40/70/100 提升威力）', type: 'number', default: 1 },
      { key: '额外充能', label: '治疗时额外消耗的圣疗充能数', type: 'number', default: 0 }
    ],
    cast: `
const lv = Number(等级) || 0
if (targets.length === 0) hint("圣疗：请选择自身或触及范围内的目标。")
for (const t of targets) {
  if (String(模式) === "次级复原" || String(模式) === "高等复原") {
    if (String(模式) === "高等复原" && lv < 70) {
      hint("圣疗：70 级起才可用 3 充能产生高等复原术效应。")
    } else {
      const tier = String(模式) === "高等复原" ? "高等" : "次级"
      const n = restore(t, tier)
      hint("圣疗（" + tier + "复原）：消耗 1 动作与" + (tier === "高等" ? " 3 " : " 1 ") + "充能，对 " + t.name + " 产生" + tier + "复原术效应（已移除 " + n + " 项；其余请 DM 手动）。")
    }
  } else {
    const p = lv >= 100 ? 175 : lv >= 70 ? 150 : lv >= 40 ? 125 : 100
    const extra = Math.max(0, Math.floor(Number(额外充能) || 0))
    heal(t, p, { power: true, modifier: extra })
    hint("圣疗（治疗）：消耗 1 动作、1 充能（额外 " + extra + " 充能），" + t.name + " 回复 " + p + " 威力治疗（光耀，魅力；修正 +" + extra + "）。")
  }
}
`
  })
]
