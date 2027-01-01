/**
 * 批次 45（收尾，57 招）：雪景 / 雪矛 / 雷击 / 雷枪 / 雷电囚笼 / 雷电牙 / 雷神之锤 /
 * 雷神之锤：普通攻击 / 雷霆打击 / 雷鸣拳 / 雷鸣蹴击 / 震荡冲锋 / 震荡箭 / 青焰 /
 * 青草搅拌机 / 青草滑梯 / 音爆冲击 / 音爆猛击 / 顺风 / 颠倒 / 飞叶风暴 / 飞水手里剑 /
 * 飞身重压 / 驭风 / 高温重压 / 高科技光炮 / 魂舞烈音爆 / 魅力飞扑 / 魅惑之声 /
 * 魅诱之声 / 魑魅魍魉 / 魔法反射 / 魔法叶 / 魔法火焰 / 魔法炸弹 / 魔法粉 / 魔法闪耀 /
 * 鲜花防守 / 鳃咬 / 鳞射 / 鸣雷风暴 / 鸩毒魔匕 / 鸩毒魔匕：普通攻击 / 黏黏网 /
 * 黑暗降临 / 鼓击 / 鼠数儿 / 齿轮飞盘 / 龙之俯冲 / 龙之波动 / 龙击枪 /
 * 龙击枪：普通攻击 / 龙吟箭 / 龙声鼓舞 / 龙尾 / 龙箭 / 龙鳞护盾。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_45: MoveProgram[] = [
  // 雪景
  {
    schema: IR_SCHEMA,
    id: 'official.xue-jing',
    name: '雪景',
    description:
      '1 环（冰，自身，1 动作，每短休 1 次；2 环 2 次、5 环 3 次）：60m 范围获得 5 层下雪（4 环 10 层）1 分钟；非露天环境改为 5 层（4 环 10 层）光照不足 1 分钟。',
    meta: { ring: 1, power: 0, elemType: '冰', psType: '特殊', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 5: 3 }, chargeAt: '每短休' },
    params: [
      { key: '露天环境', label: '当前为露天环境或不可思议迷宫（勾选则下雪，否则光照不足）', type: 'bool', default: true }
    ],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const n = ring >= 4 ? 10 : 5',
          'if (露天环境) {',
          '  env.set("下雪", n)',
          '  remind("雪景", "60m 范围内下雪 " + n + " 层，持续 1 分钟。", { turns: 10, unit: "round" })',
          '  hint("雪景：60m 范围内获得 " + n + " 层下雪，持续 1 分钟。")',
          '} else {',
          '  env.set("光照不足", n)',
          '  remind("雪景", "60m 范围内光照不足 " + n + " 层，持续 1 分钟。", { turns: 10, unit: "round" })',
          '  hint("雪景：非露天环境 → 60m 范围内获得 " + n + " 层光照不足，持续 1 分钟。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 雪矛
  {
    schema: IR_SCHEMA,
    id: 'official.xue-mao',
    name: '雪矛',
    description:
      '1 环 90→155（冰物理穿刺，6m，4 环 12m，1 动作）：2 环起体质豁免失败 3 层寒冷（6 环 5 层）；3 环轨迹宽 3m 内其他敌方也需体质豁免（优势且不受伤害）；5 环轨迹目标也受伤（修正 -6，无优势）；6 环轨迹宽 5m 且可选结冰地表。',
    meta: { ring: 1, power: 90, elemType: '冰', psType: '物理', costPP: 30 },
    params: [
      { key: '结冰地表', label: '6 环：轨迹范围内地面变为结冰地表（普通场地）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 100, 120, 135, 145, 155][ring] ?? 90',
          'const cold = ring >= 6 ? 5 : 3',
          'if (targets.length > 0) {',
          '  const main = targets[0]',
          '  damage(main, p, { type: "冰", aspect: "穿刺", upcastBonus: false })',
          '  if (ring >= 2 && !save(main, "体质").ok) status(main, "寒冷", cold)',
          '}',
          'if (ring >= 3 && targets.length > 1) {',
          '  const w = ring >= 6 ? 5 : 3',
          '  hint("雪矛：飞行轨迹宽 " + w + "m 内除目标外其他敌方（列表第 2 个起）。")',
          '  for (let i = 1; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    if (ring >= 5) {',
          '      if (!save(t, "体质").ok) status(t, "寒冷", cold)',
          '      damage(t, p, { type: "冰", aspect: "穿刺", modifier: -6, upcastBonus: false })',
          '    } else {',
          '      if (!save(t, "体质", { adv: 1 }).ok) status(t, "寒冷", cold)',
          '    }',
          '  }',
          '}',
          'if (ring >= 6 && 结冰地表) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: caster.x, y: caster.y }',
          '  zone.create({ name: "结冰地表", radius: 3, center: centerPt, rounds: 5, maxPerOwner: 1 })',
          '  hint("雪矛 6 环：轨迹范围内地面变为结冰地表（普通场地，请手动结算）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 雷击
  {
    schema: IR_SCHEMA,
    id: 'official.lei-ji',
    name: '雷击',
    description:
      '3 环 110→140（电物理钝击，6m，1 动作）：不消耗移动力地直线位移至目标触及内（不触发借机，不受受威胁影响），命中体质豁免失败 5 层麻痹；4 环起可用攻击动作；5 环触及内目标可消耗 3m 移动力使本次 +0.5 且优势；6 环目标周围 3m 其他敌方敏捷豁免失败受同威力伤害（修正 -1，成功 -3）。',
    meta: { ring: 3, power: 110, elemType: '电', psType: '物理', costPP: 90 },
    params: [
      { key: '轻击强化', label: '5 环：目标在触及内且消耗 3m 移动力（伤害修正 +0.5、攻击优势）', type: 'bool', default: false },
      { key: '电弧扩散', label: '6 环：目标周围 3m 其他敌方也受攻击（敏捷失败 -1 / 成功 -3）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 110, 120, 130, 140][ring] ?? 110',
          'let mod = 0',
          'let advN = 0',
          'if (ring >= 5 && 轻击强化) { mod += 0.5; advN += 1 }',
          'if (targets.length > 0) {',
          '  const main = targets[0]',
          '  const opts = { type: "电", aspect: "钝击", modifier: mod, ignoreMissPenalty: true, upcastBonus: false }',
          '  if (advN > 0) opts.adv = advN',
          '  const r = damage(main, p, opts)',
          '  if (r.hit && !save(main, "体质").ok) status(main, "麻痹", 5)',
          '}',
          'if (ring >= 6 && 电弧扩散) {',
          '  hint("雷击 6 环：目标周围 3m 内除你与该目标外所有敌方（列表第 2 个起）。")',
          '  for (let i = 1; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    const sv = save(t, "敏捷")',
          '    damage(t, p, { type: "电", aspect: "钝击", modifier: sv.ok ? -3 : -1, upcastBonus: false })',
          '  }',
          '}',
          'hint("雷击：消耗等量移动力直线移至目标触及内（不触发借机）；不受受威胁影响" + (ring >= 4 ? "；4 环起可用攻击动作施放" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 雷枪
  {
    schema: IR_SCHEMA,
    id: 'official.lei-qiang',
    name: '雷枪',
    description:
      '1 环 90→155（电物理穿刺，6m，4 环 12m，1 动作）：视为远程武器普通攻击；2 环体质豁免失败 3 层麻痹（5 环 5 层）；3 环起可用攻击动作；6 环路径宽 1m 内其他敌人也受伤（修正 -4）。',
    meta: { ring: 1, power: 90, elemType: '电', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 90, 100, 120, 135, 145, 155][ring] ?? 90',
          'if (targets.length > 0) {',
          '  const main = targets[0]',
          '  damage(main, p, { type: "电", aspect: "穿刺", upcastBonus: false })',
          '  if (ring >= 2 && !save(main, "体质").ok) status(main, "麻痹", ring >= 5 ? 5 : 3)',
          '}',
          'if (ring >= 6 && targets.length > 1) {',
          '  for (let i = 1; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    damage(t, p, { type: "电", aspect: "穿刺", modifier: -4, upcastBonus: false })',
          '    if (!save(t, "体质").ok) status(t, "麻痹", ring >= 5 ? 5 : 3)',
          '  }',
          '}',
          'hint("雷枪视为一次远程武器普通攻击" + (ring >= 3 ? "；3 环起可用攻击动作施放" : "") + (ring >= 6 ? "；6 环路径宽 1m 内其他敌人（列表第 2 个起）也受伤害与效应（修正 -4）。" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 雷电囚笼
  {
    schema: IR_SCHEMA,
    id: 'official.lei-dian-qiu-long',
    name: '雷电囚笼',
    description:
      '1 环 50→110（电特殊，12m，1 动作，专注至多 1 分钟）：1.5m 半径囚笼（2 环 1.5–3m、5 环 1.5–5m）困难地形，范围内目标敏捷豁免失败受伤、成功 -2，回合开始或首次进入同效；3 环失败束缚 1 回合（可力量豁免/协助解除）；4 环束缚目标受伤力量失败拉近 1.5m（6 环 3m）；6 环受伤目标另获 3 层麻痹。',
    meta: { ring: 1, power: 50, elemType: '电', psType: '特殊', costPP: 30 },
    params: [
      { key: '半径', label: '2 环起自选半径：2 环 1.5–3m、5 环起 1.5–5m', type: 'number', default: 1.5 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 80, 90, 100, 110][ring] ?? 50',
          'let rad = Math.max(1.5, Number(半径) || 1.5)',
          'if (ring >= 5) rad = Math.min(5, rad)',
          'else if (ring >= 2) rad = Math.min(3, rad)',
          'else rad = 1.5',
          'concentrate(caster)',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: caster.x, y: caster.y }',
          'zone.create({ name: "雷电囚笼", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'hint("雷电囚笼：半径 " + rad + "m（困难地形），持续至专注结束；范围内目标回合开始或每回合首次进入时也结算；施法者受威胁时攻击劣势。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "电", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    if (ring >= 3) status(t, "束缚", 1)',
          '    if (ring >= 6) status(t, "麻痹", 3)',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环：束缚目标受本招式伤害时，力量豁免失败则被拉向囚笼中心 " + (ring >= 6 ? "3" : "1.5") + "m。")',
          'if (ring >= 3) hint("3 环：被束缚目标可用 1 动作力量豁免，或由队友协助（协助动作力量对抗施法者施法属性检定 / 令其再豁免）解除。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) hint("雷电囚笼专注结束：请手动移除囚笼区域。")'
        ].join('\n')
      }
    ]
  },

  // 雷电牙
  {
    schema: IR_SCHEMA,
    id: 'official.lei-dian-ya',
    name: '雷电牙',
    description:
      '1 环 85→175（电物理穿刺，触及；3 环 3m 飞扑），1 动作：感知豁免失败 2 层畏缩（6 环 4 层），对畏缩目标 +0.5；2 环体质豁免失败 2 层流血（6 环 4 层、上限 10）；3 环飞扑招致借机（5 环免借机）；4 环起可用攻击动作；6 环畏缩+流血 ≥10 层时飞扑 6m 且优势。',
    meta: { ring: 1, power: 85, elemType: '电', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const lay = ring >= 6 ? 4 : 2',
          'for (const t of targets) {',
          '  const opts = { type: "电", aspect: "穿刺", upcastBonus: false }',
          '  if (t.hasStatus("畏缩")) opts.modifier = 0.5',
          '  if (ring >= 6) {',
          '    const sum = (Number(t.status("畏缩")) || 0) + (Number(t.status("流血")) || 0)',
          '    if (sum >= 10) opts.adv = 1',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "感知").ok) status(t, "畏缩", lay)',
          '  if (ring >= 2 && !save(t, "体质").ok) status(t, "流血", lay)',
          '}',
          'if (ring >= 3) hint("3 环：目标不在触及内时可不耗移动力飞扑至其触及内再攻击（4 环前会招致借机，5 环起不再招致）；6 环：畏缩与流血合计 ≥10 层时飞扑距离 6m 且本次攻击优势。")',
          'if (ring >= 4) hint("4 环：可用攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 雷神之锤
  {
    schema: IR_SCHEMA,
    id: 'official.lei-shen-zhi-chui',
    name: '雷神之锤',
    description:
      '1 环 85→175（电物理钝击，触及，1 动作）：体质豁免失败 2 层麻痹（4 环 3 层）；2 环起预备时自动获得「雷神之锤：普通攻击」；3 环起可向 3m（5 环 6m）内有本招式麻痹的敌人投掷雷锤（视作一次普通攻击）；6 环普通攻击命中时产生电磁波（每回合一次，1.5m 敌方体质失败获一半麻痹）。',
    meta: { ring: 1, power: 85, elemType: '电', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "电", aspect: "钝击", upcastBonus: false })',
          '  if (r.hit && !save(t, "体质").ok) status(t, "麻痹", ring >= 4 ? 3 : 2)',
          '}',
          'if (ring >= 2) hint("2 环：预备本招式时自动获得相同环位固有招式「雷神之锤：普通攻击」，解除预备自动移除。")',
          'if (ring >= 3) hint("3 环：周围 3m（5 环 6m）内有被本招式麻痹的敌人时，可向其投掷雷锤（视作一次「雷神之锤：普通攻击」，投掷攻击；5 环超过 3m 受威胁）。")',
          'if (ring >= 5) hint("5 环：普通攻击命中被本招式麻痹的目标后，其麻痹层数 +1。")',
          'if (ring >= 6) hint("6 环：普通攻击命中被本招式麻痹的目标后（5 环 +1 之前），每回合一次，目标点周围 1.5m 所有敌方体质豁免失败获其麻痹层数一半（向下取整）的麻痹（不视作本招式附加）。")'
        ].join('\n')
      }
    ]
  },

  // 雷神之锤：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.lei-shen-zhi-chui-pu-tong-gong-ji',
    name: '雷神之锤：普通攻击',
    description: '2 环 110→175（电物理钝击，触及，1 攻击动作）：视为近战徒手/近战武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '电', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) damage(t, p, { type: "电", aspect: "钝击", upcastBonus: false })'
        ].join('\n')
      }
    ]
  },

  // 雷霆打击
  {
    schema: IR_SCHEMA,
    id: 'official.lei-ting-da-ji',
    name: '雷霆打击',
    description:
      '1 环 100→175（电物理钝击，触及，1 动作）：视为近战普通攻击；2 环体质豁免失败 3 层麻痹（4 环 5 层）；3 环可用攻击动作；5 环目标每层麻痹伤害修正 +0.1；6 环命中时若已有麻痹，触及内其他敌方体质豁免失败获同层麻痹（至多 10 层）。',
    meta: { ring: 1, power: 100, elemType: '电', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const pre = Number(t.status("麻痹")) || 0',
          '  const opts = { type: "电", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 5) opts.modifier = 0.1 * pre',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !save(t, "体质").ok) status(t, "麻痹", ring >= 4 ? 5 : 3)',
          '  if (ring >= 6 && pre > 0) {',
          '    const n = Math.min(10, pre)',
          '    for (const c of allCreatures()) {',
          '      if (c.code === caster.code || c.code === t.code) continue',
          '      if (isEnemy(caster, c) && distance(t, c) <= 1.5) {',
          '        if (!save(c, "体质").ok) status(c, "麻痹", n)',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("雷霆打击视为一次近战徒手/武器普通攻击" + (ring >= 3 ? "；3 环起可用攻击动作施放" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 雷鸣拳
  {
    schema: IR_SCHEMA,
    id: 'official.lei-ming-quan',
    name: '雷鸣拳',
    description:
      '1 环 85→175（力场物理钝击，触及，1 动作）：徒手近战普通攻击；体质豁免失败 2 层破防（2 环 3 层、5 环 5 层）；3 环暴击阈值 -1；4 环目标每 5 层破防原始掷骰 +1（6 环每 3 层 +1，至多 20）。',
    meta: { ring: 1, power: 85, elemType: '力场', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const po = Number(t.status("破防")) || 0',
          '  const opts = { type: "力场", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 3) opts.critThreshold = 19',
          '  if (ring >= 4) opts.naturalBonus = Math.floor(po / (ring >= 6 ? 3 : 5))',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "体质").ok) status(t, "破防", ring >= 5 ? 5 : ring >= 2 ? 3 : 2)',
          '}',
          'hint("雷鸣拳视为一次徒手近战普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 雷鸣蹴击
  {
    schema: IR_SCHEMA,
    id: 'official.lei-ming-cu-ji',
    name: '雷鸣蹴击',
    description:
      '1 环 85→175（格斗物理钝击，触及，1 动作 + 1m 移动力）：体质豁免失败物防 -20；本回合不受目标借机；2 环可改电属性；3 环格斗→3 层看破 / 电→3 层麻痹；4 环目标攻击前反应延后；5 环可用攻击动作；6 环同时麻痹与看破时命中减值无效并可后跳 2m。',
    meta: { ring: 1, power: 85, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [
      { key: '电属性', label: '2 环起：改为电属性伤害（属性一致也变电）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const electric = ring >= 2 && 电属性',
          'const type = electric ? "电" : "格斗"',
          'for (const t of targets) {',
          '  const opts = { type: type, aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 4) opts.noPreAttackReactions = true',
          '  if (ring >= 6 && t.hasStatus("麻痹") && t.hasStatus("看破")) opts.ignoreMissPenalty = true',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "体质").ok) {',
          '    attrMod(t, "物防", -20)',
          '    if (ring >= 3) {',
          '      if (electric) status(t, "麻痹", 3)',
          '      else status(t, "看破", 3)',
          '    }',
          '  }',
          '}',
          'hint("雷鸣蹴击：本回合内你不会受到来自目标的借机攻击；6 环踢击后可借力后跳至多 2m（不耗移动力、不招致借机）。" + (ring >= 5 ? " 5 环起可用攻击动作施放。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 震荡冲锋
  {
    schema: IR_SCHEMA,
    id: 'official.zhen-dang-chong-feng',
    name: '震荡冲锋',
    description:
      '4 环 145→165（力场物理钝击，6m，1 动作）：消耗等量移动力冲锋撞到首个目标（不招致借机），体质豁免失败 3 层破防，命中则自身受同威力无属性物理钝击反伤（修正 -4）；5 环可继续冲锋撞击更多目标（敏捷豁免失败修正 -2，反伤 -6）；6 环可无限跳跃、同一目标间隔 3m 可多次攻击。',
    meta: { ring: 4, power: 145, elemType: '力场', psType: '物理', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 165 : ring >= 5 ? 155 : 145',
          'hint("震荡冲锋：消耗等量移动力沿任意轨迹冲锋至多 6m（不招致借机）；列表第 1 个为主目标，第 2 个起为 5 环继续冲锋的后续目标。")',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (i === 0) {',
          '    const r = damage(t, p, { type: "力场", aspect: "钝击", ignoreMissPenalty: true, upcastBonus: false })',
          '    if (r.hit) {',
          '      if (!save(t, "体质").ok) status(t, "破防", 3)',
          '      damage(caster, p, { type: "无属性", aspect: "钝击", modifier: -4, noAttackRoll: true, upcastBonus: false })',
          '    }',
          '  } else if (ring >= 5) {',
          '    const sv = save(t, "敏捷")',
          '    const r = damage(t, p, { type: "力场", aspect: "钝击", modifier: sv.ok ? 0 : -2, ignoreMissPenalty: true, upcastBonus: false })',
          '    if (sv.ok) hint("震荡冲锋：" + t.name + " 通过敏捷豁免，不受后续撞击伤害。")',
          '    if (r.hit) damage(caster, p, { type: "无属性", aspect: "钝击", modifier: -6, noAttackRoll: true, upcastBonus: false })',
          '  }',
          '}',
          'if (ring >= 6) hint("6 环：冲锋期间可无附赠跳跃且长度/高度不限（仍不得超出 6m 施法范围）；可间隔 3m 多次攻击同一目标。")'
        ].join('\n')
      }
    ]
  },

  // 震荡箭
  {
    schema: IR_SCHEMA,
    id: 'official.zhen-dang-jian',
    name: '震荡箭',
    description:
      '1 环 80→140（力场物理穿刺，12m 受威胁，1 动作）：视为远程武器普通攻击；2 环体质豁免失败 2 层共振（6 环 5 层）；3 环可用攻击动作；4/5/6 环命中后可选特殊效果：沉默领域 3m 1 回合（4 环）/ 震荡波击退 3m + 主目标倒地（5 环）/ 3m 爆炸（修正 -2，6 环）；6 环以动作施放则 +1 修正且可附多效果、目标豁免劣势。',
    meta: { ring: 1, power: 80, elemType: '力场', psType: '物理', costPP: 30 },
    params: [
      { key: '箭矢特效', label: '4/5/6 环命中后特殊效果：无 / 沉默领域 / 震荡波 / 爆炸', type: 'string', default: '无' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'let mainHit = false',
          'if (targets.length > 0) {',
          '  const main = targets[0]',
          '  const r = damage(main, p, { type: "力场", aspect: "穿刺", upcastBonus: false })',
          '  mainHit = r.hit',
          '  if (r.hit && ring >= 2 && !save(main, "体质").ok) status(main, "共振", ring >= 6 ? 5 : 2)',
          '}',
          'const main = targets.length > 0 ? targets[0] : null',
          'if (mainHit && main && ring >= 4) {',
          '  if (箭矢特效 === "沉默领域") {',
          '    const centerPt = { x: main.x, y: main.y }',
          '    zone.create({ name: "沉默领域", radius: 3, center: centerPt, rounds: 1, maxPerOwner: 1 })',
          '    hint("震荡箭 4 环：命中点 3m 沉默领域 1 回合（需 V 成分的招式/法术无法施放，声音无法传播）。")',
          '  } else if (箭矢特效 === "震荡波" && ring >= 5) {',
          '    for (const c of allCreatures()) {',
          '      if (c.code === caster.code || c.code === main.code) continue',
          '      if (isEnemy(caster, c) && distance(main, c) <= 3) {',
          '        if (!save(c, "力量").ok) push(c, 3)',
          '      }',
          '    }',
          '    if (!save(main, "力量", { dis: 1 }).ok) status(main, "倒地", 1)',
          '    hint("震荡箭 5 环：主目标周围 3m 其他敌方力量豁免失败被击退至多 3m；主目标力量豁免劣势失败倒地。")',
          '  } else if (箭矢特效 === "爆炸" && ring >= 6) {',
          '    for (let i = 1; i < targets.length; i++) {',
          '      damage(targets[i], p, { type: "力场", aspect: "穿刺", modifier: -2, upcastBonus: false })',
          '    }',
          '    hint("震荡箭 6 环：爆炸 3m 范围内所有目标（列表第 2 个起，伤害修正 -2）。")',
          '  }',
          '}',
          'hint("震荡箭视为一次远程武器普通攻击" + (ring >= 3 ? "；3 环起可用攻击动作施放" : "") + "；6 环若以动作施放则伤害修正 +1 且可同时附带多个特效（目标豁免劣势）。")'
        ].join('\n')
      }
    ]
  },

  // 青焰
  {
    schema: IR_SCHEMA,
    id: 'official.qing-yan',
    name: '青焰',
    description:
      '3 环 120→150（火特殊，前方 1m×12m 线，5 环 3m 宽，1 动作）：敏捷豁免失败受伤并 5 层灼伤，成功 -2 无灼伤；4 环可用攻击动作；6 环不伤友方，或用凝聚射线指定 12m 单体（豁免成功也不减伤且仍 5 灼伤；失败 +1 且附加严重灼伤）。',
    meta: { ring: 3, power: 120, elemType: '火', psType: '特殊', costPP: 90 },
    params: [
      { key: '凝聚射线', label: '6 环：改为对 12m 内一名指定目标射出（豁免成功不减伤且仍 5 灼伤；失败 +1 且附加严重灼伤）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 120, 130, 140, 150][ring] ?? 120',
          'const ray = ring >= 6 && 凝聚射线',
          'if (!ray) hint("青焰：前方 " + (ring >= 5 ? "3" : "1") + "m 宽 12m 长范围内的所有目标" + (ring >= 6 ? "（6 环不伤友方）" : "") + "。")',
          'for (const t of targets) {',
          '  const friendly = t.code === caster.code || isAlly(caster, t)',
          '  if (ray) {',
          '    if (t.code === caster.code) continue',
          '    const sv = save(t, "敏捷")',
          '    if (!sv.ok) {',
          '      damage(t, p, { type: "火", modifier: 1, upcastBonus: false })',
          '      status(t, "严重灼伤", 1)',
          '    } else {',
          '      damage(t, p, { type: "火", upcastBonus: false })',
          '      status(t, "灼伤", 5)',
          '    }',
          '  } else {',
          '    if (ring >= 6 && friendly) continue',
          '    const sv = save(t, "敏捷")',
          '    damage(t, p, { type: "火", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '    if (!sv.ok) status(t, "灼伤", 5)',
          '  }',
          '}',
          'if (ring >= 4) hint("4 环起可用攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 青草搅拌机
  {
    schema: IR_SCHEMA,
    id: 'official.qing-cao-jiao-ban-ji',
    name: '青草搅拌机',
    description:
      '1 环 70→150（草特殊挥砍，12m 一点，半径 2m/3 环 3m/6 环 4m，1 动作）：敏捷豁免失败受伤并命中 -2 1 回合（4 环 -4），成功 -2；2 环起力量豁免失败束缚（5 环 3 回合）；6 环可生成 5 层青草场地 10 回合（每短休一次）。',
    meta: { ring: 1, power: 70, elemType: '草', psType: '特殊', costPP: 30 },
    params: [
      { key: '生成场地', label: '6 环：每短休一次，在范围内产生 5 层青草场地 10 回合', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '青草搅拌机·失准', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: -2, underAttackMdf: 0 },
      { name: '青草搅拌机·失准4', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: -4, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 115, 125, 140, 150][ring] ?? 70',
          'const rad = ring >= 6 ? 4 : ring >= 3 ? 3 : 2',
          'hint("青草搅拌机：12m 内一点周围 " + rad + "m 半径内所有目标。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "草", aspect: "挥砍", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok) {',
          '    status(t, ring >= 4 ? "青草搅拌机·失准4" : "青草搅拌机·失准", 1)',
          '    if (ring >= 2 && !save(t, "力量").ok) status(t, "束缚", ring >= 5 ? 3 : 1)',
          '  }',
          '}',
          'if (ring >= 2) hint("2 环：束缚目标每回合开始可力量豁免解除，队友也可协助（力量对抗施法者施法属性检定或令其再豁免）。")',
          'if (ring >= 6 && 生成场地) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "青草场地", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          '  hint("青草搅拌机 6 环：影响范围产生 5 层青草场地 10 回合（治疗仅友方，伤害与效应增强仅非友方；同一施术者同时只能 1 片）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 青草滑梯
  {
    schema: IR_SCHEMA,
    id: 'official.qing-cao-hua-ti',
    name: '青草滑梯',
    description:
      '1 环 70→140（草物理钝击，4m，2 环 6m，1 动作 + 等量移动力）：撞至目标身旁（不招致借机），不受受威胁影响；≥5 层青草场地滑行移动力消耗 0.5 倍；3 环起可附赠携带一名友方/物体同突；6 环携带物总重 >20kg 则攻击优势，体质失败昏迷 1 回合。',
    meta: { ring: 1, power: 70, elemType: '草', psType: '物理', costPP: 30 },
    params: [
      { key: '携带目标', label: '3 环起：额外附赠动作（消耗翻倍，射程 4/6 环起不减半）携带一名体型不大于你的自愿友方或物体', type: 'bool', default: false },
      { key: '总重超20kg', label: '6 环：携带目标后自身 + 携带总重量 > 20kg（攻击优势，体质失败昏迷 1 回合）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const heavy = ring >= 6 && 总重超20kg',
          'if (ring >= 3 && 携带目标) {',
          '  resource(caster, "bonusAction", -1)',
          '  hint("青草滑梯：" + (ring >= 4 ? "携带目标同突（4 环起射程不再减半）" : "携带目标同突（移动力消耗翻倍、射程减半）") + "。")',
          '}',
          'for (const t of targets) {',
          '  const opts = { type: "草", aspect: "钝击", ignoreMissPenalty: true, upcastBonus: false }',
          '  if (heavy) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (heavy && r.hit && !t.hasStatus("昏迷") && !save(t, "体质").ok) status(t, "昏迷", 1)',
          '}',
          'hint("青草滑梯：消耗等量移动力位移至目标身旁（不招致借机）；不受受威胁影响；在 ≥5 层青草场地上滑行时移动力消耗 0.5 倍" + (ring >= 5 ? "；5 环起可用攻击动作施放" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 音爆冲击
  {
    schema: IR_SCHEMA,
    id: 'official.yin-bao-chong-ji',
    name: '音爆冲击',
    description:
      '1 环 70→140（力场物理穿刺，12m 受威胁，1 动作）：视为远程武器普通攻击；体质豁免失败 2 层共振（3 环 3 层、6 环 5 层）与 2 层破防（5 环 3 层、6 环 5 层）；4 环同时有共振与破防时攻击优势；6 环按两者层数总和每 10 层暴击阈值 -1（至多 -4）。',
    meta: { ring: 1, power: 70, elemType: '力场', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'for (const t of targets) {',
          '  const opts = { type: "力场", aspect: "穿刺", upcastBonus: false }',
          '  if (ring >= 4 && t.hasStatus("共振") && t.hasStatus("破防")) opts.adv = 1',
          '  if (ring >= 6) {',
          '    const sum = (Number(t.status("共振")) || 0) + (Number(t.status("破防")) || 0)',
          '    const ct = Math.min(4, Math.floor(sum / 10))',
          '    if (ct > 0) opts.critThreshold = 20 - ct',
          '  }',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "体质").ok) {',
          '    if (ring >= 6) { status(t, "共振", 5); status(t, "破防", 5) }',
          '    else {',
          '      status(t, "共振", ring >= 3 ? 3 : 2)',
          '      if (ring >= 2) status(t, "破防", ring >= 5 ? 3 : 2)',
          '    }',
          '  }',
          '}',
          'hint("音爆冲击视为一次远程武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 音爆猛击
  {
    schema: IR_SCHEMA,
    id: 'official.yin-bao-meng-ji',
    name: '音爆猛击',
    description:
      '1 环 100→175（力场物理钝击，触及，1 动作）：视为近战普通攻击；2 环体质豁免失败 3 层共振（5 环 5 层）；3 环可用攻击动作；4 环力量豁免失败沿连线击退至多 3m；6 环可扩大到主目标周围 1.5m 所有敌方（修正 -1，主目标全豁免劣势）。',
    meta: { ring: 1, power: 100, elemType: '力场', psType: '物理', costPP: 30 },
    params: [
      { key: '扩大范围', label: '6 环：攻击主目标及其周围 1.5m 所有敌方（额外伤害修正 -1，主目标全豁免劣势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'const wide = ring >= 6 && 扩大范围',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const isMain = i === 0',
          '  if (wide && !isMain) {',
          '    if (isAlly(caster, t)) continue',
          '    damage(t, p, { type: "力场", aspect: "钝击", modifier: -1, upcastBonus: false })',
          '    const cOpts = {}',
          '    if (!save(t, "体质", cOpts).ok) status(t, "共振", ring >= 5 ? 5 : 3)',
          '    continue',
          '  }',
          '  const opts = { type: "力场", aspect: "钝击", upcastBonus: false }',
          '  if (wide) opts.modifier = -1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "体质", wide ? { dis: 1 } : {}).ok) status(t, "共振", ring >= 5 ? 5 : 3)',
          '  if (ring >= 4 && !save(t, "力量", wide ? { dis: 1 } : {}).ok) push(t, 3)',
          '}',
          'hint("音爆猛击视为一次近战徒手/武器普通攻击" + (ring >= 3 ? "；3 环起可用攻击动作施放" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 顺风
  {
    schema: IR_SCHEMA,
    id: 'official.shun-feng',
    name: '顺风',
    description:
      '2 环（飞行，自身，1 动作，专注至多 1 分钟）：6m（4 环 12m）内「顺风场」视为 6 层起风（5 环 6/9 层）并随你移动；逆风 60° 内移动力 0.5 倍、顺风 120° 以上 +1 倍（3 环起友方不增耗、敌方不减耗）；附赠改风向或加力击退 3m；≥8 层友方不受困难地形与射程减半；6 环敌方进入/开始回合敏捷失败倒地。',
    meta: { ring: 2, power: 0, elemType: '飞行', psType: '特殊', costPP: 60 },
    params: [
      { key: '起风层数', label: '5 环：顺风场起风层数 6 或 9', type: 'number', default: 6 }
    ],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'const rad = ring >= 4 ? 12 : 6',
          'const layer = ring >= 5 && Number(起风层数) === 9 ? 9 : 6',
          'const centerPt = { x: caster.x, y: caster.y }',
          'zone.create({ name: "顺风场", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'hint("顺风：半径 " + rad + "m 顺风场（随你移动），视为 " + layer + " 层起风（需为环境最高起风层数才生效）；风向下 60° 内移动力消耗 0.5 倍，逆向 120° 以上 +1 倍（3 环起友方不增耗、敌方不减耗）；附赠动作可改变风向或加力（敌方力量豁免失败沿风向击退至多 3m）；≥8 层时友方不受困难地形与射程减半影响。")',
          'if (ring >= 6) hint("6 环：敌方在顺风场内开始回合或每回合首次进入时敏捷豁免，失败倒地。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) hint("顺风专注结束：请手动移除顺风场区域。")'
        ].join('\n')
      }
    ]
  },

  // 颠倒
  {
    schema: IR_SCHEMA,
    id: 'official.dian-dao',
    name: '颠倒',
    description: '3 环（恶，触及，1 动作，每短休 1 次）：反转目标所有能力变化等级的正负（物攻/物防/特攻/特防/速度）；不被视为强化或弱化；目标可魅力豁免抵抗。',
    meta: { ring: 3, power: 0, elemType: '恶', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (save(t, "魅力").ok) {',
          '    hint("颠倒：" + t.name + " 通过魅力豁免，不受影响。")',
          '    continue',
          '  }',
          '  for (const st of ["物攻", "物防", "特攻", "特防", "速度"]) {',
          '    const cur = levelOf(t, st)',
          '    if (cur !== 0) levelMod(t, st, -2 * cur)',
          '  }',
          '  hint("颠倒：" + t.name + " 所有能力变化等级正负反转（不视为强化/弱化）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 飞叶风暴
  {
    schema: IR_SCHEMA,
    id: 'official.fei-ye-feng-bao',
    name: '飞叶风暴',
    description:
      '4 环 190→215（草特殊挥砍，前方 9m 锥形，1 动作）：敏捷豁免失败受伤、成功 -2；使用后自身特攻 -60（可叠加）；可选叶暴风区域 5 回合（重度遮蔽、远程弹射物无法穿过）；5 环特攻等级 ≥0 时产生 5 层青草场地 5 回合；6 环敌方进出区域受同威力伤害（修正 -2）。',
    meta: { ring: 4, power: 190, elemType: '草', psType: '特殊', costPP: 120 },
    params: [
      { key: '叶暴风', label: '使用后叶片暴风包绕边界 5 回合（重度遮蔽，远程弹射物/光束无法穿过）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 215 : ring >= 5 ? 200 : 190',
          'hint("飞叶风暴：前方 9m 锥形范围内所有目标。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "草", aspect: "挥砍", modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '}',
          'const sp = levelOf(caster, "特攻")',
          'attrMod(caster, "特攻", -60)',
          'hint("飞叶风暴：使用后自身特攻 -60（可叠加）。")',
          'if (叶暴风) {',
          '  const centerPt = { x: caster.x, y: caster.y }',
          '  zone.create({ name: "叶暴风", radius: 9, center: centerPt, rounds: 5, maxPerOwner: 1 })',
          '  hint("叶暴风：9m 锥形边界区域 5 回合，重度遮蔽，远程弹射物/光束（原始骰+施法调整值 ≤15）无法穿过；最多同时 1 片，可随时无耗移除" + (ring >= 6 ? "；6 环阈值改为 15 + 施法属性调整值，敌方进出区域受同威力伤害（修正 -2）" : "") + "。")',
          '}',
          'if (ring >= 5 && sp >= 0) {',
          '  const centerPt2 = { x: caster.x, y: caster.y }',
          '  zone.create({ name: "青草场地", radius: 9, center: centerPt2, rounds: 5, maxPerOwner: 1 })',
          '  hint("飞叶风暴 5 环（施放时特攻等级 " + sp + " ≥ 0）：范围内产生 5 层青草场地 5 回合（治疗仅友方，增伤仅非友方）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 飞水手里剑
  {
    schema: IR_SCHEMA,
    id: 'official.fei-shui-shou-li-jian',
    name: '飞水手里剑',
    description:
      '1 环（水特殊穿刺，12m 受威胁，1 动作）：1+1d4 发（4 环 2+1d4，6 环可附赠 +2）每发 20→35 威力；2 环起可分给多个目标；3 环起伤害结束后体质豁免失败每受伤害 1 次获 1 层潮湿（5 环另 1 层流血上限 10）；6 环受 ≥2 发伤体质豁免劣势、≥4 发伤攻击优势。',
    meta: { ring: 1, power: 20, elemType: '水', psType: '特殊', costPP: 30 },
    params: [
      { key: '附赠多掷', label: '6 环：额外使用 1 附赠动作多扔 2 发', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 20, 25, 30, 35, 35, 35][ring] ?? 20',
          'const n = (ring >= 4 ? 2 : 1) + randInt(1, 4) + (ring >= 6 && 附赠多掷 ? 2 : 0)',
          'if (ring >= 6 && 附赠多掷) resource(caster, "bonusAction", -1)',
          'hint("飞水手里剑：共 " + n + " 发（每发 " + p + " 威力水特殊穿刺）；2 环起可任意分配给列表中多个目标，每发单独掷骰。")',
          'if (targets.length > 0) {',
          '  const main = targets[0]',
          '  let hits = 0',
          '  for (let i = 0; i < n; i++) {',
          '    const opts = { type: "水", aspect: "穿刺", upcastBonus: false }',
          '    const r = damage(main, p, opts)',
          '    if (r.damage > 0) hits += 1',
          '  }',
          '  if (hits > 0) {',
          '    if (ring >= 3) {',
          '      const svOpts = {}',
          '      if (ring >= 6 && hits >= 2) svOpts.dis = 1',
          '      if (!save(main, "体质", svOpts).ok) {',
          '        status(main, "潮湿", hits)',
          '        if (ring >= 5) status(main, "流血", Math.min(10, hits))',
          '      }',
          '    }',
          '    if (ring >= 6 && hits >= 4) hint("6 环：目标受到 ≥4 发伤害，本招式对其攻击具有优势（请手动核对）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 飞身重压
  {
    schema: IR_SCHEMA,
    id: 'official.fei-shen-zhong-ya',
    name: '飞身重压',
    description:
      '2 环 90→140（格斗物理钝击，12m，1 动作）：自高空俯冲至目标，最终伤害同时计算目标对格斗与飞行属性的抗性/易伤；3 环起体重×高度 ≥ 3 倍目标体重（5 环 2 倍）时攻击优势；4 环可保持浮空到下一回合；6 环命中后目标体质豁免失败昏迷 1 回合（按倍率决定优势/劣势）。',
    meta: { ring: 2, power: 90, elemType: '格斗', psType: '物理', costPP: 60 },
    params: [
      { key: '体重高度倍数', label: '你的体重 × 高空高度(米) ÷ 目标体重（3 环 ≥3、5 环 ≥2 时攻击优势）', type: 'number', default: 0 },
      { key: '保持浮空', label: '4 环：使用本招式飞上高空后保持浮空到下一回合', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'const ratio = Number(体重高度倍数) || 0',
          'const advNeed = ring >= 5 ? 2 : 3',
          'for (const t of targets) {',
          '  const opts = { type: "格斗", aspect: "钝击", upcastBonus: false }',
          '  if (ring >= 3 && ratio >= advNeed) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (ring >= 6 && r.hit && !t.hasStatus("昏迷")) {',
          '    const cvOpts = {}',
          '    if (ratio >= 3) cvOpts.dis = 1',
          '    else if (ratio < 2) cvOpts.adv = 1',
          '    if (!save(t, "体质", cvOpts).ok) status(t, "昏迷", 1)',
          '  }',
          '}',
          'hint("飞身重压：最终伤害同时计算目标对格斗与飞行属性的抗性与易伤；攻击享受高地规则加值；不在高空时需额外 1 附赠动作与 3m 移动力飞上高空。" + (ring >= 4 && 保持浮空 ? "4 环：已保持浮空至下一回合。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 驭风
  {
    schema: IR_SCHEMA,
    id: 'official.yu-feng',
    name: '驭风',
    description:
      '3 环（飞行，自身，1 动作，每短休 1 次；5 环 2 次）：你与 3m（4 环 6m）内友方移动力 +2m（6 环 +6m）5 回合；可只强化一名友方使其 +4m（6 环 +8m）。',
    meta: { ring: 3, power: 0, elemType: '飞行', psType: '特殊', costPP: 90, maxCharge: 1, maxChargeByRing: { 5: 2 }, chargeAt: '每短休' },
    params: [
      { key: '仅一名目标', label: '仅强化一名友方（可为自己）：移动力加成翻倍（6 环 +8m）', type: 'bool', default: false },
      { key: '目标名', label: '仅一名目标时填写的目标名（留空则作用于列表第一个目标）', type: 'string', default: '' }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '驭风', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 2 },
      { name: '驭风·迅捷', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 },
      { name: '驭风·疾风', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 6 },
      { name: '驭风·神速', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 8 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const rad = ring >= 4 ? 6 : 3',
          'if (仅一名目标) {',
          '  const st = ring >= 6 ? "驭风·神速" : "驭风·迅捷"',
          '  for (const t of targets) {',
          '    if (目标名 && t.name !== 目标名) continue',
          '    status(t, st, 5)',
          '    hint("驭风（单体）：" + t.name + " 获得「" + st + "」（移动力 +" + (ring >= 6 ? "8" : "4") + "m，5 回合）。")',
          '  }',
          '} else {',
          '  const st = ring >= 6 ? "驭风·疾风" : "驭风"',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || isAlly(caster, t)) {',
          '      status(t, st, 5)',
          '    }',
          '  }',
          '  hint("驭风：你与 " + rad + "m 内所有友方获得「" + st + "」（移动力 +" + (ring >= 6 ? "6" : "2") + "m，5 回合）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 高温重压
  {
    schema: IR_SCHEMA,
    id: 'official.gao-wen-zhong-ya',
    name: '高温重压',
    description:
      '1 环 75→130（火物理钝击，触及，1 动作）：体重 ≥ 目标 2 倍（3 环 1.5 倍）伤害修正 +1；2 环体型大 ≥1 级且体重 ≥ 目标则攻击优势并体质豁免失败 2 层炎热（5 环 3 层）；4 环即使不满足条件也需豁免，满足条件再倒地；6 环距离 6m，可冲锋并伤害路径目标（修正 -2）。',
    meta: { ring: 1, power: 75, elemType: '火', psType: '物理', costPP: 30 },
    params: [
      { key: '体重倍数', label: '你的体重 ÷ 目标体重（如 2 表示体重为目标 2 倍）', type: 'number', default: 1 },
      { key: '体型差', label: '你的体型比目标大几级', type: 'number', default: 0 }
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
          '  const opts = { type: "火", aspect: "钝击", upcastBonus: false }',
          '  if (heavy1) opts.modifier = 1',
          '  if (ring >= 2 && big) opts.adv = 1',
          '  damage(t, p, opts)',
          '  if (ring >= 2 && (ring >= 4 || big)) {',
          '    if (!save(t, "体质").ok) {',
          '      status(t, "炎热", ring >= 5 ? 3 : 2)',
          '      if (ring >= 4 && big) status(t, "倒地", 1)',
          '    }',
          '  }',
          '}',
          'hint("高温重压：攻击受重力加速度系数影响。" + (ring >= 6 ? " 6 环：施法距离 6m；可消耗等量移动力直线冲至目标旁（不招致借机），路径上宽度等于你体型的目标敏捷豁免失败受同威力伤害（修正 -2，不触发其余效果）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 高科技光炮
  {
    schema: IR_SCHEMA,
    id: 'official.gao-ke-ji-guang-pao',
    name: '高科技光炮',
    description:
      '1 环 105→215（力场特殊，12m 受威胁，1 动作）：敏捷豁免失败受伤；持有属性卡带可改属性（不改一致加成）；2 环可附赠给予 6m 内友方浮游炮 10 回合（可从其位置发射，修正 -1）；3 环可改为前方 1m×12m 群体（修正 -2）；4 环浮游炮额外激光（合计 -8）；6 环浮游炮最多 2 个且命中增强主激光。',
    meta: { ring: 1, power: 105, elemType: '力场', psType: '特殊', costPP: 30 },
    params: [
      { key: '属性', label: '卡带属性（默认力场，不改属性一致加成）', type: 'string', default: '力场' },
      { key: '群体', label: '3 环：改为前方 1m×12m 范围内所有目标（伤害修正 -2）', type: 'bool', default: false },
      { key: '浮游炮激光', label: '4 环：浮游炮额外发射一道激光（额外攻击掷骰，额外伤害修正 -7）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 105, 135, 170, 190, 200, 215][ring] ?? 105',
          'const type = 属性 && 属性 !== "力场" ? 属性 : "力场"',
          'let mod = 0',
          'if (ring >= 3 && 群体) mod -= 2',
          'for (const t of targets) {',
          '  if (!save(t, "敏捷").ok) damage(t, p, { type: type, modifier: mod, upcastBonus: false })',
          '}',
          'if (ring >= 4 && 浮游炮激光) hint("4 环浮游炮辅助激光：额外攻击掷骰（额外伤害修正 -7，合计 -8），固定单体。")',
          'if (ring >= 2) hint("2 环：可附赠给予 6m 内一名友方浮游炮（10 回合，可从其位置发射，修正 -1）；浮游炮持有者受击需进行一次施法属性豁免，失败浮游炮移除。" + (ring >= 6 ? "6 环：最多 2 个；主激光攻击前每有一道浮游炮激光命中目标，主激光额外 +1 优势、暴击阈值 -1，目标敏捷豁免 -1 劣势。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 魂舞烈音爆
  {
    schema: IR_SCHEMA,
    id: 'official.hun-wu-lie-yin-bao',
    name: '魂舞烈音爆',
    description:
      '4 环（龙，自身，1 动作）：自身受 150→175 威力无属性物理钝击状态伤害，随后物攻/物防/特攻/特防 +35、移动力 +2m 持续 10 回合；5 环 3m 内听得见的敌方感知豁免失败 5 层畏缩；6 环 1.5m 友方也获四维 +35→+15（描述为攻击/防御/特攻/特防 +15）并于其下回合额外 +2m 移动力。',
    meta: { ring: 4, power: 150, elemType: '无属性', psType: '物理', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      { name: '魂舞烈音爆', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 2 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 175 : ring >= 5 ? 165 : 150',
          'statusDamage(caster, p, { type: "无属性", aspect: "钝击" })',
          'attrMod(caster, "物攻", 35)',
          'attrMod(caster, "物防", 35)',
          'attrMod(caster, "特攻", 35)',
          'attrMod(caster, "特防", 35)',
          'status(caster, "魂舞烈音爆", 10)',
          'hint("魂舞烈音爆：自身受 " + p + " 威力无属性物理钝击状态伤害；获得物攻、物防、特攻、特防 +35、移动力 +2m，持续 10 回合。")',
          'if (ring >= 5) {',
          '  for (const c of allCreatures()) {',
          '    if (c.code !== caster.code && isEnemy(caster, c) && distance(caster, c) <= 3) {',
          '      if (!save(c, "感知").ok) status(c, "畏缩", 5)',
          '    }',
          '  }',
          '  hint("5 环：周围 3m 内听得见你声音的敌方（列表中选择范围外目标时请手动调整）感知豁免失败获 5 层畏缩。")',
          '}',
          'if (ring >= 6) {',
          '  for (const c of allCreatures()) {',
          '    if (c.code !== caster.code && isAlly(caster, c) && distance(caster, c) <= 1.5) {',
          '      attrMod(c, "物攻", 15)',
          '      attrMod(c, "物防", 15)',
          '      attrMod(c, "特攻", 15)',
          '      attrMod(c, "特防", 15)',
          '    }',
          '  }',
          '  hint("6 环：周围 1.5m 内友方获得物攻、物防、特攻、特防 +15，并在其下回合额外获得 +2m 移动力。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 魅力飞扑
  {
    schema: IR_SCHEMA,
    id: 'official.mei-li-fei-pu',
    name: '魅力飞扑',
    description:
      '1 环 80→140（妖精物理钝击，3m；2 环 4m、5 环 6m，1 动作 + 等量移动力）：不招致借机，受重力系数影响；3 环感知豁免失败 3 层迷离（6 环 5 层）；4 环敏捷豁免失败倒地；6 环可选择擒抱失败者。',
    meta: { ring: 1, power: 80, elemType: '妖精', psType: '物理', costPP: 30 },
    params: [
      { key: '擒抱', label: '6 环：对未通过敏捷豁免的目标选择直接擒抱', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const rng = ring >= 5 ? 6 : ring >= 2 ? 4 : 3',
          'hint("魅力飞扑：消耗等量移动力扑向 " + rng + "m 内目标（不招致借机，受重力系数影响）。")',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "妖精", aspect: "钝击", ignoreMissPenalty: true, upcastBonus: false })',
          '  if (ring >= 3 && !save(t, "感知").ok) status(t, "迷离", ring >= 6 ? 5 : 3)',
          '  if (ring >= 4 && !save(t, "敏捷").ok) {',
          '    status(t, "倒地", 1)',
          '    if (ring >= 6 && 擒抱) grapple(t, caster)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 魅惑之声
  {
    schema: IR_SCHEMA,
    id: 'official.mei-huo-zhi-sheng',
    name: '魅惑之声',
    description: '0 环戏法（妖精特殊，自身前方 3m 锥形，1 动作）：听得见你的目标感知豁免失败受 35 威力伤害并获 1 层迷离；听不见则自动通过。',
    meta: { ring: 0, power: 35, elemType: '妖精', psType: '特殊', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("魅惑之声：前方 3m 锥形范围内所有听得见你的目标（听不见者自动通过感知豁免）。")',
          'for (const t of targets) {',
          '  if (!save(t, "感知").ok) {',
          '    damage(t, 35, { type: "妖精", upcastBonus: false })',
          '    status(t, "迷离", 1)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 魅诱之声
  {
    schema: IR_SCHEMA,
    id: 'official.mei-you-zhi-sheng',
    name: '魅诱之声',
    description:
      '2 环 90→140（妖精特殊，12m 受威胁，1 动作）：感知豁免失败 3 层迷离（4 环另 3 层困惑，6 环 5 层改 10 层）；目标持有任意能力提升则豁免劣势且层数改 6（6 环 10）；6 环可改为目标点 3m 内所有敌方（修正 -2）。',
    meta: { ring: 2, power: 90, elemType: '妖精', psType: '特殊', costPP: 60 },
    params: [
      { key: '目标有属性提升', label: '目标持有任意能力变化等级提升：豁免劣势，层数改为 6（6 环 10）', type: 'bool', default: false },
      { key: '群体', label: '6 环：影响目标点周围 3m 所有敌方（伤害修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 140 : ring >= 4 ? 120 : 90',
          'const boost = 目标有属性提升',
          'const lus = ring >= 6 ? (boost ? 10 : 5) : (boost ? 6 : 3)',
          'const cus = ring >= 6 ? (boost ? 10 : 5) : (boost ? 6 : 3)',
          'for (const t of targets) {',
          '  const opts = { type: "妖精", modifier: ring >= 6 && 群体 ? -2 : 0, upcastBonus: false }',
          '  const r = damage(t, p, opts)',
          '  if (r.damage <= 0) continue',
          '  const svOpts = {}',
          '  if (boost) svOpts.dis = 1',
          '  if (!save(t, "感知", svOpts).ok) {',
          '    status(t, "迷离", lus)',
          '    if (ring >= 4) status(t, "困惑", cus)',
          '  }',
          '}',
          'if (ring >= 6 && 群体) hint("魅诱之声 6 环：目标点周围 3m 内所有敌方（列表请包含全部目标，伤害修正 -2）。")'
        ].join('\n')
      }
    ]
  },

  // 魑魅魍魉
  {
    schema: IR_SCHEMA,
    id: 'official.chi-mei-wang-liang',
    name: '魑魅魍魉',
    description:
      '3 环（幽灵，6m，1 动作，每短休 1 次；5 环 2 次）：指定地点周围 3m（4 环 4m）内敌方目标智力豁免失败特攻 -35（6 环 -55，豁免劣势），成功仍 -15（6 环 -25）。',
    meta: { ring: 3, power: 0, elemType: '幽灵', psType: '特殊', costPP: 90, maxCharge: 1, maxChargeByRing: { 5: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const drop = ring >= 6 ? 55 : 35',
          'const okDrop = ring >= 6 ? 25 : 15',
          'hint("魑魅魍魉：指定地点周围 " + (ring >= 4 ? "4" : "3") + "m 内所有敌方目标。")',
          'for (const t of targets) {',
          '  const svOpts = {}',
          '  if (ring >= 6) svOpts.dis = 1',
          '  const sv = save(t, "智力", svOpts)',
          '  attrMod(t, "特攻", sv.ok ? -okDrop : -drop)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 魔法反射
  {
    schema: IR_SCHEMA,
    id: 'official.mo-fa-fan-she',
    name: '魔法反射',
    description:
      '3 环（超能力，12m，1 反应）：看见 12m 内目标即将对另一目标使用种族招式时，反弹其所有不依赖攻击掷骰的效果与治疗效果（视为攻击者对自己使用）；职业法术不受影响；对高于本环位的招式需以施法关键属性进行 DC 10+对方环位的技术检定，成功则本招式不起效果。',
    meta: { ring: 3, power: 0, elemType: '超能力', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "reaction", -1)',
          'hint("魔法反射：1 反应（看见 12m 内一个目标即将对另一目标使用种族招式时）。反弹所有不依赖攻击掷骰的效果与治疗效果，视为攻击者对自己使用了该招式（请手动把被反弹的持续/治疗/状态效果以攻击者为目标重新结算）。职业法术不受影响；若对方招式环位高于本招式，则以施法关键属性进行 DC = 10 + 对方环位的技术检定，成功则魔法反射不起效果。")'
        ].join('\n')
      }
    ]
  },

  // 魔法叶
  {
    schema: IR_SCHEMA,
    id: 'official.mo-fa-ye',
    name: '魔法叶',
    description:
      '2 环 105→140（草特殊挥砍，12m 受威胁，1 动作）：原始掷骰至少为 5；3 环对专注目标 +1，打断后其 1 回合无法专注；4 环类似魔法飞弹可寻路并无视掩护；5 环智力豁免失败 3 层困惑（专注目标豁免劣势且改 5 层）；6 环对专注目标 +1.5，打断后 3 回合每回合 100 状态伤害。',
    meta: { ring: 2, power: 105, elemType: '草', psType: '特殊', costPP: 60 },
    params: [
      { key: '目标专注中', label: '目标正处于专注状态（3 环起伤害修正 +1，6 环 +1.5）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 105, 110, 120, 130, 140][ring] ?? 105',
          'const conc = 目标专注中',
          'let mod = 0',
          'if (conc && ring >= 3) mod += ring >= 6 ? 1.5 : 1',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "草", aspect: "挥砍", naturalFloor: 5, modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 5) {',
          '    const svOpts = {}',
          '    if (conc) svOpts.dis = 1',
          '    if (!save(t, "智力", svOpts).ok) status(t, "困惑", conc ? 5 : 3)',
          '  }',
          '}',
          'if (conc && ring >= 3) hint("魔法叶：目标专注被打断后，在接下来 " + (ring >= 6 ? "3 回合内无法再次专注，且每回合开始体质豁免失败受 100 威力无属性特殊状态伤害（来源为目标自己）；可被高等复原术解除" : "1 回合内无法再次进入专注（可被次级复原术解除）") + "。")',
          'if (ring >= 4) hint("4 环：可自动寻路命中，无视阻挡与掩护（类似魔法飞弹）。")'
        ].join('\n')
      }
    ]
  },

  // 魔法火焰
  {
    schema: IR_SCHEMA,
    id: 'official.mo-fa-huo-yan',
    name: '魔法火焰',
    description:
      '1 环 70→140（火特殊，12m 受威胁，1 动作）：智力豁免失败特攻 -20（6 环 -35）；2 环起目标对此专注豁免劣势；3 环起施法属性技术检定（DC 12+环位）成功可选效果：智力豁免劣势 / 自身特攻 +25（每短休一次）/ 追加魅力豁免失败获 3 层状态 / 伤害 +0.5；4 环检定 ≥20 下回合优势；5 环 ≥25 可选两个效果；6 环效果升级。',
    meta: { ring: 1, power: 70, elemType: '火', psType: '特殊', costPP: 30 },
    params: [
      { key: '检定成功', label: '3 环起：施法属性技术检定（DC 12+环位）成功', type: 'bool', default: false },
      { key: '效果选择', label: '检定成功的效果：智力劣势 / 特攻提升 / 追加灼伤 / 伤害加成', type: 'string', default: '伤害加成' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const ok = ring >= 3 && 检定成功',
          'let mod = 0',
          'if (ok && 效果选择 === "伤害加成") mod += ring >= 6 ? 0.75 : 0.5',
          'for (const t of targets) {',
          '  const svOpts = {}',
          '  if (ok && 效果选择 === "智力劣势") svOpts.dis = 1',
          '  const r = damage(t, p, { type: "火", modifier: mod, upcastBonus: false })',
          '  if (r.damage > 0) {',
          '    if (!save(t, "智力", svOpts).ok) attrMod(t, "特攻", ring >= 6 ? -35 : -20)',
          '    if (ring >= 2) hint("2 环：目标因本招式进行的专注豁免具有劣势。")',
          '    if (ok && 效果选择 === "追加灼伤") {',
          '      if (!save(t, "魅力").ok) status(t, "灼伤", ring >= 6 ? 5 : 3)',
          '    }',
          '  }',
          '}',
          'if (ok && 效果选择 === "特攻提升") {',
          '  attrMod(caster, "特攻", ring >= 6 ? 35 : 25)',
          '  hint("魔法火焰：技术检定成功 → 自身特攻 +" + (ring >= 6 ? 35 : 25) + "（每短休仅可触发一次）。")',
          '}',
          'if (ring >= 3) hint("魔法火焰：技术检定 DC " + (12 + ring) + "（4 环检定 ≥20 则下一回合该检定优势；5 环 ≥25 可选两个不同效果；6 环成功效果升级）。")'
        ].join('\n')
      }
    ]
  },

  // 魔法炸弹
  {
    schema: IR_SCHEMA,
    id: 'official.mo-fa-zha-dan',
    name: '魔法炸弹',
    description:
      '3 环 150→190（力场特殊，12m 受威胁，1 动作；6 环 5 回合冷却）：目标点 3m（5 环 4m）内目标敏捷豁免失败受伤并 3 层破防，成功 -2；4 环起产生魔爆区域 5 回合（回合开始/首次进入 50 威力力场特殊状态伤害，感知失败 3 层破防）；6 环区域内破防/共振不自然衰减、受伤获 1 层破防。',
    meta: { ring: 3, power: 150, elemType: '力场', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 150, 165, 180, 190][ring] ?? 150',
          'const rad = ring >= 5 ? 4 : 3',
          'hint("魔法炸弹：目标点 " + rad + "m 半径内所有目标。")',
          'for (const t of targets) {',
          '  const sv = save(t, "敏捷")',
          '  if (!sv.ok) {',
          '    damage(t, p, { type: "力场", upcastBonus: false })',
          '    status(t, "破防", 3)',
          '  } else {',
          '    damage(t, p, { type: "力场", modifier: -2, upcastBonus: false })',
          '  }',
          '}',
          'if (ring >= 4) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "魔爆区域", radius: rad, center: centerPt, rounds: 5, maxPerOwner: 1 })',
          '  hint("魔爆区域 5 回合：" + rad + "m 内目标回合开始或每回合首次进入时受 50 威力力场特殊状态伤害，感知豁免失败获 3 层破防" + (ring >= 6 ? "；区域内目标破防/共振不会自然减少，受伤时获得 1 层破防" : "") + "。")',
          '}',
          'if (ring >= 6) {',
          '  setCooldown(caster, moveName, 5)',
          '  hint("6 环：本招式改为 5 回合冷却（不再受每短休一次限制）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 魔法粉
  {
    schema: IR_SCHEMA,
    id: 'official.mo-fa-fen',
    name: '魔法粉',
    description:
      '2 环（超能力，6m 受威胁，1 动作）：目标魅力豁免（可主动失败）失败陷入「魔法粉」1 分钟（视为诅咒，可被移除诅咒/高等复原术解除）；状态下计算属性相克时额外获得一次超能力属性修正。',
    meta: { ring: 2, power: 0, elemType: '超能力', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '魔法粉', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, tags: ['诅咒'] }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (save(t, "魅力").ok) {',
          '    hint("魔法粉：" + t.name + " 通过魅力豁免，未受影响。")',
          '    continue',
          '  }',
          '  status(t, "魔法粉", 10)',
          '  hint("魔法粉：" + t.name + " 获得「魔法粉」状态 1 分钟（视为诅咒，可被移除诅咒/高等复原术解除）；计算属性相克时额外追加一次超能力属性修正（请手动核对）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 魔法闪耀
  {
    schema: IR_SCHEMA,
    id: 'official.mo-fa-shan-yao',
    name: '魔法闪耀',
    description:
      '3 环 125→150（妖精特殊，前方 6m 锥形，1 动作）：感知豁免失败受伤、成功 -2；4 环失败若体质豁免再失败获目盲 1 回合；5 环可选 12m 锥形或自身 4m 环绕；6 环失败者复制迷离层数（最多 10）或获 2 层，攻击 ≥10 层迷离目标优势且目标豁免劣势。',
    meta: { ring: 3, power: 125, elemType: '妖精', psType: '特殊', costPP: 90 },
    params: [
      { key: '十二米锥形', label: '5 环：改用前方 12m 锥形范围（否则自身周围 4m 环绕）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 125, 125, 140, 150][ring] ?? 125',
          'hint("魔法闪耀：" + (ring >= 5 ? (十二米锥形 ? "前方 12m 锥形" : "自身周围 4m 环绕") : "前方 6m 锥形") + "范围内所有目标。")',
          'for (const t of targets) {',
          '  const svOpts = {}',
          '  if (ring >= 6 && (Number(t.status("迷离")) || 0) >= 10) svOpts.dis = 1',
          '  const sv = save(t, "感知", svOpts)',
          '  const opts = { type: "妖精", modifier: sv.ok ? -2 : 0, upcastBonus: false }',
          '  if (ring >= 6 && (Number(t.status("迷离")) || 0) >= 10) opts.adv = 1',
          '  damage(t, p, opts)',
          '  if (!sv.ok) {',
          '    if (ring >= 4 && !save(t, "体质").ok) status(t, "目盲", 1)',
          '    if (ring >= 6) {',
          '      const cur = Number(t.status("迷离")) || 0',
          '      if (cur > 0) status(t, "迷离", Math.min(10, cur))',
          '      else status(t, "迷离", 2)',
          '    }',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 鲜花防守
  {
    schema: IR_SCHEMA,
    id: 'official.xian-hua-fang-shou',
    name: '鲜花防守',
    description:
      '3 环（草，自身，1 动作，每短休 1 次；5 环 2 次）：你与 3m（4 环 6m）内友方特防 +35（6 环 +55）；可只强化一名友方使其 +45（6 环 +65）。',
    meta: { ring: 3, power: 0, elemType: '草', psType: '特殊', costPP: 90, maxCharge: 1, maxChargeByRing: { 5: 2 }, chargeAt: '每短休' },
    params: [
      { key: '仅一名目标', label: '仅强化一名友方（可为自己）：特防 +45（6 环 +65）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const rad = ring >= 4 ? 6 : 3',
          'if (仅一名目标) {',
          '  const up = ring >= 6 ? 65 : 45',
          '  for (const t of targets) {',
          '    attrMod(t, "特防", up)',
          '    hint("鲜花防守（单体）：" + t.name + " 特防 +" + up + "。")',
          '  }',
          '} else {',
          '  const up = ring >= 6 ? 55 : 35',
          '  for (const t of targets) {',
          '    if (t.code === caster.code || isAlly(caster, t)) {',
          '      attrMod(t, "特防", up)',
          '    }',
          '  }',
          '  hint("鲜花防守：你与 " + rad + "m 内所有友方特防 +" + up + "。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 鳃咬
  {
    schema: IR_SCHEMA,
    id: 'official.sai-yao',
    name: '鳃咬',
    description:
      '2 环 110→175（水物理穿刺，触及，1 动作）：先攻先于目标伤害修正 +0.5；3 环起敏捷豁免失败 2 层潮湿；4 环失败再物防 -20；5 环可消耗移动力每 1m +0.1（至多 +2）；6 环若目标自上回合未被你影响则攻击优势且 +1。',
    meta: { ring: 2, power: 110, elemType: '水', psType: '物理', costPP: 60 },
    params: [
      { key: '先攻在先', label: '你的先攻排序先于目标（伤害修正 +0.5）', type: 'bool', default: false },
      { key: '消耗移动力', label: '5 环：额外消耗的移动力米数（每 1m 伤害修正 +0.1，至多 +2）', type: 'number', default: 0 },
      { key: '上回合未被你影响', label: '6 环：目标自上回合开始未被你的任何招式攻击或影响（攻击优势且 +1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'let mod = 先攻在先 ? 0.5 : 0',
          'if (ring >= 5) mod += Math.min(2, 0.1 * Math.max(0, Number(消耗移动力) || 0))',
          'if (ring >= 6 && 上回合未被你影响) mod += 1',
          'for (const t of targets) {',
          '  const opts = { type: "水", aspect: "穿刺", modifier: mod, upcastBonus: false }',
          '  if (ring >= 6 && 上回合未被你影响) opts.adv = 1',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 3 && !save(t, "敏捷").ok) {',
          '    status(t, "潮湿", 2)',
          '    if (ring >= 4) attrMod(t, "物防", -20)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 鳞射
  {
    schema: IR_SCHEMA,
    id: 'official.lin-she',
    name: '鳞射',
    description:
      '1 环（龙物理穿刺，12m 受威胁，1 动作）：1+1d4 片（4 环 2+1d4）每片 25→35 威力，射后获得移动力 +2m 3 回合、每片自身物防 -5；2 环移动力变为每片 +1m；3 环目标体质豁免失败每受 1 次伤害获 1 层流血（至多 10）；6 环附赠/物防上限 -15/移动至少 +4m/失败获每击 1 层畏缩。',
    meta: { ring: 1, power: 25, elemType: '龙', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '鳞射·迅捷', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 2 },
      { name: '鳞射·飞扬', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 4 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 25, 30, 35, 35, 35, 35][ring] ?? 25',
          'const n = (ring >= 4 ? 2 : 1) + randInt(1, 4)',
          'hint("鳞射：共射出 " + n + " 片鳞片（每片 " + p + " 威力龙物理穿刺，各自掷骰）。")',
          'if (targets.length > 0) {',
          '  const main = targets[0]',
          '  let hits = 0',
          '  for (let i = 0; i < n; i++) {',
          '    const r = damage(main, p, { type: "龙", aspect: "穿刺", upcastBonus: false })',
          '    if (r.damage > 0) hits += 1',
          '  }',
          '  if (ring >= 3 && hits > 0) {',
          '    if (!save(main, "体质").ok) {',
          '      status(main, "流血", Math.min(10, hits))',
          '      if (ring >= 6) status(main, "畏缩", hits)',
          '    }',
          '  }',
          '}',
          'const defDown = ring >= 6 ? Math.min(15, 5 * n) : 5 * n',
          'attrMod(caster, "物防", -defDown)',
          'let mv = 2',
          'if (ring >= 2) mv = n',
          'if (ring >= 6) mv = Math.max(4, mv)',
          'status(caster, mv >= 4 ? "鳞射·飞扬" : "鳞射·迅捷", 3)',
          'hint("鳞射：获得移动力 +" + mv + "m（3 回合，刷新不叠加）；自身物防 -" + defDown + "（" + n + " 片）。")',
          'if (ring >= 6) hint("6 环：物防下降最多 -15；移动力加成至少 +4m。")'
        ].join('\n')
      }
    ]
  },

  // 鸣雷风暴
  {
    schema: IR_SCHEMA,
    id: 'official.ming-lei-feng-bao',
    name: '鸣雷风暴',
    description:
      '3 环（电，自身，1 动作，专注至多 1 分钟，每短休 1 次）：60m 内下雨 5 层、起风 8 层（6 环下雨 10 层），覆盖 30m 电气场地 5 层（6 环 10 层）；失去专注消失；6 环专注期间每回合可 1 动作不耗 PP 使用一次 3 环打雷。',
    meta: { ring: 3, power: 0, elemType: '电', psType: '特殊', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'concentrate(caster)',
          'env.set("下雨", ring >= 6 ? 10 : 5)',
          'env.set("起风", 8)',
          'const centerPt = { x: caster.x, y: caster.y }',
          'zone.create({ name: "电气场地", radius: 30, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'hint("鸣雷风暴：60m 内下雨 " + (ring >= 6 ? 10 : 5) + " 层、起风 8 层，覆盖 30m 电气场地 " + (ring >= 6 ? 10 : 5) + " 层；失去专注时天气与场地消失。")',
          'if (ring >= 6) hint("6 环：专注期间每回合一次可用 1 动作不耗 PP 使用一次 3 环打雷（不受使用次数限制）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) hint("鸣雷风暴专注结束：下雨、起风与电气场地消失（请手动移除）。")'
        ].join('\n')
      }
    ]
  },

  // 鸩毒魔匕
  {
    schema: IR_SCHEMA,
    id: 'official.zhen-du-mo-bi',
    name: '鸩毒魔匕',
    description:
      '1 环 85→175（毒物理挥砍，触及，1 动作）：体质豁免失败 2 层中毒；2 环预备时自动获得「鸩毒魔匕：普通攻击」；3 环命中带中毒（剧毒记 20）目标记录其层数（至下回合结束，普通攻击命中者体质失败获其一半）；4 环再体质失败 2 层腐蚀；5 环同记录腐蚀（与 3 环仅一个生效，6 环可同时）。',
    meta: { ring: 1, power: 85, elemType: '毒', psType: '物理', costPP: 30 },
    params: [],
    vars: [
      { key: '记录中毒', label: '记录的半层中毒数（普通攻击命中胆怯者体质失败时施加）', scope: 'caster', initial: 0, lifetime: 'cast' },
      { key: '记录腐蚀', label: '记录的半层腐蚀数', scope: 'caster', initial: 0, lifetime: 'cast' }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const prePoison = Number(t.status("中毒")) || 0',
          '  const preCorr = Number(t.status("腐蚀")) || 0',
          '  const r = damage(t, p, { type: "毒", aspect: "挥砍", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (!save(t, "体质").ok) status(t, "中毒", 2)',
          '  if (ring >= 4 && !save(t, "体质").ok) status(t, "腐蚀", 2)',
          '  if (ring >= 3 && prePoison > 0) {',
          '    vars.记录中毒 = Math.floor(Math.min(20, prePoison) / 2)',
          '    hint("鸩毒魔匕 3 环：记录 " + t.name + " 中毒层数 " + prePoison + " → 至你下回合结束，被「鸩毒魔匕：普通攻击」攻击的目标体质豁免失败获 " + vars.记录中毒 + " 层中毒。")',
          '  }',
          '  if (ring >= 5 && preCorr > 0) {',
          '    vars.记录腐蚀 = Math.floor(Math.min(20, preCorr) / 2)',
          '    hint("鸩毒魔匕 5 环：记录 " + t.name + " 腐蚀层数 " + preCorr + " → 至你下回合结束，被「鸩毒魔匕：普通攻击」攻击的目标体质豁免失败获 " + vars.记录腐蚀 + " 层腐蚀" + (ring >= 6 ? "（6 环可与中毒记录同时生效）。" : "（与 3 环记录只能同时起效一个）。"))',
          '  }',
          '}',
          'if (ring >= 2) hint("2 环：预备本招式时自动获得相同环位固有招式「鸩毒魔匕：普通攻击」，解除预备自动移除。")'
        ].join('\n')
      }
    ]
  },

  // 鸩毒魔匕：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.zhen-du-mo-bi-pu-tong-gong-ji',
    name: '鸩毒魔匕：普通攻击',
    description: '2 环 110→175（毒物理挥砍，触及，1 攻击动作）：视为近战徒手/近战武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '毒', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) damage(t, p, { type: "毒", aspect: "挥砍", upcastBonus: false })'
        ].join('\n')
      }
    ]
  },

  // 黏黏网
  {
    schema: IR_SCHEMA,
    id: 'official.nian-nian-wang',
    name: '黏黏网',
    description:
      '3 环（虫，12m，1 动作）：指定点周围 3m 黏黏网 10 回合（困难地形，可被点燃）；范围内目标敏捷豁免失败移动力 -2m 3 回合（可叠加，最多 -10m，每次叠加刷新；回合开始/首次进入再豁免）；可用 1 动作或协助对抗减少 4m；同施术者同时 1 片。',
    meta: { ring: 3, power: 0, elemType: '虫', psType: '特殊', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '黏黏网·迟滞', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "黏黏网", radius: 3, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'hint("黏黏网：指定点周围 3m 区域 10 回合（困难地形，可被火属性攻击点燃为 1 回合着火地表；同一施术者同时 1 片）。")',
          'for (const t of targets) {',
          '  if (!save(t, "敏捷").ok) status(t, "黏黏网·迟滞", 3)',
          '}',
          'hint("移动力下降可叠加（每层 -2m，至多 -10m，每次叠加刷新至 3 回合）；目标回合开始或首次进入时再豁免；可用 1 动作或协助进行力量/敏捷对抗（对抗施法者施法属性检定），成功减少 4m，到 0 移除。")'
        ].join('\n')
      }
    ]
  },

  // 黑暗降临
  {
    schema: IR_SCHEMA,
    id: 'official.hei-an-jiang-lin',
    name: '黑暗降临',
    description:
      '1 环（黯蚀，6m，1 动作）：魅力豁免失败 5 层诅咒；3 环 10 层；5 环 20 层且成功也 5 层；升环每环豁免 DC +1。',
    meta: { ring: 1, power: 0, elemType: '黯蚀', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const layers = ring >= 5 ? 20 : ring >= 3 ? 10 : 5',
          'for (const t of targets) {',
          '  const sv = save(t, "魅力")',
          '  if (!sv.ok) status(t, "诅咒", layers)',
          '  else if (ring >= 5) status(t, "诅咒", 5)',
          '}',
          'if (ring > 1) hint("升环：豁免 DC 每环 +1（当前 +" + (ring - 1) + "）。")'
        ].join('\n')
      }
    ]
  },

  // 鼓击
  {
    schema: IR_SCHEMA,
    id: 'official.gu-ji',
    name: '鼓击',
    description:
      '1 环 50→110（草物理钝击，12m 受威胁，1 动作）：目标敏捷豁免失败倒地；3 环起失败束缚（每回合力量豁免/协助可解除，同时仅束缚 1 个，6 环不限）；4 环可选对目标周围 1.5m 其他敌对目标也攻击（修正 -4，失败倒地不束缚）；5 环对倒地或束缚目标 +1。',
    meta: { ring: 1, power: 50, elemType: '草', psType: '物理', costPP: 30 },
    params: [
      { key: '周围溅射', label: '4 环：对目标周围 1.5m 内除目标外所有敌对目标也进行攻击（修正 -4，失败倒地不束缚）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 50, 70, 85, 95, 100, 110][ring] ?? 50',
          'if (targets.length > 0) {',
          '  const main = targets[0]',
          '  let mod = 0',
          '  if (ring >= 5 && (main.hasStatus("倒地") || main.hasStatus("束缚"))) mod = 1',
          '  const r = damage(main, p, { type: "草", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (!save(main, "敏捷").ok) {',
          '    status(main, "倒地", 1)',
          '    if (ring >= 3) status(main, "束缚", 1)',
          '  }',
          '}',
          'if (ring >= 4 && 周围溅射 && targets.length > 1) {',
          '  for (let i = 1; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    if (isAlly(caster, t)) continue',
          '    damage(t, p, { type: "草", aspect: "钝击", modifier: -4, upcastBonus: false })',
          '    if (!save(t, "敏捷").ok) status(t, "倒地", 1)',
          '  }',
          '}',
          'hint("鼓击：选定地面上或低空目标；3 环束缚每回合开始可力量豁免解除，队友可协助；2 环起攻击远程倒地目标优势。" + (ring >= 5 ? " 5 环：攻击倒地或束缚目标伤害修正 +1。" : "") + (ring >= 6 ? " 6 环：同时束缚目标数不限；倒地目标对脱离束缚的豁免/检定劣势。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 鼠数儿
  {
    schema: IR_SCHEMA,
    id: 'official.shu-shu-er',
    name: '鼠数儿',
    description:
      '1 环（一般，触及，1 动作）：你对目标进行一次徒手普通攻击，目标触及内任意数量盟友可立即各以 1 反应进行一次徒手普通攻击；2 环起目标结束后智力豁免失败每次受伤获 1 层看破（5 环 2 层，≥5 次攻击则豁免劣势）；3 环你可用数次徒手攻击；4 环盟友可用武器普通攻击；5 环起盟友可拆反应。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [
      { key: '受到攻击次数', label: '本招式期间目标受到的总攻击次数（用于 2/5 环看破）', type: 'number', default: 1 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const hits = Math.max(0, Math.floor(Number(受到攻击次数) || 0))',
          'hint("鼠数儿：你对目标进行一次徒手普通攻击；随后处于目标触及范围内的任意数量盟友可立即以 1 个反应各进行一次徒手普通攻击" + (ring >= 3 ? "；3 环：你可使用数次徒手普通攻击（如同把 1 动作拆成数个攻击动作）" : "") + (ring >= 4 ? "；4 环：盟友可用武器普通攻击" : "") + (ring >= 6 ? "；6 环：盟友可把 1 反应拆成数个攻击动作" : "") + "。")',
          'for (const t of targets) {',
          '  if (ring < 2 || hits <= 0) continue',
          '  const svOpts = {}',
          '  if (ring >= 5 && hits >= 5) svOpts.dis = 1',
          '  if (!save(t, "智力", svOpts).ok) status(t, "看破", hits * (ring >= 5 ? 2 : 1))',
          '}'
        ].join('\n')
      }
    ]
  },

  // 齿轮飞盘
  {
    schema: IR_SCHEMA,
    id: 'official.chi-lun-fei-pan',
    name: '齿轮飞盘',
    description:
      '1 环（钢物理挥砍，6m 受威胁，4 环 12m，1 动作）：掷 2 枚齿轮各 45→80 威力；2 环同一目标受 ≥2 次伤害则敏捷豁免失败束缚 2 回合；3 环每次伤害敏捷失败移动力 -4m 1 回合；5 环附赠多掷 1 枚（修正 -1）；6 环束缚目标回合开始受 150 钢物理挥砍状态伤害。',
    meta: { ring: 1, power: 45, elemType: '钢', psType: '物理', costPP: 30 },
    params: [
      { key: '附赠多掷', label: '5 环：额外使用 1 附赠动作多掷 1 枚齿轮（伤害修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 45, 50, 60, 70, 75, 80][ring] ?? 45',
          'if (targets.length > 0) {',
          '  const main = targets[0]',
          '  let hits = 0',
          '  for (let i = 0; i < 2; i++) {',
          '    const r = damage(main, p, { type: "钢", aspect: "挥砍", upcastBonus: false })',
          '    if (r.hit || r.damage > 0) hits += 1',
          '    if (ring >= 3 && !save(main, "敏捷").ok) hint("齿轮飞盘 3 环：" + main.name + " 移动力 -4m 1 回合（请手动处理）。")',
          '  }',
          '  if (ring >= 5 && 附赠多掷) {',
          '    resource(caster, "bonusAction", -1)',
          '    const r3 = damage(main, p, { type: "钢", aspect: "挥砍", modifier: -1, upcastBonus: false })',
          '    if (r3.hit || r3.damage > 0) hits += 1',
          '  }',
          '  if (ring >= 2 && hits >= 2 && !save(main, "敏捷").ok) status(main, "束缚", 2)',
          '}',
          'if (ring >= 6) hint("6 环：处于本招式束缚状态的目标每回合开始时（先于解除检定）受 150 威力钢物理挥砍状态伤害。")'
        ].join('\n')
      }
    ]
  },

  // 龙之俯冲
  {
    schema: IR_SCHEMA,
    id: 'official.long-zhi-fu-chong',
    name: '龙之俯冲',
    description:
      '2 环 90→140（龙物理钝击，6m，1 动作 + 6m 移动力）：不招致借机、不受受威胁影响，至少 3m 高地加值；感知豁免失败 2 层畏缩（3 环 3 层、6 环 5 层）；3 环起可击退 3m；4 环落点触及其他目标也受伤（修正 -2）；5 环移动力按实际距离消耗；6 环落点目标也获畏缩且全部受伤目标敏捷失败倒地。',
    meta: { ring: 2, power: 90, elemType: '龙', psType: '物理', costPP: 60 },
    params: [
      { key: '落点其他目标', label: '4 环：落点触及范围内的其他目标也受攻击（修正 -2，不触发其他效果）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 110, 120, 130, 140][ring] ?? 90',
          'let mod = 0',
          'if (ring >= 4 && 落点其他目标) mod -= 2',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const main = i === 0',
          '  if (!main && !(ring >= 4 && 落点其他目标)) continue',
          '  if (!main && ring >= 5 && isAlly(caster, t)) continue',
          '  const r = damage(t, p, { type: "龙", aspect: "钝击", modifier: main ? 0 : mod, ignoreMissPenalty: true, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  const wis = save(t, "感知")',
          '  if (main || ring >= 6) {',
          '    if (!wis.ok) status(t, "畏缩", ring >= 6 ? 5 : ring >= 3 ? 3 : 2)',
          '  }',
          '  if (main && ring >= 3 && !wis.ok) hint("龙之俯冲 3 环：可击退 " + t.name + " 至多 3m（请手动执行）。")',
          '  if (ring >= 6 && !save(t, "敏捷").ok) status(t, "倒地", 1)',
          '}',
          'hint("龙之俯冲：不招致借机、不受受威胁影响，享受至少 3m 高地加值；5 环起按实际距离消耗移动力。" + (ring >= 4 ? " 4 环起可在钝击/挥砍/穿刺中任选性相（默认钝击）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 龙之波动
  {
    schema: IR_SCHEMA,
    id: 'official.long-zhi-bo-dong',
    name: '龙之波动',
    description:
      '1 环 80→140（龙特殊，12m 受威胁，1 动作）：2 环起受伤者感知豁免失败 2 层畏缩（4 环 3 层；5 环若攻击前已有 ≥3 层则改 6 层）；3 环可用攻击动作；6 环可改前方 1m×12m 区域（敏捷豁免成功 -3 / 失败 -1）。',
    meta: { ring: 1, power: 80, elemType: '龙', psType: '特殊', costPP: 30 },
    params: [
      { key: '六环线形', label: '6 环：改为前方 1m×12m 区域所有目标（敏捷豁免失败 -1 / 成功 -3）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'if (ring >= 6 && 六环线形) {',
          '  hint("龙之波动 6 环：前方 1m 宽 12m 长范围内所有目标（敏捷豁免失败修正 -1，成功修正 -3）。")',
          '  for (const t of targets) {',
          '    const sv = save(t, "敏捷")',
          '    damage(t, p, { type: "龙", modifier: sv.ok ? -3 : -1, upcastBonus: false })',
          '  }',
          '} else {',
          '  for (const t of targets) {',
          '    const pre = Number(t.status("畏缩")) || 0',
          '    const r = damage(t, p, { type: "龙", upcastBonus: false })',
          '    if (r.damage <= 0) continue',
          '    if (ring >= 2 && !save(t, "感知").ok) {',
          '      let lay = ring >= 4 ? 3 : 2',
          '      if (ring >= 5 && pre >= 3) lay = 6',
          '      status(t, "畏缩", lay)',
          '    }',
          '  }',
          '}',
          'if (ring >= 3) hint("3 环起可用攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 龙击枪
  {
    schema: IR_SCHEMA,
    id: 'official.long-ji-qiang',
    name: '龙击枪',
    description:
      '1 环 85→175（龙物理穿刺，触及，1 动作）：感知豁免失败 2 层畏缩（5 环 3 层）；2 环预备时自动获得「龙击枪：普通攻击」；3 环使用后触击 +0.5m（至多 +1.5m，2 回合，刷新）；4 环效果期间普通攻击可作借机；6 环畏缩目标在触及内时来自其的伤害 -2，普通攻击命中使其 +1 层畏缩。',
    meta: { ring: 1, power: 85, elemType: '龙', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "龙", aspect: "穿刺", upcastBonus: false })',
          '  if (r.hit && !save(t, "感知").ok) status(t, "畏缩", ring >= 5 ? 3 : 2)',
          '}',
          'if (ring >= 2) hint("2 环：预备本招式时自动获得相同环位固有招式「龙击枪：普通攻击」，解除预备自动移除。")',
          'if (ring >= 3) hint("3 环：使用本招式或「龙击枪：普通攻击」后，你使用二者的触及 +0.5m（最多叠加至 +1.5m），持续 2 回合，叠加刷新。")',
          'if (ring >= 4) hint("4 环：3 环效果期间「龙击枪：普通攻击」可作为借机攻击使用（无视环位限制）。")',
          'if (ring >= 6) hint("6 环：触及内有被你本招式畏缩的敌人时，来自它们以外来源的伤害修正 -2（含状态伤害）；「龙击枪：普通攻击」命中这些目标时使其 +1 层畏缩（不视作本招式附加）。")'
        ].join('\n')
      }
    ]
  },

  // 龙击枪：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.long-ji-qiang-pu-tong-gong-ji',
    name: '龙击枪：普通攻击',
    description: '2 环 110→175（龙物理穿刺，触及，1 攻击动作）：视为近战徒手/近战武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '龙', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) damage(t, p, { type: "龙", aspect: "穿刺", upcastBonus: false })'
        ].join('\n')
      }
    ]
  },

  // 龙吟箭
  {
    schema: IR_SCHEMA,
    id: 'official.long-yin-jian',
    name: '龙吟箭',
    description:
      '1 环 80→140（龙物理穿刺，12m 受威胁，1 动作）：视为远程武器普通攻击；2 环感知豁免失败 3 层畏缩（5 环 5 层）；3 环起可用攻击动作；4 环主目标周围 3m 其他敌方感知失败也获同层畏缩；6 环主目标豁免劣势，所有获畏缩者立即进行畏缩转震慑豁免（DC=层数+15）。',
    meta: { ring: 1, power: 80, elemType: '龙', psType: '物理', costPP: 30 },
    params: [
      { key: '周围目标', label: '4 环：主目标周围 3m 内其他敌方（列表第 2 个起，感知豁免失败获同层畏缩）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const lay = ring >= 5 ? 5 : 3',
          'let mainFail = false',
          'if (targets.length > 0) {',
          '  const main = targets[0]',
          '  damage(main, p, { type: "龙", aspect: "穿刺", upcastBonus: false })',
          '  const svOpts = {}',
          '  if (ring >= 6) svOpts.dis = 1',
          '  if (ring >= 2 && !save(main, "感知", svOpts).ok) {',
          '    status(main, "畏缩", lay)',
          '    mainFail = true',
          '    if (ring >= 6) {',
          '      const n = Number(main.status("畏缩")) || 0',
          '      if (!save(main, "感知", { dc: n + 15 }).ok) hint("龙吟箭 6 环：" + main.name + " 畏缩转震慑豁免失败（不足 20 层时全部畏缩层数消失，请手动转为震慑）。")',
          '    }',
          '  }',
          '}',
          'if (ring >= 4 && 周围目标 && mainFail) {',
          '  for (let i = 1; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    if (isAlly(caster, t)) continue',
          '    if (!save(t, "感知").ok) {',
          '      status(t, "畏缩", lay)',
          '      if (ring >= 6) {',
          '        const n = Number(t.status("畏缩")) || 0',
          '        if (!save(t, "感知", { dc: n + 15 }).ok) hint("龙吟箭 6 环：" + t.name + " 畏缩转震慑豁免失败。")',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("龙吟箭视为一次远程武器普通攻击" + (ring >= 3 ? "；3 环起可用攻击动作施放" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 龙声鼓舞
  {
    schema: IR_SCHEMA,
    id: 'official.long-sheng-gu-wu',
    name: '龙声鼓舞',
    description:
      '2 环（龙，自身，1 动作，每短休 1 次；4 环 2 次、6 环 3 次）：6m 内友方（含自己）3 回合内下一次攻击优势（6 环 +2 优势且命中减值无效）；龙属性或 ≥30 龙一致加成者暴击阈值 -1（6 环 -2）；4 环起移动力 +3m（龙 5m）3 回合并驱散一组负面状态；6 环移动力加成及驱散。',
    meta: { ring: 2, power: 0, elemType: '龙', psType: '特殊', costPP: 60, maxCharge: 1, maxChargeByRing: { 4: 2, 6: 3 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '龙声鼓舞·迅捷', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 3 },
      { name: '龙声鼓舞·飞扬', accumulate: false, stack: 3, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: 5 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (!(t.code === caster.code || isAlly(caster, t))) continue',
          '  const dragon = (t.types || []).indexOf("龙") >= 0',
          '  const op = { adv: ring >= 6 ? 2 : 1, uses: 1 }',
          '  if (dragon) op.critThreshold = ring >= 6 ? 18 : 19',
          '  if (ring >= 6) op.ignoreMissPenalty = true',
          '  nextAttackMod(t, op)',
          '  if (ring >= 4) {',
          '    status(t, dragon ? "龙声鼓舞·飞扬" : "龙声鼓舞·迅捷", 3)',
          '    removeStatus(t, "瞌睡", 20)',
          '    removeStatus(t, "困惑", 20)',
          '    removeStatus(t, "畏缩", 20)',
          '    removeStatus(t, "恍惚", 20)',
          '    removeStatus(t, "迷离", 20)',
          '    removeStatus(t, "睡眠")',
          '    removeStatus(t, "混乱")',
          '    removeStatus(t, "震慑")',
          '    removeStatus(t, "恐慌")',
          '    removeStatus(t, "魅惑")',
          '  }',
          '}',
          'hint("龙声鼓舞：6m 内友方 " + (ring >= 4 ? "移动力 +" + "3m（龙属性或 ≥30 龙一致 +5m）3 回合，" : "") + "3 回合内下一次攻击 " + (ring >= 6 ? "+2 优势且命中减值无效" : "优势") + "；龙属性或 ≥30 龙一致加成的目标暴击阈值 " + (ring >= 6 ? "-2" : "-1") + "（4 环起已自动驱散一组负面状态）。")'
        ].join('\n')
      }
    ]
  },

  // 龙尾
  {
    schema: IR_SCHEMA,
    id: 'official.long-wei',
    name: '龙尾',
    description:
      '2 环 110→175（龙物理钝击，触及，1 动作或 1 附赠动作）：力量豁免失败受伤并被击退至多 3m；附赠动作施放伤害修正 -2（6 环附赠改为每环 15 PP）；4 环再感知豁免失败 5 层畏缩；6 环以动作施放可回旋横扫触及内所有目标（修正 -2）。',
    meta: { ring: 2, power: 110, elemType: '龙', psType: '物理', costPP: 60 },
    params: [
      { key: '附赠施放', label: '2 环：改用 1 附赠动作施放（伤害修正 -2）', type: 'bool', default: false },
      { key: '回旋横扫', label: '6 环：以动作为之时对触及范围内所有目标攻击（修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 175 : ring >= 4 ? 150 : 110',
          'const bonus = 附赠施放',
          'let mod = 0',
          'if (bonus) { mod -= 2; resource(caster, "bonusAction", -1) }',
          'if (ring >= 6 && 回旋横扫 && !bonus) mod -= 2',
          'for (const t of targets) {',
          '  if (!save(t, "力量").ok) {',
          '    damage(t, p, { type: "龙", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '    push(t, 3)',
          '    if (ring >= 4 && !save(t, "感知").ok) status(t, "畏缩", 5)',
          '  } else {',
          '    hint("龙尾：" + t.name + " 通过力量豁免，不受伤害与击退。")',
          '  }',
          '}',
          'if (bonus && ring >= 6) hint("6 环附赠施放：PP 消耗改为每环 15 PP。")',
          'if (ring >= 6 && 回旋横扫 && !bonus) hint("龙尾 6 环：回旋横扫触及范围内所有目标（伤害修正 -2）。")'
        ].join('\n')
      }
    ]
  },

  // 龙箭
  {
    schema: IR_SCHEMA,
    id: 'official.long-jian',
    name: '龙箭',
    description:
      '1 环 40→70（龙物理穿刺，12m 受威胁，1 动作）：对 2 个目标（可相同）各一次 40→70 威力；2 环受到伤害者感知豁免失败 2 层畏缩；3 环隐形边界；4 环目标周围 1.5m 其他目标受溅射（修正 -2，无追加效果；5 环起也畏缩）；6 环可分开两次射击，每次后可后坐力移动 2m 并尝试躲藏。',
    meta: { ring: 1, power: 40, elemType: '龙', psType: '物理', costPP: 30 },
    params: [
      { key: '同一目标两次', label: '两次射击选中同一目标（不勾选则列表前两个目标各一次）', type: 'bool', default: false },
      { key: '溅射', label: '4 环：目标周围 1.5m 其他目标也受溅射（修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 40, 45, 55, 60, 65, 70][ring] ?? 40',
          'if (targets.length > 0) {',
          '  const first = targets[0]',
          '  const second = targets.length > 1 && !同一目标两次 ? targets[1] : first',
          '  const r1 = damage(first, p, { type: "龙", aspect: "穿刺", upcastBonus: false })',
          '  const r2 = damage(second, p, { type: "龙", aspect: "穿刺", upcastBonus: false })',
          '  if (ring >= 2) {',
          '    if ((r1.damage > 0 || (!同一目标两次 && r2.damage > 0)) && !save(first, "感知").ok) status(first, "畏缩", 2)',
          '    if ((r2.damage > 0) && second.code !== first.code && !save(second, "感知").ok) status(second, "畏缩", 2)',
          '  }',
          '  if (ring >= 4 && 溅射 && targets.length > 2) {',
          '    for (let i = 2; i < targets.length; i++) {',
          '      const t = targets[i]',
          '      const rs = damage(t, p, { type: "龙", aspect: "穿刺", modifier: -2, upcastBonus: false })',
          '      if (ring >= 5 && rs.damage > 0 && !save(t, "感知").ok) status(t, "畏缩", 2)',
          '    }',
          '  }',
          '}',
          'hint("龙箭：施法距离 12m、两次射击（可同目标）；3 环起隐形下使用不立即解除隐形；6 环可分两次射击，每次后可无耗移动 2m 并尝试躲藏（成功隐形至下回合开始）。")'
        ].join('\n')
      }
    ]
  },

  // 龙鳞护盾
  {
    schema: IR_SCHEMA,
    id: 'official.long-lin-hu-dun',
    name: '龙鳞护盾',
    description:
      '1 环（龙，12m，1 动作）：给予目标 80→165 威力护盾；护盾存在期间目标获得次级复原术范围内常见负面累积型状态 +1 抗性；2 环起持续型也 +1 抗性且疾病类豁免优势；3 环起失能/昏迷/定身/石化/倒地/束缚豁免优势；4 环可附赠施放（修正 -2）；5 环扩至高等复原术范围；6 环抗性 +2 且四属性豁免优势。',
    meta: { ring: 1, power: 80, elemType: '龙', psType: '特殊', costPP: 30 },
    params: [
      { key: '附赠施放', label: '4 环：改用 1 附赠动作施放（修正 -2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 105, 130, 145, 155, 165][ring] ?? 80',
          'const mod = ring >= 4 && 附赠施放 ? -2 : 0',
          'for (const t of targets) {',
          '  shield(t, p + mod, true)',
          '  hint("龙鳞护盾：" + t.name + " 获得 " + (p + mod) + " 威力护盾；护盾存在期间获得 " + (ring >= 6 ? "+2" : "+1") + " 抗性（" + (ring >= 5 ? "高等复原术" : ring >= 2 ? "次级复原术（含持续型）" : "次级复原术") + "范围内常见负面状态）" + (ring >= 2 ? "，疾病类豁免优势" : "") + (ring >= 3 ? "，失能/昏迷/定身/石化/倒地/束缚豁免优势" : "") + (ring >= 6 ? "，力量/智力/感知/魅力豁免均优势" : "") + "（请手动处理）。")',
          '}',
          'if (ring >= 4) hint("4 环：可用 1 附赠动作施放（修正 -2）。")'
        ].join('\n')
      }
    ]
  }
]
