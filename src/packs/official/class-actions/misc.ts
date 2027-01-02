/** PMDnD 官方包 · 宗派 / 教练 / 农艺师 / 通用及其他（按 docs/gen-extras/CONVENTIONS.md 逐批实现） */
import type { MoveProgram } from '../../../ir'
import { extra, st } from '../extras-kit'

export const MISC_ACTIONS: MoveProgram[] = [
  extra({
    id: 'official.class.ren-jian-he-yi',
    name: '人剑合一',
    desc: '兵圣宗动作（消耗 1 气）：本回合兵圣武器普通攻击获得无视钝击/挥砍/穿刺抗性、攻击距离翻倍、命中力量豁免失败沿连线击退或牵引至多 2m，并激活真气驻拳。',
    ring: null,
    cast: `hint("人剑合一：消耗 1 点气，使你本回合的兵圣武器普通攻击获得：①无视目标的钝击/挥砍/穿刺抗性（可作用于视为武器普通攻击的招式）；②攻击距离翻倍（近战武器保持不受威胁，远程武器仍受威胁；不作用于视为武器普通攻击的招式）；③命中且目标力量豁免失败时，沿你与目标的方向击退或牵引至多 2m（不作用于视为武器普通攻击的招式）；④激活职业特性真气驻拳。请 DM 手动应用上述效果。")`
  }),
  extra({
    id: 'official.class.jie-li-da-li',
    name: '借力打力',
    desc: '醉拳宗动作（1 反应，消耗 1 点气，触及）：被单体近战攻击时，若触及内有其他可见生物，以力量或敏捷对抗攻击掷骰最终值；成功则让攻击改打在触及内另一可见生物（攻击者除外）上。',
    ring: null,
    params: [
      { key: '对抗属性', label: '力量 / 敏捷', type: 'string', default: '力量' },
      { key: '攻击掷骰总值', label: '本次攻击掷骰的最终数值', type: 'number', default: 10 }
    ],
    cast: `
const mine = check(caster, 对抗属性)
const atkTotal = Math.max(0, Number(攻击掷骰总值) || 0)
if (mine.total >= atkTotal) {
  if (targets.length === 0) hint("借力打力：对抗成功（" + mine.total + " ≥ " + atkTotal + "），请选择触及范围内可被改打的目标。")
  for (const t of targets) {
    hint("借力打力：以「" + 对抗属性 + "」对抗成功（" + mine.total + " ≥ " + atkTotal + "）→ 本次单体近战攻击改为打在 " + t.name + " 上（请手动转移伤害；消耗 1 反应与 1 点气）。")
  }
} else {
  hint("借力打力：以「" + 对抗属性 + "」对抗失败（" + mine.total + " < " + atkTotal + "），攻击仍打向你。")
}
`
  }),
  extra({
    id: 'official.class.yuan-su-you-ti',
    name: '元素佑体',
    desc: '万法宗动作（1 附赠动作，消耗 5 气，自身）：将属性改为指定的一种属性组合（1–2 种不同属性），持续 1 分钟；仅影响属性一致加成与抗性。',
    ring: null,
    costPP: 0,
    target: { mode: 'self' },
    params: [
      { key: '属性1', label: '第一种属性', type: 'string', default: '一般' },
      { key: '属性2', label: '第二种属性（可空，不能相同）', type: 'string', default: '' }
    ],
    statuses: [st('元素佑体', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
const a = String(属性1 || "一般")
const b = String(属性2 || "")
if (b && b === a) {
  hint("元素佑体：两种属性不能相同，请修改属性2。")
} else if (b) {
  setType(caster, [a, b])
  status(caster, "元素佑体", 10)
  hint("元素佑体：属性组合变为「" + a + "/" + b + "」，持续 1 分钟（仅影响属性一致加成与抗性）。")
} else {
  setType(caster, a)
  status(caster, "元素佑体", 10)
  hint("元素佑体：属性变为「" + a + "」，持续 1 分钟（仅影响属性一致加成与抗性）。")
}
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-bing-dong-quan',
    name: '元素凝身：冰冻拳',
    desc: '1 环万法宗动作（1 动作，PP 30，触及，1 气）：徒手近战普通攻击，造成 85 威力冰属性物理钝击伤害；目标体质豁免失败获得 2 层冻伤。',
    ring: 1,
    power: 85,
    elemType: '冰',
    psType: '物理',
    costPP: 30,
    cast: `
for (const t of targets) {
  const r = damage(t, 85, { type: "冰", aspect: "钝击", upcastBonus: false })
  if (r.hit && !save(t, "体质").ok) status(t, "冻伤", 2)
}
hint("元素凝身：冰冻拳：本招式视为一次徒手近战普通攻击；伤害性相可能随你的拳头而改变，请按实际拳头调整。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-shuang-bei-feng-huan',
    name: '元素凝身：双倍奉还',
    desc: '3 环万法宗动作（1 反应，PP 90，1 气，自身）：即将受到物理伤害时进入「双倍奉还」状态（至多至下回合开始）；期间记录每次物理伤害；状态结束时立即进行一次近战徒手/武器普通攻击，首段额外威力 = floor(记录伤害 / 最大 HP×0.25%)；失能则移除且不触发。',
    ring: 3,
    costPP: 90,
    target: { mode: 'self' },
    vars: [{ key: '奉还伤害', label: '双倍奉还状态期间记录的物理伤害总量', scope: 'caster', initial: 0, lifetime: 'encounter' }],
    statuses: [st('双倍奉还', { lossOnTurn: 0, tags: ['状态'] })],
    cast: `
vars.奉还伤害 = 0
status(caster, "双倍奉还", 1)
hint("元素凝身：双倍奉还：进入状态（至多持续至你下回合开始；主动或被动结束时立即进行一次近战徒手或武器普通攻击）。期间每次受到物理伤害会被记录；状态结束时首段额外威力 = floor(记录伤害 / (最大 HP×0.25%))。陷入失能将移除状态且不触发。")
`,
    handlers: [
      {
        on: 'onDamageIncoming',
        code: `
if (target.code === caster.code && ctx.damageDef === "物防" && caster.hasStatus("双倍奉还")) {
  addVar(caster, "奉还伤害", Number(amount) || 0)
}
`
      },
      {
        on: 'onAttacked',
        code: `
if (target.code === caster.code && !target.hasStatus("双倍奉还") && caster.currentReaction > 0) {
  hint("即将受到攻击：若为物理伤害，如需消耗反应使用「元素凝身：双倍奉还」，请主动施放。")
}
`
      },
      {
        on: 'onTurnStart',
        code: `
if (target.code === caster.code && caster.hasStatus("双倍奉还")) removeStatus(caster, "双倍奉还")
`
      },
      {
        on: 'onStatusApplied',
        code: `
if (target.code === caster.code && ctx.statusName === "失能" && caster.hasStatus("双倍奉还")) removeStatus(caster, "双倍奉还")
`
      },
      {
        on: 'onStatusExpire',
        code: `
if (target.code === caster.code && statusName === "双倍奉还") {
  const rec = Number(vars.奉还伤害) || 0
  const maxHp = Number(caster.maxHP) || 1
  const extra = Math.floor(rec / (maxHp * 0.0025))
  vars.奉还伤害 = 0
  if (!caster.hasStatus("失能")) {
    hint("双倍奉还：状态结束 → 立即进行一次近战徒手/武器普通攻击，首段额外威力 +" + extra + "（记录物理伤害 " + rec + "）；请手动结算该次攻击。")
  }
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-sheng-jian',
    name: '元素凝身：圣剑',
    desc: '5 环万法宗动作（1 动作，PP 150，触及，1 气）：造成 165 威力格斗物理挥砍伤害，命中减值无效；HP 满或上次受伤前获「圣剑解封」，解封时攻击优势；可选剑气（3m 宽 6m 远，范围内敌人，伤害修正 -2）或剑阵（半径 2m，伤害修正 -1，受击目标对圣剑：普通攻击相克修正至少 +1 1 回合）。',
    ring: 5,
    power: 165,
    elemType: '格斗',
    psType: '物理',
    costPP: 150,
    params: [
      { key: '形态', label: '单体 / 剑气 / 剑阵（剑气剑阵需圣剑解封）', type: 'string', default: '单体' },
      { key: '强制解封', label: '视为处于圣剑解封状态', type: 'bool', default: false }
    ],
    statuses: [
      st('圣剑解封', { lossOnTurn: 1, tags: ['增益'] }),
      st('圣剑·剑阵', { lossOnTurn: 1, tags: ['负面'] })
    ],
    cast: `
if (强制解封 && !caster.hasStatus("圣剑解封")) status(caster, "圣剑解封", 1)
const unsealed = caster.hasStatus("圣剑解封")
const form = String(形态)
if (form === "剑气" && unsealed) {
  for (const t of targets) {
    if (isAlly(caster, t)) continue
    damage(t, 165, { type: "格斗", aspect: "挥砍", adv: 1, ignoreMissPenalty: true, modifier: -2, upcastBonus: false })
  }
  hint("圣剑·剑气：前方 3m 宽 6m 远范围内所有敌人（不含友方；不受受威胁影响；伤害修正 -2）。")
} else if (form === "剑阵" && unsealed) {
  for (const t of targets) {
    if (isAlly(caster, t)) continue
    damage(t, 165, { type: "格斗", aspect: "挥砍", adv: 1, ignoreMissPenalty: true, modifier: -1, upcastBonus: false })
    status(t, "圣剑·剑阵", 1)
  }
  hint("圣剑·剑阵：以自身为中心半径 2m 内所有敌人（不含友方；不受受威胁影响；伤害修正 -1）；受击目标 1 回合内受到圣剑：普通攻击时属性相克伤害修正至少 +1。")
} else {
  for (const t of targets) {
    damage(t, 165, { type: "格斗", aspect: "挥砍", adv: unsealed ? 1 : 0, ignoreMissPenalty: true, upcastBonus: false })
  }
  hint("元素凝身：圣剑：物理挥砍 165 威力，命中减值无效" + (unsealed ? "；圣剑解封状态下攻击具有优势。" : "；未处于圣剑解封状态（仅限下一回合可用 1 附赠动作不耗 PP 进入解封状态）。"))
}
`,
    handlers: [
      {
        on: 'onDamaged',
        code: `
if (target.code === caster.code && caster.hasStatus("圣剑解封")) removeStatus(caster, "圣剑解封")
`
      }
    ]
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-sheng-jian-pu-tong-gong-ji',
    name: '元素凝身：圣剑：普通攻击',
    desc: '5 环万法宗动作（1 攻击动作，PP 150，触及，1 气）：造成 165 威力格斗物理挥砍伤害；视为近战徒手或近战武器普通攻击。',
    ring: 5,
    power: 165,
    elemType: '格斗',
    psType: '物理',
    costPP: 150,
    cast: `
for (const t of targets) damage(t, 165, { type: "格斗", aspect: "挥砍", upcastBonus: false })
hint("元素凝身：圣剑：普通攻击：本次攻击视为一次近战徒手或近战武器普通攻击。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-zeng-qiang-quan',
    name: '元素凝身：增强拳',
    desc: '1 环万法宗动作（1 攻击动作，PP 30，触及，1 气，每短休 1 次）：徒手近战普通攻击造成 85 威力格斗物理钝击伤害；招式结束后自身物攻 +25。',
    ring: 1,
    power: 85,
    elemType: '格斗',
    psType: '物理',
    costPP: 30,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
for (const t of targets) {
  const r = damage(t, 85, { type: "格斗", aspect: "钝击", upcastBonus: false })
  if (r.hit) levelMod(caster, "物攻", 25)
}
hint("元素凝身：增强拳：招式结束后自身物攻 +25（命中时已自动追加）。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-hui-xing-quan',
    name: '元素凝身：彗星拳',
    desc: '3 环万法宗动作（1 动作，PP 90，触及，1 气，每短休 1 次）：造成 135 威力钢物理钝击伤害；通过 DC 15 力量技术检定则物攻 +35（失败不消耗次数）；命中且目标体质豁免失败陷入 3 层共振。',
    ring: 3,
    power: 135,
    elemType: '钢',
    psType: '物理',
    costPP: 90,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    cast: `
for (const t of targets) {
  const r = damage(t, 135, { type: "钢", aspect: "钝击", upcastBonus: false })
  if (r.hit && !save(t, "体质").ok) status(t, "共振", 3)
}
const ck = check(caster, "力量", { dc: 15 })
if (ck.ok) {
  levelMod(caster, "物攻", 35)
  hint("元素凝身：彗星拳：DC 15 力量技术检定成功（" + ck.total + "）→ 物攻 +35（每短休 1 次；已追加）。")
} else {
  hint("元素凝身：彗星拳：DC 15 力量技术检定失败（" + ck.total + "），不获得物攻增益（不消耗每短休次数）。")
}
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-hui-xing-quan-pu-tong-gong-ji',
    name: '元素凝身：彗星拳：普通攻击',
    desc: '3 环万法宗动作（1 攻击动作，PP 90，触及，1 气）：造成 135 威力钢物理钝击伤害；视为近战徒手或近战武器普通攻击。',
    ring: 3,
    power: 135,
    elemType: '钢',
    psType: '物理',
    costPP: 90,
    cast: `
for (const t of targets) damage(t, 135, { type: "钢", aspect: "钝击", upcastBonus: false })
hint("元素凝身：彗星拳：普通攻击：本攻击视为一次近战徒手或近战武器普通攻击。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-an-ming-qiang-ji',
    name: '元素凝身：暗冥强击',
    desc: '5 环万法宗动作（1 动作，PP 150，触及，1 气）：100 威力恶物理钝击，攻击具有 +2 优势；命中感知豁免失败获 3 层恍惚；可附赠动作+对应 PP 蓄力专注至多 10 回合（每回合暴击阈值 -1 至多 -6，蓄力后豁免劣势），力量豁免失败则倒地或击退 3m。',
    ring: 5,
    power: 100,
    elemType: '恶',
    psType: '物理',
    costPP: 150,
    params: [{ key: '蓄力回合', label: '已保持专注的蓄力回合数（0–10）', type: 'number', default: 0 }],
    cast: `
const charged = Math.max(0, Math.min(10, Number(蓄力回合) || 0))
const critT = 20 - Math.min(6, charged)
const svOpts = {}
if (charged >= 1) svOpts.dis = 1
for (const t of targets) {
  const r = damage(t, 100, { type: "恶", aspect: "钝击", adv: 2, critThreshold: critT, upcastBonus: false })
  if (r.hit) {
    if (!save(t, "感知", svOpts).ok) status(t, "恍惚", 3)
    if (!save(t, "力量", svOpts).ok) status(t, "倒地", 1)
  }
}
hint("元素凝身：暗冥强击：当前蓄力 " + charged + " 回合（暴击阈值 " + critT + "，蓄力后目标豁免劣势已应用：" + (charged >= 1 ? "是" : "否") + "）；威力 100 恶物理钝击、+2 优势、感知失败 3 层恍惚、力量失败倒地（可改为击退 3m，请手动）。6 环升环每环 +5。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-an-ying-quan',
    name: '元素凝身：暗影拳',
    desc: '4 环万法宗动作（1 攻击动作，PP 120，触及/3m，1 气）：150 威力幽灵物理钝击；攻击原始掷骰至少为 5；视为徒手近战攻击；命中拥有受威胁目标时命中减值无效。',
    ring: 4,
    power: 150,
    elemType: '幽灵',
    psType: '物理',
    costPP: 120,
    cast: `
for (const t of targets) {
  const r = damage(t, 150, { type: "幽灵", aspect: "钝击", naturalFloor: 5, ignoreMissPenalty: true, upcastBonus: false })
  if (r.hit) hint("元素凝身：暗影拳：" + t.name + " 命中（原始掷骰至少为 5；若目标有他人附加的受威胁状态则命中减值无效；请核对条件）。")
}
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-du-ji',
    name: '元素凝身：毒击',
    desc: '4 环万法宗动作（1 动作，PP 120，触及，1 气）：150 威力毒物理穿刺；命中后体质豁免失败获得 2 层中毒；按目标已有中毒层数（剧毒=20 层）每层伤害修正 +0.1（最多 +1，附加中毒前判定）。',
    ring: 4,
    power: 150,
    elemType: '毒',
    psType: '物理',
    costPP: 120,
    cast: `
for (const t of targets) {
  const stacks = (Number(t.status("中毒")) || 0) + (t.hasStatus("剧毒") ? 20 : 0)
  const mod = Math.min(1, stacks * 0.1)
  const r = damage(t, 150, { type: "毒", aspect: "穿刺", modifier: mod, upcastBonus: false })
  if (r.hit && !save(t, "体质").ok) status(t, "中毒", 2)
}
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-shui-liu-lian-da',
    name: '元素凝身：水流连打',
    desc: '5 环万法宗动作（1 动作，PP 150，触及，1 气）：发动 3 次近战徒手普通攻击，每次 30 威力水物理钝击，+2 优势；至少一次伤害则目标体质豁免失败获得 3+2×暴击次数层潮湿。',
    ring: 5,
    power: 30,
    elemType: '水',
    psType: '物理',
    costPP: 150,
    params: [{ key: '追加打击', label: '目标豁免失败后是否追加一次附赠动作打击', type: 'bool', default: false }],
    cast: `
let crits = 0
let hit = false
for (let i = 0; i < 3; i++) {
  for (const t of targets) {
    const r = damage(t, 30, { type: "水", aspect: "钝击", adv: 2, upcastBonus: false })
    if (r.hit) hit = true
    if (r.crit) crits++
  }
}
if (hit) {
  for (const t of targets) {
    if (!save(t, "体质").ok) {
      status(t, "潮湿", 3 + 2 * crits)
      if (追加打击) hint("元素凝身：水流连打：可用 1 附赠动作（不耗 PP）额外再发动一次打击（暴击阈值随目标潮湿层数每层 -1；请手动结算；本回合额外附加 " + (3 + 2 * crits) + " 层潮湿）。")
    }
  }
}
hint("元素凝身：水流连打：共 3 次打击，每次 30 威力水物理钝击（+2 优势；暴击 " + crits + " 次）。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-huo-yan-quan',
    name: '元素凝身：火焰拳',
    desc: '1 环万法宗动作（1 动作，PP 30，触及，1 气）：徒手近战普通攻击 85 威力火物理钝击；命中且目标体质豁免失败获得 2 层灼伤。',
    ring: 1,
    power: 85,
    elemType: '火',
    psType: '物理',
    costPP: 30,
    cast: `
for (const t of targets) {
  const r = damage(t, 85, { type: "火", aspect: "钝击", upcastBonus: false })
  if (r.hit && !save(t, "体质").ok) status(t, "灼伤", 2)
}
hint("元素凝身：火焰拳：视为一次徒手近战普通攻击。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-bao-lie-quan',
    name: '元素凝身：爆裂拳',
    desc: '4 环万法宗动作（1 动作，PP 120，触及，1 气）：目标敏捷豁免失败受到 225 威力格斗物理钝击伤害并获得混乱 1 回合。',
    ring: 4,
    power: 225,
    elemType: '格斗',
    psType: '物理',
    costPP: 120,
    cast: `
for (const t of targets) {
  if (!save(t, "敏捷").ok) {
    damage(t, 225, { type: "格斗", aspect: "钝击", noAttackRoll: true, upcastBonus: false })
    status(t, "混乱", 1)
  }
}
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-bai-wan-dun-zhong-quan',
    name: '元素凝身：百万吨重拳',
    desc: '3 环万法宗动作（1 动作，PP 90，触及，1 气）：180 威力一般物理钝击，自带劣势（目标束缚/失能时免除）；暴击时攻击掷骰 +5。',
    ring: 3,
    power: 180,
    elemType: '一般',
    psType: '物理',
    costPP: 90,
    cast: `
for (const t of targets) {
  const noDis = t.hasStatus("束缚") || t.hasStatus("失能")
  const opts = { type: "一般", aspect: "钝击", upcastBonus: false }
  if (!noDis) opts.dis = 1
  damage(t, 180, opts)
}
hint("元素凝身：百万吨重拳：暴击时攻击掷骰额外 +5（请 DM 手动调整）。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-bai-wan-dun-zhong-ti',
    name: '元素凝身：百万吨重踢',
    desc: '3 环万法宗动作（1 动作，PP 90，4m，1 气）：180 威力一般物理钝击，攻击具有劣势；不消耗移动力飞跃至目标身旁（触发借机攻击）。',
    ring: 3,
    power: 180,
    elemType: '一般',
    psType: '物理',
    costPP: 90,
    cast: `
for (const t of targets) damage(t, 180, { type: "一般", aspect: "钝击", dis: 1, upcastBonus: false })
hint("元素凝身：百万吨重踢：攻击具有劣势；施法后不消耗移动力飞跃至目标身旁（该移动会触发周围敌人的借机攻击，请手动处理）。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-po-huai-guang-xian',
    name: '元素凝身：破坏光线',
    desc: '5 环万法宗动作（1 动作，PP 150，自身前方 3m 宽 20m 直线，1 气）：范围内目标敏捷豁免失败受 200 威力力场特殊伤害（成功 -2）；护盾每点伤害消耗 2 点；魅力豁免失败一项强化向 0 变化 50；摧毁路径障碍；施法后自身失能 2 回合。',
    ring: 5,
    power: 200,
    elemType: '力场',
    psType: '特殊',
    costPP: 150,
    params: [{ key: '能力', label: '魅力豁免失败时被降低的正向能力', type: 'string', default: '物攻' }],
    aim: { shape: 'line', range: 20, width: 3, side: 'enemy' },
    cast: `
hint("元素凝身：破坏光线：自身前方 3m 宽 20m 直线范围内所有目标（请选中目标）。")
for (const t of targets) {
  const sv = save(t, "敏捷")
  const r = damage(t, 200, { type: "力场", def: "特防", noAttackRoll: true, shieldRatio: 2, modifier: sv.ok ? -2 : 0, upcastBonus: false })
  if (r.damage > 0 && !save(t, "魅力").ok) {
    const cur = levelOf(t, 能力)
    if (cur > 0) levelMod(t, 能力, -Math.min(50, cur))
    hint("破坏光线：" + t.name + " 魅力豁免失败 → 一项正向强化「" + 能力 + "」向 0 变化 50（已调整，请核对所选能力）。")
  }
}
status(caster, "失能", 2)
hint("破坏光线：路径上的普通障碍物/法术屏障/普通场地状态/困难地形将被摧毁（请 DM 裁定）；使用后自身失能 2 回合（无法被驱散）。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-jin-shen-zhan',
    name: '元素凝身：近身战',
    desc: '4 环万法宗动作（1 动作，PP 120，触及，1 气）：200 威力格斗物理钝击；自身物防与特防 -45（可叠加）；目标智力豁免失败获得 5 层看破。',
    ring: 4,
    power: 200,
    elemType: '格斗',
    psType: '物理',
    costPP: 120,
    cast: `
for (const t of targets) {
  damage(t, 200, { type: "格斗", aspect: "钝击", upcastBonus: false })
  if (!save(t, "智力").ok) status(t, "看破", 5)
}
levelMod(caster, "物防", -45)
levelMod(caster, "特防", -45)
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-lei-dian-quan',
    name: '元素凝身：雷电拳',
    desc: '1 环万法宗动作（1 动作，PP 30，触及，1 气）：徒手近战普通攻击 85 威力电物理钝击；命中且目标体质豁免失败获得 2 层麻痹。',
    ring: 1,
    power: 85,
    elemType: '电',
    psType: '物理',
    costPP: 30,
    cast: `
for (const t of targets) {
  const r = damage(t, 85, { type: "电", aspect: "钝击", upcastBonus: false })
  if (r.hit && !save(t, "体质").ok) status(t, "麻痹", 2)
}
hint("元素凝身：雷电拳：视为一次徒手近战普通攻击。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-lei-ming-cu-ji',
    name: '元素凝身：雷鸣蹴击',
    desc: '5 环万法宗动作（1 动作 + 1m 移动力，PP 150，触及，1 气）：165 威力格斗或电属性物理钝击；体质豁免失败物防 -20 并获 3 层看破（格斗）或 3 层麻痹（电）；本回合不受目标借机攻击；目标攻击前反应延后。',
    ring: 5,
    power: 165,
    elemType: '格斗',
    psType: '物理',
    costPP: 150,
    params: [{ key: '属性', label: '格斗 / 电', type: 'string', default: '格斗' }],
    cast: `
resource(caster, "mov", -1)
const elem = String(属性) === "电" ? "电" : "格斗"
for (const t of targets) {
  damage(t, 165, { type: elem, aspect: "钝击", upcastBonus: false })
  if (!save(t, "体质").ok) {
    levelMod(t, "物防", -20)
    if (elem === "电") status(t, "麻痹", 3)
    else status(t, "看破", 3)
  }
}
hint("元素凝身：雷鸣蹴击（" + elem + "属性）：本回合不会受到目标借机攻击；目标攻击前可生效的反应延后到攻击后（请手动处理；若选电属性则属性一致加成改为电）。")
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-yin-su-quan',
    name: '元素凝身：音速拳',
    desc: '1 环万法宗动作（1 动作，PP 30，自身 2m 锥形，1 气）：对 2m 锥状范围内生物造成 80 威力格斗物理钝击伤害。',
    ring: 1,
    power: 80,
    elemType: '格斗',
    psType: '物理',
    costPP: 30,
    aim: { shape: 'cone', range: 2, angle: 90, side: 'enemy' },
    cast: `
hint("元素凝身：音速拳：攻击自你面前 2m 锥状范围内所有生物（请选中目标）。")
for (const t of targets) damage(t, 80, { type: "格斗", aspect: "钝击", upcastBonus: false })
`
  }),
  extra({
    id: 'official.class.yuan-su-ning-shen-long-zhua',
    name: '元素凝身：龙爪',
    desc: '3 环万法宗动作（1 攻击动作，PP 90，触及，1 气）：135 威力龙物理挥砍；命中且体质豁免失败获得 2 层流血（最多附加到 5 层）。',
    ring: 3,
    power: 135,
    elemType: '龙',
    psType: '物理',
    costPP: 90,
    cast: `
for (const t of targets) {
  const r = damage(t, 135, { type: "龙", aspect: "挥砍", upcastBonus: false })
  if (r.hit && !save(t, "体质").ok) {
    const cur = Number(t.status("流血")) || 0
    const add = Math.max(0, Math.min(5 - cur, 2))
    if (add > 0) status(t, "流血", add)
  }
}
`
  }),
  extra({
    id: 'official.class.ao-fa-ji-yi',
    name: '奥法技艺',
    desc: '奥法密探动作（每短休 1 次）：可以使用附赠动作来使用原本需要动作使用的魔法装备效果。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("奥法技艺：消耗 1 附赠动作（每短休 1 次），使用一件原本需要 1 个动作才能使用的魔法装备效果（请手动结算该装备效果）。")`
  }),
  extra({
    id: 'official.class.you-ying-dou-peng',
    name: '幽影斗篷',
    desc: '暗影宗动作（1 动作或 1 附赠动作，自身）：处于重度遮蔽状态时，进入持续至长休的隐形状态；攻击或施法时立即显形。',
    ring: null,
    target: { mode: 'self' },
    cast: `hint("幽影斗篷：处于重度遮蔽状态时可使用 1 动作或 1 附赠动作，进入持续至长休的隐形状态；攻击或施法时立即显形（请手动添加/移除隐形状态）。")`
  }),
  extra({
    id: 'official.class.ji-jiu-shu',
    name: '急救术',
    desc: '医师动作：协助濒死生物时医药检定获得优势；检定成功则其额外获得一次来自你的 30 威力治疗（任意属性，感知）。',
    ring: null,
    power: 30,
    elemType: '无属性',
    psType: '物理',
    target: { mode: 'manual' },
    cast: `
if (targets.length === 0) hint("急救术：请选择濒死生物。")
for (const t of targets) {
  heal(t, 30, { power: true })
  hint("急救术：协助濒死生物时医药检定获得优势；检定成功 → " + t.name + " 额外获得 30 威力治疗（任意属性，感知；已结算）。")
}
`
  }),
  extra({
    id: 'official.class.zhan-dou-feng-ge-shou-hu',
    name: '战斗风格：守护',
    desc: '通用动作（1 反应，触及）：可见生物攻击你身边触及内除你外的目标时，迫使该攻击对该目标的所有攻击掷骰具有劣势（须持用盾牌）；直到你下回合开始你对该目标视为拥有掩护。',
    ring: null,
    target: { mode: 'manual' },
    cast: `hint("战斗风格：守护：消耗 1 反应（须持用盾牌）：使该生物对本次目标的所有攻击掷骰具有劣势（请手动施加）；直到你下回合开始，你对该目标视为拥有掩护。") `
  }),
  extra({
    id: 'official.class.zhi-dao-chong-neng',
    name: '指导充能',
    desc: '教练动作（每短休 1 充能，上限 1）：每短休获得指导充能数 = 教练等级 ÷10 向下取整。',
    ring: null,
    metaExtra: { maxCharge: 1, chargeAt: '每短休' },
    target: { mode: 'self' },
    cast: `hint("指导充能：每短休获得指导充能 = 教练等级 ÷10 向下取整（上限同数量；未用不累加）。") `
  }),
  extra({
    id: 'official.class.xian-ling-ti',
    name: '显灵体',
    desc: '散打宗动作：从光耀/黯蚀/超能力中选择一种，使以攻击动作或附赠动作发动的徒手普通攻击额外造成 20 威力该属性特殊伤害（物攻，格斗，感知）；每回合可更换属性（攻击中途不可）。',
    ring: null,
    power: 20,
    elemType: '无属性',
    psType: '物理',
    params: [{ key: '属性', label: '光耀 / 黯蚀 / 超能力', type: 'string', default: '光耀' }],
    cast: `hint("显灵体：选择属性「" + 属性 + "」；本回合以攻击动作或附赠动作发动的徒手普通攻击额外造成 20 威力该属性特殊伤害（物攻，格斗，感知）；每回合可更换属性（请手动追加）。") `
  }),
  extra({
    id: 'official.class.an-ying-yi-ji',
    name: '暗影一击',
    desc: '暗影宗动作（1 攻击动作，3 气，6m）：处于躲藏或隐形时，对 6m 内生物不消耗移动力传送到其近身并以主手徒手/武器普通攻击，额外造成 140 威力超能力特殊伤害（物攻，格斗，感知）；躲藏/隐形优势生效。',
    ring: null,
    power: 140,
    elemType: '超能力',
    psType: '特殊',
    target: { mode: 'manual' },
    cast: `
if (targets.length === 0) hint("暗影一击：请选择 6m 范围内目标（需处于躲藏或隐形状态）。")
for (const t of targets) {
  damage(t, 140, { type: "超能力", attack: "物攻", def: "特防", noAttackRoll: true, upcastBonus: false })
  hint("暗影一击：不消耗移动力传送至 " + t.name + " 近身并进行主手徒手/武器普通攻击（躲藏/隐形优势生效），额外造成 140 威力超能力特殊伤害（物攻/格斗/感知；不继承攻击动作 -1 修正；消耗 1 攻击动作与 3 点气）。")
}
`
  }),
  extra({
    id: 'official.class.an-ying-ji-yi-yun-wu-shu',
    name: '暗影技艺：云雾术',
    desc: '暗影宗动作（1 反应，1 点气，PP 30，自身，专注 1 小时）：即将受击前以自身为中心释放云雾术（半径 4m 重度遮蔽）；可选择不保持专注（持续至下下回合开始）。',
    ring: 1,
    costPP: 30,
    params: [{ key: '不保持专注', label: '不保持专注（持续至下下回合开始）', type: 'bool', default: false }],
    target: { mode: 'self' },
    cast: `
const rounds = 不保持专注 ? 2 : 600
if (!不保持专注) concentrate(caster)
zone.create({ name: "云雾术", radius: 4, center: { x: caster.x, y: caster.y }, rounds: rounds, maxPerOwner: 1 })
hint("暗影技艺：云雾术：以自身为中心半径 4m 球状浓雾（重度遮蔽）" + (不保持专注 ? "，不保持专注持续 2 回合。" : "，保持专注至多 1 小时。") + "（消耗 1 反应、1 气与 30PP）")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) zone.remove("云雾术", { caster: caster.code })
`
      }
    ]
  }),
  extra({
    id: 'official.class.an-ying-ji-yi-chen-mo-shu',
    name: '暗影技艺：沉默术',
    desc: '暗影宗动作（2 环，1 动作，1 气，12m，专注 10 分钟）：半径 4m 区域无声；区域内生物/物件获得力场 +1 抗性，生物耳聋，无法施放言语成分法术。',
    ring: 2,
    costPP: 0,
    statuses: [st('沉默术·耳聋', { lossOnTurn: 1, typeMdf: { 力场: -1 }, tags: ['负面'] })],
    cast: `
concentrate(caster)
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? { x: targets[0].x, y: targets[0].y } : { x: caster.x, y: caster.y }
zone.create({ name: "沉默术", radius: 4, center: centerPt, rounds: 100, maxPerOwner: 1 })
for (const t of targets) {
  if (inCircle(t, centerPt.x, centerPt.y, 4)) status(t, "沉默术·耳聋", 10)
}
hint("暗影技艺：沉默术：以指定点为中心半径 4m 球状区域无声；区域内生物/物件获得力场 +1 抗性、生物耳聋、无法施放言语成分法术（请手动处理范围与耳聋）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  zone.remove("沉默术", { caster: caster.code })
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "暗影技艺：沉默术" })
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.an-ying-ji-yi-xing-dong-wu-zong',
    name: '暗影技艺：行动无踪',
    desc: '暗影宗动作（2 环，1 动作，2 气，自身，专注 1 小时）：自身 6m 内选定若干生物隐匿检定 +10，且不能被魔法以外手段追踪。',
    ring: 2,
    costPP: 0,
    target: { mode: 'manual' },
    statuses: [st('行动无踪', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
concentrate(caster)
for (const t of targets) {
  if (t.code === caster.code || (isAlly(caster, t) && distance(caster, t) <= 6)) status(t, "行动无踪", 1)
}
hint("暗影技艺：行动无踪：指定自身 6m 内若干生物（含自己）隐匿检定 +10，且不能被魔法以外手段追踪（已附加状态；专注至多 1 小时）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) {
  for (const c of allCreatures()) removeStatusBySource(c, { caster: caster.code, move: "暗影技艺：行动无踪" })
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.an-ying-ji-yi-hei-an-shu',
    name: '暗影技艺：黑暗术',
    desc: '暗影宗动作（2 环，1 动作，2 气，12m，专注 10 分钟）：半径 3m 魔法黑暗（黑暗视觉无法看穿，非魔法光无法照明）；可跟随物件移动。',
    ring: 2,
    costPP: 0,
    cast: `
concentrate(caster)
const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? { x: targets[0].x, y: targets[0].y } : { x: caster.x, y: caster.y }
zone.create({ name: "黑暗术", radius: 3, center: centerPt, rounds: 100, maxPerOwner: 1 })
hint("暗影技艺：黑暗术：以指定点为中心半径 3m 球状魔法黑暗（黑暗视觉无法看穿，非魔法光无法照明；可放在物件上跟随移动；区域内 2 环或更低环阶光源法术被解除）。")
`,
    handlers: [
      {
        on: 'onConcentrationEnd',
        code: `
if (target.code === caster.code) zone.remove("黑暗术", { caster: caster.code })
`
      }
    ]
  }),
  extra({
    id: 'official.class.an-ying-ji-yi-hei-an-shi-jue',
    name: '暗影技艺：黑暗视觉',
    desc: '暗影宗动作（2 环，1 动作，2 气，触及，8 小时）：触碰一个自愿生物，使其获得 12m 黑暗视觉。',
    ring: 2,
    costPP: 0,
    statuses: [st('黑暗视觉', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
for (const t of targets) {
  status(t, "黑暗视觉", 1)
  hint("暗影技艺：黑暗视觉：" + t.name + " 获得 12m 黑暗视觉，持续 8 小时（需自愿）。")
}
`
  }),
  extra({
    id: 'official.class.an-ying-bu',
    name: '暗影步',
    desc: '暗影宗动作（1 附赠动作，3 气，12m）：处于轻度或重度遮蔽时，传送到 12m 内可见的微光或黑暗区域；随后本回合下一次近战攻击获得优势。',
    ring: null,
    target: { mode: 'self' },
    cast: `
nextAttackMod(caster, { adv: 1, uses: 1 })
hint("暗影步：消耗 1 附赠动作与 3 点气，传送至 12m 内可见且处于微光/黑暗的区域（请手动移动棋子）；随后本回合下一次近战攻击获得优势（已注入）。")
`
  }),
  extra({
    id: 'official.class.qi-gong-zhen-quan-ji',
    name: '气共振：拳击',
    desc: '散打宗动作（1 攻击动作，消耗 1 气，触及）：对触及内目标进行一次主手徒手普通攻击，并使其获得「气共振」状态 10 回合。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '威力', label: '本次徒手攻击威力', type: 'number', default: 0 }],
    statuses: [st('气共振', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
const p = Math.max(0, Number(威力) || 0)
for (const t of targets) {
  if (p > 0) damage(t, p, { type: "无属性", aspect: "钝击", upcastBonus: false })
  status(t, "气共振", 10)
  hint("气共振：拳击：消耗 1 气；对 " + t.name + " 进行主手徒手普通攻击" + (p > 0 ? "（威力 " + p + "）" : "（请在威力参数填写）") + " 并附加 10 回合「气共振」状态。")
}
`
  }),
  extra({
    id: 'official.class.qi-gong-zhen-bao-po',
    name: '气共振：爆破',
    desc: '散打宗动作（消耗 1 气，12m）：选择 12m 内拥有「气共振」的生物，移除其气共振，对附近 2m 内所有敌对生物造成 90 威力力场物理伤害（格斗，感知），并对他们也可触发连锁爆破（需先有气共振）。',
    ring: null,
    power: 90,
    elemType: '力场',
    psType: '物理',
    target: { mode: 'manual' },
    statuses: [st('气共振', { lossOnTurn: 1, tags: ['负面'] })],
    aim: { shape: 'circle', range: 2, side: 'enemy', centered: true },
    cast: `
if (targets.length === 0) hint("气共振：爆破：请选择 12m 内拥有气共振的目标及其附近 2m 内敌对生物。")
for (const t of targets) {
  if (t.hasStatus("气共振")) removeStatus(t, "气共振")
  damage(t, 90, { type: "力场", aspect: "钝击", attack: "物攻", mod: "感知", def: "物防", noAttackRoll: true, upcastBonus: false })
  hint("气共振：爆破：已移除 " + t.name + " 的气共振并造成 90 威力力场物理伤害（格斗，感知）；附近 2m 内敌对生物同样受影响，若其也有气共振可触发连锁爆破（请手动处理）。")
}
`
  }),
  extra({
    id: 'official.class.qi-shu-zhuan-hua',
    name: '气术转化',
    desc: '万法宗动作（1 附赠动作，自身）：消耗若干点气，每点气回复 20 PP；或使用最多 90PP，每 30PP 恢复 1 点气（每场战斗最多回复等同于气上限）。',
    ring: null,
    target: { mode: 'self' },
    params: [
      { key: '模式', label: '气转PP / PP转气', type: 'string', default: '气转PP' },
      { key: '数量', label: '消耗气点数 或 消耗 30PP 的倍数（1–3）', type: 'number', default: 1 }
    ],
    cast: `
const n = Math.max(1, Math.floor(Number(数量) || 1))
if (String(模式) === "PP转气") {
  const k = Math.min(3, n)
  const pp = k * 30
  resource(caster, "pp", -pp)
  hint("气术转化（PP转气）：消耗 1 附赠动作与 " + pp + " PP → 恢复 " + k + " 点气（每 30PP 1 点；每场战斗最多回复气上限）。")
} else {
  const gain = n * 20
  resource(caster, "pp", gain)
  hint("气术转化（气转PP）：消耗 1 附赠动作与 " + n + " 点气 → 回复 " + gain + " PP（每点气 20 PP）。")
}
`
  }),
  extra({
    id: 'official.class.hun-yuan-ti',
    name: '混元体',
    desc: '散打宗动作（1 动作，每长休 1 次，自身）：获得一次 150 威力治疗（任意属性，感知），恢复一半气点（向下取整），并进入 3 回合「混元体」状态：每回合开始获得 1 个额外附赠动作并恢复 1 点气。',
    ring: null,
    power: 150,
    metaExtra: { maxCharge: 1, chargeAt: '每长休' },
    target: { mode: 'self' },
    statuses: [st('混元体', { lossOnTurn: 1, tags: ['增益'] })],
    cast: `
resource(caster, "action", -1)
heal(caster, 150, { power: true, mod: "感知" })
status(caster, "混元体", 3)
hint("混元体：消耗 1 动作（每长休 1 次），获得 150 威力治疗（任意属性，感知）；恢复一半气点（向下取整，请手动调整气点）；进入 3 回合「混元体」：每回合开始获得 1 个额外附赠动作并恢复 1 点气。")
`,
    handlers: [
      {
        on: 'onTurnStart',
        code: `
if (target.code === caster.code && caster.hasStatus("混元体")) {
  resource(caster, "bonusAction", 1)
  hint("混元体：回合开始 → 获得 1 个额外附赠动作，并恢复 1 点气（请手动增加气点）。")
}
`
      }
    ]
  }),
  extra({
    id: 'official.class.you-ren-you-yu',
    name: '游刃有余',
    desc: '兵圣宗动作：30 级起持握近战兵圣武器且本回合以徒手打击（90 级起也含近战兵圣武器攻击）作为攻击动作的一部分后，直到下回合开始回避 +2（需仍持握武器且未失能，不叠加）；30 级起可 1 附赠动作使本回合兵圣武器远程攻击攻击掷骰 +1 且原始掷骰至少 5，90 级起不消耗附赠动作、始终生效且改为 +2。',
    ring: null,
    target: { mode: 'self' },
    params: [
      { key: '等级', label: '角色等级（30/90 级阶梯）', type: 'number', default: 1 },
      { key: '模式', label: '防御（回避 +2）/ 远程强化', type: 'string', default: '防御' },
      { key: '触发方式', label: '防御触发：徒手 / 近战兵圣武器攻击', type: 'string', default: '徒手' }
    ],
    cast: `
const lv = Number(等级) || 0
if (lv < 30) {
  hint("游刃有余：30 级起生效。")
} else if (String(模式) === "防御") {
  const byWeapon = String(触发方式) === "近战兵圣武器攻击"
  if (byWeapon && lv < 90) {
    hint("游刃有余（防御）：30 级仅徒手打击可触发回避 +2；90 级起近战兵圣武器攻击也能触发。")
  } else {
    attrMod(caster, "闪避", 2)
    remind("游刃有余·回避 +2", caster.name + " 持握近战兵圣武器且本回合以" + (byWeapon ? "近战兵圣武器攻击" : "徒手打击") + "作为攻击动作的一部分 → 直到下回合开始回避 +2（需仍持握该武器且未失能，不叠加）。", { turns: 1, unit: "round", targets: [caster] })
    hint("游刃有余（防御）：" + (byWeapon ? "90 级" : "30 级") + " → 直到下回合开始回避 +2（已追加固定属性；需仍持握近战兵圣武器且未失能，不叠加）。")
  }
} else {
  const bonus = lv >= 90 ? 2 : 1
  if (lv < 90) resource(caster, "bonusAction", -1)
  nextAttackMod(caster, { naturalBonus: bonus, naturalFloor: 5, uses: 99, tags: ["游刃有余"] })
  hint("游刃有余（远程强化）：" + (lv >= 90 ? "90 级起不消耗附赠动作且始终生效：攻击掷骰 +2" : "消耗 1 附赠动作：本回合兵圣武器远程攻击（含招式与法术）攻击掷骰 +1 且攻击原始掷骰至少为 5") + "，持续到你的下一回合开始（已注入下一次攻击修正）。")
}
`
  }),
  extra({
    id: 'official.class.ji-feng-lian-ji-san-da-ji-qiao',
    name: '疾风连击：散打技巧',
    desc: '散打宗动作（1 附赠动作 + 1 点气，触及）：对一个触及内目标发动两次副手徒手普通攻击；其中任一次命中时可使目标承受一种效应（多次命中只选一个）：敏捷豁免失败倒地；力量豁免失败沿远离你方向推离至多 3m；目标当前回合与下回合无法使用反应。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '徒手威力', label: '徒手攻击威力（自行填写）', type: 'number', default: 0 },
      { key: '效应', label: '命中效应：倒地 / 击退 / 禁反应', type: 'string', default: '倒地' }
    ],
    statuses: [st('反应封锁', { lossOnTurn: 1, reactionMdf: -1, tags: ['负面'] })],
    cast: `
resource(caster, "bonusAction", -1)
const p = Math.max(0, Number(徒手威力) || 0)
if (targets.length === 0) hint("疾风连击：散打技巧：消耗 1 附赠动作与 1 点气，请选择触及范围内一个目标。")
for (const t of targets) {
  let hits = 0
  if (p > 0) {
    for (let i = 0; i < 2; i++) {
      const r = damage(t, p, { type: "无属性", aspect: "钝击", upcastBonus: false })
      if (r.hit) hits += 1
    }
  }
  if (p === 0 || hits > 0) {
    if (String(效应) === "击退") {
      if (!save(t, "力量").ok) {
        push(t, 3)
        hint("疾风连击：散打技巧：" + t.name + " 力量豁免失败 → 沿远离你的方向推离至多 3m。")
      } else hint("疾风连击：散打技巧：" + t.name + " 力量豁免成功，未被推离。")
    } else if (String(效应) === "禁反应") {
      status(t, "反应封锁", 2)
      hint("疾风连击：散打技巧：" + t.name + " 当前回合与下回合无法使用反应（已附加 2 回合反应封锁近似）。")
    } else {
      if (!save(t, "敏捷").ok) {
        status(t, "倒地", 1)
        hint("疾风连击：散打技巧：" + t.name + " 敏捷豁免失败 → 倒地。")
      } else hint("疾风连击：散打技巧：" + t.name + " 敏捷豁免成功，未倒地。")
    }
  } else {
    hint("疾风连击：散打技巧：对 " + t.name + " 的两次副手徒手攻击均未命中，不触发效应。")
  }
  hint("疾风连击：散打技巧：消耗 1 附赠动作与 1 点气，对 " + t.name + " 发动两次副手徒手普通攻击" + (p > 0 ? "（威力 " + p + "，命中 " + hits + " 次）" : "（请在「徒手威力」填写威力）") + "；多次命中只能选择一种效应。")
}
`
  }),
  extra({
    id: 'official.class.zhi-ji-zhi-bi-wu-li-gong-jiang',
    name: '知己知彼（物理工匠）',
    desc: '物理工匠动作（每长休 2 + 智力调整值次，至少 2 次）：近战或远程武器攻击命中时，目标若穿着护甲（含服装）且敏捷豁免失败，获得 10 回合「装甲扰乱」：目标物防或特防 -50（自选）；可由队友协助或自己 1 动作解除；非宝可梦生物敏捷豁免优势；60 级起暴击自动附加，无需豁免且不消耗次数。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（60 级暴击自动附加）', type: 'number', default: 1 },
      { key: '减少属性', label: '物防 / 特防', type: 'string', default: '物防' },
      { key: '暴击', label: '本次武器攻击为暴击（60 级自动生效）', type: 'bool', default: false },
      { key: '目标非宝可梦', label: '目标为非宝可梦生物（敏捷豁免优势）', type: 'bool', default: false }
    ],
    statuses: [st('装甲扰乱', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
const lv = Number(等级) || 0
const key = String(减少属性) === "特防" ? "特防" : "物防"
if (targets.length === 0) hint("知己知彼（物理工匠）：请选择被近战或远程武器攻击命中的目标。")
for (const t of targets) {
  if (暴击 && lv >= 60) {
    attrMod(t, key, -50)
    status(t, "装甲扰乱", 10)
    hint("知己知彼（物理工匠）：60 级暴击自动附加装甲扰乱（无需豁免、不消耗次数）：" + t.name + " " + key + " -50，持续 10 回合；可由队友协助或自己消耗 1 动作解除。")
  } else {
    const svOpts = {}
    if (目标非宝可梦) svOpts.adv = 1
    if (!save(t, "敏捷", svOpts).ok) {
      attrMod(t, key, -50)
      status(t, "装甲扰乱", 10)
      hint("知己知彼（物理工匠）：" + t.name + " 敏捷豁免失败 → 装甲扰乱 10 回合（" + key + " -50，来自状态）；可由队友协助或自己消耗 1 动作解除；每长休 2 + 智力调整值（至少 2）次。")
    } else {
      hint("知己知彼（物理工匠）：" + t.name + " 敏捷豁免成功" + (目标非宝可梦 ? "（非宝可梦生物具有优势）" : "") + "，未陷入装甲扰乱。")
    }
  }
}
`
  }),
  extra({
    id: 'official.class.zhi-ji-zhi-bi-mo-fa-gong-jiang',
    name: '知己知彼（魔法工匠）',
    desc: '魔法工匠动作（每长休 2 + 智力调整值次，至少 2 次）：以一次攻击对目标造成特殊伤害时，目标若穿着护甲（含服装）且敏捷豁免失败，获得 10 回合「装甲干扰」：目标攻击或特攻 -50（自选）；可由队友协助或自己 1 动作解除；非宝可梦生物敏捷豁免优势；60 级起被干扰目标无法使用带姿势（S）成分动作且敏捷豁免劣势。',
    ring: null,
    metaExtra: { maxCharge: 2, chargeAt: '每长休' },
    target: { mode: 'manual' },
    params: [
      { key: '等级', label: '角色等级（60 级强化）', type: 'number', default: 1 },
      { key: '减少属性', label: '攻击 / 特攻', type: 'string', default: '特攻' },
      { key: '目标非宝可梦', label: '目标为非宝可梦生物（敏捷豁免优势）', type: 'bool', default: false }
    ],
    statuses: [st('装甲干扰', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
const lv = Number(等级) || 0
const key = String(减少属性) === "物攻" || String(减少属性) === "攻击" ? "物攻" : "特攻"
if (targets.length === 0) hint("知己知彼（魔法工匠）：请选择被攻击造成特殊伤害的目标。")
for (const t of targets) {
  const svOpts = {}
  if (目标非宝可梦) svOpts.adv = 1
  if (!save(t, "敏捷", svOpts).ok) {
    attrMod(t, key, -50)
    status(t, "装甲干扰", 10)
    hint("知己知彼（魔法工匠）：" + t.name + " 敏捷豁免失败 → 装甲干扰 10 回合（" + key + " -50，来自状态）；可由队友协助或自己消耗 1 动作解除；" + (lv >= 60 ? "60 级起被干扰目标无法使用带姿势（S）成分的动作，且其敏捷豁免具有劣势。" : "每长休 2 + 智力调整值（至少 2）次。"))
  } else {
    hint("知己知彼（魔法工匠）：" + t.name + " 敏捷豁免成功" + (目标非宝可梦 ? "（非宝可梦生物具有优势）" : "") + "，未陷入装甲干扰。")
  }
}
`
  }),
  extra({
    id: 'official.class.zi-ran-xing-zhe-bo-zhong-zhe',
    name: '自然行者（播种者）',
    desc: '农艺师动作（1 附赠动作）：选择一种背景场地状态获得对应耐受力：受到该场地带来的负面影响时视为该场地层数 -10；每回合可用 1 附赠动作改变场地种类；60 级播种者起可使自身周围 6m 内指定单位获得该耐受力（离开范围失效）。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '场地', label: '选择的背景场地状态', type: 'string', default: '' },
      { key: '等级', label: '角色等级（60 级起可分享）', type: 'number', default: 1 },
      { key: '分享', label: '分享给周围 6m 内指定单位', type: 'bool', default: false }
    ],
    aim: { shape: 'circle', range: 6, side: 'enemy', centered: true },
    cast: `
const lv = Number(等级) || 0
const site = String(场地 || "所选场地")
if (分享 && lv < 60) {
  hint("自然行者（播种者）：60 级起才可使周围 6m 内单位获得耐受力。")
} else if (分享) {
  resource(caster, "bonusAction", -1)
  if (targets.length === 0) hint("自然行者（播种者）：请选择自身周围 6m 内的单位。")
  for (const t of targets) {
    hint("自然行者（播种者）：消耗 1 附赠动作，" + t.name + " 获得「" + site + "」场地耐受力（受到该场地负面影响时层数 -10；离开你周围 6m 时失效）。")
  }
} else {
  resource(caster, "bonusAction", -1)
  hint("自然行者（播种者）：消耗 1 附赠动作，获得「" + site + "」场地耐受力（受到该场地负面影响时视为层数 -10）；每回合可用 1 附赠动作改变场地种类。")
}
`
  }),
  extra({
    id: 'official.class.zi-ran-xing-zhe-mu-yu-ren',
    name: '自然行者（牧渔人）',
    desc: '农艺师动作（1 附赠动作）：选择一种天气状态或起风/气压降低获得对应耐受力：受到该天气带来的负面影响时视为该天气层数 -10；每回合可用 1 附赠动作改变天气种类；60 级牧渔人起可使自身周围 6m 内指定单位获得该耐受力（离开范围失效）。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '天气', label: '选择的天气 / 起风 / 气压降低', type: 'string', default: '' },
      { key: '等级', label: '角色等级（60 级起可分享）', type: 'number', default: 1 },
      { key: '分享', label: '分享给周围 6m 内指定单位', type: 'bool', default: false }
    ],
    aim: { shape: 'circle', range: 6, side: 'enemy', centered: true },
    cast: `
const lv = Number(等级) || 0
const weather = String(天气 || "所选天气")
if (分享 && lv < 60) {
  hint("自然行者（牧渔人）：60 级起才可使周围 6m 内单位获得耐受力。")
} else if (分享) {
  resource(caster, "bonusAction", -1)
  if (targets.length === 0) hint("自然行者（牧渔人）：请选择自身周围 6m 内的单位。")
  for (const t of targets) {
    hint("自然行者（牧渔人）：消耗 1 附赠动作，" + t.name + " 获得「" + weather + "」天气耐受力（受到该天气负面影响时层数 -10；离开你周围 6m 时失效）。")
  }
} else {
  resource(caster, "bonusAction", -1)
  hint("自然行者（牧渔人）：消耗 1 附赠动作，获得「" + weather + "」天气耐受力（受到该天气负面影响时视为层数 -10）；每回合可用 1 附赠动作改变天气种类。")
}
`
  }),
  extra({
    id: 'official.class.huang-ye-ling-zhu',
    name: '荒野领主',
    desc: '护林员动作：当你处于偏爱地形时，你的协助范围增加到 12m 且可用 1 附赠动作进行协助，每次协助都会给予对方一次 80 威力护盾（任选属性一致加成，魅力）。',
    ring: null,
    power: 80,
    target: { mode: 'manual' },
    cast: `
resource(caster, "bonusAction", -1)
if (targets.length === 0) hint("荒野领主：请选择 12m 内被协助的对象（需处于偏爱地形）。")
for (const t of targets) {
  shield(t, 80, { power: true, mod: "魅力" })
  hint("荒野领主：在偏爱地形中消耗 1 附赠动作进行协助（协助范围 12m），" + t.name + " 获得 80 威力护盾（任选属性一致加成，魅力）。")
}
`
  }),
  extra({
    id: 'official.class.zui-ren-zhi-quan',
    name: '醉人之拳',
    desc: '醉拳宗动作（1 攻击动作 + 1 点气，触及）：对一个触及范围内目标发动一次主手徒手普通攻击；目标体质豁免（感知 DC）失败则获得 5 回合醉酒。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '徒手威力', label: '徒手攻击威力（自行填写）', type: 'number', default: 0 }],
    statuses: [st('醉酒', { lossOnTurn: 1, tags: ['负面'] })],
    cast: `
resource(caster, "attackAction", -1)
const p = Math.max(0, Number(徒手威力) || 0)
if (targets.length === 0) hint("醉人之拳：消耗 1 攻击动作与 1 点气，请选择触及范围内一个目标。")
for (const t of targets) {
  if (p > 0) damage(t, p, { type: "无属性", aspect: "钝击", upcastBonus: false })
  if (!save(t, "体质").ok) {
    status(t, "醉酒", 5)
    hint("醉人之拳：" + t.name + " 受到主手徒手普通攻击" + (p > 0 ? "（威力 " + p + "）" : "（请在「徒手威力」填写威力）") + "，体质豁免（感知 DC）失败 → 获得 5 回合醉酒。")
  } else {
    hint("醉人之拳：" + t.name + " 体质豁免（感知 DC）成功，未醉酒。")
  }
}
`
  }),
  extra({
    id: 'official.class.zui-quan-ji-qiao',
    name: '醉拳技巧',
    desc: '醉拳宗动作（1 附赠动作 + 1 点气，触及）：对一个触及内目标发动两次副手徒手普通攻击，并获得撤离效果与本回合 +2m 移动力（不计入 1 倍移动力）。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '徒手威力', label: '徒手攻击威力（自行填写）', type: 'number', default: 0 }],
    cast: `
resource(caster, "bonusAction", -1)
setNoOpportunity(caster, true)
resource(caster, "mov", 2)
const p = Math.max(0, Number(徒手威力) || 0)
if (targets.length === 0) hint("醉拳技巧：消耗 1 附赠动作与 1 点气，请选择触及范围内一个目标。")
for (const t of targets) {
  let hits = 0
  if (p > 0) {
    for (let i = 0; i < 2; i++) {
      const r = damage(t, p, { type: "无属性", aspect: "钝击", upcastBonus: false })
      if (r.hit) hits += 1
    }
  }
  hint("醉拳技巧：消耗 1 附赠动作与 1 点气，对 " + t.name + " 发动两次副手徒手普通攻击" + (p > 0 ? "（威力 " + p + "，命中 " + hits + " 次）" : "（请在「徒手威力」填写威力）") + "；获得撤离效果且本回合 +2m 移动力（不触发借机攻击已设置，已追加 2m 移动力）。")
}
`
  }),
  extra({
    id: 'official.class.zui-han-ji-yun',
    name: '醉汉机运',
    desc: '醉拳宗动作（2 点气）：当你进行一次攻击掷骰、技术检定或豁免检定时具有劣势时，可消耗 2 点气抵消所有的劣势。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '类型', label: '攻击 / 技术检定 / 豁免', type: 'string', default: '攻击' }],
    cast: `
nextAttackMod(caster, { ignoreDis: true, uses: 1, tags: ["醉汉机运"] })
hint("醉汉机运：消耗 2 点气 → 本次" + String(类型) + "抵消所有劣势（攻击已注入免劣势；若为技术检定/豁免请手动忽略所有劣势层数）。")
`
  }),
  extra({
    id: 'official.class.feng-rui-jian-ying',
    name: '锋锐剑影',
    desc: '兵圣宗动作（1 附赠动作）：消耗至多 floor(敏捷调整值/2) 点气，进入 1 分钟「锋锐剑影」状态：使用兵圣武器进行武器攻击的攻击掷骰获得等于消耗气点数×2 的加值；再次使用会提前结束前一次的加值。',
    ring: null,
    target: { mode: 'self' },
    params: [{ key: '气点', label: '本次消耗的气点数', type: 'number', default: 1 }],
    statuses: [st('锋锐剑影', { lossOnTurn: 0, tags: ['增益'] })],
    cast: `
resource(caster, "bonusAction", -1)
const maxGas = Math.max(0, Math.floor((Number(caster.mod("敏捷")) || 0) / 2))
const want = Math.max(0, Math.floor(Number(气点) || 0))
const useGas = Math.min(want, maxGas)
const bonus = useGas * 2
if (bonus > 0) {
  attrMod(caster, "命中", bonus)
  remind("锋锐剑影（1 分钟）", caster.name + " 消耗 " + useGas + " 点气进入锋锐剑影：兵圣武器攻击掷骰 +" + bonus + "，持续 1 分钟；再次使用会提前结束前一次加值，到期请移除。", { turns: 10, unit: "round", targets: [caster] })
}
status(caster, "锋锐剑影", 10)
hint("锋锐剑影：消耗 1 附赠动作与 " + useGas + " 点气（至多 floor(敏捷调整值/2) = " + maxGas + "）→ 进入 1 分钟锋锐剑影：兵圣武器攻击掷骰 +" + bonus + "（已追加命中；再次使用前一次加值提前消失）。")
`
  }),
  extra({
    id: 'official.class.sui-zhan-zhi-dao-gang-meng',
    name: '随战指导：刚猛',
    desc: '教练动作（1 反应或 1 附赠动作 + 1 指导充能，3m）：使 3m 内一名友方（含自己）的本次/下次攻击获得刚猛：-2 劣势与伤害修正 +0.5（20/30 级强化迅捷后改为 -1 劣势）。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '使用附赠动作', label: '使用 1 附赠动作（不勾=1 反应）', type: 'bool', default: false },
      { key: '强化迅捷', label: '已选择强化迅捷（劣势改为 -1）', type: 'bool', default: false }
    ],
    cast: `
const reaction = !使用附赠动作
if (reaction) resource(caster, "reaction", -1)
else resource(caster, "bonusAction", -1)
const dis = 强化迅捷 ? 1 : 2
if (targets.length === 0) hint("随战指导：刚猛：请选择 3m 内一名友方生物（可为自己）。")
for (const t of targets) {
  nextAttackMod(t, { dis: dis, modifier: 0.5, uses: 1, tags: ["刚猛"] })
  hint("随战指导：刚猛：消耗 1 " + (reaction ? "反应" : "附赠动作") + "与 1 指导充能，" + t.name + " 本次/下次攻击获得 -" + dis + " 劣势与伤害修正 +0.5（已注入下一次攻击；若为当前攻击请手动应用）。")
}
`
  }),
  extra({
    id: 'official.class.sui-zhan-zhi-dao-zhen-gang-meng',
    name: '随战指导：真·刚猛',
    desc: '教练动作（1 反应或 1 附赠动作 + 4 指导充能，3m）：使 3m 内一名友方（含自己）的本次/下次攻击获得真·刚猛：-1 劣势与伤害修正 +1.5。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '使用附赠动作', label: '使用 1 附赠动作（不勾=1 反应）', type: 'bool', default: false }],
    cast: `
const reaction = !使用附赠动作
if (reaction) resource(caster, "reaction", -1)
else resource(caster, "bonusAction", -1)
if (targets.length === 0) hint("随战指导：真·刚猛：请选择 3m 内一名友方生物（可为自己）。")
for (const t of targets) {
  nextAttackMod(t, { dis: 1, modifier: 1.5, uses: 1, tags: ["真·刚猛"] })
  hint("随战指导：真·刚猛：消耗 1 " + (reaction ? "反应" : "附赠动作") + "与 4 指导充能，" + t.name + " 本次/下次攻击获得 -1 劣势与伤害修正 +1.5（已注入下一次攻击；若为当前攻击请手动应用）。")
}
`
  }),
  extra({
    id: 'official.class.sui-zhan-zhi-dao-zhen-xun-jie',
    name: '随战指导：真·迅捷',
    desc: '教练动作（1 反应或 1 附赠动作 + 4 指导充能，3m）：使 3m 内一名友方（含自己）的本次/下次攻击获得真·迅捷：+3 优势与伤害修正 -0.5。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '使用附赠动作', label: '使用 1 附赠动作（不勾=1 反应）', type: 'bool', default: false }],
    cast: `
const reaction = !使用附赠动作
if (reaction) resource(caster, "reaction", -1)
else resource(caster, "bonusAction", -1)
if (targets.length === 0) hint("随战指导：真·迅捷：请选择 3m 内一名友方生物（可为自己）。")
for (const t of targets) {
  nextAttackMod(t, { adv: 3, modifier: -0.5, uses: 1, tags: ["真·迅捷"] })
  hint("随战指导：真·迅捷：消耗 1 " + (reaction ? "反应" : "附赠动作") + "与 4 指导充能，" + t.name + " 本次/下次攻击获得 +3 优势与伤害修正 -0.5（已注入下一次攻击；若为当前攻击请手动应用）。")
}
`
  }),
  extra({
    id: 'official.class.sui-zhan-zhi-dao-chao-gang-meng',
    name: '随战指导：超·刚猛',
    desc: '教练动作（1 反应或 1 附赠动作 + 2 指导充能，3m）：使 3m 内一名友方（含自己）的本次/下次攻击获得超·刚猛：-1 劣势与伤害修正 +1。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '使用附赠动作', label: '使用 1 附赠动作（不勾=1 反应）', type: 'bool', default: false }],
    cast: `
const reaction = !使用附赠动作
if (reaction) resource(caster, "reaction", -1)
else resource(caster, "bonusAction", -1)
if (targets.length === 0) hint("随战指导：超·刚猛：请选择 3m 内一名友方生物（可为自己）。")
for (const t of targets) {
  nextAttackMod(t, { dis: 1, modifier: 1, uses: 1, tags: ["超·刚猛"] })
  hint("随战指导：超·刚猛：消耗 1 " + (reaction ? "反应" : "附赠动作") + "与 2 指导充能，" + t.name + " 本次/下次攻击获得 -1 劣势与伤害修正 +1（已注入下一次攻击；若为当前攻击请手动应用）。")
}
`
  }),
  extra({
    id: 'official.class.sui-zhan-zhi-dao-chao-xun-jie',
    name: '随战指导：超·迅捷',
    desc: '教练动作（1 反应或 1 附赠动作 + 2 指导充能，3m）：使 3m 内一名友方（含自己）的本次/下次攻击获得超·迅捷：+2 优势与伤害修正 -0.5。',
    ring: null,
    target: { mode: 'manual' },
    params: [{ key: '使用附赠动作', label: '使用 1 附赠动作（不勾=1 反应）', type: 'bool', default: false }],
    cast: `
const reaction = !使用附赠动作
if (reaction) resource(caster, "reaction", -1)
else resource(caster, "bonusAction", -1)
if (targets.length === 0) hint("随战指导：超·迅捷：请选择 3m 内一名友方生物（可为自己）。")
for (const t of targets) {
  nextAttackMod(t, { adv: 2, modifier: -0.5, uses: 1, tags: ["超·迅捷"] })
  hint("随战指导：超·迅捷：消耗 1 " + (reaction ? "反应" : "附赠动作") + "与 2 指导充能，" + t.name + " 本次/下次攻击获得 +2 优势与伤害修正 -0.5（已注入下一次攻击；若为当前攻击请手动应用）。")
}
`
  }),
  extra({
    id: 'official.class.sui-zhan-zhi-dao-xun-jie',
    name: '随战指导：迅捷',
    desc: '教练动作（1 反应或 1 附赠动作 + 1 指导充能，3m）：使 3m 内一名友方（含自己）的本次/下次攻击获得迅捷：+1 优势与伤害修正 -1（20/30 级强化迅捷后改为 -0.5）。',
    ring: null,
    target: { mode: 'manual' },
    params: [
      { key: '使用附赠动作', label: '使用 1 附赠动作（不勾=1 反应）', type: 'bool', default: false },
      { key: '强化迅捷', label: '已选择强化迅捷（伤害修正改为 -0.5）', type: 'bool', default: false }
    ],
    cast: `
const reaction = !使用附赠动作
if (reaction) resource(caster, "reaction", -1)
else resource(caster, "bonusAction", -1)
const mod = 强化迅捷 ? -0.5 : -1
if (targets.length === 0) hint("随战指导：迅捷：请选择 3m 内一名友方生物（可为自己）。")
for (const t of targets) {
  nextAttackMod(t, { adv: 1, modifier: mod, uses: 1, tags: ["迅捷"] })
  hint("随战指导：迅捷：消耗 1 " + (reaction ? "反应" : "附赠动作") + "与 1 指导充能，" + t.name + " 本次/下次攻击获得 +1 优势与伤害修正 " + mod + "（已注入下一次攻击；若为当前攻击请手动应用）。")
}
`
  })
]
