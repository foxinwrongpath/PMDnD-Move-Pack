/** PMDnD 官方包 · 游荡者/游荡者范型 & 游侠/游侠范型（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra, st, stA } from '../extras-kit'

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
  }),
  extra({
    id: 'official.class.ji-qiao-jie-ji-gong-sha',
    name: '技巧：借机攻杀',
    desc: '猎人动作（1 附赠动作，自身，1 回合）：进入施加掩护状态，使触及内其他友方获得接受掩护状态（离开触及即结束）；若期间成功进行一次掩护（攻击效果转移），可立即以 1 反应作为 1 动作对攻击方发动武器/徒手攻击。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("技巧：借机攻杀：消耗 1 附赠动作进入施加掩护状态，当前触及内其他友方获得接受掩护状态至你下回合开始（离开触及立即结束）；若期间成功进行掩护（攻击效果转移），可立即用 1 反应作为 1 动作对攻击方发动一次武器/徒手攻击（含视为武器/徒手攻击的招式）。") `
  }),
  extra({
    id: 'official.class.ji-qiao-xing-yao-xing-tai',
    name: '技巧：星耀形态',
    desc: '星辰求索者动作（1 附赠动作 + 1 星耀充能，每长休 2 次，自身，10 分钟）：进入星耀形态（2m 明亮/4m 微光），可选三星座增益；可附赠切换星座；进入/切换后可免费使用固定 1 环曳光弹（额外伤害修正 -3，总 -4）；110 级回合开始可免费变更星座。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '星座', label: '星辰求索者星座', type: 'string', default: '弓箭手' }],
    statuses: [st('星耀形态', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
status(caster, "星耀形态", 1)
hint("技巧：星耀形态：消耗 1 附赠动作与 1 星耀充能，进入 10 分钟星耀形态（2m 明亮/4m 微光；当前星座：" + 星座 + "）；可用 1 附赠动作切换星座；进入/切换后可免费使用固定 1 环曳光弹（伤害修正总计 -4）；110 级回合开始可免费变更星座；解除/失能/死亡/再次使用提前结束。")
`
  }),
  extra({
    id: 'official.class.ji-qiao-ji-bao-cu-sheng',
    name: '技巧：棘雹簇生',
    desc: '游侠动作（1 附赠动作）：下一次远程攻击命中时，除正常威力外，主目标及周围 1.5m 内所有生物敏捷豁免，失败受 40 威力物理穿刺伤害（自选属性；60 级 55、100 级 70）。',
    ring: null,
    power: 40,
    elemType: '无属性',
    psType: '物理',
    target: { mode: 'self' },
    params: [
      { key: '属性', label: '选择的伤害属性', type: 'string', default: '无属性' },
      { key: '等级', label: '角色等级（60/100 提升威力）', type: 'number', default: 1 }
    ],
    aim: { shape: 'circle', range: 1.5, side: 'any', centered: true },
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 70 : lv >= 60 ? 55 : 40
nextAttackMod(caster, { tags: ["棘雹簇生"], uses: 1 })
hint("技巧：棘雹簇生：消耗 1 附赠动作；下一次远程攻击命中时对主目标及周围 1.5m 内所有生物触发敏捷豁免，失败受 " + p + " 威力「" + 属性 + "」物理穿刺伤害（不继承攻击动作 -1 修正；请手动结算）。")
`
  }),
  extra({
    id: 'official.class.ji-qiao-qi-xi-zhi-ren',
    name: '技巧：气息之刃',
    desc: '气息纵者动作（冷却 1 回合）：攻击命中目标后使其获得 2 层气息（70 级 3、110 级 4；上限 10）；气息状态每回合开始受 25 威力气息属性特殊伤害（70 级 50、110 级 75）；攻击带气息目标时每层伤害修正 +0.1（至多 +1），可消耗气息获得优势/命中减值无效/暴击阈值 -1。',
    ring: null,
    power: 25,
    elemType: '无属性',
    psType: '特殊',
    metaExtra: { cooldown: 1 },
    target: { mode: 'manual' },
    params: [
      { key: '属性', label: '你的气息属性', type: 'string', default: '无属性' },
      { key: '等级', label: '角色等级（70/110 提升层数与威力）', type: 'number', default: 1 }
    ],
    statuses: [
      stA('气息', {
        stack: 1,
        lossOnTurn: 0,
        maxStack: 10,
        damageOnTurn: { power: 25, elemType: '无属性' },
        tags: ['负面']
      })
    ],
    cast: `
const lv = Number(等级) || 0
const elem = String(属性 || "无属性")
const layers = lv >= 110 ? 4 : lv >= 70 ? 3 : 2
for (const t of targets) {
  const cur = Number(t.status("气息")) || 0
  const add = Math.max(0, Math.min(10 - cur, layers))
  if (add > 0) status(t, "气息", add)
  const mod = Math.min(1, cur * 0.1)
  hint("技巧：气息之刃：" + t.name + " 获得 " + add + " 层「气息」（当前 " + (cur + add) + "/10）；攻击其每层伤害修正 +0.1 至多 +1（本次约 +" + mod.toFixed(1) + "）；每回合开始受 " + (lv >= 110 ? 75 : lv >= 70 ? 50 : 25) + " 威力「" + elem + "」属性特殊伤害（原始掷骰 10）；可消耗气息获优势/命中无效/暴击阈值 -1。")
}
`
  }),
  extra({
    id: 'official.class.ji-qiao-lie-ren-yin-ji',
    name: '技巧：猎人印记',
    desc: '游侠动作（1 附赠动作，12m）：指定目标获得猎人印记（至目标死亡，可随时解除，同时最多 1 个；60 级 2 个/100 级 3 个）；你攻击其 +1（60 级 +2/100 级 +3），其攻击你 -1（-2/-3）；宿敌翻倍。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（60/100 强化）', type: 'number', default: 1 }],
    statuses: [st('猎人印记', { lossOnTurn: 0, underAttackMdf: 1, onAttackMdf: -1, tags: ['状态'] })],
    cast: `
const lv = Number(等级) || 0
const bonus = lv >= 100 ? 3 : lv >= 60 ? 2 : 1
for (const t of targets) {
  status(t, "猎人印记", 1)
  hint("技巧：猎人印记：" + t.name + " 获得猎人印记（至死亡；同时最多 " + (lv >= 100 ? 3 : lv >= 60 ? 2 : 1) + " 个）；你攻击其 +" + bonus + "、其攻击你 -" + bonus + "（宿敌翻倍；请手动调整）。")
}
`
  }),
  extra({
    id: 'official.class.ji-qiao-po-mie-hu-dun',
    name: '技巧：破灭护盾',
    desc: '猎人动作（1 附赠动作）：充能下一次攻击；命中带护盾目标时每 1 点伤害消耗护盾 2 点 HP（溢出伤害不转移，与类似效果取最高）；对魔法屏障进行关键属性对抗检定（DC = 创造者施法关键属性检定 + 屏障环位），成功破坏。',
    ring: null,
    target: { mode: 'self' },
    cast: `nextAttackMod(caster, { tags: ["破灭护盾"], uses: 1 })
hint("技巧：破灭护盾：消耗 1 附赠动作，充能下一次攻击：命中带护盾目标时每 1 点伤害消耗 2 点护盾 HP（溢出伤害不转移，与类似效果取最高）；对魔法屏障用本次攻击关键属性对抗（对方施法关键属性检定 + 屏障环位），成功破坏。")`
  }),
  extra({
    id: 'official.class.ji-qiao-fan-teng-lang-yong',
    name: '技巧：翻腾浪涌',
    desc: '集群牧者动作（1 附赠动作 + 1 翻腾浪涌充能，每长休 3 次，自身，10 回合）：每回合获得 3m 可飞行移动力；集群助力推距 +0.5m 且目标力量豁免劣势；可结束状态使额外 +1.5m 且豁免成功也推动 2m；失能提前结束。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    target: { mode: 'self' },
    statuses: [st('翻腾浪涌', { lossOnTurn: 1, movMdf: 3, tags: ['增益'] })],
    cast: `
status(caster, "翻腾浪涌", 10)
hint("技巧：翻腾浪涌：消耗 1 附赠动作与 1 翻腾浪涌充能，进入 10 回合状态：每回合获得 3m 可飞行移动力（已附加 movMdf +3），集群助力推距额外 +0.5m 且目标力量豁免劣势；可结束状态使再额外 +1.5m 且豁免成功也推动 2m；失能提前结束。")
`
  }),
  extra({
    id: 'official.class.ji-qiao-xu-wu-qi-xi',
    name: '技巧：虚无气息',
    desc: '幽域追踪者动作（自身，1 回合）：若从上回合结束至本回合结束未豁免、未造成/受到伤害且未迫使豁免，则本回合结束时获得隐形至下下回合开始并不耗移动力移动至多 2m；攻击或施法显形。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("技巧：虚无气息：若从上回合结束到本回合结束未进行任何豁免、未造成/受到伤害、未迫使任何目标豁免 → 本回合结束时可获得持续到下下回合开始的隐形，并不消耗移动力移动至多 2m；攻击或施法时立即显形（请手动处理）。")`
  }),
  extra({
    id: 'official.class.ji-qiao-you-bu-da-ji',
    name: '技巧：诱捕打击',
    desc: '游侠动作（1 附赠动作）：攻击命中后令目标力量豁免，失败受魔法藤蔓束缚 1 回合（大型及以上优势）；束缚目标每回合开始受 20 威力物理穿刺伤害并可再力量豁免解除（60 级 35、100 级 50）。',
    ring: null,
    power: 20,
    elemType: '无属性',
    psType: '物理',
    target: { mode: 'manual' },
    params: [
      { key: '属性', label: '选择的自选属性', type: 'string', default: '无属性' },
      { key: '等级', label: '角色等级（60/100 提升威力）', type: 'number', default: 1 }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 100 ? 50 : lv >= 60 ? 35 : 20
for (const t of targets) {
  if (!save(t, "力量").ok) {
    status(t, "束缚", 1)
    hint("技巧：诱捕打击：" + t.name + " 力量豁免失败 → 被魔法藤蔓束缚 1 回合（大型及以上豁免优势）；每回合开始受 " + p + " 威力「" + 属性 + "」物理穿刺伤害并可再力量豁免解除（队友可协助）。")
  } else {
    hint("技巧：诱捕打击：" + t.name + " 力量豁免成功，藤蔓立即枯萎。")
  }
}
`
  }),
  extra({
    id: 'official.class.ji-qiao-zhui-lie-yin-ji',
    name: '技巧：追猎印记',
    desc: '猎人动作（1 附赠动作，12m）：同猎人印记，并额外无视目标躲藏/隐形（可用附赠动 location 告知队友）、对目标所有攻击优势且目标对你攻击劣势、有路径即可自动寻路命中并无视掩护；最多同时 1 个；110 级攻击命中减值无效。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（60/100 强化加成）', type: 'number', default: 1 }],
    statuses: [st('追猎印记', { lossOnTurn: 0, underAttackMdf: 2, onAttackMdf: -2, tags: ['状态'] })],
    cast: `
const lv = Number(等级) || 0
const bonus = lv >= 100 ? 3 : lv >= 60 ? 2 : 1
for (const t of targets) {
  status(t, "追猎印记", 1)
  hint("技巧：追猎印记：" + t.name + " 获得追猎印记（同时最多 1 个；你攻击其 +" + bonus + " 且具有优势，其攻击你 -" + bonus + " 且具有劣势；你可无视其躲藏/隐形与掩护，远程轨迹攻击可自动寻路命中；110 级命中减值无效）。")
}
`
  }),
  extra({
    id: 'official.class.ji-qiao-lin-jie-da-ji',
    name: '技巧：邻接打击',
    desc: '猎人动作（1 附赠动作，L3）：进行攻击后，将附赠动作作为 1 攻击动作，对目标 1.5m 内且在射程内的另一生物发动一次主手武器攻击或徒手打击（含视为武器/徒手攻击的招式）。',
    ring: null,
    params: [
      { key: '威力', label: '该次主手武器/徒手攻击威力', type: 'number', default: 50 },
      { key: '属性', label: '伤害属性', type: 'string', default: '无属性' },
      { key: '性相', label: '伤害性相', type: 'string', default: '钝击' }
    ],
    cast: `
const p = Math.max(0, Number(威力) || 0)
for (const t of targets) damage(t, p, { type: 属性, aspect: 性相, upcastBonus: false })
hint("技巧：邻接打击：以 1 附赠动作作为 1 攻击动作，对目标 1.5m 内且在射程内的另一生物发动主手武器/徒手攻击（威力 " + p + " " + 属性 + " " + 性相 + "；请确认射程与目标条件）。")
`
  }),
  extra({
    id: 'official.class.ji-qiao-ji-qun-zhu-li',
    name: '技巧：集群助力',
    desc: '集群牧者动作（12m，立即）：完整攻击命中后对目标追加 20 威力无属性物理穿刺伤害（感知；70 级 30、110 级 40）；目标力量豁免（感知 DC）失败可被水平推动至多 1.5m（110 级 2m），并可推动你或 3m 内友方 1.5m；70 级可令失败目标倒地；110 级回避 +2 可叠加 1 回合。',
    ring: null,
    power: 20,
    elemType: '无属性',
    psType: '物理',
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（70/110 提升威力与效果）', type: 'number', default: 1 }],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 110 ? 40 : lv >= 70 ? 30 : 20
const dist = lv >= 110 ? 2 : 1.5
for (const t of targets) {
  damage(t, p, { type: "无属性", aspect: "穿刺", attack: "物攻", mod: "感知", def: "物防", noAttackRoll: true, upcastBonus: false })
  if (!save(t, "力量").ok) {
    push(t, dist)
    if (lv >= 70) status(t, "倒地", 1)
    hint("技巧：集群助力：" + t.name + " 力量豁免失败 → 被向选定方向水平推动至多 " + dist + "m（不招致借机）" + (lv >= 70 ? "并倒地" : "") + "。")
  } else {
    hint("技巧：集群助力：" + t.name + " 受到 " + p + " 威力无属性物理穿刺伤害，力量豁免成功未被推动。")
  }
}
if (lv >= 110) attrMod(caster, "闪避", 2)
hint("集群助力：可同时让集群推动你或 3m 内一名友方 1.5m（不招致借机）；110 级回避 +2（可叠加 1 回合，已追加 2 点闪避请手动到期移除）。")
`
  }),
  extra({
    id: 'official.class.zhi-yin-zhi-feng',
    name: '指引之风',
    desc: '风语旅者动作（冷却 1 回合，12m）：每回合各一次：攻击命中某目标时额外造成 40 威力飞行物理挥砍伤害（70 级 50/110 级 60）；武器攻击原始掷骰 ≤5 时可改攻原目标周围 1.5m 内（70 级 3m/110 级 6m）且在攻击范围内的另一敌人并重掷攻击骰；70 级起 ≥6 层起风/气压上升时可无视阻挡与掩护。',
    ring: null,
    power: 40,
    elemType: '飞行',
    psType: '物理',
    metaExtra: { cooldown: 1 },
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（70/110 提升威力与范围）', type: 'number', default: 1 },
      { key: '模式', label: '附伤 / 改道', type: 'string', default: '附伤' }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 110 ? 60 : lv >= 70 ? 50 : 40
if (String(模式) === "改道") {
  hint("指引之风（改道）：当武器攻击原始掷骰 ≤5 时，可改攻原目标周围 " + (lv >= 110 ? 6 : lv >= 70 ? 3 : 1.5) + "m 内且在攻击范围内的另一敌人并重掷攻击骰（必须采用新结果）；70 级起 ≥6 层起风/气压上升时远程飞行轨迹攻击可无视阻挡与掩护（请手动处理）。")
} else {
  if (targets.length === 0) hint("指引之风（附伤）：请选择攻击命中的目标。")
  for (const t of targets) {
    damage(t, p, { type: "飞行", aspect: "挥砍", attack: "物攻", mod: "感知", def: "物防", noAttackRoll: true, upcastBonus: false })
    hint("指引之风：" + t.name + " 额外受到 " + p + " 威力飞行物理挥砍伤害（感知；不继承攻击动作 -1 修正）。")
  }
}
`
  }),
  extra({
    id: 'official.class.xing-yao-xing-tai-cha-bu-duo-wa-wa-zuo',
    name: '星耀形态：差不多娃娃座',
    desc: '星辰求索者动作（6m，立即）：施展 ≥1 环恢复 HP 的招式/法术（不含吸取）时，可对你或 6m 内另一生物额外造成 60 威力治疗（110 级 80；光耀，感知）；曳光弹可将伤害改为等量治疗且附加效果改为目标 1 回合内下一次攻击具有劣势。',
    ring: null,
    power: 60,
    elemType: '光耀',
    psType: '物理',
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（110 级提升治疗威力）', type: 'number', default: 1 }],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 110 ? 80 : 60
if (targets.length === 0) hint("星耀形态：差不多娃娃座：请选择你或 6m 内另一生物。")
for (const t of targets) {
  heal(t, p, { power: true })
  hint("星耀形态：差不多娃娃座：" + t.name + " 额外获得 " + p + " 威力治疗（光耀，感知；视为该次治疗的一部分并继承增益/减益；曳光弹可改为等量治疗并令目标下一次受击劣势 1 回合）。")
}
`
  }),
  extra({
    id: 'official.class.ji-xiao-qian-xing',
    name: '极效潜行',
    desc: '盗贼动作（1 附赠动作，每短休 1 次，自身，10 回合）：进入隐形状态 10 回合；期间发动攻击或施放法术则隐形终止；受到伤害不终止；90 级每短休 2 次。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    statuses: [st('极效潜行', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
status(caster, "极效潜行", 10)
hint("极效潜行：消耗 1 附赠动作进入隐形状态 10 回合；攻击或施法时隐形终止；受到伤害不会终止（90 级每短休 2 次）。")
`
  }),
  extra({
    id: 'official.class.liang-shang-jun-zi',
    name: '梁上君子',
    desc: '盗贼动作（1 附赠动作，触及）：触碰一名友方，消耗至多等于其最大移动力的移动力，给予其等量移动力（不计入 1 倍移动力）；目标回合中立即获得，否则下回合开始获得。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '移动力', label: '要转移的移动力（不超过目标最大移动力）', type: 'number', default: 0 }],
    cast: `
const d = Math.max(0, Math.floor(Number(移动力) || 0))
if (targets.length === 0) hint("梁上君子：请选择触及范围内一名友方。")
for (const t of targets) {
  if (d > 0) {
    resource(caster, "mov", -d)
    resource(t, "mov", d)
  }
  hint("梁上君子：" + t.name + " 获得额外 " + d + " 点移动力（不计入其 1 倍移动力；目标回合中立即获得，否则下回合开始获得；消耗你等量移动力，不超过目标最大移动力）。")
}
`
  }),
  extra({
    id: 'official.class.qi-xi-jing-tong',
    name: '气息精通',
    desc: '气息纵者动作（1 附赠动作，12m）：12m 内拥有你气息的目标 HP 归 0 时，可立即将其全部气息层数转移给 12m 内可见的若干目标（无需动作）；自己回合可用 1 附赠动作将一名拥有你气息的目标的任意层数分配给 12m 内若干可见目标。',
    ring: null,
    target: { mode: 'manual' },
    cast: `hint("气息精通：12m 内拥有你气息的目标 HP 归 0 时，可立即将其身上全部气息层数转移给 12m 内可见的若干目标（无需动作）；自己回合内也可用 1 附赠动作将一名拥有你气息的目标的任意层数分配给 12m 内若干可见目标（请手动调整气息层数）。") `
  }),
  extra({
    id: 'official.class.fa-shi-zhi-shou-zha-shu',
    name: '法师之手·诈术',
    desc: '诡术师动作（1 附赠动作，12m）：生成隐形法师之手（微型、触及 1.5m、力 = 10+智力调整值；90 级改用智力；基础移动力 = 智力调整值至少 3m；距你 ≤12m）；可附赠动作移动并执行拾放、盗贼工具、徒手/武器普通攻击、协助或重新隐形；40 级起可持轻型近战武器（仅用其力量）。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '威力', label: '法师之手武器/徒手攻击威力', type: 'number', default: 0 }],
    statuses: [st('法师之手·诈术', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
status(caster, "法师之手·诈术", 1)
const str = Math.max(10, 10 + Math.floor((Number(caster.mod("智力")) || 0)))
const mov = Math.max(3, Number(caster.mod("智力")) || 3)
hint("法师之手·诈术：生成隐形法师之手（微型，触及 1.5m，力量 " + str + "（90 级起改用智力且至少 10），基础移动力 " + mov + "m，距你 ≤12m）；可用 1 附赠动作移动并执行：拾取/放置物件、盗贼工具撬锁/解陷阱、徒手/武器普通攻击或协助（威力参数：" + 威力 + "）、重新隐形；40 级起可持轻型近战武器（仅用其力量）；视为永久近地飞行、无敌状态，攻击命中/范围伤害会解除其隐形；你死亡或失去意识则消失。")
`
  }),
  extra({
    id: 'official.class.fa-shi-zhi-shou-zha-shu-gan-rao',
    name: '法师之手·诈术：干扰',
    desc: '诡术师动作（1 反应）：法师之手触及内目标即将攻击或使用招式/法术时，令其攻击获得劣势（或该招式豁免目标获得优势）；使用后法师之手显形；90 级起显形时仍可使用。',
    ring: null,
    target: { mode: 'manual' },
    cast: `
if (targets.length === 0) hint("法师之手·诈术：干扰：请选择法师之手触及范围内即将行动的目标。")
for (const t of targets) {
  nextAttackMod(t, { dis: 1, uses: 1 })
  hint("法师之手·诈术：干扰：消耗 1 反应，使 " + t.name + " 的攻击获得劣势（已注入下一次攻击；若为招式/法术则其豁免目标具有优势，请手动应用）；使用后法师之手显形（显形时不可用，90 级起可用）。")
}
`
  }),
  extra({
    id: 'official.class.fa-shi-zhi-shou-zha-shu-shuai-ban',
    name: '法师之手·诈术：摔绊',
    desc: '诡术师动作（1 反应）：敌方移动或使用冲刺类招式经过法师之手触及时，令其敏捷豁免（法师之手力量 DC），失败则倒地且冲刺招式被打断（不返还资源）；使用后法师之手显形；90 级起显形可用但目标豁免优势。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '手显形', label: '法师之手已显形（90 级起可用但目标豁免优势）', type: 'bool', default: false },
      { key: '等级', label: '角色等级（90 级强化）', type: 'number', default: 1 }
    ],
    cast: `
const lv = Number(等级) || 0
if (手显形 && lv < 90) hint("法师之手·诈术：摔绊：显形状态下 90 级前无法使用。")
else {
  for (const t of targets) {
    const svOpts = {}
    if (手显形 && lv >= 90) svOpts.adv = 1
    if (!save(t, "敏捷", svOpts).ok) {
      status(t, "倒地", 1)
      hint("法师之手·诈术：摔绊：" + t.name + " 敏捷豁免失败 → 倒地；若其正在使用冲刺类招式则被打断且不返还资源（法师之手显形）。")
    } else {
      hint("法师之手·诈术：摔绊：" + t.name + " 敏捷豁免成功。")
    }
  }
}
`
  }),
  extra({
    id: 'official.class.bo-dao-dou-peng',
    name: '波导斗篷',
    desc: '波导之刃动作（1 附赠动作，隐形至多 1 小时）：进入隐形，攻击或施法时显形；每长休免费 1 次，此外每次使用需消耗 1 枚波导骰。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '消耗波导骰', label: '已用尽每长休免费次数，改为消耗 1 枚波导骰', type: 'bool', default: false }],
    cast: `
resource(caster, "bonusAction", -1)
status(caster, "隐形", 600)
if (消耗波导骰) hint("波导斗篷：消耗 1 附赠动作与 1 枚波导骰，进入隐形（至多 1 小时 / 600 回合）；攻击或施法时随即显形（可主动解除，无需动作）。")
else hint("波导斗篷：消耗 1 附赠动作，使用每长休 1 次的免费次数进入隐形（至多 1 小时 / 600 回合）；攻击或施法时随即显形（可主动解除，无需动作）；免费次数用尽后每次须消耗 1 枚波导骰。")
`
  }),
  extra({
    id: 'official.class.bo-dao-tou-ji-shu-bo-dao-zhi-ren',
    name: '波导骰计数（波导之刃）',
    desc: '波导之刃动作（4/4 枚 d4，每长休）：波导骰共 4 枚 d4；完成长休时重获所有已消耗的波导骰，完成短休时重获 1 枚已消耗的波导骰。',
    ring: null,
    metaExtra: { maxCharge: 4, chargeAt: '每长休' },
    target: { mode: 'self' },
    cast: `hint("波导骰计数（波导之刃）：共有 4 枚 d4 波导骰；完成长休时重获全部已消耗波导骰，完成短休时重获 1 枚已消耗波导骰（剩余次数见次数面板）。") `
  }),
  extra({
    id: 'official.class.xiao-sa-qi-zhi',
    name: '潇洒气质',
    desc: '风流剑客动作（1 动作，12m）：对 12m 内能听到并理解你的生物进行魅力对抗感知（战斗外可改为游说对抗洞悉）；成功则敌方陷入 10 回合「潇洒气质：被魅惑」（否则非敌方陷入 10 回合魅惑）：对除你之外的目标攻击劣势且不能对其借机；队友攻击/法术影响它或你与其距离超过 12m 时提前结束，提前结束时变为 10 层迷离。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '模式', label: '战斗（魅力对抗感知）/ 战斗外（游说对抗洞悉）', type: 'string', default: '战斗' }],
    statuses: [st('潇洒气质：被魅惑', { lossOnTurn: 1, tags: ['负面', '魅惑'] })],
    cast: `
if (targets.length === 0) hint("潇洒气质：请选择 12m 内一名能听到并理解你的生物。")
for (const t of targets) {
  const outOfCombat = String(模式) === "战斗外"
  const mine = check(caster, outOfCombat ? "游说" : "魅力")
  const theirs = check(t, outOfCombat ? "洞悉" : "感知")
  if (mine.total >= theirs.total) {
    if (isEnemy(caster, t)) {
      status(t, "潇洒气质：被魅惑", 10)
      hint("潇洒气质：" + (outOfCombat ? "游说对抗洞悉" : "魅力对抗感知") + "成功（" + mine.total + " ≥ " + theirs.total + "）→ " + t.name + " 陷入 10 回合「潇洒气质：被魅惑」：对除你之外其他目标的攻击具有劣势，且不能对除你之外的目标进行借机攻击；队友攻击或用法术影响它、或你与其距离超过 12m 时提前结束，自然结束/提前结束时变为 10 层迷离。")
    } else {
      status(t, "魅惑", 10)
      hint("潇洒气质：" + (outOfCombat ? "游说对抗洞悉" : "魅力对抗感知") + "成功（" + mine.total + " ≥ " + theirs.total + "）→ 非敌方目标 " + t.name + " 陷入 10 回合魅惑。")
    }
  } else {
    hint("潇洒气质：" + (outOfCombat ? "游说对抗洞悉" : "魅力对抗感知") + "失败（你 " + mine.total + " < 对方 " + theirs.total + "），无效果。")
  }
}
`
  }),
  extra({
    id: 'official.class.lie-ren-ji-qiao-dun-shu',
    name: '猎人技巧：遁术',
    desc: '游侠动作（1 附赠动作，30PP，自身，1 分钟）：在擅长地形中进入 10 回合隐形，隐形状态下移动不招致借机攻击，攻击或施法时随即显形；每长休可用次数 = 感知调整值（至少 1 次）；非擅长地形需驻留至少 7 天才能使用。',
    ring: null,
    costPP: 30,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [{ key: '擅长地形', label: '当前处于擅长地形', type: 'bool', default: true }],
    statuses: [st('遁术·无踪', { lossOnTurn: 1, noOpportunity: true, tags: ['增益'] })],
    cast: `
const wis = Math.max(1, Number(caster.mod("感知")) || 0)
if (!擅长地形) {
  hint("猎人技巧：遁术：当前为非擅长地形，需在此地驻留至少 7 天才能使用。")
} else {
  resource(caster, "bonusAction", -1)
  resource(caster, "pp", -30)
  status(caster, "隐形", 10)
  status(caster, "遁术·无踪", 10)
  hint("猎人技巧：遁术：消耗 1 附赠动作与 30PP，进入 10 回合隐形；隐形期间移动不会招致借机攻击；攻击或施法时随即显形；每长休可用次数 = 感知调整值（至少 1）= " + wis + " 次。")
}
`
  }),
  extra({
    id: 'official.class.tong-xin-fu-chou',
    name: '痛心复仇',
    desc: '危地踏行者动作（1 反应，每长休次数 = 感知调整值至少 1）：被一个攻击掷骰命中后，迫使攻击者感知豁免（游侠法术豁免 DC），失败则陷入震慑且移动力变为 0m，持续 1 回合。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'manual' },
    statuses: [st('痛心复仇·定身', { lossOnTurn: 1, cannotMove: true, movMdf: -99, tags: ['负面'] })],
    cast: `
resource(caster, "reaction", -1)
const wis = Math.max(1, Number(caster.mod("感知")) || 0)
if (targets.length === 0) hint("痛心复仇：请选择命中你的攻击者。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "震慑", 1)
    status(t, "痛心复仇·定身", 1)
    const lost = Math.max(0, Number(t.currentMov) || 0)
    if (lost > 0) resource(t, "mov", -lost)
    hint("痛心复仇：" + t.name + " 感知豁免失败 → 震慑 1 回合且移动力变为 0m（已清空当前 " + lost + "m 移动力）；每长休可用 " + wis + " 次。")
  } else {
    hint("痛心复仇：" + t.name + " 感知豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.zhi-jue-shan-bi',
    name: '直觉闪避',
    desc: '游荡者动作（反应触发）：当你能看见的生物攻击命中你时，可使用本回合未使用的动作、附赠动作、反应或移动力之一，使本次攻击掷骰获得劣势；可多次叠加，需在掷骰结果宣布前决定次数；消耗移动力时第 1、2 次各 4m，第 3 次 8m，第 4 次 16m，以此类推。',
    ring: null,
    target: { mode: 'self' },
    params: [
      { key: '资源', label: '反应 / 动作 / 附赠动作 / 移动力', type: 'string', default: '反应' },
      { key: '次数', label: '对同一次攻击使用的次数', type: 'number', default: 1 }
    ],
    cast: `
const n = Math.max(1, Math.floor(Number(次数) || 1))
const res = String(资源)
if (res === "移动力") {
  let cost = 0
  for (let i = 1; i <= n; i++) {
    cost += i <= 2 ? 4 : (i === 3 ? 8 : (i === 4 ? 16 : (i === 5 ? 32 : 64)))
  }
  resource(caster, "mov", -cost)
  hint("直觉闪避：对本次针对你的攻击掷骰施加 " + n + " 层劣势（需在掷骰结果宣布前决定；可叠加），消耗 " + cost + "m 移动力（第 1、2 次各 4m，第 3 次 8m，第 4 次 16m，以此类推）。")
} else {
  for (let i = 0; i < n; i++) resource(caster, res, -1)
  hint("直觉闪避：对本次针对你的攻击掷骰施加 " + n + " 层劣势（需在掷骰结果宣布前决定；可叠加），消耗 " + n + " 次「" + res + "」。")
}
`
  }),
  extra({
    id: 'official.class.mi-shu-she-ji',
    name: '秘术射击',
    desc: '奥术猎手动作（1 攻击动作，远程武器普通攻击）：附魔属性为 22 种伤害属性之一（短休/长休后变为无属性）；无属性时无法使用，使用招式或法术时可改为其属性一致加成属性；攻击改为使用特攻和感知调整值，以原威力造成物理穿刺与特殊穿刺两段伤害（同一次攻击掷骰，两段均伤害修正 -2）；用后附魔属性变为无属性；30 级可用副手（额外 -2），70 级原始掷骰至少 5，110 级附赠动作攻击、目标 HP≤50% 优势、≤25% 暴击阈值 -2。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '附魔属性', label: '当前附魔属性（无属性则无法使用）', type: 'string', default: '无属性' },
      { key: '威力', label: '该远程武器普通攻击威力', type: 'number', default: 50 },
      { key: '等级', label: '角色等级（30/70/110 级阶梯）', type: 'number', default: 1 },
      { key: '副手', label: '使用副手武器射击（30 级起）', type: 'bool', default: false }
    ],
    cast: `
const lv = Number(等级) || 0
const elem = String(附魔属性)
const p = Math.max(0, Number(威力) || 0)
if (!elem || elem === "无属性") {
  hint("秘术射击：附魔属性为无属性时无法使用；请先用招式或法术将附魔属性改为其属性一致加成属性，再用后重置为无属性。")
} else if (副手 && lv < 30) {
  hint("秘术射击：30 级起才可使用副手武器的秘术射击。")
} else {
  if (targets.length === 0) hint("秘术射击：请选择射程内的目标（威力请填「威力」）。")
  for (const t of targets) {
    let mod = -2
    if (副手) mod -= 2
    const opts = { type: elem, aspect: "穿刺", def: "物防", attack: "特攻", modifier: mod, upcastBonus: false }
    if (lv >= 70) opts.naturalFloor = 5
    if (lv >= 110 && Number(t.hp) <= Number(t.maxHP) * 0.5) opts.adv = 1
    if (lv >= 110 && Number(t.hp) <= Number(t.maxHP) * 0.25) opts.critThreshold = -2
    const r = damage(t, p, opts)
    if (r.hit) {
      damage(t, p, { linked: true, type: elem, aspect: "穿刺", def: "特防", attack: "特攻", modifier: mod, upcastBonus: false })
    }
    hint("秘术射击：对 " + t.name + " 发动远程武器普通攻击（改用特攻与感知调整值）" + (r.hit ? "命中" : "未命中") + "；命中则结算 " + elem + "物理穿刺与" + elem + "特殊穿刺两段各 " + p + " 威力伤害（共用同一次攻击掷骰，两段均伤害修正 -2" + (副手 ? "，副手额外 -2" : "") + "）；使用后附魔属性变为无属性。")
  }
}
`
  }),
  extra({
    id: 'official.class.jian-yu',
    name: '箭雨',
    desc: '猎人动作（1 动作）：指定一种远程武器普通攻击与射程内你能看见的一点，对该点周围 2m 范围内你选中的任意数量生物发动该攻击；需有足够弹药或 PP，每个目标独立进行攻击掷骰。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '威力', label: '所选远程武器普通攻击威力', type: 'number', default: 50 },
      { key: '属性', label: '武器伤害属性', type: 'string', default: '无属性' },
      { key: '性相', label: '武器伤害性相', type: 'string', default: '穿刺' }
    ],
    cast: `
resource(caster, "action", -1)
const p = Math.max(0, Number(威力) || 0)
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? { x: targets[0].x, y: targets[0].y } : { x: caster.x, y: caster.y }
hint("箭雨：在 " + centerPt.x + ", " + centerPt.y + " 周围 2m 范围内进行远程武器普通攻击，请选中范围内任意数量目标（每个目标独立攻击掷骰，需足够弹药/PP）。")
for (const t of targets) {
  damage(t, p, { type: 属性, aspect: 性相, upcastBonus: false })
  hint("箭雨：" + t.name + " 受到本次远程武器普通攻击结算（威力 " + p + "，独立攻击掷骰）。")
}
`
  }),
  extra({
    id: 'official.class.ce-le-bu-dong-ru-shan',
    name: '策略：不动如山',
    desc: '策士动作：目标 1 回合内的下一次属性豁免获得优势，或受到的下一次攻击伤害修正 -0.5；目标可在持续时间内自由选择触发时机与哪一种效果。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '效果', label: '诏唤优势 / 伤害减免', type: 'string', default: '豁免优势' }],
    statuses: [
      st('不动如山·豁免', {
        lossOnTurn: 1,
        abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 },
        tags: ['增益']
      }),
      st('不动如山·减伤', { lossOnTurn: 1, incomingDamageMod: -0.5, tags: ['增益'] })
    ],
    cast: `
if (targets.length === 0) hint("策略：不动如山：请选择 1 个目标。")
for (const t of targets) {
  if (String(效果) === "伤害减免") {
    status(t, "不动如山·减伤", 1)
    hint("策略：不动如山：" + t.name + " 1 回合内受到的下一次攻击伤害修正 -0.5（已附加减伤状态；目标可在持续时间内选择触发时机）。")
  } else {
    status(t, "不动如山·豁免", 1)
    hint("策略：不动如山：" + t.name + " 1 回合内的下一次属性豁免获得优势（已附加状态；目标可在持续时间内选择触发时机）。")
  }
}
`
  }),
  extra({
    id: 'official.class.ce-le-cheng-xi',
    name: '策略：乘隙',
    desc: '策士动作：对敌方目标使用协助时，可使其身上一种常规负面累积型状态层数翻倍（最多因此增加 5 层）。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '状态名', label: '常规负面累积型状态名', type: 'string', default: '流血' }],
    cast: `
const name = String(状态名)
if (targets.length === 0) hint("策略：乘隙：请选择被协助的敌方目标。")
for (const t of targets) {
  const cur = Number(t.status(name)) || 0
  const add = Math.min(cur, 5)
  if (add > 0) {
    status(t, name, add)
    hint("策略：乘隙：" + t.name + " 的「" + name + "」层数翻倍（原 " + cur + " 层 → 额外 +" + add + " 层，最多因此增加 5 层）。")
  } else {
    hint("策略：乘隙：" + t.name + " 没有「" + name + "」层数可翻倍（或该状态不是常规负面累积型状态）。")
  }
}
`
  }),
  extra({
    id: 'official.class.ce-le-luan-zhen',
    name: '策略：乱阵',
    desc: '策士动作：对敌方目标使用协助时，直到你的下回合开始，使其下一次攻击或属性豁免或属性检定获得劣势（附加时由你选择，目标身上只能同时存在一种本策略）。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '类别', label: '攻击 / 豁免 / 检定', type: 'string', default: '攻击' }],
    statuses: [
      st('乱阵·豁免', { lossOnTurn: 1, abilitySaveMdf: { 力量: -1, 敏捷: -1, 体质: -1, 智力: -1, 感知: -1, 魅力: -1 }, tags: ['负面'] }),
      st('乱阵·检定', { lossOnTurn: 1, abilityCheckMdf: { 力量: -1, 敏捷: -1, 体质: -1, 智力: -1, 感知: -1, 魅力: -1 }, tags: ['负面'] })
    ],
    cast: `
const kind = String(类别)
if (targets.length === 0) hint("策略：乱阵：请选择敌方目标。")
for (const t of targets) {
  if (kind === "豁免") {
    status(t, "乱阵·豁免", 1)
    hint("策略：乱阵：" + t.name + " 的下一次属性豁免获得劣势（已附加状态；目标身上只能同时存在一种本策略）。")
  } else if (kind === "检定") {
    status(t, "乱阵·检定", 1)
    hint("策略：乱阵：" + t.name + " 的下一次属性检定获得劣势（已附加状态；目标身上只能同时存在一种本策略）。")
  } else {
    nextAttackMod(t, { dis: 1, uses: 1, tags: ["乱阵"] })
    hint("策略：乱阵：" + t.name + " 的下一次攻击获得劣势（已注入下一次攻击；目标身上只能同时存在一种本策略）。")
  }
}
`
  }),
  extra({
    id: 'official.class.ce-le-qin-le-ru-huo',
    name: '策略：侵略如火',
    desc: '策士动作：直到你的下回合开始，目标下一次满足偷袭条件的攻击可获得你的偷袭加成（最多为你自身偷袭攻击掷骰加成的一半向下取整，不视作目标偷袭，可与目标自身偷袭叠加，被偷袭目标也须在你的协助范围内）；每回合最多使 1 个目标获得；90 级起可放弃本回合自己的偷袭机会使多个目标获得。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '游荡者等级', label: '你的游荡者等级（偷袭加值 = 2 + 等级÷10）', type: 'number', default: 1 },
      { key: '放弃本回合偷袭', label: '放弃本回合自己的偷袭（90 级起可给多个目标）', type: 'bool', default: false }
    ],
    cast: `
const lv = Number(游荡者等级) || 0
const own = 2 + Math.floor(lv / 10)
const bonus = Math.floor(own / 2)
const abandon = Boolean(放弃本回合偷袭) && lv >= 90
let count = 0
if (targets.length === 0) hint("策略：侵略如火：请选择获得该效果的目标。")
for (const t of targets) {
  if (abandon || count < 1) {
    count += 1
    nextAttackMod(t, { naturalBonus: bonus, uses: 1, tags: ["侵略如火"] })
    hint("策略：侵略如火：" + t.name + " 直到你的下回合开始，下一次满足偷袭条件的攻击获得你的偷袭加成 +" + bonus + "（你自身偷袭加值 " + own + " 的一半向下取整；该被偷袭目标也须在你的协助范围内）；每回合最多 1 个目标" + (abandon ? "；已放弃本回合自身偷袭，可给予多个目标" : "") + "。")
  }
}
`
  }),
  extra({
    id: 'official.class.ce-le-dong-ru-lei-zhen',
    name: '策略：动如雷震',
    desc: '策士动作（每短休 1 次）：使目标当前回合（若当前是其回合）或下一个回合（若当前不是）获得动作如潮的效果：获得一个额外的动作。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'manual' },
    cast: `
if (targets.length === 0) hint("策略：动如雷震：请选择目标。")
for (const t of targets) {
  resource(t, "action", 1)
  hint("策略：动如雷震：" + t.name + " 的当前回合或下一个回合获得动作如潮效果（额外 1 个动作，已追加行动资源；每短休 1 次）。")
}
`
  }),
  extra({
    id: 'official.class.ce-le-xu-ru-lin',
    name: '策略：徐如林',
    desc: '策士动作：对目标施加 65 威力护盾（任意属性，魅力）；90 级起提高到 80 威力。',
    ring: null,
    power: 65,
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（90 级起 80 威力）', type: 'number', default: 1 }],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 90 ? 80 : 65
if (targets.length === 0) hint("策略：徐如林：请选择目标。")
for (const t of targets) {
  shield(t, p, { power: true, mod: "魅力" })
  hint("策略：徐如林：" + t.name + " 获得 " + p + " 威力护盾（任意属性，魅力）。")
}
`
  }),
  extra({
    id: 'official.class.ce-le-ji-ru-feng',
    name: '策略：疾如风',
    desc: '策士动作：目标可立即消耗等量移动力移动至多 3m，期间不触发借机攻击；目标移动力不足时你可消耗自身等量移动力代为支付缺口（目标移动力足够时不能代付）。',
    ring: null,
    target: { mode: 'manual' },
    cast: `
if (targets.length === 0) hint("策略：疾如风：请选择目标。")
for (const t of targets) {
  const mov = Math.max(0, Number(t.currentMov) || 0)
  const pay = Math.min(3, mov)
  if (pay > 0) resource(t, "mov", -pay)
  const lack = 3 - pay
  let paid = 0
  if (lack > 0) {
    const own = Math.max(0, Number(caster.currentMov) || 0)
    paid = Math.min(lack, own)
    if (paid > 0) resource(caster, "mov", -paid)
  }
  setNoOpportunity(t, true)
  hint("策略：疾如风：" + t.name + " 立即移动至多 3m（不触发借机攻击；已设置不招致借机）；目标支付 " + pay + "m 移动力" + (paid > 0 ? "，不足部分由你代付 " + paid + "m 移动力" : "（目标移动力不足时可代付缺口）") + "。")
}
`
  }),
  extra({
    id: 'official.class.ce-le-xian-di',
    name: '策略：陷地',
    desc: '策士动作：对敌方目标使用协助时，使其下回合开始时仅获得最大移动力的一半，且疾走带来的移动力也仅为最大移动力的一半。',
    ring: null,
    target: { mode: 'manual' },
    statuses: [st('陷地', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
if (targets.length === 0) hint("策略：陷地：请选择敌方目标。")
for (const t of targets) {
  status(t, "陷地", 1)
  const half = Math.floor((Number(t.maxMov()) || 0) / 2)
  hint("策略：陷地：" + t.name + " 下回合开始时仅获得最大移动力的一半（" + half + "m），疾走带来的移动力也仅为最大移动力的一半。")
}
`
  }),
  extra({
    id: 'official.class.ce-le-nan-zhi-ru-yin',
    name: '策略：难知如阴',
    desc: '策士动作（每短休 1 次）：使目标进入 10 回合隐形状态；目标攻击或施法时随即显形。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'manual' },
    cast: `
if (targets.length === 0) hint("策略：难知如阴：请选择目标。")
for (const t of targets) {
  status(t, "隐形", 10)
  hint("策略：难知如阴：" + t.name + " 进入 10 回合隐形状态；其攻击或施法时随即显形（每短休 1 次）。")
}
`
  }),
  extra({
    id: 'official.class.ang-zang-ji-qiao-e-du-chao-xiao',
    name: '肮脏技巧：恶毒嘲笑',
    desc: '风流剑客动作（1 附赠动作，12m）：对 12m 内一个目标施放戏法恶毒嘲笑（魅力）；目标感知豁免失败受到 40 威力超能力特殊伤害，且本回合内你对其下一次攻击获得优势，其下一回合第一次攻击获得劣势。',
    ring: null,
    power: 40,
    elemType: '超能力',
    psType: '特殊',
    target: { mode: 'manual' },
    cast: `
resource(caster, "bonusAction", -1)
if (targets.length === 0) hint("肮脏技巧：恶毒嘲笑：请选择 12m 内一个能听见你说话的目标。")
for (const t of targets) {
  if (!save(t, "感知").ok) {
    damage(t, 40, { type: "超能力", def: "特防", attack: "特攻", mod: "魅力", noAttackRoll: true, upcastBonus: false })
    nextAttackMod(caster, { adv: 1, uses: 1, tags: ["恶毒嘲笑"] })
    nextAttackMod(t, { dis: 1, uses: 1, tags: ["恶毒嘲笑"] })
    hint("肮脏技巧：恶毒嘲笑：" + t.name + " 感知豁免失败（须能听见你说话）→ 受到 40 威力超能力特殊伤害（魅力）；本回合内你对其下一次攻击获得优势（已注入），其下一回合第一次攻击获得劣势（已注入）。")
  } else {
    hint("肮脏技巧：恶毒嘲笑：" + t.name + " 感知豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.ang-zang-ji-qiao-po-sha',
    name: '肮脏技巧：泼沙',
    desc: '风流剑客动作（1 附赠动作，触及）：对触及内一个目标造成 30 威力岩石物理钝击伤害（岩石，敏捷）；目标体质豁免（魅力 DC）失败则目盲 1 回合；90 级起威力变为 60。',
    ring: null,
    power: 30,
    elemType: '岩石',
    psType: '物理',
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（90 级起 60 威力）', type: 'number', default: 1 }],
    cast: `
resource(caster, "bonusAction", -1)
const lv = Number(等级) || 0
const p = lv >= 90 ? 60 : 30
if (targets.length === 0) hint("肮脏技巧：泼沙：请选择触及范围内一个目标。")
for (const t of targets) {
  damage(t, p, { type: "岩石", aspect: "钝击", def: "物防", attack: "物攻", mod: "敏捷", noAttackRoll: true, upcastBonus: false })
  if (!save(t, "体质").ok) {
    status(t, "目盲", 1)
    hint("肮脏技巧：泼沙：" + t.name + " 受到 " + p + " 威力岩石物理钝击伤害（敏捷），体质豁免失败 → 目盲 1 回合。")
  } else {
    hint("肮脏技巧：泼沙：" + t.name + " 受到 " + p + " 威力岩石物理钝击伤害（敏捷），体质豁免成功，未目盲。")
  }
}
`
  }),
  extra({
    id: 'official.class.ang-zang-ji-qiao-diao-zhuan-shou-wan',
    name: '肮脏技巧：调转手腕',
    desc: '风流剑客动作（1 附赠动作，触及）：需使用具有灵巧标签的主手武器，对触及内一个目标发动一次伤害修正 -2 的主手武器普通攻击（不能是视为武器攻击的招式）；目标敏捷豁免（魅力 DC）失败则被缴械，且本回合内你对其下一次攻击获得优势。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '威力', label: '该主手武器普通攻击威力', type: 'number', default: 0 },
      { key: '属性', label: '武器伤害属性', type: 'string', default: '无属性' },
      { key: '性相', label: '武器伤害性相', type: 'string', default: '挥砍' }
    ],
    cast: `
resource(caster, "bonusAction", -1)
const p = Math.max(0, Number(威力) || 0)
if (targets.length === 0) hint("肮脏技巧：调转手腕：请选择触及范围内一个目标（需持用灵巧标签主手武器）。")
for (const t of targets) {
  let hit = false
  if (p > 0) {
    const r = damage(t, p, { type: 属性, aspect: 性相, modifier: -2, upcastBonus: false })
    hit = r.hit
  }
  if (p === 0 || hit) {
    if (!save(t, "敏捷").ok) {
      nextAttackMod(caster, { adv: 1, uses: 1, tags: ["调转手腕"] })
      hint("肮脏技巧：调转手腕：" + t.name + " 被缴械，且本回合内你对其下一次攻击获得优势（已注入；主手武器普通攻击伤害修正 -2 已应用）。")
    } else {
      hint("肮脏技巧：调转手腕：" + t.name + " 敏捷豁免成功，未被缴械。")
    }
  } else {
    hint("肮脏技巧：调转手腕：对 " + t.name + " 的攻击未命中。")
  }
  hint("肮脏技巧：调转手腕：消耗 1 附赠动作作为 1 动作，发动一次主手武器普通攻击（伤害修正 -2，需灵巧标签；不能是视为武器攻击的招式）。")
}
`
  }),
  extra({
    id: 'official.class.jian-shi-zhi-yan',
    name: '鉴识之眼',
    desc: '调查员动作（1 附赠动作，自身）：可进行察觉检定侦测隐藏生物/物体，或调查检定破译线索；也可侦查周围 6m（90 级 12m）内所有可见环境与敌方目标获取信息，所有目标（含躲藏/隐形，只要在视野内）进行智力或敏捷对抗（对抗你的感知），失败获得 1 层「战术洞悉」且躲藏/隐形解除。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '模式', label: '察觉 / 调查 / 侦查', type: 'string', default: '侦查' },
      { key: '等级', label: '角色等级（90 级范围 12m）', type: 'number', default: 1 }
    ],
    statuses: [st('战术洞悉', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
resource(caster, "bonusAction", -1)
const lv = Number(等级) || 0
const mode = String(模式)
if (mode === "察觉" || mode === "调查") {
  const ck = check(caster, mode === "察觉" ? "察觉" : "调查")
  hint("鉴识之眼：" + (mode === "察觉" ? "察觉检定侦测隐藏的生物或物体" : "调查检定揭示和破译线索") + "（感知/智力检定结果 " + ck.total + "）。")
} else {
  const rad = lv >= 90 ? 12 : 6
  const mine = check(caster, "感知")
  if (targets.length === 0) hint("鉴识之眼：请选择周围 " + rad + "m 内可见的敌方目标。")
  for (const t of targets) {
    const iq = check(t, "智力")
    const dq = check(t, "敏捷")
    const theirs = Math.max(iq.total, dq.total)
    if (mine.total >= theirs) {
      status(t, "战术洞悉", 1)
      removeStatus(t, "隐形")
      hint("鉴识之眼：侦查 " + rad + "m 内目标，" + t.name + " 智力/敏捷对抗失败（对方自选最高 " + theirs + " < 你的感知 " + mine.total + "）→ 获得 1 层「战术洞悉」，且躲藏与隐形状态被解除。")
    } else {
      hint("鉴识之眼：侦查 " + rad + "m 内目标，" + t.name + " 对抗成功（" + theirs + " ≥ 你的感知 " + mine.total + "），未获得战术洞悉。")
    }
  }
  hint("鉴识之眼：侦查周围 " + rad + "m 内所有可见环境与敌方目标，可向 DM 获取目标信息（属性、能力值、行为逻辑等）。")
}
`
  }),
  extra({
    id: 'official.class.xian-jing-qiu-sheng',
    name: '险境求生',
    desc: '危地踏行者动作（6m）：战斗中当使用猎人技巧时，可选择自身周围 6m 内一名友方（可自己）给予 50 威力治疗（任意属性，感知；70 级 65、110 级 80）；此外被你的猎人技巧攻击命中或被施加猎人印记的生物，直到其下下回合开始无法从撤离动作中获得收益。',
    ring: null,
    power: 50,
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（70 级 65 / 110 级 80）', type: 'number', default: 1 }],
    aim: { shape: 'circle', range: 6, side: 'ally', centered: true },
    cast: `
const lv = Number(等级) || 0
const p = lv >= 110 ? 80 : lv >= 70 ? 65 : 50
if (targets.length === 0) hint("险境求生：请选择自身周围 6m 内一名友方单位（可以是自己）。")
for (const t of targets) {
  heal(t, p, { power: true, mod: "感知" })
  hint("险境求生：战斗中你使用猎人技巧时，可选择 6m 内友方 " + t.name + " 给予 " + p + " 威力治疗（任意属性，感知）；被你的猎人技巧攻击命中或被施加猎人印记的生物，直到其下下回合开始无法从撤离动作中获得收益。")
}
`
  }),
  extra({
    id: 'official.class.feng-ling-zhi-yi',
    name: '风灵之翼',
    desc: '风语旅者动作（1 附赠动作，自身，专注 10 分钟）：获得风灵之翼，可用 1 附赠动作免费对自己使用飞行术（0.5 倍移动力消耗飞行，最多离地 3m）；环境中至少有 6 层起风或气压上升时无需附赠动作即可触发（仍需专注）。',
    ring: null,
    target: { mode: 'self' },
    statuses: [st('风灵之翼', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
const windy = (Number(env.get("起风")) || 0) >= 6 || (Number(env.get("气压上升")) || 0) >= 6
if (!windy) resource(caster, "bonusAction", -1)
concentrate(caster)
status(caster, "风灵之翼", 1)
const extraMov = Math.floor(Number(caster.maxMov()) || 0)
resource(caster, "mov", extraMov)
hint("风灵之翼：" + (windy ? "环境中至少 6 层起风/气压上升 → 无需附赠动作" : "消耗 1 附赠动作") + "获得风灵之翼（专注 10 分钟）：可免费对自己使用飞行术（0.5 倍移动力消耗飞行，最多离地 3m，视作高空生物；已补充 " + extraMov + " 移动力近似）；专注结束仍在空中则坠落。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  removeStatus(caster, "风灵之翼")
  hint("风灵之翼：专注结束 → 失去飞行能力；若仍在空中请手动结算坠落。")
}
`
      }
    ]
  })
]
