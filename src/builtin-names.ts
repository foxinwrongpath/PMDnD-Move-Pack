/**
 * 内置名单（抽取自 PMDnD-Calculator 主仓库，供招式包离线校验）：
 * - BUILTIN_STATUS_NAMES：主仓库 model/Status.ts StatusList 的内置状态名，
 *   招式包自定义状态（MoveProgram.statuses）不得与之一同名；
 * - damageTypeList：主仓库 model/DataType.ts 的伤害属性列表（'无属性' + ElemType 前 22 项），
 *   用于校验 meta.elemType。
 *
 * 主仓库增删内置状态 / 属性时请同步更新本文件。
 */

export const BUILTIN_STATUS_NAMES: ReadonlySet<string> = new Set([
  '灼伤',
  '冻伤',
  '中毒',
  '溶解',
  '破防',
  '麻痹',
  '瞌睡',
  '潮湿',
  '干燥',
  '寒冷',
  '炎热',
  '困惑',
  '畏缩',
  '恍惚',
  '迷离',
  '腐蚀',
  '信息素',
  '看破',
  '共振',
  '诅咒',
  '祝福',
  '流血',
  'HP上限减少',
  'PP上限减少',
  '目盲',
  '耳聋',
  '失能',
  '昏迷',
  '定身',
  '刚毅',
  '被下毒',
  '束缚',
  '严重灼伤',
  '严重冻伤',
  '剧毒',
  '严重溶解',
  '严重破防',
  '完全麻痹',
  '睡眠',
  '冻结',
  '融化',
  '混乱',
  '震慑',
  '恐慌',
  '魅惑',
  '腐化',
  '锁定',
  '超会心',
  '震荡',
  '倒地',
  '隐形',
  '窒息',
  '擒抱'
])

export function isBuiltinStatusName(name: string): boolean {
  return BUILTIN_STATUS_NAMES.has(name)
}

export const damageTypeList: string[] = [
  '无属性',
  '一般',
  '力场',
  '格斗',
  '飞行',
  '毒',
  '酸',
  '地面',
  '岩石',
  '虫',
  '幽灵',
  '钢',
  '火',
  '水',
  '草',
  '电',
  '超能力',
  '冰',
  '龙',
  '恶',
  '妖精',
  '光耀',
  '黯蚀'
]