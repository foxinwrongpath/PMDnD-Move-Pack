/**
 * 招式脚本的作用域约定（vendored 自 PMDnD-Calculator 主仓库 scriptScope.ts + sandbox.ts）：
 * - 处理器代码是一段 JS 函数体，可直接使用顶层内置函数、上下文绑定、参数与自定义函数；
 * - 预留名不能用作参数/函数名，避免与注入绑定冲突。
 * 校验器与主仓库使用同一份名单，保证包内招式在计算器里零失败导入。
 */
import type { MoveProgram } from './ir'

/** 上下文绑定：每次执行处理器/函数时按当前局面注入的只读（生物为动态代理）值 */
export const CONTEXT_BINDINGS = [
  'caster',
  'targets',
  'target',
  'attacker',
  'amount',
  'moveName',
  'statusName',
  'power',
  'moveType',
  'ring',
  'baseRing',
  'upcast',
  'params',
  'vars',
  'env'
] as const

/** 顶层内置函数名（等价于 api 上的同名方法；api 本身也始终可用） */
export const TOP_LEVEL_BUILTINS = [
  'log',
  'warn',
  'hint',
  'damage',
  'heal',
  'shield',
  'status',
  'removeStatus',
  'cleanse',
  'resource',
  'setCooldown',
  'addCooldown',
  'setCharge',
  'addCharge',
  'setType',
  'addType',
  'typeMdfMod',
  'levelMod',
  'levelOf',
  'attrMod',
  'save',
  'check',
  'moveDC',
  'concentrate',
  'endConcentrate',
  'concentrationSave',
  'endTurn',
  'dice',
  'd20',
  'randInt',
  'pick',
  'clamp',
  'getVar',
  'setVar',
  'addVar',
  'push',
  'pull',
  'pathDash',
  'teleportToFree',
  'moveAdjacent',
  'setElevation',
  'elevate',
  'elevation',
  'markOpportunity',
  'clearOpportunity',
  'opportunity',
  'inCircle',
  'inCone',
  'inLine',
  'inRect',
  'distance',
  'angleTo',
  'isAlly',
  'isEnemy',
  'allCreatures',
  'allies',
  'enemies',
  'getCreature',
  'preventDamage',
  'modifyDamage',
  'redirectDamage',
  'hpFloor',
  'hpFirst',
  'attackAdv',
  'attackDis',
  'ignoreDis',
  'delay',
  'remind',
  'moveToken',
  'shiftToken',
  'template',
  'center',
  'maxRing'
] as const

/** 以参数形式遮蔽的宿主全局名（vendored 自 sandbox.ts SHADOW_NAMES） */
export const SHADOW_NAMES = [
  'globalThis',
  'window',
  'self',
  'top',
  'parent',
  'frames',
  'document',
  'location',
  'navigator',
  'history',
  'localStorage',
  'sessionStorage',
  'indexedDB',
  'process',
  'require',
  'module',
  'exports',
  'importScripts',
  'postMessage',
  'fetch',
  'XMLHttpRequest',
  'WebSocket',
  'EventSource',
  'Worker',
  'SharedWorker',
  'Function',
  'setTimeout',
  'setInterval',
  'setImmediate',
  'requestAnimationFrame',
  'queueMicrotask',
  'crypto',
  'performance',
  'Date',
  'Reflect',
  'Proxy'
] as const

export const RESERVED_BINDINGS: ReadonlySet<string> = new Set<string>([
  'api',
  'ctx',
  ...TOP_LEVEL_BUILTINS,
  ...CONTEXT_BINDINGS,
  ...SHADOW_NAMES,
  'eval',
  'arguments',
  'undefined',
  'NaN',
  'Infinity',
  'Math',
  'JSON'
])

/**
 * 函数参数不可使用的名字：宿主全局/沙箱内部名（AST 检查会拦截同名标识符，无法靠参数遮蔽）。
 * 上下文绑定与内置函数名（如 target、damage）允许作为函数参数遮蔽外层绑定，不在此列。
 */
export const FORBIDDEN_PARAM_NAMES: ReadonlySet<string> = new Set<string>([
  ...SHADOW_NAMES,
  'eval',
  'arguments',
  'undefined',
  'NaN',
  'Infinity'
])

/** 处理器的完整形参名列表（顺序即编译后的传参顺序，首项为 api，其次为这里列出的名字） */
export function scriptArgNames(program: MoveProgram): string[] {
  const params = (program.params ?? []).map((p) => p.key)
  const fns = (program.functions ?? []).map((f) => f.name)
  return ['ctx', ...TOP_LEVEL_BUILTINS, ...CONTEXT_BINDINGS, ...params, ...fns]
}

/** 招式内自定义函数的完整形参名列表（与上下文/内置/招式参数同名的函数参数会遮蔽外层绑定） */
export function fnArgNames(program: MoveProgram, fnParams: string[]): string[] {
  const base = scriptArgNames(program).filter((n) => !fnParams.includes(n))
  return [...base, ...fnParams]
}

/** 共享函数集（.pfn.json）函数的形参名列表：无招式上下文，仅基础绑定 + 函数自身参数 */
export function sharedFnArgNames(fnParams: string[]): string[] {
  const base = ['ctx', ...TOP_LEVEL_BUILTINS, ...CONTEXT_BINDINGS].filter(
    (n) => !fnParams.includes(n)
  )
  return [...base, ...fnParams]
}