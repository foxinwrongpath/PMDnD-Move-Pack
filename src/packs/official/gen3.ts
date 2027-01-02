/**
 * PMDnD 官方招式包 · 第三世代（98 式）
 * 由 v2.0.0 batch-00~45 及原分类文件按《招式手册》章节归档整理。
 */
import type { MoveProgram } from '../../ir'

export const GEN3_MOVES: MoveProgram[] = [
  {
    "schema": 2,
    "id": "official.an-ying-quan",
    "name": "暗影拳",
    "description": "1 环 100→175 幽灵物理钝击（触及；2 环 3m）：原始掷骰至少 5，视为徒手近战攻击；3 环可用攻击动作；4 环目标受他人威胁时命中减值无效；5 环处于幽暗场地或光照不足 ≥5 时攻击范围扩大到该区域；6 环目标在施法范围但不在触及时，可附赠动作 + 等量移动力传送至其周围并攻击，并对路径上 1m 宽内其他敌人造成一次相同效果（修正 -4）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "幽灵",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "被他人威胁",
        "label": "4 环：目标拥有除你之外的其他目标附加的受威胁状态（命中减值无效）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环位移",
        "label": "6 环：消耗 1 附赠动作与等量移动力传送至目标周围（路径其他敌人伤害修正 -4）",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nconst teleport = ring >= 6 && 六环位移\nif (teleport) resource(caster, \"bonusAction\", -1)\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const opts = { type: \"幽灵\", aspect: \"钝击\", naturalFloor: 5, upcastBonus: false }\n  if (ring >= 4 && 被他人威胁) opts.ignoreMissPenalty = true\n  if (teleport && i > 0) opts.modifier = -4\n  damage(t, p, opts)\n}\nif (ring >= 3) hint(\"暗影拳：3 环起可使用 1 个攻击动作施放；2 环起施法距离 3m；本招式视为徒手近战攻击。\")\nif (ring >= 5) hint(\"暗影拳（5 环）：若你处于幽暗场地或光照不足 ≥5 层区域，攻击范围扩大到整个区域（请手动确认范围）。\")\nif (teleport) hint(\"暗影拳（6 环）：消耗 1 附赠动作与等量移动力，直线传送至目标周围未被占据处（无视障碍、不触发借机攻击），并对路径 1m 宽内其他敌方生物造成一次相同效果（伤害修正 -4，已按列表其余目标结算）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bang-zhu",
    "name": "帮助",
    "description": "1 环（每短休 1 次，3 环 2 次，3m，5 环 6m，专注至多 1 分钟）：目标下一次攻击或技术检定获得 +1 优势并加施法关键属性调整值（至少 +0），触发后结束专注；2 环视为一次协助动作；4 环豁免也可发动；6 环可仅给优势且不计次数。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "3": 2
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "施法调整值",
        "label": "你的施法关键属性调整值（加值至少为 +0）",
        "type": "number",
        "default": 0
      },
      {
        "key": "仅优势",
        "label": "6 环：仅给予掷骰优势，不给予属性调整值加值（不计入每短休次数）",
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
        "code": "const mod = Math.max(0, Number(施法调整值) || 0)\nconst onlyAdv = ring >= 6 && 仅优势\nconcentrate(caster)\nhint(\"帮助：选择 3\" + (ring >= 5 ? \"（6m）\" : \"\") + \"m 内能互相看见或听见的一名队友并专注至多 1 分钟。其下一次攻击或技术检定\" + (ring >= 4 ? \"（或豁免检定）\" : \"\") + \"可获得 +1 优势\" + (onlyAdv ? \"（6 环仅优势模式，不计每短休次数）\" : \"并额外加 \" + mod + \"（施法关键属性调整值，至少 +0）\") + \"，触发后你结束专注；专注期间双方需持续可互相看见/听见且距离不超过施法距离，否则专注中断。多个帮助可叠加优势，但加值只取最高（6 环起可叠加）。\" + (ring >= 2 ? \"2 环：生效前视为对被帮助目标进行了一次协助动作\" + (ring >= 5 ? \"（该协助动作的相关检定与豁免具有优势）\" : \"\") + \"。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bo-wu-qiu",
    "name": "薄雾球",
    "description": "3 环 110→140 超能力特殊（12m 受威胁）：感知豁免失败特攻 -20；4 环额外移动力 -2m 持续 1 分钟；5 环目标感知豁免劣势；6 环失败另 +3 层破防与「羽雾」2 回合（不能被队友选为招式目标）。",
    "meta": {
      "ring": 3,
      "power": 110,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "薄雾球·迟滞",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -2
      },
      {
        "name": "羽雾",
        "accumulate": false,
        "stack": 2,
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
        "code": "const p = [0, 0, 0, 110, 120, 130, 140][ring] || 110\nfor (const t of targets) {\n  const sv = save(t, \"感知\", { dis: ring >= 5 ? 1 : 0 })\n  const mod = sv.ok ? 0 : 0\n  const r = damage(t, p, { type: \"超能力\", upcastBonus: false })\n  if (r.hit && !sv.ok) {\n    levelMod(t, \"特攻\", -20)\n    if (ring >= 4) status(t, \"薄雾球·迟滞\", 10)\n    if (ring >= 6) {\n      status(t, \"破防\", 3)\n      status(t, \"羽雾\", 2)\n    }\n  }\n}\nif (ring >= 6) hint(\"薄雾球（6 环）：羽雾期间目标不能被其队友指定为招式目标（区域招式不受影响）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bao-zha-lie-yan",
    "name": "爆炸烈焰",
    "description": "5 环 200（6 环 215）火特殊（12m 指定点半径 4m）：敏捷豁免失败受伤、成功 -2；范围获得 5 层气温上升 5 回合（不叠加）；自身失能 2 回合（不可驱散）；6 环失败 +5 层灼伤；气温上升区域开始回合/首次进入获得 2 层炎热并补至基准。",
    "meta": {
      "ring": 5,
      "power": 200,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 150
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 6 ? 215 : 200\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"火\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (ring >= 6 && !sv.ok) status(t, \"灼伤\", 5)\n}\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"爆炸烈焰·气温上升\", radius: 4, center: centerPt, rounds: 5, maxPerOwner: 1 })\nstatus(caster, \"失能\", 2)\nhint(\"爆炸烈焰：半径 4m 范围内获得 5 层气温上升（5 回合，重叠不叠加）；你陷入 2 回合无法驱散的失能。\" + (ring >= 6 ? \"6 环：区域开始回合/首次进入获得 2 层炎热，且炎热低于基准值时立即补至基准（请手动结算）。\" : \"\"))"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (zone.inZone(target, \"爆炸烈焰·气温上升\")) {\n  status(target, \"炎热\", 2)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-qiu",
    "name": "冰球",
    "description": "0 环戏法（1 动作 + 1 附赠动作）：进入「冰球」状态至多 10 回合（可随时无消耗结束），期间无法使用其他招式/投掷/道具（可跳跃），移动不招致借机攻击；你的回合内首次进入触及范围或回合外每回合首次进入的目标受 60 威力冰物理钝击，每保持 1 回合伤害修正 +1；变圆状态再 +1 且优势；无法主动移动时中断。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "冰",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [
      {
        "key": "冰球回合数",
        "label": "冰球已保持的回合数",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "冰球",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "noOpportunity": true
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "status(caster, \"冰球\", 10)\nresource(caster, \"bonusAction\", -1)\nvars.冰球回合数 = 0\nhint(\"冰球：消耗 1 动作 + 1 附赠动作进入「冰球」状态（最多 10 回合，可在自己回合不消耗资源结束）；期间无法使用其他大部分招式/法术与投掷、使用道具，但可跳跃，移动不招致借机攻击。你的回合内首次进入你触及范围、或回合外每回合首次进入的目标受 60 威力冰物理钝击（每保持 1 回合伤害修正 +1；变圆时再 +1 且攻击具有优势）。若陷入束缚/倒地/移动力 0/被擒抱等无法主动移动，请手动移除「冰球」状态。\")"
      },
      {
        "on": "onTurnStart",
        "code": "if (caster.hasStatus(\"冰球\")) addVar(caster, \"冰球回合数\", 1)"
      },
      {
        "on": "onEnterReach",
        "code": "if (caster.hasStatus(\"冰球\") && target.code !== caster.code) {\n  const held = Math.min(10, Number(vars.冰球回合数) || 0)\n  const isBall = caster.hasStatus(\"变圆\")\n  const mod = held + (isBall ? 1 : 0)\n  const opts = { type: \"冰\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n  if (isBall) opts.adv = 1\n  damage(target, 60, opts)\n  hint(\"冰球：\" + target.name + \" 进入触及范围，受到 60 威力冰物理钝击（修正 +\" + mod + (isBall ? \"，含变圆 +1 与优势\" : \"\") + \"）。\")\n}"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"冰球\") {\n  vars.冰球回合数 = 0\n  hint(\"冰球状态结束。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-zhui",
    "name": "冰锥",
    "description": "1 环（6m 受威胁）：生成 1+1d4（4 环 2+1d4）枚冰锥各 25→50 冰物理穿刺（每升一环 +5）；2 环可专注储存至多 5（4 环 6、6 环 8）枚，受击前消耗 1 枚回避 +2（6 环 +5）；3 环攻击后敏捷豁免失败每命中 1 层流血（上限 10）；5 环体质豁免失败每命中 1 层寒冷。",
    "meta": {
      "ring": 1,
      "power": 25,
      "elemType": "冰",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "储存数量",
        "label": "2 环：不立即射出的冰锥储存数量（最多 5，4 环 6、6 环 8）",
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
        "code": "const p = 25 + 5 * (ring - 1)\nconst total = (ring >= 4 ? 2 : 1) + randInt(1, 4)\nconst storeMax = ring >= 6 ? 8 : ring >= 4 ? 6 : 5\nconst store = ring >= 2 ? Math.max(0, Math.min(storeMax, total, Number(储存数量) || 0)) : 0\nconst fire = total - store\nfor (const t of targets) {\n  let hits = 0\n  for (let i = 0; i < fire; i++) {\n    const r = damage(t, p, { type: \"冰\", aspect: \"穿刺\", upcastBonus: false })\n    if (r.hit) hits++\n  }\n  if (ring >= 3 && hits > 0 && !save(t, \"敏捷\").ok) status(t, \"流血\", Math.min(10, hits))\n  if (ring >= 5 && hits > 0 && !save(t, \"体质\").ok) status(t, \"寒冷\", hits)\n}\nhint(\"冰锥：生成 \" + total + \" 枚，射出 \" + fire + \" 枚\" + (store > 0 ? \"，储存 \" + store + \" 枚（专注维持，最多 \" + storeMax + \" 枚；受击前消耗 1 枚使该次攻击回避 +\" + (ring >= 6 ? 5 : 2) + \"；可用 1 附赠动作射出任意数量，一回合最多 5 枚；中断专注全部消失）\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.cao-di",
    "name": "草笛",
    "description": "1 环 1 动作：自身周围 3m（3 环 4m、5 环 6m）能听见的目标感知豁免（优势）失败睡眠 1 分钟（4 环 1 小时、6 环至下次长休），成功 5 层瞌睡；睡眠者每回合开始可再感知豁免（无优势）；2 环可选友方自动成功，并可进行 DC=12+环位 施法属性检定成功使初始豁免 -1 劣势；4/6 环检定成功可驱散友方心智状态。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "草",
      "costPP": 30
    },
    "params": [
      {
        "key": "检定成功",
        "label": "施法属性检定（DC 12+环位）成功：目标初始豁免 -1 劣势，4/6 环可驱散友方状态",
        "type": "bool",
        "default": false
      },
      {
        "key": "友方自动成功",
        "label": "2 环：范围内友方自动通过感知豁免",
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
      "side": "any",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const rad = ring >= 5 ? 6 : ring >= 3 ? 4 : 3\nconst dis = 检定成功 ? 1 : 0\nfor (const t of targets) {\n  if (ring >= 2 && 友方自动成功 && isAlly(caster, t)) continue\n  const adv = ring >= 6 ? 0 : 1\n  if (!save(t, \"感知\", { adv: adv, dis: dis }).ok) status(t, \"睡眠\", 10)\n  else status(t, \"瞌睡\", 5)\n}\nif (ring >= 4 && 检定成功) hint(\"草笛（4 环）：范围内友方可选择驱散困惑/瞌睡/畏缩/恍惚/迷离最多共 10 层。\")\nif (ring >= 6 && 检定成功) hint(\"草笛（6 环）：友方还可选择驱散魅惑/恐慌/震慑/混乱之一。\")\nhint(\"草笛：自身周围 \" + rad + \"m 内所有能听见的目标（请选中）；睡眠者每回合开始可再感知豁免醒来（无优势）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chao-nao",
    "name": "吵闹",
    "description": "3 环 115→150 力场特殊（自身周围 3m）：感知豁免失败受伤、成功修正 -2，随后自身进入「吵闹」3 回合（无法移动、不能使用其他招式/普通攻击/道具/专注，可 1 动作不耗 PP 再次施放；周围 3m 内生物无法睡眠/瞌睡且移除已有瞌睡睡眠）；4 环起范围内无法进入专注且专注目标开始回合或首次进入时感知豁免失败被打断；5 环最后一回合可附赠动作使动作吵闹 +1 并令全体额外体质豁免失败震慑 1 回合与耳聋 3 回合；6 环可选不伤队友。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "不伤队友",
        "label": "6 环：本招式不再对队友造成影响",
        "type": "bool",
        "default": false
      },
      {
        "key": "最后一回合",
        "label": "5 环：吵闹状态剩余最后一回合时以动作施放（修正 +1 并追加体质豁免）",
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
        "name": "吵闹",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "cannotMove": true
      }
    ],
    "aim": {
      "shape": "circle",
      "range": 3,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nconst last = ring >= 5 && 最后一回合\nconst mod = last ? 1 : 0\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 6 && 不伤队友 && isAlly(caster, t)) continue\n  const sv = save(t, \"感知\")\n  damage(t, p, { type: \"力场\", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (last && !save(t, \"体质\").ok) {\n    status(t, \"震慑\", 1)\n    status(t, \"耳聋\", 3)\n  }\n}\nif (!caster.hasStatus(\"吵闹\")) status(caster, \"吵闹\", 3)\nfor (const c of allCreatures()) {\n  if (distance(caster, c) <= 3) {\n    if (c.hasStatus(\"瞌睡\")) removeStatus(c, \"瞌睡\")\n    if (c.hasStatus(\"睡眠\")) removeStatus(c, \"睡眠\")\n  }\n}\nhint(\"吵闹：自身周围 3m 内生物无法进入睡眠/主动睡眠，也不会获得瞌睡（已有瞌睡被移除，睡眠立即苏醒）。\" + (ring >= 4 ? \"4 环：范围内目标无法进入对招式/法术的专注；专注目标在范围内开始回合或每回合首次进入时需感知豁免（失败打断专注）。\" : \"\") + \"吵闹状态期间：你无法移动、无法普通攻击/使用道具/施放其他招式或维持专注，可用 1 动作再次施放本招式（不耗 PP，不延长状态）；6 环：队友亦免疫睡眠/瞌睡，范围内友方不受以言语成分为载体的法术影响。\")\nif (last) hint(\"5 环最后一回合：以动作施放的吵闹伤害修正 +1，且所有目标需额外体质豁免，失败获得 1 回合震慑与 3 回合耳聋。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chong-dian",
    "name": "充电",
    "description": "1 环（1 动作，自身，专注至多 1 分钟）：专注期间当你使用不需要专注的电属性招式时，该招式伤害修正 +1 且攻击获得优势，随后终止对本招式的专注。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "电",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "充电",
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
        "code": "concentrate(caster)\nstatus(caster, \"充电\", 10)\nhint(\"充电：专注至多 1 分钟。专注期间你使用不需要专注的电属性招式时，该招式伤害修正 +1 且攻击获得优势，随后终止对本招式的专注（请手动结束专注）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && caster.hasStatus(\"充电\")) removeStatus(caster, \"充电\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chui-peng",
    "name": "吹捧",
    "description": "2 环（12m）：智力豁免失败（可自愿失败）陷入混乱 2 回合（4 环 3 回合、6 环可选 1–5 回合），期间其攻击伤害修正 +1（4 环可选 +2）；6 环自愿失败时混乱结束后伤害加成额外持续 1 回合。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "恶",
      "costPP": 60
    },
    "params": [
      {
        "key": "混乱回合数",
        "label": "6 环：混乱持续回合数（1–5）",
        "type": "number",
        "default": 0
      },
      {
        "key": "伤害加成",
        "label": "4 环：期间攻击伤害修正「1」或「2」",
        "type": "number",
        "default": 1
      },
      {
        "key": "自愿失败",
        "label": "6 环：目标自愿使豁免失败（混乱结束后伤害加成额外持续 1 回合）",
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
        "code": "let turns = ring >= 4 ? 3 : 2\nif (ring >= 6 && Number(混乱回合数) >= 1) turns = Math.min(5, Number(混乱回合数))\nconst bonus = ring >= 4 && Number(伤害加成) >= 2 ? 2 : 1\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"智力\").ok) {\n    status(t, \"混乱\", turns)\n    hint(t.name + \"：混乱 \" + turns + \" 回合，期间其攻击伤害修正 +\" + bonus + (ring >= 6 && 自愿失败 ? \"；混乱结束后该伤害加成额外持续 1 回合。\" : \"。\"))\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tan-tiao",
    "name": "弹跳",
    "description": "2 环（1 动作 + 至少 3m 移动力 + 每环位 15 PP，自身，2 回合）：跳入高空（至少 3m，可消耗更多移动力更高），高空移动消耗 0.5 倍；获得「弹跳：冲坠攻击」；最多至下下回合开始；可随时落下；3 环可跳更高并按高空抛物造成额外伤害；5 环移动不招致借机。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "飞行",
      "costPP": 30
    },
    "params": [
      {
        "key": "高空高度",
        "label": "跳入高空的高度（米，至少 3m）",
        "type": "number",
        "default": 3
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "弹跳·高空",
        "accumulate": false,
        "stack": 2,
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
        "code": "const h = Math.max(3, Number(高空高度) || 3)\nstatus(caster, \"弹跳·高空\", 2)\nhint(\"弹跳：1 动作 + 至少 3m 移动力（+ 每环位 15 PP）跳入高空（当前约 \" + h + \"m，可额外消耗移动力更高）；高空移动消耗为 0.5 倍、可无视大部分障碍物移动，并获得招式「弹跳：冲坠攻击」；可随时不耗动作落回地面；状态至多持续至你的下下回合开始（届时强行降落，落点被占则随机最近空位）。在敌人触及内起飞会引发其借机攻击（反应）。\" + (ring >= 3 ? \"3 环：可跳更高并按高空抛物规则造成额外伤害；使用冲坠攻击时可消耗未使用移动力减免自身坠落高度。\" : \"\") + (ring >= 5 ? \"5 环：本次移动不会招致借机攻击。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tan-tiao-chong-zhui-gong-ji",
    "name": "弹跳：冲坠攻击",
    "description": "2 环 170→260 飞行物理钝击（1 动作 + 每环位 15 PP）：从高空冲坠，消耗水平距离等量移动力；体质豁免失败 +2 层麻痹；3 环高度 >3m 时按高空抛物对目标与自己造成高坠伤害；4 环敏捷豁免失败倒地；6 环落地对坠落点直径=高度圆形范围其他目标造成力场物理（飞行，力量）伤害（威力 = 本招式/2 + 坠落威力，至少计 4m）。",
    "meta": {
      "ring": 2,
      "power": 170,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "高度",
        "label": "冲坠时所在高空高度（米）",
        "type": "number",
        "default": 3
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
        "code": "const p = [0, 0, 170, 200, 225, 245, 260][ring] || 170\nconst h = Math.max(3, Number(高度) || 3)\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"飞行\", aspect: \"钝击\", upcastBonus: false })\n  if (!save(t, \"体质\").ok) status(t, \"麻痹\", 2)\n  if (ring >= 4 && !save(t, \"敏捷\").ok) status(t, \"倒地\", 1)\n}\nif (ring >= 3 && h > 3) hint(\"3 环：高度 \" + h + \"m（>3m）→ 按高空抛物规则对目标与你自身造成高坠伤害（可消耗未使用移动力减免自身坠落高度，降至 ≤3m 则不受坠落伤害）。\")\nif (ring >= 6) hint(\"6 环：落地时对坠落点直径 \" + h + \"m 圆形范围内除自身与目标外所有目标造成力场物理伤害（飞行，力量），威力 = \" + Math.floor(p / 2) + \"（本招式/2）+ 高度 \" + Math.max(4, h) + \"m 的坠落威力（至少计 4m，请手动按坠落规则结算）。\")\nhint(\"弹跳：冲坠攻击：消耗水平距离等量移动力；降落至目标身旁一处你选择的未被占据位置；根据发动位置享受高地规则攻击掷骰与效应强度加值（受重力加速度系数影响）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dang-lu",
    "name": "挡路",
    "description": "2 环 1 附赠动作，持续 1 回合（至下回合开始）：张开双手维持姿势（S 成分，期间无法使用其他招式/法术/种族职业动作，不可跳跃/协助/投掷，移动消耗 +2 倍），触及内敌方回合开始须与你的力量进行力量或敏捷对抗，失败无法离开触及、无法跳跃/主动移动类招式、无法以触及外为目标。4 环可改用 1 动作施放且不耗 PP、目标对抗劣势；6 环获得 130 威力一般体质护盾 1 回合，护盾未破时来自触及内的伤害修正 -1。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "costPP": 60
    },
    "params": [
      {
        "key": "动作施放",
        "label": "4 环：消耗 1 个动作施放（不耗 PP，目标对抗劣势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环护盾",
        "label": "6 环：获得 130 威力一般体质护盾（持续 1 回合）",
        "type": "bool",
        "default": true
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "挡路",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "status(caster, \"挡路\", 1)\nif (ring >= 6 && 六环护盾) shield(caster, 130, { power: true, type: \"一般\", mod: \"体质\" })\nif (ring >= 4 && 动作施放) hint(\"挡路（4 环）：已按 1 个动作施放，本次不消耗 PP；目标对抗检定具有劣势。\")\nhint(\"挡路：持续至你的下回合开始；触及内敌方在其回合开始进行力量或敏捷对抗（对抗你的力量，目标自选），失败无法主动离开触及范围、无法跳跃/主动移动招式、无法以触及外为目标。你必须维持姿势：无法使用其他招式/法术/种族职业动作、无法跳跃/协助/投掷，移动力消耗 +2 倍；可在自己回合不耗 PP 放下双手。\" + (ring >= 6 ? \"6 环护盾未击破时，来自触及内的伤害修正 -1。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-ji-bo",
    "name": "电击波",
    "description": "1 环 60→110 电特殊（自身周围 3m，4 环 4m，原始掷骰至少 5）：2 环伤害前敏捷豁免失败则命中减值无效；3 环命中后体质失败施加「电磁标记」（弹道/光束无视阻挡与掩护、命中减值无效；受到一次完整攻击后消失；6 环不消失）；5 环可不伤友方；6 环目标敏捷豁免劣势。",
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
        "label": "5 环：对友方生物完全不造成影响",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "电磁标记",
        "accumulate": false,
        "stack": 2,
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
    "aim": {
      "shape": "circle",
      "range": 3,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 60, 70, 80, 90, 100, 110][ring] || 60\nfor (const t of targets) {\n  if (ring >= 5 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue\n  let ignore = false\n  let failDex = false\n  if (ring >= 2) {\n    const svDex = save(t, \"敏捷\", { dis: ring >= 6 ? 1 : 0 })\n    if (!svDex.ok) { failDex = true; ignore = true }\n  }\n  const opts = { type: \"电\", naturalFloor: 5, upcastBonus: false }\n  if (ignore) opts.ignoreMissPenalty = true\n  const r = damage(t, p, opts)\n  if (r.hit && ring >= 3) {\n    if (!save(t, \"体质\", { dis: failDex ? 1 : 0 }).ok) status(t, \"电磁标记\", 2)\n  }\n}\nhint(\"电击波：自身周围 \" + (ring >= 4 ? 4 : 3) + \"m 内所有目标（请选中）；原始掷骰至少 5。\" + (ring >= 3 ? \"3 环目标被电磁标记：相关弹道/光束攻击可无视阻挡与掩护且命中减值无效，受到一次完整攻击后消失（6 环不消失）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-wei",
    "name": "毒尾",
    "description": "1 环 65→130 毒物理钝击（触及，攻击优势）：体质豁免失败 2 层中毒；2 环目标主动移动每 1m 令中毒/剧毒立即结算一次（修正 -6，持续至下下回合；5 环 -4）；3 环暴击时体质豁免自动失败且改为 4 层中毒；4 环暴击时先结算一次中毒；6 环对中毒目标额外 +1 优势，且被动移动也触发中毒伤害。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "毒",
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
        "code": "const p = [0, 65, 85, 100, 115, 125, 130][ring] || 65\nfor (const t of targets) {\n  const advN = 1 + (ring >= 6 && t.status(\"中毒\") > 0 ? 1 : 0)\n  const r = damage(t, p, { type: \"毒\", aspect: \"钝击\", adv: advN, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 4 && r.crit && t.status(\"中毒\") > 0) tickStatus(t, \"中毒\")\n  if (r.crit && ring >= 3) {\n    status(t, \"中毒\", 4)\n  } else if (!save(t, \"体质\").ok) {\n    status(t, \"中毒\", 2)\n  }\n}\nif (ring >= 2) hint(\"毒尾：目标每主动移动 1m 令其中毒/剧毒立即结算一次（伤害修正 \" + (ring >= 5 ? \"-4\" : \"-6\") + \"，不扣层数），持续至其下下回合开始；6 环被动移动也触发（请手动结算）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fang-xiang-zhi-liao",
    "name": "芳香治疗",
    "description": "3 环 专注至多 1 分钟：以自身为中心半径 3m（6 环 6m）芳香场地随你移动；进入/开始回合的生物可自行驱散负面累积状态最多共 10 层（每升 1 环 +1 层；4 环可将严重持续状态转为 10 层累积；5 环高等复原范围）。",
    "meta": {
      "ring": 3,
      "power": 130,
      "elemType": "草",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const rad = ring >= 6 ? 6 : 3\nconst layers = 10 + Math.max(0, ring - 3)\nconcentrate(caster)\nzone.create({ name: \"芳香治疗\", radius: rad, center: caster, rounds: 10, maxPerOwner: 1 })\nhint(\"芳香治疗：以你为中心半径 \" + rad + \"m 香气场地（跟随移动，持续至多 1 分钟）；进入或开始回合的生物可驱散自身\" + (ring >= 5 ? \"高等复原\" : \"次级复原\") + \"范围内负面累积状态最多共 \" + layers + \" 层（先于状态结算）。\" + (ring >= 4 ? \"4 环：可将严重持续状态转为 10 层对应累积状态。\" : \"\") + (ring >= 6 ? \"6 环：专注豁免优势。\" : \"\"))"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  zone.remove(\"芳香治疗\", { caster: caster.code })\n  hint(\"芳香治疗专注结束：香气消散。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.feng-yin",
    "name": "封印",
    "description": "1 环（12m，专注至多 1 分钟）：魅力豁免失败进入「封印」（不能使用种族招式，每回合开始可再豁免）；3 环可同时封印至多 2 个目标且无法专注并中断原有专注；5 环至多 3 个目标且其攻击你时劣势、你因此专注豁免具有优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "超能力",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "封印",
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
        "code": "const maxT = ring >= 5 ? 3 : ring >= 3 ? 2 : 1\nconcentrate(caster)\nhint(\"封印：最多同时指定 \" + maxT + \" 个目标（请只选中至多 \" + maxT + \" 个）。被封印期间不能使用任何种族招式（可使用职业法术）。\" + (ring >= 3 ? \"3 环起被封印期间无法进行任何专注，原有专注直接中断。\" : \"\") + (ring >= 5 ? \"5 环：被封印目标攻击你时具有劣势，你对由此导致的专注豁免具有优势。\" : \"\"))\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"魅力\").ok) {\n    status(t, \"封印\", 10)\n    if (ring >= 3 && t.concentrating) endConcentrate(t)\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  for (const c of allCreatures()) {\n    if (c.hasStatus(\"封印\")) removeStatus(c, \"封印\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.feng-kuang-zhi-wu",
    "name": "疯狂植物",
    "description": "5 环 200（6 环 215）草特殊钝击（12m 指定点半径 4m）：敏捷豁免失败受伤、成功 -2；区域困难地形，每移动 1m 受 50 草特殊穿刺状态伤害 1 分钟；自身失能 2 回合（不可驱散）；6 环失败束缚至区域解除，且你的回合开始时植物抽打区域内所有目标（85 威力草物理钝击用特攻，敏捷失败束缚）。",
    "meta": {
      "ring": 5,
      "power": 200,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 150
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 6 ? 215 : 200\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"草\", aspect: \"钝击\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (ring >= 6 && !sv.ok) status(t, \"束缚\", 10)\n}\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"疯狂植物\", radius: 4, center: centerPt, rounds: 10, maxPerOwner: 1 })\nstatus(caster, \"失能\", 2)\nhint(\"疯狂植物：半径 4m 困难地形 1 分钟；区域内每主动/被动移动 1m 受 50 威力草特殊穿刺状态伤害（请手动结算）；你陷入 2 回合无法驱散的失能。\" + (ring >= 6 ? \"6 环：失败目标束缚至区域解除，每回合可力量豁免解除；你的回合开始时植物抽打区域内所有目标（85 威力草特殊钝击用特攻，敏捷失败则束缚）。\" : \"\"))"
      },
      {
        "on": "onTurnStart",
        "code": "if (ring >= 6) {\n  for (const c of zone.creaturesIn(\"疯狂植物\")) {\n    if (c.code === caster.code) continue\n    const sv = save(c, \"敏捷\")\n    damage(c, 85, { type: \"草\", aspect: \"钝击\", attack: \"特攻\", noAttackRoll: true, upcastBonus: false })\n    if (!sv.ok) status(c, \"束缚\", 10)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fu-te-gong-ji",
    "name": "伏特攻击",
    "description": "1 环 80→165 电物理钝击（3m）：突进至目标身旁（不耗移动力、不招致借机）并命中后自身受同威力无属性物理钝击（修正 -4）；体质豁免失败 +2 层麻痹（5 环 3 层且豁免劣势）；2 环可消耗 3m 移动力延长施法距离且不受受威胁影响；3 环可额外指定 2 个目标（6 环 4 个，额外目标修正 -6/-8，主目标每多攻 1 个 -1）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "电",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "延长移动力",
        "label": "2 环：消耗至多 3m 移动力等量增加施法距离",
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
        "code": "const p = [0, 80, 105, 130, 145, 155, 165][ring] || 80\nconst main = targets[0]\nconst extras = ring >= 3 ? targets.slice(1, ring >= 6 ? 5 : 3) : []\nconst extraMod = ring >= 6 ? -8 : -6\nfor (const o of extras) {\n  damage(o, p, { type: \"电\", aspect: \"钝击\", modifier: extraMod, upcastBonus: false })\n}\nif (main) {\n  const opts = { type: \"电\", aspect: \"钝击\", modifier: -1 * extras.length, upcastBonus: false }\n  if (ring >= 2) opts.ignoreMissPenalty = true\n  const r = damage(main, p, opts)\n  if (r.hit) {\n    damage(caster, p, { type: \"无属性\", aspect: \"钝击\", noAttackRoll: true, modifier: -4, upcastBonus: false })\n    const svOpts = {}\n    if (ring >= 5) svOpts.dis = 1\n    if (!save(main, \"体质\", svOpts).ok) status(main, \"麻痹\", ring >= 5 ? 3 : 2)\n  }\n}\nconst extraDist = ring >= 2 ? Math.max(0, Math.min(3, Number(延长移动力) || 0)) : 0\nif (extraDist > 0) resource(caster, \"mov\", -extraDist)\nhint(\"伏特攻击：突进至目标身旁（不消耗移动力、不招致周围敌人借机攻击）；\" + (extraDist > 0 ? \"已消耗 \" + extraDist + \"m 移动力延长施法距离；\" : \"\") + (ring >= 2 ? \"2 环起攻击不受受威胁影响；\" : \"\") + (extras.length > 0 ? \"额外目标伤害修正 \" + extraMod + \" 且不触发自伤，主目标修正 \" + (-1 * extras.length) + \"；\" : \"\") + (ring >= 4 ? \"4 环起冲刺总距离超过 6m 时可额外消耗至多 12m 移动力延长冲刺（不延长施法距离）；\" : \"\") + (ring >= 6 ? \"6 环：突进路径宽（体型宽度）范围内所有未被指定的生物也受本招式效果（修正 -8，不触发自伤、不附加麻痹）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.guo-re",
    "name": "过热",
    "description": "4 环 190→215（火特殊，自身周围 5m 所有其他目标，1 动作）：敏捷豁免失败受伤并 5 层炎热，成功修正 -2 且 3 层炎热；4 环后自身特攻 -60（可叠加）；5 环友方自动通过且失败 5 层灼伤 / 成功 3 层；6 环残留 5 回合过热区域（炎热基准 +5，区域内你特攻每回合向基准变化 10）。",
    "meta": {
      "ring": 4,
      "power": 190,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 120
    },
    "params": [
      {
        "key": "友方自动成功",
        "label": "5 环：友方目标自动通过本招式敏捷豁免",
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
      "range": 5,
      "side": "any",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 0, 190, 200, 215][ring] || 190\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  let ok = save(t, \"敏捷\").ok\n  if (ring >= 5 && 友方自动成功 && isAlly(caster, t)) ok = true\n  damage(t, p, { type: \"火\", modifier: ok ? -2 : 0, ignoreMissPenalty: true, upcastBonus: false })\n  if (!ok) {\n    status(t, \"炎热\", 5)\n    if (ring >= 5) status(t, \"灼伤\", 5)\n  } else {\n    status(t, \"炎热\", 3)\n    if (ring >= 5) status(t, \"灼伤\", 3)\n  }\n}\nlevelMod(caster, \"特攻\", -60)\nhint(\"过热：你周围 5m 内除你外所有目标（请全部选中且不要包含自己）；使用后自身特攻 -60（可叠加）；不受受威胁影响。\")\nif (ring >= 6) {\n  const centerPt = { x: caster.x, y: caster.y }\n  zone.create({ name: \"过热区域\", radius: 5, center: centerPt, rounds: 5, maxPerOwner: 1 })\n  hint(\"6 环：残留「过热区域」5 回合（炎热基准值 +5，区域内你每回合开始特攻向基准变化 10；同一施术者最多同时 1 片，请手动结算）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ha-qian",
    "name": "哈欠",
    "description": "1 环附赠（触及）：仅当你处于瞌睡或睡眠状态时可用——降低自身瞌睡至多 10 层（可选），感知豁免失败的目标获得相同层数瞌睡（至少 5 层）；无法减少自身睡眠持续时间。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "costPP": 30
    },
    "params": [
      {
        "key": "降低层数",
        "label": "降低自身瞌睡状态层数（0–10）",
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
        "code": "if (!(caster.hasStatus(\"瞌睡\") || caster.hasStatus(\"睡眠\"))) hint(\"哈欠：仅当你处于瞌睡或睡眠状态时才能使用本招式。\")\nconst reduce = Math.max(0, Math.min(10, Number(降低层数) || 0))\nif (reduce > 0 && caster.hasStatus(\"瞌睡\")) removeStatus(caster, \"瞌睡\", reduce)\nconst layer = Math.max(5, reduce)\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (!save(t, \"感知\").ok) status(t, \"瞌睡\", layer)\n}\nhint(\"哈欠：已降低自身瞌睡 \" + reduce + \" 层；对方感知豁免失败者获得 \" + layer + \" 层瞌睡（无法减少自身睡眠的持续时间）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huan-ran-yi-xin",
    "name": "焕然一新",
    "description": "3 环 1 动作：获得次级复原术效果，每项低于基准的能力变化等级向基准变化 35 层；6 环改为高等复原术效果、变化 70 层，并解除自身所有直接造成的命中/回避/移动力下降状态。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "一般",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const step = ring >= 6 ? 70 : 35\nconst stats = [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\", \"HP\"]\nfor (const st of stats) {\n  const cur = levelOf(caster, st)\n  const base = levelBaseOf(caster, st)\n  if (cur < base) levelMod(caster, st, Math.min(step, base - cur))\n}\nhint(\"焕然一新：获得\" + (ring >= 6 ? \"高等复原术\" : \"次级复原术\") + \"效果，每项低于基准的能力变化等级向基准变化 \" + step + \" 层（请手动处理复原术驱散）。\" + (ring >= 6 ? \"6 环：并解除自身所有直接造成命中下降/回避下降/移动力下降的状态（请手动移除对应状态）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hui-shou-li-yong",
    "name": "回收利用",
    "description": "1 环（1 动作，触及，仪式）：从混合物质中分离出想要的物质（不能对生物使用；对构装生物则其体质豁免失败时下回合获得「分解」——所有攻击/技术/豁免劣势，直至受到一次治疗或自然消失；累计 3 次失败则持续至详尽修复）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "costPP": 30
    },
    "params": [
      {
        "key": "目标为构装生物",
        "label": "对构装生物使用（其体质豁免失败则获得「分解」状态）",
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
        "name": "分解",
        "accumulate": false,
        "stack": 1,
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
        "code": "if (目标为构装生物) {\n  for (const t of targets) {\n    if (t.code === caster.code) continue\n    if (!save(t, \"体质\").ok) {\n      status(t, \"分解\", 1)\n      hint(t.name + \"：体质豁免失败 → 其下回合获得「分解」状态：所有攻击、技术及豁免检定具有劣势，持续至其受到一次治疗或自然消失；若累计 3 次豁免失败，则「分解」一直持续（除非经历创造者的详尽修复）。豁免难度与构装强度有关，由 DM 调整。\")\n    }\n  }\n} else {\n  hint(\"回收利用：仪式法术。触碰一堆混合物质，将想要的物质逐渐分离到手中/容器/身前（不能对非构装生物使用）；可分离的精度取决于施法者等级与对物质的了解，物品有魔法保护或结构精密时加大难度（由 DM 裁定）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hui-xing-quan",
    "name": "彗星拳",
    "description": "1 环 85→175 钢物理钝击（触及）：之后可进行 DC 12+环位 力量技术检定，成功物攻 +35（每短休 1 次，失败不消耗）；2 环预备获普通攻击；3 环体质豁免失败 +3 层共振；4 环起可消耗等量移动力飞至 3m 内目标身前（招致借机，不受受威胁影响）；6 环飞行不招致借机且普通攻击飞向共振目标移动力 0.5 倍。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "力量检定成功",
        "label": "使用后的力量技术检定（DC 12+环位）成功",
        "type": "bool",
        "default": false
      },
      {
        "key": "飞行",
        "label": "4 环：消耗等量移动力飞至 3m 内目标身前并攻击",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"钢\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 4 && 飞行) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n  if (ring >= 3 && !save(t, \"体质\").ok) status(t, \"共振\", 3)\n}\nif (力量检定成功) {\n  levelMod(caster, \"物攻\", 35)\n  hint(\"彗星拳：力量技术检定（DC \" + (12 + ring) + \"）成功 → 物攻 +35（每短休仅一次，失败不消耗次数）。\")\n}\nif (ring >= 2) hint(\"2 环起：预备本招式时自动获得 2 环固有招式「彗星拳：普通攻击」，解除预备时移除。\")\nif (ring >= 4) hint(\"4 环：可消耗等量移动力飞至 3m 内目标身前攻击（可飞越峡谷/上高台；会招致借机攻击；不受受威胁影响）；普通攻击对带共振目标飞行时距离不限（移动力足够）。\" + (ring >= 6 ? \"6 环：飞行不再招致借机攻击；普通攻击飞向带共振目标时移动力消耗 0.5 倍。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hui-xing-quan-pu-tong-gong-ji",
    "name": "彗星拳：普通攻击",
    "description": "2 环 110→175 钢物理钝击（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  damage(t, p, { type: \"钢\", aspect: \"钝击\", upcastBonus: false })\n}\nhint(\"彗星拳：普通攻击：视为一次近战徒手或近战武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-yan-ti",
    "name": "火焰踢",
    "description": "2 环 85→130 火物理钝击（触及，攻击优势）：敏捷豁免失败 2 层灼伤（3 环另倒地）；4 环可用攻击动作；5 环先力量豁免失败击退 3m（6 环 12m），被击退者下次火焰踢暴击阈值 -1 1 回合；6 环暴击时目标所有豁免劣势。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "火",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 85, 100, 110, 120, 130][ring] || 85\nfor (const t of targets) {\n  let pushed = false\n  if (ring >= 5) {\n    if (!save(t, \"力量\").ok) {\n      push(t, ring >= 6 ? 12 : 3)\n      pushed = true\n    }\n  }\n  const r = damage(t, p, { type: \"火\", aspect: \"钝击\", adv: 1, upcastBonus: false })\n  if (r.hit) {\n    const sv = save(t, \"敏捷\")\n    if (!sv.ok) {\n      status(t, \"灼伤\", 2)\n      if (ring >= 3) status(t, \"倒地\", 1)\n    }\n    if (r.crit && ring >= 6) hint(t.name + \"：火焰踢暴击 → 其所有豁免具有劣势（请手动记录）。\")\n  }\n  if (pushed) hint(t.name + \"：被击退 → 你下次火焰踢对其暴击阈值 -1，持续 1 回合。\")\n}\nif (ring >= 4) hint(\"火焰踢：4 环起可使用 1 个攻击动作施放。\")\nif (ring >= 6) hint(\"火焰踢（6 环）：暴击时目标所有豁免劣势；击退至多 12m，可消耗等量移动力随目标移动（不招致借机）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-zhang-qi-xi",
    "name": "击掌奇袭",
    "description": "1 环 65 一般物理钝击（触及，1 动作或 1 反应借机攻击）：若在战斗第一轮发动或以借机攻击发动，命中后目标感知豁免失败则震慑 1 回合（移动力 0m 且无法被增加）；目标本场战斗曾被任何来源的击掌奇袭命中过则本次豁免具有优势。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "战斗第一轮",
        "label": "在战斗第一轮发动",
        "type": "bool",
        "default": false
      },
      {
        "key": "借机攻击",
        "label": "以 1 个反应作为借机攻击发动",
        "type": "bool",
        "default": false
      },
      {
        "key": "曾被击掌奇袭",
        "label": "目标本场战斗曾被任何来源的击掌奇袭命中过（本次感知豁免具有优势）",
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
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, 65, { type: \"一般\", aspect: \"钝击\", upcastBonus: false })\n  if (战斗第一轮 || 借机攻击) {\n    const svOpts = {}\n    if (曾被击掌奇袭) svOpts.adv = 1\n    if (!save(t, \"感知\", svOpts).ok) {\n      status(t, \"震慑\", 1)\n      hint(t.name + \"：震慑 1 回合，移动力变为 0m 且无法被任何方式增加。\")\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jia-nong-shui-pao",
    "name": "加农水炮",
    "description": "5 环 200（6 环 215）水特殊（自身前方 3m 宽 20m 远，受威胁）：敏捷豁免失败受伤、成功修正 -2；范围内获得 5 层「湿度上升」5 回合（重叠不累加）；使用后自身失能 2 回合（无法驱散）；6 环失败 +5 层寒冷。",
    "meta": {
      "ring": 5,
      "power": 200,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 150
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "line",
      "range": 20,
      "width": 3,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 6 ? 215 : 200\nhint(\"加农水炮：自身前方 3m 宽 20m 远范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"水\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok && ring >= 6) status(t, \"寒冷\", 5)\n}\nenv.set(\"湿度上升\", 5)\nstatus(caster, \"失能\", 2)\nhint(\"加农水炮：范围内获得 5 层「湿度上升」（持续 5 回合，重叠不累加；6 环起在该区域开始回合或每回合首次进入的目标获得 2 层潮湿，若潮湿低于基准值则立即提升至基准值）。使用后自身陷入失能 2 回合（无法被驱散）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jia-ku",
    "name": "假哭",
    "description": "1 环（每短休 1 次，2 环 2 次、4 环 3 次，12m）：智力豁免失败特防 -35（3 环 -45），且直到目标下下回合开始其下一次对你的攻击具有劣势；4 环追加感知豁免失败则获得仅对该目标生效的庇护术效果；5 环感知豁免劣势且成功也特防 -25；6 环可在被瞄准时以 1 反应施放（4 环效果仅至其下回合开始）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "恶",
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
        "key": "反应施放",
        "label": "6 环：即将被敌人瞄准为攻击目标时（攻击生效前）以 1 个反应施放",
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
        "code": "const drop = ring >= 3 ? 45 : 35\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const svOpts = {}\n  if (ring >= 5) svOpts.dis = 1\n  if (!save(t, \"智力\", svOpts).ok) {\n    levelMod(t, \"特防\", -drop)\n    hint(t.name + \"：特防 -\" + drop + \"；直到其下下回合开始，其下一次对你的攻击具有劣势。\")\n    if (ring >= 4) {\n      if (!save(t, \"感知\").ok) hint(t.name + \"：4 环追加感知豁免失败 → 你相对于其获得仅在对其生效的庇护术效果\" + (ring >= 6 && 反应施放 ? \"（反应施放时仅持续至其下回合开始）\" : \"，直到其下下回合开始\") + \"。\")\n    }\n  } else if (ring >= 5) {\n    levelMod(t, \"特防\", -25)\n    hint(t.name + \"：5 环智力豁免成功 → 仍获得特防 -25（无其他效应）。\")\n  }\n}\nif (ring >= 6 && 反应施放) hint(\"假哭 6 环：以 1 个反应在即将被瞄准为攻击目标时施放；目标可能因 4 环庇护术效果而转移攻击目标。\")\nhint(\"剧情：在扮演弱势方情境下，本招式可使你的一次游说/欺瞒/表演检定获得优势（可选择是否产生招式实际效果）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jian-ci-bi",
    "name": "尖刺臂",
    "description": "1 环 115→230 草物理穿刺（触及）：敏捷豁免失败受伤 +2 层流血（4 环 3 层，上限 10），成功修正 -2；2 环起受伤者额外感知豁免失败 +2 层畏缩（5 环 3 层），对畏缩目标 +0.5；3 环可用攻击动作；6 环可反应格挡（90 PP，受伤 -1，来自触及内则反击同威力草物理穿刺 -2）。",
    "meta": {
      "ring": 1,
      "power": 115,
      "elemType": "草",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"],
        "6": ["action", "attackAction", "reaction"]
      }
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 115, 150, 180, 200, 220, 230][ring] || 115\nconst bleed = ring >= 4 ? 3 : 2\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  const mod = (sv.ok ? -2 : 0) + (t.hasStatus(\"畏缩\") ? 0.5 : 0)\n  damage(t, p, { type: \"草\", aspect: \"穿刺\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (!sv.ok) status(t, \"流血\", bleed)\n  if (ring >= 2 && !save(t, \"感知\").ok) status(t, \"畏缩\", ring >= 5 ? 3 : 2)\n}\nhint(\"尖刺臂：流血最多累加至 10 层；2 环起对畏缩目标伤害修正 +0.5。\" + (ring >= 3 ? \"3 环起可用 1 个攻击动作施放。\" : \"\") + (ring >= 6 ? \"6 环：即将受到攻击时可以 1 个反应 + 90 PP 举臂格挡，该次攻击你所受伤害修正 -1；若来自触及范围，每个攻击掷骰伤害还对其造成一次同威力草物理穿刺反击（修正 -2）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bulk-up",
    "name": "健美",
    "description": "1 环起（每短休 1 次）：先抵消物攻/物防弱化（至多 20，3 环 40），再各 +35（4 环 +45）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "1": 1,
        "2": 2,
        "5": 3
      },
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "健美护体",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "lockDefense": true
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"剧情效果：威吓或表演检定获得优势。2 环每短休 2 次，5 环每短休 3 次。\")\nconst recoverCap = ring >= 3 ? 40 : 20\nconst boost = ring >= 4 ? 45 : 35\nfor (const t of targets) {\n  for (const stat of [\"物攻\", \"物防\"]) {\n    const lv = levelOf(t, stat)\n    if (lv < 0) levelMod(t, stat, Math.min(recoverCap, -lv))\n    levelMod(t, stat, boost)\n  }\n  if (ring >= 6) {\n    status(t, \"健美护体\", 3)\n    hint(\"6 环健美：3 回合内物攻与物防无法被其他生物降低。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jie-jing-guang-mang",
    "name": "洁净光芒",
    "description": "3 环 115→150 光耀特殊（自身周围 3m，4 环可选直线 1m×12m 与超能力属性）：敏捷豁免失败受伤并特防 -20，成功 -2 且无下降；5 环失败额外体质豁免失败目盲 1 回合；6 环受到伤害目标所有高于基准的能力等级向基准驱散 20 层。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "光耀",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "超能力属性",
        "label": "4 环：改为超能力属性伤害",
        "type": "bool",
        "default": false
      },
      {
        "key": "直线形态",
        "label": "4 环：改为前方 1m 宽 12m 远区域",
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
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nconst elem = ring >= 4 && 超能力属性 ? \"超能力\" : \"光耀\"\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: elem, noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    levelMod(t, \"特防\", -20)\n    if (ring >= 5) {\n      if (!save(t, \"体质\").ok) status(t, \"目盲\", 1)\n    }\n  }\n  if (ring >= 6) {\n    for (const st of [\"物攻\", \"物防\", \"特攻\", \"特防\"]) {\n      const cur = levelOf(t, st)\n      const base = levelBaseOf(t, st)\n      if (cur > base) levelMod(t, st, -Math.min(20, cur - base))\n    }\n  }\n}\nhint(\"洁净光芒：\" + (ring >= 4 && 直线形态 ? \"前方 1m 宽 12m 远区域\" : \"自身周围 3m\") + \" 内所有目标（请选中）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jin-shu-yin",
    "name": "金属音",
    "description": "1 环（钢，自身，1 动作，每短休 1 次；2 环 2 次、4 环 3 次）：自身周围 3m（3 环 6m 且不伤友方）内能听见声音的目标感知豁免（劣势）失败特防 -35（3 环 -45、5 环 -55）；6 环失败直接打断专注并失能 1 回合，且直到下下回合开始无法专注。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "钢",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "2": 2,
        "4": 3
      },
      "chargeAt": "每短休"
    },
    "params": [],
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
        "code": "const drop = ring >= 5 ? 55 : ring >= 3 ? 45 : 35\nconst rad = ring >= 3 ? 6 : 3\nhint(\"金属音：自身周围 \" + rad + \"m 内能听见声音的所有目标（感知豁免劣势）；3 环起不再影响友方。\")\nfor (const t of targets) {\n  if (ring >= 3 && (t.code === caster.code || isAlly(caster, t))) continue\n  if (!save(t, \"感知\", { dis: 1 }).ok) {\n    levelMod(t, \"特防\", -drop)\n    if (ring >= 6) {\n      status(t, \"失能\", 1)\n      hint(\"金属音 6 环：\" + t.name + \" 的专注被打断（请手动处理），且直到其下下回合开始无法进行专注。\")\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-tu-jin",
    "name": "精神突进",
    "description": "1 环 105→215 超能力特殊：对目标造成伤害，2m 内其他目标敏捷豁免失败受同威力伤害 -1、成功 -3；使用后自身特攻 -60（可叠加）；3 环可选力量/敏捷施法改为物理形态（6m 冲锋、物攻 -60）；6 环自身特攻/物攻不低于 0 时对应形态优势。",
    "meta": {
      "ring": 1,
      "power": 105,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "物理形态",
        "label": "3 环：力量/敏捷施法，改为物理钝击形态（使用物攻，6m 冲锋）",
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
        "code": "const p = [0, 105, 135, 170, 190, 200, 215][ring] || 105\nconst phys = ring >= 3 && 物理形态\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const isMain = i === 0\n  if (isMain) {\n    const opts = { type: \"超能力\", upcastBonus: false }\n    if (phys) { opts.aspect = \"钝击\"; opts.attack = \"物攻\"; if (ring >= 6 && levelOf(caster, \"物攻\") >= 0) opts.adv = 1 }\n    else { opts.attack = \"特攻\"; if (ring >= 6 && levelOf(caster, \"特攻\") >= 0) opts.adv = 1 }\n    damage(t, p, opts)\n  } else {\n    const sv = save(t, \"敏捷\")\n    const opts = { type: \"超能力\", noAttackRoll: true, modifier: sv.ok ? -3 : -1, upcastBonus: false }\n    if (phys) opts.aspect = \"钝击\"\n    damage(t, p, opts)\n  }\n}\nattrMod(caster, phys ? \"物攻\" : \"特攻\", -60)\nhint(\"精神突进：主目标列表第一位，其余为 2m 内其他目标（失败 -1 / 成功 -3）；自身\" + (phys ? \"物攻\" : \"特攻\") + \" -60（可叠加）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-sheng",
    "name": "巨声",
    "description": "3 环 115→150 力场物理（特攻，自身前方 6m 锥状，6 环 12m）：感知豁免失败受伤、成功修正 -2，耳聋者自动成功；之后范围内目标可用 1 反应移动 1 倍移动力；专注维持每回合 1 动作，范围内开始回合或首次进入也受效果（不能反应移动）；期间不能用其他招式，移动消耗 +1 倍且不能转向；4 环受伤者体质豁免失败 +5 层共振（6 环成功也 3 层）；5 环可选友方自动通过。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "力场",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "友方自动通过",
        "label": "5 环：友方目标自动通过感知豁免",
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
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nconst rad = ring >= 6 ? 6 : 3\nconcentrate(caster)\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"巨声\", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })\nhint(\"巨声：自身前方 \" + (ring >= 6 ? \"12m\" : \"6m\") + \" 锥状范围内所有目标（请选中范围内目标）。专注至多 1 分钟并每回合消耗 1 动作维持；范围内开始回合或首次进入的目标也会受到一次效果（此时不能用反应移动）；期间你不能使用其他招式/法术，可移动但移动消耗 +1 倍且不能改变朝向。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 5 && 友方自动通过 && isAlly(caster, t)) continue\n  if (t.hasStatus(\"耳聋\")) continue\n  const sv = save(t, \"感知\")\n  damage(t, p, { type: \"力场\", attack: \"特攻\", def: \"物防\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (ring >= 4) {\n    const svC = save(t, \"体质\")\n    if (!svC.ok) status(t, \"共振\", 5)\n    else if (ring >= 6) status(t, \"共振\", 3)\n  }\n}\nhint(\"巨声：耳聋目标感知豁免自动成功；受到效果的目标（无论是否受伤）可用 1 个反应最多移动 1 倍移动力。剧情：可传播 6 个音节（约 6 个汉字）的信息。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"巨声\") && !target.hasStatus(\"耳聋\")) {\n  const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\n  const sv = save(target, \"感知\")\n  damage(target, p, { type: \"力场\", attack: \"特攻\", def: \"物防\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (ring >= 4) {\n    const svC = save(target, \"体质\")\n    if (!svC.ok) status(target, \"共振\", 5)\n    else if (ring >= 6) status(target, \"共振\", 3)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-du-ya",
    "name": "剧毒牙",
    "description": "3 环毒属性近战攻击（100 威力）：命中后体质豁免失败陷入剧毒，豁免成功改为获得 5 层中毒；每升一环豁免 DC +2。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "毒",
      "psType": "物理",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const dc = moveDC() + Math.max(0, ring - 3) * 2\nfor (const t of targets) {\n  const r = damage(t, 100, { type: \"毒\", upcastBonus: false })\n  if (!r.hit) continue\n  const sv = save(t, \"体质\", { dc })\n  if (!sv.ok) {\n    status(t, \"剧毒\", 1)\n    log(t.name + \" 体质豁免失败（DC \" + dc + \"）：陷入剧毒\")\n  } else {\n    status(t, \"中毒\", 5)\n    log(t.name + \" 体质豁免成功（DC \" + dc + \"）：改为获得 5 层中毒\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jue-dui-ling-du",
    "name": "绝对零度",
    "description": "5 环 180（6 环 190）冰特殊（12m 受威胁）：体质豁免失败受伤并严重冻伤（6 环可选冻结），成功 -2 并改为 10 层冻伤（6 环 10 层寒冷）；若冰属性一致加成不足 30，攻击劣势且目标豁免优势。",
    "meta": {
      "ring": 5,
      "power": 180,
      "elemType": "冰",
      "psType": "特殊",
      "costPP": 150
    },
    "params": [
      {
        "key": "冰STAB不足",
        "label": "冰属性一致加成不足 30（攻击劣势、目标豁免优势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环冻结",
        "label": "6 环：豁免失败改为冻结，成功改为 10 层寒冷",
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
        "code": "const p = ring >= 6 ? 190 : 180\nfor (const t of targets) {\n  const sv = save(t, \"体质\", { adv: 冰STAB不足 ? 1 : 0 })\n  damage(t, p, { type: \"冰\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(t, ring >= 6 && 六环冻结 ? \"冻结\" : \"严重冻伤\", 1)\n  else status(t, ring >= 6 && 六环冻结 ? \"寒冷\" : \"冻伤\", 10)\n}\nif (冰STAB不足) hint(\"绝对零度：冰属性一致加成不足 30 → 攻击具有劣势（本实现为豁免型伤害），目标体质豁免具有优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.kan-wo-ma",
    "name": "看我嘛",
    "description": "1 环 1 动作：自身 6m 内所有可见敌方感知豁免失败，目光锁定你至其下下回合开始：只能朝你方向（夹角 ≤45°）移动/选目标，偏离连线时攻击/治疗/护盾掷骰劣势；3 环偏离时目标对该次攻击的豁免与检定优势；4 环可预备后以 1 反应 +90 PP 在 6m 内友方受击时转移目标；6 环动作豁免劣势、可附赠动作施放。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "妖精",
      "costPP": 30,
      "actionCostByRing": {
        "6": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "反应施放",
        "label": "4 环：以 1 反应 +90 PP 将 6m 内友方受击目标转移给你",
        "type": "bool",
        "default": false
      },
      {
        "key": "附赠施放",
        "label": "6 环：改为 1 个附赠动作施放",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "看我嘛·锁定",
        "accumulate": false,
        "stack": 2,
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
    "aim": {
      "shape": "circle",
      "range": 6,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const dis = ring >= 6 && !附赠施放 ? 1 : 0\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"感知\", { dis: dis }).ok) status(t, \"看我嘛·锁定\", 2)\n}\nif (ring >= 6 && 附赠施放) resource(caster, \"bonusAction\", -1)\nif (ring >= 4 && 反应施放) resource(caster, \"reaction\", -1)\nif (反应施放) hint(\"看我嘛（4 环反应）：消耗 1 反应与 90 PP，目标若感知豁免失败则本次攻击目标改为你或你与目标的连线方向。\")\nhint(\"看我嘛：6m 内所有可见敌方（请选中）感知豁免失败陷入「看我嘛·锁定」至其下下回合开始：只能朝你方向（≤45°）移动与选目标，偏离时掷骰劣势\" + (ring >= 3 ? \"；3 环偏离时目标对该次攻击的豁免与检定具有优势\" : \"\") + \"；同类似嘲讽效应互斥。剧情：可无害施放使 12m 内所有人看向你。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ke-wang",
    "name": "渴望",
    "description": "1 环 65→135 一般物理钝击（触及，武器/徒手近战普通攻击）：魅力豁免失败可夺取目标一项高于你的能力变化等级（上限 30/40/50）加给自己并等量降低目标；2 环额外力量豁免失败缴械（无物可缴时改为伤害前判定，失败修正 +1）；3 环无能力可夺取时改为伤害前魅力判定，失败修正 +1；6 环目标该项每高于你 5 层 DC +1（最多 +5）。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "一般",
      "costPP": 30
    },
    "params": [
      {
        "key": "夺取能力",
        "label": "尝试夺取的能力项：物攻/物防/特攻/特防",
        "type": "string",
        "default": "物攻"
      },
      {
        "key": "无物可缴",
        "label": "2 环：目标无法被缴械或不持有可缴械物品（伤害前判定，失败修正 +1）",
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
        "code": "const p = [0, 65, 85, 100, 115, 125, 135][ring] || 65\nconst st = String(夺取能力 || \"物攻\")\nconst cap = ring >= 6 ? 50 : ring >= 4 ? 40 : 30\nfor (const t of targets) {\n  const diff = levelOf(t, st) - levelOf(caster, st)\n  let bonus = 0\n  const noSteal = diff <= 0\n  if (ring >= 3 && noSteal) {\n    if (save(t, \"魅力\").ok) bonus += 1\n  } else if (ring >= 2 && 无物可缴) {\n    if (!save(t, \"力量\").ok) bonus += 1\n  }\n  const r = damage(t, p, { type: \"一般\", aspect: \"钝击\", modifier: bonus, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2 && !noSteal && !无物可缴) {\n    if (!save(t, \"力量\").ok) hint(t.name + \"：力量豁免失败被缴械（请手动移除其武器/物品）。\")\n  }\n  if (diff > 0) {\n    const dcBonus = ring >= 6 ? Math.min(5, Math.floor(diff / 5)) : 0\n    if (!save(t, \"魅力\", { dc: moveDC() + dcBonus }).ok) {\n      const take = Math.min(cap, diff)\n      levelMod(t, st, -take)\n      levelMod(caster, st, take)\n      hint(\"渴望：夺取 \" + t.name + \" 的「\" + st + \"」能力变化等级 \" + take + \" 层（你 +\" + take + \"，目标 -\" + take + \"）。\")\n    }\n  }\n}\nif (ring >= 5) hint(\"渴望（5 环）：成功缴械时可立即取走被缴械物品；受击时需通过同专注豁免难度的敏捷豁免，否则物品掉落。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.kong-qi-li-ren",
    "name": "空气利刃",
    "description": "1 环 70→130 飞行特殊挥砍（12m 指定点半径 2m，3 环 3m、5 环 4m、6 环 5m）：敏捷豁免失败受伤、成功 -2；2 环失败 +2 流血（5 环 3 层，上限 5/暴击 10）；3 环可不伤友方；4 环可选三连斩（每次修正 -4）；6 环单体可消耗目标流血使暴击阈值 -1/层。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "飞行",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "不伤友方",
        "label": "3 环：不对友方造成影响",
        "type": "bool",
        "default": false
      },
      {
        "key": "三连斩",
        "label": "4 环：改为三次较弱斩击（每次伤害修正 -4）",
        "type": "bool",
        "default": false
      },
      {
        "key": "消耗流血",
        "label": "6 环单体：攻击前消耗目标流血层数（每层暴击阈值 -1）",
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
        "code": "const p = [0, 70, 80, 100, 110, 120, 130][ring] || 70\nconst tri = ring >= 4 && 三连斩\nconst slashes = tri ? 3 : 1\nconst consume = ring >= 6 && !tri ? Math.max(0, Math.floor(Number(消耗流血) || 0)) : 0\nfor (const t of targets) {\n  if (ring >= 3 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue\n  let critRed = 0\n  if (consume > 0) {\n    const used = Math.min(t.status(\"流血\"), consume)\n    if (used > 0) { removeStatus(t, \"流血\", used); critRed = Math.min(6, used) }\n  }\n  for (let s = 0; s < slashes; s++) {\n    const sv = save(t, \"敏捷\", { dis: ring >= 6 && tri ? 1 : 0 })\n    const mod = (tri ? -4 : 0) + (sv.ok ? -2 : 0)\n    const opts = { type: \"飞行\", aspect: \"挥砍\", noAttackRoll: true, modifier: mod, upcastBonus: false }\n    if (critRed > 0) opts.critThreshold = 20 - critRed\n    damage(t, p, opts)\n    if (!sv.ok && ring >= 2) {\n      const cur = t.status(\"流血\")\n      const cap = ring >= 5 ? 10 : 5\n      const want = ring >= 5 ? 3 : 2\n      const add = cur >= cap ? 0 : Math.min(cap - cur, want)\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n}\nhint(\"空气利刃：范围半径 \" + (ring >= 6 ? 5 : ring >= 5 ? 4 : ring >= 3 ? 3 : 2) + \"m（请选中范围内目标）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lin-bie-li-wu",
    "name": "临别礼物",
    "description": "4 环（1 动作，触及）：魅力豁免（劣势）失败则驱散目标所有正向能力变化等级，然后物攻与特攻 -45；施放后自身昏迷 2 回合（至下下回合开始解除，无法被驱散）。",
    "meta": {
      "ring": 4,
      "power": 0,
      "elemType": "恶",
      "costPP": 120
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (t.code === caster.code) continue\n  if (save(t, \"魅力\", { dis: 1 }).ok) { hint(t.name + \" 魅力豁免成功：临别礼物未生效。\"); continue }\n  for (const stat of [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]) {\n    const cur = levelOf(t, stat)\n    const base = levelBaseOf(t, stat)\n    if (cur > base) levelMod(t, stat, base - cur)\n  }\n  levelMod(t, \"物攻\", -45)\n  levelMod(t, \"特攻\", -45)\n  hint(t.name + \" 魅力豁免失败：所有正向能力变化等级被驱散，物攻与特攻 -45。\")\n}\nstatus(caster, \"昏迷\", 2)\nhint(\"临别礼物：施放后自身昏迷 2 回合（至你的下下回合开始解除；该昏迷无法被驱散）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lin-huo",
    "name": "磷火",
    "description": "1 环（仪式）1 动作 6m：目标体质豁免失败 5 层灼伤（3 环目标 10 层；5 环豁免劣势）；或放置 1.5m 磷火区域（最多 6 个）：区域内开始/首次进入敏捷豁免失败 3 层灼伤（3 环 6 层）后区域消失；3 环仪式可隐形；5 环触发时波及范围内其他目标 3 层。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "火",
      "costPP": 30
    },
    "params": [
      {
        "key": "放置区域",
        "label": "改为在 6m 内未占据微型区域放置磷火区域（不直接攻击目标）",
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
        "code": "if (放置区域) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }\n  zone.create({ name: \"磷火\", radius: 1.5, center: centerPt, rounds: 100, maxPerOwner: 6 })\n  hint(\"磷火：已放置 1.5m 磷火区域（同时最多 6 个，8 小时）；区域内开始回合/首次进入敏捷豁免失败获得 \" + (ring >= 3 ? 6 : 3) + \" 层灼伤后区域消失（请手动移除）。\" + (ring >= 3 ? \"3 环仪式可使其隐形（察觉对抗施法属性）。\" : \"\"))\n} else {\n  for (const t of targets) {\n    if (!save(t, \"体质\", { dis: ring >= 5 ? 1 : 0 }).ok) status(t, \"灼伤\", ring >= 3 ? 10 : 5)\n  }\n}\nif (ring >= 5) hint(\"磷火（5 环）：目标对本招式所有豁免劣势；区域触发时同时波及范围内其他目标（失败 3 层灼伤）。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (zone.inZone(target, \"磷火\")) {\n  const sv = save(target, \"敏捷\", { dis: ring >= 5 ? 1 : 0 })\n  if (!sv.ok) status(target, \"灼伤\", ring >= 3 ? 6 : 3)\n  zone.remove(\"磷火\", { caster: caster.code })\n  hint(\"磷火区域触发并消失（请按范围重新放置剩余区域）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.liu-sha-shen-yuan",
    "name": "流沙深渊",
    "description": "1 环 50→110 地面物理钝击（12m 指定点半径 1.5m，2 环 1.5–3m、5 环至 5m，专注至多 1 分钟，困难地形）：敏捷豁免失败受伤、成功 -2；3 环失败束缚 1 回合；4 环束缚目标再受伤力量失败拉向中心 1.5m（6 环 3m）；6 环每次受伤 +3 层干燥；回合开始/首次进入同样结算。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "半径",
        "label": "流沙半径（米）：1 环 1.5；2 环 1.5–3；5 环 1.5–5",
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
        "code": "const p = [0, 50, 70, 80, 90, 100, 110][ring] || 50\nconst rad = Math.max(1.5, Math.min(ring >= 5 ? 5 : ring >= 2 ? 3 : 1.5, Number(半径) || 1.5))\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nconcentrate(caster)\nzone.create({ name: \"流沙深渊\", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"地面\", aspect: \"钝击\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.damage > 0) {\n    if (ring >= 6) status(t, \"干燥\", 3)\n    if (!sv.ok && ring >= 3) {\n      status(t, \"束缚\", 1)\n      if (ring >= 4) {\n        if (!save(t, \"力量\").ok) pull(t, ring >= 6 ? 3 : 1.5)\n      }\n    }\n  }\n}\nhint(\"流沙深渊：半径 \" + rad + \"m 困难地形，专注至多 1 分钟；区域内开始回合/首次进入目标受到相同效应（已挂载回合开始结算）；施术者受威胁时攻击劣势。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"流沙深渊\")) {\n  const p = [0, 50, 70, 80, 90, 100, 110][ring] || 50\n  const sv = save(target, \"敏捷\")\n  const r = damage(target, p, { type: \"地面\", aspect: \"钝击\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.damage > 0) {\n    if (ring >= 6) status(target, \"干燥\", 3)\n    if (!sv.ok && ring >= 3) status(target, \"束缚\", 1)\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  zone.remove(\"流沙深渊\", { caster: caster.code })\n  hint(\"流沙深渊专注结束：流沙消散。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dragon-claw",
    "name": "龙爪",
    "description": "1 环起龙属性近战攻击（100 威力），按环位提升威力并附加流血、飞行、畏缩与顺劈效果。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "龙",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "顺劈模式",
        "label": "6 环顺劈前方 180°（伤害修正 -2）",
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
        "code": "const p = ring >= 6 ? 175 : ring >= 5 ? 165 : ring >= 4 ? 150 : ring >= 3 ? 135 : ring >= 2 ? 110 : 100\nconst usedAtk = ring >= 3 && Boolean(ctx.usedAttackAction)\nif (ring >= 3) hint(usedAtk ? \"3 环起以攻击动作施放龙爪：已应用伤害修正 -1。\" : \"3 环起可使用攻击动作施放龙爪（攻击动作伤害修正 -1）。\")\nif (ring >= 4 && ring < 6) hint(\"4 环起生成龙翼：本回合可用附赠动作飞行至多 4m。\")\nif (ring >= 6) hint(\"6 环龙爪：本回合可用 1 倍移动力消耗进行飞行。\")\nconst mod = (ring >= 6 && 顺劈模式 ? -2 : 0) + (usedAtk ? -1 : 0)\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"龙\", modifier: mod, upcastBonus: false })\n  if (ring >= 2 && r.hit) {\n    if (!save(t, \"体质\").ok) {\n      const cur = t.status(\"流血\")\n      const add = Math.max(0, Math.min(2, 5 - cur))\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n  if (ring >= 5 && r.hit) {\n    if (!save(t, \"感知\").ok) status(t, \"畏缩\", 3)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dragon-dance",
    "name": "龙之舞",
    "description": "1 环起（每短休 1 次）：耗 1m 移动力，物攻 +35（4 环 +45）、移动力 +2m（4 环 +4m），首暴 +5；3 环起下次攻击优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "龙",
      "psType": "物理",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "1": 1,
        "2": 2,
        "5": 3
      },
      "chargeAt": "每短休",
      "actionCostByRing": {
        "6": ["action", "bonusAction"]
      }
    },
    "params": [],
    "vars": [
      {
        "key": "下次攻击优势",
        "scope": "caster",
        "initial": 0,
        "min": 0,
        "max": 1,
        "lifetime": "encounter"
      },
      {
        "key": "首暴加值",
        "scope": "caster",
        "initial": 0,
        "min": 0,
        "max": 1,
        "lifetime": "encounter"
      },
      {
        "key": "首暴疾走",
        "scope": "caster",
        "initial": 0,
        "min": 0,
        "max": 1,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "龙舞疾步",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 2
      },
      {
        "name": "龙舞狂步",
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
        "code": "hint(\"剧情效果：进行舞蹈表演时表演检定获得优势。2 环每短休 2 次，5 环每短休 3 次；6 环可用附赠动作施放。\")\nresource(caster, \"mov\", -1)\nlevelMod(caster, \"物攻\", ring >= 4 ? 45 : 35)\nif (ring >= 4) {\n  removeStatus(caster, \"龙舞疾步\")\n  status(caster, \"龙舞狂步\", 10)\n} else {\n  status(caster, \"龙舞疾步\", 10)\n}\nvars.首暴加值 = 1\nif (ring >= 3) vars.下次攻击优势 = 1\nif (ring >= 6) vars.首暴疾走 = 1\nremind(\"龙之舞增益\", \"1 分钟内第一个暴击的攻击掷骰额外 +5\" + (ring >= 6 ? \"，并获得疾走效果。\" : \"。\"), { turns: 10, unit: \"round\" })"
      },
      {
        "on": "onBeforeAttack",
        "code": "if (vars.下次攻击优势 > 0) { vars.下次攻击优势 = 0; attackAdv(1); log(\"龙之舞（3 环起）：本次攻击获得优势\") }"
      },
      {
        "on": "onDealtCrit",
        "code": "if (vars.首暴加值 > 0) {\n  vars.首暴加值 = 0\n  hint(\"龙之舞：本次暴击的攻击掷骰额外 +5（请确认结算）。\")\n}\nif (vars.首暴疾走 > 0) {\n  vars.首暴疾走 = 0\n  hint(\"龙之舞（6 环）：本次暴击触发疾走效果。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.man-gan",
    "name": "蛮干",
    "description": "4 环（一般物理，触及，1 动作）：你剩余 HP 百分比 ≥ 目标则本次不造成伤害；低于目标时每低 2% 伤害修正 +0.1（最多 +5）；剧情上可无害使用使一次力量技术检定具有优势。",
    "meta": {
      "ring": 4,
      "power": 115,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 120
    },
    "params": [
      {
        "key": "无害使用",
        "label": "剧情效果：无害使用本招式，使一次力量技术检定获得优势",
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
        "code": "if (无害使用) {\n  hint(\"蛮干（剧情）：不造成伤害，你的一次力量技术检定获得优势（请手动处理）。\")\n} else {\n  const myRatio = caster.hp / Math.max(1, caster.maxHP)\n  for (const t of targets) {\n    const ratio = t.hp / Math.max(1, t.maxHP)\n    if (myRatio >= ratio) {\n      hint(\"蛮干：\" + t.name + \" 剩余 HP 百分比（\" + Math.round(ratio * 100) + \"%）不高于你（\" + Math.round(myRatio * 100) + \"%），本次不造成伤害。\")\n      continue\n    }\n    const diff = (ratio - myRatio) * 100\n    let mod = Math.floor(diff / 2) * 0.1\n    if (mod > 5) mod = 5\n    damage(t, 115, { type: \"一般\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n    hint(\"蛮干：\" + t.name + \" 修正 +\" + Math.round(mod * 10) / 10 + \"（HP 百分比差 \" + Math.round(diff) + \"%）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.man-li",
    "name": "蛮力",
    "description": "4 环 175→200（格斗物理钝击，触及，1 动作）：命中后进入「蛮力」状态 3 回合（6 环 4 回合，可延至 5 回合），期间力量 +4（5 环可改 +6 且伤害修正 +1）并获得力量豁免优势，期间不能再施放本招式；状态结束时物攻 -45 叠 10 回合移动力 -2m（可叠加并刷新）；5 环改 +6 或 6 环延长则结束额外 1 层力竭。",
    "meta": {
      "ring": 4,
      "power": 175,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 120
    },
    "params": [
      {
        "key": "五环增伤",
        "label": "5 环起：本次伤害修正 +1，蛮力状态力量加成改为 +6，状态结束时额外获得 1 层力竭",
        "type": "bool",
        "default": false
      },
      {
        "key": "延长蛮力",
        "label": "6 环：将蛮力状态延长至 5 回合（结束时额外获得 1 层力竭）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "蛮力力量",
        "label": "本次蛮力提供的力量加成",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      },
      {
        "key": "蛮力五环",
        "label": "最近一次蛮力是否使用五环增伤/延长（1=是）",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "蛮力",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "abilitySaveMdf": {
          "力量": 1
        }
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 0, 175, 190, 200][ring] || 175\nif (caster.hasStatus(\"蛮力\")) {\n  hint(\"蛮力：处于「蛮力」状态期间不能再次使用本招式。\")\n} else {\n  const boost = ring >= 5 && 五环增伤\n  const str = boost ? 6 : 4\n  const ext = ring >= 6 && 延长蛮力\n  const turns = ext ? 5 : (ring >= 6 ? 4 : 3)\n  for (const t of targets) {\n    const r = damage(t, p, { type: \"格斗\", aspect: \"钝击\", modifier: boost ? 1 : 0, upcastBonus: false })\n    if (!r.hit) continue\n    status(caster, \"蛮力\", turns)\n    if (Number(vars.蛮力力量) > 0) attrMod(caster, \"力量\", -Number(vars.蛮力力量))\n    attrMod(caster, \"力量\", str)\n    vars.蛮力力量 = str\n    vars.蛮力五环 = boost || ext ? 1 : 0\n    hint(\"蛮力：进入「蛮力」状态 \" + turns + \" 回合，力量 +\" + str + \"、力量豁免优势；期间不能再次使用本招式。\")\n    if (caster.hasStatus(\"力竭\")) hint(\"力竭：使用本招式期间与蛮力状态期间暂时无视力竭的攻击/技术/豁免劣势与移动力下降（请手动核对）。\")\n  }\n}"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"蛮力\") {\n  const str = Number(vars.蛮力力量) || 0\n  if (str > 0) attrMod(target, \"力量\", -str)\n  vars.蛮力力量 = 0\n  levelMod(caster, \"物攻\", -45)\n  hint(\"蛮力状态结束：物攻 -45（可叠加），并获得 10 回合移动力 -2m 状态（请手动施加；可叠加且每次叠加刷新至 10 回合）。\" + (Number(vars.蛮力五环) > 0 ? \"额外获得 1 层力竭。\" : \"\"))\n  vars.蛮力五环 = 0\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.meng-tui",
    "name": "猛推",
    "description": "2 环 30（3 环 40、6 环 45）格斗物理钝击 × (1+1d4)，近战徒手攻击：3 环全部结束后感知豁免（优势）失败震慑 1 回合；4/6 环按每次攻击原始掷骰 ≥10（6 环 ≥5）提高豁免 DC；5 环可附赠多 1 次攻击；6 环暴击/额外攻击有附加效果；剧情：运动检定优势。",
    "meta": {
      "ring": 2,
      "power": 30,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "额外攻击次数",
        "label": "额外攻击特性带来的额外攻击次数（n-1）",
        "type": "number",
        "default": 0
      },
      {
        "key": "附赠多推",
        "label": "5 环：消耗 1 附赠动作额外多推 1 次",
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
        "code": "const p = ring >= 6 ? 45 : ring >= 3 ? 40 : 30\nlet hits = 1 + randInt(1, 4)\nhits += Math.max(0, Math.floor(Number(额外攻击次数) || 0))\nif (ring >= 5 && 附赠多推) { resource(caster, \"bonusAction\", -1); hits += 1 }\nfor (const t of targets) {\n  let dcBonus = 0\n  for (let i = 0; i < hits; i++) {\n    const nat = rollAttackNatural()\n    damage(t, p, { type: \"格斗\", aspect: \"钝击\", natural: nat, upcastBonus: false })\n    if (ring >= 4) {\n      if (ring >= 6) {\n        if (nat >= 10) dcBonus += 2\n        else if (nat >= 5) dcBonus += 1\n      } else if (nat >= 10) dcBonus += 1\n    }\n  }\n  if (ring >= 3) {\n    if (!save(t, \"感知\", { adv: 1, dc: moveDC() + dcBonus }).ok) status(t, \"震慑\", 1)\n  }\n}\nhint(\"猛推：共 \" + hits + \" 次 30/\" + p + \" 威力格斗物理钝击（徒手）；剧情效果：可无害使用使一次运动检定获得优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.calm-mind",
    "name": "冥想",
    "description": "1 环起（每短休 1 次）：特攻特防 +35（4 环 +45）并移除困惑/畏缩/恍惚各 10 层；3 环起可选专注模式。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "1": 1,
        "2": 2,
        "5": 3
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "专注模式",
        "label": "3 环起使用专注蓄力模式",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"2 环每短休 2 次，5 环每短休 3 次。\")\nfor (const t of targets) {\n  if (ring >= 3 && 专注模式) {\n    concentrate(t)\n    const formula = ring >= 6 ? \"40 + 20×回合数\" : ring >= 4 ? \"40 + 10×回合数\" : \"30 + 10×回合数\"\n    hint(\"冥想专注模式：期间不可行动/移动/视听，力敏豁免自动失败，智感豁免优势\" + (ring >= 6 ? \"，专注豁免优势\" : \"\") + \"。主动结束时特攻/特防 +\" + formula + \"，并各移除 10+回合数 层困惑/畏缩/恍惚/迷离。\")\n    remind(\"冥想专注\", \"主动或超时结束时结算增益（公式：\" + formula + \"）；被打断则无增益。\", { turns: 10, unit: \"turn\" })\n  } else {\n    const boost = ring >= 4 ? 45 : 35\n    levelMod(t, \"特攻\", boost)\n    levelMod(t, \"特防\", boost)\n    for (const st of [\"困惑\", \"畏缩\", \"恍惚\"]) {\n      const cur = t.status(st)\n      if (cur > 0 && cur <= 10) {\n        removeStatus(t, st)\n      } else if (cur > 10) {\n        hint(t.name + \" 的「\" + st + \"」当前 \" + cur + \" 层，请手动减少 10 层。\")\n      }\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mo-fa-fan-she",
    "name": "魔法反射",
    "description": "3 环（超能力，12m，1 反应）：看见 12m 内目标即将对另一目标使用种族招式时，反弹其所有不依赖攻击掷骰的效果与治疗效果（视为攻击者对自己使用）；职业法术不受影响；对高于本环位的招式需以施法关键属性进行 DC 10+对方环位的技术检定，成功则本招式不起效果。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "resource(caster, \"reaction\", -1)\nhint(\"魔法反射：1 反应（看见 12m 内一个目标即将对另一目标使用种族招式时）。反弹所有不依赖攻击掷骰的效果与治疗效果，视为攻击者对自己使用了该招式（请手动把被反弹的持续/治疗/状态效果以攻击者为目标重新结算）。职业法术不受影响；若对方招式环位高于本招式，则以施法关键属性进行 DC = 10 + 对方环位的技术检定，成功则魔法反射不起效果。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mo-fa-ye",
    "name": "魔法叶",
    "description": "2 环 105→140（草特殊挥砍，12m 受威胁，1 动作）：原始掷骰至少为 5；3 环对专注目标 +1，打断后其 1 回合无法专注；4 环类似魔法飞弹可寻路并无视掩护；5 环智力豁免失败 3 层困惑（专注目标豁免劣势且改 5 层）；6 环对专注目标 +1.5，打断后 3 回合每回合 100 状态伤害。",
    "meta": {
      "ring": 2,
      "power": 105,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "目标专注中",
        "label": "目标正处于专注状态（3 环起伤害修正 +1，6 环 +1.5）",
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
        "code": "const p = [0, 0, 105, 110, 120, 130, 140][ring] || 105\nconst conc = 目标专注中\nlet mod = 0\nif (conc && ring >= 3) mod += ring >= 6 ? 1.5 : 1\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"草\", aspect: \"挥砍\", naturalFloor: 5, modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 5) {\n    const svOpts = {}\n    if (conc) svOpts.dis = 1\n    if (!save(t, \"智力\", svOpts).ok) status(t, \"困惑\", conc ? 5 : 3)\n  }\n}\nif (conc && ring >= 3) hint(\"魔法叶：目标专注被打断后，在接下来 \" + (ring >= 6 ? \"3 回合内无法再次专注，且每回合开始体质豁免失败受 100 威力无属性特殊状态伤害（来源为目标自己）；可被高等复原术解除\" : \"1 回合内无法再次进入专注（可被次级复原术解除）\") + \"。\")\nif (ring >= 4) hint(\"4 环：可自动寻路命中，无视阻挡与掩护（类似魔法飞弹）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.nao-yang",
    "name": "挠痒",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次）触及：敏捷豁免失败物攻/物防 -25（4 环 -35），并需额外感知豁免，失败狂笑失能（直到下下回合开始；6 环 3 回合；每回合开始可再感知豁免停止）；3 环豁免成功也获 -10；6 环目标对本招式所有豁免具有劣势。",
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
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const down = ring >= 4 ? -35 : -25\nconst dis = ring >= 6 ? 1 : 0\nfor (const t of targets) {\n  const svDex = save(t, \"敏捷\", { dis: dis })\n  if (!svDex.ok) {\n    levelMod(t, \"物攻\", down)\n    levelMod(t, \"物防\", down)\n    if (!save(t, \"感知\", { dis: dis }).ok) {\n      status(t, \"失能\", ring >= 6 ? 3 : 2)\n      hint(t.name + \"：狂笑失能 \" + (ring >= 6 ? 3 : 2) + \" 回合；每回合开始可进行一次相同感知豁免，成功停止狂笑。\")\n    }\n  } else if (ring >= 3) {\n    levelMod(t, \"物攻\", -10)\n    levelMod(t, \"物防\", -10)\n  }\n}\nif (ring >= 6) hint(\"挠痒（6 环）：目标对本招式的所有豁免检定具有劣势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.neng-liang-xu-ji",
    "name": "能量蓄积",
    "description": "2 环 1 动作专注至多 1 分钟：获得物防/特防 +25 与 1 层「储存的能量」（最多 3 层）；专注期间获得喷出/吞下动作（每层 50 威力，3/4/5/6 环 70/80/90/100）；第 2 回合起可附赠动作再蓄积；专注超时/打断时自动喷出；4 环专注豁免优势；6 环力量/体质豁免 +1 优势。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "储存的能量",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nlevelMod(caster, \"物防\", 25)\nlevelMod(caster, \"特防\", 25)\nstatus(caster, \"储存的能量\", 1)\nconst per = [0, 0, 50, 70, 80, 90, 100][ring] || 50\nhint(\"能量蓄积：专注至多 1 分钟；物防/特防 +25，获得 1 层「储存的能量」（最多 3 层，当前 \" + caster.status(\"储存的能量\") + \"）；每层对应喷出/吞下 \" + per + \" 威力；第 2 回合起可附赠动作再蓄积；专注超时/打断自动喷出；4 环专注豁免优势，6 环力量/体质豁免 +1 优势。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  const layers = caster.status(\"储存的能量\")\n  hint(\"能量蓄积专注结束：自动对当前朝向使用喷出（\" + layers + \" 层）。\")\n  removeStatus(caster, \"储存的能量\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ni-ba-she-ji",
    "name": "泥巴射击",
    "description": "1 环 70→110 地面特殊（12m 受威胁）：敏捷豁免失败移动力 -2m 1 分钟（可叠加，3/5/6 环上限 6/8/12m；层数达 4m 起每回合可再豁免减 2m；移动力 ≤0 额外束缚 1 回合）；2 环失败额外目盲 1 回合；4 环攻击被泥巴减速 ≥4m 或束缚目标具有优势；6 环可用攻击动作且每层 -3m。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "地面",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "6": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "目标被减速",
        "label": "4 环：目标已被本招式降低 ≥4m 或处于束缚（攻击具有优势）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "泥巴·减速1",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdfPerStack": -2
      },
      {
        "name": "泥巴·减速3",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdfPerStack": -2
      },
      {
        "name": "泥巴·减速4",
        "accumulate": false,
        "stack": 4,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdfPerStack": -2
      },
      {
        "name": "泥巴·减速6",
        "accumulate": false,
        "stack": 6,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdfPerStack": -2
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 90, 95, 100, 110][ring] || 70\nconst stName = ring >= 6 ? \"泥巴·减速6\" : ring >= 5 ? \"泥巴·减速4\" : ring >= 3 ? \"泥巴·减速3\" : \"泥巴·减速1\"\nconst per = ring >= 6 ? 3 : 2\nfor (const t of targets) {\n  const opts = { type: \"地面\", noAttackRoll: true, upcastBonus: false }\n  if (ring >= 4 && 目标被减速) opts.adv = 1\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"地面\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    const add = Math.min(per, t.status(\"泥巴·减速1\") * 2 + t.status(\"泥巴·减速3\") * 2 + t.status(\"泥巴·减速4\") * 2 + t.status(\"泥巴·减速6\") * 2 + per)\n    status(t, stName, 1)\n    hint(t.name + \"：移动力下降效果叠加（\" + stName + \"，每层 -\" + per + \"m）；3 环起达到 4m 可每回合再豁免减 2m；移动力 ≤0 时额外束缚 1 回合。\")\n  }\n  if (ring >= 2 && !sv.ok) status(t, \"目盲\", 1)\n}\nif (ring >= 6) hint(\"泥巴射击：6 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pai-luo",
    "name": "拍落",
    "description": "2 环 85→130 恶物理钝击（触及）：力量豁免失败缴械；若目标无物可缴，则先在伤害前进行力量豁免，失败伤害修正 +1；3 环目标受他人威胁时豁免劣势；4 环可用攻击动作；5 环成功缴械可把物品拍向任意方向至多 3m；6 环被缴械物品被恶意萦绕 2 回合（敌方捡拾需感知豁免，装备作武器攻击劣势）。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "无物可缴",
        "label": "目标没有武器/物品可缴械（先于伤害进行力量豁免，失败伤害修正 +1）",
        "type": "bool",
        "default": false
      },
      {
        "key": "被他人威胁",
        "label": "3 环：目标被除你之外的其他生物威胁（力量豁免劣势）",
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
        "code": "const p = [0, 0, 85, 100, 115, 125, 130][ring] || 85\nfor (const t of targets) {\n  const dis = ring >= 3 && 被他人威胁 ? 1 : 0\n  if (无物可缴) {\n    const svPre = save(t, \"力量\", { dis: dis })\n    const mod = svPre.ok ? 0 : 1\n    damage(t, p, { type: \"恶\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n    if (mod > 0) hint(t.name + \"：无物可缴 → 伤害前力量豁免失败，本次伤害修正 +1。\")\n  } else {\n    damage(t, p, { type: \"恶\", aspect: \"钝击\", upcastBonus: false })\n    if (!save(t, \"力量\", { dis: dis }).ok) {\n      hint(t.name + \"：力量豁免失败被缴械（请手动移除其武器/物品）\" + (ring >= 5 ? \"；5 环可将物品拍向任意方向（飞行至多 3m，落于未占据空间）\" : \"\") + (ring >= 6 ? \"；6 环起该物品被恶意萦绕 2 回合：敌方捡拾需感知豁免，若为武器则敌方用它攻击具有劣势。\" : \"\"))\n    }\n  }\n}\nif (ring >= 4) hint(\"拍落：4 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pen-chu",
    "name": "喷出",
    "description": "1 动作（能量蓄积衍生）：选择 12m（受威胁）内一个目标，按抛物线造成对应威力的一般属性特殊伤害（继承能量蓄积的属性一致加成与攻击加值），消耗全部储存的能量并结束专注。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "能量威力",
        "label": "本次喷出的伤害威力（取能量蓄积的威力，按环位/储存层数填写）",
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
        "code": "const p = Math.max(1, Number(能量威力) || 0)\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"一般\", upcastBonus: false })\n}\nif (caster.concentrating) endConcentrate(caster)\nhint(\"喷出：造成 \" + p + \" 威力一般属性特殊伤害（属性一致加成与攻击加值继承能量蓄积）；已消耗全部「储存的能量」层数并结束专注。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pen-huo",
    "name": "喷火",
    "description": "5 环（1 动作，自身，专注至多 1 分钟）：施放时可立即不耗动作与 PP 使用同环位「喷火：熔岩柱」与「喷火：熔岩巨石」；后续回合不能移动、敏捷豁免劣势，可用对应资源使用上述攻击；可临时升环以使用更高环位子招式。",
    "meta": {
      "ring": 5,
      "power": 0,
      "elemType": "火",
      "costPP": 150
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "喷火",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "cannotMove": true
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nstatus(caster, \"喷火\", 10)\nhint(\"喷火：专注至多 1 分钟。施放时可立即不消耗动作与 PP 使用同环位的「喷火：熔岩柱」与「喷火：熔岩巨石」；后续回合在持续时间内你不能移动且敏捷豁免具有劣势，可以以对应资源使用上述攻击（可临时升环以使用更高环位子招式）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && caster.hasStatus(\"喷火\")) removeStatus(caster, \"喷火\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pen-huo-rong-yan-ju-shi",
    "name": "喷火：熔岩巨石",
    "description": "5 环（12m 受威胁，目标点周围 4m 球状）：敏捷豁免失败受 90+5/环 火特殊 + 50+5/环 岩石物理钝击（特攻，未命中不另掷），并倒地 +5 层灼伤；成功修正 -2 且改为 2 层灼伤；自身 HP 每少 1% 修正 -0.01。",
    "meta": {
      "ring": 5,
      "power": 90,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 150
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const pFire = 90 + 5 * Math.max(0, ring - 5)\nconst pRock = 50 + 5 * Math.max(0, ring - 5)\nconst hpLoss = Math.max(0, Math.min(100, Math.round((1 - caster.hpRatio) * 100)))\nconst hpMod = -0.01 * hpLoss\nhint(\"喷火：熔岩巨石：12m 内指定点周围 4m 球状范围内所有目标（请选中范围内目标）；当前 HP 缺失 \" + hpLoss + \"% → 伤害修正 \" + hpMod + \"。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  const mod = hpMod + (sv.ok ? -2 : 0)\n  damage(t, pFire, { type: \"火\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  damage(t, pRock, { type: \"岩石\", aspect: \"钝击\", attack: \"特攻\", def: \"物防\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"倒地\", 1)\n    status(t, \"灼伤\", 5)\n  } else status(t, \"灼伤\", 2)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pen-huo-rong-yan-zhu",
    "name": "喷火：熔岩柱",
    "description": "5 环 155+5/环 火特殊（自身前方 1m 宽 12m，受威胁）：敏捷豁免失败受伤 +5 层灼伤，成功修正 -2 且改为 2 层灼伤；熔岩柱区域内生物可用 1 反应移动 0.5 倍移动力；自身 HP 每少 1% 修正 -0.01；喷火专注期间每回合须用动作维持、可用移动力转向最多一次命中；熔岩柱区域持续存在并攻击区域内开始回合或首次进入者。",
    "meta": {
      "ring": 5,
      "power": 155,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 150
    },
    "params": [],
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
        "code": "const p = 155 + 5 * Math.max(0, ring - 5)\nconst hpLoss = Math.max(0, Math.min(100, Math.round((1 - caster.hpRatio) * 100)))\nconst hpMod = -0.01 * hpLoss\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nhint(\"喷火：熔岩柱：自身前方 1m 宽 12m 远范围内所有目标（请选中范围内目标）；当前 HP 缺失 \" + hpLoss + \"% → 伤害修正 \" + hpMod + \"。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"火\", noAttackRoll: true, modifier: hpMod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (!sv.ok) status(t, \"灼伤\", 5)\n  else status(t, \"灼伤\", 2)\n}\nzone.create({ name: \"熔岩柱\", radius: 0.5, center: centerPt, rounds: 10, maxPerOwner: 1 })\nhint(\"熔岩柱：区域内生物可用 1 反应移动至多 0.5 倍移动力（不消耗移动力）。喷火专注期间使用后：每回合必须将动作用于本招式，否则自动消耗 1 动作停止喷射；可用移动力转向（每 1° 耗 0.1m），扫到的目标每次最多受击一次；熔岩柱区域持续存在，区域内开始回合或每回合首次进入的目标也会被攻击一次。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"熔岩柱\")) {\n  const p = 155 + 5 * Math.max(0, ring - 5)\n  const sv = save(target, \"敏捷\")\n  damage(target, p, { type: \"火\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(target, \"灼伤\", 5)\n  else status(target, \"灼伤\", 2)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pen-shui",
    "name": "喷水",
    "description": "5 环（1 动作，自身，专注至多 1 分钟）：施放时可立即不耗动作与 PP 使用同环位「喷水：水柱」与「喷水：暴雨」；后续回合不能移动、敏捷豁免劣势，可用对应资源使用上述两种攻击；可临时升环以使用更高环位子招式。",
    "meta": {
      "ring": 5,
      "power": 0,
      "elemType": "水",
      "costPP": 150
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "喷水",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "cannotMove": true
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nstatus(caster, \"喷水\", 10)\nhint(\"喷水：专注至多 1 分钟。施放时可立即不消耗动作与 PP 使用同环位的「喷水：水柱」与「喷水：暴雨」；后续回合在持续时间内你不能移动且敏捷豁免具有劣势，可以以对应资源使用上述两种攻击（可临时升环以使用更高环位子招式）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && caster.hasStatus(\"喷水\")) removeStatus(caster, \"喷水\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pen-shui-bao-yu",
    "name": "喷水：暴雨",
    "description": "5 环 140 水特殊（12m 受威胁，目标点半径 4m 高 30m 柱状，每升一环半径 +1m）：敏捷豁免失败受伤并倒地 +5 层潮湿（非魔法高空者被击落），成功修正 -2；地表覆盖至长休的潮湿地表（潮湿基准 +5）；自身 HP 每少 1% 伤害修正 -0.01。",
    "meta": {
      "ring": 5,
      "power": 140,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 150
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 140\nconst rad = 4 + Math.max(0, ring - 5)\nconst hpLoss = Math.max(0, Math.min(100, Math.round((1 - caster.hpRatio) * 100)))\nconst hpMod = -0.01 * hpLoss\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nhint(\"喷水：暴雨：12m 内指定点周围半径 \" + rad + \"m、高 30m 的柱状区域（请用瞄准点并把范围内目标选中）；当前 HP 缺失 \" + hpLoss + \"% → 伤害修正 \" + hpMod + \"。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"水\", noAttackRoll: true, modifier: hpMod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"倒地\", 1)\n    status(t, \"潮湿\", 5)\n    if ((Number(t.elevation) || 0) >= 3 || t.hasStatus(\"飞行\")) hint(t.name + \"：若其因非魔法状态处于高空（如种族飞行/飘浮），被击落至地面并可能受到高坠伤害（请手动结算）。\")\n  }\n}\nzone.create({ name: \"湿潮地表\", radius: rad, center: centerPt })\nhint(\"喷水：暴雨：范围内地表覆盖潮湿地表（普通场地状态，持续至下一次长休，重叠不叠加；站在其中的目标潮湿基准值 +5）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pen-shui-shui-zhu",
    "name": "喷水：水柱",
    "description": "5 环 155+5/环 水特殊（自身前方 1m 宽 12m，受威胁）：敏捷豁免失败受伤 +5 层潮湿，成功修正 -2；水柱区域内生物可用 1 反应移动 0.5 倍移动力（不消耗移动力）；自身 HP 每少 1% 修正 -0.01；喷水专注期间每回合须用动作维持、可用移动力转向扫射同一目标至多一次；水柱区域持续存在，区域内开始回合或首次进入者受攻击。",
    "meta": {
      "ring": 5,
      "power": 155,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 150
    },
    "params": [],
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
        "code": "const p = 155 + 5 * Math.max(0, ring - 5)\nconst hpLoss = Math.max(0, Math.min(100, Math.round((1 - caster.hpRatio) * 100)))\nconst hpMod = -0.01 * hpLoss\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nhint(\"喷水：水柱：自身前方 1m 宽 12m 远范围内所有目标（请选中范围内目标）；当前 HP 缺失 \" + hpLoss + \"% → 伤害修正 \" + hpMod + \"。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"水\", noAttackRoll: true, modifier: hpMod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (!sv.ok) status(t, \"潮湿\", 5)\n}\nzone.create({ name: \"水柱\", radius: 0.5, center: centerPt, rounds: 10, maxPerOwner: 1 })\nhint(\"水柱：区域内生物可用 1 个反应移动至多 0.5 倍移动力的距离（不消耗移动力）。喷水专注期间使用后：每回合必须将动作用于本招式（否则自动消耗 1 动作停止喷射）；可用移动力转向（每 1° 耗 0.1m），扫到的目标每次最多受击一次；水柱区域持续存在，区域内开始回合或每回合首次进入的目标也会被攻击一次（不可用反应移动，闭气时间消耗×10）。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"水柱\")) {\n  const p = 155 + 5 * Math.max(0, ring - 5)\n  const sv = save(target, \"敏捷\")\n  damage(target, p, { type: \"水\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(target, \"潮湿\", 5)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pi-wa",
    "name": "劈瓦",
    "description": "2 环 110→175 格斗物理挥砍（触及）：视为近战徒手攻击；对护盾每 1 点伤害消耗 2 点（4 环 3 点）护盾 HP，溢出伤害不转移；可击破环位不高于本招式的屏障（低于时施法属性对抗检定，获屏障环位加值）；3 环起目标物防或特防高于基准则 +0.5（5 环每项各 +0.5）；6 环减少目标 HP 且其物防/特防高于 0 则体质豁免失败清零（击破护盾/屏障时豁免劣势）。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const pd = levelOf(t, \"物防\") > levelBaseOf(t, \"物防\")\n  const sd = levelOf(t, \"特防\") > levelBaseOf(t, \"特防\")\n  let mod = 0\n  if (ring >= 5) mod = (pd ? 0.5 : 0) + (sd ? 0.5 : 0)\n  else if (ring >= 3 && (pd || sd)) mod = 0.5\n  const opts = { type: \"格斗\", aspect: \"挥砍\", modifier: mod, shieldRatio: ring >= 4 ? 3 : 2, upcastBonus: false }\n  const r = damage(t, p, opts)\n  if (ring >= 6 && r.damage > 0) {\n    const pd2 = levelOf(t, \"物防\") > 0\n    const sd2 = levelOf(t, \"特防\") > 0\n    if (pd2 || sd2) {\n      const svOpts = {}\n      if (r.shieldAbsorbed > 0) svOpts.dis = 1\n      if (!save(t, \"体质\", svOpts).ok) {\n        if (pd2) levelMod(t, \"物防\", -levelOf(t, \"物防\"))\n        if (sd2) levelMod(t, \"特防\", -levelOf(t, \"特防\"))\n      }\n    }\n  }\n}\nhint(\"劈瓦：视为一次近战徒手攻击；对护盾每 1 点伤害消耗 \" + (ring >= 4 ? 3 : 2) + \" 点护盾 HP（溢出伤害不转移到本体）；对环位不高于本招式的魔法/物理屏障可直接击破，低于时需进行施法属性对抗检定（对方获屏障环位加值；无施法者由 DM 决定）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.po-mie-zhi-yuan",
    "name": "破灭之愿",
    "description": "1 环 75→170 钢特殊：专注至多 1 分钟，连续保持到下一回合开始化为实体持续 10 回合；每回合可用 1 动作或附赠动作（附赠修正 -2，5 环 -1）射向 12m 内一点，3m 范围敏捷豁免失败受伤、成功 -2；最多 5 条光束（4 环 7；3 环每多蓄力 1 回合 +3 条）；2 环专注期间每回合开始获得护盾（不溢出则专注豁免免检）；5 环护盾持续且可消耗 3 次光束强化下一招式。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "钢",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 75, 105, 130, 140, 170, 170][ring] || 75\nconcentrate(caster)\nif (ring >= 2) shield(caster, p, { power: true, type: \"钢\", mod: \"体质\", modifier: ring >= 5 ? -1 : -2 })\nremind(\"破灭之愿\", \"专注至多 1 分钟；连续保持到下一回合开始后化为实体（10 回合）：每回合可用 1 动作或附赠动作（附赠修正 -1/-2，5 环）射向 12m 内一点，3m 范围敏捷豁免失败受 \" + p + \" 钢特殊伤害、成功 -2；最多 \" + (ring >= 4 ? 7 : 5) + \" 条光束\" + (ring >= 3 ? \"（每多蓄力 1 回合 +3 条）\" : \"\") + \"。\", { turns: 10, unit: \"round\" })\nhint(\"破灭之愿：已开始专注；2 环起回合开始获得 \" + p + \" 威力钢护盾（修正 \" + (ring >= 5 ? \"-1 且专注结束后持续至战斗结束\" : \"-2\") + \"），护盾未溢出时受伤不触发专注豁免；5 环可消耗 1 附赠动作 +3 次光束使下一招式获得强化（请手动选择）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qi-yuan",
    "name": "祈愿",
    "description": "1 环 90→165 一般治疗（12m，目标可为自己）：给予 1 回合祈愿状态，结束时（目标下回合开始）回复 90→165 治疗量；2 环可延长至 3 回合，每多 1 回合治疗修正 +2；4 环可附赠/反应提前结束（按 1 回合）；5 环目标 HP ≤ 50% 时修正 +1；6 环溢出转为等量护盾（不叠加现有护盾）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "一般",
      "costPP": 30
    },
    "params": [
      {
        "key": "持续回合",
        "label": "祈愿状态持续回合数（1–3；每多 1 回合治疗修正 +2）",
        "type": "number",
        "default": 1
      },
      {
        "key": "立即触发",
        "label": "4 环：立即结束祈愿状态并回复（按 1 回合收益，不享受 2 环加成）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "祈愿",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 0,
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
        "code": "const p = [0, 90, 105, 130, 145, 155, 165][ring] || 90\nconst dur = Math.max(1, Math.min(3, Math.floor(Number(持续回合) || 1)))\nconst mod = ring >= 5 && ring >= 2 ? 0 : 0\nfor (const t of targets) {\n  if (ring >= 4 && 立即触发) {\n    let m = 0\n    if (ring >= 5 && t.hp / Math.max(1, t.maxHP) <= 0.5) m += 1\n    heal(t, p, { modifier: m })\n  } else {\n    status(t, \"祈愿\", dur)\n    hint(t.name + \"：获得祈愿状态 \" + dur + \" 回合（每多 1 回合治疗修正 +2，5 环低血 +1；6 环溢出转护盾）。\")\n  }\n}"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.hasStatus(\"祈愿\")) {\n  const rem = target.status(\"祈愿\")\n  if (rem <= 1) {\n    const p = [0, 90, 105, 130, 145, 155, 165][ring] || 90\n    let m = ring >= 2 ? Math.max(0, rem - 1) * 2 : 0\n    if (ring >= 5 && target.hp / Math.max(1, target.maxHP) <= 0.5) m += 1\n    heal(target, p, { modifier: m })\n    removeStatus(target, \"祈愿\")\n  } else removeStatus(target, \"祈愿\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qi-xiang-qiu",
    "name": "气象球",
    "description": "1 环 70（3 环 110）一般特殊（12m 受威胁）：若环境存在选定天气（≥5 层）则触发对应属性与额外效果并伤害修正 +1：暴晒→火+2层炎热；下雨→水+2潮湿；下雪/冰雹→冰+2寒冷；沙尘暴→岩石+2干燥；起风/气压上升→飞行+移动力 -2m；起雾→一般+命中 -2；3 环起另可选电气场地→电+2麻痹、薄雾场地→妖精+2迷离、精神场地→超能力+2困惑、青草场地→草+束缚1回合（敏捷豁免）、幽暗场地→幽灵+2恍惚、龙之场地→龙+2畏缩。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "环境",
        "label": "触发哪个环境（无/暴晒/下雨/下雪或冰雹/沙尘暴/起风或气压上升/起雾/电气场地/薄雾场地/精神场地/青草场地/幽暗场地/龙之场地）",
        "type": "string",
        "default": "无"
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "气象球·迟滞",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -2
      },
      {
        "name": "气象球·迷雾",
        "accumulate": false,
        "stack": 2,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": -2,
        "underAttackMdf": 0
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 3 ? 110 : 70\nconst envName = String(环境 || \"无\")\nlet elem = \"一般\"\nlet active = false\nif (envName === \"暴晒\" && (Number(env.get(\"暴晒\")) || 0) >= 5) { active = true; elem = \"火\" }\nelse if (envName === \"下雨\" && (Number(env.get(\"下雨\")) || 0) >= 5) { active = true; elem = \"水\" }\nelse if (envName === \"下雪或冰雹\" && Math.max(Number(env.get(\"下雪\")) || 0, Number(env.get(\"冰雹\")) || 0, Number(env.get(\"下雪\")) || 0) >= 5) { active = true; elem = \"冰\" }\nelse if (envName === \"沙尘暴\" && (Number(env.get(\"沙尘暴\")) || 0) >= 5) { active = true; elem = \"岩石\" }\nelse if (envName === \"起风或气压上升\" && Math.max(Number(env.get(\"起风\")) || 0, Number(env.get(\"气压上升\")) || 0) >= 5) { active = true; elem = \"飞行\" }\nelse if (envName === \"起雾\" && (Number(env.get(\"起雾\")) || 0) >= 5) { active = true; elem = \"一般\" }\nelse if (ring >= 3 && envName === \"电气场地\" && (Number(env.get(\"电气场地\")) || 0) >= 5) { active = true; elem = \"电\" }\nelse if (ring >= 3 && envName === \"薄雾场地\" && (Number(env.get(\"薄雾场地\")) || 0) >= 5) { active = true; elem = \"妖精\" }\nelse if (ring >= 3 && envName === \"精神场地\" && (Number(env.get(\"精神场地\")) || 0) >= 5) { active = true; elem = \"超能力\" }\nelse if (ring >= 3 && envName === \"青草场地\" && (Number(env.get(\"青草场地\")) || 0) >= 5) { active = true; elem = \"草\" }\nelse if (ring >= 3 && envName === \"幽暗场地\" && (Number(env.get(\"幽暗场地\")) || 0) >= 5) { active = true; elem = \"幽灵\" }\nelse if (ring >= 3 && envName === \"龙之场地\" && (Number(env.get(\"龙之场地\")) || 0) >= 5) { active = true; elem = \"龙\" }\nfor (const t of targets) {\n  const r = damage(t, p, { type: elem, modifier: active ? 1 : 0, upcastBonus: false })\n  if (!active || !r.hit) continue\n  if (envName === \"暴晒\") status(t, \"炎热\", 2)\n  else if (envName === \"下雨\") status(t, \"潮湿\", 2)\n  else if (envName === \"下雪或冰雹\") status(t, \"寒冷\", 2)\n  else if (envName === \"沙尘暴\") status(t, \"干燥\", 2)\n  else if (envName === \"起风或气压上升\") status(t, \"气象球·迟滞\", 10)\n  else if (envName === \"起雾\") status(t, \"气象球·迷雾\", 2)\n  else if (envName === \"电气场地\") status(t, \"麻痹\", 2)\n  else if (envName === \"薄雾场地\") status(t, \"迷离\", 2)\n  else if (envName === \"精神场地\") status(t, \"困惑\", 2)\n  else if (envName === \"青草场地\") { if (!save(t, \"敏捷\").ok) status(t, \"束缚\", 1) }\n  else if (envName === \"幽暗场地\") status(t, \"恍惚\", 2)\n  else if (envName === \"龙之场地\") status(t, \"畏缩\", 2)\n}\nhint(\"气象球：选择环境「\" + envName + \"」→ \" + (active ? \"已触发（\" + elem + \"属性，伤害修正 +1 并施加额外效果）\" : \"当前环境不满足 ≥5 层或未选择，按一般属性无额外效果结算\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qian-shui",
    "name": "潜水",
    "description": "3 环（每环 15 PP）：1 动作潜入地下水中至多 10 回合：直接攻击伤害修正 -1（不含状态伤害）、特殊隐形、可无视地面障碍移动；获得同环位「潜水：潜水突袭」；可无消耗专注隐蔽潜泳（3m 内感知对抗你的敏捷），被打出需做专注豁免难度的施法属性豁免；出水后移除。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "水",
      "costPP": 45
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "潜水",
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
        "code": "status(caster, \"潜水\", 10)\nconcentrate(caster)\nremind(\"潜水\", \"潜入地下水中至多 10 回合：特殊隐形、直接攻击伤害修正 -1、可无视地面障碍移动；获得同环位「潜水：潜水突袭」。\", { turns: 10, unit: \"round\" })\nhint(\"潜水：每环 15 PP；状态持续 10 回合（直接攻击伤害修正 -1 近似为 incomingDamageMod -1；不含状态伤害）；可无消耗解除专注隐蔽；3m 内生物感知对抗你的敏捷（DM 暗骰）可发现；受到攻击时需做专注豁免 DC 的施法属性豁免，失败被打出；出水后请手动移除「潜水」状态。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qian-shui-qian-shui-tu-xi",
    "name": "潜水：潜水突袭",
    "description": "3 环 200（每升 1 环 +10）水物理钝击（自身/触及从水下突袭，每环 15 PP）：处于特殊隐形且未被发现时命中减值无效。",
    "meta": {
      "ring": 3,
      "power": 200,
      "elemType": "水",
      "psType": "物理",
      "costPP": 45
    },
    "params": [
      {
        "key": "未被发现",
        "label": "处于潜水特殊隐形且未被发现（命中减值无效）",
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
        "code": "const p = 200 + 10 * Math.max(0, ring - 3)\nfor (const t of targets) {\n  const opts = { type: \"水\", aspect: \"钝击\", upcastBonus: false }\n  if (未被发现) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n}\nhint(\"潜水：潜水突袭：消耗每环 15 PP 从地下水中突袭；每比 3 环高 1 环威力 +10。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.re-feng",
    "name": "热风",
    "description": "3 环 115→150 火特殊（12m 指定点半径 3m，5 环 4m）：敏捷豁免失败受伤并 2 层炎热，成功 -2 且无炎热；4 环起炽热风暴留场 3 回合（回合开始/首次进入体质失败 2 层炎热；每短休 1 区域，可无消耗结束）；6 环区域视为 5 层气温上升且可不限个（不叠加）。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"火\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(t, \"炎热\", 2)\n}\nif (ring >= 4) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"炽热风暴\", radius: ring >= 5 ? 4 : 3, center: centerPt, rounds: 3, maxPerOwner: ring >= 6 ? 99 : 1 })\n  hint(\"炽热风暴区域（半径 \" + (ring >= 5 ? 4 : 3) + \"m，持续 3 回合）：回合开始/首次进入体质豁免失败 2 层炎热\" + (ring >= 6 ? \"；区域内视为 5 层气温上升；可存在多个但不叠加\" : \"；每短休仅 1 个，可无消耗结束\") + \"。\")\n}"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (zone.inZone(target, \"炽热风暴\")) {\n  if (!save(target, \"体质\").ok) status(target, \"炎热\", 2)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-tong-li",
    "name": "神通力",
    "description": "2 环 120→190 超能力特殊（12m 受威胁）：感知豁免失败受伤并 2/3 层破防，成功 -2 且无破防；3 环可选钝击/挥砍/穿刺性相；4 环失败到下下回合开始不能使用反应；5 环另智力豁免失败 3 层困惑；6 环另感知豁免失败打断专注，施法属性高于目标感知时其豁免劣势。",
    "meta": {
      "ring": 2,
      "power": 120,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "性相",
        "label": "3 环：选择伤害性相：无 / 钝击 / 挥砍 / 穿刺",
        "type": "string",
        "default": "无"
      },
      {
        "key": "施法属性更高",
        "label": "6 环：你的施法属性高于目标的感知（目标豁免劣势）",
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
        "code": "const p = [0, 0, 120, 150, 165, 180, 190][ring] || 120\nconst aspect = ring >= 3 && String(性相 || \"无\") !== \"无\" ? String(性相) : \"\"\nfor (const t of targets) {\n  const sv = save(t, \"感知\", { dis: ring >= 6 && 施法属性更高 ? 1 : 0 })\n  const opts = { type: \"超能力\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false }\n  if (aspect !== \"\") opts.aspect = aspect\n  damage(t, p, opts)\n  if (sv.ok) continue\n  status(t, \"破防\", ring >= 5 ? 3 : 2)\n  if (ring >= 4) hint(t.name + \"：到下下回合开始不能使用反应（请手动记录）。\")\n  if (ring >= 5) {\n    if (!save(t, \"智力\").ok) status(t, \"困惑\", 3)\n  }\n  if (ring >= 6) {\n    if (!save(t, \"感知\", { dis: 施法属性更高 ? 1 : 0 }).ok) hint(t.name + \"：专注被打断。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-zhi-bo-dong",
    "name": "水之波动",
    "description": "1 环 70→140 水特殊（12m 受威胁）：智力豁免失败 2 层困惑（3 环 3 层），攻击困惑目标 +0.5；2 环穿透障碍无视掩护（提示）；4 环声呐脉冲揭露目标点 3m 内隐藏目标；5 环造成伤害直接 +1 层困惑；6 环命中后敏捷豁免失败 1 分钟声呐揭露（目标攻击对其优势、周围 3m 揭露），每回合可再豁免结束。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "水之波动·声呐",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -5
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nfor (const t of targets) {\n  const mod = t.hasStatus(\"困惑\") ? 0.5 : 0\n  const r = damage(t, p, { type: \"水\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  if (!save(t, \"智力\").ok) status(t, \"困惑\", ring >= 3 ? 3 : 2)\n  if (ring >= 5) status(t, \"困惑\", 1)\n  if (ring >= 6) {\n    if (!save(t, \"敏捷\").ok) status(t, \"水之波动·声呐\", 10)\n  }\n}\nif (ring >= 2) hint(\"水之波动：2 环起可穿透障碍物，无视目标掩护。\")\nif (ring >= 4) hint(\"水之波动（4 环）：目标点周围 3m 内因隐匿/隐形的隐藏目标位置被揭露（不解除隐形，请手动标记）。\")\nif (ring >= 6) hint(\"水之波动（6 环）：声呐状态下目标无法从隐匿/隐形受益，周围 3m 持续揭露隐藏目标，且受到的所有攻击具有优势（已用受击修正 -5 近似），每回合开始可再敏捷豁免提前结束。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.si-lie-zhua",
    "name": "撕裂爪",
    "description": "3 环 100 一般物理挥砍（触及，视为徒手攻击，每回合一次）：体质豁免失败 4 层流血（上限 10 层）；当同一动作中多个攻击动作使出不小于 3 环的宝可梦招式时，可用同环位本招式（高于 3 环临时升环）替代其中一次且不额外消耗 PP。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  const r = damage(t, 100, { type: \"一般\", aspect: \"挥砍\", upcastBonus: false })\n  if (r.hit && !save(t, \"体质\").ok) {\n    const cur = t.status(\"流血\")\n    const add = cur >= 10 ? 0 : Math.min(10 - cur, 4)\n    if (add > 0) status(t, \"流血\", add)\n  }\n}\nhint(\"撕裂爪：每回合一次，视为徒手近战攻击；同一动作中多个攻击动作使出 ≥3 环宝可梦招式时，可用同环位本招式替代其中一次且不额外消耗 PP（高于 3 环按临时升环处理）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.te-xing-hu-huan",
    "name": "特性互换",
    "description": "2 环 1 动作（12m，两个目标）：互换两者身上各一个状态（持续型↔持续型、累积型↔累积型且取双方层数较小值至多 20 层；高等复原术可驱散范围；临时状态不可）；非自愿目标魅力豁免成功则失败，双方均非自愿需双方均失败；每多 1 环多互换一对。",
    "meta": {
      "ring": 2,
      "power": 0,
      "costPP": 60
    },
    "params": [
      {
        "key": "目标一状态",
        "label": "第一个目标身上的状态名称",
        "type": "string",
        "default": "诅咒"
      },
      {
        "key": "目标二状态",
        "label": "第二个目标身上的状态名称",
        "type": "string",
        "default": "诅咒"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "if (targets.length < 2) {\n  hint(\"特性互换：请依次选择两个目标。\")\n} else {\n  const a = targets[0]\n  const b = targets[1]\n  const s1 = String(目标一状态 || \"诅咒\")\n  const s2 = String(目标二状态 || \"诅咒\")\n  const l1 = a.status(s1)\n  const l2 = b.status(s2)\n  if (l1 <= 0 || l2 <= 0) {\n    hint(\"特性互换：两个目标各自必须拥有指定状态（\" + a.name + \" 的「\" + s1 + \"」=\" + l1 + \"，\" + b.name + \" 的「\" + s2 + \"」=\" + l2 + \"）。\")\n  } else {\n    const okA = a.code === caster.code || !save(a, \"魅力\").ok\n    const okB = b.code === caster.code || !save(b, \"魅力\").ok\n    if (okA && okB) {\n      const swap = Math.min(20, l1, l2)\n      removeStatus(a, s1, l1)\n      removeStatus(b, s2, l2)\n      status(a, s2, swap)\n      status(b, s1, swap)\n      hint(\"特性互换：已交换 \" + a.name + \" 的「\" + s1 + \"」(\" + l1 + \") 与 \" + b.name + \" 的「\" + s2 + \"」(\" + l2 + \")，各按 \" + swap + \" 层结算（同类型状态、至多 20 层）。\")\n    } else hint(\"特性互换失败：至少一方魅力豁免成功。\")\n  }\n}\nhint(\"特性互换：每比 2 环多 1 环可多互换一对；持续型只能与持续型互换，累积型只能与累积型互换（请手动核对类型与高等复原术范围）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tiao-xin",
    "name": "挑衅",
    "description": "1 环（1 附赠动作，基础 3m）：目标智力豁免失败进入来自你的「被挑衅」1 回合（3 环 2 回合、5 环 3 回合）：使用普通攻击/职业种族动作/招式法术时必须以你或自己为目标（范围效应须能影响你或自己）；每回合开始可再智力豁免解除（首个自身回合开始不能豁免）。3 环可改用 1 动作范围嘲讽 2.5m；4 环 6m；5 环可专注 10 回合，目标每回合开始豁免劣势且对你的攻击劣势，专注结束立即移除；6 环 12m，且范围内有人攻击你后可用 1 反应对其使用。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "恶",
      "costPP": 30
    },
    "params": [
      {
        "key": "范围嘲讽",
        "label": "3 环：使用 1 动作嘲讽 2.5m 内所有目标",
        "type": "bool",
        "default": false
      },
      {
        "key": "专注强化",
        "label": "5 环：对单个目标保持专注至多 10 回合（豁免劣势、对你攻击劣势、不自然消失）",
        "type": "bool",
        "default": false
      },
      {
        "key": "反应施放",
        "label": "6 环：在范围内有人攻击你后以 1 反应对其使用",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "被挑衅",
        "accumulate": false,
        "stack": 1,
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
        "code": "const dur = ring >= 5 ? 3 : ring >= 3 ? 2 : 1\nconst focusOn = ring >= 5 && 专注强化 && !范围嘲讽\nlet hitAny = false\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (!save(t, \"智力\").ok) {\n    status(t, \"被挑衅\", dur)\n    hitAny = true\n    hint(t.name + \"：被挑衅 \" + dur + \" 回合（来自你）；期间必须以你或自己为目标，每回合开始可智力豁免解除（获得后的首个自身回合开始不能豁免）。\")\n  }\n}\nif (focusOn && hitAny) {\n  concentrate(caster)\n  remind(\"挑衅·专注强化\", \"专注至多 10 回合：受挑衅目标每回合开始豁免劣势、对你的攻击劣势，且「被挑衅」不自然消失；专注结束立即移除。\", { turns: 10, unit: \"round\" })\n}\nif (反应施放 && ring >= 6) resource(caster, \"reaction\", -1)\nelse if (范围嘲讽 && ring >= 3) resource(caster, \"action\", -1)\nif (范围嘲讽) hint(\"挑衅（3 环范围）：需使用 1 个动作，嘲讽施法点周围 2.5m 内所有目标（请选中）。\")\nif (反应施放) hint(\"挑衅（6 环反应）：当施法范围内有人对你攻击后，可消耗 1 个反应对其使用本招式。\")\nhint(\"挑衅：距离 \" + (ring >= 6 ? 12 : ring >= 4 ? 6 : 3) + \"m；每升一环豁免 DC +1；同一角色同时只能被一个嘲讽效应影响。\" + (ring >= 3 && !范围嘲讽 ? \"3 环起可改用 1 个动作施放。\" : \"\"))"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  for (const c of allCreatures()) {\n    removeStatusBySource(c, { caster: caster.code, move: moveName })\n  }\n  hint(\"挑衅专注结束：目标「被挑衅」状态立即移除。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.iron-defense",
    "name": "铁壁",
    "description": "1 环起（每短休 1 次）：物防 +45（3 环 +55，5 环 +65），并获得种族等级层「刚毅」。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "1": 1,
        "2": 2,
        "4": 3
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "种族等级",
        "label": "获取本招式的种族等级",
        "type": "number",
        "default": 1
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "铁壁回避",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -10
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"2 环每短休 2 次，4 环每短休 3 次。\")\nconst boost = ring >= 5 ? 65 : ring >= 3 ? 55 : 45\nconst fortify = ring >= 6 ? Math.floor(Math.max(0, 种族等级) * 2) : Math.max(0, 种族等级)\nfor (const t of targets) {\n  levelMod(t, \"物防\", boost)\n  if (fortify > 0) {\n    removeStatus(t, \"刚毅\")\n    status(t, \"刚毅\", fortify)\n    remind(\"铁壁刚毅\", \"刚毅持续 \" + (ring >= 6 ? \"1 分钟（10 轮）\" : \"3 回合\") + \"，多次使用仅刷新时间不叠加。\", { turns: ring >= 6 ? 10 : 3, unit: \"round\" })\n  }\n  if (ring >= 3) status(t, \"铁壁回避\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tou-lan",
    "name": "偷懒",
    "description": "4 环（1 动作或 1 附赠动作，自身）：治疗自身 165 威力；若使用附赠动作，治疗修正 -1。",
    "meta": {
      "ring": 4,
      "power": 165,
      "elemType": "一般",
      "costPP": 120
    },
    "params": [
      {
        "key": "附赠动作",
        "label": "改用 1 个附赠动作施放（治疗修正 -1）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const mod = 附赠动作 ? -1 : 0\nif (附赠动作) resource(caster, \"bonusAction\", -1)\nheal(caster, 165, { modifier: mod })\nhint(\"偷懒：治疗自身 165 威力\" + (mod !== 0 ? \"（附赠动作施放，治疗修正 -1）\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tun-xia",
    "name": "吞下",
    "description": "1 动作（能量蓄积衍生）：给予自身对应威力的治疗（继承能量蓄积的属性一致加成与攻击加值），消耗全部储存的能量并结束专注；能量蓄积 4 环起可改为对 12m 内一个生物使用（治疗修正 -0.5）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "一般",
      "costPP": 90
    },
    "params": [
      {
        "key": "能量威力",
        "label": "本次吞下的治疗威力（取能量蓄积的威力，按环位/储存层数填写）",
        "type": "number",
        "default": 0
      },
      {
        "key": "喂食友方",
        "label": "4 环：改为对 12m 内一个生物使用（治疗修正 -0.5）",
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
        "code": "const p = Math.max(1, Number(能量威力) || 0)\nconst feed = ring >= 4 && 喂食友方\nif (feed) {\n  for (const t of targets) heal(t, p, { modifier: -0.5 })\n  hint(\"吞下：对 12m 内目标治疗 \" + p + \" 威力（治疗修正 -0.5）。\")\n} else {\n  heal(caster, p, {})\n  hint(\"吞下：治疗自身 \" + p + \" 威力。\")\n}\nif (caster.concentrating) endConcentrate(caster)\nhint(\"吞下：已消耗全部「储存的能量」层数并结束对能量蓄积的专注（属性一致加成与攻击加值继承能量蓄积）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wan-ni-ba",
    "name": "玩泥巴",
    "description": "1 环 1 动作 6m：目标敏捷豁免失败获得 5 层干燥（3 环 10 层，5 环 20 层且成功也 2 层）；友方可主动失败；可选自身周围 3m（失败 5 层，成功无）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "地面",
      "costPP": 30
    },
    "params": [
      {
        "key": "自身周围",
        "label": "改为自身周围 3m 范围（失败 5 层，成功无；占 1 动作）",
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
      "side": "any",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "if (自身周围) {\n  for (const t of targets) {\n    if (t.code === caster.code) continue\n    if (!save(t, \"敏捷\").ok) status(t, \"干燥\", 5)\n  }\n  hint(\"玩泥巴：自身周围 3m 内所有目标（请选中）。\")\n} else {\n  const lay = ring >= 5 ? 20 : ring >= 3 ? 10 : 5\n  for (const t of targets) {\n    const sv = save(t, \"敏捷\")\n    if (!sv.ok) status(t, \"干燥\", lay)\n    else if (ring >= 5 && t.code !== caster.code) status(t, \"干燥\", 2)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wan-shui",
    "name": "玩水",
    "description": "1 环 1 动作 6m：目标敏捷豁免失败获得 5 层潮湿（3 环 10 层，5 环 20 层且成功也 2 层）；友方可主动失败；3 环? 可选自身周围 3m（失败 5 层，成功无）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "水",
      "costPP": 30
    },
    "params": [
      {
        "key": "自身周围",
        "label": "改为自身周围 3m 范围（失败 5 层，成功无；占 1 动作）",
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
      "side": "any",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "if (自身周围) {\n  for (const t of targets) {\n    if (t.code === caster.code) continue\n    if (!save(t, \"敏捷\").ok) status(t, \"潮湿\", 5)\n  }\n  hint(\"玩水：自身周围 3m 内所有目标（请选中）。\")\n} else {\n  const lay = ring >= 5 ? 20 : ring >= 3 ? 10 : 5\n  for (const t of targets) {\n    const sv = save(t, \"敏捷\")\n    if (!sv.ok) status(t, \"潮湿\", lay)\n    else if (ring >= 5 && t.code !== caster.code) status(t, \"潮湿\", 2)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wu-li-qu-nao",
    "name": "无理取闹",
    "description": "2 环 1 动作（12m）：目标智力豁免失败进入「无理取闹」10 回合：除跳跃、普通攻击、协助、推撞、临时武器攻击等基础动作外，其招式与法术均受「每短休一次」限制；每回合开始可再智力豁免结束，结束时移除限制。剧情：纠缠他人的魅力技术检定优势。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "恶",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "无理取闹",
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
        "code": "for (const t of targets) {\n  if (!save(t, \"智力\").ok) {\n    status(t, \"无理取闹\", 10)\n    hint(t.name + \"：进入「无理取闹」10 回合——除基础动作外招式/法术均变为每短休一次；每回合开始可再智力豁免（成功立即结束并移除限制，请手动处理）。\")\n  }\n}\nhint(\"无理取闹剧情效果：进行纠缠他人的魅力技术检定时使用可获得优势（可选择是否产生实际效果，请手动记录）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xi-fa",
    "name": "戏法",
    "description": "2 环 1 动作（12m，两个目标可为自身）：交换其中一个目标与另一个目标同一项能力变化等级（物攻/物防/特攻/特防）；非自愿目标可魅力豁免抵抗，双方均未通过才生效；每比 2 环多 1 环多交换一项能力（各需单独豁免）。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "超能力",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const stats = [\"物攻\", \"物防\", \"特攻\", \"特防\"]\nconst cnt = Math.min(4, Math.max(1, ring - 1))\nif (targets.length < 2) {\n  hint(\"戏法：请依次选择两个目标（可以是自己）。\")\n} else {\n  const a = targets[0]\n  const b = targets[1]\n  for (let i = 0; i < cnt; i++) {\n    const st = stats[i]\n    const okA = a.code === caster.code || !save(a, \"魅力\").ok\n    const okB = b.code === caster.code || !save(b, \"魅力\").ok\n    if (okA && okB) {\n      const la = levelOf(a, st)\n      const lb = levelOf(b, st)\n      if (la !== lb) {\n        levelMod(a, st, lb - la)\n        levelMod(b, st, la - lb)\n      }\n      hint(\"戏法：已交换 \" + a.name + \" 与 \" + b.name + \" 的「\" + st + \"」能力变化等级（\" + la + \" ↔ \" + lb + \"）。\")\n    } else {\n      hint(\"戏法：\" + st + \" 交换失败（至少一方魅力豁免成功）。\")\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xin-hao-guang-shu",
    "name": "信号光束",
    "description": "1 环 80→140 虫特殊（12m 受威胁）：2 环起受伤者敏捷豁免失败 +2 层信息素；3 环智力豁免失败 +2 层困惑；4 环起受伤者下下回合开始前，来自你的下一次攻击获得优势；5 环受伤者直接 +1 层信息素与 +1 层困惑；6 环该次攻击无视阻挡与掩护（弹道/光束类自动寻路，如同魔法飞弹）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "虫",
      "psType": "特殊",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"虫\", upcastBonus: false })\n  if (r.damage <= 0) continue\n  if (ring >= 2 && !save(t, \"敏捷\").ok) status(t, \"信息素\", 2)\n  if (ring >= 3 && !save(t, \"智力\").ok) status(t, \"困惑\", 2)\n  if (ring >= 5) {\n    status(t, \"信息素\", 1)\n    status(t, \"困惑\", 1)\n  }\n  if (ring >= 4) hint(t.name + \"：直到其下下回合开始，其受到的来自你的下一次攻击获得优势\" + (ring >= 6 ? \"；若该攻击为飞行弹射物/单体能量光束等，只要施法范围内存在命中路径即可无视阻挡与掩护自动寻路命中（如同魔法飞弹）\" : \"\") + \"。\")\n}\nhint(\"剧情：可无害使用本招式传递信息（每环位至多 30 个汉字或 100 个字母，目标智力至少 6）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-shi-bao-ji",
    "name": "岩石爆击",
    "description": "1 环（6m 受威胁）：连续发射 1+1d4（4 环 2+1d4）颗岩石，每颗 25→50 岩石物理钝击（每升一环 +5）；2 环连续攻击中至少 4 次原始掷骰 ≥10（5 环起为掷骰结果 ≥10）且伤害>0 则目标体质豁免失败昏迷 1 回合；3 环 ≥1 次伤害则体质豁免失败干燥=受击次数；6 环对目标周围 1.5m 其他目标同威力 -1（仅伤害）。",
    "meta": {
      "ring": 1,
      "power": 25,
      "elemType": "岩石",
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
        "code": "const p = 25 + 5 * (ring - 1)\nconst count = (ring >= 4 ? 2 : 1) + randInt(1, 4)\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (t.code === caster.code) continue\n  if (i > 0 && !(ring >= 6)) continue\n  if (i > 0) {\n    damage(t, p, { type: \"岩石\", aspect: \"穿刺\", modifier: -1, upcastBonus: false })\n    continue\n  }\n  let hits = 0\n  let high = 0\n  for (let k = 0; k < count; k++) {\n    const nat = rollAttackNatural()\n    const r = damage(t, p, { type: \"岩石\", aspect: \"钝击\", natural: nat, upcastBonus: false })\n    if (r.damage > 0) {\n      hits++\n      if (ring >= 5 ? Number(r.rawRoll) >= 10 : nat >= 10) high++\n    }\n  }\n  if (ring >= 2 && high >= 4 && !save(t, \"体质\").ok) status(t, \"昏迷\", 1)\n  if (ring >= 3 && hits > 0 && !save(t, \"体质\").ok) status(t, \"干燥\", hits)\n}\nhint(\"岩石爆击：向单一目标发射 \" + count + \" 颗岩石（每颗 \" + p + \" 威力）；6 环对目标周围 1.5m 其他目标（列表其余目标）造成同威力 -1 穿刺伤害。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-shi-feng-suo",
    "name": "岩石封锁",
    "description": "1 环 65（2 环 85）岩石物理钝击（6m 受威胁）：敏捷豁免失败陷入倒地；2 环可选对未占据空间创造 1m×1m×2m 实心岩石障碍物（HP 为你最大 HP 一半，复制战斗数据，岩石属性，阻挡视线提供掩护，长休后消失；每比 2 环高两环可多创造 1 个，相距不超 6m）。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "岩石",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "障碍形态",
        "label": "2 环：不攻击，改为对 6m 内未占据空间创造实心岩石障碍物",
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
        "code": "const p = ring >= 2 ? 85 : 65\nif (ring >= 2 && 障碍形态) {\n  const count = 1 + Math.floor(Math.max(0, ring - 2) / 2)\n  hint(\"岩石封锁（障碍形态）：在 6m 内未被占据空间创造 \" + count + \" 个 1m×1m×2m 实心岩石障碍物（相互距离不超 6m；阻挡视线并提供掩护，斜向连接也无法直接穿过）。障碍物 HP/最大 HP 为你最大 HP 的一半、PP 0、复制你的战斗数据、岩石属性（含岩石抗性易伤与钝击易伤）；长休后消失；可在自己回合无消耗直接破坏。\")\n} else {\n  for (const t of targets) {\n    if (t.code === caster.code || isAlly(caster, t)) continue\n    damage(t, p, { type: \"岩石\", aspect: \"钝击\", upcastBonus: false })\n    if (!save(t, \"敏捷\").ok) status(t, \"倒地\", 1)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-fan",
    "name": "燕返",
    "description": "1 环 85→175 飞行物理挥砍（触及，原始掷骰至少 5）：2 环可选力量/敏捷施法，敏捷时可二连斩（每次修正 -2）；3 环有劣势则无视、有优势则命中减值无效；4 环可突进 3m 后再攻击（可返回）；5 环体质失败 2 层流血（上限 5）；6 环力量施法暴击骰 +10，敏捷施法突进无借机且路径目标修正 -4（二连斩为 -6）。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "敏捷施法",
        "label": "2 环：选择敏捷作为施法关键属性",
        "type": "bool",
        "default": false
      },
      {
        "key": "二连斩",
        "label": "2 环敏捷施法：斩切 2 次（每次伤害修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "有优势",
        "label": "3 环：本次攻击最终具有优势（命中减值无效）",
        "type": "bool",
        "default": false
      },
      {
        "key": "突进",
        "label": "4 环：消耗等量移动力突进至目标（3m / 9m）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环路径",
        "label": "6 环敏捷施法：突进路径上其余目标视为被攻击（修正 -4，二连斩 -6）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst dex = ring >= 2 && 敏捷施法\nconst doubleHit = dex && 二连斩\nconst hits = doubleHit ? 2 : 1\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (i > 0 && !(ring >= 6 && dex && 六环路径 && 突进)) continue\n  let mod = doubleHit ? -2 : 0\n  if (i > 0) mod += doubleHit ? -6 : -4\n  const opts = { type: \"飞行\", aspect: \"挥砍\", naturalFloor: 5, modifier: mod, upcastBonus: false }\n  if (ring >= 3 && 有优势) opts.ignoreMissPenalty = true\n  if (ring >= 6 && !dex) opts.critRollBonus = 10\n  if (ring >= 6 && dex && 突进) opts.ignoreMissPenalty = true\n  for (let h = 0; h < hits; h++) {\n    const r = damage(t, p, opts)\n    if (r.hit && ring >= 5) {\n      if (!save(t, \"体质\").ok) {\n        const cur = t.status(\"流血\")\n        const add = cur >= 5 ? 0 : Math.min(5 - cur, 2)\n        if (add > 0) status(t, \"流血\", add)\n      }\n    }\n  }\n}\nif (ring >= 2) hint(\"燕返：2 环可选力量/敏捷施法；敏捷施法可二连斩（每次伤害修正 -2）。\")\nif (ring >= 4 && 突进) hint(\"燕返：4 环突进 3m（6 环敏捷施法无借机），可消耗等量移动力返回初始位置；6 环敏捷施法突进可穿过生物并攻击路径目标（修正 -4，二连斩 -6）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yao-huang-wu",
    "name": "摇晃舞",
    "description": "3 环：1 动作 + 1m 移动力，自身 12m 内所有能看见你的目标智力豁免失败进入混乱 1 回合，成功获得 5 层困惑；若你拥有 ≥10 层困惑，目标豁免劣势且混乱 2 回合；若你处于混乱，目标豁免 -2 劣势且混乱 3 回合。可在使用前主动获得至多 5 层（6 环 10 层）困惑；6 环被混乱的目标临时获得 3 环摇晃舞使用能力。剧情：表演检定优势。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "一般",
      "costPP": 90
    },
    "params": [
      {
        "key": "预先困惑",
        "label": "使用前主动获得困惑层数（3 环至多 5，6 环至多 10；0=不获得）",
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
      "range": 12,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "resource(caster, \"mov\", -1)\nconst maxPre = ring >= 6 ? 10 : 5\nconst pre = Math.min(maxPre, Math.max(0, Math.floor(Number(预先困惑) || 0)))\nif (pre > 0) {\n  status(caster, \"困惑\", pre)\n  hint(\"摇晃舞：使用前主动获得 \" + pre + \" 层困惑（无视负面状态抗性；若因此转化为混乱则自动成功，本招式仍可正常使出）。\")\n}\nconst confused = caster.hasStatus(\"混乱\")\nconst highConf = caster.status(\"困惑\") >= 10\nconst dis = confused ? 2 : highConf ? 1 : 0\nconst dur = confused ? 3 : highConf ? 2 : 1\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (!save(t, \"智力\", { dis: dis }).ok) {\n    status(t, \"混乱\", dur)\n    if (ring >= 6) hint(t.name + \"：混乱期间临时获得 3 环「摇晃舞」使用能力。\")\n  } else {\n    status(t, \"困惑\", 5)\n  }\n}\nhint(\"摇晃舞：自身 12m 范围内所有能看见你的目标（请选中）；当前自身混乱=\" + (confused ? \"是\" : \"否\") + \"、困惑 \" + caster.status(\"困惑\") + \" 层 → 目标豁免劣势 \" + dis + \"，混乱持续 \" + dur + \" 回合。剧情效果：表演检定时使用可无害化并使表演检定获得优势（请手动记录）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ye-ren",
    "name": "叶刃",
    "description": "1 环 75→130 草物理挥砍（触及）：攻击具有优势；3 环起非暴击获得 1 层「叶刃：锋锐」（6 环最多 3 层，暴击则失去全部），每层额外 +1 优势；4 环敏捷豁免失败物防 -20；5 环普通攻击命中被降物防目标额外 -10；6 环每层锋锐暴击掷骰 +3；2 环预备自动获普通攻击。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "草",
      "psType": "物理",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "叶刃：锋锐",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 0,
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
        "code": "const p = [0, 75, 85, 100, 110, 120, 130][ring] || 75\nconst maxStack = ring >= 6 ? 3 : 1\nconst stacks = Math.min(maxStack, Number(caster.status(\"叶刃：锋锐\")) || 0)\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"草\", aspect: \"挥砍\", adv: 1 + stacks, upcastBonus: false }\n  if (ring >= 6 && stacks > 0) opts.critRollBonus = 3 * stacks\n  const r = damage(t, p, opts)\n  if (ring >= 3) {\n    if (r.crit) {\n      if (caster.hasStatus(\"叶刃：锋锐\")) removeStatus(caster, \"叶刃：锋锐\")\n    } else {\n      const cur = Number(caster.status(\"叶刃：锋锐\")) || 0\n      if (cur < maxStack) status(caster, \"叶刃：锋锐\", 1)\n    }\n  }\n  if (ring >= 4 && !save(t, \"敏捷\").ok) levelMod(t, \"物防\", -20)\n}\nif (ring >= 2) hint(\"2 环起：预备本招式时自动获得相同环位的固有招式「叶刃：普通攻击」，解除预备时移除。\")\nif (ring >= 5) hint(\"5 环：叶刃：普通攻击命中被本招式附加物防下降的目标时，额外使其获得可叠加的物防 -10。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ye-ren-pu-tong-gong-ji",
    "name": "叶刃：普通攻击",
    "description": "2 环 110→175 草物理挥砍（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "草",
      "psType": "物理",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  damage(t, p, { type: \"草\", aspect: \"挥砍\", upcastBonus: false })\n}\nhint(\"叶刃：普通攻击：视为一次近战徒手或近战武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yin-se-xuan-feng",
    "name": "银色旋风",
    "description": "1 环 50→110（虫特殊，自身 3m；2 环 6m 可指定中心、4 环 12m，1 动作）：攻击施法范围内除你外目标；DC 99 施法属性技术检定成功则物攻/物防/特攻/特防 +35 且移动力 +2m 1 分钟（每长休 1 次，6 环失败后 DC 累计 -20）；3 环敏捷豁免失败 2 层信息素（6 环 5 层）；5 环可起风 8 层 3 回合。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "虫",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "产生起风",
        "label": "5 环：使用后产生 60m 范围指定方向 8 层起风（3 回合；你与友方不受射程减半与困难地形影响）",
        "type": "bool",
        "default": false
      },
      {
        "key": "重置DC",
        "label": "6 环：本次检定成功时是否触发增益并重置 DC 至 99（不勾选则不触发也不重置）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "银色旋风DC",
        "label": "当前长休内的技术检定 DC（初始 99，6 环失败可累计 -20）",
        "scope": "caster",
        "initial": 99,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 50, 70, 80, 90, 100, 110][ring] || 50\nconst rad = ring >= 4 ? 12 : ring >= 2 ? 6 : 3\nhint(\"银色旋风：施法点 \" + rad + \"m 范围内除你之外的所有目标（2 环起可指定中心点；中心不是自身时受受威胁影响；4 环起可选择任意目标不受影响）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  damage(t, p, { type: \"虫\", upcastBonus: false })\n  if (ring >= 3 && !save(t, \"敏捷\").ok) status(t, \"信息素\", ring >= 6 ? 5 : 2)\n}\nconst dc = Number(vars.银色旋风DC) || 99\nconst ck = check(caster, castStat, { dc: dc })\nif (ck.ok) {\n  if (ring < 6 || 重置DC) {\n    levelMod(caster, \"物攻\", 35)\n    levelMod(caster, \"物防\", 35)\n    levelMod(caster, \"特攻\", 35)\n    levelMod(caster, \"特防\", 35)\n    hint(\"银色旋风：技术检定成功（\" + ck.total + \" / DC \" + dc + \"）→ 物攻、物防、特攻、特防 +35，1 分钟内移动力 +2m（每长休只能获得一次）。\")\n    if (ring >= 6) vars.银色旋风DC = 99\n  } else {\n    hint(\"银色旋风：技术检定成功但选择不触发增益（DC 不重置）。\")\n  }\n} else {\n  if (ring >= 6) {\n    vars.银色旋风DC = Math.max(10, dc - 20)\n    hint(\"银色旋风 6 环：检定失败（\" + ck.total + \" / DC \" + dc + \"），直到下一次长休本次技术检定 DC -20 → 下次 DC \" + vars.银色旋风DC + \"。\")\n  } else {\n    hint(\"银色旋风：技术检定失败（\" + ck.total + \" / DC \" + dc + \"），未获得增益（不消耗长休次数）。\")\n  }\n}\nif (ring >= 5 && 产生起风) {\n  env.set(\"起风\", 8)\n  remind(\"银色旋风起风\", \"60m 范围起风 8 层（指定方向，3 回合）；你与友方不受实体飞行物射程减半与困难地形影响。\", { turns: 3, unit: \"round\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ying-huo",
    "name": "萤火",
    "description": "2 环（每短休 2 次）1 动作：自身特攻 +55。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "虫",
      "costPP": 60,
      "maxCharge": 2,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "levelMod(caster, \"特攻\", 55)\nhint(\"萤火：自身特攻 +55。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ying-cheng",
    "name": "硬撑",
    "description": "2 环 85→130 一般物理（触及，近战武器攻击，性相随武器）：自身每 2 层负面累积状态 +0.1、每 1 种负面持续状态 +1（上限 +1.5，4 环 +2.5）；3 环加值 ≥+0.5 时命中减值无效；5 环攻击时忽略自身负面状态带来的劣势/减值；6 环每低 10% HP 修正 +0.1。剧情：不攻击时使一次体质豁免优势。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "负面累积层数",
        "label": "自身常见负面累积型状态总层数（高等复原术范围）",
        "type": "number",
        "default": 0
      },
      {
        "key": "负面持续种数",
        "label": "自身常见负面持续型状态种类数（高等复原术范围）",
        "type": "number",
        "default": 0
      },
      {
        "key": "性相",
        "label": "当前近战武器伤害性相（挥砍/穿刺/钝击）",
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
        "code": "const p = [0, 0, 85, 100, 115, 125, 130][ring] || 85\nconst layers = Math.max(0, Math.floor(Number(负面累积层数) || 0))\nconst kinds = Math.max(0, Math.floor(Number(负面持续种数) || 0))\nconst cap = ring >= 4 ? 2.5 : 1.5\nlet bonus = Math.min(cap, Math.floor(layers / 2) * 0.1 + kinds * 1)\nif (ring >= 6) {\n  const miss = Math.max(0, Math.floor((1 - caster.hp / Math.max(1, caster.maxHP)) / 0.1))\n  bonus = Math.round((bonus + miss * 0.1) * 10) / 10\n}\nconst aspect = String(性相 || \"钝击\")\nfor (const t of targets) {\n  const opts = { type: \"一般\", aspect: aspect, modifier: bonus, upcastBonus: false }\n  if (ring >= 3 && bonus >= 0.5) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n}\nhint(\"硬撑：伤害修正 +\" + bonus + \"（上限 \" + cap + \"，6 环另计低血）；视为近战武器攻击。剧情：不攻击时可使一次体质豁免获得优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yu-zhou-li-liang",
    "name": "宇宙力量",
    "description": "2 环（每短休 1 次，3 环 2 次、5 环 3 次，自身）：物防、特防 +35（4 环 +45）并获得 85（4 环 115）威力护盾（体质）；6 环任选额外效应：物攻 +25 / 特攻 +25 / 移动力 +2m 3 回合 / 护盾威力 155。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "一般",
      "costPP": 60,
      "maxCharge": 1,
      "maxChargeByRing": {
        "3": 2,
        "5": 3
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "六环效果",
        "label": "6 环：额外效应「物攻」/「特攻」/「移动力」/「护盾」",
        "type": "string",
        "default": "护盾"
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "宇宙力量·轻身",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 2
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const buff = ring >= 4 ? 45 : 35\nlet sp = ring >= 4 ? 115 : 85\nconst extra = ring >= 6 ? String(六环效果) : \"无\"\nif (extra === \"护盾\") sp = 155\nlevelMod(caster, \"物防\", buff)\nlevelMod(caster, \"特防\", buff)\nshield(caster, sp, { power: true, type: \"一般\", mod: \"体质\" })\nif (extra === \"物攻\") levelMod(caster, \"物攻\", 25)\nif (extra === \"特攻\") levelMod(caster, \"特攻\", 25)\nif (extra === \"移动力\") status(caster, \"宇宙力量·轻身\", 3)\nhint(\"宇宙力量：物防、特防 +\" + buff + \"，获得 \" + sp + \" 威力护盾（一般，体质）\" + (extra !== \"无\" && extra !== \"护盾\" ? \"；6 环额外效应：\" + extra : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yu-mao-wu",
    "name": "羽毛舞",
    "description": "1 环（每短休 1 次，2 环 2 次、4 环 3 次）1 动作 + 1m 移动力（12m）：指定点半径 2m（3 环 3m）力量豁免失败物攻 -35（5 环 -45）；6 环失败另粘附羽毛 1 分钟（移动力 -4m、隐身也被揭露，可动作力量豁免或协助解除）。剧情：表演检定优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "飞行",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "2": 2,
        "4": 3
      },
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "羽毛粘附",
        "accumulate": false,
        "stack": 10,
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
        "code": "resource(caster, \"mov\", -1)\nconst down = ring >= 5 ? -45 : -35\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"力量\").ok) {\n    levelMod(t, \"物攻\", down)\n    if (ring >= 6) status(t, \"羽毛粘附\", 10)\n  }\n}\nhint(\"羽毛舞：12m 内指定点半径 \" + (ring >= 3 ? 3 : 2) + \"m 内所有目标（请选中）；力量豁免失败物攻 \" + down + (ring >= 6 ? \"，并粘附羽毛 1 分钟（移动力 -4m、隐身被揭露；动作力量豁免/协助解除）。\" : \"。\") + \"剧情效果：舞蹈可使表演检定获得优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zha-gen",
    "name": "扎根",
    "description": "2 环 85→130 专注至多 1 分钟：施放时及每回合开始治疗自身；2 环不能主动移动、敏捷豁免劣势、力量/体质豁免优势并视为掩护；3 环改为移动消耗 +1 倍；4 环视为阻挡视线的障碍物为后方队友提供掩护；5 环不再有敏捷豁免劣势；6 环专注豁免额外 +1 优势、触及内友方视为接受掩护；被击退可额外力量豁免抵抗，被强制移动/传送结束专注。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "草",
      "costPP": 60
    },
    "params": [],
    "vars": [
      {
        "key": "扎根环位",
        "label": "扎根生效环位（0=未生效）",
        "scope": "caster",
        "initial": 0,
        "min": 0,
        "max": 6,
        "lifetime": "encounter"
      }
    ],
    "statuses": [
      {
        "name": "扎根",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "abilitySaveMdf": {
          "力量": 1,
          "体质": 1
        }
      },
      {
        "name": "扎根·定身",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "cannotMove": true,
        "abilitySaveMdf": {
          "力量": 1,
          "体质": 1,
          "敏捷": -1
        }
      },
      {
        "name": "扎根·缠足",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "abilitySaveMdf": {
          "力量": 1,
          "体质": 1,
          "敏捷": -1
        }
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 85, 100, 115, 125, 130][ring] || 85\nconcentrate(caster)\nvars.扎根环位 = ring\nif (ring === 2) status(caster, \"扎根·定身\", 1)\nelse if (ring < 5) status(caster, \"扎根·缠足\", 1)\nelse status(caster, \"扎根\", 1)\nheal(caster, p, {})\nhint(\"扎根：专注至多 1 分钟；施放时及每回合开始治疗自身 \" + p + \" 威力。2 环不能主动移动；3–4 环移动消耗 +1 倍；5 环起不再有敏捷豁免劣势。力量/体质豁免优势；视为拥有掩护（4 环起视为阻挡视线的障碍物，为后方队友提供掩护；6 环触及内友方视为接受掩护）。被击退时可额外力量豁免抵抗；被强制移动/传送将中止专注；回合外可主动使用 1 个反应提前结束专注。\")"
      },
      {
        "on": "onTurnStart",
        "code": "const r0 = Number(vars.扎根环位) || 0\nif (r0 > 0) {\n  const p0 = [0, 0, 85, 100, 115, 125, 130][r0] ?? 85\n  heal(caster, p0, {})\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  vars.扎根环位 = 0\n  removeStatus(caster, \"扎根\")\n  removeStatus(caster, \"扎根·定身\")\n  removeStatus(caster, \"扎根·缠足\")\n  hint(\"扎根：专注已结束，移除扎根状态。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chang-hao",
    "name": "长嚎",
    "description": "1 环（一般，自身，1 动作，每短休 1 次；2 环 2 次、4 环 3 次）：自身及 3m（5 环 6m）内听得见的友方物攻 +25（3 环 +35）；5 环 6m 内听得见的敌方感知豁免失败物攻 -25；6 环可选移除移动力下降并获 1 倍移动力 1 回合、或驱散一组负面状态、或使敌方额外恐慌 2 回合。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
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
        "key": "六环效果",
        "label": "6 环效果：不使用 / 移动力 / 驱散 / 恐慌（三选一）",
        "type": "string",
        "default": "不使用"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const up = ring >= 3 ? 35 : 25\nconst rad = ring >= 5 ? 6 : 3\nhint(\"长嚎：自身及 \" + rad + \"m 内听得见你的友方目标；5 环起 \" + rad + \"m 内听得见你的敌方目标需感知豁免。\")\nfor (const t of targets) {\n  const ally = t.code === caster.code || isAlly(caster, t)\n  if (ally) {\n    levelMod(t, \"物攻\", up)\n  } else if (ring >= 5) {\n    if (!save(t, \"感知\").ok) {\n      levelMod(t, \"物攻\", -25)\n      if (ring >= 6 && 六环效果 === \"恐慌\") hint(\"长嚎 6 环：\" + t.name + \" 对你在 2 回合内恐慌（每回合开始额外感知豁免）。\")\n    }\n  }\n}\nif (ring >= 6) {\n  if (六环效果 === \"移动力\") hint(\"长嚎 6 环：你与友方移除所有移动力下降状态（不含寄生种子类附属效果），并各获得 1 倍移动力 1 回合。\")\n  else if (六环效果 === \"驱散\") hint(\"长嚎 6 环：你与友方驱散睡眠/瞌睡、混乱/困惑、震慑/畏缩、恐慌/恍惚、魅惑/迷离与失能状态。\")\n  else if (六环效果 === \"恐慌\") hint(\"长嚎 6 环：未通过感知豁免的敌方额外获得 2 回合对你的恐慌（须在豁免结果前决定）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhen-qi-quan",
    "name": "真气拳",
    "description": "4 环：1 附赠动作 + 每环 15 PP 专注蓄力至多 2 回合；保持到下一回合后可用 1 动作 + 每环 30 PP 挥拳造成 310（5 环 335、6 环 350）威力格斗物理钝击（徒手）；专注期间每受一次非状态伤害使最终伤害修正 -1（5 环 -0.8），累计 -4 打断；6 环最终修正 > -1 时攻击优势。",
    "meta": {
      "ring": 4,
      "power": 310,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 120
    },
    "params": [
      {
        "key": "蓄力",
        "label": "消耗 1 附赠动作 + 每环 15 PP 专注蓄力（不攻击）",
        "type": "bool",
        "default": false
      },
      {
        "key": "释放",
        "label": "消耗 1 动作 + 每环 30 PP 挥出蓄力拳",
        "type": "bool",
        "default": false
      },
      {
        "key": "受击次数",
        "label": "蓄力期间受到的非状态伤害次数",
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
        "code": "const p = [0, 0, 0, 0, 310, 335, 350][ring] || 310\nif (蓄力 && !释放) {\n  resource(caster, \"bonusAction\", -1)\n  concentrate(caster)\n  hint(\"真气拳：消耗 1 附赠动作与每环 15 PP 开始专注蓄力；下回合可用 1 动作 + 每环 30 PP 挥拳；每受一次非状态伤害最终修正 -\" + (ring >= 5 ? \"0.8\" : \"1\") + \"，累计 -4 专注打断。\")\n} else if (释放) {\n  const hits = Math.max(0, Math.floor(Number(受击次数) || 0))\n  const mod = Math.round(-hits * (ring >= 5 ? 0.8 : 1) * 10) / 10\n  if (mod <= -4) {\n    hint(\"真气拳：蓄力期间受击累计修正 \" + mod + \" ≤ -4，专注被打断，无法挥拳。\")\n  } else {\n    for (const t of targets) {\n      const opts = { type: \"格斗\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n      if (ring >= 6 && mod > -1) opts.adv = 1\n      damage(t, p, opts)\n    }\n    endConcentrate(caster)\n    hint(\"真气拳：释放（每环 30 PP），伤害修正 \" + mod + \"。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhong-zi-ji-guan-qiang",
    "name": "种子机关枪",
    "description": "1 环 25（2 环 30、3 环 35）草物理穿刺 × (1+1d4，4 环 2+1d4，+连发层数) 颗（6m/18m，超射程劣势）：2 环可耗 6m 移动力使本次攻击优势；3 环起获得「种子机关枪：连发」状态（最多 4 层，6 环 5 层，未使用次回合开始清空）；5 环连发时种子穿透（每穿透 1 目标修正 -2，最多穿透层数目标）。",
    "meta": {
      "ring": 1,
      "power": 25,
      "elemType": "草",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "消耗移动力",
        "label": "2 环：消耗 6m 移动力使本次攻击获得优势",
        "type": "bool",
        "default": false
      },
      {
        "key": "穿透",
        "label": "5 环：连发时种子穿透至后续目标（每穿透 1 目标修正 -2）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "种子机关枪·连发",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "maxStack": 5
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 3 ? 35 : ring >= 2 ? 30 : 25\nconst layers = ring >= 5 && 穿透 ? caster.status(\"种子机关枪·连发\") : 0\nlet hits = (ring >= 4 ? 2 : 1) + randInt(1, 4) + (ring >= 3 ? caster.status(\"种子机关枪·连发\") : 0)\nlet advN = 0\nif (ring >= 2 && 消耗移动力) { resource(caster, \"mov\", -6); advN = 1 }\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (i > 0 && !(ring >= 5 && 穿透 && i <= layers)) continue\n  for (let h = 0; h < hits; h++) {\n    const opts = { type: \"草\", aspect: \"穿刺\", modifier: i > 0 ? -2 * i : 0, upcastBonus: false }\n    if (advN > 0) opts.adv = advN\n    damage(t, p, opts)\n  }\n}\nif (ring >= 3) status(caster, \"种子机关枪·连发\", 1)\nhint(\"种子机关枪：共 \" + hits + \" 颗种子（\" + p + \" 威力）；\" + (ring >= 5 && 穿透 ? \"连发穿透最多 \" + layers + \" 个后续目标（列表其余目标，每穿透 1 个修正 -2）。\" : \"\") + \"6m/18m（6 环 12m/30m），超常规射程攻击劣势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhuo-liu",
    "name": "浊流",
    "description": "3 环 70+45（4 环 75+50、5 环 85+55、6 环 90+60）水+所选属性特殊（前方 5m 宽 3m，5 环 7m 宽 5m）：敏捷豁免失败受两段伤害并命中 -1 1 分钟，成功 -2 无命中下降；4 环起失败额外按属性施加效果（水→3 潮湿、地面→倒地、毒→3 中毒、酸→3 腐蚀，各自体质/力量豁免）；6 环可选两种属性并施加两个效应。",
    "meta": {
      "ring": 3,
      "power": 70,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "属性1",
        "label": "3 环选择属性（水/地面/毒/酸；6 环为第一属性）",
        "type": "string",
        "default": "水"
      },
      {
        "key": "属性2",
        "label": "6 环：第二属性",
        "type": "string",
        "default": "水"
      },
      {
        "key": "不伤友方",
        "label": "5 环：不再影响友方角色",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "浊流·命中下降",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": -1,
        "underAttackMdf": 0
      }
    ],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "line",
      "range": 3,
      "width": 5,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p1 = [0, 0, 0, 70, 75, 85, 90][ring] || 70\nconst p2 = [0, 0, 0, 45, 50, 55, 60][ring] || 45\nconst a1 = String(属性1 || \"水\")\nconst a2 = ring >= 6 ? String(属性2 || \"水\") : a1\nconst e1 = ring >= 6 ? a1 : \"水\"\nfor (const t of targets) {\n  if (ring >= 5 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p1, { type: e1, noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  damage(t, p2, { type: a2, noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"浊流·命中下降\", 10)\n    if (ring >= 4) {\n      if (a1 === \"水\" && !save(t, \"体质\").ok) status(t, \"潮湿\", 3)\n      else if (a1 === \"地面\" && !save(t, \"力量\").ok) status(t, \"倒地\", 1)\n      else if (a1 === \"毒\" && !save(t, \"体质\").ok) status(t, \"中毒\", 3)\n      else if (a1 === \"酸\" && !save(t, \"体质\").ok) status(t, \"腐蚀\", 3)\n      if (ring >= 6 && a2 !== a1) {\n        if (a2 === \"水\" && !save(t, \"体质\").ok) status(t, \"潮湿\", 3)\n        else if (a2 === \"地面\" && !save(t, \"力量\").ok) status(t, \"倒地\", 1)\n        else if (a2 === \"毒\" && !save(t, \"体质\").ok) status(t, \"中毒\", 3)\n        else if (a2 === \"酸\" && !save(t, \"体质\").ok) status(t, \"腐蚀\", 3)\n      }\n    }\n  }\n}\nhint(\"浊流：前方 \" + (ring >= 5 ? \"7m 宽 5m\" : \"5m 宽 3m\") + \" 远区域（请选中）；属性：「\" + a1 + (ring >= 6 ? \" + \" + a2 : \"\") + \"」。\")\nif (ring >= 6) hint(\"浊流（6 环）：不再受受威胁影响。\")"
      }
    ]
  }
]
