/**
 * 招式程序 IR（Intermediate Representation）
 *
 * 这是「自动招式」系统的唯一事实来源：
 * - 招式逻辑是纯 JS 代码：每个事件处理器是一段 JS 函数体，可使用顶层内置函数、上下文绑定与自定义函数；
 * - IR 中不包含任何函数或类实例，可被 JSON.stringify / ESSerializer 直接保存。
 */

export const IR_SCHEMA = 2

export type VarScope = 'caster' | 'target' | 'battle' | 'move'
export type VarLifetime = 'cast' | 'turn' | 'round' | 'encounter' | 'permanent'
export type VarValue = number | boolean | string

export interface ParamDef {
  key: string
  label?: string
  type: 'number' | 'bool' | 'string'
  default: number | boolean | string
}

export interface VarDef {
  key: string
  label?: string
  scope: VarScope
  initial: VarValue
  min?: number
  max?: number
  lifetime: VarLifetime
}

export type TargetSpec =
  | { mode: 'manual' }
  | { mode: 'self' }
  | { mode: 'allEnemies' }
  | { mode: 'allAllies' }
  | { mode: 'all' }
  | { mode: 'inRange'; side: 'enemy' | 'ally' | 'any'; range: number }

export type AimShape = 'circle' | 'cone' | 'line' | 'rect' | 'dash'

/** 可选的地图瞄准元数据：用于地图上绘制圆/锥/线/矩形预览并把鼠标方向/落点注入 ctx */
export interface AimSpec {
  shape: AimShape
  /** 射程或形状长度/半径（米） */
  range?: number
  /** 直线或冲刺宽度（米，默认 1） */
  width?: number
  /** 锥形总夹角（度，1–179，默认 45） */
  angle?: number
  /** 阵营过滤（默认 enemy） */
  side?: 'enemy' | 'ally' | 'any'
  /** 若指定，确认瞄准时把方向角（度）写入该参数 */
  directionParam?: string
  /** circle / rect 形状时是否以施法者为中心（true = 以施法者为中心，false/省略 = 远程落点或角点拉至鼠标点） */
  centered?: boolean
  /** 远程圆形 AoE 的最大施法射程（米，用于在地图上绘制射程圈与距离超限提醒） */
  castRange?: number
}

/** 招式内事件（cast / afterDamage / onHit / onCrit / onMiss）与回合/轮事件（由先攻面板推进触发） */
export type EventName =
  | 'cast'
  | 'afterDamage'
  | 'onHit'
  | 'onCrit'
  | 'onMiss'
  | 'onTurnStart'
  | 'onTurnEnd'
  | 'onRoundStart'
  | 'onRoundEnd'
  | 'onBeforeAttack'
  | 'onDealtCrit'
  | 'onAttacked'
  | 'onAttackRolled'
  | 'onDamageIncoming'
  | 'onDamaged'
  | 'onEnemyCast'
  | 'onEnterReach'
  | 'onLeaveReach'
  | 'onStatusExpire'
  | 'onDeath'
  | 'onRevive'
  | 'onConcentrationEnd'
  | 'onAnyTurnStart'
  | 'onRest'
  | 'onStatusApplied'

export const EVENT_LABELS: Record<EventName, string> = {
  cast: '施放时',
  afterDamage: '造成伤害后',
  onHit: '命中时',
  onCrit: '暴击时',
  onMiss: '未命中时',
  onTurnStart: '回合开始',
  onTurnEnd: '回合结束',
  onRoundStart: '轮开始',
  onRoundEnd: '轮结束',
  onBeforeAttack: '即将发起攻击',
  onDealtCrit: '造成暴击时',
  onAttacked: '即将被攻击',
  onAttackRolled: '攻击掷骰后',
  onDamageIncoming: '即将受到伤害',
  onDamaged: '受到伤害后',
  onEnemyCast: '敌方施放招式时',
  onEnterReach: '进入触及范围',
  onLeaveReach: '离开触及范围',
  onStatusExpire: '状态到期时',
  onDeath: '死亡时',
  onRevive: '复活时',
  onConcentrationEnd: '专注结束时',
  onAnyTurnStart: '任意生物回合开始时',
  onRest: '休息结束时',
  onStatusApplied: '获得状态时'
}

export const TURN_EVENTS: EventName[] = ['onTurnStart', 'onTurnEnd', 'onRoundStart', 'onRoundEnd']

/** 反应事件：以已挂载招式（Move.auto）的被动形式生效，在对应时机由运行时全局触发 */
export type ReactionEvent =
  | 'onBeforeAttack'
  | 'onDealtCrit'
  | 'onAttacked'
  | 'onAttackRolled'
  | 'onDamageIncoming'
  | 'onDamaged'
  | 'onEnemyCast'
  | 'onEnterReach'
  | 'onLeaveReach'
  | 'onStatusExpire'
  | 'onDeath'
  | 'onRevive'
  | 'onConcentrationEnd'
  | 'onAnyTurnStart'
  | 'onRest'
  | 'onStatusApplied'

export const REACTION_EVENTS: ReactionEvent[] = [
  'onBeforeAttack',
  'onDealtCrit',
  'onAttacked',
  'onAttackRolled',
  'onDamageIncoming',
  'onDamaged',
  'onEnemyCast',
  'onEnterReach',
  'onLeaveReach',
  'onStatusExpire',
  'onDeath',
  'onRevive',
  'onConcentrationEnd',
  'onAnyTurnStart',
  'onRest',
  'onStatusApplied'
]

export type AbilityName = '力量' | '敏捷' | '体质' | '智力' | '感知' | '魅力'
export type StatusAttributeKey = 'hp' | 'patk' | 'pdef' | 'satk' | 'sdef' | 'spd' | 'pp'

/** 招式包可携带的自定义状态定义（保存/施放时注册进状态目录；不能与内置状态同名） */
export interface StatusDef {
  name: string
  /** true=累积型状态；false=持续型状态 */
  accumulate: boolean
  /** 施加时未指定层数则使用的默认层数 */
  stack: number
  /** 每回合结算时减少的层数 */
  lossOnTurn: number
  lossOnHit: number
  lossOnHeal: number
  /** 每回合结算时的状态伤害（power 为 0 或缺省则无；elemType 可为 "治疗" 表示治疗） */
  damageOnTurn?: { power: number; elemType: string }
  /** 每回合结算时的治疗量（状态面板「结算已选」按治疗条目结算，power 为 0 或缺省则无） */
  healOnTurn?: number
  /** 全局减伤修正 */
  grandMdf: number
  /** 攻击检定修正（自身攻击掷骰加值；负值=命中下降） */
  onAttackMdf: number
  /** 受击修正（成为攻击目标时对方攻击掷骰加值；负值=更难被命中/闪避提升） */
  underAttackMdf: number
  /** 属性百分比修正（能力值按 (100+x)/100 或 100/(100-x) 缩放，如 { pdef: -20 } = 物防 -20%） */
  attributeMdf?: Partial<Record<StatusAttributeKey, number>>
  /** 属性/性相抗性修正（键为属性或性相名，如 { 火: -0.5, 冰: 0.5 }；负=抗性，正=易伤） */
  typeMdf?: Record<string, number>
  /** 各属性豁免的优劣势层数（正=优势，负=劣势） */
  abilitySaveMdf?: Partial<Record<AbilityName, number>>
  /** 各属性检定的优劣势层数（正=优势，负=劣势） */
  abilityCheckMdf?: Partial<Record<AbilityName, number>>
  /** 动作 / 附赠动作 / 反应 / 移动力修正 */
  actionMdf?: number
  bonusActionMdf?: number
  reactionMdf?: number
  movMdf?: number
  /** 层数上限（达到后不再叠加） */
  maxStack?: number
  /** 互斥状态名：获得本状态时按层数 1:1 抵消该状态的层数 */
  opposite?: string
  /** 防御锁定：状态生效期间，物防与特防无法被降低（levelMod 负向、负向属性修正均被拦截） */
  lockDefense?: boolean
  /** 状态标签（如 ["诅咒", "疾病", "负面"]） */
  tags?: string[]
  /** 无法主动移动（D36） */
  cannotMove?: boolean
  /** 受击自动暴击（D51） */
  autoCrit?: boolean
  /** 移动不招致借机攻击（D32） */
  noOpportunity?: boolean
  /** 锁定不可被降低的属性列表（D38，如 ["物攻", "物防"]） */
  lockStats?: string[]
  /** 无法进入专注（D41） */
  cannotConcentrate?: boolean
  /** 禁止回复 HP / 禁疗（D56） */
  noHeal?: boolean
  /** 受击时追加的伤害修正乘区（D39） */
  incomingDamageMod?: number
  /** 每层状态提供的移动力修正（D6） */
  movMdfPerStack?: number
}

export type AssignOp = '=' | '+=' | '-=' | '*='

/**
 * 事件处理器：一段 JS 函数体。
 * 可用顶层内置函数（damage / heal / status / save …）、api 对象、上下文绑定
 * （caster / targets / target / attacker / power / ring / upcast / params / vars / env）
 * 以及本招式的参数与自定义函数；具体可用项见 scriptScope.ts。
 */
export interface Handler {
  on: EventName
  code: string
}

/** 自定义函数：可在处理器中按名字直接调用（可用 api、上下文绑定与自身参数） */
export interface CustomFn {
  name: string
  params: string[]
  /** JS 函数体（支持 return；可读写战斗状态） */
  code: string
}

/** 挂载到角色时用于创建招式的默认数值（可选；已有同名招式时保留原数值） */
export interface MoveMeta {
  /** 招式基础环位：0 = 戏法，1–6 为常规环位，7–12 为高阶环位（默认 1） */
  ring?: number
  power?: number
  elemType?: string
  psType?: string
  costPP?: number
  /** 结构化冷却回合数（0 = 无冷却；挂载到角色时写入 Move.cooldownTurns） */
  cooldown?: number
  /** 最大使用次数（0 = 不限；挂载到角色时写入 Move.maxCharge 与初始 Move.charge） */
  maxCharge?: number
  /** 按环位缩放的最大使用次数（键为环位字符串 "0"–"12"，缺省回退至不大于当前环位的最高已定义环位或 maxCharge） */
  maxChargeByRing?: Record<string, number>
  /** 按环位解锁的可选动作资源（键为环位字符串 "0"–"12"，缺省回退至不大于当前环位的最高已定义环位；可选：action / attackAction / bonusAction / reaction） */
  actionCostByRing?: Record<string, Array<'action' | 'attackAction' | 'bonusAction' | 'reaction'>>
  /** 共享次数池名称：同池招式在施放时共同检查并扣减剩余次数 */
  chargeGroup?: string
  /** 次数恢复时机（'' | '每短休' | '每长休'；挂载到角色时写入 Move.chargeAt） */
  chargeAt?: string
}

export interface MoveProgram {
  schema: number
  id: string
  name: string
  description?: string
  meta?: MoveMeta
  params: ParamDef[]
  vars: VarDef[]
  target: TargetSpec
  /** 可选的地图瞄准与范围预览声明（不影响无此字段的旧招式包） */
  aim?: AimSpec
  handlers: Handler[]
  /** 招式包携带的自定义状态定义（可选） */
  statuses?: StatusDef[]
  /** 自定义函数（可选）：在处理器中按名字直接调用 */
  functions?: CustomFn[]
}

export function defaultTarget(): TargetSpec {
  return { mode: 'manual' }
}
