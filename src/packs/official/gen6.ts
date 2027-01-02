/**
 * PMDnD 官方招式包 · 第六世代（52 式）
 * 由 v2.0.0 batch-00~45 及原分类文件按《招式手册》章节归档整理。
 */
import type { MoveProgram } from '../../ir'

export const GEN6_MOVES: MoveProgram[] = [
  {
    "schema": 2,
    "id": "official.bao-yin-bo",
    "name": "爆音波",
    "description": "5 环 90（6 环 100）力场特殊（前方 12m 锥状）：体质豁免失败震荡 1 回合，成功也获 5 层共振；无视听不见；6 环可选友方伤害修正 -2 且不受其他效果；攻击已震荡目标且体质失败时额外受一次伤害（修正 -2，无追加效果）。",
    "meta": {
      "ring": 5,
      "power": 90,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 150
    },
    "params": [
      {
        "key": "友方减伤",
        "label": "6 环：对友方伤害修正 -2 且不受其他效果影响",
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
        "code": "const p = ring >= 6 ? 100 : 90\nfor (const t of targets) {\n  const friendly = t.code === caster.code || isAlly(caster, t)\n  if (friendly && ring >= 6 && 友方减伤) {\n    damage(t, p, { type: \"力场\", noAttackRoll: true, modifier: -2, upcastBonus: false })\n    continue\n  }\n  damage(t, p, { type: \"力场\", noAttackRoll: true, upcastBonus: false })\n  const was = t.hasStatus(\"震荡\")\n  const sv = save(t, \"体质\")\n  if (!sv.ok) {\n    if (was && ring >= 6) damage(t, p, { type: \"力场\", noAttackRoll: true, modifier: -2, upcastBonus: false })\n    else status(t, \"震荡\", 1)\n  }\n  status(t, \"共振\", 5)\n}\nhint(\"爆音波：前方 12m 锥状范围所有目标（请选中）；即使听不见也造成伤害。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ceng-ceng-lian-jia",
    "name": "蹭蹭脸颊",
    "description": "1 环（电物理钝击，触及，1 动作）：敏捷豁免失败受到 130 威力伤害并获得 3 层麻痹。",
    "meta": {
      "ring": 1,
      "power": 130,
      "elemType": "电",
      "psType": "物理",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (save(t, \"敏捷\").ok) {\n    hint(\"蹭蹭脸颊：\" + t.name + \" 通过敏捷豁免，不受伤害与麻痹。\")\n    continue\n  }\n  damage(t, 130, { type: \"电\", aspect: \"钝击\", upcastBonus: false })\n  status(t, \"麻痹\", 3)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ci-chang-cao-kong",
    "name": "磁场操控",
    "description": "戏法：1 动作 12m，目标魅力豁免失败获得「正电」或「负电」3 回合（互斥，附赠动作可清除）；同种极性互相造成的伤害/治疗/护盾修正 -1，异种 +1。",
    "meta": {
      "ring": 0,
      "power": 0,
      "elemType": "电",
      "costPP": 0
    },
    "params": [
      {
        "key": "极性",
        "label": "选择极性：正电 或 负电",
        "type": "string",
        "default": "正电"
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "正电",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      },
      {
        "name": "负电",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const pos = String(极性 || \"正电\") !== \"负电\"\nfor (const t of targets) {\n  if (!save(t, \"魅力\").ok) {\n    removeStatus(t, pos ? \"负电\" : \"正电\")\n    status(t, pos ? \"正电\" : \"负电\", 3)\n  }\n}\nhint(\"磁场操控：施加「\" + (pos ? \"正电\" : \"负电\") + \"」3 回合；同极性之间伤害/治疗/护盾修正 -1，异极性 +1（请手动计算）；自己回合附赠动作可清除。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-ge",
    "name": "打嗝",
    "description": "3 环（每短休 1 次，6 环 2 次）100（6 环 130）威力毒/酸属性特殊伤害（触及）：体质豁免失败获得中毒、溶解、破防、麻痹、困惑、畏缩、恍惚、腐蚀、信息素各 5 层（6 环 10 层），成功改为各 2 层（6 环 3 层）。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "毒",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "6": 2
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "酸属性",
        "label": "改为酸属性伤害（否则为毒属性）",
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
        "code": "const p = ring >= 6 ? 130 : 100\nconst elem = 酸属性 ? \"酸\" : \"毒\"\nconst list = [\"中毒\", \"溶解\", \"破防\", \"麻痹\", \"困惑\", \"畏缩\", \"恍惚\", \"腐蚀\", \"信息素\"]\nfor (const t of targets) {\n  damage(t, p, { type: elem, attack: \"特攻\", noAttackRoll: true, upcastBonus: false })\n  const sv = save(t, \"体质\")\n  const n = ring >= 6 ? (sv.ok ? 3 : 10) : (sv.ok ? 2 : 5)\n  for (const s of list) status(t, s, n)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-di-shen-li",
    "name": "大地神力",
    "description": "1 环 60→110 地面物理钝击（自身周围 3m，5 环 5m，仅敌方）：2 环可有背景场地时造成对应属性伤害（加成仍为地面）；3 环体质豁免失败 +3 层干燥或对应场地状态；4 环可集中 1 个目标（修正 +1、其豁免劣势、状态 6 层/束缚 2 回合）；6 环可调整某背景场地 ±2 层。",
    "meta": {
      "ring": 1,
      "power": 60,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "背景场地",
        "label": "2 环起：背景场地状态名（「无」/青草场地/电气场地/薄雾场地/精神场地/幽暗场地/龙之场地/失序场地）",
        "type": "string",
        "default": "无"
      },
      {
        "key": "集中精力",
        "label": "4 环：集中攻击列表第一个目标（修正 +1、其体质豁免劣势、状态层数 6/束缚 2 回合）",
        "type": "bool",
        "default": false
      },
      {
        "key": "调整强度",
        "label": "6 环：对背景场地强度调整值（-2 至 +2）",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "circle",
      "range": 3,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 60, 70, 80, 90, 100, 110][ring] || 60\nconst rad = ring >= 5 ? 5 : 3\nconst field = String(背景场地)\nconst typeMap = { \"青草场地\": \"草\", \"电气场地\": \"电\", \"薄雾场地\": \"妖精\", \"精神场地\": \"超能力\", \"幽暗场地\": \"幽灵\", \"龙之场地\": \"龙\", \"失序场地\": \"力场\" }\nconst stMap = { \"青草场地\": \"束缚\", \"电气场地\": \"麻痹\", \"薄雾场地\": \"迷离\", \"精神场地\": \"困惑\", \"幽暗场地\": \"恍惚\", \"龙之场地\": \"畏缩\", \"失序场地\": \"共振\" }\nconst dmgType = ring >= 2 && typeMap[field] ? typeMap[field] : \"地面\"\nconst main = targets[0]\nhint(\"大地神力：自身周围 \" + rad + \"m 内所有敌方目标（请选中范围内敌人）。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const focus = ring >= 4 && 集中精力 && main && t.code === main.code\n  const opts = { type: dmgType, aspect: \"钝击\", modifier: focus ? 1 : 0, upcastBonus: false }\n  damage(t, p, opts)\n  if (ring >= 3) {\n    const svOpts = {}\n    if (focus) svOpts.dis = 1\n    if (!save(t, \"体质\", svOpts).ok) {\n      const st = stMap[field] ? stMap[field] : \"干燥\"\n      if (st === \"束缚\") status(t, \"束缚\", focus ? 2 : 1)\n      else status(t, st, focus ? 6 : 3)\n    }\n  }\n}\nif (ring >= 6 && stMap[field] && (Number(调整强度) || 0) !== 0) {\n  env.add(field, Number(调整强度) || 0)\n  hint(\"大地神力 6 环：背景场地「\" + field + \"」强度调整 \" + (Number(调整强度) || 0) + \" 层（限制在 0–10 层，调整到 0 层则直接消失）。\")\n}\nif (dmgType !== \"地面\") hint(\"大地神力（2 环起）：造成 \" + dmgType + \" 属性伤害（属性一致加成仍为地面）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-di-zhang-kong",
    "name": "大地掌控",
    "description": "2 环（每短休 1 次，4 环 2 次）：1 附赠 + 每环 15 PP 专注并获得 1 回合「蓄力」；专注且无蓄力时 1 动作 + 每环 30 PP 吸收大地之力：特攻/特防 +55、移动力 +4m 1 分钟（专注被打断无增益）；3 环起失去蓄力后可继续专注至多 10 回合，主动结束按回合数获得 35+10×回合 至多 +140 与 2×回合 至多 +10m；4 环专注期间每回合开始治疗自身 100；6 环周围 3m 友方也生效（治疗 -2，增益减半）。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "光耀",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "阶段",
        "label": "选择阶段：「蓄力」（专注 + 1 回合蓄力）/「吸收」（获得 +55 与移动力 +4m）/「释放」（3 环起主动结束专注按回合数结算）",
        "type": "string",
        "default": "蓄力"
      },
      {
        "key": "专注回合数",
        "label": "3 环「释放」/4 环：当前已专注的回合数（1–10）",
        "type": "number",
        "default": 1
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "大地掌控·蓄力",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      },
      {
        "name": "大地掌控·增益",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 4
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const stage = String(阶段)\nif (stage === \"蓄力\") {\n  concentrate(caster)\n  status(caster, \"大地掌控·蓄力\", 1)\n  hint(\"大地掌控：1 附赠动作 + 每环位 15 PP，专注并获得 1 回合「大地掌控：蓄力」；专注且无蓄力时可用 1 动作 + 每环位 30 PP 吸收大地之力（特攻、特防 +55，移动力 +4m，持续 1 分钟）。专注被打断则不会获得增益。\")\n} else if (stage === \"吸收\") {\n  levelMod(caster, \"特攻\", 55)\n  levelMod(caster, \"特防\", 55)\n  status(caster, \"大地掌控·增益\", 10)\n  hint(\"大地掌控（吸收）：特攻、特防 +55，移动力 +4m，持续 1 分钟。\" + (ring >= 4 ? \"4 环：专注期间每回合开始治疗自身 100 威力（光耀，体质）。\" : \"\") + (ring >= 5 ? \"5 环：HP 大于一半时专注豁免具有优势。\" : \"\") + (ring >= 6 ? \"6 环：效果同时作用于周围 3m 友方（治疗修正 -2，特攻/特防上升减半至 25，移动力上升减半至 +2m）。\" : \"\"))\n  if (ring >= 6) {\n    for (const t of targets) {\n      if (t.code === caster.code || isAlly(caster, t)) continue\n      levelMod(t, \"特攻\", 25)\n      levelMod(t, \"特防\", 25)\n    }\n    hint(\"6 环：周围 3m 内友方（请选中）同时获得特攻/特防 +25、移动力 +2m（减半）与每回合 100 威力治疗（修正 -2）。\")\n  }\n} else {\n  const rounds = Math.max(1, Math.min(10, Number(专注回合数) || 1))\n  const gain = Math.min(140, 35 + 10 * rounds)\n  const mov = Math.min(10, 2 * rounds)\n  levelMod(caster, \"特攻\", gain)\n  levelMod(caster, \"特防\", gain)\n  hint(\"大地掌控（3 环起主动结束专注）：专注 \" + rounds + \" 回合 → 特攻、特防 +\" + gain + \"（35+10×回合，至多 +140），移动力 +\" + mov + \"m（2×回合，至多 +10m），持续 1 分钟。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.di-mai-xi-bao",
    "name": "地脉细胞",
    "description": "1 环（1 动作或 1 附赠动作，每环位 0 PP）：动作汇聚 2 群 / 附赠汇聚 1 群基格尔德细胞（储存上限 3 群，3 环 4 群、5 环 5 群）；结束短休/长休时若预备则获得 3 群；2/4 环上回合未消耗则回合开始获得 1/2 群；6 环每回合开始额外 +1 群。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "地面",
      "costPP": 0
    },
    "params": [
      {
        "key": "附赠动作",
        "label": "改用 1 个附赠动作汇聚 1 群（默认动作为 2 群）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "细胞",
        "label": "当前储存的基格尔德细胞群数",
        "scope": "caster",
        "initial": 0,
        "min": 0,
        "max": 5,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const cap = ring >= 5 ? 5 : ring >= 3 ? 4 : 3\nconst gain = 附赠动作 ? 1 : 2\nif (附赠动作) resource(caster, \"bonusAction\", -1)\nconst cur = Math.max(0, Number(vars.细胞) || 0)\nconst add = Math.max(0, Math.min(gain, cap - cur))\nvars.细胞 = cur + add\nhint(\"地脉细胞：汇聚 \" + add + \" 群（\" + (附赠动作 ? \"1 附赠动作\" : \"1 动作\") + \"，每环位 0 PP）→ 当前储存 \" + (cur + add) + \" / \" + cap + \" 群。结束短休/长休时若预备本招式则获得 3 群；\" + (ring >= 2 ? \"上回合未消耗细胞的回合开始获得 \" + (ring >= 4 ? 2 : 1) + \" 群；\" : \"\") + (ring >= 6 ? \"6 环起每回合开始额外 +1 群；\" : \"\") + \"可使用对应环位的「千箭齐发」或「千波激荡」消耗细胞。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-dao",
    "name": "颠倒",
    "description": "3 环（恶，触及，1 动作，每短休 1 次）：反转目标所有能力变化等级的正负（物攻/物防/特攻/特防/速度）；不被视为强化或弱化；目标可魅力豁免抵抗。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "恶",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (save(t, \"魅力\").ok) {\n    hint(\"颠倒：\" + t.name + \" 通过魅力豁免，不受影响。\")\n    continue\n  }\n  for (const st of [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]) {\n    const cur = levelOf(t, st)\n    if (cur !== 0) levelMod(t, st, -2 * cur)\n  }\n  hint(\"颠倒：\" + t.name + \" 所有能力变化等级正负反转（不视为强化/弱化）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-ye-xian-jing",
    "name": "毒液陷阱",
    "description": "3 环（每短休 1 次，6 环 2 次）6m：敏捷豁免失败物攻/特攻 -25、移动力 -2m 持续 5 回合；若目标有中毒，层数立即翻倍（至多 +15；达到 20 层转为剧毒）；6 环若目标已有 ≥10 层中毒，其对本招式豁免劣势，弱化改为 -45 与 -4m。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "毒",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "6": 2
      },
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "毒液陷阱·迟滞2",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -2
      },
      {
        "name": "毒液陷阱·迟滞4",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -4
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  const high = ring >= 6 && t.status(\"中毒\") >= 10\n  const sv = save(t, \"敏捷\", { dis: high ? 1 : 0 })\n  if (!sv.ok) {\n    const down = high ? -45 : -25\n    levelMod(t, \"物攻\", down)\n    levelMod(t, \"特攻\", down)\n    status(t, high ? \"毒液陷阱·迟滞4\" : \"毒液陷阱·迟滞2\", 5)\n    const cur = t.status(\"中毒\")\n    if (cur > 0) {\n      const add = Math.min(15, cur)\n      const total = cur + add\n      if (total >= 20) {\n        removeStatus(t, \"中毒\", 20)\n        status(t, \"剧毒\", 1)\n        hint(t.name + \"：中毒层数翻倍达到 20 层 → 20 层转为 1 层剧毒（请按 DM 规则调整）。\")\n      } else {\n        status(t, \"中毒\", add)\n      }\n    }\n  }\n}\nhint(\"毒液陷阱：6m 内目标；6 环对已有 ≥10 层中毒的目标：豁免劣势、弱化改为物攻/特攻 -45、移动力 -4m。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.duan-ya-zhi-jian",
    "name": "断崖之剑",
    "description": "2 环 90→150 地面物理穿刺（12m 指定点周围 3m，6 环 3m 半径 20m 高）：敏捷豁免失败受伤、成功 -2；无视飞行/飘浮带来的地面抗性（6 环反转为飞行 +2、飘浮每特性 +1）；3 环体质失败 3 层干燥；4 环体质失败共 5 层干燥/灼伤可自由分配；5 环体质失败另 +3 层流血（上限 10）；6 环可用攻击动作。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "6": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "干燥分配",
        "label": "4 环：体质豁免失败时 5 层中分配给干燥的层数（其余为灼伤，0–5）",
        "type": "number",
        "default": 5
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  let mod = sv.ok ? -2 : 0\n  if (ring >= 6) {\n    if (t.hasType(\"飞行\")) mod += 2\n    hint(t.name + \"：6 环反转地面抗性——飞行属性地面伤害修正 +2；每个飘浮特性地面伤害修正 +1（请手动核对特性）。\")\n  }\n  damage(t, p, { type: \"地面\", aspect: \"穿刺\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (!sv.ok) {\n    if (ring >= 3) {\n      if (!save(t, \"体质\").ok) {\n        if (ring >= 4) {\n          const dryN = Math.min(5, Math.max(0, Math.floor(Number(干燥分配) || 0)))\n          const burnN = 5 - dryN\n          if (dryN > 0) status(t, \"干燥\", dryN)\n          if (burnN > 0) status(t, \"灼伤\", burnN)\n        } else status(t, \"干燥\", 3)\n        if (ring >= 5) {\n          const cur = t.status(\"流血\")\n          const add = cur >= 10 ? 0 : Math.min(10 - cur, 3)\n          if (add > 0) status(t, \"流血\", add)\n        }\n      }\n    }\n  }\n}\nif (ring >= 6) hint(\"断崖之剑（6 环）：作用范围为 12m 内指定点半径 3m、高 20m 内所有生物；可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fang-xiang-bo-wu",
    "name": "芳香薄雾",
    "description": "1 环（每短休 1 次）1 动作（3m）：目标特防 +25，5 回合内魅力豁免优势；剧情：目标 1 分钟内所有魅力技术检定优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "妖精",
      "costPP": 30,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "芳香薄雾",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "abilitySaveMdf": {
          "魅力": 1
        }
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  levelMod(t, \"特防\", 25)\n  status(t, \"芳香薄雾\", 5)\n}\nhint(\"芳香薄雾：目标特防 +25，5 回合内魅力豁免优势；剧情：1 分钟内所有魅力技术检定优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fei-shen-zhong-ya",
    "name": "飞身重压",
    "description": "2 环 90→140（格斗物理钝击，12m，1 动作）：自高空俯冲至目标，最终伤害同时计算目标对格斗与飞行属性的抗性/易伤；3 环起体重×高度 ≥ 3 倍目标体重（5 环 2 倍）时攻击优势；4 环可保持浮空到下一回合；6 环命中后目标体质豁免失败昏迷 1 回合（按倍率决定优势/劣势）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "体重高度倍数",
        "label": "你的体重 × 高空高度(米) ÷ 目标体重（3 环 ≥3、5 环 ≥2 时攻击优势）",
        "type": "number",
        "default": 0
      },
      {
        "key": "保持浮空",
        "label": "4 环：使用本招式飞上高空后保持浮空到下一回合",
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
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nconst ratio = Number(体重高度倍数) || 0\nconst advNeed = ring >= 5 ? 2 : 3\nfor (const t of targets) {\n  const opts = { type: \"格斗\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 3 && ratio >= advNeed) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (ring >= 6 && r.hit && !t.hasStatus(\"昏迷\")) {\n    const cvOpts = {}\n    if (ratio >= 3) cvOpts.dis = 1\n    else if (ratio < 2) cvOpts.adv = 1\n    if (!save(t, \"体质\", cvOpts).ok) status(t, \"昏迷\", 1)\n  }\n}\nhint(\"飞身重压：最终伤害同时计算目标对格斗与飞行属性的抗性与易伤；攻击享受高地规则加值；不在高空时需额外 1 附赠动作与 3m 移动力飞上高空。\" + (ring >= 4 && 保持浮空 ? \"4 环：已保持浮空至下一回合。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fei-shui-shou-li-jian",
    "name": "飞水手里剑",
    "description": "1 环（水特殊穿刺，12m 受威胁，1 动作）：1+1d4 发（4 环 2+1d4，6 环可附赠 +2）每发 20→35 威力；2 环起可分给多个目标；3 环起伤害结束后体质豁免失败每受伤害 1 次获 1 层潮湿（5 环另 1 层流血上限 10）；6 环受 ≥2 发伤体质豁免劣势、≥4 发伤攻击优势。",
    "meta": {
      "ring": 1,
      "power": 20,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "附赠多掷",
        "label": "6 环：额外使用 1 附赠动作多扔 2 发",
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
        "code": "const p = [0, 20, 25, 30, 35, 35, 35][ring] || 20\nconst n = (ring >= 4 ? 2 : 1) + randInt(1, 4) + (ring >= 6 && 附赠多掷 ? 2 : 0)\nif (ring >= 6 && 附赠多掷) resource(caster, \"bonusAction\", -1)\nhint(\"飞水手里剑：共 \" + n + \" 发（每发 \" + p + \" 威力水特殊穿刺）；2 环起可任意分配给列表中多个目标，每发单独掷骰。\")\nif (targets.length > 0) {\n  const main = targets[0]\n  let hits = 0\n  for (let i = 0; i < n; i++) {\n    const opts = { type: \"水\", aspect: \"穿刺\", upcastBonus: false }\n    const r = damage(main, p, opts)\n    if (r.damage > 0) hits += 1\n  }\n  if (hits > 0) {\n    if (ring >= 3) {\n      const svOpts = {}\n      if (ring >= 6 && hits >= 2) svOpts.dis = 1\n      if (!save(main, \"体质\", svOpts).ok) {\n        status(main, \"潮湿\", hits)\n        if (ring >= 5) status(main, \"流血\", Math.min(10, hits))\n      }\n    }\n    if (ring >= 6 && hits >= 4) hint(\"6 环：目标受到 ≥4 发伤害，本招式对其攻击具有优势（请手动核对）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fen-chen",
    "name": "粉尘",
    "description": "3 环（每长休 2 次）1 动作：前方 6m 锥状粉尘持续至下下回合开始；区域内火属性招式/点燃伤害引发爆炸，对所有生物造成 130 威力火特殊状态伤害后消散；区域内目标使用种族招式须体质豁免，失败打断且资源不返还；可制粉末瓶（72 小时）。",
    "meta": {
      "ring": 3,
      "power": 130,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 2,
      "chargeAt": "每长休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }\nzone.create({ name: \"粉尘\", radius: 6, center: centerPt, rounds: 2, maxPerOwner: 1 })\nhint(\"粉尘：前方 6m 锥状粉尘区持续至你下下回合开始；区域内火属性招式/点燃效果会引发爆炸：所有生物受 130 威力火特殊状态伤害后粉尘消散；区域内目标使用种族招式需体质豁免（施法 DC），失败招式打断且资源不返还；可制作粉末瓶（72 小时，请手动管理）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gen-yuan-bo-dong",
    "name": "根源波动",
    "description": "2 环 20（4 环 25、6 环 30）水特殊：发射 5 道光束（3 环可附赠多 1 道），每道单独攻击；3 环起命中后体质豁免失败获得命中次数层潮湿（5 环 2 倍，可叠至 20）；4 环目标有潮湿时修正 +0.5，超过 5 层每层 +0.1；6 环可选光束改为 1m 宽 12m 直线（敏捷豁免失败吃效果，修正 -1）。",
    "meta": {
      "ring": 2,
      "power": 20,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "附赠光束",
        "label": "3 环：消耗 1 附赠动作多射 1 道光束",
        "type": "bool",
        "default": false
      },
      {
        "key": "光束扫射",
        "label": "6 环：光束改为 1m 宽 12m 直线扫射（敏捷豁免失败受击，修正 -1）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "line",
      "range": 12,
      "width": 1,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 6 ? 30 : ring >= 4 ? 25 : 20\nconst extra = ring >= 3 && 附赠光束 ? 1 : 0\nif (extra > 0) resource(caster, \"bonusAction\", -1)\nconst hits = 5 + extra\nconst sweep = ring >= 6 && 光束扫射\nfor (const t of targets) {\n  let mod = 0\n  const wet = t.status(\"潮湿\")\n  if (ring >= 4 && wet > 0) mod += 0.5 + Math.max(0, wet - 5) * 0.1\n  let hitCount = 0\n  if (sweep) {\n    const sv = save(t, \"敏捷\")\n    const r = damage(t, p, { type: \"水\", noAttackRoll: true, modifier: (sv.ok ? -1 : 0) + mod, upcastBonus: false })\n    if (!sv.ok && r.damage > 0) hitCount = 1\n  } else {\n    for (let i = 0; i < hits; i++) {\n      const r = damage(t, p, { type: \"水\", modifier: mod, upcastBonus: false })\n      if (r.hit) hitCount += 1\n    }\n  }\n  if (ring >= 3 && hitCount > 0) {\n    if (!save(t, \"体质\").ok) {\n      const layers = (ring >= 5 ? hitCount * 2 : hitCount)\n      status(t, \"潮湿\", layers)\n    }\n  }\n}\nhint(\"根源波动：共 \" + hits + \" 道光束（每道威力 \" + p + \"；请按目标分配，本实现按每名选中目标承受全部光束结算；若需分配不同目标请分批施放）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.geng-di",
    "name": "耕地",
    "description": "3 环 1 动作：自身周围 30m（迷宫房间整间）内所有背景/普通场地状态与屏障分别进行施法属性对抗（无施术者 DC 10），成功清除；环境因素由 DM 裁定；每升 1 环检定 +2。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "地面",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "aim": {
      "shape": "circle",
      "range": 30,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"耕地：30m 内所有背景/普通场地状态与屏障（含友方）分别进行施法属性对抗（无施术者 DC 10），成功清除；当前环位 \" + ring + \" 检定 +\" + (Math.max(0, ring - 3) * 2) + \"；环境/地理因素由 DM 裁定（请手动移除对应场地/屏障）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.guai-yi-dian-bo",
    "name": "怪异电波",
    "description": "1 环（每短休 1 次，2/4 环 2/3 次）12m 单体：感知豁免失败特攻 -35（3 环 -45，5 环 -55）；3 环起额外智力豁免失败 5 层困惑；1 环起若目标该电属性抗性 ≥+1 则获得电属性 +1 易伤 3 回合（6 环自选属性、5 回合）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "电",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "2": 2,
        "4": 3
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "易伤属性",
        "label": "6 环：选择检查抗性并施加易伤的属性",
        "type": "string",
        "default": "电"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const down = ring >= 5 ? -55 : ring >= 3 ? -45 : -35\nconst elem = ring >= 6 ? String(易伤属性 || \"电\") : \"电\"\nfor (const t of targets) {\n  if (!save(t, \"感知\").ok) {\n    levelMod(t, \"特攻\", down)\n    hint(t.name + \"：感知豁免失败，特攻 \" + down + \"；若其「\" + elem + \"」抗性 ≥+1，则获得该属性 +1 易伤 \" + (ring >= 6 ? 5 : 3) + \" 回合（请手动核对抗性并施加）。\")\n  }\n  if (ring >= 3) {\n    if (!save(t, \"智力\").ok) status(t, \"困惑\", 5)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gui-tian-zhi-yi",
    "name": "归天之翼",
    "description": "2 环 70→110 黯蚀特殊（12m 受威胁）：造成有效伤害 75% 治疗自身（6 环 100%）；3 环体质豁免失败进入束缚（每回合开始再豁免，累计 3 成功终止、3 失败石化永久）；4 环目标 HP ≤25% 时修正 +1 且对特效豁免劣势；5 环可扫射前方 1m 宽 12m（敏捷豁免失败，修正 -2）；6 环 HP ≤25% 且最初束缚豁免失败直接石化。",
    "meta": {
      "ring": 2,
      "power": 70,
      "elemType": "黯蚀",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "扫射",
        "label": "5 环：改为扫射自身前方 1m 宽 12m 范围（敏捷豁免失败，伤害修正 -2）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "归天之翼·束缚",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 70, 85, 95, 100, 110][ring] || 70\nconst sweep = ring >= 5 && 扫射\nlet total = 0\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!sweep && i > 0) continue\n  if (sweep && save(t, \"敏捷\").ok) continue\n  const low = t.hpRatio <= 0.25\n  const mod = (ring >= 4 && low ? 1 : 0) + (sweep ? -2 : 0)\n  const r = damage(t, p, { type: \"黯蚀\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (r.damage > 0) total += r.damage\n  if (ring >= 3 && r.damage > 0) {\n    const svOpts = {}\n    if (ring >= 4 && low) svOpts.dis = 1\n    if (!save(t, \"体质\", svOpts).ok) {\n      if (ring >= 6 && low) hint(t.name + \"：HP ≤25% 且最初束缚豁免失败 → 直接进入石化状态（永久，可由高等复原术以上解除）。\")\n      else {\n        status(t, \"归天之翼·束缚\", 10)\n        hint(t.name + \"：体质豁免失败 → 进入束缚（每回合开始再体质豁免，累计 3 次成功则终止、累计 3 次失败则变为永久石化；请手动计数）。\")\n      }\n    }\n  }\n}\nif (total > 0) {\n  const amt = Math.floor(total * (ring >= 6 ? 1 : 0.75))\n  heal(caster, amt)\n  hint(\"归天之翼：有效伤害 \" + total + \" → 治疗自身 \" + amt + \"（\" + (ring >= 6 ? \"100%\" : \"75%\") + \"）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.he-mu-xiang-chu",
    "name": "和睦相处",
    "description": "1 环（每短休 1 次，3m）：感知豁免失败则物攻 -25 且被魅惑 3 回合（期间不能主动攻击或把你纳入招式范围；你对其造成伤害/负面效果则魅惑立刻结束；每回合开始可再豁免）；可使一次游说检定获得优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "costPP": 30,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"感知\").ok) {\n    levelMod(t, \"物攻\", -25)\n    status(t, \"魅惑\", 3)\n    hint(t.name + \"：物攻 -25 并被魅惑 3 回合（不能主动攻击你或把你纳入招式范围；你对其造成伤害或负面效应则魅惑立刻结束；其每回合开始可再感知豁免解除）。\")\n  }\n}\nhint(\"剧情：可使你当前的游说检定获得优势（可选择是否产生招式实际效果）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hua-long-dian-jing",
    "name": "画龙点睛",
    "description": "2 环 120→190 飞行物理钝击：非高空时以 1 附赠动作 + ≥3m 移动力飞入高空（不耗 PP）；高空时 1 动作 + PP 俯冲，造成伤害、感知失败 3/5 层畏缩、对畏缩 +0.5，随后落地并物防/特防 -45；3 环可再次升空；4 环风环境移动 0.5 倍；5 环主目标 2m 其他目标敏捷豁免失败 -2/成功 -4；6 环对震慑 +1，失败震慑 1 回合/成功 5 畏缩。",
    "meta": {
      "ring": 2,
      "power": 120,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "在高空",
        "label": "当前位于高空（否则仅飞入高空不攻击）",
        "type": "bool",
        "default": true
      },
      {
        "key": "六环强化",
        "label": "6 环：感知失败改为震慑 1 回合，成功仍获 5 层畏缩",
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
        "code": "const p = [0, 0, 120, 150, 165, 180, 190][ring] || 120\nif (!在高空) {\n  resource(caster, \"bonusAction\", -1)\n  hint(\"画龙点睛：已消耗 1 附赠动作与至少 3m 移动力飞入高空（不耗 PP）；离开敌人触及会招致借机攻击；高空持续至你下回合开始，若仍在高空则强制降落。\")\n} else {\n  const splash = ring >= 5\n  for (let i = 0; i < targets.length; i++) {\n    const t = targets[i]\n    const isMain = i === 0\n    if (!isMain && !splash) continue\n    let mod = 0\n    if (isMain) {\n      if (t.hasStatus(\"畏缩\")) mod += 0.5\n      if (ring >= 6 && t.hasStatus(\"震慑\")) mod = 1\n    } else {\n      const svSplash = save(t, \"敏捷\")\n      mod = svSplash.ok ? -4 : -2\n    }\n    const r = damage(t, p, { type: \"飞行\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n    if (!isMain) continue\n    if (!r.hit) continue\n    if (ring >= 6 && 六环强化) {\n      if (!save(t, \"感知\").ok) status(t, \"震慑\", 1)\n      else status(t, \"畏缩\", 5)\n    } else {\n      if (!save(t, \"感知\").ok) status(t, \"畏缩\", ring >= 4 ? 5 : 3)\n    }\n  }\n  levelMod(caster, \"物防\", -45)\n  levelMod(caster, \"特防\", -45)\n  hint(\"画龙点睛：俯冲落地，物防/特防 -45（可叠加）；高地规则加值、3 环再次升空、4 环风环境消耗 0.5 倍请手动处理。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jian-ci-fang-shou",
    "name": "尖刺防守",
    "description": "2 环反应（每短休 1 次，自身，与守住类共用次数）：进入「尖刺防守」至下回合开始：回避 +20、物防与特防无法被降低；若攻击来自触及内，每个攻击掷骰后攻击者受 200 威力草物理穿刺状态伤害。",
    "meta": {
      "ring": 2,
      "power": 200,
      "elemType": "草",
      "psType": "物理",
      "costPP": 60,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "尖刺防守",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -20,
        "lockDefense": true
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "status(caster, \"尖刺防守\", 1)\nhint(\"尖刺防守：进入「尖刺防守」状态至你下回合开始：回避 +20（已用 underAttackMdf -20 近似）、物防与特防无法被降低（lockDefense）；若攻击来自你的触及范围内，每个攻击掷骰后攻击者受到 200 威力草物理穿刺状态伤害（已通过受击反应自动结算）。本招式与守住及等价招式共用每短休使用次数上限（请手动共享次数）。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && target.hasStatus(\"尖刺防守\") && attacker && attacker.code !== caster.code) {\n  if (distance(attacker, caster) <= 1.5) {\n    damage(attacker, 200, { type: \"草\", aspect: \"穿刺\", noAttackRoll: true, upcastBonus: false })\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jiu-chan-bu-xiu",
    "name": "纠缠不休",
    "description": "1 环 50→110 虫特殊（12m 指定点半径 1.5m，2 环 1.5–3m、5 环 1.5–5m，专注至多 1 分钟，困难地形）：敏捷豁免失败受伤、成功 -2；3 环失败束缚 1 回合；4/6 环束缚目标再受伤力量失败拉向中心 1.5/3m；6 环每次受伤 +3 层信息素；回合开始/首次进入同结算。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "虫",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "半径",
        "label": "飞虫区域半径（1 环 1.5；2 环 1.5–3；5 环 1.5–5）",
        "type": "number",
        "default": 1.5
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 50, 70, 80, 90, 100, 110][ring] || 50\nconst maxR = ring >= 5 ? 5 : ring >= 2 ? 3 : 1.5\nconst rad = Math.max(1.5, Math.min(maxR, Number(半径) || 1.5))\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nconcentrate(caster)\nzone.create({ name: \"纠缠不休\", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"虫\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.damage > 0) {\n    if (ring >= 6) status(t, \"信息素\", 3)\n    if (!sv.ok && ring >= 3) {\n      status(t, \"束缚\", 1)\n      if (ring >= 4) {\n        if (!save(t, \"力量\").ok) pull(t, ring >= 6 ? 3 : 1.5)\n      }\n    }\n  }\n}\nhint(\"纠缠不休：半径 \" + rad + \"m 困难地形，专注至多 1 分钟；区域内开始回合/首次进入受相同效应（已挂载回合开始结算）。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"纠缠不休\")) {\n  const p = [0, 50, 70, 80, 90, 100, 110][ring] || 50\n  const sv = save(target, \"敏捷\")\n  const r = damage(target, p, { type: \"虫\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.damage > 0) {\n    if (ring >= 6) status(target, \"信息素\", 3)\n    if (!sv.ok && ring >= 3) status(target, \"束缚\", 1)\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  zone.remove(\"纠缠不休\", { caster: caster.code })\n  hint(\"纠缠不休专注结束：飞虫消散。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.leng-dong-gan-zao",
    "name": "冷冻干燥",
    "description": "2 环 90→140 冰特殊（12m 受威胁）：体质豁免失败 +2 层寒冷（5 环 3 层）；对水属性目标相克伤害修正 +2；3 环目标有干燥时 +0.5 且可改为赋予干燥；4/6 环目标有潮湿时可在伤害前豁免并消耗潮湿（最多 10 层），每层额外 +1（6 环 +2）层寒冷/干燥且伤害修正 +0.1（6 环 +0.2）；6 环叠加可突破 10 层至 20 层。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "冰",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "转为干燥",
        "label": "3 环：体质豁免失败改为赋予干燥而非寒冷",
        "type": "bool",
        "default": false
      },
      {
        "key": "消耗潮湿",
        "label": "4 环：目标有潮湿时在伤害前消耗其潮湿层数换取额外寒冷/干燥与伤害修正",
        "type": "bool",
        "default": false
      },
      {
        "key": "消耗层数",
        "label": "4 环：消耗的潮湿层数（最多 10 层）",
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
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nconst dry = ring >= 3 && 转为干燥\nconst layers = ring >= 5 ? 3 : 2\nconst stName = dry ? \"干燥\" : \"寒冷\"\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const water = (t.types || []).indexOf(\"水\") >= 0\n  let mod = water ? 2 : 0\n  if (ring >= 3 && t.hasStatus(\"干燥\")) mod += 0.5\n  let consume = 0\n  if (ring >= 4 && 消耗潮湿 && t.hasStatus(\"潮湿\")) {\n    const have = Number(t.status(\"潮湿\")) || 0\n    consume = Math.max(0, Math.min(10, have, Number(消耗层数) || 0))\n    if (consume > 0) {\n      mod += (ring >= 6 ? 0.2 : 0.1) * consume\n      removeStatus(t, \"潮湿\", consume)\n    }\n  }\n  damage(t, p, { type: \"冰\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (!save(t, \"体质\").ok) {\n    status(t, stName, layers)\n    if (consume > 0) status(t, stName, consume * (ring >= 6 ? 2 : 1))\n  }\n}\nif (ring >= 4) hint(\"4 环/6 环：消耗潮湿 \" + (ring >= 4 ? \"每层额外 1 层（6 环 2 层）寒冷或干燥并 +0.1（6 环 +0.2）伤害修正\" : \"\") + \"；6 环通过转化潮湿赋予的寒冷/干燥可突破 10 层上限至 20 层（20 层寒冷将转化为冻结）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.luo-ying-bin-fen",
    "name": "落英缤纷",
    "description": "3 环 125→150 草物理钝击（自身周围 3m，5 环 5m）：敏捷豁免失败受伤、成功 -2；4 环可专注至多 1 分钟，区域跟随自身持续伤害（修正 -4，每目标每轮一次）；5 环可不伤友方并可附赠调整范围；6 环专注优势，圈外攻击圈内视为半身掩护，反应可升至四分之三掩护。",
    "meta": {
      "ring": 3,
      "power": 125,
      "elemType": "草",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "持续飞舞",
        "label": "4 环：攻击后专注至多 1 分钟，飞花环绕自身持续伤害（修正 -4）",
        "type": "bool",
        "default": false
      },
      {
        "key": "不伤友方",
        "label": "5 环：不对友方造成影响",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "circle",
      "range": 3,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 125, 125, 140, 150][ring] || 125\nconst rad = ring >= 5 ? 5 : 3\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 5 && 不伤友方 && isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"草\", aspect: \"钝击\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n}\nif (ring >= 4 && 持续飞舞) {\n  concentrate(caster)\n  zone.create({ name: \"落英缤纷\", radius: rad, center: caster, rounds: 10, maxPerOwner: 1 })\n  remind(\"落英缤纷\", \"专注至多 1 分钟：飞花跟随你半径 \" + rad + \"m；区域内开始回合/首次进入/你的回合进入受一次效应（修正 -4，每目标每轮限一次）。5 环可附赠调整范围至触及到 5m；6 环圈外攻击圈内视为半身掩护（反应升四分之三）。\", { turns: 10, unit: \"round\" })\n}"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (caster.hasStatus(\"落英缤纷·专注\") || true) {\n  if (zone.inZone(target, \"落英缤纷\") && target.code !== caster.code) {\n    if (!(ring >= 5 && 不伤友方 && isAlly(caster, target))) {\n      const p = [0, 0, 0, 125, 125, 140, 150][ring] || 125\n      const sv = save(target, \"敏捷\")\n      damage(target, p, { type: \"草\", aspect: \"钝击\", noAttackRoll: true, modifier: -4 + (sv.ok ? 0 : 0), upcastBonus: false })\n    }\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  zone.remove(\"落英缤纷\", { caster: caster.code })\n  hint(\"落英缤纷专注结束：飞花消散。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mei-huo-zhi-sheng",
    "name": "魅惑之声",
    "description": "0 环戏法（妖精特殊，自身前方 3m 锥形，1 动作）：听得见你的目标感知豁免失败受 35 威力伤害并获 1 层迷离；听不见则自动通过。",
    "meta": {
      "ring": 0,
      "power": 35,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "cone",
      "range": 3,
      "angle": 90,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"魅惑之声：前方 3m 锥形范围内所有听得见你的目标（听不见者自动通过感知豁免）。\")\nfor (const t of targets) {\n  if (!save(t, \"感知\").ok) {\n    damage(t, 35, { type: \"妖精\", upcastBonus: false })\n    status(t, \"迷离\", 1)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mi-yu",
    "name": "密语",
    "description": "1 环（每短休 1 次，1 动作，触及）：智力豁免失败则特攻 -25 并进入混乱 3 回合；剧情上可使一次欺瞒或游说检定获得 +2 优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "costPP": 30,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"智力\").ok) {\n    levelMod(t, \"特攻\", -25)\n    status(t, \"混乱\", 3)\n  }\n}\nhint(\"剧情：可通过悄悄话透露信息，使当前欺瞒或游说检定获得 +2 优势（可选是否产生招式实际效果）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mo-fa-huo-yan",
    "name": "魔法火焰",
    "description": "1 环 70→140（火特殊，12m 受威胁，1 动作）：智力豁免失败特攻 -20（6 环 -35）；2 环起目标对此专注豁免劣势；3 环起施法属性技术检定（DC 12+环位）成功可选效果：智力豁免劣势 / 自身特攻 +25（每短休一次）/ 追加魅力豁免失败获 3 层状态 / 伤害 +0.5；4 环检定 ≥20 下回合优势；5 环 ≥25 可选两个效果；6 环效果升级。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "检定成功",
        "label": "3 环起：施法属性技术检定（DC 12+环位）成功",
        "type": "bool",
        "default": false
      },
      {
        "key": "效果选择",
        "label": "检定成功的效果：智力劣势 / 特攻提升 / 追加灼伤 / 伤害加成",
        "type": "string",
        "default": "伤害加成"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst ok = ring >= 3 && 检定成功\nlet mod = 0\nif (ok && 效果选择 === \"伤害加成\") mod += ring >= 6 ? 0.75 : 0.5\nfor (const t of targets) {\n  const svOpts = {}\n  if (ok && 效果选择 === \"智力劣势\") svOpts.dis = 1\n  const r = damage(t, p, { type: \"火\", modifier: mod, upcastBonus: false })\n  if (r.damage > 0) {\n    if (!save(t, \"智力\", svOpts).ok) levelMod(t, \"特攻\", ring >= 6 ? -35 : -20)\n    if (ring >= 2) hint(\"2 环：目标因本招式进行的专注豁免具有劣势。\")\n    if (ok && 效果选择 === \"追加灼伤\") {\n      if (!save(t, \"魅力\").ok) status(t, \"灼伤\", ring >= 6 ? 5 : 3)\n    }\n  }\n}\nif (ok && 效果选择 === \"特攻提升\") {\n  levelMod(caster, \"特攻\", ring >= 6 ? 35 : 25)\n  hint(\"魔法火焰：技术检定成功 → 自身特攻 +\" + (ring >= 6 ? 35 : 25) + \"（每短休仅可触发一次）。\")\n}\nif (ring >= 3) hint(\"魔法火焰：技术检定 DC \" + (12 + ring) + \"（4 环检定 ≥20 则下一回合该检定优势；5 环 ≥25 可选两个不同效果；6 环成功效果升级）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mo-fa-shan-yao",
    "name": "魔法闪耀",
    "description": "3 环 125→150（妖精特殊，前方 6m 锥形，1 动作）：感知豁免失败受伤、成功 -2；4 环失败若体质豁免再失败获目盲 1 回合；5 环可选 12m 锥形或自身 4m 环绕；6 环失败者复制迷离层数（最多 10）或获 2 层，攻击 ≥10 层迷离目标优势且目标豁免劣势。",
    "meta": {
      "ring": 3,
      "power": 125,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "十二米锥形",
        "label": "5 环：改用前方 12m 锥形范围（否则自身周围 4m 环绕）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "cone",
      "range": 6,
      "angle": 90,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 125, 125, 140, 150][ring] || 125\nhint(\"魔法闪耀：\" + (ring >= 5 ? (十二米锥形 ? \"前方 12m 锥形\" : \"自身周围 4m 环绕\") : \"前方 6m 锥形\") + \"范围内所有目标。\")\nfor (const t of targets) {\n  const svOpts = {}\n  if (ring >= 6 && (Number(t.status(\"迷离\")) || 0) >= 10) svOpts.dis = 1\n  const sv = save(t, \"感知\", svOpts)\n  const opts = { type: \"妖精\", modifier: sv.ok ? -2 : 0, upcastBonus: false }\n  if (ring >= 6 && (Number(t.status(\"迷离\")) || 0) >= 10) opts.adv = 1\n  damage(t, p, opts)\n  if (!sv.ok) {\n    if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"目盲\", 1)\n    if (ring >= 6) {\n      const cur = Number(t.status(\"迷离\")) || 0\n      if (cur > 0) status(t, \"迷离\", Math.min(10, cur))\n      else status(t, \"迷离\", 2)\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.nian-nian-wang",
    "name": "黏黏网",
    "description": "3 环（虫，12m，1 动作）：指定点周围 3m 黏黏网 10 回合（困难地形，可被点燃）；范围内目标敏捷豁免失败移动力 -2m 3 回合（可叠加，最多 -10m，每次叠加刷新；回合开始/首次进入再豁免）；可用 1 动作或协助对抗减少 4m；同施术者同时 1 片。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "虫",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "黏黏网·迟滞",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -2
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"黏黏网\", radius: 3, center: centerPt, rounds: 10, maxPerOwner: 1 })\nhint(\"黏黏网：指定点周围 3m 区域 10 回合（困难地形，可被火属性攻击点燃为 1 回合着火地表；同一施术者同时 1 片）。\")\nfor (const t of targets) {\n  if (!save(t, \"敏捷\").ok) status(t, \"黏黏网·迟滞\", 3)\n}\nhint(\"移动力下降可叠加（每层 -2m，至多 -10m，每次叠加刷新至 3 回合）；目标回合开始或首次进入时再豁免；可用 1 动作或协助进行力量/敏捷对抗（对抗施法者施法属性检定），成功减少 4m，到 0 移除。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pao-wu-mian-chong-dian",
    "name": "抛物面充电",
    "description": "1 环 60→130 电特殊（自身周围 2m，2 环 3m、5 环 4m，含友方）：敏捷豁免失败受伤、成功 -2；有效伤害一半治疗自身；3 环可不伤友方；4/6 环体质豁免失败 3/5 层麻痹；6 环若任一目标具电属性则全招式伤害修正 +1 且治疗改为有效伤害 100%，对电属性目标伤害修正改为 +2。",
    "meta": {
      "ring": 1,
      "power": 60,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "不伤友方",
        "label": "3 环：选择不伤害友方目标",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "circle",
      "range": 2,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 60, 80, 100, 110, 120, 130][ring] || 60\nlet anyElec = false\nfor (const t of targets) {\n  if (t.hasType(\"电\")) anyElec = true\n}\nconst elecBuff = ring >= 6 && anyElec\nlet total = 0\nfor (const t of targets) {\n  if (ring >= 3 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue\n  const sv = save(t, \"敏捷\")\n  let mod = sv.ok ? -2 : 0\n  if (elecBuff) mod += t.hasType(\"电\") ? 2 : 1\n  const r = damage(t, p, { type: \"电\", modifier: mod, upcastBonus: false })\n  if (r.damage > 0) total += r.damage\n  if (ring >= 4 && !sv.ok) {\n    if (!save(t, \"体质\").ok) status(t, \"麻痹\", ring >= 6 ? 5 : 3)\n  }\n}\nconst ratio = elecBuff ? 1 : 0.5\nif (total > 0) {\n  heal(caster, total * ratio, {})\n  hint(\"抛物面充电：有效伤害合计 \" + total + \" → 治疗自身 \" + (total * ratio) + \"（\" + (ratio === 1 ? \"100%\" : \"50%\") + \"）。\")\n}\nif (elecBuff) hint(\"抛物面充电（6 环）：范围内存在电属性目标 → 全招式伤害修正 +1、治疗比例改为 100%，对电属性目标伤害修正改为 +2。\")\nhint(\"抛物面充电：范围 \" + (ring >= 5 ? 4 : ring >= 2 ? 3 : 2) + \"m 内所有目标（含友方，请选中）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pao-xia-hen-hua",
    "name": "抛下狠话",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次）6m：感知豁免失败物攻/特攻 -25（4 环 -35），且直到下一回合开始无法使用任何反应；3 环失败者下回合开始清空移动力；6 环失败另入恐慌 1 回合（必须用所有移动力远离你、只能疾走），豁免成功也获 10 层恍惚且无法用反应借机攻击。剧情：下一个威吓检定优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "恶",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "2": 2,
        "5": 3
      },
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const down = ring >= 4 ? -35 : -25\nfor (const t of targets) {\n  if (!save(t, \"感知\").ok) {\n    levelMod(t, \"物攻\", down)\n    levelMod(t, \"特攻\", down)\n    if (ring >= 6) status(t, \"恐慌\", 1)\n    hint(t.name + \"：直到其下一回合开始无法使用任何反应\" + (ring >= 3 ? \"；下回合开始时清空移动力（仍可通过疾走等获得）\" : \"\") + (ring >= 6 ? \"；恐慌 1 回合：必须使用所有移动力远离你，只能使用疾走动作。\" : \"\"))\n  } else if (ring >= 6) {\n    status(t, \"恍惚\", 10)\n    hint(t.name + \"：感知豁免成功但仍获得 10 层恍惚，且无法使用反应进行借机攻击（仍可使用其他反应），持续至其下一回合开始。\")\n  }\n}\nhint(\"抛下狠话剧情效果：下一个威吓检定具有优势（可自由选择是否触发原有效果，请手动记录）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.po-mie-zhi-guang",
    "name": "破灭之光",
    "description": "2 环 105→170 妖精特殊（前方 1m 宽 12m，6 环 3m 宽 20m；或收束 12m/20m 单体）：敏捷豁免失败受伤 +3 层破防（6 环 5 破防+5 迷离；收束 6 层破防，6 环 10+10），成功 -2；之后自身受同威力无属性特殊伤害（修正 -4；收束 +1 修正即 -3）；3 环收束：单目标 12m、修正 +1、目标所有豁免劣势；4 环可耗 15% HP 使攻击优势（不能进濒死）。",
    "meta": {
      "ring": 2,
      "power": 105,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "收束",
        "label": "3 环：收束为 12m（6 环 20m）单体光线（伤害修正 +1，目标所有豁免劣势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "消耗生命",
        "label": "4 环：额外消耗 15% 最大 HP（不进入濒死）使攻击具有优势",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "line",
      "range": 12,
      "width": 1,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 105, 130, 140, 155, 170][ring] || 105\nconst focus = ring >= 3 && 收束\nif (ring >= 4 && 消耗生命) {\n  const cost = Math.max(1, Math.floor(caster.maxHP * 0.15))\n  if (caster.hp - cost > 0) resource(caster, \"hp\", -cost)\n  else hint(\"破灭之光：HP 不足，无法消耗 15% 最大 HP 获得优势。\")\n}\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (i > 0 && focus) continue\n  const sv = focus ? save(t, \"敏捷\", { dis: 1 }) : save(t, \"敏捷\")\n  const mod = focus ? 1 : 0\n  damage(t, p, { type: \"妖精\", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (!sv.ok) {\n    if (focus) {\n      if (ring >= 6) { status(t, \"破防\", 10); status(t, \"迷离\", 10) }\n      else status(t, \"破防\", 6)\n    } else {\n      status(t, \"破防\", ring >= 6 ? 5 : 3)\n      if (ring >= 6) status(t, \"迷离\", 5)\n    }\n  }\n}\ndamage(caster, p, { type: \"无属性\", noAttackRoll: true, modifier: focus ? -3 : -4, upcastBonus: false })\nhint(\"破灭之光：\" + (focus ? \"收束单体\" : \"前方 \" + (ring >= 6 ? \"3m 宽 20m\" : \"1m 宽 12m\")) + \"；自身受到同威力无属性特殊伤害（修正 \" + (focus ? \"-3\" : \"-4\") + \"）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qian-bo-ji-dang",
    "name": "千波激荡",
    "description": "1 环 70→150 地面物理钝击（前方 6m 锥形）：每额外消耗 1 群基格尔德细胞范围 +3m 且修正 +0.5；敏捷豁免失败受伤并移动力 -2m 3 回合（5 环 5 回合），成功修正 -2；2 环消耗细胞标记（每层豁免 DC +2，4 环额外移动力 -1m 且伤害 +0.2）；3 环起失败附加束缚 1 回合（5 环 3 回合）；6 环对倒地目标豁免自动失败。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "额外细胞",
        "label": "额外消耗的基格尔德细胞群数（每群锥形 +3m、伤害修正 +0.5）",
        "type": "number",
        "default": 0
      },
      {
        "key": "细胞标记",
        "label": "2 环：目标身上的细胞标记层数（消耗全部，每层豁免 DC +2）",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "千波激荡·滞缓",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -2
      }
    ],
    "aim": {
      "shape": "cone",
      "range": 6,
      "angle": 90,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 115, 125, 140, 150][ring] || 70\nconst extra = Math.max(0, Number(额外细胞) || 0)\nconst marks = Math.max(0, Number(细胞标记) || 0)\nconst baseMod = 0.5 * extra\nconst slowTurns = ring >= 5 ? 5 : 3\nconst bindTurns = ring >= 5 ? 3 : 1\nhint(\"千波激荡：自身前方 \" + (6 + 3 * extra) + \"m 锥形范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const svOpts = {}\n  if (ring >= 2 && marks > 0) svOpts.dc = moveDC() + marks * 2\n  if (ring >= 6 && t.hasStatus(\"倒地\")) svOpts.dc = 999\n  const sv = save(t, \"敏捷\", svOpts)\n  let mod = baseMod + (sv.ok ? -2 : 0)\n  if (ring >= 4 && !sv.ok) mod += 0.2 * marks\n  damage(t, p, { type: \"地面\", aspect: \"钝击\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"千波激荡·滞缓\", slowTurns)\n    if (ring >= 3) status(t, \"束缚\", bindTurns)\n    if (ring >= 4 && marks > 0) hint(t.name + \"：4 环 — 消耗 \" + marks + \" 层细胞标记，移动力额外下降 \" + marks + \"m（请手动追加）。\")\n  }\n}\nif (ring >= 2 && marks > 0) hint(\"2 环：已按消耗 \" + marks + \" 层细胞标记使本招式豁免 DC +\" + (marks * 2) + (ring >= 6 ? \"（6 环改为层数减半保留、效果仍按全部层数计算）\" : \"（标记已消耗）\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qian-jian-qi-fa",
    "name": "千箭齐发",
    "description": "1 环 10→30 地面物理穿刺（12m 受威胁）：3 发/群，每额外 1 群 +3 发，每群共用攻击掷骰；无视飞行与飘浮带来的地面抗性；2 环起 ≥1 次伤害则体质豁免失败 +细胞标记（=命中次数，上限 5，持续 1/3/5 回合，6 环 ×2 层）；3 环每群掷骰后敏捷豁免失败击落高空飞行目标；5 环有标记时无视阻挡。",
    "meta": {
      "ring": 1,
      "power": 10,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 30
    },
    "statuses": [
      {
        "name": "细胞标记",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      }
    ],
    "params": [
      {
        "key": "额外细胞",
        "label": "额外消耗的基格尔德细胞群数（每群 +3 发箭矢）",
        "type": "number",
        "default": 0
      },
      {
        "key": "目标高空飞行",
        "label": "3 环：目标处于高空飞行状态",
        "type": "bool",
        "default": false
      },
      {
        "key": "因他方浮空",
        "label": "目标因非自身效应浮空（不会被击落）",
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
        "code": "const p = 10 + 5 * (ring - 1)\nconst extra = Math.max(0, Number(额外细胞) || 0)\nconst groups = 1 + extra\nhint(\"千箭齐发：12m 内单体目标（若 5 环且目标有细胞标记可无视阻挡寻路）；共 \" + groups + \" 群、\" + groups * 3 + \" 发箭矢（每群 3 发共用一次攻击掷骰）。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  let hits = 0\n  for (let g = 0; g < groups; g++) {\n    const nat = rollAttackNatural()\n    for (let k = 0; k < 3; k++) {\n      const r = damage(t, p, { type: \"地面\", aspect: \"穿刺\", natural: nat, ignoreMissPenalty: true, upcastBonus: false })\n      if (r.hit) hits++\n    }\n  }\n  if (ring >= 2 && hits > 0 && !save(t, \"体质\").ok) {\n    const layers = Math.min(5, ring >= 6 ? hits * 2 : hits)\n    const dur = ring >= 6 ? 5 : ring >= 4 ? 3 : 1\n    status(t, \"细胞标记\", Math.min(layers, dur * 5))\n    hint(\"细胞标记：\" + t.name + \" 获得 \" + layers + \" 层（上限 5 层，持续 \" + dur + \" 回合；多群命中可叠加）。\")\n  }\n  if (ring >= 3 && 目标高空飞行 && !因他方浮空) {\n    for (let g = 0; g < groups; g++) {\n      if (save(t, \"敏捷\").ok) continue\n      const h = Math.max(3, Number(t.elevation) || 3)\n      fallDamage(t, h)\n      hint(t.name + \"：被击落至地面（约 \" + h + \"m），已结算坠落伤害并附加倒地，请移动棋子并结算落地位置场地效果。\")\n      break\n    }\n  }\n}\nhint(\"千箭齐发：本招式无视飞行属性与飘浮特性带来的地面属性抗性；5 环起对有细胞标记的目标可无视阻挡自动寻路并忽视掩护。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qian-ling-qi-xi",
    "name": "潜灵奇袭",
    "description": "3 环（每环 15 PP）：1 动作与阴影融合蓄力至多 10 回合：直接攻击伤害修正 -1；若环境 ≥10 层光照不足或幽暗场地（5 环 5 层）可专注遁入阴影，特殊隐形、可穿狭缝；获得同环位「潜灵奇袭：暗影突袭」；4 环专注时移动消耗 0.5 倍；6 环可反应进入阴影并获得回避 +20。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "幽灵",
      "costPP": 45,
      "actionCostByRing": {
        "6": ["action", "reaction"]
      }
    },
    "params": [
      {
        "key": "遁入阴影",
        "label": "环境满足光照不足/幽暗场地层数时专注进入阴影（特殊隐形）",
        "type": "bool",
        "default": false
      },
      {
        "key": "反应施放",
        "label": "6 环：受击前 1 反应进入阴影并获得回避 +20 至下回合开始",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "潜灵奇袭",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "incomingDamageMod": -1
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "status(caster, \"潜灵奇袭\", 10)\nconst need = ring >= 5 ? 5 : 10\nconst dark = (Number(env.get(\"光照不足\")) || 0) >= need || (Number(env.get(\"幽暗场地\")) || 0) >= need\nif (遁入阴影 || 反应施放) {\n  concentrate(caster)\n  hint(\"潜灵奇袭：已遁入阴影（特殊隐形、可穿过狭小缝隙，受击劣势/攻击优势）；环境不满足 \" + need + \" 层光照不足或幽暗场地时阴影结束；周围 1.5m 移动时生物感知对抗你的敏捷可发现；被打断需专注豁免 DC 的施法属性豁免。\")\n}\nremind(\"潜灵奇袭\", \"蓄力至多 10 回合：直接攻击伤害修正 -1；获得同环位「潜灵奇袭：暗影突袭」。\", { turns: 10, unit: \"round\" })\nhint(\"潜灵奇袭：每环 15 PP；环境光照不足 \" + (Number(env.get(\"光照不足\")) || 0) + \" 层、幽暗场地 \" + (Number(env.get(\"幽暗场地\")) || 0) + \" 层（需要 \" + need + \" 层才能遁入阴影）。\" + (ring >= 4 ? \"4 环专注时基础移动力消耗 0.5 倍。\" : \"\") + (ring >= 6 ? \"6 环：5 层即可反应进入阴影并获得回避 +20 至下回合开始。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qian-ling-qi-xi-an-ying-tu-xi",
    "name": "潜灵奇袭：暗影突袭",
    "description": "3 环 180→230 幽灵物理钝击（触及，每环 15 PP）：处于潜灵奇袭特殊隐形且未被发现时命中减值无效。",
    "meta": {
      "ring": 3,
      "power": 180,
      "elemType": "幽灵",
      "psType": "物理",
      "costPP": 45
    },
    "params": [
      {
        "key": "未被发现",
        "label": "处于阴影特殊隐形且未被发现（命中减值无效）",
        "type": "bool",
        "default": true
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 180, 200, 220, 230][ring] || 180\nfor (const t of targets) {\n  const opts = { type: \"幽灵\", aspect: \"钝击\", upcastBonus: false }\n  if (未被发现) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n}\nhint(\"潜灵奇袭：暗影突袭：消耗每环 15 PP 从阴影中突袭。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sen-lin-zhou-shu",
    "name": "森林咒术",
    "description": "2 环 1 动作（6m）：目标魅力豁免失败（可自愿失败）获得「森林咒术」1 分钟：计算属性相克时追加一次来自草属性的属性修正；视为诅咒，可被移除诅咒/高等复原术移除。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "草",
      "costPP": 60
    },
    "params": [
      {
        "key": "目标自愿失败",
        "label": "目标主动选择让豁免失败",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "森林咒术",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  const fail = 目标自愿失败 || !save(t, \"魅力\").ok\n  if (fail) {\n    status(t, \"森林咒术\", 10)\n    hint(t.name + \"：获得「森林咒术」1 分钟——属性相克计算追加一次草属性修正（可被移除诅咒/高等复原术移除）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shu-dian",
    "name": "输电",
    "description": "1 环（电，触及，1 动作，专注至多 3 回合）：使你或目标的武器/攻击肢体主动造成的伤害享受电属性一致加成且属性覆盖为电；对他者输电需至少 30 电一致加成并转移 30–50（5 的倍数），目标超过 3m 时失效、回到 3m 内恢复；专注结束时归还转移值。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "给予数值",
        "label": "对自身以外目标输电时转移的电属性一致加成（30–50，5 的倍数；0=对自身输电）",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [
      {
        "key": "输电数值",
        "label": "本次转移的电属性一致加成",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "输电",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nconst give = Number(给予数值) || 0\nvars.输电数值 = give\nif (give > 0) {\n  for (const t of targets) {\n    status(t, \"输电\", 3)\n    hint(\"输电：\" + t.name + \" 获得输电状态（转移 \" + give + \" 点电属性一致加成，你减少等量）；距离超过 3m 时失效、回到 3m 内重新获得；可用附赠动作更改给予数值。\")\n  }\n  if (give < 30 || give > 50 || give % 5 !== 0) hint(\"注意：对其他目标输电需转移 30–50 且为 5 的倍数，且你至少拥有 30 电属性一致加成。\")\n} else {\n  hint(\"输电（自身）：你的武器/攻击肢体主动造成的伤害享受电属性一致加成且属性覆盖为电，持续至专注结束（最多 3 回合）；不享受一致加成的伤害不生效。\")\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  const give = Number(vars.输电数值) || 0\n  if (give > 0) hint(\"输电专注结束：目标失去输电状态，你重新获得转移的 \" + give + \" 点电属性一致加成。\")\n  vars.输电数值 = 0\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wan-sheng-ye",
    "name": "万圣夜",
    "description": "2 环（1 动作，6m）：魅力豁免失败（可主动放弃）获得「万圣夜」状态 1 分钟——计算属性相克时追加一次来自幽灵属性的属性修正；视为诅咒，可被移除诅咒/高等复原术移除。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "幽灵",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "万圣夜",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "tags": [
          "诅咒"
        ]
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (!save(t, \"魅力\").ok) {\n    status(t, \"万圣夜\", 10)\n    hint(t.name + \" 获得「万圣夜」状态 1 分钟：计算属性相克时追加获得一次来自幽灵属性的属性修正（请手动按幽灵属性追加相克计算）；视为诅咒，可被移除诅咒或高等复原术等效应移除。\")\n  } else {\n    hint(t.name + \" 魅力豁免成功：未获得万圣夜状态（目标可主动选择让豁免失败）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wang-zhe-dun-pai",
    "name": "王者盾牌",
    "description": "2 环（每短休 1 次，与守住等价招式共用次数）1 反应：受击时进入「王者盾牌」至下回合开始：回避 +20、物防/特防无法被降低；来自触及内的攻击每个攻击掷骰后攻击者力量豁免失败则物攻 -30；坚盾剑怪使用后切至盾牌形态。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "钢",
      "costPP": 60,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "王者盾牌",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -20,
        "lockDefense": true
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "status(caster, \"王者盾牌\", 1)\nhint(\"王者盾牌：至你下回合开始，回避 +20（以受击修正 -20 近似）、物防/特防无法被降低；来自触及内的攻击每个攻击掷骰后攻击者力量豁免失败则物攻 -30（已挂载受击反应）。与守住及等价招式共用每短休次数。坚盾剑怪使用后切换为盾牌形态（可附赠动作不耗 PP/次数切形态，请手动处理）。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && target.hasStatus(\"王者盾牌\") && attacker && attacker.code !== caster.code) {\n  if (distance(attacker, caster) <= 1.5) {\n    if (!save(attacker, \"力量\").ok) levelMod(attacker, \"物攻\", -30)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xi-qu-zhi-wen",
    "name": "吸取之吻",
    "description": "1 环 65→130 妖精特殊穿刺（触及，3 环 3m、5 环 6m）：有效伤害 50%（6 环 100%）治疗自身；2 环感知豁免失败 +2 层迷离（6 环 5 层且成功也 2 层）；3 环飞吻触及外目标修正 -1 且受受威胁影响；4/6 环可把治疗转移/平分给友方。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "转移治疗",
        "label": "4 环：将本次治疗转移给施法范围内另一友方（6 环可平分给所有友方）",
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
        "code": "const p = [0, 65, 85, 100, 115, 125, 130][ring] || 65\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const far = distance(caster, t) > 1.5\n  const opts = { type: \"妖精\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 3 && far) opts.modifier = -1\n  const r = damage(t, p, opts)\n  if (r.damage > 0) {\n    const amt = Math.floor(r.damage * (ring >= 6 ? 1 : 0.5))\n    if (amt > 0) {\n      if (ring >= 4 && 转移治疗) hint(\"吸取之吻：可转移治疗量 \" + amt + \"（4 环转移给施法范围内一个友方；6 环可平分给范围内包括你的所有友方）。\")\n      else { heal(caster, amt); hint(\"吸取之吻：有效伤害 \" + r.damage + \" → 治疗自身 \" + amt + \"。\") }\n    }\n  }\n  if (ring >= 2) {\n    const sv = save(t, \"感知\")\n    if (!sv.ok) status(t, \"迷离\", ring >= 6 ? 5 : 2)\n    else if (ring >= 6) status(t, \"迷离\", 2)\n  }\n}\nif (ring >= 3) hint(\"3 环起施法距离 3m（5 环 6m）；用飞吻攻击触及外目标时伤害修正 -1 且受受威胁状态影响。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xi-nao",
    "name": "嬉闹",
    "description": "1 环 85→175 妖精物理钝击（触及）：感知豁免失败 +2 层迷离（2 环 3 层、5 环 5 层）；3 环可无移动力移至目标周围空位（不招致借机）；4 环可选目标敏捷豁免失败倒地或力量对抗失败被你擒抱；6 环可专注至多 5 回合持续扭打（规则见手册）。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "妖精",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "四环效果",
        "label": "4 环：选择「无」/「倒地」（敏捷豁免失败倒地）/「擒抱」（力量对抗失败被你擒抱）",
        "type": "string",
        "default": "无"
      },
      {
        "key": "持续嬉闹",
        "label": "6 环：保持专注至多 5 回合持续与目标扭打",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst mix = ring >= 5 ? 5 : ring >= 2 ? 3 : 2\nconst mode4 = ring >= 4 ? String(四环效果) : \"无\"\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"妖精\", aspect: \"钝击\", upcastBonus: false })\n  if (!save(t, \"感知\").ok) status(t, \"迷离\", mix)\n  if (mode4 === \"倒地\") {\n    if (!save(t, \"敏捷\").ok) status(t, \"倒地\", 1)\n  } else if (mode4 === \"擒抱\") {\n    if (!check(t, \"力量\").ok) grapple(t, caster)\n  }\n}\nif (ring >= 3) hint(\"3 环：攻击时可与目标暂时占据同一空间，攻击结束后可不消耗移动力移至目标周围最近的未被占据空间（不招致借机攻击）。\")\nif (ring >= 6 && 持续嬉闹) {\n  concentrate(caster)\n  hint(\"6 环持续嬉闹：专注至多 5 回合，与目标占据同一空间扭打——所有指定型招式（含队友对你）无法准确锁定，需投 d2 且结果不为 1 时以另一目标为主目标；每回合开始自动用 1 动作对目标使用一次嬉闹（不耗 PP）；可不选结束。目标移动消耗 +2 倍、不能跳跃/回避/撤离/使用道具，对你之外目标的力量/敏捷豁免劣势，攻击除你外目标视为目盲；目标每回合开始可力量或敏捷豁免（自选）脱离，队友可用协助动作力量或敏捷对抗（对抗你的施法属性）或再豁免，成功脱离后你回到原先位置（被占则随机附近空位）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xian-hua-fang-shou",
    "name": "鲜花防守",
    "description": "3 环（草，自身，1 动作，每短休 1 次；5 环 2 次）：你与 3m（4 环 6m）内友方特防 +35（6 环 +55）；可只强化一名友方使其 +45（6 环 +65）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "5": 2
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "仅一名目标",
        "label": "仅强化一名友方（可为自己）：特防 +45（6 环 +65）",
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
        "code": "const rad = ring >= 4 ? 6 : 3\nif (仅一名目标) {\n  const up = ring >= 6 ? 65 : 45\n  for (const t of targets) {\n    levelMod(t, \"特防\", up)\n    hint(\"鲜花防守（单体）：\" + t.name + \" 特防 +\" + up + \"。\")\n  }\n} else {\n  const up = ring >= 6 ? 55 : 35\n  for (const t of targets) {\n    if (t.code === caster.code || isAlly(caster, t)) {\n      levelMod(t, \"特防\", up)\n    }\n  }\n  hint(\"鲜花防守：你与 \" + rad + \"m 内所有友方特防 +\" + up + \"。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yao-jing-zhi-suo",
    "name": "妖精之锁",
    "description": "3 环（12m 受威胁，1 动作，专注至多 10 回合）：指定一点创造半径 0.5–3m 封锁区域，区域内所有目标（含友方不含自己）无法离开；区域可被攻击，受攻击时进行等同专注豁免，失败则区域被打破。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "妖精",
      "costPP": 90
    },
    "params": [
      {
        "key": "半径",
        "label": "封锁区域半径（0.5–3m）",
        "type": "number",
        "default": 1.5
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const rad = Math.max(0.5, Math.min(3, Number(半径) || 1.5))\nconcentrate(caster)\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"妖精之锁\", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })\nhint(\"妖精之锁：在 12m 内指定点创造半径 \" + rad + \"m 的封锁区域（专注至多 10 回合）：区域内所有目标（含友方，不含你自己）都无法离开此区域。区域内外的目标均可攻击该区域，区域也会被敌方范围攻击影响；区域受到攻击时你需进行一次等同若受到该伤害时的专注豁免，若失败则区域被打破（请手动移除区域并结束专注）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) zone.remove(\"妖精之锁\", { owner: caster })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yi-ci-yuan-dong",
    "name": "异次元洞",
    "description": "1 环 70→140 超能力特殊钝击（12m 受威胁）：视为近战普通攻击，无视掩护且原始掷骰至少 5；攻击后可耗等量移动力传送至目标身旁（招致借机，6 环免费）；2 环起双方触及内无其他敌方时命中减值无效；3 环可选力量施法（恶属性、物攻物理）；4 环可整轮连续攻击（修正 -0.5、每次额外 -5、命中自身物防/特防 -15）；5 环可改对目标点 3m 敌方全体（修正 -2）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "力量施法",
        "label": "3 环：使用力量作为施法属性（属性一致与伤害变为恶，用物攻造成物理伤害）",
        "type": "bool",
        "default": false
      },
      {
        "key": "整轮攻击",
        "label": "4 环：对同一目标进行整轮连续攻击（修正 -0.5，每次额外攻击 -5，命中自身物防/特防 -15）",
        "type": "bool",
        "default": false
      },
      {
        "key": "范围攻击",
        "label": "5 环：改为对 12m 内指定点周围 3m 所有敌方生效（修正 -2，无法传送）",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst strCast = ring >= 3 && 力量施法\nconst elem = strCast ? \"恶\" : \"超能力\"\nconst aoe = ring >= 5 && 范围攻击\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const baseOpts = { type: elem, aspect: \"钝击\", naturalFloor: 5, upcastBonus: false }\n  if (strCast) { baseOpts.attack = \"物攻\"; baseOpts.def = \"物防\" }\n  if (aoe) baseOpts.modifier = -2\n  if (ring >= 2) baseOpts.ignoreMissPenalty = true\n  if (ring >= 4 && 整轮攻击) {\n    for (let k = 0; k < 6; k++) {\n      const opts = { type: elem, aspect: \"钝击\", naturalFloor: 5, naturalBonus: -5 * k, modifier: -0.5 + (baseOpts.modifier || 0), upcastBonus: false }\n      if (strCast) { opts.attack = \"物攻\"; opts.def = \"物防\" }\n      if (ring >= 2) opts.ignoreMissPenalty = true\n      const r = damage(t, p, opts)\n      if (!r.hit || r.damage <= 0) break\n      if (ring >= 6) {\n        if (strCast) levelMod(caster, \"物防\", -10)\n        else levelMod(caster, \"特防\", -10)\n      } else {\n        levelMod(caster, \"物防\", -15)\n        levelMod(caster, \"特防\", -15)\n      }\n    }\n    hint(\"异次元洞（整轮攻击）：连续攻击同一目标（每次额外攻击减值累计 -5、总伤害修正 -0.5），直至大失败或攻击掷骰最终值 ≤0；每次命中使你获得 6 环\" + (strCast ? \"物防 -10\" : \"特防 -10\") + \"（否则物防/特防 -15）可叠加。\")\n  } else {\n    damage(t, p, baseOpts)\n  }\n}\nhint(\"异次元洞：视为一次近战徒手/武器普通攻击，无视掩护且攻击原始掷骰至少 5；攻击后可选择消耗等量移动力经异次元洞传送至目标身旁最近可占据位置（视为传送但会招致借机攻击\" + (ring >= 6 ? \"；6 环起不再消耗移动力\" : \"\") + \"），也可原地不动。\" + (aoe ? \"范围形式无法传送至目标点附近。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yuan-tong",
    "name": "圆瞳",
    "description": "1 环（每短休 1 次，1 动作，12m）：感知豁免失败则物攻 -25 且被魅惑 2 回合（期间不能主动攻击你或将你纳入招式范围；你对其造成伤害/负面效应则魅惑立刻结束；其每回合开始可再豁免）；剧情上可提升好感使下一次相关检定优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "妖精",
      "costPP": 30,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"感知\").ok) {\n    levelMod(t, \"物攻\", -25)\n    status(t, \"魅惑\", 2)\n    hint(t.name + \"：物攻 -25 并被魅惑 2 回合（不能主动攻击你或把你纳入招式范围；你对其造成伤害或负面效应则魅惑立刻结束；其每回合开始可再感知豁免解除）。\")\n  }\n}\nhint(\"剧情：可让对方觉得你很可爱，使你在下一次游说、表演、欺瞒及其他合理检定中获得优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yue-liang-zhi-li",
    "name": "月亮之力",
    "description": "1 环 70→140 妖精特殊（12m 受威胁）：智力豁免失败特攻 -20（3 环 -30）；2 环起额外感知豁免失败 2/3/5 层迷离；5 环感知失败 +3 层破防；6 环可选生成 4m 范围 5 层薄雾场地 5 回合（每短休一次）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "生成薄雾场地",
        "label": "6 环：以目标点为中心 4m 生成 5 层薄雾场地 5 回合（每短休一次）",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"妖精\", upcastBonus: false })\n  if (r.hit && !save(t, \"智力\").ok) levelMod(t, \"特攻\", ring >= 3 ? -30 : -20)\n  if (ring >= 2) {\n    if (!save(t, \"感知\").ok) {\n      status(t, \"迷离\", ring >= 6 ? 5 : ring >= 4 ? 3 : 2)\n      if (ring >= 5) status(t, \"破防\", 3)\n    }\n  }\n}\nif (ring >= 6 && 生成薄雾场地) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"薄雾场地\", radius: 4, center: centerPt, rounds: 5, maxPerOwner: 1 })\n  env.set(\"薄雾场地\", 5)\n  remind(\"薄雾场地（5 层）\", \"持续 5 回合；驱散/免疫畏缩震慑仅友方，增伤/效应强度仅非友方。\", { turns: 5, unit: \"round\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zeng-qiang-quan",
    "name": "增强拳",
    "description": "1 环（每短休 1 次，1 攻击动作，触及）：发动一次徒手近战普通攻击，造成 85 威力格斗物理钝击（性相随拳头）；招式结束后自身物攻 +25。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, 85, { type: \"格斗\", aspect: \"钝击\", upcastBonus: false })\n}\nlevelMod(caster, \"物攻\", 25)\nhint(\"增强拳：发动一次徒手近战普通攻击（伤害性相可随拳头变化）；招式结束后自身物攻 +25。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhan-hou",
    "name": "战吼",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次）1 动作：6m 内敌方感知豁免失败物攻/特攻 -25（4 环 -35）；驱散范围内我方瞌睡/困惑/畏缩/恍惚/迷离各 5 层（3 环 10 层，并可选择改为驱散对应严重状态）；6 环直接驱散上述心智类状态并给友方物攻/特攻 +25。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "2": 2,
        "5": 3
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "严重驱散",
        "label": "3 环：改为驱散对应严重状态（睡眠/混乱/震慑/恐慌/魅惑，各 10 层）",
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
        "code": "const down = ring >= 4 ? -35 : -25\nconst layers = ring >= 3 ? 10 : 5\nconst mental = [\"瞌睡\", \"困惑\", \"畏缩\", \"恍惚\", \"迷离\"]\nconst severe = [\"睡眠\", \"混乱\", \"震慑\", \"恐慌\", \"魅惑\"]\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) {\n    if (ring >= 6) {\n      for (const s of mental) removeStatus(t, s)\n      for (const s of severe) removeStatus(t, s)\n      levelMod(t, \"物攻\", 25)\n      levelMod(t, \"特攻\", 25)\n    } else {\n      for (const s of mental) removeStatus(t, s, layers)\n      if (ring >= 3 && 严重驱散) {\n        for (const s of severe) removeStatus(t, s, 10)\n        hint(t.name + \"：已驱散严重状态（睡眠/混乱/震慑/恐慌/魅惑）各 10 层（或转为对应累积状态 10 层，具体按 DM 裁定）。\")\n      }\n    }\n  } else {\n    if (!save(t, \"感知\").ok) {\n      levelMod(t, \"物攻\", down)\n      levelMod(t, \"特攻\", down)\n    }\n  }\n}\nhint(\"战吼：6m 内敌方目标与友方目标请一并选中；友方驱散 \" + (ring >= 6 ? \"上述五类累积+严重状态并物攻/特攻 +25\" : \"瞌睡/困惑/畏缩/恍惚/迷离各 \" + layers + \" 层\") + \"。剧情效果：下一次威吓检定具有优势（可自由选择是否触发，请手动记录）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zheng-qi-bao-zha",
    "name": "蒸汽爆炸",
    "description": "1 环 70→140 水特殊（12m 受威胁；2 环可选火属性）：体质豁免失败 2 层灼伤（5 环主目标 5 层、其他 3 层）；3 环主目标周围 1.5m 其他目标敏捷豁免失败受同效应（修正 -4，6 环 3m 修正 -2）；6 环伤害后附加灼伤前先令目标灼伤立即结算一次伤害（不扣层数）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "火属性",
        "label": "2 环：改为火属性伤害（属性一致也变为火）",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst elem = ring >= 2 && 火属性 ? \"火\" : \"水\"\nconst splashMod = ring >= 6 ? -2 : -4\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const isMain = i === 0\n  if (!isMain) {\n    if (ring < 3) continue\n    const sv = save(t, \"敏捷\")\n    if (!sv.ok) {\n      damage(t, p, { type: elem, noAttackRoll: true, modifier: splashMod, upcastBonus: false })\n      if (ring >= 6 && t.status(\"灼伤\") > 0) tickStatus(t, \"灼伤\")\n      if (!save(t, \"体质\").ok) status(t, \"灼伤\", ring >= 5 ? 3 : 2)\n    }\n    continue\n  }\n  const r = damage(t, p, { type: elem, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 6 && t.status(\"灼伤\") > 0) tickStatus(t, \"灼伤\")\n  if (!save(t, \"体质\").ok) status(t, \"灼伤\", ring >= 5 ? 5 : 2)\n}\nhint(\"蒸汽爆炸：主目标列表第一位，其余为 3 环起溅射目标（周围 \" + (ring >= 6 ? 3 : 1.5) + \"m，伤害修正 \" + splashMod + \"）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-ming-zhen-ci",
    "name": "致命针刺",
    "description": "1 环 65→130 虫物理穿刺（触及）：将目标 HP 降至 0 后获得物攻 +45（3 环 +55、5 环 +70，每短休 1 次）；4 环体质失败 5 层流血（上限 10）；6 环按目标流血每层暴击阈值 -1（最多 -5），≥6 层流血攻击优势。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 65, 85, 100, 115, 125, 130][ring] || 65\nfor (const t of targets) {\n  const bleed = t.status(\"流血\")\n  const opts = { type: \"虫\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 6 && bleed > 0) { opts.critThreshold = 20 - Math.min(5, bleed) }\n  if (ring >= 6 && bleed >= 6) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 4) {\n    if (!save(t, \"体质\").ok) {\n      const cur = t.status(\"流血\")\n      const add = cur >= 10 ? 0 : Math.min(10 - cur, 5)\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n  if (t.hp <= 0) {\n    const up = ring >= 5 ? 70 : ring >= 3 ? 55 : 45\n    levelMod(caster, \"物攻\", up)\n    hint(\"致命针刺：将目标 HP 降至 0 → 获得物攻 +\" + up + \"（每短休仅触发一次，请手动记录）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zuan-shi-feng-bao",
    "name": "钻石风暴",
    "description": "1 环 70→150（岩石物理，前方 6m 锥形，4 环 12m，1 动作）：敏捷豁免失败受伤、成功修正 -2；力量检定（DC 12+环位，每短休 1 次，4 环 2 次，失败不耗）成功自身物防 +35（5 环友方也 +20）；2 环可选穿刺性相与不伤友方；3 环给予自身与范围内友方同威力护盾（岩石，魅力，修正 -4）；6 环钝击失败昏迷 1 回合，穿刺失败 5 层流血（上限 10）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "岩石",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "性相",
        "label": "2 环起可选穿刺性相（6 环可逐个目标自行选择，请分次结算）",
        "type": "string",
        "default": "钝击"
      },
      {
        "key": "不伤友方",
        "label": "2 环起：不对范围内友方目标产生任何影响",
        "type": "bool",
        "default": false
      },
      {
        "key": "力量检定",
        "label": "使用后是否进行 DC 12+环位 的力量检定（成功自身物防 +35；每短休 1 次、4 环 2 次，失败不耗）",
        "type": "bool",
        "default": true
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "cone",
      "range": 6,
      "angle": 90,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 115, 125, 140, 150][ring] || 70\nconst pierce = ring >= 2 && 性相 === \"穿刺\"\nconst asp = pierce ? \"穿刺\" : \"钝击\"\nconst range = ring >= 4 ? 12 : 6\nhint(\"钻石风暴：前方 \" + range + \"m 锥形范围内所有目标；\" + (pierce ? \"穿刺性相\" : \"钝击性相\") + \"。\")\nfor (const t of targets) {\n  const friendly = t.code === caster.code || isAlly(caster, t)\n  if (ring >= 2 && 不伤友方 && friendly && t.code !== caster.code) continue\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"岩石\", aspect: asp, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok && ring >= 6 && r.hit) {\n    if (pierce) status(t, \"流血\", 5)\n    else if (!t.hasStatus(\"昏迷\")) status(t, \"昏迷\", 1)\n  }\n}\nif (ring >= 3) {\n  for (const t of targets) {\n    if (t.code === caster.code || isAlly(caster, t)) shield(t, p, { power: true, type: \"岩石\", mod: \"魅力\", modifier: -4 })\n  }\n  hint(\"钻石风暴 \" + ring + \" 环：自身与范围内友方获得 \" + p + \" 威力护盾（岩石，魅力，修正 -4）。\")\n}\nif (力量检定) {\n  const ck = check(caster, \"力量\", { dc: 12 + ring })\n  if (ck.ok) {\n    levelMod(caster, \"物防\", 35)\n    if (ring >= 5) {\n      for (const t of targets) {\n        if (t.code !== caster.code && isAlly(caster, t)) levelMod(t, \"物防\", 20)\n      }\n    }\n    hint(\"钻石风暴：力量检定成功（\" + ck.total + \"）→ 自身物防 +35\" + (ring >= 5 ? \"，范围内友方物防 +20\" : \"\") + \"（每短休至多触发 \" + (ring >= 4 ? \"2\" : \"1\") + \" 次，失败不消耗）。\")\n  } else {\n    hint(\"钻石风暴：力量检定失败（\" + ck.total + \" / DC \" + (12 + ring) + \"），不获得物防提升且不消耗次数。\")\n  }\n}"
      }
    ]
  }
]
