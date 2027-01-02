/**
 * 招式脚本语义静态检查（补充 validate.ts 的语法/沙箱检查）：
 * 1. 标识符白名单：处理器/函数里引用的自由标识符必须来自
 *    内置函数、上下文绑定、api/ctx、参数、vars、自定义函数或安全 JS 内置对象；
 * 2. 字面量校验：status 名、save/check 技能名、damage 等 opts.type 属性名、
 *    delay 的自定义函数名、getVar/setVar 的变量名、resource 的资源名。
 *
 * 只做静态可判定部分：变量/表达式等动态值一律跳过，宁漏不误报。
 */
import * as acorn from 'acorn'
import { CONTEXT_BINDINGS, TOP_LEVEL_BUILTINS } from './script-scope'
import { BUILTIN_STATUS_NAMES, CHECK_SKILL_NAMES, damageTypeList } from './builtin-names'
import { EVENT_LABELS, type MoveProgram } from './ir'

type AstNode = { type: string; loc?: { start: { line: number } }; [key: string]: unknown }

const JS_GLOBALS = new Set<string>([
  'Math',
  'JSON',
  'Object',
  'Array',
  'Number',
  'String',
  'Boolean',
  'parseInt',
  'parseFloat',
  'isNaN',
  'isFinite',
  'Map',
  'Set',
  'WeakMap',
  'WeakSet',
  'RegExp',
  'Symbol',
  'Error',
  'TypeError',
  'RangeError',
  'undefined',
  'NaN',
  'Infinity'
])

const RESOURCE_NAMES = new Set(['action', 'bonusAction', 'bonus', 'reaction', 'attackAction', 'attack', 'mov', 'pp', 'hp'])
const HEAL_TYPES = new Set(damageTypeList)
const COMBAT_STAT_NAMES = new Set(['物攻', '物防', '特攻', '特防', '速度'])
const ABILITY_MOD_NAMES = new Set(['力量', '敏捷', '体质', '智力', '感知', '魅力', '无加成'])

interface CheckContext {
  declared: Set<string>
  allowed: Set<string>
  statusNames: Set<string>
  functionNames: Set<string>
  varKeys: Set<string>
  errors: string[]
  pushError(line: number | undefined, msg: string): void
}

function collectPattern(node: unknown, out: Set<string>): void {
  if (!node || typeof node != 'object') return
  const n = node as AstNode
  switch (n.type) {
    case 'Identifier':
      out.add(String(n.name))
      return
    case 'ObjectPattern':
      for (const p of (n.properties as AstNode[]) ?? []) {
        if (p.type === 'Property') collectPattern(p.value, out)
        else collectPattern(p, out)
      }
      return
    case 'ArrayPattern':
      for (const el of (n.elements as AstNode[]) ?? []) collectPattern(el, out)
      return
    case 'RestElement':
      collectPattern(n.argument, out)
      return
    case 'AssignmentPattern':
      collectPattern(n.left, out)
      return
    default:
      return
  }
}

/** 第一遍：收集脚本里所有绑定名（参数、变量、函数、catch、类） */
function collectDeclared(node: unknown, out: Set<string>): void {
  if (!node || typeof node != 'object') return
  if (Array.isArray(node)) {
    for (const item of node) collectDeclared(item, out)
    return
  }
  const n = node as AstNode
  if (typeof n.type != 'string') return
  switch (n.type) {
    case 'VariableDeclarator':
      collectPattern(n.id, out)
      collectDeclared(n.init, out)
      return
    case 'FunctionDeclaration':
    case 'FunctionExpression':
    case 'ArrowFunctionExpression':
      if (n.id) collectPattern(n.id, out)
      for (const p of (n.params as unknown[]) ?? []) collectPattern(p, out)
      collectDeclared(n.body, out)
      return
    case 'CatchClause':
      if (n.param) collectPattern(n.param, out)
      collectDeclared(n.body, out)
      return
    case 'ClassDeclaration':
    case 'ClassExpression':
      if (n.id) collectPattern(n.id, out)
      if (n.superClass) collectDeclared(n.superClass, out)
      collectDeclared(n.body, out)
      return
    default:
      for (const k of Object.keys(n)) {
        if (k === 'loc' || k === 'start' || k === 'end' || k === 'raw' || k === 'type') continue
        const v = n[k]
        if (v && typeof v == 'object') collectDeclared(v, out)
      }
  }
}

function stringLiteral(node: unknown): string | null {
  if (!node || typeof node != 'object') return null
  const n = node as AstNode
  return n.type === 'Literal' && typeof n.value === 'string' ? n.value : null
}

/** 从调用参数的 ObjectExpression 里取指定键的字符串字面量（找不到返回 null） */
function objectPropLiteral(node: unknown, prop: string): string | null {
  if (!node || typeof node != 'object') return null
  const n = node as AstNode
  if (n.type !== 'ObjectExpression') return null
  for (const p of (n.properties as AstNode[]) ?? []) {
    if (p.type !== 'Property') continue
    const key = p.key as AstNode | undefined
    const keyName =
      key && !p.computed && key.type === 'Identifier'
        ? String(key.name)
        : key && key.type === 'Literal'
          ? String(key.value)
          : null
    if (keyName === prop) return stringLiteral(p.value)
  }
  return null
}

function checkLiteral(ctx: CheckContext, line: number | undefined, label: string, value: string, ok: boolean, hint: string): void {
  if (!ok) ctx.pushError(line, `${label}「${value}」无效：${hint}`)
}

function checkCallLiterals(node: AstNode, ctx: CheckContext): void {
  const callee = node.callee as AstNode | undefined
  if (!callee || callee.type !== 'Identifier') return
  const name = String(callee.name)
  const args = (node.arguments as AstNode[]) ?? []
  const line = node.loc?.start.line

  const checkStatusArg = (idx: number, allowAll = false) => {
    const s = stringLiteral(args[idx])
    if (s === null) return
    if (allowAll && s === 'all') return
    checkLiteral(ctx, line, `${name} 的状态名`, s, ctx.statusNames.has(s), '须为内置状态或本招式 statuses 里声明的自定义状态')
  }

  switch (name) {
    case 'status':
    case 'refreshStatus':
    case 'tickStatus':
    case 'statusMdfMod':
    case 'statusBaseOf':
      checkStatusArg(1)
      break
    case 'removeStatus':
      checkStatusArg(1, true)
      break
    case 'statusConvertCheck':
      checkStatusArg(1)
      checkStatusArg(2)
      break
    case 'save':
    case 'check': {
      const s = stringLiteral(args[1])
      if (s !== null) checkLiteral(ctx, line, `${name} 的技能名`, s, CHECK_SKILL_NAMES.has(s), '须为六属性或十八技能之一')
      break
    }
    case 'getVar':
    case 'setVar':
    case 'addVar': {
      const s = stringLiteral(args[1])
      if (s !== null) checkLiteral(ctx, line, `${name} 的变量名`, s, ctx.varKeys.has(s), '须为 vars 中声明过的变量 key')
      break
    }
    case 'delay': {
      const s = stringLiteral(args[1])
      if (s !== null) checkLiteral(ctx, line, 'delay 的到期函数名', s, ctx.functionNames.has(s), '须为本招式 functions 里定义的函数名')
      break
    }
    case 'resource': {
      const s = stringLiteral(args[1])
      if (s !== null) checkLiteral(ctx, line, 'resource 的资源名', s, RESOURCE_NAMES.has(s), '可用：action/bonusAction/reaction/attackAction/mov/pp/hp')
      break
    }
    case 'damage': {
      const t = objectPropLiteral(args[2], 'type')
      if (t !== null) checkLiteral(ctx, line, 'damage 的属性', t, damageTypeList.includes(t), '须为伤害属性表之一')
      const atk = objectPropLiteral(args[2], 'attack')
      if (atk !== null) checkLiteral(ctx, line, 'damage 的 attack', atk, COMBAT_STAT_NAMES.has(atk), '须为 物攻/物防/特攻/特防/速度（六属性加值请用 mod）')
      const def = objectPropLiteral(args[2], 'def')
      if (def !== null) checkLiteral(ctx, line, 'damage 的 def', def, COMBAT_STAT_NAMES.has(def), '须为 物攻/物防/特攻/特防/速度')
      const mod = objectPropLiteral(args[2], 'mod')
      if (mod !== null) checkLiteral(ctx, line, 'damage 的 mod', mod, ABILITY_MOD_NAMES.has(mod), '须为六属性之一或「无加成」')
      break
    }
    case 'heal':
    case 'shield':
    case 'statusDamage': {
      const t = objectPropLiteral(args[2], 'type')
      if (t !== null) checkLiteral(ctx, line, `${name} 的属性`, t, HEAL_TYPES.has(t), '须为伤害属性表之一')
      const atk = objectPropLiteral(args[2], 'attack')
      if (atk !== null) checkLiteral(ctx, line, `${name} 的 attack`, atk, COMBAT_STAT_NAMES.has(atk), '须为 物攻/物防/特攻/特防/速度（六属性加值请用 mod）')
      const def = objectPropLiteral(args[2], 'def')
      if (def !== null) checkLiteral(ctx, line, `${name} 的 def`, def, COMBAT_STAT_NAMES.has(def), '须为 物攻/物防/特攻/特防/速度')
      const mod = objectPropLiteral(args[2], 'mod')
      if (mod !== null) checkLiteral(ctx, line, `${name} 的 mod`, mod, ABILITY_MOD_NAMES.has(mod), '须为六属性之一或「无加成」')
      break
    }
    default:
      break
  }
}

function visit(node: unknown, ctx: CheckContext): void {
  if (!node || typeof node != 'object') return
  if (Array.isArray(node)) {
    for (const item of node) visit(item, ctx)
    return
  }
  const n = node as AstNode
  if (typeof n.type != 'string') return

  switch (n.type) {
    case 'VariableDeclarator':
      visit(n.init, ctx)
      return
    case 'FunctionDeclaration':
    case 'FunctionExpression':
    case 'ArrowFunctionExpression': {
      // 默认参数表达式里的引用也要检查
      for (const p of (n.params as AstNode[]) ?? []) visitParamDefaults(p, ctx)
      visit(n.body, ctx)
      return
    }
    case 'CatchClause':
      visit(n.body, ctx)
      return
    case 'ClassDeclaration':
    case 'ClassExpression':
      visit(n.superClass, ctx)
      visit(n.body, ctx)
      return
    case 'MemberExpression':
      visit(n.object, ctx)
      if (n.computed) visit(n.property, ctx)
      return
    case 'Property':
      if (n.computed) visit(n.key, ctx)
      visit(n.value, ctx)
      return
    case 'MethodDefinition':
    case 'PropertyDefinition':
      if (n.computed) visit(n.key, ctx)
      visit(n.value, ctx)
      return
    case 'LabeledStatement':
      visit(n.body, ctx)
      return
    case 'BreakStatement':
    case 'ContinueStatement':
      return
    case 'Identifier': {
      const id = String(n.name)
      if (!ctx.declared.has(id) && !ctx.allowed.has(id)) {
        ctx.pushError(
          n.loc?.start.line,
          `未定义的标识符「${id}」（不在内置函数 / 上下文绑定 / 参数 / vars / 自定义函数范围内）`
        )
      }
      return
    }
    case 'CallExpression':
      checkCallLiterals(n, ctx)
      break
    default:
      break
  }

  for (const k of Object.keys(n)) {
    if (k === 'loc' || k === 'start' || k === 'end' || k === 'raw' || k === 'type') continue
    const v = n[k]
    if (v && typeof v == 'object') visit(v, ctx)
  }
}

/** 参数 pattern 里的默认值/计算键属于表达式，需要检查；绑定名本身已在 collectDeclared 里收过 */
function visitParamDefaults(pattern: unknown, ctx: CheckContext): void {
  if (!pattern || typeof pattern != 'object') return
  if (Array.isArray(pattern)) {
    for (const p of pattern) visitParamDefaults(p, ctx)
    return
  }
  const n = pattern as AstNode
  switch (n.type) {
    case 'AssignmentPattern':
      visit(n.right, ctx)
      visitParamDefaults(n.left, ctx)
      return
    case 'ObjectPattern':
      for (const p of (n.properties as AstNode[]) ?? []) {
        if (p.type === 'Property') {
          if (p.computed) visit(p.key, ctx)
          visitParamDefaults(p.value, ctx)
        } else {
          visitParamDefaults(p, ctx)
        }
      }
      return
    case 'ArrayPattern':
      for (const el of (n.elements as AstNode[]) ?? []) visitParamDefaults(el, ctx)
      return
    case 'RestElement':
      visitParamDefaults(n.argument, ctx)
      return
    case 'Identifier':
      return
    default:
      visit(pattern, ctx)
  }
}

export interface ScriptApiCheckOptions {
  label: string
  statusNames: ReadonlySet<string>
  functionNames: ReadonlySet<string>
  varKeys: ReadonlySet<string>
  extras: string[]
}

export function checkScriptApi(source: string, opts: ScriptApiCheckOptions): string[] {
  if (typeof source != 'string' || !source.trim()) return []
  let ast: AstNode
  try {
    ast = acorn.parse(source, {
      ecmaVersion: 'latest',
      sourceType: 'script',
      allowReturnOutsideFunction: true,
      locations: true
    }) as unknown as AstNode
  } catch {
    return [] // 语法错误由 validateProgram 报告
  }
  const declared = new Set<string>(opts.extras)
  collectDeclared(ast, declared)
  const errors: string[] = []
  const allowed = new Set<string>(['api', 'ctx', ...TOP_LEVEL_BUILTINS, ...CONTEXT_BINDINGS, ...JS_GLOBALS])
  const ctx: CheckContext = {
    declared,
    allowed,
    statusNames: new Set(opts.statusNames),
    functionNames: new Set(opts.functionNames),
    varKeys: new Set(opts.varKeys),
    errors,
    pushError(line, msg) {
      errors.push(`${opts.label}：${line ? `第 ${line} 行 ` : ''}${msg}`)
    }
  }
  visit(ast, ctx)
  return [...new Set(errors)]
}

/** 检查一个 MoveProgram 的全部处理器与自定义函数，返回错误列表（空数组 = 通过） */
export function checkProgramApi(program: MoveProgram): string[] {
  const errors: string[] = []
  const statusNames = new Set<string>(BUILTIN_STATUS_NAMES)
  for (const s of program.statuses ?? []) {
    if (s?.name) statusNames.add(String(s.name))
  }
  const functionNames = new Set<string>((program.functions ?? []).map((f) => String(f.name)))
  const varKeys = new Set<string>((program.vars ?? []).map((v) => String(v.key)))
  const paramNames = (program.params ?? []).map((p) => String(p.key))

  for (const h of program.handlers ?? []) {
    const label = `处理器「${(EVENT_LABELS as Record<string, string>)[h.on] ?? h.on}」`
    errors.push(
      ...checkScriptApi(h.code, {
        label,
        statusNames,
        functionNames,
        varKeys,
        extras: [...paramNames, ...functionNames]
      })
    )
  }
  for (const f of program.functions ?? []) {
    const label = `函数「${f.name}」`
    errors.push(
      ...checkScriptApi(f.code, {
        label,
        statusNames,
        functionNames,
        varKeys,
        extras: [...paramNames, ...functionNames, ...(f.params ?? []).map(String)]
      })
    )
  }
  return errors
}
