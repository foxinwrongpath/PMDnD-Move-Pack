/**
 * 批次 35（20 招）：焕然一新 / 熔岩战刃 / 熔岩战刃：普通攻击 / 熔岩风暴 / 燕返 / 爆炸烈焰 /
 * 爆破刃 / 爆破刃：普通攻击 / 爆破术 / 爆音波 / 爬击 / 爱之箭 / 特性互换 / 狙击 / 狙击：瞄准 /
 * 猛推 / 王者盾牌 / 玩水 / 玩泥巴 / 珍藏。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_35: MoveProgram[] = [
  // 焕然一新
  {
    schema: IR_SCHEMA,
    id: 'official.huan-ran-yi-xin',
    name: '焕然一新',
    description:
      '3 环 1 动作：获得次级复原术效果，每项低于基准的能力变化等级向基准变化 35 层；6 环改为高等复原术效果、变化 70 层，并解除自身所有直接造成的命中/回避/移动力下降状态。',
    meta: { ring: 3, power: 0, elemType: '一般', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const step = ring >= 6 ? 70 : 35',
          'const stats = ["物攻", "物防", "特攻", "特防", "速度", "HP"]',
          'for (const st of stats) {',
          '  const cur = levelOf(caster, st)',
          '  const base = levelBaseOf(caster, st)',
          '  if (cur < base) levelMod(caster, st, Math.min(step, base - cur))',
          '}',
          'hint("焕然一新：获得" + (ring >= 6 ? "高等复原术" : "次级复原术") + "效果，每项低于基准的能力变化等级向基准变化 " + step + " 层（请手动处理复原术驱散）。" + (ring >= 6 ? "6 环：并解除自身所有直接造成命中下降/回避下降/移动力下降的状态（请手动移除对应状态）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 熔岩战刃
  {
    schema: IR_SCHEMA,
    id: 'official.rong-yan-zhan-ren',
    name: '熔岩战刃',
    description:
      '1 环 85→175 火物理挥砍（触及）：体质豁免失败 2 层灼伤；4 环另一次体质失败 +2 层炎热；6 环每层叠加使附加灼伤/炎热各 +1（最多 +3）；2 环起预备获得同环位「熔岩战刃：普通攻击」，3 环普通攻击可引爆灼伤，5 环灼伤+炎热时灼伤 + 炎热层数（至多 5），6 环每引爆一次永久强化。',
    meta: { ring: 1, power: 85, elemType: '火', psType: '物理', costPP: 30 },
    params: [
      { key: '叠加次数', label: '6 环：已累计的 6 环强化次数（0–3，使灼伤/炎热附加各 +1）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const extra = ring >= 6 ? Math.min(3, Math.max(0, Math.floor(Number(叠加次数) || 0))) : 0',
          'const layers = 2 + extra',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "火", aspect: "挥砍", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (!save(t, "体质").ok) status(t, "灼伤", layers)',
          '  if (ring >= 4) {',
          '    if (!save(t, "体质").ok) status(t, "炎热", layers)',
          '  }',
          '}',
          'if (ring >= 2) hint("熔岩战刃：预备 2 环及以上自动获得同环位「熔岩战刃：普通攻击」（解除预备时移除；请手动管理）。3 环起普通攻击命中灼伤/严重灼伤目标会引爆一次灼伤伤害（不扣层数）；5 环同时有灼伤与炎热时灼伤层数 + 炎热层数（至多 5）。")',
          'if (ring >= 6) hint("熔岩战刃（6 环）：每引爆一次，本招式附加的灼伤与炎热永久 +1 层（最多 +3），普通攻击范围 +0.5m（请手动记录叠加次数）。")'
        ].join('\n')
      }
    ]
  },

  // 熔岩战刃：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.rong-yan-zhan-ren-pu-tong-gong-ji',
    name: '熔岩战刃：普通攻击',
    description:
      '2 环 110→175 火物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击；命中可引爆灼伤（3 环）、灼伤+炎热增层（5 环）、命中直接 +1 灼伤/炎热（6 环普通攻击描述见主招式）。',
    meta: { ring: 2, power: 110, elemType: '火', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "火", aspect: "挥砍", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 3 && (t.hasStatus("灼伤") || t.hasStatus("严重灼伤"))) {',
          '    if (t.status("灼伤") > 0) tickStatus(t, "灼伤")',
          '    else tickStatus(t, "严重灼伤")',
          '  }',
          '  if (ring >= 5 && t.status("灼伤") > 0 && t.status("炎热") > 0) {',
          '    status(t, "灼伤", Math.min(5, t.status("炎热")))',
          '  }',
          '}',
          'hint("熔岩战刃：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 熔岩风暴
  {
    schema: IR_SCHEMA,
    id: 'official.rong-yan-feng-bao',
    name: '熔岩风暴',
    description:
      '2 环 50→85 火特殊（12m 指定点半径 3m，4 环 4m、6 环 5m，专注至多 1 分钟）：敏捷豁免失败受伤并束缚 1 回合（力量豁免或协助解除，离开范围解除）；3 环 +2 层炎热，5 环 +2 层灼伤，6 环改为各 4 层；4 环不伤友方；回合开始/首次进入同样结算；每回合可用动作移 3m 或附赠动作移 1.5m（6 环 6m/3m）。',
    meta: { ring: 2, power: 50, elemType: '火', psType: '特殊', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 50, 65, 70, 75, 85][ring] ?? 50',
          'const rad = ring >= 6 ? 5 : ring >= 4 ? 4 : 3',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'concentrate(caster)',
          'zone.create({ name: "熔岩风暴", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'const lay = ring >= 6 ? 4 : 2',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (ring >= 4 && isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  const r = damage(t, p, { type: "火", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (r.damage > 0) {',
          '    if (!sv.ok) status(t, "束缚", 1)',
          '    if (ring >= 3) status(t, "炎热", lay)',
          '    if (ring >= 5) status(t, "灼伤", lay)',
          '  }',
          '}',
          'hint("熔岩风暴：半径 " + rad + "m 专注至多 1 分钟；每回合可 1 动作移动 3m（6 环 6m）或 1 附赠动作移动 1.5m（6 环 3m）；回合开始/首次进入受相同效应（已挂载回合开始结算）；束缚离开范围即解除。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "熔岩风暴")) {',
          '  if (ring >= 4 && isAlly(caster, target)) {',
          '  } else {',
          '    const p = [0, 0, 50, 65, 70, 75, 85][ring] ?? 50',
          '    const sv = save(target, "敏捷")',
          '    const r = damage(target, p, { type: "火", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '    if (r.damage > 0) {',
          '      if (!sv.ok) status(target, "束缚", 1)',
          '      if (ring >= 3) status(target, "炎热", ring >= 6 ? 4 : 2)',
          '      if (ring >= 5) status(target, "灼伤", ring >= 6 ? 4 : 2)',
          '    }',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  zone.remove("熔岩风暴", { caster: caster.code })',
          '  hint("熔岩风暴专注结束：漩涡消散。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 燕返
  {
    schema: IR_SCHEMA,
    id: 'official.yan-fan',
    name: '燕返',
    description:
      '1 环 85→175 飞行物理挥砍（触及，原始掷骰至少 5）：2 环可选力量/敏捷施法，敏捷时可二连斩（每次修正 -2）；3 环有劣势则无视、有优势则命中减值无效；4 环可突进 3m 后再攻击（可返回）；5 环体质失败 2 层流血（上限 5）；6 环力量施法暴击骰 +10，敏捷施法突进无借机且路径目标修正 -4（二连斩为 -6）。',
    meta: { ring: 1, power: 85, elemType: '飞行', psType: '物理', costPP: 30 },
    params: [
      { key: '敏捷施法', label: '2 环：选择敏捷作为施法关键属性', type: 'bool', default: false },
      { key: '二连斩', label: '2 环敏捷施法：斩切 2 次（每次伤害修正 -2）', type: 'bool', default: false },
      { key: '有优势', label: '3 环：本次攻击最终具有优势（命中减值无效）', type: 'bool', default: false },
      { key: '突进', label: '4 环：消耗等量移动力突进至目标（3m / 9m）', type: 'bool', default: false },
      { key: '六环路径', label: '6 环敏捷施法：突进路径上其余目标视为被攻击（修正 -4，二连斩 -6）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const dex = ring >= 2 && 敏捷施法',
          'const doubleHit = dex && 二连斩',
          'const hits = doubleHit ? 2 : 1',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  if (i > 0 && !(ring >= 6 && dex && 六环路径 && 突进)) continue',
          '  let mod = doubleHit ? -2 : 0',
          '  if (i > 0) mod += doubleHit ? -6 : -4',
          '  const opts = { type: "飞行", aspect: "挥砍", naturalFloor: 5, modifier: mod, upcastBonus: false }',
          '  if (ring >= 3 && 有优势) opts.ignoreMissPenalty = true',
          '  if (ring >= 6 && !dex) opts.critRollBonus = 10',
          '  if (ring >= 6 && dex && 突进) opts.ignoreMissPenalty = true',
          '  for (let h = 0; h < hits; h++) {',
          '    const r = damage(t, p, opts)',
          '    if (r.hit && ring >= 5) {',
          '      if (!save(t, "体质").ok) {',
          '        const cur = t.status("流血")',
          '        const add = cur >= 5 ? 0 : Math.min(5 - cur, 2)',
          '        if (add > 0) status(t, "流血", add)',
          '      }',
          '    }',
          '  }',
          '}',
          'if (ring >= 2) hint("燕返：2 环可选力量/敏捷施法；敏捷施法可二连斩（每次伤害修正 -2）。")',
          'if (ring >= 4 && 突进) hint("燕返：4 环突进 3m（6 环敏捷施法无借机），可消耗等量移动力返回初始位置；6 环敏捷施法突进可穿过生物并攻击路径目标（修正 -4，二连斩 -6）。")'
        ].join('\n')
      }
    ]
  },

  // 爆炸烈焰
  {
    schema: IR_SCHEMA,
    id: 'official.bao-zha-lie-yan',
    name: '爆炸烈焰',
    description:
      '5 环 200（6 环 215）火特殊（12m 指定点半径 4m）：敏捷豁免失败受伤、成功 -2；范围获得 5 层气温上升 5 回合（不叠加）；自身失能 2 回合（不可驱散）；6 环失败 +5 层灼伤；气温上升区域开始回合/首次进入获得 2 层炎热并补至基准。',
    meta: { ring: 5, power: 200, elemType: '火', psType: '特殊', costPP: 150 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 215 : 200',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "火", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (ring >= 6 && !sv.ok) status(t, "灼伤", 5)',
          '}',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "爆炸烈焰·气温上升", radius: 4, center: centerPt, rounds: 5, maxPerOwner: 1 })',
          'status(caster, "失能", 2)',
          'hint("爆炸烈焰：半径 4m 范围内获得 5 层气温上升（5 回合，重叠不叠加）；你陷入 2 回合无法驱散的失能。" + (ring >= 6 ? "6 环：区域开始回合/首次进入获得 2 层炎热，且炎热低于基准值时立即补至基准（请手动结算）。" : ""))'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (zone.inZone(target, "爆炸烈焰·气温上升")) {',
          '  status(target, "炎热", 2)',
          '}'
        ].join('\n')
      }
    ]
  },

  // 爆破刃
  {
    schema: IR_SCHEMA,
    id: 'official.bao-po-ren',
    name: '爆破刃',
    description:
      '1 环 75→130 力场物理挥砍（触及，攻击优势）：3 环体质豁免失败 3 层共振；4 环对共振目标额外优势；5 环暴击攻击掷骰 +5；6 环按目标每 10 层共振暴击阈值 -1（最多 -2）；2 环起预备获得同环位「爆破刃：普通攻击」（6 环普通攻击命中直接 +1 共振）。',
    meta: { ring: 1, power: 75, elemType: '力场', psType: '物理', costPP: 30 },
    params: [
      { key: '目标共振', label: '4 环：目标已被本招式附加共振（额外 +1 优势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 85, 100, 110, 120, 130][ring] ?? 75',
          'for (const t of targets) {',
          '  const opts = { type: "力场", aspect: "挥砍", adv: 1 + (ring >= 4 && 目标共振 ? 1 : 0), upcastBonus: false }',
          '  if (ring >= 5) opts.critRollBonus = 5',
          '  if (ring >= 6) opts.critThreshold = 20 - Math.min(2, Math.floor(t.status("共振") / 10))',
          '  const r = damage(t, p, opts)',
          '  if (r.hit && ring >= 3) {',
          '    if (!save(t, "体质").ok) status(t, "共振", 3)',
          '  }',
          '}',
          'if (ring >= 2) hint("爆破刃：预备 2 环及以上自动获得同环位「爆破刃：普通攻击」（解除预备移除；6 环普通攻击命中直接 +1 共振；请手动管理）。")'
        ].join('\n')
      }
    ]
  },

  // 爆破刃：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.bao-po-ren-pu-tong-gong-ji',
    name: '爆破刃：普通攻击',
    description: '2 环 110→175 力场物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击；6 环起命中直接附加 1 层共振。',
    meta: { ring: 2, power: 110, elemType: '力场', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "力场", aspect: "挥砍", upcastBonus: false })',
          '  if (r.hit && ring >= 6) status(t, "共振", 1)',
          '}',
          'hint("爆破刃：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 爆破术
  {
    schema: IR_SCHEMA,
    id: 'official.bao-po-shu',
    name: '爆破术',
    description:
      '1 环 80→140 力场特殊（12m 受威胁）：2 环体质豁免失败 3 层共振（5 环 5 层）；4 环额外感知失败 2 层破防（5 环 4 层）；5 环主目标对本招式所有豁免劣势；3 环可选 1.5m 爆炸（修正 -2），6 环可选 3m 仅敌方爆炸（修正 -1）。',
    meta: { ring: 1, power: 80, elemType: '力场', psType: '特殊', costPP: 30 },
    params: [
      { key: '扩大爆炸', label: '3 环：目标点周围 1.5m 所有目标（伤害修正 -2）', type: 'bool', default: false },
      { key: '大范围爆炸', label: '6 环：目标点周围 3m 所有敌方目标（伤害修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'const big = ring >= 6 && 大范围爆炸',
          'const small = !big && ring >= 3 && 扩大爆炸',
          'const mod = big ? -1 : small ? -2 : 0',
          'for (let i = 0; i < targets.length; i++) {',
          '  const t = targets[i]',
          '  const isMain = i === 0',
          '  if (!isMain && big && (t.code === caster.code || isAlly(caster, t))) continue',
          '  if (!isMain && !big && !small) continue',
          '  const svCon = save(t, "体质", { dis: isMain && ring >= 5 ? 1 : 0 })',
          '  const r = damage(t, p, { type: "力场", modifier: mod, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2 && !svCon.ok) status(t, "共振", isMain && ring >= 5 ? 5 : 3)',
          '  if (ring >= 4) {',
          '    if (!save(t, "感知", { dis: isMain && ring >= 5 ? 1 : 0 }).ok) status(t, "破防", isMain && ring >= 5 ? 4 : 2)',
          '  }',
          '}',
          'if (big) hint("爆破术：3m 范围爆炸（仅敌方，伤害修正 -1）。")',
          'if (small) hint("爆破术：1.5m 范围爆炸（所有目标，伤害修正 -2）。")'
        ].join('\n')
      }
    ]
  },

  // 爆音波
  {
    schema: IR_SCHEMA,
    id: 'official.bao-yin-bo',
    name: '爆音波',
    description:
      '5 环 90（6 环 100）力场特殊（前方 12m 锥状）：体质豁免失败震荡 1 回合，成功也获 5 层共振；无视听不见；6 环可选友方伤害修正 -2 且不受其他效果；攻击已震荡目标且体质失败时额外受一次伤害（修正 -2，无追加效果）。',
    meta: { ring: 5, power: 90, elemType: '力场', psType: '特殊', costPP: 150 },
    params: [
      { key: '友方减伤', label: '6 环：对友方伤害修正 -2 且不受其他效果影响', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 100 : 90',
          'for (const t of targets) {',
          '  const friendly = t.code === caster.code || isAlly(caster, t)',
          '  if (friendly && ring >= 6 && 友方减伤) {',
          '    damage(t, p, { type: "力场", noAttackRoll: true, modifier: -2, upcastBonus: false })',
          '    continue',
          '  }',
          '  damage(t, p, { type: "力场", noAttackRoll: true, upcastBonus: false })',
          '  const was = t.hasStatus("震荡")',
          '  const sv = save(t, "体质")',
          '  if (!sv.ok) {',
          '    if (was && ring >= 6) damage(t, p, { type: "力场", noAttackRoll: true, modifier: -2, upcastBonus: false })',
          '    else status(t, "震荡", 1)',
          '  }',
          '  status(t, "共振", 5)',
          '}',
          'hint("爆音波：前方 12m 锥状范围所有目标（请选中）；即使听不见也造成伤害。")'
        ].join('\n')
      }
    ]
  },

  // 爬击
  {
    schema: IR_SCHEMA,
    id: 'official.pa-ji',
    name: '爬击',
    description:
      '2 环 110→175 虫物理钝击（触及，近战武器/徒手普通攻击）：智力豁免失败特攻 -20；3 环躲藏/隐形时攻击 +1 优势，5 环此时目标所有豁免劣势；4 环敏捷豁免失败 3 层信息素；6 环可先隐匿对抗进入隐形，暴击攻击掷骰 +5。',
    meta: { ring: 2, power: 110, elemType: '虫', psType: '物理', costPP: 60 },
    params: [
      { key: '躲藏', label: '3 环：处于躲藏或隐形状态发动（+1 优势；5 环目标所有豁免劣势）', type: 'bool', default: false },
      { key: '隐匿成功', label: '6 环：施放前隐匿对抗成功进入隐形（攻击 +1 优势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'const hidden = Boolean(躲藏)',
          'for (const t of targets) {',
          '  const opts = { type: "虫", aspect: "钝击", upcastBonus: false }',
          '  let advN = 0',
          '  if (ring >= 3 && hidden) advN += 1',
          '  if (ring >= 6 && 隐匿成功) advN += 1',
          '  if (advN > 0) opts.adv = advN',
          '  if (ring >= 6) opts.critRollBonus = 5',
          '  const disSaves = ring >= 5 && hidden',
          '  const r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (!save(t, "智力", { dis: disSaves ? 1 : 0 }).ok) attrMod(t, "特攻", -20)',
          '  if (ring >= 4) {',
          '    if (!save(t, "敏捷", { dis: disSaves ? 1 : 0 }).ok) status(t, "信息素", 3)',
          '  }',
          '}',
          'if (ring >= 6) hint("爬击（6 环）：施放前可对所有看得见你的敌方进行隐匿对抗（对抗察觉），成功则隐形至本招式攻击后或你下回合开始。")'
        ].join('\n')
      }
    ]
  },

  // 爱之箭
  {
    schema: IR_SCHEMA,
    id: 'official.ai-zhi-jian',
    name: '爱之箭',
    description:
      '1 环 80→140 妖精物理穿刺（12m 受威胁，远程武器普通攻击）：2 环感知豁免失败 3 层迷离（5 环 5 层）；3 环可用攻击动作；4 环有效伤害 25% 回复自身 HP；6 环给予迷离后立即以 DC=层数+15 感知豁免尝试转为魅惑（失败失去全部迷离）。',
    meta: { ring: 1, power: 80, elemType: '妖精', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "妖精", aspect: "穿刺", upcastBonus: false })',
          '  if (r.damage > 0 && ring >= 4) heal(caster, r.damage * 0.25, {})',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "感知").ok) {',
          '      const lay = ring >= 5 ? 5 : 3',
          '      status(t, "迷离", lay)',
          '      if (ring >= 6) {',
          '        if (!save(t, "感知", { dc: lay + 15 }).ok) {',
          '          removeStatus(t, "迷离", lay)',
          '          status(t, "魅惑", 1)',
          '          hint(t.name + "：迷离转化魅惑失败 → 失去全部 " + lay + " 层迷离，改为魅惑 1 回合。")',
          '        }',
          '      }',
          '    }',
          '  }',
          '}',
          'if (ring >= 3) hint("爱之箭：3 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 特性互换
  {
    schema: IR_SCHEMA,
    id: 'official.te-xing-hu-huan',
    name: '特性互换',
    description:
      '2 环 1 动作（12m，两个目标）：互换两者身上各一个状态（持续型↔持续型、累积型↔累积型且取双方层数较小值至多 20 层；高等复原术可驱散范围；临时状态不可）；非自愿目标魅力豁免成功则失败，双方均非自愿需双方均失败；每多 1 环多互换一对。',
    meta: { ring: 2, power: 0, costPP: 60 },
    params: [
      { key: '目标一状态', label: '第一个目标身上的状态名称', type: 'string', default: '诅咒' },
      { key: '目标二状态', label: '第二个目标身上的状态名称', type: 'string', default: '诅咒' }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (targets.length < 2) {',
          '  hint("特性互换：请依次选择两个目标。")',
          '} else {',
          '  const a = targets[0]',
          '  const b = targets[1]',
          '  const s1 = String(目标一状态 || "诅咒")',
          '  const s2 = String(目标二状态 || "诅咒")',
          '  const l1 = a.status(s1)',
          '  const l2 = b.status(s2)',
          '  if (l1 <= 0 || l2 <= 0) {',
          '    hint("特性互换：两个目标各自必须拥有指定状态（" + a.name + " 的「" + s1 + "」=" + l1 + "，" + b.name + " 的「" + s2 + "」=" + l2 + "）。")',
          '  } else {',
          '    const okA = a.code === caster.code || !save(a, "魅力").ok',
          '    const okB = b.code === caster.code || !save(b, "魅力").ok',
          '    if (okA && okB) {',
          '      const swap = Math.min(20, l1, l2)',
          '      removeStatus(a, s1, l1)',
          '      removeStatus(b, s2, l2)',
          '      status(a, s2, swap)',
          '      status(b, s1, swap)',
          '      hint("特性互换：已交换 " + a.name + " 的「" + s1 + "」(" + l1 + ") 与 " + b.name + " 的「" + s2 + "」(" + l2 + ")，各按 " + swap + " 层结算（同类型状态、至多 20 层）。")',
          '    } else hint("特性互换失败：至少一方魅力豁免成功。")',
          '  }',
          '}',
          'hint("特性互换：每比 2 环多 1 环可多互换一对；持续型只能与持续型互换，累积型只能与累积型互换（请手动核对类型与高等复原术范围）。")'
        ].join('\n')
      }
    ]
  },

  // 狙击
  {
    schema: IR_SCHEMA,
    id: 'official.ju-ji',
    name: '狙击',
    description:
      '1 环 70→140 水特殊（6m 受威胁，攻击劣势）：2 环体质豁免失败 2 层潮湿（专心狙击 5 层；攻击锁定目标则体质豁免自动失败）；3/6 环射程提升；4 环按目标每 4 层潮湿暴击阈值 -1（最多 -2）；5 环专心狙击且带狙击准备攻击锁定目标时不解除专注并使目标下回合失去全部移动力；6 环暴击攻击掷骰 +20。',
    meta: { ring: 1, power: 70, elemType: '水', psType: '特殊', costPP: 30 },
    params: [
      { key: '专心狙击', label: '处于「专心狙击」状态（自带优势、命中减值无效）', type: 'bool', default: false },
      { key: '锁定目标', label: '攻击的是已锁定瞄准的目标', type: 'bool', default: false },
      { key: '狙击准备', label: '5 环：同时拥有「狙击准备」状态', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'const focus = Boolean(专心狙击)',
          'for (const t of targets) {',
          '  const opts = { type: "水", upcastBonus: false }',
          '  if (focus) { opts.adv = 1; opts.ignoreMissPenalty = true }',
          '  else opts.dis = 1',
          '  if (ring >= 4) opts.critThreshold = 20 - Math.min(2, Math.floor(t.status("潮湿") / 4))',
          '  if (ring >= 6) opts.critRollBonus = 20',
          '  let r',
          '  if (锁定目标) {',
          '    const baseOpts = { type: "水", upcastBonus: false }',
          '    if (focus) { baseOpts.adv = 1; baseOpts.ignoreMissPenalty = true }',
          '    else baseOpts.dis = 1',
          '    if (ring >= 4) baseOpts.critThreshold = 20 - Math.min(2, Math.floor(t.status("潮湿") / 4))',
          '    if (ring >= 6) baseOpts.critRollBonus = 20',
          '    r = damage(t, p, baseOpts)',
          '  } else r = damage(t, p, opts)',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    const sv = 锁定目标 ? { ok: false } : save(t, "体质")',
          '    if (!sv.ok) status(t, "潮湿", focus ? 5 : 2)',
          '  }',
          '  if (ring >= 5 && focus && 狙击准备 && 锁定目标) hint(t.name + "：狙击不解除专注，且目标下回合开始失去全部移动力（仍可疾走获得）。")',
          '}',
          'if (ring >= 3) hint("狙击：射程 6m（3 环 12m / 专心 36m；6 环 30m / 专心 90m；锁定范围 30m / 6 环 300m）。")'
        ].join('\n')
      }
    ]
  },

  // 狙击：瞄准
  {
    schema: IR_SCHEMA,
    id: 'official.ju-ji-miao-zhun',
    name: '狙击：瞄准',
    description:
      '1 环 0 PP 1 附赠动作：进入「专心狙击」至多 10 回合（狙击射程 18m、优势、命中减值无效；不能主动移动/传送、敏捷豁免劣势、受击优势；可附赠或反应解除）；每回合一次可锁定 30m 内目标并专注至多 10 回合、获得 1 回合「狙击准备」，专注且无准备时对锁定目标狙击射程 30m 且自带 +3 优势。',
    meta: { ring: 1, power: 0, elemType: '水', costPP: 0 },
    params: [],
    vars: [],
    statuses: [
      { name: '专心狙击', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 5, cannotMove: true, abilitySaveMdf: { 敏捷: -1 } }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'resource(caster, "bonusAction", -1)',
          'status(caster, "专心狙击", 10)',
          'remind("专心狙击", "持续至多 10 回合：狙击射程 18m、攻击优势、命中减值无效；不能主动移动/传送、敏捷豁免劣势、受击优势；可附赠动作或反应解除。", { turns: 10, unit: "round" })',
          'hint("狙击：瞄准：0 PP + 1 附赠动作进入「专心狙击」；每回合 1 次可锁定 30m 内可见生物并对其专注（10 回合）并获得 1 回合「狙击准备」；专注且无准备时对锁定目标狙击射程 30m 并自带 +3 优势；锁定目标每回合可感知对抗你的施法属性察觉被瞄准。")'
        ].join('\n')
      }
    ]
  },

  // 猛推
  {
    schema: IR_SCHEMA,
    id: 'official.meng-tui',
    name: '猛推',
    description:
      '2 环 30（3 环 40、6 环 45）格斗物理钝击 × (1+1d4)，近战徒手攻击：3 环全部结束后感知豁免（优势）失败震慑 1 回合；4/6 环按每次攻击原始掷骰 ≥10（6 环 ≥5）提高豁免 DC；5 环可附赠多 1 次攻击；6 环暴击/额外攻击有附加效果；剧情：运动检定优势。',
    meta: { ring: 2, power: 30, elemType: '格斗', psType: '物理', costPP: 60 },
    params: [
      { key: '额外攻击次数', label: '额外攻击特性带来的额外攻击次数（n-1）', type: 'number', default: 0 },
      { key: '附赠多推', label: '5 环：消耗 1 附赠动作额外多推 1 次', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 45 : ring >= 3 ? 40 : 30',
          'let hits = 1 + randInt(1, 4)',
          'hits += Math.max(0, Math.floor(Number(额外攻击次数) || 0))',
          'if (ring >= 5 && 附赠多推) { resource(caster, "bonusAction", -1); hits += 1 }',
          'for (const t of targets) {',
          '  let dcBonus = 0',
          '  for (let i = 0; i < hits; i++) {',
          '    const nat = rollAttackNatural()',
          '    damage(t, p, { type: "格斗", aspect: "钝击", natural: nat, upcastBonus: false })',
          '    if (ring >= 4) {',
          '      if (ring >= 6) {',
          '        if (nat >= 10) dcBonus += 2',
          '        else if (nat >= 5) dcBonus += 1',
          '      } else if (nat >= 10) dcBonus += 1',
          '    }',
          '  }',
          '  if (ring >= 3) {',
          '    if (!save(t, "感知", { adv: 1, dc: moveDC() + dcBonus }).ok) status(t, "震慑", 1)',
          '  }',
          '}',
          'hint("猛推：共 " + hits + " 次 30/" + p + " 威力格斗物理钝击（徒手）；剧情效果：可无害使用使一次运动检定获得优势。")'
        ].join('\n')
      }
    ]
  },

  // 王者盾牌
  {
    schema: IR_SCHEMA,
    id: 'official.wang-zhe-dun-pai',
    name: '王者盾牌',
    description:
      '2 环（每短休 1 次，与守住等价招式共用次数）1 反应：受击时进入「王者盾牌」至下回合开始：回避 +20、物防/特防无法被降低；来自触及内的攻击每个攻击掷骰后攻击者力量豁免失败则物攻 -30；坚盾剑怪使用后切至盾牌形态。',
    meta: { ring: 2, power: 0, elemType: '钢', costPP: 60, maxCharge: 1, chargeAt: '每短休' },
    params: [],
    vars: [],
    statuses: [
      { name: '王者盾牌', accumulate: false, stack: 1, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: -20, lockDefense: true }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "王者盾牌", 1)',
          'hint("王者盾牌：至你下回合开始，回避 +20（以受击修正 -20 近似）、物防/特防无法被降低；来自触及内的攻击每个攻击掷骰后攻击者力量豁免失败则物攻 -30（已挂载受击反应）。与守住及等价招式共用每短休次数。坚盾剑怪使用后切换为盾牌形态（可附赠动作不耗 PP/次数切形态，请手动处理）。")'
        ].join('\n')
      },
      {
        on: 'onAttacked',
        code: [
          'if (target.code === caster.code && target.hasStatus("王者盾牌") && attacker && attacker.code !== caster.code) {',
          '  if (distance(attacker, caster) <= 1.5) {',
          '    if (!save(attacker, "力量").ok) attrMod(attacker, "物攻", -30)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 玩水
  {
    schema: IR_SCHEMA,
    id: 'official.wan-shui',
    name: '玩水',
    description:
      '1 环 1 动作 6m：目标敏捷豁免失败获得 5 层潮湿（3 环 10 层，5 环 20 层且成功也 2 层）；友方可主动失败；3 环? 可选自身周围 3m（失败 5 层，成功无）。',
    meta: { ring: 1, power: 0, elemType: '水', costPP: 30 },
    params: [
      { key: '自身周围', label: '改为自身周围 3m 范围（失败 5 层，成功无；占 1 动作）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (自身周围) {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code) continue',
          '    if (!save(t, "敏捷").ok) status(t, "潮湿", 5)',
          '  }',
          '  hint("玩水：自身周围 3m 内所有目标（请选中）。")',
          '} else {',
          '  const lay = ring >= 5 ? 20 : ring >= 3 ? 10 : 5',
          '  for (const t of targets) {',
          '    const sv = save(t, "敏捷")',
          '    if (!sv.ok) status(t, "潮湿", lay)',
          '    else if (ring >= 5 && t.code !== caster.code) status(t, "潮湿", 2)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 玩泥巴
  {
    schema: IR_SCHEMA,
    id: 'official.wan-ni-ba',
    name: '玩泥巴',
    description:
      '1 环 1 动作 6m：目标敏捷豁免失败获得 5 层干燥（3 环 10 层，5 环 20 层且成功也 2 层）；友方可主动失败；可选自身周围 3m（失败 5 层，成功无）。',
    meta: { ring: 1, power: 0, elemType: '地面', costPP: 30 },
    params: [
      { key: '自身周围', label: '改为自身周围 3m 范围（失败 5 层，成功无；占 1 动作）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (自身周围) {',
          '  for (const t of targets) {',
          '    if (t.code === caster.code) continue',
          '    if (!save(t, "敏捷").ok) status(t, "干燥", 5)',
          '  }',
          '  hint("玩泥巴：自身周围 3m 内所有目标（请选中）。")',
          '} else {',
          '  const lay = ring >= 5 ? 20 : ring >= 3 ? 10 : 5',
          '  for (const t of targets) {',
          '    const sv = save(t, "敏捷")',
          '    if (!sv.ok) status(t, "干燥", lay)',
          '    else if (ring >= 5 && t.code !== caster.code) status(t, "干燥", 2)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 珍藏
  {
    schema: IR_SCHEMA,
    id: 'official.zhen-cang',
    name: '珍藏',
    description:
      '2 环 110（4 环 150、6 环 175）一般物理钝击/穿刺/挥砍或特殊伤害（触及；可选 12m 受威胁修正 -1）：需已记录 3 个（4 环起 4 个）d4 骰数；三骰各不相同修正 -2、三骰相同修正 +2；6 环可改无属性/有 STAB 属性，四骰全同可消耗 4 骰使总计 +4、命中减值无效、原始掷骰至少 10，或攻击周围 3m 全体。',
    meta: { ring: 2, power: 110, elemType: '一般', psType: '物理', costPP: 60 },
    params: [
      { key: '骰子a', label: '记录的第一个 d4 骰值（1–4；0=尚未记录）', type: 'number', default: 0 },
      { key: '骰子b', label: '记录的第二个 d4 骰值（1–4）', type: 'number', default: 0 },
      { key: '骰子c', label: '记录的第三个 d4 骰值（1–4）', type: 'number', default: 0 },
      { key: '远距', label: '改为 12m（受威胁），伤害修正 -1', type: 'bool', default: false },
      { key: '特殊伤害', label: '改为一般属性特殊伤害（使用特攻）', type: 'bool', default: false },
      { key: '六环属性', label: '6 环：选择无属性或拥有 ≥+30 STAB 的属性（默认一般）', type: 'string', default: '一般' },
      { key: '四骰全同', label: '6 环：4 个 d4 骰全相同，消耗 4 骰获得额外效果', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 175 : ring >= 4 ? 150 : 110',
          'const a = Math.floor(Number(骰子a) || 0)',
          'const b = Math.floor(Number(骰子b) || 0)',
          'const c = Math.floor(Number(骰子c) || 0)',
          'if (a < 1 || b < 1 || c < 1) {',
          '  hint("珍藏：尚未记录至少 3 个 d4 骰数，无法使用（请在战斗中消耗攻击/附赠/反应使用种族招式或职业法术后投掷 d4 记录，最多 3/4 个）。")',
          '} else {',
          '  let mod = 0',
          '  let allSame = false',
          '  if (a === b && b === c) { mod = 2; allSame = true }',
          '  else if (a !== b && b !== c && a !== c) mod = -2',
          '  if (ring >= 6 && 四骰全同) { mod += 2; allSame = true }',
          '  if (远距) mod -= 1',
          '  const special = Boolean(特殊伤害)',
          '  const elem = ring >= 6 ? String(六环属性 || "一般") : "一般"',
          '  for (let i = 0; i < targets.length; i++) {',
          '    const t = targets[i]',
          '    const opts = { type: elem, modifier: mod, upcastBonus: false }',
          '    if (special) opts.attack = "特攻"',
          '    else opts.aspect = "钝击"',
          '    if (ring >= 6 && 四骰全同) { opts.ignoreMissPenalty = true; opts.naturalFloor = 10 }',
          '    if (!special) opts.attack = "物攻"',
          '    damage(t, p, opts)',
          '  }',
          '  hint("珍藏：骰值 " + a + "/" + b + "/" + c + (ring >= 4 ? "/" + Math.floor(Number(骰子c) || 0) : "") + " → 伤害修正 " + mod + (allSame ? "（同值）" : "") + "；使用后请清空记录的 d4 骰数" + (ring >= 6 && 四骰全同 ? "（可改为攻击周围 3m 全体，请手动选目标）。" : "。"))',
          '}'
        ].join('\n')
      }
    ]
  }
]
