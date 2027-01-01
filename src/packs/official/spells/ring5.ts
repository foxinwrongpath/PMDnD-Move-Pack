/**
 * PMDnD 官方包 · 法术表 5 环（ring5）
 */
import type { MoveProgram } from '../../../ir'
import { spell, st } from './kit'

export const SPELL_RING5_MOVES: MoveProgram[] = [
  spell({
    id: 'official.spell.chuan-song-fa-zhen',
    name: '传送法阵',
    ring: 5,
    elemType: '超能力',
    desc: '5 环（咒法·超能力属性，1 分钟，2m，1 轮，V/M）：画出直径 2m 传送法阵，连接已知符文序列的永久法阵，传送门维持至下下回合；一年内每日同地施放可造永久法阵。',
    cast: `
hint("传送法阵：画出直径 2m 法阵连接已知符文序列的永久法阵，传送门维持至你的下下回合开始（2 回合）；进入者出现在目标法阵 1.5m 内最近空位。一年内每日同地施放可创造永久法阵。")
remind("传送法阵", "传送门维持 2 回合。", { turns: 2, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.wei-zhuang-shu',
    name: '伪装术',
    ring: 5,
    elemType: '恶',
    desc: '5 环（幻术·恶属性，1 动作，6m，8 小时，V/S）：改变至多任意数量可见生物外观（身高 ±20%、体态、服装装备）；非自愿魅力豁免；物理检查可揭穿。',
    cast: `
hint("伪装术：改变 6m 内任意数量生物外观 8 小时（身高 ±20%/至多 20cm、体态、服装护甲武器外观等，不能改变身体结构）；非自愿目标可魅力豁免抵抗；物理检查可暴露，调查检定对抗法术 DC 可看破；可用动作提前解除。")
remind("伪装术", "持续 8 小时。", { turns: 4800, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.jia-xiang-shu',
    name: '假象术',
    ring: 5,
    elemType: '幽灵',
    desc: '5 环（幻术·幽灵属性，1 动作，自身，专注至多 1 小时，S）：自身隐形并生成同貌分身；可动作移动分身至多两倍移动力并操控言行；可附赠动作切换感官；攻击或施法终止隐形。',
    statuses: [st('假象术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "假象术", 600, { source: caster.code })
hint("假象术：你隐形并生成同貌分身，持续至专注结束；分身可用动作移动至多 2 倍移动力并说话/打手势；附赠动作可切换本体/分身感官（使用分身感官时本体目盲耳聋）；攻击或施法后隐形终止。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "假象术" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.li-chang-qiang',
    name: '力场墙',
    ring: 5,
    elemType: '力场',
    desc: '5 环（塑能·力场属性，1 动作，12m，专注至多 10 分钟，V/S/M）：创造隐形力场墙（最长 10 块 2m 方板或半径 2m 球/半球，厚 1cm），阻挡一切物理穿越；受攻击需专注豁免否则局部破碎；解离术可摧毁。',
    cast: `
concentrate(caster)
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "力场墙", radius: 2, center: centerPt, rounds: 100, maxPerOwner: 1 })
hint("力场墙：12m 内创造隐形力场墙（10 块 2m 方板或半径 2m 球/半球，厚 1cm），持续至多 10 分钟；任何事物无法物理穿越；区域被攻击时 DM 判定专注豁免，失败则破碎；解离术可立即摧毁；可延伸进反转位面。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("力场墙", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.yuan-li-fa-zhen',
    name: '原力法阵',
    ring: 5,
    elemType: '一般',
    desc: '5 环（防护·一般属性，1 动作，自身 6m 半径，专注至多 10 分钟，V）：6m 灵光内友方对抗法术/魔法效应豁免优势；成功减伤的法术改为成功不受伤害。',
    statuses: [st('原力法阵', { lossOnTurn: 0, abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 }, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "原力法阵", 100, { source: caster.code })
hint("原力法阵：6m 灵光随你移动，持续至多 10 分钟；灵光内友方对抗法术/魔法效应豁免具有优势（已对自身施加六属性豁免优势近似），成功减伤的法术改为成功不受伤害（请 DM 结算）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "原力法阵" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.fan-zhi-shan-e',
    name: '反制善恶',
    ring: 5,
    elemType: '一般',
    desc: '5 环（防护·一般属性，1 动作，自身，专注至多 1 分钟，V/S）：天界/元素/精类/邪魔/不死/迷宫幻影对你攻击劣势；可动作触碰破除附魔或动作近战驱逐（魅力豁免）。',
    statuses: [st('反制善恶', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "反制善恶", 10, { source: caster.code })
hint("反制善恶：持续至多 1 分钟，天界/元素/精类/邪魔/不死/迷宫幻影对你攻击具有劣势；动作触碰可结束被该类生物施加的魅惑/恐慌/附身；动作近战命中可尝试驱逐（其魅力豁免失败则返回原属位面，迷宫幻影直接死亡）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "反制善恶" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.qi-meng-shu',
    name: '启蒙术',
    ring: 5,
    elemType: '草',
    desc: '5 环（变化·草属性，8 小时/每回合 1 动作，触及，立即，V/S/M）：启蒙巨型及以下、智力≤3 的野兽或植物（智力变 10 并学会语言），30 日内被你魅惑。',
    cast: `
hint("启蒙术：8 小时施法，启蒙触及的巨型或更小、智力≤3 的野兽或植物——智力变 10 并学会一门你掌握的语言；植物获得移动与感官；30 日内被你魅惑或直到你/盟友伤害它。")
remind("启蒙术", "魅惑持续 30 日。", { turns: 43200, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.sheng-ju',
    name: '圣居',
    ring: 5,
    elemType: '光耀',
    desc: '5 环（塑能·光耀/黯蚀属性，24 小时/每回合 1 动作，触及，直至被解除，V/S/M）：12m 半径圣域，禁止特定类型生物进入及施加魅惑/恐慌/附身；可绑定一项额外效应（胆量/黑暗/昼明/能量防护/能量易伤/永恒安息/次元干涉/恐惧/沉默/巧言）。',
    cast: `
hint("圣居：24 小时施法，创造半径至多 12m 圣域（与其他圣居重叠则失败）；特定类型生物（天界/元素/精类/邪魔/不死/迷宫幻影）无法进入且不能对区域内生物施魅惑/恐慌/附身，进入者解除这些状态；可绑定一项额外效应（胆量/黑暗/昼明/能量防护/能量易伤/永恒安息/次元干涉/恐惧/沉默/巧言），受影响生物首次进入或回合开始可魅力豁免无视。")
remind("圣居", "持续直至被解除。", { turns: 9999, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.han-bing-zhui',
    name: '寒冰锥',
    ring: 5,
    power: 155,
    elemType: '冰',
    psType: '特殊',
    desc: '5 环（塑能·冰属性，1 动作，自身 12m 锥状，立即，V/S）：体质豁免失败受 155 威力冰特殊（升环每环 +10），成功 -2；被杀生物成为冰冻塑像。',
    cast: `
const p = 155 + upcast * 10
hint("寒冰锥：自身前方 12m 锥状范围内所有生物（请选中）。被本招式杀死的生物成为冰冻塑像。")
for (const t of targets) {
  const sv = save(t, "体质")
  damage(t, p, { type: "冰", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.yi-jie-jiao-she',
    name: '异界交涉',
    ring: 5,
    power: 190,
    elemType: '超能力',
    psType: '特殊',
    desc: '5 环（预言·超能力属性仪式，1 分钟/每回合 1 动作，自身，1 分钟，V）：DC 15 智力豁免；失败受 190 威力超能力特殊状态伤害并错乱至长休（高等复原可终止）；成功可问实体至多五个问题。',
    statuses: [st('异界交涉·错乱', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
const sv = save(caster, "智力", { dc: 15 })
if (sv.ok) {
  hint("异界交涉：智力豁免成功，可向实体提出至多 5 个问题，每个问题 DM 以单词或短语回答。")
} else {
  statusDamage(caster, 190, { type: "超能力" })
  status(caster, "异界交涉·错乱", 1)
  hint("异界交涉：智力豁免失败，受 190 威力超能力特殊状态伤害并陷入错乱（不能动作、无法理解或阅读、言语含糊），直至完成长休或接受高等复原术。")
}
`
  }),
  spell({
    id: 'official.spell.yi-jie-shi-fu',
    name: '异界誓缚',
    ring: 5,
    elemType: '妖精',
    desc: '5 环（防护·妖精属性，1 小时，12m，24 小时，V/S/M）：与天界/元素/精类/邪魔建立誓约，魅力豁免失败则其服务至法术结束；升环延长至 10/30/180/366 日。',
    cast: `
hint("异界誓缚：1 小时施法，目标为 12m 内天界/元素/精类/邪魔；其魅力豁免失败则建立誓约并服务 24 小时（升环 6 环 10 日、7 环 30 日、8 环 180 日、9 环 366 日）；其将字面遵从指令，若敌对会曲解；完成指示后若同一位面会返回汇报。")
remind("异界誓缚", "持续 24 小时。", { turns: 14400, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.xin-ling-yao-kong',
    name: '心灵遥控',
    ring: 5,
    elemType: '超能力',
    desc: '5 环（变化·超能力属性，1 动作，12m，专注至多 10 分钟，V/S）：以施法属性对抗目标力量；胜出可移动巨型及以下生物 6m 并束缚 2 回合，或移动 500kg 内物件 6m / 从他人处夺走物件；可动作重复。',
    statuses: [
      st('心灵遥控', { lossOnTurn: 0, tags: ['增益'] }),
      st('心灵遥控·抓握', { lossOnTurn: 0, cannotMove: true, tags: ['负面'] })
    ],
    cast: `
concentrate(caster)
status(caster, "心灵遥控", 100, { source: caster.code })
for (const t of targets) {
  const mine = check(caster, castStat)
  const theirs = check(t, "力量")
  if (mine.total >= theirs.total) {
    status(t, "心灵遥控·抓握", 2, { source: caster.code })
    hint(t.name + "：被心灵遥控抓握——可朝任意方向（含竖直）移动 6m（不离开施法距离），并在下下回合开始前束缚；后续回合可动作重复对抗（对抗成功再抓取）。")
  } else {
    hint(t.name + "：抗拒了心灵遥控（你的" + castStat + " " + mine.total + " vs 力量 " + theirs.total + "）。")
  }
}
hint("心灵遥控：物件（≤500kg）可自动移动 6m，被着装携带的物件需对抗力量才能夺走并移动 6m；可精确操作简单工具/开门/取放物品。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  removeStatusBySource(caster, { caster: caster.code, move: "心灵遥控" })
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "心灵遥控" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.guai-wu-ding-shen-shu',
    name: '怪物定身术',
    ring: 5,
    elemType: '超能力',
    desc: '5 环（附魔·超能力属性，1 动作，12m，专注至多 1 分钟，V/S）：目标感知豁免失败陷入定身；每回合开始可再豁免；升环按翻倍增加目标（彼此需在 6m 内）。',
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "定身", 10, { source: caster.code })
    hint(t.name + "：陷入定身；每回合开始可再感知豁免（已由回合处理器自动结算）。")
  }
}
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (target.hasStatus("定身") && save(target, "感知").ok) {
  removeStatusBySource(target, { caster: caster.code, move: "怪物定身术" })
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "怪物定身术" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.tuo-meng-shu',
    name: '托梦术',
    ring: 5,
    power: 155,
    elemType: '超能力',
    psType: '特殊',
    desc: '5 环（幻术·超能力属性，1 分钟，详见下文，8 小时，V/S）：信使入梦与目标交流；噩梦形态下目标感知豁免失败无法从休息获益并醒时受 155 威力超能力特殊状态伤害；有遗物则豁免劣势。',
    statuses: [st('托梦术·噩梦', { lossOnTurn: 0, tags: ['负面'] })],
    params: [
      { key: '噩梦形态', label: '以可怕形象出现（噩梦）', type: 'bool', default: false },
      { key: '拥有遗物', label: '拥有目标身体部分（豁免劣势）', type: 'bool', default: false }
    ],
    cast: `
hint("托梦术：信使进入目标梦境交流 8 小时（目标需已知、同一位面、会睡眠）；信使出神期间可感知四周但不能行动；目标醒着时可知晓并在其睡着后进入。")
if (噩梦形态) {
  for (const t of targets) {
    if (!save(t, "感知", { dis: 拥有遗物 ? 1 : 0 }).ok) {
      statusDamage(t, 155, { type: "超能力" })
      status(t, "托梦术·噩梦", 600, { source: caster.code })
      hint(t.name + "：噩梦缠身——无法从休息获益，醒来时受 155 威力超能力特殊状态伤害（已结算）。")
    }
  }
}
remind("托梦术", "持续 8 小时。", { turns: 4800, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.la-rui-xin-ling-lian-jie',
    name: '拉瑞心灵联结',
    ring: 5,
    elemType: '超能力',
    desc: '5 环（预言·超能力属性仪式，1 动作，6m，1 小时，V/S）：至多 8 个自愿生物建立心灵连线，可跨任意距离（不能跨位面）交流；智力≤2 不受影响。',
    statuses: [st('拉瑞心灵联结', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "拉瑞心灵联结", 600, { source: caster.code })
  hint(t.name + "：与他人建立心灵连线，持续 1 小时，可跨越任意距离（不含跨位面）进行心灵交流。")
}
`
  }),
  spell({
    id: 'official.spell.zhi-shi-shu',
    name: '指使术',
    ring: 5,
    power: 120,
    elemType: '超能力',
    psType: '特殊',
    desc: '5 环（附魔·超能力属性，1 分钟，12m，30 日，V）：感知豁免失败被魅惑并须服从命令（违反时每次受 120 威力超能力特殊伤害，每日至多一次）；自杀指令终止法术；7–8 环 1 年、9 环永久。',
    statuses: [st('指使术', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
for (const t of targets) {
  if (!save(t, "感知").ok) {
    status(t, "魅惑", 10, { source: caster.code })
    status(t, "指使术", 10, { source: caster.code })
    hint(t.name + "：被指使术魅惑 30 日——须执行你设定的命令；每次作出相悖行为受到 120 威力超能力特殊伤害（每日至多一次）；自杀命令会使法术终止；可用动作解除或由移除诅咒/高等复原等解除。")
  }
}
`
  }),
  spell({
    id: 'official.spell.tan-zhi',
    name: '探知',
    ring: 5,
    elemType: '超能力',
    desc: '5 环（预言·超能力属性，10 分钟/每回合 1 动作，自身，专注至多 10 分钟，V/S/M）：感知豁免失败则在目标 2m 内创造隐形传感器视听见；了解/联系程度调整豁免；可改为已见地点。',
    cast: `
concentrate(caster)
hint("探知：目标为同一位面生物（可魅力放弃）——感知豁免按了解程度（二手 +5 / 见过 +0 / 熟悉 -5）与联系（画像 -2 / 所有物 -4 / 身体部分 -10）调整；失败后在其 2m 内创造隐形传感器视听见（随目标移动）；成功则该目标 24 小时内不能再探知；也可指定已见地点。")
`
  }),
  spell({
    id: 'official.spell.zhi-pei-bao-ke-meng',
    name: '支配宝可梦',
    ring: 5,
    elemType: '妖精',
    desc: '5 环（附魔·妖精属性，1 动作，12m，专注至多 1 分钟，V/S）：宝可梦感知豁免失败被魅惑并心灵感应服从指令；伤害时再豁免；6/7/8 环延长至 10 分钟/1 小时/8 小时。',
    statuses: [st('支配宝可梦', { lossOnTurn: 0, tags: ['负面'] })],
    params: [{ key: '战斗中', label: '目标正与你或友方战斗（豁免优势）', type: 'bool', default: false }],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "感知", { adv: 战斗中 ? 1 : 0 }).ok) {
    status(t, "魅惑", 10, { source: caster.code })
    status(t, "支配宝可梦", 10, { source: caster.code })
    hint(t.name + "：被魅惑并可通过心灵感应下达简单指令；可用动作精确控制其 1 回合行动；每次受伤可再感知豁免终止；升环 6/7/8 环延长至 10 分钟/1 小时/8 小时。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "支配宝可梦" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.fang-zhu-zhan',
    name: '放逐斩',
    ring: 5,
    power: 85,
    elemType: '力场',
    psType: '物理',
    desc: '5 环（防护·一般属性，1 附赠动作，自身，专注至多 1 分钟，V）：下一次武器命中额外造成 85 威力力场物理挥砍（升环每环 +10）；若目标 HP 不高于 500 则被放逐（非本为面逐回，本为面入半位面失能）。',
    statuses: [st('放逐斩', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "放逐斩", 10, { source: caster.code })
hint("放逐斩：专注期间下一次武器攻击命中额外造成 " + (85 + upcast * 10) + " 威力力场物理挥砍（不继承攻击动作 -1）；若承受该攻击后目标 HP ≤ 500，则其被放逐（本为面原住民进入半位面失能，否则逐回原位面）；法术终止时返回原位置最近空位。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "放逐斩" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.shu-yue-shu',
    name: '树跃术',
    ring: 5,
    elemType: '草',
    desc: '5 环（咒法·草属性，1 动作，自身，专注至多 1 分钟，V/S）：进入活树并传送到 100m 内同种活树（每棵树至少同体型），每轮一次，每轮需在树外结束回合。',
    statuses: [st('树跃术', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "树跃术", 10, { source: caster.code })
hint("树跃术：可进入活树并传送至 100m 内同种、至少同体型的活树（进出各耗 1m 移动力）；每轮一次，每轮须在树外结束回合；专注结束或离开树木相关状态终止。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "树跃术" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.si-yun-shu',
    name: '死云术',
    ring: 5,
    power: 120,
    elemType: '毒',
    psType: '特殊',
    desc: '5 环（咒法·毒属性，1 动作，12m 受威胁，专注至多 10 分钟，V/S）：4m 半径剧毒浓雾（重度遮蔽，每回合向你远离方向移动 2m）；生物进入/回合开始体质豁免失败受 120 威力毒特殊（升环每环 +10）并获被下毒 3 回合 + 中毒/溶解/腐蚀 5 层；成功 -2 + 被下毒 1 回合 + 各 2 层。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "死云术", radius: 4, center: centerPt, rounds: 100, maxPerOwner: 1 })
concentrate(caster)
hint("死云术：半径 4m 毒云（重度遮蔽，持续至多 10 分钟，每回合向你远离方向移动 2m，沉入低洼）；生物进入或区域开始回合体质豁免：失败受 " + (120 + upcast * 10) + " 威力毒特殊伤害并获被下毒 3 回合与中毒/溶解/腐蚀各 5 层；成功伤害 -2 并获被下毒 1 回合与各 2 层。屏息免疫无效。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "死云术")) {
  const p = 120 + upcast * 10
  const sv = save(target, "体质")
  damage(target, p, { type: "毒", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
  if (sv.ok) {
    status(target, "被下毒", 1)
    status(target, "中毒", 2)
    status(target, "溶解", 2)
    status(target, "腐蚀", 2)
  } else {
    status(target, "被下毒", 3)
    status(target, "中毒", 5)
    status(target, "溶解", 5)
    status(target, "腐蚀", 5)
  }
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("死云术", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.si-zhe-fu-huo',
    name: '死者复活',
    ring: 5,
    power: 165,
    desc: '5 环（死灵·任意属性，1 动作，触及，立即，V/S/M）：濒死生物获 165 威力治疗并驱散高等复原范围负面状态；可选复活死亡不超过 10 日者至 1 HP（复生后攻击/检定/豁免 -4，每长休恢复 1）。',
    cast: `
for (const t of targets) {
  heal(t, 165, { power: true })
  restore(t, "高等")
  hint(t.name + "：获得 165 威力治疗并驱散高等复原范围内常见负面状态；脱离濒死不丢动作并可解除倒地。可选复活死亡≤10 日者至 1 HP（复生后攻击/检定/豁免 -4，每长休 +1 恢复）。")
}
`
  }),
  spell({
    id: 'official.spell.bi-ge-bi-zhi-shou',
    name: '毕格比之手',
    ring: 5,
    power: 95,
    elemType: '力场',
    psType: '物理',
    desc: '5 环（塑能·格斗属性，1 动作，12m 受威胁，专注至多 1 分钟，V/S）：创造巨手，可选金刚拳（95 威力力场物理，特攻）、飞击掌（推挤 6m）、擒拿掌（擒抱，挤压 60 威力）、护身掌（半身掩护）；升环每环金刚拳/擒拿掌 +5。',
    statuses: [st('毕格比之手', { lossOnTurn: 0, tags: ['增益'] })],
    params: [{ key: '模式', label: '模式（金刚拳/飞击掌/擒拿掌/护身掌）', type: 'string', default: '金刚拳' }],
    cast: `
concentrate(caster)
status(caster, "毕格比之手", 10, { source: caster.code })
const fist = 95 + upcast * 5
const crush = 60 + upcast * 5
if (模式 === "飞击掌") {
  for (const t of targets) push(t, 6)
  hint("毕格比之手（飞击掌）：以施法属性对抗目标力量（目标中型或更小则优势），胜出将其推至多 6m，并可让巨手随行保持 1.5m。")
} else if (模式 === "擒拿掌") {
  for (const t of targets) {
    grapple(t, caster)
    hint(t.name + "：被巨手擒抱（使用施法属性替代力量，目标中型或更小则优势）；可用附赠动作命令巨手挤压造成 " + crush + " 威力力场物理钝击伤害（特攻/物防）。")
  }
} else if (模式 === "护身掌") {
  hint("毕格比之手（护身掌）：巨手在你与指定生物间保持半身掩护；目标力量≤你的施法属性则无法穿过，否则视其空间为困难地形。")
} else {
  for (const t of targets) {
    damage(t, fist, { type: "力场", aspect: "钝击", attack: "特攻", def: "物防", upcastBonus: false })
  }
  hint("毕格比之手（金刚拳）：对 1.5m 内目标近战攻击造成 " + fist + " 威力力场物理伤害（特攻/物防）；之后每回合可用附赠动作再次发动任一效应。")
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "毕格比之手" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.huo-hua-wu-jian',
    name: '活化物件',
    ring: 5,
    elemType: '钢',
    psType: '物理',
    desc: '5 环（变化·钢属性，1 动作，12m，专注至多 1 分钟，V/S）：活化至多 10 个未被持用/穿戴的非魔法物件（中型=2、大型=4、巨型=8 个计数）；附赠动作精神命令；活化物件为钢属性、HP150、主手攻击 100 威力钢物理；升环每环多唤起 2 个。',
    cast: `
concentrate(caster)
hint("活化物件：活化 12m 内至多 10 个非魔法物件（中型计 2、大型计 4、巨型计 8，无法活化超巨型；升环每环多 2 个），持续至多 1 分钟或 HP 归 0；附赠动作精神命令 100m 内活化物件；其属性为钢、HP150、物攻150、物防100、特攻50、特防100、速度50，盲视 6m，主手攻击 100 威力钢物理（力量，性相随物件）；无命令仅自卫。")
remind("活化物件", "持续至多 1 分钟。", { turns: 10, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.yan-mie-bo',
    name: '湮灭波',
    ring: 5,
    power: 80,
    elemType: '力场',
    psType: '特殊',
    desc: '5 环（塑能·光耀/黯蚀属性，1 动作，自身 6m 范围，立即，V）：选定 6m 内每个生物体质豁免失败受 80 威力力场特殊 + 80 威力属性特殊伤害，并倒地或击退 3m（自选）；成功 -2 且无附加。',
    params: [
      { key: '附加属性', label: '附加伤害属性（光耀/黯蚀）', type: 'string', default: '光耀' },
      { key: '击退而非倒地', label: '失败时击退 3m（否则倒地）', type: 'bool', default: false }
    ],
    cast: `
hint("湮灭波：6m 范围内你指定的每个生物（请选中）体质豁免。")
for (const t of targets) {
  const sv = save(t, "体质")
  const mod = sv.ok ? -2 : 0
  damage(t, 80, { type: "力场", modifier: mod, noAttackRoll: true, upcastBonus: false })
  damage(t, 80, { type: 附加属性, modifier: mod, noAttackRoll: true, upcastBonus: false })
  if (!sv.ok) {
    if (击退而非倒地) push(t, 3)
    else status(t, "倒地", 1)
  }
}
`
  }),
  spell({
    id: 'official.spell.yan-ji-shu',
    name: '焰击术',
    ring: 5,
    power: 80,
    elemType: '火',
    psType: '特殊',
    desc: '5 环（塑能·火/光耀属性，1 动作，12m 受威胁，立即，V/S）：2m 半径 8m 高火柱；敏捷豁免失败受 80 威力火特殊 + 80 威力光耀特殊（升环两部分各 +5），成功 -2。',
    cast: `
const p = 80 + upcast * 5
hint("焰击术：12m 内指定点周围 2m 半径、8m 高柱状区域内所有生物（请选中）敏捷豁免。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  const mod = sv.ok ? -2 : 0
  damage(t, p, { type: "火", modifier: mod, noAttackRoll: true, upcastBonus: false })
  damage(t, p, { type: "光耀", modifier: mod, noAttackRoll: true, upcastBonus: false })
}
`
  }),
  spell({
    id: 'official.spell.yi-bing-shu',
    name: '疫病术',
    ring: 5,
    elemType: '黯蚀',
    desc: '5 环（死灵·黯蚀属性，1 动作，触及，7 日，V/S）：近战攻击 -10；命中使目标进入特殊被下毒，每回合体质豁免，累计 3 次成功终止，3 次失败则患一种疾病（失明症/腐热症/烂肉症/脑热症/癫痫症/恶心症）持续至法术结束。',
    cast: `
hint("疫病术：对触及内一个生物发动 -10 近战攻击；命中则其进入特殊被下毒状态，每回合开始体质豁免（累计 3 次成功则终止，3 次失败则患 DM 选定的疾病并持续被下毒至 7 日结束）：失明症/腐热症/烂肉症/脑热症/癫痫症/恶心症；需高等复原术解除。")
remind("疫病术", "持续 7 日。", { turns: 10080, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.yi-bing-chong-qun',
    name: '疫病虫群',
    ring: 5,
    power: 120,
    elemType: '虫',
    psType: '物理',
    desc: '5 环（咒法·虫属性，1 动作，12m 受威胁，专注至多 10 分钟，V/S）：4m 半径虫群困难地形轻度遮蔽；进入/回合开始体质豁免失败受 120+10×升环虫物理穿刺（特攻）并得 5 层信息素，成功 -2。',
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "疫病虫群", radius: 4, center: centerPt, rounds: 100, maxPerOwner: 1 })
concentrate(caster)
hint("疫病虫群：半径 4m 虫群（困难地形 + 轻度遮蔽，持续至多 10 分钟）；生物进入或区域开始回合体质豁免：失败受 " + (120 + upcast * 10) + " 威力虫物理穿刺（特攻/物防）并获 5 层信息素，成功 -2。")
`,
    handlers: [
      {
        on: 'onAnyTurnStart',
        code: `
if (zone.inZone(target, "疫病虫群")) {
  const sv = save(target, "体质")
  damage(target, 120 + upcast * 10, { type: "虫", aspect: "穿刺", attack: "特攻", def: "物防", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })
  if (!sv.ok) status(target, "信息素", 5)
}
`,
      },
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("疫病虫群", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.shi-qiang-shu',
    name: '石墙术',
    ring: 5,
    elemType: '岩石',
    desc: '5 环（塑能·岩石/地面属性，1 动作，12m，专注至多 10 分钟，V/S）：创造 10 块 2m 方板（厚 10cm）或 2m×4m 板（厚 5cm）石墙；可塑桥/斜坡；每块板等级 100、HP 200/1cm、物防特防 250、回避 15；保持专注至结束则永久存在。',
    cast: `
concentrate(caster)
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }
zone.create({ name: "石墙术", radius: 2, center: centerPt, rounds: 100, maxPerOwner: 1 })
hint("石墙术：12m 内创造 10 块 2m×2m（厚 10cm）或 2m×4m（厚 5cm）石墙板块，可塑任意形状/桥/斜坡；每块板等级 100、物防特防 250、回避 15、每 1cm 厚 200 HP；专注维持满 10 分钟则永久存在且无法被解除魔法；否则终止时消失。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) zone.remove("石墙术", { caster: caster.code })`
      }
    ]
  }),
  spell({
    id: 'official.spell.chuan-qiang-shu',
    name: '穿墙术',
    ring: 5,
    elemType: '地面',
    desc: '5 环（变化·地面属性，1 动作，6m，1 小时，V/S）：在木质/灰质/石质表面创造通道（至多 1m 宽 2m 高 4m 深）；结束时有生物在内会被弹至最近空位。',
    cast: `
hint("穿墙术：在 6m 内木质/灰质/石质表面创造通道（至多 1m 宽、2m 高、4m 深），持续 1 小时，不破坏结构稳定；结束时通道内的生物或物件被安全弹至最近未占据空间。")
remind("穿墙术", "持续 1 小时。", { turns: 600, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.jian-yu-zhou-huan-shu',
    name: '箭雨咒唤术',
    ring: 5,
    power: 155,
    desc: '5 环（咒法·任意属性，1 动作，12m 受威胁，立即，V/S/M）：以弹药/投掷武器为原型，6m 半径 4m 高柱状区域落箭雨；敏捷豁免失败受 155 威力对应属性伤害，成功 -2。',
    params: [
      { key: '伤害属性', label: '伤害属性（随材料弹药）', type: 'string', default: '一般' },
      { key: '物理', label: '物理伤害（否则特殊）', type: 'bool', default: true },
      { key: '性相', label: '物理性相（穿刺/挥砍/钝击）', type: 'string', default: '穿刺' }
    ],
    cast: `
hint("箭雨咒唤术：12m 内指定点周围半径 6m、高 4m 柱状区域内所有生物（请选中）敏捷豁免；伤害属性/物特/性相随材料弹药。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  const opts = { type: 伤害属性, modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false }
  if (物理) {
    opts.aspect = 性相
    opts.attack = "物攻"
    opts.def = "物防"
  } else {
    opts.attack = "特攻"
    opts.def = "特防"
  }
  damage(t, 155, opts)
}
`
  }),
  spell({
    id: 'official.spell.cuan-gai-ji-yi',
    name: '篡改记忆',
    ring: 5,
    elemType: '妖精',
    desc: '5 环（附魔·妖精属性，1 动作，6m，专注至多 1 分钟，V/S）：感知豁免（战斗中优势）失败被魅惑并失能，可改写过去 24 小时内不超过 10 分钟的记忆；受伤或成为法术目标则终止；升环扩大回溯时间。',
    statuses: [st('篡改记忆', { lossOnTurn: 0, tags: ['负面'] })],
    params: [{ key: '战斗中', label: '你正与目标战斗（目标豁免优势）', type: 'bool', default: false }],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (!save(t, "感知", { adv: 战斗中 ? 1 : 0 }).ok) {
    status(t, "魅惑", 10, { source: caster.code })
    status(t, "失能", 10, { source: caster.code })
    status(t, "篡改记忆", 10, { source: caster.code })
    hint(t.name + "：被魅惑并失能（仍能听见你），可改写其过去 24 小时内一段≤10 分钟事件的记忆；受伤或成为其他法术目标则终止且记忆不变；专注结束时修改生效；移除诅咒/高等复原可恢复。")
  }
}
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "篡改记忆" })
}
`
      }
    ]
  }),
  spell({
    id: 'official.spell.qun-ti-liao-shang-shu',
    name: '群体疗伤术',
    ring: 5,
    power: 120,
    desc: '5 环（塑能·任意属性，1 动作，12m，立即，V/S）：6m 半径内至多 6 个生物各获 120 威力治疗（升环每环 +10）；对构装/不死/迷宫幻影无效。',
    cast: `
const p = 120 + upcast * 10
for (const t of targets) {
  heal(t, p, { power: true })
  hint(t.name + "：治疗 " + p + " 威力（对构装生物、不死生物、迷宫幻影无效）。")
}
`
  }),
  spell({
    id: 'official.spell.xun-jie-jian-dai',
    name: '迅捷箭袋',
    ring: 5,
    elemType: '无属性',
    desc: '5 环（变化·任意属性，1 附赠动作，触及，专注至多 1 分钟，V/S/M）：受术箭袋无限生成非魔法弹药；每回合可附赠动作发动两次副手普通攻击；终止时创造弹药消失，离手即终止。',
    statuses: [st('迅捷箭袋', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "迅捷箭袋", 10, { source: caster.code })
hint("迅捷箭袋：持续至多 1 分钟；每回合可用附赠动作发动两次副手普通攻击（须用受术箭袋弹药，每次自动补充）；不再持握箭袋时法术终止，终止时创造弹药消失。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "迅捷箭袋" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.tong-xiao-chuan-qi',
    name: '通晓传奇',
    ring: 5,
    elemType: '超能力',
    desc: '5 环（预言·超能力属性，10 分钟，自身，立即，V/S/M）：点名人物/地点/物件，获得其重要传闻概述（准确但可能隐晦）。',
    cast: `
hint("通晓传奇：点名或描述一个人物/地点/物件，10 分钟后获得其重要传闻的准确概述（可能隐晦）；无传奇事迹则无信息；掌握信息越多越精确。")
`
  }),
  spell({
    id: 'official.spell.tong-shen-shu',
    name: '通神术',
    ring: 5,
    elemType: '超能力',
    desc: '5 环（预言·超能力属性仪式，1 分钟，自身，1 分钟，V/S）：联系神祇询问至多三个是非问题；重复施放可能无答复。',
    cast: `
hint("通神术：1 分钟施法，向所信奉神祇询问至多 3 个是非问题，每个问题在法术结束前获得答案；超出认知可答「不确定」；同一长休间每多施放一次，无答复概率累计 +25%。")
remind("通神术", "持续 1 分钟。", { turns: 1, unit: 'round' })
`
  }),
  spell({
    id: 'official.spell.zao-wu-shu',
    name: '造物术',
    ring: 5,
    elemType: '一般',
    desc: '5 环（幻术·一般属性，1 分钟，6m，特殊，V/S/M）：创造 1m³ 内非活体物件（植物/矿物材质，须曾见过）；持续时间依材质（植物质 1 日/石质 12 小时/贵金属 1 小时/宝石 10 分钟/精金秘银 1 分钟）；升环每环边长 +1m。',
    cast: `
hint("造物术：1 分钟施法，在 6m 内创造边长 " + (1 + upcast) + "m 内非活体物件（植物质 1 日/石质水晶 12 小时/贵金属 1 小时/宝石 10 分钟/精金秘银 1 分钟，多重材质取最短）；以创造物为材料施放其他法术会失败。")
`
  }),
  spell({
    id: 'official.spell.yin-guang-rui-yu',
    name: '银光锐语',
    ring: 5,
    elemType: '妖精',
    desc: '5 环（附魔·妖精属性，1 反应，12m，立即，V）：每短休一次；使一个生物的一次攻击/检定/豁免获得 -1 劣势，并令另一生物下一次同类检定获得 +1 优势（1 分钟内）。',
    cast: `
for (const t of targets) {
  nextAttackMod(t, { dis: 1, uses: 1 })
}
nextAttackMod(caster, { adv: 1, uses: 1 })
hint("银光锐语：反应施放（每短休一次）——目标生物本次攻击/检定/豁免获得 -1 劣势；随后可选择你或 12m 内另一生物，使其 1 分钟内下一次攻击/检定/豁免获得 +1 优势（已对施法者自身施加，可改选他人）。")
`
  }),
  spell({
    id: 'official.spell.wen-dao-zi-ran',
    name: '问道自然',
    ring: 5,
    elemType: '草',
    desc: '5 环（预言·草属性仪式，1 分钟，自身，立即，V/S）：户外了解 3km（地下 60m）地形信息，最多选三个方面。',
    cast: `
hint("问道自然：户外了解 3km 半径（洞穴/地下 60m）地形信息，可选至多 3 个主题：地形与水体 / 动植物矿物 / 强大天界精类邪魔元素不死或迷宫幻影 / 其他位面影响 / 建筑物；建筑覆盖区域（城镇/地下城）失效。")
`
  }),
  spell({
    id: 'official.spell.fang-huo-wu-hu-zhao',
    name: '防活物护罩',
    ring: 5,
    elemType: '一般',
    desc: '5 环（防护·一般属性，1 动作，自身 2m 半径，专注至多 1 小时，V/S）：3m 屏障阻止除不死/迷宫幻影/构装外生物进入（可放行指定生物）；若被迫使受影响生物进入则法术终止。',
    statuses: [st('防活物护罩', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
status(caster, "防活物护罩", 600, { source: caster.code })
hint("防活物护罩：3m 屏障随你移动，持续至多 1 小时；除不死生物、迷宫幻影、构装生物外无法进入（可允许任意数量生物进出）；外部仍可法术/远程/触及攻击内部；若你迫使受影响生物进入则法术终止。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `if (target.code === caster.code) removeStatusBySource(caster, { caster: caster.code, move: "防活物护罩" })`
      }
    ]
  }),
  spell({
    id: 'official.spell.gao-deng-fu-yuan-shu',
    name: '高等复原术',
    ring: 5,
    elemType: '一般',
    desc: '5 环（防护·一般属性，1 动作，触及，立即，V/S）：降低力竭 1 级，或终止一种弱化（魅惑/石化/失能/昏迷/诅咒/属性减损/HP或PP上限降低/负面状态/100 层累积/能力弱化 40/移动命中回避弱化等）。',
    cast: `
for (const t of targets) {
  restore(t, "高等")
  hint(t.name + "：已执行高等复原——降低力竭 1 级或驱散一项弱化效应（诅咒/属性减损/HP上限/PP上限/负面状态/100 层累积/能力弱化 40 等，按需由 DM 选择）。")
}
`
  })
]
