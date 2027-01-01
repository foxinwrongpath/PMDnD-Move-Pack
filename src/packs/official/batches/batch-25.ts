/**
 * 批次 25（20 招）：嬉闹 / 子弹拳 / 宇宙力量 / 宝石闪爆 / 审判 / 密语 / 寒冰屏障 / 寒冰箭 /
 * 寒冷突击 / 寒冷诅咒 / 封印 / 尖刺臂 / 尖刺防守 / 尖石攻击 / 尖石攻击：普通攻击 / 屏障猛攻 /
 * 属性析出 / 岩斧 / 岩灵箭 / 岩石封锁。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_25: MoveProgram[] = [
  // 嬉闹
  {
    schema: IR_SCHEMA,
    id: 'official.xi-nao',
    name: '嬉闹',
    description:
      '1 环 85→175 妖精物理钝击（触及）：感知豁免失败 +2 层迷离（2 环 3 层、5 环 5 层）；3 环可无移动力移至目标周围空位（不招致借机）；4 环可选目标敏捷豁免失败倒地或力量对抗失败被你擒抱；6 环可专注至多 5 回合持续扭打（规则见手册）。',
    meta: { ring: 1, power: 85, elemType: '妖精', psType: '物理', costPP: 30 },
    params: [
      { key: '四环效果', label: '4 环：选择「无」/「倒地」（敏捷豁免失败倒地）/「擒抱」（力量对抗失败被你擒抱）', type: 'string', default: '无' },
      { key: '持续嬉闹', label: '6 环：保持专注至多 5 回合持续与目标扭打', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const mix = ring >= 5 ? 5 : ring >= 2 ? 3 : 2',
          'const mode4 = ring >= 4 ? String(四环效果) : "无"',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "妖精", aspect: "钝击", upcastBonus: false })',
          '  if (!save(t, "感知").ok) status(t, "迷离", mix)',
          '  if (mode4 === "倒地") {',
          '    if (!save(t, "敏捷").ok) status(t, "倒地", 1)',
          '  } else if (mode4 === "擒抱") {',
          '    if (!check(t, "力量").ok) grapple(t, caster)',
          '  }',
          '}',
          'if (ring >= 3) hint("3 环：攻击时可与目标暂时占据同一空间，攻击结束后可不消耗移动力移至目标周围最近的未被占据空间（不招致借机攻击）。")',
          'if (ring >= 6 && 持续嬉闹) {',
          '  concentrate(caster)',
          '  hint("6 环持续嬉闹：专注至多 5 回合，与目标占据同一空间扭打——所有指定型招式（含队友对你）无法准确锁定，需投 d2 且结果不为 1 时以另一目标为主目标；每回合开始自动用 1 动作对目标使用一次嬉闹（不耗 PP）；可不选结束。目标移动消耗 +2 倍、不能跳跃/回避/撤离/使用道具，对你之外目标的力量/敏捷豁免劣势，攻击除你外目标视为目盲；目标每回合开始可力量或敏捷豁免（自选）脱离，队友可用协助动作力量或敏捷对抗（对抗你的施法属性）或再豁免，成功脱离后你回到原先位置（被占则随机附近空位）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 子弹拳
  {
    schema: IR_SCHEMA,
    id: 'official.zi-dan-quan',
    name: '子弹拳',
    description: '0 环戏法（1 动作，12m）：35 威力钢物理穿刺（直线上无阻挡），体质豁免失败 +1 层共振；不受受威胁影响。',
    meta: { ring: 0, power: 35, elemType: '钢', psType: '物理', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  damage(t, 35, { type: "钢", aspect: "穿刺", ignoreMissPenalty: true, upcastBonus: false })',
          '  if (!save(t, "体质").ok) status(t, "共振", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 宇宙力量
  {
    schema: IR_SCHEMA,
    id: 'official.yu-zhou-li-liang',
    name: '宇宙力量',
    description:
      '2 环（每短休 1 次，3 环 2 次、5 环 3 次，自身）：物防、特防 +35（4 环 +45）并获得 85（4 环 115）威力护盾（体质）；6 环任选额外效应：物攻 +25 / 特攻 +25 / 移动力 +2m 3 回合 / 护盾威力 155。',
    meta: { ring: 2, power: 85, elemType: '一般', costPP: 60, maxCharge: 1, maxChargeByRing: { 3: 2, 5: 3 }, chargeAt: '每短休' },
    params: [{ key: '六环效果', label: '6 环：额外效应「物攻」/「特攻」/「移动力」/「护盾」', type: 'string', default: '护盾' }],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '宇宙力量·轻身', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 2 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const buff = ring >= 4 ? 45 : 35',
          'let sp = ring >= 4 ? 115 : 85',
          'const extra = ring >= 6 ? String(六环效果) : "无"',
          'if (extra === "护盾") sp = 155',
          'attrMod(caster, "物防", buff)',
          'attrMod(caster, "特防", buff)',
          'shield(caster, sp, { power: true, type: "一般", mod: "体质" })',
          'if (extra === "物攻") attrMod(caster, "物攻", 25)',
          'if (extra === "特攻") attrMod(caster, "特攻", 25)',
          'if (extra === "移动力") status(caster, "宇宙力量·轻身", 3)',
          'hint("宇宙力量：物防、特防 +" + buff + "，获得 " + sp + " 威力护盾（一般，体质）" + (extra !== "无" && extra !== "护盾" ? "；6 环额外效应：" + extra : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 宝石闪爆
  {
    schema: IR_SCHEMA,
    id: 'official.bao-shi-shan-bao',
    name: '宝石闪爆',
    description:
      '2 环 90→150 岩石特殊（12m 受威胁，点半径 3m，5 环 4m）：敏捷豁免失败受伤并 +2 层干燥（3 环 3 层、6 环 5 层），成功修正 -2；4 环失败者额外体质豁免失败目盲 1 回合（6 环 3 回合）；6 环不伤友方。',
    meta: { ring: 2, power: 90, elemType: '岩石', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'const rad = ring >= 5 ? 4 : 3',
          'const dry = ring >= 6 ? 5 : ring >= 3 ? 3 : 2',
          'hint("宝石闪爆：12m 内指定点周围 " + rad + "m 范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 6 && isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "岩石", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "干燥", dry)',
          '    if (ring >= 4 && !save(t, "体质").ok) status(t, "目盲", ring >= 6 ? 3 : 1)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 审判
  {
    schema: IR_SCHEMA,
    id: 'official.shen-pan',
    name: '审判',
    description:
      '1 环（1 动作，6m）：魅力豁免失败获得 5 层诅咒（3 环 10 层、5 环 20 层且成功也 5 层）；必须属于守序侧或善良侧；环数每翻倍多指定 1 个目标。',
    meta: { ring: 1, power: 0, elemType: '光耀', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const cur = ring >= 5 ? 20 : ring >= 3 ? 10 : 5',
          'hint("审判：必须属于守序侧或善良侧才能使用；环数每翻一倍可多指定 1 个目标。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "魅力").ok) status(t, "诅咒", cur)',
          '  else if (ring >= 5) status(t, "诅咒", 5)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 密语
  {
    schema: IR_SCHEMA,
    id: 'official.mi-yu',
    name: '密语',
    description:
      '1 环（每短休 1 次，1 动作，触及）：智力豁免失败则特攻 -25 并进入混乱 3 回合；剧情上可使一次欺瞒或游说检定获得 +2 优势。',
    meta: { ring: 1, power: 0, elemType: '一般', costPP: 30, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "智力").ok) {',
          '    attrMod(t, "特攻", -25)',
          '    status(t, "混乱", 3)',
          '  }',
          '}',
          'hint("剧情：可通过悄悄话透露信息，使当前欺瞒或游说检定获得 +2 优势（可选是否产生招式实际效果）。")'
        ].join('\n')
      }
    ]
  },

  // 寒冰屏障
  {
    schema: IR_SCHEMA,
    id: 'official.han-bing-ping-zhang',
    name: '寒冰屏障',
    description:
      '1 环 80→165 冰护盾（12m，1 动作）：可反应施放（修正 -2）；2 环可选自愿使目标回避 +10 1 回合但期间无法行动且使护盾在结束后移除；3 环受触及内攻击时攻击者 +2 层寒冷；4 环可反应为友方施放（-2）；5 环给予护盾时 2.5m 内敌方体质失败 +2 层寒冷（触发 2 环效果时 5 层且劣势）；6 环特殊效果可延长至 5 回合并每回合治疗（冰感知 -2），每场战斗一次濒死时免费自用（回避 +30）。',
    meta: { ring: 1, power: 80, elemType: '冰', costPP: 30 },
    params: [
      { key: '反应施放', label: '消耗 1 反应施放（伤害修正 -2）', type: 'bool', default: false },
      { key: '自愿回避', label: '2 环：目标自愿获得回避 +10 但期间无法行动（护盾在结束后移除）', type: 'bool', default: false },
      { key: '延长回避', label: '6 环：2 环特殊效果延长至最多 5 回合（每回合开始治疗）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '寒冰屏障·凝滞', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 105, 130, 145, 155, 165][ring] ?? 80',
          'const re = 反应施放',
          'const mod = re ? -2 : 0',
          'if (re) resource(caster, "reaction", -1)',
          'for (const t of targets) {',
          '  shield(t, p, { power: true, type: "冰", modifier: mod })',
          '  if (ring >= 2 && 自愿回避) {',
          '    let turns = 1',
          '    if (ring >= 6 && 延长回避) turns = 5',
          '    else if (t.code === caster.code && !re) turns = 2',
          '    status(t, "寒冰屏障·凝滞", turns)',
          '    hint(t.name + "：自愿回避 +10 " + turns + " 回合，期间无法进行任何其他行动、专注中断，护盾在该回避结束后移除（回避期间护盾即使被击破无法行动仍持续）。")',
          '  }',
          '}',
          'hint("寒冰屏障：给予 " + p + " 威力护盾（冰）" + (re ? "（已消耗 1 反应，伤害修正 -2）" : "") + "。")',
          'if (ring >= 3) hint("3 环：持有该护盾的目标每受到一次来自其触及范围内的攻击掷骰，攻击者获得 2 层寒冷。")',
          'if (ring >= 4) hint("4 环：可在 12m 内友方即将受到伤害时以 1 反应 + PP 对其使用（伤害修正 -2）。")',
          'if (ring >= 5) hint("5 环：给予护盾时目标周围 2.5m 内所有敌方体质豁免失败获得 2 层寒冷（触发 2 环特殊效果时为 5 层且豁免劣势；请手动选择范围内敌人）。")',
          'if (ring >= 6) hint("6 环：2 环特殊效果可延长至 5 回合，期间目标每回合开始（含解除回合）受到来自你的 " + p + " 威力治疗（冰，感知，修正 -2）；每场战斗一次，即将因受击 HP 降至 0 或以下时可无消耗立即对自己使用本招式（强制触发 2 环效果且回避加成改为 +30）。")'
        ].join('\n')
      }
    ]
  },

  // 寒冰箭
  {
    schema: IR_SCHEMA,
    id: 'official.han-bing-jian',
    name: '寒冰箭',
    description:
      '1 环 80→140 冰物理穿刺（12m 受威胁，远程武器普通攻击）：2 环体质豁免失败 +3 层寒冷（5 环 5 层）；4 环额外体质豁免失败 +3 层冻伤（6 环 5 层）；6 环附加寒冷后立即追加寒冷转冻结豁免（DC=层数+15）。',
    meta: { ring: 1, power: 80, elemType: '冰', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const coldL = ring >= 5 ? 5 : 3',
          'const frostL = ring >= 6 ? 5 : 3',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "冰", aspect: "穿刺", upcastBonus: false })',
          '  if (ring >= 2 && !save(t, "体质").ok) {',
          '    status(t, "寒冷", coldL)',
          '    if (ring >= 6) {',
          '      const total = Number(t.status("寒冷")) || 0',
          '      if (total > 0 && !save(t, "体质", { dc: total + 15 }).ok) hint(t.name + "：寒冷转冻结体质豁免（DC " + (total + 15) + "）失败 → 进入冻结（层数不足 20 时寒冷全部消失，请手动处理）。")',
          '    }',
          '  }',
          '  if (ring >= 4 && !save(t, "体质").ok) status(t, "冻伤", frostL)',
          '}',
          'hint("寒冰箭：视为一次远程武器普通攻击。" + (ring >= 3 ? "3 环起可用 1 个攻击动作施放。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 寒冷突击
  {
    schema: IR_SCHEMA,
    id: 'official.han-leng-tu-ji',
    name: '寒冷突击',
    description:
      '1 环 80→140 冰物理钝击（4m，3 环 6m）：消耗等量移动力直线突进至目标身旁（不招致借机）；2 环体质豁免失败 +2 层寒冷（5 环 3 层）；4 环失败还 +3 层冻伤；6 环同时有寒冷与冻伤时攻击优势，起点与终点 1.5m 内其他目标体质失败 +3 层寒冷（每目标最多一次）。',
    meta: { ring: 1, power: 80, elemType: '冰', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const coldL = ring >= 5 ? 3 : 2',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "冰", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 6 && t.hasStatus("寒冷") && t.hasStatus("冻伤")) opts.adv = 1',
          '  damage(t, p, opts)',
          '  if (ring >= 2 && !save(t, "体质").ok) status(t, "寒冷", coldL)',
          '  if (ring >= 4 && !save(t, "体质").ok) status(t, "冻伤", 3)',
          '}',
          'hint("寒冷突击：" + (ring >= 3 ? "6m" : "4m") + " 内目标；消耗等量移动力直线突进至目标身旁（不招致借机攻击）。" + (ring >= 6 ? "6 环：目标同时拥有寒冷与冻伤时攻击获得优势；位移起点与终点周围 1.5m 其他目标体质豁免失败获得 3 层寒冷（同一目标最多一次，请手动结算）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 寒冷诅咒
  {
    schema: IR_SCHEMA,
    id: 'official.han-leng-zu-zhou',
    name: '寒冷诅咒',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次，6m，6 环 12m）：智力豁免失败特攻 -35（3 环 -45、6 环 -70）；豁免成功则本次使用次数不被消耗；4 环起失败者本场战斗下一次攻击具有劣势。',
    meta: { ring: 1, power: 0, elemType: '冰', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const drop = ring >= 6 ? 70 : ring >= 3 ? 45 : 35',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "智力").ok) {',
          '    attrMod(t, "特攻", -drop)',
          '    if (ring >= 4) hint(t.name + "：4 环 — 本场战斗其下一次攻击具有劣势。")',
          '  } else {',
          '    hint(t.name + " 智力豁免成功：本招式本次使用次数不会被消耗（请手动返还次数）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 封印
  {
    schema: IR_SCHEMA,
    id: 'official.feng-yin',
    name: '封印',
    description:
      '1 环（12m，专注至多 1 分钟）：魅力豁免失败进入「封印」（不能使用种族招式，每回合开始可再豁免）；3 环可同时封印至多 2 个目标且无法专注并中断原有专注；5 环至多 3 个目标且其攻击你时劣势、你因此专注豁免具有优势。',
    meta: { ring: 1, power: 0, elemType: '超能力', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '封印', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const maxT = ring >= 5 ? 3 : ring >= 3 ? 2 : 1',
          'concentrate(caster)',
          'hint("封印：最多同时指定 " + maxT + " 个目标（请只选中至多 " + maxT + " 个）。被封印期间不能使用任何种族招式（可使用职业法术）。" + (ring >= 3 ? "3 环起被封印期间无法进行任何专注，原有专注直接中断。" : "") + (ring >= 5 ? "5 环：被封印目标攻击你时具有劣势，你对由此导致的专注豁免具有优势。" : ""))',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "魅力").ok) {',
          '    status(t, "封印", 10)',
          '    if (ring >= 3 && t.concentrating) endConcentrate(t)',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  for (const c of allCreatures()) {',
          '    if (c.hasStatus("封印")) removeStatus(c, "封印")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 尖刺臂
  {
    schema: IR_SCHEMA,
    id: 'official.jian-ci-bi',
    name: '尖刺臂',
    description:
      '1 环 115→230 草物理穿刺（触及）：敏捷豁免失败受伤 +2 层流血（4 环 3 层，上限 10），成功修正 -2；2 环起受伤者额外感知豁免失败 +2 层畏缩（5 环 3 层），对畏缩目标 +0.5；3 环可用攻击动作；6 环可反应格挡（90 PP，受伤 -1，来自触及内则反击同威力草物理穿刺 -2）。',
    meta: { ring: 1, power: 115, elemType: '草', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 115, 150, 180, 200, 220, 230][ring] ?? 115',
          'const bleed = ring >= 4 ? 3 : 2',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  const mod = (sv.ok ? -2 : 0) + (t.hasStatus("畏缩") ? 0.5 : 0)',
          '  damage(t, p, { type: "草", aspect: "穿刺", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (!sv.ok) status(t, "流血", bleed)',
          '  if (ring >= 2 && !save(t, "感知").ok) status(t, "畏缩", ring >= 5 ? 3 : 2)',
          '}',
          'hint("尖刺臂：流血最多累加至 10 层；2 环起对畏缩目标伤害修正 +0.5。" + (ring >= 3 ? "3 环起可用 1 个攻击动作施放。" : "") + (ring >= 6 ? "6 环：即将受到攻击时可以 1 个反应 + 90 PP 举臂格挡，该次攻击你所受伤害修正 -1；若来自触及范围，每个攻击掷骰伤害还对其造成一次同威力草物理穿刺反击（修正 -2）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 尖刺防守
  {
    schema: IR_SCHEMA,
    id: 'official.jian-ci-fang-shou',
    name: '尖刺防守',
    description:
      '2 环反应（每短休 1 次，自身，与守住类共用次数）：进入「尖刺防守」至下回合开始：回避 +20、物防与特防无法被降低；若攻击来自触及内，每个攻击掷骰后攻击者受 200 威力草物理穿刺状态伤害。',
    meta: { ring: 2, power: 200, elemType: '草', psType: '物理', costPP: 60, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '尖刺防守', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -20, lockDefense: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "尖刺防守", 1)',
          'hint("尖刺防守：进入「尖刺防守」状态至你下回合开始：回避 +20（已用 underAttackMdf -20 近似）、物防与特防无法被降低（lockDefense）；若攻击来自你的触及范围内，每个攻击掷骰后攻击者受到 200 威力草物理穿刺状态伤害（已通过受击反应自动结算）。本招式与守住及等价招式共用每短休使用次数上限（请手动共享次数）。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (target.code === caster.code && target.hasStatus("尖刺防守") && attacker && attacker.code !== caster.code) {',
          '  if (distance(attacker, caster) <= 1.5) {',
          '    damage(attacker, 200, { type: "草", aspect: "穿刺", noAttackRoll: true, upcastBonus: false })',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 尖石攻击
  {
    schema: IR_SCHEMA,
    id: 'official.jian-shi-gong-ji',
    name: '尖石攻击',
    description:
      '1 环 75→130 岩石物理穿刺（触及，优势）：2 环预备获普通攻击；3 环可选 6m 点 2m 范围石阵形态（敏捷豁免失败 -1 修正、成功 -3 修正）并生成 3 回合「岩刃场地」（内普通攻击与本招式 +1 优势）；4 环体质豁免失败 +3 层流血；5 环场地内普通攻击命中减值无效；6 环可选不伤队友、场地为困难地形并可突进至施法点。',
    meta: { ring: 1, power: 75, elemType: '岩石', psType: '物理', costPP: 30 },
    params: [
      { key: '石阵形态', label: '3 环：改为 6m 内指定点 2m 范围所有目标（敏捷豁免失败 -1、成功 -3 修正）并生成岩刃场地 3 回合', type: 'bool', default: false },
      { key: '不伤队友', label: '6 环：不对你和队友造成影响', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 85, 100, 110, 120, 130][ring] ?? 75',
          'const field = ring >= 3 && 石阵形态',
          'if (field) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  hint("尖石攻击（石阵形态）：6m 内指定点 2m 范围内所有目标（请选中范围内目标）。")',
          '  for (const t of targets) {',
          '    if (t.code === caster.code) continue',
          '    if (ring >= 6 && 不伤队友 && isAlly(caster, t)) continue',
          '    const sv = save(t, "敏捷")',
          '    damage(t, p, { type: "岩石", aspect: "穿刺", noAttackRoll: true, modifier: sv.ok ? -3 : -1, upcastBonus: false })',
          '    if (ring >= 4 && !save(t, "体质").ok) status(t, "流血", 3)',
          '  }',
          '  zone.create({ name: "岩刃场地", radius: 2, center: centerPt, rounds: 3, maxPerOwner: 1 })',
          '  hint("岩刃场地：已生成（半径 2m，3 回合，同一施术者最多 1 片）；范围内你的尖石攻击：普通攻击与本招式的常规攻击形式获得 +1 优势；5 环起普通攻击在场地内命中减值无效；6 环视为困难地形（对近地飞行生物也生效，不含高空飞行），并可消耗等量移动力突进至施法点（未被占据，不招致借机）后再造成伤害并展开场地。")',
          '} else {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || isAlly(caster, t)) continue',
          '    damage(t, p, { type: "岩石", aspect: "穿刺", adv: 1, upcastBonus: false })',
          '    if (ring >= 4 && !save(t, "体质").ok) status(t, "流血", 3)',
          '  }',
          '  hint("尖石攻击：触及内目标，攻击具有优势；流血最多累加至 10 层。" + (ring >= 2 ? "2 环起预备时自动获得 2 环固有招式「尖石攻击：普通攻击」，解除预备时移除。" : "") + (ring >= 5 ? "5 环：普通攻击在岩刃场地里发动攻击时命中减值无效。" : ""))',
          '}'
        ].join('\n')
      }
    ]
  },

  // 尖石攻击：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.jian-shi-gong-ji-pu-tong-gong-ji',
    name: '尖石攻击：普通攻击',
    description: '2 环 110→175 岩石物理穿刺（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '岩石', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  damage(t, p, { type: "岩石", aspect: "穿刺", upcastBonus: false })',
          '}',
          'hint("尖石攻击：普通攻击：视为一次近战徒手或近战武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 屏障猛攻
  {
    schema: IR_SCHEMA,
    id: 'official.ping-zhang-meng-gong',
    name: '屏障猛攻',
    description:
      '1 环 100→175 超能力物理钝击（触及）：1 附赠动作专注至多 10 回合（盾牌回避 +2，3 环 +3、5 环 +4；无盾时生成不可缴械精神盾），专注期间可用 1 动作再付 PP 盾击；2 环可获物防 +20（每短休 1 次）；4/6 环按护盾量（每 5% 最大 HP 的护盾 +0.1/+0.2，至多 +2）增伤；6 环增伤 ≥+1 时目标体质豁免失败昏迷 1 回合。',
    meta: { ring: 1, power: 100, elemType: '超能力', psType: '物理', costPP: 30 },
    params: [
      { key: '开启专注', label: '以 1 附赠动作开启专注（不进行盾击）', type: 'bool', default: false },
      { key: '物防强化', label: '2 环：每短休一次，获得物防 +20', type: 'bool', default: false },
      { key: '护盾百分比', label: '4/6 环：当前护盾量相当于最大 HP 的百分比（每 5% 增伤 +0.1/+0.2，至多 +2）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'if (开启专注) {',
          '  concentrate(caster)',
          '  if (ring >= 2 && 物防强化) attrMod(caster, "物防", 20)',
          '  hint("屏障猛攻：专注至多 10 回合，将力量注入盾牌（已开启专注" + (ring >= 2 && 物防强化 ? "，物防 +20" : "") + "）。专注期间可用 1 动作并再次消耗 PP 对触及内目标盾击（" + p + " 威力超能力物理钝击）。无盾且副手空位时生成精神盾（回避 +" + (ring >= 5 ? 4 : ring >= 3 ? 3 : 2) + "，专注结束时消失、不可缴械）；3 环起原持盾额外回避 +" + (ring >= 5 ? 2 : 1) + "。")',
          '} else {',
          '  const step = ring >= 6 ? 0.2 : 0.1',
          '  const pct = Math.max(0, Number(护盾百分比) || 0)',
          '  const bonus = Math.min(2, Math.floor(pct / 5) * step)',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || isAlly(caster, t)) continue',
          '    damage(t, p, { type: "超能力", aspect: "钝击", modifier: bonus, upcastBonus: false })',
          '    if (ring >= 6 && bonus >= 1 && !t.hasStatus("昏迷") && !save(t, "体质").ok) status(t, "昏迷", 1)',
          '  }',
          '  hint("屏障猛攻（盾击）：造成 " + p + " 威力超能力物理钝击，伤害修正 +" + bonus + "（每有相当于最大 HP 5% 的护盾 +" + step + "，至多 +2）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 属性析出
  {
    schema: IR_SCHEMA,
    id: 'official.shu-xing-xi-chu',
    name: '属性析出',
    description:
      '2 环（1 附赠动作，自身，2 回合）：本回合下一个造成一般属性伤害的招式变为自选属性伤害（属性一致加成也变为该属性）；4 环可选保留一般属性一致加成；6 环可专注至多 10 回合（被打断也至少存在 2 回合），期间所有造成一般属性伤害的招式均变该属性，可用附赠动作不耗 PP 重选。',
    meta: { ring: 2, power: 0, elemType: '一般', costPP: 60 },
    params: [
      { key: '属性', label: '析出的属性（如 火/水/电/冰/龙 等）', type: 'string', default: '火' },
      { key: '保持专注', label: '6 环：保持专注至多 10 回合（期间所有一般属性伤害招式变为该属性）', type: 'bool', default: false }
    ],
    vars: [{ key: '析出属性', label: '当前析出的属性', scope: 'caster', initial: '', lifetime: 'encounter' }],
    target: { mode: 'self' },
    statuses: [
      { name: '属性析出', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const elem = String(属性) || "火"',
          'vars.析出属性 = elem',
          'const keep = ring >= 6 && 保持专注',
          'if (keep) concentrate(caster)',
          'status(caster, "属性析出", keep ? 10 : 2)',
          'hint("属性析出：接下来" + (keep ? "（专注期间所有）" : "本回合下一个") + "造成一般属性伤害的招式将改为造成「" + elem + "」属性伤害（属性一致加成也变为该属性）。" + (ring >= 4 ? "4 环：该招式也可选择继续使用一般属性的属性一致加成。" : "") + (keep ? "专注至多 10 回合（被中途打断也至少存在 2 回合）；可用 1 附赠动作不消耗 PP 重新选择属性。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 岩斧
  {
    schema: IR_SCHEMA,
    id: 'official.yan-fu',
    name: '岩斧',
    description:
      '1 环（1 附赠动作，自身，专注至多 1 分钟）：凝聚岩石斧（战斧，5 回合，视为熟练；单手 95/110 双手 110/125，每升一环各 +5，岩石物理挥砍，享岩石一致加成）；3 环可投掷/重召；4 环命中减值无效；5 环专注豁免优势；6 环可变大触及 +1m 并顺劈（前方两倍宽、触及远范围，修正 -2）。',
    meta: { ring: 1, power: 110, elemType: '岩石', psType: '物理', costPP: 30 },
    params: [{ key: '握持', label: '武器握持方式：「单手」或「双手」', type: 'string', default: '双手' }],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '岩斧', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const one = [0, 95, 110, 125, 140, 150, 160][ring] ?? 95',
          'const two = [0, 110, 125, 140, 155, 165, 175][ring] ?? 110',
          'const grip = String(握持) === "单手" ? "单手" : "双手"',
          'const p = grip === "单手" ? one : two',
          'concentrate(caster)',
          'status(caster, "岩斧", 5)',
          'hint("岩斧：1 附赠动作凝聚岩石斧（战斧，存在 5 回合，视为拥有熟练；两用武器，单手 " + one + " / 双手 " + two + " 岩石物理挥砍，享岩石属性一致加成）；当前握持：" + grip + "（" + p + "）。若主/副手已有战斧类武器则改为 1 分钟内替换其效果。" + (ring >= 2 ? "2 环：攻击无视目标挥砍抗性。" : "") + (ring >= 3 ? "3 环：武器获得投掷标签；不在手中时可随时用 1 附赠动作重新生成（原斧消失）。" : "") + (ring >= 4 ? "4 环：用本武器攻击时命中减值无效。" : "") + (ring >= 5 ? "5 环：对本招式的专注豁免具有优势。" : "") + (ring >= 6 ? "6 环：可选择让岩斧变大（触及 +1m）；普通攻击时可顺劈前方两倍宽、触及远范围内所有目标（修正 -2）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 岩灵箭
  {
    schema: IR_SCHEMA,
    id: 'official.yan-ling-jian',
    name: '岩灵箭',
    description:
      '1 环 80→140 岩石物理穿刺（12m 受威胁，远程武器普通攻击）：2 环体质豁免失败 +2 层干燥；4 环额外体质豁免失败 +2 层流血；5 环沙尘暴 ≥5 层时射程 24m、无视阻挡寻路且攻击原始掷骰至少 5；6 环可选崩裂（1.5m 内除目标其他目标也受伤，修正额外 -4）。',
    meta: { ring: 1, power: 80, elemType: '岩石', psType: '物理', costPP: 30 },
    params: [{ key: '崩裂', label: '6 环：命中后崩裂，同时攻击 1.5m 范围内除目标外的其他目标（伤害修正额外 -4）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const sand = (Number(env.get("沙尘暴")) || 0) >= 5',
          'const main = targets[0]',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (t.code === caster.code) continue',
          '  const isMain = main && t.code === main.code',
          '  if (!isMain && !(ring >= 6 && 崩裂)) continue',
          '  const opts = { type: "岩石", aspect: "穿刺", modifier: isMain ? 0 : -4, upcastBonus: false }',
          '  if (ring >= 5 && sand && isMain) opts.naturalFloor = 5',
          '  damage(t, p, opts)',
          '  if (isMain) {',
          '    if (ring >= 2 && !save(t, "体质").ok) status(t, "干燥", 2)',
          '    if (ring >= 4 && !save(t, "体质").ok) status(t, "流血", 2)',
          '  }',
          '}',
          'hint("岩灵箭：视为一次远程武器普通攻击。3 环起可用 1 个攻击动作施放。" + (ring >= 5 && sand ? "当前沙尘暴 ≥5 层：施法距离 24m、可无视阻挡寻路并忽视掩护、攻击原始掷骰至少 5。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 岩石封锁
  {
    schema: IR_SCHEMA,
    id: 'official.yan-shi-feng-suo',
    name: '岩石封锁',
    description:
      '1 环 65（2 环 85）岩石物理钝击（6m 受威胁）：敏捷豁免失败陷入倒地；2 环可选对未占据空间创造 1m×1m×2m 实心岩石障碍物（HP 为你最大 HP 一半，复制战斗数据，岩石属性，阻挡视线提供掩护，长休后消失；每比 2 环高两环可多创造 1 个，相距不超 6m）。',
    meta: { ring: 1, power: 65, elemType: '岩石', psType: '物理', costPP: 30 },
    params: [{ key: '障碍形态', label: '2 环：不攻击，改为对 6m 内未占据空间创造实心岩石障碍物', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 2 ? 85 : 65',
          'if (ring >= 2 && 障碍形态) {',
          '  const count = 1 + Math.floor(Math.max(0, ring - 2) / 2)',
          '  hint("岩石封锁（障碍形态）：在 6m 内未被占据空间创造 " + count + " 个 1m×1m×2m 实心岩石障碍物（相互距离不超 6m；阻挡视线并提供掩护，斜向连接也无法直接穿过）。障碍物 HP/最大 HP 为你最大 HP 的一半、PP 0、复制你的战斗数据、岩石属性（含岩石抗性易伤与钝击易伤）；长休后消失；可在自己回合无消耗直接破坏。")',
          '} else {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || isAlly(caster, t)) continue',
          '    damage(t, p, { type: "岩石", aspect: "钝击", upcastBonus: false })',
          '    if (!save(t, "敏捷").ok) status(t, "倒地", 1)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  }
]
