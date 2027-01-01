/**
 * 招式脚本 AST 安全检查（vendored 自 PMDnD-Calculator 主仓库 sandbox.ts，仅保留校验所需子集）。
 *
 * 与主仓库同一套规则：用 acorn 解析 AST，精准拦截宿主全局对象、constructor/__proto__/prototype、
 * Math.random、eval/Proxy/with/动态 import，不会在注释、字符串或普通对象属性名里误报；
 * 报错附带行列号。
 *
 * 与主仓库的差异：不注入 __loopGuard 循环步数守卫、不做实参填充（那些是运行时职责，
 * 招式包仓库只做静态校验；运行时兜底由主仓库执行）。
 */
import * as acorn from 'acorn'

const MAX_SOURCE_LENGTH = 20000

/** 以参数形式遮蔽的宿主全局名（vendored 自主仓库 sandbox.ts；script-scope.ts 也引用本名单） */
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
const IDENTIFIER_RE = /^[\p{L}_][\p{L}\p{N}_]*$/u
const LOOP_GUARD_NAME = '__loopGuard'

export function isValidIdentifier(name: string): boolean {
  return typeof name == 'string' && IDENTIFIER_RE.test(name)
}

class ScriptError extends Error {
  line?: number
  col?: number
  offset?: number
  constructor(message: string, line?: number, col?: number, offset?: number) {
    super(message)
    this.name = 'ScriptError'
    this.line = line
    this.col = col
    this.offset = offset
  }
}

const FORBIDDEN_GLOBALS = new Set<string>([...SHADOW_NAMES, 'eval', LOOP_GUARD_NAME])
const FORBIDDEN_PROPS = new Set<string>([
  'constructor',
  '__proto__',
  'prototype',
  '__defineGetter__',
  '__defineSetter__',
  '__lookupGetter__',
  '__lookupSetter__'
])
/** Object 上可用于反射/改写原型链的方法：禁止调用，防止绕过 constructor/__proto__ 检查 */
const DANGEROUS_OBJECT_PROPS = new Set<string>([
  'getPrototypeOf',
  'setPrototypeOf',
  'getOwnPropertyDescriptor',
  'getOwnPropertyDescriptors',
  'getOwnPropertyNames',
  'getOwnPropertySymbols',
  'defineProperty',
  'defineProperties',
  'create'
])
/** 这些对象只允许「静态属性名」访问，禁止 Math[x] / Object[x] 这类动态取属性 */
const STATIC_ONLY_OBJECTS = new Set<string>(['Object', 'Math', 'JSON'])
/** 计算属性名若由拼接/模板字符串构成，视为混淆的动态属性访问 */
const OBFUSCATED_COMPUTED_TYPES = new Set<string>([
  'BinaryExpression',
  'TemplateLiteral',
  'LogicalExpression',
  'SequenceExpression'
])

interface AstNode {
  type: string
  start: number
  end: number
  loc?: { start: { line: number; column: number } }
  [key: string]: unknown
}

function isAstNode(v: unknown): v is AstNode {
  return Boolean(v && typeof v == 'object' && typeof (v as AstNode).type == 'string')
}

function walkAst(
  node: unknown,
  visit: (n: AstNode, parent: AstNode | null, key: string) => void,
  parent: AstNode | null = null,
  key = ''
): void {
  if (!node) return
  if (Array.isArray(node)) {
    for (const item of node) walkAst(item, visit, parent, key)
    return
  }
  if (!isAstNode(node)) return
  visit(node, parent, key)
  for (const k of Object.keys(node)) {
    if (k == 'loc' || k == 'start' || k == 'end' || k == 'raw') continue
    const val = node[k]
    if (val && typeof val == 'object') walkAst(val, visit, node, k)
  }
}

interface ParsedScript {
  ast: AstNode
  wrappedExpr: boolean
  /** 原始（未加括号）解析失败时的带位置语法错误：编译为函数体时直接抛出，便于定位 */
  primaryError?: ScriptError
}

function toSyntaxError(primaryErr: unknown): ScriptError {
  const loc = (primaryErr as { loc?: { line: number; column: number } })?.loc
  const pos = (primaryErr as { pos?: number })?.pos
  const msg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr)
  if (loc) {
    return new ScriptError(
      `脚本语法错误：${msg}（第 ${loc.line} 行，第 ${loc.column + 1} 列）`,
      loc.line,
      loc.column + 1,
      typeof pos == 'number' ? pos : undefined
    )
  }
  return new ScriptError(`脚本语法错误：${msg}`)
}

function parseScriptAst(source: string): ParsedScript {
  try {
    const ast = acorn.parse(source, {
      ecmaVersion: 'latest',
      sourceType: 'script',
      allowReturnOutsideFunction: true,
      locations: true
    }) as unknown as AstNode
    return { ast, wrappedExpr: false }
  } catch (primaryErr) {
    const primaryError = toSyntaxError(primaryErr)
    // 兼容 delay() 传入的回调源码（如 `() => { ... }` 或 `function() { ... }`）
    try {
      const ast = acorn.parse(`(${source})`, {
        ecmaVersion: 'latest',
        sourceType: 'script',
        allowReturnOutsideFunction: false,
        locations: true
      }) as unknown as AstNode
      return { ast, wrappedExpr: true, primaryError }
    } catch {
      throw primaryError
    }
  }
}

function makeForbiddenError(label: string, node: AstNode, wrappedExpr: boolean): ScriptError {
  const line = node.loc?.start.line ?? 1
  const rawCol = (node.loc?.start.column ?? 0) + 1
  const col = wrappedExpr && line == 1 ? Math.max(1, rawCol - 1) : rawCol
  const offset = wrappedExpr ? Math.max(0, node.start - 1) : node.start
  return new ScriptError(
    `脚本包含受限内容：${label}（沙箱不允许访问宿主环境，第 ${line} 行，第 ${col} 列）`,
    line,
    col,
    offset
  )
}

function staticPropName(node: AstNode): string | null {
  const prop = node.property as AstNode | undefined
  if (!prop) return null
  if (!node.computed && prop.type == 'Identifier') return String(prop.name)
  if (node.computed && prop.type == 'Literal' && typeof prop.value == 'string') return prop.value
  return null
}

function isPropertyKeyOrNonComputedMember(
  _node: AstNode,
  parent: AstNode | null,
  key: string
): boolean {
  if (!parent) return false
  if (parent.type == 'MemberExpression' && key == 'property' && !parent.computed) return true
  if (parent.type == 'Property' && key == 'key' && !parent.computed) return true
  if (parent.type == 'MethodDefinition' && key == 'key' && !parent.computed) return true
  if (parent.type == 'LabeledStatement' && key == 'label') return true
  if ((parent.type == 'BreakStatement' || parent.type == 'ContinueStatement') && key == 'label')
    return true
  return false
}

function checkAstSafety(ast: AstNode, wrappedExpr: boolean): void {
  walkAst(ast, (node, parent, key) => {
    if (node.type == 'ImportExpression') {
      throw makeForbiddenError('动态 import', node, wrappedExpr)
    }
    if (node.type == 'MetaProperty') {
      throw makeForbiddenError('import.meta', node, wrappedExpr)
    }
    if (node.type == 'WithStatement') {
      throw makeForbiddenError('with 语句', node, wrappedExpr)
    }
    if (node.type == 'NewExpression') {
      const callee = node.callee as AstNode | undefined
      if (callee?.type == 'Identifier' && callee.name == 'Proxy') {
        throw makeForbiddenError('Proxy', node, wrappedExpr)
      }
      if (callee?.type == 'Identifier' && callee.name == 'Function') {
        throw makeForbiddenError('Function', node, wrappedExpr)
      }
    }
    if (node.type == 'Literal' && typeof node.value == 'string' && FORBIDDEN_PROPS.has(node.value)) {
      if (!isPropertyKeyOrNonComputedMember(node, parent, key)) {
        throw makeForbiddenError(`受限属性名 "${node.value}"`, node, wrappedExpr)
      }
    }
    if (node.type == 'TemplateLiteral') {
      const quasis = node.quasis as AstNode[] | undefined
      for (const q of quasis ?? []) {
        const cooked = (q.value as { cooked?: unknown } | undefined)?.cooked
        if (typeof cooked == 'string' && FORBIDDEN_PROPS.has(cooked)) {
          throw makeForbiddenError(`受限属性名 "${cooked}"`, node, wrappedExpr)
        }
      }
    }
    if (node.type == 'MemberExpression') {
      const propName = staticPropName(node)
      if (propName && FORBIDDEN_PROPS.has(propName)) {
        throw makeForbiddenError(propName, node, wrappedExpr)
      }
      const obj = node.object as AstNode | undefined
      if (obj?.type == 'Identifier') {
        const oname = String(obj.name)
        if (node.computed) {
          const propNode = node.property as AstNode | undefined
          if (propNode && OBFUSCATED_COMPUTED_TYPES.has(propNode.type)) {
            throw makeForbiddenError('拼接/模板字符串形式的动态属性访问', node, wrappedExpr)
          }
          if (!propName && STATIC_ONLY_OBJECTS.has(oname)) {
            throw makeForbiddenError(`动态属性访问 ${oname}[…]`, node, wrappedExpr)
          }
        }
        if (oname == 'Object' && propName && DANGEROUS_OBJECT_PROPS.has(propName)) {
          throw makeForbiddenError(`Object.${propName}`, node, wrappedExpr)
        }
        if (oname == 'Math' && propName == 'random') {
          throw makeForbiddenError('Math.random（请使用 dice / d20，保证可推演）', node, wrappedExpr)
        }
      }
    }
    if (node.type == 'Identifier') {
      const name = String(node.name)
      if (isPropertyKeyOrNonComputedMember(node, parent, key)) return
      if (name == 'Object') {
        // Object 只允许作为静态成员访问的接收者（Object.keys / Object.values 等），禁止别名或反射调用
        const isMemberObject = parent?.type == 'MemberExpression' && key == 'object'
        if (!isMemberObject) {
          throw makeForbiddenError('Object（仅允许 Object.keys / values 等静态成员调用）', node, wrappedExpr)
        }
        return
      }
      if (!FORBIDDEN_GLOBALS.has(name)) return
      const label =
        name == LOOP_GUARD_NAME
          ? '__loopGuard（沙箱内部保留名）'
          : `受限全局对象/异步接口 ${name}`
      throw makeForbiddenError(label, node, wrappedExpr)
    }
  })
}

export type BareFunctionKind = 'arrow' | 'function-expression' | 'function-declaration'

/**
 * 检测「只写了一个函数表达式 / 只声明了函数但没有调用」的脚本：
 * 这类代码作为处理器函数体不会执行任何逻辑（常见于把 `() => { ... }` 直接贴进处理器）。
 * 解析失败、空脚本或正常语句返回 null。
 */
export function detectBareFunctionScript(source: string): BareFunctionKind | null {
  if (typeof source != 'string' || !source.trim()) return null
  let ast: AstNode
  try {
    ast = parseScriptAst(source).ast
  } catch {
    return null
  }
  const body = ast.body as AstNode[] | undefined
  if (!Array.isArray(body)) return null
  const stmts = body.filter((n) => n.type != 'EmptyStatement')
  if (stmts.length != 1) return null
  const s = stmts[0]
  if (s.type == 'ExpressionStatement') {
    const expr = s.expression as AstNode | undefined
    if (expr?.type == 'ArrowFunctionExpression') return 'arrow'
    if (expr?.type == 'FunctionExpression') return 'function-expression'
  }
  if (s.type == 'FunctionDeclaration') return 'function-declaration'
  return null
}

export type SandboxFn = (api: unknown, ...args: unknown[]) => unknown

/**
 * 把脚本源码编译成函数（校验用）：语法 + AST 安全 + 形参名合法性。
 * 与主仓库的差异见文件头注释（无循环守卫与实参填充）。
 */
export function compileSandboxFunction(source: string, argNames: string[]): SandboxFn {
  if (typeof source != 'string') throw new ScriptError('脚本内容必须是文本')
  if (source.length > MAX_SOURCE_LENGTH) {
    throw new ScriptError(`脚本过长（超过 ${MAX_SOURCE_LENGTH} 字符）`)
  }
  const { ast, wrappedExpr, primaryError } = parseScriptAst(source)
  if (wrappedExpr) {
    // 编译目标是「函数体（语句列表）」：只能整体加括号才合法的源码（如匿名 function(){}）
    // 不是合法的函数体，直接抛出带行列的原始语法错误
    throw primaryError ?? new ScriptError('脚本语法错误：不是合法的语句序列')
  }
  checkAstSafety(ast, wrappedExpr)
  for (const name of argNames) {
    if (!isValidIdentifier(name)) throw new ScriptError(`非法的参数/变量名：${name}`)
    if (name == 'api' || name == LOOP_GUARD_NAME) {
      throw new ScriptError(`${name} 是保留名，不能用作参数或输出名`)
    }
  }
  const body = `"use strict";\n${source}`
  // 与用户参数/变量同名的宿主全局不再重复声明（由用户参数遮蔽，函数内无法访问宿主全局）
  const shadowNames = SHADOW_NAMES.filter((n) => !argNames.includes(n))
  let raw: (...args: unknown[]) => unknown
  try {
    raw = new Function('api', ...argNames, ...shadowNames, LOOP_GUARD_NAME, body) as (
      ...args: unknown[]
    ) => unknown
  } catch (e) {
    throw new ScriptError(`脚本语法错误：${e instanceof Error ? e.message : String(e)}`)
  }
  return raw
}