/**
 * 批量生成试跑批（batch-00，5 招）：覆盖 L1 工厂、L2 豁免/多段、复杂事件（专注+反应）与 L3 边界提示。
 * 严格对齐《PMDnD 招式手册 v1.0.1》对应条目；手册歧义/边界见各招式 hint 与 docs/gen/manifest.json。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'
import { makeAttackMove } from '../../../factory'

export const BATCH_00: MoveProgram[] = [
  // ── L1：纯直伤戏法，直接用参数化工厂 ──
  makeAttackMove({
    id: 'official.guang-jian-zhan',
    name: '光剑斩',
    description: '0 环光耀属性近战戏法：对触及范围内一个目标造成 60 威力物理挥砍伤害。',
    meta: { ring: 0, power: 60, elemType: '光耀', psType: '物理', costPP: 0 }
  }),

  // ── L2：豁免 + 升环 DC 缩放 + 状态分支 ──
  {
    schema: IR_SCHEMA,
    id: 'official.ju-du-ya',
    name: '剧毒牙',
    description: '3 环毒属性近战攻击（100 威力）：命中后体质豁免失败陷入剧毒，豁免成功改为获得 5 层中毒；每升一环豁免 DC +2。',
    meta: { ring: 3, power: 100, elemType: '毒', psType: '物理', costPP: 90 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const dc = moveDC() + Math.max(0, ring - 3) * 2',
          'for (const t of targets) {',
          '  const r = damage(t, 100, { type: "毒", upcastBonus: false })',
          '  if (!r.hit) continue',
          '  const sv = save(t, "体质", { dc })',
          '  if (!sv.ok) {',
          '    status(t, "剧毒", 1)',
          '    log(t.name + " 体质豁免失败（DC " + dc + "）：陷入剧毒")',
          '  } else {',
          '    status(t, "中毒", 5)',
          '    log(t.name + " 体质豁免成功（DC " + dc + "）：改为获得 5 层中毒")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // ── L2：多段固定威力 + 参数开关 + 技能检定优劣势 + 按目标分配 ──
  {
    schema: IR_SCHEMA,
    id: 'official.san-lian-ti',
    name: '三连踢',
    description:
      '2 环起对触及范围目标连续踢击 3 次（20 / 40 / 60 威力格斗物理），可为每次踢击指定不同目标；第三次踢击前可选择进行运动检定（DC 15，成功优势 / 失败劣势）；每升一环第三次踢击威力 +20、检定 DC +2。',
    meta: { ring: 2, power: 20, elemType: '格斗', psType: '物理', costPP: 60 },
    params: [
      {
        key: '进行运动检定',
        label: '第三次踢击前进行 DC 15 运动检定（成功优势 / 失败劣势）',
        type: 'bool',
        default: false
      }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'if (targets.length === 0) {',
          '  hint("三连踢需要至少选择 1 个目标：选中 1 个目标时 3 次踢击均命中该目标；选中多个目标时按所选顺序分别对应第 1 / 2 / 3 次踢击。")',
          '} else {',
          '  if (targets.length > 3) hint("三连踢只结算 3 次踢击，仅使用所选的前 3 个目标。")',
          '  const up = Math.max(0, ring - 2)',
          '  const p3 = 60 + up * 20',
          '  const dc = 15 + up * 2',
          '  const opts3 = { type: "格斗", upcastBonus: false }',
          '  if (进行运动检定) {',
          '    const ck = check(caster, "运动", { dc })',
          '    if (ck.ok) {',
          '      opts3.adv = 1',
          '      log("三连踢运动检定成功（DC " + dc + "）：第三次踢击获得优势")',
          '    } else {',
          '      opts3.dis = 1',
          '      log("三连踢运动检定失败（DC " + dc + "）：第三次踢击获得劣势")',
          '    }',
          '  }',
          '  const t1 = targets[0]',
          '  const t2 = targets[1] ?? targets[0]',
          '  const t3 = targets[2] ?? targets[1] ?? targets[0]',
          '  damage(t1, 20, { type: "格斗", upcastBonus: false })',
          '  damage(t2, 40, { type: "格斗", upcastBonus: false })',
          '  damage(t3, p3, opts3)',
          '}'
        ].join('\n')
      }
    ]
  },

  // ── 复杂型：自定义状态 + 专注 + 被动反应（onBeforeAttack / onConcentrationEnd）──
  {
    schema: IR_SCHEMA,
    id: 'official.ju-qi',
    name: '聚气',
    description: '1 环自身增益：保持专注至多 2 回合，期间自身所有攻击掷骰具有优势；专注结束时「聚气」状态解除。',
    meta: { ring: 1, power: 0, elemType: '一般', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    statuses: [
      {
        name: '聚气',
        accumulate: false,
        stack: 2,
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
          'concentrate(caster)',
          'status(caster, "聚气", 2)',
          'hint("聚气持续至你的下下回合开始（约 2 回合）；期间你的所有攻击掷骰具有优势，专注被打断时状态立即解除。")'
        ].join('\n')
      },
      {
        on: 'onBeforeAttack',
        code: 'if (attacker.hasStatus("聚气")) attackAdv(1)'
      },
      {
        on: 'onConcentrationEnd',
        code: [
          'if (target.code === caster.code && target.hasStatus("聚气")) {',
          '  removeStatus(target, "聚气")',
          '  log(target.name + " 的聚气随专注结束而解除")',
          '}'
        ].join('\n')
      }
    ]
  },

  // ── L3 边界型：跨卡复制类，只给提示与计时提醒 ──
  {
    schema: IR_SCHEMA,
    id: 'official.xie-sheng',
    name: '写生',
    description: '1 环（人工裁定边界）：临摹最近施放的招式并覆盖；复制行为的实际改表/次数限制由 DM 与玩家在招式库手工处理，本条只提供提示与计时提醒。',
    meta: { ring: 1, power: 0, elemType: '无属性', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: [
          'hint("写生：请在招式库手动复制目标招式（须为自你上一回合开始以来见过、在 30m 内施放且环位不高于你最大环位的招式；种族/职业/专有动作无法复制）。")',
          'hint("复制后的招式：PP 消耗 -30（至少 0）、伤害修正 -2、目标对其豁免具有优势、其施加状态的回合数/层数折半（能力变化等级按 5 的倍数取整）；使用一次后恢复为「写生」。")',
          'hint("手册施法资源栏写「1 附赠动作」而正文写「1 个动作」，动作消耗请以桌面约定为准。")',
          'remind("写生：复制招式状态", "复制的招式使用一次后恢复为「写生」；若对写生临时升环，每升一环复制招式可多使用一次。", { turns: 10, unit: "round" })'
        ].join('\n')
      }
    ]
  }
]
