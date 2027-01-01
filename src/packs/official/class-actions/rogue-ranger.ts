/** PMDnD 官方包 · 游荡者/游荡者范型 & 游侠/游侠范型（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

export const ROGUE_RANGER_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.tou-xi',
    name: '偷袭',
    desc: '游荡者动作（每回合一次，冷却 1 回合）：攻击命中受其他敌方威胁且自身无劣势、或具有优势的生物时，攻击掷骰额外 +2（每 10 级游荡者再 +1）。',
    ring: null,
    metaExtra: { cooldown: 1 },
    target: { mode: 'self' },
    params: [{ key: '游荡者等级', label: '游荡者等级（每 10 级 +1）', type: 'number', default: 1 }],
    cast: `
const lv = Math.max(0, Number(游荡者等级) || 0)
const bonus = 2 + Math.floor(lv / 10)
nextAttackMod(caster, { naturalBonus: bonus, uses: 1 })
hint("偷袭：满足条件（目标受其他敌方威胁且本次攻击无劣势，或本次攻击有优势）时，本次命中攻击掷骰额外 +" + bonus + "（已注入下一次攻击；每回合一次，本回合已消耗）。")
`
  }),
  extra({
    id: 'official.class.jian-ren-feng-bao',
    name: '剑刃风暴',
    desc: '猎人动作（1 动作）：指定一种近战武器普通攻击，对攻击范围内选中的任意数量生物发动该攻击，每个目标独立进行攻击掷骰（需有足够 PP）。',
    ring: null,
    params: [
      { key: '威力', label: '所选近战武器普通攻击威力', type: 'number', default: 50 },
      { key: '属性', label: '武器伤害属性', type: 'string', default: '无属性' },
      { key: '性相', label: '武器伤害性相', type: 'string', default: '挥砍' }
    ],
    cast: `
const p = Math.max(0, Number(威力) || 0)
for (const t of targets) {
  damage(t, p, { type: 属性, aspect: 性相, upcastBonus: false })
}
hint("剑刃风暴：对攻击范围内选中的 " + targets.length + " 个生物分别独立进行所选近战武器普通攻击（每个目标独立攻击掷骰；PP 消耗按对应攻击计算）。")
`
  }),
  extra({
    id: 'official.class.tian-he-xing-tu-ye-guang-dan',
    name: '天河星图：曳光弹',
    desc: '星辰求索者动作（1 攻击动作或 1 附赠动作当攻击动作，PP 30，12m，1 轮）：远程攻击命中造成 80 威力光耀特殊伤害（可选物攻打物理伤害），并令目标敏捷豁免，失败进入 1 回合曳光弹（受到的下一次攻击具有优势）；110 级起目标敏捷豁免劣势。',
    ring: 1,
    power: 80,
    elemType: '光耀',
    psType: '特殊',
    costPP: 30,
    target: { mode: 'manual' },
    params: [
      { key: '物理', label: '使用物攻造成光耀物理伤害', type: 'bool', default: false },
      { key: '等级', label: '角色等级（110 级起豁免劣势）', type: 'number', default: 1 }
    ],
    statuses: [st('曳光弹', { lossOnTurn: 1, underAttackMdf: 2, tags: ['负面'] })],
    cast: `
const lv = Number(等级) || 0
for (const t of targets) {
  const opts = { type: "光耀", upcastBonus: false }
  if (物理) {
    opts.attack = "物攻"
    opts.def = "物防"
    opts.aspect = "钝击"
  } else {
    opts.def = "特防"
  }
  const r = damage(t, 80, opts)
  if (r.hit) {
    const svOpts = {}
    if (lv >= 110) svOpts.dis = 1
    if (!save(t, "敏捷", svOpts).ok) {
      status(t, "曳光弹", 1)
      hint("天河星图：曳光弹：" + t.name + " 敏捷豁免失败 → 进入 1 回合「曳光弹」（受到的下一次攻击具有优势，生效后消失）。")
    }
  }
}
hint("天河星图：曳光弹：需持握星图；可用 1 攻击动作或 1 附赠动作作为攻击动作使用（消耗 30PP）。")
`
  }),
  extra({
    id: 'official.class.qi-xi',
    name: '奇袭',
    desc: '刺客动作（1 反应）：看见目标准备攻击/施加负面效果前，对其发动一次不造成伤害的近战或远程攻击；目标感知豁免（敏捷 DC）失败则其动作被打断（不返还资源）；需消耗本回合偷袭机会；3m 内近战可耗等量移动力位移且不招致借机。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '偷袭条件', label: '不满足 / 满足 / 满足且躲藏隐形', type: 'string', default: '满足' }
    ],
    cast: `
const mode = String(偷袭条件)
if (targets.length === 0) hint("奇袭：请选择正准备攻击或施加负面效果的目标。")
for (const t of targets) {
  const svOpts = {}
  if (mode === "不满足") svOpts.adv = 1
  else if (mode === "满足且躲藏隐形") svOpts.dis = 1
  if (!save(t, "感知", svOpts).ok) {
    hint("奇袭：攻击不造成伤害；" + t.name + " 感知豁免失败 → 其该次动作被打断（不返还相关资源；消耗本回合偷袭机会）。")
  } else {
    hint("奇袭：攻击不造成伤害；" + t.name + " 感知豁免成功，动作未被打断（当目标不满足偷袭条件时其豁免具有优势）。")
  }
}
hint("奇袭：若处于目标 3m 内使用近战奇袭，可立即消耗等量移动力位移至目标身旁（不招致借机攻击，可能使目标获得受威胁并使攻击劣势/挡住非穿透光束或飞行物）。")
`
  }),
  extra({
    id: 'official.class.yu-zhou-yu-zhao-xiong-zhao',
    name: '宇宙预兆：凶兆',
    desc: '星辰求索者动作（1 反应，每短休 3 次）：自身 6m 内可见生物进行攻击掷骰/技术检定/豁免检定时，投 d4 并从结果中减去该值。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
const v = Number(dice("1d4")) || 0
hint("宇宙预兆：凶兆：投 d4 = " + v + " → 请将 6m 内可见生物本次攻击掷骰/技术检定/豁免检定结果减去 " + v + "（消耗 1 反应与 1 次，每短休 3 次）。")
`
  }),
  extra({
    id: 'official.class.yu-zhou-yu-zhao-ji-zhao',
    name: '宇宙预兆：吉兆',
    desc: '星辰求索者动作（1 反应，每短休 3 次）：自身 6m 内可见生物进行攻击掷骰/技术检定/豁免检定时，投 d4 并将该值加到结果中。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `
const v = Number(dice("1d4")) || 0
hint("宇宙预兆：吉兆：投 d4 = " + v + " → 请将 6m 内可见生物本次攻击掷骰/技术检定/豁免检定结果加上 " + v + "（消耗 1 反应与 1 次，每短休 3 次）。")
`
  }),
  extra({
    id: 'official.class.su-di-ke-xing',
    name: '宿敌克星',
    desc: '游侠动作（冷却 3 回合）：攻击宿敌时，可令本次攻击伤害修正 +0.5 或获得 +1 优势。',
    ring: null,
    metaExtra: { cooldown: 3 },
    target: { mode: 'self' },
    params: [{ key: '效果', label: '伤害修正 / 优势', type: 'string', default: '伤害修正' }],
    cast: `
if (String(效果) === "优势") {
  nextAttackMod(caster, { adv: 1, uses: 1 })
  hint("宿敌克星：对宿敌的本次攻击获得 +1 优势（已注入下一次攻击；冷却 3 回合）。")
} else {
  nextAttackMod(caster, { modifier: 0.5, uses: 1 })
  hint("宿敌克星：对宿敌的本次攻击伤害修正 +0.5（已注入下一次攻击；冷却 3 回合）。")
}
`
  }),
  extra({
    id: 'official.class.cha-bu-duo-wa-wa-zuo-ye-guang-dan',
    name: '差不多娃娃座：曳光弹',
    desc: '星辰求索者动作（1 攻击动作或 1 附赠动作当攻击动作，PP 30，12m，1 轮）：对目标进行一次远程治疗，命中时获得 80 威力治疗并进入 1 回合「曳光弹·疗」状态（受到的下一次攻击具有劣势，而后消失）。',
    ring: 1,
    power: 80,
    elemType: '光耀',
    psType: '物理',
    costPP: 30,
    target: { mode: 'manual' },
    statuses: [st('曳光弹·疗', { lossOnTurn: 1, underAttackMdf: -2, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  heal(t, 80, { power: true })
  status(t, "曳光弹·疗", 1)
  hint("差不多娃娃座：曳光弹：" + t.name + " 获得 80 威力治疗并进入 1 回合「曳光弹·疗」（受到的下一次攻击具有劣势，而后效果消失；消耗 30PP）。")
}
`
  }),
  extra({
    id: 'official.class.xin-ling-chuan-song',
    name: '心灵传送',
    desc: '波导之刃动作（1 附赠动作，消耗 1 波导骰）：将波导之刃投掷到至多 2×波导骰结果米处可见未占据空间，不消耗移动力传送至该位置（不招致借机），波导之刃消失。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '波导骰', label: '本次消耗的波导骰结果', type: 'number', default: 4 }],
    cast: `
const d = Math.max(0, Number(波导骰) || 0)
hint("心灵传送：消耗 1 附赠动作与 1 波导骰（" + d + "）→ 可传送至至多 " + d * 2 + "m 内一处可见未占据空间（不消耗移动力、不招致借机攻击；请手动移动棋子；波导之刃消失）。")
`
  }),
  extra({
    id: 'official.class.kuai-shou',
    name: '快手',
    desc: '盗贼动作（冷却 1 回合）：敏捷近战偷袭后，目标力量或敏捷豁免（敏捷 DC）失败：缴械一件物品，或使其下一次攻击获得优势 1 回合（二选一）；40 级缴械后可把物品移开至多 3m；90 级豁免劣势；60 级每回合一次可免费使用疾走/躲藏/撤离之一。',
    ring: null,
    metaExtra: { cooldown: 1 },
    params: [
      { key: '模式', label: '缴械 / 下一次攻击优势 / 疾走躲藏撤离', type: 'string', default: '缴械' },
      { key: '等级', label: '角色等级（40/60/90 解锁强化）', type: 'number', default: 1 }
    ],
    cast: `
const lv = Number(等级) || 0
if (String(模式) === "疾走躲藏撤离") {
  if (lv < 60) hint("快手：60 级起才可每回合一次免费使用疾走、躲藏、撤离之一。")
  else hint("快手：每回合一次，可不消耗任何资源使用疾走、躲藏和撤离中的一个（请手动处理）。")
} else if (targets.length === 0) {
  hint("快手：请选择被你敏捷近战偷袭的目标。")
} else {
  for (const t of targets) {
    const svOpts = {}
    if (lv >= 90) svOpts.dis = 1
    if (String(模式) === "下一次攻击优势") {
      nextAttackMod(t, { dis: 1, uses: 1 })
      hint("快手：" + t.name + " 获得 1 回合「受到的下一次攻击具有优势」（已注入下一次攻击劣势为目标的近似；请确认目标豁免结果）。")
    } else if (!save(t, "敏捷", svOpts).ok) {
      hint("快手：" + t.name + " 豁免失败 → 缴械其一件物品（" + (lv >= 40 ? "并可将该物品移开至多 3m。" : "40 级起可移动被缴械物品至多 3m。") + "）")
    } else {
      hint("快手：" + t.name + " 豁免成功，可选择改为让其下一次攻击具有优势（请手动）。")
    }
  }
}
`
  })
]
