/** PMDnD 官方包 · 奇械师 & 奇械师专业（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { ParamDef } from '../../../ir'
import type { MoveProgram } from '../../../ir'
import { extra } from '../extras-kit'

interface ElixirSpec {
  id: string
  name: string
  ring: number
  power: number
  elem: string
  zoneName: string
  psType: '物理' | '特殊'
  aspect?: string
  pp: number
  rounds: number
  bind: boolean
  flexRadius: boolean
  flexMax: number
  pull: number
  addStatus?: string
}

const q = (v: string) => JSON.stringify(v)

function blowCode(spec: ElixirSpec, targetVar: string, withThreat: boolean): string {
  const aspectPart = spec.aspect ? `, aspect: ${q(spec.aspect)}` : ''
  const atkDef = spec.psType === '特殊' ? 'attack: "特攻", def: "特防"' : 'attack: "特攻", def: "物防"'
  const extras: string[] = []
  if (spec.pull > 0) {
    extras.push(`  if (wasBound && !save(${targetVar}, "力量").ok) pull(${targetVar}, ${spec.pull})`)
  }
  if (spec.addStatus) extras.push(`  status(${targetVar}, ${q(spec.addStatus)}, 3)`)
  const extraBlock = extras.length
    ? `  if (r.damage > 0) {\n${extras.join('\n')}\n  }\n`
    : ''
  const bindLine = spec.bind ? `if (!sv.ok) status(${targetVar}, "束缚", 1)` : ''
  return `const wasBound = ${targetVar}.hasStatus("束缚")
const sv = save(${targetVar}, "敏捷"${withThreat ? ', svOpts' : ''})
const r = damage(${targetVar}, ${spec.power}, { type: ${q(spec.elem)}${aspectPart}, ${atkDef}, noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })
${extraBlock}${bindLine}`
}

function elixir(spec: ElixirSpec): MoveProgram {
  const params: ParamDef[] = []
  if (spec.flexRadius) params.push({ key: '半径', label: `区域半径（1.5–${spec.flexMax}m）`, type: 'number', default: 1.5 })
  params.push({ key: '受威胁', label: '施法者受威胁（目标豁免优势）', type: 'bool', default: false })
  const radiusLine = spec.flexRadius
    ? `const rad = Math.max(1.5, Math.min(${spec.flexMax}, Number(半径) || 1.5))`
    : `const rad = 1.5`
  const cast = `
concentrate(caster)
${radiusLine}
const centerPt = ctx.aimPoint
  ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y }
  : targets.length > 0
    ? { x: targets[0].x, y: targets[0].y }
    : { x: caster.x, y: caster.y }
zone.create({ name: ${q(spec.zoneName)}, radius: rad, center: centerPt, rounds: ${spec.rounds}, maxPerOwner: 5 })
const svOpts = {}
if (受威胁) svOpts.adv = 1
hint(${q(`${spec.name}：12m 内指定点产生半径 ${spec.flexRadius ? '1.5–' + spec.flexMax : '1.5'}m 的${spec.zoneName}（困难地形；专注期间存在，持续 ${spec.rounds} 回合）；范围内目标敏捷豁免失败受 ${spec.power} 威力${spec.elem}${spec.psType === '特殊' ? '特殊' : '物理'}${spec.aspect ?? ''}伤害，成功伤害修正 -2；回合开始或首次进入范围的目标也会受到相同效果（每目标每轮最多一次）。${spec.bind ? '豁免失败者陷入束缚 1 回合（可用 1 动作力量豁免解除）。' : ''}${spec.pull > 0 ? `已束缚目标受到伤害时若力量豁免失败被拉向中心 ${spec.pull}m。` : ''}${spec.addStatus ? `受到伤害时获得 3 层${spec.addStatus}。` : ''}`)})
for (const t of targets) {
  ${blowCode(spec, 't', true).replace(/\n/g, '\n  ')}
}
`
  const turnHandler = `
if (target.code !== caster.code && zone.inZone(target, ${q(spec.zoneName)})) {
  ${blowCode(spec, 'target', false).replace(/\n/g, '\n  ')}
  hint(${q(`${spec.name}：${spec.zoneName}内目标回合开始/进入 → 结算 ${spec.power} 威力${spec.elem}${spec.psType === '特殊' ? '特殊' : '物理'}${spec.aspect ?? ''}伤害（敏捷豁免成功 -2）；每目标每轮最多触发一次。`)})
}
`
  const cleanup = `
if (target.code === caster.code) {
  zone.remove(${q(spec.zoneName)}, { caster: caster.code })
}
`
  return extra({
    id: spec.id,
    name: spec.name,
    desc: `${spec.ring} 环（${spec.elem}属性，1 动作，12m，专注，持续 ${spec.rounds} 回合，M，PP ${spec.pp}）：指定点 ${spec.flexRadius ? '1.5–3m' : '1.5m'} 半径${spec.zoneName}（困难地形）；范围内目标敏捷豁免失败受 ${spec.power} 威力${spec.elem}${spec.psType === '特殊' ? '特殊' : '物理'}${spec.aspect ?? ''}伤害（成功 -2），回合开始/首次进入也会触发${spec.bind ? '；4 重失败者束缚 1 回合' : ''}。`,
    ring: spec.ring,
    power: spec.power,
    elemType: spec.elem,
    psType: spec.psType,
    costPP: spec.pp,
    target: { mode: 'manual' },
    params,
    cast,
    handlers: [
      { on: 'onAnyTurnStart', code: turnHandler },
      { on: 'onConcentrationEnd', code: cleanup }
    ]
  })
}

function makeElixir(level: number, elem: string): MoveProgram {
  const map: Record<string, { ps: '物理' | '特殊'; aspect?: string; cn: string; slug: string; zone: string }> = {
    地面: { ps: '物理', aspect: '钝击', cn: '土', slug: 'tu', zone: '流沙' },
    电: { ps: '特殊', cn: '气', slug: 'qi', zone: '雷电囚笼' },
    水: { ps: '特殊', cn: '水', slug: 'shui', zone: '水流漩涡' },
    火: { ps: '特殊', cn: '火', slug: 'huo', zone: '火焰漩涡' }
  }
  const m = map[elem]
  const power = level === 2 ? 50 : 60 + (level - 2) * 10
  const pp = 60 + (level - 2) * 30
  const rounds = level - 1
  const ring = level - 1
  const addStatus =
    level >= 7 ? (elem === '地面' ? '干燥' : elem === '电' ? '麻痹' : elem === '水' ? '潮湿' : '灼伤') : undefined
  return elixir({
    id: `official.class.${level}-zhong-bu-wen-ding-ling-yao-${m.slug}`,
    name: `${level}重不稳定灵药：${m.cn}`,
    ring,
    power,
    elem,
    zoneName: m.zone,
    psType: m.ps,
    aspect: m.aspect,
    pp,
    rounds,
    bind: level >= 4,
    flexRadius: level >= 3,
    flexMax: level >= 6 ? 5 : 3,
    pull: level >= 7 ? 3 : level >= 5 ? 1.5 : 0,
    addStatus
  })
}

const ELEMS = ['地面', '电', '水', '火']
const elixirList: MoveProgram[] = []
for (const level of [2, 3, 4, 5, 6, 7]) {
  for (const elem of ELEMS) elixirList.push(makeElixir(level, elem))
}

export const ARTIFICER_ACTIONS: MoveProgram[] = [
  ...elixirList,
  extra({
    id: 'official.class.shang-wei-ji-guan-mi-shu-yi-chang-xian-jing',
    name: '上位机关秘术：异常陷阱',
    desc: '2 环机关术（PP 90，陷阱周围 3m，立即）：激发时，3m 内生物魅力豁免失败则获得 8 层由布置者选择的常见负面累积型状态。',
    ring: 2,
    costPP: 90,
    params: [{ key: '状态', label: '布置时选择的负面累积型状态', type: 'string', default: '中毒' }],
    cast: `
hint("上位机关秘术：异常陷阱：陷阱周围 3m 范围内所有生物（请选中目标）。")
for (const t of targets) {
  if (!save(t, "魅力").ok) {
    status(t, 状态, 8)
    hint("异常陷阱：" + t.name + " 魅力豁免失败 → 获得 8 层「" + 状态 + "」。")
  } else {
    hint("异常陷阱：" + t.name + " 魅力豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.class.shang-wei-ji-guan-mi-shu-yin-li-xian-jing',
    name: '上位机关秘术：引力陷阱',
    desc: '2 环机关术（PP 90，陷阱周围 3m，立即）：3m 内生物力量豁免失败则向陷阱中心被牵引 3m；牵引后若至少两个生物相撞，受撞击生物体质豁免失败则失能 1 回合（已失能者不重复）。',
    ring: 2,
    costPP: 90,
    cast: `
hint("上位机关秘术：引力陷阱：陷阱周围 3m 范围内所有生物（请选中目标）。")
let moved = 0
for (const t of targets) {
  if (!save(t, "力量").ok) {
    pull(t, 3)
    moved++
    hint("引力陷阱：" + t.name + " 力量豁免失败 → 向陷阱中心被牵引至多 3m（请手动移动）。")
  } else {
    hint("引力陷阱：" + t.name + " 力量豁免成功。")
  }
}
if (moved >= 2) {
  for (const t of targets) {
    if (!t.hasStatus("失能") && !save(t, "体质").ok) {
      status(t, "失能", 1)
      hint("引力陷阱：" + t.name + " 因相撞且体质豁免失败 → 失能 1 回合。")
    }
  }
}
`
  }),
  extra({
    id: 'official.class.shang-wei-ji-guan-mi-shu-zhong-li-xian-jing',
    name: '上位机关秘术：重力陷阱',
    desc: '2 环机关术（PP 90，陷阱周围 3m，持续 1 回合）：产生 3m 重力场（临时加强重力）：移动力消耗 +1 倍、力量豁免失败束缚 1 回合、2g 重力系数（高坠翻倍、飞行物射程减半、地面抗性消失等）。',
    ring: 2,
    costPP: 90,
    cast: `
const centerPt = ctx.aimPoint
  ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y }
  : targets.length > 0
    ? { x: targets[0].x, y: targets[0].y }
    : { x: caster.x, y: caster.y }
zone.create({ name: "重力场", radius: 3, center: centerPt, rounds: 1, maxPerOwner: 5 })
for (const t of targets) {
  if (!save(t, "力量").ok) {
    status(t, "束缚", 1)
    hint("重力陷阱：" + t.name + " 力量豁免失败 → 束缚 1 回合。")
  }
}
hint("重力陷阱：3m 重力场持续 1 回合：区域内移动力消耗 +1 倍；力量豁免失败束缚 1 回合；重力系数 2g（高坠伤害翻倍、跳跃距离减半、实体飞行物射程减半、飞行/飘浮的地面抗性消失、无法飞向空中）。")
`
  }),
  extra({
    id: 'official.class.shang-wei-ji-guan-mi-shu-qu-san-xian-jing',
    name: '上位机关秘术：驱散陷阱',
    desc: '2 环机关术（PP 90，陷阱周围 3m，立即）：3m 内生物魅力豁免失败则所有能力强弱化朝基准值变化 35。',
    ring: 2,
    costPP: 90,
    cast: `
hint("上位机关秘术：驱散陷阱：陷阱周围 3m 范围内所有生物（请选中目标）。")
for (const t of targets) {
  if (!save(t, "魅力").ok) {
    for (const s of ["物攻", "物防", "特攻", "特防", "速度"]) {
      const cur = levelOf(t, s)
      const base = levelBaseOf(t, s)
      const diff = base - cur
      if (diff !== 0) levelMod(t, s, Math.abs(diff) <= 35 ? diff : diff > 0 ? 35 : -35)
    }
    hint("驱散陷阱：" + t.name + " 魅力豁免失败 → 所有能力强弱化朝基准值变化 35（已调整）。")
  } else {
    hint("驱散陷阱：" + t.name + " 魅力豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.class.xia-wei-ji-guan-mi-shu-yun-wu-xian-jing',
    name: '下位机关秘术：云雾陷阱',
    desc: '1 环机关术（PP 30，陷阱周围 3m，持续 2 回合）：使陷阱周围 3m 范围出现与云雾术相同的浓雾（半径 4m，重度遮蔽），持续 2 回合。',
    ring: 1,
    costPP: 30,
    cast: `
const centerPt = ctx.aimPoint
  ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y }
  : targets.length > 0
    ? { x: targets[0].x, y: targets[0].y }
    : { x: caster.x, y: caster.y }
zone.create({ name: "云雾陷阱", radius: 4, center: centerPt, rounds: 2, maxPerOwner: 5 })
hint("云雾陷阱：以陷阱为中心产生与云雾术相同的半径 4m 球状浓雾，造成重度遮蔽（可被和风或更强风势吹散），持续 2 回合。")
`
  }),
  extra({
    id: 'official.class.xia-wei-ji-guan-mi-shu-chui-fei-xian-jing',
    name: '下位机关秘术：吹飞陷阱',
    desc: '1 环机关术（PP 30，陷阱周围 3m，立即）：3m 内生物力量豁免失败则被向任意方向推离至多 3m（布置时选择方向与距离；布置者在陷阱 1.5m 内可用 1 附赠动作改变设置）。',
    ring: 1,
    costPP: 30,
    params: [{ key: '方向', label: '布置时选择的吹飞方向', type: 'string', default: '远离陷阱' }],
    cast: `
hint("下位机关秘术：吹飞陷阱：陷阱周围 3m 范围内所有生物（请选中目标），方向：" + 方向 + "。")
for (const t of targets) {
  if (!save(t, "力量").ok) {
    push(t, 3)
    hint("吹飞陷阱：" + t.name + " 力量豁免失败 → 向「" + 方向 + "」方向被推离至多 3m（请手动确认方向与碰撞）。")
  } else {
    hint("吹飞陷阱：" + t.name + " 力量豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.class.xia-wei-ji-guan-mi-shu-you-ni-xian-jing',
    name: '下位机关秘术：油腻陷阱',
    desc: '1 环机关术（PP 30，陷阱周围 3m，持续 1 分钟）：激发时使陷阱周围 3m 地面覆盖油腻（困难地形）；油脂出现时范围内生物敏捷豁免失败倒地；进入或在区域内开始回合也需敏捷豁免；触发时位于陷阱 1.5m 内的生物首次豁免自动失败。',
    ring: 1,
    costPP: 30,
    params: [{ key: '身处陷阱中心内', label: '目标位于陷阱 1.5m 内（首次豁免自动失败）', type: 'bool', default: false }],
    cast: `
const centerPt = ctx.aimPoint
  ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y }
  : targets.length > 0
    ? { x: targets[0].x, y: targets[0].y }
    : { x: caster.x, y: caster.y }
zone.create({ name: "油腻陷阱", radius: 3, center: centerPt, rounds: 10, maxPerOwner: 5 })
hint("下位机关秘术：油腻陷阱：半径 3m 区域变为困难地形（油脂不燃烧）；区域内生物出现时敏捷豁免失败倒地；进入或回合开始同样需要敏捷豁免（请 DM 在移动进入时手动结算）。")
for (const t of targets) {
  if (!身处陷阱中心内 && save(t, "敏捷").ok) {
    hint("油腻陷阱：" + t.name + " 敏捷豁免成功，未倒地。")
  } else {
    status(t, "倒地", 1)
    hint("油腻陷阱：" + t.name + " " + (身处陷阱中心内 ? "位于陷阱 1.5m 内 → 首次豁免自动失败" : "敏捷豁免失败") + " → 失足倒地。")
  }
}
`
  }),
  extra({
    id: 'official.class.xia-wei-ji-guan-mi-shu-bao-shan-xian-jing',
    name: '下位机关秘术：爆闪陷阱',
    desc: '1 环机关术（PP 30，陷阱周围 3m，立即）：激发时陷阱周围 3m 范围内所有生物若未通过体质豁免则陷入 1 回合目盲。',
    ring: 1,
    costPP: 30,
    cast: `
hint("下位机关秘术：爆闪陷阱：陷阱周围 3m 范围内所有生物（请选中目标）。")
for (const t of targets) {
  if (!save(t, "体质").ok) {
    status(t, "目盲", 1)
    hint("爆闪陷阱：" + t.name + " 体质豁免失败 → 目盲 1 回合。")
  } else {
    hint("爆闪陷阱：" + t.name + " 体质豁免成功。")
  }
}
`
  }),
  extra({
    id: 'official.class.chuan-song-men-yue',
    name: '传送门跃',
    desc: '制图师动作（每回合一次，冷却 1，6m）：花费 3m 移动力，传送至你或 6m 内持有你冒险者地图匣地图的生物 2m 内能看见且未被占据的空间，最终直线距离不超过 6m。',
    ring: null,
    metaExtra: { cooldown: 1 },
    target: { mode: 'self' },
    cast: `
resource(caster, "mov", -3)
hint("传送门跃：已消耗 3m 移动力；可传送至你或 6m 内持有你冒险者地图匣地图的生物 2m 内可见且未被占据的空间，最终传送直线距离 ≤6m（请手动移动棋子；每回合一次，冷却 1 回合）。")
`
  }),
  extra({
    id: 'official.class.bian-su-chi-lun',
    name: '变速齿轮',
    desc: '钟表匠动作（1 反应，每短休 1 次，PP 60）：12m 内单位获得能力变化时幅度绝对值 +10（不超 ±70，同目标至下下回合前不再触发）；或负面累积状态层数 ±2（50 级 4/90 级 6）；或使其获得延效法术效果。',
    ring: null,
    costPP: 60,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    params: [{ key: '模式', label: '能力变化 / 状态层数 / 延效法术', type: 'string', default: '能力变化' }],
    cast: `
if (String(模式) === "状态层数") {
  hint("变速齿轮（状态层数）：使 12m 内单位获得的高等复原术范围内负面累积型状态增加或减少 2 层（50 级 4 层 / 90 级 6 层；请手动调整；消耗 1 反应、1 充能与 60PP）。")
} else if (String(模式) === "延效法术") {
  hint("变速齿轮（延效法术）：使 12m 内单位即将释放的一个法术获得延效法术效果（见术士超魔法；请手动处理；消耗 1 反应、1 充能与 60PP）。")
} else {
  hint("变速齿轮（能力变化）：使 12m 内单位的某项能力变化幅度绝对值 +10（不超过 ±70）；该效果对同一目标生效后，直到其下下回合开始前不能再次对其使用（请手动应用；消耗 1 反应、1 充能与 60PP）。")
}
`
  }),
  extra({
    id: 'official.class.hui-tui-zhi-zhen',
    name: '回退指针',
    desc: '钟表匠动作（1 反应，每长休 1 次，PP 30）：12m 内任意单位进行 d20 掷骰后，使结果获得 +1d4 或 -1d4（60 级 1d6、100 级 1d8）；同一目标最多受到一个本特性效果。',
    ring: null,
    costPP: 30,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    params: [
      { key: '模式', label: '+ / -', type: 'string', default: '+' },
      { key: '等级', label: '角色等级（60/100 提升骰子）', type: 'number', default: 1 }
    ],
    cast: `
const lv = Number(等级) || 0
const die = lv >= 100 ? "1d8" : lv >= 60 ? "1d6" : "1d4"
const val = Number(dice(die)) || 0
const delta = String(模式) === "-" ? -val : val
hint("回退指针：掷 " + die + " = " + val + " → 请将该次 12m 内单位的 d20 掷骰结果 " + (delta >= 0 ? "+" + delta : delta) + "（消耗 1 反应与 30PP；同一目标最多受一次本特性效果）。")
`
  })
]
