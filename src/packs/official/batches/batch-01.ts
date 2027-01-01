/**
 * batch-01：种族戏法（20 招）。
 * 以 L1 工厂直伤为主，含 2 招 L2（嘲笑·豁免增伤分支、掷泥·豁免附加命中 -1 状态）与 2 招 L3（亡者丧钟 / 圣火术·手册仅引用 D&D 法术列表）。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'
import { makeAttackMove, makeSaveMove } from '../../../factory'

export const BATCH_01: MoveProgram[] = [
  // ── L3 边界：手册无具体机制 ──
  {
    schema: IR_SCHEMA,
    id: 'official.wang-zhe-sang-zhong',
    name: '亡者丧钟',
    description: '0 环（边界型）：手册仅注明参见《龙与地下城》法术列表，未给出自动化数值，按对应法术交 DM 人工裁定。',
    meta: { ring: 0, power: 0, elemType: '黯蚀', psType: '特殊', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: 'hint("亡者丧钟：手册未给出具体规则（仅注「见《龙与地下城》法术列表」），无自动化数值；请由 DM 按对应 D&D 法术人工裁定伤害与效果。")'
      }
    ]
  },

  // ── L1 直伤（工厂）──
  makeAttackMove({
    id: 'official.qin-shi',
    name: '侵蚀',
    description: '0 环黯蚀属性近战戏法（触及）：造成 60 威力物理穿刺伤害。',
    meta: { ring: 0, power: 60, elemType: '黯蚀', psType: '物理', costPP: 0 },
    aspect: '穿刺'
  }),
  makeAttackMove({
    id: 'official.gong-zhen',
    name: '共振',
    description: '0 环力场属性近战戏法（触及）：造成 60 威力物理伤害。',
    meta: { ring: 0, power: 60, elemType: '力场', psType: '物理', costPP: 0 }
  }),

  // ── L2：借机攻击加成（参数开关）──
  {
    schema: IR_SCHEMA,
    id: 'official.chu-qi-yi-ji',
    name: '出奇一击',
    description: '0 环恶属性近战戏法（触及）：造成 55 威力物理穿刺伤害；作为借机攻击使用时伤害修正 +1（用参数开关）。',
    meta: { ring: 0, power: 55, elemType: '恶', psType: '物理', costPP: 0 },
    params: [{ key: '借机攻击', label: '作为借机攻击使用（伤害修正 +1）', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const mod = 借机攻击 ? 1 : 0',
          'for (const t of targets) {',
          '  damage(t, 55, { type: "恶", aspect: "穿刺", modifier: mod })',
          '}'
        ].join('\n')
      }
    ]
  },

  makeAttackMove({
    id: 'official.ye-l-guang-shu',
    name: '叶绿光束',
    description: '0 环草属性远程戏法（12m）：造成 40 威力特殊伤害。',
    meta: { ring: 0, power: 40, elemType: '草', psType: '特殊', costPP: 0 }
  }),

  // ── L2：智力豁免成功则伤害修正 -2 ──
  makeSaveMove({
    id: 'official.chao-xiao',
    name: '嘲笑',
    description: '0 环恶属性远程戏法（12m，需与目标互相看见并听见）：智力豁免失败受到 50 威力特殊伤害，豁免成功则伤害修正 -2。',
    meta: { ring: 0, power: 50, elemType: '恶', psType: '特殊', costPP: 0 },
    save: { skill: '智力', beforeDamage: true, onSuccessModifier: -2 }
  }),

  // ── L3 边界：手册无具体机制 ──
  {
    schema: IR_SCHEMA,
    id: 'official.sheng-huo-shu',
    name: '圣火术',
    description: '0 环（边界型）：手册仅注明参见《龙与地下城》法术列表，未给出自动化数值，按对应法术交 DM 人工裁定。',
    meta: { ring: 0, power: 0, elemType: '光耀', psType: '特殊', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'self' },
    handlers: [
      {
        on: 'cast',
        code: 'hint("圣火术：手册未给出具体规则（仅注「见《龙与地下城》法术列表」），无自动化数值；请由 DM 按对应 D&D 法术人工裁定伤害与效果。")'
      }
    ]
  },

  makeAttackMove({
    id: 'official.jian-ying-chong-ji',
    name: '坚硬冲击',
    description: '0 环钢属性近战戏法（触及）：造成 60 威力物理钝击伤害。',
    meta: { ring: 0, power: 60, elemType: '钢', psType: '物理', costPP: 0 },
    aspect: '钝击'
  }),
  makeAttackMove({
    id: 'official.yao-jing-zhi-feng',
    name: '妖精之风',
    description: '0 环妖精属性远程戏法（12m）：造成 40 威力特殊伤害。',
    meta: { ring: 0, power: 40, elemType: '妖精', psType: '特殊', costPP: 0 }
  }),
  makeAttackMove({
    id: 'official.bao-shi-shan-yao',
    name: '宝石闪耀',
    description: '0 环岩石属性远程戏法（12m）：造成 40 威力特殊伤害。',
    meta: { ring: 0, power: 40, elemType: '岩石', psType: '特殊', costPP: 0 }
  }),
  makeAttackMove({
    id: 'official.han-qi-zhan',
    name: '寒气斩',
    description: '0 环冰属性近战戏法（触及）：造成 60 威力物理挥砍伤害。',
    meta: { ring: 0, power: 60, elemType: '冰', psType: '物理', costPP: 0 },
    aspect: '挥砍'
  }),
  makeAttackMove({
    id: 'official.xin-ling-chong-ji',
    name: '心灵冲击',
    description: '0 环超能力属性近战戏法（触及）：造成 60 威力物理穿刺伤害。',
    meta: { ring: 0, power: 60, elemType: '超能力', psType: '物理', costPP: 0 },
    aspect: '穿刺'
  }),
  makeAttackMove({
    id: 'official.da-nao',
    name: '打闹',
    description: '0 环妖精属性近战戏法（触及）：造成 60 威力物理钝击伤害。',
    meta: { ring: 0, power: 60, elemType: '妖精', psType: '物理', costPP: 0 },
    aspect: '钝击'
  }),

  // ── L2：伤害 + 敏捷豁免失败附加「泥糊」（1 回合命中 -1）──
  {
    schema: IR_SCHEMA,
    id: 'official.zhi-ni',
    name: '掷泥',
    description: '0 环地面属性远程戏法（12m）：造成 20 威力特殊钝击伤害；目标敏捷豁免失败则获得 1 回合「泥糊」（命中 -1）。',
    meta: { ring: 0, power: 20, elemType: '地面', psType: '特殊', costPP: 0 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      {
        name: '泥糊',
        accumulate: false,
        stack: 1,
        lossOnTurn: 1,
        lossOnHit: 0,
        lossOnHeal: 0,
        grandMdf: 0,
        onAttackMdf: -1,
        underAttackMdf: 0
      }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  const r = damage(t, 20, { type: "地面", aspect: "钝击" })',
          '  if (r.hit && !save(t, "敏捷").ok) {',
          '    status(t, "泥糊", 1)',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  makeAttackMove({
    id: 'official.an-ying-ji',
    name: '暗影击',
    description: '0 环幽灵属性近战戏法（触及）：造成 60 威力物理钝击伤害。',
    meta: { ring: 0, power: 60, elemType: '幽灵', psType: '物理', costPP: 0 },
    aspect: '钝击'
  }),
  makeAttackMove({
    id: 'official.shu-ye',
    name: '树叶',
    description: '0 环草属性近战戏法（触及）：造成 60 威力物理挥砍伤害。',
    meta: { ring: 0, power: 60, elemType: '草', psType: '物理', costPP: 0 },
    aspect: '挥砍'
  }),
  makeAttackMove({
    id: 'official.du-xing-chong-ji',
    name: '毒性冲击',
    description: '0 环毒属性近战戏法（触及）：视为徒手打击，造成 60 威力物理钝击伤害（伤害性相可随肢体变化，默认钝击）。',
    meta: { ring: 0, power: 60, elemType: '毒', psType: '物理', costPP: 0 },
    aspect: '钝击'
  }),
  makeAttackMove({
    id: 'official.shui-zhi-bian',
    name: '水之鞭',
    description: '0 环水属性近战戏法（触及）：造成 60 威力物理挥砍伤害。',
    meta: { ring: 0, power: 60, elemType: '水', psType: '物理', costPP: 0 },
    aspect: '挥砍'
  }),
  makeAttackMove({
    id: 'official.bo-dong-quan',
    name: '波动拳',
    description: '0 环格斗属性远程戏法（12m）：造成 40 威力特殊伤害。',
    meta: { ring: 0, power: 40, elemType: '格斗', psType: '特殊', costPP: 0 }
  }),
  makeAttackMove({
    id: 'official.bo-dao-chong-ji',
    name: '波导冲击',
    description: '0 环一般属性远程戏法（12m）：造成 40 威力特殊伤害。',
    meta: { ring: 0, power: 40, elemType: '一般', psType: '特殊', costPP: 0 }
  })
]
