/**
 * 批次 44（20 招）：铁蹄光线 / 铠农炮 / 银色旋风 / 锈蚀之刃 / 锈蚀之刃：普通攻击 / 镜面属性 /
 * 长嚎 / 闪焰冲锋 / 闪焰高歌 / 闪电强袭 / 闪电猛冲 / 闭关 / 防守平分 / 防线瓦解 /
 * 阳春风暴 / 阴燃诅咒 / 陀螺球 / 随机光 / 隐形岩 / 雪崩。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_44: MoveProgram[] = [
  // 铁蹄光线
  {
    schema: IR_SCHEMA,
    id: 'official.tie-ti-guang-xian',
    name: '铁蹄光线',
    description:
      '5 环 155→170（钢特殊钝击，自身前方 1m×12m 线，1 动作）：敏捷豁免失败受伤、成功 -2；自身受同威力无属性物理穿刺反伤（修正 -2）；所有受伤目标体质豁免失败震荡 1 回合；6 环可使目标全部豁免劣势（此时自身反伤修正变为 0）且体质豁免成功仍获 5 层共振。',
    meta: { ring: 5, power: 155, elemType: '钢', psType: '特殊', costPP: 150 },
    params: [
      { key: '六环劣势', label: '6 环：使目标对本招式的全部豁免具有劣势（自身反伤修正变为 0 而非 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 170 : 155',
          'const disAll = ring >= 6 && 六环劣势',
          'hint("铁蹄光线：自身前方 1m 宽 12m 长范围内的所有目标。")',
          'for (const t of targets) {',
          '  const svOpts = {}',
          '  if (disAll) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  const r = damage(t, p, { type: "钢", aspect: "钝击", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.damage > 0) {',
          '    const conOpts = {}',
          '    if (disAll) conOpts.dis = 1',
          '    if (!save(t, "体质", conOpts).ok) status(t, "震荡", 1)',
          '    else if (ring >= 6) status(t, "共振", 5)',
          '  }',
          '}',
          'damage(caster, p, { type: "无属性", aspect: "穿刺", modifier: disAll ? 0 : -2, noAttackRoll: true, upcastBonus: false })',
          'hint("铁蹄光线：你也受到同威力无属性物理穿刺反伤（修正 " + (disAll ? "0" : "-2") + "）。")'
        ].join('\n')
      }
    ]
  },

  // 铠农炮
  {
    schema: IR_SCHEMA,
    id: 'official.kai-nong-pao',
    name: '铠农炮',
    description:
      '2 环 135→215（火特殊，12m 受威胁，1 动作）：目标点 3m 内所有目标敏捷豁免失败受伤并 3 层灼伤（5 环 5 层），成功修正 -2；使用后自身物防、特防 -45（可叠加）；3 环可附赠动作专注蓄力（每回合距离 +2m、半径 +1m、伤害修正 +1，至多 3 回合，发射后才降双防）；4 环起不伤友方；6 环蓄力每回合再 +5 层灼伤并给予范围内友方同威力护盾（火，魅力，修正 -2）。',
    meta: { ring: 2, power: 135, elemType: '火', psType: '特殊', costPP: 60 },
    params: [
      { key: '蓄力回合', label: '3 环：已保持专注的回合数（0–3，每回合距离 +2m、半径 +1m、伤害修正 +1）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 135, 170, 190, 200, 215][ring] ?? 135',
          'const hold = ring >= 3 ? Math.min(3, Math.max(0, Math.floor(Number(蓄力回合) || 0))) : 0',
          'const fire = ring >= 5 ? 5 : 3',
          'hint("铠农炮：目标点 " + (3 + hold) + "m 半径内所有目标（距离 12m+" + (2 * hold) + "m，伤害修正 +" + hold + "）。")',
          'for (const t of targets) {',
          '  const friendly = t.code === caster.code || isAlly(caster, t)',
          '  if (ring >= 4 && friendly) {',
          '    if (ring >= 6) shield(t, p, { power: true, type: "火", mod: "魅力", modifier: -2 })',
          '    continue',
          '  }',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "火", modifier: (sv.ok ? -2 : 0) + hold, upcastBonus: false })',
          '  if (!sv.ok) status(t, "灼伤", fire + (ring >= 6 ? 5 * hold : 0))',
          '}',
          'attrMod(caster, "物防", -45)',
          'attrMod(caster, "特防", -45)',
          'hint("使用后自身物防、特防 -45（可叠加）。")',
          'if (ring >= 3) hint("3 环：可用 1 附赠动作与对应 PP 专注蓄力至多 1 分钟，每保持 1 回合距离 +2m、半径 +1m、伤害修正 +1（至多 3 回合）；专注期间不降双防，发射后才降；可用 1 动作不耗 PP 发射。")'
        ].join('\n')
      }
    ]
  },

  // 银色旋风
  {
    schema: IR_SCHEMA,
    id: 'official.yin-se-xuan-feng',
    name: '银色旋风',
    description:
      '1 环 50→110（虫特殊，自身 3m；2 环 6m 可指定中心、4 环 12m，1 动作）：攻击施法范围内除你外目标；DC 99 施法属性技术检定成功则物攻/物防/特攻/特防 +35 且移动力 +2m 1 分钟（每长休 1 次，6 环失败后 DC 累计 -20）；3 环敏捷豁免失败 2 层信息素（6 环 5 层）；5 环可起风 8 层 3 回合。',
    meta: { ring: 1, power: 50, elemType: '虫', psType: '特殊', costPP: 30 },
    params: [
      { key: '产生起风', label: '5 环：使用后产生 60m 范围指定方向 8 层起风（3 回合；你与友方不受射程减半与困难地形影响）', type: 'bool', default: false },
      { key: '重置DC', label: '6 环：本次检定成功时是否触发增益并重置 DC 至 99（不勾选则不触发也不重置）', type: 'bool', default: false }
    ],
    vars: [
      { key: '银色旋风DC', label: '当前长休内的技术检定 DC（初始 99，6 环失败可累计 -20）', scope: 'caster', initial: 99, lifetime: 'encounter' }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 80, 90, 100, 110][ring] ?? 50',
          'const rad = ring >= 4 ? 12 : ring >= 2 ? 6 : 3',
          'hint("银色旋风：施法点 " + rad + "m 范围内除你之外的所有目标（2 环起可指定中心点；中心不是自身时受受威胁影响；4 环起可选择任意目标不受影响）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  damage(t, p, { type: "虫", upcastBonus: false })',
          '  if (ring >= 3 && !save(t, "敏捷").ok) status(t, "信息素", ring >= 6 ? 5 : 2)',
          '}',
          'const dc = Number(vars.银色旋风DC) || 99',
          'const ck = check(caster, castStat, { dc: dc })',
          'if (ck.ok) {',
          '  if (ring < 6 || 重置DC) {',
          '    attrMod(caster, "物攻", 35)',
          '    attrMod(caster, "物防", 35)',
          '    attrMod(caster, "特攻", 35)',
          '    attrMod(caster, "特防", 35)',
          '    hint("银色旋风：技术检定成功（" + ck.total + " / DC " + dc + "）→ 物攻、物防、特攻、特防 +35，1 分钟内移动力 +2m（每长休只能获得一次）。")',
          '    if (ring >= 6) vars.银色旋风DC = 99',
          '  } else {',
          '    hint("银色旋风：技术检定成功但选择不触发增益（DC 不重置）。")',
          '  }',
          '} else {',
          '  if (ring >= 6) {',
          '    vars.银色旋风DC = Math.max(10, dc - 20)',
          '    hint("银色旋风 6 环：检定失败（" + ck.total + " / DC " + dc + "），直到下一次长休本次技术检定 DC -20 → 下次 DC " + vars.银色旋风DC + "。")',
          '  } else {',
          '    hint("银色旋风：技术检定失败（" + ck.total + " / DC " + dc + "），未获得增益（不消耗长休次数）。")',
          '  }',
          '}',
          'if (ring >= 5 && 产生起风) {',
          '  env.set("起风", 8)',
          '  remind("银色旋风起风", "60m 范围起风 8 层（指定方向，3 回合）；你与友方不受实体飞行物射程减半与困难地形影响。", { turns: 3, unit: "round" })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 锈蚀之刃
  {
    schema: IR_SCHEMA,
    id: 'official.xiu-shi-zhi-ren',
    name: '锈蚀之刃',
    description:
      '1 环 75→130（黯蚀物理挥砍，触及，1 动作）：攻击具有优势；2 环起预备时自动获得「锈蚀之刃：普通攻击」；3 环魅力豁免失败 3 层诅咒；5 环暴击时攻击掷骰额外 +5；6 环按目标诅咒层数每 10 层暴击阈值 -1（至多 -2）。',
    meta: { ring: 1, power: 75, elemType: '黯蚀', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 85, 100, 110, 120, 130][ring] ?? 75',
          'for (const t of targets) {',
          '  const opts = { type: "黯蚀", aspect: "挥砍", adv: 1, upcastBonus: false }',
          '  if (ring >= 5) opts.critRollBonus = 5',
          '  if (ring >= 6) {',
          '    const cu = Number(t.status("诅咒")) || 0',
          '    const ct = Math.min(2, Math.floor(cu / 10))',
          '    if (ct > 0) opts.critThreshold = 20 - ct',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && ring >= 3 && !save(t, "魅力").ok) status(t, "诅咒", 3)',
          '}',
          'if (ring >= 2) hint("2 环：预备本招式时自动获得相同环位的固有招式「锈蚀之刃：普通攻击」；解除预备自动移除。")'
        ].join('\n')
      }
    ]
  },

  // 锈蚀之刃：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.xiu-shi-zhi-ren-pu-tong-gong-ji',
    name: '锈蚀之刃：普通攻击',
    description: '2 环 110→175（黯蚀物理挥砍，触及，1 攻击动作）：视为近战徒手/近战武器普通攻击；4 环攻击带诅咒目标具有优势；5 环暴击掷骰 +5；6 环命中附加 1 层诅咒且按诅咒层数暴击阈值 -1（至多 -2）。',
    meta: { ring: 2, power: 110, elemType: '黯蚀', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  const opts = { type: "黯蚀", aspect: "挥砍", upcastBonus: false }',
          '  if (ring >= 4 && t.hasStatus("诅咒")) opts.adv = 1',
          '  if (ring >= 5) opts.critRollBonus = 5',
          '  if (ring >= 6) {',
          '    const cu = Number(t.status("诅咒")) || 0',
          '    const ct = Math.min(2, Math.floor(cu / 10))',
          '    if (ct > 0) opts.critThreshold = 20 - ct',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 6 && r.hit) status(t, "诅咒", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 镜面属性
  {
    schema: IR_SCHEMA,
    id: 'official.jing-mian-shu-xing',
    name: '镜面属性',
    description:
      '1 环（一般，12m，1 附赠动作，专注至多 1 分钟）：反射目标属性到你身上——受到攻击时属性克制修正只考虑目标属性带来的抗性与易伤；若该次攻击的属性修正 ≤ -1 则对该次专注豁免具有优势（受伤后判定）；可在自己回合或即将受击前以 1 反应提前结束。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "bonusAction", -1)',
          'concentrate(caster)',
          'hint("镜面属性：专注至多 1 分钟，反射 12m 内目标的属性到你身上。期间受到攻击时，属性克制带来的伤害修正只考虑目标属性带来的抗性与易伤（忽略其他来源的加值/减值）；若某次攻击的属性修正 ≤ -1，则该次专注豁免具有优势（受伤后判定）；可在自己回合或即将受击前用 1 反应提前结束专注。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) hint("镜面属性专注结束：属性反射效果消失。")'
        ].join('\n')
      }
    ]
  },

  // 长嚎
  {
    schema: IR_SCHEMA,
    id: 'official.chang-hao',
    name: '长嚎',
    description:
      '1 环（一般，自身，1 动作，每短休 1 次；2 环 2 次、4 环 3 次）：自身及 3m（5 环 6m）内听得见的友方物攻 +25（3 环 +35）；5 环 6m 内听得见的敌方感知豁免失败物攻 -25；6 环可选移除移动力下降并获 1 倍移动力 1 回合、或驱散一组负面状态、或使敌方额外恐慌 2 回合。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [
      { key: '六环效果', label: '6 环效果：不使用 / 移动力 / 驱散 / 恐慌（三选一）', type: 'string', default: '不使用' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const up = ring >= 3 ? 35 : 25',
          'const rad = ring >= 5 ? 6 : 3',
          'hint("长嚎：自身及 " + rad + "m 内听得见你的友方目标；5 环起 " + rad + "m 内听得见你的敌方目标需感知豁免。")',
          'for (const t of targets) {',
          '  const ally = t.code === caster.code || isAlly(caster, t)',
          '  if (ally) {',
          '    attrMod(t, "物攻", up)',
          '  } else if (ring >= 5) {',
          '    if (!save(t, "感知").ok) {',
          '      attrMod(t, "物攻", -25)',
          '      if (ring >= 6 && 六环效果 === "恐慌") hint("长嚎 6 环：" + t.name + " 对你在 2 回合内恐慌（每回合开始额外感知豁免）。")',
          '    }',
          '  }',
          '}',
          'if (ring >= 6) {',
          '  if (六环效果 === "移动力") hint("长嚎 6 环：你与友方移除所有移动力下降状态（不含寄生种子类附属效果），并各获得 1 倍移动力 1 回合。")',
          '  else if (六环效果 === "驱散") hint("长嚎 6 环：你与友方驱散睡眠/瞌睡、混乱/困惑、震慑/畏缩、恐慌/恍惚、魅惑/迷离与失能状态。")',
          '  else if (六环效果 === "恐慌") hint("长嚎 6 环：未通过感知豁免的敌方额外获得 2 回合对你的恐慌（须在豁免结果前决定）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 闪焰冲锋
  {
    schema: IR_SCHEMA,
    id: 'official.shan-yan-chong-feng',
    name: '闪焰冲锋',
    description:
      '4 环 145→165（火物理钝击，6m，1 动作）：消耗等量移动力向目标地点冲锋，撞到第一个目标后停下并攻击（不招致借机），体质豁免失败 3 层灼伤；命中则自身受同威力无属性物理钝击反伤（修正 -4）；5 环可继续冲锋撞击更多目标（敏捷豁免失败伤害修正 -2，反伤修正 -6，每目标一次）；6 环 0.5 倍移动力消耗、可无限跳跃、同一目标间隔 3m 可多次攻击。',
    meta: { ring: 4, power: 145, elemType: '火', psType: '物理', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 165 : ring >= 5 ? 155 : 145',
          'hint("闪焰冲锋：消耗等量移动力沿任意轨迹冲锋至多 6m（不招致借机）；列表第 1 个为主目标，第 2 个起为 5 环继续冲锋的后续目标，每个目标只能被攻击一次" + (ring >= 6 ? "（6 环间隔 ≥3m 可再次攻击同一目标，请重复列出）" : "") + "。")',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (i === 0) {',
          '    const r = damage(t, p, { type: "火", aspect: "钝击", ignoreMissPenalty: true, upcastBonus: false })',
          '    if (r.hit) {',
          '      if (!save(t, "体质").ok) status(t, "灼伤", 3)',
          '      damage(caster, p, { type: "无属性", aspect: "钝击", modifier: -4, noAttackRoll: true, upcastBonus: false })',
          '    }',
          '  } else if (ring >= 5) {',
          '    const r = damage(t, p, { type: "火", aspect: "钝击", modifier: -2, ignoreMissPenalty: true, upcastBonus: false })',
          '    if (r.hit) damage(caster, p, { type: "无属性", aspect: "钝击", modifier: -6, noAttackRoll: true, upcastBonus: false })',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：冲锋期间基础移动力消耗 0.5 倍，可无附赠跳跃且跳跃长度/高度不限（仍不得超出 6m 施法范围）；可间隔 3m 多次攻击同一目标。")'
        ].join('\n')
      }
    ]
  },

  // 闪焰高歌
  {
    schema: IR_SCHEMA,
    id: 'official.shan-yan-gao-ge',
    name: '闪焰高歌',
    description:
      '1 环 70→150（火特殊，自身前方 3m 锥形，1 动作）：敏捷豁免失败受伤、成功 -2；施法属性检定（DC 12+环位）成功特攻 +25；2 环可专注至多 10 回合（原地不可移动、敏捷豁免劣势、不能用 V/S 招式，可 1 动作不耗 PP 再施放，专注期间检定改为可叠加特攻 +10）；3 环 5m 且不受受威胁影响；4 环可不伤友方或改力场；6 环锥形 9m + 自身 2m 球体、专注 +20。',
    meta: { ring: 1, power: 70, elemType: '火', psType: '特殊', costPP: 30 },
    params: [
      { key: '保持专注', label: '2 环：使用后对第 2 环起的描述保持专注至多 10 回合', type: 'bool', default: false },
      { key: '不伤友方', label: '4 环：不对友方单位造成伤害与其他效果', type: 'bool', default: false },
      { key: '力场属性', label: '4 环：改为造成力场属性伤害（属性一致也变力场）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 115, 125, 140, 150][ring] ?? 70',
          'const type = ring >= 4 && 力场属性 ? "力场" : "火"',
          'const rad = ring >= 6 ? 9 : ring >= 3 ? 5 : 3',
          'hint("闪焰高歌：前方 " + rad + "m 锥形范围" + (ring >= 6 ? "及自身周围 2m 球体（不含自己，重叠只算一次）" : "") + "，属性 " + type + "。")',
          'for (const t of targets) {',
          '  const friendly = t.code === caster.code || isAlly(caster, t)',
          '  if (ring >= 4 && 不伤友方 && friendly) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: type, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '}',
          'const ck = check(caster, castStat, { dc: 12 + ring })',
          'if (ck.ok) {',
          '  const up = ring >= 6 && 保持专注 ? 20 : ring >= 2 && 保持专注 ? 10 : 25',
          '  attrMod(caster, "特攻", up)',
          '  hint("闪焰高歌：施法属性检定成功（" + ck.total + "）→ 特攻 +" + up + "。")',
          '} else {',
          '  hint("闪焰高歌：施法属性检定失败（" + ck.total + " / DC " + (12 + ring) + "），未获得特攻加成。")',
          '}',
          'if (ring >= 2 && 保持专注) {',
          '  concentrate(caster)',
          '  hint("闪焰高歌专注：至多 10 回合，原地沉醉歌唱不能移动、敏捷豁免劣势、不能使用含 V/S 的招式；一旦移动专注中断；可随时用 1 动作不耗 PP 再次施放；聚焦期间检定成功改为可叠加特攻 +" + (ring >= 6 ? "20" : "10") + "；5 环专注期间力量/感知/魅力/专注豁免优势且检定可用表演加值。")',
          '}',
          'if (ring >= 3) hint("3 环：锥形范围 5m 且不受受威胁影响。")'
        ].join('\n')
      }
    ]
  },

  // 闪电强袭
  {
    schema: IR_SCHEMA,
    id: 'official.shan-dian-qiang-xi',
    name: '闪电强袭',
    description:
      '3 环 155→200（电物理钝击，3m，5 环 5m，1 动作）：命中体质豁免失败 3 层麻痹（6 环 5 层），位移至目标旁（受重力系数影响，招致借机）；攻击原始掷骰 ≤4 则目标不受伤并自伤同威力（修正 -2，5 环目标改 -2，6 环可敏捷检定 DC 12+环位免自伤）；4 环目标敏捷失败倒地（体重大于目标则劣势）；5 环不受受威胁；6 环可附赠跳跃增强。',
    meta: { ring: 3, power: 155, elemType: '电', psType: '物理', costPP: 90 },
    params: [
      { key: '体重大于目标', label: '4 环：你的体重大于目标（目标对倒地敏捷豁免具有劣势）', type: 'bool', default: false },
      { key: '六环跳跃', label: '6 环：额外消耗 1 附赠动作（不耗 PP）跳跃，扩大施法距离并获得优势/修正 +1/目标豁免劣势', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 155, 175, 190, 200][ring] ?? 155',
          'const nat = rollAttackNatural()',
          'const low = nat <= 4',
          'if (low) {',
          '  hint("闪电强袭：攻击原始掷骰 " + nat + " ≤ 4。")',
          '  if (ring >= 5) {',
          '    for (const t of targets) damage(t, p, { type: "电", aspect: "钝击", modifier: -2, natural: nat, upcastBonus: false })',
          '  } else {',
          '    hint("闪电强袭：3/4 环时目标不受到伤害；5 环起改为伤害修正 -2。")',
          '  }',
          '  let selfHit = true',
          '  if (ring >= 6) {',
          '    const ck = check(caster, "敏捷", { dc: 12 + ring })',
          '    if (ck.ok) { selfHit = false; hint("6 环：敏捷检定成功（" + ck.total + "）→ 免受自身反伤。") }',
          '  }',
          '  if (selfHit) damage(caster, p, { type: "无属性", aspect: "钝击", modifier: -2, noAttackRoll: true, upcastBonus: false })',
          '} else {',
          '  for (const t of targets) {',
          '    const opts = { type: "电", aspect: "钝击", natural: nat, upcastBonus: false }',
          '    if (ring >= 6 && 六环跳跃) { opts.adv = 1; opts.modifier = 1 }',
          '    const r = damage(t, p, opts)',
          '    if (!r.hit) continue',
          '    const conOpts = {}',
          '    if (ring >= 6 && 六环跳跃) conOpts.dis = 1',
          '    if (!save(t, "体质", conOpts).ok) status(t, "麻痹", ring >= 6 ? 5 : 3)',
          '    if (ring >= 4) {',
          '      const svOpts = {}',
          '      if (ring >= 6 && 六环跳跃) svOpts.dis = 1',
          '      if (体重大于目标) svOpts.dis = 1',
          '      if (!save(t, "敏捷", svOpts).ok) status(t, "倒地", 1)',
          '    }',
          '  }',
          '}',
          'hint("闪电强袭：使用 1 动作不耗移动力地位移至目标身旁（该移动会触发自身周围敌人的借机攻击，受重力加速度系数影响）。")',
          'if (ring >= 6 && 六环跳跃) hint("6 环跳跃：施法距离增加等同于跳跃距离的长度（超过 5m 的部分仍需支付等量移动力）。")'
        ].join('\n')
      }
    ]
  },

  // 闪电猛冲
  {
    schema: IR_SCHEMA,
    id: 'official.shan-dian-meng-chong',
    name: '闪电猛冲',
    description:
      '2 环 90→140（电特殊钝击，3m，4 环 4m，6 环 6m，1 动作）：消耗等量移动力冲撞第一个目标（不招致借机），属性克制加成 >0 时伤害修正 +0.5；3 环可继续移动，不受受威胁；4 环产生 1.5m 爆炸（其他目标修正 -6）；5 环体质失败 5 层麻痹；6 环爆炸 3m 不伤友方、可用攻击动作。',
    meta: { ring: 2, power: 90, elemType: '电', psType: '特殊', costPP: 60 },
    params: [
      { key: '属性克制加成大于0', label: '本次攻击由属性克制带来的伤害修正加成 > 0（本招式伤害修正 +0.5）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'const mod = 属性克制加成大于0 ? 0.5 : 0',
          'if (targets.length > 0) {',
          '  const main = targets[0]',
          '  const r = damage(main, p, { type: "电", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (ring >= 5 && r.hit && !save(main, "体质").ok) status(main, "麻痹", 5)',
          '}',
          'if (ring >= 4 && targets.length > 1) {',
          '  const rad = ring >= 6 ? 3 : 1.5',
          '  hint("闪电猛冲 " + ring + " 环：目标周围 " + rad + "m 内除目标与你之外的其他目标（列表第 2 个起，伤害修正 -6）。")',
          '  for (let i = 1; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    if (ring >= 6 && (t.code === caster.code || isAlly(caster, t))) continue',
          '    const rb = damage(t, p, { type: "电", aspect: "钝击", modifier: -6 + mod, upcastBonus: false })',
          '    if (ring >= 5 && rb.hit && !save(t, "体质").ok) status(t, "麻痹", 5)',
          '  }',
          '}',
          'hint("闪电猛冲：消耗等量移动力冲撞至目标处并停止（不招致借机）；3 环起可继续移动并停止在路径终点，不受受威胁影响" + (ring >= 6 ? "；6 环起可用攻击动作施放" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 闭关
  {
    schema: IR_SCHEMA,
    id: 'official.bi-guan',
    name: '闭关',
    description:
      '1 环（钢，自身，1 动作，每短休 1 次；2 环 2 次、4 环 3 次）：自身物防 +45（3 环 +55、5 环 +65）；3 回合（3 环 5 回合）内可在即将受击时以 1 反应（不耗 PP）抵挡，该次攻击掷骰计算时回避 +3；6 环 5 回合内所有高等复原术负面状态抗性 +1。',
    meta: { ring: 1, power: 0, elemType: '钢', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const up = ring >= 5 ? 65 : ring >= 3 ? 55 : 45',
          'attrMod(caster, "物防", up)',
          'hint("闭关：" + caster.name + " 物防 +" + up + "；" + (ring >= 3 ? "5" : "3") + " 回合内可在即将受到攻击时用 1 反应（不耗 PP）以壳抵挡，使该次攻击掷骰计算时回避 +3（请手动处理）。" + (ring >= 6 ? "6 环：这 5 回合内所有高等复原术范围内的负面状态抗性 +1。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 防守平分
  {
    schema: IR_SCHEMA,
    id: 'official.fang-shou-ping-fen',
    name: '防守平分',
    description:
      '2 环（超能力，12m，1 动作）：选择物防或特防，将你与目标该项能力变化等级相加后平分（向下取整，再朝各自基准方向取 5 的倍数）；非自愿目标魅力豁免成功则平分失败；升环每环豁免 DC +1。',
    meta: { ring: 2, power: 0, elemType: '超能力', psType: '特殊', costPP: 60 },
    params: [
      { key: '能力', label: '选择物防或特防', type: 'string', default: '物防' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const stat = 能力 === "特防" ? "特防" : "物防"',
          'const a = levelOf(caster, stat)',
          'for (const t of targets) {',
          '  if (!save(t, "魅力", { dc: moveDC() + Math.max(0, ring - 2) }).ok) {',
          '    const b = levelOf(t, stat)',
          '    const avg = Math.floor((a + b) / 2)',
          '    const bc = levelBaseOf(caster, stat)',
          '    const bt = levelBaseOf(t, stat)',
          '    let vc = avg',
          '    let vt = avg',
          '    let g1 = 0',
          '    while (vc % 5 !== 0 && g1 < 10) { if (vc > bc) vc -= 1; else vc += 1; g1 += 1 }',
          '    let g2 = 0',
          '    while (vt % 5 !== 0 && g2 < 10) { if (vt > bt) vt -= 1; else vt += 1; g2 += 1 }',
          '    levelMod(caster, stat, vc - a)',
          '    levelMod(t, stat, vt - b)',
          '    hint("防守平分（" + stat + "）：你 " + a + " → " + vc + "，" + t.name + " " + b + " → " + vt + "。")',
          '  } else {',
          '    hint("防守平分：" + t.name + " 通过魅力豁免，平分失败。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 防线瓦解
  {
    schema: IR_SCHEMA,
    id: 'official.fang-xian-wa-jie',
    name: '防线瓦解',
    description: '5 环 180（力场特殊，12m 受威胁，1 动作）：感知豁免失败受伤并严重破防；成功伤害修正 -2 并获 10 层破防。',
    meta: { ring: 5, power: 180, elemType: '力场', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (!save(t, "感知").ok) {',
          '    damage(t, 180, { type: "力场", upcastBonus: false })',
          '    status(t, "严重破防", 1)',
          '  } else {',
          '    damage(t, 180, { type: "力场", modifier: -2, upcastBonus: false })',
          '    status(t, "破防", 10)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 阳春风暴
  {
    schema: IR_SCHEMA,
    id: 'official.yang-chun-feng-bao',
    name: '阳春风暴',
    description:
      '3 环（妖精，自身，1 动作，专注至多 1 分钟，每短休 1 次）：60m 内下雨 5 层、起风 8 层（6 环下雨 10 层），覆盖 30m 青草场地 5 层（6 环 10 层）；范围内所有生物（含你）感知与魅力豁免劣势（可指定若干目标改为优势）；失去专注消失；6 环专注期间每回合可 1 动作对 12m 内一点 5m 所有敌方造成 150 草特殊伤害（敏捷成功 -2）。',
    meta: { ring: 3, power: 0, elemType: '妖精', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [
      { key: '优势目标数', label: '风暴中被指定为感知/魅力豁免优势的目标数量（其余为劣势）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'env.set("下雨", ring >= 6 ? 10 : 5)',
          'env.set("起风", 8)',
          'const centerPt = { x: caster.x, y: caster.y }',
          'zone.create({ name: "青草场地", radius: 30, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'hint("阳春风暴：60m 内下雨 " + (ring >= 6 ? 10 : 5) + " 层、起风 8 层，覆盖 30m 青草场地 " + (ring >= 6 ? 10 : 5) + " 层；范围内所有生物（包括你）感知豁免与魅力豁免均获得劣势（可指定 " + (Number(优势目标数) || 0) + " 个目标改为优势）；失去专注时天气与场地消失。")',
          'if (ring >= 6) hint("6 环：专注期间每回合一次可用 1 动作（不耗 PP）对 12m 内一点周围 5m 所有敌方结算 150 威力草特殊伤害（敏捷豁免成功 -2）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) hint("阳春风暴专注结束：下雨、起风与青草场地消失（请手动移除）。")'
        ].join('\n')
      }
    ]
  },

  // 阴燃诅咒
  {
    schema: IR_SCHEMA,
    id: 'official.yin-ran-zu-zhou',
    name: '阴燃诅咒',
    description:
      '1 环（火，6m，1 动作，每短休 1 次；2 环 2 次、5 环 3 次）：力量豁免失败物攻 -35（3 环 -45、6 环 -70；6 环距离 12m）；豁免成功不消耗使用次数；4 环失败者本场战斗下一次攻击具有劣势。',
    meta: { ring: 1, power: 0, elemType: '火', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const drop = ring >= 6 ? 70 : ring >= 3 ? 45 : 35',
          'for (const t of targets) {',
          '  if (save(t, "力量").ok) {',
          '    hint("阴燃诅咒：" + t.name + " 通过力量豁免，本次使用次数不消耗。")',
          '    continue',
          '  }',
          '  attrMod(t, "物攻", -drop)',
          '  if (ring >= 4) nextAttackMod(t, { dis: 1, uses: 1 })',
          '  hint("阴燃诅咒：" + t.name + " 物攻 -" + drop + (ring >= 4 ? "，且本场战斗下一次攻击具有劣势（已注入下一次攻击修正）。" : "。"))',
          '}',
          'if (ring >= 6) hint("6 环：施法距离改为 12m。")'
        ].join('\n')
      }
    ]
  },

  // 陀螺球
  {
    schema: IR_SCHEMA,
    id: 'official.tuo-luo-qiu',
    name: '陀螺球',
    description:
      '1 环 70→140（钢物理钝击，3m，4 环 4m；1 动作 + 3m 移动力）：敏捷属性低于目标则伤害修正 +0.5；2 环可原地旋转攻击触及内所有目标（修正 -1）；3 环可专注旋转至多 1 分钟（移动不招致借机、力量豁免优势，其他目标回合开始或首次进入触及敏捷豁免失败受同环位伤害）；6 环单体攻击体质失败昏迷 1 回合、专注范围触及 +1.5m 且不伤友方。',
    meta: { ring: 1, power: 70, elemType: '钢', psType: '物理', costPP: 30 },
    params: [
      { key: '敏捷更低', label: '你的敏捷属性值小于目标（伤害修正 +0.5）', type: 'bool', default: false },
      { key: '原地旋转', label: '2 环：不移动，改为攻击触及内所有其他目标（修正 -1）', type: 'bool', default: false },
      { key: '保持专注', label: '3 环：攻击后对本招式保持专注至多 1 分钟（旋转状态）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '陀螺旋转', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 力量: 1 }, noOpportunity: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'let mod = 敏捷更低 ? 0.5 : 0',
          'if (ring >= 2 && 原地旋转) mod -= 1',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "钢", aspect: "钝击", modifier: mod, ignoreMissPenalty: ring >= 4, upcastBonus: false })',
          '  if (ring >= 6 && r.hit && targets.length === 1 && !t.hasStatus("昏迷")) {',
          '    if (!save(t, "体质").ok) status(t, "昏迷", 1)',
          '  }',
          '}',
          'if (ring >= 3 && 保持专注) {',
          '  concentrate(caster)',
          '  status(caster, "陀螺旋转", 10)',
          '  hint("陀螺球 3 环专注：保持旋转（移动不招致借机攻击、力量豁免优势，移动力消耗增加 1 倍，不能用大部分招式/跳跃/投掷/道具）；其他目标回合开始或每回合首次进入你触及范围时敏捷豁免，失败受 " + p + " 威力钢物理钝击并停止移动，成功修正 -2；可随时无消耗解除专注，陷入束缚则中断。")',
          '}',
          'if (ring >= 5) hint("5 环：专注期间移动力消耗不再额外相加。")',
          'if (ring >= 6) hint("6 环：专注期间伤害范围为你的触及范围 +1.5m 且不再伤害友方。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && target.hasStatus("陀螺旋转")) {',
          '  removeStatus(target, "陀螺旋转")',
          '  hint("陀螺球专注结束：旋转停止。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 随机光
  {
    schema: IR_SCHEMA,
    id: 'official.sui-ji-guang',
    name: '随机光',
    description:
      '1 环 70→140（龙特殊，12m 受威胁，1 动作）：掷修正骰 d20，伤害修正 =（骰值 -10）/10；2 环感知失败 2 层畏缩；4 环修正骰 20 时改为 +2；5 环每 4 点修正骰再 +1 层畏缩；6 环按目标畏缩每 10 层攻击与修正骰大成功阈值 -1，修正骰 <10 则下次修正骰优势且保底。',
    meta: { ring: 1, power: 70, elemType: '龙', psType: '特殊', costPP: 30 },
    params: [
      { key: '修正骰', label: '本次掷出的修正骰 d20 点数（1–20）', type: 'number', default: 10 },
      { key: '属性', label: '可选：改用以你 ≥30 属性一致加成的其他属性（须同时用于伤害属性与一致加成）', type: 'string', default: '龙' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const roll = Math.max(1, Math.min(20, Math.floor(Number(修正骰) || 10)))',
          'const mod = ring >= 4 && roll >= 20 ? 2 : (roll - 10) / 10',
          'const type = 属性 && 属性 !== "龙" ? 属性 : "龙"',
          'for (const t of targets) {',
          '  const opts = { type: type, modifier: mod, upcastBonus: false }',
          '  if (ring >= 6) {',
          '    const wi = Number(t.status("畏缩")) || 0',
          '    const ct = Math.floor(wi / 10)',
          '    if (ct > 0) opts.critThreshold = 20 - ct',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (r.damage > 0 && ring >= 2 && !save(t, "感知").ok) {',
          '    status(t, "畏缩", 2 + (ring >= 5 ? Math.floor(roll / 4) : 0))',
          '  }',
          '}',
          'hint("随机光：修正骰 " + roll + " → 伤害修正 " + (mod >= 0 ? "+" : "") + Math.round(mod * 10) / 10 + "，属性 " + type + "。")',
          'if (ring >= 6 && roll < 10) hint("随机光 6 环：修正骰 " + roll + " < 10 → 直到你下下回合开始，下一次本招式修正骰具有优势且结果至少为 " + (10 + (roll === 10 ? 1 : 10 - roll)) + "。")',
          'if (ring >= 3) hint("3 环：若攻击具有优势或劣势，可将任意层优劣势转移至修正骰（请手动改填修正骰）。")'
        ].join('\n')
      }
    ]
  },

  // 隐形岩
  {
    schema: IR_SCHEMA,
    id: 'official.yin-xing-yan',
    name: '隐形岩',
    description:
      '1 环（岩石，6m，1 动作）：布置 1m 见方隐形岩区域（普通场地，敌方不可见）；未发现时首个进入目标受 100 威力（3 环 200）岩石物理穿刺状态伤害并获 5 层干燥后显形；显形后困难地形，回合开始或首次进入敏捷豁免失败受 50 威力穿刺伤害并 2 层干燥；最多 5 片；5 环未发现受击后感知豁免失败则回合结束。',
    meta: { ring: 1, power: 100, elemType: '岩石', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: caster.x, y: caster.y }',
          'zone.create({ name: "隐形岩", radius: 1, center: centerPt, maxPerOwner: 5 })',
          'hint("隐形岩：1m×1m×1m 区域（敌方不可见，需对抗你的施法属性技术检定才能发现，每个目标对每片只能检定一次；放在敌人占据空间则隐形判定默认失败）；未发现时首个进入目标受 " + (ring >= 3 ? 200 : 100) + " 威力岩石物理穿刺状态伤害并获 5 层干燥，随后显形；显形后困难地形，回合开始或首次进入敏捷豁免失败受 50 威力岩石物理穿刺状态伤害并获 2 层干燥；最多同时 5 片。")',
          'if (ring >= 5) hint("5 环：未发现时受击目标若感知豁免失败则其回合立即结束（冲刺中被原地打断）。")'
        ].join('\n')
      }
    ]
  },

  // 雪崩
  {
    schema: IR_SCHEMA,
    id: 'official.xue-beng',
    name: '雪崩',
    description:
      '2 环 90→150（冰物理钝击，12m 受威胁，1 动作）：布置「雪崩预警区」与「雪崩袭击区」（各 3m，5 环 5m，敌方不可见，最多 1 分钟且生效一次后消失）；预警区目标受击则袭击区雪崩：敏捷豁免失败受伤害，成功 -2（触发攻击者在袭击区内则劣势且 +1）；3 环给予预警区友方同威力护盾（冰，魅力，修正 -4，6 环 -2）；4 环失败倒地；6 环目标获 2 层寒冷、袭击区变困难地形。',
    meta: { ring: 2, power: 90, elemType: '冰', psType: '物理', costPP: 60 },
    params: [
      { key: '触发雪崩', label: '预警区目标已被攻击触发：对列表中袭击区内目标结算雪崩（取消勾选则仅布置区域）', type: 'bool', default: true }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'const rad = ring >= 5 ? 5 : 3',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: caster.x, y: caster.y }',
          'zone.create({ name: "雪崩袭击区", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'hint("雪崩：布置「雪崩预警区」与「雪崩袭击区」（半径 " + rad + "m，敌方不可见，最多 1 分钟且生效一次后消失）；预警区内任意目标受到攻击时触发袭击区雪崩。")',
          'if (触发雪崩) {',
          '  for (const t of targets) {',
          '    const sv = save(t, "敏捷")',
          '    const r = damage(t, p, { type: "冰", aspect: "钝击", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '    if (ring >= 4 && !sv.ok) status(t, "倒地", 1)',
          '    if (ring >= 6) status(t, "寒冷", 2)',
          '  }',
          '}',
          'if (ring >= 3) {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || isAlly(caster, t)) shield(t, p, { power: true, type: "冰", mod: "魅力", modifier: ring >= 6 ? -2 : -4 })',
          '  }',
          '  hint("3 环：给予预警区内友方 " + p + " 威力护盾（冰，魅力，修正 " + (ring >= 6 ? "-2" : "-4") + "）。")',
          '}',
          'if (ring >= 6) hint("6 环：受雪崩伤害的目标获得 2 层寒冷；袭击区被积雪掩埋视为困难地形（至手动解除或重设）。")'
        ].join('\n')
      }
    ]
  }
]
