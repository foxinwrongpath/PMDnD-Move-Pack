/**
 * batch-10：第二世代（20 招）。
 * 含攻击小偷/暗影球/气旋攻击/污泥炸弹/潮旋/火焰轮/爆裂拳、反应防御（挺住/心之眼）、
 * 专注场域（撒菱/气压场/潮旋）、辅助（接棒/撒娇/治愈铃声/甜甜香气）、
 * 状态（滚动/棉孢子/点到为止）与边界型（梦话）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_10: MoveProgram[] = [
  // 小偷
  {
    schema: IR_SCHEMA,
    id: 'official.xiao-tou',
    name: '小偷',
    description:
      '1 环 65→130 恶物理钝击（触及）：造成伤害后选择物攻/物防/特攻/特防之一，若目标该项能力变化等级 >0 则偷取 20 层（3 环起 30 层，目标等量下降）；2 环可用攻击动作；4 环施法距离 3m；5 环可改偷招式、6 环可改偷状态（均提示处理）。',
    meta: { ring: 1, power: 65, elemType: '恶', psType: '物理', costPP: 30 },
    params: [
      { key: '偷取项', label: '造成伤害后偷取：不偷取 / 物攻 / 物防 / 特攻 / 特防 / 招式 / 状态', type: 'string', default: '不偷取' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 115, 125, 130][ring] ?? 65',
          'const steal = ring >= 3 ? 30 : 20',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "恶", aspect: "钝击", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (["物攻", "物防", "特攻", "特防"].indexOf(偷取项) >= 0) {',
          '    const cur = levelOf(t, 偷取项)',
          '    if (cur > 0) {',
          '      const amt = Math.min(cur, steal)',
          '      levelMod(t, 偷取项, -amt)',
          '      levelMod(caster, 偷取项, amt)',
          '      hint("小偷：偷取 " + t.name + " 的「" + 偷取项 + "」能力变化等级 " + amt + " 层（目标 -" + amt + "，你 +" + amt + "）。")',
          '    } else {',
          '      hint("小偷：" + t.name + " 的「" + 偷取项 + "」能力变化等级不大于 0，无法偷取。")',
          '    }',
          '  } else if (偷取项 === "招式") {',
          '    if (ring < 5) {',
          '      hint("偷取招式需 5 环起。")',
          '    } else {',
          '      hint("小偷 5 环偷取招式：每短休一次。若目标拥有道具或武器给予的招式（需有对应环位，且施法时间仅 1 动作或 1 附赠动作），攻击后你可在本回合用 1 附赠动作与对应 PP 施放相同招式；环位不能超过本次小偷环位的一半（向下取整），且不能是专有动作或传奇动作。请手动选择与记录。")',
          '    }',
          '  } else if (偷取项 === "状态") {',
          '    if (ring < 6) {',
          '      hint("偷取状态需 6 环起。")',
          '    } else {',
          '      hint("小偷 6 环偷取状态：每短休一次。指定目标身上的一个状态（一般为正面状态），攻击后你获得 1 回合（或 1 层）该状态（无需原有效应维持）；种族/职业动作给予的状态多可偷取，部分状态不可偷取由 DM 判定。")',
          '    }',
          '  }',
          '}',
          'if (ring >= 2) hint("小偷 2 环起可用攻击动作施放；4 环起施法距离改为 3m。")'
        ].join('\n')
      }
    ]
  },

  // 心之眼
  {
    schema: IR_SCHEMA,
    id: 'official.xin-zhi-yan',
    name: '心之眼',
    description:
      '1 环附赠动作（每短休 1 次，4 环 2 次）：本回合下一次攻击无视命中减值（nextAttackMod 注入 1 次）；4 环本回合内所有攻击无视命中减值（注入 10 次并提示本回合后清空）。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (ring >= 4) {',
          '  nextAttackMod(caster, { ignoreMissPenalty: true, ignoreDis: true, uses: 10 })',
          '  hint("心之眼（4 环）：本回合内所有攻击无视命中减值（已注入 10 次；本回合结束时请手动清空剩余次数）；每短休可使用 2 次。")',
          '} else {',
          '  nextAttackMod(caster, { ignoreMissPenalty: true, uses: 1 })',
          '  hint("心之眼：本回合内下一次攻击无视命中减值（已注入 1 次）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 打鼾
  {
    schema: IR_SCHEMA,
    id: 'official.da-han',
    name: '打鼾',
    description:
      '3 环：处于睡眠/主动睡眠时，1 动作或当触及范围内生物要攻击你时 1 反应，对触及范围内所有目标造成 100 威力力场特殊穿刺伤害；未通过感知豁免的目标获得 4 层共振。',
    meta: { ring: 3, power: 100, elemType: '力场', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("打鼾：需处于睡眠或主动睡眠状态；可花 1 动作施放，或在触及范围内生物要攻击你时以 1 反应施放（反应施放请先在目标列表中选中攻击者/范围内所有目标）。对触及范围内所有目标结算。")',
          'for (const t of targets) {',
          '  const r = damage(t, 100, { type: "力场", aspect: "穿刺", upcastBonus: false })',
          '  if (r.hit && !save(t, "感知").ok) status(t, "共振", 4)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 挺住
  {
    schema: IR_SCHEMA,
    id: 'official.ting-zhu',
    name: '挺住',
    description:
      '1 环反应（每长休 1 次）：专注至多 1 回合，受到的攻击伤害修正 -1（5 环 -2）；当伤害将导致濒死时进行本招式专注豁免，成功则锁定剩余 1 HP、失败正常结算；HP≤1 时该专注豁免劣势（3 环 DC≤15 时优势）。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30, maxCharge: 1, chargeAt: '每长休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '挺住·-1', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, incomingDamageMod: -1 },
      { name: '挺住·-2', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, incomingDamageMod: -2 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'const st = ring >= 5 ? "挺住·-2" : "挺住·-1"',
          'status(caster, st, 1)',
          'hint("挺住：专注期间受到的攻击伤害修正 " + (ring >= 5 ? "-2" : "-1") + "（已通过状态施加）；当伤害将导致你进入濒死时，会自动进行本招式的专注豁免：成功则锁定为剩余 1 HP，失败则正常结算并结束专注。HP≤1 时该专注豁免具有劣势；3 环起 DC≤15 时具有优势；5 环若本场战斗未成功阻挡过濒死攻击，则下一次短休后重获一次使用次数。")'
        ].join('\n')
      },
      {
        on: 'onDamageIncoming',
        code: [
          'const st = target.hasStatus("挺住·-2") ? "挺住·-2" : target.hasStatus("挺住·-1") ? "挺住·-1" : ""',
          'if (target.code === caster.code && st && amount >= target.hp) {',
          '  const res = concentrationSave(caster, amount)',
          '  if (res.ok) {',
          '    hpFloor(1)',
          '    hint("挺住：专注豁免成功（DC " + res.dc + "），本次伤害不会使你进入濒死，锁定为剩余 1 HP。")',
          '  } else {',
          '    hint("挺住：专注豁免失败（DC " + res.dc + "），正常结算本次伤害并结束专注。")',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  removeStatus(caster, "挺住·-1")',
          '  removeStatus(caster, "挺住·-2")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 接棒
  {
    schema: IR_SCHEMA,
    id: 'official.jie-bang',
    name: '接棒',
    description:
      '2 环（每短休 1 次；3 环 2 次、5 环 3 次）：消耗 3m 移动力移动到 6m 内目标身旁，交换彼此的物攻/物防/特攻/特防能力变化等级；4 环起可指定非自愿目标（魅力豁免成功则只移动不交换）；5 环起移动不招致借机攻击。',
    meta: { ring: 2, power: 0, elemType: '一般', psType: '特殊', costPP: 60, maxCharge: 1, maxChargeByRing: { 3: 2, 5: 3 }, chargeAt: '每短休' },
    params: [
      { key: '目标自愿', label: '目标是否自愿（4 环起非自愿目标需通过魅力豁免，成功则只移动不交换）', type: 'bool', default: true }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "mov", -3)',
          'hint("接棒：消耗 3m 移动力并移动到 6m 内目标身旁（该移动会招致借机攻击；5 环起不招致。请手动处理位置与借机攻击）。")',
          'for (const t of targets) {',
          '  let doSwap = true',
          '  if (!目标自愿) {',
          '    if (ring < 4) {',
          '      hint("4 环起才可指定非自愿目标。")',
          '      doSwap = false',
          '    } else if (save(t, "魅力").ok) {',
          '      doSwap = false',
          '    }',
          '  }',
          '  if (doSwap) {',
          '    for (const st of ["物攻", "物防", "特攻", "特防"]) {',
          '      const a = levelOf(caster, st)',
          '      const b = levelOf(t, st)',
          '      if (a !== b) {',
          '        levelMod(caster, st, b - a)',
          '        levelMod(t, st, a - b)',
          '      }',
          '    }',
          '    hint("接棒：已交换你与 " + t.name + " 的物攻/物防/特攻/特防能力变化等级。")',
          '  } else {',
          '    hint("接棒：" + t.name + " 通过魅力豁免（或不满足 4 环条件），仅移动而不交换能力变化等级。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 撒娇
  {
    schema: IR_SCHEMA,
    id: 'official.sa-jiao',
    name: '撒娇',
    description:
      '1 环 6m 单体（每短休 1 次；2 环 2 次、5 环 3 次）：感知豁免失败物攻 -45（3 环 -55）；3 环目标接下来 1 回合对你的攻击劣势；4 环可改为反应施放；6 环失败额外魅惑 3 回合。',
    meta: { ring: 1, power: 0, elemType: '妖精', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("撒娇：施法距离 6m 单体；4 环起可改为反应（当施法距离内生物要攻击你时，在其攻击前施放）；6 环若目标被魅惑成功，则该次攻击失效且不消耗其原本要消耗的施法资源。")',
          'const drop = ring >= 3 ? 55 : 45',
          'for (const t of targets) {',
          '  if (!save(t, "感知").ok) {',
          '    attrMod(t, "物攻", -drop)',
          '    if (ring >= 3) hint(t.name + " 接下来 1 回合内对你的攻击具有劣势（若被范围攻击波及，仅针对你的攻击掷骰劣势，请手动处理）。")',
          '    if (ring >= 6) status(t, "魅惑", 3)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 撒菱
  {
    schema: IR_SCHEMA,
    id: 'official.sa-ling',
    name: '撒菱',
    description:
      '1 环（仪式）：在 6m 内一点布置 1m×1m×1m 菱石区域（同一施术者最多 5 片）：未发现时第一个进入者受 100（3 环 200）威力无属性物理穿刺状态伤害并获 5 层流血（上限 10），随后显形为困难地形；显形后进入/开始回合敏捷豁免失败受 50 威力伤害并获 2 层流血；5 环首次未发现伤害后感知豁免失败回合立即结束。',
    meta: { ring: 1, power: 100, elemType: '无属性', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "菱石区域", radius: 0.5, center: centerPt, maxPerOwner: 5 })',
          'hint("撒菱：已创建「菱石区域」（普通场地状态，每名施术者最多同时 5 片，超出时最早生成的消失）。未发现时对敌方隐形：周围 1.5m 目标自动进行智力/感知对抗你的施法属性技术检定（暗骰）成功才发现，识破隐形等亦可发现；放置于敌方占据空间时默认判负。第一个进入者受 " + (ring >= 3 ? 200 : 100) + " 威力无属性物理穿刺状态伤害并获得 5 层流血（本招式流血上限 10 层），随后区域显形并视为困难地形。显形后在其内开始回合或每回合首次进入者敏捷豁免，失败受 50 威力无属性物理穿刺状态伤害并获得 2 层流血（上限 10 层）。" + (ring >= 5 ? "5 环：首次未发现伤害后目标若感知豁免失败则其回合立即结束（招式冲刺被打断并停留原地）。" : "") + "以上请手动结算。")'
        ].join('\n')
      }
    ]
  },

  // 暗影球
  {
    schema: IR_SCHEMA,
    id: 'official.an-ying-qiu',
    name: '暗影球',
    description:
      '1 环 80→140 幽灵特殊伤害（12m 受威胁）：2 环起魅力豁免失败特防 -20（5 环主目标劣势且 -30）；4 环起失败加 2 层恍惚（5 环主目标 4 层）；3 环起可对目标点 1.5m（6 环 3m）范围造成效果但本次伤害修正 -2；5 环距离 18m 并可用攻击动作。',
    meta: { ring: 1, power: 80, elemType: '幽灵', psType: '特殊', costPP: 30 },
    params: [
      { key: '范围伤害', label: '3 环起：对目标点 1.5m（6 环 3m）范围内所有目标也造成效果（本次伤害修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'if (范围伤害 && ring < 3) hint("范围伤害需 3 环起（3 环 1.5m、6 环 3m）。")',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const main = i === 0',
          '  const opts = { type: "幽灵", upcastBonus: false }',
          '  if (范围伤害 && ring >= 3) opts.modifier = -2',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    const svOpts = {}',
          '    if (ring >= 5 && main) svOpts.dis = 1',
          '    if (!save(t, "魅力", svOpts).ok) {',
          '      attrMod(t, "特防", ring >= 5 && main ? -30 : -20)',
          '      if (ring >= 4) status(t, "恍惚", ring >= 5 && main ? 4 : 2)',
          '    }',
          '  }',
          '}',
          'hint("暗影球：请把直接命中的主目标放在目标列表第一位；" + (ring >= 6 ? "6 环范围 3m" : "3 环范围 1.5m") + " 内的溅射目标请一并选中（范围伤害时本次伤害修正 -2）。5 环起施法距离 18m（受威胁）且可用攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 梦话（边界型）
  {
    schema: IR_SCHEMA,
    id: 'official.meng-hua',
    name: '梦话',
    description:
      '1 环（边界型）：仅睡眠/主动睡眠中可用；随机使用记忆位中满足条件、环位不大于本招式的非戏法招式/法术（不额外消耗动作/PP），否则随机主手普通攻击或随机戏法；选择动作不受嵌套限制。仅提示 + 计时提醒。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("梦话：仅在睡眠或主动睡眠状态下可用。随机使用一个记忆位中满足使用条件、环位不大于本招式的非戏法招式/法术（各种加值使用该动作的加值；不额外消耗动作、附赠动作、PP 等其他施法资源，仅消耗品与消耗型施法材料照常）。若无满足条件的招式或资源不足，随机使用一次主手普通攻击或一个随机戏法。选择动作时除不会发动梦话自身外，不受嵌套发动动作的限制（仍有可能发动挥指）。")',
          "remind(\"梦话\", \"从记忆位随机抽选一个满足条件的非戏法招式并结算；临时升环可随机出更高环位招式。\", { turns: 1, unit: \"turn\" })"
        ].join('\n')
      }
    ]
  },

  // 棉孢子
  {
    schema: IR_SCHEMA,
    id: 'official.mian-bao-zi',
    name: '棉孢子',
    description:
      '1 环（每短休 1 次；2 环 2 次、4 环 3 次）：前方 1m 宽 6m 远（5 环 6m 锥形且不伤友方）范围内目标敏捷豁免失败，移动力下降 3m（3 环 5m、6 环 7m）持续 3 回合（6 环 5 回合）；3 环失败还触发一次专注豁免；2 环起可制作棉孢子瓶（提示）。',
    meta: { ring: 1, power: 0, elemType: '草', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '棉孢子·-3', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -3 },
      { name: '棉孢子·-5', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -5 },
      { name: '棉孢子·-7', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -7 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const drop = ring >= 6 ? 7 : ring >= 3 ? 5 : 3',
          'const turns = ring >= 6 ? 5 : 3',
          'const st = "棉孢子·-" + drop',
          'hint("棉孢子范围：你前方 1m 宽 6m 远（5 环改为 6m 锥形且不再影响友方）；目标敏捷豁免失败后移动力下降 " + drop + "m，持续 " + turns + " 回合。叠加规则：多次施用可叠加移动力下降并刷新持续时间，同名状态本工具仅刷新时长，叠加请手动追加。")',
          'for (const t of targets) {',
          '  if (ring >= 5 && isAlly(caster, t)) continue',
          '  if (!save(t, "敏捷").ok) {',
          '    status(t, st, turns)',
          '    if (ring >= 3) concentrationSave(t, 0, moveDC())',
          '  }',
          '}',
          'if (ring >= 2) hint("2 环起：每短休 2 次（4 环 3 次）；可消耗 1 倍 PP 往 ≥100ml 容器填充粉末（≥1 小时工时）制作「棉孢子瓶」，该瓶在下一次长休后过期；可用 1 附赠动作使用对应环位棉孢子，或投掷对 1.5m（6 环 2.5m）范围生效。")'
        ].join('\n')
      }
    ]
  },

  // 气压场
  {
    schema: IR_SCHEMA,
    id: 'official.qi-ya-chang',
    name: '气压场',
    description:
      '1 环（每短休 1 次；2 环 2 次、5 环 3 次）：仅露天环境或不可思议迷宫内可用，以自身为中心 60m（迷宫整层）获得 5 层气压上升（4 环 10 层）持续 1 分钟；否则使用失败。',
    meta: { ring: 1, power: 0, elemType: '飞行', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [
      { key: '露天或迷宫', label: '当前为露天环境或不可思议迷宫内（否则本招式使用失败）', type: 'bool', default: true }
    ],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const layers = ring >= 4 ? 10 : 5',
          'if (!露天或迷宫) {',
          '  hint("气压场使用失败：仅露天环境或不可思议迷宫内可用（否则本招式失败，仍消耗动作与次数）。")',
          '} else {',
          '  env.set("气压上升", layers)',
          '  log("气压场：以你为中心 60m 内（迷宫整层）获得 " + layers + " 层气压上升，持续 1 分钟")',
          '  remind("气压上升（1 分钟）", layers + " 层气压上升持续 1 分钟（10 回合），到期请手动移除。", { turns: 10, unit: "round" })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 气旋攻击
  {
    schema: IR_SCHEMA,
    id: 'official.qi-xuan-gong-ji',
    name: '气旋攻击',
    description:
      '2 环 80→130 飞行特殊钝击（自身前方 1m 宽 12m 长，6 环 3m 宽）：范围目标敏捷豁免失败受伤害并被击退至多 3m（统一距离），成功伤害修正 -2，攻击具有优势；3 环起每短休 1 次（5 环 2 次）可在范围内产生 5（5 环 10）层气压上升或起风；4 环起可选牵引中线两侧目标（6 环 2.5m 并强化劣势）。',
    meta: { ring: 2, power: 80, elemType: '飞行', psType: '特殊', costPP: 60 },
    params: [
      { key: '区域效果', label: '3 环起：招式结束后产生（无 / 气压上升 / 起风），每短休一次', type: 'string', default: '无' },
      { key: '牵引', label: '4 环起：发动前使中线两侧目标进行力量豁免，失败被拉向中线', type: 'bool', default: false },
      { key: '击退距离', label: '豁免失败时所有目标统一击退距离（米，0–3）', type: 'number', default: 3 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 80, 100, 110, 120, 130][ring] ?? 80',
          'const pushDist = Math.max(0, Math.min(3, Number(击退距离) || 0))',
          'hint("气旋攻击范围：自身前方 " + (ring >= 6 ? "3m" : "1m") + " 宽、12m 长直线（请选中范围内所有目标）；施放时视为受威胁，本招式攻击具有优势（已按敏捷豁免劣势近似处理）。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷", { dis: 1 })',
          '  const r = damage(t, p, { type: "飞行", aspect: "钝击", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok && pushDist > 0) push(t, pushDist)',
          '}',
          'if (ring >= 3 && (区域效果 === "气压上升" || 区域效果 === "起风")) {',
          '  const layers = ring >= 5 ? 10 : 5',
          '  env.set(区域效果, layers)',
          '  remind("气旋攻击·" + 区域效果, layers + " 层" + 区域效果 + "持续 10 回合，到期请手动移除。", { turns: 10, unit: "round" })',
          '}',
          'if (ring >= 4 && 牵引) {',
          '  const pr = ring >= 6 ? 2.5 : 1.5',
          '  hint("气旋攻击 " + ring + " 环牵引：中线两侧各 " + pr + "m 内目标进行力量豁免，失败被向中线牵引至多 " + pr + "m（不越过中线）" + (ring >= 6 ? "；距中线 1.5m 内目标该力量豁免具有劣势，失败后（即使牵引 0m）对本次敏捷豁免也具有劣势" : "") + "。请手动结算牵引与豁免。")',
          '}',
          'if (ring >= 5) hint("5 环：每短休可使用两次；产生的气压上升/起风层数提高至 10 层。")'
        ].join('\n')
      }
    ]
  },

  // 污泥炸弹
  {
    schema: IR_SCHEMA,
    id: 'official.wu-ni-zha-dan',
    name: '污泥炸弹',
    description:
      '2 环 70→110 毒特殊伤害（12m 受威胁）：首个命中目标及其周围 1.5m（3 环 3m、5 环 4m）范围；受伤目标体质豁免失败获得 2 层中毒（4 环 3 层、6 环 5 层且主目标豁免劣势/中毒 10 层）；4 环起直接命中的主目标豁免劣势。',
    meta: { ring: 2, power: 70, elemType: '毒', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 70, 80, 90, 100, 110][ring] ?? 70',
          'const radius = ring >= 5 ? 4 : ring >= 3 ? 3 : 1.5',
          'const stacks = ring >= 6 ? 5 : ring >= 4 ? 3 : 2',
          'hint("污泥炸弹范围：直线投掷，请把第一个命中的主目标放在目标列表第一位，其余为半径 " + radius + "m 内的溅射目标。")',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const main = i === 0',
          '  const r = damage(t, p, { type: "毒", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  const svOpts = {}',
          '  if (ring >= 4 && main) svOpts.dis = 1',
          '  if (!save(t, "体质", svOpts).ok) {',
          '    const n = ring >= 6 && main ? 10 : stacks',
          '    status(t, "中毒", n)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 治愈铃声
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-yu-ling-sheng',
    name: '治愈铃声',
    description:
      '1 环自身 6m 内友方（含自己）：对每个目标驱散一种普通负面累积型状态 10 层（须在次级复原术驱散范围内）；2 环可改为将某项低于基准的能力变化等级向基准恢复 15 层（4 环 25 层）；3 环可将负面持续状态转为对应 10 层累积状态；5 环范围扩至高等复原；6 环可同时驱散状态与恢复能力等级。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [
      { key: '模式', label: '模式：驱散状态 / 恢复能力 / 持续转累积', type: 'string', default: '驱散状态' },
      { key: '状态名', label: '驱散状态时：要驱散的负面累积型状态名', type: 'string', default: '' },
      { key: '能力', label: '恢复能力时：目标能力名（物攻/物防/特攻/特防/速度等）', type: 'string', default: '物攻' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("治愈铃声：作用范围为 6m 内听得见你的友方目标（含自己），请选中范围内友方。")',
          'if (ring >= 5) hint("5 环起：可驱散的状态范围扩大到高等复原术范围（由 DM 判定）。")',
          'for (const t of targets) {',
          '  if (模式 === "恢复能力") {',
          '    if (ring < 2) {',
          '      hint("恢复能力等级需 2 环起。")',
          '      continue',
          '    }',
          '    const steps = ring >= 4 ? 25 : 15',
          '    const cur = levelOf(t, 能力)',
          '    const base = levelBaseOf(t, 能力)',
          '    if (cur < base) {',
          '      const step = Math.min(steps, base - cur)',
          '      levelMod(t, 能力, step)',
          '      hint(t.name + " 的「" + 能力 + "」能力变化等级向基准值 " + base + " 恢复 " + step + " 层。")',
          '    } else {',
          '      hint(t.name + " 的「" + 能力 + "」能力变化等级不低于基准值，无需恢复。")',
          '    }',
          '  } else if (模式 === "持续转累积") {',
          '    if (ring < 3) {',
          '      hint("持续状态转累积状态需 3 环起。")',
          '      continue',
          '    }',
          '    hint("3 环：请手动移除 " + t.name + " 身上一项负面持续型状态，并施加对应的 10 层累积型状态（视为驱散 10 层）。")',
          '  } else {',
          '    if (!状态名) {',
          '      hint("请在参数「状态名」中填写要驱散的普通负面累积型状态名（须在次级复原术驱散范围内）。")',
          '      continue',
          '    }',
          '    removeStatus(t, 状态名, 10)',
          '    hint("已对 " + t.name + " 驱散「" + 状态名 + "」最多 10 层（若该状态不在次级复原范围或层数不足，请手动核对）。")',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：可同时驱散负面状态并恢复能力等级（请分别操作或重复施放）。")'
        ].join('\n')
      }
    ]
  },

  // 滚动
  {
    schema: IR_SCHEMA,
    id: 'official.gun-dong',
    name: '滚动',
    description:
      '0 环戏法（1 动作 + 1 附赠动作）：进入「滚动」状态至多 10 回合（可随时无消耗结束），期间无法使用大部分招式/投掷/道具（可跳跃），移动不招致借机攻击；进入你触及范围的目标受 60 威力岩石物理钝击，每保持 1 回合伤害修正 +1；变圆期间再 +1 且攻击具有优势；无法主动移动时中断。',
    meta: { ring: 0, power: 60, elemType: '岩石', psType: '物理', costPP: 0 },
    params: [],
    vars: [{ key: '滚动回合数', label: '滚动已保持的回合数', scope: 'caster', initial: 0, lifetime: 'encounter' }],
    target: { mode: 'self' },
    statuses: [
      { name: '滚动', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, noOpportunity: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "滚动", 10)',
          'resource(caster, "bonusAction", -1)',
          'vars.滚动回合数 = 0',
          'hint("滚动：消耗 1 动作 + 1 附赠动作进入「滚动」状态（最多 10 回合，可在自己回合无消耗结束）；期间无法使用其他大部分招式/法术与投掷、使用道具，但可跳跃，移动不招致借机攻击。你的回合内首次进入你触及范围、或回合外每回合首次进入你触及范围的目标受 60 威力岩石物理钝击（每保持 1 回合伤害修正 +1，已按回合自动叠加；处于变圆状态时修正再 +1 且攻击具有优势）。若陷入束缚/倒地/移动力为 0/被擒抱等无法主动移动，请手动移除「滚动」状态。")'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'if (caster.hasStatus("滚动")) addVar(caster, "滚动回合数", 1)'
        ].join('\n')
      },
      {
        on: 'onEnterReach',
        code: [
          'if (caster.hasStatus("滚动") && target.code !== caster.code) {',
          '  const held = Math.min(10, Number(vars.滚动回合数) || 0)',
          '  const isBall = caster.hasStatus("变圆")',
          '  const mod = held + (isBall ? 1 : 0)',
          '  const opts = { type: "岩石", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '  if (isBall) opts.adv = 1',
          '  damage(target, 60, opts)',
          '  hint("滚动：" + target.name + " 进入触及范围，受到 60 威力岩石物理钝击（修正 +" + mod + (isBall ? "，含变圆 +1 与优势" : "") + "）。")',
          '}'
        ].join('\n')
      },
      {
        on: 'onStatusExpire',
        code: [
          'if (target.code === caster.code && statusName === "滚动") {',
          '  vars.滚动回合数 = 0',
          '  hint("滚动状态结束。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 潮旋
  {
    schema: IR_SCHEMA,
    id: 'official.chao-xuan',
    name: '潮旋',
    description:
      '1 环（专注至多 1 分钟）：12m 内指定点 1.5m 半径水流漩涡（困难地形）：范围内目标及每回合首次进入者敏捷豁免，失败受 50→110 威力水特殊伤害，成功伤害修正 -2；2 环起半径 1.5–3m（5 环 1.5–5m）；3 环失败束缚 1 回合；4 环束缚目标再受伤害时力量豁免失败拉近 1.5m（6 环 3m）且获 3 层潮湿。',
    meta: { ring: 1, power: 50, elemType: '水', psType: '特殊', costPP: 30 },
    params: [
      { key: '半径', label: '2 / 5 环可自选半径：2 环 1.5–3m，5 环 1.5–5m（其余环位固定 1.5m）', type: 'number', default: 1.5 }
    ],
    vars: [{ key: '潮旋环位', label: '本次施放潮旋的环位', scope: 'caster', initial: 1, lifetime: 'encounter' }],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 80, 90, 100, 110][ring] ?? 50',
          'const maxRad = ring >= 5 ? 5 : ring >= 2 ? 3 : 1.5',
          'const rad = Math.min(maxRad, Math.max(1.5, Number(半径) || 1.5))',
          'vars.潮旋环位 = ring',
          'concentrate(caster)',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "潮旋", radius: rad, center: centerPt, rounds: 10 })',
          'hint("潮旋：在 12m 内指定点生成半径 " + rad + "m 的水流漩涡（专注至多 1 分钟，困难地形）。范围内目标及每回合首次进入者敏捷豁免：失败受伤害，成功伤害修正 -2；若造成伤害时你受威胁则该次攻击具有劣势。范围内开始回合的目标会由本招式在回合开始时自动结算。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "水", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.damage > 0) {',
          '    if (ring >= 3 && !sv.ok) status(t, "束缚", 1)',
          '    if (ring >= 4 && t.hasStatus("束缚")) {',
          '      if (!save(t, "力量").ok) hint(t.name + " 力量豁免失败，被拉向漩涡中心至多 " + (ring >= 6 ? 3 : 1.5) + "m（请手动移动）。")',
          '    }',
          '    if (ring >= 6) status(t, "潮湿", 3)',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "潮旋")) {',
          '  const r0 = Number(vars.潮旋环位) || 1',
          '  const p2 = [0, 50, 70, 80, 90, 100, 110][r0] ?? 50',
          '  const sv = save(target, "敏捷")',
          '  const r = damage(target, p2, { type: "水", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.damage > 0) {',
          '    if (r0 >= 3 && !sv.ok) status(target, "束缚", 1)',
          '    if (r0 >= 4 && target.hasStatus("束缚") && !save(target, "力量").ok) {',
          '      hint(target.name + " 力量豁免失败，被拉向漩涡中心至多 " + (r0 >= 6 ? 3 : 1.5) + "m（请手动移动）。")',
          '    }',
          '    if (r0 >= 6) status(target, "潮湿", 3)',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  zone.remove("潮旋", { owner: caster })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 火焰轮
  {
    schema: IR_SCHEMA,
    id: 'official.huo-yan-lun',
    name: '火焰轮',
    description:
      '1 环 60→120 火物理钝击：消耗 1 动作与 6m 移动力直线冲向 3m（2 环 6m、4 环 9m，仍只耗 6m 移动力）内一点，路径上所有目标结算，范围宽度=体型宽度，移动不招致借机攻击，受变圆增益；3 环起失败体质豁免 2 层灼伤；5 环对有灼伤/严重灼伤目标伤害修正 +0.5；6 环可改用 1 附赠动作施放（伤害修正 -1）。',
    meta: { ring: 1, power: 60, elemType: '火', psType: '物理', costPP: 30 },
    params: [{ key: '附赠动作施放', label: '6 环起：改为消耗 1 附赠动作施放（伤害修正 -1）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 60, 80, 90, 100, 110, 120][ring] ?? 60',
          'resource(caster, "mov", -6)',
          'if (附赠动作施放) resource(caster, "bonusAction", -1)',
          'const bonusMod = ring >= 6 && 附赠动作施放 ? -1 : 0',
          'hint("火焰轮：指定 3m" + (ring >= 2 ? " / 6m" : "") + (ring >= 4 ? " / 9m" : "") + " 内一点直线冲刺，路径上所有目标结算（范围宽度与你的体型宽度一致，请选中路径目标）；移动不招致借机攻击；若指定位置被占据则沿反方向退回最近空位；本招式受变圆增益（请手动补 +1 修正与优势）。")',
          'for (const t of targets) {',
          '  let mod = bonusMod',
          '  if (ring >= 5 && (t.hasStatus("灼伤") || t.hasStatus("严重灼伤"))) mod += 0.5',
          '  const r = damage(t, p, { type: "火", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (ring >= 3 && r.hit && !save(t, "体质").ok) status(t, "灼伤", 2)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 点到为止
  {
    schema: IR_SCHEMA,
    id: 'official.dian-dao-wei-zhi',
    name: '点到为止',
    description: '0 环戏法（1 附赠动作）：副手徒手攻击，20 威力无属性物理钝击；攻击期间始终视为开启非致命打击（目标 HP 下限锁定为 1）。',
    meta: { ring: 0, power: 20, elemType: '无属性', psType: '物理', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("点到为止：1 附赠动作副手徒手攻击；攻击期间始终视为开启非致命打击（已将目标 HP 下限锁定为 1）。")',
          'for (const t of targets) {',
          '  damage(t, 20, { type: "无属性", aspect: "钝击", hpFloor: 1, upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 爆裂拳
  {
    schema: IR_SCHEMA,
    id: 'official.bao-lie-quan',
    name: '爆裂拳',
    description:
      '4 环 225→260 格斗物理钝击（触及）：敏捷豁免失败受伤害并获得混乱 1 回合（5 环 2 回合、6 环 3 回合）；6 环豁免成功也受伤害但修正 -2 且不获得混乱。',
    meta: { ring: 4, power: 225, elemType: '格斗', psType: '物理', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 225, 245, 260][ring] ?? 225',
          'const turns = ring >= 6 ? 3 : ring >= 5 ? 2 : 1',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  if (!sv.ok) {',
          '    const r = damage(t, p, { type: "格斗", aspect: "钝击", upcastBonus: false })',
          '    if (r.hit) status(t, "混乱", turns)',
          '  } else if (ring >= 6) {',
          '    damage(t, p, { type: "格斗", aspect: "钝击", modifier: -2, upcastBonus: false })',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 甜甜香气
  {
    schema: IR_SCHEMA,
    id: 'official.tian-tian-xiang-qi',
    name: '甜甜香气',
    description:
      '2 环（每短休 1 次，4 环 2 次）：自身周围 6m（升环每环 +1m）内所有敌方感知豁免失败，1 分钟内敏捷检定与豁免均具有劣势，且受到伤害时攻击掷骰原始掷骰至少为 10；受一次完整攻击后可再豁免提前解除；潜行/掩体目标失败会发出 12m 可闻声响；剧情技术检定可用优势。',
    meta: { ring: 2, power: 0, elemType: '一般', psType: '特殊', costPP: 60, maxCharge: 1, maxChargeByRing: { 4: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      {
        name: '甜甜香气',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        abilitySaveMdf: { 敏捷: -1 },
        abilityCheckMdf: { 敏捷: -1 }
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("甜甜香气范围：以你为中心 " + (6 + Math.max(0, ring - 2)) + "m 内所有敌方生物（请选中范围内敌人；4 环起手册范围栏与升环规则冲突，由 DM 裁定）；潜行或掩体后的生物豁免失败会发出 12m 内可听到的声响；剧情上做技术检定时可指定对范围内目标获得优势（可选是否产生实际效果）。")',
          'for (const t of targets) {',
          '  if (isAlly(caster, t)) continue',
          '  if (!save(t, "感知").ok) {',
          '    status(t, "甜甜香气", 10)',
          '    hint(t.name + "：敏捷检定与豁免具有劣势（已由状态施加）；受到伤害时其攻击掷骰原始掷骰至少为 10（请手动应用）；目标受到一次完整攻击后可再进行一次相同感知豁免，成功提前解除。")',
          '  }',
          '}',
          'remind("甜甜香气（1 分钟）", "受影响目标敏捷检定/豁免劣势、受到伤害时攻击原始掷骰至少 10；受完整攻击后可再豁免提前解除；10 回合后到期。", { turns: 10, unit: "round" })'
        ].join('\n')
      }
    ]
  }
]
