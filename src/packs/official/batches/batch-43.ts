/**
 * 批次 43（20 招）：邪影猛击 / 邪毒锁链 / 酸性结晶 / 酸液喷射 / 酸液炸弹 / 酸液盾 / 酸液箭 /
 * 酸蚀打击 / 酸蚀拳 / 酸雨 / 重力 / 重磅冲撞 / 重踏 / 金属爆炸 / 金属音 / 钢铁祝福 /
 * 钻石风暴 / 铁头 / 铁幕 / 铁滚轮。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_43: MoveProgram[] = [
  // 邪影猛击
  {
    schema: IR_SCHEMA,
    id: 'official.xie-ying-meng-ji',
    name: '邪影猛击',
    description:
      '1 环 100→175（恶物理钝击，触及，1 动作）：视为近战普通攻击；2 环感知豁免失败 3 层恍惚（5 环 5 层）；3 环起可用攻击动作；4 环智力豁免失败特攻 -20；6 环力量豁免失败物攻 -20，且攻击恍惚目标时原始掷骰不低于其恍惚层数（至多 15）。',
    meta: { ring: 1, power: 100, elemType: '恶', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const opts = { type: "恶", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 6 && t.hasStatus("恍惚")) {',
          '    const n = Math.min(15, Number(t.status("恍惚")) || 0)',
          '    if (n > 0) opts.naturalFloor = n',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !save(t, "感知").ok) status(t, "恍惚", ring >= 5 ? 5 : 3)',
          '  if (ring >= 4 && !save(t, "智力").ok) attrMod(t, "特攻", -20)',
          '  if (ring >= 6 && !save(t, "力量").ok) attrMod(t, "物攻", -20)',
          '}',
          'hint("邪影猛击视为一次近战徒手/武器普通攻击" + (ring >= 3 ? "；3 环起可用攻击动作施放" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 邪毒锁链
  {
    schema: IR_SCHEMA,
    id: 'official.xie-du-suo-lian',
    name: '邪毒锁链',
    description:
      '2 环 85→130（毒物理挥砍，触及/4 环 3m，1 动作）：体质豁免失败 5 层中毒（5 环 10 层、成功也 5 层）；3 环起力量豁免失败视为远程擒抱，每回合开始未脱离则再受本招式伤害（穿刺）；6 环再附加 3 层迷离与 3 层困惑，剧毒目标每次受伤额外触发中毒/剧毒一次（不耗层数）。',
    meta: { ring: 2, power: 85, elemType: '毒', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 85, 100, 110, 120, 130][ring] ?? 85',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "毒", aspect: "挥砍", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  const okCon = save(t, "体质").ok',
          '  if (!okCon) status(t, "中毒", ring >= 5 ? 10 : 5)',
          '  else if (ring >= 5) status(t, "中毒", 5)',
          '  if (ring >= 6 && !okCon) {',
          '    status(t, "迷离", 3)',
          '    status(t, "困惑", 3)',
          '  }',
          '  if (ring >= 3 && !save(t, "力量").ok) {',
          '    grapple(t, caster)',
          '    hint("邪毒锁链 " + ring + " 环：" + t.name + " 力量豁免失败，被毒铁链捆绑（视为远程擒抱）；每回合开始若未脱离则再受本招式伤害（伤害性相改为穿刺）及效应。")',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：被本招式远程擒抱的目标若已处于剧毒状态，每次受本招式伤害时额外使其中毒与剧毒状态产生一次伤害且不消耗层数。")'
        ].join('\n')
      }
    ]
  },

  // 酸性结晶
  {
    schema: IR_SCHEMA,
    id: 'official.suan-xing-jie-jing',
    name: '酸性结晶',
    description:
      '1 环 70→140（酸物理穿刺，12m 受威胁，1 动作）：视为远程武器普通攻击；体质豁免失败 2 层溶解（3 环 3 层）与 2 层中毒（5 环 3 层、6 环各 5 层）；4 环同时有中毒与溶解时攻击优势；6 环按两者层数总和每 10 层暴击阈值 -1（至多 -4）。',
    meta: { ring: 1, power: 70, elemType: '酸', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'for (const t of targets) {',
          '  const opts = { type: "酸", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 4 && t.hasStatus("中毒") && t.hasStatus("溶解")) opts.adv = 1',
          '  if (ring >= 6) {',
          '    const sum = (Number(t.status("中毒")) || 0) + (Number(t.status("溶解")) || 0)',
          '    const ct = Math.min(4, Math.floor(sum / 10))',
          '    if (ct > 0) opts.critThreshold = 20 - ct',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "体质").ok) {',
          '    if (ring >= 6) {',
          '      status(t, "溶解", 5)',
          '      status(t, "中毒", 5)',
          '    } else {',
          '      status(t, "溶解", ring >= 3 ? 3 : 2)',
          '      if (ring >= 2) status(t, "中毒", ring >= 5 ? 3 : 2)',
          '    }',
          '  }',
          '}',
          'hint("酸性结晶视为一次远程武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 酸液喷射
  {
    schema: IR_SCHEMA,
    id: 'official.suan-ye-pen-she',
    name: '酸液喷射',
    description:
      '2 环 95→150（酸特殊，自身前方 1m×12m 线，1 动作）：敏捷豁免失败受伤并 2 层溶解（4 环 3 层），成功修正 -2 不附加；3 环起目标每 1 层溶解伤害修正 +0.1；5 环失败再体质豁免失败 +2 层溶解；6 环改为失败时溶解立即产生一次伤害（不耗层数）再 +2 层。',
    meta: { ring: 2, power: 95, elemType: '酸', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 95, 115, 120, 140, 150][ring] ?? 95',
          'hint("酸液喷射：自身前方 1m 宽 12m 长范围内的所有目标（受威胁）。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  let mod = sv.ok ? -2 : 0',
          '  if (ring >= 3) mod += 0.1 * (Number(t.status("溶解")) || 0)',
          '  damage(t, p, { type: "酸", modifier: mod, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, "溶解", ring >= 4 ? 3 : 2)',
          '    if (ring >= 5) {',
          '      if (ring >= 6) {',
          '        if (!save(t, "体质").ok) {',
          '          hint("酸液喷射 6 环：" + t.name + " 的溶解立即产生一次伤害（不减少层数），随后获得 2 层溶解。")',
          '          status(t, "溶解", 2)',
          '        }',
          '      } else if (!save(t, "体质").ok) {',
          '        status(t, "溶解", 2)',
          '      }',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 酸液炸弹
  {
    schema: IR_SCHEMA,
    id: 'official.suan-ye-zha-dan',
    name: '酸液炸弹',
    description:
      '1 环 80→140（酸特殊，12m 受威胁，1 动作）：2 环体质豁免失败 2 层腐蚀（4 环 3 层）；3 环起目标点 1.5m（6 环 3m）内其他目标敏捷豁免失败受同威力伤害但修正 -2（5 环 -1 且触发其他效果）；6 环起可用攻击动作。',
    meta: { ring: 1, power: 80, elemType: '酸', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'if (targets.length > 0) {',
          '  const main = targets[0]',
          '  damage(main, p, { type: "酸", upcastBonus: false })',
          '  if (ring >= 2 && !save(main, "体质").ok) status(main, "腐蚀", ring >= 4 ? 3 : 2)',
          '}',
          'if (ring >= 3 && targets.length > 1) {',
          '  const mod = ring >= 5 ? -1 : -2',
          '  hint("酸液炸弹：" + (ring >= 6 ? "目标点 3m" : "目标点 1.5m") + " 内其他目标（列表第 2 个起）。")',
          '  for (let i = 1; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    if (!save(t, "敏捷").ok) {',
          '      damage(t, p, { type: "酸", modifier: mod, upcastBonus: false })',
          '      if (ring >= 5 && !save(t, "体质").ok) status(t, "腐蚀", ring >= 4 ? 3 : 2)',
          '    }',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：可用攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 酸液盾
  {
    schema: IR_SCHEMA,
    id: 'official.suan-ye-dun',
    name: '酸液盾',
    description:
      '1 环（酸，12m，1 动作）：给予 80→165 威力护盾（2 环 105 / 3 环 130 / 4 环 145 / 5 环 155 / 6 环 165）；敌方在持有者触及内攻击时每个攻击掷骰受你本招式同威力酸物理穿刺伤害（修正 -4）；2 环可选你触及内一名敌方；3 环可附赠施放（修正 -2）；4 环飞溅范围 +1.5m；5 环可附赠无 PP 引爆护盾并移除（修正 +1）；6 环飞溅全体并附加 1 层溶解。',
    meta: { ring: 1, power: 80, elemType: '酸', psType: '物理', costPP: 30 },
    params: [
      { key: '附赠施放', label: '3 环：改用 1 附赠动作施放本招式（修正 -2）', type: 'bool', default: false },
      { key: '爆裂', label: '5 环：以 1 附赠动作引爆 12m 内一名持有你酸液盾的友方护盾（不耗 PP，立即飞溅并移除护盾）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 105, 130, 145, 155, 165][ring] ?? 80',
          'if (ring >= 5 && 爆裂) {',
          '  hint("酸液盾（5 环爆裂）：引爆 12m 内一名持有你酸液盾的友方护盾（不耗 PP），立即产生一次酸液飞溅（修正 +1），随后该护盾移除。")',
          '} else {',
          '  const mod = ring >= 3 && 附赠施放 ? -2 : 0',
          '  for (const t of targets) {',
          '    shield(t, p + mod, true)',
          '    hint("酸液盾：" + t.name + " 获得 " + (p + mod) + " 威力护盾；当其他敌方在其触及范围" + (ring >= 4 ? " +1.5m" : "") + "内攻击时，每个攻击掷骰都受来自你的 " + p + " 威力酸物理穿刺伤害（修正 -4" + (ring >= 2 ? "；可选择你触及内一名敌方为目标" : "") + (ring >= 6 ? "；6 环飞溅范围内全部敌方并附加 1 层溶解" : "") + "）。")',
          '  }',
          '  if (ring >= 3) hint("3 环：可用 1 附赠动作施放本招式（此时数值修正 -2）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 酸液箭
  {
    schema: IR_SCHEMA,
    id: 'official.suan-ye-jian',
    name: '酸液箭',
    description:
      '1 环 80→140（酸物理穿刺，12m 受威胁，1 动作）：视为远程武器普通攻击；2 环体质豁免失败 2 层腐蚀；3 环起可用攻击动作；4 环再体质豁免失败 2 层溶解；5 环攻击前同时有腐蚀与溶解则额外叠加物防 -10；6 环命中后可飞溅 1.5m 内其他目标（修正 -4）。',
    meta: { ring: 1, power: 80, elemType: '酸', psType: '物理', costPP: 30 },
    params: [
      { key: '飞溅', label: '6 环：命中后对 1.5m 内除主目标外所有目标飞溅（列表其余目标，修正 -4）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'if (targets.length > 0) {',
          '  const main = targets[0]',
          '  const pre = main.hasStatus("腐蚀") && main.hasStatus("溶解")',
          '  const r = damage(main, p, { type: "酸", aspect: "穿刺", upcastBonus: false })',
          '  if (r.hit) {',
          '    if (ring >= 2 && !save(main, "体质").ok) status(main, "腐蚀", 2)',
          '    if (ring >= 4 && !save(main, "体质").ok) status(main, "溶解", 2)',
          '    if (ring >= 5 && pre) attrMod(main, "物防", -10)',
          '  }',
          '}',
          'if (ring >= 6 && 飞溅 && targets.length > 1) {',
          '  hint("酸液箭 6 环：飞溅 1.5m 内除主目标外所有目标（修正 -4）。")',
          '  for (let i = 1; i < targets.length; i++) {',
          '    damage(targets[i], p, { type: "酸", aspect: "穿刺", modifier: -4, upcastBonus: false })',
          '  }',
          '}',
          'hint("酸液箭视为一次远程武器普通攻击" + (ring >= 3 ? "；3 环起可用攻击动作施放" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 酸蚀打击
  {
    schema: IR_SCHEMA,
    id: 'official.suan-shi-da-ji',
    name: '酸蚀打击',
    description:
      '1 环 100→175（酸物理钝击，触及，1 动作）：视为近战普通攻击；2 环体质豁免失败 3 层腐蚀（5 环 5 层）；3 环起可用攻击动作；4 环再体质豁免失败 3 层溶解；6 环再额外体质豁免失败物防 -20 且 2 回合内体质豁免劣势。',
    meta: { ring: 1, power: 100, elemType: '酸', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "酸", aspect: "钝击", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !save(t, "体质").ok) status(t, "腐蚀", ring >= 5 ? 5 : 3)',
          '  if (ring >= 4 && !save(t, "体质").ok) status(t, "溶解", 3)',
          '  if (ring >= 6 && !save(t, "体质").ok) {',
          '    attrMod(t, "物防", -20)',
          '    hint("酸蚀打击 6 环：" + t.name + " 物防 -20，且 2 回合内所有体质豁免具有劣势（请手动处理）。")',
          '  }',
          '}',
          'hint("酸蚀打击视为一次近战徒手/武器普通攻击" + (ring >= 3 ? "；3 环起可用攻击动作施放" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 酸蚀拳
  {
    schema: IR_SCHEMA,
    id: 'official.suan-shi-quan',
    name: '酸蚀拳',
    description:
      '1 环 85→175（酸物理钝击，触及，1 动作）：徒手近战普通攻击；体质豁免失败 2 层溶解（2 环 3 层、5 环 5 层）；3 环暴击阈值 -1；4 环目标每 5 层溶解原始掷骰 +1（6 环每 3 层 +1，至多 20）。',
    meta: { ring: 1, power: 85, elemType: '酸', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const dis = Number(t.status("溶解")) || 0',
          '  const opts = { type: "酸", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 3) opts.critThreshold = 19',
          '  if (ring >= 4) opts.naturalBonus = Math.floor(dis / (ring >= 6 ? 3 : 5))',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "体质").ok) status(t, "溶解", ring >= 5 ? 5 : ring >= 2 ? 3 : 2)',
          '}',
          'hint("酸蚀拳视为一次徒手近战普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 酸雨
  {
    schema: IR_SCHEMA,
    id: 'official.suan-yu',
    name: '酸雨',
    description:
      '3 环（酸，6m，1 动作，每短休 1 次；5 环 2 次）：指定地点周围 3m（4 环 4m）内敌方目标敏捷豁免失败物防 -35（6 环 -55，且豁免劣势），成功仍 -15（6 环 -25）。',
    meta: { ring: 3, power: 0, elemType: '酸', psType: '特殊', costPP: 90, maxCharge: 1, maxChargeByRing: { 5: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const drop = ring >= 6 ? 55 : 35',
          'const okDrop = ring >= 6 ? 25 : 15',
          'hint("酸雨：指定地点周围 " + (ring >= 4 ? "4" : "3") + "m 内所有敌方目标。")',
          'for (const t of targets) {',
          '  const svOpts = {}',
          '  if (ring >= 6) svOpts.dis = 1',
          '  const sv = save(t, "敏捷", svOpts)',
          '  attrMod(t, "物防", sv.ok ? -okDrop : -drop)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 重力
  {
    schema: IR_SCHEMA,
    id: 'official.zhong-li',
    name: '重力',
    description:
      '3 环（超能力，自身，1 动作，专注至多 1 分钟，每短休 1 次）：30m 内生成「重力场」（普通场地），重力加速度 2g（跳跃/负重减半、高坠伤害翻倍、实体飞行物射程减半、飞行地面抗性消失、近地生物落地不可飞空）；可用 1 动作强化 3m 区域（移动消耗 +1 倍、力量豁免失败束缚 1 回合）；可选固定或跟随。',
    meta: { ring: 3, power: 0, elemType: '超能力', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [
      { key: '跟随移动', label: '重力场改为跟随你移动（不勾选则固定在施放地点）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'const centerPt = { x: caster.x, y: caster.y }',
          'zone.create({ name: "重力场", radius: 30, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'hint("重力场（半径 30m，" + (跟随移动 ? "跟随你移动" : "固定在施放地点") + "）：重力加速度 2g——跳跃与负重减半、高坠伤害翻倍、实体飞行物射程减半、飞行/飘浮带来的地面抗性消失，近地生物落地且无法飞向空中；释放当回合可不耗动作使用一次 3m 区域强化（目标下回合移动力消耗 +1 倍，力量豁免失败束缚 1 回合）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) hint("重力专注结束：请手动移除「重力场」区域。")'
        ].join('\n')
      }
    ]
  },

  // 重磅冲撞
  {
    schema: IR_SCHEMA,
    id: 'official.zhong-bang-chong-zhuang',
    name: '重磅冲撞',
    description:
      '1 环 75→130（钢物理钝击，触及，1 动作）：体重 ≥ 目标 2 倍（3 环 1.5 倍）伤害修正 +1；2 环体型大 ≥1 级且体重 ≥ 目标则攻击优势并体质豁免失败 2 层共振（5 环 3 层）；4 环即使不满足条件也需豁免，满足条件再倒地；6 环距离 6m、不受受威胁影响、可冲锋并伤害路径目标（修正 -2）。',
    meta: { ring: 1, power: 75, elemType: '钢', psType: '物理', costPP: 30 },
    params: [
      { key: '体重倍数', label: '你的体重 ÷ 目标体重（如 2 表示体重为目标 2 倍）', type: 'number', default: 1 },
      { key: '体型差', label: '你的体型比目标大几级（如 1 表示大 1 级）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 90, 100, 115, 125, 130][ring] ?? 75',
          'const w = Number(体重倍数) || 1',
          'const sz = Number(体型差) || 0',
          'const heavy1 = ring >= 3 ? w >= 1.5 : w >= 2',
          'const big = sz >= 1 && w >= 1',
          'for (const t of targets) {',
          '  const opts = { type: "钢", aspect: "钝击", upcastBonus: false }',
          '  if (heavy1) opts.modifier = 1',
          '  if (ring >= 2 && big) opts.adv = 1',
          '  damage(t, p, opts)',
          '  if (ring >= 2 && (ring >= 4 || big)) {',
          '    if (!save(t, "体质").ok) {',
          '      status(t, "共振", ring >= 5 ? 3 : 2)',
          '      if (ring >= 4 && big) status(t, "倒地", 1)',
          '    }',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：施法距离 6m、不受受威胁影响；可消耗等量移动力直线冲至目标旁（不招致借机），路径上宽度等于你体型的目标敏捷豁免失败受同威力伤害（修正 -2，不触发其余效果）。")'
        ].join('\n')
      }
    ]
  },

  // 重踏
  {
    schema: IR_SCHEMA,
    id: 'official.zhong-ta',
    name: '重踏',
    description:
      '2 环 105→130（地面物理钝击，自身周围 3m 站在地面上的目标，1 动作）：敏捷豁免失败受伤并倒地，成功修正 -2；3 环友方自动通过，敌方成功也获「踉跄」2 回合；青草场地目标修正 -2 且不倒；近地飞行自动成功、高空飞行不受影响。',
    meta: { ring: 2, power: 105, elemType: '地面', psType: '物理', costPP: 60 },
    params: [
      { key: '友方自动成功', label: '3 环：友方目标自动通过本招式敏捷豁免', type: 'bool', default: false },
      { key: '青草场地', label: '目标处于青草场地上（伤害修正 -2 且不会倒地）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '踉跄', accumulate: false, stack: 2, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, abilitySaveMdf: { 敏捷: -1 } }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 3 ? 130 : 105',
          'hint("重踏：自身周围 3m 内站在地面上的所有目标；近地飞行生物敏捷豁免自动成功，高空飞行不受影响。")',
          'for (const t of targets) {',
          '  const friendly = t.code === caster.code || isAlly(caster, t)',
          '  let ok = save(t, "敏捷").ok',
          '  if (ring >= 3 && 友方自动成功 && friendly) ok = true',
          '  const mod = (ok ? -2 : 0) + (青草场地 ? -2 : 0)',
          '  damage(t, p, { type: "地面", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (!ok) {',
          '    if (!青草场地) status(t, "倒地", 1)',
          '  } else if (ring >= 3 && !friendly) {',
          '    status(t, "踉跄", 2)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 金属爆炸
  {
    schema: IR_SCHEMA,
    id: 'official.jin-shu-bao-zha',
    name: '金属爆炸',
    description:
      '2 环（钢物理钝击，自身，1 反应，4 环 110 威力）：被敌方攻击命中后，对自身触及范围内所有目标结算 80 威力（敏捷豁免成功修正 -2）；4 环可以攻击者位置为中心 1.5m 范围。',
    meta: { ring: 2, power: 80, elemType: '钢', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "reaction", -1)',
          'const p = ring >= 4 ? 110 : 80',
          'hint("金属爆炸：1 反应（被敌方攻击命中后）；" + (ring >= 4 ? "以攻击者位置为中心 1.5m 内所有目标（修正 -2）。" : "自身触及范围内所有目标。"))',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "钢", aspect: "钝击", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 金属音
  {
    schema: IR_SCHEMA,
    id: 'official.jin-shu-yin',
    name: '金属音',
    description:
      '1 环（钢，自身，1 动作，每短休 1 次；2 环 2 次、4 环 3 次）：自身周围 3m（3 环 6m 且不伤友方）内能听见声音的目标感知豁免（劣势）失败特防 -35（3 环 -45、5 环 -55）；6 环失败直接打断专注并失能 1 回合，且直到下下回合开始无法专注。',
    meta: { ring: 1, power: 0, elemType: '钢', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const drop = ring >= 5 ? 55 : ring >= 3 ? 45 : 35',
          'const rad = ring >= 3 ? 6 : 3',
          'hint("金属音：自身周围 " + rad + "m 内能听见声音的所有目标（感知豁免劣势）；3 环起不再影响友方。")',
          'for (const t of targets) {',
          '  if (ring >= 3 && (t.code === caster.code || isAlly(caster, t))) continue',
          '  if (!save(t, "感知", { dis: 1 }).ok) {',
          '    attrMod(t, "特防", -drop)',
          '    if (ring >= 6) {',
          '      status(t, "失能", 1)',
          '      hint("金属音 6 环：" + t.name + " 的专注被打断（请手动处理），且直到其下下回合开始无法进行专注。")',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 钢铁祝福
  {
    schema: IR_SCHEMA,
    id: 'official.gang-tie-zhu-fu',
    name: '钢铁祝福',
    description:
      '1 环（钢，6m，1 动作，每短休 1 次；2 环 2 次、5 环 3 次）：目标物防 +35（3 环 +45、6 环 +70）；4 环起目标本场战斗下一次受到攻击具有劣势；6 环距离 12m。',
    meta: { ring: 1, power: 0, elemType: '钢', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const up = ring >= 6 ? 70 : ring >= 3 ? 45 : 35',
          'for (const t of targets) {',
          '  attrMod(t, "物防", up)',
          '  if (ring >= 4) nextAttackMod(t, { dis: 1, uses: 1 })',
          '  hint("钢铁祝福：" + t.name + " 物防 +" + up + (ring >= 4 ? "；本场战斗其受到的下一次攻击具有劣势（已注入下一次攻击修正）。" : "。"))',
          '}',
          'if (ring >= 6) hint("6 环：施法距离改为 12m。")'
        ].join('\n')
      }
    ]
  },

  // 钻石风暴
  {
    schema: IR_SCHEMA,
    id: 'official.zuan-shi-feng-bao',
    name: '钻石风暴',
    description:
      '1 环 70→150（岩石物理，前方 6m 锥形，4 环 12m，1 动作）：敏捷豁免失败受伤、成功修正 -2；力量检定（DC 12+环位，每短休 1 次，4 环 2 次，失败不耗）成功自身物防 +35（5 环友方也 +20）；2 环可选穿刺性相与不伤友方；3 环给予自身与范围内友方同威力护盾（岩石，魅力，修正 -4）；6 环钝击失败昏迷 1 回合，穿刺失败 5 层流血（上限 10）。',
    meta: { ring: 1, power: 70, elemType: '岩石', psType: '物理', costPP: 30 },
    params: [
      { key: '性相', label: '2 环起可选穿刺性相（6 环可逐个目标自行选择，请分次结算）', type: 'string', default: '钝击' },
      { key: '不伤友方', label: '2 环起：不对范围内友方目标产生任何影响', type: 'bool', default: false },
      { key: '力量检定', label: '使用后是否进行 DC 12+环位 的力量检定（成功自身物防 +35；每短休 1 次、4 环 2 次，失败不耗）', type: 'bool', default: true }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 115, 125, 140, 150][ring] ?? 70',
          'const pierce = ring >= 2 && 性相 === "穿刺"',
          'const asp = pierce ? "穿刺" : "钝击"',
          'const range = ring >= 4 ? 12 : 6',
          'hint("钻石风暴：前方 " + range + "m 锥形范围内所有目标；" + (pierce ? "穿刺性相" : "钝击性相") + "。")',
          'for (const t of targets) {',
          '  const friendly = t.code === caster.code || isAlly(caster, t)',
          '  if (ring >= 2 && 不伤友方 && friendly && t.code !== caster.code) continue',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "岩石", aspect: asp, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok && ring >= 6 && r.hit) {',
          '    if (pierce) status(t, "流血", 5)',
          '    else if (!t.hasStatus("昏迷")) status(t, "昏迷", 1)',
          '  }',
          '}',
          'if (ring >= 3) {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || isAlly(caster, t)) shield(t, p, { power: true, type: "岩石", mod: "魅力", modifier: -4 })',
          '  }',
          '  hint("钻石风暴 " + ring + " 环：自身与范围内友方获得 " + p + " 威力护盾（岩石，魅力，修正 -4）。")',
          '}',
          'if (力量检定) {',
          '  const ck = check(caster, "力量", { dc: 12 + ring })',
          '  if (ck.ok) {',
          '    attrMod(caster, "物防", 35)',
          '    if (ring >= 5) {',
          '      for (const t of targets) {',
          '        if (t.code !== caster.code && isAlly(caster, t)) attrMod(t, "物防", 20)',
          '      }',
          '    }',
          '    hint("钻石风暴：力量检定成功（" + ck.total + "）→ 自身物防 +35" + (ring >= 5 ? "，范围内友方物防 +20" : "") + "（每短休至多触发 " + (ring >= 4 ? "2" : "1") + " 次，失败不消耗）。")',
          '  } else {',
          '    hint("钻石风暴：力量检定失败（" + ck.total + " / DC " + (12 + ring) + "），不获得物防提升且不消耗次数。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 铁头
  {
    schema: IR_SCHEMA,
    id: 'official.tie-tou',
    name: '铁头',
    description:
      '1 环 85→175（钢物理钝击，触及，1 动作）：体质豁免失败 2 层共振（5 环 5 层）；2 环每短休一次伤害后可自身物防 +20；3 环攻击后自身获同威力护盾（钢，体质，修正 -4），持盾视为物防 +25（6 环 +35）；6 环共振目标立即进行转震荡体质豁免（DC=层数+15）。',
    meta: { ring: 1, power: 85, elemType: '钢', psType: '物理', costPP: 30 },
    params: [
      { key: '防御提升', label: '2 环起：每短休 1 次，造成伤害后自身物防 +20', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 115, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "钢", aspect: "钝击", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (!save(t, "体质").ok) {',
          '    status(t, "共振", ring >= 5 ? 5 : 2)',
          '    if (ring >= 6) {',
          '      const n = Number(t.status("共振")) || 0',
          '      if (!save(t, "体质", { dc: n + 15 }).ok) hint("铁头 6 环：" + t.name + " 共振转震荡豁免失败 → 转为震荡（共振不足 20 层时全部共振层数消失，请手动处理）。")',
          '    }',
          '  }',
          '}',
          'if (ring >= 2 && 防御提升) attrMod(caster, "物防", 20)',
          'if (ring >= 3) {',
          '  shield(caster, p, { power: true, type: "钢", mod: "体质", modifier: -4 })',
          '  hint("铁头 " + ring + " 环：自身获得 " + p + " 威力护盾（钢，体质，修正 -4）；持此护盾时视为物防 +" + (ring >= 6 ? "35" : ring >= 4 ? "25" : "0") + "（请手动处理）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 铁幕
  {
    schema: IR_SCHEMA,
    id: 'official.tie-mu',
    name: '铁幕',
    description:
      '3 环 100→130（钢，3m，1 动作）：给予目标点周围 2m 内所有友方（含自己）护盾，并对范围内不具有钢属性的敌方造成同威力钢物理钝击（修正 -2）；4 环可专注 10 回合（每回合开始重复结算，附赠调整位置）；5 环受击修正 -2 至下回合开始；6 环可只对一名友方使用（护盾 +2，且回避 +30 1 回合）。',
    meta: { ring: 3, power: 100, elemType: '钢', psType: '物理', costPP: 90 },
    params: [
      { key: '保持专注', label: '4 环：使用后对本招式保持专注至多 10 回合（持续产生能量场）', type: 'bool', default: false },
      { key: '仅单一友方', label: '6 环：仅对一名除你之外的友方使用（护盾修正 +2，且其回避 +30 1 回合）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 100, 110, 120, 130][ring] ?? 100',
          'if (ring >= 6 && 仅单一友方) {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code) continue',
          '    shield(t, p + 2, { power: true, type: "钢", mod: "体质" })',
          '    hint("铁幕 6 环：" + t.name + " 获得 " + (p + 2) + " 威力护盾（钢，体质）；只要距你不远于最大施法距离，其回避 +30 持续 1 回合（以上目标当前位置为中心）。")',
          '  }',
          '  concentrate(caster)',
          '} else {',
          '  hint("铁幕：目标点周围 2m 内所有友方（含自己）获得 " + p + " 威力护盾（钢，体质）；范围内不具有钢属性的敌方受 " + p + " 威力钢物理钝击（修正 -2）。")',
          '  for (const t of targets) {',
          '    const ally = t.code === caster.code || isAlly(caster, t)',
          '    if (ally) shield(t, p, { power: true, type: "钢", mod: "体质" })',
          '    else if ((t.types || []).indexOf("钢") < 0) damage(t, p, { type: "钢", aspect: "钝击", modifier: -2, upcastBonus: false })',
          '  }',
          '  if (ring >= 4 && 保持专注) {',
          '    concentrate(caster)',
          '    hint("铁幕 4 环专注：至多 10 回合，每回合开始范围内友方获护盾、敌方受伤害（请手动重复结算）；期间无法再通过本招式给自己护盾；离中心超过最大施法距离（3m，6 环 6m）专注立刻中断；可用 1 附赠动作调整能量场位置；同时只能存在 1 个能量场。")',
          '  }',
          '}',
          'if (ring >= 5) hint("5 环：目标获得护盾后受到的下次攻击伤害修正 -2，持续 1 回合（专注期间持续至目标下回合开始，专注中断立即解除）。")'
        ].join('\n')
      }
    ]
  },

  // 铁滚轮
  {
    schema: IR_SCHEMA,
    id: 'official.tie-gun-lun',
    name: '铁滚轮',
    description:
      '3 环 90→120（钢物理钝击，3m，5 环 6m/场地 12m，1 动作）：直线滚动攻击沿途所有目标；可破坏脚下场地（对抗成功破坏普通场地或背景场地降 5 层，破坏则伤害修正 +1）；不受受威胁影响并受变圆增幅；4 环起可用攻击动作；6 环敏捷豁免失败倒地并获 3 层共振，可自选路径。',
    meta: { ring: 3, power: 90, elemType: '钢', psType: '物理', costPP: 90 },
    params: [
      { key: '破坏场地加成', label: '冲撞前成功破坏同名背景场地/普通场地（伤害修正 +1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 90, 100, 110, 120][ring] ?? 90',
          'const rng = ring >= 5 ? 6 : 3',
          'hint("铁滚轮：消耗等量移动力直线滚动至 " + rng + "m 内（场地可扩至 12m），路径上宽度等于你占地面积的目标均受伤害；可穿过生物不能穿过障碍物；不受受威胁影响，受变圆增幅。")',
          'for (const t of targets) {',
          '  const opts = { type: "钢", aspect: "钝击", ignoreMissPenalty: true, upcastBonus: false }',
          '  if (破坏场地加成) opts.modifier = 1',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 6 && r.hit && !save(t, "敏捷").ok) {',
          '    status(t, "倒地", 1)',
          '    status(t, "共振", 3)',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环：可用攻击动作施放。")',
          'if (ring >= 6) hint("6 环：可自选滚动路径（一次滚动中每个目标只受一次伤害）。")'
        ].join('\n')
      }
    ]
  }
]
