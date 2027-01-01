/**
 * PMDnD 官方招式包 · 特殊招式（2 式）
 * 由 v2.0.0 batch-00~45 及原分类文件按《招式手册》章节归档整理。
 */
import type { MoveProgram } from '../../ir'

export const SPECIAL_MOVES: MoveProgram[] = [
  {
    "schema": 2,
    "id": "official.qian-bian-wan-hua-chuan-qi-dong-zuo",
    "name": "千变万花：传奇动作",
    "description": "1 环 50→105 草物理穿刺（12m）：+2 优势、大失败也命中、不受受威胁影响；2 环表演对抗成功伤害 +1、感知豁免失败 +3 层恍惚、暴击掷骰 +10；3 环连续表演成功额外 +0.8/+0.6/+0.4/+0.2；4 环欺瞒对抗成功 +1 优势、暴击 +15、恍惚 5 层；5 环连续欺瞒成功额外攻击掷骰 +6/+5/+4/+3；6 环改恐慌 1 回合、优势不足 +2 视为 +2、≥+3 自动暴击。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "草",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "对抗成功",
        "label": "攻击前的对抗检定（表演/欺瞒 对抗对方智力豁免）是否成功",
        "type": "bool",
        "default": false
      },
      {
        "key": "对抗技能",
        "label": "对抗检定使用的技能：「表演」或「欺瞒」",
        "type": "string",
        "default": "表演"
      },
      {
        "key": "连续成功",
        "label": "3/5 环：首次成功后连续对抗成功的次数（0–4）",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 50, 65, 80, 90, 95, 105][ring] ?? 50\nconst ok = 对抗成功\nconst extra = Math.max(0, Math.min(4, Number(连续成功) || 0))\nlet mod = 0\nif (ring >= 2 && ok) {\n  mod = 1\n  for (let k = 1; k <= extra; k++) mod += Math.max(0, 1 - 0.2 * k)\n}\nlet advN = 2\nif (ring >= 4 && ok && String(对抗技能) === \"欺瞒\") advN += 1\nif (ring >= 6 && advN >= 3) hint(\"6 环：本招式优势达到 +3 或以上 → 自动暴击（请手动按暴击结算）。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const r = damage(t, p, { type: \"草\", aspect: \"穿刺\", adv: advN, noFumble: true, ignoreMissPenalty: true, modifier: mod, upcastBonus: false })\n  if (r.crit) hint(\"暴击：攻击掷骰额外 +\" + (ring >= 4 ? 15 : 10) + \"（请手动计入掷骰）。\")\n  if (r.damage > 0 && !save(t, \"感知\").ok) {\n    if (ring >= 6) status(t, \"恐慌\", 1)\n    else status(t, \"恍惚\", ring >= 4 ? 5 : 3)\n  }\n}\nif (ring >= 3 && ok) hint(\"3 环：你在本招式期间的技术检定具有优势；连续表演对抗成功每次额外伤害修正 +0.8/+0.6/+0.4/+0.2。\")\nif (ring >= 5) hint(\"5 环：连续欺瞒对抗成功每次额外使攻击掷骰 +6/+5/+4/+3（请手动累加）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tou-zhi-chuan-qi-dong-zuo",
    "name": "投掷：传奇动作",
    "description": "1 攻击动作投掷 18m（受威胁）内道具：威力 = ⌊(10 + 2×临时升环) × 道具质量(kg) × 9.8⌋ 恶物理（性相随道具）；质量上限 = 0.1 × min(力量, 敏捷)；随后道具发挥自身效果，属性一致加成也作用于道具伤害。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "道具质量",
        "label": "投掷道具的质量（kg）",
        "type": "number",
        "default": 1
      },
      {
        "key": "道具性相",
        "label": "道具的伤害性相（挥砍/穿刺/钝击）",
        "type": "string",
        "default": "钝击"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const mass = Math.max(0, Number(道具质量) || 0)\nconst maxMass = 0.1 * Math.min(caster.attr(\"力量\"), caster.attr(\"敏捷\"))\nconst coef = 10 + 2 * Math.max(0, ring - 1)\nconst p = Math.floor(coef * mass * 9.8)\nconst aspect = String(道具性相 || \"钝击\")\nif (mass > maxMass + 0.0001) hint(\"投掷：道具质量 \" + mass + \"kg 超过上限 \" + maxMass + \"kg（0.1×min(力量,敏捷)）；请按 DM 裁定是否允许。\")\nfor (const t of targets) {\n  damage(t, p, { type: \"恶\", aspect: aspect, upcastBonus: false })\n}\nhint(\"投掷：威力 \" + p + \"（\" + coef + \" × \" + mass + \"kg × 9.8）恶物理\" + aspect + \"；随后道具发挥自身效果，属性一致加成也作用于道具伤害。\")"
      }
    ]
  }
]
