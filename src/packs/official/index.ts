/**
 * PMDnD 官方招式包：依据《招式手册》整理的全量自动化招式集合（按章节归档）。
 * 构建产物：dist/official-moves.pmove-pack.json（Release 附件）。
 */
import type { MoveProgram } from '../../ir'
import type { PackMeta } from '../../pack-types'
import { CANTRIP_MOVES } from './cantrips'
import { GEN1_MOVES } from './gen1'
import { GEN2_MOVES } from './gen2'
import { GEN3_MOVES } from './gen3'
import { GEN4_MOVES } from './gen4'
import { GEN5_MOVES } from './gen5'
import { GEN6_MOVES } from './gen6'
import { GEN7_MOVES } from './gen7'
import { GEN8_MOVES } from './gen8'
import { GEN9_MOVES } from './gen9'
import { SUPPLEMENT_MOVES } from './supplement'
import { SPECIAL_MOVES } from './special'

export const PACK_META: PackMeta = {
  packName: "PMDnD 官方招式包",
  packVersion: "2.0.0",
  description: "依据《招式手册》整理的高频自动化招式集合。",
  fileName: 'official-moves',
  idPrefix: 'official'
}

export const PROGRAMS: MoveProgram[] = [
  ...CANTRIP_MOVES,
  ...GEN1_MOVES,
  ...GEN2_MOVES,
  ...GEN3_MOVES,
  ...GEN4_MOVES,
  ...GEN5_MOVES,
  ...GEN6_MOVES,
  ...GEN7_MOVES,
  ...GEN8_MOVES,
  ...GEN9_MOVES,
  ...SUPPLEMENT_MOVES,
  ...SPECIAL_MOVES
]
