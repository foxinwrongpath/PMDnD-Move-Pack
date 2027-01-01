/**
 * 批次 40（20 招）：腐蚀之刃：普通攻击 / 腐蚀喷淋 / 腐蚀气体 / 臂贝武器 / 臂锤 / 致命针刺 /
 * 芳香治疗 / 芳香薄雾 / 英勇祝福 / 苹果酸 / 茶会 / 草笛 / 萤火 / 落英缤纷 / 蒸汽爆炸 /
 * 蓄能焰袭 / 薄雾炸裂 / 薄雾球 / 虚空护甲 / 虚空箭。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_40: MoveProgram[] = [
  // 腐蚀之刃：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.fu-shi-zhi-ren-pu-tong-gong-ji',
    name: '腐蚀之刃：普通攻击',
    description: '2 环 110→175 酸物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击；6 环起命中直接附加 1 层腐蚀。',
    meta: { ring: 2, power: 110, elemType: '酸', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "酸", aspect: "挥砍", upcastBonus: false })',
          '  if (r.hit && ring >= 6) status(t, "腐蚀", 1)',
          '}',
          'hint("腐蚀之刃：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 腐蚀喷淋
  {
    schema: IR_SCHEMA,
    id: 'official.fu-shi-pen-lin',
    name: '腐蚀喷淋',
    description:
      '1 环 1 动作（6m）：体质豁免失败获得 5 层腐蚀（3 环 10 层）；5 环失败改为 1 回合腐化，成功也获 5 层腐蚀；环位每翻倍可多指定一个目标。',
    meta: { ring: 1, power: 0, elemType: '酸', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const sv = save(t, "体质")',
          '  if (ring >= 5) {',
          '    if (!sv.ok) status(t, "腐化", 1)',
          '    else status(t, "腐蚀", 5)',
          '  } else if (!sv.ok) {',
          '    status(t, "腐蚀", ring >= 3 ? 10 : 5)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 腐蚀气体
  {
    schema: IR_SCHEMA,
    id: 'official.fu-shi-qi-ti',
    name: '腐蚀气体',
    description:
      '2 环 1 动作：自身周围 4m（每升 1 环 +0.5m）内除你之外所有敌方体质豁免失败获得 5 层腐蚀，且 3 回合内不能使用带 M 成分的招式与法术。',
    meta: { ring: 2, power: 0, elemType: '酸', costPP: 60 },
    params: [],
    vars: [],
    statuses: [
      { name: '腐蚀气体·禁材', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const rad = 4 + Math.max(0, ring - 2) * 0.5',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "体质").ok) {',
          '    status(t, "腐蚀", 5)',
          '    status(t, "腐蚀气体·禁材", 3)',
          '  }',
          '}',
          'hint("腐蚀气体：自身周围 " + rad + "m 内所有敌方（请选中）；失败获得 5 层腐蚀且 3 回合内不能使用带 M 成分的招式/法术。")'
        ].join('\n')
      }
    ]
  },

  // 臂贝武器
  {
    schema: IR_SCHEMA,
    id: 'official.bi-bei-wu-qi',
    name: '臂贝武器',
    description:
      '1 环 90→140 毒物理钝击/特殊穿刺：力量施法为触及近战钝击，智力/感知/魅力施法为 4m（3 环 12m）远程特殊穿刺（受受威胁影响）；2 环体质豁免失败 2 层中毒；3 环远程未受威胁命中施加「毒性渗透」2 回合（近战打该目标优势且触发后移除，6 环不移除）；4 环可用攻击动作；5 环近战命中渗透目标后无借机移动 3m。',
    meta: { ring: 1, power: 90, elemType: '毒', psType: '物理', costPP: 30 },
    params: [
      { key: '施法属性', label: '施法关键属性：力量（近战钝击）或 智力/感知/魅力（远程特殊穿刺）', type: 'string', default: '力量' },
      { key: '未受威胁', label: '3 环远程形态：攻击时未受威胁（触发毒性渗透）', type: 'bool', default: false },
      { key: '毒性渗透', label: '3 环近战形态：目标处于毒性渗透状态（攻击优势）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '毒性渗透', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 100, 110, 120, 130, 140][ring] ?? 90',
          'const melee = String(施法属性 || "力量") === "力量"',
          'for (const t of targets) {',
          '  const opts = { type: "毒", aspect: melee ? "钝击" : "穿刺", upcastBonus: false }',
          '  if (!melee) opts.attack = "特攻"',
          '  if (melee && ring >= 3 && 毒性渗透) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "体质").ok) status(t, "中毒", 2)',
          '  }',
          '  if (ring >= 3 && !melee && !未受威胁) status(t, "毒性渗透", 2)',
          '  if (ring >= 3 && melee && 毒性渗透 && ring < 6) removeStatus(t, "毒性渗透")',
          '}',
          'if (ring >= 4) hint("臂贝武器：4 环起可使用 1 个攻击动作施放。")',
          'if (ring >= 5) hint("臂贝武器（5 环）：近战攻击带毒性渗透目标后可免费无借机移动 3m，且下一次远程攻击不受受威胁影响。")'
        ].join('\n')
      }
    ]
  },

  // 臂锤
  {
    schema: IR_SCHEMA,
    id: 'official.bi-chui',
    name: '臂锤',
    description:
      '3 环 180→230 格斗物理钝击（触及）：使用后自身移动力 -2m 持续 5 回合（4 环 3 回合，6 环 -1m 3 回合，可叠加并刷新）；5 环敏捷豁免失败可选击退 6m / 倒地 / 再体质失败昏迷 1 回合。',
    meta: { ring: 3, power: 180, elemType: '格斗', psType: '物理', costPP: 90 },
    params: [
      { key: '五环效果', label: '5 环：敏捷豁免失败后选择「击退」/「倒地」/「昏迷」', type: 'string', default: '击退' }
    ],
    vars: [],
    statuses: [
      { name: '臂锤·沉重2', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 },
      { name: '臂锤·沉重1', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -1 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 180, 200, 220, 230][ring] ?? 180',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "格斗", aspect: "钝击", upcastBonus: false })',
          '  if (r.hit && ring >= 5) {',
          '    if (!save(t, "敏捷").ok) {',
          '      const eff = String(五环效果 || "击退")',
          '      if (eff === "倒地") status(t, "倒地", 1)',
          '      else if (eff === "昏迷") { if (!t.hasStatus("昏迷") && !save(t, "体质").ok) status(t, "昏迷", 1) }',
          '      else push(t, 6)',
          '    }',
          '  }',
          '}',
          'const stName = ring >= 6 ? "臂锤·沉重1" : "臂锤·沉重2"',
          'status(caster, stName, ring >= 6 ? 3 : ring >= 4 ? 3 : 5)',
          'hint("臂锤：自身移动力下降（" + stName + "，可叠加并刷新持续时间）。")'
        ].join('\n')
      }
    ]
  },

  // 致命针刺
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-ming-zhen-ci',
    name: '致命针刺',
    description:
      '1 环 65→130 虫物理穿刺（触及）：将目标 HP 降至 0 后获得物攻 +45（3 环 +55、5 环 +70，每短休 1 次）；4 环体质失败 5 层流血（上限 10）；6 环按目标流血每层暴击阈值 -1（最多 -5），≥6 层流血攻击优势。',
    meta: { ring: 1, power: 65, elemType: '虫', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 115, 125, 130][ring] ?? 65',
          'for (const t of targets) {',
          '  const bleed = t.status("流血")',
          '  const opts = { type: "虫", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 6 && bleed > 0) { opts.critThreshold = 20 - Math.min(5, bleed) }',
          '  if (ring >= 6 && bleed >= 6) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 4) {',
          '    if (!save(t, "体质").ok) {',
          '      const cur = t.status("流血")',
          '      const add = cur >= 10 ? 0 : Math.min(10 - cur, 5)',
          '      if (add > 0) status(t, "流血", add)',
          '    }',
          '  }',
          '  if (t.hp <= 0) {',
          '    const up = ring >= 5 ? 70 : ring >= 3 ? 55 : 45',
          '    attrMod(caster, "物攻", up)',
          '    hint("致命针刺：将目标 HP 降至 0 → 获得物攻 +" + up + "（每短休仅触发一次，请手动记录）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 芳香治疗
  {
    schema: IR_SCHEMA,
    id: 'official.fang-xiang-zhi-liao',
    name: '芳香治疗',
    description:
      '3 环 专注至多 1 分钟：以自身为中心半径 3m（6 环 6m）芳香场地随你移动；进入/开始回合的生物可自行驱散负面累积状态最多共 10 层（每升 1 环 +1 层；4 环可将严重持续状态转为 10 层累积；5 环高等复原范围）。',
    meta: { ring: 3, power: 130, elemType: '草', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const rad = ring >= 6 ? 6 : 3',
          'const layers = 10 + Math.max(0, ring - 3)',
          'concentrate(caster)',
          'zone.create({ name: "芳香治疗", radius: rad, center: caster, rounds: 10, maxPerOwner: 1 })',
          'hint("芳香治疗：以你为中心半径 " + rad + "m 香气场地（跟随移动，持续至多 1 分钟）；进入或开始回合的生物可驱散自身" + (ring >= 5 ? "高等复原" : "次级复原") + "范围内负面累积状态最多共 " + layers + " 层（先于状态结算）。" + (ring >= 4 ? "4 环：可将严重持续状态转为 10 层对应累积状态。" : "") + (ring >= 6 ? "6 环：专注豁免优势。" : ""))'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  zone.remove("芳香治疗", { caster: caster.code })',
          '  hint("芳香治疗专注结束：香气消散。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 芳香薄雾
  {
    schema: IR_SCHEMA,
    id: 'official.fang-xiang-bo-wu',
    name: '芳香薄雾',
    description:
      '1 环（每短休 1 次）1 动作（3m）：目标特防 +25，5 回合内魅力豁免优势；剧情：目标 1 分钟内所有魅力技术检定优势。',
    meta: { ring: 1, power: 0, elemType: '妖精', costPP: 30, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    statuses: [
      { name: '芳香薄雾', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 魅力: 1 } }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  attrMod(t, "特防", 25)',
          '  status(t, "芳香薄雾", 5)',
          '}',
          'hint("芳香薄雾：目标特防 +25，5 回合内魅力豁免优势；剧情：1 分钟内所有魅力技术检定优势。")'
        ].join('\n')
      }
    ]
  },

  // 英勇祝福
  {
    schema: IR_SCHEMA,
    id: 'official.ying-yong-zhu-fu',
    name: '英勇祝福',
    description:
      '1 环（每短休 1 次，2 环 2 次、5 环 3 次）6m（6 环 12m）：目标物攻 +35（3 环 +45、6 环 +70）；4 环目标本场战斗下一次攻击优势。',
    meta: { ring: 1, power: 0, elemType: '光耀', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const up = ring >= 6 ? 70 : ring >= 3 ? 45 : 35',
          'for (const t of targets) {',
          '  attrMod(t, "物攻", up)',
          '  if (ring >= 4) nextAttackMod(t, { adv: 1, uses: 1 })',
          '}',
          'hint("英勇祝福：目标物攻 +" + up + "；距离 " + (ring >= 6 ? 12 : 6) + "m。" + (ring >= 4 ? "4 环：本场战斗下一次攻击获得优势。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 苹果酸
  {
    schema: IR_SCHEMA,
    id: 'official.ping-guo-suan',
    name: '苹果酸',
    description:
      '1 环 70→140 酸特殊（12m 受威胁）：魅力豁免失败特防 -20；2 环起体质豁免失败获得 2/3+3/4+4/5+5 层溶解/腐蚀；3 环可用攻击动作；6 环可选 3m 范围（伤害修正 -2）。',
    meta: { ring: 1, power: 70, elemType: '酸', psType: '特殊', costPP: 30 },
    params: [
      { key: '六环范围', label: '6 环：对目标点周围 3m 所有目标生效（伤害修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const aoe = ring >= 6 && 六环范围',
          'const mod = aoe ? -2 : 0',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "酸", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (!save(t, "魅力").ok) attrMod(t, "特防", -20)',
          '  if (ring >= 2) {',
          '    if (!save(t, "体质").ok) {',
          '      if (ring >= 6) { status(t, "溶解", 5); status(t, "腐蚀", 5) }',
          '      else if (ring >= 5) { status(t, "溶解", 4); status(t, "腐蚀", 4) }',
          '      else if (ring >= 4) { status(t, "溶解", 3); status(t, "腐蚀", 3) }',
          '      else status(t, "溶解", 2)',
          '    }',
          '  }',
          '}',
          'if (ring >= 3) hint("苹果酸：3 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 茶会
  {
    schema: IR_SCHEMA,
    id: 'official.cha-hui',
    name: '茶会',
    description:
      '5 环（每长休 1 次，仪式）10 分钟 + 每回合 1 动作：创造最多 11 人享用的茶会，30 分钟后消失且增益生效：高等复原术与次级复原术效果、一次短休收益、120 威力护盾（任意属性一致，魅力，掷骰至少 10）。',
    meta: { ring: 5, power: 120, elemType: '一般', costPP: 150, maxCharge: 1, chargeAt: '每长休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  shield(t, 120, { power: true, type: "一般", mod: "魅力" })',
          '}',
          'shield(caster, 120, { power: true, type: "一般", mod: "魅力" })',
          'hint("茶会：需 30 分钟享用（每长休 1 次，仪式）；结束后所有享用者（最多 11 人）各获得高等复原术与次级复原术效果、一次短休收益、120 威力护盾（任意属性一致，魅力，掷骰至少 10）。护盾已施加，其余增益请手动处理。")'
        ].join('\n')
      }
    ]
  },

  // 草笛
  {
    schema: IR_SCHEMA,
    id: 'official.cao-di',
    name: '草笛',
    description:
      '1 环 1 动作：自身周围 3m（3 环 4m、5 环 6m）能听见的目标感知豁免（优势）失败睡眠 1 分钟（4 环 1 小时、6 环至下次长休），成功 5 层瞌睡；睡眠者每回合开始可再感知豁免（无优势）；2 环可选友方自动成功，并可进行 DC=12+环位 施法属性检定成功使初始豁免 -1 劣势；4/6 环检定成功可驱散友方心智状态。',
    meta: { ring: 1, power: 0, elemType: '草', costPP: 30 },
    params: [
      { key: '检定成功', label: '施法属性检定（DC 12+环位）成功：目标初始豁免 -1 劣势，4/6 环可驱散友方状态', type: 'bool', default: false },
      { key: '友方自动成功', label: '2 环：范围内友方自动通过感知豁免', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const rad = ring >= 5 ? 6 : ring >= 3 ? 4 : 3',
          'const dis = 检定成功 ? 1 : 0',
          'for (const t of targets) {',
          '  if (ring >= 2 && 友方自动成功 && isAlly(caster, t)) continue',
          '  const adv = ring >= 6 ? 0 : 1',
          '  if (!save(t, "感知", { adv: adv, dis: dis }).ok) status(t, "睡眠", 10)',
          '  else status(t, "瞌睡", 5)',
          '}',
          'if (ring >= 4 && 检定成功) hint("草笛（4 环）：范围内友方可选择驱散困惑/瞌睡/畏缩/恍惚/迷离最多共 10 层。")',
          'if (ring >= 6 && 检定成功) hint("草笛（6 环）：友方还可选择驱散魅惑/恐慌/震慑/混乱之一。")',
          'hint("草笛：自身周围 " + rad + "m 内所有能听见的目标（请选中）；睡眠者每回合开始可再感知豁免醒来（无优势）。")'
        ].join('\n')
      }
    ]
  },

  // 萤火
  {
    schema: IR_SCHEMA,
    id: 'official.ying-huo',
    name: '萤火',
    description: '2 环（每短休 2 次）1 动作：自身特攻 +55。',
    meta: { ring: 2, power: 0, elemType: '虫', costPP: 60, maxCharge: 2, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'attrMod(caster, "特攻", 55)',
          'hint("萤火：自身特攻 +55。")'
        ].join('\n')
      }
    ]
  },

  // 落英缤纷
  {
    schema: IR_SCHEMA,
    id: 'official.luo-ying-bin-fen',
    name: '落英缤纷',
    description:
      '3 环 125→150 草物理钝击（自身周围 3m，5 环 5m）：敏捷豁免失败受伤、成功 -2；4 环可专注至多 1 分钟，区域跟随自身持续伤害（修正 -4，每目标每轮一次）；5 环可不伤友方并可附赠调整范围；6 环专注优势，圈外攻击圈内视为半身掩护，反应可升至四分之三掩护。',
    meta: { ring: 3, power: 125, elemType: '草', psType: '物理', costPP: 90 },
    params: [
      { key: '持续飞舞', label: '4 环：攻击后专注至多 1 分钟，飞花环绕自身持续伤害（修正 -4）', type: 'bool', default: false },
      { key: '不伤友方', label: '5 环：不对友方造成影响', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 125, 125, 140, 150][ring] ?? 125',
          'const rad = ring >= 5 ? 5 : 3',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 5 && 不伤友方 && isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "草", aspect: "钝击", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '}',
          'if (ring >= 4 && 持续飞舞) {',
          '  concentrate(caster)',
          '  zone.create({ name: "落英缤纷", radius: rad, center: caster, rounds: 10, maxPerOwner: 1 })',
          '  remind("落英缤纷", "专注至多 1 分钟：飞花跟随你半径 " + rad + "m；区域内开始回合/首次进入/你的回合进入受一次效应（修正 -4，每目标每轮限一次）。5 环可附赠调整范围至触及到 5m；6 环圈外攻击圈内视为半身掩护（反应升四分之三）。", { turns: 10, unit: "round" })',
          '}'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (caster.hasStatus("落英缤纷·专注") || true) {',
          '  if (zone.inZone(target, "落英缤纷") && target.code !== caster.code) {',
          '    if (!(ring >= 5 && 不伤友方 && isAlly(caster, target))) {',
          '      const p = [0, 0, 0, 125, 125, 140, 150][ring] ?? 125',
          '      const sv = save(target, "敏捷")',
          '      damage(target, p, { type: "草", aspect: "钝击", noAttackRoll: true, modifier: -4 + (sv.ok ? 0 : 0), upcastBonus: false })',
          '    }',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  zone.remove("落英缤纷", { caster: caster.code })',
          '  hint("落英缤纷专注结束：飞花消散。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 蒸汽爆炸
  {
    schema: IR_SCHEMA,
    id: 'official.zheng-qi-bao-zha',
    name: '蒸汽爆炸',
    description:
      '1 环 70→140 水特殊（12m 受威胁；2 环可选火属性）：体质豁免失败 2 层灼伤（5 环主目标 5 层、其他 3 层）；3 环主目标周围 1.5m 其他目标敏捷豁免失败受同效应（修正 -4，6 环 3m 修正 -2）；6 环伤害后附加灼伤前先令目标灼伤立即结算一次伤害（不扣层数）。',
    meta: { ring: 1, power: 70, elemType: '水', psType: '特殊', costPP: 30 },
    params: [
      { key: '火属性', label: '2 环：改为火属性伤害（属性一致也变为火）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const elem = ring >= 2 && 火属性 ? "火" : "水"',
          'const splashMod = ring >= 6 ? -2 : -4',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const isMain = i === 0',
          '  if (!isMain) {',
          '    if (ring < 3) continue',
          '    const sv = save(t, "敏捷")',
          '    if (!sv.ok) {',
          '      damage(t, p, { type: elem, noAttackRoll: true, modifier: splashMod, upcastBonus: false })',
          '      if (ring >= 6 && t.status("灼伤") > 0) tickStatus(t, "灼伤")',
          '      if (!save(t, "体质").ok) status(t, "灼伤", ring >= 5 ? 3 : 2)',
          '    }',
          '    continue',
          '  }',
          '  const r = damage(t, p, { type: elem, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 6 && t.status("灼伤") > 0) tickStatus(t, "灼伤")',
          '  if (!save(t, "体质").ok) status(t, "灼伤", ring >= 5 ? 5 : 2)',
          '}',
          'hint("蒸汽爆炸：主目标列表第一位，其余为 3 环起溅射目标（周围 " + (ring >= 6 ? 3 : 1.5) + "m，伤害修正 " + splashMod + "）。")'
        ].join('\n')
      }
    ]
  },

  // 蓄能焰袭
  {
    schema: IR_SCHEMA,
    id: 'official.xu-neng-yan-xi',
    name: '蓄能焰袭',
    description:
      '1 环 70→140 火物理钝击（3m 冲锋，4 环 6m 不受受威胁，不招致借机）：之后本回合获得 +2m 移动力（2 环 +4m，3 环攻击动作施放为 +2m）；5 环体质失败 3 层灼伤；6 环可选下回合开始获得移动力，并可耗 3m 移动力解除束缚/直接移动力下降状态，经过困难地形不受额外消耗。',
    meta: { ring: 1, power: 70, elemType: '火', psType: '物理', costPP: 30 },
    params: [
      { key: '延迟移动', label: '6 环：改为下回合开始获得移动力', type: 'bool', default: false },
      { key: '解除束缚', label: '6 环：额外花费 3m 移动力解除束缚/直接移动力下降状态之一', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'for (const t of targets) {',
          '  const opts = { type: "火", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 4) opts.ignoreMissPenalty = true',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && ring >= 5) {',
          '    if (!save(t, "体质").ok) status(t, "灼伤", 3)',
          '  }',
          '}',
          'if (ring >= 6 && 解除束缚) { resource(caster, "mov", -3); removeStatus(caster, "束缚"); hint("蓄能焰袭（6 环）：已消耗 3m 移动力解除束缚（其他直接移动力下降状态请手动移除）。") }',
          'const extra = ring >= 2 && ring !== 3 ? 4 : 2',
          'if (ring >= 6 && 延迟移动) hint("蓄能焰袭（6 环）：下回合开始获得额外 +" + extra + "m 移动力。")',
          'else resource(caster, "mov", extra)',
          'hint("蓄能焰袭：消耗等量移动力冲刺至目标（不招致借机）；本回合获得 +" + extra + "m 移动力；6 环经过困难地形不受额外消耗。")'
        ].join('\n')
      }
    ]
  },

  // 薄雾炸裂
  {
    schema: IR_SCHEMA,
    id: 'official.bo-wu-zha-lie',
    name: '薄雾炸裂',
    description:
      '2 环 120→195 妖精特殊：以自身为中心半径 3m（6 环 6m）所有目标（含自己，自己豁免自动失败且伤害不可免）：敏捷豁免成功 -2；3 环场地 ≥5 薄雾场地/起雾各 +1 修正（对自身也生效），其他失败目标 +3 迷离；4 环失败目标体质豁免失败昏迷 1 回合（其他目标优势，薄雾场地 ≥5 时无优势）；5 环产生 5/10 层薄雾场地与起雾 5/10 回合；6 环影响 30m 内薄雾场地上的目标。',
    meta: { ring: 2, power: 120, elemType: '妖精', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 120, 150, 165, 180, 195][ring] ?? 120',
          'const field = (Number(env.get("薄雾场地")) || 0) >= 5',
          'const fog = (Number(env.get("起雾")) || 0) >= 5',
          'const bonus = ring >= 3 ? (field ? 1 : 0) + (fog ? 1 : 0) : 0',
          'for (const t of targets) {',
          '  const isSelf = t.code === caster.code',
          '  const sv = isSelf ? { ok: false } : save(t, "敏捷")',
          '  damage(t, p, { type: "妖精", noAttackRoll: true, modifier: bonus + (sv.ok ? -2 : 0), upcastBonus: false })',
          '  if (!sv.ok) {',
          '    if (!isSelf && ring >= 3) status(t, "迷离", 3)',
          '    if (ring >= 4) {',
          '      const adv = isSelf ? 0 : field ? 0 : 1',
          '      if (!save(t, "体质", { adv: adv }).ok) status(t, "昏迷", 1)',
          '    }',
          '  }',
          '}',
          'if (ring >= 5) {',
          '  const layers = field ? 10 : 5',
          '  env.set("薄雾场地", layers)',
          '  env.set("起雾", layers)',
          '  remind("薄雾场地（" + layers + " 层）", "由薄雾炸裂产生，持续 " + layers + " 回合。", { turns: layers, unit: "round" })',
          '}',
          'hint("薄雾炸裂：以你为中心攻击范围内所有目标（含自己；请选中自己与范围内目标），自身豁免自动失败；场地加成 +" + bonus + "。")'
        ].join('\n')
      }
    ]
  },

  // 薄雾球
  {
    schema: IR_SCHEMA,
    id: 'official.bo-wu-qiu',
    name: '薄雾球',
    description:
      '3 环 110→140 超能力特殊（12m 受威胁）：感知豁免失败特攻 -20；4 环额外移动力 -2m 持续 1 分钟；5 环目标感知豁免劣势；6 环失败另 +3 层破防与「羽雾」2 回合（不能被队友选为招式目标）。',
    meta: { ring: 3, power: 110, elemType: '超能力', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    statuses: [
      { name: '薄雾球·迟滞', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 },
      { name: '羽雾', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 110, 120, 130, 140][ring] ?? 110',
          'for (const t of targets) {',
          '  const sv = save(t, "感知", { dis: ring >= 5 ? 1 : 0 })',
          '  const mod = sv.ok ? 0 : 0',
          '  const r = damage(t, p, { type: "超能力", upcastBonus: false })',
          '  if (r.hit && !sv.ok) {',
          '    attrMod(t, "特攻", -20)',
          '    if (ring >= 4) status(t, "薄雾球·迟滞", 10)',
          '    if (ring >= 6) {',
          '      status(t, "破防", 3)',
          '      status(t, "羽雾", 2)',
          '    }',
          '  }',
          '}',
          'if (ring >= 6) hint("薄雾球（6 环）：羽雾期间目标不能被其队友指定为招式目标（区域招式不受影响）。")'
        ].join('\n')
      }
    ]
  },

  // 虚空护甲
  {
    schema: IR_SCHEMA,
    id: 'official.xu-kong-hu-jia',
    name: '虚空护甲',
    description:
      '1 环 80→165 黯蚀护盾（12m）：持盾者受到一次完整攻击后，攻击者受到的所有治疗修正 -1 持续 2 回合（可叠 2 层；3 环 3 回合、4 环 4 层、6 环 -2/层；次级复原可移除）。',
    meta: { ring: 1, power: 80, elemType: '黯蚀', costPP: 30 },
    params: [],
    vars: [],
    statuses: [
      { name: '虚空护甲', accumulate: false, stack: 10, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 },
      { name: '虚空护甲·禁疗', accumulate: false, stack: 4, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 105, 130, 145, 155, 165][ring] ?? 80',
          'for (const t of targets) {',
          '  shield(t, p, { power: true, type: "黯蚀" })',
          '  status(t, "虚空护甲", 10)',
          '}',
          'hint("虚空护甲：给予 " + p + " 威力黯蚀护盾；持盾者受一次完整攻击后，攻击者获得「虚空护甲·禁疗」（治疗修正 " + (ring >= 6 ? "-2" : "-1") + "/层，持续 " + (ring >= 3 ? 3 : 2) + " 回合，可叠 " + (ring >= 4 ? 4 : 2) + " 层；次级复原可移除）。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (target.hasStatus("虚空护甲") && attacker && attacker.code !== target.code) {',
          '  status(attacker, "虚空护甲·禁疗", 1)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 虚空箭
  {
    schema: IR_SCHEMA,
    id: 'official.xu-kong-jian',
    name: '虚空箭',
    description:
      '1 环 70→140 黯蚀物理穿刺（12m 受威胁，远程武器普通攻击）：魅力豁免失败 2/3/5 层溶解；2 环另 +2 诅咒（5 环 +3，6 环诅咒/溶解各 5 层）；4 环目标同时有诅咒与溶解时攻击优势；6 环按两者总层数每 10 层暴击阈值 -1（最多 -4）。',
    meta: { ring: 1, power: 70, elemType: '黯蚀', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'for (const t of targets) {',
          '  const total = t.status("诅咒") + t.status("溶解")',
          '  const opts = { type: "黯蚀", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 4 && t.hasStatus("诅咒") && t.hasStatus("溶解")) opts.adv = 1',
          '  if (ring >= 6) opts.critThreshold = 20 - Math.min(4, Math.floor(total / 10))',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "魅力").ok) {',
          '    if (ring >= 6) { status(t, "溶解", 5); status(t, "诅咒", 5) }',
          '    else {',
          '      status(t, "溶解", ring >= 3 ? 3 : 2)',
          '      if (ring >= 2) status(t, "诅咒", ring >= 5 ? 3 : 2)',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  }
]
