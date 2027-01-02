/**
 * 法术程序构造小工具：压缩重复的 MoveProgram 样板（meta 默认值、handler 组装、状态默认值）。
 * 仅用于 spells/ringN.ts，不改变任何运行时语义。
 */
import type {
  CustomFn,
  Handler,
  MoveMeta,
  MoveProgram,
  ParamDef,
  StatusDef,
  TargetSpec,
  VarDef
} from '../../../ir'

export interface SpellSpec {
  id: string
  name: string
  desc: string
  ring: number
  power?: number
  elemType?: string
  psType?: string
  costPP?: number
  metaExtra?: Partial<MoveMeta>
  target?: TargetSpec
  aim?: MoveProgram['aim']
  params?: ParamDef[]
  vars?: VarDef[]
  statuses?: StatusDef[]
  /** 施放处理器代码；缺省时需用 handlers 提供 */
  cast?: string
  /** 追加事件处理器 */
  handlers?: Handler[]
  functions?: CustomFn[]
}

export function spell(p: SpellSpec): MoveProgram {
  const meta: MoveMeta = {
    ring: p.ring,
    power: p.power ?? 0,
    costPP: p.costPP ?? p.ring * 30
  }
  if (p.elemType) meta.elemType = p.elemType
  if (p.psType) meta.psType = p.psType
  if (p.metaExtra) Object.assign(meta, p.metaExtra)
  const handlers: Handler[] = []
  if (p.cast && p.cast.trim()) handlers.push({ on: 'cast', code: p.cast.trim() })
  if (p.handlers) handlers.push(...p.handlers)
  const out: MoveProgram = {
    schema: 2,
    id: p.id,
    name: p.name,
    description: p.desc,
    meta,
    params: p.params ?? [],
    vars: p.vars ?? [],
    target: p.target ?? { mode: 'manual' },
    handlers
  }
  if (p.aim) out.aim = p.aim
  if (p.statuses && p.statuses.length) out.statuses = p.statuses
  if (p.functions && p.functions.length) out.functions = p.functions
  return out
}

/** 自定义状态的默认值（持续型）；仅需覆写差异字段 */
export function st(name: string, overrides: Partial<StatusDef> = {}): StatusDef {
  return {
    name,
    accumulate: false,
    stack: 1,
    lossOnTurn: 1,
    lossOnHit: 0,
    lossOnHeal: 0,
    grandMdf: 0,
    onAttackMdf: 0,
    underAttackMdf: 0,
    ...overrides
  }
}

/** 累积型状态默认值 */
export function stA(name: string, overrides: Partial<StatusDef> = {}): StatusDef {
  return st(name, { accumulate: true, stack: 1, lossOnTurn: 0, ...overrides })
}
