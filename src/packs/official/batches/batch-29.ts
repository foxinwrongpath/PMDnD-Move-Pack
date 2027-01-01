/**
 * 批次 29（20 招）：打草结 / 扫墓 / 投掷：传奇动作 / 抛下狠话 / 抛物面充电 / 拍落 / 拦堵 /
 * 拳锋射击 / 指令：回复 / 指令：攻击 / 指令：防御 / 指导 / 挑衅 / 挠痒 / 挡路 / 捏碎 /
 * 捕兽夹 / 换场 / 掉包 / 描绘。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_29: MoveProgram[] = [
  // 打草结
  {
    schema: IR_SCHEMA,
    id: 'official.da-cao-jie',
    name: '打草结',
    description:
      '1 环 50→110 草特殊钝击（12m 受威胁）：敏捷豁免失败视为从 6m（3 环 9m、6 环 12m）高空坠落；2 环起可专注至多 10 回合持续操控藤蔓，造成伤害后目标力量豁免失败进入束缚（停止专注即解除）；4 环豁免成功也进入「踉跄」2 回合；5 环可反应拦截冲刺/突进目标（若目标招式环位不低于本招式则其豁免优势）；6 环目标对本招式所有豁免具有 -1 劣势。',
    meta: { ring: 1, power: 50, elemType: '草', psType: '特殊', costPP: 30 },
    params: [
      { key: '持续束缚', label: '2 环：造成伤害后专注操控藤蔓，目标力量豁免失败则束缚（至多 10 回合）', type: 'bool', default: false },
      { key: '反应拦截', label: '5 环：以 1 反应拦截正在冲刺/突进的敌人（敏捷豁免失败坠落并打断）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '踉跄', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 敏捷: -1 } }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 85, 95, 100, 110][ring] ?? 50',
          'const h = ring >= 6 ? 12 : ring >= 3 ? 9 : 6',
          'const disAll = ring >= 6 ? 1 : 0',
          'const reactionCast = ring >= 5 && 反应拦截',
          'let hold = false',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷", { dis: disAll })',
          '  if (reactionCast) {',
          '    if (!sv.ok) {',
          '      fallDamage(t, h)',
          '      status(t, "倒地", 1)',
          '      hint(t.name + "：被藤蔓绊倒并被打断当前冲刺/突进，动作与 PP 不返还；若其招式环位不低于本招式，其豁免应有优势。")',
          '    }',
          '  } else {',
          '    damage(t, p, { type: "草", aspect: "钝击", upcastBonus: false })',
          '    if (!sv.ok) {',
          '      fallDamage(t, h)',
          '    } else if (ring >= 4) {',
          '      status(t, "踉跄", 2)',
          '    }',
          '    if (ring >= 2 && 持续束缚) {',
          '      if (!save(t, "力量", { dis: disAll }).ok) {',
          '        status(t, "束缚", 10)',
          '        hold = true',
          '        hint(t.name + "：力量豁免失败被藤蔓束缚；若同时倒地，施法时可选择是否解除其倒地。")',
          '      }',
          '    }',
          '  }',
          '}',
          'if (hold) {',
          '  concentrate(caster)',
          '  remind("打草结·束缚", "保持专注以维持藤蔓束缚，至多 10 回合；停止专注时束缚立即解除。目标可用 1 动作重复力量豁免或由队友协助对抗挣脱。", { turns: 10, unit: "round" })',
          '}',
          'if (reactionCast) hint("打草结（5 环反应）：消耗等同于本招式消耗的 PP，1 反应拦截冲刺/突进目标；打断后资源不返还。")',
          'if (ring >= 6) hint("打草结（6 环）：目标对本招式的所有豁免（不含 5 环反应拦截的敏捷豁免）具有 -1 劣势。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  for (const c of allCreatures()) {',
          '    removeStatusBySource(c, { caster: caster.code, move: moveName })',
          '  }',
          '  hint("打草结专注结束：藤蔓束缚解除。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 扫墓
  {
    schema: IR_SCHEMA,
    id: 'official.sao-mu',
    name: '扫墓',
    description:
      '3 环（每短休 3 次）135 黯蚀物理穿刺（触及）：按队伍参战人数与队友死亡/濒死/半血/满血状态取优先级最高的一项修正（+20/+16/+12/+8/+6/+3/+2/+1/-12/-4/+0），由队友伤亡越重加成越高。',
    meta: { ring: 3, power: 135, elemType: '黯蚀', psType: '物理', costPP: 90, maxCharge: 3, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const mates = []',
          'for (const c of allCreatures()) {',
          '  if (c.code !== caster.code && isAlly(caster, c)) mates.push(c)',
          '}',
          'const n = mates.length + 1',
          'let dead = 0',
          'let downNow = 0',
          'let halfNow = 0',
          'let allFull = true',
          'let allOver75 = true',
          'let allOver50 = true',
          'for (const c of mates) {',
          '  if (c.hp <= 0) dead += 1',
          '  if (c.hp <= 0) downNow += 1',
          '  const ratio = c.hp / Math.max(1, c.maxHP)',
          '  if (ratio <= 0.5) halfNow += 1',
          '  if (ratio < 1) allFull = false',
          '  if (ratio <= 0.75) allOver75 = false',
          '  if (ratio <= 0.5) allOver50 = false',
          '}',
          'let mod = 0',
          'if (n >= 4 && mates.length > 0 && dead >= mates.length) mod = 20',
          'else if (n >= 3 && mates.length > 0 && dead >= mates.length) mod = 16',
          'else if (dead >= 1 && downNow >= 2) mod = 12',
          'else if (dead >= 1) mod = 8',
          'else if (downNow >= 2) mod = 6',
          'else if (downNow === 1) mod = 3',
          'else if (halfNow >= 2) mod = 2',
          'else if (halfNow === 1) mod = 1',
          'else if (allFull) mod = -12',
          'else if (allOver75) mod = -4',
          'else if (allOver50) mod = 0',
          'for (const t of targets) {',
          '  damage(t, 135, { type: "黯蚀", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '}',
          'hint("扫墓：按队友状态计算伤害修正 " + mod + "（+20/+16/+12/+8/+6/+3/+2/+1/-12/-4/+0，取优先级最高项；中立/敌方角色的简化表请由 DM 另行判定）。")'
        ].join('\n')
      }
    ]
  },

  // 投掷：传奇动作
  {
    schema: IR_SCHEMA,
    id: 'official.tou-zhi-chuan-qi-dong-zuo',
    name: '投掷：传奇动作',
    description:
      '1 攻击动作投掷 18m（受威胁）内道具：威力 = ⌊(10 + 2×临时升环) × 道具质量(kg) × 9.8⌋ 恶物理（性相随道具）；质量上限 = 0.1 × min(力量, 敏捷)；随后道具发挥自身效果，属性一致加成也作用于道具伤害。',
    meta: { ring: 1, power: 0, elemType: '恶', psType: '物理', costPP: 30 },
    params: [
      { key: '道具质量', label: '投掷道具的质量（kg）', type: 'number', default: 1 },
      { key: '道具性相', label: '道具的伤害性相（挥砍/穿刺/钝击）', type: 'string', default: '钝击' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const mass = Math.max(0, Number(道具质量) || 0)',
          'const maxMass = 0.1 * Math.min(caster.attr("力量"), caster.attr("敏捷"))',
          'const coef = 10 + 2 * Math.max(0, ring - 1)',
          'const p = Math.floor(coef * mass * 9.8)',
          'const aspect = String(道具性相 || "钝击")',
          'if (mass > maxMass + 0.0001) hint("投掷：道具质量 " + mass + "kg 超过上限 " + maxMass + "kg（0.1×min(力量,敏捷)）；请按 DM 裁定是否允许。")',
          'for (const t of targets) {',
          '  damage(t, p, { type: "恶", aspect: aspect, upcastBonus: false })',
          '}',
          'hint("投掷：威力 " + p + "（" + coef + " × " + mass + "kg × 9.8）恶物理" + aspect + "；随后道具发挥自身效果，属性一致加成也作用于道具伤害。")'
        ].join('\n')
      }
    ]
  },

  // 抛下狠话
  {
    schema: IR_SCHEMA,
    id: 'official.pao-xia-hen-hua',
    name: '抛下狠话',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次）6m：感知豁免失败物攻/特攻 -25（4 环 -35），且直到下一回合开始无法使用任何反应；3 环失败者下回合开始清空移动力；6 环失败另入恐慌 1 回合（必须用所有移动力远离你、只能疾走），豁免成功也获 10 层恍惚且无法用反应借机攻击。剧情：下一个威吓检定优势。',
    meta: { ring: 1, power: 0, elemType: '恶', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const down = ring >= 4 ? -35 : -25',
          'for (const t of targets) {',
          '  if (!save(t, "感知").ok) {',
          '    attrMod(t, "物攻", down)',
          '    attrMod(t, "特攻", down)',
          '    if (ring >= 6) status(t, "恐慌", 1)',
          '    hint(t.name + "：直到其下一回合开始无法使用任何反应" + (ring >= 3 ? "；下回合开始时清空移动力（仍可通过疾走等获得）" : "") + (ring >= 6 ? "；恐慌 1 回合：必须使用所有移动力远离你，只能使用疾走动作。" : ""))',
          '  } else if (ring >= 6) {',
          '    status(t, "恍惚", 10)',
          '    hint(t.name + "：感知豁免成功但仍获得 10 层恍惚，且无法使用反应进行借机攻击（仍可使用其他反应），持续至其下一回合开始。")',
          '  }',
          '}',
          'hint("抛下狠话剧情效果：下一个威吓检定具有优势（可自由选择是否触发原有效果，请手动记录）。")'
        ].join('\n')
      }
    ]
  },

  // 抛物面充电
  {
    schema: IR_SCHEMA,
    id: 'official.pao-wu-mian-chong-dian',
    name: '抛物面充电',
    description:
      '1 环 60→130 电特殊（自身周围 2m，2 环 3m、5 环 4m，含友方）：敏捷豁免失败受伤、成功 -2；有效伤害一半治疗自身；3 环可不伤友方；4/6 环体质豁免失败 3/5 层麻痹；6 环若任一目标具电属性则全招式伤害修正 +1 且治疗改为有效伤害 100%，对电属性目标伤害修正改为 +2。',
    meta: { ring: 1, power: 60, elemType: '电', psType: '特殊', costPP: 30 },
    params: [
      { key: '不伤友方', label: '3 环：选择不伤害友方目标', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 60, 80, 100, 110, 120, 130][ring] ?? 60',
          'let anyElec = false',
          'for (const t of targets) {',
          '  if (t.hasType("电")) anyElec = true',
          '}',
          'const elecBuff = ring >= 6 && anyElec',
          'let total = 0',
          'for (const t of targets) {',
          '  if (ring >= 3 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  const sv = save(t, "敏捷")',
          '  let mod = sv.ok ? -2 : 0',
          '  if (elecBuff) mod += t.hasType("电") ? 2 : 1',
          '  const r = damage(t, p, { type: "电", modifier: mod, upcastBonus: false })',
          '  if (r.damage > 0) total += r.damage',
          '  if (ring >= 4 && !sv.ok) {',
          '    if (!save(t, "体质").ok) status(t, "麻痹", ring >= 6 ? 5 : 3)',
          '  }',
          '}',
          'const ratio = elecBuff ? 1 : 0.5',
          'if (total > 0) {',
          '  heal(caster, total * ratio, {})',
          '  hint("抛物面充电：有效伤害合计 " + total + " → 治疗自身 " + (total * ratio) + "（" + (ratio === 1 ? "100%" : "50%") + "）。")',
          '}',
          'if (elecBuff) hint("抛物面充电（6 环）：范围内存在电属性目标 → 全招式伤害修正 +1、治疗比例改为 100%，对电属性目标伤害修正改为 +2。")',
          'hint("抛物面充电：范围 " + (ring >= 5 ? 4 : ring >= 2 ? 3 : 2) + "m 内所有目标（含友方，请选中）。")'
        ].join('\n')
      }
    ]
  },

  // 拍落
  {
    schema: IR_SCHEMA,
    id: 'official.pai-luo',
    name: '拍落',
    description:
      '2 环 85→130 恶物理钝击（触及）：力量豁免失败缴械；若目标无物可缴，则先在伤害前进行力量豁免，失败伤害修正 +1；3 环目标受他人威胁时豁免劣势；4 环可用攻击动作；5 环成功缴械可把物品拍向任意方向至多 3m；6 环被缴械物品被恶意萦绕 2 回合（敌方捡拾需感知豁免，装备作武器攻击劣势）。',
    meta: { ring: 2, power: 85, elemType: '恶', psType: '物理', costPP: 60 },
    params: [
      { key: '无物可缴', label: '目标没有武器/物品可缴械（先于伤害进行力量豁免，失败伤害修正 +1）', type: 'bool', default: false },
      { key: '被他人威胁', label: '3 环：目标被除你之外的其他生物威胁（力量豁免劣势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 115, 125, 130][ring] ?? 85',
          'for (const t of targets) {',
          '  const dis = ring >= 3 && 被他人威胁 ? 1 : 0',
          '  if (无物可缴) {',
          '    const svPre = save(t, "力量", { dis: dis })',
          '    const mod = svPre.ok ? 0 : 1',
          '    damage(t, p, { type: "恶", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '    if (mod > 0) hint(t.name + "：无物可缴 → 伤害前力量豁免失败，本次伤害修正 +1。")',
          '  } else {',
          '    damage(t, p, { type: "恶", aspect: "钝击", upcastBonus: false })',
          '    if (!save(t, "力量", { dis: dis }).ok) {',
          '      hint(t.name + "：力量豁免失败被缴械（请手动移除其武器/物品）" + (ring >= 5 ? "；5 环可将物品拍向任意方向（飞行至多 3m，落于未占据空间）" : "") + (ring >= 6 ? "；6 环起该物品被恶意萦绕 2 回合：敌方捡拾需感知豁免，若为武器则敌方用它攻击具有劣势。" : ""))',
          '    }',
          '  }',
          '}',
          'if (ring >= 4) hint("拍落：4 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 拦堵
  {
    schema: IR_SCHEMA,
    id: 'official.lan-du',
    name: '拦堵',
    description:
      '2 环（每短休 1 次，与守住等价招式共用次数）1 反应：受到攻击或目标经过触及范围时，进入「拦堵」状态至下回合开始：回避 +20，物防/特防能力变化等级无法被降低；经过触及范围的目标立刻停止移动且本回合无法再移动，突进类招式被转向你；4 环可改用 1 动作施放（不耗 PP，目标对抗劣势）；6 环获得 130 威力一般体质护盾 1 回合，护盾未破时来自触及内的伤害修正 -1。',
    meta: { ring: 2, power: 0, elemType: '恶', costPP: 60, maxCharge: 1, chargeAt: '每短休' },
    params: [
      { key: '动作施放', label: '4 环：改用 1 个动作施放（不消耗 PP，目标对抗检定劣势）', type: 'bool', default: false },
      { key: '六环护盾', label: '6 环：获得 130 威力一般体质护盾 1 回合', type: 'bool', default: true }
    ],
    vars: [],
    statuses: [
      { name: '拦堵', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -20, lockDefense: true }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "拦堵", 1)',
          'if (ring >= 6 && 六环护盾) shield(caster, 130, { power: true, type: "一般", mod: "体质" })',
          'if (ring >= 4 && 动作施放) hint("拦堵（4 环）：已按 1 个动作施放，本次不消耗 PP；目标对你拦堵的对抗检定具有劣势。")',
          'hint("拦堵：持续至你的下回合开始；回避 +20（已用受击修正 -20 近似）、物防/特防无法被降低。目标经过你的触及范围时立刻停止移动且本回合无法再移动，突进/位移招式立刻停止并将你设为攻击目标；期间你必须保持姿势，无法使用其他招式/法术与种族职业动作。" + (ring >= 6 ? "6 环护盾未击破时，来自触及范围内的伤害修正 -1。" : "") + "本招式与守住及等价招式共用每短休使用次数上限（请手动共享）。")'
        ].join('\n')
      }
    ]
  },

  // 拳锋射击
  {
    schema: IR_SCHEMA,
    id: 'official.quan-feng-she-ji',
    name: '拳锋射击',
    description:
      '1 环 90→155 格斗物理穿刺（6m 受威胁，视为远程徒手/武器普通攻击）：2 环体质豁免失败 2 层看破；3 环力量豁免失败击退至多 3m；4 环可用攻击动作；5 环改为智力豁免失败 5 层看破；6 环可改用附赠动作施放（仅耗每环 15 PP，伤害修正 -1）。',
    meta: { ring: 1, power: 90, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [
      { key: '附赠施放', label: '6 环：改用 1 个附赠动作（每环 15 PP，伤害修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 100, 120, 135, 145, 155][ring] ?? 90',
          'const bonusCast = ring >= 6 && 附赠施放',
          'const mod = bonusCast ? -1 : 0',
          'for (const t of targets) {',
          '  damage(t, p, { type: "格斗", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '  if (ring >= 5) {',
          '    if (!save(t, "智力").ok) status(t, "看破", 5)',
          '  } else if (ring >= 2) {',
          '    if (!save(t, "体质").ok) status(t, "看破", 2)',
          '  }',
          '  if (ring >= 3) {',
          '    if (!save(t, "力量").ok) push(t, 3)',
          '  }',
          '}',
          'if (ring >= 4) hint("拳锋射击：4 环起可使用 1 个攻击动作施放。")',
          'if (bonusCast) {',
          '  resource(caster, "bonusAction", -1)',
          '  hint("拳锋射击（6 环附赠施放）：消耗 1 个附赠动作与每环 15 PP（共 " + (ring * 15) + " PP），伤害修正 -1。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 指令：回复
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-ling-hui-fu',
    name: '指令：回复',
    description:
      '2 环 85→130 治疗（自身；4 环起可 12m 内除你之外一名友方，远程使用修正 -1，6 环取消）：消耗 1 层「虫群」，每额外消耗 1 层使治疗修正 +1。',
    meta: { ring: 2, power: 85, elemType: '虫', costPP: 60 },
    params: [
      { key: '额外虫群', label: '额外消耗的「虫群」层数（每层治疗修正 +1）', type: 'number', default: 0 },
      { key: '对友方', label: '4 环：对 12m 内除你之外一名友方使用（4–5 环修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 115, 125, 130][ring] ?? 85',
          'const extra = Math.max(0, Math.floor(Number(额外虫群) || 0))',
          'const allyUse = ring >= 4 && 对友方',
          'let mod = extra',
          'if (allyUse && ring < 6) mod -= 1',
          'const dest = allyUse && targets.length > 0 ? targets[0] : caster',
          'if (allyUse && dest.code === caster.code) hint("指令：回复：对友方使用时请选择除你之外的友方目标。")',
          'heal(dest, p, { modifier: mod })',
          'hint("指令：回复：消耗 1 层「虫群」" + (extra > 0 ? " + 额外 " + extra + " 层" : "") + "，治疗 " + p + " 威力（修正 " + (mod >= 0 ? "+" : "") + mod + "）→ " + dest.name + "。")'
        ].join('\n')
      }
    ]
  },

  // 指令：攻击
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-ling-gong-ji',
    name: '指令：攻击',
    description:
      '2 环 35→55 虫物理穿刺（6m，4 环 12m）：消耗 1 层「虫群」，本次攻击具有优势；每额外消耗 1 层「虫群」额外攻击一次目标。',
    meta: { ring: 2, power: 35, elemType: '虫', psType: '物理', costPP: 60 },
    params: [
      { key: '额外虫群', label: '额外消耗的「虫群」层数（每层额外攻击一次）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 35, 40, 45, 50, 55][ring] ?? 35',
          'const extra = Math.max(0, Math.floor(Number(额外虫群) || 0))',
          'const hits = 1 + extra',
          'for (const t of targets) {',
          '  for (let i = 0; i < hits; i++) {',
          '    damage(t, p, { type: "虫", aspect: "穿刺", adv: 1, upcastBonus: false })',
          '  }',
          '}',
          'hint("指令：攻击：消耗 1 层「虫群」" + (extra > 0 ? " + 额外 " + extra + " 层" : "") + "，共进行 " + hits + " 次攻击（每次均具优势）；范围 " + (ring >= 4 ? 12 : 6) + "m。")'
        ].join('\n')
      }
    ]
  },

  // 指令：防御
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-ling-fang-yu',
    name: '指令：防御',
    description:
      '2 环（每短休 1 次，3 环 2 次、5 环 3 次）：消耗 1 层「虫群」，自身物防/特防 +25（6 环 +35）；每额外消耗 1 层额外 +5；4 环起可对 12m 内除你之外一名友方使用（基础 +15，6 环 +25）。',
    meta: { ring: 2, power: 0, elemType: '虫', costPP: 60, maxCharge: 1, maxChargeByRing: { 3: 2, 5: 3 }, chargeAt: '每短休' },
    params: [
      { key: '额外虫群', label: '额外消耗的「虫群」层数（每层物防/特防额外 +5）', type: 'number', default: 0 },
      { key: '对友方', label: '4 环：对 12m 内除你之外一名友方使用（基础值 +15，6 环 +25）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const extra = Math.max(0, Math.floor(Number(额外虫群) || 0))',
          'const allyUse = ring >= 4 && 对友方',
          'const dest = allyUse && targets.length > 0 ? targets[0] : caster',
          'let base = 25',
          'if (allyUse) base = ring >= 6 ? 25 : 15',
          'else base = ring >= 6 ? 35 : 25',
          'const amt = base + extra * 5',
          'attrMod(dest, "物防", amt)',
          'attrMod(dest, "特防", amt)',
          'hint("指令：防御：消耗 1 层「虫群」" + (extra > 0 ? " + 额外 " + extra + " 层" : "") + " → " + dest.name + " 物防/特防 +" + amt + "。")'
        ].join('\n')
      }
    ]
  },

  // 指导
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-dao',
    name: '指导',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次）3m 内除你之外一名目标：物攻/物防 +25（4 环 +35）；可进行 DC=12+环位 的智力检定，成功使目标 3 回合内下一个招式攻击具有优势；3 环起可专注至多 5 回合，期间目标在范围内且你行动/语言不受限时可反应进行同检定给予该次攻击优势；6 环范围 6m，若你某项能力强化等级高于目标，目标额外获得该项差额。剧情：技术检定获得你该技术加值一半。',
    meta: { ring: 1, power: 0, elemType: '格斗', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const up = ring >= 4 ? 35 : 25',
          'const t = targets.length > 0 ? targets[0] : null',
          'if (!t || t.code === caster.code) {',
          '  hint("指导：请选择一个 3m（6 环 6m）内除你之外的目标。")',
          '} else {',
          '  attrMod(t, "物攻", up)',
          '  attrMod(t, "物防", up)',
          '  if (check(caster, "智力", { dc: 12 + ring }).ok) {',
          '    nextAttackMod(t, { adv: 1, uses: 1 })',
          '    remind("指导·优势", t.name + " 的下一个招式攻击具有优势（3 回合内有效）。", { turns: 3, unit: "round" })',
          '  }',
          '  if (ring >= 6) {',
          '    const stats = ["物攻", "物防", "特攻", "特防"]',
          '    for (const st of stats) {',
          '      const diff = levelOf(caster, st) - levelOf(t, st)',
          '      if (diff > 0) levelMod(t, st, diff)',
          '    }',
          '    hint("指导（6 环）：范围为 6m；若你某项能力强化等级高于目标，已按差额补足（取最高、不叠加）。")',
          '  }',
          '  if (ring >= 3) {',
          '    concentrate(caster)',
          '    remind("指导·专注", "专注至多 5 回合：期间目标在你的施法范围内且你行动/语言不受限时，可用 1 反应进行 DC=" + (12 + ring) + " 智力检定，成功使目标该次攻击获得优势。", { turns: 5, unit: "round" })',
          '  }',
          '}',
          'hint("指导：基础效果物攻/物防 +" + up + "；剧情效果：目标技术检定获得你该技术加值的一半（向下取整）。")'
        ].join('\n')
      }
    ]
  },

  // 挑衅
  {
    schema: IR_SCHEMA,
    id: 'official.tiao-xin',
    name: '挑衅',
    description:
      '1 环（1 附赠动作，基础 3m）：目标智力豁免失败进入来自你的「被挑衅」1 回合（3 环 2 回合、5 环 3 回合）：使用普通攻击/职业种族动作/招式法术时必须以你或自己为目标（范围效应须能影响你或自己）；每回合开始可再智力豁免解除（首个自身回合开始不能豁免）。3 环可改用 1 动作范围嘲讽 2.5m；4 环 6m；5 环可专注 10 回合，目标每回合开始豁免劣势且对你的攻击劣势，专注结束立即移除；6 环 12m，且范围内有人攻击你后可用 1 反应对其使用。',
    meta: { ring: 1, power: 0, elemType: '恶', costPP: 30 },
    params: [
      { key: '范围嘲讽', label: '3 环：使用 1 动作嘲讽 2.5m 内所有目标', type: 'bool', default: false },
      { key: '专注强化', label: '5 环：对单个目标保持专注至多 10 回合（豁免劣势、对你攻击劣势、不自然消失）', type: 'bool', default: false },
      { key: '反应施放', label: '6 环：在范围内有人攻击你后以 1 反应对其使用', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '被挑衅', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const dur = ring >= 5 ? 3 : ring >= 3 ? 2 : 1',
          'const focusOn = ring >= 5 && 专注强化 && !范围嘲讽',
          'let hitAny = false',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (!save(t, "智力").ok) {',
          '    status(t, "被挑衅", dur)',
          '    hitAny = true',
          '    hint(t.name + "：被挑衅 " + dur + " 回合（来自你）；期间必须以你或自己为目标，每回合开始可智力豁免解除（获得后的首个自身回合开始不能豁免）。")',
          '  }',
          '}',
          'if (focusOn && hitAny) {',
          '  concentrate(caster)',
          '  remind("挑衅·专注强化", "专注至多 10 回合：受挑衅目标每回合开始豁免劣势、对你的攻击劣势，且「被挑衅」不自然消失；专注结束立即移除。", { turns: 10, unit: "round" })',
          '}',
          'if (范围嘲讽) hint("挑衅（3 环范围）：需使用 1 个动作，嘲讽施法点周围 2.5m 内所有目标（请选中）。")',
          'if (反应施放) hint("挑衅（6 环反应）：当施法范围内有人对你攻击后，可消耗 1 个反应对其使用本招式。")',
          'hint("挑衅：距离 " + (ring >= 6 ? 12 : ring >= 4 ? 6 : 3) + "m；每升一环豁免 DC +1；同一角色同时只能被一个嘲讽效应影响。" + (ring >= 3 && !范围嘲讽 ? "3 环起可改用 1 个动作施放。" : ""))'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  for (const c of allCreatures()) {',
          '    removeStatusBySource(c, { caster: caster.code, move: moveName })',
          '  }',
          '  hint("挑衅专注结束：目标「被挑衅」状态立即移除。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 挠痒
  {
    schema: IR_SCHEMA,
    id: 'official.nao-yang',
    name: '挠痒',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次）触及：敏捷豁免失败物攻/物防 -25（4 环 -35），并需额外感知豁免，失败狂笑失能（直到下下回合开始；6 环 3 回合；每回合开始可再感知豁免停止）；3 环豁免成功也获 -10；6 环目标对本招式所有豁免具有劣势。',
    meta: { ring: 1, power: 0, elemType: '一般', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const down = ring >= 4 ? -35 : -25',
          'const dis = ring >= 6 ? 1 : 0',
          'for (const t of targets) {',
          '  const svDex = save(t, "敏捷", { dis: dis })',
          '  if (!svDex.ok) {',
          '    attrMod(t, "物攻", down)',
          '    attrMod(t, "物防", down)',
          '    if (!save(t, "感知", { dis: dis }).ok) {',
          '      status(t, "失能", ring >= 6 ? 3 : 2)',
          '      hint(t.name + "：狂笑失能 " + (ring >= 6 ? 3 : 2) + " 回合；每回合开始可进行一次相同感知豁免，成功停止狂笑。")',
          '    }',
          '  } else if (ring >= 3) {',
          '    attrMod(t, "物攻", -10)',
          '    attrMod(t, "物防", -10)',
          '  }',
          '}',
          'if (ring >= 6) hint("挠痒（6 环）：目标对本招式的所有豁免检定具有劣势。")'
        ].join('\n')
      }
    ]
  },

  // 挡路
  {
    schema: IR_SCHEMA,
    id: 'official.dang-lu',
    name: '挡路',
    description:
      '2 环 1 附赠动作，持续 1 回合（至下回合开始）：张开双手维持姿势（S 成分，期间无法使用其他招式/法术/种族职业动作，不可跳跃/协助/投掷，移动消耗 +2 倍），触及内敌方回合开始须与你的力量进行力量或敏捷对抗，失败无法离开触及、无法跳跃/主动移动类招式、无法以触及外为目标。4 环可改用 1 动作施放且不耗 PP、目标对抗劣势；6 环获得 130 威力一般体质护盾 1 回合，护盾未破时来自触及内的伤害修正 -1。',
    meta: { ring: 2, power: 0, elemType: '一般', costPP: 60 },
    params: [
      { key: '动作施放', label: '4 环：消耗 1 个动作施放（不耗 PP，目标对抗劣势）', type: 'bool', default: false },
      { key: '六环护盾', label: '6 环：获得 130 威力一般体质护盾（持续 1 回合）', type: 'bool', default: true }
    ],
    vars: [],
    statuses: [
      { name: '挡路', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "挡路", 1)',
          'if (ring >= 6 && 六环护盾) shield(caster, 130, { power: true, type: "一般", mod: "体质" })',
          'if (ring >= 4 && 动作施放) hint("挡路（4 环）：已按 1 个动作施放，本次不消耗 PP；目标对抗检定具有劣势。")',
          'hint("挡路：持续至你的下回合开始；触及内敌方在其回合开始进行力量或敏捷对抗（对抗你的力量，目标自选），失败无法主动离开触及范围、无法跳跃/主动移动招式、无法以触及外为目标。你必须维持姿势：无法使用其他招式/法术/种族职业动作、无法跳跃/协助/投掷，移动力消耗 +2 倍；可在自己回合不耗 PP 放下双手。" + (ring >= 6 ? "6 环护盾未击破时，来自触及内的伤害修正 -1。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 捏碎
  {
    schema: IR_SCHEMA,
    id: 'official.nie-sui',
    name: '捏碎',
    description:
      '2 环 150→200 一般物理钝击（触及）：目标当前 HP 每低于最大 HP 5%，伤害修正 -0.1；3 环力量豁免失败被擒抱；4 环体型大于目标时攻击优势；5 环体型大于目标时目标豁免劣势；6 环可用攻击动作，且已擒抱目标再次被本招式命中后若未失能则体质豁免失败失能 1 回合。',
    meta: { ring: 2, power: 150, elemType: '一般', psType: '物理', costPP: 60 },
    params: [
      { key: '体型更大', label: '4/5 环：你的体型大于目标', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 150, 160, 175, 190, 200][ring] ?? 150',
          'for (const t of targets) {',
          '  const ratio = t.hp / Math.max(1, t.maxHP)',
          '  const steps = Math.max(0, Math.floor((1 - ratio) * 20))',
          '  const mod = -Math.round(steps * 0.1 * 10) / 10',
          '  const opts = { type: "一般", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '  if (ring >= 4 && 体型更大) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 3 && r.damage > 0) {',
          '    if (!save(t, "力量", { dis: ring >= 5 && 体型更大 ? 1 : 0 }).ok) {',
          '      grapple(t, caster)',
          '    }',
          '  }',
          '  if (ring >= 6 && t.hasStatus("擒抱") && !t.hasStatus("失能")) {',
          '    if (!save(t, "体质").ok) status(t, "失能", 1)',
          '  }',
          '}',
          'if (ring >= 6) hint("捏碎：6 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 捕兽夹
  {
    schema: IR_SCHEMA,
    id: 'official.bu-shou-jia',
    name: '捕兽夹',
    description:
      '1 环 50（3 环 85、5 环 100，每永久升 1 环 +10 威力）草物理穿刺（触及 1m×1m 地面）：布置隐形捕兽夹（同时存在数量至多 = 环位）；生物移动到其上或陷阱受伤害时触发，造成伤害并力量豁免失败被束缚（未发现则自动失败；束缚后每回合开始再受效应，通过力量豁免解除）；3 环束缚时 +3 层流血（上限 10；未发现触发则 5 层并立即结束回合）；5 环可选特殊捕兽夹（不隐形、不伤友方，每回合自动向 6m 内最近敌人移动至多 3m）。',
    meta: { ring: 1, power: 50, elemType: '草', psType: '物理', costPP: 30 },
    params: [
      { key: '特殊捕兽夹', label: '5 环：布置特殊捕兽夹（不隐形、不触发友方、每回合向最近敌人移动至多 3m）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '捕兽夹·困缚', accumulate: false, stack: 10, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }',
          'zone.create({ name: "捕兽夹", radius: 0.5, center: centerPt, rounds: 100, maxPerOwner: ring })',
          'hint("捕兽夹：已在 1m×1m 未占据地面布置" + (ring >= 5 && 特殊捕兽夹 ? "特殊捕兽夹（不隐形、不触发友方，每回合开始自动向 6m 内最近敌方移动至多 3m）" : "隐形捕兽夹（可被识破隐形发现）") + "；同时存在上限 = " + ring + " 个（超出时最早消失）。生物移动到陷阱上或陷阱受伤时触发：受 " + ([0, 50, 50, 85, 85, 100, 110][ring] ?? 50) + " 威力草物理穿刺并力量豁免失败被束缚（未发现则自动失败），请手动结算触发与解除。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "捕兽夹")) {',
          '  const p = [0, 50, 50, 85, 85, 100, 110][ring] ?? 50',
          '  damage(target, p, { type: "草", aspect: "穿刺", noAttackRoll: true, upcastBonus: false })',
          '  if (!save(target, "力量").ok) {',
          '    status(target, "捕兽夹·困缚", ring >= 3 ? 10 : 5)',
          '    if (ring >= 3) {',
          '      const cur = target.status("流血")',
          '      const add = cur >= 10 ? 0 : Math.min(10 - cur, 3)',
          '      if (add > 0) status(target, "流血", add)',
          '    }',
          '    hint(target.name + "：被捕兽夹夹住（每回合开始重复本效应，直到通过力量豁免解除）；3 环起束缚时 +3 层流血（上限 10）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 换场
  {
    schema: IR_SCHEMA,
    id: 'official.huan-chang',
    name: '换场',
    description:
      '2 环 1 动作（12m）：交换两块中心点在施法范围内的可见普通场地状态（不含背景场地状态与地面物体），或将一片普通场地状态转移至另一处；本招式环位须不小于产生该场地的招式环位；创造者不愿交换时逐块进行施法关键属性对抗，全部成功方可。可临时升环移动更高环位场地。',
    meta: { ring: 2, power: 0, elemType: '一般', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("换场：需要手动选择 12m 内两块普通场地状态的中心点并交换（或不选第二块则该场地被转移）；本招式环位（当前 " + ring + " 环）须不低于产生该场地的招式环位；若创造者不愿交换，逐块进行施法关键属性对抗，全部成功才可交换。背景场地状态与地面物体不可交换。")'
        ].join('\n')
      }
    ]
  },

  // 掉包
  {
    schema: IR_SCHEMA,
    id: 'official.diao-bao',
    name: '掉包',
    description:
      '1 环（每短休 1 次，2 环 2 次、4 环 3 次）6m：选择物攻/物防/特攻/特防之一，若你与目标该项能力变化等级差距 ≤25 层（3 环 35、5 环 45、6 环 55），则交换两者该项能力变化等级。',
    meta: { ring: 1, power: 0, elemType: '恶', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [
      { key: '交换能力', label: '选择交换的能力变化项：物攻/物防/特攻/特防', type: 'string', default: '物攻' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const limit = ring >= 6 ? 55 : ring >= 5 ? 45 : ring >= 3 ? 35 : 25',
          'const st = String(交换能力 || "物攻")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const a = levelOf(caster, st)',
          '  const b = levelOf(t, st)',
          '  if (Math.abs(a - b) <= limit) {',
          '    levelMod(caster, st, b - a)',
          '    levelMod(t, st, a - b)',
          '    hint("掉包：已交换你与 " + t.name + " 的「" + st + "」能力变化等级（" + a + " ↔ " + b + "）。")',
          '  } else {',
          '    hint("掉包：" + t.name + " 的「" + st + "」差距 " + Math.abs(a - b) + " 层超过上限 " + limit + "，交换失败。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 描绘
  {
    schema: IR_SCHEMA,
    id: 'official.miao-hui',
    name: '描绘',
    description:
      '2 环 1 动作（12m）：复制目标身上的一个状态（次级复原术可驱散范围；5 环改为高等复原术范围；持续型或最多 20 层累积型），并附加给施法范围内任意一名目标（可为自身；不愿被附加者魅力豁免成功则无效）。',
    meta: { ring: 2, power: 0, costPP: 60 },
    params: [
      { key: '状态名', label: '要复制的状态名称', type: 'string', default: '灼伤' },
      { key: '层数', label: '附加层数（1–20）', type: 'number', default: 1 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const src = targets.length > 0 ? targets[0] : null',
          'const st = String(状态名 || "灼伤")',
          'const lay = Math.min(20, Math.max(1, Math.floor(Number(层数) || 1)))',
          'if (!src) {',
          '  hint("描绘：请选择 12m 内的状态来源目标（第二个选中目标为接收者，省略则给自己）。")',
          '} else if (!src.hasStatus(st)) {',
          '  hint("描绘：" + src.name + " 身上没有「" + st + "」状态。")',
          '} else {',
          '  const dest = targets.length >= 2 ? targets[1] : caster',
          '  const willing = dest.code === caster.code || !save(dest, "魅力").ok',
          '  if (willing) {',
          '    status(dest, st, lay)',
          '    hint("描绘：复制 " + src.name + " 的「" + st + "」并附加给 " + dest.name + "（" + lay + " 层）；仅限" + (ring >= 5 ? "高等复原术" : "次级复原术") + "可驱散范围内的状态。")',
          '  } else {',
          '    hint("描绘：" + dest.name + " 魅力豁免成功，未被附加「" + st + "」。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  }
]
