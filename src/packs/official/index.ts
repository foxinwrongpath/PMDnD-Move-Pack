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
import { SPELL_RING0_MOVES } from './spells/ring0'
import { SPELL_RING1_MOVES } from './spells/ring1'
import { SPELL_RING2_MOVES } from './spells/ring2'
import { SPELL_RING3_MOVES } from './spells/ring3'
import { SPELL_RING4_MOVES } from './spells/ring4'
import { SPELL_RING5_MOVES } from './spells/ring5'
import { SPELL_RING6_MOVES } from './spells/ring6'
import { ABILITY_MOVES } from './abilities'
import { CLASS_ACTION_MOVES } from './class-actions'

export const PACK_META: PackMeta = {
  packName: "PMDnD 官方招式包",
  packVersion: "2.1.0",
  description: "依据《招式手册》、规则书法术表与宝可梦特性/职业动作整理的官方自动化集合。",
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
  ...SPECIAL_MOVES,
  ...SPELL_RING0_MOVES,
  ...SPELL_RING1_MOVES,
  ...SPELL_RING2_MOVES,
  ...SPELL_RING3_MOVES,
  ...SPELL_RING4_MOVES,
  ...SPELL_RING5_MOVES,
  ...SPELL_RING6_MOVES,
  ...ABILITY_MOVES,
  ...CLASS_ACTION_MOVES
]
