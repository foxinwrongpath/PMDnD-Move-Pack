/**
 * batch-12：第二世代收尾 17 招 + 第七世代前 3 招（共 20 招）。
 * 含状态/专注（迟缓诅咒 / 逆鳞 / 镜面反射 / 黑色目光 / 骨棒召唤 / 高速旋转 / 预知未来）、
 * 多段（骨棒乱打）、多环攻击（金属爪 / 钢翼 / 铁尾 / 音速拳 / 龙卷风 / 龙息 / 修长之角 / 光子喷涌 / DD 金勾臂）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_12: MoveProgram[] = [
  // 迟缓诅咒
  {
    schema: IR_SCHEMA,
    id: 'official.chi-huan-zu-zhou',
    name: '迟缓诅咒',
    description:
      '3 环（每短休 1 次）：若不具有幽灵/黯蚀属性，获得物攻与物防 +45 但 1 分钟内移动力 -2m；若具有其一，对自己造成 100 威力无属性特殊伤害，并使 12m 内目标魅力豁免失败陷入「迟缓诅咒」10 回合（每回合开始受 85 威力幽灵/黯蚀特殊伤害、移动力 -2m、敏捷豁免劣势；可被高等复原术/移除诅咒解除，施咒者死亡立即解除）。',
    meta: { ring: 3, power: 100, elemType: '无属性', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [{ key: '诅咒属性', label: '迟缓诅咒的伤害属性（幽灵 / 黯蚀）', type: 'string', default: '幽灵' }],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '迟缓诅咒·自降', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 },
      {
        name: '迟缓诅咒·幽灵',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        movMdf: -2,
        abilitySaveMdf: { 敏捷: -1 },
        damageOnTurn: { power: 85, elemType: '幽灵' }
      },
      {
        name: '迟缓诅咒·黯蚀',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        movMdf: -2,
        abilitySaveMdf: { 敏捷: -1 },
        damageOnTurn: { power: 85, elemType: '黯蚀' }
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const hasGhost = caster.types.indexOf("幽灵") >= 0 || caster.types.indexOf("黯蚀") >= 0',
          'if (!hasGhost) {',
          '  attrMod(caster, "物攻", 45)',
          '  attrMod(caster, "物防", 45)',
          '  status(caster, "迟缓诅咒·自降", 10)',
          '  hint("迟缓诅咒：你不具有幽灵或黯蚀属性，获得物攻 +45、物防 +45，但接下来 1 分钟（10 回合）移动力下降 2m。")',
          '} else {',
          '  damage(caster, 100, { type: "无属性", upcastBonus: false })',
          '  const st = 诅咒属性 === "黯蚀" ? "迟缓诅咒·黯蚀" : "迟缓诅咒·幽灵"',
          '  for (const t of targets) {',
          '    if (!save(t, "魅力").ok) status(t, st, 10)',
          '  }',
          '  hint("迟缓诅咒：先对自己造成 100 威力无属性特殊伤害，再对 12m（受威胁）内目标施咒（魅力豁免失败陷入 10 回合「迟缓诅咒」）：每回合开始受 85 威力" + (诅咒属性 === "黯蚀" ? "黯蚀" : "幽灵") + "属性特殊伤害（已由状态自动结算）、移动力 -2m、敏捷豁免劣势；可被高等复原术/移除诅咒解除；施咒者死亡则立即解除。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 迷人
  {
    schema: IR_SCHEMA,
    id: 'official.mi-ren',
    name: '迷人',
    description:
      '1 环（专注至多 1 分钟，6m）：感知豁免失败则魅惑至法术终止或你/同伴对其做出伤害行为（结束会察觉曾被魅惑）；性别性向相同则豁免劣势、否则优势；正在战斗则 +1 优势；升环每翻一倍多指定一个目标（彼此距离 ≤6m）。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [
      { key: '性别性向相同', label: '你的性别与该生物的性取向相同（是则感知豁免劣势，否则优势）', type: 'bool', default: false },
      { key: '正与目标战斗', label: '你或同伴正在与该生物战斗（其豁免获得 +1 优势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'const svOpts = {}',
          'if (性别性向相同) svOpts.dis = 1',
          'else svOpts.adv = 1',
          'if (正与目标战斗) svOpts.adv = (Number(svOpts.adv) || 0) + 1',
          'for (const t of targets) {',
          '  if (!save(t, "感知", svOpts).ok) status(t, "魅惑", 10)',
          '}',
          'hint("迷人：专注至多 1 分钟；施法距离 6m；升环每翻一倍可多指定一个目标（各目标间距离不能超过 6m）；若你或同伴对其做出伤害行为，魅惑提前解除；法术终止后该生物会发觉曾被你魅惑过（反应由 DM 决定）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  for (const c of allCreatures()) {',
          '    removeStatusBySource(c, { caster: caster.code, move: moveName })',
          '  }',
          '  hint("迷人专注结束：受影响目标解除魅惑，并察觉自己曾被魅惑。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 逆鳞
  {
    schema: IR_SCHEMA,
    id: 'official.ni-lin',
    name: '逆鳞',
    description:
      '4 环附赠动作（触及）：进入「逆鳞」状态 3 回合，期间获得 1 个额外攻击动作（仅可用于逆鳞：攻击），无法使用其他招式/道具/法术或专注；状态结束时陷入混乱 3 回合；可永久/临时升环至 6 环以使用更高环位的逆鳞：攻击。',
    meta: { ring: 4, power: 0, elemType: '龙', psType: '特殊', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '逆鳞', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'endConcentrate(caster)',
          'status(caster, "逆鳞", 3)',
          'resource(caster, "attackAction", 1)',
          'hint("逆鳞：进入状态 3 回合；期间获得额外攻击动作（仅可用于「逆鳞：攻击」），无法使用常规普通攻击、道具、大部分职业技能及任何其他招式/法术，也无法进行法术专注；状态结束时进入混乱 3 回合。可升环至 6 环以使用更高环位的逆鳞：攻击。")'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'if (caster.hasStatus("逆鳞")) resource(caster, "attackAction", 1)'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "逆鳞") {',
          '  status(caster, "混乱", 3)',
          '  hint("逆鳞状态结束：进入混乱状态 3 回合。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 逆鳞：攻击
  {
    schema: IR_SCHEMA,
    id: 'official.ni-lin-gong-ji',
    name: '逆鳞：攻击',
    description:
      '4 环攻击动作（触及，每环 0 PP）：一次近战徒手普通攻击，115 威力龙物理钝击，每升一环威力 +15；可用于借机攻击；不能临时升环直接施放，只能通过临时升环逆鳞使用更高环位。',
    meta: { ring: 4, power: 115, elemType: '龙', psType: '物理', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 115 + Math.max(0, ring - 4) * 15',
          'hint("逆鳞：攻击：每环 0 PP；视为普通攻击但可获得属性一致加成；性相可随你的武器或肢体变化（默认钝击）；可用于借机攻击且不受环位限制；不能临时升环直接施放，只能通过临时升环「逆鳞」使用更高环位版本。")',
          'for (const t of targets) {',
          '  damage(t, p, { type: "龙", aspect: "钝击", upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 金属爪
  {
    schema: IR_SCHEMA,
    id: 'official.jin-shu-zhua',
    name: '金属爪',
    description:
      '1 环 100→175 钢物理挥砍（触及，6 环 3m）：2 环起施放后可进行 DC=12+环位 的力量检定，成功物攻 +35（每短休仅首次成功生效，失败不消耗次数）；3 环起可用攻击动作；4 环起目标敏捷豁免失败物防 -20（6 环若已有物防弱化可改为 -10 可叠加）；5 环起目标体质豁免失败 3 层流血（上限 5 层）。',
    meta: { ring: 1, power: 100, elemType: '钢', psType: '物理', costPP: 30 },
    params: [
      { key: '力量检定', label: '2 环起：施放后尝试 DC = 12 + 环位 的力量检定，成功物攻 +35（每短休仅首次成功生效）', type: 'bool', default: true },
      { key: '已有物防弱化', label: '6 环：目标已拥有物防能力弱化（可改为获得可叠加的物防 -10 而非 -20）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "钢", aspect: "挥砍", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 4 && !save(t, "敏捷").ok) {',
          '    if (ring >= 6 && 已有物防弱化) attrMod(t, "物防", -10)',
          '    else attrMod(t, "物防", -20)',
          '  }',
          '  if (ring >= 5 && !save(t, "体质").ok) {',
          '    const cur = t.status("流血")',
          '    const add = Math.min(3, Math.max(0, 5 - cur))',
          '    if (add > 0) status(t, "流血", add)',
          '  }',
          '}',
          'if (ring >= 2 && 力量检定) {',
          '  if (check(caster, "力量", { dc: 12 + ring }).ok) {',
          '    attrMod(caster, "物攻", 35)',
          '    hint("金属爪：力量检定成功（DC " + (12 + ring) + "），获得物攻 +35（每短休仅首次成功生效）。")',
          '  } else {',
          '    hint("金属爪：力量检定失败（DC " + (12 + ring) + "），不消耗每短休触发次数。")',
          '  }',
          '}',
          'if (ring >= 3) hint("金属爪 3 环起可用攻击动作施放；6 环起施法距离改为 3m。" + (ring >= 6 && 已有物防弱化 ? "已按 6 环改为使物防 -10（可叠加）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 钢翼
  {
    schema: IR_SCHEMA,
    id: 'official.gang-yi',
    name: '钢翼',
    description:
      '1 环 100→175 钢物理钝击（触及）：2 环起施放后 DC=12+环位 力量检定成功物防 +35（每短休仅首次成功）；3 环起目标体质豁免失败 3 层共振（6 环 5 层）；4 环起可改用物防作为攻击属性；5 环起可用于借机攻击；6 环视为无消耗使用 1 环护盾术。',
    meta: { ring: 1, power: 100, elemType: '钢', psType: '物理', costPP: 30 },
    params: [
      { key: '力量检定', label: '2 环起：施放后尝试 DC = 12 + 环位 的力量检定，成功物防 +35（每短休仅首次成功生效）', type: 'bool', default: true },
      { key: '使用物防', label: '4 环起：改为使用物防作为攻击属性造成伤害', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const opts = { type: "钢", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 4 && 使用物防) opts.attack = "物防"',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 3 && !save(t, "体质").ok) status(t, "共振", ring >= 6 ? 5 : 3)',
          '}',
          'if (ring >= 2 && 力量检定) {',
          '  if (check(caster, "力量", { dc: 12 + ring }).ok) {',
          '    attrMod(caster, "物防", 35)',
          '    hint("钢翼：力量检定成功（DC " + (12 + ring) + "），获得物防 +35（每短休仅首次成功生效）。")',
          '  } else {',
          '    hint("钢翼：力量检定失败（DC " + (12 + ring) + "），不消耗每短休触发次数。")',
          '  }',
          '}',
          'if (ring >= 5) hint("钢翼 5 环起：你的借机攻击可以使用本招式进行，即使其环位大于 1 环。")',
          'if (ring >= 6) hint("钢翼 6 环：使用后视为无消耗地对自己使用了 1 环护盾术（本工具未自动添加，请手动施放护盾术或添加对应护盾）。")'
        ].join('\n')
      }
    ]
  },

  // 铁尾
  {
    schema: IR_SCHEMA,
    id: 'official.tie-wei',
    name: '铁尾',
    description:
      '1 环 100→175 钢物理挥砍（触及）：2 环起力量豁免失败物攻 -20（4 环 -30）；5 环起额外体质豁免失败 5 层共振；6 环可选择攻击触及内所有生物（本次伤害修正 -1）；3 环起预备时可用 1 反应与 60 PP 格挡近战/投射物/光束攻击，使本次伤害修正 -1（提示处理）。',
    meta: { ring: 1, power: 100, elemType: '钢', psType: '物理', costPP: 30 },
    params: [{ key: '全体攻击', label: '6 环：攻击触及范围内所有生物（本次攻击伤害修正 -1）', type: 'bool', default: false }],
    vars: [{ key: '铁尾可反应', label: '已满足 3 环反应格挡条件（1=是）', scope: 'caster', initial: 0, lifetime: 'encounter' }],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'vars.铁尾可反应 = ring >= 3 ? 1 : 0',
          'if (ring >= 6 && 全体攻击) hint("铁尾 6 环：你选择攻击触及范围内的所有生物，本次攻击伤害修正 -1。")',
          'for (const t of targets) {',
          '  const opts = { type: "钢", aspect: "挥砍", upcastBonus: false }',
          '  if (ring >= 6 && 全体攻击) opts.modifier = -1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !save(t, "力量").ok) attrMod(t, "物攻", ring >= 4 ? -30 : -20)',
          '  if (ring >= 5 && !save(t, "体质").ok) status(t, "共振", 5)',
          '}'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (target.code === caster.code && Number(vars.铁尾可反应) === 1) {',
          '  hint("铁尾（3 环预备反应）：若本次攻击为近战或远程投射物/光束等可被盾牌防御的攻击（非脚下/直接伤害类，由 DM 判断），你可使用 1 反应与 60 PP 甩尾格挡，使本次伤害修正 -1（请手动扣除 PP 并确认是否采用）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 镜面反射
  {
    schema: IR_SCHEMA,
    id: 'official.jing-mian-fan-she',
    name: '镜面反射',
    description:
      '3 环反应（即将受到特殊伤害时）：进入「镜面反射」状态至多至下回合开始（6 环至下回合结束）；期间记录每次受到的特殊伤害；状态结束时对 12m 内目标造成无属性特殊伤害（威力 = 记录总伤害 / 最大 HP 的 0.25%）；失能则移除且不反击；6 环若目标期间攻击过你则反击修正 +1、无视命中减值，并可选用记录的属性/性相。',
    meta: { ring: 3, power: 0, elemType: '无属性', psType: '特殊', costPP: 90 },
    params: [{ key: '反击属性', label: '6 环：反击可选用记录过的伤害属性（默认 无属性）', type: 'string', default: '无属性' }],
    vars: [
      { key: '镜面伤害', label: '镜面反射期间记录的特殊伤害总量', scope: 'caster', initial: 0, lifetime: 'encounter' },
      { key: '镜面目标', label: '攻击过你的目标代码', scope: 'caster', initial: '', lifetime: 'encounter' },
      { key: '镜面被击', label: '期间是否被攻击过', scope: 'caster', initial: false, lifetime: 'encounter' },
      { key: '镜面环位', label: '施放镜面反射的环位', scope: 'caster', initial: 3, lifetime: 'encounter' }
    ],
    target: { mode: 'self' },
    statuses: [
      { name: '镜面反射', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'vars.镜面伤害 = 0',
          'vars.镜面目标 = ""',
          'vars.镜面被击 = false',
          'vars.镜面环位 = ring',
          'status(caster, "镜面反射", ring >= 6 ? 2 : 1)',
          'hint("镜面反射：受到特殊伤害时可用 1 反应进入状态（至多至下回合开始，6 环至下回合结束）；期间记录每次受到的特殊伤害；状态主动或被动结束时立即对 12m（4 环起不受受威胁）内目标造成无属性特殊伤害（威力 = 记录总伤害 ÷ 最大 HP × 400；请把反击对象放在目标列表第一位或保持在列表中）。若期间陷入失能则状态移除且不触发反击。")'
        ].join('\n')
      },
      {
        on: 'onDamageIncoming',
        code: [
          'if (target.code === caster.code && target.hasStatus("镜面反射") && !ctx.isStatusDamage && ctx.damageDef === "特防" && amount > 0) {',
          '  addVar(caster, "镜面伤害", amount)',
          '  if (attacker && attacker.code) {',
          '    setVar(caster, "镜面目标", attacker.code)',
          '    setVar(caster, "镜面被击", true)',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "镜面反射") {',
          '  const total = Number(vars.镜面伤害) || 0',
          '  const r0 = Number(vars.镜面环位) || 3',
          '  const power = Math.floor(total * 400 / Math.max(1, target.maxHP))',
          '  if (target.hasStatus("失能")) {',
          '    vars.镜面伤害 = 0',
          '    vars.镜面目标 = ""',
          '    vars.镜面被击 = false',
          '    hint("镜面反射因失能解除：不触发反击。")',
          '  } else if (power > 0) {',
          '    const foe = getCreature(vars.镜面目标)',
          '    if (foe) {',
          '      const opts = { type: 反击属性, upcastBonus: false }',
          '      if (r0 >= 6 && vars.镜面被击) {',
          '        opts.modifier = 1',
          '        opts.ignoreMissPenalty = true',
          '      }',
          '      damage(foe, power, opts)',
          '      hint("镜面反射反击：对 " + foe.name + " 造成 " + power + " 威力" + 反击属性 + "特殊伤害（记录伤害 " + total + " ÷ 最大 HP " + target.maxHP + " × 400）；6 环若其期间攻击过你则修正 +1 且无视命中减值；请核对属性/性相选择与超能力 STAB。")',
          '    } else {',
          '      hint("镜面反射反击：威力 " + power + "（记录伤害 " + total + "），请手动指定 12m 内目标结算。")',
          '    }',
          '  }',
          '  vars.镜面伤害 = 0',
          '  vars.镜面目标 = ""',
          '  vars.镜面被击 = false',
          '}'
        ].join('\n')
      }
    ]
  },

  // 震级
  {
    schema: IR_SCHEMA,
    id: 'official.zhen-ji',
    name: '震级',
    description:
      '2 环（自身 12m 地面除你外所有敌人）：掷 d6，对 70 威力地面物理钝击伤害获得修正 +（d6 - 4）；不受受威胁影响；青草场地目标修正 -2；地下目标（挖洞）修正 +2。',
    meta: { ring: 2, power: 70, elemType: '地面', psType: '物理', costPP: 60 },
    params: [{ key: '目标在地下', label: '目标处于地下（如正在使用挖洞）：伤害修正 +2', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const roll = randInt(1, 6)',
          'const baseMod = roll - 4',
          'const grass = Number(env.get("青草场地")) > 0 || Number(env.get("草地")) > 0',
          'hint("震级：攻击 12m 范围内地面上除你之外的所有敌方目标（请选中目标）；d6 掷出 " + roll + "，基础伤害修正 " + (baseMod >= 0 ? "+" : "") + baseMod + (grass ? "；青草场地修正再 -2" : "") + (目标在地下 ? "；目标在地下修正再 +2" : "") + "；本招式不受受威胁状态影响（已忽略命中减值）。")',
          'for (const t of targets) {',
          '  let mod = baseMod',
          '  if (grass) mod -= 2',
          '  if (目标在地下) mod += 2',
          '  damage(t, 70, { type: "地面", aspect: "钝击", modifier: mod, ignoreMissPenalty: true, upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 音速拳
  {
    schema: IR_SCHEMA,
    id: 'official.yin-su-quan',
    name: '音速拳',
    description:
      '1 环 80→140 格斗物理钝击：基础 2m 锥状（3 环 3m、5 环 4m）；2 环起可收束为前方 1m 宽 4m 直线（4 环起 8m）；6 环受击目标 1 回合不能使用反应，且面前 1m 宽 4m 范围内目标伤害修正 +0.5。',
    meta: { ring: 1, power: 80, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [
      { key: '收束拳锋', label: '2 环起：收束拳锋，改为前方 1m 宽 4m 远（4 环起 8m）直线', type: 'bool', default: false },
      { key: '近前方4m', label: '6 环：目标位于你面前 1m 宽 4m 远范围内（伤害修正 +0.5）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const coneR = ring >= 5 ? 4 : ring >= 3 ? 3 : 2',
          'if (收束拳锋 && ring < 2) hint("收束拳锋需 2 环起（2–3 环 1m×4m，4 环起 1m×8m）。")',
          'if (ring >= 2) hint("音速拳范围：" + (收束拳锋 ? "前方 1m 宽 " + (ring >= 4 ? (ring >= 6 ? "4m（6 环 +0.5 修正区）" : "8m") : "4m") + " 直线" : "前方 " + coneR + "m 锥状") + "（请选中范围内所有目标）。")',
          'const nearMod = ring >= 6 && 近前方4m ? 0.5 : 0',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "格斗", aspect: "钝击", modifier: nearMod, upcastBonus: false })',
          '  if (ring >= 6 && r.damage > 0) hint(t.name + " 受到伤害后 1 回合内不能使用反应（请手动标记）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 预知未来
  {
    schema: IR_SCHEMA,
    id: 'official.yu-zhi-wei-lai',
    name: '预知未来',
    description:
      '2 环（6m，专注至多 5 回合，每环位 15 PP）：对指定点保持专注，至少 1 回合后可用 1 动作与 15 PP/环 主动结束专注，对周围 2m 造成 135/190/215 超能力特殊伤害；每多保持 1 回合修正 +1（至多 +3）；3m 内敌方与你进行对抗检定，未发现则视为隐形攻击（优势、大失败也命中）；4 环起不伤友方；6 环 12m、专注豁免优势、可附赠动作改点、对抗检定优势。',
    meta: { ring: 2, power: 135, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [
      { key: '引爆', label: '主动结束专注并引爆指定点（需已保持 ≥1 回合）', type: 'bool', default: false },
      { key: '已专注回合', label: '引爆时已保持的专注回合数（1–5）', type: 'number', default: 1 },
      { key: '未被发现', label: '没有敌人知道爆炸点位置（视为隐形攻击：优势且大失败仍命中）', type: 'bool', default: false }
    ],
    vars: [{ key: '预知环位', label: '施放预知未来的环位', scope: 'caster', initial: 2, lifetime: 'encounter' }],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 135, 135, 190, 190, 215][ring] ?? 135',
          'if (!引爆) {',
          '  concentrate(caster)',
          '  vars.预知环位 = ring',
          '  hint("预知未来：施法距离 6m（6 环 12m）；消耗 1 动作与每环位 15 PP，对 6m 内指定点保持专注至多 5 回合；至少保持 1 回合（到自身下回合开始）后，可用 1 动作与每环位 15 PP 主动结束专注，使该点周围 2m 所有目标受到 " + p + " 威力超能力特殊伤害（请勾选「引爆」再次施放结算）。未引爆时被中断或超时则无效果。")',
          '  remind("预知未来（专注至多 5 回合）", "至少保持 1 回合后可用 1 动作引爆指定点周围 2m（" + p + " 威力超能力特殊）；每多保持 1 回合伤害修正 +1（最多 +3）。", { turns: 5, unit: "round" })',
          '} else {',
          '  const held = Math.max(1, Math.min(5, Number(已专注回合) || 1))',
          '  const mod = Math.min(3, Math.max(0, held - 1))',
          '  endConcentrate(caster)',
          '  for (const t of targets) {',
          '    if (ring >= 4 && (t.code === caster.code || isAlly(caster, t))) continue',
          '    const opts = { type: "超能力", upcastBonus: false, modifier: mod }',
          '    if (未被发现) {',
          '      opts.adv = 1',
          '      opts.noFumble = true',
          '    }',
          '    damage(t, p, opts)',
          '  }',
          '  hint("预知未来爆炸：指定点周围 2m，已专注 " + held + " 回合（伤害修正 +" + mod + "）；" + (未被发现 ? "未被敌人发现，视为隐形攻击（优势且大失败也命中）。" : "若未被敌人发现，请勾选「未被发现」以获得隐形攻击优势与大失败仍命中。") + " 3m 内敌方与你进行智力/感知/魅力对抗检定，失败则无法发现爆炸点（6 环你在该对抗中获得优势）；6 环可用附赠动作更改爆炸点（当回合不能用动作引爆）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 骨棒乱打
  {
    schema: IR_SCHEMA,
    id: 'official.gu-bang-luan-da',
    name: '骨棒乱打',
    description:
      '2 环（1 动作 + 1 附赠动作，触及）：以主手骨棒普通攻击连续攻击，每次累计额外攻击减值 -5（6 环 -4），直到大失败或最终值 ≤0；3 环可额外耗 6m 移动力使第一击优势；4 环结束后目标体质豁免（优势，DC+命中次数）失败震慑 1 回合；5 环后可不耗反应甩棍花防御并结束回合；升环每升一环攻击掷骰 +1。',
    meta: { ring: 2, power: 0, elemType: '地面', psType: '物理', costPP: 60 },
    params: [
      { key: '连斩次数', label: '预计连续攻击次数（命中减值需手动体现；遇大失败自动停止）', type: 'number', default: 2 },
      { key: '骨棒威力', label: '所用骨棒的威力（骨棒召唤 2/3/4/5/6 环：75/90/105/115/125）', type: 'number', default: 75 },
      { key: '额外消耗移动力', label: '3 环起：额外消耗 6m 移动力使第一次攻击掷骰获得优势', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const times = Math.max(1, Math.floor(Number(连斩次数) || 2))',
          'const bp = Math.max(1, Number(骨棒威力) || 75)',
          'const penalty = ring >= 6 ? 4 : 5',
          'resource(caster, "bonusAction", -1)',
          'if (ring >= 3 && 额外消耗移动力) resource(caster, "mov", -6)',
          'hint("骨棒乱打：消耗 1 动作 + 1 附赠动作，以主手骨棒普通攻击连续攻击同一目标（每次累计额外攻击减值 -" + penalty + "，6 环起 -4）；本工具按「连斩次数」循环结算，命中减值与升环每升一环攻击掷骰 +1 请手动体现在掷骰中，遇大失败自动停止。")',
          'for (const t of targets) {',
          '  let hits = 0',
          '  for (let i = 0; i < times; i++) {',
          '    const o = { type: "地面", aspect: "钝击", upcastBonus: false }',
          '    if (ring >= 3 && 额外消耗移动力 && i === 0) o.adv = 1',
          '    const r = damage(t, bp, o)',
          '    if (!r.hit) {',
          '      if (r.natural <= 1) break',
          '      continue',
          '    }',
          '    hits += 1',
          '  }',
          '  if (ring >= 4 && hits > 0) {',
          '    if (!save(t, "体质", { dc: moveDC() + hits, adv: 1 }).ok) status(t, "震慑", 1)',
          '  }',
          '  hint("骨棒乱打：" + t.name + " 命中 " + hits + " 次；4 环起豁免 DC = 招式 DC + 命中次数。")',
          '}',
          'if (ring >= 5) hint("骨棒乱打 5 环：使用完本招式后可不消耗反应地甩起棍花防御并结束自己的回合。")'
        ].join('\n')
      }
    ]
  },

  // 骨棒召唤
  {
    schema: IR_SCHEMA,
    id: 'official.gu-bang-zhao-huan',
    name: '骨棒召唤',
    description:
      '2 环附赠动作（自身，专注至多 1 分钟，需双手空）：召唤两根骨棒（长棍，地面 STAB，威力 75/90/105/115/125，地面物理钝击，轻型/灵巧），主手/副手普通攻击享地面 STAB 与施法关键属性调整值；持双棒可施放对应环位骨棒乱打；3 环不可缴械/脱手可附赠重召；4 环反应回避 +5（每次防御 30 PP）；5 环专注豁免优势；6 环可投掷（6m 回手）并命中后突进捡起。',
    meta: { ring: 2, power: 75, elemType: '地面', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'const p = ring >= 6 ? 125 : ring >= 5 ? 115 : ring >= 4 ? 105 : ring >= 3 ? 90 : 75',
          'hint("骨棒召唤：需主手与副手均不持物；以 1 附赠动作召唤两根骨棒（长棍，地面属性一致加成，威力 " + p + "，地面物理钝击，1kg，轻型/灵巧），持续专注至多 1 分钟；骨棒的主手与副手普通攻击均享地面 STAB，副手攻击也享你的施法关键属性调整值作为攻击掷骰加值；双持时可在骨棒乱打中填写骨棒威力 " + p + "。若已持有骨棒或类似武器，则改为在 1 分钟内替换其效果。")',
          'if (ring >= 3) hint("骨棒召唤 3 环：骨棒无法被缴械；若因故脱手，可用 1 附赠动作不消耗 PP 地重新召唤。")',
          'if (ring >= 4) hint("骨棒召唤 4 环：专注期间即将受到近战或远程投射物/光束攻击时，可用 1 反应甩起棍花防御，使回避 +5 至你下回合开始；每防御 1 个攻击掷骰消耗 30 PP，PP 不足则该特效失败（请手动处理）。")',
          'if (ring >= 5) hint("骨棒召唤 5 环：你对于本招式的专注豁免具有优势。")',
          'if (ring >= 6) hint("骨棒召唤 6 环：骨棒可作为投掷武器（6m）保持威力并自动回手；每回合一次，投掷命中后可消耗等量移动力突进至骨棒位置并立即捡起（不招致借机攻击）。")'
        ].join('\n')
      }
    ]
  },

  // 高速旋转
  {
    schema: IR_SCHEMA,
    id: 'official.gao-su-xuan-zhuan',
    name: '高速旋转',
    description:
      '2 环（每短休 1 次，4 环 2 次）：对自身触及范围内所有目标造成 105 威力一般物理钝击；若有束缚/移动力下降/弱化或范围内普通场地状态，可进行施法关键属性对抗检定，成功解除（6 环优势且清除场地范围 3m）；4 环起可专注至多 1 分钟持续旋转（移动力 +4m，移动/目标进入触及或开始回合触发伤害与清除检定）。',
    meta: { ring: 2, power: 105, elemType: '一般', psType: '物理', costPP: 60, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [{ key: '保持专注', label: '4 环起：施放后保持专注（至多 1 分钟）持续旋转，移动力 +4m', type: 'bool', default: false }],
    vars: [{ key: '高速旋转环位', label: '高速旋转的环位', scope: 'caster', initial: 2, lifetime: 'encounter' }],
    target: { mode: 'manual' },
    statuses: [
      { name: '高速旋转', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const clearRad = ring >= 6 ? 3 : 1.5',
          'hint("高速旋转：对自身触及范围内所有目标造成 105 威力一般物理钝击（请选中范围内目标，请跳过自己）；若你拥有束缚、导致移动力下降的状态（仅移动力下降）或弱化，或招式范围内有普通场地状态，可进行一次施法关键属性对抗检定（对抗来源角色施法关键属性）；成功则解除自身相关状态并清除附近普通场地状态（" + (ring >= 6 ? "6 环清除范围 3m 且对抗检定具有优势" : "清除范围 1.5m") + "）。请手动结算对抗与清除。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  damage(t, 105, { type: "一般", aspect: "钝击", upcastBonus: false })',
          '}',
          'if (ring >= 4 && 保持专注) {',
          '  concentrate(caster)',
          '  status(caster, "高速旋转", 10)',
          '  vars.高速旋转环位 = ring',
          '  hint("高速旋转（专注至多 1 分钟）：保持旋转，移动力 +4m（已施加状态）；不能跳跃、回避、使用道具及绝大多数其他招式与法术。你移动期间或有普通场地状态/目标每回合首次进入你触及范围时，对目标造成一次相同的 105 威力伤害与清除检定；目标在自己回合首次进入或在你触及范围内开始回合也受一次（每目标每回合最多一次）；专注期间若你受到束缚/移动力下降/弱化，每回合开始进行一次解除检定。以上触发请手动处理或再次施放核对。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  removeStatus(caster, "高速旋转")',
          '  hint("高速旋转专注结束：停止旋转并失去移动力 +4m。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 黑色目光
  {
    schema: IR_SCHEMA,
    id: 'official.hei-se-mu-guang',
    name: '黑色目光',
    description:
      '3 环（6m，专注至多 1 分钟）：指定点 3m 范围内所有能看见你的敌方生物感知豁免失败陷入束缚（无法被协助及常规方式解除）；目盲/重度遮蔽/移出范围/距离超范围立即解除；6 环施法距离 12m、未束缚目标豁免劣势、专注期间可再次施放使已束缚失败目标定身 1 回合；每升一环豁免 DC +1。',
    meta: { ring: 3, power: 0, elemType: '幽灵', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'const dc = moveDC() + Math.max(0, ring - 3)',
          'for (const t of targets) {',
          '  if (isAlly(caster, t)) continue',
          '  const already = t.hasStatus("束缚")',
          '  const svOpts = { dc: dc }',
          '  if (ring >= 6 && !already) svOpts.dis = 1',
          '  if (!save(t, "感知", svOpts).ok) {',
          '    if (ring >= 6 && already) status(t, "定身", 1)',
          '    else status(t, "束缚", 10)',
          '  }',
          '}',
          'hint("黑色目光：施法距离 6m" + (ring >= 6 ? "（6 环 12m）" : "") + "，指定一点周围 3m 范围内所有能看见你的敌方生物（请选中范围敌人）；感知豁免失败陷入束缚（无法被协助及常规方式解除）。若你目盲或目标区域对你重度遮蔽、目标移出范围、或你与施法点距离超出施法范围，束缚立即解除。" + (ring >= 6 ? "6 环：未束缚目标豁免劣势；专注期间可再次对原范围施放（不打断专注，仍消耗 PP），已束缚目标失败则进入定身 1 回合。" : "") + " 每升一环豁免 DC +1。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  for (const c of allCreatures()) {',
          '    removeStatusBySource(c, { caster: caster.code, move: moveName })',
          '  }',
          '  hint("黑色目光专注结束：束缚与定身解除。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 龙卷风
  {
    schema: IR_SCHEMA,
    id: 'official.long-juan-feng',
    name: '龙卷风',
    description:
      '1 环 50→110 龙/飞行特殊伤害（12m 受威胁，指定点 1.5m 半径，4 环 3m、6 环 5m）：飞行/飞翔（离地 ≥3m）目标修正 +1（6 环 +2）；2 环起感知豁免失败 2 层畏缩（4 环起改体质豁免 3 层）；3 环起每短休 1 次（5 环 2 次）施法后产生 6/7/8/10 层起风 3 回合（可选不影响友方）；6 环不再伤害及附加于友方。',
    meta: { ring: 1, power: 50, elemType: '龙', psType: '特殊', costPP: 30 },
    params: [
      { key: '属性', label: '伤害属性（学习时选择：龙 / 飞行）', type: 'string', default: '龙' },
      { key: '产生起风', label: '3 环起：施法后产生起风气候（每短休 1 次，5 环 2 次）', type: 'bool', default: false },
      { key: '起风不影响友方', label: '产生的起风不对你与队友造成负面影响', type: 'bool', default: true }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 80, 90, 100, 110][ring] ?? 50',
          'const rad = ring >= 6 ? 5 : ring >= 4 ? 3 : 1.5',
          'hint("龙卷风：施法距离 12m（受威胁），指定点半径 " + rad + "m 内所有" + (ring >= 6 ? "敌方" : "") + "生物（请选中目标）；属性：" + 属性 + "；飞行或飞翔状态（离地 ≥3m）目标伤害修正 +" + (ring >= 6 ? 2 : 1) + "。")',
          'for (const t of targets) {',
          '  if (ring >= 6 && isAlly(caster, t)) continue',
          '  const fly = elevation(t) >= 3',
          '  const opts = { type: 属性, upcastBonus: false, modifier: fly ? (ring >= 6 ? 2 : 1) : 0 }',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (ring >= 4) {',
          '      if (!save(t, "体质").ok) status(t, "畏缩", 3)',
          '    } else {',
          '      if (!save(t, "感知").ok) status(t, "畏缩", 2)',
          '    }',
          '  }',
          '}',
          'if (ring >= 3 && 产生起风) {',
          '  const layers = ring >= 6 ? 10 : ring >= 5 ? 8 : ring >= 4 ? 7 : 6',
          '  env.set("起风", layers)',
          '  remind("起风（3 回合）", layers + " 层起风持续 3 回合" + (起风不影响友方 ? "（不影响你与友方）" : "") + "，到期请手动移除。", { turns: 3, unit: "round" })',
          '}',
          'if (ring >= 5) hint("龙卷风 5 环：每短休可产生两次起风。")'
        ].join('\n')
      }
    ]
  },

  // 龙息
  {
    schema: IR_SCHEMA,
    id: 'official.long-xi',
    name: '龙息',
    description:
      '1 环 60→120 龙特殊伤害（前方 3m 锥状，4 环 4m、6 环 6m）：2 环起感知豁免失败 2 层畏缩（5 环 5 层）；3 环起可选你拥有的其他属性（需该属性或 STAB≥+30）；4 环起不受受威胁影响；6 环龙属性攻击无视命中减值，非龙属性对有畏缩目标修正 +0.5 且失败按属性附加 3 层对应效果。',
    meta: { ring: 1, power: 60, elemType: '龙', psType: '特殊', costPP: 30 },
    params: [
      { key: '属性', label: '3 环起：选择你拥有的除龙系外的一个属性（默认龙）', type: 'string', default: '龙' },
      { key: '异常选择', label: '6 环多选一属性的指定：物防/特防、腐化/中毒/溶解、灼伤/炎热、物攻/特攻、困惑/破防、寒冷/冻伤', type: 'string', default: '' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 60, 80, 90, 100, 110, 120][ring] ?? 60',
          'const type = ring >= 3 ? 属性 : "龙"',
          'const radius = ring >= 6 ? 6 : ring >= 4 ? 4 : 3',
          'hint("龙息范围：你前方 " + radius + "m 锥状（请选中范围内所有目标）；3 环起可选择除龙系外你拥有的属性（或该属性 STAB ≥ +30 的属性）；4 环起攻击不受受威胁影响。")',
          'for (const t of targets) {',
          '  const opts = { type: type, upcastBonus: false }',
          '  if (ring >= 6 && type !== "龙" && t.hasStatus("畏缩")) opts.modifier = 0.5',
          '  if (ring >= 6 && type === "龙") opts.ignoreMissPenalty = true',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !save(t, "感知").ok) {',
          '    status(t, "畏缩", ring >= 5 ? 5 : 2)',
          '    if (ring >= 6 && type !== "龙") {',
          '      const sel = 异常选择',
          '      if (type === "一般" || type === "格斗") status(t, "看破", 3)',
          '      else if (type === "力场" || type === "钢") status(t, "共振", 3)',
          '      else if (type === "飞行") attrMod(t, sel === "特防" ? "特防" : "物防", -20)',
          '      else if (type === "毒" || type === "酸") status(t, sel === "腐化" || sel === "溶解" ? sel : "中毒", 3)',
          '      else if (type === "地面" || type === "岩石") status(t, "干燥", 3)',
          '      else if (type === "虫") status(t, "信息素", 3)',
          '      else if (type === "幽灵" || type === "恶") status(t, "恍惚", 3)',
          '      else if (type === "火") status(t, sel === "炎热" ? "炎热" : "灼伤", 3)',
          '      else if (type === "水") status(t, "潮湿", 3)',
          '      else if (type === "草") attrMod(t, sel === "特攻" ? "特攻" : "物攻", -20)',
          '      else if (type === "电") status(t, "麻痹", 3)',
          '      else if (type === "超能力") status(t, sel === "破防" ? "破防" : "困惑", 3)',
          '      else if (type === "冰") status(t, sel === "冻伤" ? "冻伤" : "寒冷", 3)',
          '      else if (type === "妖精") status(t, "迷离", 3)',
          '      else if (type === "光耀" || type === "黯蚀") status(t, "诅咒", 3)',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // DD 金勾臂（DD金勾臂）
  {
    schema: IR_SCHEMA,
    id: 'official.d-d-jin-gou-bi',
    name: 'DD 金勾臂（DD金勾臂）',
    description:
      '1 环 80→130 恶物理钝击（3m，3 环 4m、6 环 6m）：消耗移动力直线移动到目标触及内（不招致借机）；力量属性不低于目标时攻击命中减值无效；2 环起感知豁免失败 3 层恍惚（6 环 5 层，5 环对恍惚目标豁免劣势）；4 环起可附赠动作擒抱；6 环擒抱成功后可无资源以该目标发起一次临时武器攻击。',
    meta: { ring: 1, power: 80, elemType: '恶', psType: '物理', costPP: 30 },
    params: [{ key: '进行擒抱', label: '4 环起：招式结束后用 1 附赠动作擒抱目标', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 85, 100, 115, 125, 130][ring] ?? 80',
          'hint("DD 金勾臂：向 3m" + (ring >= 6 ? " / 6m" : ring >= 3 ? " / 4m" : "") + " 内目标直线冲刺至其触及范围内（消耗等量移动力，不招致借机攻击；请手动移动棋子）；3 环起攻击不受受威胁影响。")',
          'for (const t of targets) {',
          '  const opts = { type: "恶", aspect: "钝击", upcastBonus: false }',
          '  if (caster.mod("力量") >= t.mod("力量")) opts.ignoreMissPenalty = true',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    const svOpts = {}',
          '    if (ring >= 5 && t.hasStatus("恍惚")) svOpts.dis = 1',
          '    if (!save(t, "感知", svOpts).ok) status(t, "恍惚", ring >= 6 ? 5 : 3)',
          '  }',
          '  if (ring >= 4 && 进行擒抱) {',
          '    resource(caster, "bonusAction", -1)',
          '    grapple(t)',
          '    hint("DD 金勾臂 4 环：消耗 1 附赠动作擒抱 " + t.name + "（5 环起对其擒抱检定具有优势；6 环若成功擒抱，本回合可不消耗资源地以该目标发起一次临时武器攻击——近战或远程均可，视为使用了 1 动作攻击，且此前不能使用其他招式/法术/种族与职业动作，也不会因擒抱目标额外消耗移动力）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 修长之角
  {
    schema: IR_SCHEMA,
    id: 'official.xiu-chang-zhi-jiao',
    name: '修长之角',
    description:
      '2 环 120→160 钢物理穿刺（3m，3 环 4m、6 环 6m）：视为近战攻击；3 环起不受受威胁影响、可用攻击动作、攻击原始掷骰至少为 5；6 环对目标点与你之间 1m 宽路径上目标造成伤害（修正 -2），对触及内目标与主目标命中减值无效。',
    meta: { ring: 2, power: 120, elemType: '钢', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 120, 130, 130, 130, 160][ring] ?? 120',
          'hint("修长之角：施法距离 3m" + (ring >= 6 ? " / 6m" : ring >= 3 ? " / 4m" : "") + "；视为一次近战攻击；3 环起可用攻击动作施放、不受受威胁影响、攻击原始掷骰至少为 5；6 环请把主目标放在目标列表第一位，其余为路径上（目标点与你之间 1m 宽）的目标（伤害修正 -2）。")',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const main = i === 0',
          '  const opts = { type: "钢", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 3) opts.naturalFloor = 5',
          '  if (ring >= 6 && !main) opts.modifier = -2',
          '  if (ring >= 6 && (main || distance(caster, t) <= 1.5)) opts.ignoreMissPenalty = true',
          '  else if (ring >= 3 && main) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 光子喷涌
  {
    schema: IR_SCHEMA,
    id: 'official.guang-zi-pen-yong',
    name: '光子喷涌',
    description:
      '2 环 90→140 光耀特殊伤害或同威力光耀物理钝击（12m 受威胁，自选）：目标攻击前反应延后至攻击后生效；3 环魅力豁免失败 3 层诅咒（5 环 5 层）；4 环体质豁免失败目盲 1 回合；6 环可用攻击动作，可吸收强烈光照层数（每层伤害修正 +0.4，1 分钟后复原）。',
    meta: { ring: 2, power: 90, elemType: '光耀', psType: '特殊', costPP: 60 },
    params: [
      { key: '物理', label: '改为造成光耀属性物理钝击伤害（默认特殊）', type: 'bool', default: false },
      { key: '吸收层数', label: '6 环：吸收的强烈光照层数（每层伤害修正 +0.4，1 分钟后复原）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'let absorb = 0',
          'if (ring >= 6 && Number(吸收层数) > 0) {',
          '  const cur = Number(env.get("强烈光照")) || 0',
          '  absorb = Math.min(cur, Math.max(0, Math.floor(Number(吸收层数) || 0)))',
          '  if (absorb > 0) env.add("强烈光照", -absorb)',
          '}',
          'const mod = absorb * 0.4',
          'for (const t of targets) {',
          '  const opts = { type: "光耀", attack: 物理 ? "物攻" : "特攻", upcastBonus: false, noPreAttackReactions: true }',
          '  if (物理) opts.aspect = "钝击"',
          '  if (mod !== 0) opts.modifier = mod',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 3 && !save(t, "魅力").ok) status(t, "诅咒", ring >= 5 ? 5 : 3)',
          '  if (ring >= 4 && !save(t, "体质").ok) status(t, "目盲", 1)',
          '}',
          'if (absorb > 0) {',
          '  remind("强烈光照复原（1 分钟）", "已被光子喷涌吸收 " + absorb + " 层强烈光照，1 分钟后请手动恢复 " + absorb + " 层。", { turns: 10, unit: "round" })',
          '}',
          'hint("光子喷涌：12m 单体（受威胁）；当前为" + (物理 ? "光耀物理钝击" : "光耀特殊") + "伤害；目标所有攻击前生效的反应均延后至攻击后（已跳过攻击前反应）。" + (ring >= 6 ? "6 环可用攻击动作施放；已吸收 " + absorb + " 层强烈光照（伤害修正 +" + mod.toFixed(1) + "，1 分钟后复原）。" : ""))'
        ].join('\n')
      }
    ]
  }
]
