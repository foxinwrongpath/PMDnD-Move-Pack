/**
 * batch-07：第一世代（20 招）。
 * 含治疗/充能（生蛋 / 睡觉 / 生长）、连携支援（神鸟猛击）、控制（粉末弥漫系列 / 电磁波 / 瞪眼 / 瞬间失忆 / 瞬间移动）、
 * 重击（百万吨重拳 / 重踢 / 电光一闪 / 破坏光线 / 精神强念 / 精神波）与边界型（白雾 / 粉末弥漫）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

/** 粉末弥漫三子招式共用生成器 */
function makePowderMove(spec: { id: string; name: string; description: string; skill: string; status: string }): MoveProgram {
  return {
    schema: IR_SCHEMA,
    id: spec.id,
    name: spec.name,
    description: spec.description,
    meta: { ring: 1, power: 0, elemType: '草', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          `hint(${JSON.stringify(spec.name)} + " 范围：你前方 " + (ring >= 4 ? 6 : 3) + "m 锥状范围内的所有目标（请选中范围内目标）。")`,
          'for (const t of targets) {',
          '  const opts = {}',
          '  if (ring >= 5) opts.dis = 1',
          `  if (!save(t, ${JSON.stringify(spec.skill)}, opts).ok) status(t, ${JSON.stringify(spec.status)}, ring >= 2 ? 8 : 5)`,
          '}'
        ].join('\n')
      }
    ]
  }
}

export const BATCH_07: MoveProgram[] = [
  // 生蛋
  {
    schema: IR_SCHEMA,
    id: 'official.sheng-dan',
    name: '生蛋',
    description:
      '1 环起 12m 内一个目标或自身获得治疗（80→140 威力）；3 环对自身治疗伤害修正 +0.5；2 / 5 / 6 环（保存/反应/冲撞 6m）等由提示处理。',
    meta: { ring: 1, power: 80, elemType: '一般', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'for (const t of targets) {',
          '  const isSelf = t.code === caster.code',
          '  heal(t, p, { power: true, modifier: ring >= 3 && isSelf ? 0.5 : 0 })',
          '}',
          'if (ring >= 2) hint("2 环起：可将蛋状组织保存（同一施术者最多 1 个，5 环 2 个，保存 10 回合），后续以 1 附赠动作投掷治疗。")',
          'if (ring >= 4) hint("4 环：已保存蛋且范围内有目标受伤后 HP<20% 时，可用 1 反应向其投掷保存的蛋立即治疗。")',
          'if (ring >= 6) hint("6 环：对他人投掷时若移动力足够，可消耗等量移动力朝其移动至多 6m 靠近（不招致借机）；路径上敌方目标敏捷豁免失败受 " + p + " 威力一般物理钝击伤害并倒地。")'
        ].join('\n')
      }
    ]
  },

  // 生长
  {
    schema: IR_SCHEMA,
    id: 'official.sheng-zhang',
    name: '生长',
    description:
      '1 环起（每短休 1 次：2 环 2 次、5 环 3 次）：自身物攻与特攻 +35（4 环 +45），强烈光照 ≥5 层时改为 +45（4 环 +55、6 环 +70）；3 环强光时可改获次级复原术或 110 威力治疗。',
    meta: { ring: 1, power: 0, elemType: '草', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [{ key: '三环光照增益', label: '3 环且强光 ≥5 层时：无 / 次级复原 / 治疗', type: 'string', default: '无' }],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const bright = (Number(env.get("强烈光照")) || 0) >= 5',
          'let bonusVal = ring >= 4 ? 45 : 35',
          'if (bright) bonusVal = ring >= 6 ? 70 : ring >= 4 ? 55 : 45',
          'attrMod(caster, "物攻", bonusVal)',
          'attrMod(caster, "特攻", bonusVal)',
          'if (ring >= 3 && bright) {',
          '  if (三环光照增益 === "次级复原") restore(caster, "次级")',
          '  else if (三环光照增益 === "治疗") heal(caster, 110, { power: true })',
          '}',
          'log(caster.name + " 物攻/特攻 +" + bonusVal + (bright ? "（强烈光照≥5 层）" : ""))',
          'if (ring >= 6) hint("6 环：强烈光照每超过 5 层且再多 5 层，可额外叠加 +20（不超过 +70；按手册描述存在歧义，请 DM 确认后手动追加）。")'
        ].join('\n')
      }
    ]
  },

  // 电光一闪
  {
    schema: IR_SCHEMA,
    id: 'official.dian-guang-yi-shan',
    name: '电光一闪',
    description:
      '1 环起不消耗移动力直线冲到 3m（2 环 4m、5 环 6m）内目标身旁并造成 80→140 威力一般物理钝击（不触发借机）；4 环起对其借机攻击获得优势至下回合（提示）；6 环「无羁」状态由提示处理。',
    meta: { ring: 1, power: 80, elemType: '一般', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'for (const t of targets) {',
          '  damage(t, p, { type: "一般", aspect: "钝击", upcastBonus: false })',
          '}',
          'if (ring >= 4) hint("4 环：对被本招式命中的目标，你的借机攻击获得优势，直到你的下回合开始（请手动记录）。")',
          'if (ring >= 6) hint("6 环：可消耗 PP 进入「无羁」状态至本回合结束：可不消耗资源移向范围内任意目标身旁（无伤害/追加效果），且可不耗 PP 仅用动作正常施放本招式。")'
        ].join('\n')
      }
    ]
  },

  // 电磁波
  {
    schema: IR_SCHEMA,
    id: 'official.dian-ci-bo',
    name: '电磁波',
    description:
      '1 环起（每短休 1 次，4 环 2 次）附赠动作 12m 内目标：体质豁免（4 环劣势）失败获 5 层麻痹（4 环 8 层），并使敏捷/体质豁免劣势至目标下下回合开始。',
    meta: { ring: 1, power: 0, elemType: '电', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '电磁波', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 敏捷: -1, 体质: -1 } }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const opts = {}',
          '  if (ring >= 4) opts.dis = 1',
          '  if (!save(t, "体质", opts).ok) {',
          '    status(t, "麻痹", ring >= 4 ? 8 : 5)',
          '    status(t, "电磁波", 2)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 白雾
  {
    schema: IR_SCHEMA,
    id: 'official.bai-wu',
    name: '白雾',
    description: '3 环专注至多 1 分钟：释放以当前位置为圆心半径 4m 的白雾区域（不随你移动）；区域内单位不会被非友方/环境降低能力变化等级（提示）；对外部视为重度遮蔽。',
    meta: { ring: 3, power: 0, elemType: '冰', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'zone.create({ name: "白雾", radius: 4, center: { x: caster.x, y: caster.y } })',
          'hint("白雾（半径 4m，不随你移动，持续专注）：区域内单位不会因非友方生物或环境降低能力变化等级（自身/友方招式仍可降低，如过热）；对外部观察者为重度遮蔽，内部视野正常。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  zone.remove("白雾", { owner: caster })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 百万吨重拳
  {
    schema: IR_SCHEMA,
    id: 'official.bai-wan-dun-zhong-quan',
    name: '百万吨重拳',
    description:
      '1 环起近战重拳（130→230 一般物理钝击，自带劣势）：2 环起对束缚/失能目标无劣势；3 / 4 环暴击掷骰 +5 / +10；5 环体质豁免失败昏迷 1 回合；6 环若目标受其他生物威胁则无劣势（参数）。',
    meta: { ring: 1, power: 130, elemType: '一般', psType: '物理', costPP: 30 },
    params: [{ key: '受他方威胁', label: '6 环：目标已被其他生物给予受威胁状态（不再自带劣势）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 130, 150, 180, 200, 220, 230][ring] ?? 130',
          'for (const t of targets) {',
          '  const opts = { type: "一般", aspect: "钝击", upcastBonus: false }',
          '  let dis = true',
          '  if (ring >= 2 && (t.hasStatus("束缚") || t.hasStatus("失能"))) dis = false',
          '  if (ring >= 6 && 受他方威胁) dis = false',
          '  if (dis) opts.dis = 1',
          '  if (ring >= 3) opts.critRollBonus = ring >= 4 ? 10 : 5',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 5 && r.hit && !save(t, "体质").ok) status(t, "昏迷", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 百万吨重踢
  {
    schema: IR_SCHEMA,
    id: 'official.bai-wan-dun-zhong-ti',
    name: '百万吨重踢',
    description:
      '3 环起飞踢（4m，5 环 6m 且不触发借机）：180→230 一般物理钝击，自带劣势；4 环力量豁免失败击退至多 3m；6 环目标未昏迷且体质豁免失败则昏迷 1 回合。',
    meta: { ring: 3, power: 180, elemType: '一般', psType: '物理', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 180, 200, 220, 230][ring] ?? 180',
          'hint("百万吨重踢：飞身踢向目标身旁（3–4 环该移动会触发借机攻击，5 环起不会）；攻击自带劣势。")',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "一般", aspect: "钝击", dis: 1, upcastBonus: false })',
          '  if (ring >= 4 && r.hit && !save(t, "力量").ok) push(t, 3)',
          '  if (ring >= 6 && r.hit && !t.hasStatus("昏迷") && !save(t, "体质").ok) status(t, "昏迷", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 睡觉
  {
    schema: IR_SCHEMA,
    id: 'official.shui-jiao',
    name: '睡觉',
    description:
      '2 环起进入主动睡眠 2 回合（3 环选 2–3 回合）：立即治疗 170→265 威力（按威力公式），睡眠期间每回合开始再治疗一次；4 环 HP ≤ 一半时治疗修正 +0.5；5 / 6 环掩护与范围打鼾等由提示处理。',
    meta: { ring: 2, power: 170, elemType: '超能力', psType: '特殊', costPP: 60 },
    params: [{ key: '睡眠回合', label: '3 环起：主动睡眠持续回合数（2–3）', type: 'number', default: 2 }],
    vars: [
      { key: '睡觉威力', label: '本次睡觉的治疗威力', scope: 'caster', initial: 170, lifetime: 'encounter' },
      { key: '睡觉半血加成', label: '4 环起：HP≤一半时治疗修正', scope: 'caster', initial: 0, lifetime: 'encounter' }
    ],
    target: { mode: 'self' },
    statuses: [
      { name: '主动睡眠', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 170, 205, 230, 250, 265][ring] ?? 170',
          'const turns = ring >= 3 ? Math.max(2, Math.min(3, Math.floor(Number(睡眠回合) || 2))) : 2',
          'vars.睡觉威力 = p',
          'vars.睡觉半血加成 = ring >= 4 ? 0.5 : 0',
          'heal(caster, p, { power: true, modifier: ring >= 4 && caster.hp <= caster.maxHP * 0.5 ? 0.5 : 0 })',
          'status(caster, "主动睡眠", turns)',
          'hint("主动睡眠：期间每回合开始（含结束回合）再次获得同威力治疗；睡眠期间不能行动（睡眠状态的常规限制）。")',
          'if (ring >= 5) hint("5 环：睡眠期间你对触及内友方视为一直施加掩护（掩护对抗自动失败，友方掩护需消耗 3m 移动力）。")',
          'if (ring >= 6) hint("6 环：睡眠期间触及范围内开始回合或首次进入的生物需体质豁免，失败获 10 层瞌睡；可用 1 附赠动作移动至多 1m。")'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'if (caster.hasStatus("主动睡眠")) {',
          '  const mod = Number(vars.睡觉半血加成) > 0 && caster.hp <= caster.maxHP * 0.5 ? 0.5 : 0',
          '  heal(caster, Number(vars.睡觉威力) || 170, { power: true, modifier: mod })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 瞪眼
  {
    schema: IR_SCHEMA,
    id: 'official.deng-yan',
    name: '瞪眼',
    description:
      '1 环起（每短休 1 次，4 环 2 次）12m 内能看见你的目标感知豁免失败物防 -45；2 环起 +5 层畏缩或恍惚（3 环 10 层）；4 环起 +震慑或恐慌 1 回合（由参数选择）。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [
      { key: '二三环异常', label: '2 / 3 环：畏缩 或 恍惚', type: 'string', default: '畏缩' },
      { key: '四环异常', label: '4 环：震慑 或 恐慌', type: 'string', default: '震慑' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (!save(t, "感知").ok) {',
          '    attrMod(t, "物防", -45)',
          '    if (ring >= 2) {',
          '      const st2 = 二三环异常 === "恍惚" ? "恍惚" : "畏缩"',
          '      status(t, st2, ring >= 3 ? 10 : 5)',
          '    }',
          '    if (ring >= 4) {',
          '      const st4 = 四环异常 === "恐慌" ? "恐慌" : "震慑"',
          '      status(t, st4, 1)',
          '    }',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环：因瞪眼陷入恐慌的敌人须在回合内执行疾走远离且不能做其他动作（含附赠动作与反应），请由 DM 手动处理。")'
        ].join('\n')
      }
    ]
  },

  // 瞬间失忆
  {
    schema: IR_SCHEMA,
    id: 'official.shun-jian-shi-yi',
    name: '瞬间失忆',
    description:
      '1 环起（每短休 1 次：2 环 2 次、4 环 3 次）附赠动作或反应：清除自身心智异常并免疫至下回合，特防 +45（3 / 5 环 +55 / +65）；期间无法行动/移动且中断其他专注；6 环可改专注 1 分钟并给 200 威力特殊伤害护盾（提示）。',
    meta: { ring: 1, power: 0, elemType: '超能力', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [{ key: '瞬间失忆特防', label: '本次瞬间失忆提供的特防修正', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'self' },
    statuses: [
      { name: '瞬间失忆', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const def = ring >= 5 ? 65 : ring >= 3 ? 55 : 45',
          'attrMod(caster, "特防", def)',
          'vars.瞬间失忆特防 = def',
          'const mental = ["迷离", "魅惑", "恍惚", "恐慌", "畏缩", "震慑", "困惑", "混乱"]',
          'for (const s of mental) removeStatus(caster, s)',
          'if (caster.concentrating) endConcentrate(caster)',
          'status(caster, "瞬间失忆", 1)',
          'hint("瞬间失忆：心智异常已清除并获得免疫至下回合开始；特防 +" + def + "；期间不能执行动作/附赠动作/反应、不能主动移动。4 环起可在受击前/后以反应施放。")',
          'if (ring >= 6) hint("6 环：可改为专注至多 1 分钟（下回合开始后），期间对心智异常 +2 抗性；附赠动作施放时获得 200 威力护盾（仅挡特殊伤害、不可合并）。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (!target.hasStatus("瞬间失忆")) hint("瞬间失忆：可用 1 反应主动施放本招式（清除自身心智异常并阻止本次攻击相关效果）。")'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "瞬间失忆") {',
          '  if (vars.瞬间失忆特防 > 0) attrMod(target, "特防", -vars.瞬间失忆特防)',
          '  vars.瞬间失忆特防 = 0',
          '}'
        ].join('\n')
      }
    ]
  },

  // 瞬间移动
  {
    schema: IR_SCHEMA,
    id: 'official.shun-jian-yi-dong',
    name: '瞬间移动',
    description:
      '1 环附赠动作专注至多 1 分钟（仪式）：专注结束（非受伤打断）时可传送至范围内空位或原地，距离基础 3m（3 环 6m / 4 环 12m / 6 环 30m）+ 每保持专注 1 回合 3m；2/3/4/5/6 环多目标与敌人传送由提示处理。',
    meta: { ring: 1, power: 0, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [],
    vars: [{ key: '传送专注回合', label: '已连续保持专注的回合数', scope: 'caster', initial: 0, lifetime: 'cast' }],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'vars.传送专注回合 = 0',
          'hint("瞬间移动：保持专注；结束专注时可传送至空位或原地。同一回合结束专注基础 3m（3 环 6m、4 环 12m、6 环 30m），每多保持 1 回合 +3m；因受伤打断专注不会传送；连续 10 回合后可传至熟悉地点。")',
          'if (ring >= 2) hint("2 环起：可带队友传送（自己+至多 2/3/5 人，依环位）或互换两名队友位置；传送他人额外消耗 1 动作 +1 附赠动作；3 环起可对敌人使用（魅力豁免）。")'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'if (caster.concentrating) vars.传送专注回合 = Number(vars.传送专注回合) + 1'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  const base = ring >= 6 ? 30 : ring >= 4 ? 12 : ring >= 3 ? 6 : 3',
          '  const dist = base + Number(vars.传送专注回合) * 3',
          '  if (ctx.reason === "broken") hint("瞬间移动：因受伤打断专注，不会触发传送。")',
          '  else hint("瞬间移动：可将目标传送至 " + dist + "m 内的未占据空间或原地（10 回合专注后可传至熟悉地点）。")',
          '  vars.传送专注回合 = 0',
          '}'
        ].join('\n')
      }
    ]
  },

  // 破坏光线
  {
    schema: IR_SCHEMA,
    id: 'official.po-huai-guang-xian',
    name: '破坏光线',
    description:
      '5 环起前方 3m 宽 20m 远（6 环 5m）力场特殊光束（200→215）：敏捷豁免失败受伤、成功修正 -2；护盾 2 倍消耗与强化降低 50 等由提示处理；用后自身失能 2 回合。',
    meta: { ring: 5, power: 200, elemType: '力场', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 215 : 200',
          'hint("破坏光线范围：前方 " + (ring >= 6 ? 5 : 3) + "m 宽 20m 远；请选中范围内所有目标；发射后摧毁路径上普通掩体/屏障/场地效果（失序场地除外，由 DM 判定）。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "力场", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.damage > 0) hint(t.name + " 受击：每 1 点伤害消耗其护盾 2 点（溢出伤害不转移）；并需魅力豁免，失败则一项高于 0 的能力强化向 0 变化 50（请手动结算）。")',
          '}',
          'status(caster, "失能", 2)',
          'hint("破坏光线后遗症：自身陷入 2 回合失能（无法驱散）。")',
          'if (ring >= 6) hint("6 环：目标所有可在攻击前生效的反应均需等到攻击后再生效。")'
        ].join('\n')
      }
    ]
  },

  // 神鸟猛击
  {
    schema: IR_SCHEMA,
    id: 'official.shen-niao-meng-ji',
    name: '神鸟猛击',
    description: '5 环（15 PP/环，costPPCustom）：动作专注至多 1 回合蓄力，12m 内变为明亮光照并目盲失败者；专注到下一回合可用同环位「神鸟猛击：攻击」。',
    meta: { ring: 5, power: 0, elemType: '飞行', psType: '特殊', costPP: 75 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'hint("神鸟猛击：专注蓄力（15 PP/环）：你周围 12m 光照变为明亮并清除低于本环位的黑暗效果；看到强光的敌人需体质豁免，失败陷入目盲（持续至强光消失或离开）。")',
          'hint("可以 1 附赠动作 + 至少 3m 移动力飞入高空（离地≥3m）；在敌人触及内升空会触发其借机攻击；高空不能主动移动。专注持续至你的下回合开始后，可用同环位「神鸟猛击：攻击」并结束专注。")',
          'remind("神鸟猛击：蓄力就绪", "下一回合可用同环位「神鸟猛击：攻击」并结束对本招式的专注。", { turns: 1, unit: "round" })',
          'if (ring >= 6) hint("6 环：目标对抗强光目盲的体质豁免具有劣势。")'
        ].join('\n')
      }
    ]
  },

  // 神鸟猛击：攻击
  {
    schema: IR_SCHEMA,
    id: 'official.shen-niao-meng-ji-gong-ji',
    name: '神鸟猛击：攻击',
    description: '5 环（6 环 170 威力）沿 3m 宽直线冲锋（18m，不招致借机）：路径目标敏捷豁免失败受 155 威力飞行物理钝击并震慑 1 回合，成功伤害修正 -2；6 环对目盲目标攻击优势且其豁免劣势。',
    meta: { ring: 5, power: 155, elemType: '飞行', psType: '物理', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 170 : 155',
          'hint("神鸟猛击：攻击范围：3m 宽直线 18m；冲锋不招致借机攻击（高空俯冲后冲锋移动力减半）；可冲散路径上雾气/粉尘/植物等地形效果（DM 判定）。")',
          'for (const t of targets) {',
          '  const blind = ring >= 6 && t.hasStatus("目盲")',
          '  const svOpts = {}',
          '  if (blind) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  const opts = { type: "飞行", aspect: "钝击", modifier: sv.ok ? -2 : 0, upcastBonus: false }',
          '  if (blind) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (!sv.ok && r.hit) status(t, "震慑", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 粉末弥漫（边界型主招式）
  {
    schema: IR_SCHEMA,
    id: 'official.fen-mo-mi-man',
    name: '粉末弥漫',
    description: '1 环（边界/索引入口）：向前方洒出同环位「毒粉 / 麻痹粉 / 催眠粉」任意一种；粉末瓶与武器涂层由 DM 记录（3 环可选 2 种，6 环 3 种或同种两次）。',
    meta: { ring: 1, power: 0, elemType: '草', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("粉末弥漫：请按所选粉末直接使用「粉末弥漫：毒粉 / 睡眠粉 / 麻痹粉」并按其环位结算（本条目用于记录混合/粉末瓶/涂层）。")',
          'hint("3 环可选 2 种、6 环选 3 种或同种两次；粉末瓶（1 小时工时、消耗一次招式 PP）可投掷或涂武器；6 环保存 72 小时。")'
        ].join('\n')
      }
    ]
  },

  makePowderMove({
    id: 'official.fen-mo-mi-man-du-fen',
    name: '粉末弥漫：毒粉',
    description: '1 环起前方 3m（4 环 6m）锥状毒粉：范围内目标体质豁免失败获得 5 层中毒（2 环 8 层、5 环豁免劣势）。',
    skill: '体质',
    status: '中毒'
  }),
  makePowderMove({
    id: 'official.fen-mo-mi-man-shui-mian-fen',
    name: '粉末弥漫：睡眠粉',
    description: '1 环起前方 3m（4 环 6m）锥状睡眠粉：范围内目标感知豁免失败获得 5 层瞌睡（2 环 8 层、5 环豁免劣势）。',
    skill: '感知',
    status: '瞌睡'
  }),
  makePowderMove({
    id: 'official.fen-mo-mi-man-ma-bi-fen',
    name: '粉末弥漫：麻痹粉',
    description: '1 环起前方 3m（4 环 6m）锥状麻痹粉：范围内目标体质豁免失败获得 5 层麻痹（2 环 8 层、5 环豁免劣势）。',
    skill: '体质',
    status: '麻痹'
  }),

  // 精神强念
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-qiang-nian',
    name: '精神强念',
    description:
      '1 环起 3m 内超能力特殊攻击（95→165）：2 环魅力豁免失败特防 -20；3 / 5 环再失败 2 / 3 层困惑；4 环受伤目标下回合前无法用反应；6 环第二次魅力豁免失败则两回合禁反应，且豁免 DC 随目标困惑/畏缩/恍惚层数、特防等级负值提升，混乱/失能/恐慌时自动失败。',
    meta: { ring: 1, power: 95, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '精神强念·禁反', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, reactionMdf: -1 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 95, 105, 130, 145, 155, 165][ring] ?? 95',
          'for (const t of targets) {',
          '  const dc = moveDC() + (ring >= 6 ? t.status("困惑") + t.status("畏缩") + t.status("恍惚") + Math.floor(Math.max(0, -levelOf(t, "特防")) / 5) : 0)',
          '  const autoFail = ring >= 6 && (t.hasStatus("混乱") || t.hasStatus("失能") || t.hasStatus("恐慌"))',
          '  const r = damage(t, p, { type: "超能力", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  const saved = autoFail ? false : save(t, "魅力", { dc }).ok',
          '  if (!saved) {',
          '    if (ring >= 2) attrMod(t, "特防", -20)',
          '    if (ring >= 3) status(t, "困惑", ring >= 5 ? 3 : 2)',
          '  }',
          '  if (ring >= 4 && ring < 6 && r.damage > 0) status(t, "精神强念·禁反", 1)',
          '  if (ring >= 6 && r.damage > 0) {',
          '    const saved2 = autoFail ? false : save(t, "魅力", { dc }).ok',
          '    if (!saved2) status(t, "精神强念·禁反", 2)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 精神波
  {
    schema: IR_SCHEMA,
    id: 'official.jing-shen-bo',
    name: '精神波',
    description: '0 环超能力远程戏法（12m）：造成 35 威力特殊伤害；智力豁免失败获得 1 层破防。',
    meta: { ring: 0, power: 35, elemType: '超能力', psType: '特殊', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const r = damage(t, 35, { type: "超能力" })',
          '  if (r.hit && !save(t, "智力").ok) status(t, "破防", 1)',
          '}'
        ].join('\n')
      }
    ]
  }
]
