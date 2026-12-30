/**
 * 跨招式复用的共享函数库（导出为 .pfn.json）。
 * 对应规范第六节：复合公式、按环位缩放等「不需要加特化 API」的逻辑放这里，
 * 招式既可以在 functions 里内联同形函数，也可以在主仓库支持后直接引用本函数集。
 *
 * 构建产物：dist/official-functions.pfn.json（Release 附件）。
 */
import type { FunctionSetMeta, SharedFunction } from '../pack-types'

export const FN_SET_META: FunctionSetMeta = {
  setName: 'PMDnD 官方共享函数集',
  setVersion: '1.0.0',
  description: '跨招式复用的自定义函数：升环威力、多段递减威力等复合公式。',
  fileName: 'official-functions'
}

export const FUNCTIONS: SharedFunction[] = [
  {
    name: '升环威力',
    params: ['base', 'ring', 'baseRing', 'step'],
    code: 'return base + Math.max(0, ring - baseRing) * step',
    description: '升环威力：实际威力 = 基础威力 + max(0, 实际环位 - 起始环位) × 每环增量。'
  },
  {
    name: '多段递减威力',
    params: ['base', 'index', 'decay'],
    code: 'return Math.round(base * Math.pow(1 - decay, index))',
    description: '多段攻击递减：第 index 段（从 0 起）威力 = 基础威力 × (1 - 衰减率)^index，四舍五入。'
  }
]