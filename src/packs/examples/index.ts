/**
 * 示例招式包：迁移自 PMDnD-Calculator 主仓库 automation/presets.ts（id 命名空间 preset.* → example.*）。
 * 演示参数、变量、自定义函数、自定义状态、豁免、升环、反应事件、几何范围、环境、专注与位移。
 * 构建产物：dist/example-moves.pmove-pack.json。
 */
import { IR_SCHEMA, type Handler, type MoveProgram } from '../../ir'
import type { PackMeta } from '../../pack-types'

function example(
  id: string,
  name: string,
  description: string,
  data: Partial<MoveProgram> & { handlers: Handler[] }
): MoveProgram {
  return {
    schema: IR_SCHEMA,
    id,
    name,
    description,
    meta: { ring: 1, power: 0, elemType: '无属性', psType: '物理', costPP: 0, ...(data.meta ?? {}) },
    params: data.params ?? [],
    vars: data.vars ?? [],
    target: data.target ?? { mode: 'manual' },
    aim: data.aim,
    handlers: data.handlers,
    statuses: data.statuses,
    functions: data.functions
  }
}

export const PACK_META: PackMeta = {
  packName: 'PMDnD 示例招式包',
  packVersion: '1.0.0',
  description: '迁移自计算器内置示例（presets.ts），覆盖脚本 API 各核心特性的教学与演示招式。',
  fileName: 'example-moves',
  idPrefix: 'example'
}

export const PROGRAMS: MoveProgram[] = [
  example(
    'example.standard-damage',
    '标准伤害',
    '对已选目标逐一进行一次标准攻击结算（沿用当前选择的威力、属性与性相）',
    {
      handlers: [
        {
          on: 'cast',
          code: `for (const t of targets) {
  damage(t, power)
}`
        }
      ]
    }
  ),
  example(
    'example.group-heal',
    '群体治疗与护盾',
    '为施法者一侧全体回复生命并附加护盾；治疗量可在施放时调整',
    {
      params: [{ key: '治疗量', label: '治疗量', type: 'number', default: 30 }],
      target: { mode: 'allAllies' },
      handlers: [
        {
          on: 'cast',
          code: `for (const t of targets) {
  heal(t, 治疗量)
  shield(t, Math.round(治疗量 / 2))
}`
        }
      ]
    }
  ),
  example(
    'example.starfire-strike',
    '星火剑意斩',
    '演示自定义变量「剑意」：每层使本次伤害提高 15%（最多计 3 层），暴击时附加灼伤，施放后消耗层数',
    {
      params: [{ key: '蓄力', label: '蓄力', type: 'number', default: 0 }],
      vars: [{ key: '剑意', label: '剑意', scope: 'caster', initial: 0, max: 5, lifetime: 'encounter' }],
      target: { mode: 'allEnemies' },
      handlers: [
        {
          on: 'cast',
          code: `const 消耗 = Math.min(vars.剑意, 3)
const 本次威力 = power * (1 + 0.15 * 消耗) * (1 + 0.2 * 蓄力)
for (const t of targets) {
  const r = damage(t, 本次威力, { type: '火', def: '物防' })
  if (r.crit) {
    status(t, '灼伤', 20)
    log(caster.name + '的剑意灼伤了' + t.name + '！')
  }
}
vars.剑意 -= 消耗
log(caster.name + '消耗了 ' + 消耗 + ' 层剑意，共造成 ' + ctx.totalDamage + ' 点伤害')`
        },
        {
          on: 'onHit',
          code: `log('命中 ' + target.name)`
        }
      ]
    }
  ),
  example(
    'example.frost-nova',
    '霜冻新星',
    '演示自定义状态「霜冻」与多目标结算：对全部敌人造成冰属性伤害并施加霜冻（目标每有 1 层霜冻本次伤害 +5%）',
    {
      meta: { ring: 1, power: 55, elemType: '冰', psType: '特殊', costPP: 12 },
      target: { mode: 'allEnemies' },
      statuses: [
        {
          name: '霜冻',
          accumulate: true,
          stack: 10,
          lossOnTurn: 1,
          lossOnHit: 0,
          lossOnHeal: 0,
          damageOnTurn: { power: 15, elemType: '冰' },
          grandMdf: -1,
          onAttackMdf: 0,
          underAttackMdf: 2
        }
      ],
      handlers: [
        {
          on: 'cast',
          code: `for (const t of targets) {
  damage(t, power * (1 + 0.05 * t.status('霜冻')), { def: '特防' })
  status(t, '霜冻', 10)
}
log(caster.name + '释放了霜冻新星，命中 ' + targets.length + ' 个目标')`
        }
      ]
    }
  ),
  example(
    'example.script-execute',
    '斩杀追击（脚本示例）',
    '演示自定义函数：按目标已损失生命追加伤害，损失过半时进入「斩杀线」并输出日志',
    {
      meta: { ring: 1, power: 40, elemType: '无属性', psType: '物理', costPP: 5 },
      functions: [
        {
          name: '生命比例',
          params: ['target'],
          code: `return target.hp / Math.max(1, target.maxHP)`
        }
      ],
      handlers: [
        {
          on: 'cast',
          code: `for (const t of targets) {
  const ratio = 1 - 生命比例(t)
  const extra = Math.round(power * ratio)
  log(t.name + ' 已损失 ' + Math.round(ratio * 100) + '% 生命')
  if (ratio >= 0.5) {
    damage(t, extra, { type: '无属性' })
    log(t.name + ' 进入斩杀线（生命比例 ' + 生命比例(t) + '），追加 ' + extra + ' 点伤害')
  }
}`
        }
      ]
    }
  ),
  example(
    'example.poison-sting',
    '毒刺连击（豁免/附伤示例）',
    '演示豁免分支、优势与附伤：攻击具有 1 层优势；命中后追加一段同掷骰的附伤（伤害修正 +1）；目标未通过体质豁免则获得 2 层中毒',
    {
      meta: { ring: 1, power: 45, elemType: '毒', psType: '物理', costPP: 5 },
      handlers: [
        {
          on: 'cast',
          code: `for (const t of targets) {
  const r = damage(t, power, { adv: 1 })
  if (r.hit) {
    damage(t, Math.round(power * 0.3), { linked: true, modifier: 1 })
  }
  const s = save(t, '体质')
  if (!s.ok) {
    status(t, '中毒', 2)
    log(t.name + ' 未通过体质豁免（D20=' + s.natural + '），获得 2 层中毒')
  } else {
    log(t.name + ' 通过了体质豁免（D20=' + s.natural + '）')
  }
}`
        }
      ]
    }
  ),
  example(
    'example.upcast-combo',
    '升环二连踢（升环示例）',
    '演示环位与临时升环：1 环基础，临时升环时每击威力 +5（用 upcastBonus: false 关闭默认的首次伤害 +10），PP 按环位比例计算（1 环 30 → 2 环 60）',
    {
      meta: { ring: 1, power: 50, elemType: '格斗', psType: '物理', costPP: 30 },
      handlers: [
        {
          on: 'cast',
          code: `const 每击威力 = power + 5 * upcast
log(caster.name + '以 ' + ring + ' 环施放（临时升环 +' + upcast + '），每击威力 ' + 每击威力)
for (const t of targets) {
  for (let i = 0; i < 2; i++) {
    damage(t, 每击威力, { type: '格斗', def: '物防', upcastBonus: false })
  }
}`
        }
      ]
    }
  ),
  example(
    'example.rock-smash',
    '碎岩（属性变化示例）',
    '演示属性与能力变化：自定义状态「破甲」带物防 -20% 与层数上限；豁免失败时 attrMod 命中 -2、levelMod 速度等级 -10',
    {
      meta: { ring: 1, power: 75, elemType: '格斗', psType: '物理', costPP: 30 },
      statuses: [
        {
          name: '破甲',
          accumulate: true,
          stack: 10,
          lossOnTurn: 1,
          lossOnHit: 0,
          lossOnHeal: 0,
          grandMdf: 0,
          onAttackMdf: 0,
          underAttackMdf: 0,
          attributeMdf: { pdef: -20 },
          maxStack: 30
        }
      ],
      handlers: [
        {
          on: 'cast',
          code: `for (const t of targets) {
  damage(t, power, { type: '格斗', def: '物防' })
  if (!save(t, '敏捷').ok) {
    status(t, '破甲', 10)
    attrMod(t, '命中', -2)
    levelMod(t, '速度', -10)
    log(t.name + ' 未通过敏捷豁免：获得破甲（物防 -20%），命中 -2，速度等级 -10')
  } else {
    log(t.name + ' 通过了敏捷豁免')
  }
}`
        }
      ]
    }
  ),
  example(
    'example.guard-counter',
    '铁壁反击（反应示例）',
    '演示反应事件（挂载到角色后被动生效）：施放时获得守势；即将被攻击时消耗守势取消攻击（preventDamage）；没有守势而受伤后反击攻击者',
    {
      meta: { ring: 2, power: 60, elemType: '恶', psType: '物理', costPP: 20 },
      vars: [{ key: '守势', label: '守势', scope: 'caster', initial: 1, max: 3, lifetime: 'encounter' }],
      target: { mode: 'self' },
      handlers: [
        {
          on: 'cast',
          code: `vars.守势 += 1
log(caster.name + ' 摆出防守姿态，守势 +1')`
        },
        {
          on: 'onAttacked',
          code: `if (target.code == caster.code && attacker && attacker.code != caster.code && vars.守势 > 0) {
  preventDamage()
  vars.守势 -= 1
  log(caster.name + ' 用守势挡下了 ' + attacker.name + ' 的攻击')
}`
        },
        {
          on: 'onDamaged',
          code: `if (target.code == caster.code && attacker && attacker.code != caster.code) {
  log(caster.name + ' 受到 ' + amount + ' 点伤害，反击 ' + attacker.name + '！')
  damage(attacker, power, { type: '恶', def: '物防' })
}`
        }
      ]
    }
  ),
  example(
    'example.blizzard',
    '暴风雪（范围几何示例）',
    '演示范围几何选目标：以目标棋子为圆心用 inCircle 选出 3m 内全部敌人，逐一造成伤害并做体质豁免施加寒冷',
    {
      meta: { ring: 3, power: 70, elemType: '冰', psType: '特殊', costPP: 20 },
      aim: { shape: 'circle', range: 3, side: 'enemy' },
      handlers: [
        {
          on: 'cast',
          code: `for (const t of targets) {
  const 范围 = inCircle(t.x, t.y, 3, 'enemy')
  log(caster.name + ' 的暴风雪覆盖了 ' + 范围.length + ' 个目标')
  for (const a of 范围) {
    damage(a, power, { type: '冰', def: '特防' })
    if (!save(a, '体质').ok) {
      status(a, '寒冷', 3)
    } else {
      log(a.name + ' 抵抗了寒冷')
    }
  }
}`
        }
      ]
    }
  ),
  example(
    'example.sunny-day',
    '大晴天（环境示例）',
    '演示环境读写：env.set 设置暴晒 5 层（导出强烈光照等气候），并用 env.get / env.intensity 读取层数与火属性环境强度',
    {
      meta: { ring: 2, power: 0, elemType: '无属性', psType: '物理', costPP: 0 },
      target: { mode: 'self' },
      handlers: [
        {
          on: 'cast',
          code: `env.set('暴晒', 5)
log(caster.name + ' 召唤出大晴天：暴晒 ' + env.get('暴晒') + ' 层，强烈光照 ' + env.get('强烈光照') + ' 层，火属性环境强度 +' + env.intensity('火'))`
        }
      ]
    }
  ),
  example(
    'example.meditate',
    '专注冥想（专注示例）',
    '演示专注系统：施放时 concentrate 开始专注；受到伤害时用 concentrationSave 做专注豁免，失败自动打断专注',
    {
      meta: { ring: 1, power: 0, elemType: '无属性', psType: '物理', costPP: 0 },
      target: { mode: 'self' },
      handlers: [
        {
          on: 'cast',
          code: `concentrate(caster)
log(caster.name + ' 进入专注冥想')`
        },
        {
          on: 'onDamaged',
          code: `if (target.code == caster.code && attacker && attacker.code != caster.code) {
  const r = concentrationSave(caster, amount)
  if (!r.ok) {
    log(caster.name + ' 的专注被 ' + attacker.name + ' 的攻击打断（DC ' + r.dc + '）')
  } else {
    log(caster.name + ' 抵抗了干扰，维持专注（' + r.total + ' vs DC ' + r.dc + '）')
  }
}`
        }
      ]
    }
  ),
  example(
    'example.shove',
    '推击（击退示例）',
    '演示击退与路径阻挡：力量豁免失败时 push 目标 3m（沿网格移动，遇到其他生物棋子提前停下）',
    {
      meta: { ring: 1, power: 45, elemType: '一般', psType: '物理', costPP: 10 },
      handlers: [
        {
          on: 'cast',
          code: `for (const t of targets) {
  damage(t, power, { type: '一般', def: '物防' })
  if (!save(t, '力量').ok) {
    push(t, 3)
    log(t.name + ' 被击退 3m（遇阻挡会提前停下）')
  } else {
    log(t.name + ' 站稳了脚跟')
  }
}`
        }
      ]
    }
  ),
  example(
    'example.flame-wheel',
    '火焰轮（冲刺示例）',
    '演示冲刺位移：先用 inLine 记录路径上的敌人，再 pathDash 沿方向冲刺 6m，最后对路径目标结算伤害',
    {
      meta: { ring: 2, power: 60, elemType: '火', psType: '物理', costPP: 15 },
      target: { mode: 'self' },
      aim: { shape: 'dash', range: 6, width: 1, side: 'enemy' },
      handlers: [
        {
          on: 'cast',
          code: `const 方向 = ctx.aimDir ?? 0
const 路径 = inLine(caster.x, caster.y, 方向, 6, 1, 'enemy')
pathDash(caster, 方向, 6)
for (const t of 路径) {
  damage(t, power, { type: '火', def: '物防' })
}
log(caster.name + ' 沿路径冲刺到 (' + caster.x + ', ' + caster.y + ')，经过 ' + 路径.length + ' 个敌人')`
        }
      ]
    }
  ),
  example(
    'example.opportunity',
    '借机攻击（离开触及示例）',
    '演示借机攻击：被动 onLeaveReach 在敌人离开 1.5m 触及范围时攻击并 markOpportunity 标记；施放时清除标记',
    {
      meta: { ring: 1, power: 50, elemType: '无属性', psType: '物理', costPP: 10 },
      target: { mode: 'self' },
      handlers: [
        {
          on: 'cast',
          code: `clearOpportunity(caster)
log(caster.name + ' 准备好借机攻击')`
        },
        {
          on: 'onLeaveReach',
          code: `if (target.faction != caster.faction && !caster.opportunity) {
  log(target.name + ' 离开 ' + caster.name + ' 的触及范围（' + ctx.distance + 'm），触发借机攻击')
  damage(target, power, { type: '无属性', def: '物防' })
  markOpportunity(caster)
}`
        }
      ]
    }
  ),
  example(
    'example.ring-tiers',
    '升环火球（环位效果示例）',
    '演示按环位不同效果：1 环基础 60 威力；2 环起追加 10 层灼伤；3 环起替换为 90 威力 + 20 层灼伤；5 环起替换为 120 威力 + 30 层灼伤（均用 upcastBonus: false 关闭默认升环 +10）',
    {
      meta: { ring: 1, power: 60, elemType: '火', psType: '特殊', costPP: 25 },
      target: { mode: 'allEnemies' },
      handlers: [
        {
          on: 'cast',
          code: `for (const t of targets) {
  if (ring >= 5) {
    damage(t, 120, { type: '火', def: '特防', upcastBonus: false })
    status(t, '灼伤', 30)
  } else if (ring >= 3) {
    damage(t, 90, { type: '火', def: '特防', upcastBonus: false })
    status(t, '灼伤', 20)
  } else {
    damage(t, 60, { type: '火', def: '特防', upcastBonus: false })
    if (ring >= 2) {
      status(t, '灼伤', 10)
    }
  }
}`
        }
      ]
    }
  ),
  example(
    'example.flame-guard',
    '火焰守护',
    '演示复杂反应被动：即将受到敌方伤害时消耗 1 反应 + 75 PP 防住攻击并进入「火焰守护」（受击攻击掷骰 -30、物防/特防无法被降低，持续至自身下回合开始）；状态下每次被攻击溅射 2 层灼伤/炎热/干燥并无视距离反击 80 威力火属性物理钝击',
    {
      meta: { ring: 1, power: 80, elemType: '火', psType: '物理', costPP: 0 },
      target: { mode: 'self' },
      statuses: [
        {
          name: '火焰守护',
          accumulate: true,
          stack: 1,
          lossOnTurn: 0,
          lossOnHit: 0,
          lossOnHeal: 0,
          grandMdf: 0,
          onAttackMdf: 0,
          underAttackMdf: -30,
          maxStack: 1,
          lockDefense: true
        }
      ],
      handlers: [
        {
          on: 'onDamageIncoming',
          code: `if (target.code == caster.code && attacker && isEnemy(caster, attacker) && caster.status('火焰守护') <= 0) {
  if (caster.currentReaction >= 1 && caster.pp >= 75) {
    resource(caster, 'reaction', -1)
    resource(caster, 'pp', -75)
    preventDamage()
    status(caster, '火焰守护', 1)
    delay(1, () => {
      removeStatus(caster, '火焰守护')
    }, { unit: 'turn' })
  }
}`
        },
        {
          on: 'onAttacked',
          code: `if (target.code == caster.code && attacker && isEnemy(caster, attacker) && caster.status('火焰守护') > 0) {
  status(attacker, '灼伤', 2)
  status(attacker, '炎热', 2)
  status(attacker, '干燥', 2)
  damage(attacker, 80, { type: '火', attack: '物攻', def: '物防', aspect: '钝击', mod: '力量' })
}`
        },
        {
          on: 'cast',
          code: `log('「火焰守护」是被动招式：挂载到角色后，受到敌方伤害/攻击时自动生效')`
        }
      ]
    }
  ),
  example(
    'example.front-sweep',
    '前方横扫（3×6格范围示例）',
    '演示前方矩形范围：以施法者棋子为起点用 inLine(方向, 长度, 宽度) 选出前方 3×6 格内的敌人；方向可填角度，也可用 angleTo(caster, t) 指向某个目标（需双方在地图上有棋子）',
    {
      meta: { ring: 1, power: 60, elemType: '无属性', psType: '物理', costPP: 10 },
      target: { mode: 'self' },
      aim: { shape: 'line', range: 6, width: 3, side: 'enemy', directionParam: '方向' },
      params: [
        { key: '方向', label: '方向', type: 'number', default: 0 },
        { key: '长度', label: '长度', type: 'number', default: 6 },
        { key: '宽度', label: '宽度', type: 'number', default: 3 }
      ],
      handlers: [
        {
          on: 'cast',
          code: `const 范围 = inLine(caster.x, caster.y, 方向, 长度, 宽度, 'enemy')
log('前方 ' + 长度 + '×' + 宽度 + ' 格（方向 ' + 方向 + '°）命中 ' + 范围.length + ' 个敌人')
for (const t of 范围) {
  damage(t, power)
}`
        }
      ]
    }
  )
]
