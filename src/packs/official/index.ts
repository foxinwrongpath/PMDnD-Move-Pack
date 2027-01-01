/**
 * PMDnD 官方招式包：依据《招式手册》整理的高频自动化招式集合。
 * 构建产物：dist/official-moves.pmove-pack.json（Release 附件）。
 */
import type { MoveProgram } from '../../ir'
import type { PackMeta } from '../../pack-types'
import { ATTACK_MOVES } from './attacks'
import { BATCH_00 } from './batches/batch-00'
import { BATCH_01 } from './batches/batch-01'
import { BATCH_02 } from './batches/batch-02'
import { BATCH_03 } from './batches/batch-03'
import { BATCH_04 } from './batches/batch-04'
import { BATCH_05 } from './batches/batch-05'
import { BATCH_06 } from './batches/batch-06'
import { BATCH_07 } from './batches/batch-07'
import { BATCH_08 } from './batches/batch-08'
import { BATCH_09 } from './batches/batch-09'
import { BATCH_10 } from './batches/batch-10'
import { BATCH_11 } from './batches/batch-11'
import { BATCH_12 } from './batches/batch-12'
import { BATCH_13 } from './batches/batch-13'
import { BATCH_14 } from './batches/batch-14'
import { BATCH_15 } from './batches/batch-15'
import { BATCH_16 } from './batches/batch-16'
import { BATCH_17 } from './batches/batch-17'
import { BATCH_18 } from './batches/batch-18'
import { BATCH_19 } from './batches/batch-19'
import { BATCH_20 } from './batches/batch-20'
import { BATCH_21 } from './batches/batch-21'
import { BATCH_22 } from './batches/batch-22'
import { BATCH_23 } from './batches/batch-23'
import { BATCH_24 } from './batches/batch-24'
import { BATCH_25 } from './batches/batch-25'
import { BATCH_26 } from './batches/batch-26'
import { BATCH_27 } from './batches/batch-27'
import { BATCH_28 } from './batches/batch-28'
import { BATCH_29 } from './batches/batch-29'
import { BATCH_30 } from './batches/batch-30'
import { BATCH_31 } from './batches/batch-31'
import { BATCH_32 } from './batches/batch-32'
import { BATCH_33 } from './batches/batch-33'
import { BATCH_34 } from './batches/batch-34'
import { BATCH_35 } from './batches/batch-35'
import { BATCH_36 } from './batches/batch-36'
import { BATCH_37 } from './batches/batch-37'
import { BATCH_38 } from './batches/batch-38'
import { BATCH_39 } from './batches/batch-39'
import { BATCH_40 } from './batches/batch-40'
import { BATCH_41 } from './batches/batch-41'
import { BATCH_42 } from './batches/batch-42'
import { BATCH_43 } from './batches/batch-43'
import { BATCH_44 } from './batches/batch-44'
import { BATCH_45 } from './batches/batch-45'
import { BUFF_MOVES } from './buffs'
import { CANTRIP_MOVES } from './cantrips'
import { ENV_MOVES } from './env'
import { REACTION_MOVES } from './reactions'
import { SAVE_MOVES } from './saves'

export const PACK_META: PackMeta = {
  packName: 'PMDnD 官方招式包',
  packVersion: '2.0.0',
  description: '依据《招式手册》整理的高频自动化招式集合。',
  fileName: 'official-moves',
  idPrefix: 'official'
}

export const PROGRAMS: MoveProgram[] = [
  ...CANTRIP_MOVES,
  ...ATTACK_MOVES,
  ...SAVE_MOVES,
  ...BUFF_MOVES,
  ...ENV_MOVES,
  ...REACTION_MOVES,
  ...BATCH_00,
  ...BATCH_01,
  ...BATCH_02,
  ...BATCH_03,
  ...BATCH_04,
  ...BATCH_05,
  ...BATCH_06,
  ...BATCH_07,
  ...BATCH_08,
  ...BATCH_09,
  ...BATCH_10,
  ...BATCH_11,
  ...BATCH_12,
  ...BATCH_13,
  ...BATCH_14,
  ...BATCH_15,
  ...BATCH_16,
  ...BATCH_17,
  ...BATCH_18,
  ...BATCH_19,
  ...BATCH_20,
  ...BATCH_21,
  ...BATCH_22,
  ...BATCH_23,
  ...BATCH_24,
  ...BATCH_25,
  ...BATCH_26,
  ...BATCH_27,
  ...BATCH_28,
  ...BATCH_29,
  ...BATCH_30,
  ...BATCH_31,
  ...BATCH_32,
  ...BATCH_33,
  ...BATCH_34,
  ...BATCH_35,
  ...BATCH_36,
  ...BATCH_37,
  ...BATCH_38,
  ...BATCH_39,
  ...BATCH_40,
  ...BATCH_41,
  ...BATCH_42,
  ...BATCH_43,
  ...BATCH_44,
  ...BATCH_45
]