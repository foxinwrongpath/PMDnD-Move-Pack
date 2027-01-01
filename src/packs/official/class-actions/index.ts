/** 职业动作与特性汇总导出 */
import type { MoveProgram } from '../../../ir'
import { ARTIFICER_ACTIONS } from './artificer'
import { WARLOCK_ACTIONS } from './warlock'
import { MONK_ACTIONS } from './monk'
import { WIZARD_ACTIONS } from './wizard'
import { SORCERER_ACTIONS } from './sorcerer'
import { BARBARIAN_ACTIONS } from './barbarian'
import { CLERIC_PALADIN_ACTIONS } from './cleric-paladin'
import { ROGUE_RANGER_ACTIONS } from './rogue-ranger'
import { BARD_FIGHTER_ACTIONS } from './bard-fighter'
import { MISC_ACTIONS } from './misc'

export const CLASS_ACTION_MOVES: MoveProgram[] = [
  ...ARTIFICER_ACTIONS,
  ...WARLOCK_ACTIONS,
  ...MONK_ACTIONS,
  ...WIZARD_ACTIONS,
  ...SORCERER_ACTIONS,
  ...BARBARIAN_ACTIONS,
  ...CLERIC_PALADIN_ACTIONS,
  ...ROGUE_RANGER_ACTIONS,
  ...BARD_FIGHTER_ACTIONS,
  ...MISC_ACTIONS
]
