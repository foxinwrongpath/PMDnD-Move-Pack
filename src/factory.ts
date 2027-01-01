/**
 * 参数化招式工厂：把高频官方招式浓缩为几行纯数据配置，统一输出标准 MoveProgram（IR schema 2）。
 * 覆盖 5 大常用基底：直伤、伤害+豁免/状态、回复/护盾/增益、环境/场地、反应/拦截/反击。
 * 支持按环位缩放（powerByRing / hitsByRing / stacksByRing / pushByRing / layersByRing）、
 * 按环位追加效果（ringEffects）与自定义升环开关（upcastBonus）。
 */
import { IR_SCHEMA, type Handler, type MoveMeta, type MoveProgram, type StatusDef, type TargetSpec, type VarDef } from './ir'

function jsStr(s: string): string {
  return JSON.stringify(s)
}

function ringNumberExpr(base: number, byRing?: Record<number, number>): string {
  if (!byRing || Object.keys(byRing).length == 0) return String(base)
  const tiers = Object.keys(byRing)
    .map(Number)
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => b - a)
  const parts: string[] = []
  for (const r of tiers) {
    parts.push(`ring >= ${r} ? ${byRing[r]}`)
  }
  parts.push(String(base))
  return `(${parts.join(' : ')})`
}

export interface RingEffectSpec {
  /** 生效最低环位（ring >= minRing 时执行） */
  minRing: number
  /** 在目标循环内执行（可使用 t / r / sv 等变量）的 JS 代码片段 */
  code: string
}

function emitRingEffects(lines: string[], effects: RingEffectSpec[] | undefined, pad: string): void {
  if (!effects || effects.length == 0) return
  for (const ef of effects) {
    lines.push(`${pad}if (ring >= ${Math.floor(ef.minRing)}) { ${ef.code} }`)
  }
}

export interface AttackMoveSpec {
  id: string
  name: string
  description: string
  meta: MoveMeta
  target?: TargetSpec
  /** 按环位覆盖威力（未命中环位时回退 meta.power） */
  powerByRing?: Record<number, number>
  /** 攻击段数（默认 1） */
  hits?: number
  /** 按环位覆盖攻击段数 */
  hitsByRing?: Record<number, number>
  /** 额外攻击优势/劣势层数 */
  adv?: number
  dis?: number
  /** 暴击阈值（默认 20，如 19 表示 19–20 暴击） */
  critThreshold?: number
  noFumble?: boolean
  noAttackRoll?: boolean
  modifier?: number
  /** 物理性相：挥砍 / 穿刺 / 钝击（手册明确写明时传入 damage 的 aspect） */
  aspect?: string
  /** 设为 false 时关闭临时升环默认首次伤害 +10（适合自定义升环效果的招式） */
  upcastBonus?: boolean
  /** 命中后无条件施加的状态 */
  onHitStatus?: { name: string; stacks?: number; stacksByRing?: Record<number, number> }
  /** 命中后附加的联携附伤（inherited linked roll） */
  linked?: { amount: number; type?: string; modifier?: number }
  /** 施放后给自身的反伤（如舍身冲撞） */
  recoil?: { amount: number; type?: string; modifier?: number }
  /** 按环位追加的额外效果（在每次攻击循环内执行，可用 t / r） */
  ringEffects?: RingEffectSpec[]
  /** 人工裁定/剧情提示 */
  hint?: string
}

export function makeAttackMove(spec: AttackMoveSpec): MoveProgram {
  const basePower = spec.meta.power ?? 50
  const dmgOpts: string[] = []
  if (spec.meta.elemType) dmgOpts.push(`type: ${jsStr(spec.meta.elemType)}`)
  if (spec.aspect) dmgOpts.push(`aspect: ${jsStr(spec.aspect)}`)
  if (spec.adv) dmgOpts.push(`adv: ${spec.adv}`)
  if (spec.dis) dmgOpts.push(`dis: ${spec.dis}`)
  if (spec.critThreshold !== undefined) dmgOpts.push(`critThreshold: ${spec.critThreshold}`)
  if (spec.noFumble) dmgOpts.push('noFumble: true')
  if (spec.noAttackRoll) dmgOpts.push('noAttackRoll: true')
  if (spec.modifier !== undefined) dmgOpts.push(`modifier: ${spec.modifier}`)
  if (spec.upcastBonus === false) dmgOpts.push('upcastBonus: false')

  const lines: string[] = []
  if (spec.hint) lines.push(`hint(${jsStr(spec.hint)})`)
  const pExpr = ringNumberExpr(basePower, spec.powerByRing)
  const hitsExpr = ringNumberExpr(Math.max(1, spec.hits ?? 1), spec.hitsByRing)
  const useLoop = Boolean(spec.hitsByRing && Object.keys(spec.hitsByRing).length > 0) || (spec.hits ?? 1) > 1
  lines.push(`const p = ${pExpr}`)
  if (useLoop) lines.push(`const hits = ${hitsExpr}`)
  lines.push('for (const t of targets) {')
  if (useLoop) lines.push('  for (let i = 0; i < hits; i++) {')
  const pad = useLoop ? '    ' : '  '
  lines.push(`${pad}const r = damage(t, p${dmgOpts.length ? `, { ${dmgOpts.join(', ')} }` : ''})`)
  if (spec.onHitStatus) {
    const stExpr = ringNumberExpr(spec.onHitStatus.stacks ?? 1, spec.onHitStatus.stacksByRing)
    lines.push(`${pad}if (r.hit) status(t, ${jsStr(spec.onHitStatus.name)}, ${stExpr})`)
  }
  if (spec.linked) {
    const lo = [`linked: true`]
    if (spec.linked.type) lo.push(`type: ${jsStr(spec.linked.type)}`)
    if (spec.linked.modifier !== undefined) lo.push(`modifier: ${spec.linked.modifier}`)
    lines.push(`${pad}if (r.hit) damage(t, ${spec.linked.amount}, { ${lo.join(', ')} })`)
  }
  if (spec.recoil) {
    const ro = [`linked: true`]
    if (spec.recoil.type) ro.push(`type: ${jsStr(spec.recoil.type)}`)
    if (spec.recoil.modifier !== undefined) ro.push(`modifier: ${spec.recoil.modifier}`)
    lines.push(`${pad}if (r.hit) damage(caster, ${spec.recoil.amount}, { ${ro.join(', ')} })`)
  }
  emitRingEffects(lines, spec.ringEffects, pad)
  if (useLoop) lines.push('  }')
  lines.push('}')

  return {
    schema: IR_SCHEMA,
    id: spec.id,
    name: spec.name,
    description: spec.description,
    meta: spec.meta,
    params: [],
    vars: [],
    target: spec.target ?? { mode: 'manual' },
    handlers: [{ on: 'cast', code: lines.join('\n') }]
  }
}

export interface SaveMoveSpec extends AttackMoveSpec {
  save: {
    skill: string
    /** 若 true，则先做豁免再按结果调整伤害；否则先打伤害再做豁免施加状态 */
    beforeDamage?: boolean
    /** 豁免成功时的伤害修正（如 -2） */
    onSuccessModifier?: number
    /** 豁免失败施加的状态 */
    onFailStatus?: { name: string; stacks?: number; stacksByRing?: Record<number, number> }
    /** 豁免失败时击退距离（米） */
    push?: number
    /** 按环位覆盖击退距离 */
    pushByRing?: Record<number, number>
  }
}

export function makeSaveMove(spec: SaveMoveSpec): MoveProgram {
  const basePower = spec.meta.power ?? 50
  const lines: string[] = []
  if (spec.hint) lines.push(`hint(${jsStr(spec.hint)})`)
  lines.push(`const p = ${ringNumberExpr(basePower, spec.powerByRing)}`)
  lines.push('for (const t of targets) {')
  lines.push(`  const sv = save(t, ${jsStr(spec.save.skill)})`)
  const optsBase: string[] = []
  if (spec.meta.elemType) optsBase.push(`type: ${jsStr(spec.meta.elemType)}`)
  if (spec.aspect) optsBase.push(`aspect: ${jsStr(spec.aspect)}`)
  if (spec.noAttackRoll) optsBase.push('noAttackRoll: true')
  if (spec.adv) optsBase.push(`adv: ${spec.adv}`)
  if (spec.dis) optsBase.push(`dis: ${spec.dis}`)
  if (spec.upcastBonus === false) optsBase.push('upcastBonus: false')
  if (spec.save.beforeDamage) {
    const failOpts = optsBase.length ? `, { ${optsBase.join(', ')} }` : ''
    const succOpts = [...optsBase]
    if (spec.save.onSuccessModifier !== undefined) {
      succOpts.push(`modifier: ${spec.save.onSuccessModifier}`)
    }
    lines.push(`  const r = sv.ok ? damage(t, p${succOpts.length ? `, { ${succOpts.join(', ')} }` : ''}) : damage(t, p${failOpts})`)
  } else {
    lines.push(`  const r = damage(t, p${optsBase.length ? `, { ${optsBase.join(', ')} }` : ''})`)
  }
  if (spec.save.onFailStatus) {
    const stExpr = ringNumberExpr(spec.save.onFailStatus.stacks ?? 1, spec.save.onFailStatus.stacksByRing)
    lines.push(`  if (!sv.ok) status(t, ${jsStr(spec.save.onFailStatus.name)}, ${stExpr})`)
  }
  if (spec.save.push || spec.save.pushByRing) {
    const pushExpr = ringNumberExpr(spec.save.push ?? 0, spec.save.pushByRing)
    lines.push(`  if (!sv.ok) push(t, ${pushExpr})`)
  }
  emitRingEffects(lines, spec.ringEffects, '  ')
  lines.push('  if (!r.hit && !sv.ok) log(t.name + " 豁免失败")')
  lines.push('}')

  return {
    schema: IR_SCHEMA,
    id: spec.id,
    name: spec.name,
    description: spec.description,
    meta: spec.meta,
    params: [],
    vars: [],
    target: spec.target ?? { mode: 'manual' },
    handlers: [{ on: 'cast', code: lines.join('\n') }]
  }
}

export interface BuffMoveSpec {
  id: string
  name: string
  description: string
  meta: MoveMeta
  target?: TargetSpec
  heal?: number
  healPower?: boolean
  shield?: number
  levelMods?: { stat: string; delta: number }[]
  attrMods?: { stat: string; delta: number }[]
  statuses?: { name: string; stacks?: number; stacksByRing?: Record<number, number> }[]
  customStatuses?: StatusDef[]
  vars?: VarDef[]
  extraHandlers?: Handler[]
  extraInitCode?: string
  ringEffects?: RingEffectSpec[]
  hint?: string
}

export function makeBuffMove(spec: BuffMoveSpec): MoveProgram {
  const lines: string[] = []
  if (spec.hint) lines.push(`hint(${jsStr(spec.hint)})`)
  lines.push('for (const t of targets) {')
  if (spec.heal) {
    lines.push(`  heal(t, ${spec.heal}${spec.healPower ? ', { power: true }' : ''})`)
  }
  if (spec.shield) {
    lines.push(`  shield(t, ${spec.shield}, true)`)
  }
  for (const lm of spec.levelMods ?? []) {
    lines.push(`  levelMod(t, ${jsStr(lm.stat)}, ${lm.delta})`)
  }
  for (const am of spec.attrMods ?? []) {
    lines.push(`  attrMod(t, ${jsStr(am.stat)}, ${am.delta})`)
  }
  for (const st of spec.statuses ?? []) {
    const stExpr = ringNumberExpr(st.stacks ?? 1, st.stacksByRing)
    lines.push(`  status(t, ${jsStr(st.name)}, ${stExpr})`)
  }
  emitRingEffects(lines, spec.ringEffects, '  ')
  lines.push('}')
  if (spec.extraInitCode) lines.push(spec.extraInitCode)

  return {
    schema: IR_SCHEMA,
    id: spec.id,
    name: spec.name,
    description: spec.description,
    meta: spec.meta,
    params: [],
    vars: spec.vars ?? [],
    target: spec.target ?? { mode: 'self' },
    statuses: spec.customStatuses,
    handlers: [{ on: 'cast', code: lines.join('\n') }, ...(spec.extraHandlers ?? [])]
  }
}

export interface EnvMoveSpec {
  id: string
  name: string
  description: string
  meta: MoveMeta
  envName: string
  layers: number
  layersByRing?: Record<number, number>
  concentrate?: boolean
  hint?: string
}

export function makeEnvMove(spec: EnvMoveSpec): MoveProgram {
  const lines: string[] = []
  if (spec.hint) lines.push(`hint(${jsStr(spec.hint)})`)
  lines.push(`const layers = ${ringNumberExpr(spec.layers, spec.layersByRing)}`)
  lines.push(`env.set(${jsStr(spec.envName)}, layers)`)
  if (spec.concentrate) lines.push('concentrate(caster)')
  lines.push(`log(${jsStr(spec.envName)} + " 已设为 " + layers + " 层")`)

  return {
    schema: IR_SCHEMA,
    id: spec.id,
    name: spec.name,
    description: spec.description,
    meta: spec.meta,
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [{ on: 'cast', code: lines.join('\n') }]
  }
}

export interface ReactionMoveSpec {
  id: string
  name: string
  description: string
  meta: MoveMeta
  castCode: string
  reactionEvent: Handler['on']
  reactionCode: string
  vars?: VarDef[]
  statuses?: StatusDef[]
  hint?: string
}

export function makeReactionMove(spec: ReactionMoveSpec): MoveProgram {
  const castLines: string[] = []
  if (spec.hint) castLines.push(`hint(${jsStr(spec.hint)})`)
  castLines.push(spec.castCode)

  return {
    schema: IR_SCHEMA,
    id: spec.id,
    name: spec.name,
    description: spec.description,
    meta: spec.meta,
    params: [],
    vars: spec.vars ?? [],
    target: { mode: 'self' },
    statuses: spec.statuses,
    handlers: [
      { on: 'cast', code: castLines.join('\n') },
      { on: spec.reactionEvent, code: spec.reactionCode }
    ]
  }
}
