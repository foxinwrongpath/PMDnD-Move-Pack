/**
 * 批次 31（20 招）：暗影潜袭 / 暗影潜袭：暗影突袭 / 暗影爪 / 暗影爪：普通攻击 / 暗袭要害 /
 * 暗袭要害：普通攻击 / 暗黑洞 / 月亮之力 / 木枝突刺 / 木槌 / 极寒猛击 / 极巨炮 / 枯叶风暴 /
 * 根源波动 / 棘藤棒 / 森林咒术 / 毒击 / 毒千针 / 毒尾 / 毒液陷阱。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_31: MoveProgram[] = [
  // 暗影潜袭
  {
    schema: IR_SCHEMA,
    id: 'official.an-ying-qian-xi',
    name: '暗影潜袭',
    description:
      '3 环（每环 15 PP，仪式；6 环可反应）：1 动作进入反转世界至多 10 回合，视作特殊隐形（识破隐形/真实视觉/同在反转世界可发现），无法影响原世界；获得同环位「暗影潜袭：暗影突袭」；经过生物 1.5m 内其感知对抗你的敏捷（DM 暗骰）成功则发现你；可无消耗返回原世界。4 环移动力消耗 0.5 倍；5 环察觉对抗劣势；6 环可反应打借机或长休 1 次反应规避攻击。',
    meta: { ring: 3, power: 0, elemType: '幽灵', costPP: 45 },
    params: [
      { key: '反应施放', label: '6 环：即将受击时以 1 反应进入反转世界规避（每长休 1 次）', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '暗影潜袭·反转', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'status(caster, "暗影潜袭·反转", 10)',
          'concentrate(caster)',
          'remind("暗影潜袭·反转世界", "处于反转世界至多 10 回合：特殊隐形，无法影响原世界，自动获得同环位「暗影潜袭：暗影突袭」；可无消耗返回原世界。", { turns: 10, unit: "round" })',
          'hint("暗影潜袭：进入反转世界（每环 15 PP；3 环 45 PP）；经过生物 1.5m 内其感知对抗你的敏捷（DM 暗骰），成功则被发现至你下回合或离开 1.5m。" + (ring >= 4 ? "4 环：移动力消耗 0.5 倍。" : "") + (ring >= 5 ? "5 环：对方察觉对抗劣势。" : "") + (ring >= 6 ? "6 环：可反应对离开触及范围的敌人发动暗影突袭（修正 -1，视为借机）；每长休 1 次可反应规避即将到来的攻击。" : "") + "仪式可带领队伍进入反转世界（无 10 回合限制）。")',
          'if (反应施放) hint("暗影潜袭（6 环反应）：已按 1 个反应进入反转世界规避本次攻击。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  removeStatus(caster, "暗影潜袭·反转")',
          '  hint("暗影潜袭结束：回到原世界，移除反转状态。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 暗影潜袭：暗影突袭
  {
    schema: IR_SCHEMA,
    id: 'official.an-ying-qian-xi-an-ying-tu-xi',
    name: '暗影潜袭：暗影突袭',
    description:
      '3 环 155→200 幽灵物理钝击（触及，每环 15 PP）：从反转世界返回原世界突袭，命中减值无效；未被发现时通常享有隐形优势（参数默认）。',
    meta: { ring: 3, power: 155, elemType: '幽灵', psType: '物理', costPP: 45 },
    params: [
      { key: '未被发现', label: '攻击时未被目标发现（获得隐形优势）', type: 'bool', default: true }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 155, 175, 190, 200][ring] ?? 155',
          'for (const t of targets) {',
          '  const opts = { type: "幽灵", aspect: "钝击", ignoreMissPenalty: true, upcastBonus: false }',
          '  if (未被发现) opts.adv = 1',
          '  damage(t, p, opts)',
          '}',
          'hint("暗影潜袭：暗影突袭：消耗每环 15 PP 回到原世界并突袭（命中减值无效）；若原世界位置被占据则移至最近未占据空间；攻击后离开反转世界（请手动移除反转状态）。")'
        ].join('\n')
      }
    ]
  },

  // 暗影爪
  {
    schema: IR_SCHEMA,
    id: 'official.an-ying-zhua',
    name: '暗影爪',
    description:
      '1 环 75→130 幽灵物理挥砍（触及，攻击优势）：3 环可附赠动作专注进入「暗影狂热」（本招式及普通攻击命中掷骰可叠加 +2/+1，上限 +10；暴击阈值 -1；未连续使用则下回合开始结束）；4 环感知豁免失败 4 层恍惚；5/6 环强化连段与暴击、移动力等；2 环起可预备获得同环位「暗影爪：普通攻击」。',
    meta: { ring: 1, power: 75, elemType: '幽灵', psType: '物理', costPP: 30 },
    params: [
      { key: '进入暗影狂热', label: '3 环：消耗 1 附赠动作并专注进入「暗影狂热」', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '暗影狂热', accumulate: false, stack: 10, lossOnTurn: 0, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 85, 100, 110, 120, 130][ring] ?? 75',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "幽灵", aspect: "挥砍", adv: 1, upcastBonus: false })',
          '  if (ring >= 4 && r.damage > 0 && !save(t, "感知").ok) status(t, "恍惚", 4)',
          '}',
          'if (ring >= 3 && 进入暗影狂热) {',
          '  resource(caster, "bonusAction", -1)',
          '  concentrate(caster)',
          '  status(caster, "暗影狂热", 10)',
          '  hint("暗影爪：进入「暗影狂热」——本招式命中掷骰可叠加 +2、暗影爪：普通攻击 +1（合计至多 +10），暴击阈值 -1；连续使用维持，未使用则下回合开始结束。5/6 环的额外效果请手动记录。")',
          '}',
          'if (ring >= 2) hint("暗影爪：预备 2 环及以上时自动获得同环位固有招式「暗影爪：普通攻击」，解除预备时移除（请手动管理）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  removeStatus(caster, "暗影狂热")',
          '  hint("暗影狂热结束。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 暗影爪：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.an-ying-zhua-pu-tong-gong-ji',
    name: '暗影爪：普通攻击',
    description: '2 环 110→175 幽灵物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '幽灵', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) damage(t, p, { type: "幽灵", aspect: "挥砍", upcastBonus: false })',
          'hint("暗影爪：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 暗袭要害
  {
    schema: IR_SCHEMA,
    id: 'official.an-xi-yao-hai',
    name: '暗袭要害',
    description:
      '1 环 75→130 恶物理挥砍（触及，攻击优势）：2 环起预备获得同环位「暗袭要害：普通攻击」；3 环感知豁免失败 3 层恍惚（5 环 5 层）；4 环普通攻击对被附恍惚目标每 5 层 +1 优势（至多 +2）；6 环可消耗目标恍惚（每 4 层暴击阈值 -1，可把恐慌当 20 层）。',
    meta: { ring: 1, power: 75, elemType: '恶', psType: '物理', costPP: 30 },
    params: [
      { key: '消耗恍惚', label: '6 环：攻击前消耗目标恍惚/恐慌层数（每 4 层暴击阈值 -1）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 75, 85, 100, 110, 120, 130][ring] ?? 75',
          'const consume = ring >= 6 ? Math.max(0, Math.floor(Number(消耗恍惚) || 0)) : 0',
          'for (const t of targets) {',
          '  const preLay = t.status("恍惚") + t.status("恐慌") * 20',
          '  let critRed = 0',
          '  if (consume > 0) {',
          '    const usable = Math.min(consume, preLay)',
          '    critRed = Math.min(6, Math.floor(usable / 4))',
          '    if (t.status("恐慌") > 0 && consume >= 20) removeStatus(t, "恐慌", 1)',
          '    else removeStatus(t, "恍惚", Math.min(t.status("恍惚"), usable))',
          '  }',
          '  const opts = { type: "恶", aspect: "挥砍", adv: 1 + (ring >= 4 && preLay >= 5 ? 1 : 0), upcastBonus: false }',
          '  if (critRed > 0) opts.critThreshold = 20 - critRed',
          '  const r = damage(t, p, opts)',
          '  if (r.damage > 0 && ring >= 3) {',
          '    if (!save(t, "感知").ok) status(t, "恍惚", ring >= 5 ? 5 : 3)',
          '  }',
          '}',
          'if (ring >= 2) hint("暗袭要害：预备时自动获得同环位「暗袭要害：普通攻击」（解除预备时移除；请手动管理）。")'
        ].join('\n')
      }
    ]
  },

  // 暗袭要害：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.an-xi-yao-hai-pu-tong-gong-ji',
    name: '暗袭要害：普通攻击',
    description: '2 环 110→175 恶物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '恶', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) damage(t, p, { type: "恶", aspect: "挥砍", upcastBonus: false })',
          'hint("暗袭要害：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 暗黑洞
  {
    schema: IR_SCHEMA,
    id: 'official.an-hei-dong',
    name: '暗黑洞',
    description:
      '2 环 专注至多 1 分钟：自身附近 2m（5 环 3m）区域黑暗重度遮蔽；范围内目标感知豁免失败睡眠至结束或离开（每回合开始可再豁免醒来）；3 环睡眠时 +2 层恍惚；4 环受伤/协助/推撞醒来豁免成功则继续睡（优势）；6 环可跟随移动且离开范围延迟到下一回合解除。',
    meta: { ring: 2, power: 0, elemType: '恶', costPP: 60 },
    params: [
      { key: '跟随移动', label: '6 环：暗黑洞跟随你移动（移动力消耗 +1 倍）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const rad = ring >= 5 ? 3 : 2',
          'const centerPt = { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }',
          'zone.create({ name: "暗黑洞", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })',
          'concentrate(caster)',
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (!save(t, "感知").ok) {',
          '    status(t, "睡眠", 10)',
          '    if (ring >= 3) status(t, "恍惚", 2)',
          '  }',
          '}',
          'hint("暗黑洞：半径 " + rad + "m 黑暗重度遮蔽区域（不跟随，请按地图确认范围）；专注期间不能对区域外使用攻击/招式/法术；离开区域专注立刻终止。睡眠目标每回合开始可感知豁免醒来；非睡眠目标每回合首次进入或开始回合也需豁免。" + (ring >= 4 ? "4 环：睡眠目标受伤/协助/推撞时的醒来豁免具有优势，失败则不会醒来。" : "") + (ring >= 6 ? "6 环：目标离开范围后睡眠延迟至其下一回合开始解除。" : ""))',
          'if (ring >= 6 && 跟随移动) hint("暗黑洞（6 环）：选择跟随你移动，期间移动力消耗 +1 倍；路径进入区域的目标受到一次进入效应。")'
        ].join('\n')
      },
      {
        on: 'onAnyTurnStart',
        code: [
          'if (target.code !== caster.code && zone.inZone(target, "暗黑洞")) {',
          '  const sv = save(target, "感知")',
          '  if (!sv.ok) {',
          '    if (!target.hasStatus("睡眠")) status(target, "睡眠", 10)',
          '    if (ring >= 3 && target.hasStatus("睡眠")) status(target, "恍惚", 2)',
          '  } else if (target.hasStatus("睡眠")) {',
          '    removeStatus(target, "睡眠")',
          '  }',
          '}'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  zone.remove("暗黑洞", { caster: caster.code })',
          '  hint("暗黑洞专注结束：区域消散，睡眠目标自然醒来。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 月亮之力
  {
    schema: IR_SCHEMA,
    id: 'official.yue-liang-zhi-li',
    name: '月亮之力',
    description:
      '1 环 70→140 妖精特殊（12m 受威胁）：智力豁免失败特攻 -20（3 环 -30）；2 环起额外感知豁免失败 2/3/5 层迷离；5 环感知失败 +3 层破防；6 环可选生成 4m 范围 5 层薄雾场地 5 回合（每短休一次）。',
    meta: { ring: 1, power: 70, elemType: '妖精', psType: '特殊', costPP: 30 },
    params: [
      { key: '生成薄雾场地', label: '6 环：以目标点为中心 4m 生成 5 层薄雾场地 5 回合（每短休一次）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "妖精", upcastBonus: false })',
          '  if (r.hit && !save(t, "智力").ok) attrMod(t, "特攻", ring >= 3 ? -30 : -20)',
          '  if (ring >= 2) {',
          '    if (!save(t, "感知").ok) {',
          '      status(t, "迷离", ring >= 6 ? 5 : ring >= 4 ? 3 : 2)',
          '      if (ring >= 5) status(t, "破防", 3)',
          '    }',
          '  }',
          '}',
          'if (ring >= 6 && 生成薄雾场地) {',
          '  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          '  zone.create({ name: "薄雾场地", radius: 4, center: centerPt, rounds: 5, maxPerOwner: 1 })',
          '  env.set("薄雾场地", 5)',
          '  remind("薄雾场地（5 层）", "持续 5 回合；驱散/免疫畏缩震慑仅友方，增伤/效应强度仅非友方。", { turns: 5, unit: "round" })',
          '}'
        ].join('\n')
      }
    ]
  },

  // 木枝突刺
  {
    schema: IR_SCHEMA,
    id: 'official.mu-zhi-tu-ci',
    name: '木枝突刺',
    description: '1 环 65 草物理穿刺（触及，1 攻击动作，视为近战武器攻击）；命中后附加 1 层流血。',
    meta: { ring: 1, power: 65, elemType: '草', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const r = damage(t, 65, { type: "草", aspect: "穿刺", upcastBonus: false })',
          '  if (r.hit) status(t, "流血", 1)',
          '}',
          'hint("木枝突刺：1 攻击动作，视为近战武器攻击。")'
        ].join('\n')
      }
    ]
  },

  // 木槌
  {
    schema: IR_SCHEMA,
    id: 'official.mu-chui',
    name: '木槌',
    description:
      '4 环 200→230 无属性物理钝击（触及）：命中后自身也受到同威力无属性物理钝击伤害（修正 -4）；5 环目标力量豁免失败倒地；6 环可选横扫 3m 宽 3m 远区域（伤害修正 -2，目标力量豁免优势，自身伤害修正仍为 -4）。',
    meta: { ring: 4, power: 200, elemType: '无属性', psType: '物理', costPP: 120 },
    params: [
      { key: '六环横扫', label: '6 环：改为横扫前方 3m 宽 3m 远区域（伤害修正 -2，目标力量豁免优势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 0, 200, 220, 230][ring] ?? 200',
          'const sweep = ring >= 6 && 六环横扫',
          'const mod = sweep ? -2 : 0',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "无属性", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (r.hit && ring >= 5) {',
          '    if (!save(t, "力量", { adv: sweep ? 1 : 0 }).ok) status(t, "倒地", 1)',
          '  }',
          '}',
          'damage(caster, p, { type: "无属性", aspect: "钝击", noAttackRoll: true, modifier: -4, upcastBonus: false })',
          'hint("木槌：命中目标后自身也受到同威力无属性物理钝击（修正 -4）。" + (sweep ? "6 环横扫：目标力量豁免具有优势，范围 3m 宽 3m 远（请选中范围内目标）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 极寒猛击
  {
    schema: IR_SCHEMA,
    id: 'official.ji-han-meng-ji',
    name: '极寒猛击',
    description:
      '1 环 100→175 冰物理钝击（触及，视为近战徒手/武器普通攻击）：2 环体质豁免失败 3 层寒冷（5 环 5 层）；4 环另一次体质豁免失败 3 层冻伤；6 环所有体质豁免劣势，附加冻伤时立即进行 DC=层数+15 体质豁免尝试转为严重冻伤（不足 20 层则失去全部冻伤）。',
    meta: { ring: 1, power: 100, elemType: '冰', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "冰", aspect: "钝击", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "体质", { dis: ring >= 6 ? 1 : 0 }).ok) status(t, "寒冷", ring >= 5 ? 5 : 3)',
          '  }',
          '  if (ring >= 4) {',
          '    if (!save(t, "体质", { dis: ring >= 6 ? 1 : 0 }).ok) {',
          '      status(t, "冻伤", 3)',
          '      if (ring >= 6) {',
          '        const dc = t.status("冻伤") + 15',
          '        if (!save(t, "体质", { dc: dc, dis: 1 }).ok) {',
          '          const cur = t.status("冻伤")',
          '          removeStatus(t, "冻伤", cur)',
          '          status(t, "严重冻伤", 1)',
          '        } else if (t.status("冻伤") < 20) {',
          '          const cur = t.status("冻伤")',
          '          removeStatus(t, "冻伤", cur)',
          '        }',
          '      }',
          '    }',
          '  }',
          '}',
          'if (ring >= 3) hint("极寒猛击：3 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 极巨炮
  {
    schema: IR_SCHEMA,
    id: 'official.ji-ju-pao',
    name: '极巨炮',
    description:
      '2 环 90→150 龙特殊（前方 1m 宽 12m，5 环 3m 宽 20m）：敏捷豁免失败受伤、成功 -2；大型以上劣势、巨型以上自动失败且修正 +2（6 环 +2 同）；3 环额外感知豁免失败 2 层畏缩（6 环 4 层，巨型改为震慑 2 回合）；4 环对极巨化 +2、护盾/屏障伤害翻倍；6 环伤害后体质豁免失败 HP 上限减少等量（大型劣势、巨型自动失败）。',
    meta: { ring: 2, power: 90, elemType: '龙', psType: '特殊', costPP: 60 },
    params: [
      { key: '目标体型', label: '目标体型：普通/大型/巨型（影响豁免劣势/自动失败与额外修正）', type: 'string', default: '普通' },
      { key: '极巨化', label: '4 环：目标是极巨化宝可梦（伤害修正额外 +2）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 90, 115, 125, 140, 150][ring] ?? 90',
          'const size = String(目标体型 || "普通")',
          'const isLarge = size === "大型" || size === "巨型"',
          'const isHuge = size === "巨型"',
          'for (const t of targets) {',
          '  const autoFail = isHuge',
          '  const sv = autoFail ? { ok: false } : save(t, "敏捷", { dis: isLarge ? 1 : 0 })',
          '  let mod = sv.ok ? -2 : 0',
          '  if (autoFail) mod += 2',
          '  if (ring >= 4 && 极巨化) mod += 2',
          '  damage(t, p, { type: "龙", noAttackRoll: true, modifier: mod, shieldRatio: ring >= 4 ? 2 : 1, upcastBonus: false })',
          '  if (ring >= 3) {',
          '    const svW = save(t, "感知", { dis: isLarge ? 1 : 0 })',
          '    if (!svW.ok) {',
          '      if (ring >= 6 && isHuge) status(t, "震慑", 2)',
          '      else status(t, "畏缩", ring >= 6 ? 4 : 2)',
          '    }',
          '  }',
          '  if (ring >= 6) {',
          '    if (!save(t, "体质", { dis: isLarge ? 1 : 0 }).ok || isHuge) hint(t.name + "：体质豁免失败 → HP 上限减少等量伤害（请手动施加「HP上限减少」状态，持续至下次短休前）。")',
          '  }',
          '}',
          'hint("极巨炮：前方 " + (ring >= 5 ? "3m 宽 20m 远" : "1m 宽 12m 远") + "所有目标（请选中）；体型：" + size + "。")'
        ].join('\n')
      }
    ]
  },

  // 枯叶风暴
  {
    schema: IR_SCHEMA,
    id: 'official.ku-ye-feng-bao',
    name: '枯叶风暴',
    description:
      '3 环（每短休 1 次）专注至多 1 分钟：自身 20m 内附加 5 层下雨与 6 层（6 环 10 层）起风或气压上升（自选）及 5 层气温下降，失去专注消失；专注期间每回合 1 次可用 1 动作不耗 PP 对范围内目标使用一次 3 环暴风。',
    meta: { ring: 3, power: 0, elemType: '飞行', costPP: 90, maxCharge: 1, chargeAt: '每短休' },
    params: [
      { key: '天气选择', label: '选择附加的天气：起风 或 气压上升', type: 'string', default: '起风' }
    ],
    vars: [
      { key: '枯叶天气', label: '本次枯叶风暴选择的天气名称', scope: 'caster', initial: '', lifetime: 'encounter' }
    ],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const w = String(天气选择 || "起风") === "气压上升" ? "气压上升" : "起风"',
          'const wl = ring >= 6 ? 10 : 6',
          'vars.枯叶天气 = w',
          'concentrate(caster)',
          'env.set("下雨", ring >= 6 ? 10 : 5)',
          'env.set(w, wl)',
          'env.set("气温下降", 5)',
          'remind("枯叶风暴", "专注至多 1 分钟：20m 内下雨 " + (ring >= 6 ? 10 : 5) + " 层、" + w + " " + wl + " 层、气温下降 5 层；失去专注时消失。每回合 1 次可用 1 动作不耗 PP 对范围内目标施放 3 环暴风。", { turns: 10, unit: "round" })',
          'hint("枯叶风暴：已记录天气（下雨 " + (ring >= 6 ? 10 : 5) + "、" + w + " " + wl + "、气温下降 5）；专注期间可每回合 1 次用 1 动作不耗 PP 施放 3 环暴风（请手动操作）。")'
        ].join('\n')
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code) {',
          '  const w = String(vars.枯叶天气 || "起风")',
          '  env.set("下雨", 0)',
          '  env.set(w, 0)',
          '  env.set("气温下降", 0)',
          '  vars.枯叶天气 = ""',
          '  hint("枯叶风暴专注结束：下雨、起风/气压上升与气温下降层数消失。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 根源波动
  {
    schema: IR_SCHEMA,
    id: 'official.gen-yuan-bo-dong',
    name: '根源波动',
    description:
      '2 环 20（4 环 25、6 环 30）水特殊：发射 5 道光束（3 环可附赠多 1 道），每道单独攻击；3 环起命中后体质豁免失败获得命中次数层潮湿（5 环 2 倍，可叠至 20）；4 环目标有潮湿时修正 +0.5，超过 5 层每层 +0.1；6 环可选光束改为 1m 宽 12m 直线（敏捷豁免失败吃效果，修正 -1）。',
    meta: { ring: 2, power: 20, elemType: '水', psType: '特殊', costPP: 60 },
    params: [
      { key: '附赠光束', label: '3 环：消耗 1 附赠动作多射 1 道光束', type: 'bool', default: false },
      { key: '光束扫射', label: '6 环：光束改为 1m 宽 12m 直线扫射（敏捷豁免失败受击，修正 -1）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 6 ? 30 : ring >= 4 ? 25 : 20',
          'const extra = ring >= 3 && 附赠光束 ? 1 : 0',
          'if (extra > 0) resource(caster, "bonusAction", -1)',
          'const hits = 5 + extra',
          'const sweep = ring >= 6 && 光束扫射',
          'for (const t of targets) {',
          '  let mod = 0',
          '  const wet = t.status("潮湿")',
          '  if (ring >= 4 && wet > 0) mod += 0.5 + Math.max(0, wet - 5) * 0.1',
          '  let hitCount = 0',
          '  if (sweep) {',
          '    const sv = save(t, "敏捷")',
          '    const r = damage(t, p, { type: "水", noAttackRoll: true, modifier: (sv.ok ? -1 : 0) + mod, upcastBonus: false })',
          '    if (!sv.ok && r.damage > 0) hitCount = 1',
          '  } else {',
          '    for (let i = 0; i < hits; i++) {',
          '      const r = damage(t, p, { type: "水", modifier: mod, upcastBonus: false })',
          '      if (r.hit) hitCount += 1',
          '    }',
          '  }',
          '  if (ring >= 3 && hitCount > 0) {',
          '    if (!save(t, "体质").ok) {',
          '      const layers = (ring >= 5 ? hitCount * 2 : hitCount)',
          '      status(t, "潮湿", layers)',
          '    }',
          '  }',
          '}',
          'hint("根源波动：共 " + hits + " 道光束（每道威力 " + p + "；请按目标分配，本实现按每名选中目标承受全部光束结算；若需分配不同目标请分批施放）。")'
        ].join('\n')
      }
    ]
  },

  // 棘藤棒
  {
    schema: IR_SCHEMA,
    id: 'official.ji-teng-bang',
    name: '棘藤棒',
    description:
      '1 环 65→130 草物理穿刺（触及，攻击优势，近战武器普通攻击）：2 环体质豁免失败 2 层流血（上限 10）；3 环起按招式属性追加效果（草倒地/火炎热 3/水潮湿 3/岩石干燥 3；6 环 5 层且草倒地并 2 回合失移动力）；5 环目标属性抵抗时额外 +1 优势；6 环可用攻击动作。',
    meta: { ring: 1, power: 65, elemType: '草', psType: '物理', costPP: 30 },
    params: [
      { key: '属性', label: '本次招式的属性（影响 3/6 环额外效果）：草/火/水/岩石', type: 'string', default: '草' },
      { key: '属性抵抗', label: '5 环：目标因属性抵抗获得抗性（额外 +1 优势）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 110, 120, 130][ring] ?? 65',
          'const attr = String(属性 || "草")',
          'const advN = 1 + (ring >= 5 && 属性抵抗 ? 1 : 0)',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "草", aspect: "穿刺", adv: advN, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 2) {',
          '    if (!save(t, "体质").ok) {',
          '      const cur = t.status("流血")',
          '      const add = cur >= 10 ? 0 : Math.min(10 - cur, 2)',
          '      if (add > 0) status(t, "流血", add)',
          '      if (ring >= 3) {',
          '        const n = ring >= 6 ? 5 : 3',
          '        if (attr === "火") status(t, "炎热", n)',
          '        else if (attr === "水") status(t, "潮湿", n)',
          '        else if (attr === "岩石") status(t, "干燥", n)',
          '        else {',
          '          status(t, "倒地", 1)',
          '          if (ring >= 6) hint(t.name + "：6 环草属性效果——倒地且 2 回合内失去所有移动力。")',
          '        }',
          '      }',
          '    }',
          '  }',
          '}',
          'if (ring >= 6) hint("棘藤棒：6 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 森林咒术
  {
    schema: IR_SCHEMA,
    id: 'official.sen-lin-zhou-shu',
    name: '森林咒术',
    description:
      '2 环 1 动作（6m）：目标魅力豁免失败（可自愿失败）获得「森林咒术」1 分钟：计算属性相克时追加一次来自草属性的属性修正；视为诅咒，可被移除诅咒/高等复原术移除。',
    meta: { ring: 2, power: 0, elemType: '草', costPP: 60 },
    params: [
      { key: '目标自愿失败', label: '目标主动选择让豁免失败', type: 'bool', default: false }
    ],
    vars: [],
    statuses: [
      { name: '森林咒术', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const fail = 目标自愿失败 || !save(t, "魅力").ok',
          '  if (fail) {',
          '    status(t, "森林咒术", 10)',
          '    hint(t.name + "：获得「森林咒术」1 分钟——属性相克计算追加一次草属性修正（可被移除诅咒/高等复原术移除）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 毒击
  {
    schema: IR_SCHEMA,
    id: 'official.du-ji',
    name: '毒击',
    description:
      '1 环 100→175 毒物理穿刺（触及）：2 环体质豁免失败 2 层中毒；3 环起按目标中毒层数（剧毒按 20、被下毒不计）每层伤害修正 +0.1（上限 +1，5 环 +2，附加中毒前判定）；6 环若目标中毒 ≥10 层，伤害时先使其中毒/剧毒立即结算一次伤害（不扣层数）。',
    meta: { ring: 1, power: 100, elemType: '毒', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const poison = t.status("中毒") + t.status("剧毒") * 20',
          '  let mod = 0',
          '  if (ring >= 3) {',
          '    const cap = ring >= 5 ? 2 : 1',
          '    mod = Math.min(cap, Math.round(poison * 0.1 * 10) / 10)',
          '  }',
          '  damage(t, p, { type: "毒", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '  if (ring >= 6 && poison >= 10) {',
          '    if (t.status("剧毒") >= 10) tickStatus(t, "剧毒")',
          '    else if (t.status("中毒") >= 10) tickStatus(t, "中毒")',
          '  }',
          '  if (ring >= 2) {',
          '    if (!save(t, "体质").ok) status(t, "中毒", 2)',
          '  }',
          '}',
          'if (ring >= 4) hint("毒击：4 环起可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 毒千针
  {
    schema: IR_SCHEMA,
    id: 'official.du-qian-zhen',
    name: '毒千针',
    description:
      '1 环 70→140 毒物理穿刺（自身触及范围所有目标，6 环 +1m）：敏捷豁免失败 2/3/5 层中毒；2 环按目标中毒层数（剧毒按 20）每层 +0.1（上限 +1，6 环 +2，附加前判定）；4 环体质豁免失败另 +3 层流血（上限 10）。',
    meta: { ring: 1, power: 70, elemType: '毒', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'for (const t of targets) {',
          '  const poison = t.status("中毒") + t.status("剧毒") * 20',
          '  let mod = 0',
          '  if (ring >= 2) {',
          '    const cap = ring >= 6 ? 2 : 1',
          '    mod = Math.min(cap, Math.round(poison * 0.1 * 10) / 10)',
          '  }',
          '  const r = damage(t, p, { type: "毒", aspect: "穿刺", modifier: mod, upcastBonus: false })',
          '  if (r.hit) {',
          '    if (!save(t, "敏捷").ok) status(t, "中毒", ring >= 5 ? 5 : ring >= 3 ? 3 : 2)',
          '    if (ring >= 4) {',
          '      if (!save(t, "体质").ok) {',
          '        const cur = t.status("流血")',
          '        const add = cur >= 10 ? 0 : Math.min(10 - cur, 3)',
          '        if (add > 0) status(t, "流血", add)',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("毒千针：自身触及范围" + (ring >= 6 ? " +1m" : "") + "内所有目标（请选中）。")'
        ].join('\n')
      }
    ]
  },

  // 毒尾
  {
    schema: IR_SCHEMA,
    id: 'official.du-wei',
    name: '毒尾',
    description:
      '1 环 65→130 毒物理钝击（触及，攻击优势）：体质豁免失败 2 层中毒；2 环目标主动移动每 1m 令中毒/剧毒立即结算一次（修正 -6，持续至下下回合；5 环 -4）；3 环暴击时体质豁免自动失败且改为 4 层中毒；4 环暴击时先结算一次中毒；6 环对中毒目标额外 +1 优势，且被动移动也触发中毒伤害。',
    meta: { ring: 1, power: 65, elemType: '毒', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 65, 85, 100, 115, 125, 130][ring] ?? 65',
          'for (const t of targets) {',
          '  const advN = 1 + (ring >= 6 && t.status("中毒") > 0 ? 1 : 0)',
          '  const r = damage(t, p, { type: "毒", aspect: "钝击", adv: advN, upcastBonus: false })',
          '  if (!r.hit) continue',
          '  if (ring >= 4 && r.crit && t.status("中毒") > 0) tickStatus(t, "中毒")',
          '  if (r.crit && ring >= 3) {',
          '    status(t, "中毒", 4)',
          '  } else if (!save(t, "体质").ok) {',
          '    status(t, "中毒", 2)',
          '  }',
          '}',
          'if (ring >= 2) hint("毒尾：目标每主动移动 1m 令其中毒/剧毒立即结算一次（伤害修正 " + (ring >= 5 ? "-4" : "-6") + "，不扣层数），持续至其下下回合开始；6 环被动移动也触发（请手动结算）。")'
        ].join('\n')
      }
    ]
  },

  // 毒液陷阱
  {
    schema: IR_SCHEMA,
    id: 'official.du-ye-xian-jing',
    name: '毒液陷阱',
    description:
      '3 环（每短休 1 次，6 环 2 次）6m：敏捷豁免失败物攻/特攻 -25、移动力 -2m 持续 5 回合；若目标有中毒，层数立即翻倍（至多 +15；达到 20 层转为剧毒）；6 环若目标已有 ≥10 层中毒，其对本招式豁免劣势，弱化改为 -45 与 -4m。',
    meta: { ring: 3, power: 0, elemType: '毒', costPP: 90, maxCharge: 1, maxChargeByRing: { 6: 2 }, chargeAt: '每短休' },
    params: [],
    vars: [],
    statuses: [
      { name: '毒液陷阱·迟滞2', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -2 },
      { name: '毒液陷阱·迟滞4', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, movMdf: -4 }
    ],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const high = ring >= 6 && t.status("中毒") >= 10',
          '  const sv = save(t, "敏捷", { dis: high ? 1 : 0 })',
          '  if (!sv.ok) {',
          '    const down = high ? -45 : -25',
          '    attrMod(t, "物攻", down)',
          '    attrMod(t, "特攻", down)',
          '    status(t, high ? "毒液陷阱·迟滞4" : "毒液陷阱·迟滞2", 5)',
          '    const cur = t.status("中毒")',
          '    if (cur > 0) {',
          '      const add = Math.min(15, cur)',
          '      const total = cur + add',
          '      if (total >= 20) {',
          '        removeStatus(t, "中毒", 20)',
          '        status(t, "剧毒", 1)',
          '        hint(t.name + "：中毒层数翻倍达到 20 层 → 20 层转为 1 层剧毒（请按 DM 规则调整）。")',
          '      } else {',
          '        status(t, "中毒", add)',
          '      }',
          '    }',
          '  }',
          '}',
          'hint("毒液陷阱：6m 内目标；6 环对已有 ≥10 层中毒的目标：豁免劣势、弱化改为物攻/特攻 -45、移动力 -4m。")'
        ].join('\n')
      }
    ]
  }
]
