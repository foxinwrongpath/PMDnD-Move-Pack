/**
 * PMDnD 官方招式包 · 种族戏法（45 式）
 * 由 v2.0.0 batch-00~45 及原分类文件按《招式手册》章节归档整理。
 */
import type { MoveProgram } from '../../ir'

export const CANTRIP_MOVES: MoveProgram[] = [
  {
    "schema": 2,
    "id": "official.an-ying-ji",
    "name": "暗影击",
    "description": "0 环幽灵属性近战戏法（触及）：造成 60 威力物理钝击伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "幽灵",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"幽灵\", aspect: \"钝击\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bao-shi-shan-yao",
    "name": "宝石闪耀",
    "description": "0 环岩石属性远程戏法（12m）：造成 40 威力特殊伤害。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "岩石",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"岩石\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bo-dao-chong-ji",
    "name": "波导冲击",
    "description": "0 环一般属性远程戏法（12m）：造成 40 威力特殊伤害。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"一般\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bo-dong-quan",
    "name": "波动拳",
    "description": "0 环格斗属性远程戏法（12m）：造成 40 威力特殊伤害。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "格斗",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"格斗\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chao-xiao",
    "name": "嘲笑",
    "description": "0 环恶属性远程戏法（12m，需与目标互相看见并听见）：智力豁免失败受到 50 威力特殊伤害，豁免成功则伤害修正 -2。",
    "meta": {
      "ring": 0,
      "power": 50,
      "elemType": "恶",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 50\nfor (const t of targets) {\n  const sv = save(t, \"智力\")\n  const r = sv.ok ? damage(t, p, { type: \"恶\", modifier: -2 }) : damage(t, p, { type: \"恶\" })\n  if (!r.hit && !sv.ok) log(t.name + \" 豁免失败\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bug-buzz",
    "name": "虫鸣",
    "description": "虫属性戏法，即使大失败也会命中。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "虫",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"虫\", noFumble: true })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chong-zhu",
    "name": "虫蛀",
    "description": "0 环虫属性近战戏法（触及）：造成 60 威力物理穿刺伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"虫\", aspect: \"穿刺\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chu-qi-yi-ji",
    "name": "出奇一击",
    "description": "0 环恶属性近战戏法（触及）：造成 55 威力物理穿刺伤害；作为借机攻击使用时伤害修正 +1（用参数开关）。",
    "meta": {
      "ring": 0,
      "power": 55,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 0
    },
    "params": [
      {
        "key": "借机攻击",
        "label": "作为借机攻击使用（伤害修正 +1）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const mod = 借机攻击 ? 1 : 0\nfor (const t of targets) {\n  damage(t, 55, { type: \"恶\", aspect: \"穿刺\", modifier: mod })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-nao",
    "name": "打闹",
    "description": "0 环妖精属性近战戏法（触及）：造成 60 威力物理钝击伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "妖精",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"妖精\", aspect: \"钝击\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.thundershock",
    "name": "电击",
    "description": "电属性远程戏法，体质豁免失败施加 2 层麻痹。",
    "meta": {
      "ring": 0,
      "power": 20,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 20\nfor (const t of targets) {\n  const sv = save(t, \"体质\")\n  const r = damage(t, p, { type: \"电\" })\n  if (!sv.ok) status(t, \"麻痹\", 2)\n  if (!r.hit && !sv.ok) log(t.name + \" 豁免失败\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-mai-chong",
    "name": "电脉冲",
    "description": "0 环电属性近战戏法（触及）：造成 60 威力物理钝击伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "电",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"电\", aspect: \"钝击\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-xing-chong-ji",
    "name": "毒性冲击",
    "description": "0 环毒属性近战戏法（触及）：视为徒手打击，造成 60 威力物理钝击伤害（伤害性相可随肢体变化，默认钝击）。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "毒",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"毒\", aspect: \"钝击\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.poison-liquid",
    "name": "毒液",
    "description": "毒属性远程戏法，体质豁免失败施加 2 层中毒。",
    "meta": {
      "ring": 0,
      "power": 20,
      "elemType": "毒",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 20\nfor (const t of targets) {\n  const sv = save(t, \"体质\")\n  const r = damage(t, p, { type: \"毒\" })\n  if (!sv.ok) status(t, \"中毒\", 2)\n  if (!r.hit && !sv.ok) log(t.name + \" 豁免失败\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fu-shi-chong-ji",
    "name": "腐蚀冲击",
    "description": "0 环酸属性近战戏法（触及）：视为徒手打击，造成 60 威力物理钝击伤害（伤害性相可随肢体变化，默认钝击）。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "酸",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"酸\", aspect: \"钝击\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gong-zhen",
    "name": "共振",
    "description": "0 环力场属性近战戏法（触及）：造成 60 威力物理伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "力场",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"力场\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.guang-jian-zhan",
    "name": "光剑斩",
    "description": "0 环光耀属性近战戏法：对触及范围内一个目标造成 60 威力物理挥砍伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "光耀",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"光耀\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.han-qi-zhan",
    "name": "寒气斩",
    "description": "0 环冰属性近战戏法（触及）：造成 60 威力物理挥砍伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "冰",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"冰\", aspect: \"挥砍\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ember",
    "name": "火花",
    "description": "火属性远程戏法，造成 40 威力特殊伤害。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"火\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jian-ying-chong-ji",
    "name": "坚硬冲击",
    "description": "0 环钢属性近战戏法（触及）：造成 60 威力物理钝击伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"钢\", aspect: \"钝击\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jian-ta",
    "name": "践踏",
    "description": "0 环地面属性近战戏法（触及）：造成 60 威力物理钝击伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"地面\", aspect: \"钝击\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jin-shu-shan-guang",
    "name": "金属闪光",
    "description": "0 环钢属性远程戏法（12m）：造成 40 威力特殊伤害。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "钢",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"钢\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.astonish",
    "name": "惊吓",
    "description": "幽灵属性戏法，感知豁免成功则伤害修正 -2。",
    "meta": {
      "ring": 0,
      "power": 50,
      "elemType": "幽灵",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 50\nfor (const t of targets) {\n  const sv = save(t, \"感知\")\n  const r = sv.ok ? damage(t, p, { type: \"幽灵\", modifier: -2 }) : damage(t, p, { type: \"幽灵\" })\n  if (!r.hit && !sv.ok) log(t.name + \" 豁免失败\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.kong-shou-pi",
    "name": "空手劈",
    "description": "0 环格斗属性近战戏法（触及，1 攻击动作，视为徒手打击）：造成 50 威力物理挥砍伤害。",
    "meta": {
      "ring": 0,
      "power": 50,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 50\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"格斗\", aspect: \"挥砍\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-zhi-nu",
    "name": "龙之怒",
    "description": "0 环龙属性远程戏法（12m）：造成 40 威力特殊伤害。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"龙\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-zhi-quan",
    "name": "龙之拳",
    "description": "0 环龙属性近战戏法（触及）：造成 60 威力物理钝击伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "龙",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"龙\", aspect: \"钝击\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.luo-shi",
    "name": "落石",
    "description": "0 环岩石属性远程戏法（12m，不受受威胁状态影响）：造成 50 威力物理钝击伤害。",
    "meta": {
      "ring": 0,
      "power": 50,
      "elemType": "岩石",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 50\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"岩石\", aspect: \"钝击\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.confusion",
    "name": "念力",
    "description": "超能力属性戏法，智力豁免成功则伤害修正 -2。",
    "meta": {
      "ring": 0,
      "power": 50,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 50\nfor (const t of targets) {\n  const sv = save(t, \"智力\")\n  const r = sv.ok ? damage(t, p, { type: \"超能力\", modifier: -2 }) : damage(t, p, { type: \"超能力\" })\n  if (!r.hit && !sv.ok) log(t.name + \" 豁免失败\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qin-shi",
    "name": "侵蚀",
    "description": "0 环黯蚀属性近战戏法（触及）：造成 60 威力物理穿刺伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "黯蚀",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"黯蚀\", aspect: \"穿刺\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.rong-jie-ye",
    "name": "溶解液",
    "description": "0 环酸属性远程戏法（12m）：造成 40 威力特殊伤害。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "酸",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"酸\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-ti-ying-hua",
    "name": "身体硬化",
    "description": "0 环钢属性自身戏法：直到你的下回合开始，获得等同于自身种族等级的「刚毅」层数（可与其他刚毅层数叠加）。",
    "meta": {
      "ring": 0,
      "power": 0,
      "elemType": "钢",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const n = Math.max(1, Math.floor(Number(caster.raceLevel) || 0))\nstatus(caster, \"刚毅\", n)\nlog(caster.name + \" 获得 \" + n + \" 层刚毅（持续至下回合开始）\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sheng-huo-shu",
    "name": "圣火术",
    "description": "0 环（边界型）：手册仅注明参见《龙与地下城》法术列表，未给出自动化数值，按对应法术交 DM 人工裁定。",
    "meta": {
      "ring": 0,
      "power": 0,
      "elemType": "光耀",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"圣火术：手册未给出具体规则（仅注「见《龙与地下城》法术列表」），无自动化数值；请由 DM 按对应 D&D 法术人工裁定伤害与效果。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shu-ye",
    "name": "树叶",
    "description": "0 环草属性近战戏法（触及）：造成 60 威力物理挥砍伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "草",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"草\", aspect: \"挥砍\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.water-gun",
    "name": "水枪",
    "description": "水属性远程戏法，造成 40 威力特殊伤害。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"水\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-zhi-bian",
    "name": "水之鞭",
    "description": "0 环水属性近战戏法（触及）：造成 60 威力物理挥砍伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "水",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"水\", aspect: \"挥砍\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wang-zhe-sang-zhong",
    "name": "亡者丧钟",
    "description": "0 环（边界型）：手册仅注明参见《龙与地下城》法术列表，未给出自动化数值，按对应法术交 DM 人工裁定。",
    "meta": {
      "ring": 0,
      "power": 0,
      "elemType": "黯蚀",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"亡者丧钟：手册未给出具体规则（仅注「见《龙与地下城》法术列表」），无自动化数值；请由 DM 按对应 D&D 法术人工裁定伤害与效果。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gust",
    "name": "微风",
    "description": "飞行属性远程戏法，即使大失败也会命中。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "飞行",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"飞行\", noFumble: true })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xi-xue",
    "name": "细雪",
    "description": "0 环冰属性远程戏法（12m）：造成 40 威力特殊伤害。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "冰",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"冰\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xin-ling-chong-ji",
    "name": "心灵冲击",
    "description": "0 环超能力属性近战戏法（触及）：造成 60 威力物理穿刺伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "超能力",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"超能力\", aspect: \"穿刺\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yao-jing-zhi-feng",
    "name": "妖精之风",
    "description": "0 环妖精属性远程戏法（12m）：造成 40 威力特殊伤害。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"妖精\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ye-l-guang-shu",
    "name": "叶绿光束",
    "description": "0 环草属性远程戏法（12m）：造成 40 威力特殊伤害。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 40\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"草\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yin-bao",
    "name": "音爆",
    "description": "0 环力场属性远程戏法（12m）：造成 40 威力物理伤害，伤害结算使用特攻。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "力场",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  damage(t, 40, { type: \"力场\", attack: \"特攻\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhen-kong-zhan",
    "name": "真空斩",
    "description": "0 环飞行属性近战戏法（触及）：造成 60 威力物理挥砍伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"飞行\", aspect: \"挥砍\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-ni",
    "name": "掷泥",
    "description": "0 环地面属性远程戏法（12m）：造成 20 威力特殊钝击伤害；目标敏捷豁免失败则获得 1 回合「泥糊」（命中 -1）。",
    "meta": {
      "ring": 0,
      "power": 20,
      "elemType": "地面",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "泥糊",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": -1,
        "underAttackMdf": 0
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  const r = damage(t, 20, { type: \"地面\", aspect: \"钝击\" })\n  if (r.hit && !save(t, \"敏捷\").ok) {\n    status(t, \"泥糊\", 1)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tackle",
    "name": "撞击",
    "description": "一般属性近战戏法，造成 50 威力物理伤害。",
    "meta": {
      "ring": 0,
      "power": 50,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 50\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"一般\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhuo-re-quan",
    "name": "灼热拳",
    "description": "0 环火属性近战戏法（触及）：造成 60 威力物理钝击伤害。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "火",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"火\", aspect: \"钝击\" })\n}"
      }
    ]
  }
]
