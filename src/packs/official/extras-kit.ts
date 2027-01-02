/**
 * 宝可梦特性 / 职业动作程序构造小工具：压缩重复的 MoveProgram 样板。
 * 约定见 docs/gen-extras/CONVENTIONS.md：
 * - 无环位（ring 为空）→ meta.ring: 0、meta.costPP: 0、elemType: '无属性'、psType: '物理'
 * - 明确 PP 字段 → meta.costPP 直接取该值
 * - 次数限制 / 恢复限制 → meta.maxCharge / maxChargeByRing / chargeAt / chargeGroup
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
} from '../../ir'

export interface ExtraSpec {
  id: string
  name: string
  desc: string
  /** 源环位；null / undefined 表示无环位特性 */
  ring?: number | null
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
  handlers?: Handler[]
  functions?: CustomFn[]
}

export function extra(p: ExtraSpec): MoveProgram {
  const hasRing = p.ring !== null && p.ring !== undefined && p.ring >= 0
  const meta: MoveMeta = {
    ring: hasRing ? Number(p.ring) : 0,
    power: p.power ?? 0,
    elemType: p.elemType ?? '无属性',
    psType: p.psType ?? '物理',
    costPP: p.costPP ?? 0
  }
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

/** 持续型自定义状态默认值 */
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

/** 累积型自定义状态默认值 */
export function stA(name: string, overrides: Partial<StatusDef> = {}): StatusDef {
  return st(name, { accumulate: true, stack: 1, lossOnTurn: 0, ...overrides })
}

/** 生成 `hint("...")` 代码，自动转义文本 */
export function hintLine(text: string): string {
  return `hint(${JSON.stringify(text)})`
}

/** 生成 `remind(label, desc, opts)` 代码 */
export function remindLine(label: string, desc: string, opts: Record<string, unknown> = {}): string {
  const optsSrc = JSON.stringify(opts).replace(/"([a-zA-Z_]+)":/g, '$1:')
  return `remind(${JSON.stringify(label)}, ${JSON.stringify(desc)}, ${optsSrc})`
}
