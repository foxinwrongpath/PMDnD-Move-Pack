/** PMDnD 官方包 · 牧师/神圣领域 & 圣武士/神圣誓言（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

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
  }),
  extra({
    id: 'official.class.ao-shu-hui-xiang-shen-sheng-ling-yu-zhi-shi-ling-yu',
    name: '奥术回想（神圣领域：知识领域）',
    desc: '知识领域动作（1 附赠动作，每长休 30 充能，每 10 级 +30）：消耗 1–180 点奥术回想充能，每消耗 1 点恢复 1 点 PP。',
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
    id: 'official.class.ao-fa-zhi-shu',
    name: '奥法之书',
    desc: '知识领域动作（1 动作）：从魔网获取任意三个不重复的牧师职业法术施法能力（环位不超过牧师最大施法环位且 ≤6），不占记忆位并视为始终准备；施放一次或 5 回合未释放后自动移除。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("奥法之书：使用 1 动作，获取魔网中任意 3 个不重复的牧师职业法术施法能力（环位 ≤ 牧师最大施法环位且 ≤6）；不占记忆位、始终准备；每个法术施放 1 次后或 5 回合未释放自动移除；重复选择仅重置 5 回合限时（请 DM 手动记录并授予临时招式）。")`
  }),
  extra({
    id: 'official.class.shou-yu-shan-guang',
    name: '守御闪光',
    desc: '光明领域动作（1 反应，每长休可使用 = 感知调整值至少 1 次）：6m 内可见生物向你发动攻击时，在其完成攻击前闪出光亮迫使该攻击获得劣势；60 级可保护 6m 内他人；100 级范围 12m。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    cast: `
const wis = Math.max(1, Number(caster.mod("感知")) || 0)
hint("守御闪光：迫使向你（60 级起可保护 6m 内他人；100 级范围 12m）发动攻击的可见敌人本次攻击获得劣势（请消耗 1 反应；每长休可用次数 = 感知调整值，至少 1 次，当前 " + wis + " 次）。")
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-chong-neng-sheng-wu-shi',
    name: '引导神力充能（圣武士）',
    desc: '圣武士动作（每短休/长休 1 充能，不累加）：引导神力充能，效应使用魅力属性。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("引导神力充能（圣武士）：每短休或长休获得 1 点（未用不累加）；引导神力效应使用魅力属性。") `
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-chong-neng-mu-shi',
    name: '引导神力充能（牧师）',
    desc: '牧师动作（每长休与短休 1 充能，不累加；60 级起 2 点）：引导神力充能。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("引导神力充能（牧师）：每长休与短休获得 1 点（60 级起 2 点；未用不累加）。") `
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-chou-di-shi-yan',
    name: '引导神力：仇敌誓言',
    desc: '复仇之誓动作（1 附赠动作，1 引导神力充能，12m，1 分钟）：目标获得 10 回合仇敌誓言；你对其攻击优势，且其攻击/效果使你进行的豁免具有优势；目标 HP 归 0/昏迷时可附赠转移给另一可见生物。',
    ring: null,
    statuses: [st('引导神力：仇敌誓言', { lossOnTurn: 1, underAttackMdf: 2, tags: ['状态'] })],
    cast: `
if (targets.length === 0) hint("引导神力：仇敌誓言：请选择 12m 内可见的 1 个生物。")
for (const t of targets) {
  status(t, "引导神力：仇敌誓言", 10)
  hint("引导神力：仇敌誓言：" + t.name + " 获得 10 回合状态 → 你对其攻击获得优势（状态已近似受击 +2），其使你进行的豁免你具有优势（请手动应用；目标 HP 归 0 或昏迷时可免费附赠转移给另一 12m 内可见生物）。")
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-zhao-huan-fen-shen',
    name: '引导神力：召唤分身',
    desc: '诡术领域动作（1 动作，1 引导神力充能，6m，专注 1 分钟）：在 6m 内可见位置创造完美自身幻象分身 10 回合：可从幻象位置施法；敌人在幻象 3m 内夹击时攻击优势；受非范围指向攻击时攻击方每 d20 需 ≥11 否则击中幻象；不与镜影术叠加。',
    ring: null,
    statuses: [st('引导神力·召唤分身', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
concentrate(caster)
status(caster, "引导神力·召唤分身", 1)
hint("引导神力：召唤分身：专注至多 10 回合；在 6m 内可见位置创造你的幻象分身（移动 6m，需你可见且距你 ≤24m）；可从幻象位置施法（你与幻象均需能对目标生效）；敌我双方距幻象均 ≤3m 且敌人可见幻象时攻击具有优势；对你/队友的非范围指向攻击需攻击方 d20 ≥11 否则击中幻象；不与镜影术叠加；请手动处理位置与效果。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) removeStatus(caster, "引导神力·召唤分身")
`
      }
    ]
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-he-ping-shi-jie',
    name: '引导神力：和平使节',
    desc: '救赎之誓动作（1 附赠动作，1 引导神力充能，1 分钟）：进入和平使节状态；可附赠开关 3m 和平灵光：灵光内生物不能使用直接造成伤害的招式/动作（尝试需感知豁免魅力 DC，失败失去资源）；敌方回合开始下一次攻击劣势；友方受伤害修正 -0.5；亦可 1 动作 1 充能强化仪态：1 小时游说 +魅力调整值且 +1 优势。',
    ring: null,
    statuses: [st('引导神力·和平使节', { lossOnTurn: 1, tags: ['状态'] })],
    cast: `
status(caster, "引导神力·和平使节", 10)
hint("引导神力：和平使节：进入 1 分钟状态；可用 1 附赠动作开关自身 3m 和平灵光：灵光内所有生物不能使用直接造成伤害的招式/法术/动作（尝试需感知豁免魅力 DC，失败无法使出且不返还资源；你自身尝试则自动失败并关闭灵光）；敌方在灵光内开始回合下一次攻击劣势；友方在灵光内受所有伤害修正 -0.5。另可用 1 动作 +1 充能强化仪态 1 小时获得游说 +魅力调整值与 +1 优势。")
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-sheng-jie-wu-qi',
    name: '引导神力：圣洁武器',
    desc: '奉献之誓动作（1 附赠动作，1 引导神力充能，1 分钟）：所持握一把武器获得 10 回合圣洁武器：武器攻击掷骰加魅力调整值（至少 +1）并发出 3m 明亮/9m 微光光照；不再持握/携带或昏迷时结束。',
    ring: null,
    cast: `
const bonus = Math.max(1, Number(caster.mod("魅力")) || 0)
nextAttackMod(caster, { naturalBonus: bonus, uses: 99 })
hint("引导神力：圣洁武器：所持握武器获得 10 回合圣洁武器：武器攻击掷骰 +" + bonus + "（魅力调整值至少 +1，已注入后续攻击），发出 3m 明亮/9m 微光光照；不再持握携带或昏迷时结束。")
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-dao-yin-da-ji',
    name: '引导神力：导引打击',
    desc: '战争领域动作（1 引导神力充能）：本次攻击第一个攻击掷骰 +10；60 级起可用 1 反应与 1 充能使 6m 内生物的攻击掷骰 +10。',
    ring: null,
    cast: `
if (targets.length === 0) {
  nextAttackMod(caster, { naturalBonus: 10, uses: 1 })
  hint("引导神力：导引打击：你本次攻击的第一个攻击掷骰 +10（已注入下一次攻击；消耗 1 引导神力充能）。")
} else {
  for (const t of targets) {
    nextAttackMod(t, { naturalBonus: 10, uses: 1 })
    hint("引导神力：导引打击（60 级）：消耗 1 反应与 1 充能，使 " + t.name + " 本次攻击的第一个攻击掷骰 +10（已注入下一次攻击）。")
  }
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-you-ying-dou-peng',
    name: '引导神力：幽影斗篷',
    desc: '诡术领域动作（1 动作，1 引导神力充能，自身，2 回合）：使你自身与 6m 内选定生物/物体进入 2 回合隐形；攻击或施法会提前解除。100 级起可用附赠动作。',
    ring: null,
    statuses: [st('引导神力·幽影斗篷', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "引导神力·幽影斗篷", 2)
for (const t of targets) {
  if (t.code === caster.code) continue
  if (distance(caster, t) <= 6) status(t, "引导神力·幽影斗篷", 2)
}
hint("引导神力：幽影斗篷：消耗 1 动作与 1 充能，使自身与 6m 内选定生物/物体进入 2 回合隐形（已附加状态；攻击或施法时请手动解除；100 级起可用附赠动作）。")
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-kong-bu-xian-xian',
    name: '引导神力：恐怖显现',
    desc: '破誓者动作（1 动作，1 引导神力充能，自身，1 分钟）：进入恐怖显现状态；期间可 1 动作使 6m 内选定可见敌人感知豁免（魅力 DC）失败则对其恐慌 1 回合；受影响者每回合开始可再豁免解除。',
    ring: null,
    target: { mode: 'manual' },
    cast: `
if (targets.length === 0) hint("引导神力：恐怖显现：进入 1 分钟状态；使用 1 动作时请选中 6m 内可见的敌方生物。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "恐慌", 1)
    hint("引导神力：恐怖显现：" + t.name + " 感知豁免失败 → 对你恐慌 1 回合（每回合开始可再感知豁免解除）。")
  } else {
    hint("引导神力：恐怖显现：" + t.name + " 感知豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-zhan-shen-zhu-fu',
    name: '引导神力：战神祝福',
    desc: '战争领域动作（1 附赠动作，1 引导神力充能，6m，专注 1 分钟）：使 6m 内一名友方（可自己）获得战神祝福：攻击命中减值无效、无视劣势，且可用 1 动作作 2 个攻击动作。',
    ring: null,
    statuses: [st('战神祝福', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
if (targets.length === 0) hint("引导神力：战神祝福：请选择 6m 内一名友方（可以为自己）。")
for (const t of targets) {
  status(t, "战神祝福", 1)
  nextAttackMod(t, { ignoreMissPenalty: true, ignoreDis: true, uses: 99 })
  hint("引导神力：战神祝福：消耗 1 附赠动作与 1 充能，需保持专注至多 1 分钟；" + t.name + " 攻击命中减值无效且无视劣势（已注入后续攻击），可用 1 动作作 2 个攻击动作（请手动处理）。")
}
concentrate(caster)
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "引导神力：战神祝福" })
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-niu-zhuan-ju-shi',
    name: '引导神力：扭转局势',
    desc: '王冠之誓动作（1 附赠动作，1 引导神力充能，自身）：6m 内所有友方（含自己）获得 80 威力护盾（光耀，魅力；70 级 110、100 级 140；HP≤50% 时修正 +1），持续 1 回合并于结束时按剩余护盾治疗；之后本场战斗可用 1 附赠动作 +1 圣疗充能给予 HP≤50% 友方同款护盾（修正 -3）。',
    ring: null,
    power: 80,
    elemType: '无属性',
    psType: '物理',
    params: [
      { key: '等级', label: '角色等级（70/100 提升威力）', type: 'number', default: 1 },
      { key: '模式', label: '群体护盾 / 圣疗护盾', type: 'string', default: '群体护盾' }
    ],
    aim: { shape: 'circle', range: 6, side: 'ally', centered: true },
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 140 : lv >= 70 ? 110 : 80
if (String(模式) === "圣疗护盾") {
  if (targets.length === 0) hint("引导神力：扭转局势：请选择触及范围内 HP≤50% 的一名友方。")
  for (const t of targets) {
    shield(t, p, { power: true, modifier: t.hpRatio <= 0.5 ? -2 : -3 })
    hint("引导神力：扭转局势（圣疗护盾）：消耗 1 附赠动作与 1 圣疗充能，" + t.name + " 获得 " + p + " 威力护盾（修正 " + (t.hpRatio <= 0.5 ? "-2" : "-3") + "；持续 1 回合，结束时按剩余护盾治疗）。")
  }
} else {
  if (targets.length === 0) hint("引导神力：扭转局势：请选择 6m 内所有友方（包括自己）。")
  for (const t of targets) {
    shield(t, p, { power: true, modifier: t.hpRatio <= 0.5 ? 1 : 0 })
    hint("扭转局势：" + t.name + " 获得 " + p + " 威力护盾（光耀，魅力；HP≤50% 修正 +1）；持续 1 回合并于结束时获得等于剩余护盾点数的治疗。")
  }
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-han-wei-tiao-zhan',
    name: '引导神力：捍卫挑战',
    desc: '王冠之誓动作（1 动作，1 引导神力充能，自身，1 分钟）：进入捍卫挑战状态；可 1 动作使 6m 内可见任意数量敌人感知豁免（魅力 DC）失败进入 3 回合挑战者状态（攻击需以你或自己为目标且不能主动移动远离你超过 6m；每回合开始可再豁免）。',
    ring: null,
    statuses: [st('挑战者', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
if (targets.length === 0) hint("引导神力：捍卫挑战：请选择 6m 内看得见的敌对生物。")
for (const t of targets) {
  if (isAlly(caster, t)) continue
  if (!save(t, "感知").ok) {
    status(t, "挑战者", 3)
    hint("引导神力：捍卫挑战：" + t.name + " 感知豁免失败 → 进入 3 回合挑战者状态（攻击/动作/招式须以你或自己为目标，不能主动移动至距你 >6m；首回合后每回合开始可再感知豁免解除）。")
  } else {
    hint("引导神力：捍卫挑战：" + t.name + " 感知豁免成功。")
  }
}
hint("捍卫挑战状态持续 1 分钟（请记录）；只要仍有挑战者存在，你的攻击/动作目标也须为挑战者或自己；解除条件请 DM 手动检查。")
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-kong-zhi-wang-ling',
    name: '引导神力：控制亡灵',
    desc: '破誓者动作（1 动作，1 引导神力充能，6m）：指定 6m 内可见不死生物或迷宫幻影，感知豁免失败则其在 24 小时内服从命令；成功不消耗充能；CR≥2×圣武士等级免疫。',
    ring: null,
    cast: `
if (targets.length === 0) hint("引导神力：控制亡灵：请选择 6m 内可见的不死生物或迷宫幻影。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    hint("引导神力：控制亡灵：" + t.name + " 感知豁免失败 → 24 小时内遵从你的命令（挑战等级 ≥ 你圣武士等级×2 的生物免疫；请 DM 手动处理）。")
  } else {
    hint("引导神力：控制亡灵：" + t.name + " 感知豁免成功 → 不消耗引导神力充能。")
  }
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-chi-he-bao-li',
    name: '引导神力：斥喝暴力',
    desc: '救赎之誓动作（1 反应，1 引导神力充能，6m）：敌人攻击你之外的生物造成伤害后进入斥喝暴力状态 1 分钟；期间可 1 反应使攻击者受到等同攻击威力的光耀特殊状态伤害（修正 -2），并感知豁免（魅力 DC）失败则其攻击劣势 1 回合。',
    ring: null,
    power: 5,
    elemType: '光耀',
    psType: '特殊',
    params: [{ key: '攻击威力', label: '该次攻击的威力', type: 'number', default: 20 }],
    statuses: [st('斥喝暴力·攻击劣势', { lossOnTurn: 1, onAttackMdf: -2, tags: ['负面'] })],
    cast: `
const atkPower = Math.max(0, Number(攻击威力) || 0)
if (targets.length === 0) hint("引导神力：斥喝暴力：请选择 6m 内发动攻击的敌人。")
for (const t of targets) {
  if (atkPower > 0) statusDamage(t, atkPower, { type: "光耀", def: "特防", modifier: -2 })
  if (!save(t, "感知").ok) {
    status(t, "斥喝暴力·攻击劣势", 1)
    hint("引导神力：斥喝暴力：" + t.name + " 受到 " + atkPower + " 威力光耀特殊状态伤害（修正 -2）；感知豁免失败 → 1 回合所有攻击劣势（已附加状态）。")
  } else {
    hint("引导神力：斥喝暴力：" + t.name + " 受到 " + atkPower + " 威力光耀特殊状态伤害（修正 -2）；感知豁免成功，不获得攻击劣势。")
  }
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-si-wang-zhi-chu',
    name: '引导神力：死亡之触',
    desc: '死亡领域动作（1 引导神力充能）：近战攻击命中时追加 80 威力黯蚀穿刺伤害（物理或特殊自选；40/70/100 级 100/120/140），继承攻击掷骰原始值，并使目标最大 HP 降低等同于该伤害量（至下次长休结束）。',
    ring: null,
    power: 80,
    elemType: '黯蚀',
    psType: '物理',
    params: [
      { key: '等级', label: '角色等级（40/70/100 提升威力）', type: 'number', default: 1 },
      { key: '物理', label: '物理穿刺（否则特殊穿刺）', type: 'bool', default: true }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 140 : lv >= 70 ? 120 : lv >= 40 ? 100 : 80
for (const t of targets) {
  const def = 物理 ? "物防" : "特防"
  damage(t, p, { type: "黯蚀", aspect: "穿刺", attack: def === "物防" ? "物攻" : "特攻", mod: "感知", def: def, noAttackRoll: true, upcastBonus: false })
  hint("引导神力：死亡之触：" + t.name + " 追加 " + p + " 威力黯蚀" + (物理 ? "物理" : "特殊") + "穿刺伤害（感知；继承攻击掷骰原始值，不继承攻击动作 -1 修正）；目标最大 HP 降低等同于该伤害量（持续到下一次长休结束，请手动记录）。")
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-hui-mie-kuang-nu',
    name: '引导神力：毁灭狂怒',
    desc: '风暴领域动作（1 引导神力充能）：使用风暴领域主属性的攻击时，使本次攻击第一个攻击掷骰至少为 19。',
    ring: null,
    target: { mode: 'self' },
    cast: `
nextAttackMod(caster, { naturalFloor: 19, uses: 1 })
hint("引导神力：毁灭狂怒：消耗 1 引导神力充能，使本次风暴主属性攻击的第一个攻击掷骰至少为 19（已注入下一次攻击）。")
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-sheng-ming-zhan-fang',
    name: '引导神力：生命绽放',
    desc: '古贤之誓动作（1 附赠动作，1 引导神力充能，自身）：3m 内所有友方（含自己）获得 70 威力治疗（光耀，魅力；70 级 85、100 级 100）；下回合开始清醒时再治疗一次；可额外消耗圣疗充能每点修正 +0.5；之后本场战斗可用 1 附赠动作对触及内目标进行 30/40/50 威力治疗。',
    ring: null,
    power: 70,
    elemType: '无属性',
    psType: '物理',
    params: [
      { key: '等级', label: '角色等级（70/100 提升威力）', type: 'number', default: 1 },
      { key: '额外圣疗充能', label: '额外消耗的圣疗充能数（每点修正 +0.5）', type: 'number', default: 0 },
      { key: '模式', label: '初始治疗 / 额外治疗', type: 'string', default: '初始治疗' }
    ],
    aim: { shape: 'circle', range: 3, side: 'ally', centered: true },
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 100 : lv >= 70 ? 85 : 70
const extra = Math.max(0, Math.floor(Number(额外圣疗充能) || 0))
if (String(模式) === "额外治疗") {
  const p2 = lv >= 100 ? 50 : lv >= 70 ? 40 : 30
  if (targets.length === 0) hint("引导神力：生命绽放（额外治疗）：请选择触及范围内一个目标（可以为自己）。")
  for (const t of targets) heal(t, p2, { power: true })
  hint("引导神力：生命绽放（额外治疗）：消耗 1 附赠动作，对目标进行 " + p2 + " 威力治疗（光耀，魅力）。")
} else {
  const mod = extra * 0.5
  if (targets.length === 0) hint("引导神力：生命绽放：请选择自身 3m 内所有友方（包括自己）。")
  for (const t of targets) heal(t, p, { power: true, modifier: mod })
  hint("引导神力：生命绽放：消耗 1 附赠动作与 1 引导神力充能（额外 " + extra + " 圣疗充能），对 3m 内友方治疗 " + p + " 威力（光耀，魅力；修正 +" + mod + "）；若下回合开始清醒，将自动再治疗一次（请手动处理）。")
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-po-dan-chi-he',
    name: '引导神力：破胆斥喝',
    desc: '复仇之誓动作（1 动作，1 引导神力充能，自身，1 分钟）：进入破胆斥喝状态；期间可 1 动作指定 12m 内可见生物，感知豁免（魅力 DC）失败则对其恐慌 1 回合，成功则获 5 层恍惚；宿敌豁免劣势。',
    ring: null,
    cast: `
if (targets.length === 0) hint("引导神力：破胆斥喝：进入 1 分钟状态；使用 1 动作时请选择 12m 内可见的 1 个生物。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "恐慌", 1)
    hint("引导神力：破胆斥喝：" + t.name + " 感知豁免失败 → 对你恐慌 1 回合。")
  } else {
    status(t, "恍惚", 5)
    hint("引导神力：破胆斥喝：" + t.name + " 感知豁免成功 → 获得 5 层恍惚。")
  }
}
hint("破胆斥喝状态持续 1 分钟；对宿敌的该豁免具有劣势（请手动处理）。")
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-wei-chi-sheng-ming',
    name: '引导神力：维持生命',
    desc: '生命领域动作（1 动作，1 引导神力充能，自身）：6m 内所有队友（及想治疗者）获得 100 威力治疗（任意属性，感知；40/70/100 级 125/150/175，施法范围可扩大至 12m）；治疗掷骰至少为 10；对不死生物或构装生物无效。',
    ring: null,
    power: 100,
    elemType: '无属性',
    psType: '物理',
    params: [{ key: '等级', label: '角色等级（40/70/100 提升威力）', type: 'number', default: 1 }],
    aim: { shape: 'circle', range: 6, side: 'ally', centered: true },
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 175 : lv >= 70 ? 150 : lv >= 40 ? 125 : 100
if (targets.length === 0) hint("引导神力：维持生命：请选择 6m 内所有队友（以及你想治疗的其他人）。")
for (const t of targets) {
  if (t.hasType("不死") || t.hasType("构装")) continue
  heal(t, p, { power: true })
  hint("引导神力：维持生命：" + t.name + " 获得 " + p + " 威力治疗（任意属性，感知；治疗掷骰至少为 10 请手动核对；40/70/100 级威力 125/150/175 并扩大范围）。")
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-zi-ran-zhi-yu',
    name: '引导神力：自然之域',
    desc: '自然领域动作（1 动作，1 引导神力充能，自身）：6m 半径内每个可见野兽/植物（不含宝可梦）被魅惑 10 回合并展开 6m 自然之域 10 回合；域内友方对次级复原术常见负面状态 +1 抗性（60 级扩大高等复原范围）；可用附赠动作发出一系列指令。',
    ring: null,
    statuses: [st('引导神力·自然之域', { lossOnTurn: 1, typeMdf: {}, tags: ['状态'] })],
    cast: `
status(caster, "引导神力·自然之域", 10)
hint("引导神力：自然之域：以你为中心 6m 半径建立自然之域 10 回合；域内友方（含自己）对次级复原术范围内常见负面状态获得 +1 抗性（60 级起按高等复原术范围；请手动应用）。")
for (const t of targets) {
  if (distance(caster, t) <= 6) {
    status(t, "魅惑", 10)
    hint("自然之域：" + t.name + " 被魅惑 10 回合（是否野兽/植物且非宝可梦请 DM 核对；被魅惑生物对你及指定生物友善）。")
  }
}
hint("附赠动作指令：①每魅惑期一次使植物生长给予果实；②每魅惑期一次在 6m 内长出困难地形植物 10 回合；③指定目标力量豁免失败束缚 1 回合；④指定目标感知豁免失败目盲 1 回合。可免费消耗 1 引导神力充能重置次数。")
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-zi-ran-zhi-nu',
    name: '引导神力：自然之怒',
    desc: '古贤之誓动作（1 动作，1 引导神力充能，6m，1 分钟）：进入自然之怒状态；期间可 1 动作令 6m 内可见生物力量豁免（魅力 DC），失败陷入至多 10 回合束缚（每回合开始可再豁免）；70 级可束缚 1.5m 内所有敌人；100 级可用附赠动作束缚 1 个目标 1 回合。',
    ring: null,
    params: [{ key: '等级', label: '角色等级（70/100 解锁强化）', type: 'number', default: 1 }],
    aim: { shape: 'circle', range: 1.5, side: 'enemy', centered: true },
    cast: `
const lv = Number(等级) || 0
if (targets.length === 0) hint("引导神力：自然之怒：进入 1 分钟状态；使用 1 动作时请选择 6m 内可见的 1 个生物（70 级起含其 1.5m 内敌人）。")
for (const t of targets) {
  if (!save(t, "力量").ok) {
    status(t, "束缚", lv >= 100 ? 1 : 10)
    hint("引导神力：自然之怒：" + t.name + " 力量豁免失败 → 陷入束缚" + (lv >= 100 ? " 1 回合" : "至多 10 回合") + "（每回合开始可再力量豁免，队友可协助；70 级起 1.5m 内所有敌人；100 级附赠动作 1 回合）。")
  }
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-du-xin',
    name: '引导神力：读心',
    desc: '知识领域动作（1 动作，1 引导神力充能）：获得通晓语言与动物交谈效果、专注豁免优势至下一长休；可选 12m 内可见生物感知豁免（智力 DC）失败则 1 分钟内可阅读其表层思想；被读心生物对你攻击劣势；每短休可对其施放无需 PP 与专注的暗示术（豁免自动失败）。',
    ring: null,
    params: [{ key: '等级', label: '角色等级（60 级强化）', type: 'number', default: 1 }],
    statuses: [st('读心', { lossOnTurn: 1, onAttackMdf: -2, tags: ['负面'] })],
    cast: `
const lv = Number(等级) || 0
const lvNote = lv >= 60 ? "（60 级强化已生效，请按职业特性追加效果）" : ""
hint("引导神力：读心" + lvNote + "：获得通晓语言与动物交谈效果、专注豁免优势，直到下一次长休结束；最多同时阅读智力调整值（至少 1）个生物的表层思想（每回合可用 1 动作再读一个）。")
if (targets.length === 0) hint("引导神力：读心：可选择一个 12m 内可见生物作为首个读心目标。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "读心", 10)
    hint("引导神力：读心：" + t.name + " 感知豁免失败 → 1 分钟内可阅读其表层思想；其对你的攻击具有劣势（已附状态）；每短休可对其施放一次无需 PP/专注的暗示术（其豁免直接失败）。")
  } else {
    hint("引导神力：读心：" + t.name + " 感知豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-qu-san-bu-si-sheng-wu',
    name: '引导神力：驱散不死生物',
    desc: '牧师动作（1 动作，1 引导神力充能，自身）：6m 内可见/可听的不死生物与迷宫幻影感知豁免（施法属性 DC），失败被驱散 10 回合（须尽力远离、无法反应）；50 级起失败还受 150 威力光耀特殊伤害（100 级 200，原始掷骰至少 10）。',
    ring: null,
    params: [{ key: '等级', label: '角色等级（50/100 提升威力）', type: 'number', default: 1 }],
    statuses: [st('驱散不死·被驱散', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
const lv = Number(等级) || 0
if (targets.length === 0) hint("引导神力：驱散不死生物：请选择 6m 内可见圣徽或听到祷言的不死生物/迷宫幻影。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "驱散不死·被驱散", 10)
    if (lv >= 50) damage(t, lv >= 100 ? 200 : 150, { type: "光耀", def: "特防", noAttackRoll: true, naturalFloor: 10, upcastBonus: false })
    hint("引导神力：驱散不死生物：" + t.name + " 被驱散 10 回合（须花速度远离、无法主动靠近你 6m 内、无法反应；受到任何伤害解除）。")
  }
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-qu-san-bu-jie',
    name: '引导神力：驱散不洁',
    desc: '奉献之誓动作（1 动作，1 引导神力充能，自身）：6m 内可见/可听的不死生物、迷宫幻影或邪魔感知豁免（魅力 DC），失败被驱散 10 回合（同驱散不死生物）。',
    ring: null,
    statuses: [st('驱散不洁·被驱散', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
if (targets.length === 0) hint("引导神力：驱散不洁：请选择 6m 内可见圣徽或听到祷言的不死生物/迷宫幻影/邪魔。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "驱散不洁·被驱散", 10)
    hint("引导神力：驱散不洁：" + t.name + " 被驱散 10 回合（须花速度远离、无法主动靠近你 6m 内、无法反应；受到任何伤害解除）。")
  }
}
`
  }),
  extra({
    id: 'official.class.yin-dao-shen-li-li-ming-shu-guang',
    name: '引导神力：黎明曙光',
    desc: '光明领域动作（1 动作，1 引导神力充能，自身）：驱散 6m 内魔法黑暗并对 6m 内所有敌人造成 50 威力光耀特殊伤害（光耀，施法属性；40/70/100 级 65/80/95；100 级范围 12m）；体质豁免失败则本次攻击掷骰直接暴击（原始掷骰 20）；全身掩护者不受影响。',
    ring: null,
    power: 50,
    elemType: '光耀',
    psType: '特殊',
    params: [{ key: '等级', label: '角色等级（40/70/100 提升威力）', type: 'number', default: 1 }],
    aim: { shape: 'circle', range: 6, side: 'enemy', centered: true },
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 95 : lv >= 70 ? 80 : lv >= 40 ? 65 : 50
if (targets.length === 0) hint("引导神力：黎明曙光：请选择 6m（100 级 12m）内所有敌人。")
for (const t of targets) {
  if (isAlly(caster, t)) continue
  const sv = save(t, "体质")
  damage(t, p, { type: "光耀", def: "特防", noAttackRoll: true, upcastBonus: false })
  if (!sv.ok) hint("引导神力：黎明曙光：" + t.name + " 体质豁免失败 → 本次攻击掷骰视为原始骰 20（暴击），请手动按暴击结算。")
}
hint("引导神力：黎明曙光：驱散 6m 内源自魔法的黑暗；全身掩护者不受影响。")
`
  }),
  extra({
    id: 'official.class.zhan-zheng-ji-si-chong-neng',
    name: '战争祭祀充能',
    desc: '战争领域动作（每长休 3 充能，不累加；50/80/110 级 4/5/6 点）：使用武器或徒手攻击后，可用 1 附赠动作与 1 充能，将该附赠动作作为 1 个攻击动作再发动一次武器或徒手普通攻击。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    target: { mode: 'self' },
    cast: `hint("战争祭祀充能：每长休获得 3 点（50 级 4、80 级 5、110 级 6），未用不累加；使用武器或徒手攻击后，可用 1 附赠动作与 1 充能再发动一次武器/徒手普通攻击。") `
  }),
  extra({
    id: 'official.class.yi-zhi-yuan-su',
    name: '抑制元素',
    desc: '自然领域动作（1 反应）：你或 6m 内生物即将受到草/水/火/电/冰/毒/酸伤害时，使该生物在整次攻击期间获得其中一种属性的 +2 抗性；若为其他非无属性伤害则改为 +1 抗性。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '属性', label: '所选抗性属性', type: 'string', default: '火' },
      { key: '同类', label: '伤害属于七种元素之一（+2）；否则 +1', type: 'bool', default: true }
    ],
    cast: `
const delta = 同类 ? -2 : -1
if (targets.length === 0) hint("抑制元素：请选择你或 6m 内即将受到对应属性伤害的生物。")
for (const t of targets) {
  typeMdfMod(t, 属性, delta)
  hint("抑制元素：" + t.name + " 在本次攻击期间获得「" + 属性 + "」属性 +" + Math.abs(delta) + " 抗性（已施加类型修正；请在此次攻击后手动清除）。")
}
`
  }),
  extra({
    id: 'official.class.hu-wei-ling-guang',
    name: '护卫灵光',
    desc: '救赎之誓动作（1 反应，3m）：3m 内生物即将获得疾病/高等复原可移除负面状态/能力弱化/移动命中回避削弱时，由你代替其获得该状态（专注招式目标改为你；群体且你也受影响时你承受两次）；可在目标豁免前或失败后转移。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '状态', label: '即将获得的负面效果名称', type: 'string', default: '负面状态' },
      { key: '豁免前转移', label: '在目标豁免前转移（由你豁免）', type: 'bool', default: true }
    ],
    cast: `
if (targets.length === 0) hint("护卫灵光：请选择 3m 内即将获得负面效果的目标（需你意识清醒）。")
for (const t of targets) {
  hint("护卫灵光：消耗 1 反应，由你代替 " + t.name + " 获得「" + 状态 + "」（" + (豁免前转移 ? "豁免前转移：改为由你进行相关豁免" : "豁免失败后转移：你直接获得对应效果且不能再次豁免") + "；专注类招式目标改为你；群体且你也受影响时你承受两次；请手动转移状态）。")
}
`
  }),
  extra({
    id: 'official.class.shou-ge-zhe',
    name: '收割者',
    desc: '死亡领域动作（每长休可使用 = 感知调整值至少 1 次）：受到你黯蚀伤害的目标魅力豁免（感知 DC）失败则 1 回合内无法受到任何治疗。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    statuses: [st('收割者·禁疗', { lossOnTurn: 1, noHeal: true, tags: ['负面'] })],
    cast: `
const wis = Math.max(1, Number(caster.mod("感知")) || 0)
if (targets.length === 0) hint("收割者：请选择受到你黯蚀伤害的目标。")
for (const t of targets) {
  if (!save(t, "魅力").ok) {
    status(t, "收割者·禁疗", 1)
    hint("收割者：" + t.name + " 魅力豁免失败 → 1 回合内无法受到任何治疗（已附加禁疗状态；每长休可用次数 = 感知调整值，至少 1，当前 " + wis + " 次）。")
  } else {
    hint("收割者：" + t.name + " 魅力豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.class.shen-you-yi-zhe',
    name: '神佑医者',
    desc: '生命领域动作：对其他生物施展不低于 1 环的治疗招式恢复其生命时，可选择给予自身一次治疗（任意属性，感知），威力 = 20 + 该招式环数×10；视为该次治疗招式的一部分，继承所有相关增益与减益。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '环位', label: '所施放治疗招式的环位（至少 1 环）', type: 'number', default: 1 }],
    cast: `
const r = Math.max(1, Math.floor(Number(环位) || 1))
const p = 20 + r * 10
heal(caster, p, { power: true, mod: "感知" })
hint("神佑医者：你对外施展 " + r + " 环治疗招式恢复其生命时，同时给予自身一次 " + p + " 威力治疗（任意属性，感知；20 + 环位×10）；该治疗视为该次治疗招式的一部分，继承其所有相关增益与减益。")
`
  }),
  extra({
    id: 'official.class.shen-sheng-gan-yu',
    name: '神圣干预',
    desc: '牧师动作（1 动作）：描述所需帮助并掷 1d100；结果不大于牧师等级÷10（向下取整）时得到神的回应（DM 选择牧师法术或领域法术效应）；回应后 7 天（168 小时）内无法再次使用，否则完成长休后可再次使用。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '等级', label: '牧师等级', type: 'number', default: 1 }, { key: '请求', label: '请求的帮助描述', type: 'string', default: '' }],
    cast: `
const lv = Number(等级) || 0
const roll = randInt(1, 100)
const threshold = Math.floor(lv / 10)
if (roll <= threshold) {
  hint("神圣干预：请求「" + String(请求 || "神的协助") + "」，掷 1d100 = " + roll + " ≤ " + threshold + "（牧师等级÷10）→ 得到神的回应，请 DM 选择牧师法术或领域法术效应；此后 7 天（168 小时）内无法再次使用。")
} else {
  hint("神圣干预：请求「" + String(请求 || "神的协助") + "」，掷 1d100 = " + roll + " > " + threshold + "（牧师等级÷10）→ 未得到回应；完成长休后可再次使用。")
}
`
  }),
  extra({
    id: 'official.class.shen-sheng-gan-zhi',
    name: '神圣感知',
    desc: '圣武士动作（1 附赠动作，自身，每长休次数 = 魅力调整值 + 1 至少 1）：对周围 12m 感测，得知所有对你来说不是重度遮蔽的宿敌的位置与模糊种类；且你本回合内下一次攻击对宿敌具有优势。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    cast: `
resource(caster, "bonusAction", -1)
const cha = Number(caster.mod("魅力")) || 0
const uses = Math.max(1, cha + 1)
hint("神圣感知：消耗 1 附赠动作，感测周围 12m 内所有对你来说不是重度遮蔽的宿敌位置与模糊种类；你本回合内下一次对宿敌的攻击具有优势（需按目标是否为宿敌人工裁定，攻击时手动添加优势）；每长休可用 " + uses + " 次。")
`
  }),
  extra({
    id: 'official.class.shen-sheng-shi-zhong',
    name: '神圣誓忠',
    desc: '王冠之誓动作（1 反应，触及）：当一个在你触及范围内的生物受到伤害时，魔法性地以你自己的躯体代替目标生物承受该次伤害（承受目标本应受到的伤害点数）；该伤害不能被任何方式减少或阻止（减少护盾不属于减少伤害）。',
    ring: null,
    target: { mode: 'manual' },
    cast: `
resource(caster, "reaction", -1)
if (targets.length === 0) hint("神圣誓忠：请选择触及范围内即将受到伤害的生物。")
for (const t of targets) {
  hint("神圣誓忠：消耗 1 反应，" + t.name + " 不再受到此次伤害，改由你承受其本应受到的伤害点数（不是「这一次攻击」；该伤害不能用任何方式减少或阻止，减少护盾不属于减少伤害；请手动将伤害转移给你）。")
}
`
  }),
  extra({
    id: 'official.class.jing-tong-zhi-sheng-zhan',
    name: '精通至圣斩',
    desc: '圣武士动作：你的近战武器普通攻击总是额外造成 30 威力光耀物理挥砍或 30 威力光耀特殊伤害（由你选择；光耀，武器攻击加值）。',
    ring: null,
    power: 30,
    elemType: '光耀',
    target: { mode: 'self' },
    params: [{ key: '光耀特殊', label: '光耀特殊（不勾=光耀物理挥砍）', type: 'bool', default: false }],
    cast: `hint("精通至圣斩：近战武器普通攻击总是额外造成 30 威力光耀" + (光耀特殊 ? "特殊" : "物理挥砍") + "伤害（由你选择形态；光耀，武器攻击加值）；请为每次近战武器普通攻击追加该附伤。") `
  }),
  extra({
    id: 'official.class.zhi-sheng-zhan',
    name: '至圣斩',
    desc: '圣武士动作（1 环，60PP，近战武器攻击范围）：近战武器普通攻击（不含视为武器攻击的招式）时使用，额外造成光耀物理挥砍或光耀特殊伤害（光耀，武器攻击加值），威力 = 30 + 30×环位（1/2/3 环 60/90/120）；PP 消耗 1 环 60、之后每环 +90（2 环 150、3 环 240）；目标为宿敌则本次攻击伤害修正 +1；同一动作拆出的其他攻击发动至圣斩不再额外消耗 PP。',
    ring: 1,
    power: 60,
    elemType: '光耀',
    psType: '物理',
    costPP: 60,
    target: { mode: 'manual' },
    params: [
      { key: '环位', label: '至圣斩环位（1–5）', type: 'number', default: 1 },
      { key: '光耀特殊', label: '光耀特殊（不勾=光耀物理挥砍）', type: 'bool', default: false },
      { key: '宿敌', label: '目标是你的宿敌（伤害修正 +1）', type: 'bool', default: false },
      { key: '同动作续斩', label: '同一动作拆出的其他攻击（不再额外消耗 PP）', type: 'bool', default: false }
    ],
    cast: `
const r = Math.max(1, Math.min(5, Math.floor(Number(环位) || 1)))
const pp = 60 + (r - 1) * 90
if (!同动作续斩) resource(caster, "pp", -pp)
const p = 30 + 30 * r
const special = Boolean(光耀特殊)
const mod = 宿敌 ? 1 : 0
if (targets.length === 0) hint("至圣斩：请选择被此次近战武器普通攻击击中的目标（需在武器攻击范围内）。")
for (const t of targets) {
  const opts = { type: "光耀", modifier: mod, upcastBonus: false }
  if (special) {
    opts.attack = "特攻"
    opts.def = "特防"
  } else {
    opts.attack = "物攻"
    opts.def = "物防"
    opts.aspect = "挥砍"
  }
  damage(t, p, opts)
  hint("至圣斩（" + r + " 环，PP " + pp + "，" + (同动作续斩 ? "同一动作续斩不额外消耗 PP" : "已消耗 PP") + "）：对 " + t.name + " 额外造成 " + p + " 威力光耀" + (special ? "特殊" : "物理挥砍") + "伤害（光耀，武器攻击加值）" + (宿敌 ? "；目标为宿敌 → 本次攻击伤害修正 +1" : "") + "。")
}
`
  }),
  extra({
    id: 'official.class.du-xin-an-shi-shu',
    name: '读心暗示术',
    desc: '知识领域动作（1 动作，0PP，6m，8 小时，V）：附魔（妖精属性）对 6m 内一个可见生物施以行动暗示；目标须能听见并理解你且不被魅惑免疫；感知豁免失败则尽其所能从事暗示行为；可设定触发条件；你或同伴伤害受术者时终止。',
    ring: null,
    costPP: 0,
    elemType: '妖精',
    target: { mode: 'manual' },
    params: [{ key: '暗示', label: '行动暗示内容（至多一两句话）', type: 'string', default: '' }],
    statuses: [st('读心暗示术', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
resource(caster, "action", -1)
const msg = String(暗示 || "（未填写暗示内容）")
if (targets.length === 0) hint("读心暗示术：请选择 6m 内一个能看见、能听见并理解你的生物。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "读心暗示术", 4800)
    hint("读心暗示术：消耗 1 动作（0PP，8 小时），" + t.name + " 感知豁免失败 → 尽其所能从事暗示「" + msg + "」（可设触发条件；你或同伴伤害受术者时终止；目标须能听见并理解你）。")
  } else {
    hint("读心暗示术：" + t.name + " 感知豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.ci-fu-da-ji',
    name: '赐福打击',
    desc: '牧师动作：每次长休结束时祷告二选一持续到下次长休结束：① 使用牧师戏法或种族招式戏法时本次攻击掷骰再加一次感知调整值；② 选择一种伤害属性（可为无属性），每回合一次使其中一次攻击掷骰额外附加 30 威力该属性特殊伤害（该属性一致加成，物攻或特攻自选，感知；不因攻击动作继承 -1 伤害修正）。',
    ring: null,
    power: 30,
    target: { mode: 'self' },
    params: [
      { key: '模式', label: '戏法加值 / 属性附伤', type: 'string', default: '属性附伤' },
      { key: '属性', label: '选择的伤害属性（可为无属性）', type: 'string', default: '无属性' }
    ],
    cast: `
const wis = Number(caster.mod("感知")) || 0
if (String(模式) === "戏法加值") {
  hint("赐福打击（祷告）：长休结束时选择① → 持续至下次长休结束：使用牧师戏法或种族招式戏法时，本次攻击掷骰再加一次感知调整值 +" + wis + "。")
} else {
  hint("赐福打击（祷告）：长休结束时选择② → 持续至下次长休结束：选择伤害属性「" + String(属性) + "」，每回合一次可使其中一次攻击掷骰额外附加 30 威力" + String(属性) + "属性特殊伤害（该属性一致加成，物攻或特攻自选，感知；不因攻击动作继承 -1 伤害修正；重新祷告也不能改变效果）。")
}
`
  }),
  extra({
    id: 'official.class.feng-bao-kuang-nu',
    name: '风暴狂怒',
    desc: '风暴领域动作（1 反应，每长休次数 = 感知调整值至少 1）：受到一次攻击后，使攻击对象敏捷豁免，失败受到 50 威力风暴领域主属性特殊伤害（物攻或特攻自选，感知；40 级 65、70 级 80、100 级 95）。',
    ring: null,
    power: 50,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（40/70/100 级威力阶梯）', type: 'number', default: 1 },
      { key: '领域属性', label: '你的风暴领域主属性', type: 'string', default: '电' },
      { key: '攻击类型', label: '物攻 / 特攻', type: 'string', default: '特攻' }
    ],
    cast: `
resource(caster, "reaction", -1)
const lv = Number(等级) || 0
const p = lv >= 100 ? 95 : lv >= 70 ? 80 : lv >= 40 ? 65 : 50
const atk = String(攻击类型) === "物攻" ? "物攻" : "特攻"
const wis = Math.max(1, Number(caster.mod("感知")) || 0)
if (targets.length === 0) hint("风暴狂怒：请选择受到攻击后反击的攻击者。")
for (const t of targets) {
  if (!save(t, "敏捷").ok) {
    damage(t, p, { type: String(领域属性), attack: atk, noAttackRoll: true, upcastBonus: false })
    hint("风暴狂怒：消耗 1 反应，" + t.name + " 敏捷豁免失败 → 受到 " + p + " 威力" + String(领域属性) + "属性特殊伤害（" + atk + "，感知）；每长休可用 " + wis + " 次。")
  } else {
    hint("风暴狂怒：" + t.name + " 敏捷豁免成功，不受伤害。")
  }
}
`
  })
]
