/**
 * 共享函数集（.pfn.json）校验：函数名 / 参数名 / 代码编译检查。
 * 与 validate.ts 中 MoveProgram.functions 的规则保持一致（去掉招式上下文部分）。
 */
import type { SharedFunction } from './pack-types'
import { CONTEXT_BINDINGS, FORBIDDEN_PARAM_NAMES, RESERVED_BINDINGS, TOP_LEVEL_BUILTINS } from './script-scope'
import { compileSandboxFunction, isValidIdentifier } from './sandbox-check'

/** 共享函数集（.pfn.json）函数的形参名列表：无招式上下文，仅基础绑定 + 函数自身参数 */
function sharedFnArgNames(fnParams: string[]): string[] {
  const base = ['ctx', ...TOP_LEVEL_BUILTINS, ...CONTEXT_BINDINGS].filter((n) => !fnParams.includes(n))
  return [...base, ...fnParams]
}

export function validateSharedFunctions(functions: SharedFunction[]): string[] {
  const errors: string[] = []
  const seen = new Set<string>()
  for (const f of functions ?? []) {
    const name = f?.name
    if (typeof name != 'string' || !isValidIdentifier(name)) {
      errors.push(`函数名「${String(name ?? '')}」不是合法的标识符`)
      continue
    }
    if (RESERVED_BINDINGS.has(name)) {
      errors.push(`函数名「${name}」与内置函数/上下文变量重名，请换一个名字`)
    }
    if (seen.has(name)) errors.push(`函数名「${name}」重复`)
    seen.add(name)

    const seenP = new Set<string>()
    for (const pn of f.params ?? []) {
      if (!isValidIdentifier(pn)) {
        errors.push(`函数「${name}」的参数名「${pn}」不是合法的标识符`)
        continue
      }
      if (FORBIDDEN_PARAM_NAMES.has(pn)) {
        errors.push(`函数「${name}」的参数名「${pn}」是沙箱保留名/宿主全局名，请换一个名字`)
      }
      if (seenP.has(pn)) errors.push(`函数「${name}」的参数名「${pn}」重复`)
      seenP.add(pn)
    }

    if (typeof f.code != 'string' || !f.code.trim()) {
      errors.push(`函数「${name}」的代码不能为空`)
      continue
    }
    try {
      compileSandboxFunction(f.code, sharedFnArgNames(f.params ?? []))
    } catch (e) {
      errors.push(`函数「${name}」代码有误：${e instanceof Error ? e.message : String(e)}`)
    }
  }
  return errors
}