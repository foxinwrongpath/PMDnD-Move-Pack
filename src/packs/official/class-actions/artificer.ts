/** PMDnD 官方包 · 奇械师 & 奇械师专业（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { ParamDef } from '../../../ir'
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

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
    aim: { shape: 'line', range: 6, width: 1, side: 'enemy' },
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
  }),
  extra({
    id: 'official.class.fu-yuan-yao-ji',
    name: '复原药剂',
    desc: '炼金师动作（每短休 2 次）：制作药水时可选附带威力 60 护盾（物防/特防自选，智力）或高等复原术效果（二选一触发）。',
    ring: null,
    power: 60,
    elemType: '无属性',
    psType: '物理',
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    params: [{ key: '模式', label: '护盾-物防 / 护盾-特防 / 高等复原', type: 'string', default: '护盾-物防' }],
    cast: `
if (targets.length === 0) hint("复原药剂：请选择使用药剂的目标。")
for (const t of targets) {
  if (String(模式).includes("高等复原")) {
    const n = restore(t, "高等")
    hint("复原药剂：" + t.name + " 受到高等复原术效应（已移除 " + n + " 项；请核对模式与充能消耗）。")
  } else {
    shield(t, 60, { power: true })
    hint("复原药剂：" + t.name + " 获得 60 威力护盾（" + (String(模式).includes("特防") ? "特防" : "物防") + "；智力；已按威力公式结算）。")
  }
}
`
  }),
  extra({
    id: 'official.class.da-shi-ji-guan-mi-shu-shuang-chong-xian-jing',
    name: '大师机关秘术：双重陷阱',
    desc: '3 环机关术（PP 180，陷阱周围 3m，立即）：将解锁的上位与下位陷阱各一个（不能相同）布置在同一被占据空间，激发时按顺序触发两者效果。',
    ring: 3,
    costPP: 180,
    params: [
      { key: '陷阱1', label: '上位陷阱名', type: 'string', default: '异常陷阱' },
      { key: '陷阱2', label: '下位陷阱名', type: 'string', default: '爆闪陷阱' }
    ],
    cast: `hint("大师机关秘术：双重陷阱：在同一被占据空间布置「" + 陷阱1 + "」与「" + 陷阱2 + "」（不能相同；消耗 180PP）；被触发时按布置顺序依次结算两个陷阱的效果。")`
  }),
  extra({
    id: 'official.class.da-shi-ji-guan-mi-shu-qiang-li-xian-jing',
    name: '大师机关秘术：强力陷阱',
    desc: '3 环机关术（PP 180，陷阱周围 3m，立即）：选择解锁的上位或下位陷阱布置；该陷阱整个范围内的所有生物对相关豁免具有劣势（不仅周围 1.5m）。',
    ring: 3,
    costPP: 180,
    params: [{ key: '陷阱', label: '选择的陷阱名', type: 'string', default: '异常陷阱' }],
    cast: `hint("大师机关秘术：强力陷阱：布置「" + 陷阱 + "」（消耗 180PP）；该陷阱整个范围内所有生物对相关豁免具有劣势（不限于周围 1.5m；请 DM 手动施加豁免劣势）。") `
  }),
  extra({
    id: 'official.class.da-shi-ji-guan-mi-shu-jing-mi-xian-jing',
    name: '大师机关秘术：精密陷阱',
    desc: '3 环机关术（PP 180，立即）：选择解锁的上位或下位陷阱布置；其影响范围可自由选择 1m×1m 至半径 6m。',
    ring: 3,
    costPP: 180,
    params: [
      { key: '陷阱', label: '选择的陷阱名', type: 'string', default: '异常陷阱' },
      { key: '范围', label: '影响范围描述（1m×1m 至半径 6m）', type: 'string', default: '半径 3m' }
    ],
    cast: `hint("大师机关秘术：精密陷阱：布置「" + 陷阱 + "」（消耗 180PP）；影响范围自选为「" + 范围 + "」（可在 1m×1m 至半径 6m 间自由选择）。")`
  }),
  extra({
    id: 'official.class.da-shi-ji-guan-mi-shu-chang-xiao-xian-jing',
    name: '大师机关秘术：长效陷阱',
    desc: '3 环机关术（PP 180，立即）：选择解锁的上位或下位陷阱布置；该陷阱可被触发 3 次。',
    ring: 3,
    costPP: 180,
    params: [{ key: '陷阱', label: '选择的陷阱名', type: 'string', default: '异常陷阱' }],
    cast: `hint("大师机关秘术：长效陷阱：布置「" + 陷阱 + "」（消耗 180PP）；该陷阱可被触发 3 次（请手动记录剩余触发次数）。")`
  }),
  extra({
    id: 'official.class.qi-xie-shi-zhu-fa-guang-yao-wu-qi',
    name: '奇械师注法：光耀武器',
    desc: '奇械师注法（3 充能，每长休恢复；需同调近战武器）：附赠动作使武器发出 6m 明亮光照/12m 微光或熄灭；被近战攻击命中后可以 1 反应消耗 1 充能使攻击者体质豁免（施法 DC），失败目盲 1 回合。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    params: [{ key: '模式', label: '发光 / 熄灭 / 受击反光', type: 'string', default: '受击反光' }],
    cast: `
if (String(模式) === "发光" || String(模式) === "熄灭") {
  hint("奇械师注法：光耀武器：使用 1 附赠动作" + (String(模式) === "发光" ? "使武器发出 6m 明亮光照与 12m 微光光照。" : "熄灭武器的光芒。"))
} else if (targets.length === 0) hint("奇械师注法：光耀武器：受击反光时请选择命中你的近战攻击者。")
else {
  for (const t of targets) {
    if (!save(t, "体质").ok) {
      status(t, "目盲", 1)
      hint("奇械师注法：光耀武器：" + t.name + " 体质豁免失败 → 目盲 1 回合（请消耗 1 反应与 1 充能；每长休 3 充能）。")
    } else {
      hint("奇械师注法：光耀武器：" + t.name + " 体质豁免成功。")
    }
  }
}
`
  }),
  extra({
    id: 'official.class.qi-xie-shi-zhu-fa-si-wei-di-shi',
    name: '奇械师注法：思维砥石',
    desc: '奇械师注法（3 充能，每长休恢复；需同调护符/服装/披风）：穿戴者专注豁免失败时，可以 1 反应消耗 1 充能将结果改为成功。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    target: { mode: 'self' },
    cast: `hint("奇械师注法：思维砥石：当穿戴者在一次专注豁免中失败时，可消耗 1 反应与 1 充能，将结果改为成功（每长休 3 充能）。")`
  }),
  extra({
    id: 'official.class.qi-xie-shi-zhu-fa-chi-li-zhi-dun',
    name: '奇械师注法：斥力之盾',
    desc: '奇械师注法（3 充能，每长休恢复；需同调盾牌）：被近战攻击命中后 1 反应消耗 1 充能，攻击者力量豁免（施法 DC）失败则击退至多 6m 或倒地（自选），成功也可击退至多 3m；同调时可用 1 附赠动作主动触发。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    params: [{ key: '效果', label: '击退 / 倒地（失败时）', type: 'string', default: '击退' }],
    cast: `
if (targets.length === 0) hint("奇械师注法：斥力之盾：请选择近战攻击者（或主动触发的触及范围内单位）。")
for (const t of targets) {
  if (!save(t, "力量").ok) {
    if (String(效果) === "倒地") status(t, "倒地", 1)
    else push(t, 6)
    hint("奇械师注法：斥力之盾：" + t.name + " 力量豁免失败 → " + (String(效果) === "倒地" ? "倒地" : "被击退至多 6m") + "（请消耗 1 充能；每长休 3 充能）。")
  } else {
    push(t, 3)
    hint("奇械师注法：斥力之盾：" + t.name + " 力量豁免成功 → 仍可击退至多 3m（请消耗 1 充能）。")
  }
}
`
  }),
  extra({
    id: 'official.class.qi-xie-shi-zhu-fa-mo-fa-li-liang-kui-jia',
    name: '奇械师注法：魔法力量盔甲',
    desc: '奇械师注法（4 充能，每长休恢复；需同调护甲）：力量技术检定/力量豁免可消耗 1 充能获 +智力调整值；将被击倒/束缚时可 1 反应 +1 充能避免；60 级起受击可 1 反应 +1 充能使攻击劣势。',
    ring: null,
    metaExtra: { maxCharge: 4, chargeAt: '每长休' },
    params: [
      { key: '模式', label: '力量强化 / 避免控制 / 攻击劣势', type: 'string', default: '力量强化' },
      { key: '等级', label: '角色等级（60 级起开放攻击劣势）', type: 'number', default: 1 }
    ],
    cast: `
if (String(模式) === "避免控制") {
  hint("奇械师注法：魔法力量盔甲：消耗 1 反应与 1 充能，避免被击倒或束缚（请手动撤销该状态；每长休 4 充能）。")
} else if (String(模式) === "攻击劣势") {
  if ((Number(等级) || 0) < 60) hint("奇械师注法：魔法力量盔甲：60 级起才可在即将受到攻击时消耗 1 充能使攻击劣势。")
  else hint("奇械师注法：魔法力量盔甲：消耗 1 反应与 1 充能，使即将到来的攻击获得劣势（请手动处理；每长休 4 充能）。")
} else {
  const bonus = Number(caster.mod("智力")) || 0
  hint("奇械师注法：魔法力量盔甲：本次力量技术检定或力量豁免 +" + bonus + "（智力调整值；请手动加到掷骰；消耗 1 充能，每长休 4 充能）。")
}
`
  }),
  extra({
    id: 'official.class.shi-yan-xing-ling-yao-bian-shen',
    name: '实验性灵药：变身',
    desc: '炼金师动作（60PP，持续 1 分钟）：目标受变形术的一种影响；非自愿目标魅力豁免（DC=灵药配置者智力 DC）抵抗，90 级起该豁免劣势。',
    ring: null,
    costPP: 60,
    cast: `hint("实验性灵药：变身：受灵药影响的目标获得变形术的一种影响，持续 1 分钟（非自愿目标可进行魅力豁免抵抗，DC = 灵药配置者的智力 DC；90 级起该豁免劣势）；跨卡变形规则请 DM 手动处理。")`
  }),
  extra({
    id: 'official.class.shi-yan-xing-ling-yao-qi-po',
    name: '实验性灵药：气魄',
    desc: '炼金师动作（60PP）：接下来 1 分钟，目标攻击掷骰与豁免检定 +2；90 级起改为 +3 且持续 1 小时。',
    ring: null,
    costPP: 60,
    params: [{ key: '等级', label: '角色等级（90 级 +3 且 1 小时）', type: 'number', default: 1 }],
    statuses: [
      st('实验性灵药·气魄', {
        lossOnTurn: 1,
        onAttackMdf: 2,
        abilitySaveMdf: { 力量: 2, 敏捷: 2, 体质: 2, 智力: 2, 感知: 2, 魅力: 2 },
        tags: ['增益']
      })
    ],
    cast: `
const lv = Number(等级) || 0
if (targets.length === 0) hint("实验性灵药：气魄：请选择饮用灵药的目标。")
for (const t of targets) {
  status(t, "实验性灵药·气魄", 10)
  hint("实验性灵药：气魄：" + t.name + " 接下来 1 分钟攻击掷骰与豁免检定 +2（已附加状态；" + (lv >= 90 ? "90 级起应改为 +3 并持续 1 小时，请手动调整。" : "90 级起改为 +3 且持续 1 小时。") + "）")
}
`
  }),
  extra({
    id: 'official.class.shi-yan-xing-ling-yao-zhi-liao',
    name: '实验性灵药：治疗',
    desc: '炼金师动作（60PP，立即）：被使用时给予目标该药水治疗量；制作时按威力 80 的治疗（任意属性，智力）计算，90 级起威力 120。',
    ring: null,
    power: 80,
    costPP: 60,
    params: [{ key: '等级', label: '角色等级（90 级起 120 威力）', type: 'number', default: 1 }],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 90 ? 120 : 80
if (targets.length === 0) hint("实验性灵药：治疗：请选择饮用灵药的目标。")
for (const t of targets) {
  heal(t, p, { power: true })
  hint("实验性灵药：治疗：" + t.name + " 获得 " + p + " 威力治疗（任意属性，智力；按威力公式已结算）。")
}
`
  }),
  extra({
    id: 'official.class.shi-yan-xing-ling-yao-ling-qiao',
    name: '实验性灵药：灵巧',
    desc: '炼金师动作（60PP）：接下来 1 分钟，目标回避 +2；90 级起改为 +3 且持续 1 小时。',
    ring: null,
    costPP: 60,
    params: [{ key: '等级', label: '角色等级（90 级 +3 且 1 小时）', type: 'number', default: 1 }],
    statuses: [st('实验性灵药·灵巧', { lossOnTurn: 1, underAttackMdf: -2, tags: ['增益'] })],
    cast: `
const lv = Number(等级) || 0
if (targets.length === 0) hint("实验性灵药：灵巧：请选择饮用灵药的目标。")
for (const t of targets) {
  status(t, "实验性灵药·灵巧", 10)
  hint("实验性灵药：灵巧：" + t.name + " 接下来 1 分钟回避 +2（已附加状态；" + (lv >= 90 ? "90 级起应改为 +3 并持续 1 小时，请手动调整。" : "90 级起改为 +3 且持续 1 小时。") + "）")
}
`
  }),
  extra({
    id: 'official.class.shi-yan-xing-ling-yao-ji-su',
    name: '实验性灵药：疾速',
    desc: '炼金师动作（60PP，1 小时）：目标移动力 +2m；90 级起改为 +3m。',
    ring: null,
    costPP: 60,
    params: [{ key: '等级', label: '角色等级（90 级 +3m）', type: 'number', default: 1 }],
    statuses: [st('实验性灵药·疾速', { lossOnTurn: 1, movMdf: 2, tags: ['增益'] })],
    cast: `
const lv = Number(等级) || 0
if (targets.length === 0) hint("实验性灵药：疾速：请选择饮用灵药的目标。")
for (const t of targets) {
  status(t, "实验性灵药·疾速", 600)
  hint("实验性灵药：疾速：" + t.name + " 接下来 1 小时移动力 +2m（已附加状态 600 回合；" + (lv >= 90 ? "90 级起应改为 +3m，请手动调整。" : "90 级起改为 +3m。") + "）")
}
`
  }),
  extra({
    id: 'official.class.shi-yan-xing-ling-yao-fei-xing',
    name: '实验性灵药：飞行',
    desc: '炼金师动作（60PP，1 小时）：目标获得飞行能力；90 级起额外获得先攻 +3。',
    ring: null,
    costPP: 60,
    params: [{ key: '等级', label: '角色等级（90 级首攻 +3）', type: 'number', default: 1 }],
    statuses: [st('实验性灵药·飞行', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
const lv = Number(等级) || 0
if (targets.length === 0) hint("实验性灵药：飞行：请选择饮用灵药的目标。")
for (const t of targets) {
  status(t, "实验性灵药·飞行", 600)
  if (lv >= 90) attrMod(t, "先攻", 3)
  hint("实验性灵药：飞行：" + t.name + " 接下来 1 小时获得飞行能力（请手动标记飞行；" + (lv >= 90 ? "已追加先攻 +3。" : "90 级起额外获得先攻 +3。") + "）")
}
`
  }),
  extra({
    id: 'official.class.shu-xing-beng-jie-ling-yao',
    name: '属性崩解灵药',
    desc: '战地药剂师动作（1 动作，每短休 1 次，180PP，12m，10 分钟）：制作并投掷属性崩解灵药，使一个目标受到攻击时属性克制伤害修正固定为 0，持续 10 分钟。',
    ring: null,
    costPP: 180,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    statuses: [st('属性崩解', { lossOnTurn: 0, tags: ['负面'] })],
    cast: `
if (targets.length === 0) hint("属性崩解灵药：请选择 12m 内可见的目标（最多影响 1 个生物）。")
for (const t of targets) {
  status(t, "属性崩解", 1)
  hint("属性崩解灵药：" + t.name + " 受到攻击时属性相克伤害修正固定为 0，持续 10 分钟（已附加状态；制作需 180PP、1 粗制药水与 3 无属性探测盐，药水有效期 10 分钟）。")
}
`
  }),
  extra({
    id: 'official.class.shu-xing-shou-lei',
    name: '属性手雷',
    desc: '战地药剂师动作（1 动作，30PP，12m）：用有属性探测盐调配属性手雷，投掷视为对目标造成 105 威力探测盐属性特殊伤害（50 级 135、90 级 165；智力）；可保存 10 回合并交给队友。',
    ring: null,
    power: 105,
    elemType: '无属性',
    psType: '特殊',
    costPP: 30,
    params: [
      { key: '探测盐属性', label: '探测盐属性（伤害属性）', type: 'string', default: '无属性' },
      { key: '等级', label: '角色等级（50/90 提升威力）', type: 'number', default: 1 }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 90 ? 165 : lv >= 50 ? 135 : 105
for (const t of targets) {
  damage(t, p, { type: 探测盐属性, attack: "特攻", mod: "智力", def: "特防", noAttackRoll: true, upcastBonus: false })
}
hint("属性手雷：对目标造成 " + p + " 威力" + 探测盐属性 + "属性特殊伤害（智力；消耗 30PP；手雷可保存 10 回合，可交给队友）。")
`
  }),
  extra({
    id: 'official.class.shu-xing-tan-ce',
    name: '属性探测',
    desc: '战地药剂师动作（1 附赠动作，至多 3 份无属性探测盐）：指定触及内宝可梦或环境，使探测盐获得其属性（22 种之一），10 分钟后失效。',
    ring: null,
    params: [{ key: '属性', label: '探测盐获得的属性', type: 'string', default: '无属性' }],
    cast: `hint("属性探测：消耗 1 附赠动作与至多 3 份无属性探测盐，指定触及范围内宝可梦或环境 → 本动作中使用的探测盐获得「" + 属性 + "」属性（22 种属性之一），10 分钟后失效回到无属性。") `
  }),
  extra({
    id: 'official.class.bu-zhi-ji-guan',
    name: '布置机关',
    desc: '机关道动作（1 动作，30PP）：在触及内未占据空间布置 1m×1m 魔法陷阱，盟友自动知晓、敌方不可见；可设自动（1.5m 内有生物经过触发）或手动（附赠/反应激发）；周围 1.5m 内生物相关豁免劣势；同时最多布置智力调整值个；50 级可选上位陷阱（90PP），90 级可选大师陷阱（180PP）。',
    ring: null,
    costPP: 30,
    metaExtra: { maxCharge: 1 },
    params: [
      { key: '陷阱', label: '布置的陷阱名', type: 'string', default: '异常陷阱' },
      { key: '触发方式', label: '自动 / 手动', type: 'string', default: '手动' }
    ],
    cast: `
const centerPt = ctx.aimPoint
  ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y }
  : targets.length > 0
    ? { x: targets[0].x, y: targets[0].y }
    : { x: caster.x, y: caster.y }
const maxTraps = Math.max(1, Math.floor(Number(caster.mod("智力")) || 1))
zone.create({ name: "机关陷阱", radius: 0.5, center: centerPt, maxPerOwner: maxTraps })
hint("布置机关：消耗 1 动作与 30PP 在 1m×1m 未占据空间布置「" + 陷阱 + "」（触发方式：" + 触发方式 + "）；盟友自动知晓、敌方不可见；同时最多布置 " + maxTraps + " 个（超出拆除最早的）；触发时中心 1.5m 内生物相关豁免劣势；50 级起可选上位陷阱 90PP，90 级起大师陷阱 180PP。")
`
  }),
  extra({
    id: 'official.class.gui-ling',
    name: '归零',
    desc: '钟表匠动作（1 附赠动作）：使校零中记录的单位回到记录位置（不愿者魅力豁免智力 DC 成功则不被返回且记录保留）；成功返回清除记录；可选择超载手表在当前位置与记录位置各造成半径 3m 的 200 威力力场物理/特殊伤害（不伤自己与被记录对象；双范围受两次伤害；敏捷失败修正 +1 且 3 回合敏捷/回避 -4、移动力 -3m）；超载后手表损坏需长休维修。',
    ring: null,
    power: 200,
    elemType: '力场',
    psType: '物理',
    params: [
      { key: '模式', label: '返回 / 超载爆炸 / 返回并超载', type: 'string', default: '返回并超载' },
      { key: '属性', label: '超载伤害属性（智力）', type: 'string', default: '无属性' },
      { key: '物理', label: '力场物理（否则特殊）', type: 'bool', default: true }
    ],
    statuses: [st('归零·超载', { lossOnTurn: 1, movMdf: -3, tags: ['负面'] })],
    cast: `
const mode = String(模式)
if (targets.length === 0) hint("归零：请选择被校零记录的单位（及超载范围内目标）。")
if (mode !== "超载爆炸") {
  for (const t of targets) {
    if (!save(t, "魅力").ok) hint("归零：" + t.name + " 魅力豁免失败 → 被返回校零记录的位置（记录清空；请手动移动棋子）。")
    else hint("归零：" + t.name + " 魅力豁免成功，不被返回（记录位置保留）。")
  }
}
if (mode !== "返回") {
  for (const t of targets) {
    const sv = save(t, "敏捷")
    const mod = (sv.ok ? 0 : 1)
    damage(t, 200, { type: 属性, attack: 物理 ? "物攻" : "特攻", mod: "智力", def: 物理 ? "物防" : "特防", noAttackRoll: true, modifier: mod, upcastBonus: false })
    if (!sv.ok) {
      attrMod(t, "敏捷", -4)
      attrMod(t, "闪避", -4)
      status(t, "归零·超载", 3)
      hint("归零（超载）：" + t.name + " 敏捷豁免失败 → 伤害修正 +1，3 回合内敏捷 -4、回避 -4、移动力 -3m（已附加状态）。")
    }
  }
  hint("归零（超载）：在当前位置与记录位置各造成半径 3m 的 200 威力力场" + (物理 ? "物理" : "特殊") + "伤害（不伤自己与被记录对象；同时处于两范围会受两次独立伤害）；手表超载损坏，需花费完整长休自由活动维修。")
}
`
  }),
  extra({
    id: 'official.class.zhan-chang-ji-xing-yao-shui',
    name: '战场即兴药水',
    desc: '战地药剂师动作（1 动作，30PP）：用药水材料调配；若为有属性探测盐则获得属性手雷：对 12m 内目标造成 105 威力探测盐属性特殊伤害（50 级 135、90 级 165；智力），可保存 10 回合或交给队友；否则按制作药水效果。',
    ring: null,
    costPP: 30,
    params: [
      { key: '探测盐属性', label: '探测盐属性（伤害属性）', type: 'string', default: '无属性' },
      { key: '等级', label: '角色等级（50/90 提升威力）', type: 'number', default: 1 }
    ],
    cast: `
const lv = Number(等级) || 0
const p = lv >= 90 ? 165 : lv >= 50 ? 135 : 105
if (targets.length === 0) hint("战场即兴药水：请选择 12m 内可见的目标（使用有属性探测盐时成为属性手雷，造成 " + p + " 威力伤害；否则按制作药水效果）。")
for (const t of targets) {
  damage(t, p, { type: 探测盐属性, attack: "特攻", mod: "智力", def: "特防", noAttackRoll: true, upcastBonus: false })
  hint("战场即兴药水：属性手雷对 " + t.name + " 造成 " + p + " 威力" + 探测盐属性 + "属性特殊伤害（智力；消耗 30PP；可保存 10 回合、交给队友）。")
}
`
  }),
  extra({
    id: 'official.class.kang-xing-ling-yao',
    name: '抗性灵药',
    desc: '战地药剂师动作（1 动作，30PP，12m，1 分钟，冷却 1）：用探测盐制作抗性/易伤灵药，给予目标探测盐属性 +1 抗性或 +1 易伤 1 分钟；同属性抗性与易伤抵消，重复只延长时间。',
    ring: null,
    costPP: 30,
    metaExtra: { cooldown: 1 },
    params: [
      { key: '属性', label: '探测盐属性', type: 'string', default: '无属性' },
      { key: '模式', label: '抗性 / 易伤', type: 'string', default: '抗性' }
    ],
    cast: `
if (targets.length === 0) hint("抗性灵药：请选择 12m 内可见的目标（最多影响 1 个生物）。")
for (const t of targets) {
  const delta = String(模式) === "易伤" ? 1 : -1
  typeMdfMod(t, 属性, delta)
  remind("抗性灵药（1 分钟）", t.name + " 获得「" + 属性 + "」属性 " + (delta > 0 ? "+1 易伤" : "+1 抗性") + "，持续 1 分钟；同属性抗性与易伤抵消，到期请手动移除。", { turns: 10, unit: "round" })
  hint("抗性灵药：" + t.name + " 获得「" + 属性 + "」+" + Math.abs(delta) + (delta > 0 ? " 易伤" : " 抗性") + "，持续 1 分钟。")
}
`
  }),
  extra({
    id: 'official.class.wu-shu-xing-tan-ce-yan-ji-shu',
    name: '无属性探测盐计数',
    desc: '战地药剂师动作（被动，10 份）：无属性探测盐计数，初始上限 10 份。',
    ring: null,
    metaExtra: { maxCharge: 10 },
    target: { mode: 'self' },
    cast: `hint("无属性探测盐计数：当前可持有的无属性探测盐最多 10 份（请查看次数面板；获得/消耗请手动记录）。") `
  }),
  extra({
    id: 'official.class.shi-jian-zu-lin',
    name: '时间租赁',
    desc: '钟表匠动作（1 附赠动作，60PP，触及，1 回合）：使一个触及单位获得 3 回合时间租赁；其下回合开始获得你移动力 0.5 倍、敏捷豁免优势、回避 +3，你失去 0.5 倍移动力且敏捷豁免劣势、回避 -3 至下回合；可用 1 附赠动作 +60PP 对 12m 内时间租赁目标再次触发；90 级回避最多 6，给到 6 时可改为目标立刻获得并立即使用 1 攻击动作并免费触发一次变速齿轮。',
    ring: null,
    costPP: 60,
    params: [
      { key: '模式', label: '给予 / 再次触发', type: 'string', default: '给予' },
      { key: '给予回避', label: '给予的回避数值（90 级最多 6）', type: 'number', default: 3 },
      { key: '等级', label: '角色等级（90 级强化）', type: 'number', default: 1 }
    ],
    statuses: [st('时间租赁', { lossOnTurn: 1, tags: ['状态'] })],
    cast: `
const lv = Number(等级) || 0
const evade = Math.max(1, Math.min(lv >= 90 ? 6 : 3, Math.floor(Number(给予回避) || 3)))
const half = Math.floor(Number(caster.maxMov()) * 0.5)
if (targets.length === 0) hint("时间租赁：请选择目标（首次为触及范围，再次触发为 12m 内拥有时间租赁者）。")
for (const t of targets) {
  status(t, "时间租赁", 3)
  if (String(模式) === "再次触发") {
    hint("时间租赁（再次触发）：消耗 1 附赠动作与 60PP，" + t.name + " 获得 0.5 倍你的移动力（" + half + "m）、敏捷豁免优势、回避 +" + evade + "（每单位每回合最多一次）。")
  } else {
    hint("时间租赁：" + t.name + " 获得 3 回合时间租赁；其下回合开始额外获得 " + half + "m 移动力、敏捷豁免优势、回避 +" + evade + "；你失去 " + half + " 移动力且直到下回合敏捷豁免劣势、回避 -" + evade + "（最多一名目标拥有来自你的时间租赁）。" + (lv >= 90 && evade >= 6 ? "已给到回避 6：可选择改为目标立刻获得并使用 1 个攻击动作，并免费触发一次变速齿轮。" : ""))
  }
}
`
  }),
  extra({
    id: 'official.class.shu-shi-gai-jin-shou-wei-ke-wen',
    name: '术式改进：守卫刻纹',
    desc: '机关道动作（3 环，1 动作，PP 180，触及）：刻画符文（调查 DC = 法术豁免 DC 可发现）；可选爆炸符文（半径 4m 内敏捷豁免失败受 170 威力酸/冰/火/电/力场特殊伤害，成功 -2；升环每环 +10）或法术符文（储备 3 环或以下法术，触发时施放）。',
    ring: 3,
    power: 170,
    elemType: '无属性',
    psType: '特殊',
    costPP: 180,
    params: [
      { key: '模式', label: '爆炸符文 / 法术符文', type: 'string', default: '爆炸符文' },
      { key: '属性', label: '爆炸符文伤害属性（酸/冰/火/电/力场）', type: 'string', default: '力场' }
    ],
    cast: `
if (String(模式) === "法术符文") {
  hint("术式改进：守卫刻纹（法术符文）：储备一个 3 环或以下已准备法术；触发符文时对其目标/区域中心（触发者）施放（请手动记录储备法术与触发条件；消耗 180PP）。")
} else {
  if (targets.length === 0) hint("术式改进：守卫刻纹（爆炸符文）：请选择半径 4m 范围内所有生物。")
  for (const t of targets) {
    const sv = save(t, "敏捷")
    damage(t, 170, { type: 属性, def: "特防", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })
    hint("术式改进：守卫刻纹（爆炸符文）：" + t.name + " 敏捷豁免" + (sv.ok ? "成功，伤害修正 -2" : "失败，受 170 威力" + 属性 + "特殊伤害") + "（符文近乎隐形；触发条件由你设定；4 环起每环威力 +10）。")
  }
}
`
  }),
  extra({
    id: 'official.class.shu-shi-gai-jin-jing-jie-jian-zhen',
    name: '术式改进：警戒箭阵',
    desc: '机关道动作（1 动作，PP 60，触及，8 小时）：创造魔法箭矢守卫 6m 半径区域；生物每回合首次进入或在区域内开始回合时一箭射向它，敏捷豁免（施法属性 DC）失败受 90 威力特殊穿刺伤害；箭矢摧毁后减少，4 箭耗尽法术终止；可指定排除生物。',
    ring: null,
    power: 90,
    elemType: '无属性',
    psType: '特殊',
    costPP: 60,
    params: [{ key: '属性', label: '魔法箭矢属性（须拥有 ≥30 STAB 的属性）', type: 'string', default: '无属性' }],
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? { x: targets[0].x, y: targets[0].y } : { x: caster.x, y: caster.y }
zone.create({ name: "警戒箭阵", radius: 6, center: centerPt, rounds: 4800, maxPerOwner: 1 })
hint("术式改进：警戒箭阵：在 6m 半径区域布置 4 支魔法箭矢（属性：" + 属性 + "，持续 8 小时）；生物每回合首次进入或在区域内开始回合时，箭矢射向它，敏捷豁免（施法属性 DC）失败受 90 威力特殊穿刺伤害（加成属性法术属性；请手动记录 4 箭消耗；可指定排除生物）。")
`
  }),
  extra({
    id: 'official.class.shu-shi-gai-jin-fang-hu-fa-zhen',
    name: '术式改进：防护法阵',
    desc: '机关道动作（1 动作，PP 180，2m，1 小时）：创造 2m 半径 4m 高正能量柱；选择天界/元素/精类/邪魔/不死/迷宫幻影受影响：不能以非魔法手段进入，传送进入需魅力豁免，其攻击劣势，区域内目标不受其魅惑/恐慌/附身；也可反向阻止离开。',
    ring: null,
    costPP: 180,
    params: [
      { key: '类型', label: '受影响生物类型（可多选）', type: 'string', default: '不死生物' },
      { key: '反向', label: '反向（阻止离开而非进入）', type: 'bool', default: false }
    ],
    cast: `
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? { x: targets[0].x, y: targets[0].y } : { x: caster.x, y: caster.y }
zone.create({ name: "防护法阵", radius: 2, center: centerPt, rounds: 600, maxPerOwner: 1 })
hint("术式改进：防护法阵：在 2m 半径 4m 高柱状区域布置防护法阵（1 小时）；受影响类型：「" + 类型 + "」（" + (反向 ? "反向：阻止离开" : "阻止进入") + "）；该类生物不能以非魔法手段进出，传送/位面进入需魅力豁免；其对区域内生物攻击劣势；区域内目标不受其魅惑/恐慌/附身。")
`
  }),
  extra({
    id: 'official.class.ji-xie-zhi-xin-neng-li-bian-hua',
    name: '机械之心：能力变化',
    desc: '奇械师动作（1 附赠动作，3m）：选择 3m 内一名单位（可自己），给予物攻/物防/特攻/特防之一 +25 或 -25；非自愿目标魅力豁免（智力 DC）成功则不受影响。',
    ring: null,
    params: [
      { key: '能力', label: '物攻 / 物防 / 特攻 / 特防', type: 'string', default: '物攻' },
      { key: '数值', label: '+25 或 -25', type: 'number', default: 25 }
    ],
    cast: `
if (targets.length === 0) hint("机械之心：能力变化：请选择 3m 内一名单位（可以为自己）。")
for (const t of targets) {
  const willing = t.code === caster.code || isAlly(caster, t)
  if (willing || !save(t, "魅力").ok) {
    attrMod(t, 能力, Number(数值) || 25)
    hint("机械之心：能力变化：" + t.name + " 的「" + 能力 + "」" + (Number(数值) >= 0 ? "+" : "") + (Number(数值) || 25) + "（已追加）。")
  } else {
    hint("机械之心：能力变化：" + t.name + " 魅力豁免成功，不受影响。")
  }
}
`
  }),
  extra({
    id: 'official.class.ji-xie-zhi-xin-fu-zhu-da-ji',
    name: '机械之心：辅助打击',
    desc: '奇械师动作（每回合三次，3m）：自己或 3m 内友方攻击时，使该次攻击额外造成 30 威力无属性物理穿刺或特殊伤害（智力，自选物攻物理/特攻特殊；继承攻击优劣势、修正与加成，但用你的参数计算）。',
    ring: null,
    power: 30,
    elemType: '无属性',
    psType: '物理',
    target: { mode: 'manual' },
    params: [{ key: '物理', label: '物攻物理穿刺（否则特攻特殊）', type: 'bool', default: true }],
    cast: `
for (const t of targets) {
  if (物理) damage(t, 30, { type: "无属性", aspect: "穿刺", attack: "物攻", mod: "智力", def: "物防", noAttackRoll: true, upcastBonus: false })
  else damage(t, 30, { type: "无属性", attack: "特攻", mod: "智力", def: "特防", noAttackRoll: true, upcastBonus: false })
  hint("机械之心：辅助打击：" + t.name + " 额外受到 30 威力无属性" + (物理 ? "物理穿刺" : "特殊") + "伤害（智力；每回合最多三次；继承本次攻击的优劣势/修正/加成但用你的参数计算，请手动核对）。")
}
`
  }),
  extra({
    id: 'official.class.xiao-ling',
    name: '校零',
    desc: '钟表匠动作（1 附赠动作，120PP，3 回合）：记录任意一个单位的当前位置（最多同时 1 个，3 回合后丢弃）；记录期间其受到驱散类效果时可提前结束记录，令其魅力豁免（智力 DC）失败则该次驱散不生效。',
    ring: null,
    costPP: 120,
    cast: `
if (targets.length === 0) hint("校零：请选择要记录当前位置的 1 个单位。")
for (const t of targets) {
  hint("校零：消耗 1 附赠动作与 120PP，记录 " + t.name + " 当前位置（最多 3 回合，最多同时 1 个单位）；记录期间其受到次级/高等复原等驱散效果时可提前结束记录：其魅力豁免（智力 DC）失败则该次驱散不生效且不返还资源。")
}
`
  }),
  extra({
    id: 'official.class.zhi-liao-fang-hu-mo-kuai',
    name: '治疗防护模块',
    desc: '奇械师动作（1 附赠动作，30PP，3m）：给予 3m 内一名友方（可自己）30 威力治疗或护盾（任意属性，智力）。',
    ring: null,
    power: 30,
    elemType: '无属性',
    psType: '物理',
    costPP: 30,
    params: [{ key: '模式', label: '治疗 / 护盾', type: 'string', default: '治疗' }],
    cast: `
if (targets.length === 0) hint("治疗防护模块：请选择 3m 内一名友方（可以是自己）。")
for (const t of targets) {
  if (String(模式) === "护盾") shield(t, 30, { power: true })
  else heal(t, 30, { power: true })
  hint("治疗防护模块：消耗 1 附赠动作与 30PP，" + t.name + " 获得 30 威力" + (String(模式) === "护盾" ? "护盾" : "治疗") + "（任意属性，智力）。")
}
`
  }),
  extra({
    id: 'official.class.ling-guang-yi-shan',
    name: '灵光一闪',
    desc: '奇械师动作（1 反应，6m，每长休次数 = 智力调整值至少 1）：当你或 6m 内可见生物进行技术检定或豁免时，将智力调整值加到该次检定掷骰中。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    params: [
      { key: '检定属性', label: '技术检定 / 豁免的属性', type: 'string', default: '力量' },
      { key: '检定类型', label: '技术检定 / 豁免', type: 'string', default: '技术' }
    ],
    cast: `
resource(caster, "reaction", -1)
const intMod = Number(caster.mod("智力")) || 0
const bonus = Math.max(1, intMod)
hint("灵光一闪：消耗 1 反应，将智力调整值 +" + bonus + " 加到本次" + String(检定类型) + "（" + String(检定属性) + "）检定掷骰中；每长休可用次数 = 智力调整值（至少 1）= " + bonus + " 次。")
`
  }),
  extra({
    id: 'official.class.wu-pin-zhu-fa',
    name: '物品注法',
    desc: '奇械师动作（1 动作，触及，每长休 3 次；60 级 4 次、100 级 5 次）：消耗 1 个可用奇械师注法与 1 个非魔法物件，触摸以注入注法使其成为魔法物品；可立即同调；注法持续无限，你死亡后于智力调整值天数后消失；每种注法同一时间只能存在于 1 件物品上，同时存在上限 = 每长休次数，超出时最旧注法立即结束。',
    ring: null,
    metaExtra: { maxCharge: 3, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（60 级 4 次 / 100 级 5 次）', type: 'number', default: 1 },
      { key: '注法名称', label: '使用的奇械师注法', type: 'string', default: '' },
      { key: '物件', label: '目标非魔法物件', type: 'string', default: '' },
      { key: '同调', label: '立即与物品同调', type: 'bool', default: false }
    ],
    cast: `
resource(caster, "action", -1)
const lv = Number(等级) || 0
const limit = lv >= 100 ? 5 : lv >= 60 ? 4 : 3
const intMod = Math.max(1, Number(caster.mod("智力")) || 0)
hint("物品注法：消耗 1 动作与 1 个可用奇械师注法，触摸「" + String(物件 || "目标物件") + "」注入「" + String(注法名称 || "所选注法") + "」使其成为魔法物品；每长休 " + limit + " 次（同时存在上限同为 " + limit + "，超出时最旧注法立即结束；每种注法同一时间只能存在于 1 件物品）；" + (同调 ? "已选择立即与其同调。" : "如需同调须按通常短休/长休程序。") + "你死亡后注法将在 " + intMod + " 天后消失（至少 1 天）。")
`
  }),
  extra({
    id: 'official.class.cu-zhi-yao-shui-ji-shu',
    name: '粗制药水计数',
    desc: '战地药剂师动作（10/10 份）：粗制药水共 10 份，按份数记录消耗；使用与制作效果按战地药剂师对应药水条目处理。',
    ring: null,
    metaExtra: { maxCharge: 10 },
    target: { mode: 'self' },
    cast: `hint("粗制药水计数：粗制药水共 10 份（剩余份数见次数面板）；每制作/使用 1 份消耗 1 次，具体药水效果按战地药剂师对应条目结算；该计数无自动恢复。") `
  }),
  extra({
    id: 'official.class.neng-li-bian-hua-mo-kuai',
    name: '能力变化模块',
    desc: '奇械师动作（1 动作，3m，每短休 1 次）：选择周围 3m 内一名单位（可自己），使其物攻/物防/特攻/特防中的一项 +20 或 -20；非自愿目标可进行魅力豁免（智力 DC），成功则不受影响且不消耗次数。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'manual' },
    params: [
      { key: '属性', label: '物攻 / 物防 / 特攻 / 特防', type: 'string', default: '物防' },
      { key: '方向', label: '+20（提升）/ -20（降低）', type: 'string', default: '+20' },
      { key: '非自愿', label: '目标为非自愿单位（魅力豁免，智力 DC）', type: 'bool', default: false }
    ],
    cast: `
resource(caster, "action", -1)
const key = String(属性)
const delta = String(方向) === "-20" ? -20 : 20
if (targets.length === 0) hint("能力变化模块：请选择周围 3m 内一名单位（可以是自己）。")
for (const t of targets) {
  if (非自愿 && save(t, "魅力").ok) {
    hint("能力变化模块：" + t.name + " 魅力豁免（智力 DC）成功 → 不受影响，且本效果使用次数不消耗（请手动恢复次数）。")
  } else {
    attrMod(t, key, delta)
    hint("能力变化模块：" + t.name + " 的" + key + " " + (delta > 0 ? "+" : "") + delta + "（来自模块；每短休 1 次经消耗行动动作）。")
  }
}
`
  }),
  extra({
    id: 'official.class.zi-ran-kui-zeng-ling-yao',
    name: '自然馈赠灵药',
    desc: '战地药剂师动作（1 动作，90PP，12m，10 分钟，每短休 1 次）：消耗 1 粗制药水与 1 有属性探测盐制作自然馈赠灵药；目标获得探测盐属性的属性一致加成 +20，持续 10 分钟；药水有效期 10 分钟，砸中生物生效且最多影响一个生物，同一生物同时只受益一瓶；制作后可免费投掷到 12m 内可见目标。',
    ring: null,
    costPP: 90,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'manual' },
    params: [{ key: '探测盐属性', label: '有属性探测盐的属性', type: 'string', default: '无属性' }],
    cast: `
resource(caster, "action", -1)
resource(caster, "pp", -90)
const elem = String(探测盐属性)
if (targets.length === 0) hint("自然馈赠灵药：制作并立即免费投掷到 12m 内一个可见目标（需消耗 1 粗制药水与 1 有属性探测盐；药水有效期 10 分钟）。")
for (const t of targets) {
  stabMod(t, elem, 20)
  remind("自然馈赠灵药（10 分钟）", t.name + " 获得「" + elem + "」属性一致加成 +20，持续 10 分钟；同一生物同时只受益于一瓶灵药；到期请手动移除。", { turns: 100, unit: "round", targets: [t] })
  hint("自然馈赠灵药：消耗 1 动作、90PP、1 粗制药水与 1 有属性探测盐 → " + t.name + " 获得「" + elem + "」属性一致加成 +20，持续 10 分钟（已追加 STAB 修正）；药水制作后 10 分钟内有效，砸中生物生效且最多影响 1 个生物。")
}
`
  }),
  extra({
    id: 'official.class.fu-zhu-da-ji-mo-kuai',
    name: '辅助打击模块',
    desc: '奇械师动作（1 反应，1.5m，每短休 2 次）：当你周围 1.5m 内的友方单位（含你自己）进行攻击时，使该次攻击获得攻击掷骰 +2。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每短休' },
    target: { mode: 'manual' },
    cast: `
resource(caster, "reaction", -1)
if (targets.length === 0) hint("辅助打击模块：请选择 1.5m 内正在发动攻击的友方单位（可为自己）。")
for (const t of targets) {
  nextAttackMod(t, { naturalBonus: 2, uses: 1, tags: ["辅助打击模块"] })
  hint("辅助打击模块：消耗 1 反应（每短休 2 次），使 " + t.name + " 该次攻击获得攻击掷骰 +2（已注入下一次攻击；若为当前攻击请手动 +2）。")
}
`
  }),
  extra({
    id: 'official.class.shan-dian-fa-she-qi',
    name: '闪电发射器',
    desc: '装甲师动作（1 攻击动作，18m）：用胸部或装甲拳头上的宝石节点作为奥能装甲自带简易远程武器进行主手普通攻击，造成 80 威力电特殊伤害（任意属性，智力；60 级 100、90 级 110）。',
    ring: null,
    power: 80,
    elemType: '电',
    psType: '特殊',
    target: { mode: 'manual' },
    params: [{ key: '等级', label: '角色等级（60 级 100 / 90 级 110）', type: 'number', default: 1 }],
    cast: `
resource(caster, "attackAction", -1)
const lv = Number(等级) || 0
const p = lv >= 90 ? 110 : lv >= 60 ? 100 : 80
if (targets.length === 0) hint("闪电发射器：请选择 18m 射程内的目标。")
for (const t of targets) {
  damage(t, p, { type: "电", def: "特防", attack: "特攻", mod: "智力", upcastBonus: false })
  hint("闪电发射器：使用 1 攻击动作进行主手普通攻击（18m 射程，受威胁），" + t.name + " 受到 " + p + " 威力电特殊伤害（任意属性，智力）。")
}
`
  }),
  extra({
    id: 'official.class.fang-hu-chang',
    name: '防护场',
    desc: '装甲师动作（1 附赠动作，每短休 1 次起阶梯）：给予自身 90 威力护盾（任意属性，智力）；脱下装甲则失去该护盾；50 级起每短休 2 次且 100 威力，90 级起 3 次且 110 威力。',
    ring: null,
    power: 90,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    params: [{ key: '等级', label: '角色等级（50 级 2 次/100；90 级 3 次/110）', type: 'number', default: 1 }],
    cast: `
resource(caster, "bonusAction", -1)
const lv = Number(等级) || 0
const p = lv >= 90 ? 110 : lv >= 50 ? 100 : 90
const times = lv >= 90 ? 3 : lv >= 50 ? 2 : 1
shield(caster, p, { power: true, mod: "智力" })
hint("防护场：消耗 1 附赠动作，给予自身 " + p + " 威力护盾（任意属性，智力）；每短休 " + times + " 次；脱下装甲将失去这部分护盾。")
`
  }),
  extra({
    id: 'official.class.lei-ting-zhan-quan',
    name: '雷霆战拳',
    desc: '装甲师动作（1 攻击动作，触及）：徒手普通攻击（不能是视为徒手攻击的招式或法术）的伤害属性可选力场（属性一致加成不变）；30 级威力 85、50 级 100、90 级 115；被命中的目标受干扰脉冲影响，对除你之外的目标攻击获得劣势 1 回合。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（30/50/90 级威力阶梯）', type: 'number', default: 1 },
      { key: '属性', label: '无属性 / 力场', type: 'string', default: '无属性' },
      { key: '性相', label: '伤害性相（如钝击）', type: 'string', default: '钝击' },
      { key: '威力', label: '本次徒手普通攻击威力（0=按等级自动）', type: 'number', default: 0 }
    ],
    statuses: [st('雷霆战拳·干扰脉冲', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
resource(caster, "attackAction", -1)
const lv = Number(等级) || 0
const auto = lv >= 90 ? 115 : lv >= 50 ? 100 : lv >= 30 ? 85 : 0
const p = Math.max(0, Number(威力) || 0) > 0 ? Math.max(0, Number(威力) || 0) : auto
if (targets.length === 0) hint("雷霆战拳：请选择触及范围内一个目标（徒手普通攻击威力按等级自动 " + auto + "）。")
for (const t of targets) {
  const r = damage(t, p, { type: String(属性) === "力场" ? "力场" : "无属性", aspect: String(性相) || "钝击", def: "物防", upcastBonus: false })
  if (r.hit) {
    status(t, "雷霆战拳·干扰脉冲", 1)
    hint("雷霆战拳：" + t.name + " 被装甲干扰脉冲影响 → 对除你之外的目标攻击获得劣势 1 回合（已附加状态；请手动排除对你的攻击）。")
  }
  hint("雷霆战拳：以奥能装甲自带简易近战武器进行徒手普通攻击，威力 " + p + "（" + (String(属性) === "力场" ? "力场" : "无属性") + "物理" + (String(性相) || "钝击") + "）。")
}
`
  }),
  extra({
    id: 'official.class.mo-su-lian-jin',
    name: '魔素炼金',
    desc: '炼金师动作（1 动作，自身，消耗 2 魔素，每魔素 30PP）：用触及内 ≥100ml 容器炼金出 100ml 灵药；两魔素属性不同 → 实验性灵药，相同 → 不稳定灵药（立刻可免费投掷，视为对应魔素招式，智力，1 回合、1 环、无专注，可额外消耗同属性魔素每份 +1 回合与 +1 环）；敌方被灵药效果影响需主动解除时可在回合开始免动作品豁免。',
    ring: null,
    costPP: 60,
    target: { mode: 'self' },
    params: [
      { key: '魔素1属性', label: '第一份魔素属性（火 / 水 / 气 / 土）', type: 'string', default: '火' },
      { key: '魔素2属性', label: '第二份魔素属性（火 / 水 / 气 / 土）', type: 'string', default: '水' },
      { key: '额外魔素', label: '额外消耗的同属性魔素数', type: 'number', default: 0 }
    ],
    cast: `
resource(caster, "action", -1)
const a1 = String(魔素1属性)
const a2 = String(魔素2属性)
const extra = Math.max(0, Math.floor(Number(额外魔素) || 0))
const pp = (2 + extra) * 30
resource(caster, "pp", -pp)
if (a1 === a2) {
  const map = a1 === "火" ? "火焰漩涡" : a1 === "水" ? "潮旋" : a1 === "气" ? "雷电囚笼" : "流沙深渊"
  hint("魔素炼金：消耗 1 动作、" + pp + "PP（" + (2 + extra) + " 魔素）→ 获得 1 瓶不稳定灵药（" + a1 + "属性）：可立刻免费投掷，视为使用 1 环「" + map + "」（智力，持续 " + (1 + extra) + " 回合，无专注，不受受威胁影响；每额外 1 魔素 +1 回合且 +1 环）。")
} else {
  hint("魔素炼金：消耗 1 动作、" + pp + "PP（" + (2 + extra) + " 魔素）→ 获得 1 瓶实验性灵药（" + a1 + " + " + a2 + "）：需 1 附赠动作饮用/外用或投掷动作使用（炼成后可立刻免费投掷），下次长休后未使用则失效；敌方被药水效果影响需主动解除时可在回合开始免动作品豁免。")
}
`
  }),
  extra({
    id: 'official.class.mo-neng-pao-tai',
    name: '魔能炮台',
    desc: '魔炮师动作（1 动作，至少 60PP，触及）：召唤小型或微型魔能炮台（同时只能有 1 个，最多 1 小时，可 1 动作提早消失）；选一般/力场/岩石/钢/火/水/草/电/冰/护盾或 ≥30 属性一致加成的属性；复制你的六项能力/属性/战斗四项/STAB（HP=消耗PP×2），中甲天生护甲，毒+2/超能力+4抗性，酸+1/力场+1易伤；每回合 1 动作 3m 移动；可 1 动作发射（18m，75/90/105 威力属性特殊或护盾，智力）或 1m 宽 6m 远能量光束（敏捷豁免失败同效，成功无效）。',
    ring: null,
    costPP: 60,
    target: { mode: 'self' },
    params: [
      { key: '模式', label: '召唤 / 发射 / 光束 / 消失', type: 'string', default: '召唤' },
      { key: '炮台属性', label: '一般/力场/岩石/钢/火/水/草/电/冰/护盾/自定义', type: 'string', default: '力场' },
      { key: '形态', label: '小型 / 微型', type: 'string', default: '小型' },
      { key: '消耗PP', label: '召唤消耗的 PP（至少 60）', type: 'number', default: 60 },
      { key: '等级', label: '角色等级（50/90 级威力阶梯）', type: 'number', default: 1 }
    ],
    cast: `
const lv = Number(等级) || 0
const mode = String(模式)
const elem = String(炮台属性)
const p = lv >= 90 ? 105 : lv >= 50 ? 90 : 75
if (mode === "发射") {
  for (const t of targets) {
    if (elem === "护盾") shield(t, p, { power: true, mod: "智力" })
    else damage(t, p, { type: elem, attack: "特攻", mod: "智力", def: "特防", noAttackRoll: true, upcastBonus: false })
    hint("魔能炮台（发射）：消耗炮台 1 动作，对 18m 内有路径的 " + t.name + " 造成 " + p + " 威力" + (elem === "护盾" ? "护盾（任意属性，智力）" : elem + "属性特殊伤害（智力）") + "；受你受威胁状态影响。")
  }
} else if (mode === "光束") {
  for (const t of targets) {
    if (save(t, "敏捷").ok) {
      hint("魔能炮台（光束）：" + t.name + " 敏捷豁免成功，不受影响。")
    } else {
      if (elem === "护盾") shield(t, p, { power: true, mod: "智力" })
      else damage(t, p, { type: elem, attack: "特攻", mod: "智力", def: "特防", noAttackRoll: true, upcastBonus: false })
      hint("魔能炮台（光束）：消耗炮台 1 动作，1m 宽 6m 远光束内 " + t.name + " 敏捷豁免失败 → 受到 " + p + " 威力" + (elem === "护盾" ? "护盾" : elem + "属性特殊伤害") + "（智力）。")
    }
  }
} else if (mode === "消失") {
  hint("魔能炮台：以 1 个动作提早让魔能炮台消失。")
} else {
  const pp = Math.max(60, Math.floor(Number(消耗PP) || 60))
  resource(caster, "action", -1)
  resource(caster, "pp", -pp)
  hint("魔能炮台：消耗 1 动作与 " + pp + "PP 召唤" + 形态 + "魔能炮台（" + elem + "属性；HP/最大 HP = " + (pp * 2) + "，复制你的六项能力/属性/战斗四项/STAB，中甲天生护甲，毒 +2/超能力 +4 抗性、酸 +1/力场 +1 易伤；同时只能拥有 1 个、最多 1 小时；每回合 1 动作 3m 移动；可发射 18m " + p + " 威力" + elem + "特殊或护盾，或 1m 宽 6m 远光束敏捷豁免失败同效）。")
}
`
  })
]
