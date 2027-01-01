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
}

const q = (v: string) => JSON.stringify(v)

function blowCode(spec: ElixirSpec, targetVar: string, withThreat: boolean): string {
  const aspectPart = spec.aspect ? `, aspect: ${q(spec.aspect)}` : ''
  const atkDef = spec.psType === '特殊' ? 'attack: "特攻", def: "特防"' : 'attack: "特攻", def: "物防"'
  const bindLine = spec.bind ? `  if (!sv.ok) status(${targetVar}, "束缚", 1)` : ''
  return `const sv = save(${targetVar}, "敏捷"${withThreat ? ', svOpts' : ''})
damage(${targetVar}, ${spec.power}, { type: ${q(spec.elem)}${aspectPart}, ${atkDef}, noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })
${bindLine}`
}

function elixir(spec: ElixirSpec): MoveProgram {
  const params: ParamDef[] = []
  if (spec.flexRadius) params.push({ key: '半径', label: '区域半径（1.5–3m）', type: 'number', default: 1.5 })
  params.push({ key: '受威胁', label: '施法者受威胁（目标豁免优势）', type: 'bool', default: false })
  const radiusLine = spec.flexRadius
    ? `const rad = Math.max(1.5, Math.min(3, Number(半径) || 1.5))`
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
hint(${q(`${spec.name}：12m 内指定点产生半径 ${spec.flexRadius ? '1.5–3' : '1.5'}m 的${spec.zoneName}（困难地形；专注期间存在，持续 ${spec.rounds} 回合）；范围内目标敏捷豁免失败受 ${spec.power} 威力${spec.elem}${spec.psType === '特殊' ? '特殊' : '物理'}${spec.aspect ?? ''}伤害，成功伤害修正 -2；回合开始或首次进入范围的目标也会受到相同效果（每目标每轮最多一次）。${spec.bind ? '4 重：豁免失败者陷入束缚 1 回合（可用 1 动作力量豁免解除）。' : ''}`)})
for (const t of targets) {
  ${blowCode(spec, 't', true).replace(/\n/g, '\n  ')}
}
`
  const turnHandler = `
if (target.code !== caster.code && zone.inZone(target, ${q(spec.zoneName)})) {
  ${blowCode(spec, 'target', false).replace(/\n/g, '\n  ')}
  hint(${q(`${spec.name}：${spec.zoneName}内目标回合开始/进入 → 结算 ${spec.power} 威力${spec.elem}${spec.psType === '特殊' ? '特殊' : '物理'}${spec.aspect ?? ''}伤害（敏捷豁免成功 -2）。`)})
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

const TX = (n: number, elem: string, zone: string, id: string) => {
  const map: Record<string, { ps: '物理' | '特殊'; aspect?: string }> = {
    地面: { ps: '物理', aspect: '钝击' },
    电: { ps: '特殊' },
    水: { ps: '特殊' },
    火: { ps: '特殊' }
  }
  return { n, elem, zone, id, ...map[elem] }
}

function makeElixir(level: number, elem: string): MoveProgram {
  const t = TX(level, elem, elem === '地面' ? '流沙' : elem === '电' ? '雷电囚笼' : elem === '水' ? '水流漩涡' : '火焰漩涡', elem)
  const cn = elem
  const power = level === 2 ? 50 : level === 3 ? 70 : 80
  const rounds = level === 2 ? 1 : level === 3 ? 2 : 3
  const pp = level === 2 ? 60 : level === 3 ? 90 : 120
  const ring = level === 2 ? 1 : level === 3 ? 2 : 3
  return elixir({
    id: `official.class.${level}-zhong-bu-wen-ding-ling-yao-${elem === '地面' ? 'tu' : elem === '电' ? 'qi' : elem === '水' ? 'shui' : 'huo'}`,
    name: `${level}重不稳定灵药：${cn === '地面' ? '土' : cn === '电' ? '气' : cn === '水' ? '水' : '火'}`,
    ring,
    power,
    elem,
    zoneName: t.zone,
    psType: t.ps,
    aspect: t.aspect,
    pp,
    rounds,
    bind: level === 4,
    flexRadius: level >= 3
  })
}

export const ARTIFICER_ACTIONS: MoveProgram[] = [
  makeElixir(2, '地面'),
  makeElixir(2, '电'),
  makeElixir(2, '水'),
  makeElixir(2, '火'),
  makeElixir(3, '地面'),
  makeElixir(3, '电'),
  makeElixir(3, '水'),
  makeElixir(3, '火'),
  makeElixir(4, '地面'),
  makeElixir(4, '电')
]
