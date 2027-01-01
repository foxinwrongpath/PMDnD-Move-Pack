/**
 * batch-13：第七世代（20 招）。
 * 含多环攻击（冰锤 / 冲岩 / 多属性攻击 / 惊爆大头 / 掷锚 / 暗影之光 / 暗影之骨 / 暗影偷盗 /
 * 核心惩罚者 / 棱镜镭射 / 水流裂破 / 泡影的咏叹调）、辅助/治疗（净化 / 十万马力 / 号令 / 吸取力量 /
 * 嚣张 / 幽暗场地 / 极光幕 / 毒丝）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_13: MoveProgram[] = [
  // 冰锤
  {
    schema: IR_SCHEMA,
    id: 'official.bing-chui',
    name: '冰锤',
    description:
      '1 环 115→200 冰物理钝击（触及，6 环 3m）：使用后自身移动力 -2m 持续 5 回合（可叠加并刷新，4 环起 3 回合）；2 环起目标通过体质豁免则获得 3 层寒冷（6 环单体 5 层）；3 环可凝聚大锤攻击前方 3m×3m（6 环 4m×4m）所有目标（修正 -2）；5 环起未通过体质豁免者再降 3m 移动力 2 回合（6 环按每层寒冷 1m、至少 3m）。',
    meta: { ring: 1, power: 115, elemType: '冰', psType: '物理', costPP: 30 },
    params: [{ key: '大锤形态', label: '3 环起：凝聚大锤攻击前方 3m 宽 3m 远（6 环 4m×4m）所有目标，伤害修正 -2', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '冰锤·迟滞1', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 },
      { name: '冰锤·迟滞2', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -4 },
      { name: '冰锤·迟滞3', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -6 },
      { name: '冰锤·目标迟滞', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -3 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 115, 130, 155, 175, 190, 200][ring] ?? 115',
          'const big = ring >= 3 && 大锤形态',
          'const mod = big ? -2 : 0',
          'hint("冰锤范围：" + (big ? "前方 " + (ring >= 6 ? "4m 宽 4m 远" : "3m 宽 3m 远") + " 所有目标（伤害修正 -2）" : "触及内单体" + (ring >= 6 ? "（6 环施法距离 3m）" : "")) + "。")',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "冰", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    const sv = save(t, "体质")',
          '    if (sv.ok) {',
          '      status(t, "寒冷", ring >= 6 && !big ? 5 : 3)',
          '    } else if (ring >= 5) {',
          '      if (ring >= 6) {',
          '        const layers = Math.max(3, t.status("寒冷"))',
          '        hint(t.name + " 体质豁免失败：移动力下降 " + layers + "m（按每层寒冷 1m、至少 3m），持续 2 回合（请手动施加/修改减速）。")',
          '      } else {',
          '        status(t, "冰锤·目标迟滞", 2)',
          '      }',
          '    }',
          '  }',
          '}',
          'const turns = ring >= 4 ? 3 : 5',
          'if (caster.hasStatus("冰锤·迟滞2")) {',
          '  removeStatus(caster, "冰锤·迟滞2")',
          '  status(caster, "冰锤·迟滞3", turns)',
          '} else if (caster.hasStatus("冰锤·迟滞1")) {',
          '  removeStatus(caster, "冰锤·迟滞1")',
          '  status(caster, "冰锤·迟滞2", turns)',
          '} else {',
          '  status(caster, "冰锤·迟滞1", turns)',
          '}',
          'hint("冰锤：自身移动力下降 2m，持续 " + turns + " 回合（可叠加并刷新，最多自动叠 3 层；超出请手动追加）。")'
        ].join('\n')
      }
    ]
  },

  // 冲岩
  {
    schema: IR_SCHEMA,
    id: 'official.chong-yan',
    name: '冲岩',
    description:
      '1 环 80→140 岩石物理钝击（3m）：消耗移动力直线突进至目标触及内（不招致借机）；2 环起目标攻击前反应延后至攻击后；3 环起可用攻击动作；4 环起突进不消耗移动力；5 环可额外消耗移动力延长突进至多 +6m；6 环施放后获得 1 片护身岩石（最多 3 片，受击时可消耗 1 片选择回避 +5 / 豁免优势 / 攻击后移动 2m）。',
    meta: { ring: 1, power: 80, elemType: '岩石', psType: '物理', costPP: 30 },
    params: [
      { key: '额外移动力', label: '5 环起：额外消耗的移动力（最多 6m），等量延长突进范围', type: 'number', default: 0 }
    ],
    vars: [{ key: '冲岩岩石数', label: '6 环护身岩石数量（上限 3）', scope: 'caster', initial: 0, lifetime: 'encounter' }],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'let extra = 0',
          'if (ring >= 5) extra = Math.min(6, Math.max(0, Number(额外移动力) || 0))',
          'if (ring < 4) resource(caster, "mov", -(3 + extra))',
          'else if (extra > 0) resource(caster, "mov", -extra)',
          'hint("冲岩：消耗移动力直线突进至 3m 内目标触及范围（4 环起不消耗移动力；5 环起可额外消耗最多 6m 移动力延长突进；本次突进不招致借机攻击；请手动移动）。")',
          'for (const t of targets) {',
          '  const opts = { type: "岩石", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 2) opts.noPreAttackReactions = true',
          '  damage(t, p, opts)',
          '}',
          'if (ring >= 6) {',
          '  const cur = Math.min(3, Number(vars.冲岩岩石数) || 0)',
          '  if (cur < 3) vars.冲岩岩石数 = cur + 1',
          '  hint("冲岩 6 环：获得 1 片护身岩石（当前 " + (Number(vars.冲岩岩石数) || 0) + "/3，直到战斗结束）。持有岩石受到一次攻击掷骰时，可消耗 1 片获得其一：回避 +5；本次攻击掷骰的所有豁免检定具有优势；攻击完全结束后不消耗移动力移动至多 2m（不招致借机攻击）。请手动扣减并处理效果。")',
          '}',
          'if (ring >= 3) hint("冲岩 3 环起可用攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 净化
  {
    schema: IR_SCHEMA,
    id: 'official.jing-hua',
    name: '净化',
    description:
      '1 环 12m 单体：治疗 70→140 威力，并驱散目标身上次级复原范围内的负面累积型状态至多共 5 层（3 环 10 层、6 环 20 层）；2 环可驱散一项直接命中/回避/移动力下降状态（视为 5 层）；3 环可驱散非负面常规累积状态；4 环可将负面持续状态转为 10 层对应累积状态；5 环范围扩至高等复原；6 环可驱散低于 0 的能力弱化（每次向 0 变化 5，视为 2 层）。',
    meta: { ring: 1, power: 70, elemType: '毒', psType: '特殊', costPP: 30 },
    params: [
      { key: '驱散状态', label: '要驱散的负面累积型状态名（留空仅治疗；层数上限自动按环位）', type: 'string', default: '' },
      { key: '能力', label: '6 环：要驱散弱化的能力名（物攻/物防/特攻/特防/速度；留空不处理）', type: 'string', default: '' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const cap = ring >= 6 ? 20 : ring >= 3 ? 10 : 5',
          'for (const t of targets) {',
          '  heal(t, p, { power: true, type: "毒" })',
          '  if (驱散状态) {',
          '    removeStatus(t, 驱散状态, cap)',
          '    hint("净化：对 " + t.name + " 驱散「" + 驱散状态 + "」至多 " + cap + " 层（须在" + (ring >= 5 ? "高等复原" : "次级复原") + "效应范围内）。")',
          '  }',
          '  if (ring >= 6 && 能力) {',
          '    const cur = levelOf(t, 能力)',
          '    if (cur < 0) {',
          '      const step = Math.min(5, -cur)',
          '      levelMod(t, 能力, step)',
          '      hint("净化 6 环：" + t.name + " 的「" + 能力 + "」能力弱化向 0 恢复 " + step + "（每 5 点视为驱散 2 层，请计入总层数上限 " + cap + "）。")',
          '    }',
          '  }',
          '}',
          'hint("净化：12m 单体治疗 " + p + " 威力并驱散负面累积状态（总和上限 " + cap + " 层" + (ring >= 3 ? "；3 环起可驱散非负面常规累积状态" : "") + "）。2 环起可驱散一项直接的命中/回避/移动力下降状态（视为 5 层）；4 环起可将负面持续状态转为 10 层对应累积状态；5 环范围扩至高等复原；以上特殊驱散请手动处理。")'
        ].join('\n')
      }
    ]
  },

  // 十万马力
  {
    schema: IR_SCHEMA,
    id: 'official.shi-wan-ma-li',
    name: '十万马力',
    description:
      '3 环 110（6 环 140）地面物理钝击（12m）：消耗等量移动力直线狂奔并冲撞目标，随后移动到目标附近任意未被占据位置；狂奔期间可用 1 附赠动作跳跃（距离/高度 2 倍）、不招致借机；6 环可沿任意路径冲刺，撞击其他敌人可力量对抗成功将其沿连线击退至多 6m 并穿过其位置（每次招式每目标一次）。',
    meta: { ring: 3, power: 110, elemType: '地面', psType: '物理', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 140 : 110',
          'hint("十万马力：消耗等量移动力沿直线（6 环可沿任意可到达路径）冲向 12m 内目标并冲撞，造成 " + p + " 威力地面物理钝击；随后移动到目标附近任意未被占据的位置；狂奔期间不招致借机攻击，可用 1 附赠动作正常跳跃（最大跳跃距离与高度 2 倍）。" + (ring >= 6 ? "6 环撞击其他敌方目标时可与其力量对抗：成功沿连线击退至多 6m 且本次冲刺可穿过该目标；失败无法穿过但可改道继续冲刺（每目标每次招式一次，请手动结算）。" : "") + " 冲刺路径与落点请手动移动。")',
          'for (const t of targets) {',
          '  damage(t, p, { type: "地面", aspect: "钝击", upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 号令（边界型）
  {
    schema: IR_SCHEMA,
    id: 'official.hao-ling',
    name: '号令',
    description:
      '2 环（1 动作 + 1 附赠动作，6m）：令目标以 1 个反应再次使出最近使用过、施法资源仅 1 动作或 1 攻击动作的招式/法术；若上一回合没有满足条件的招式则失败；只能令其使出环位低于本招式的招式；目标若不愿可魅力豁免；升环可号令更高环位招式。',
    meta: { ring: 2, power: 0, elemType: '超能力', psType: '特殊', costPP: 60 },
    params: [{ key: '目标招式', label: '目标上一回合使用过的、施法资源为 1 动作或 1 攻击动作的招式/法术名（提示用）', type: 'string', default: '' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("号令：消耗 1 动作 + 1 附赠动作，向 6m 内目标发出指令，使其使用 1 个反应再次使出最近使用过的、施法资源仅为 1 动作或 1 攻击动作的招式或法术（种族招式或职业法术）；若目标上一回合内没有使用过满足条件的招式（或因资源不足/不满足条件等无法使用），号令失败；只能让其使出环位低于本招式的招式；具体施放方式由目标自选；目标若不想被号令可进行魅力豁免，成功则不受影响；升环可号令更高环位的招式。本工具仅提示并记录豁免。")',
          'for (const t of targets) {',
          '  if (!save(t, "魅力").ok) {',
          '    hint(t.name + " 魅力豁免失败：" + (目标招式 ? "请其以 1 反应再次使用「" + 目标招式 + "」。" : "请其以 1 反应再次使用最近使用过的满足条件招式。"))',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 吸取力量
  {
    schema: IR_SCHEMA,
    id: 'official.xi-qu-li-liang',
    name: '吸取力量',
    description:
      '3 环（12m）：选择目标物攻或特攻，对自己治疗 100 威力（目标该项能力强化每比 0 高 5，治疗修正 +0.2）；随后目标进行力量（物攻）或智力（特攻）豁免，失败则其该项能力变化等级减半（向下取整到 5 的倍数），自身获得等量对应能力变化等级。',
    meta: { ring: 3, power: 100, elemType: '草', psType: '特殊', costPP: 90 },
    params: [{ key: '吸取能力', label: '选择吸取：物攻 / 特攻', type: 'string', default: '物攻' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const stat = 吸取能力 === "特攻" ? "特攻" : "物攻"',
          'hint("吸取力量：12m 单体；选择目标物攻或特攻，对自己治疗 100 威力（目标该项能力强化每比 0 高 5，治疗修正 +0.2）。")',
          'for (const t of targets) {',
          '  const boost = Math.max(0, levelOf(t, stat))',
          '  const mod = Math.floor(boost / 5) * 0.2',
          '  heal(caster, 100, { power: true, type: "草", modifier: mod })',
          '  hint("吸取力量：治疗 100 威力（目标「" + stat + "」强化 " + boost + " → 治疗修正 +" + mod.toFixed(1) + "）。")',
          '  const sv = save(t, stat === "物攻" ? "力量" : "智力")',
          '  if (!sv.ok) {',
          '    const cur = levelOf(t, stat)',
          '    if (cur > 0) {',
          '      const next = Math.floor((cur / 2) / 5) * 5',
          '      const cut = cur - next',
          '      if (cut > 0) {',
          '        levelMod(t, stat, -cut)',
          '        levelMod(caster, stat, cut)',
          '        hint(t.name + " 的「" + stat + "」能力变化等级由 " + cur + " 减半为 " + next + "；你获得 +" + cut + "（可叠加）。")',
          '      }',
          '    } else {',
          '      hint(t.name + " 没有正的「" + stat + "」能力变化等级可吸取。")',
          '    }',
          '  } else {',
          '    hint(t.name + " 通过了" + (stat === "物攻" ? "力量" : "智力") + "豁免，未失去能力变化等级。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 嚣张
  {
    schema: IR_SCHEMA,
    id: 'official.ao-zhang',
    name: '嚣张',
    description:
      '3 环 75 恶物理伤害（触及，性相随武器/肢体）：自身能力变化等级总和 >0 时每比 0 高 10 伤害修正 +0.3；<0 时每比 0 低 10 伤害修正 -0.3。',
    meta: { ring: 3, power: 75, elemType: '恶', psType: '物理', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const stats = ["物攻", "物防", "特攻", "特防", "速度"]',
          'let total = 0',
          'for (const st of stats) total += levelOf(caster, st)',
          'let mod = 0',
          'if (total > 0) mod = Math.floor(total / 10) * 0.3',
          'else if (total < 0) mod = -Math.floor(-total / 10) * 0.3',
          'hint("嚣张：自身能力变化等级总和 " + total + " → 伤害修正 " + (mod >= 0 ? "+" : "") + mod.toFixed(1) + "。伤害性相随攻击武器/肢体变化，请自行选择。")',
          'for (const t of targets) {',
          '  damage(t, 75, { type: "恶", modifier: mod, upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 多属性攻击
  {
    schema: IR_SCHEMA,
    id: 'official.duo-shu-xing-gong-ji',
    name: '多属性攻击',
    description:
      '1 环 100→175（触及）物理钝击：属性随储存碟变化；2 环起可选力量/敏捷施法属性并自由选择性相；3 环起可选智力/感知/魅力改为 12m 特攻光束特殊伤害（修正 -1）并可选无性相/穿刺/钝击/挥砍；4 环可任选物攻或特攻计算伤害；5 环可冲锋（消耗移动力，修正 -1，不受受威胁影响）；6 环可消耗附赠动作攻击触及范围 +1.5m 内所有目标（修正 -1）。',
    meta: { ring: 1, power: 100, elemType: '一般', psType: '物理', costPP: 30 },
    params: [
      { key: '伤害属性', label: '伤害属性（一般或储存碟属性）', type: 'string', default: '一般' },
      { key: '施法属性', label: '2 环起：力量/敏捷；3 环起还可选智力/感知/魅力', type: 'string', default: '力量' },
      { key: '性相', label: '伤害性相：钝击 / 挥砍 / 穿刺 / 无性相', type: 'string', default: '钝击' },
      { key: '物攻特攻', label: '4 环起：选择物攻或特攻计算伤害', type: 'string', default: '物攻' },
      { key: '冲锋形态', label: '5 环起：消耗等量移动力直线冲向 6m 内目标并攻击（修正 -1，不受受威胁影响）', type: 'bool', default: false },
      { key: '群体攻击', label: '6 环起：同时消耗 1 附赠动作，攻击触及范围 +1.5m 内所有目标（修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'const mental = 施法属性 === "智力" || 施法属性 === "感知" || 施法属性 === "魅力"',
          'const special = ring >= 3 && mental',
          'let mod = 0',
          'if (special) mod -= 1',
          'if (ring >= 5 && 冲锋形态) mod -= 1',
          'if (ring >= 6 && 群体攻击) mod -= 1',
          'if (ring >= 6 && 群体攻击) resource(caster, "bonusAction", -1)',
          'const stat = special ? "特攻" : (ring >= 4 && 物攻特攻 === "特攻" ? "特攻" : "物攻")',
          'const opts = { type: 伤害属性, attack: stat, modifier: mod, upcastBonus: false }',
          'if (性相 && 性相 !== "无性相") opts.aspect = 性相',
          'if (ring >= 5 && 冲锋形态) opts.ignoreMissPenalty = true',
          'hint("多属性攻击：形态=" + (special ? "12m 特攻光束（特殊，修正 -1）" : (ring >= 5 && 冲锋形态 ? "冲锋物理攻击（物攻，修正 -1，不受受威胁影响）" : "近战物理攻击")) + "；属性 " + 伤害属性 + "，攻击属性 " + stat + "，性相 " + (性相 || "无性相") + "，伤害修正 " + mod + "。" + (ring >= 6 && 群体攻击 ? "6 环群体：攻击触及范围 +1.5m 内所有目标。" : ""))',
          'for (const t of targets) {',
          '  damage(t, p, opts)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 幽暗场地
  {
    schema: IR_SCHEMA,
    id: 'official.you-an-chang-di',
    name: '幽暗场地',
    description:
      '2 环（自身）：以自身为中心 30m 展开 5 层幽暗场地（5 环 10 层），持续 1 分钟；迷宫内房间影响整个房间，走廊沿走廊扩散且不进入房间。',
    meta: { ring: 2, power: 0, elemType: '幽灵', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const layers = ring >= 5 ? 10 : 5',
          'env.set("幽暗场地", layers)',
          'log("幽暗场地：以你为中心 30m 内展开 " + layers + " 层幽暗场地，持续 1 分钟")',
          'hint("幽暗场地：在不可思议迷宫内，若你在房间则影响整个房间；若在走廊则沿走廊扩散计算距离且不进入房间。")',
          'remind("幽暗场地（1 分钟）", layers + " 层幽暗场地持续 1 分钟（10 回合），到期请手动移除。", { turns: 10, unit: "round" })'
        ].join('\n')
      }
    ]
  },

  // 惊爆大头
  {
    schema: IR_SCHEMA,
    id: 'official.jing-bao-da-tou',
    name: '惊爆大头',
    description:
      '2 环 120→190 火特殊伤害：以自身（3 环起 6m、5 环 12m 内一点）为中心半径 3m（6 环 6m）内所有目标包括自己；敏捷豁免成功伤害修正 -2，自己自动失败且自伤无法被阻止；不受受威胁影响；攻击场景物品自动暴击；4 环起其他失败目标额外体质豁免失败则失能 1 回合；6 环所有目标敏捷豁免劣势。',
    meta: { ring: 2, power: 120, elemType: '火', psType: '特殊', costPP: 60 },
    params: [{ key: '投掷引爆', label: '3 环起：把头扔到施法距离（6m / 5 环 12m）内一点引爆（仍视作攻击到自己）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 120, 150, 165, 180, 190][ring] ?? 120',
          'const rad = ring >= 6 ? 6 : 3',
          'hint("惊爆大头：半径 " + rad + "m 内所有目标（包括自己）结算 120→190 威力火特殊伤害（请选中范围内目标并把你自己加入）；自己敏捷豁免自动失败且自伤无法被阻止；不受受威胁影响；攻击场景物品自动暴击。" + (ring >= 3 ? (投掷引爆 ? "已启用投掷引爆：可把头扔到 " + (ring >= 5 ? "12m" : "6m") + " 内一点引爆（仍视作攻击到自己）。" : "未启用投掷引爆：以自身为中心结算（3 环起可勾选参数改为扔到 " + (ring >= 5 ? "12m" : "6m") + " 内一点引爆）。") : ""))',
          'for (const t of targets) {',
          '  const isSelf = t.code === caster.code',
          '  const svOpts = {}',
          '  if (ring >= 6 && !isSelf) svOpts.dis = 1',
          '  const sv = isSelf ? null : save(t, "敏捷", svOpts)',
          '  const ok = isSelf ? false : Boolean(sv && sv.ok)',
          '  const r = damage(t, p, { type: "火", modifier: ok ? -2 : 0, upcastBonus: false })',
          '  if (ring >= 4 && !isSelf && !ok && r.damage > 0) {',
          '    if (!t.hasStatus("失能") && !save(t, "体质").ok) status(t, "失能", 1)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 掷锚
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-mao',
    name: '掷锚',
    description:
      '2 环 75→120 钢物理钝击（6m 受威胁，4 环 12m）：力量豁免失败视为被远程擒抱（距离 ≤ 施法距离可免费移动，超出可拖拽）；3 环起若已擒抱可附赠动作沿锁链冲向目标再造成一次（修正 -4，需 ≥3m，消耗移动力并触发借机）；5 环起冲刺不触发借机，失败目标震荡 1 回合；6 环冲刺对目标及周围 1.5m 其他生物结算（修正 -4），均体质豁免失败震荡，非主目标豁免优势。',
    meta: { ring: 2, power: 75, elemType: '钢', psType: '物理', costPP: 60 },
    params: [{ key: '沿锁链冲刺', label: '3 环起：已成功远程擒抱目标后，消耗 1 附赠动作沿锁链冲向目标再造成一次效果（修正 -4）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 75, 90, 105, 110, 120][ring] ?? 75',
          'hint("掷锚：6m" + (ring >= 4 ? " / 12m" : "") + " 单体（受威胁），造成 " + p + " 威力钢物理钝击；力量豁免失败视为被你远程擒抱（期间距离不超过施法距离可无额外移动力消耗移动，超过则目标被你拖拽）。")',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const main = i === 0',
          '  const mod = 沿锁链冲刺 && ring >= 3 ? -4 : 0',
          '  const r = damage(t, p, { type: "钢", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (!沿锁链冲刺) {',
          '    if (!save(t, "力量").ok) {',
          '      grapple(t)',
          '      hint(t.name + " 力量豁免失败：视为被你远程擒抱。")',
          '    }',
          '  } else if (ring >= 5) {',
          '    const svOpts = {}',
          '    if (ring >= 6 && !main) svOpts.adv = 1',
          '    if (!save(t, "体质", svOpts).ok) status(t, "震荡", 1)',
          '  }',
          '}',
          'if (沿锁链冲刺 && ring >= 3) {',
          '  resource(caster, "bonusAction", -1)',
          '  if (ring < 5) hint("掷锚 3/4 环冲刺：需距目标至少 3m，消耗等量移动力沿锁链冲至目标身旁，移动会触发周围目标借机攻击（修正 -4）。")',
          '  else hint("掷锚 5 环起冲刺：移动不触发借机攻击" + (ring >= 6 ? "；6 环对目标及周围 1.5m 内所有其他生物（不含你）结算，修正 -4，非主目标体质豁免优势" : "") + "。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 暗影之光
  {
    schema: IR_SCHEMA,
    id: 'official.an-ying-zhi-guang',
    name: '暗影之光',
    description:
      '2 环 90→140 幽灵特殊伤害（12m）：目标攻击前反应延后至攻击后；3 环可选光耀属性；4 环可附赠动作 + 每环 15 PP 跃至高空发出月光，12m 友方（含自己）获 3 层祝福后可从高空射击并落回；5 环可停留高空至下下回合开始；6 环月光下敵方感知豁免失败获 5 层诅咒与恍惚、3 回合内下一个攻击掷骰优势、失去且无法获得隐形 3 回合。',
    meta: { ring: 2, power: 90, elemType: '幽灵', psType: '特殊', costPP: 60 },
    params: [
      { key: '光耀属性', label: '3 环起：改为造成光耀属性伤害', type: 'bool', default: false },
      { key: '月光祝福', label: '4 环起：额外消耗 1 附赠动作与每环 15 PP 跃至高空发出月光，12m 友方获 3 层祝福', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'const type = 光耀属性 && ring >= 3 ? "光耀" : "幽灵"',
          'if (ring >= 4 && 月光祝福) {',
          '  resource(caster, "bonusAction", -1)',
          '  resource(caster, "pp", -(ring * 15))',
          '  for (const c of allCreatures()) {',
          '    if ((c.code === caster.code || isAlly(caster, c)) && distance(c, caster) <= 12) status(c, "祝福", 3)',
          '  }',
          '  hint("暗影之光 4 环：消耗 1 附赠动作与 " + (ring * 15) + " PP 跃至 3m 高空（移动力允许可更高）发出月光，12m 内友方（含自己）获得 3 层祝福（已施加）；随后可高空发射光束并落回地面。" + (ring >= 5 ? "5 环起可停留高空至下下回合开始，并可在自己回合无消耗落回。" : ""))',
          '  if (ring >= 6) {',
          '    for (const c of allCreatures()) {',
          '      if (isEnemy(caster, c) && distance(c, caster) <= 12) {',
          '        if (!save(c, "感知").ok) {',
          '          status(c, "诅咒", 5)',
          '          status(c, "恍惚", 5)',
          '          removeStatus(c, "隐形")',
          '          hint(c.name + " 被月光照耀且感知豁免失败：获得 5 层诅咒与 5 层恍惚，3 回合内受到的下一个攻击掷骰具有优势，失去并无法获得隐形 3 回合（请手动标记）。")',
          '        }',
          '      }',
          '    }',
          '  }',
          '}',
          'for (const t of targets) {',
          '  damage(t, p, { type: type, upcastBonus: false, noPreAttackReactions: true })',
          '}',
          'hint("暗影之光：12m 单体，属性 " + type + "；目标攻击前反应延后至攻击后生效。")'
        ].join('\n')
      }
    ]
  },

  // 暗影之骨
  {
    schema: IR_SCHEMA,
    id: 'official.an-ying-zhi-gu',
    name: '暗影之骨',
    description:
      '1 环 85→175 幽灵物理钝击（触及）：敏捷豁免失败物防 -20（3 环起 -30）；2 环起造成有效伤害的 25% 治疗自身（5 环 50%）；4 环起可用攻击动作；6 环未通过感知豁免再获 5 层恍惚，对恍惚 ≥10 层目标治疗改为 100% 且目标对本招式所有豁免劣势。',
    meta: { ring: 1, power: 85, elemType: '幽灵', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const heavy = ring >= 6 && t.status("恍惚") >= 10',
          '  const svOpts = {}',
          '  if (heavy) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  const r = damage(t, p, { type: "幽灵", aspect: "钝击", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (!sv.ok) attrMod(t, "物防", ring >= 3 ? -30 : -20)',
          '  if (ring >= 2 && r.damage > 0) {',
          '    let ratio = ring >= 5 ? 0.5 : 0.25',
          '    if (heavy) ratio = 1',
          '    heal(caster, Math.floor(r.damage * ratio))',
          '  }',
          '  if (ring >= 6 && !save(t, "感知").ok) status(t, "恍惚", 5)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 暗影偷盗
  {
    schema: IR_SCHEMA,
    id: 'official.an-ying-tou-dao',
    name: '暗影偷盗',
    description:
      '2 环 85→130 幽灵物理钝击（触及，4 环 3m、6 环 5m）：魅力豁免失败可从目标偷取任意 >0 的能力变化等级（5 的倍数，总量上限 20/30/40 层，目标减少等量、自己设为对应量）；4 环起触及外目标修正 -1；6 环可改为造成伤害前先偷取，可消耗附赠动作与移动力瞬移至目标身旁（不招致借机、不受触及外惩罚），且不受受威胁影响。',
    meta: { ring: 2, power: 85, elemType: '幽灵', psType: '物理', costPP: 60 },
    params: [
      { key: '偷取能力', label: '偷取的能力变化等级种类：不偷取 / 物攻 / 物防 / 特攻 / 特防 / 速度', type: 'string', default: '不偷取' },
      { key: '偷取层数', label: '偷取层数（5 的倍数；总上限 2 环 20 / 3 环 30 / 5 环 40）', type: 'number', default: 5 },
      { key: '目标在触及外', label: '4 环起：目标在触及范围外（伤害修正 -1）', type: 'bool', default: false },
      { key: '先偷后打', label: '6 环：先进行魅力豁免尝试偷取，再造成伤害', type: 'bool', default: false },
      { key: '瞬移', label: '6 环：对触及外目标同时消耗 1 附赠动作与等量移动力瞬移至其身旁再攻击（不招致借机、无触及外修正）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 115, 125, 130][ring] ?? 85',
          'const cap = ring >= 5 ? 40 : ring >= 3 ? 30 : 20',
          'const tele = ring >= 6 && 瞬移',
          'const mod = ring >= 4 && 目标在触及外 && !tele ? -1 : 0',
          'if (tele) {',
          '  resource(caster, "bonusAction", -1)',
          '  hint("暗影偷盗 6 环：消耗 1 附赠动作与等量移动力从阴影中瞬移至目标身旁空位（不招致借机攻击、视为传送），本次攻击不受触及外伤害修正。")',
          '}',
          'hint("暗影偷盗：伤害修正 " + mod + "；魅力豁免失败可偷取目标 >0 的「" + 偷取能力 + "」能力变化等级至多 " + cap + " 层（须为 5 的倍数），自身设为对应量而非叠加；需偷取多种能力时请分次施放或手动处理。")',
          'for (const t of targets) {',
          '  const first = ring >= 6 && 先偷后打',
          '  let canSteal = false',
          '  if (first) canSteal = !save(t, "魅力").ok',
          '  const r = damage(t, p, { type: "幽灵", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (!first && r.hit) canSteal = !save(t, "魅力").ok',
          '  if (canSteal && 偷取能力 !== "不偷取") {',
          '    const amt = Math.min(cap, Math.max(0, Math.floor((Number(偷取层数) || 0) / 5) * 5))',
          '    const cur = levelOf(t, 偷取能力)',
          '    const take = Math.min(amt, Math.floor(Math.max(0, cur) / 5) * 5)',
          '    if (take > 0) {',
          '      levelMod(t, 偷取能力, -take)',
          '      const mine = levelOf(caster, 偷取能力)',
          '      levelMod(caster, 偷取能力, take - mine)',
          '      hint("暗影偷盗：从 " + t.name + " 偷取「" + 偷取能力 + "」" + take + " 层（目标 -" + take + "，你设为 +" + take + "）。")',
          '    } else {',
          '      hint("暗影偷盗：" + t.name + " 没有可偷取的正向「" + 偷取能力 + "」能力变化等级。")',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 极光幕
  {
    schema: IR_SCHEMA,
    id: 'official.ji-guang-mu',
    name: '极光幕',
    description:
      '3 环（每短休 1 次，5 环 2 次，专注至多 10 回合）：给予自身周围 3m（5 环 6m）友方 170→215 威力护盾 10 回合；护盾存在时处于 ≥5 层气温下降者受伤修正 -1（6 环 -2，≥10 层 -3）；专注打断时护盾消失；回合开始离中心超过范围护盾消失；4 环可以 12m 内指定点为中心。',
    meta: { ring: 3, power: 170, elemType: '冰', psType: '特殊', costPP: 90, maxCharge: 1, maxChargeByRing: { 5: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [{ key: '极光护盾', label: '本次极光幕护盾值', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 170, 190, 200, 215][ring] ?? 170',
          'const rad = ring >= 5 ? 6 : 3',
          'vars.极光护盾 = p',
          'concentrate(caster)',
          'for (const t of targets) {',
          '  shield(t, p, true)',
          '}',
          'hint("极光幕：专注至多 10 回合；给予以" + (ring >= 4 ? " 12m 内指定点（请用瞄准点或把中心目标放第一位）" : "你") + "为中心的 " + rad + "m 内所有友方（含自己）" + p + " 威力护盾（请选中范围内友方，含自己）。护盾存在时若目标处于 ≥5 层气温下降，则其受到的所有伤害修正 " + (ring >= 6 ? "-2（≥10 层改为 -3）" : "-1") + "（请手动核对/追加）；专注被打断时全部护盾立即消失；目标在自己回合开始时若离中心超过 " + rad + "m，护盾立即消失（即使之后回到范围也不再恢复）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  const p = Number(vars.极光护盾) || 0',
          '  if (p > 0) {',
          '    for (const c of allCreatures()) {',
          '      if (c.code === caster.code || isAlly(caster, c)) removeShield(c, p)',
          '    }',
          '    vars.极光护盾 = 0',
          '    hint("极光幕专注结束：已移除所有友方的护盾（若同时存在其他来源护盾，请手动核对剩余值）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 核心惩罚者
  {
    schema: IR_SCHEMA,
    id: 'official.he-xin-cheng-fa-zhe',
    name: '核心惩罚者',
    description:
      '1 环 70→140 龙特殊伤害（12m 受威胁，指定点 2m 半径，3 环 3m、6 环 4m）：敏捷豁免失败受伤、成功修正 -2；2 环起目标每种 >0 的能力变化等级伤害修正 +0.5（最多 +2）；4 环可不伤害友方并驱散范围内友方 <0 的能力变化等级 10 层（6 环 25 层）；5 环起 ≥2 种强化豁免劣势、≥3 种攻击优势。',
    meta: { ring: 1, power: 70, elemType: '龙', psType: '特殊', costPP: 30 },
    params: [
      { key: '不伤害友方', label: '4 环：不对友方造成任何负面影响', type: 'bool', default: false },
      { key: '驱散友方弱化', label: '4 环：对范围内友方驱散低于基准的能力变化等级（10 层，6 环 25 层）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const rad = ring >= 6 ? 4 : ring >= 3 ? 3 : 2',
          'const dispel = ring >= 6 ? 25 : 10',
          'const stats = ["物攻", "物防", "特攻", "特防", "速度"]',
          'hint("核心惩罚者：12m（受威胁）内指定点半径 " + rad + "m 内所有目标（请选中目标）；敏捷豁免失败受伤，成功伤害修正 -2。")',
          'for (const t of targets) {',
          '  const ally = t.code !== caster.code && isAlly(caster, t)',
          '  if (ally && ring >= 4 && 驱散友方弱化) {',
          '    for (const st of stats) {',
          '      const cur = levelOf(t, st)',
          '      const base = levelBaseOf(t, st)',
          '      if (cur < base) levelMod(t, st, Math.min(dispel, base - cur))',
          '    }',
          '    hint("核心惩罚者 " + ring + " 环：" + t.name + " 的负面能力变化等级可向基准恢复至多 " + dispel + " 层。")',
          '  }',
          '  if (ally && ring >= 4 && 不伤害友方) continue',
          '  let pos = 0',
          '  for (const st of stats) {',
          '    if (levelOf(t, st) > 0) pos += 1',
          '  }',
          '  const svOpts = {}',
          '  if (ring >= 5 && pos >= 2) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  let mod = sv.ok ? -2 : 0',
          '  if (ring >= 2 && pos > 0) mod += Math.min(2, pos * 0.5)',
          '  const opts = { type: "龙", modifier: mod, upcastBonus: false }',
          '  if (ring >= 5 && pos >= 3) opts.adv = 1',
          '  damage(t, p, opts)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 棱镜镭射
  {
    schema: IR_SCHEMA,
    id: 'official.leng-jing-lei-she',
    name: '棱镜镭射',
    description:
      '3 环 170→215 光耀特殊伤害（12m 受威胁，指定点 5m 半径，6 环 6m）：敏捷豁免失败受伤并致盲 3 回合、成功修正 -2；4 环起失败加 5 层诅咒、成功加 3 层；5 环起结束后追加 5 层强烈光照（5 回合，6 环 1 分钟）；施放后自身失能 2 回合（无法驱散，6 环不受影响）；6 环在 ≥5 层强烈光照中失能期间隐形。',
    meta: { ring: 3, power: 170, elemType: '光耀', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 170, 190, 200, 215][ring] ?? 170',
          'const rad = ring >= 6 ? 6 : 5',
          'hint("棱镜镭射：12m（受威胁）内指定点半径 " + rad + "m 范围内所有目标（请选中目标）。")',
          'for (const t of targets) {',
          '  if (ring >= 6 && t.code === caster.code) continue',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "光耀", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (!sv.ok) {',
          '    status(t, "目盲", 3)',
          '    if (ring >= 4) status(t, "诅咒", 5)',
          '  } else if (ring >= 4) {',
          '    status(t, "诅咒", 3)',
          '  }',
          '}',
          'if (ring < 6) {',
          '  status(caster, "失能", 2)',
          '  hint("棱镜镭射：施放后自身陷入 2 回合失能（无法被驱散）。")',
          '}',
          'if (ring >= 5) {',
          '  const turns = ring >= 6 ? 10 : 5',
          '  env.set("强烈光照", 5)',
          '  remind("强烈光照（" + turns + " 回合）", "棱镜镭射范围内追加 5 层强烈光照，持续 " + turns + " 回合，到期请手动移除。", { turns: turns, unit: "round" })',
          '}',
          'if (ring >= 6) hint("棱镜镭射 6 环：不再对你自己造成任何影响；若你处于 ≥5 层强烈光照环境中，失能期间获得隐形状态直到失能结束（请手动处理）。")'
        ].join('\n')
      }
    ]
  },

  // 毒丝
  {
    schema: IR_SCHEMA,
    id: 'official.du-si',
    name: '毒丝',
    description:
      '2 环（每短休 2 次，12m）：目标敏捷豁免失败获得 5 层中毒，且接下来 1 分钟内移动力下降 2m。',
    meta: { ring: 2, power: 0, elemType: '毒', psType: '特殊', costPP: 60, maxCharge: 2, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '毒丝·减速', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("毒丝：12m 单体；每短休 2 次。施法资源栏为 1 附赠动作、正文写 1 个动作，请 DM 确认资源消耗。")',
          'for (const t of targets) {',
          '  if (!save(t, "敏捷").ok) {',
          '    status(t, "中毒", 5)',
          '    status(t, "毒丝·减速", 10)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 水流裂破
  {
    schema: IR_SCHEMA,
    id: 'official.shui-liu-lie-po',
    name: '水流裂破',
    description:
      '3 环 110→140 水物理钝击（4m）：消耗等量移动力直线冲至目标触及内（不招致借机）；敏捷豁免失败获得可叠加物防 -10（4 环 -20，6 环 -30）；5 环起目标物防等级变化 ≤-20 时攻击优势且目标豁免劣势；6 环对触及内目标额外 +1 优势与目标额外 +1 豁免劣势。',
    meta: { ring: 3, power: 110, elemType: '水', psType: '物理', costPP: 90 },
    params: [
      { key: '目标在触及内', label: '6 环：攻击目标处于你的触及范围内（额外 +1 优势，目标敏捷豁免额外 +1 劣势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 110, 120, 130, 140][ring] ?? 110',
          'hint("水流裂破：向 4m 内目标直线冲刺至其触及内（消耗等量移动力，不招致借机攻击；请手动移动）。")',
          'for (const t of targets) {',
          '  const lowDef = levelOf(t, "物防") <= -20',
          '  const opts = { type: "水", aspect: "钝击", upcastBonus: false }',
          '  let adv = 0',
          '  if (ring >= 5 && lowDef) adv += 1',
          '  if (ring >= 6 && 目标在触及内) adv += 1',
          '  if (adv > 0) opts.adv = adv',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  let dis = 0',
          '  if (ring >= 5 && lowDef) dis += 1',
          '  if (ring >= 6 && 目标在触及内) dis += 1',
          '  const svOpts = {}',
          '  if (dis > 0) svOpts.dis = dis',
          '  if (!save(t, "敏捷", svOpts).ok) {',
          '    attrMod(t, "物防", ring >= 6 ? -30 : ring >= 4 ? -20 : -10)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 泡影的咏叹调
  {
    schema: IR_SCHEMA,
    id: 'official.pao-ying-de-yong-tan-diao',
    name: '泡影的咏叹调',
    description:
      '1 环 70→150 水特殊伤害（12m 受威胁，指定点 2.5m 半径，5 环 4m）：敏捷豁免失败受伤、成功修正 -2；范围内友方灼伤/严重灼伤直接驱散；2 环可选友方不受伤；3 环可选友方改为治疗（水，感知，修正 -2）；4 环起按灼伤层数加伤害/治疗修正（+0.2/层，至多 +2；严重灼伤记 20 层），6 环改为统计全部目标灼伤总和至多 +4，并可选不治疗（敌方攻击优势且命中减值无效）或不伤害（友方治疗无 -2）。',
    meta: { ring: 1, power: 70, elemType: '水', psType: '特殊', costPP: 30 },
    params: [
      { key: '友方不受伤', label: '2 环起：友方不受到伤害（但仍会驱散灼伤）', type: 'bool', default: false },
      { key: '友方治疗', label: '3 环起：范围内友方（含自己）改为治疗同等威力（水，感知，修正 -2）', type: 'bool', default: false },
      { key: '六环不治疗', label: '6 环：不造成治疗，而对敌方的攻击具有优势且命中减值无效', type: 'bool', default: false },
      { key: '六环不伤害', label: '6 环：不造成伤害，但对友方治疗不再有 -2 修正', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 115, 125, 140, 150][ring] ?? 70',
          'const rad = ring >= 5 ? 4 : 2.5',
          'let totalBurn = 0',
          'const burn = (c) => c.status("灼伤") + c.status("严重灼伤") * 20',
          'if (ring >= 6) {',
          '  for (const t of targets) totalBurn += burn(t)',
          '}',
          'hint("泡影的咏叹调：12m（受威胁）内指定点半径 " + rad + "m 范围内所有目标（请选中范围内目标及友方）。")',
          'for (const t of targets) {',
          '  const ally = t.code === caster.code || isAlly(caster, t)',
          '  const b = burn(t)',
          '  if (ally) {',
          '    if (b > 0) {',
          '      removeStatus(t, "灼伤")',
          '      removeStatus(t, "严重灼伤")',
          '    }',
          '    if (ring >= 3 && 友方治疗) {',
          '      if (ring >= 6 && 六环不治疗) hint(t.name + " 不获得治疗（6 环不治疗选项）。")',
          '      else {',
          '        let hmod = -2',
          '        if (ring >= 6) hmod += Math.min(4, totalBurn * 0.2)',
          '        else if (ring >= 4) hmod += Math.min(2, b * 0.2)',
          '        if (ring >= 6 && 六环不伤害) hmod += 2',
          '        heal(t, p, { power: true, type: "水", mod: "感知", modifier: hmod })',
          '      }',
          '      continue',
          '    }',
          '    if (ring >= 2 && 友方不受伤) continue',
          '  }',
          '  if (ring >= 6 && 六环不伤害) continue',
          '  let mod = 0',
          '  if (ring >= 6) mod += Math.min(4, totalBurn * 0.2)',
          '  else if (ring >= 4) mod += Math.min(2, b * 0.2)',
          '  const sv = save(t, "敏捷")',
          '  const opts = { type: "水", upcastBonus: false, modifier: sv.ok ? mod - 2 : mod }',
          '  if (ring >= 6 && 六环不治疗) {',
          '    opts.adv = 1',
          '    opts.ignoreMissPenalty = true',
          '  }',
          '  damage(t, p, opts)',
          '}'
        ].join('\n')
      }
    ]
  }
]
