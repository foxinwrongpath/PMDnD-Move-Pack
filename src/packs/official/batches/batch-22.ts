/**
 * 批次 22（20 招）：双刃头锤 / 双翼 / 发劲 / 叶刃 / 叶刃：普通攻击 / 叶绿爆震 / 合金光束 / 合金箭 /
 * 吞下 / 吵闹 / 吸取之吻 / 吸取拳 / 吹捧 / 和睦相处 / 哈欠 / 啄食 / 喋喋不休 / 喷出 / 喷射拳 / 喷气撞击。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_22: MoveProgram[] = [
  // 双刃头锤
  {
    schema: IR_SCHEMA,
    id: 'official.shuang-ren-tou-chui',
    name: '双刃头锤',
    description:
      '5 环 245（6 环 260）岩石物理钝击（触及）：攻击具有劣势；命中自身受同威力无属性物理钝击（修正 -2）；目标非昏迷则体质豁免失败昏迷 1 回合；6 环可取消劣势（则自伤无减免），或使目标豁免劣势但自己也要同豁免（劣势）否则昏迷 2 回合。',
    meta: { ring: 5, power: 245, elemType: '岩石', psType: '物理', costPP: 150 },
    params: [
      { key: '取消劣势', label: '6 环：本招式攻击不具有劣势（自身反伤不再有 -2 减免）', type: 'bool', default: false },
      { key: '目标豁免劣势', label: '6 环：使目标体质豁免劣势，但你也需同豁免（劣势）失败则自身昏迷 2 回合', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 260 : 245',
          'const noDis = ring >= 6 && 取消劣势',
          'const disTarget = ring >= 6 && 目标豁免劣势',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "岩石", aspect: "钝击", upcastBonus: false }',
          '  if (!noDis) opts.dis = 1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  damage(caster, p, { type: "无属性", aspect: "钝击", noAttackRoll: true, modifier: noDis ? 0 : -2, upcastBonus: false })',
          '  hint("双刃头锤：命中 " + t.name + "，自身受到 " + p + " 威力无属性物理钝击反伤（修正 " + (noDis ? 0 : -2) + "）。")',
          '  if (!t.hasStatus("昏迷")) {',
          '    const svOpts = {}',
          '    if (disTarget) svOpts.dis = 1',
          '    if (!save(t, "体质", svOpts).ok) status(t, "昏迷", 1)',
          '  }',
          '}',
          'if (disTarget) {',
          '  if (!save(caster, "体质", { dis: 1 }).ok) {',
          '    status(caster, "昏迷", 2)',
          '    hint("双刃头锤 6 环：你选择让目标豁免劣势 → 你也需进行同豁免（劣势），失败 → 自身昏迷 2 回合。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 双翼
  {
    schema: IR_SCHEMA,
    id: 'official.shuang-yi',
    name: '双翼',
    description:
      '1 环（触及，1 动作）：2 次飞行物理钝击 50→85（每升一环 +5）；2 环起施放后可耗最多 3m 移动力移动（不招致借机）；3 环起施放前也可；4 环可攻击不同目标；5 环第一击后可令目标敏捷豁免，失败则第二击优势 +1 修正、成功则第二击劣势；6 环可用攻击动作，并可附赠动作敏捷检定使本招式移动力消耗 0.5 倍。',
    meta: { ring: 1, power: 50, elemType: '飞行', psType: '物理', costPP: 30 },
    params: [
      { key: '二击强化', label: '5 环：第一击后的敏捷豁免结果「无」/「失败」（第二击优势 +1）/「成功」（第二击劣势）', type: 'string', default: '无' },
      { key: '附赠检定成功', label: '6 环：使用 1 附赠动作进行敏捷检定（DC 12+环位）成功，本招式期间移动消耗 0.5 倍', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = 50 + 5 * (ring - 1)',
          'const t1 = targets[0]',
          'const t2 = ring >= 4 && targets.length > 1 ? targets[1] : t1',
          'if (t1) damage(t1, p, { type: "飞行", aspect: "钝击", upcastBonus: false })',
          'if (t2) {',
          '  const opts2 = { type: "飞行", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 5 && String(二击强化) === "失败") { opts2.adv = 1; opts2.modifier = 1 }',
          '  else if (ring >= 5 && String(二击强化) === "成功") opts2.dis = 1',
          '  damage(t2, p, opts2)',
          '}',
          'if (ring >= 2) hint("2 环起：施放后可消耗最多 3m 移动力移动且不招致借机攻击" + (ring >= 3 ? "；3 环起施放前也可如此移动" : "") + "。" + (ring >= 4 ? "4 环：可让两次攻击攻击不同目标（列表前两个），两次攻击之间也可消耗最多 3m 移动力移动。" : ""))',
          'if (ring >= 5) hint("5 环：第一段命中后可令目标敏捷豁免——失败则第二段获得优势且伤害修正 +1；成功则第二段获得劣势（无论攻击谁）。")',
          'if (ring >= 6) {',
          '  if (附赠检定成功) hint("6 环：已用 1 附赠动作完成 DC " + (12 + ring) + " 敏捷检定成功 → 本招式期间所有移动消耗变为 0.5 倍（一般每次可移动 6m）。")',
          '  hint("6 环：可用 1 个攻击动作施放本招式。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 发劲
  {
    schema: IR_SCHEMA,
    id: 'official.fa-jin',
    name: '发劲',
    description:
      '1 环 85→175 格斗物理钝击（触及）：体质豁免失败 +2 层麻痹（6 环 4 层）；2 环失败击退 3m（5 环 6m，每米额外 +1 麻痹与看破）；3 环智力豁免失败 +2 层看破（6 环 4 层）；4 环麻痹后追加麻痹转完全麻痹豁免（DC=层数+15）；6 环看破后追加看破转超会心豁免。',
    meta: { ring: 1, power: 85, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const layer = ring >= 6 ? 4 : 2',
          'const pushDist = ring >= 5 ? 6 : ring >= 2 ? 3 : 0',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "格斗", aspect: "钝击", upcastBonus: false })',
          '  if (!save(t, "体质").ok) {',
          '    status(t, "麻痹", layer)',
          '    if (pushDist > 0) {',
          '      push(t, pushDist)',
          '      hint(t.name + "：被击退至多 " + pushDist + "m。")',
          '      if (ring >= 5) {',
          '        status(t, "麻痹", pushDist)',
          '        status(t, "看破", pushDist)',
          '        hint(t.name + "：5 环每被击退 1m 额外 +1 层麻痹与 +1 层看破（共 +" + pushDist + " 层，不触发 4/6 环转化判定）。")',
          '      }',
          '    }',
          '    if (ring >= 4) {',
          '      const total = Number(t.status("麻痹")) || 0',
          '      if (total > 0 && !save(t, "体质", { dc: total + 15 }).ok) hint(t.name + "：麻痹转完全麻痹体质豁免（DC " + (total + 15) + "）失败 → 进入完全麻痹（层数不足 20 时麻痹全部消失，请手动处理）。")',
          '    }',
          '  }',
          '  if (ring >= 3) {',
          '    if (!save(t, "智力").ok) {',
          '      status(t, "看破", layer)',
          '      if (ring >= 6) {',
          '        const total = Number(t.status("看破")) || 0',
          '        if (total > 0 && !save(t, "体质", { dc: total + 15 }).ok) hint(t.name + "：看破转超会心体质豁免（DC " + (total + 15) + "）失败 → 进入超会心（层数不足 20 时看破全部消失，请手动处理）。")',
          '      }',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 叶刃
  {
    schema: IR_SCHEMA,
    id: 'official.ye-ren',
    name: '叶刃',
    description:
      '1 环 75→130 草物理挥砍（触及）：攻击具有优势；3 环起非暴击获得 1 层「叶刃：锋锐」（6 环最多 3 层，暴击则失去全部），每层额外 +1 优势；4 环敏捷豁免失败物防 -20；5 环普通攻击命中被降物防目标额外 -10；6 环每层锋锐暴击掷骰 +3；2 环预备自动获普通攻击。',
    meta: { ring: 1, power: 75, elemType: '草', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '叶刃：锋锐', accumulate: false, stack: 3, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 85, 100, 110, 120, 130][ring] ?? 75',
          'const maxStack = ring >= 6 ? 3 : 1',
          'const stacks = Math.min(maxStack, Number(caster.status("叶刃：锋锐")) || 0)',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "草", aspect: "挥砍", adv: 1 + stacks, upcastBonus: false }',
          '  if (ring >= 6 && stacks > 0) opts.critRollBonus = 3 * stacks',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 3) {',
          '    if (r.crit) {',
          '      if (caster.hasStatus("叶刃：锋锐")) removeStatus(caster, "叶刃：锋锐")',
          '    } else {',
          '      const cur = Number(caster.status("叶刃：锋锐")) || 0',
          '      if (cur < maxStack) status(caster, "叶刃：锋锐", 1)',
          '    }',
          '  }',
          '  if (ring >= 4 && !save(t, "敏捷").ok) attrMod(t, "物防", -20)',
          '}',
          'if (ring >= 2) hint("2 环起：预备本招式时自动获得相同环位的固有招式「叶刃：普通攻击」，解除预备时移除。")',
          'if (ring >= 5) hint("5 环：叶刃：普通攻击命中被本招式附加物防下降的目标时，额外使其获得可叠加的物防 -10。")'
        ].join('\n')
      }
    ]
  },

  // 叶刃：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.ye-ren-pu-tong-gong-ji',
    name: '叶刃：普通攻击',
    description: '2 环 110→175 草物理挥砍（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '草', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  damage(t, p, { type: "草", aspect: "挥砍", upcastBonus: false })',
          '}',
          'hint("叶刃：普通攻击：视为一次近战徒手或近战武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 叶绿爆震
  {
    schema: IR_SCHEMA,
    id: 'official.ye-l-bao-zhen',
    name: '叶绿爆震',
    description:
      '1 环 105→170 草特殊（自身前方 1m 宽 12m，3 环 3m 宽、6 环 5m 宽 20m，受威胁）：敏捷豁免失败受伤、成功修正 -2；使用后自身受同威力无属性特殊伤害（修正 -2）；2 环可消耗全部草一致加成使修正 +2（4 环 10 回合恢复）；5/6 环路径产生 5 层（6 环 10 层）青草场地 5 回合。',
    meta: { ring: 1, power: 105, elemType: '草', psType: '特殊', costPP: 30 },
    params: [
      { key: '消耗草一致', label: '2 环：消耗全部草属性一致加成（≥30）使本招式伤害修正 +2', type: 'bool', default: false },
      { key: '创造青草场地', label: '6 环：未消耗一致加成时也创造 5 层青草场地', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 105, 105, 130, 140, 155, 170][ring] ?? 105',
          'const burn = ring >= 2 && 消耗草一致',
          'const mod = burn ? 2 : 0',
          'hint("叶绿爆震：自身前方 " + (ring >= 6 ? "5m 宽 20m 远" : ring >= 3 ? "3m 宽 12m 远" : "1m 宽 12m 远") + " 范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "草", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '}',
          'damage(caster, p, { type: "无属性", noAttackRoll: true, modifier: -2, upcastBonus: false })',
          'hint("叶绿爆震：使用后自身受到 " + p + " 威力无属性特殊伤害（修正 -2）。")',
          'if (burn) hint("已消耗全部草属性一致加成 → 本招式伤害修正 +2；消耗的草一致加成消失至下次短休（4 环起改为 10 回合恢复，在 ≥5 层青草场地或 ≥5 层强烈光照下每回合恢复加倍）。")',
          'const makeField = ring >= 5 && (burn || (ring >= 6 && 创造青草场地))',
          'if (makeField) {',
          '  const layers = ring >= 6 && burn ? 10 : 5',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "叶绿青草场地", radius: 2, center: centerPt, rounds: 5, maxPerOwner: 1 })',
          '  hint("叶绿爆震：招式路径经过的地面产生 " + layers + " 层青草场地（普通场地状态，5 回合，每回合开始 -1 回合；同一施术者最多 1 片）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 合金光束
  {
    schema: IR_SCHEMA,
    id: 'official.he-jin-guang-shu',
    name: '合金光束',
    description:
      '2 环 90→150 钢特殊（自身前方 1m 宽 12m，4 环 3m 宽，受威胁）：敏捷豁免失败受伤并 +2 层共振（3 环 3 层、6 环 5 层），成功修正 -2；5 环力量豁免失败被击退至多 3m（共用距离）；6 环共振后追加共振转震荡豁免（DC=层数+15）。',
    meta: { ring: 2, power: 90, elemType: '钢', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'const res = ring >= 6 ? 5 : ring >= 3 ? 3 : 2',
          'hint("合金光束：自身前方 " + (ring >= 4 ? "3m 宽 12m 长" : "1m 宽 12m 长") + " 范围内所有目标（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "钢", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "共振", res)',
          '    if (ring >= 6) {',
          '      const total = Number(t.status("共振")) || 0',
          '      if (total > 0 && !save(t, "体质", { dc: total + 15 }).ok) hint(t.name + "：共振转震荡体质豁免（DC " + (total + 15) + "）失败 → 进入震荡（层数不足 20 时共振全部消失）。")',
          '    }',
          '  }',
          '  if (ring >= 5 && !save(t, "力量").ok) push(t, 3)',
          '}',
          'if (ring >= 5) hint("5 环：未通过力量豁免的目标沿招式范围被击退至多 3m（所有目标共用击退距离）。")'
        ].join('\n')
      }
    ]
  },

  // 合金箭
  {
    schema: IR_SCHEMA,
    id: 'official.he-jin-jian',
    name: '合金箭',
    description:
      '1 环 80→140 钢物理穿刺（12m 受威胁）：2 环体质豁免失败 +2 层共振（6 环 5 层）；4 环力量豁免失败物攻 -20；5 环未通过上述任一豁免则物防 -20；6 环可穿透至多 2 个后续目标（每个 -2 修正，共 3 个目标）。',
    meta: { ring: 1, power: 80, elemType: '钢', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const maxN = ring >= 6 ? Math.min(3, targets.length) : 1',
          'for (let i = 0; i < maxN; i++) {',
          '  const t = targets[i]',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const mod = ring >= 6 ? -2 * i : 0',
          '  damage(t, p, { type: "钢", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '  const failCon = ring >= 2 && !save(t, "体质").ok',
          '  if (failCon) status(t, "共振", ring >= 6 ? 5 : 2)',
          '  const failStr = ring >= 4 && !save(t, "力量").ok',
          '  if (failStr) attrMod(t, "物攻", -20)',
          '  if (ring >= 5 && (failCon || failStr)) attrMod(t, "物防", -20)',
          '}',
          'if (ring >= 6 && targets.length > 1) hint("合金箭 6 环：箭矢命中后可继续飞行至最远处，穿透最多 2 个后续目标（列表前 3 个依次受击，修正 0 / -2 / -4）。")'
        ].join('\n')
      }
    ]
  },

  // 吞下
  {
    schema: IR_SCHEMA,
    id: 'official.tun-xia',
    name: '吞下',
    description:
      '1 动作（能量蓄积衍生）：给予自身对应威力的治疗（继承能量蓄积的属性一致加成与攻击加值），消耗全部储存的能量并结束专注；能量蓄积 4 环起可改为对 12m 内一个生物使用（治疗修正 -0.5）。',
    meta: { ring: 3, power: 0, elemType: '一般', costPP: 90 },
    params: [
      { key: '能量威力', label: '本次吞下的治疗威力（取能量蓄积的威力，按环位/储存层数填写）', type: 'number', default: 0 },
      { key: '喂食友方', label: '4 环：改为对 12m 内一个生物使用（治疗修正 -0.5）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = Math.max(1, Number(能量威力) || 0)',
          'const feed = ring >= 4 && 喂食友方',
          'if (feed) {',
          '  for (const t of targets) heal(t, p, { modifier: -0.5 })',
          '  hint("吞下：对 12m 内目标治疗 " + p + " 威力（治疗修正 -0.5）。")',
          '} else {',
          '  heal(caster, p, {})',
          '  hint("吞下：治疗自身 " + p + " 威力。")',
          '}',
          'if (caster.concentrating) endConcentrate(caster)',
          'hint("吞下：已消耗全部「储存的能量」层数并结束对能量蓄积的专注（属性一致加成与攻击加值继承能量蓄积）。")'
        ].join('\n')
      }
    ]
  },

  // 吵闹
  {
    schema: IR_SCHEMA,
    id: 'official.chao-nao',
    name: '吵闹',
    description:
      '3 环 115→150 力场特殊（自身周围 3m）：感知豁免失败受伤、成功修正 -2，随后自身进入「吵闹」3 回合（无法移动、不能使用其他招式/普通攻击/道具/专注，可 1 动作不耗 PP 再次施放；周围 3m 内生物无法睡眠/瞌睡且移除已有瞌睡睡眠）；4 环起范围内无法进入专注且专注目标开始回合或首次进入时感知豁免失败被打断；5 环最后一回合可附赠动作使动作吵闹 +1 并令全体额外体质豁免失败震慑 1 回合与耳聋 3 回合；6 环可选不伤队友。',
    meta: { ring: 3, power: 115, elemType: '力场', psType: '特殊', costPP: 90 },
    params: [
      { key: '不伤队友', label: '6 环：本招式不再对队友造成影响', type: 'bool', default: false },
      { key: '最后一回合', label: '5 环：吵闹状态剩余最后一回合时以动作施放（修正 +1 并追加体质豁免）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '吵闹', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, cannotMove: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 115, 125, 140, 150][ring] ?? 115',
          'const last = ring >= 5 && 最后一回合',
          'const mod = last ? 1 : 0',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 6 && 不伤队友 && isAlly(caster, t)) continue',
          '  const sv = save(t, "感知")',
          '  damage(t, p, { type: "力场", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (last && !save(t, "体质").ok) {',
          '    status(t, "震慑", 1)',
          '    status(t, "耳聋", 3)',
          '  }',
          '}',
          'if (!caster.hasStatus("吵闹")) status(caster, "吵闹", 3)',
          'for (const c of allCreatures()) {',
          '  if (distance(caster, c) <= 3) {',
          '    if (c.hasStatus("瞌睡")) removeStatus(c, "瞌睡")',
          '    if (c.hasStatus("睡眠")) removeStatus(c, "睡眠")',
          '  }',
          '}',
          'hint("吵闹：自身周围 3m 内生物无法进入睡眠/主动睡眠，也不会获得瞌睡（已有瞌睡被移除，睡眠立即苏醒）。" + (ring >= 4 ? "4 环：范围内目标无法进入对招式/法术的专注；专注目标在范围内开始回合或每回合首次进入时需感知豁免（失败打断专注）。" : "") + "吵闹状态期间：你无法移动、无法普通攻击/使用道具/施放其他招式或维持专注，可用 1 动作再次施放本招式（不耗 PP，不延长状态）；6 环：队友亦免疫睡眠/瞌睡，范围内友方不受以言语成分为载体的法术影响。")',
          'if (last) hint("5 环最后一回合：以动作施放的吵闹伤害修正 +1，且所有目标需额外体质豁免，失败获得 1 回合震慑与 3 回合耳聋。")'
        ].join('\n')
      }
    ]
  },

  // 吸取之吻
  {
    schema: IR_SCHEMA,
    id: 'official.xi-qu-zhi-wen',
    name: '吸取之吻',
    description:
      '1 环 65→130 妖精特殊穿刺（触及，3 环 3m、5 环 6m）：有效伤害 50%（6 环 100%）治疗自身；2 环感知豁免失败 +2 层迷离（6 环 5 层且成功也 2 层）；3 环飞吻触及外目标修正 -1 且受受威胁影响；4/6 环可把治疗转移/平分给友方。',
    meta: { ring: 1, power: 65, elemType: '妖精', psType: '特殊', costPP: 30 },
    params: [{ key: '转移治疗', label: '4 环：将本次治疗转移给施法范围内另一友方（6 环可平分给所有友方）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 115, 125, 130][ring] ?? 65',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const far = distance(caster, t) > 1.5',
          '  const opts = { type: "妖精", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 3 && far) opts.modifier = -1',
          '  const r = damage(t, p, opts)',
          '  if (r.damage > 0) {',
          '    const amt = Math.floor(r.damage * (ring >= 6 ? 1 : 0.5))',
          '    if (amt > 0) {',
          '      if (ring >= 4 && 转移治疗) hint("吸取之吻：可转移治疗量 " + amt + "（4 环转移给施法范围内一个友方；6 环可平分给范围内包括你的所有友方）。")',
          '      else { heal(caster, amt); hint("吸取之吻：有效伤害 " + r.damage + " → 治疗自身 " + amt + "。") }',
          '    }',
          '  }',
          '  if (ring >= 2) {',
          '    const sv = save(t, "感知")',
          '    if (!sv.ok) status(t, "迷离", ring >= 6 ? 5 : 2)',
          '    else if (ring >= 6) status(t, "迷离", 2)',
          '  }',
          '}',
          'if (ring >= 3) hint("3 环起施法距离 3m（5 环 6m）；用飞吻攻击触及外目标时伤害修正 -1 且受受威胁状态影响。")'
        ].join('\n')
      }
    ]
  },

  // 吸取拳
  {
    schema: IR_SCHEMA,
    id: 'official.xi-qu-quan',
    name: '吸取拳',
    description:
      '2 环 85→130 格斗物理钝击（触及）：有效伤害 50% 回复 HP；3 环可选不回复改为对自身造成同威力无属性特殊伤害（物攻，修正 -2，不触发专注豁免、无视护盾）且本招式修正 +1；4 环回复前目标体质豁免失败则回复 75% 并使目标 +3 层看破（3 环自伤时目标豁免劣势）；5 环 HP ≤25% 时 +1 优势；6 环可改为等量护盾，且与上次选择不同则暴击阈值 -1 与 +1 优势。',
    meta: { ring: 2, power: 85, elemType: '格斗', psType: '物理', costPP: 60 },
    params: [
      { key: '扣除自HP', label: '3 环：不吸取 HP，改为对自身造成无属性特殊伤害（物攻，修正 -2），本招式伤害修正 +1', type: 'bool', default: false },
      { key: '转为护盾', label: '6 环：将回复量改为等量护盾', type: 'bool', default: false },
      { key: '上次选择不同', label: '6 环：本次吸取/扣血的选择与上次使用本招式时不同（暴击阈值 -1 且 +1 优势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 115, 125, 130][ring] ?? 85',
          'const useSelf = ring >= 3 && 扣除自HP',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "格斗", aspect: "钝击", upcastBonus: false }',
          '  if (useSelf) opts.modifier = 1',
          '  let advN = 0',
          '  if (ring >= 5 && caster.hpRatio <= 0.25) advN += 1',
          '  if (ring >= 6 && 上次选择不同) { advN += 1; opts.critThreshold = 19 }',
          '  if (advN > 0) opts.adv = advN',
          '  const r = damage(t, p, opts)',
          '  if (r.damage <= 0) continue',
          '  if (useSelf) {',
          '    damage(caster, p, { type: "无属性", attack: "物攻", def: "特防", noAttackRoll: true, modifier: -2, upcastBonus: false })',
          '    hint("吸取拳：改为对自身造成 " + p + " 威力无属性特殊伤害（物攻，修正 -2；不触发专注豁免、无视护盾），本招式伤害修正 +1。")',
          '    if (ring >= 4 && !save(t, "体质", { dis: 1 }).ok) status(t, "看破", 3)',
          '  } else {',
          '    let ratio = 0.5',
          '    if (ring >= 4) {',
          '      if (!save(t, "体质").ok) { ratio = 0.75; status(t, "看破", 3) }',
          '    }',
          '    const amt = Math.floor(r.damage * ratio)',
          '    if (amt > 0) {',
          '      if (ring >= 6 && 转为护盾) { shield(caster, amt, true); hint("吸取拳：回复量 " + amt + " 转为等量护盾。") }',
          '      else { heal(caster, amt); hint("吸取拳：有效伤害 " + r.damage + " → 回复 HP " + amt + "。") }',
          '    }',
          '  }',
          '}',
          'if (ring >= 5) hint("5 环起：可用 1 个攻击动作施放本招式；HP 不多于 25% 时本招式 +1 优势。")'
        ].join('\n')
      }
    ]
  },

  // 吹捧
  {
    schema: IR_SCHEMA,
    id: 'official.chui-peng',
    name: '吹捧',
    description:
      '2 环（12m）：智力豁免失败（可自愿失败）陷入混乱 2 回合（4 环 3 回合、6 环可选 1–5 回合），期间其攻击伤害修正 +1（4 环可选 +2）；6 环自愿失败时混乱结束后伤害加成额外持续 1 回合。',
    meta: { ring: 2, power: 0, elemType: '恶', costPP: 60 },
    params: [
      { key: '混乱回合数', label: '6 环：混乱持续回合数（1–5）', type: 'number', default: 0 },
      { key: '伤害加成', label: '4 环：期间攻击伤害修正「1」或「2」', type: 'number', default: 1 },
      { key: '自愿失败', label: '6 环：目标自愿使豁免失败（混乱结束后伤害加成额外持续 1 回合）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'let turns = ring >= 4 ? 3 : 2',
          'if (ring >= 6 && Number(混乱回合数) >= 1) turns = Math.min(5, Number(混乱回合数))',
          'const bonus = ring >= 4 && Number(伤害加成) >= 2 ? 2 : 1',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "智力").ok) {',
          '    status(t, "混乱", turns)',
          '    hint(t.name + "：混乱 " + turns + " 回合，期间其攻击伤害修正 +" + bonus + (ring >= 6 && 自愿失败 ? "；混乱结束后该伤害加成额外持续 1 回合。" : "。"))',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 和睦相处
  {
    schema: IR_SCHEMA,
    id: 'official.he-mu-xiang-chu',
    name: '和睦相处',
    description:
      '1 环（每短休 1 次，3m）：感知豁免失败则物攻 -25 且被魅惑 3 回合（期间不能主动攻击或把你纳入招式范围；你对其造成伤害/负面效果则魅惑立刻结束；每回合开始可再豁免）；可使一次游说检定获得优势。',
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
          '  if (!save(t, "感知").ok) {',
          '    attrMod(t, "物攻", -25)',
          '    status(t, "魅惑", 3)',
          '    hint(t.name + "：物攻 -25 并被魅惑 3 回合（不能主动攻击你或把你纳入招式范围；你对其造成伤害或负面效应则魅惑立刻结束；其每回合开始可再感知豁免解除）。")',
          '  }',
          '}',
          'hint("剧情：可使你当前的游说检定获得优势（可选择是否产生招式实际效果）。")'
        ].join('\n')
      }
    ]
  },

  // 哈欠
  {
    schema: IR_SCHEMA,
    id: 'official.ha-qian',
    name: '哈欠',
    description:
      '1 环附赠（触及）：仅当你处于瞌睡或睡眠状态时可用——降低自身瞌睡至多 10 层（可选），感知豁免失败的目标获得相同层数瞌睡（至少 5 层）；无法减少自身睡眠持续时间。',
    meta: { ring: 1, power: 0, elemType: '一般', costPP: 30 },
    params: [{ key: '降低层数', label: '降低自身瞌睡状态层数（0–10）', type: 'number', default: 0 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (!(caster.hasStatus("瞌睡") || caster.hasStatus("睡眠"))) hint("哈欠：仅当你处于瞌睡或睡眠状态时才能使用本招式。")',
          'const reduce = Math.max(0, Math.min(10, Number(降低层数) || 0))',
          'if (reduce > 0 && caster.hasStatus("瞌睡")) removeStatus(caster, "瞌睡", reduce)',
          'const layer = Math.max(5, reduce)',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (!save(t, "感知").ok) status(t, "瞌睡", layer)',
          '}',
          'hint("哈欠：已降低自身瞌睡 " + reduce + " 层；对方感知豁免失败者获得 " + layer + " 层瞌睡（无法减少自身睡眠的持续时间）。")'
        ].join('\n')
      }
    ]
  },

  // 啄食
  {
    schema: IR_SCHEMA,
    id: 'official.zhuo-shi',
    name: '啄食',
    description:
      '1 环 65→130 飞行物理穿刺（触及）：魅力豁免失败则随机夺取目标一项 >0 能力变化等级（最多 25，4/6 环 35）；2 环目标该项向基准降 25；3 环魅力豁免在攻击前且可夺取能力种类多于可夺数时每多 1 种 +1 优势；5 环暴击可额外夺 1 项；6 环可多夺 1 项且每多 1 种暴击掷骰 +5。',
    meta: { ring: 1, power: 65, elemType: '飞行', psType: '物理', costPP: 30 },
    params: [
      { key: '夺取项', label: '夺取的能力（「自动随机」或 物攻/物防/特攻/特防/速度）', type: 'string', default: '自动随机' },
      { key: '可夺种类数', label: '3/6 环：目标可夺取的能力种类数（用于计算额外优势）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 115, 125, 130][ring] ?? 65',
          'const cap = ring >= 4 ? 35 : 25',
          'const stats = ["物攻", "物防", "特攻", "特防", "速度"]',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const avail = []',
          '  for (const s of stats) { if (levelOf(t, s) > 0) avail.push(s) }',
          '  let charmFail = false',
          '  let advN = 0',
          '  if (ring >= 3) {',
          '    charmFail = !save(t, "魅力").ok',
          '    const more = Math.max(0, Number(可夺种类数) || avail.length) - 1',
          '    if (charmFail && more > 0) advN = Math.min(4, more)',
          '  }',
          '  const opts = { type: "飞行", aspect: "穿刺", upcastBonus: false }',
          '  if (advN > 0) opts.adv = advN',
          '  if (ring >= 6 && avail.length > Math.max(1, Number(可夺种类数) || 0) && (Number(可夺种类数) || 0) > 0) opts.critRollBonus = 5',
          '  const r = damage(t, p, opts)',
          '  if (ring < 3) charmFail = !save(t, "魅力").ok',
          '  if (charmFail && avail.length > 0) {',
          '    let pick = String(夺取项)',
          '    if (stats.indexOf(pick) < 0 || levelOf(t, pick) <= 0) {',
          '      const idx = randInt(0, avail.length - 1)',
          '      pick = avail[idx]',
          '    }',
          '    const cur = levelOf(t, pick)',
          '    const take = Math.min(cur, cap)',
          '    levelMod(caster, pick, take)',
          '    if (ring >= 2) levelMod(t, pick, -take)',
          '    hint("啄食：夺取 " + t.name + " 的「" + pick + "」能力变化等级 " + take + " 层（你 +" + take + (ring >= 2 ? "，目标 -" + take : "") + "）。")',
          '  }',
          '  if (ring >= 5 && r.crit && avail.length > 1) hint("5 环暴击：可再夺取另一项能力变化等级（无论目标是否通过魅力豁免）。")',
          '}',
          'if (ring >= 6) hint("6 环：可选择多夺取 1 项能力强化（可在目标魅力豁免结果出来后决定）。")'
        ].join('\n')
      }
    ]
  },

  // 喋喋不休
  {
    schema: IR_SCHEMA,
    id: 'official.die-die-bu-xiu',
    name: '喋喋不休',
    description:
      '2 环 50（4 环 70、6 环 85）力场特殊（自身周围 5m，6 环 12m，含友方）：感知豁免失败受伤并混乱 1 回合（6 环 3 回合）；聋者自动通过；4 环豁免劣势；专注至多 3 回合且期间每回合必须用 1 动作持续发声。',
    meta: { ring: 2, power: 50, elemType: '力场', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 85 : ring >= 4 ? 70 : 50',
          'const rad = ring >= 6 ? 12 : 5',
          'const dur = ring >= 6 ? 3 : 1',
          'concentrate(caster)',
          'hint("喋喋不休：自身周围 " + rad + "m 内所有目标（含友方，请选中范围内目标）；不能听见你声音的目标自动通过。" + "专注至多 3 回合：期间你不能进行其他操作，每回合必须消耗 1 动作在原地持续发出噪音，且无法主动停止专注。多次混乱只取最高持续时间。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const svOpts = {}',
          '  if (ring >= 4) svOpts.dis = 1',
          '  if (save(t, "感知", svOpts).ok) continue',
          '  damage(t, p, { type: "力场", noAttackRoll: true, upcastBonus: false })',
          '  status(t, "混乱", dur)',
          '}',
          'hint("剧情：可在 6 秒内传达 30 个音节的信息（可选择是否造成实际影响）。")'
        ].join('\n')
      }
    ]
  },

  // 喷出
  {
    schema: IR_SCHEMA,
    id: 'official.pen-chu',
    name: '喷出',
    description:
      '1 动作（能量蓄积衍生）：选择 12m（受威胁）内一个目标，按抛物线造成对应威力的一般属性特殊伤害（继承能量蓄积的属性一致加成与攻击加值），消耗全部储存的能量并结束专注。',
    meta: { ring: 3, power: 0, elemType: '一般', psType: '特殊', costPP: 90 },
    params: [{ key: '能量威力', label: '本次喷出的伤害威力（取能量蓄积的威力，按环位/储存层数填写）', type: 'number', default: 0 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = Math.max(1, Number(能量威力) || 0)',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "一般", upcastBonus: false })',
          '}',
          'if (caster.concentrating) endConcentrate(caster)',
          'hint("喷出：造成 " + p + " 威力一般属性特殊伤害（属性一致加成与攻击加值继承能量蓄积）；已消耗全部「储存的能量」层数并结束专注。")'
        ].join('\n')
      }
    ]
  },

  // 喷射拳
  {
    schema: IR_SCHEMA,
    id: 'official.pen-she-quan',
    name: '喷射拳',
    description:
      '1 环 75→155 水物理钝击（触及，施法距离为施法关键属性调整值，至少触及）：消耗等量移动力直线移动至目标身旁（不招致借机），视为徒手打击；2 环体质豁免失败 +3 层潮湿；3 环可用附赠动作施放（修正 -2）；4 环可用攻击动作；5 环目标每 4 层潮湿暴击阈值 -1；6 环移动时可携带触及内一名单位。',
    meta: { ring: 1, power: 75, elemType: '水', psType: '物理', costPP: 30 },
    params: [{ key: '附赠施放', label: '3 环：改用 1 个附赠动作施放（伤害修正 -2）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 100, 120, 135, 145, 155][ring] ?? 75',
          'const bonus = ring >= 3 && 附赠施放',
          'const mod = bonus ? -2 : 0',
          'if (bonus) resource(caster, "bonusAction", -1)',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "水", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '  if (ring >= 5) {',
          '    const wet = Number(t.status("潮湿")) || 0',
          '    const cut = Math.min(5, Math.floor(wet / 4))',
          '    if (cut > 0) opts.critThreshold = 20 - cut',
          '  }',
          '  damage(t, p, opts)',
          '  if (ring >= 2 && !save(t, "体质").ok) status(t, "潮湿", 3)',
          '}',
          'hint("喷射拳：消耗等量移动力直线移动到目标身旁（不招致借机攻击），视为一次徒手打击；施法距离为施法关键属性调整值（至少触及内）。" + (bonus ? "已以附赠动作施放，伤害修正 -2。" : "") + (ring >= 4 ? "4 环：可用 1 个攻击动作施放。" : "") + (ring >= 6 ? "6 环：移动时可携带触及范围内一名单位（不超可携带重量、体型不超过你一级；非自愿需进行施法属性对抗其力量或敏捷；携带移动时移动力消耗增加 1 倍，停止时放于触及内一处未占据地点）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 喷气撞击
  {
    schema: IR_SCHEMA,
    id: 'official.pen-qi-zhuang-ji',
    name: '喷气撞击',
    description:
      '1 环 80→140 飞行物理钝击（4m，2 环 6m）：消耗等量移动力直线突进至目标身旁（不招致借机）；3 环力量豁免失败被击退至多 3m；4 环可用攻击动作；5 环突进无视地形与高地差；6 环可用附赠动作施放（每环 15 PP，修正 -1）。',
    meta: { ring: 1, power: 80, elemType: '飞行', psType: '物理', costPP: 30 },
    params: [{ key: '附赠施放', label: '6 环：改用 1 个附赠动作施放（每环 15 PP，伤害修正 -1）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const bonus = ring >= 6 && 附赠施放',
          'const mod = bonus ? -1 : 0',
          'if (bonus) resource(caster, "bonusAction", -1)',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  damage(t, p, { type: "飞行", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (ring >= 3 && !save(t, "力量").ok) push(t, 3)',
          '}',
          'hint("喷气撞击：" + (ring >= 2 ? "6m" : "4m") + " 内目标；消耗等量移动力直线突进至目标身旁（不招致借机攻击）" + (ring >= 5 ? "；5 环起可无视高地差及地形阻碍直接飞跃至目标地点" : "") + (bonus ? "；6 环以附赠动作施放（每环 15 PP），伤害修正 -1" : "") + "。" + (ring >= 4 ? "4 环起可用 1 个攻击动作施放。" : ""))'
        ].join('\n')
      }
    ]
  }
]
