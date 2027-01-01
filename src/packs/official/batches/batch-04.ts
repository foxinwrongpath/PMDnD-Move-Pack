/**
 * batch-04：第一世代（20 招）。
 * 含专注睡眠（唱歌）、冲锋（啄钻）、处决技三件套（地球上投系列）、灼热区域（大字爆炎）、
 * 多段（尖刺加农炮）、状态周期（寄生种子）与派生普通攻击（大闹一番/居合劈系列）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'
import { makeAttackMove, makeSaveMove } from '../../../factory'

export const BATCH_04: MoveProgram[] = [
  // 唱歌
  {
    schema: IR_SCHEMA,
    id: 'official.chang-ge',
    name: '唱歌',
    description:
      '1 环专注至多 1 分钟：6m 内所有能听见的目标感知豁免（3 环前具有优势）失败陷入睡眠；专注结束或离开范围时苏醒；2 / 4 环移动消耗降低，5 环主动结束获得「安可」，6 环可选不影响友方。',
    meta: { ring: 1, power: 0, elemType: '力场', psType: '特殊', costPP: 30 },
    params: [{ key: '不影响友方', label: '6 环：不对友方目标生效', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'hint("唱歌范围：你周围 6m 内所有能听见声音的目标（不分敌我，请全部选中）。")',
          'if (ring < 3) hint("1–2 环：目标的感知豁免具有优势。")',
          'if (ring >= 2) hint("2 环起专注期间可移动（2 环移动消耗 +3 倍，4 环起 +1 倍）；专注期间敏捷豁免劣势、范围外敌人攻击你具有优势。")',
          'for (const t of targets) {',
          '  if (不影响友方 && ring >= 6 && isAlly(caster, t)) continue',
          '  const opts = {}',
          '  if (ring < 3) opts.adv = 1',
          '  if (!save(t, "感知", opts).ok) status(t, "睡眠", 10)',
          '}',
          'if (ring >= 5) hint("5 环：主动结束唱歌后获得「安可」状态（回合数=保持专注回数）；安可期间每回合一次可用 1 动作再唱 6m 睡眠 1 回合，并使安可回合数 -3。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  let removed = 0',
          '  for (const c of allCreatures()) {',
          '    removed += removeStatusBySource(c, { caster: caster.code, move: moveName })',
          '  }',
          '  if (removed > 0) log("唱歌结束：驱散本招式造成的 " + removed + " 层睡眠")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 啄
  makeAttackMove({
    id: 'official.zhuo',
    name: '啄',
    description: '0 环飞行属性近战戏法（触及，1 攻击动作，视为徒手打击）：造成 50 威力物理穿刺伤害。',
    meta: { ring: 0, power: 50, elemType: '飞行', psType: '物理', costPP: 0 },
    aspect: '穿刺'
  }),

  // 啄钻
  {
    schema: IR_SCHEMA,
    id: 'official.zhuo-zuan',
    name: '啄钻',
    description:
      '2 环起沿直线冲锋至多 6m（4 环 12m）并刺击路径上阻挡你的目标（105→165 飞行物理穿刺）；冲锋不足 4m 伤害修正 -2；3 环起冲锋 ≥4m 且目标力量豁免失败则不可阻挡、被卷入冲锋并击退到终点；6 环冲锋 ≥6m 伤害修正 +1。',
    meta: { ring: 2, power: 105, elemType: '飞行', psType: '物理', costPP: 60 },
    params: [{ key: '冲锋距离', label: '本次实际冲锋距离（米，≥4 不受 -2 惩罚）', type: 'number', default: 4 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 105, 130, 145, 155, 165][ring] ?? 105',
          'const dist = Math.max(0, Number(冲锋距离) || 0)',
          'let mod = dist < 4 ? -2 : 0',
          'if (ring >= 6 && dist >= 6) mod += 1',
          'hint("啄钻：直线冲锋至多 " + (ring >= 4 ? 12 : 6) + "m，不招致借机攻击；路径与落点由地图人工确认，请选中被撞击的目标。")',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "飞行", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '  if (ring >= 3 && dist >= 4 && r.hit) {',
          '    if (!save(t, "力量").ok) {',
          '      hint(t.name + " 未能阻挡：被卷入冲锋并击退到终点（撞击者不会再次受伤害与豁免）；请手动移动该目标。")',
          '    } else {',
          '      hint(t.name + " 力量豁免成功：成功阻挡你的冲锋。")',
          '    }',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环起：被卷入冲锋的目标在之后每次撞击新目标或障碍物时额外受一次同威力伤害（无属性物理钝击，修正 -4，6 环撞击停止时改为 -2）。")',
          'if (ring >= 5) hint("5 环：冲锋 ≥4m 时，招式结束后你的移动不招致借机攻击，持续至你的下回合结束。")'
        ].join('\n')
      }
    ]
  },

  // 回旋踢
  {
    schema: IR_SCHEMA,
    id: 'official.hui-xuan-ti',
    name: '回旋踢',
    description:
      '1 环起对触及范围内所有敌人进行徒手近战普通攻击（120→215 威力格斗物理钝击）：敏捷豁免失败受伤并附加 2 层看破（4 环 3 层）；5 环起另一次力量豁免失败可倒地或击退 3m；6 环豁免成功也受伤但修正 -4 且无附加效果。',
    meta: { ring: 1, power: 120, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [{ key: '五环击退', label: '5 环：力量豁免失败时改为击退 3m（默认改为倒地）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 120, 135, 170, 190, 200, 215][ring] ?? 120',
          'if (ring >= 3) hint("3 环起：可用攻击动作施放回旋踢。")',
          'if (ring >= 6) hint("6 环：范围扩大为触及 +1.5m。")',
          'for (const t of targets) {',
          '  if (isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  if (!sv.ok) {',
          '    damage(t, p, { type: "格斗", aspect: "钝击", upcastBonus: false })',
          '    if (ring >= 2) status(t, "看破", ring >= 4 ? 3 : 2)',
          '    if (ring >= 5 && !save(t, "力量").ok) {',
          '      if (五环击退) push(t, 3)',
          '      else status(t, "倒地", 1)',
          '    }',
          '  } else if (ring >= 6) {',
          '    damage(t, p, { type: "格斗", aspect: "钝击", modifier: -4, upcastBonus: false })',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 地球上投（擒抱发起）
  {
    schema: IR_SCHEMA,
    id: 'official.di-qiu-shang-tou',
    name: '地球上投',
    description:
      '4 环：不消耗移动力突进至目标身边并尝试擒抱（运动对抗检定具有优势）；成功擒抱后可对其各使用 1 次「地球上投：扔出」与「地球上投：飞空坠地」；对已被自己擒抱的目标再次施放不耗动作（仍耗 PP）并刷新次数。',
    meta: { ring: 4, power: 0, elemType: '格斗', psType: '特殊', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const held = grappledBy(t)',
          '  if (held && held.code === caster.code) {',
          '    hint(t.name + " 已被你擒抱：无需消耗动作（仍耗 PP），刷新「扔出」与「飞空坠地」的可用次数为各 1 次。")',
          '    continue',
          '  }',
          '  const mine = check(caster, "运动", { adv: 1 })',
          '  const theirs = check(t, "运动")',
          '  if (mine.total >= theirs.total) {',
          '    grapple(t, caster)',
          '    hint(t.name + " 被擒抱：本次擒抱期间你可对其使用 1 次「地球上投：扔出」与 1 次「地球上投：飞空坠地」。")',
          '  } else {',
          '    hint(t.name + " 抵抗了擒抱（你的运动 " + mine.total + " vs 对方 " + theirs.total + "）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 地球上投：扔出
  {
    schema: IR_SCHEMA,
    id: 'official.di-qiu-shang-tou-reng-chu',
    name: '地球上投：扔出',
    description: '4 环附赠动作（0 PP）：将被你擒抱的目标扔出至多 6m 并使其倒地；若撞上墙壁等不可通过地形，额外受坠落（10 − 投掷距离）伤害。',
    meta: { ring: 4, power: 0, elemType: '格斗', psType: '特殊', costPP: 0 },
    params: [{ key: '投掷距离', label: '投掷距离（米，至多 6m）', type: 'number', default: 3 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const dist = Math.max(0, Math.min(6, Number(投掷距离) || 0))',
          'for (const t of targets) {',
          '  const held = grappledBy(t)',
          '  if (!held || held.code !== caster.code) {',
          '    hint(t.name + " 未被你擒抱，无法使用地球上投：扔出。")',
          '    continue',
          '  }',
          '  releaseGrapple(t)',
          '  status(t, "倒地", 1)',
          '  hint(t.name + " 被投掷 " + dist + "m 并倒地；若撞上墙壁/不可通过地形，额外受 " + Math.max(0, 10 - dist) + "m 坠落伤害（请手动结算或使用 fallDamage）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 地球上投：飞空坠地
  {
    schema: IR_SCHEMA,
    id: 'official.di-qiu-shang-tou-fei-kong-zhui-di',
    name: '地球上投：飞空坠地',
    description:
      '4 环附赠动作（0 PP）：带被你擒抱的目标飞/跳至至少 4m 高空（消耗等量移动力）并在回合结束时一起坠落；对自身与目标结算等同高度的坠落伤害（自身可用剩余移动力减免）；对落点直径=高度的圆形范围内其他目标造成（双方体重和 × 高度）威力力场物理伤害（修正 -2），之后解除擒抱。',
    meta: { ring: 4, power: 0, elemType: '力场', psType: '物理', costPP: 0 },
    params: [
      { key: '坠落高度', label: '坠落高度（米，至少 4m）', type: 'number', default: 4 },
      { key: '自身减免高度', label: '你消耗剩余移动力减免的坠落高度（米）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const h = Math.max(4, Number(坠落高度) || 4)',
          'const cut = Math.max(0, Number(自身减免高度) || 0)',
          'for (const t of targets) {',
          '  const held = grappledBy(t)',
          '  if (!held || held.code !== caster.code) {',
          '    hint(t.name + " 未被你擒抱，无法使用飞空坠地。")',
          '    continue',
          '  }',
          '  fallDamage(t, h)',
          '  const selfH = Math.max(0, h - cut)',
          '  if (selfH > 0) fallDamage(caster, selfH)',
          '  const powerVal = Math.round(((Number(caster.weight) || 0) + (Number(t.weight) || 0)) * h)',
          '  releaseGrapple(t)',
          '  hint(t.name + " 与你一起从 " + h + "m 坠落；落点直径 " + h + "m 内其他目标受 " + powerVal + " 威力力场物理伤害（修正 -2，请手动选择范围内其他目标结算）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 地裂（5 环 180 地面物理，敏捷豁免成功 -2）
  makeSaveMove({
    id: 'official.di-lie',
    name: '地裂',
    description: '5 环 12m 内选一点，3m 范围内所有目标敏捷豁免：失败受 180 威力地面物理钝击伤害，成功伤害修正 -2；本招式攻击具有劣势（地形已有沟壑时由 DM 取消）。',
    meta: { ring: 5, power: 180, elemType: '地面', psType: '物理', costPP: 150 },
    dis: 1,
    save: { skill: '敏捷', beforeDamage: true, onSuccessModifier: -2 },
    aspect: '钝击'
  }),

  // 大字爆炎
  {
    schema: IR_SCHEMA,
    id: 'official.da-zi-bao-yan',
    name: '大字爆炎',
    description:
      '3 环起（每短休 1 次）：12m 内一点 3m（5 环 4m）范围 150→190 威力火特殊伤害，敏捷豁免成功伤害修正 -2；失败附加 3 层灼伤；4 环起生成持续 2 / 5 回合的灼热区域（区域内开始回合/首次进入 50 威力火状态伤害 + 体质豁免 3 层灼伤，提示）；6 环取消每短休限制并改为 5 回合冷却。',
    meta: { ring: 3, power: 150, elemType: '火', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 150, 165, 180, 190][ring] ?? 150',
          'const rad = ring >= 5 ? 4 : 3',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "火", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.hit && !sv.ok) status(t, "灼伤", 3)',
          '}',
          'if (ring >= 4) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "灼热区域", radius: rad, center: centerPt, rounds: ring >= 5 ? 5 : 2 })',
          '  hint("已创建「灼热区域」（半径 " + rad + "m，持续 " + (ring >= 5 ? 5 : 2) + " 回合，每回合开始衰减 1）：区域内开始回合或首次进入的目标受 50 威力火特殊状态伤害并体质豁免，失败 3 层灼伤，请手动结算。")',
          '}',
          'if (ring >= 6) hint("6 环：本招式不再受每短休一次限制，改为 5 回合冷却（请在施放后手动设置冷却）；灼热区域内目标的灼伤/炎热不自然衰减，区域内每次受火属性伤害获得 1 层炎热。")'
        ].join('\n')
      }
    ]
  },

  // 大蛇瞪眼
  {
    schema: IR_SCHEMA,
    id: 'official.da-she-deng-yan',
    name: '大蛇瞪眼',
    description:
      '1 环起对前方 6m 锥形范围内可见你的敌人：感知豁免失败获得 5 层麻痹（2 环起 +5 层恍惚；5 环起 +5 层迷离）；3 环起豁免成功也获得 3 层（5 环加迷离）；4 环可用反应；6 环追加魅力豁免（DC=目标麻痹+恍惚+迷离层数）失败进入特殊魅惑（提示）。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("大蛇瞪眼范围：你前方 6m 锥形范围内能看见你的敌方目标（4 环反应施放时仅作用于攻击你的目标）。")',
          'for (const t of targets) {',
          '  if (isAlly(caster, t)) continue',
          '  const sv = save(t, "感知")',
          '  if (!sv.ok) {',
          '    status(t, "麻痹", 5)',
          '    if (ring >= 2) status(t, "恍惚", 5)',
          '    if (ring >= 5) status(t, "迷离", 5)',
          '  } else if (ring >= 3) {',
          '    status(t, "麻痹", 3)',
          '    status(t, "恍惚", 3)',
          '    if (ring >= 5) status(t, "迷离", 3)',
          '  }',
          '  if (ring >= 6) {',
          '    const dc = t.status("麻痹") + t.status("恍惚") + t.status("迷离")',
          '    if (!save(t, "魅力", { dc }).ok) hint(t.name + " 未通过魅力豁免（DC " + dc + "）：进入特殊魅惑状态（持续 1 回合，智/感/魅豁免劣势；可用专注每回合附赠动作延续，提示与解除条件由 DM 裁定）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 大闹一番
  {
    schema: IR_SCHEMA,
    id: 'official.da-nao-yi-fan',
    name: '大闹一番',
    description: '4 环附赠动作：进入「大闹一番」状态 3 回合，期间每回合获得 1 个额外攻击动作（仅可用于「大闹一番（攻击）」，其他招式/专注受限）；状态结束时陷入混乱 3 回合。',
    meta: { ring: 4, power: 0, elemType: '一般', psType: '特殊', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      {
        name: '大闹一番',
        accumulate: false,
        stack: 3,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "大闹一番", 3)',
          'resource(caster, "attackAction", 1)',
          'hint("大闹一番：期间你只能使用「大闹一番（攻击）」进行攻击，无法使用常规普通攻击/道具/其他招式或专注；持续 3 回合，结束时进入混乱 3 回合。")'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'if (caster.hasStatus("大闹一番")) resource(caster, "attackAction", 1)'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "大闹一番") {',
          '  status(target, "混乱", 3)',
          '  log(target.name + " 的大闹一番结束：陷入混乱 3 回合")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 大闹一番（攻击）
  makeAttackMove({
    id: 'official.da-nao-yi-fan-gong-ji',
    name: '大闹一番（攻击）',
    description: '4 环专用普通攻击（0 PP，1 攻击动作）：造成 115 威力一般物理钝击伤害，每升一环威力 +15（4–6 环：115 / 130 / 145）。',
    meta: { ring: 4, power: 115, elemType: '一般', psType: '物理', costPP: 0 },
    powerByRing: { 4: 115, 5: 130, 6: 145 },
    aspect: '钝击'
  }),

  // 头锤
  {
    schema: IR_SCHEMA,
    id: 'official.tou-chui',
    name: '头锤',
    description:
      '2 环起近战头槌（110→175 一般物理钝击）：智力豁免失败附加 2 层看破（4 环 4 层）；5 环力量豁免失败倒地或击退 3m；3 环起可用攻击动作（伤害修正 -0.5），同回合多次使用需体质豁免（DC 10+3×次数）失败则自身失能 1 回合；6 环攻击动作可免除 -0.5 但 DC 改为 14+4×次数。',
    meta: { ring: 2, power: 110, elemType: '一般', psType: '物理', costPP: 60 },
    params: [
      { key: '使用攻击动作', label: '3 环起：用攻击动作施放（伤害修正 -0.5）', type: 'bool', default: false },
      { key: '六环免罚', label: '6 环：攻击动作时不承受 -0.5（体质豁免 DC 改为 14+4×次数）', type: 'bool', default: false },
      { key: '五环击退', label: '5 环：力量豁免失败时击退 3m（默认倒地）', type: 'bool', default: false }
    ],
    vars: [{ key: '本回合使用次数', label: '本回合施放头锤的次数', scope: 'caster', initial: 0, lifetime: 'turn' }],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'const used = vars.本回合使用次数 + 1',
          'vars.本回合使用次数 = used',
          'const useAttack = ring >= 3 && 使用攻击动作',
          'const noPenalty = ring >= 6 && 六环免罚',
          'const mod = useAttack && !noPenalty ? -0.5 : 0',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "一般", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (r.hit && !save(t, "智力").ok) status(t, "看破", ring >= 4 ? 4 : 2)',
          '  if (ring >= 5 && r.hit && !save(t, "力量").ok) {',
          '    if (五环击退) push(t, 3)',
          '    else status(t, "倒地", 1)',
          '  }',
          '}',
          'if (useAttack && used >= 2) {',
          '  const dc = noPenalty ? 14 + 4 * used : 10 + 3 * used',
          '  if (!save(caster, "体质", { dc }).ok) {',
          '    status(caster, "失能", 1)',
          '    hint(caster.name + " 体质豁免失败（DC " + dc + "）：自身进入失能 1 回合。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 夹住
  {
    schema: IR_SCHEMA,
    id: 'official.jia-zhu',
    name: '夹住',
    description:
      '1 环起夹击目标（65→130 一般物理挥砍）：敏捷豁免失败被擒抱，2 环起同时物防 -20；3 环起每回合开始额外豁免失败物防可再叠加 -10（5 环上限 -70，提示）；6 环对已被本招式擒抱的目标伤害修正 +2。',
    meta: { ring: 1, power: 65, elemType: '一般', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 115, 125, 130][ring] ?? 65',
          'for (const t of targets) {',
          '  const held = grappledBy(t)',
          '  const heldByMe = !!(held && held.code === caster.code)',
          '  const mod = ring >= 6 && heldByMe ? 2 : 0',
          '  const r = damage(t, p, { type: "一般", aspect: "挥砍", modifier: mod, upcastBonus: false })',
          '  if (r.hit && !save(t, "敏捷").ok) {',
          '    grapple(t, caster)',
          '    if (ring >= 2) attrMod(t, "物防", -20)',
          '  }',
          '}',
          'if (ring >= 3) hint("3 环起：被擒抱目标每回合开始额外敏捷豁免，失败物防可叠加 -10（5 环起上限 -70）；4 环起其脱离擒抱的运动对抗劣势；请手动叠加与记录。")'
        ].join('\n')
      }
    ]
  },

  // 奇异之光
  {
    schema: IR_SCHEMA,
    id: 'official.qi-yi-zhi-guang',
    name: '奇异之光',
    description: '3 环起 12m 内目标智力豁免失败进入混乱 3 回合；4 环起若目标已有困惑则豁免劣势；5 环可对已混乱目标暗示其下一回合行动（提示）；6 环可改为影响一点 2m 内所有目标。',
    meta: { ring: 3, power: 0, elemType: '幽灵', psType: '特殊', costPP: 90 },
    params: [{ key: '范围2米', label: '6 环：改为影响施法范围内一点 2m 内的所有目标', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (ring >= 6 && 范围2米) hint("奇异之光 6 环：请选中目标点 2m 范围内的所有目标。")',
          'for (const t of targets) {',
          '  const opts = {}',
          '  if (ring >= 4 && t.hasStatus("困惑")) opts.dis = 1',
          '  if (!save(t, "智力", opts).ok) status(t, "混乱", 3)',
          '}',
          'if (ring >= 5) hint("5 环：对已处于混乱的目标可给予笼统暗示（如朝某方向攻击/移动），由 DM 裁定其下个混乱回合行为。")'
        ].join('\n')
      }
    ]
  },

  // 定身法
  {
    schema: IR_SCHEMA,
    id: 'official.ding-shen-fa',
    name: '定身法',
    description: '1 环专注至多 1 分钟：目标感知豁免失败进入「定身法」状态（不能用含姿势成分的招式、敏捷豁免劣势、使用招式需再豁免、移动消耗 +1 倍）；目标每回合开始可感知豁免结束；专注结束解除。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      {
        name: '定身法',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        abilitySaveMdf: { 敏捷: -1 }
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'for (const t of targets) {',
          '  if (!save(t, "感知").ok) {',
          '    status(t, "定身法", 10)',
          '    hint(t.name + " 被定身：无法使用含姿势（S）成分的招式、敏捷豁免劣势；每次使用招式需感知豁免失败则无法成功并扣除资源；移动力消耗 +1 倍；每回合开始可再感知豁免结束（请手动处理）。")',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  let removed = 0',
          '  for (const c of allCreatures()) {',
          '    removed += removeStatusBySource(c, { caster: caster.code, move: moveName })',
          '  }',
          '  if (removed > 0) log("定身法专注结束：驱散了 " + removed + " 层定身法状态")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 寄生种子
  {
    schema: IR_SCHEMA,
    id: 'official.ji-sheng-zhong-zi',
    name: '寄生种子',
    description:
      '1 环起 12m 内目标力量豁免失败进入「寄生种子」状态 10 回合：目标每回合开始再力量豁免，成功解除，失败受 50→110 威力草特殊伤害并等量治疗施法者；2 / 4 环移动力 -3m / -5m；3 / 5 环附加物防 / 特防 -10；4 环目标自身豁免劣势；6 环状态结束可传染（提示）。',
    meta: { ring: 1, power: 50, elemType: '草', psType: '特殊', costPP: 30 },
    params: [],
    vars: [{ key: '种子环位', label: '施放寄生种子时的环位', scope: 'caster', initial: 1, lifetime: 'encounter' }],
    target: { mode: 'manual' },
    statuses: [
      {
        name: '寄生种子',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0
      },
      {
        name: '寄生种子·减速3',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        movMdf: -3
      },
      {
        name: '寄生种子·减速5',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        movMdf: -5
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'vars.种子环位 = ring',
          'const seed = ring >= 4 ? "寄生种子·减速5" : ring >= 2 ? "寄生种子·减速3" : "寄生种子"',
          'for (const t of targets) {',
          '  const opts = {}',
          '  if (ring >= 4) opts.dis = 1',
          '  if (!save(t, "力量", opts).ok) status(t, seed, 10)',
          '}'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code === caster.code) {',
          '} else {',
          '  const seedName = target.hasStatus("寄生种子·减速5") ? "寄生种子·减速5" : target.hasStatus("寄生种子·减速3") ? "寄生种子·减速3" : target.hasStatus("寄生种子") ? "寄生种子" : ""',
          '  if (seedName) {',
          '    const r0 = Math.max(1, Number(vars.种子环位) || 1)',
          '    const p = [0, 50, 70, 85, 95, 100, 110][r0] ?? 50',
          '    const opts = {}',
          '    if (r0 >= 4) opts.dis = 1',
          '    if (save(target, "力量", opts).ok) {',
          '      removeStatus(target, seedName)',
          '      log(target.name + " 挣脱了寄生种子")',
          '    } else {',
          '      const r = damage(target, p, { type: "草", upcastBonus: false })',
          '      if (r.damage > 0) heal(caster, r.damage)',
          '      if (r0 >= 3) attrMod(target, "物防", -10)',
          '      if (r0 >= 5) attrMod(target, "特防", -10)',
          '    }',
          '  }',
          '}',
          'if (ring >= 6 && target.code === caster.code) hint("6 环：寄生种子结束时可传染给目标周围 3m 内随机一名未被寄生的敌人（请手动处理）。")'
        ].join('\n')
      }
    ]
  },

  // 尖刺加农炮
  {
    schema: IR_SCHEMA,
    id: 'official.jian-ci-jia-nong-pao',
    name: '尖刺加农炮',
    description:
      '1 环起向目标射出 1+1d4 发尖刺（25→40 威力一般物理穿刺，4 环 2+1d4）；2 环可改为附赠动作向 3m 锥形所有目标射击（1d2 发，4 环 1d3，6 环 1+1d2）；3 / 6 环可穿透身后目标（修正 -2 / -4）；5 环命中后体质豁免失败附加流血（=命中次数，上限 10）。',
    meta: { ring: 1, power: 25, elemType: '一般', psType: '物理', costPP: 30 },
    params: [{ key: '锥形形态', label: '2 环起：消耗附赠动作改为前方 3m 锥形范围形态', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 25, 30, 40, 40, 40, 40][ring] ?? 25',
          'const cone = ring >= 2 && 锥形形态',
          'if (cone) {',
          '  resource(caster, "bonusAction", -1)',
          '  hint("尖刺加农炮（锥形）：前方 3m 锥形范围内所有目标承受相同次数的尖刺攻击（请选中范围内所有目标）。")',
          '  const total = ring >= 6 ? 1 + dice("1d2") : ring >= 4 ? dice("1d3") : dice("1d2")',
          '  for (const t of targets) {',
          '    let hitCount = 0',
          '    for (let i = 0; i < total; i++) {',
          '      const r = damage(t, p, { type: "一般", aspect: "穿刺", upcastBonus: false })',
          '      if (r.hit) hitCount += 1',
          '    }',
          '    if (ring >= 5 && hitCount > 0 && !save(t, "体质").ok) {',
          '      const cur = t.status("流血")',
          '      const add = Math.max(0, Math.min(10 - cur, hitCount))',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '} else {',
          '  const total = (ring >= 4 ? 2 : 1) + dice("1d4")',
          '  for (const t of targets) {',
          '    let hitCount = 0',
          '    for (let i = 0; i < total; i++) {',
          '      const r = damage(t, p, { type: "一般", aspect: "穿刺", upcastBonus: false })',
          '      if (r.hit) hitCount += 1',
          '    }',
          '    if (ring >= 5 && hitCount > 0 && !save(t, "体质").ok) {',
          '      const cur = t.status("流血")',
          '      const add = Math.max(0, Math.min(10 - cur, hitCount))',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '  if (ring >= 3) hint("3 / 6 环：常规形态尖刺可穿透主目标命中身后另一目标（修正 -2 / -4，仅一次 / 两次，射程内），请手动选择穿透目标结算。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 居合劈
  {
    schema: IR_SCHEMA,
    id: 'official.ju-he-pi',
    name: '居合劈',
    description: '2 环近战普通攻击（110 威力一般物理挥砍）：对植物类敌人具有优势；预备时自动获得固有招式「居合劈：圆斩」，解除预备时移除。',
    meta: { ring: 2, power: 110, elemType: '一般', psType: '物理', costPP: 60 },
    params: [{ key: '植物类目标', label: '目标是植物类敌人（攻击具有优势）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("预备居合劈时自动获得固有招式「居合劈：圆斩」，解除预备时移除（请手动添加/移除）。")',
          'for (const t of targets) {',
          '  const opts = { type: "一般", aspect: "挥砍", upcastBonus: false }',
          '  if (植物类目标) opts.adv = 1',
          '  damage(t, 110, opts)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 居合劈：圆斩
  {
    schema: IR_SCHEMA,
    id: 'official.ju-he-pi-yuan-zhan',
    name: '居合劈：圆斩',
    description:
      '2 环（每短休 1 次）：以自身为圆心对半径 3m 内所有单位各进行一次近战普通攻击（90 威力一般物理挥砍，对植物类敌人具有优势）；可清除范围内非魔法植物相关困难地形/范围效果，魔法造成需力量技术检定（提示）。',
    meta: { ring: 2, power: 90, elemType: '一般', psType: '物理', costPP: 60, maxCharge: 1, chargeAt: '每短休' },
    params: [{ key: '植物类目标', label: '范围目标按植物类敌人处理（攻击具有优势）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("居合劈：圆斩范围：以你为圆心半径 3m 内所有单位（请选中范围内所有目标）。")',
          'for (const t of targets) {',
          '  const opts = { type: "一般", aspect: "挥砍", upcastBonus: false }',
          '  if (植物类目标) opts.adv = 1',
          '  damage(t, 90, opts)',
          '}',
          'hint("非魔法植物类困难地形与范围效果自动清除；魔法造成的需进行力量技术检定（DC=效应强度），成功才可清除（请 DM 裁定）。")'
        ].join('\n')
      }
    ]
  }
]
