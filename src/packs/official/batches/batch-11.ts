/**
 * batch-11：第二世代（20 招）。
 * 含攻击（电光/电磁炮/碎岩/神圣之火/章鱼桶炮/超级角击/连斩/绝处逢生/礼物/觉醒力量）、
 * 反应防御（纹理 2）、辅助（目标锁定/看穿/神秘守护/神速/自我暗示/虚张声势/腹鼓）、
 * 区域控制（蛛网）与状态咏唱（终焉之歌）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_11: MoveProgram[] = [
  // 电光
  {
    schema: IR_SCHEMA,
    id: 'official.dian-guang',
    name: '电光',
    description:
      '1 环 70→140 电物理钝击（3m，4 环 6m）：消耗移动力移动到目标触及内（不招致借机）；体质豁免失败 2 层麻痹；2 环施法关键属性可选力量/敏捷；3 环起获得「电光护甲」（接触你的目标受同威力电穿刺修正 -6，5 环持续 1 分钟且可选不影响队友，6 环修正 -4、有盾时 -2 并获得 110 威力电护盾 2 回合）；4 环攻击不受受威胁影响。',
    meta: { ring: 1, power: 70, elemType: '电', psType: '物理', costPP: 30 },
    params: [
      { key: '施法属性', label: '2 环起：施法关键属性（力量 / 敏捷）', type: 'string', default: '力量' },
      { key: '护甲影响队友', label: '5 环起：电光护甲是否影响队友（默认 true；改为 false 表示不影响队友）', type: 'bool', default: true }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '电光护甲', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'hint("电光：向 3m" + (ring >= 4 ? " / 6m" : "") + " 内的目标冲刺并移动到其触及范围内（消耗等量移动力；移动不招致借机攻击；请手动移动棋子）。4 环起本招式攻击不受「受威胁」影响。")',
          'for (const t of targets) {',
          '  const opts = { type: "电", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 2) opts.mod = 施法属性',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && !save(t, "体质").ok) status(t, "麻痹", 2)',
          '}',
          'if (ring >= 3) {',
          '  status(caster, "电光护甲", ring >= 5 ? 10 : 1)',
          '  if (ring >= 6) shield(caster, 110, { power: true, type: "电", mod: "体质" })',
          '  hint("电光护甲：持续 " + (ring >= 5 ? "1 分钟" : "1 回合") + "，任何目标接触你（近战攻击、协助、被扔到你身上等）时受到 " + p + " 威力电属性物理穿刺伤害，伤害修正 " + (ring >= 6 ? "-4（护盾存在时 -2）" : "-6") + "；多次获得不叠加。" + (ring >= 5 ? "5 环起可选择不影响队友，6 环施放后自身获得 110 威力护盾（电，体质）持续 2 回合。" : "") + "护甲反击请手动结算。")',
          '  if (ring >= 5 && 护甲影响队友) hint("5 环：当前未排除队友——接触你的队友也会受到护甲反弹伤害，请按 DM 决定是否对其结算。")',
          '} else {',
          '  hint("3 环起：使用后获得 1 回合「电光护甲」状态。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 电磁炮
  {
    schema: IR_SCHEMA,
    id: 'official.dian-ci-pao',
    name: '电磁炮',
    description:
      '4 环 190→215 电特殊（前方 3m 宽 12m 长）：敏捷豁免失败受伤并获 10 层麻痹（6 环改为 1 回合完全麻痹，成功仍获 5 层），成功伤害修正 -2；施放后自身失能 2 回合（无法驱散）；5 环起每短休 1 次可在范围内生成 5 层电气场地 10 回合（最多 1 片）。',
    meta: { ring: 4, power: 190, elemType: '电', psType: '特殊', costPP: 120 },
    params: [
      { key: '生成电气场地', label: '5 环起：每短休 1 次，施放后在范围内生成 5 层电气场地（持续 10 回合，最多 1 片）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 190, 200, 215][ring] ?? 190',
          'hint("电磁炮范围：自身前方 3m 宽、12m 长直线（请选中范围内所有目标）。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "电", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    if (ring >= 6) status(t, "完全麻痹", 1)',
          '    else status(t, "麻痹", 10)',
          '  } else if (ring >= 6) {',
          '    status(t, "麻痹", 5)',
          '  }',
          '}',
          'status(caster, "失能", 2)',
          'hint("电磁炮：施放后自身陷入 2 回合失能（该状态无法被驱散）。")',
          'if (ring >= 5 && 生成电气场地) {',
          '  env.set("电气场地", 5)',
          '  remind("电气场地（10 回合）", "5 层电气场地持续 10 回合：驱散与免疫瞌睡/睡眠仅影响友方；伤害修正与动作效应强度增加仅影响非友方；最多同时 1 片；到期请手动移除。", { turns: 10, unit: "round" })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 目标锁定
  {
    schema: IR_SCHEMA,
    id: 'official.mu-biao-suo-ding',
    name: '目标锁定',
    description:
      '1 环 6m 单体：敏捷豁免失败获得 5 层信息素（3 环 10 层；5 环失败改为 1 回合锁定、成功仍获 5 层信息素）；升环每翻一倍可多指定一个目标；剧情上调查/洞悉技术检定可获优势。',
    meta: { ring: 1, power: 0, elemType: '虫', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("目标锁定：施法距离 6m；升环每翻一倍可多指定一个目标（请手动多选）；剧情上用于调查或洞悉技术检定时可获得优势。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  if (!sv.ok) {',
          '    if (ring >= 5) status(t, "锁定", 1)',
          '    else status(t, "信息素", ring >= 3 ? 10 : 5)',
          '  } else if (ring >= 5) {',
          '    status(t, "信息素", 5)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 看穿
  {
    schema: IR_SCHEMA,
    id: 'official.kan-chuan',
    name: '看穿',
    description:
      '1 环 6m 单体：智力豁免失败获得 5 层看破（3 环 10 层；5 环失败改为 1 回合超会心、成功仍获 5 层看破）；升环每翻一倍可多指定一个目标；剧情上洞悉/察觉技术检定可获优势。',
    meta: { ring: 1, power: 0, elemType: '格斗', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("看穿：施法距离 6m；升环每翻一倍可多指定一个目标（请手动多选）；剧情上用于洞悉或察觉技术检定时可获得优势。")',
          'for (const t of targets) {',
          '  const sv = save(t, "智力")',
          '  if (!sv.ok) {',
          '    if (ring >= 5) status(t, "超会心", 1)',
          '    else status(t, "看破", ring >= 3 ? 10 : 5)',
          '  } else if (ring >= 5) {',
          '    status(t, "看破", 5)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 碎岩
  {
    schema: IR_SCHEMA,
    id: 'official.sui-yan',
    name: '碎岩',
    description:
      '1 环 100→175 格斗物理钝击（触及）：2 环起敏捷豁免失败物防 -20（4 环 -30）；3 环可粉碎岩石/岩墙（运动检定提示）；5 环可附赠动作+PP 开始专注（至多 5 回合），保持≥1 回合后以动作（不耗 PP）发动：伤害修正 = 已专注回合数、运动检定优势；6 环对护盾消耗 3 倍（盾破不对本体溢出）、持盾目标豁免劣势、命中无盾强化目标需魅力豁免失败使物防/特防等级向 0 变化 35、击破力场墙。',
    meta: { ring: 1, power: 100, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [
      { key: '专注发动', label: '5 环起：保持专注后以动作发动（不消耗 PP）', type: 'bool', default: false },
      { key: '已专注回合', label: '5 环起：发动时已保持的专注回合数（≥1）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'let mod = 0',
          'let skillAdv = false',
          'if (专注发动) {',
          '  if (ring < 5) {',
          '    hint("专注蓄力发动需 5 环起。")',
          '  } else {',
          '    const held = Math.max(0, Number(已专注回合) || 0)',
          '    if (held < 1) {',
          '      hint("需保持至少 1 回合专注后才能发动。")',
          '    } else {',
          '      mod = held',
          '      skillAdv = true',
          '    }',
          '  }',
          '}',
          'for (const t of targets) {',
          '  const hadShield = t.tempHP > 0',
          '  const svOpts = {}',
          '  if (ring >= 6 && hadShield) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  const beforeShield = t.tempHP',
          '  const r = damage(t, p, { type: "格斗", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (ring >= 6 && beforeShield > 0) hint("碎岩 6 环：本招式每 1 点伤害会消耗护盾/屏障 3 点 HP，护盾不足 3 点时溢出不转移到本体（请核对护盾扣减）。")',
          '  if (!sv.ok) {',
          '    attrMod(t, "物防", ring >= 4 ? -30 : -20)',
          '  }',
          '  if (ring >= 6 && r.hit && !hadShield) {',
          '    const dLevel = levelOf(t, "物防")',
          '    const sLevel = levelOf(t, "特防")',
          '    if (dLevel > 0 || sLevel > 0) {',
          '      if (!save(t, "魅力").ok) {',
          '        if (dLevel > 0) levelMod(t, "物防", -Math.min(35, dLevel))',
          '        if (sLevel > 0) levelMod(t, "特防", -Math.min(35, sLevel))',
          '        hint("碎岩 6 环：" + t.name + " 魅力豁免失败，物防/特防能力强化向 0 变化 35（等级下降）。")',
          '      }',
          '    }',
          '  }',
          '}',
          'if (ring >= 3) hint("碎岩 3 环起：可粉碎岩石或 1m 宽 1m 深 2m 高的岩墙（需运动检定，DC 由 DM 决定，迷宫内岩墙 DC 不低于 30）。")',
          'if (ring >= 5) hint("碎岩 5 环：可花 1 附赠动作并消耗本招式 PP 开始专注（至多 5 回合）；保持至少 1 回合专注后可用 1 动作（不耗 PP）发动：请勾选「专注发动」并填写已专注回合数，伤害修正 = 已专注回合数" + (skillAdv ? "，本次运动检定具有优势" : "，运动检定具有优势") + "；专注被打断则无法发动。")',
          'if (ring >= 6) hint("碎岩 6 环：可直接击破力场墙及类似效应。")'
        ].join('\n')
      }
    ]
  },

  // 礼物
  {
    schema: IR_SCHEMA,
    id: 'official.li-wu',
    name: '礼物',
    description:
      '0 环戏法（触及）：掷 d4，为 1 时对目标治疗 15 威力（魅力），否则造成 15 威力一般物理钝击（魅力）；再掷两枚 d4，其乘积作为该招式的伤害/治疗修正（+1~+16）。',
    meta: { ring: 0, power: 15, elemType: '一般', psType: '物理', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const d = randInt(1, 4)',
          'const a = randInt(1, 4)',
          'const b = randInt(1, 4)',
          'const mod = a * b',
          'for (const t of targets) {',
          '  if (d === 1) {',
          '    heal(t, 15, { power: true, type: "一般", mod: "魅力", modifier: mod })',
          '    hint("礼物：掷出 1，改为治疗 " + t.name + " 15 威力（魅力），修正 +" + mod + "（两枚 d4 乘积 " + a + "×" + b + "）。")',
          '  } else {',
          '    damage(t, 15, { type: "一般", aspect: "钝击", mod: "魅力", modifier: mod, upcastBonus: false })',
          '    hint("礼物：对 " + t.name + " 造成 15 威力一般物理钝击（魅力），伤害修正 +" + mod + "（两枚 d4 乘积 " + a + "×" + b + "）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 神圣之火
  {
    schema: IR_SCHEMA,
    id: 'official.shen-sheng-zhi-huo',
    name: '神圣之火',
    description:
      '2 环 90→140 火物理穿刺（12m 受威胁，6 环 24m）：体质豁免失败 3 层灼伤；3 环可选光耀属性；4 环魅力豁免失败 3 层诅咒；5 环体质失败再加 3 层炎热；6 环按满足条件（距 1.5–12m / 灼伤≥5 / 炎热≥5 / 诅咒≥5）每项暴击阈值 -1，满足至少 3 项时攻击 +2 优势。',
    meta: { ring: 2, power: 90, elemType: '火', psType: '物理', costPP: 60 },
    params: [
      { key: '光耀属性', label: '3 环起：改为造成光耀属性伤害（STAB 随之改变）', type: 'bool', default: false },
      { key: '距离条件满足', label: '6 环：目标距你不超过 12m 且远于你的触及范围', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'const type = 光耀属性 && ring >= 3 ? "光耀" : "火"',
          'for (const t of targets) {',
          '  const conds = (ring >= 6 && 距离条件满足 ? 1 : 0) + (t.status("灼伤") >= 5 ? 1 : 0) + (t.status("炎热") >= 5 ? 1 : 0) + (t.status("诅咒") >= 5 ? 1 : 0)',
          '  const opts = { type: type, aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 6 && conds > 0) opts.critThreshold = 20 - conds',
          '  if (ring >= 6 && conds >= 3) opts.adv = 2',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  const sv = save(t, "体质")',
          '  if (!sv.ok) {',
          '    status(t, "灼伤", 3)',
          '    if (ring >= 5) status(t, "炎热", 3)',
          '  }',
          '  if (ring >= 4 && !save(t, "魅力").ok) status(t, "诅咒", 3)',
          '}',
          'if (ring >= 6) hint("神圣之火 6 环：施法距离 24m（受威胁）；已按目标状态自动计算暴击阈值（每项条件 -1）与至少 3 项时的 +2 优势；距离条件需在参数中勾选。")'
        ].join('\n')
      }
    ]
  },

  // 神秘守护
  {
    schema: IR_SCHEMA,
    id: 'official.shen-mi-shou-hu',
    name: '神秘守护',
    description:
      '3 环（每短休 1 次，5 环 2 次、7 环 3 次）：专注至多 1 分钟，你身边 3m 范围内的友方目标（不含你自己）所有豁免检定（含死亡豁免）获得优势（自定义状态 abilitySaveMdf +1）。',
    meta: { ring: 3, power: 0, elemType: '一般', psType: '特殊', costPP: 90, maxCharge: 1, maxChargeByRing: { 5: 2, 7: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      {
        name: '神秘守护',
        accumulate: false,
        stack: 10,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: 0,
        underAttackMdf: 0,
        abilitySaveMdf: { 力量: 1, 敏捷: 1, 体质: 1, 智力: 1, 感知: 1, 魅力: 1 }
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'hint("神秘守护：专注至多 1 分钟；请选中你身边 3m 内的所有友方（不含你自己）。他们所有豁免检定（含死亡豁免）具有优势；你每短休可用次数随环位提升。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  status(t, "神秘守护", 10)',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  for (const c of allCreatures()) {',
          '    if (c.hasStatus("神秘守护")) removeStatus(c, "神秘守护")',
          '  }',
          '  hint("神秘守护专注结束：所有友方失去豁免优势。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 神速
  {
    schema: IR_SCHEMA,
    id: 'official.shen-su',
    name: '神速',
    description:
      '2 环附赠动作：奔跑至 6m 内可见空位（不耗移动力、不触发借机）；3 环每 2m 未使用移动力换本回合下一次攻击伤害修正 +0.3（上限 +1.5）；4 环可额外消耗至多 6m 移动力延长距离；5 环可跳跃（提示）；6 环每 1m 未使用移动力回避 +1 直到下回合开始。',
    meta: { ring: 2, power: 0, elemType: '一般', psType: '特殊', costPP: 60 },
    params: [
      { key: '消耗额外移动力', label: '4 环：额外消耗的移动力（0–6m），等量延长奔跑距离', type: 'number', default: 0 },
      { key: '未使用移动力', label: '3 环起：神速后剩余的移动力（米）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'let extra = 0',
          'if (ring >= 4) {',
          '  extra = Math.min(6, Math.max(0, Number(消耗额外移动力) || 0))',
          '  if (extra > 0) resource(caster, "mov", -extra)',
          '}',
          'hint("神速：消耗 1 附赠动作奔跑至 " + (6 + extra) + "m 内可见且未被占据、正常移动可到达的空位；不消耗移动力，不触发借机攻击（请手动移动棋子）。" + (ring >= 5 ? "5 环起奔跑期间可跳跃（不耗附赠动作、不耗移动力，距离与高度 2 倍，但不能超过奔跑范围）。" : ""))',
          'if (ring >= 3) {',
          '  const left = Math.max(0, Number(未使用移动力) || 0)',
          '  const steps = Math.min(5, Math.floor(left / 2))',
          '  if (steps > 0) {',
          '    resource(caster, "mov", -steps * 2)',
          '    nextAttackMod(caster, { modifier: steps * 0.3, uses: 1 })',
          '    hint("神速：消耗 " + (steps * 2) + "m 移动力，本回合下一次攻击伤害修正 +" + (steps * 0.3).toFixed(1) + "（每 2m +0.3，上限 +1.5）。")',
          '  }',
          '}',
          'if (ring >= 6) hint("神速 6 环：直到你的下回合开始前，每有 1m 未使用移动力回避 +1（请手动追加回避修正）。")'
        ].join('\n')
      }
    ]
  },

  // 章鱼桶炮
  {
    schema: IR_SCHEMA,
    id: 'official.zhang-yu-tong-pao',
    name: '章鱼桶炮',
    description:
      '1 环 70→130 水特殊钝击（12m，1 攻击动作）：命中后体质豁免失败获得 3 回合命中 -2（3 环 5 回合）；5 环先进行敏捷豁免（已有本招式命中下降者该豁免劣势）失败目盲 3 回合；墨汁沾身期间无法获益常规隐形；水中使用会生成 1m³ 墨水区域（其中目标受击视为 +1 回避）。',
    meta: { ring: 1, power: 70, elemType: '水', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '章鱼桶炮·墨汁', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: -2, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 70, 110, 110, 130, 130][ring] ?? 70',
          'hint("章鱼桶炮：12m 单体（受威胁）；墨汁沾身期间目标命中 -2 且无法受益于常规隐形；若在水中使用，还会以你为中心制造 1m×1m×1m 墨水区域（区域内目标受击视为 +1 回避，请手动放置区域）。")',
          'for (const t of targets) {',
          '  if (ring >= 5) {',
          '    const dexOpts = t.hasStatus("章鱼桶炮·墨汁") ? { dis: 1 } : {}',
          '    if (!save(t, "敏捷", dexOpts).ok) status(t, "目盲", 3)',
          '  }',
          '  const r = damage(t, p, { type: "水", aspect: "钝击", upcastBonus: false })',
          '  if (r.hit && !save(t, "体质").ok) status(t, "章鱼桶炮·墨汁", ring >= 3 ? 5 : 3)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 纹理 2（纹理2）
  {
    schema: IR_SCHEMA,
    id: 'official.wen-li-2',
    name: '纹理 2（纹理2）',
    description:
      '2 环反应（被攻击命中时）：将自身属性临时改为能抵抗该攻击属性的单属性，仅改变属性抗性（不影响 STAB 及其他特性），至你下回合开始时恢复；使用 setType 近似并提示 STAB 差异。',
    meta: { ring: 2, power: 0, elemType: '一般', psType: '特殊', costPP: 60 },
    params: [
      { key: '新属性', label: '选择抵抗来袭属性的单属性（如受火攻可选火/水）', type: 'string', default: '水' },
      { key: '原属性', label: '你的原属性（多个用 / 分隔；留空表示不自动恢复）', type: 'string', default: '' }
    ],
    vars: [{ key: '纹理2原属性', label: '施放前的原属性字符串', scope: 'caster', initial: '', lifetime: 'encounter' }],
    target: { mode: 'self' },
    statuses: [
      { name: '纹理 2', accumulate: false, stack: 1, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("纹理 2（反应，被攻击命中时）：选择能抵抗该次攻击属性的单属性，在你下回合开始前改变你的属性抗性。注意：手册说明仅改变属性抗性、不改 STAB 与其他特性；本工具使用 setType 近似，会同时改变 STAB，请 DM 核对。")',
          'if (vars.纹理2原属性 === "") {',
          '  vars.纹理2原属性 = caster.types && caster.types.length > 0 ? caster.types.join("/") : "无属性"',
          '}',
          'setType(caster, 新属性)',
          'status(caster, "纹理 2", 10)',
          'hint("纹理 2：你的属性已临时变为 " + 新属性 + "（原属性：" + (原属性 || vars.纹理2原属性) + "），将在你的下回合开始时恢复。")'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'if (vars.纹理2原属性 !== "") {',
          '  const restore = 原属性 || vars.纹理2原属性',
          '  setType(caster, restore === "无属性" ? [] : restore.split("/"))',
          '  vars.纹理2原属性 = ""',
          '  removeStatus(caster, "纹理 2")',
          '  hint("纹理 2 结束：属性已恢复为 " + restore + "。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 终焉之歌
  {
    schema: IR_SCHEMA,
    id: 'official.zhong-yan-zhi-ge',
    name: '终焉之歌',
    description:
      '2 环（自身）：获得「终焉之歌」状态 4 回合；此后每个你的回合开始时（不含施放回合，含结束回合）对自身周围 6m 内所有单位（含自己与队友）造成 80 威力黯蚀特殊伤害（不耗 PP）；4 环 110 威力且不影响友方；6 环 130 威力，每个敌方每受一次伤害下次伤害修正 +1（最多 +2），叠至 +2 后下次攻击无视命中减值且原始掷骰至少 15（手动追踪）。',
    meta: { ring: 2, power: 80, elemType: '黯蚀', psType: '特殊', costPP: 60 },
    params: [],
    vars: [{ key: '终焉环位', label: '施放终焉之歌的环位', scope: 'caster', initial: 2, lifetime: 'encounter' }],
    target: { mode: 'self' },
    statuses: [
      { name: '终焉之歌', accumulate: false, stack: 4, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'vars.终焉环位 = ring',
          'status(caster, "终焉之歌", 4)',
          'hint("终焉之歌：获得 4 回合状态；施放回合不结算，此后每个你的回合开始时（含状态结束的那回合）对自身周围 6m 内所有单位（含自己与队友，4 环起不影响友方）造成 " + (ring >= 6 ? 130 : ring >= 4 ? 110 : 80) + " 威力黯蚀特殊伤害。期间保持咏唱（相当于持续拥有 V 成分），无法使用其他含 V 成分的法术及用嘴的攻击；可在自己回合无消耗停止咏唱并移除状态。")'
        ].join('\n')
      },
      {
        on: 'onTurnStart',
        code: [
          'if (caster.hasStatus("终焉之歌")) {',
          '  const r0 = Number(vars.终焉环位) || baseRing',
          '  const p = r0 >= 6 ? 130 : r0 >= 4 ? 110 : 80',
          '  for (const c of allCreatures()) {',
          '    if (c.code === caster.code) {',
          '      damage(c, p, { type: "黯蚀", upcastBonus: false })',
          '    } else if (distance(c, caster) <= 6 && (r0 < 4 || !isAlly(caster, c))) {',
          '      damage(c, p, { type: "黯蚀", upcastBonus: false })',
          '    }',
          '  }',
          '  if (r0 >= 6) hint("终焉之歌 6 环：每个敌方单位每受一次本招式伤害，其下次受到的终焉之歌伤害修正 +1（最多 +2）；叠至 +2 时下次攻击命中减值无效且原始掷骰至少 15；状态结束或重新施加时清空叠加（请手动追踪）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 绝处逢生
  {
    schema: IR_SCHEMA,
    id: 'official.jue-chu-feng-sheng',
    name: '绝处逢生',
    description:
      '2 环 110→175 格斗物理钝击（触及）：HP≤25% 伤害修正 +1（6 环 +1.5），HP>50%（4 环起改为 >75%）伤害修正 -1；3 环 HP≤25% 时暴击阈值 -1；5 环若自己上回合起受敌方一次攻击累计损失 >20% HP，视为 HP≤25%。',
    meta: { ring: 2, power: 110, elemType: '格斗', psType: '物理', costPP: 60 },
    params: [
      { key: '上回合重伤', label: '5 环：自你上回合开始至今受到敌方一次攻击累计损失 >20% HP（视为 HP≤25%）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'const ratio = caster.hpRatio',
          'let low = ratio <= 0.25',
          'if (ring >= 5 && 上回合重伤) low = true',
          'let mod = 0',
          'if (low) mod += ring >= 6 ? 1.5 : 1',
          'if (ratio > (ring >= 4 ? 0.75 : 0.5)) mod -= 1',
          'for (const t of targets) {',
          '  const opts = { type: "格斗", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '  if (ring >= 3 && low) opts.critThreshold = 19',
          '  damage(t, p, opts)',
          '}',
          'hint("绝处逢生：当前 HP 比例 " + Math.round(ratio * 100) + "%，伤害修正 " + (mod >= 0 ? "+" : "") + mod + (ring >= 3 && low ? "，暴击阈值 19" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 腹鼓
  {
    schema: IR_SCHEMA,
    id: 'official.fu-gu',
    name: '腹鼓',
    description:
      '4 环（专注至多 3 回合）：起手对自己造成 200 威力无属性物理钝击状态伤害并获得物攻 +40；之后每回合可用 1 动作或附赠动作（不耗 PP）追加鼓击：对自己造成 150 威力无属性物理状态钝击伤害，并获得可叠加物攻 +30（动作）或 +15（附赠）；自伤不中断专注。',
    meta: { ring: 4, power: 200, elemType: '无属性', psType: '物理', costPP: 120 },
    params: [
      { key: '鼓击方式', label: '鼓击方式：起手 / 动作 / 附赠（追加鼓击不消耗 PP）', type: 'string', default: '起手' }
    ],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (鼓击方式 === "动作" || 鼓击方式 === "附赠") {',
          '  resource(caster, "pp", 120)',
          '  if (鼓击方式 === "动作") resource(caster, "action", -1)',
          '  else resource(caster, "bonusAction", -1)',
          '  statusDamage(caster, 150, { type: "无属性", aspect: "钝击" })',
          '  attrMod(caster, "物攻", 鼓击方式 === "动作" ? 30 : 15)',
          '  hint("腹鼓追加鼓击（" + 鼓击方式 + "）：已对自身造成 150 威力无属性物理状态钝击伤害并获得物攻 +" + (鼓击方式 === "动作" ? 30 : 15) + "（可叠加，不消耗 PP；需仍在专注期间）。")',
          '} else {',
          '  concentrate(caster)',
          '  statusDamage(caster, 200, { type: "无属性", aspect: "钝击" })',
          '  attrMod(caster, "物攻", 40)',
          '  hint("腹鼓：专注至多 3 回合，起手对自身造成 200 威力无属性物理状态钝击伤害并获得物攻 +40；接下来保持专注的回合（含本回合）可用 1 动作或附赠动作（不耗 PP）追加鼓击：对自己造成 150 威力无属性物理状态钝击伤害，并获得可叠加物攻 +30（动作）或 +15（附赠）。该自伤不会中断你对本招式的专注（请以「鼓击方式」参数再次施放结算追加鼓击）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 自我暗示
  {
    schema: IR_SCHEMA,
    id: 'official.zi-wo-an-shi',
    name: '自我暗示',
    description:
      '2 环 12m 单体（每短休 1 次，3–6 环 2/3/4/5 次）：选择一种效应——将自身某项能力变化等级变为与目标相同；若目标上回合起进行过带优势的攻击/技术检定/豁免，则使自己 2 回合内下一次相应检定获得同等级优势；剧情可使一项技术检定优势 1 分钟。',
    meta: { ring: 2, power: 0, elemType: '一般', psType: '特殊', costPP: 60, maxCharge: 1, maxChargeByRing: { 3: 2, 4: 3, 5: 4, 6: 5 }, chargeAt: '每短休' },
    params: [
      { key: '效果', label: '效果：复制能力等级 / 攻击优势 / 技术检定优势 / 豁免优势', type: 'string', default: '复制能力等级' },
      { key: '能力', label: '复制能力等级时：物攻 / 物防 / 特攻 / 特防', type: 'string', default: '物攻' },
      { key: '优势层数', label: '优势效果时：与目标同等级别的优势层数', type: 'number', default: 1 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const adv = Math.max(1, Number(优势层数) || 1)',
          'hint("自我暗示：12m 内指定一个生物；每短休可用次数随环位提升（2–6 环：1/2/3/4/5 次）；剧情上可在技术检定前使用使一项技术检定获优势 1 分钟（欺瞒额外 +1 优势，但他人的欺瞒对你同样 +1 优势）。")',
          'for (const t of targets) {',
          '  if (效果 === "复制能力等级") {',
          '    const delta = levelOf(t, 能力) - levelOf(caster, 能力)',
          '    if (delta !== 0) levelMod(caster, 能力, delta)',
          '    hint("自我暗示：你的「" + 能力 + "」能力变化等级已变为与 " + t.name + " 相同（" + levelOf(caster, 能力) + "）。")',
          '  } else if (效果 === "攻击优势") {',
          '    nextAttackMod(caster, { adv: adv, uses: 1 })',
          '    hint("自我暗示：获得 " + adv + " 层攻击优势，应用于 2 回合内的下一次攻击（请确认目标自其上一回合起进行过带优势的攻击）。")',
          '  } else if (效果 === "技术检定优势") {',
          '    hint("自我暗示：获得 " + adv + " 层技术检定优势，应用于 2 回合内的下一次技术检定（请确认目标自其上一回合起进行过带优势的技术检定；本工具未自动应用检定优势）。")',
          '  } else {',
          '    hint("自我暗示：获得 " + adv + " 层豁免优势，应用于 2 回合内的下一次豁免检定（请确认目标自其上一回合起进行过带优势的豁免检定；本工具未自动应用豁免优势）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 虚张声势
  {
    schema: IR_SCHEMA,
    id: 'official.xu-zhang-sheng-shi',
    name: '虚张声势',
    description:
      '1 环 6m 单体（每短休 1 次，2 环 2 次、4 环 3 次）：智力豁免失败获得 1 回合混乱与物攻 +35（3 环 2 回合 / +45，5 环 3 回合 / +45）；6 环对敌方豁免劣势，对友方失败改为 15 层困惑；友方可主动选择失败。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [{ key: '友方主动失败', label: '目标为友方时：令其主动放弃本次豁免（视为失败）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const turns = ring >= 5 ? 3 : ring >= 3 ? 2 : 1',
          'const atk = ring >= 3 ? 45 : 35',
          'for (const t of targets) {',
          '  const ally = t.code !== caster.code && isAlly(caster, t)',
          '  let failed = false',
          '  if (ally && 友方主动失败) {',
          '    failed = true',
          '  } else {',
          '    const svOpts = {}',
          '    if (ring >= 6 && !ally) svOpts.dis = 1',
          '    failed = !save(t, "智力", svOpts).ok',
          '  }',
          '  if (failed) {',
          '    attrMod(t, "物攻", atk)',
          '    if (ring >= 6 && ally) status(t, "困惑", 15)',
          '    else status(t, "混乱", turns)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 蛛网
  {
    schema: IR_SCHEMA,
    id: 'official.zhu-wang',
    name: '蛛网',
    description:
      '1 环（仪式 1 分钟，6m 内一点）：生成 1m×1m×1m 蛛网区域（持续 8 小时）；区域内及首次进入者敏捷豁免失败获得「蛛网缠身」（无法移动），可用 1 动作力量豁免挣脱；蛛网可被点燃，对区域内物体造成 50 威力火属性特殊状态伤害后消失；升环每翻一倍多指定一个区域。',
    meta: { ring: 1, power: 50, elemType: '火', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '蛛网缠身', accumulate: false, stack: 1, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, cannotMove: true }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "蛛网", radius: 0.5, center: centerPt })',
          'hint("蛛网：在 6m 内指定一点生成 1m×1m×1m 蛛网区域（持续 8 小时；仪式可 1 分钟施放；升环每翻一倍可多指定一个 1m³ 区域）。区域内的生物与一回合内首次进入者敏捷豁免，失败获得「蛛网缠身」（无法移动），直到蛛网消失或挣脱；受困者可用 1 个动作进行力量豁免，成功则解除。蛛网可被点燃：点燃后对所有仍在区域内的物体造成 50 威力火属性特殊状态伤害，然后立即消失。请手动结算。")',
          'for (const t of targets) {',
          '  if (!save(t, "敏捷").ok) status(t, "蛛网缠身", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 觉醒力量
  {
    schema: IR_SCHEMA,
    id: 'official.jue-xing-li-liang',
    name: '觉醒力量',
    description:
      '1 环 80 威力任意属性特殊伤害（12m 受威胁，属性学习时选择）：1–6 环每升 1 环威力 +15，超过 6 环每升 1 环 +10；不同属性视为不同招式，可重复学习。',
    meta: { ring: 1, power: 80, elemType: '无属性', psType: '特殊', costPP: 30 },
    params: [{ key: '属性', label: '觉醒力量的属性（学会时选定）', type: 'string', default: '一般' }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring <= 6 ? 80 + Math.max(0, ring - 1) * 15 : 80 + 5 * 15 + (ring - 6) * 10',
          'hint("觉醒力量：伤害属性为「" + 属性 + "」（学习时选定；不同属性视为本质不同的招式，可学习多个）；本次威力 " + p + "。")',
          'for (const t of targets) {',
          '  damage(t, p, { type: 属性, upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 超级角击
  {
    schema: IR_SCHEMA,
    id: 'official.chao-ji-jiao-ji',
    name: '超级角击',
    description:
      '4 环 150→175 虫物理穿刺（触及）：命中后可令目标力量豁免，失败沿连线方向被击退至多 6m（5 环 9m、6 环 12m 且可自选方向）并倒地；5 环加体质豁免失败 3 层流血（上限 10 层）；6 环力量豁免劣势。',
    meta: { ring: 4, power: 150, elemType: '虫', psType: '物理', costPP: 120 },
    params: [{ key: '进行击退', label: '命中后是否令目标进行力量豁免（失败击退并倒地）', type: 'bool', default: true }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 150, 165, 175][ring] ?? 150',
          'const pushDist = ring >= 6 ? 12 : ring >= 5 ? 9 : 6',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "虫", aspect: "穿刺", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 5 && !save(t, "体质").ok) {',
          '    const cur = t.status("流血")',
          '    const add = Math.min(3, Math.max(0, 10 - cur))',
          '    if (add > 0) status(t, "流血", add)',
          '  }',
          '  if (进行击退) {',
          '    const strOpts = {}',
          '    if (ring >= 6) strOpts.dis = 1',
          '    if (!save(t, "力量", strOpts).ok) {',
          '      push(t, pushDist)',
          '      status(t, "倒地", 1)',
          '      hint(t.name + " 力量豁免失败：被击退至多 " + pushDist + "m" + (ring >= 6 ? "（可自由选择方向）" : "（沿你与目标连线方向）") + "并陷入倒地（请手动移动）。")',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 连斩
  {
    schema: IR_SCHEMA,
    id: 'official.lian-zhan',
    name: '连斩',
    description:
      '2 环（1 动作 + 1 附赠动作，触及）85→105 虫物理挥砍：连续攻击目标，每次攻击累计额外攻击减值 -5/-10…，直到大失败或最终值 ≤0；3 环结束后体质豁免失败每次攻击 2 层流血（上限 5）；4 环可切换目标；5 环每次受击体质豁免失败 3 层/成功 1 层流血；6 环流血上限 10 且对流血>5 的目标具有优势（发动前判断）；升环每升一环攻击掷骰 +1。',
    meta: { ring: 2, power: 85, elemType: '虫', psType: '物理', costPP: 60 },
    params: [
      { key: '连斩次数', label: '预计连续攻击次数（每次攻击 -5 命中减值需手动体现在掷骰；遇大失败自动停止）', type: 'number', default: 2 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 85, 95, 100, 105][ring] ?? 85',
          'const times = Math.max(1, Math.floor(Number(连斩次数) || 1))',
          'resource(caster, "bonusAction", -1)',
          'hint("连斩：消耗 1 动作 + 1 附赠动作；每次攻击后累计额外攻击减值（第 2 次 -5、第 3 次 -10…），直到大失败或攻击掷骰最终值 ≤0；本工具按参数「连斩次数」循环结算，命中减值请手动体现在掷骰中或按实际结果调整次数；升环每升一环攻击掷骰 +1（请手动补入）。")',
          'for (const t of targets) {',
          '  const opts = { type: "虫", aspect: "挥砍", upcastBonus: false }',
          '  if (ring >= 6 && t.status("流血") > 5) opts.adv = 1',
          '  const cap = ring >= 6 ? 10 : 5',
          '  let hits = 0',
          '  let bleedDone = 0',
          '  for (let i = 0; i < times; i++) {',
          '    const r = damage(t, p, opts)',
          '    if (!r.hit) {',
          '      if (r.natural <= 1) break',
          '      continue',
          '    }',
          '    hits += 1',
          '    if (ring >= 5 && bleedDone < cap) {',
          '      const ok = save(t, "体质").ok',
          '      const add = Math.min(cap - bleedDone, ok ? 1 : 3)',
          '      if (add > 0) {',
          '        status(t, "流血", add)',
          '        bleedDone += add',
          '      }',
          '    }',
          '  }',
          '  if (ring >= 3 && ring < 5 && hits > 0 && !save(t, "体质").ok) {',
          '    const add = Math.min(5, hits * 2)',
          '    if (add > 0) status(t, "流血", add)',
          '  }',
          '  hint("连斩：" + t.name + " 命中 " + hits + " 次（流血累计上限 " + cap + " 层）。")',
          '}'
        ].join('\n')
      }
    ]
  }
]
