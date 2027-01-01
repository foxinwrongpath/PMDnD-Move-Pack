/**
 * 批次 21（20 招）：冻寒冲锋 / 击掌奇袭 / 制裁光砾 / 刷刷茶炮 / 劈瓦 / 力场护盾 / 力量宝石 /
 * 力量戏法 / 力量转换 / 加农光炮 / 加农水炮 / 勇气填充 / 勇鸟猛攻 / 十字剪 / 十字毒刃 /
 * 千变万花 / 千变万花：传奇动作 / 千波激荡 / 千箭齐发 / 双光束。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_21: MoveProgram[] = [
  // 冻寒冲锋
  {
    schema: IR_SCHEMA,
    id: 'official.dong-han-chong-feng',
    name: '冻寒冲锋',
    description:
      '4 环 145→165 黯蚀物理钝击（6m，1 动作）：消耗等量移动力沿任意轨迹冲锋至目标处（不招致借机），对第一个目标造成伤害；魅力豁免失败 +3 层溶解；命中则自身受同威力无属性物理钝击（修正 -4）；5 环起可继续冲锋（每个后续目标敏捷豁免失败受攻击修正 -2，不触发额外效果，自伤改 -6）；6 环可用跳跃，可多次伤害同一目标（间隔 3m）。',
    meta: { ring: 4, power: 145, elemType: '黯蚀', psType: '物理', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 145, 155, 165][ring] ?? 145',
          'const main = targets[0]',
          'if (main) {',
          '  const r = damage(main, p, { type: "黯蚀", aspect: "钝击", upcastBonus: false })',
          '  if (!save(main, "魅力").ok) status(main, "溶解", 3)',
          '  if (r.hit) {',
          '    damage(caster, p, { type: "无属性", aspect: "钝击", noAttackRoll: true, modifier: -4, upcastBonus: false })',
          '    hint("冻寒冲锋：命中 " + main.name + "，自身受到 " + p + " 威力无属性物理钝击伤害（修正 -4）。")',
          '  }',
          '}',
          'if (ring >= 5) {',
          '  for (let i = 1; i < targets.length; i++) {',
          '    const o = targets[i]',
          '    if (o.code === caster.code || isAlly(caster, o)) continue',
          '    if (save(o, "敏捷").ok) { hint(o.name + " 敏捷豁免成功：不受本招式伤害。"); continue }',
          '    const r2 = damage(o, p, { type: "黯蚀", aspect: "钝击", modifier: -2, upcastBonus: false })',
          '    if (r2.hit) damage(caster, p, { type: "无属性", aspect: "钝击", noAttackRoll: true, modifier: -6, upcastBonus: false })',
          '  }',
          '  hint("冻寒冲锋 5 环：撞到第一个目标后可继续消耗等量移动力冲锋且不再停下（列表其余目标依次判定：敏捷豁免失败受攻击修正 -2 且不触发其余附加效果，自伤修正改 -6；每个目标每次施放仅被攻击一次）。")',
          '}',
          'hint("冻寒冲锋：6m 内任意轨迹冲锋至第一个目标（列表第一个），消耗等量移动力，不招致借机攻击，不能超出施法距离。" + (ring >= 6 ? "6 环：冲锋期间可不消耗附赠动作使用跳跃（长度/高度不限但不能超出施法距离）；同一目标可多次伤害，但需在上次撞到后至少再冲锋 3m。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 击掌奇袭
  {
    schema: IR_SCHEMA,
    id: 'official.ji-zhang-qi-xi',
    name: '击掌奇袭',
    description:
      '1 环 65 一般物理钝击（触及，1 动作或 1 反应借机攻击）：若在战斗第一轮发动或以借机攻击发动，命中后目标感知豁免失败则震慑 1 回合（移动力 0m 且无法被增加）；目标本场战斗曾被任何来源的击掌奇袭命中过则本次豁免具有优势。',
    meta: { ring: 1, power: 65, elemType: '一般', psType: '物理', costPP: 30 },
    params: [
      { key: '战斗第一轮', label: '在战斗第一轮发动', type: 'bool', default: false },
      { key: '借机攻击', label: '以 1 个反应作为借机攻击发动', type: 'bool', default: false },
      { key: '曾被击掌奇袭', label: '目标本场战斗曾被任何来源的击掌奇袭命中过（本次感知豁免具有优势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, 65, { type: "一般", aspect: "钝击", upcastBonus: false })',
          '  if (战斗第一轮 || 借机攻击) {',
          '    const svOpts = {}',
          '    if (曾被击掌奇袭) svOpts.adv = 1',
          '    if (!save(t, "感知", svOpts).ok) {',
          '      status(t, "震慑", 1)',
          '      hint(t.name + "：震慑 1 回合，移动力变为 0m 且无法被任何方式增加。")',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 制裁光砾
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-cai-guang-li',
    name: '制裁光砾',
    description:
      '1 环 70→140 一般特殊钝击（6m，不受受威胁影响）：2 环起攻击能力可选物攻/特攻/物防/特防；4 环可选物理/特殊伤害；5 环可选性相（无性相/钝击/穿刺/挥砍，物理不可无性相）；6 环属性相克修正至少 +0；属性与伤害属性可随携带石板变化。',
    meta: { ring: 1, power: 70, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [
      { key: '属性', label: '伤害/属性一致属性（随携带或装备的石板变化，默认一般）', type: 'string', default: '一般' },
      { key: '攻击能力', label: '2 环起：攻击使用的能力值「物攻」/「特攻」/「物防」/「特防」', type: 'string', default: '特攻' },
      { key: '伤害类别', label: '4 环起：选择「特殊」或「物理」伤害', type: 'string', default: '特殊' },
      { key: '性相', label: '5 环起：伤害性相「钝击」/「无性相」/「穿刺」/「挥砍」', type: 'string', default: '钝击' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const elem = String(属性) || "一般"',
          'const atkList = ["物攻", "特攻", "物防", "特防"]',
          'const atk = atkList.indexOf(String(攻击能力)) >= 0 ? String(攻击能力) : "特攻"',
          'const phys = ring >= 4 && String(伤害类别) === "物理"',
          'const aspList = ["钝击", "无性相", "穿刺", "挥砍"]',
          'const asp = aspList.indexOf(String(性相)) >= 0 ? String(性相) : "钝击"',
          'for (const t of targets) {',
          '  const opts = { type: elem, upcastBonus: false, ignoreMissPenalty: true }',
          '  opts.attack = atk',
          '  opts.def = phys ? "物防" : "特防"',
          '  if (ring >= 5 && asp !== "无性相") opts.aspect = asp',
          '  if (ring < 5) opts.aspect = "钝击"',
          '  damage(t, p, opts)',
          '}',
          'hint("制裁光砾：不受受威胁状态影响；3 环起施法属性可为六项任意属性；6 环起属性相克带来的伤害修正至少为 +0。")'
        ].join('\n')
      }
    ]
  },

  // 刷刷茶炮
  {
    schema: IR_SCHEMA,
    id: 'official.shua-shua-cha-pao',
    name: '刷刷茶炮',
    description:
      '1 环 60→130 草特殊（12m 受威胁，目标点半径 2m，3 环 3m、5 环 4m）：敏捷豁免失败受伤并 +2 层灼伤（4 环 3 层、6 环 5 层），成功修正 -2；造成有效伤害的一半用于治疗自身（3 环可转移给触及内友方；6 环范围内灼伤合计 ≥6 时攻击优势且治疗 100%）；2 环可选不伤友方。',
    meta: { ring: 1, power: 60, elemType: '草', psType: '特殊', costPP: 30 },
    params: [
      { key: '不伤友方', label: '2 环：不对友方造成影响', type: 'bool', default: false },
      { key: '转移治疗', label: '3 环：将治疗量整体转移给触及内一名友方（请手动结算）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 60, 80, 100, 110, 120, 130][ring] ?? 60',
          'const rad = ring >= 5 ? 4 : ring >= 3 ? 3 : 2',
          'const burn = ring >= 6 ? 5 : ring >= 4 ? 3 : 2',
          'let pool = 0',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 2 && 不伤友方 && isAlly(caster, t)) continue',
          '  pool += (Number(t.status("灼伤")) || 0) + (Number(t.status("严重灼伤")) || 0) * 20',
          '}',
          'const boost = ring >= 6 && pool >= 6',
          'let total = 0',
          'hint("刷刷茶炮：12m 内指定点周围 " + rad + "m 范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 2 && 不伤友方 && isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  const opts = { type: "草", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false }',
          '  if (boost) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (r.damage > 0) total += r.damage',
          '  if (!sv.ok) status(t, "灼伤", burn)',
          '}',
          'if (boost) hint("6 环：范围内灼伤合计 " + pool + " ≥ 6 → 本招式攻击获得优势，治疗量改为有效伤害的 100%。")',
          'const healAmt = Math.floor(total * (boost ? 1 : 0.5))',
          'if (healAmt > 0) {',
          '  if (ring >= 3 && 转移治疗) hint("3 环：本次可治疗量 " + healAmt + "，请整体转移给你触及范围内的一名友方（不治疗自己）。")',
          '  else {',
          '    heal(caster, healAmt)',
          '    hint("刷刷茶炮：造成有效伤害 " + total + " → 治疗自身 " + healAmt + "。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 劈瓦
  {
    schema: IR_SCHEMA,
    id: 'official.pi-wa',
    name: '劈瓦',
    description:
      '2 环 110→175 格斗物理挥砍（触及）：视为近战徒手攻击；对护盾每 1 点伤害消耗 2 点（4 环 3 点）护盾 HP，溢出伤害不转移；可击破环位不高于本招式的屏障（低于时施法属性对抗检定，获屏障环位加值）；3 环起目标物防或特防高于基准则 +0.5（5 环每项各 +0.5）；6 环减少目标 HP 且其物防/特防高于 0 则体质豁免失败清零（击破护盾/屏障时豁免劣势）。',
    meta: { ring: 2, power: 110, elemType: '格斗', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const pd = levelOf(t, "物防") > levelBaseOf(t, "物防")',
          '  const sd = levelOf(t, "特防") > levelBaseOf(t, "特防")',
          '  let mod = 0',
          '  if (ring >= 5) mod = (pd ? 0.5 : 0) + (sd ? 0.5 : 0)',
          '  else if (ring >= 3 && (pd || sd)) mod = 0.5',
          '  const opts = { type: "格斗", aspect: "挥砍", modifier: mod, shieldRatio: ring >= 4 ? 3 : 2, upcastBonus: false }',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 6 && r.damage > 0) {',
          '    const pd2 = levelOf(t, "物防") > 0',
          '    const sd2 = levelOf(t, "特防") > 0',
          '    if (pd2 || sd2) {',
          '      const svOpts = {}',
          '      if (r.shieldAbsorbed > 0) svOpts.dis = 1',
          '      if (!save(t, "体质", svOpts).ok) {',
          '        if (pd2) levelMod(t, "物防", -levelOf(t, "物防"))',
          '        if (sd2) levelMod(t, "特防", -levelOf(t, "特防"))',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("劈瓦：视为一次近战徒手攻击；对护盾每 1 点伤害消耗 " + (ring >= 4 ? 3 : 2) + " 点护盾 HP（溢出伤害不转移到本体）；对环位不高于本招式的魔法/物理屏障可直接击破，低于时需进行施法属性对抗检定（对方获屏障环位加值；无施法者由 DM 决定）。")'
        ].join('\n')
      }
    ]
  },

  // 力场护盾
  {
    schema: IR_SCHEMA,
    id: 'official.li-chang-hu-dun',
    name: '力场护盾',
    description:
      '3 环 100→130 力场护盾（自身周围 3m 友方含自己，5 环 6m）：力场属性一致加成 ≥30 时可消耗全部使护盾修正 +2；4 环起持有护盾受到的非状态伤害修正 -1；6 环附加时选择钝击/挥砍/穿刺之一使持有者获得 +2 抗性，且消耗的力场一致加成改为 10 回合恢复（每受一次敌方攻击伤害额外 -1 回合）。',
    meta: { ring: 3, power: 100, elemType: '力场', costPP: 90 },
    params: [
      { key: '消耗力场一致', label: '力场属性一致加成 ≥30：消耗全部力场属性一致加成，护盾伤害修正 +2', type: 'bool', default: false },
      { key: '护盾抗性', label: '6 环：选择「无」/「钝击」/「挥砍」/「穿刺」（持有者对应对应对抗 +2 抗性）', type: 'string', default: '无' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 100, 110, 120, 130][ring] ?? 100',
          'const rad = ring >= 5 ? 6 : 3',
          'const mod = ring >= 3 && 消耗力场一致 ? 2 : 0',
          'hint("力场护盾：自身周围 " + rad + "m 内所有友方（含自己，请选中范围内友方）。")',
          'for (const t of targets) {',
          '  shield(t, p, { power: true, type: "力场", modifier: mod })',
          '  if (ring >= 6 && ["钝击", "挥砍", "穿刺"].indexOf(String(护盾抗性)) >= 0) {',
          '    hint(t.name + "：附加护盾时选择了「" + String(护盾抗性) + "」→ 持有该护盾时对此类伤害获得 +2 抗性（请手动应用属性抗性）。")',
          '  }',
          '}',
          'hint("力场护盾：给予 " + p + " 威力护盾（力场）" + (mod > 0 ? "（已消耗全部力场属性一致加成，护盾修正 +2；力场一致加成可在长休/短休后恢复）" : "") + "。" + (ring >= 4 ? "4 环起持有该护盾时受到的所有非状态伤害修正 -1。" : "") + (ring >= 6 ? "6 环：消耗的力场一致加成改为 10 回合恢复，持有该护盾期间每受到一次敌方攻击掷骰伤害，恢复时间额外 -1 回合。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 力量宝石
  {
    schema: IR_SCHEMA,
    id: 'official.li-liang-bao-shi',
    name: '力量宝石',
    description:
      '1 环 80→140 岩石特殊钝击（12m 受威胁）：2 环可附赠动作赋予某属性力量，追加同威力该属性伤害（修正 -8，仍用岩石一致）；岩石属性强化且无其他属性时修正 +0.5；3 环起该属性强化首次攻击优势；6 环魅力豁免失败按属性附加对应状态（见手册对照表），并可用攻击动作。',
    meta: { ring: 1, power: 80, elemType: '岩石', psType: '特殊', costPP: 30 },
    params: [
      { key: '强化属性', label: '2 环起：附加力量的属性（「无」或任意属性名，如 火/水/电/岩石 等）', type: 'string', default: '无' },
      { key: '强化生效', label: '2 环：已消耗 1 附赠动作并满足一致加成/受击/使用过等触发条件', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const elem = String(强化属性)',
          'const active = ring >= 2 && 强化生效 && elem !== "无"',
          'const stMap = { "一般": "看破", "格斗": "看破", "力场": "共振", "钢": "共振", "飞行": "寒冷", "水": "寒冷", "冰": "寒冷", "毒": "腐蚀", "酸": "腐蚀", "地面": "干燥", "火": "干燥", "虫": "信息素", "幽灵": "恍惚", "恶": "恍惚", "草": "束缚", "电": "麻痹", "超能力": "困惑", "龙": "畏缩", "妖精": "迷离", "光耀": "诅咒", "黯蚀": "诅咒" }',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const rockOnly = active && elem === "岩石"',
          '  damage(t, p, { type: "岩石", aspect: "钝击", modifier: rockOnly ? 0.5 : 0, upcastBonus: false })',
          '  if (active && elem !== "岩石") damage(t, p, { type: elem, aspect: "钝击", modifier: -8, upcastBonus: false })',
          '  if (ring >= 6 && elem !== "无") {',
          '    if (!save(t, "魅力").ok) {',
          '      const stName = stMap[elem]',
          '      if (stName === "束缚") status(t, "束缚", 1)',
          '      else if (stName) status(t, stName, 3)',
          '    }',
          '  }',
          '}',
          'if (active) hint("力量宝石：附加「" + elem + "」属性力量 → 追加同威力该属性伤害（伤害修正 -8，仍使用岩石属性一致加成）" + (elem === "岩石" ? "；岩石属性强化且未附加其他属性 → 伤害修正 +0.5" : "") + "。")',
          'if (ring >= 3) hint("3 环：本场战斗中某种属性强化版本首次使用时攻击获得优势；每使用 3 次其他属性强化版本后刷新该次数。4 环起受到过该属性伤害即可触发；5 环起使用过该属性招式/法术即可触发。")',
          'if (ring >= 6) hint("6 环：可根据附加属性使目标魅力豁免失败后获得对应状态（对照表见手册）；可用 1 个攻击动作施放本招式。")'
        ].join('\n')
      }
    ]
  },

  // 力量戏法
  {
    schema: IR_SCHEMA,
    id: 'official.li-liang-xi-fa',
    name: '力量戏法',
    description:
      '2 环（1 动作，自身，专注持续 1 分钟）：进入「力量戏法」状态——仅在与自身相关的伤害计算中，物攻与物防互换。',
    meta: { ring: 2, power: 0, elemType: '超能力', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '力量戏法', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'status(caster, "力量戏法", 10)',
          'hint("力量戏法：专注 1 分钟；状态期间仅在与自身相关的伤害计算中，原本使用物攻的地方改为物防，原本使用物防的地方改为物攻（请手动按此结算）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && caster.hasStatus("力量戏法")) removeStatus(caster, "力量戏法")'
        ].join('\n')
      }
    ]
  },

  // 力量转换
  {
    schema: IR_SCHEMA,
    id: 'official.li-liang-zhuan-huan',
    name: '力量转换',
    description:
      '2 环（1 动作，触及）：选择物攻/物防或特攻/特防一组，将目标该组两项能力变化等级相加平分（向下取整并调整到 5 的倍数）；非自愿目标魅力豁免成功则不受影响。',
    meta: { ring: 2, power: 0, elemType: '一般', costPP: 60 },
    params: [{ key: '组', label: '选择「物攻物防」或「特攻特防」', type: 'string', default: '物攻物防' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const pair = String(组) === "特攻特防" ? ["特攻", "特防"] : ["物攻", "物防"]',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (!isAlly(caster, t) && save(t, "魅力").ok) { hint(t.name + " 魅力豁免成功：力量转换未生效。"); continue }',
          '  const a = levelOf(t, pair[0])',
          '  const b = levelOf(t, pair[1])',
          '  const avg = Math.floor((a + b) / 2)',
          '  const v = Math.floor(avg / 5) * 5',
          '  levelMod(t, pair[0], v - a)',
          '  levelMod(t, pair[1], v - b)',
          '  hint(t.name + "：力量转换（" + pair[0] + " " + a + " / " + pair[1] + " " + b + "）→ 两者平分取 " + v + "（若需朝各自基准调整为其他 5 的倍数请手动修正）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 加农光炮
  {
    schema: IR_SCHEMA,
    id: 'official.jia-nong-guang-pao',
    name: '加农光炮',
    description:
      '1 环 80→140 钢特殊（12m 受威胁）：2 环起感知豁免失败 +3 层共振（5 环 5 层）；3 环起魅力豁免失败特防 -20；4 环可用攻击动作；6 环自身能力强化每合计 +20 共振 +1 层、特防下降 +5，合计 +60 时目标全部豁免劣势。',
    meta: { ring: 1, power: 80, elemType: '钢', psType: '特殊', costPP: 30 },
    params: [{ key: '自身强化合计', label: '6 环：你身上能力变化等级的正向强化合计（每 +20 使共振 +1 层、特防下降 +5；≥60 时目标豁免劣势）', type: 'number', default: 0 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const buff = ring >= 6 ? Math.max(0, Number(自身强化合计) || 0) : 0',
          'const extra = Math.floor(buff / 20)',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "钢", upcastBonus: false })',
          '  const svOpts = {}',
          '  if (buff >= 60) svOpts.dis = 1',
          '  if (ring >= 2 && !save(t, "感知", svOpts).ok) status(t, "共振", (ring >= 5 ? 5 : 3) + extra)',
          '  if (ring >= 3 && !save(t, "魅力", svOpts).ok) attrMod(t, "特防", -(20 + 5 * extra))',
          '}',
          'if (ring >= 4) hint("4 环起：可用 1 个攻击动作施放本招式。")'
        ].join('\n')
      }
    ]
  },

  // 加农水炮
  {
    schema: IR_SCHEMA,
    id: 'official.jia-nong-shui-pao',
    name: '加农水炮',
    description:
      '5 环 200（6 环 215）水特殊（自身前方 3m 宽 20m 远，受威胁）：敏捷豁免失败受伤、成功修正 -2；范围内获得 5 层「湿度上升」5 回合（重叠不累加）；使用后自身失能 2 回合（无法驱散）；6 环失败 +5 层寒冷。',
    meta: { ring: 5, power: 200, elemType: '水', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 215 : 200',
          'hint("加农水炮：自身前方 3m 宽 20m 远范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "水", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok && ring >= 6) status(t, "寒冷", 5)',
          '}',
          'env.set("湿度上升", 5)',
          'status(caster, "失能", 2)',
          'hint("加农水炮：范围内获得 5 层「湿度上升」（持续 5 回合，重叠不累加；6 环起在该区域开始回合或每回合首次进入的目标获得 2 层潮湿，若潮湿低于基准值则立即提升至基准值）。使用后自身陷入失能 2 回合（无法被驱散）。")'
        ].join('\n')
      }
    ]
  },

  // 勇气填充
  {
    schema: IR_SCHEMA,
    id: 'official.yong-qi-tian-chong',
    name: '勇气填充',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次，自身）：移除自身瞌睡/困惑/畏缩/恍惚/迷离（及对应持续型）合计 20 层，特攻、特防 +35（4 环 +45）；3 环追加 +1 抗性 5 回合（6 环 +2 抗性 10 回合并使周围 3m 友方各自移除 20 层）。',
    meta: { ring: 1, power: 0, elemType: '超能力', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '勇气填充·定力', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const buff = ring >= 4 ? 45 : 35',
          'const names = ["瞌睡", "困惑", "畏缩", "恍惚", "迷离", "睡眠", "混乱", "震慑", "恐慌", "魅惑"]',
          'let left = 20',
          'for (const s of names) {',
          '  if (left <= 0) break',
          '  const has = Number(caster.status(s)) || 0',
          '  if (has > 0) {',
          '    const take = Math.min(has, left)',
          '    removeStatus(caster, s, take)',
          '    left -= take',
          '  }',
          '}',
          'attrMod(caster, "特攻", buff)',
          'attrMod(caster, "特防", buff)',
          'if (ring >= 3) status(caster, "勇气填充·定力", ring >= 6 ? 10 : 5)',
          'hint("勇气填充：移除自身相关状态 " + (20 - left) + " 层，特攻、特防 +" + buff + "。" + (ring >= 3 ? "获得对瞌睡/困惑/畏缩/恍惚/迷离及对应持续型状态的 +" + (ring >= 6 ? 2 : 1) + " 抗性 " + (ring >= 6 ? 10 : 5) + " 回合（请手动按抗性结算）。" : ""))',
          'if (ring >= 6) {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code) continue',
          '    let l2 = 20',
          '    for (const s of names) {',
          '      if (l2 <= 0) break',
          '      const has = Number(t.status(s)) || 0',
          '      if (has > 0) {',
          '        const take = Math.min(has, l2)',
          '        removeStatus(t, s, take)',
          '        l2 -= take',
          '      }',
          '    }',
          '    if (l2 < 20) hint(t.name + "：6 环 — 移除相关状态 " + (20 - l2) + " 层（周围 3m 内友方各自自选）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 勇鸟猛攻
  {
    schema: IR_SCHEMA,
    id: 'official.yong-niao-meng-gong',
    name: '勇鸟猛攻',
    description:
      '4 环 145（6 环 165）飞行物理钝击（6m 直线突击，攻击动作）：命中第一个目标后自身受同威力无属性物理钝击（修正 -4）；5 环可继续冲锋多目标，每次额外 -2（反伤同步叠加），修正 ≤-4 必须停；6 环每次额外 -1，且每次自伤使下一次本招式伤害修正 +0.5（最多 +4）。',
    meta: { ring: 4, power: 145, elemType: '飞行', psType: '物理', costPP: 120 },
    params: [
      { key: '撞击次数', label: '5 环起：本次突击撞到的目标数（按列表顺序取目标）', type: 'number', default: 1 },
      { key: '自伤累计修正', label: '6 环：此前自伤累计获得的伤害修正层数（每层 +0.5，最多 8 层即 +4）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 165 : 145',
          'const want = ring >= 5 ? Math.max(1, Number(撞击次数) || 1) : 1',
          'const n = Math.min(targets.length, want)',
          'const per = ring >= 6 ? -1 : -2',
          'const bonus = ring >= 6 ? 0.5 * Math.min(8, Math.max(0, Number(自伤累计修正) || 0)) : 0',
          'for (let i = 0; i < n; i++) {',
          '  const t = targets[i]',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const r = damage(t, p, { type: "飞行", aspect: "钝击", modifier: per * i + bonus, upcastBonus: false })',
          '  if (r.hit) {',
          '    damage(caster, p, { type: "无属性", aspect: "钝击", noAttackRoll: true, modifier: -4 + per * i + bonus, upcastBonus: false })',
          '    if (ring >= 5 && per * (i + 1) <= -4) { hint("勇鸟猛攻：伤害修正累计已达 " + (per * (i + 1)) + "（≤ -4）→ 必须停止突击。"); break }',
          '  }',
          '}',
          'hint("勇鸟猛攻：直线突击 6m 内第一个目标（列表第一个）并停在目标身旁，不招致周围目标借机攻击；命中后自身受到同威力无属性物理钝击反伤（修正 -4）。" + (ring >= 5 ? "5 环起可继续冲锋多个目标（每次额外 -2，反伤同步叠加）。" : "") + (ring >= 6 ? "6 环：每次自伤使你的下一次本招式伤害修正 +0.5（最多 +4）；你的回合开始时若你直到上个回合开始未使用本招式则该修正 -2（至少 0）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 十字剪
  {
    schema: IR_SCHEMA,
    id: 'official.shi-zi-jian',
    name: '十字剪',
    description:
      '1 环（触及）2 次 40→65 虫物理挥砍（每升一环 +5），攻击具有优势；2 环起 ≥1 次伤害则体质豁免失败 +3 层流血（上限 5）；3 环起敏捷豁免失败 +3 层信息素；4 环暴击攻击掷骰 +5；5 环对流血/信息素目标暴击阈值 -1（可叠加）；6 环暴击次数使体质豁免额外劣势并使流血/信息素 +3 层/次。',
    meta: { ring: 1, power: 40, elemType: '虫', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 40 + 5 * (ring - 1)',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const b = t.hasStatus("流血") ? 1 : 0',
          '  const ph = t.hasStatus("信息素") ? 1 : 0',
          '  const opts = { type: "虫", aspect: "挥砍", adv: 1, upcastBonus: false }',
          '  if (ring >= 5) {',
          '    const cut = b + ph',
          '    if (cut > 0) opts.critThreshold = 20 - Math.min(2, cut)',
          '  }',
          '  const r1 = damage(t, p, opts)',
          '  const r2 = damage(t, p, opts)',
          '  const crits = (r1.crit ? 1 : 0) + (r2.crit ? 1 : 0)',
          '  const hurt = (r1.damage > 0 ? 1 : 0) + (r2.damage > 0 ? 1 : 0)',
          '  if (crits > 0) hint("十字剪：本次暴击 " + crits + " 次 → 攻击掷骰额外 +" + (ring >= 4 ? 5 : 0) + "（" + (ring >= 4 ? "4 环起" : "4 环前无额外加值") + "）。")',
          '  if (ring >= 2 && hurt > 0) {',
          '    const svOpts = {}',
          '    if (ring >= 6 && crits > 0) svOpts.dis = crits',
          '    if (!save(t, "体质", svOpts).ok) status(t, "流血", 3 + 3 * crits)',
          '  }',
          '  if (ring >= 3 && hurt > 0) {',
          '    if (!save(t, "敏捷").ok) status(t, "信息素", 3 + (ring >= 6 ? 3 * crits : 0))',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 十字毒刃
  {
    schema: IR_SCHEMA,
    id: 'official.shi-zi-du-ren',
    name: '十字毒刃',
    description:
      '2 环（触及）2 次 40→65 毒（或酸）物理挥砍，攻击具有优势；≥1 次伤害则体质豁免失败 +2 层中毒（3 环 中毒+腐蚀 各 2 层、5 环各 3 层、6 环 中毒/腐蚀/溶解 各 3 层）；4 环起对中毒/腐蚀/溶解目标暴击阈值 -1（6 环可叠加至 -3）。',
    meta: { ring: 2, power: 40, elemType: '毒', psType: '物理', costPP: 60 },
    params: [{ key: '属性', label: '选择属性「毒」或「酸」', type: 'string', default: '毒' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 40, 50, 55, 60, 65][ring] ?? 40',
          'const elem = String(属性) === "酸" ? "酸" : "毒"',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: elem, aspect: "挥砍", adv: 1, upcastBonus: false }',
          '  if (ring >= 4) {',
          '    let cnt = 0',
          '    for (const s of ["中毒", "腐蚀", "溶解"]) { if (t.hasStatus(s)) cnt++ }',
          '    if (cnt > 0) opts.critThreshold = ring >= 6 ? 20 - Math.min(3, cnt) : 19',
          '  }',
          '  const r1 = damage(t, p, opts)',
          '  const r2 = damage(t, p, opts)',
          '  const hurt = (r1.damage > 0 ? 1 : 0) + (r2.damage > 0 ? 1 : 0)',
          '  if (hurt > 0 && !save(t, "体质").ok) {',
          '    if (ring >= 6) { status(t, "中毒", 3); status(t, "腐蚀", 3); status(t, "溶解", 3) }',
          '    else if (ring >= 5) { status(t, "中毒", 3); status(t, "腐蚀", 3) }',
          '    else if (ring >= 3) { status(t, "中毒", 2); status(t, "腐蚀", 2) }',
          '    else status(t, "中毒", 2)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 千变万花
  {
    schema: IR_SCHEMA,
    id: 'official.qian-bian-wan-hua',
    name: '千变万花',
    description:
      '1 环 40→85 草物理穿刺（6m，4 环 12m）：大失败也命中且 +2 优势；2 环可选 1.5m 爆炸（修正 -2）；3 环可附着花束团 2 回合（附赠/反应引爆，敏捷对抗解除，失败即爆）；5 环换目标/到期时原花束立即爆炸；6 环可隐匿放置（对抗成功，不被发现，隐形攻击）。',
    meta: { ring: 1, power: 40, elemType: '草', psType: '物理', costPP: 30 },
    params: [
      { key: '范围爆炸', label: '2 环：攻击点周围 1.5m 所有目标（伤害修正 -2）', type: 'bool', default: false },
      { key: '不立即爆炸', label: '3 环：不立即爆炸，改为附着花束团 2 回合', type: 'bool', default: false },
      { key: '隐匿放置', label: '6 环：攻击前施法属性对抗目标感知/智力成功，可不造成伤害并隐匿放置花束', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '千变万花·花束', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 40, 55, 65, 75, 80, 85][ring] ?? 40',
          'const aoe = ring >= 2 && 范围爆炸',
          'const mod = aoe ? -2 : 0',
          'const attach = ring >= 3 && 不立即爆炸',
          'const stealth = ring >= 6 && attach && 隐匿放置',
          'hint("千变万花：" + (ring >= 4 ? "12m" : "6m") + " 内目标" + (aoe ? "（目标点周围 1.5m 所有目标，请都选中，伤害修正 -2）" : "") + "。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!(stealth)) {',
          '    damage(t, p, { type: "草", aspect: "穿刺", adv: 2, noFumble: true, modifier: mod, upcastBonus: false })',
          '  }',
          '  if (attach) status(t, "千变万花·花束", 2)',
          '}',
          'if (stealth) hint("千变万花 6 环：已隐匿放置花束（不造成直接伤害且不被目标发现）；以此方式成功放置的花束爆炸时视为你在隐形状态下攻击（可触发攻击优势与偷袭）；无法直接通过敏捷对抗检定移除，需先以动作进行智力对抗检定发现（失败立即爆炸）；同一时间只能在一个目标身上放置。")',
          'else if (attach) hint("千变万花 3 环：花束团已附着 2 回合（同一时间只能在一个目标身上放置；可在自己回合用 1 附赠动作或回合外任意时刻用 1 反应引爆；目标可用 1 动作或队友协助进行敏捷对抗检定解除，失败立即爆炸；5 环起换目标或到期时原花束立即爆炸）。")'
        ].join('\n')
      }
    ]
  },

  // 千变万花：传奇动作
  {
    schema: IR_SCHEMA,
    id: 'official.qian-bian-wan-hua-chuan-qi-dong-zuo',
    name: '千变万花：传奇动作',
    description:
      '1 环 50→105 草物理穿刺（12m）：+2 优势、大失败也命中、不受受威胁影响；2 环表演对抗成功伤害 +1、感知豁免失败 +3 层恍惚、暴击掷骰 +10；3 环连续表演成功额外 +0.8/+0.6/+0.4/+0.2；4 环欺瞒对抗成功 +1 优势、暴击 +15、恍惚 5 层；5 环连续欺瞒成功额外攻击掷骰 +6/+5/+4/+3；6 环改恐慌 1 回合、优势不足 +2 视为 +2、≥+3 自动暴击。',
    meta: { ring: 1, power: 50, elemType: '草', psType: '物理', costPP: 30 },
    params: [
      { key: '对抗成功', label: '攻击前的对抗检定（表演/欺瞒 对抗对方智力豁免）是否成功', type: 'bool', default: false },
      { key: '对抗技能', label: '对抗检定使用的技能：「表演」或「欺瞒」', type: 'string', default: '表演' },
      { key: '连续成功', label: '3/5 环：首次成功后连续对抗成功的次数（0–4）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 65, 80, 90, 95, 105][ring] ?? 50',
          'const ok = 对抗成功',
          'const extra = Math.max(0, Math.min(4, Number(连续成功) || 0))',
          'let mod = 0',
          'if (ring >= 2 && ok) {',
          '  mod = 1',
          '  for (let k = 1; k <= extra; k++) mod += Math.max(0, 1 - 0.2 * k)',
          '}',
          'let advN = 2',
          'if (ring >= 4 && ok && String(对抗技能) === "欺瞒") advN += 1',
          'if (ring >= 6 && advN >= 3) hint("6 环：本招式优势达到 +3 或以上 → 自动暴击（请手动按暴击结算）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const r = damage(t, p, { type: "草", aspect: "穿刺", adv: advN, noFumble: true, ignoreMissPenalty: true, modifier: mod, upcastBonus: false })',
          '  if (r.crit) hint("暴击：攻击掷骰额外 +" + (ring >= 4 ? 15 : 10) + "（请手动计入掷骰）。")',
          '  if (r.damage > 0 && !save(t, "感知").ok) {',
          '    if (ring >= 6) status(t, "恐慌", 1)',
          '    else status(t, "恍惚", ring >= 4 ? 5 : 3)',
          '  }',
          '}',
          'if (ring >= 3 && ok) hint("3 环：你在本招式期间的技术检定具有优势；连续表演对抗成功每次额外伤害修正 +0.8/+0.6/+0.4/+0.2。")',
          'if (ring >= 5) hint("5 环：连续欺瞒对抗成功每次额外使攻击掷骰 +6/+5/+4/+3（请手动累加）。")'
        ].join('\n')
      }
    ]
  },

  // 千波激荡
  {
    schema: IR_SCHEMA,
    id: 'official.qian-bo-ji-dang',
    name: '千波激荡',
    description:
      '1 环 70→150 地面物理钝击（前方 6m 锥形）：每额外消耗 1 群基格尔德细胞范围 +3m 且修正 +0.5；敏捷豁免失败受伤并移动力 -2m 3 回合（5 环 5 回合），成功修正 -2；2 环消耗细胞标记（每层豁免 DC +2，4 环额外移动力 -1m 且伤害 +0.2）；3 环起失败附加束缚 1 回合（5 环 3 回合）；6 环对倒地目标豁免自动失败。',
    meta: { ring: 1, power: 70, elemType: '地面', psType: '物理', costPP: 30 },
    params: [
      { key: '额外细胞', label: '额外消耗的基格尔德细胞群数（每群锥形 +3m、伤害修正 +0.5）', type: 'number', default: 0 },
      { key: '细胞标记', label: '2 环：目标身上的细胞标记层数（消耗全部，每层豁免 DC +2）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '千波激荡·滞缓', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 115, 125, 140, 150][ring] ?? 70',
          'const extra = Math.max(0, Number(额外细胞) || 0)',
          'const marks = Math.max(0, Number(细胞标记) || 0)',
          'const baseMod = 0.5 * extra',
          'const slowTurns = ring >= 5 ? 5 : 3',
          'const bindTurns = ring >= 5 ? 3 : 1',
          'hint("千波激荡：自身前方 " + (6 + 3 * extra) + "m 锥形范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const svOpts = {}',
          '  if (ring >= 2 && marks > 0) svOpts.dc = moveDC() + marks * 2',
          '  if (ring >= 6 && t.hasStatus("倒地")) svOpts.dc = 999',
          '  const sv = save(t, "敏捷", svOpts)',
          '  let mod = baseMod + (sv.ok ? -2 : 0)',
          '  if (ring >= 4 && !sv.ok) mod += 0.2 * marks',
          '  damage(t, p, { type: "地面", aspect: "钝击", noAttackRoll: true, modifier: mod, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "千波激荡·滞缓", slowTurns)',
          '    if (ring >= 3) status(t, "束缚", bindTurns)',
          '    if (ring >= 4 && marks > 0) hint(t.name + "：4 环 — 消耗 " + marks + " 层细胞标记，移动力额外下降 " + marks + "m（请手动追加）。")',
          '  }',
          '}',
          'if (ring >= 2 && marks > 0) hint("2 环：已按消耗 " + marks + " 层细胞标记使本招式豁免 DC +" + (marks * 2) + (ring >= 6 ? "（6 环改为层数减半保留、效果仍按全部层数计算）" : "（标记已消耗）") + "。")'
        ].join('\n')
      }
    ]
  },

  // 千箭齐发
  {
    schema: IR_SCHEMA,
    id: 'official.qian-jian-qi-fa',
    name: '千箭齐发',
    description:
      '1 环 10→30 地面物理穿刺（12m 受威胁）：3 发/群，每额外 1 群 +3 发，每群共用攻击掷骰；无视飞行与飘浮带来的地面抗性；2 环起 ≥1 次伤害则体质豁免失败 +细胞标记（=命中次数，上限 5，持续 1/3/5 回合，6 环 ×2 层）；3 环每群掷骰后敏捷豁免失败击落高空飞行目标；5 环有标记时无视阻挡。',
    meta: { ring: 1, power: 10, elemType: '地面', psType: '物理', costPP: 30 },
    statuses: [
      { name: '细胞标记', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    params: [
      { key: '额外细胞', label: '额外消耗的基格尔德细胞群数（每群 +3 发箭矢）', type: 'number', default: 0 },
      { key: '目标高空飞行', label: '3 环：目标处于高空飞行状态', type: 'bool', default: false },
      { key: '因他方浮空', label: '目标因非自身效应浮空（不会被击落）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 10 + 5 * (ring - 1)',
          'const extra = Math.max(0, Number(额外细胞) || 0)',
          'const groups = 1 + extra',
          'hint("千箭齐发：12m 内单体目标（若 5 环且目标有细胞标记可无视阻挡寻路）；共 " + groups + " 群、" + groups * 3 + " 发箭矢（每群 3 发共用一次攻击掷骰）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  let hits = 0',
          '  for (let g = 0; g < groups; g++) {',
          '    const nat = rollAttackNatural()',
          '    for (let k = 0; k < 3; k++) {',
          '      const r = damage(t, p, { type: "地面", aspect: "穿刺", natural: nat, ignoreMissPenalty: true, upcastBonus: false })',
          '      if (r.hit) hits++',
          '    }',
          '  }',
          '  if (ring >= 2 && hits > 0 && !save(t, "体质").ok) {',
          '    const layers = Math.min(5, ring >= 6 ? hits * 2 : hits)',
          '    const dur = ring >= 6 ? 5 : ring >= 4 ? 3 : 1',
          '    status(t, "细胞标记", Math.min(layers, dur * 5))',
          '    hint("细胞标记：" + t.name + " 获得 " + layers + " 层（上限 5 层，持续 " + dur + " 回合；多群命中可叠加）。")',
          '  }',
          '  if (ring >= 3 && 目标高空飞行 && !因他方浮空) {',
          '    for (let g = 0; g < groups; g++) {',
          '      if (save(t, "敏捷").ok) continue',
          '      const h = Math.max(3, Number(t.elevation) || 3)',
          '      fallDamage(t, h)',
          '      hint(t.name + "：被击落至地面（约 " + h + "m），已结算坠落伤害并附加倒地，请移动棋子并结算落地位置场地效果。")',
          '      break',
          '    }',
          '  }',
          '}',
          'hint("千箭齐发：本招式无视飞行属性与飘浮特性带来的地面属性抗性；5 环起对有细胞标记的目标可无视阻挡自动寻路并忽视掩护。")'
        ].join('\n')
      }
    ]
  },

  // 双光束
  {
    schema: IR_SCHEMA,
    id: 'official.shuang-guang-shu',
    name: '双光束',
    description:
      '1 环 40→70 超能力特殊（12m 受威胁）×2 次射线（可不同目标）：2 环起智力豁免失败 +2 层困惑（4 环不同目标 3 层；同目标豁免劣势；6 环不同 5 层、同目标 3 层）；3 环可专注 10 回合锁定目标，专注期间每次射线伤害使后续本招式伤害 +0.2（最多 +1；6 环 +0.3 最多 +2）；5 环离开视野不中断只重置；6 环两目标独立叠加、改目标减半。',
    meta: { ring: 1, power: 40, elemType: '超能力', psType: '特殊', costPP: 30 },
    params: [
      { key: '目标分配', label: '选择「同目标」或「不同目标」（不同目标需选中 2 个目标）', type: 'string', default: '同目标' },
      { key: '保持专注', label: '3 环：使用后对本招式保持专注至多 10 回合（锁定目标）', type: 'bool', default: false }
    ],
    vars: [{ key: '双光束叠加', label: '专注期间命中射线累计层数', scope: 'caster', initial: 0, lifetime: 'encounter' }],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 40, 45, 55, 60, 65, 70][ring] ?? 40',
          'const split = String(目标分配) === "不同目标" && targets.length > 1',
          'const same = !split',
          'const layers = ring >= 6 ? (same ? 3 : 5) : ring >= 4 ? 3 : 2',
          'if (ring >= 3 && 保持专注) {',
          '  concentrate(caster)',
          '  vars.双光束叠加 = 0',
          '  hint("双光束：专注至多 10 回合并锁定目标（" + (split ? "两个目标均被锁定，各自独立叠加" : "该目标") + "）；专注期间可用 1 个攻击动作对被锁定目标再次使用本招式（同一目标时两条射线都射向它），每次射线伤害使后续本招式伤害修正可叠加（" + (ring >= 6 ? "+0.3 最多 +2" : "+0.2 最多 +1") + "）。" + (ring >= 5 ? "5 环：目标离开视野专注不会中断，只会重置伤害修正；可用 1 附赠动作不耗 PP 改换目标并重置。" : "回合开始目标不在视野时专注自动中断。"))',
          '}',
          'const cap = ring >= 6 ? 2 : 1',
          'const step = ring >= 6 ? 0.3 : 0.2',
          'const stackMax = Math.round(cap / step)',
          'const mod = ring >= 3 ? Math.min(cap, (Number(vars.双光束叠加) || 0) * step) : 0',
          'const list = split ? [targets[0], targets[1]] : [targets[0], targets[0]]',
          'for (let i = 0; i < 2; i++) {',
          '  const t = list[i]',
          '  if (!t) continue',
          '  damage(t, p, { type: "超能力", modifier: mod, upcastBonus: false })',
          '  if (ring >= 2) {',
          '    const svOpts = {}',
          '    if (same && ring >= 4) svOpts.dis = 1',
          '    if (same && i === 1) continue',
          '    if (!save(t, "智力", svOpts).ok) status(t, "困惑", layers)',
          '  }',
          '}',
          'if (ring >= 3) vars.双光束叠加 = Math.min(stackMax, (Number(vars.双光束叠加) || 0) + 2)',
          'if (ring >= 3) hint("双光束：本次伤害修正 +" + mod + "。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) vars.双光束叠加 = 0'
        ].join('\n')
      }
    ]
  }
]
