/**
 * 招式程序校验：字段完整性、名称冲突、标识符合法性，以及提前编译处理器/函数代码以发现语法错误。
 * 保存、导入、挂载、施放前都会调用（施放前由运行时兜底）。
 */
import { compileSandboxFunction, detectBareFunctionScript, isValidIdentifier } from './sandbox-check'
import { fnArgNames, FORBIDDEN_PARAM_NAMES, RESERVED_BINDINGS, scriptArgNames } from './script-scope'
import { EVENT_LABELS, type MoveProgram } from './ir'
import { isBuiltinStatusName } from './builtin-names'
import { damageTypeList } from './builtin-names'

function errText(e: unknown): string {
  return e instanceof Error ? e.message : String(e)
}

export function validateProgram(program: MoveProgram): string[] {
  const errors: string[] = []
  if (!program || typeof program != 'object') return ['招式程序格式不正确']
  if (!program.name || !String(program.name).trim()) errors.push('招式名称不能为空')

  const params = program.params ?? []
  const vars = program.vars ?? []
  const functions = program.functions ?? []
  const handlers = program.handlers ?? []
  let namesOk = true

  // ── 参数：会成为处理器里的顶层变量名，必须是合法标识符且不与预留名冲突 ──
  const seenParam = new Set<string>()
  for (const p of params) {
    const key = p?.key
    if (typeof key != 'string' || !isValidIdentifier(key)) {
      errors.push(`参数名「${String(key ?? '')}」不是合法的标识符（不能含空格/符号，且不能以数字开头）`)
      namesOk = false
      continue
    }
    if (RESERVED_BINDINGS.has(key)) {
      errors.push(`参数名「${key}」与内置函数/上下文变量重名，请换一个名字`)
      namesOk = false
    }
    if (seenParam.has(key)) {
      errors.push(`参数名「${key}」重复`)
      namesOk = false
    }
    seenParam.add(key)
    if (p.type != 'number' && p.type != 'bool' && p.type != 'string') {
      errors.push(`参数「${key}」的类型无效`)
    } else if (p.type == 'number' && (typeof p.default != 'number' || !isFinite(p.default))) {
      errors.push(`参数「${key}」的默认值应为数字`)
    } else if (p.type == 'bool' && typeof p.default != 'boolean') {
      errors.push(`参数「${key}」的默认值应为开/关`)
    } else if (p.type == 'string' && typeof p.default != 'string') {
      errors.push(`参数「${key}」的默认值应为文本`)
    }
  }

  // ── 变量：通过 vars.变量名 读写，名称只需非空且唯一 ──
  const seenVar = new Set<string>()
  for (const v of vars) {
    const key = v?.key
    if (typeof key != 'string' || !key.trim()) {
      errors.push('变量名不能为空')
      continue
    }
    if (seenVar.has(key)) errors.push(`变量名「${key}」重复`)
    seenVar.add(key)
    if (!['caster', 'target', 'battle', 'move'].includes(v.scope)) {
      errors.push(`变量「${key}」的归属无效`)
    }
    if (!['cast', 'turn', 'round', 'encounter', 'permanent'].includes(v.lifetime)) {
      errors.push(`变量「${key}」的生命周期无效`)
    }
    if (
      typeof v.initial != 'boolean' &&
      typeof v.initial != 'string' &&
      (typeof v.initial != 'number' || !isFinite(v.initial))
    ) {
      errors.push(`变量「${key}」的初始值应为数字、开关或文本`)
    }
    const isNumericVar = typeof v.initial == 'number'
    if (!isNumericVar && (v.min !== undefined || v.max !== undefined)) {
      errors.push(`变量「${key}」不是数字类型（开关/文本），不能设置最小值/最大值`)
    }
    if (v.min !== undefined && v.max !== undefined && v.min > v.max) {
      errors.push(`变量「${key}」的最小值不能大于最大值`)
    }
  }

  // ── 自定义函数：名字会成为处理器里的顶层函数名 ──
  const seenFn = new Set<string>()
  for (const f of functions) {
    const name = f?.name
    if (typeof name != 'string' || !isValidIdentifier(name)) {
      errors.push(`函数名「${String(name ?? '')}」不是合法的标识符`)
      namesOk = false
      continue
    }
    if (RESERVED_BINDINGS.has(name)) {
      errors.push(`函数名「${name}」与内置函数/上下文变量重名，请换一个名字`)
      namesOk = false
    }
    if (seenFn.has(name)) {
      errors.push(`函数名「${name}」重复`)
      namesOk = false
    }
    if (seenParam.has(name)) {
      errors.push(`函数名「${name}」与参数重名`)
      namesOk = false
    }
    seenFn.add(name)
  }
  for (const f of functions) {
    const fname = String(f?.name ?? '')
    const seenP = new Set<string>()
    for (const pn of f.params ?? []) {
      if (!isValidIdentifier(pn)) {
        errors.push(`函数「${fname}」的参数名「${pn}」不是合法的标识符`)
        namesOk = false
        continue
      }
      if (FORBIDDEN_PARAM_NAMES.has(pn)) {
        errors.push(`函数「${fname}」的参数名「${pn}」是沙箱保留名/宿主全局名，请换一个名字`)
        namesOk = false
      }
      if (seenP.has(pn)) {
        errors.push(`函数「${fname}」的参数名「${pn}」重复`)
        namesOk = false
      }
      seenP.add(pn)
    }
  }

  // ── 自定义状态 ──
  const seenStatus = new Set<string>()
  for (const s of program.statuses ?? []) {
    const name = String(s?.name ?? '').trim()
    if (!name) {
      errors.push('自定义状态名不能为空')
      continue
    }
    if (seenStatus.has(name)) errors.push(`自定义状态「${name}」重复`)
    seenStatus.add(name)
    if (isBuiltinStatusName(name)) errors.push(`自定义状态「${name}」与内置状态同名，不会生效（请改名）`)
  }

  // ── 招式数值（meta）：挂载时用于创建招式，提前校验范围 ──
  if (program.meta !== undefined && (program.meta === null || typeof program.meta != 'object')) {
    errors.push('招式数值（meta）格式不正确')
  } else if (program.meta) {
    const m = program.meta as Record<string, unknown>
    const checkNum = (
      key: string,
      label: string,
      opts: { min?: number; max?: number; int?: boolean } = {}
    ): void => {
      const val = m[key]
      if (val === undefined) return
      if (typeof val != 'number' || !isFinite(val)) {
        errors.push(`招式数值「${label}」应为数字`)
        return
      }
      if (opts.int && !Number.isInteger(val)) errors.push(`招式数值「${label}」应为整数`)
      if (opts.min !== undefined && val < opts.min) errors.push(`招式数值「${label}」不能小于 ${opts.min}`)
      if (opts.max !== undefined && val > opts.max) errors.push(`招式数值「${label}」不能大于 ${opts.max}`)
    }
    checkNum('ring', '环位', { min: 0, max: 12, int: true })
    checkNum('power', '威力', { min: 0 })
    checkNum('costPP', 'PP 消耗', { min: 0 })
    checkNum('cooldown', '冷却回合', { min: 0, int: true })
    checkNum('maxCharge', '最大使用次数', { min: 0, int: true })
    if (m.maxChargeByRing !== undefined) {
      if (m.maxChargeByRing === null || typeof m.maxChargeByRing != 'object' || Array.isArray(m.maxChargeByRing)) {
        errors.push('招式数值「按环位使用次数」应为对象（如 { "1": 1, "2": 2, "4": 3 }）')
      } else {
        const byRing = m.maxChargeByRing as Record<string, unknown>
        for (const k of Object.keys(byRing)) {
          const rk = Number(k)
          if (!Number.isInteger(rk) || rk < 0 || rk > 12 || String(rk) !== k) {
            errors.push(`招式数值「按环位使用次数」的环位键「${k}」无效（应为 0–12 的整数）`)
          }
          const val = byRing[k]
          if (typeof val != 'number' || !isFinite(val) || !Number.isInteger(val) || val < 0) {
            errors.push(`招式数值「按环位使用次数」中 ${k} 环的次数应为非负整数`)
          }
        }
      }
    }
    if (m.chargeGroup !== undefined && typeof m.chargeGroup != 'string') {
      errors.push('招式数值「共享次数池」应为字符串')
    }
    if (m.elemType !== undefined && (typeof m.elemType != 'string' || !damageTypeList.includes(m.elemType))) {
      errors.push(`招式数值「属性」无效：${String(m.elemType)}`)
    }
    if (m.psType !== undefined && m.psType != '物理' && m.psType != '特殊') {
      errors.push('招式数值「类型」应为 物理 或 特殊')
    }
    if (m.chargeAt !== undefined && m.chargeAt !== '' && m.chargeAt !== '每短休' && m.chargeAt !== '每长休') {
      errors.push('招式数值「恢复时机」无效（可用：不自动恢复 / 每短休 / 每长休）')
    }
  }

  // ── 目标规则 ──
  const t = program.target
  if (!t || !['manual', 'self', 'allEnemies', 'allAllies', 'all', 'inRange'].includes(t.mode)) {
    errors.push('目标规则无效')
  } else if (t.mode == 'inRange') {
    if (!['enemy', 'ally', 'any'].includes(t.side)) errors.push('范围内目标的阵营无效')
    if (!(Number(t.range) >= 0)) errors.push('范围内目标的范围应为非负数字')
  }

  // ── 处理器与函数代码：提前编译，报告语法/受限内容错误 ──
  if (namesOk) {
    const argNames = scriptArgNames(program)
    for (let i = 0; i < handlers.length; i++) {
      const h = handlers[i]
      const label = h && (EVENT_LABELS as Record<string, string>)[h.on]
      if (!h || !label) {
        errors.push(`第 ${i + 1} 个事件处理器的触发事件无效`)
        continue
      }
      if (typeof h.code != 'string' || !h.code.trim()) {
        errors.push(`「${label}」处理器的代码不能为空`)
        continue
      }
      try {
        compileSandboxFunction(h.code, argNames)
      } catch (e) {
        errors.push(`「${label}」处理器代码有误：${errText(e)}`)
        continue
      }
      const bare = detectBareFunctionScript(h.code)
      if (bare) {
        errors.push(
          bare == 'function-declaration'
            ? `「${label}」处理器只声明了函数但没有调用，不会执行：请直接写要执行的函数体`
            : `「${label}」处理器只有一段函数表达式，不会执行：请直接写函数体（如 for (...) { ... }），或写成 (() => { ... })() 立即调用`
        )
      }
    }
    for (const f of functions) {
      const fname = String(f?.name ?? '')
      if (typeof f.code != 'string' || !f.code.trim()) {
        errors.push(`函数「${fname}」的代码不能为空`)
        continue
      }
      try {
        compileSandboxFunction(f.code, fnArgNames(program, f.params ?? []))
      } catch (e) {
        errors.push(`函数「${fname}」代码有误：${errText(e)}`)
      }
    }
  }

  return errors
}
