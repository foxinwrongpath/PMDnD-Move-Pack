/**
 * 招式包容器类型：与主仓库 library.ts 的 MovePackFile / importMovePackJson 对齐，
 * 另加共享函数集（.pfn.json）的容器类型。
 */
import type { CustomFn, MoveProgram } from './ir'

/** 每个招式包 index.ts 导出的包元信息（scripts 据此生成 dist 产物与校验命名） */
export interface PackMeta {
  /** 面向 DM 显示的包名 */
  packName: string
  /** 语义化版本号（与 Release tag 对应，如 "1.0.0"） */
  packVersion: string
  /** 可选：包的适用规则版本/范围说明 */
  description?: string
  /** dist 输出文件名（不含扩展名）→ dist/<fileName>.pmove-pack.json */
  fileName: string
  /** 本包招式的 id 命名空间前缀（official / hb.<author> 等） */
  idPrefix: string
}

/** `.pmove-pack.json` 容器（主仓库导入器同时兼容纯 MoveProgram[] 数组） */
export interface MovePackFile {
  format: 'pmdnd-move-pack'
  version: 1
  packName: string
  packVersion?: string
  description?: string
  programs: MoveProgram[]
}

/** 共享函数：与 MoveProgram.functions 的 CustomFn 同形，另加说明文字 */
export interface SharedFunction extends CustomFn {
  description?: string
}

/** 共享函数集 index.ts 导出的元信息 */
export interface FunctionSetMeta {
  setName: string
  setVersion: string
  description?: string
  /** dist 输出文件名（不含扩展名）→ dist/<fileName>.pfn.json */
  fileName: string
}

/** `.pfn.json` 容器 */
export interface FunctionSetFile {
  format: 'pmdnd-move-functions'
  version: 1
  setName: string
  setVersion: string
  description?: string
  functions: SharedFunction[]
}