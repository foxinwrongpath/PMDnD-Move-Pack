/**
 * PMDnD 官方招式包 · 第九世代（69 式）
 * 由 v2.0.0 batch-00~45 及原分类文件按《招式手册》章节归档整理。
 */
import type { MoveProgram } from '../../ir'

export const GEN9_MOVES: MoveProgram[] = [
  {
    "schema": 2,
    "id": "official.bing-xuan",
    "name": "冰旋",
    "description": "2 环 50→85 冰物理钝击（4m，4 环 6m、6 环 12m；1 动作 + 等量移动力）：冲撞路径上所有目标，不受受威胁影响；可消除覆盖的普通/背景场地状态（敏捷对抗施法者，无施术者 DC 10）；3 环起冲撞范围变「滑冰地表」（DC = 法术豁免 DC，持续至长休，其上移动力 0.5 倍且不会因该地表倒地）；5 环范围宽度 +2m 且滑冰上移动不触发借机；6 环体质豁免失败 +5 层寒冷、滑冰上冲撞获得优势。",
    "meta": {
      "ring": 2,
      "power": 50,
      "elemType": "冰",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "在滑冰地表冲撞",
        "label": "6 环：在滑冰地表上冲撞（本招式攻击获得优势）",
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
        "code": "const p = [0, 0, 50, 65, 70, 80, 85][ring] || 50\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"冰\", aspect: \"钝击\", ignoreMissPenalty: true, upcastBonus: false }\n  if (ring >= 6 && 在滑冰地表冲撞) opts.adv = 1\n  damage(t, p, opts)\n  if (ring >= 6 && !save(t, \"体质\").ok) status(t, \"寒冷\", 5)\n}\nhint(\"冰旋：向 \" + (ring >= 6 ? \"12m\" : ring >= 4 ? \"6m\" : \"4m\") + \" 内冲撞至多该距离（消耗等量移动力），路径上所有目标（宽度为你占地宽度）受伤害；冲撞将影响路径上的普通场地状态，覆盖背景场地中心也可消除：\" + (ring >= 5 ? \"5 环起滑冰地表宽度为你占地宽度 +2m\" : \"3 环起冲撞范围变为滑冰地表（DC = 法术豁免 DC，持续至长休，其上移动力消耗 0.5 倍且不会因该地表倒地，4 环预备时体操自动成功）\") + \"；对每种场地状态进行一次敏捷对抗检定（无施术者 DC 10）成功则消除。\" + (ring >= 5 ? \"5 环：你在滑冰地表上移动不会触发借机攻击。\" : \"\") + (ring >= 6 ? \"6 环：滑冰地表上冲撞可 180 度掉头重复冲撞同一目标（需先冲锋至少 3m）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chong-pu",
    "name": "虫扑",
    "description": "1 环 70→140（虫物理钝击，3m/5 环 6m，1 动作 + 3m 移动力）：直线跳跃至多 3m（3 环距 4m、5 环 6m）不招致借机，3 环起不受受威胁影响；力量豁免失败倒地（先判定）；感知豁免失败移动力 -2m 5 回合（6 环 -4m），4 环起额外 5 层恍惚（6 环 8 层）且对恍惚目标 +0.5；6 环可用攻击动作、对倒地目标感知豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "6": ["action", "attackAction"]
      }
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "虫扑·减速",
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
        "name": "虫扑·重减速",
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
    "aim": {
      "shape": "line",
      "range": 6,
      "width": 1,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst rng = ring >= 5 ? 6 : ring >= 3 ? 4 : 3\nhint(\"虫扑：消耗 1 动作与 3m 移动力，直线跳跃至多 \" + rng + \"m，不招致借机攻击\" + (ring >= 3 ? \"；不受受威胁影响\" : \"\") + \"；仅当跳跃未被中途物体拦截时受重力加速度系数影响。\")\nfor (const t of targets) {\n  if (ring >= 2 && !save(t, \"力量\").ok) status(t, \"倒地\", 1)\n  const svOpts = {}\n  if (ring >= 6 && t.hasStatus(\"倒地\")) svOpts.dis = 1\n  const okS = save(t, \"感知\", svOpts).ok\n  const opts = { type: \"虫\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 3) opts.ignoreMissPenalty = true\n  if (ring >= 4 && t.hasStatus(\"恍惚\")) opts.modifier = 0.5\n  damage(t, p, opts)\n  if (!okS) {\n    status(t, ring >= 6 ? \"虫扑·重减速\" : \"虫扑·减速\", 5)\n    if (ring >= 4) status(t, \"恍惚\", ring >= 6 ? 8 : 5)\n  }\n}\nif (ring >= 6) hint(\"6 环：可用攻击动作施放；被本招式附加倒地的目标对本招式感知豁免劣势，减速变为 -4m、恍惚 8 层。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-sao-chu",
    "name": "大扫除",
    "description": "2 环（1 动作，自身）：清理 3m（4 环 4m、6 环 6m）半径内所有陷阱、替身类效果与普通场地状态（每个进行敏捷对抗检定）；每成功清理 1 个获得可叠加物攻 +10（6 环 +15）；4 环获得移动力 +2m 3 回合（每清理 1 个额外 +1m）；6 环可位移至范围内任一可到达地点（不招致借机）。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "costPP": 60
    },
    "params": [
      {
        "key": "清理数量",
        "label": "成功清理的陷阱/场地/替身数量",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "大扫除·轻身",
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
        "code": "const count = Math.max(0, Math.floor(Number(清理数量) || 0))\nconst gain = ring >= 6 ? 15 : 10\nconst rad = ring >= 6 ? 6 : ring >= 4 ? 4 : 3\nif (count > 0) levelMod(caster, \"物攻\", gain * count)\nif (ring >= 4) status(caster, \"大扫除·轻身\", 3)\nhint(\"大扫除：清理自身 \" + rad + \"m 半径内所有陷阱、替身类效果与普通场地状态——对每个目标进行一次敏捷对抗检定（对抗施法者施法关键属性，无施法者由 DM 设定），成功则解除/清除（失败不会触发陷阱）。成功清理 \" + count + \" 个 → 物攻 +\" + (gain * count) + \"（可叠加）\" + (ring >= 4 ? \"；获得移动力 +\" + (2 + count) + \"m，持续 3 回合（多次仅保留一个）\" : \"\") + \"。\" + (ring >= 6 ? \"6 环：使用后可消耗等量移动力位移至招式范围内任一可到达地点（不招致借机攻击）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-zai-nan",
    "name": "大灾难",
    "description": "3 环 170→215 恶特殊（12m 受威胁，点周围 3m）：每目标各进行敏捷、体质、感知豁免一次——通过 1 次伤害 -2、通过 2 次 -6、通过 3 次不受伤害；HP 大于一半时三次豁免均劣势；4 环可选黯蚀伤害；5 环受伤者额外感知豁免失败按未通过次数 +3 层恍惚（全未通过则改为恐慌 1 回合并强制离开区域）；6 环自动触发且全未通过触发时范围扩至 5m 且修正 +1。",
    "meta": {
      "ring": 3,
      "power": 170,
      "elemType": "恶",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "黯蚀属性",
        "label": "4 环：改为造成黯蚀属性伤害（属性一致加成随之变为黯蚀）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环全未通过触发",
        "label": "6 环：有目标前三次豁免均未通过（范围扩至 5m 且伤害修正 +1）",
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
        "code": "const p = [0, 0, 0, 170, 190, 200, 215][ring] || 170\nconst elem = ring >= 4 && 黯蚀属性 ? \"黯蚀\" : \"恶\"\nconst fullFail = ring >= 6 && 六环全未通过触发\nconst rad = fullFail ? 5 : 3\nhint(\"大灾难：12m 内指定点周围 \" + rad + \"m 范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const svOpts = {}\n  if (t.hpRatio > 0.5) svOpts.dis = 1\n  let fails = 0\n  if (!save(t, \"敏捷\", svOpts).ok) fails++\n  if (!save(t, \"体质\", svOpts).ok) fails++\n  if (!save(t, \"感知\", svOpts).ok) fails++\n  if (fails === 0) continue\n  const mod = (fails === 2 ? -2 : fails === 1 ? -6 : 0) + (fullFail ? 1 : 0)\n  damage(t, p, { type: elem, noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (ring >= 5) {\n    const trigger = ring >= 6 || !save(t, \"感知\").ok\n    if (trigger) {\n      if (fails === 3) {\n        status(t, \"恐慌\", 1)\n        hint(t.name + \"：三次豁免全未通过 → 恐慌 1 回合（期间自身回合开始若处于伤害区域内，必须用足够移动力沿最短安全路线离开，期间只能跳跃/疾走/撤离）。\")\n      } else {\n        status(t, \"恍惚\", fails * (ring >= 6 ? 5 : 3))\n      }\n    }\n  }\n}\nif (fullFail) hint(\"6 环：有目标前三次豁免均未通过 → 伤害范围扩大至 5m 且本次伤害修正 +1（每次施放仅生效一次）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-guang-shu",
    "name": "电光束",
    "description": "1 环（每环 15 PP）1 附赠动作：专注至多 2 回合蓄力；湿度上升 <5 时获得 1 回合「电光束·准备」；准备消失后可施放对应环位「电光束：发射」并结束专注；2/4 环进入专注时特攻低于基准向基准 +15/+25；3 环可跳准备但专注结束失去电 STAB 1 分钟；5 环电气场地 ≥5 层免准备；6 环进入时 12m 内敌方体质失败目盲 1 回合。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "电",
      "costPP": 15
    },
    "params": [
      {
        "key": "跳过准备",
        "label": "3 环：电 STAB≥30 时跳过准备状态（专注结束失去电 STAB 1 分钟）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "电光束·准备",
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
        "code": "resource(caster, \"bonusAction\", -1)\nconcentrate(caster)\nconst humid = (Number(env.get(\"湿度上升\")) || 0) >= 5\nconst field = (Number(env.get(\"电气场地\")) || 0) >= 5\nconst skip = ring >= 3 && 跳过准备\nif (!humid && !field && !skip && ring < 5) status(caster, \"电光束·准备\", 1)\nif (ring >= 2) {\n  const cur = levelOf(caster, \"特攻\")\n  const base = levelBaseOf(caster, \"特攻\")\n  if (cur < base) levelMod(caster, \"特攻\", Math.min(ring >= 4 ? 25 : 15, base - cur))\n}\nif (ring >= 6) {\n  for (const t of targets) {\n    if (t.code === caster.code || isAlly(caster, t)) continue\n    if (!save(t, \"体质\").ok) status(t, \"目盲\", 1)\n  }\n}\nif (skip && ring >= 3) {\n  stabMod(caster, \"电\", -30)\n  remind(\"电光束·电 STAB 恢复\", \"跳过准备消耗电 STAB，持续 1 分钟（按 -30 计）。\", { turns: 10, unit: \"round\" })\n}\nhint(\"电光束：每环 15 PP + 1 附赠动作；进入专注至多 2 回合；\" + (humid || field ? \"当前湿度/电气场地满足，无准备状态。\" : \"无准备状态时可施放「电光束：发射」并结束专注。\") + (ring >= 6 ? \"6 环闪光：12m 内可见敌方体质失败目盲 1 回合（请选中）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-guang-shu-fa-she",
    "name": "电光束：发射",
    "description": "1 环 110→215 电特殊（前方 1m 宽 12m，5 环 3m 宽 20m，不受受威胁）：敏捷豁免失败受伤、成功 -2；2/4/6 环失败 +2/3/5 层麻痹；3 环每层湿度上升 +0.1 修正（每 5 层效应强度 +2，与电气场地取高）。",
    "meta": {
      "ring": 1,
      "power": 110,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 15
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
        "code": "if (caster.hasStatus(\"电光束·准备\")) warn(\"「电光束·准备」尚未结束（需等待准备状态消失或满足环境/跳过条件后方可发射）。\")\nconst p = [0, 110, 125, 155, 180, 200, 215][ring] || 110\nconst humid = Number(env.get(\"湿度上升\")) || 0\nconst mod = ring >= 3 ? Math.round(Math.min(20, humid) * 0.1 * 10) / 10 : 0\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"电\", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (ring >= 2 && !sv.ok) status(t, \"麻痹\", ring >= 6 ? 5 : ring >= 4 ? 3 : 2)\n}\nif (caster.concentrating) endConcentrate(caster)\nhint(\"电光束：发射：前方 \" + (ring >= 5 ? \"3m 宽 20m\" : \"1m 宽 12m\") + \" 远所有目标（已自动结束专注）；不受受威胁影响；3 环湿度修正 +\" + mod + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-guang-shuang-ji",
    "name": "电光双击",
    "description": "2 环 85→115 电物理钝击 ×2 次（触及，4 环 3m）：使用后失去全部电属性一致加成 1 分钟（4 环 5 回合；每回合使用电 STAB 种族招式额外流逝 1 回合）；3 环每次命中体质失败 5 层麻痹（6 环 10 层）；5 环失败且未失能则失能 1 回合；6 环可选生成 6m 5 层电气场地至 STAB 恢复；需电 STAB ≥30。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "电",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "生成电气场地",
        "label": "6 环：以目标脚下为中心生成 6m 5 层电气场地（至电 STAB 恢复）",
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
        "code": "const p = [0, 0, 85, 90, 100, 110, 115][ring] || 85\nfor (const t of targets) {\n  for (let i = 0; i < 2; i++) {\n    const r = damage(t, p, { type: \"电\", aspect: \"钝击\", upcastBonus: false })\n    if (!r.hit) continue\n    if (ring >= 3) {\n      const sv = save(t, \"体质\")\n      if (!sv.ok) {\n        status(t, \"麻痹\", ring >= 6 ? 10 : 5)\n        if (ring >= 5 && !t.hasStatus(\"失能\")) status(t, \"失能\", 1)\n      }\n    }\n  }\n}\nstabMod(caster, \"电\", -30)\nremind(\"电光双击·电 STAB 恢复\", \"失去全部电属性一致加成（按 -30 计，可按实际调整），持续 \" + (ring >= 4 ? \"5 回合（每回合使用电 STAB 种族招式额外流逝 1 回合）\" : \"1 分钟\") + \"。\", { turns: ring >= 4 ? 5 : 10, unit: \"round\" })\nif (ring >= 6 && 生成电气场地) {\n  const centerPt = targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"电气场地\", radius: 6, center: centerPt, rounds: 10, maxPerOwner: 1 })\n  env.set(\"电气场地\", 5)\n}\nhint(\"电光双击：需电属性一致加成 ≥30；使用后失去电 STAB（已扣 -30，4 环 5 回合，6 环可生成电气场地）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.duan-wei",
    "name": "断尾",
    "description": "2 环（每短休 1 次）：1 动作或即将受击时 1 反应，消耗 25% 最大 HP 制造持续 10 回合的尾巴替身（HP=25% 最大 HP，PP=0，跟随你移动并模仿动作；敌人以 d20≥11 才命中你本体，否则击中替身）。4 环可用附赠动作移动替身并共享其感官、可转移给友方；6 环替身可接受治疗（修正 -6）且不再因距离或无所依附而消失。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "costPP": 60,
      "maxCharge": 1,
      "chargeAt": "每短休",
      "actionCostByRing": {
        "4": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "反应施放",
        "label": "即将受到攻击时使用 1 个反应施放",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "断尾替身HP",
        "label": "尾巴替身当前 HP",
        "scope": "caster",
        "initial": 0,
        "min": 0,
        "max": 9999,
        "lifetime": "encounter"
      }
    ],
    "statuses": [
      {
        "name": "断尾",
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
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const cost = Math.max(1, Math.floor(caster.maxHP * 0.25))\nresource(caster, \"hp\", -cost)\nvars.断尾替身HP = cost\nstatus(caster, \"断尾\", 10)\nhint(\"断尾：消耗 \" + cost + \" HP（最大 HP 25%），制造持续 10 回合的尾巴替身（HP=\" + cost + \"，PP=0）；敌人瞄准你时投 d20，结果 ≥11 才命中你，否则击中替身（请手动选择目标并扣替身 HP）。替身同步你的战斗数据，不提供受威胁、不主动攻击、不受心智效应影响，无法恢复 HP/PP。\")\nif (ring >= 4) hint(\"断尾（4 环）：可用 1 附赠动作移动替身至多其移动力距离；可获得替身周围感官；替身可转移给相邻友方（无友方依附则消失）。\")\nif (ring >= 6) hint(\"断尾（6 环）：替身可回复 HP 但治疗修正 -6；距离超过 1.5m 或无所依附也不会消失，经过/友方进入其空间可重新依附。\")\nif (反应施放) {\n  resource(caster, \"reaction\", -1)\n  hint(\"断尾：已按 1 个反应施放。\")\n}"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && caster.hasStatus(\"断尾\")) {\n  const hp = Number(vars.断尾替身HP) || 0\n  if (hp > 0) hint(\"断尾：本次攻击需 d20 ≥ 11 才命中你本体，否则击中尾巴替身（当前替身 HP \" + hp + \"，请手动结算）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fen-nu-zhi-quan",
    "name": "愤怒之拳",
    "description": "1 环 65→130 幽灵物理钝击（触及）：每层「怨念拳锋」使伤害修正 +0.1（6 环 +0.2，上限 +2/+4）；本场战斗每次被一整个招式攻击后叠 1 层（多段算一次；4 环每段各 1 层；2 环负面非伤害招式、5 环状态伤害也可叠层），每回合开始自然 -1 层（6 环不再衰减），短/长休与战斗开始结束时清零。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "幽灵",
      "psType": "物理",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "怨念拳锋",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "maxStack": 30
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 65, 85, 100, 115, 125, 130][ring] || 65\nconst stack = caster.status(\"怨念拳锋\")\nconst rate = ring >= 6 ? 0.2 : 0.1\nconst cap = ring >= 3 ? 4 : 2\nconst mod = Math.min(cap, Math.round(stack * rate * 10) / 10)\nfor (const t of targets) {\n  damage(t, p, { type: \"幽灵\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n}\nif (stack > 0) hint(\"愤怒之拳：当前「怨念拳锋」\" + stack + \" 层 → 伤害修正 +\" + mod + \"（上限 +\" + cap + \"）。\")\nhint(\"愤怒之拳：本场战斗每次受到一整个招式的攻击叠 1 层（4 环起多段每个攻击掷骰各 1 层）；2 环负面非伤害招式与 5 环状态伤害也可叠层（请手动补层）；每回合开始自然 -1 层\" + (ring >= 6 ? \"（6 环已取消自然衰减）\" : \"\") + \"；短/长休或战斗开始结束时清空（请手动清除）。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && attacker && attacker.code !== caster.code) {\n  status(caster, \"怨念拳锋\", 1)\n}"
      },
      {
        "on": "onTurnStart",
        "code": "if (ring < 6 && caster.hasStatus(\"怨念拳锋\")) removeStatus(caster, \"怨念拳锋\", 1)"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fu-chou",
    "name": "复仇",
    "description": "1 环（每短休 1 次，3 环 2 次、5 环 3 次，1 动作）：对目标进行一次普通攻击并额外附带 100（3 环 155、5 环 190）威力恶物理伤害（性相跟随该次普通攻击）；只能对自上回合起对你直接造成过伤害（3 环起含干扰/负面招式）的目标使用；5 环命中过的目标濒死/死亡时回复 1 次使用次数。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "3": 2,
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
        "code": "const p = ring >= 5 ? 190 : ring >= 3 ? 155 : 100\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"恶\", aspect: \"钝击\", upcastBonus: false })\n}\nhint(\"复仇：该次普通攻击额外附带 \" + p + \" 威力恶属性物理伤害（伤害性相跟随该次普通攻击）。仅可对自上回合起对你直接造成过伤害\" + (ring >= 3 ? \"或使用过干扰/负面法术与招式\" : \"\") + \"的目标使用；使用过后需目标再次满足条件才可再次使用。\" + (ring >= 5 ? \"5 环：被本招式命中过的目标进入濒死或死亡时回复一次使用次数（不能超过上限；每目标每长休一次）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fu-sheng-qi-dao",
    "name": "复生祈祷",
    "description": "5 环 130（6 环 140）治疗（12m，1 动作）：治疗濒死目标，脱离濒死时不丢动作且可立即解除倒地；可额外耗 1 附赠 + 1 反应 + 全部剩余移动力改为 3m 范围所有濒死目标（修正 -2），之后强制结束回合且至下回合开始检定豁免劣势、受攻击优势；6 环可对非濒死生物改为赋予 1 回合「自动复活」。",
    "meta": {
      "ring": 5,
      "power": 130,
      "elemType": "无属性",
      "costPP": 150
    },
    "params": [
      {
        "key": "额外资源群体",
        "label": "额外消耗 1 附赠 + 1 反应 + 本回合剩余移动力：3m 范围内所有濒死目标治疗（修正 -2）并强制结束回合",
        "type": "bool",
        "default": false
      },
      {
        "key": "预先复活",
        "label": "6 环：对非濒死生物使用，赋予其 1 回合「自动复活」状态",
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
        "name": "复生祈祷·待命",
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
        "code": "const p = ring >= 6 ? 140 : 130\nif (额外资源群体) {\n  resource(caster, \"bonusAction\", -1)\n  resource(caster, \"reaction\", -1)\n  for (const t of targets) heal(t, p, { modifier: -2 })\n  hint(\"复生祈祷（群体模式）：3m 范围内所有濒死目标获得 \" + p + \" 威力治疗（修正 -2）。招式结束后你强制结束自己的回合，且直到你的下一回合开始，你所有属性检定与豁免具有劣势、受到的所有攻击具有优势。\")\n} else if (ring >= 6 && 预先复活) {\n  for (const t of targets) status(t, \"复生祈祷·待命\", 1)\n  hint(\"复生祈祷 6 环：目标获得 1 回合「自动复活」——期间其陷入濒死时自动受到一次来自你的本招式治疗效果（无需再消耗资源，即使你处于失能也可触发），随后移除；若其一次攻击的多个攻击掷骰间陷入濒死，则在攻击完全结束后再生效（前提未死亡）。\")\n} else {\n  for (const t of targets) {\n    heal(t, p, {})\n    hint(t.name + \"：获得 \" + p + \" 威力治疗；若因本招式脱离濒死状态，则不会丢失动作，且其可以选择立即解除自身的倒地状态。\")\n  }\n}\nif (ring >= 6) hint(\"6 环：你处于濒死状态时，每长休一次可对自己使用本招式。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gui-wu-zhi-guang",
    "name": "归无之光",
    "description": "1 环 70→150 龙特殊（自身前方 1m 宽 12m，2 环 3m 宽，5 环 5m 宽 20m 受威胁）：敏捷豁免失败受伤、成功修正 -2；相克修正不低于 0；3 环无视目标 >0 能力等级；4 环摧毁路径障碍/法术屏障/普通场地/困难地形；6 环命中者魅力豁免失败则所有正向能力等级向 0 变化 30。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 30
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
        "code": "const p = [0, 70, 90, 115, 125, 140, 150][ring] || 70\nhint(\"归无之光：自身前方 \" + (ring >= 5 ? \"5m 宽 20m 远\" : ring >= 2 ? \"3m 宽 12m 远\" : \"1m 宽 12m 远\") + \" 范围内所有目标（请选中范围内目标）；由属性相克带来的伤害修正不会低于 0。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"龙\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (ring >= 6 && !save(t, \"魅力\").ok) {\n    for (const stat of [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]) {\n      const cur = levelOf(t, stat)\n      if (cur > 0) levelMod(t, stat, -Math.min(30, cur))\n    }\n  }\n}\nif (ring >= 3) hint(\"3 环：攻击时无视目标 >0 的能力变化等级（均视为 0）。\")\nif (ring >= 4) hint(\"4 环：发射后直接摧毁路径上的所有普通障碍物掩体、法术屏障、普通场地状态（失序场地除外）或困难地形，甚至房间墙壁等（由 DM 裁定）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hui-nian-jian",
    "name": "悔念剑",
    "description": "2 环 85→130 火物理挥砍（触及）：造成有效伤害后回复其一半 HP；3 环可顺劈（触及两倍宽、触及范围远，所有目标，伤害修正 -1）；4 环受到伤害目标体质豁免失败 5 层灼伤；5 环可选择不回复，改为给予目标 3 层灼伤；6 环可用攻击动作施放，且治疗可转为等量护盾（多目标可叠加）。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "火",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "6": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "顺劈",
        "label": "3 环：顺劈攻击触及两倍宽/触及范围远的所有目标（伤害修正 -1）",
        "type": "bool",
        "default": false
      },
      {
        "key": "转灼伤",
        "label": "5 环：不回复 HP，改为给予目标 3 层灼伤",
        "type": "bool",
        "default": false
      },
      {
        "key": "转护盾",
        "label": "6 环：将本应回复的 HP 转为等量护盾（多目标可叠加）",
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
        "code": "const p = [0, 0, 85, 100, 115, 125, 130][ring] || 85\nconst mod = ring >= 3 && 顺劈 ? -1 : 0\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"火\", aspect: \"挥砍\", modifier: mod, upcastBonus: false })\n  if (r.damage > 0) {\n    if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"灼伤\", 5)\n    if (ring >= 5 && 转灼伤) {\n      status(t, \"灼伤\", 3)\n      hint(\"悔念剑：放弃对 \" + t.name + \" 的回复，改为给予 3 层灼伤。\")\n    } else if (ring >= 6 && 转护盾) {\n      shield(caster, r.damage / 2, true)\n      hint(\"悔念剑：将 \" + t.name + \" 的一半有效伤害 \" + (r.damage / 2) + \" 转为等量护盾。\")\n    } else {\n      heal(caster, r.damage / 2)\n    }\n  }\n}\nif (ring >= 6) hint(\"悔念剑：6 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-chu-qu",
    "name": "豁出去",
    "description": "2 环 110→175（4 环 150 / 6 环 175，火物理钝击，触及，1 动作）：自上个回合开始你有大失败则伤害修正 +1 且攻击优势，否则攻击劣势；4 环有大失败可消耗 0.5 倍移动力直线冲锋至多 6m（不招致借机）；6 环每 1 次大失败使目标获 10 层灼伤与 10 层炎热（可无视 10 层上限）。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "火",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "大失败次数",
        "label": "从上回合开始至今，你攻击掷骰/豁免/技术检定出现的大失败次数",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "dash",
      "range": 6,
      "width": 1,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 6 ? 175 : ring >= 4 ? 150 : 110\nconst failN = Number(大失败次数) || 0\nconst hasFail = failN > 0\nfor (const t of targets) {\n  const opts = { type: \"火\", aspect: \"钝击\", upcastBonus: false }\n  if (hasFail) {\n    opts.modifier = 1\n    opts.adv = 1\n  } else {\n    opts.dis = 1\n  }\n  damage(t, p, opts)\n  if (hasFail && ring >= 6) {\n    status(t, \"灼伤\", 10 * failN)\n    status(t, \"炎热\", 10 * failN)\n    hint(\"豁出去 6 环：大失败 \" + failN + \" 次 → \" + t.name + \" 获得 \" + (10 * failN) + \" 层灼伤与 \" + (10 * failN) + \" 层炎热（炎热可无视常规 10 层上限）。\")\n  }\n}\nif (hasFail && ring >= 4) hint(\"4 环：可额外消耗 0.5 倍移动力直线冲锋至多 6m 至目标身旁再攻击（不招致借机攻击）。\")\nif (!hasFail) hint(\"豁出去：自上个回合开始至今没有大失败 → 攻击劣势、无伤害修正。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-yan-shou-hu",
    "name": "火焰守护",
    "description": "2 环（每短休 1 次，与守住等价招式共用次数）1 反应：受击时进入「火焰守护」至下回合开始：回避 +20、物防/特防无法被降低；来自触及内的攻击每个攻击掷骰后攻击者体质豁免失败获得 5 层灼伤。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "火",
      "costPP": 60,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "火焰守护",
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
        "code": "status(caster, \"火焰守护\", 1)\nhint(\"火焰守护：至你下回合开始，回避 +20（以受击修正 -20 近似）、物防/特防无法被降低；来自触及内的攻击每个攻击掷骰后攻击者体质豁免失败获得 5 层灼伤（已挂载受击反应）。与守住及等价招式共用每短休次数（请手动共享）。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && target.hasStatus(\"火焰守护\") && attacker && attacker.code !== caster.code) {\n  if (distance(attacker, caster) <= 1.5) {\n    if (!save(attacker, \"体质\").ok) status(attacker, \"灼伤\", 5)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-su-zhuan-lun",
    "name": "疾速转轮",
    "description": "2 环 85→130 钢物理钝击（触及，至少耗 1m 移动力）：每多耗 1m 修正 +0.1（至多 +2）；4 环可先冲刺至多 6m 无借机；5 环本次消耗移动力 ≥10m 时攻击优势；6 环可附赠动作获得本回合 +3m 移动力且冲刺移动力也计入修正；受变圆加成；3 环可透支下回合移动力。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "6": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "消耗移动力",
        "label": "用于本招式的移动力（至少 1m；每多 1m 修正 +0.1，至多 +2）",
        "type": "number",
        "default": 1
      },
      {
        "key": "冲刺",
        "label": "4 环：先消耗移动力直线冲刺至多 6m 无借机撞击首个目标",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环附赠移动",
        "label": "6 环：消耗 1 附赠动作获得本回合 +3m 移动力，冲刺消耗全额计入修正",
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
        "code": "const p = [0, 0, 85, 100, 115, 125, 130][ring] || 85\nconst spent = Math.max(1, Number(消耗移动力) || 1)\nconst extra = ring >= 6 ? spent - 1 : spent - 1\nconst mod = Math.min(2, Math.round(Math.max(0, extra) * 0.1 * 10) / 10)\nif (ring >= 6 && 六环附赠移动) { resource(caster, \"bonusAction\", -1); resource(caster, \"mov\", 3) }\nfor (const t of targets) {\n  const opts = { type: \"钢\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n  if (ring >= 5 && spent >= 10) opts.adv = 1\n  damage(t, p, opts)\n}\nconst dashNote = ring >= 4 && 冲刺 ? \"已启用冲刺：先消耗移动力直线冲刺至多 6m 无借机撞击首个目标；\" : \"\"\nhint(\"疾速转轮：消耗 \" + spent + \"m 移动力 → 伤害修正 +\" + mod + (ring >= 5 && spent >= 10 ? \"，攻击优势\" : \"\") + \"；\" + dashNote + \"受变圆加成；3 环可透支下回合移动力（请手动扣减）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-teng-bang",
    "name": "棘藤棒",
    "description": "1 环 65→130 草物理穿刺（触及，攻击优势，近战武器普通攻击）：2 环体质豁免失败 2 层流血（上限 10）；3 环起按招式属性追加效果（草倒地/火炎热 3/水潮湿 3/岩石干燥 3；6 环 5 层且草倒地并 2 回合失移动力）；5 环目标属性抵抗时额外 +1 优势；6 环可用攻击动作。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "草",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "属性",
        "label": "本次招式的属性（影响 3/6 环额外效果）：草/火/水/岩石",
        "type": "string",
        "default": "草"
      },
      {
        "key": "属性抵抗",
        "label": "5 环：目标因属性抵抗获得抗性（额外 +1 优势）",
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
        "code": "const p = [0, 65, 85, 100, 110, 120, 130][ring] || 65\nconst attr = String(属性 || \"草\")\nconst advN = 1 + (ring >= 5 && 属性抵抗 ? 1 : 0)\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"草\", aspect: \"穿刺\", adv: advN, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"体质\").ok) {\n      const cur = t.status(\"流血\")\n      const add = cur >= 10 ? 0 : Math.min(10 - cur, 2)\n      if (add > 0) status(t, \"流血\", add)\n      if (ring >= 3) {\n        const n = ring >= 6 ? 5 : 3\n        if (attr === \"火\") status(t, \"炎热\", n)\n        else if (attr === \"水\") status(t, \"潮湿\", n)\n        else if (attr === \"岩石\") status(t, \"干燥\", n)\n        else {\n          status(t, \"倒地\", 1)\n          if (ring >= 6) hint(t.name + \"：6 环草属性效果——倒地且 2 回合内失去所有移动力。\")\n        }\n      }\n    }\n  }\n}\nif (ring >= 6) hint(\"棘藤棒：6 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-guang-xing-qun",
    "name": "晶光星群",
    "description": "2 环 20（3 环 25、4 环 35、5 环 40、6 环 40）一般特殊（12m 受威胁，目标点 1.5m，6 环 3m）：4 颗流星（5 环可附赠多射 1 颗），每颗对范围内目标敏捷豁免失败受伤、成功 -2；3 环受伤害目标攻击后体质豁免失败目盲 1 回合；4 环敏捷失败者可选附加 2 层次级复原可驱散负面状态（每颗指定一种，参数）；5 环受伤目标感知豁免失败获得 2×受伤次数层困惑；6 环不伤友方，受伤目标获「曳光弹」1 回合（下一次受击优势）。",
    "meta": {
      "ring": 2,
      "power": 20,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "每目标流星数",
        "label": "每名目标被几颗流星命中（1–5）",
        "type": "number",
        "default": 1
      },
      {
        "key": "附赠多射",
        "label": "5 环：消耗 1 附赠动作多射出 1 颗流星",
        "type": "bool",
        "default": false
      },
      {
        "key": "附加状态",
        "label": "4 环：敏捷豁免失败时附加的负面状态名称（次级复原可驱散）",
        "type": "string",
        "default": "灼伤"
      },
      {
        "key": "不伤友方",
        "label": "6 环：不对友方造成伤害与其他效果",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "曳光弹",
        "accumulate": false,
        "stack": 1,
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
        "code": "const p = [0, 0, 20, 25, 35, 40, 40][ring] || 20\nconst hits = Math.min(5, Math.max(1, Math.floor(Number(每目标流星数) || 1)))\nconst extra = ring >= 5 && 附赠多射 ? 1 : 0\nif (extra > 0) resource(caster, \"bonusAction\", -1)\nconst totalHits = Math.min(5, hits + extra)\nconst stAdd = String(附加状态 || \"灼伤\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 6 && 不伤友方 && isAlly(caster, t)) continue\n  let cnt = 0\n  let anyFailDex = false\n  for (let i = 0; i < totalHits; i++) {\n    const sv = save(t, \"敏捷\")\n    const r = damage(t, p, { type: \"一般\", aspect: \"钝击\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n    if (r.damage > 0) cnt += 1\n    if (!sv.ok) anyFailDex = true\n  }\n  if (cnt > 0) {\n    if (ring >= 3) {\n      if (!save(t, \"体质\").ok) status(t, \"目盲\", 1)\n    }\n    if (ring >= 4 && anyFailDex) status(t, stAdd, 2)\n    if (ring >= 5) {\n      if (!save(t, \"感知\").ok) status(t, \"困惑\", 2 * cnt)\n    }\n    if (ring >= 6) status(t, \"曳光弹\", 1)\n  }\n}\nhint(\"晶光星群：每颗流星目标点范围 \" + (ring >= 6 ? 3 : 1.5) + \"m；每目标受击 \" + totalHits + \" 次（5 环附赠多射：\" + (extra > 0 ? \"已使用\" : \"未使用\") + \"）；6 环受伤目标「曳光弹」1 回合内下一次受到攻击具有优势（以受击修正 -5 近似）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-guang-zhuan-zhuan",
    "name": "晶光转转",
    "description": "1 环 70→140（2 环 90、3 环 110、4 环 120、5 环 130、6 环 140）毒物理挥砍（自身触及范围，6 环 +1.5m）：敏捷豁免失败 2 层中毒（4 环 3 层）；若自身束缚/擒抱可立即以优势尝试摆脱；2 环可尝试解除一个移动力下降状态；3 环可专注至多 1 分钟持续旋转（移动消耗 +1 倍、不招致借机、力量豁免优势；范围内目标回合开始或首次进入时敏捷豁免失败受攻击）；6 环不伤友方、范围困难地形且每移动 1m 再受攻击（修正 -8）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "毒",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "专注旋转",
        "label": "3 环：攻击后对招式保持专注至多 1 分钟持续旋转",
        "type": "bool",
        "default": false
      },
      {
        "key": "解除移动下降",
        "label": "2 环：尝试以施法属性对抗解除自身一个移动力下降状态",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "晶光转转",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "abilitySaveMdf": {
          "力量": 1
        },
        "noOpportunity": true
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst reach = ring >= 6 ? 3 : 1.5\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 6 && isAlly(caster, t)) continue\n  const r = damage(t, p, { type: \"毒\", aspect: \"挥砍\", upcastBonus: false })\n  if (r.hit && !save(t, \"敏捷\").ok) status(t, \"中毒\", ring >= 4 ? 3 : 2)\n}\nhint(\"晶光转转：自身周围 \" + reach + \"m 内所有目标（请选中；6 环起不伤友方）。若你处于束缚或擒抱，可立即以优势进行一次摆脱检定（失败招式仍照常使出）。\")\nif (ring >= 2 && 解除移动下降) hint(\"晶光转转（2 环）：已尝试解除自身一个纯移动力下降状态（以施法属性对抗施加者施法关键属性，成功解除，请手动结算）。\")\nif (ring >= 3 && 专注旋转) {\n  concentrate(caster)\n  status(caster, \"晶光转转\", 10)\n  remind(\"晶光转转·专注旋转\", \"专注至多 1 分钟：保持旋转，移动力消耗 +1 倍\" + (ring >= 5 ? \"（5 环起不再增加）\" : \"\") + \"，不招致借机攻击，力量豁免优势；范围内目标回合开始或首次进入时敏捷豁免失败受 \" + p + \" 威力毒物理挥砍攻击（已挂载每回合开始结算；首次进入请手动结算）；每回合开始可尝试解除一个移动力下降状态。\", { turns: 10, unit: \"round\" })\n}\nif (ring >= 6) hint(\"晶光转转（6 环）：范围 +1.5m，不伤友方；专注时专注豁免优势，范围视为困难地形，目标每移动 1m 再受一次攻击（伤害修正 -8）。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (caster.hasStatus(\"晶光转转\") && target.code !== caster.code) {\n  const rr = ring\n  const reach = rr >= 6 ? 3 : 1.5\n  if (distance(caster, target) <= reach && !(rr >= 6 && isAlly(caster, target))) {\n    const p = [0, 70, 90, 110, 120, 130, 140][rr] ?? 70\n    if (!save(target, \"敏捷\").ok) damage(target, p, { type: \"毒\", aspect: \"挥砍\", noAttackRoll: true, upcastBonus: false })\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  removeStatus(caster, \"晶光转转\")\n  hint(\"晶光转转专注结束：停止旋转。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-jian",
    "name": "精神剑",
    "description": "2 环 1 附赠动作专注至多 1 分钟：召唤精神之剑（单手/轻型/灵巧，熟练），攻击 95→160 超能力物理挥砍并享受超能力 STAB；3 环可投掷与附赠重召；4 环可选电属性；5 环专注豁免优势；6 环命中体质失败 3 层困惑（超能力）/麻痹（电）。",
    "meta": {
      "ring": 2,
      "power": 95,
      "elemType": "超能力",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "电属性",
        "label": "4 环：改为电属性挥砍伤害（仍用超能力属性一致）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "精神剑",
        "accumulate": false,
        "stack": 10,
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
        "code": "const p = [0, 0, 95, 110, 125, 140, 160][ring] || 95\nresource(caster, \"bonusAction\", -1)\nconcentrate(caster)\nstatus(caster, \"精神剑\", 10)\nhint(\"精神剑：消耗 1 附赠动作并专注至多 1 分钟；召唤/替换武器：精神之剑（单手/轻型/灵巧，熟练），攻击造成 \" + p + \" 威力超能力物理挥砍并享受超能力属性一致加成；\" + (ring >= 4 && 电属性 ? \"已选电属性（4 环）。\" : \"\") + (ring >= 6 ? \"6 环：命中体质失败获得 3 层\" + (电属性 ? \"麻痹\" : \"困惑\") + \"。\" : \"\") + \" 3 环可投掷/附赠重召；5 环专注豁免优势。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  removeStatus(caster, \"精神剑\")\n  hint(\"精神剑专注结束：精神之剑消散。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-zao-yin",
    "name": "精神噪音",
    "description": "2 环 90→150 超能力特殊（前方 3m 锥状，5 环 5m）：感知豁免失败受伤并禁疗 2 回合（4 环 3、6 环 5；次级复原及类似可解除），成功 -2 且不禁疗；听不见自动成功；3 环失败 +2 破防；5 环不受受威胁且可选友方自动成功；6 环对已禁疗目标额外智力失败失能 1 回合。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "友方自动成功",
        "label": "5 环：友方自动通过本招式所有豁免",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "精神噪音·禁疗",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "noHeal": true
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nfor (const t of targets) {\n  if (ring >= 5 && 友方自动成功 && isAlly(caster, t)) continue\n  const had = t.hasStatus(\"精神噪音·禁疗\")\n  const sv = save(t, \"感知\")\n  damage(t, p, { type: \"超能力\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"精神噪音·禁疗\", ring >= 6 ? 5 : ring >= 4 ? 3 : 2)\n    if (ring >= 3) status(t, \"破防\", 2)\n    if (ring >= 6 && had) {\n      if (!save(t, \"智力\").ok) status(t, \"失能\", 1)\n    }\n  }\n}\nhint(\"精神噪音：前方 \" + (ring >= 5 ? 5 : 3) + \"m 锥状范围（请选中）；听不见声音的目标自动豁免成功。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-jian-tu-ji",
    "name": "巨剑突击",
    "description": "2 环 110→175 龙物理挥砍（触及）：可选鲁莽攻击（本攻击优势，但直到下回合开始敌人对你所有攻击也优势）；3 环可甩剑突进 4m（性相改穿刺、招致借机、DC 12+环 敏捷检定失败则攻击后倒地）；4 环感知豁免失败 +3 层畏缩（暴击 5 层）；5 环可用攻击动作；6 环本回合所有攻击优势可叠加至多 3。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "龙",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "鲁莽攻击",
        "label": "2/6 环：本攻击优势（直到下回合开始敌人对你所有攻击也优势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "甩剑突进",
        "label": "3 环：不耗移动力地向 4m 内目标突进（性相变穿刺，招致借机攻击）",
        "type": "bool",
        "default": false
      },
      {
        "key": "敏捷检定失败",
        "label": "3 环突进时 DC 12+环位 敏捷检定失败（攻击后倒地）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环叠加",
        "label": "6 环：本回合所有攻击优势的叠加层数（0–3）",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nconst asp = ring >= 3 && 甩剑突进 ? \"穿刺\" : \"挥砍\"\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"龙\", aspect: asp, upcastBonus: false }\n  let advN = 0\n  if (鲁莽攻击 && ring >= 2) advN += 1\n  if (ring >= 6) advN += Math.min(3, Math.max(0, Number(六环叠加) || 0))\n  if (advN > 0) opts.adv = advN\n  const r = damage(t, p, opts)\n  if (ring >= 4 && !save(t, \"感知\").ok) status(t, \"畏缩\", r.crit ? 5 : 3)\n}\nif (ring >= 3 && 甩剑突进 && 敏捷检定失败) status(caster, \"倒地\", 1)\nif (鲁莽攻击) hint(\"巨剑突击：鲁莽攻击 — 本次攻击具有优势，但直到你下一回合开始，敌人对你的所有攻击也具有优势（可与狂战士等类似效果叠加，但不能与自己叠加）。\" + (ring >= 6 ? \"6 环：改为本回合内你的所有攻击具有优势，可与自身叠加至多 3 层。\" : \"\"))\nif (ring >= 3) hint(\"3 环：可向 4m 内目标甩剑突进（不耗移动力；性相由挥砍改穿刺；招致借机攻击；DC \" + (12 + ring) + \" 敏捷检定失败则攻击后倒地）。5 环起可用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-li-chui",
    "name": "巨力锤",
    "description": "1 环（1 附赠动作 + 每环位 15 PP，自身）：举锤蓄力专注至多 2 回合（3 环 5 回合），维持到下回合可用「巨力锤：攻击」并结束专注；2 环失能类状态 +1 抗性（5 环全负面状态 +1 抗性）；3 环每多保持 1 回合伤害修正 +1（最多 +3）；4 环专注期间力量豁免优势；6 环专注豁免优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "钢",
      "costPP": 15
    },
    "params": [
      {
        "key": "保持回合数",
        "label": "3 环：已保持专注的回合数（超过 1 回合的每回合 +1 修正，最多 +3）",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const extra = ring >= 3 ? Math.max(0, Math.min(3, (Number(保持回合数) || 0))) : 0\nconcentrate(caster)\nhint(\"巨力锤：1 附赠动作 + 每环位 15 PP 举锤蓄力，专注至多 \" + (ring >= 3 ? \"5\" : \"2\") + \" 回合；维持到下一回合后可用「巨力锤：攻击」并结束专注。当前已额外保持 \" + extra + \" 回合 → 攻击伤害修正 +\" + extra + \"。\" + (ring >= 2 ? \"2 环：专注期间获得失能类（震慑/昏迷等）状态 +1 抗性。\" : \"\") + (ring >= 3 ? \"3 环：每多保持 1 回合伤害修正 +1（最多 +3）。\" : \"\") + (ring >= 4 ? \"4 环：专注期间力量豁免具有优势。\" : \"\") + (ring >= 5 ? \"5 环：获得所有常见负面累积/持续状态 +1 抗性（不与失能抗性叠加）。\" : \"\") + (ring >= 6 ? \"6 环：对本招式的专注豁免具有优势。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-li-chui-gong-ji",
    "name": "巨力锤：攻击",
    "description": "1 环 140→255 钢物理钝击（触及，1 动作，近战武器普通攻击）：2 环体质豁免失败 +3 层共振（4 环 5 层）；3 环可选横扫（前方 3m 宽 3m 远，修正 -2，6 环 -1）；5 环按蓄力修正每 +1 使触及/范围各 +1m；6 环普通形态力量失败击退 6m（每修正 +2m）。",
    "meta": {
      "ring": 1,
      "power": 140,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 0
    },
    "params": [
      {
        "key": "横扫形态",
        "label": "3 环：攻击前方 3m 宽 3m 远范围内所有目标（修正 -2，6 环 -1）",
        "type": "bool",
        "default": false
      },
      {
        "key": "蓄力修正",
        "label": "3 环：通过专注获得的伤害修正（0–3）",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "line",
      "range": 3,
      "width": 3,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 140, 155, 185, 210, 235, 255][ring] || 140\nconst charge = ring >= 3 ? Math.max(0, Math.min(3, Number(蓄力修正) || 0)) : 0\nconst sweep = ring >= 3 && 横扫形态\nconst mod = (sweep ? (ring >= 6 ? -1 : -2) : 0) + charge\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"钢\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (ring >= 2 && !save(t, \"体质\").ok) status(t, \"共振\", ring >= 4 ? 5 : 3)\n  if (!sweep && ring >= 6 && !save(t, \"力量\").ok) push(t, 6 + 2 * charge)\n}\nhint(\"巨力锤：攻击：视为一次近战武器普通攻击；当前伤害修正 \" + (mod >= 0 ? \"+\" : \"\") + mod + \"（蓄力修正 +\" + charge + \"）。\" + (sweep ? \"横扫形态：前方 \" + (3 + charge) + \"m 宽 \" + (3 + charge) + \"m 远范围。\" : \"普通形态：\" + (ring >= 5 ? \"触及范围 +\" + charge + \"m\" : \"触及内单体\") + \"。\") + (ring >= 6 && !sweep ? \"6 环：力量豁免失败击退至多 \" + (6 + 2 * charge) + \"m。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.kai-nong-pao",
    "name": "铠农炮",
    "description": "2 环 135→215（火特殊，12m 受威胁，1 动作）：目标点 3m 内所有目标敏捷豁免失败受伤并 3 层灼伤（5 环 5 层），成功修正 -2；使用后自身物防、特防 -45（可叠加）；3 环可附赠动作专注蓄力（每回合距离 +2m、半径 +1m、伤害修正 +1，至多 3 回合，发射后才降双防）；4 环起不伤友方；6 环蓄力每回合再 +5 层灼伤并给予范围内友方同威力护盾（火，魅力，修正 -2）。",
    "meta": {
      "ring": 2,
      "power": 135,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 60,
      "actionCostByRing": {
        "3": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "蓄力回合",
        "label": "3 环：已保持专注的回合数（0–3，每回合距离 +2m、半径 +1m、伤害修正 +1）",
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
      "castRange": 12
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 135, 170, 190, 200, 215][ring] || 135\nconst hold = ring >= 3 ? Math.min(3, Math.max(0, Math.floor(Number(蓄力回合) || 0))) : 0\nconst fire = ring >= 5 ? 5 : 3\nhint(\"铠农炮：目标点 \" + (3 + hold) + \"m 半径内所有目标（距离 12m+\" + (2 * hold) + \"m，伤害修正 +\" + hold + \"）。\")\nfor (const t of targets) {\n  const friendly = t.code === caster.code || isAlly(caster, t)\n  if (ring >= 4 && friendly) {\n    if (ring >= 6) shield(t, p, { power: true, type: \"火\", mod: \"魅力\", modifier: -2 })\n    continue\n  }\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"火\", modifier: (sv.ok ? -2 : 0) + hold, upcastBonus: false })\n  if (!sv.ok) status(t, \"灼伤\", fire + (ring >= 6 ? 5 * hold : 0))\n}\nlevelMod(caster, \"物防\", -45)\nlevelMod(caster, \"特防\", -45)\nhint(\"使用后自身物防、特防 -45（可叠加）。\")\nif (ring >= 3) hint(\"3 环：可用 1 附赠动作与对应 PP 专注蓄力至多 1 分钟，每保持 1 回合距离 +2m、半径 +1m、伤害修正 +1（至多 3 回合）；专注期间不降双防，发射后才降；可用 1 动作不耗 PP 发射。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.kuai-shou-huan-ji",
    "name": "快手还击",
    "description": "3 环（每短休 1 次，4 环 2 次，1 反应，触及）：即将受到触及内攻击时进行敏捷对抗检定，成功则造成 100（4 环 115、5 环 125、6 环 130）格斗物理钝击（近战徒手）；目标感知豁免失败则打断攻击（不返还资源）；5 环打断者另获震慑或超会心 1 回合；6 环可选是否尝试打断，次数耗尽仍可使用但无法打断。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "对抗成功",
        "label": "与目标施法关键属性的敏捷对抗检定成功",
        "type": "bool",
        "default": false
      },
      {
        "key": "尝试打断",
        "label": "6 环：尝试打断攻击（选择不尝试则即使命中也不消耗次数）",
        "type": "bool",
        "default": true
      },
      {
        "key": "五环状态",
        "label": "5 环：被打断目标陷入「震慑」或「超会心」1 回合",
        "type": "string",
        "default": "震慑"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 100, 115, 125, 130][ring] || 100\nconst stName = String(五环状态) === \"超会心\" ? \"超会心\" : \"震慑\"\nif (对抗成功) {\n  for (const t of targets) {\n    if (t.code === caster.code || isAlly(caster, t)) continue\n    damage(t, p, { type: \"格斗\", aspect: \"钝击\", upcastBonus: false })\n    if (ring >= 6 && !尝试打断) continue\n    if (!save(t, \"感知\").ok) {\n      hint(t.name + \"：本次攻击被打断（不返还任何资源）。\" + (ring >= 5 ? \"另陷入「\" + stName + \"」1 回合。\" : \"\"))\n      if (ring >= 5) status(t, stName, 1)\n    }\n  }\n} else {\n  hint(\"快手还击：敏捷对抗检定失败 → 不造成伤害也无法打断。\")\n}\nhint(\"快手还击：每短休 1 次（4 环 2 次）；6 环：次数耗尽仍可使用但无法再尝试打断；仅当选择尝试并成功打断时才消耗次数。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && caster.currentReaction > 0) {\n  hint(\"即将受到攻击：若为触及内攻击，如需消耗反应使用「快手还击」（敏捷对抗并尝试打断），请主动施放。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.la-jiao-jing-hua",
    "name": "辣椒精华",
    "description": "1 环（火，触及，1 动作，每短休 1 次；3 环 2 次、6 环 3 次）：感知豁免通过则物攻 +35；体质豁免失败则物防 -35（2 环起附加 5 层灼伤、5 环 10 层）；4 环对友方感知豁免优势、对敌方体质豁免劣势；6 环距离 3m 且 +45/-45。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "3": 2,
        "6": 3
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
        "code": "const up = ring >= 6 ? 45 : 35\nconst down = ring >= 6 ? 45 : 35\nfor (const t of targets) {\n  const ally = t.code === caster.code || isAlly(caster, t)\n  const wisOpts = {}\n  if (ring >= 4 && ally) wisOpts.adv = 1\n  if (save(t, \"感知\", wisOpts).ok) levelMod(t, \"物攻\", up)\n  const conOpts = {}\n  if (ring >= 4 && !ally) conOpts.dis = 1\n  if (!save(t, \"体质\", conOpts).ok) {\n    levelMod(t, \"物防\", -down)\n    if (ring >= 2) status(t, \"灼伤\", ring >= 5 ? 10 : 5)\n  }\n}\nif (ring >= 6) hint(\"6 环：施法距离改为 3m。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.leng-xiao-hua",
    "name": "冷笑话",
    "description": "1 环（触及）：感知豁免失败 +5 层寒冷且直到其下一回合开始不能使用任何反应（智力≥4 且能听懂）；2 环追加移动力 -4m 2 回合；3 环追加专注豁免失败中断专注；4 环禁反应用延长至下下回合开始；5 环施放后获得本回合 3m 移动力且本回合移动不招致借机；6 环禁反应用期间智力/感知/魅力检定与豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "冰",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "冷笑话·冻僵",
        "accumulate": false,
        "stack": 2,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -4
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"冷笑话：目标智力必须 ≥4 且能听懂你的话。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"感知\").ok) {\n    status(t, \"寒冷\", 5)\n    if (ring >= 2) status(t, \"冷笑话·冻僵\", 2)\n    if (ring >= 3) concentrationSave(t, 0, moveDC())\n    hint(t.name + \"：直到其\" + (ring >= 4 ? \"下下\" : \"下一\") + \"回合开始不能使用任何反应\" + (ring >= 6 ? \"；期间其智力/感知/魅力相关技术检定与豁免具有劣势（请手动处理）\" : \"\") + \"。\")\n  }\n}\nif (ring >= 5) {\n  resource(caster, \"mov\", 3)\n  setNoOpportunity(caster, true)\n  hint(\"5 环：获得本回合额外 3m 移动力，且本回合移动不会招致借机攻击。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.liu-shui-xuan-wu",
    "name": "流水旋舞",
    "description": "1 环 85→175 水物理钝击（触及，消耗 1m 移动力）：使用后本回合额外获得 2m 移动力（5 环 4m，3 环可叠加）；2 环可攻击触及内所有目标（修正 -2）；3 环可用攻击动作；4 环可消耗移动力无借机位移至多 3m 后攻击；6 环位移不耗移动力，可额外消耗至多 1 倍移动力每 1m 使修正 +0.2。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "水",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "群体攻击",
        "label": "2 环：攻击触及范围内所有目标（伤害修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "预先位移",
        "label": "4 环：攻击前消耗等量移动力无借机移动至多 3m",
        "type": "bool",
        "default": false
      },
      {
        "key": "额外消耗移动力",
        "label": "6 环：攻击前额外消耗移动力米数（每 1m 伤害修正 +0.2）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst extraMove = Math.min(1, Math.max(0, Number(额外消耗移动力) || 0))\nconst maxMov = caster.maxMov()\nconst spend = ring >= 6 ? Math.min(maxMov, Math.max(0, Number(额外消耗移动力) || 0)) : 0\nconst mod = (ring >= 2 && 群体攻击 ? -2 : 0) + (ring >= 6 ? Math.round(spend * 0.2 * 10) / 10 : 0)\nfor (const t of targets) {\n  damage(t, p, { type: \"水\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n}\nif (ring >= 4 && 预先位移) { if (ring < 6) resource(caster, \"mov\", -3); hint(\"流水旋舞：攻击前已无借机位移至多 3m\" + (ring >= 6 ? \"（6 环位移不耗移动力）。\" : \"（消耗等量移动力，至多 3m）。\")) }\nresource(caster, \"mov\", ring >= 5 ? 4 : 2)\nhint(\"流水旋舞：消耗 1m 移动力；本回合额外获得 \" + (ring >= 5 ? 4 : 2) + \"m 移动力。\" + (ring >= 4 ? \"4 环可先消耗等量移动力无借机移动至多 3m（6 环不耗移动力）。\" : \"\"))\nif (ring >= 3) hint(\"流水旋舞：3 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.liu-guang-chong-ji",
    "name": "琉光冲激",
    "description": "1 环 75→170 超能力特殊（前方 3m 锥状，3 环 4m、6 环 6m）：感知豁免失败受伤并特防 -30（6 环 -50）；2 环受伤目标智力失败 3 层困惑；4 环已有困惑的目标感知豁免劣势；5 环智力失败另 +3 破防；3 环不受受威胁影响。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "超能力",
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
        "code": "const p = [0, 75, 105, 130, 140, 155, 170][ring] || 75\nfor (const t of targets) {\n  const sv = save(t, \"感知\", { dis: ring >= 4 && t.hasStatus(\"困惑\") ? 1 : 0 })\n  if (!sv.ok) {\n    damage(t, p, { type: \"超能力\", noAttackRoll: true, upcastBonus: false })\n    levelMod(t, \"特防\", ring >= 6 ? -50 : -30)\n    if (ring >= 2) {\n      if (!save(t, \"智力\").ok) status(t, \"困惑\", 3)\n    }\n    if (ring >= 5) {\n      if (!save(t, \"智力\").ok) status(t, \"破防\", 3)\n    }\n  }\n}\nhint(\"琉光冲激：前方 \" + (ring >= 6 ? 6 : ring >= 3 ? 4 : 3) + \"m 锥状范围所有目标（请选中）\" + (ring >= 3 ? \"；3 环起不受受威胁影响\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-sheng-gu-wu",
    "name": "龙声鼓舞",
    "description": "2 环（龙，自身，1 动作，每短休 1 次；4 环 2 次、6 环 3 次）：6m 内友方（含自己）3 回合内下一次攻击优势（6 环 +2 优势且命中减值无效）；龙属性或 ≥30 龙一致加成者暴击阈值 -1（6 环 -2）；4 环起移动力 +3m（龙 5m）3 回合并驱散一组负面状态；6 环移动力加成及驱散。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 60,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2,
        "6": 3
      },
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "龙声鼓舞·迅捷",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 3
      },
      {
        "name": "龙声鼓舞·飞扬",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 5
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (!(t.code === caster.code || isAlly(caster, t))) continue\n  const dragon = (t.types || []).indexOf(\"龙\") >= 0\n  const op = { adv: ring >= 6 ? 2 : 1, uses: 1 }\n  if (dragon) op.critThreshold = ring >= 6 ? 18 : 19\n  if (ring >= 6) op.ignoreMissPenalty = true\n  nextAttackMod(t, op)\n  if (ring >= 4) {\n    status(t, dragon ? \"龙声鼓舞·飞扬\" : \"龙声鼓舞·迅捷\", 3)\n    removeStatus(t, \"瞌睡\", 20)\n    removeStatus(t, \"困惑\", 20)\n    removeStatus(t, \"畏缩\", 20)\n    removeStatus(t, \"恍惚\", 20)\n    removeStatus(t, \"迷离\", 20)\n    removeStatus(t, \"睡眠\")\n    removeStatus(t, \"混乱\")\n    removeStatus(t, \"震慑\")\n    removeStatus(t, \"恐慌\")\n    removeStatus(t, \"魅惑\")\n  }\n}\nhint(\"龙声鼓舞：6m 内友方 \" + (ring >= 4 ? \"移动力 +\" + \"3m（龙属性或 ≥30 龙一致 +5m）3 回合，\" : \"\") + \"3 回合内下一次攻击 \" + (ring >= 6 ? \"+2 优势且命中减值无效\" : \"优势\") + \"；龙属性或 ≥30 龙一致加成的目标暴击阈值 \" + (ring >= 6 ? \"-2\" : \"-1\") + \"（4 环起已自动驱散一组负面状态）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mei-you-zhi-sheng",
    "name": "魅诱之声",
    "description": "2 环 90→140（妖精特殊，12m 受威胁，1 动作）：感知豁免失败 3 层迷离（4 环另 3 层困惑，6 环 5 层改 10 层）；目标持有任意能力提升则豁免劣势且层数改 6（6 环 10）；6 环可改为目标点 3m 内所有敌方（修正 -2）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "目标有属性提升",
        "label": "目标持有任意能力变化等级提升：豁免劣势，层数改为 6（6 环 10）",
        "type": "bool",
        "default": false
      },
      {
        "key": "群体",
        "label": "6 环：影响目标点周围 3m 所有敌方（伤害修正 -2）",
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
      "castRange": 12
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 6 ? 140 : ring >= 4 ? 120 : 90\nconst boost = 目标有属性提升\nconst lus = ring >= 6 ? (boost ? 10 : 5) : (boost ? 6 : 3)\nconst cus = ring >= 6 ? (boost ? 10 : 5) : (boost ? 6 : 3)\nfor (const t of targets) {\n  const opts = { type: \"妖精\", modifier: ring >= 6 && 群体 ? -2 : 0, upcastBonus: false }\n  const r = damage(t, p, opts)\n  if (r.damage <= 0) continue\n  const svOpts = {}\n  if (boost) svOpts.dis = 1\n  if (!save(t, \"感知\", svOpts).ok) {\n    status(t, \"迷离\", lus)\n    if (ring >= 4) status(t, \"困惑\", cus)\n  }\n}\nif (ring >= 6 && 群体) hint(\"魅诱之声 6 环：目标点周围 3m 内所有敌方（列表请包含全部目标，伤害修正 -2）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.miao-hui",
    "name": "描绘",
    "description": "2 环 1 动作（12m）：复制目标身上的一个状态（次级复原术可驱散范围；5 环改为高等复原术范围；持续型或最多 20 层累积型），并附加给施法范围内任意一名目标（可为自身；不愿被附加者魅力豁免成功则无效）。",
    "meta": {
      "ring": 2,
      "power": 0,
      "costPP": 60
    },
    "params": [
      {
        "key": "状态名",
        "label": "要复制的状态名称",
        "type": "string",
        "default": "灼伤"
      },
      {
        "key": "层数",
        "label": "附加层数（1–20）",
        "type": "number",
        "default": 1
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const src = targets.length > 0 ? targets[0] : null\nconst st = String(状态名 || \"灼伤\")\nconst lay = Math.min(20, Math.max(1, Math.floor(Number(层数) || 1)))\nif (!src) {\n  hint(\"描绘：请选择 12m 内的状态来源目标（第二个选中目标为接收者，省略则给自己）。\")\n} else if (!src.hasStatus(st)) {\n  hint(\"描绘：\" + src.name + \" 身上没有「\" + st + \"」状态。\")\n} else {\n  const dest = targets.length >= 2 ? targets[1] : caster\n  const willing = dest.code === caster.code || !save(dest, \"魅力\").ok\n  if (willing) {\n    status(dest, st, lay)\n    hint(\"描绘：复制 \" + src.name + \" 的「\" + st + \"」并附加给 \" + dest.name + \"（\" + lay + \" 层）；仅限\" + (ring >= 5 ? \"高等复原术\" : \"次级复原术\") + \"可驱散范围内的状态。\")\n  } else {\n    hint(\"描绘：\" + dest.name + \" 魅力豁免成功，未被附加「\" + st + \"」。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.nu-niu",
    "name": "怒牛",
    "description": "1 环 70→140 一般物理钝击（4m，2 环 6m）：消耗等量移动力冲锋、不招致借机攻击、不受受威胁影响；每 1 点伤害消耗目标/屏障护盾 2 点 HP；3 环目标体质豁免（优势）失败且非失能则失能 1 回合；4 环若目标自你上回合起攻击过你或施放过负面效果，可选获得优势；5 环可用攻击动作施放；6 环暴击时攻击掷骰额外 +5，攻击前可选获得优势但直到下回合开始敌人对你的攻击也有优势。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "曾被攻击",
        "label": "4 环：目标自你上回合起攻击过你或施放过负面效果（本次获得优势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "鲁莽优势",
        "label": "6 环：攻击前选择获得优势（直到你的下回合开始敌人对你的攻击也有优势）",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst advN = (ring >= 4 && 曾被攻击 ? 1 : 0) + (ring >= 6 && 鲁莽优势 ? 1 : 0)\nfor (const t of targets) {\n  const opts = { type: \"一般\", aspect: \"钝击\", shieldRatio: 2, ignoreMissPenalty: true, upcastBonus: false }\n  if (advN > 0) opts.adv = advN\n  if (ring >= 6) opts.critRollBonus = 5\n  damage(t, p, opts)\n  if (ring >= 3 && !t.hasStatus(\"失能\")) {\n    if (!save(t, \"体质\", { adv: 1 }).ok) status(t, \"失能\", 1)\n  }\n}\nhint(\"怒牛：范围 \" + (ring >= 2 ? 6 : 4) + \"m；消耗等量移动力冲锋（不招致借机攻击、不受受威胁影响）；伤害每 1 点消耗护盾/屏障 2 点 HP，溢出伤害不转移；护盾不足 2 点时按规则结算。\" + (ring >= 5 ? \"5 环起可使用 1 个攻击动作施放。\" : \"\") + (ring >= 6 && 鲁莽优势 ? \"已选择鲁莽优势：直到你的下回合开始，敌人对你的攻击也具有优势。\" : \"\") + \"肯泰罗种族可改变属性一致与伤害属性，请手动确认。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pen-she-quan",
    "name": "喷射拳",
    "description": "1 环 75→155 水物理钝击（触及，施法距离为施法关键属性调整值，至少触及）：消耗等量移动力直线移动至目标身旁（不招致借机），视为徒手打击；2 环体质豁免失败 +3 层潮湿；3 环可用附赠动作施放（修正 -2）；4 环可用攻击动作；5 环目标每 4 层潮湿暴击阈值 -1；6 环移动时可携带触及内一名单位。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "水",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "bonusAction"],
        "4": ["action", "attackAction", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "附赠施放",
        "label": "3 环：改用 1 个附赠动作施放（伤害修正 -2）",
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
      "range": 6,
      "width": 1,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 75, 100, 120, 135, 145, 155][ring] || 75\nconst bonus = ring >= 3 && 附赠施放\nconst mod = bonus ? -2 : 0\nif (bonus) resource(caster, \"bonusAction\", -1)\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"水\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n  if (ring >= 5) {\n    const wet = Number(t.status(\"潮湿\")) || 0\n    const cut = Math.min(5, Math.floor(wet / 4))\n    if (cut > 0) opts.critThreshold = 20 - cut\n  }\n  damage(t, p, opts)\n  if (ring >= 2 && !save(t, \"体质\").ok) status(t, \"潮湿\", 3)\n}\nhint(\"喷射拳：消耗等量移动力直线移动到目标身旁（不招致借机攻击），视为一次徒手打击；施法距离为施法关键属性调整值（至少触及内）。\" + (bonus ? \"已以附赠动作施放，伤害修正 -2。\" : \"\") + (ring >= 4 ? \"4 环：可用 1 个攻击动作施放。\" : \"\") + (ring >= 6 ? \"6 环：移动时可携带触及范围内一名单位（不超可携带重量、体型不超过你一级；非自愿需进行施法属性对抗其力量或敏捷；携带移动时移动力消耗增加 1 倍，停止时放于触及内一处未占据地点）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.po-leng-shui",
    "name": "泼冷水",
    "description": "1 环 50→110 水特殊（12m，不受受威胁影响）：体质豁免失败 2 层寒冷（4 环 5 层）且物攻 -20（3 环 -30）；2 环失败移动力 -2m 2 回合（5 环 -4m，6 环 5 回合）；6 环对目标点周围 2.5m 所有敌方生效。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "泼冷水·迟滞",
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
        "name": "泼冷水·迟滞4",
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
        "code": "const p = [0, 50, 70, 85, 95, 100, 110][ring] || 50\nfor (const t of targets) {\n  if (ring >= 6 && (t.code === caster.code || isAlly(caster, t))) continue\n  damage(t, p, { type: \"水\", ignoreMissPenalty: true, upcastBonus: false })\n  if (!save(t, \"体质\").ok) {\n    status(t, \"寒冷\", ring >= 4 ? 5 : 2)\n    levelMod(t, \"物攻\", ring >= 3 ? -30 : -20)\n    if (ring >= 2) status(t, ring >= 5 ? \"泼冷水·迟滞4\" : \"泼冷水·迟滞\", ring >= 6 ? 5 : 2)\n  }\n}\nhint(\"泼冷水：不受受威胁影响\" + (ring >= 6 ? \"；对目标点周围 2.5m 所有敌方生效（请选中）\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qi-cao",
    "name": "起草",
    "description": "1 环 85→175（草物理钝击，触及，1 附赠动作）：进入「奔跑」移动力 +2m 至下回合开始（5 环 3 回合），期间仅可疾走；用 1 动作（不耗 PP）停止奔跑并对触及内一名目标进行一次攻击（不受受威胁影响）；2 环可无附赠跳跃；3 环青草场地每 4m 敏捷检定隐形（DC=12+环位）；4 环借机时敏捷对抗成功回避 +20；6 环可用攻击动作并多次攻击间继续奔跑（每 2m 检定）。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "草",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "6": ["action", "attackAction"]
      }
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "起草·奔跑",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nstatus(caster, \"起草·奔跑\", ring >= 5 ? 3 : 1)\nif (targets.length > 0) {\n  removeStatus(caster, \"起草·奔跑\")\n  for (const t of targets) {\n    damage(t, p, { type: \"草\", aspect: \"钝击\", ignoreMissPenalty: true, upcastBonus: false })\n  }\n  hint(\"起草：停止奔跑并对触及内目标进行了一次草物理钝击（不受受威胁影响）；狂奔结束。\")\n} else {\n  resource(caster, \"bonusAction\", -1)\n  hint(\"起草：消耗 1 附赠动作进入「奔跑」（移动力 +2m，持续至\" + (ring >= 5 ? \"下下下回合开始\" : \"下回合开始\") + \"）；奔跑期间只能使用疾走动作，仍会招致借机攻击。可用 1 动作（不耗 PP）停止奔跑并攻击触及内一名目标（85→175 草物理钝击，选中该目标后再次施放本招式即可结算）。\")\n}\nif (ring >= 2) hint(\"2 环：每次施放后，狂奔期间可进行一次不消耗附赠动作的跳跃。\")\nif (ring >= 3) hint(\"3 环：青草场地上连续移动 4m 可进行 DC \" + (12 + ring) + \" 敏捷检定，成功进入隐形直至攻击或奔跑结束。\")\nif (ring >= 4) hint(\"4 环：奔跑期间遭到借机攻击时，可消耗 2m 移动力进行敏捷对抗，成功则该次借机攻击对你回避 +20（每次借机限一次）。\")\nif (ring >= 6) hint(\"6 环：可用攻击动作施放并在多个攻击动作间继续奔跑；青草场地每 2m 即可检定隐形，4 环对抗成功且处于青草场地时也直接进入隐形。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qian-bian-wan-hua",
    "name": "千变万花",
    "description": "1 环 40→85 草物理穿刺（6m，4 环 12m）：大失败也命中且 +2 优势；2 环可选 1.5m 爆炸（修正 -2）；3 环可附着花束团 2 回合（附赠/反应引爆，敏捷对抗解除，失败即爆）；5 环换目标/到期时原花束立即爆炸；6 环可隐匿放置（对抗成功，不被发现，隐形攻击）。",
    "meta": {
      "ring": 1,
      "power": 40,
      "elemType": "草",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "范围爆炸",
        "label": "2 环：攻击点周围 1.5m 所有目标（伤害修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "不立即爆炸",
        "label": "3 环：不立即爆炸，改为附着花束团 2 回合",
        "type": "bool",
        "default": false
      },
      {
        "key": "隐匿放置",
        "label": "6 环：攻击前施法属性对抗目标感知/智力成功，可不造成伤害并隐匿放置花束",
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
        "name": "千变万花·花束",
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
        "code": "const p = [0, 40, 55, 65, 75, 80, 85][ring] || 40\nconst aoe = ring >= 2 && 范围爆炸\nconst mod = aoe ? -2 : 0\nconst attach = ring >= 3 && 不立即爆炸\nconst stealth = ring >= 6 && attach && 隐匿放置\nhint(\"千变万花：\" + (ring >= 4 ? \"12m\" : \"6m\") + \" 内目标\" + (aoe ? \"（目标点周围 1.5m 所有目标，请都选中，伤害修正 -2）\" : \"\") + \"。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!(stealth)) {\n    damage(t, p, { type: \"草\", aspect: \"穿刺\", adv: 2, noFumble: true, modifier: mod, upcastBonus: false })\n  }\n  if (attach) status(t, \"千变万花·花束\", 2)\n}\nif (stealth) hint(\"千变万花 6 环：已隐匿放置花束（不造成直接伤害且不被目标发现）；以此方式成功放置的花束爆炸时视为你在隐形状态下攻击（可触发攻击优势与偷袭）；无法直接通过敏捷对抗检定移除，需先以动作进行智力对抗检定发现（失败立即爆炸）；同一时间只能在一个目标身上放置。\")\nelse if (attach) hint(\"千变万花 3 环：花束团已附着 2 回合（同一时间只能在一个目标身上放置；可在自己回合用 1 附赠动作或回合外任意时刻用 1 反应引爆；目标可用 1 动作或队友协助进行敏捷对抗检定解除，失败立即爆炸；5 环起换目标或到期时原花束立即爆炸）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qiang-li-zuan",
    "name": "强力钻",
    "description": "1 环 70→140 一般物理穿刺（6m 直线冲锋）：命中第一个目标位移至其身边；至少冲刺 3m 则命中减值无效；不受受威胁影响且不招致借机；2 环体质失败 +2 层流血（5 环 5 层，上限 10）；3 环 ≥5m 时目标豁免劣势；4 环可贯穿多目标（每个额外 -1，≤-4 必须停）；6 环每记穿透再 -1 且可原地花 3m 移动力追加一次攻击。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "冲刺距离",
        "label": "本次冲刺距离（米）",
        "type": "number",
        "default": 3
      },
      {
        "key": "追加攻击次数",
        "label": "6 环：原地消耗 3m 移动力的追加攻击次数（0–3）",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "dash",
      "range": 6,
      "width": 1,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst dist = Math.max(0, Number(冲刺距离) || 0)\nconst per = -1\nconst n = ring >= 4 ? Math.min(targets.length, 3) : Math.min(1, targets.length)\nfor (let i = 0; i < n; i++) {\n  const t = targets[i]\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"一般\", aspect: \"穿刺\", modifier: per * i, ignoreMissPenalty: dist >= 3, upcastBonus: false }\n  damage(t, p, opts)\n  if (ring >= 2) {\n    const svOpts = {}\n    if (ring >= 3 && dist >= 5) svOpts.dis = 1\n    if (!save(t, \"体质\", svOpts).ok) status(t, \"流血\", ring >= 5 ? 5 : 2)\n  }\n  if (per * (i + 1) <= -4) { hint(\"强力钻：伤害修正已达 \" + (per * (i + 1)) + \"（≤-4）→ 必须停下。\"); break }\n}\nif (ring >= 6 && Number(追加攻击次数) > 0 && targets.length > 0) {\n  const main = targets[0]\n  for (let k = 0; k < Math.min(3, Number(追加攻击次数)); k++) {\n    damage(main, p, { type: \"一般\", aspect: \"穿刺\", modifier: per * (1 + k), upcastBonus: false })\n  }\n  hint(\"6 环：已对首个目标追加 \" + Math.min(3, Number(追加攻击次数)) + \" 次原地旋转穿刺（每次消耗 3m 移动力，修正累计 -1）。\")\n}\nhint(\"强力钻：6m 内直线冲锋（消耗等量移动力，不招致借机攻击，不受受威胁影响）；命中第一个目标后位移至其身边；至少冲刺 3m 时命中减值无效。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qiang-ren-gong-ji",
    "name": "强刃攻击",
    "description": "2 环 110/150/165/175 岩石物理挥砍（触及）：可附赠动作（不耗 PP）使本回合本招式命中减值无效（3 环起普通攻击也获得）；4 环体质豁免失败 +3 层流血（上限 5）；5 环可顺劈前方两倍触及宽 × 触及远范围（修正 -1）；6 环两者互打后攻击优势 3 回合。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "岩石",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "附赠强化",
        "label": "2 环：消耗 1 附赠动作（不耗 PP）使本回合本招式（3 环起含普通攻击）命中减值无效",
        "type": "bool",
        "default": false
      },
      {
        "key": "顺劈",
        "label": "5 环：改为顺劈前方两倍触及距离宽 × 触及距离远范围内所有目标（伤害修正 -1）",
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
        "code": "const p = [0, 0, 110, 110, 150, 165, 175][ring] || 110\nconst sweep = ring >= 5 && 顺劈\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"岩石\", aspect: \"挥砍\", modifier: sweep ? -1 : 0, upcastBonus: false }\n  if (附赠强化) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n  if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"流血\", 3)\n}\nif (ring >= 2) hint(\"2 环：预备本招式时自动获得 2 环固有招式「强刃攻击：普通攻击」，解除预备时移除；可用 1 附赠动作（不耗 PP）使本回合本招式攻击命中减值无效\" + (ring >= 3 ? \"（3 环起普通攻击也获得）\" : \"\") + \"。\")\nif (sweep) hint(\"顺劈：前方两倍触及距离宽、触及距离远范围内所有目标（伤害修正 -1）。\")\nif (ring >= 6) hint(\"6 环：受到本招式伤害的目标，你对其使用强刃攻击：普通攻击获得优势 3 回合；受到普通攻击伤害的目标，你对其使用本招式获得优势 3 回合。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qiang-ren-gong-ji-pu-tong-gong-ji",
    "name": "强刃攻击：普通攻击",
    "description": "2 环 110→175 岩石物理挥砍（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "岩石",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  damage(t, p, { type: \"岩石\", aspect: \"挥砍\", upcastBonus: false })\n}\nhint(\"强刃攻击：普通攻击：视为一次近战徒手或近战武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.quan-kai-meng-zhuang",
    "name": "全开猛撞",
    "description": "2 环 90→140 格斗物理钝击（3m，3 环 4m、6 环 6m）：消耗等量移动力冲撞第一个目标，不触发借机攻击；若属性克制加成 >0 则伤害修正 +0.5；3 环不受受威胁影响且撞击后可继续移动；4 环撞击后对目标周围 1.5m（6 环 3m，不伤友方）其他目标造成本招式效果（修正 -6）；5 环目标智力豁免失败 +5 层看破。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "属性克制加成大于0",
        "label": "本次攻击由属性克制带来的伤害修正加成 > 0（伤害修正 +0.5）",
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
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nconst mod = 属性克制加成大于0 ? 0.5 : 0\nconst main = targets[0]\nif (main) {\n  const opts = { type: \"格斗\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n  if (ring >= 3) opts.ignoreMissPenalty = true\n  damage(main, p, opts)\n  if (ring >= 5 && !save(main, \"智力\").ok) status(main, \"看破\", 5)\n}\nif (ring >= 4) {\n  const rad = ring >= 6 ? 3 : 1.5\n  for (const o of targets) {\n    if (o.code === caster.code) continue\n    if (main && o.code === main.code) continue\n    if (ring >= 6 && isAlly(caster, o)) continue\n    damage(o, p, { type: \"格斗\", aspect: \"钝击\", modifier: mod - 6, upcastBonus: false })\n    if (ring >= 5 && !save(o, \"智力\").ok) status(o, \"看破\", 5)\n  }\n  hint(\"古老的大爆炸：第一个目标周围 \" + rad + \"m 内除目标与你外的所有目标（列表其余目标）受到本招式效果（伤害修正 \" + (mod - 6) + \"）\" + (ring >= 6 ? \"；6 环范围 3m 且不再伤害友方\" : \"\") + \"。\")\n}\nhint(\"全开猛撞：\" + (ring >= 6 ? \"6m\" : ring >= 3 ? \"4m\" : \"3m\") + \" 内冲撞路径上第一个目标（列表第一个），消耗等量移动力且不触发借机攻击\" + (ring >= 3 ? \"；3 环起不受受威胁影响，撞击后可继续消耗移动力移动（无视主目标阻挡）\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.san-lian-zuan",
    "name": "三连钻",
    "description": "1 环（触及）：3 次水物理穿刺（30→60，升环每环 +5）；2 环起受到至少一次伤害则体质豁免失败 +2 层潮湿；3 环该失败额外物防 -10×受击次数；4 环可攻击触及内不同目标；5 环潮湿 = 2×受击次数；6 环施法距离 3m 且可用攻击动作。",
    "meta": {
      "ring": 1,
      "power": 30,
      "elemType": "水",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "6": ["action", "attackAction"]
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
        "code": "const p = [0, 30, 35, 40, 50, 55, 60][ring] || 30\nconst multi = ring >= 4 && targets.length > 1\nconst main = targets[0]\nconst list = multi ? targets.slice(0, 3) : [main]\nconst hits = {}\nconst hitCodes = []\nfor (let i = 0; i < 3; i++) {\n  const idx = i < list.length ? i : i - list.length\n  const t = multi ? list[idx] : main\n  const r = damage(t, p, { type: \"水\", aspect: \"穿刺\", upcastBonus: false })\n  if (r.damage > 0) hitCodes.push(t.code)\n}\nconst done = []\nfor (const t of targets) {\n  if (done.indexOf(t.code) >= 0) continue\n  done.push(t.code)\n  let n = 0\n  for (const c of hitCodes) { if (c === t.code) n++ }\n  if (n <= 0) continue\n  if (ring >= 2 && !save(t, \"体质\").ok) {\n    status(t, \"潮湿\", ring >= 5 ? 2 * n : 2)\n    if (ring >= 3) levelMod(t, \"物防\", -10 * n)\n  }\n}\nif (ring >= 6) hint(\"三连钻 6 环：施法距离改为 3m，可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sao-mu",
    "name": "扫墓",
    "description": "3 环（每短休 3 次）135 黯蚀物理穿刺（触及）：按队伍参战人数与队友死亡/濒死/半血/满血状态取优先级最高的一项修正（+20/+16/+12/+8/+6/+3/+2/+1/-12/-4/+0），由队友伤亡越重加成越高。",
    "meta": {
      "ring": 3,
      "power": 135,
      "elemType": "黯蚀",
      "psType": "物理",
      "costPP": 90,
      "maxCharge": 3,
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
        "code": "const mates = []\nfor (const c of allCreatures()) {\n  if (c.code !== caster.code && isAlly(caster, c)) mates.push(c)\n}\nconst n = mates.length + 1\nlet dead = 0\nlet downNow = 0\nlet halfNow = 0\nlet allFull = true\nlet allOver75 = true\nlet allOver50 = true\nfor (const c of mates) {\n  if (c.hp <= 0) dead += 1\n  if (c.hp <= 0) downNow += 1\n  const ratio = c.hp / Math.max(1, c.maxHP)\n  if (ratio <= 0.5) halfNow += 1\n  if (ratio < 1) allFull = false\n  if (ratio <= 0.75) allOver75 = false\n  if (ratio <= 0.5) allOver50 = false\n}\nlet mod = 0\nif (n >= 4 && mates.length > 0 && dead >= mates.length) mod = 20\nelse if (n >= 3 && mates.length > 0 && dead >= mates.length) mod = 16\nelse if (dead >= 1 && downNow >= 2) mod = 12\nelse if (dead >= 1) mod = 8\nelse if (downNow >= 2) mod = 6\nelse if (downNow === 1) mod = 3\nelse if (halfNow >= 2) mod = 2\nelse if (halfNow === 1) mod = 1\nelse if (allFull) mod = -12\nelse if (allOver75) mod = -4\nelse if (allOver50) mod = 0\nfor (const t of targets) {\n  damage(t, 135, { type: \"黯蚀\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n}\nhint(\"扫墓：按队友状态计算伤害修正 \" + mod + \"（+20/+16/+12/+8/+6/+3/+2/+1/-12/-4/+0，取优先级最高项；中立/敌方角色的简化表请由 DM 另行判定）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shan-dian-meng-chong",
    "name": "闪电猛冲",
    "description": "2 环 90→140（电特殊钝击，3m，4 环 4m，6 环 6m，1 动作）：消耗等量移动力冲撞第一个目标（不招致借机），属性克制加成 >0 时伤害修正 +0.5；3 环可继续移动，不受受威胁；4 环产生 1.5m 爆炸（其他目标修正 -6）；5 环体质失败 5 层麻痹；6 环爆炸 3m 不伤友方、可用攻击动作。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 60,
      "actionCostByRing": {
        "6": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "属性克制加成大于0",
        "label": "本次攻击由属性克制带来的伤害修正加成 > 0（本招式伤害修正 +0.5）",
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
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nconst mod = 属性克制加成大于0 ? 0.5 : 0\nif (targets.length > 0) {\n  const main = targets[0]\n  const r = damage(main, p, { type: \"电\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (ring >= 5 && r.hit && !save(main, \"体质\").ok) status(main, \"麻痹\", 5)\n}\nif (ring >= 4 && targets.length > 1) {\n  const rad = ring >= 6 ? 3 : 1.5\n  hint(\"闪电猛冲 \" + ring + \" 环：目标周围 \" + rad + \"m 内除目标与你之外的其他目标（列表第 2 个起，伤害修正 -6）。\")\n  for (let i = 1; i < targets.length; i++) {\n    const t = targets[i]\n    if (ring >= 6 && (t.code === caster.code || isAlly(caster, t))) continue\n    const rb = damage(t, p, { type: \"电\", aspect: \"钝击\", modifier: -6 + mod, upcastBonus: false })\n    if (ring >= 5 && rb.hit && !save(t, \"体质\").ok) status(t, \"麻痹\", 5)\n  }\n}\nhint(\"闪电猛冲：消耗等量移动力冲撞至目标处并停止（不招致借机）；3 环起可继续移动并停止在路径终点，不受受威胁影响\" + (ring >= 6 ? \"；6 环起可用攻击动作施放\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shan-dian-qiang-xi",
    "name": "闪电强袭",
    "description": "3 环 155→200（电物理钝击，3m，5 环 5m，1 动作）：命中体质豁免失败 3 层麻痹（6 环 5 层），位移至目标旁（受重力系数影响，招致借机）；攻击原始掷骰 ≤4 则目标不受伤并自伤同威力（修正 -2，5 环目标改 -2，6 环可敏捷检定 DC 12+环位免自伤）；4 环目标敏捷失败倒地（体重大于目标则劣势）；5 环不受受威胁；6 环可附赠跳跃增强。",
    "meta": {
      "ring": 3,
      "power": 155,
      "elemType": "电",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "体重大于目标",
        "label": "4 环：你的体重大于目标（目标对倒地敏捷豁免具有劣势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环跳跃",
        "label": "6 环：额外消耗 1 附赠动作（不耗 PP）跳跃，扩大施法距离并获得优势/修正 +1/目标豁免劣势",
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
        "code": "const p = [0, 0, 0, 155, 175, 190, 200][ring] || 155\nconst nat = rollAttackNatural()\nconst low = nat <= 4\nif (low) {\n  hint(\"闪电强袭：攻击原始掷骰 \" + nat + \" ≤ 4。\")\n  if (ring >= 5) {\n    for (const t of targets) damage(t, p, { type: \"电\", aspect: \"钝击\", modifier: -2, natural: nat, upcastBonus: false })\n  } else {\n    hint(\"闪电强袭：3/4 环时目标不受到伤害；5 环起改为伤害修正 -2。\")\n  }\n  let selfHit = true\n  if (ring >= 6) {\n    const ck = check(caster, \"敏捷\", { dc: 12 + ring })\n    if (ck.ok) { selfHit = false; hint(\"6 环：敏捷检定成功（\" + ck.total + \"）→ 免受自身反伤。\") }\n  }\n  if (selfHit) damage(caster, p, { type: \"无属性\", aspect: \"钝击\", modifier: -2, noAttackRoll: true, upcastBonus: false })\n} else {\n  for (const t of targets) {\n    const opts = { type: \"电\", aspect: \"钝击\", natural: nat, upcastBonus: false }\n    if (ring >= 6 && 六环跳跃) { opts.adv = 1; opts.modifier = 1 }\n    const r = damage(t, p, opts)\n    if (!r.hit) continue\n    const conOpts = {}\n    if (ring >= 6 && 六环跳跃) conOpts.dis = 1\n    if (!save(t, \"体质\", conOpts).ok) status(t, \"麻痹\", ring >= 6 ? 5 : 3)\n    if (ring >= 4) {\n      const svOpts = {}\n      if (ring >= 6 && 六环跳跃) svOpts.dis = 1\n      if (体重大于目标) svOpts.dis = 1\n      if (!save(t, \"敏捷\", svOpts).ok) status(t, \"倒地\", 1)\n    }\n  }\n}\nhint(\"闪电强袭：使用 1 动作不耗移动力地位移至目标身旁（该移动会触发自身周围敌人的借机攻击，受重力加速度系数影响）。\")\nif (ring >= 6 && 六环跳跃) hint(\"6 环跳跃：施法距离增加等同于跳跃距离的长度（超过 5m 的部分仍需支付等量移动力）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shan-yan-gao-ge",
    "name": "闪焰高歌",
    "description": "1 环 70→150（火特殊，自身前方 3m 锥形，1 动作）：敏捷豁免失败受伤、成功 -2；施法属性检定（DC 12+环位）成功特攻 +25；2 环可专注至多 10 回合（原地不可移动、敏捷豁免劣势、不能用 V/S 招式，可 1 动作不耗 PP 再施放，专注期间检定改为可叠加特攻 +10）；3 环 5m 且不受受威胁影响；4 环可不伤友方或改力场；6 环锥形 9m + 自身 2m 球体、专注 +20。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "保持专注",
        "label": "2 环：使用后对第 2 环起的描述保持专注至多 10 回合",
        "type": "bool",
        "default": false
      },
      {
        "key": "不伤友方",
        "label": "4 环：不对友方单位造成伤害与其他效果",
        "type": "bool",
        "default": false
      },
      {
        "key": "力场属性",
        "label": "4 环：改为造成力场属性伤害（属性一致也变力场）",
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
      "range": 3,
      "angle": 90,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 115, 125, 140, 150][ring] || 70\nconst type = ring >= 4 && 力场属性 ? \"力场\" : \"火\"\nconst rad = ring >= 6 ? 9 : ring >= 3 ? 5 : 3\nhint(\"闪焰高歌：前方 \" + rad + \"m 锥形范围\" + (ring >= 6 ? \"及自身周围 2m 球体（不含自己，重叠只算一次）\" : \"\") + \"，属性 \" + type + \"。\")\nfor (const t of targets) {\n  const friendly = t.code === caster.code || isAlly(caster, t)\n  if (ring >= 4 && 不伤友方 && friendly) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: type, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n}\nconst ck = check(caster, castStat, { dc: 12 + ring })\nif (ck.ok) {\n  const up = ring >= 6 && 保持专注 ? 20 : ring >= 2 && 保持专注 ? 10 : 25\n  levelMod(caster, \"特攻\", up)\n  hint(\"闪焰高歌：施法属性检定成功（\" + ck.total + \"）→ 特攻 +\" + up + \"。\")\n} else {\n  hint(\"闪焰高歌：施法属性检定失败（\" + ck.total + \" / DC \" + (12 + ring) + \"），未获得特攻加成。\")\n}\nif (ring >= 2 && 保持专注) {\n  concentrate(caster)\n  hint(\"闪焰高歌专注：至多 10 回合，原地沉醉歌唱不能移动、敏捷豁免劣势、不能使用含 V/S 的招式；一旦移动专注中断；可随时用 1 动作不耗 PP 再次施放；聚焦期间检定成功改为可叠加特攻 +\" + (ring >= 6 ? \"20\" : \"10\") + \"；5 环专注期间力量/感知/魅力/专注豁免优势且检定可用表演加值。\")\n}\nif (ring >= 3) hint(\"3 环：锥形范围 5m 且不受受威胁影响。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shang-cai",
    "name": "上菜",
    "description": "1 环 85→175 龙物理钝击（触及）：口含米立龙时可进行 DC 12+环位 施法属性检定，成功按姿势获得物攻 +25（4 环 +35）/物防 +25（+35）/移动力 +2m（+4m，5 回合）；2 环可改为治疗友方（同威力，施法属性感知）；3 环无米立龙可检定随机获得一种加成；6 环敌方魅力豁免失败一项 >0 能力强化向 0 变化 20，治疗友方则一项 <0 弱化向 0 变化 20，可自疗，治疗队友时加成给队友。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "龙",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "目标类型",
        "label": "「敌方」造成伤害 或「友方」治疗（2 环起；6 环可用「自己」自疗）",
        "type": "string",
        "default": "敌方"
      },
      {
        "key": "检定成功",
        "label": "施法关键属性检定（DC 12+环位）是否成功",
        "type": "bool",
        "default": false
      },
      {
        "key": "姿势",
        "label": "米立龙姿势：「上弓」物攻 / 「下垂」物防 / 「平挺」移动力 / 「随机」3 环随机",
        "type": "string",
        "default": "上弓"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "上菜·平挺",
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
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst kind = String(目标类型)\nconst healMode = ring >= 2 && (kind === \"友方\" || (ring >= 6 && kind === \"自己\"))\nconst gain = ring >= 4 ? 35 : 25\nconst movGain = ring >= 4 ? 4 : 2\nconst pose = String(姿势)\nif (healMode) {\n  if (ring >= 6 && kind === \"自己\") heal(caster, p, {})\n  for (const t of targets) heal(t, p, {})\n  hint(\"上菜：治疗 \" + p + \" 威力（施法属性为感知）。\")\n} else {\n  for (const t of targets) {\n    damage(t, p, { type: \"龙\", aspect: \"钝击\", upcastBonus: false })\n    if (ring >= 6 && !save(t, \"魅力\").ok) {\n      for (const stat of [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]) {\n        const cur = levelOf(t, stat)\n        if (cur > 0) { levelMod(t, stat, -Math.min(20, cur)); break }\n      }\n    }\n  }\n}\nif (ring >= 6 && healMode) {\n  if (ring >= 6) {\n    for (const t of targets) {\n      for (const stat of [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]) {\n        const cur = levelOf(t, stat)\n        const base = levelBaseOf(t, stat)\n        if (cur < base) { levelMod(t, stat, Math.min(20, base - cur)); break }\n      }\n    }\n  }\n}\nconst buffTarget = healMode ? (targets.length > 0 ? targets[0] : caster) : caster\nif (检定成功) {\n  let poseFinal = pose\n  if (pose === \"随机\") {\n    const roll = randInt(1, 3)\n    poseFinal = roll === 1 ? \"上弓\" : roll === 2 ? \"下垂\" : \"平挺\"\n  }\n  if (poseFinal === \"下垂\") {\n    levelMod(buffTarget, \"物防\", gain)\n    hint(\"上菜：施法属性检定成功 → \" + buffTarget.name + \" 物防 +\" + gain + \"。\")\n  } else if (poseFinal === \"平挺\") {\n    status(buffTarget, \"上菜·平挺\", 5)\n    hint(\"上菜：施法属性检定成功 → \" + buffTarget.name + \" 移动力 +\" + movGain + \"m（不叠加，持续 5 回合；请手动修正移动力）。\")\n  } else {\n    levelMod(buffTarget, \"物攻\", gain)\n    hint(\"上菜：施法属性检定成功 → \" + buffTarget.name + \" 物攻 +\" + gain + \"。\")\n  }\n  if (healMode && ring >= 6) hint(\"6 环：治疗队友时检定成功加成给予该队友，本招式不再对你自己强化。\")\n}\nif (ring >= 5) hint(\"5 环：若口中含米立龙，招式结束后其可不消耗资源立即从你嘴里出来，位移至你周围 3m 内一处未被占据的地点（不影响本招式强化效果）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shu-shu-er",
    "name": "鼠数儿",
    "description": "1 环（一般，触及，1 动作）：你对目标进行一次徒手普通攻击，目标触及内任意数量盟友可立即各以 1 反应进行一次徒手普通攻击；2 环起目标结束后智力豁免失败每次受伤获 1 层看破（5 环 2 层，≥5 次攻击则豁免劣势）；3 环你可用数次徒手攻击；4 环盟友可用武器普通攻击；5 环起盟友可拆反应。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "受到攻击次数",
        "label": "本招式期间目标受到的总攻击次数（用于 2/5 环看破）",
        "type": "number",
        "default": 1
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const hits = Math.max(0, Math.floor(Number(受到攻击次数) || 0))\nhint(\"鼠数儿：你对目标进行一次徒手普通攻击；随后处于目标触及范围内的任意数量盟友可立即以 1 个反应各进行一次徒手普通攻击\" + (ring >= 3 ? \"；3 环：你可使用数次徒手普通攻击（如同把 1 动作拆成数个攻击动作）\" : \"\") + (ring >= 4 ? \"；4 环：盟友可用武器普通攻击\" : \"\") + (ring >= 6 ? \"；6 环：盟友可把 1 反应拆成数个攻击动作\" : \"\") + \"。\")\nfor (const t of targets) {\n  if (ring < 2 || hits <= 0) continue\n  const svOpts = {}\n  if (ring >= 5 && hits >= 5) svOpts.dis = 1\n  if (!save(t, \"智力\", svOpts).ok) status(t, \"看破\", hits * (ring >= 5 ? 2 : 1))\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shua-shua-cha-pao",
    "name": "刷刷茶炮",
    "description": "1 环 60→130 草特殊（12m 受威胁，目标点半径 2m，3 环 3m、5 环 4m）：敏捷豁免失败受伤并 +2 层灼伤（4 环 3 层、6 环 5 层），成功修正 -2；造成有效伤害的一半用于治疗自身（3 环可转移给触及内友方；6 环范围内灼伤合计 ≥6 时攻击优势且治疗 100%）；2 环可选不伤友方。",
    "meta": {
      "ring": 1,
      "power": 60,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "不伤友方",
        "label": "2 环：不对友方造成影响",
        "type": "bool",
        "default": false
      },
      {
        "key": "转移治疗",
        "label": "3 环：将治疗量整体转移给触及内一名友方（请手动结算）",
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
        "code": "const p = [0, 60, 80, 100, 110, 120, 130][ring] || 60\nconst rad = ring >= 5 ? 4 : ring >= 3 ? 3 : 2\nconst burn = ring >= 6 ? 5 : ring >= 4 ? 3 : 2\nlet pool = 0\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 2 && 不伤友方 && isAlly(caster, t)) continue\n  pool += (Number(t.status(\"灼伤\")) || 0) + (Number(t.status(\"严重灼伤\")) || 0) * 20\n}\nconst boost = ring >= 6 && pool >= 6\nlet total = 0\nhint(\"刷刷茶炮：12m 内指定点周围 \" + rad + \"m 范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 2 && 不伤友方 && isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  const opts = { type: \"草\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false }\n  if (boost) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (r.damage > 0) total += r.damage\n  if (!sv.ok) status(t, \"灼伤\", burn)\n}\nif (boost) hint(\"6 环：范围内灼伤合计 \" + pool + \" ≥ 6 → 本招式攻击获得优势，治疗量改为有效伤害的 100%。\")\nconst healAmt = Math.floor(total * (boost ? 1 : 0.5))\nif (healAmt > 0) {\n  if (ring >= 3 && 转移治疗) hint(\"3 环：本次可治疗量 \" + healAmt + \"，请整体转移给你触及范围内的一名友方（不治疗自己）。\")\n  else {\n    heal(caster, healAmt)\n    hint(\"刷刷茶炮：造成有效伤害 \" + total + \" → 治疗自身 \" + healAmt + \"。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shuai-rou",
    "name": "甩肉",
    "description": "2 环（每短休 1 次，6 环 2 次）：1 动作对自身造成 170（4 环 225、6 环 260）无属性物理挥砍状态伤害，随后物攻/特攻 +45、移动力 +4m 持续 10 回合；4 环 6m 敌方感知失败恐慌 1 回合；6 环自伤有效伤害转为护盾（下回合开始消失）。",
    "meta": {
      "ring": 2,
      "power": 170,
      "elemType": "无属性",
      "psType": "物理",
      "costPP": 60,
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
        "name": "甩肉·加速",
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
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 170, 170, 225, 225, 260][ring] || 170\nconst r = damage(caster, p, { type: \"无属性\", aspect: \"挥砍\", noAttackRoll: true, upcastBonus: false })\nif (r.damage > 0) {\n  if (ring >= 6) {\n    shield(caster, r.damage, true)\n    hint(\"甩肉（6 环）：自身承受的 \" + r.damage + \" 有效伤害已转为等量护盾（下回合开始消失）。\")\n  } else hint(\"甩肉：自身受到 \" + r.damage + \" 有效伤害。\")\n}\nlevelMod(caster, \"物攻\", 45)\nlevelMod(caster, \"特攻\", 45)\nstatus(caster, \"甩肉·加速\", 10)\nif (ring >= 4) {\n  for (const t of targets) {\n    if (t.code === caster.code || isAlly(caster, t)) continue\n    if (!save(t, \"感知\").ok) status(t, \"恐慌\", 1)\n  }\n}\nhint(\"甩肉：物攻/特攻 +45、移动力 +4m 持续 10 回合；4 环 6m 内敌方感知失败恐慌 1 回合（请选中）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shuang-guang-shu",
    "name": "双光束",
    "description": "1 环 40→70 超能力特殊（12m 受威胁）×2 次射线（可不同目标）：2 环起智力豁免失败 +2 层困惑（4 环不同目标 3 层；同目标豁免劣势；6 环不同 5 层、同目标 3 层）；3 环可专注 10 回合锁定目标，专注期间每次射线伤害使后续本招式伤害 +0.2（最多 +1；6 环 +0.3 最多 +2）；5 环离开视野不中断只重置；6 环两目标独立叠加、改目标减半。",
    "meta": {
      "ring": 1,
      "power": 40,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "目标分配",
        "label": "选择「同目标」或「不同目标」（不同目标需选中 2 个目标）",
        "type": "string",
        "default": "同目标"
      },
      {
        "key": "保持专注",
        "label": "3 环：使用后对本招式保持专注至多 10 回合（锁定目标）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "双光束叠加",
        "label": "专注期间命中射线累计层数",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 40, 45, 55, 60, 65, 70][ring] || 40\nconst split = String(目标分配) === \"不同目标\" && targets.length > 1\nconst same = !split\nconst layers = ring >= 6 ? (same ? 3 : 5) : ring >= 4 ? 3 : 2\nif (ring >= 3 && 保持专注) {\n  concentrate(caster)\n  vars.双光束叠加 = 0\n  hint(\"双光束：专注至多 10 回合并锁定目标（\" + (split ? \"两个目标均被锁定，各自独立叠加\" : \"该目标\") + \"）；专注期间可用 1 个攻击动作对被锁定目标再次使用本招式（同一目标时两条射线都射向它），每次射线伤害使后续本招式伤害修正可叠加（\" + (ring >= 6 ? \"+0.3 最多 +2\" : \"+0.2 最多 +1\") + \"）。\" + (ring >= 5 ? \"5 环：目标离开视野专注不会中断，只会重置伤害修正；可用 1 附赠动作不耗 PP 改换目标并重置。\" : \"回合开始目标不在视野时专注自动中断。\"))\n}\nconst cap = ring >= 6 ? 2 : 1\nconst step = ring >= 6 ? 0.3 : 0.2\nconst stackMax = Math.round(cap / step)\nconst mod = ring >= 3 ? Math.min(cap, (Number(vars.双光束叠加) || 0) * step) : 0\nconst list = split ? [targets[0], targets[1]] : [targets[0], targets[0]]\nfor (let i = 0; i < 2; i++) {\n  const t = list[i]\n  if (!t) continue\n  damage(t, p, { type: \"超能力\", modifier: mod, upcastBonus: false })\n  if (ring >= 2) {\n    const svOpts = {}\n    if (same && ring >= 4) svOpts.dis = 1\n    if (same && i === 1) continue\n    if (!save(t, \"智力\", svOpts).ok) status(t, \"困惑\", layers)\n  }\n}\nif (ring >= 3) vars.双光束叠加 = Math.min(stackMax, (Number(vars.双光束叠加) || 0) + 2)\nif (ring >= 3) hint(\"双光束：本次伤害修正 +\" + mod + \"。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) vars.双光束叠加 = 0"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-bo-dao",
    "name": "水波刀",
    "description": "1 环 75→130 水物理挥砍（触及，攻击优势）：2 环起预备获得同环位水波刀：普通攻击；3 环体质豁免失败 3 层潮湿（普通攻击命中直接 +1 潮湿）；4 环可选水波剑气攻击远处目标并溅射路径其余目标（修正 -2）；5 环每 4 层潮湿 +1 优势；6 环可消耗潮湿层数（最多 5 层）使暴击阈值 -等量且至多 -5。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "水",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "水波剑气",
        "label": "4 环：对远处潮湿目标挥出剑气，路径其余目标伤害修正 -2",
        "type": "bool",
        "default": false
      },
      {
        "key": "消耗潮湿",
        "label": "6 环：攻击前消耗目标潮湿层数（每层暴击阈值 -1，最多 -5）",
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
        "code": "const p = [0, 75, 85, 100, 110, 120, 130][ring] || 75\nconst qi = ring >= 4 && 水波剑气\nconst consume = ring >= 6 ? Math.max(0, Math.floor(Number(消耗潮湿) || 0)) : 0\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const wet = t.status(\"潮湿\")\n  let advN = 1\n  if (ring >= 5) advN += Math.min(3, Math.floor(wet / 4))\n  const opts = { type: \"水\", aspect: \"挥砍\", adv: advN, upcastBonus: false }\n  if (qi && i > 0) opts.modifier = -4\n  if (consume > 0) {\n    const used = Math.min(wet, consume, 5)\n    if (used > 0) {\n      opts.critThreshold = 20 - used\n      removeStatus(t, \"潮湿\", used)\n    }\n  }\n  const r = damage(t, p, opts)\n  if (r.hit && ring >= 3) {\n    if (!save(t, \"体质\").ok) status(t, \"潮湿\", 3)\n  }\n}\nif (qi) hint(\"水波刀（4 环剑气）：列表第一位为主目标，其余为路径溅射目标（伤害修正 -2）。\")\nif (ring >= 2) hint(\"水波刀：预备 2 环及以上自动获得同环位「水波刀：普通攻击」（解除预备时移除；请手动管理）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-bo-dao-pu-tong-gong-ji",
    "name": "水波刀：普通攻击",
    "description": "2 环 110→175 水物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击；3 环起命中直接附加 1 层潮湿。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "水",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"水\", aspect: \"挥砍\", upcastBonus: false })\n  if (r.hit && ring >= 3) status(t, \"潮湿\", 1)\n}\nhint(\"水波刀：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-zheng-qi",
    "name": "水蒸气",
    "description": "2 环 90→140 水特殊（12m 受威胁）：对炎热/干燥目标各 +0.5（可叠加）；不会因湿度下降降伤；3 环可选前方 6m 锥状范围（修正 -2）；4 环体质豁免失败 3 层灼伤（6 环 5 层）；5 环单体附加灼伤前先令目标灼伤立即结算一次伤害；6 环单体失败目盲 3 回合，范围可生成 1 回合雾气（重度遮蔽，进入/开始体质失败 3 层灼伤）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "范围喷射",
        "label": "3 环：改为前方 6m 锥状范围（伤害修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环雾气",
        "label": "6 环范围形态：攻击后在范围内生成 1 回合雾气",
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
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nconst aoe = ring >= 3 && 范围喷射\nfor (const t of targets) {\n  let mod = aoe ? -2 : 0\n  if (t.hasStatus(\"炎热\")) mod += 0.5\n  if (t.hasStatus(\"干燥\")) mod += 0.5\n  const sv = save(t, \"体质\")\n  const r = damage(t, p, { type: \"水\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (ring >= 5 && !aoe && t.status(\"灼伤\") > 0) tickStatus(t, \"灼伤\")\n  if (!sv.ok) {\n    if (ring >= 4) status(t, \"灼伤\", ring >= 6 ? 5 : 3)\n    if (ring >= 6 && !aoe) status(t, \"目盲\", 3)\n  }\n}\nif (aoe && ring >= 6 && 六环雾气) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : caster\n  zone.create({ name: \"水蒸气雾气\", radius: 3, center: centerPt, rounds: 1, maxPerOwner: 1 })\n  hint(\"水蒸气雾气：重度遮蔽 1 回合；区域内开始/首次进入体质豁免失败 3 层灼伤（请手动结算）。\")\n}\nif (aoe) hint(\"水蒸气：前方 6m 锥状范围（请选中范围内目标），伤害修正 -2。\")\nif (ring >= 6) hint(\"水蒸气：命中冻结敌人时解冻（如同火属性伤害）；不会因湿度下降降低伤害。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sui-ji-guang",
    "name": "随机光",
    "description": "1 环 70→140（龙特殊，12m 受威胁，1 动作）：掷修正骰 d20，伤害修正 =（骰值 -10）/10；2 环感知失败 2 层畏缩；4 环修正骰 20 时改为 +2；5 环每 4 点修正骰再 +1 层畏缩；6 环按目标畏缩每 10 层攻击与修正骰大成功阈值 -1，修正骰 <10 则下次修正骰优势且保底。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "修正骰",
        "label": "本次掷出的修正骰 d20 点数（1–20）",
        "type": "number",
        "default": 10
      },
      {
        "key": "属性",
        "label": "可选：改用以你 ≥30 属性一致加成的其他属性（须同时用于伤害属性与一致加成）",
        "type": "string",
        "default": "龙"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst roll = Math.max(1, Math.min(20, Math.floor(Number(修正骰) || 10)))\nconst mod = ring >= 4 && roll >= 20 ? 2 : (roll - 10) / 10\nconst type = 属性 && 属性 !== \"龙\" ? 属性 : \"龙\"\nfor (const t of targets) {\n  const opts = { type: type, modifier: mod, upcastBonus: false }\n  if (ring >= 6) {\n    const wi = Number(t.status(\"畏缩\")) || 0\n    const ct = Math.floor(wi / 10)\n    if (ct > 0) opts.critThreshold = 20 - ct\n  }\n  const r = damage(t, p, opts)\n  if (r.damage > 0 && ring >= 2 && !save(t, \"感知\").ok) {\n    status(t, \"畏缩\", 2 + (ring >= 5 ? Math.floor(roll / 4) : 0))\n  }\n}\nhint(\"随机光：修正骰 \" + roll + \" → 伤害修正 \" + (mod >= 0 ? \"+\" : \"\") + Math.round(mod * 10) / 10 + \"，属性 \" + type + \"。\")\nif (ring >= 6 && roll < 10) hint(\"随机光 6 环：修正骰 \" + roll + \" < 10 → 直到你下下回合开始，下一次本招式修正骰具有优势且结果至少为 \" + (10 + (roll === 10 ? 1 : 10 - roll)) + \"。\")\nif (ring >= 3) hint(\"3 环：若攻击具有优势或劣势，可将任意层优劣势转移至修正骰（请手动改填修正骰）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tai-jing-bao-fa",
    "name": "太晶爆发",
    "description": "1 环 80 一般物理钝击或特殊（6m 受威胁；升环至 6 环每环 +15、超过 6 环每环 +10）：太晶化时属性与伤害变为太晶属性；星晶时自选一致属性、造成无属性伤害、+1 修正且对太晶化目标额外 +1，使用后获得可叠加物攻/特攻 -15。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "伤害类别",
        "label": "选择「物理（钝击）」或「特殊」",
        "type": "string",
        "default": "物理"
      },
      {
        "key": "太晶属性",
        "label": "太晶化时的太晶属性（「无」/属性名/「星晶」）",
        "type": "string",
        "default": "无"
      },
      {
        "key": "目标太晶化",
        "label": "目标处于太晶化状态（星晶时额外 +1 修正）",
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
        "code": "const p = ring <= 6 ? 80 + 15 * (ring - 1) : 155 + 10 * (ring - 6)\nconst phys = String(伤害类别) !== \"特殊\"\nconst cryst = String(太晶属性)\nconst star = cryst === \"星晶\"\nconst type = star ? \"无属性\" : cryst !== \"无\" ? cryst : \"一般\"\nconst mod = star ? 1 + (目标太晶化 ? 1 : 0) : 0\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: type, modifier: mod, upcastBonus: false }\n  if (phys) { opts.aspect = \"钝击\"; opts.attack = \"物攻\"; opts.def = \"物防\" }\n  else { opts.attack = \"特攻\"; opts.def = \"特防\" }\n  damage(t, p, opts)\n}\nif (star) {\n  levelMod(caster, \"物攻\", -15)\n  levelMod(caster, \"特攻\", -15)\n  hint(\"太晶爆发（星晶）：自选一致属性、造成无属性伤害、伤害修正 +1\" + (目标太晶化 ? \"（对太晶化目标再 +1）\" : \"\") + \"；使用后获得可叠加的物攻、特攻 -15。\")\n} else if (cryst !== \"无\") hint(\"太晶爆发：\" + cryst + \" 太晶化 → 伤害属性与属性一致加成变为 \" + cryst + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tang-jiang-zha-dan",
    "name": "糖浆炸弹",
    "description": "1 环 50→110 草特殊钝击（12m 受威胁）：敏捷豁免失败 1 层「满身糖」（2 环 2 层，6 环 3 层；每层移动力 -1，上限 5/5 环 10；每回合开始敏捷豁免失败 +1/2/3 层，成功减 1；次要复原可清除）；4 环可留下 1.5m（6 环 3m）麦芽糖地面 3 回合（困难地形，身处其上该豁免劣势）。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "糖浆地面",
        "label": "4 环：在目标点留下 1.5m（6 环 3m）麦芽糖地面 3 回合",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "满身糖",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdfPerStack": -1,
        "maxStack": 10
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 50, 70, 85, 95, 100, 110][ring] || 50\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"草\", aspect: \"钝击\", upcastBonus: false })\n  if (!r.hit) continue\n  if (!save(t, \"敏捷\").ok) {\n    const add = ring >= 6 ? 3 : ring >= 2 ? 2 : 1\n    const cur = t.status(\"满身糖\")\n    const cap = ring >= 5 ? 10 : 5\n    if (cur < cap) status(t, \"满身糖\", Math.min(add, cap - cur))\n  }\n}\nif (ring >= 4 && 糖浆地面) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"麦芽糖地面\", radius: ring >= 6 ? 3 : 1.5, center: centerPt, rounds: 3, maxPerOwner: 1 })\n}\nhint(\"糖浆炸弹：每层「满身糖」移动力 -1（上限 \" + (ring >= 5 ? 10 : 5) + \"）；每回合开始敏捷豁免失败 +\" + (ring >= 6 ? 3 : ring >= 3 ? 2 : 1) + \" 层、成功 -1 层（已挂载回合开始结算）。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.hasStatus(\"满身糖\")) {\n  const dis = zone.inZone(target, \"麦芽糖地面\") ? 1 : 0\n  if (!save(target, \"敏捷\", { dis: dis }).ok) {\n    const cap = ring >= 5 ? 10 : 5\n    const cur = target.status(\"满身糖\")\n    if (cur < cap) status(target, \"满身糖\", Math.min(ring >= 6 ? 3 : ring >= 3 ? 2 : 1, cap - cur))\n  } else removeStatus(target, \"满身糖\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tao-jin-chao",
    "name": "淘金潮",
    "description": "1 环 105→215 钢特殊钝击（前方 5m 宽 3m，3 环 7m 宽 5m）：敏捷豁免失败受伤；使用后自身特攻 -60（可叠加）；可消耗宝可元提高修正（每 +0.5 减少 5 点特攻下降，5 环每 +0.5 多 1 层共振）；4 环不伤队友；5 环失败体质豁免 +5 层共振；6 环浪潮留场 10 回合（冲浪不耗移动、无借机、敏捷豁免优势）。",
    "meta": {
      "ring": 1,
      "power": 105,
      "elemType": "钢",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "宝可元",
        "label": "额外消耗的宝可元数量（0 或 ≥1000；修正 = floor(log10(X)-2, 0.1) 至少 +0）",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [],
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
        "code": "const p = [0, 105, 135, 170, 190, 200, 215][ring] || 105\nconst coins = Math.max(0, Number(宝可元) || 0)\nlet bonus = 0\nif (coins >= 1000) bonus = Math.min(4, Math.max(0, Math.floor((Math.log10(coins) - 2) * 10) / 10))\nfor (const t of targets) {\n  if (ring >= 4 && (t.code === caster.code || isAlly(caster, t))) continue\n  const sv = save(t, \"敏捷\")\n  if (!sv.ok) {\n    const r = damage(t, p, { type: \"钢\", aspect: \"钝击\", noAttackRoll: true, modifier: bonus, upcastBonus: false })\n    if (ring >= 5 && r.damage > 0) {\n      if (!save(t, \"体质\").ok) status(t, \"共振\", 5 + Math.floor(bonus / 0.5))\n    }\n  }\n}\nconst reduction = Math.floor(bonus / 0.5) * 5\nlevelMod(caster, \"特攻\", -60 + (ring >= 4 ? reduction : 0))\nif (ring >= 6) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : caster\n  zone.create({ name: \"金币浪潮\", radius: 3, center: centerPt, rounds: 10, maxPerOwner: 1 })\n}\nhint(\"淘金潮：前方 \" + (ring >= 3 ? \"7m 宽 5m\" : \"5m 宽 3m\") + \" 远区域（请选中）；宝可元加成 +\" + bonus + \"；自身特攻下降 \" + (-60 + (ring >= 4 ? reduction : 0)) + \"。\" + (ring >= 2 ? \"2 环可在浪潮上冲浪移动至范围内任意点（不招致借机）。\" : \"\") + (ring >= 6 ? \"6 环浪潮留场 10 回合。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xia-ya-ti",
    "name": "下压踢",
    "description": "1 环 100→200 格斗物理钝击（触及）：攻击掷骰原始值 ≤4 时目标不受伤、自身受同威力无属性物理钝击（修正 -2）；受伤目标智力豁免失败 +3 层看破（3 环 +3 层困惑）；2 环可敏捷检定（DC 12+环位）免自伤；4 环低骰改为目标伤害修正 -2；5 环目标束缚/失能/移动力 0 时额外 +1 优势；6 环可附赠跳跃（3m 内每米 +1 优势且看破/困惑 +1 层）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "目标无法移动",
        "label": "5 环：目标处于束缚/失能/移动力 0 等不能移动状态（本招式额外 +1 优势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "跳跃高度",
        "label": "6 环：附赠动作跳跃高度（米，0–3；每米 +1 优势且看破/困惑 +1 层）",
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
        "code": "const p = [0, 100, 130, 155, 175, 190, 200][ring] || 100\nconst nat = rollAttackNatural()\nconst low = nat <= 4\nconst jump = ring >= 6 ? Math.max(0, Math.min(3, Number(跳跃高度) || 0)) : 0\nif (low && ring < 4) {\n  let saved = false\n  if (ring >= 2) saved = check(caster, \"敏捷\", { dc: 12 + ring }).ok\n  if (saved) hint(\"下压踢：攻击原始掷骰 \" + nat + \" ≤ 4，目标不受伤害；2 环敏捷检定成功 → 免除自身反伤。\")\n  else {\n    damage(caster, p, { type: \"无属性\", aspect: \"钝击\", noAttackRoll: true, modifier: -2, upcastBonus: false })\n    hint(\"下压踢：攻击原始掷骰 \" + nat + \" ≤ 4，目标不受伤害；自身受到 \" + p + \" 威力无属性物理钝击伤害（修正 -2）。\")\n  }\n} else {\n  const layer = 3 + jump\n  for (const t of targets) {\n    const opts = { type: \"格斗\", aspect: \"钝击\", natural: nat, upcastBonus: false }\n    if (low) opts.modifier = -2\n    let advN = 0\n    if (ring >= 5 && 目标无法移动) advN += 1\n    advN += jump\n    if (advN > 0) opts.adv = advN\n    const r = damage(t, p, opts)\n    if (r.damage > 0) {\n      if (!save(t, \"智力\").ok) {\n        status(t, \"看破\", layer)\n        if (ring >= 3) status(t, \"困惑\", layer)\n      }\n    }\n  }\n  if (low) hint(\"下压踢：攻击原始掷骰 \" + nat + \" ≤ 4 → 4 环起仍对目标造成伤害，修正 -2。\")\n  if (ring >= 6 && jump > 0) hint(\"6 环跳跃攻击：跳跃 \" + jump + \"m → 攻击额外 +\" + jump + \" 优势，看破/困惑额外 +\" + jump + \" 层（受重力加速度系数影响；跳出敌人触及不受借机攻击）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xian-jing",
    "name": "线阱",
    "description": "2 环（每短休 1 次，与守住等价招式共用次数）1 反应：进入「线阱」至下回合开始：回避 +20、物防/特防无法降低；来自触及内的攻击者力量豁免失败移动力 -2m 持续 10 回合。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "虫",
      "costPP": 60,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "线阱",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -20,
        "lockDefense": true
      },
      {
        "name": "线阱·减速",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -2
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "status(caster, \"线阱\", 1)\nhint(\"线阱：至你下回合开始，回避 +20（以受击修正 -20 近似）、物防/特防无法被降低；来自触及内的攻击者力量豁免失败移动力 -2m 持续 10 回合（已挂载受击反应）。与守住及等价招式共用每短休次数。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && target.hasStatus(\"线阱\") && attacker && attacker.code !== caster.code) {\n  if (distance(attacker, caster) <= 1.5) {\n    if (!save(attacker, \"力量\").ok) status(attacker, \"线阱·减速\", 10)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xie-du-suo-lian",
    "name": "邪毒锁链",
    "description": "2 环 85→130（毒物理挥砍，触及/4 环 3m，1 动作）：体质豁免失败 5 层中毒（5 环 10 层、成功也 5 层）；3 环起力量豁免失败视为远程擒抱，每回合开始未脱离则再受本招式伤害（穿刺）；6 环再附加 3 层迷离与 3 层困惑，剧毒目标每次受伤额外触发中毒/剧毒一次（不耗层数）。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "毒",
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
        "code": "const p = [0, 0, 85, 100, 110, 120, 130][ring] || 85\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"毒\", aspect: \"挥砍\", upcastBonus: false })\n  if (!r.hit) continue\n  const okCon = save(t, \"体质\").ok\n  if (!okCon) status(t, \"中毒\", ring >= 5 ? 10 : 5)\n  else if (ring >= 5) status(t, \"中毒\", 5)\n  if (ring >= 6 && !okCon) {\n    status(t, \"迷离\", 3)\n    status(t, \"困惑\", 3)\n  }\n  if (ring >= 3 && !save(t, \"力量\").ok) {\n    grapple(t, caster)\n    hint(\"邪毒锁链 \" + ring + \" 环：\" + t.name + \" 力量豁免失败，被毒铁链捆绑（视为远程擒抱）；每回合开始若未脱离则再受本招式伤害（伤害性相改为穿刺）及效应。\")\n  }\n}\nif (ring >= 6) hint(\"6 环：被本招式远程擒抱的目标若已处于剧毒状态，每次受本招式伤害时额外使其中毒与剧毒状态产生一次伤害且不消耗层数。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xue-jing",
    "name": "雪景",
    "description": "1 环（冰，自身，1 动作，每短休 1 次；2 环 2 次、5 环 3 次）：60m 范围获得 5 层下雪（4 环 10 层）1 分钟；非露天环境改为 5 层（4 环 10 层）光照不足 1 分钟。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "冰",
      "psType": "特殊",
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
        "key": "露天环境",
        "label": "当前为露天环境或不可思议迷宫（勾选则下雪，否则光照不足）",
        "type": "bool",
        "default": true
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const n = ring >= 4 ? 10 : 5\nif (露天环境) {\n  env.set(\"下雪\", n)\n  remind(\"雪景\", \"60m 范围内下雪 \" + n + \" 层，持续 1 分钟。\", { turns: 10, unit: \"round\" })\n  hint(\"雪景：60m 范围内获得 \" + n + \" 层下雪，持续 1 分钟。\")\n} else {\n  env.set(\"光照不足\", n)\n  remind(\"雪景\", \"60m 范围内光照不足 \" + n + \" 层，持续 1 分钟。\", { turns: 10, unit: \"round\" })\n  hint(\"雪景：非露天环境 → 60m 范围内获得 \" + n + \" 层光照不足，持续 1 分钟。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xue-yue",
    "name": "血月",
    "description": "2 环（1 附赠动作 + 每环 15 PP，专注至多 2 回合）：蓄力后下回合可使用「血月：攻击」并结束专注；3 环进入专注时触及内目标感知豁免失败恐慌 1 回合；4 环进入专注获 120 威力护盾（一般，体质），6 环 175；5 环持有护盾时专注豁免优势。",
    "meta": {
      "ring": 2,
      "power": 120,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [
      {
        "key": "血月护盾",
        "label": "4 环起血月提供的护盾威力",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "resource(caster, \"bonusAction\", -1)\nresource(caster, \"pp\", -(ring * 15))\nconcentrate(caster)\nif (ring >= 3) {\n  for (const t of targets) {\n    if (distance(caster, t) <= 1.5 && !save(t, \"感知\").ok) status(t, \"恐慌\", 1)\n  }\n}\nconst sh = ring >= 6 ? 175 : ring >= 4 ? 120 : 0\nif (sh > 0) {\n  shield(caster, sh, { power: true, type: \"一般\", mod: \"体质\" })\n  vars.血月护盾 = sh\n} else {\n  vars.血月护盾 = 0\n}\nhint(\"血月：消耗 1 附赠动作与每环 15 PP，专注至多 2 回合；成功保持专注至下一回合后可使用对应环位的「血月：攻击」，使用后结束专注。\" + (sh > 0 ? \"持有 \" + sh + \" 威力护盾（一般，体质），专注结束时消失。\" : \"\") + (ring >= 5 && sh > 0 ? \"5 环：持有该护盾时本招式专注豁免优势（请手动处理）。\" : \"\"))"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  const sp = Number(vars.血月护盾) || 0\n  if (sp > 0) {\n    removeShield(caster, sp)\n    vars.血月护盾 = 0\n    hint(\"血月专注结束：已移除护盾。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xue-yue-gong-ji",
    "name": "血月：攻击",
    "description": "2 环 125→215（光耀特殊，1m×12m 线，1 动作，使用后结束血月专注）：敏捷豁免失败受伤并 3 层诅咒，成功修正 -2；不受受威胁影响；3 环可选恶/力场/黯蚀属性；4 环恶改恍惚、力场改共振，对恍惚/恐慌或共振/震荡目标 +0.5/+1；5 环 3m×20m；6 环回复有效伤害 50% HP。",
    "meta": {
      "ring": 2,
      "power": 125,
      "elemType": "光耀",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "属性",
        "label": "3 环起：光耀 / 恶 / 力场 / 黯蚀（属性一致也变为对应属性）",
        "type": "string",
        "default": "光耀"
      },
      {
        "key": "转化",
        "label": "4 环：恶属性可改恍惚 / 力场属性可改共振（其余保持诅咒）",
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
        "code": "const p = [0, 0, 125, 155, 180, 200, 215][ring] || 125\nconst type = ring >= 3 && (属性 === \"恶\" || 属性 === \"力场\" || 属性 === \"黯蚀\") ? 属性 : \"光耀\"\nlet total = 0\nfor (const t of targets) {\n  let mod = 0\n  if (type !== \"恶\" && (t.hasStatus(\"恍惚\") || t.hasStatus(\"恐慌\"))) mod += 0.5\n  if (type !== \"力场\" && (t.hasStatus(\"共振\") || t.hasStatus(\"震荡\"))) mod += 1\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: type, modifier: mod + (sv.ok ? -2 : 0), ignoreMissPenalty: true, upcastBonus: false })\n  if (r.damage > 0) total += r.damage\n  if (!sv.ok) {\n    if (ring >= 4 && type === \"恶\" && 转化 === \"恍惚\") status(t, \"恍惚\", 3)\n    else if (ring >= 4 && type === \"力场\" && 转化 === \"共振\") status(t, \"共振\", 3)\n    else status(t, \"诅咒\", 3)\n  }\n}\nif (ring >= 6 && total > 0) {\n  heal(caster, Math.floor(total * 0.5))\n  hint(\"血月：攻击 6 环：回复有效伤害总量 50% 的 HP（\" + Math.floor(total * 0.5) + \"）。\")\n}\nhint(\"血月：攻击 使用后结束对「血月」的专注；范围 \" + (ring >= 5 ? \"3m 宽 20m 远\" : \"1m 宽 12m 远\") + \"，属性 \" + type + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xun-lei",
    "name": "迅雷",
    "description": "2 环（电特殊，6m 受威胁，1 反应，每短休 1 次；4 环 2 次、6 环 3 次）：看到 6m 内目标正准备攻击/施加负面效果前对其造成 70→110 电特殊伤害；感知豁免失败使本次攻击掷骰 -5（5 环 -10，6 环再减其麻痹层数）；3 环起体质豁免失败 3 层麻痹（6 环改伤害前判定且 5 层）。",
    "meta": {
      "ring": 2,
      "power": 70,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 60,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2,
        "6": 3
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
        "code": "resource(caster, \"reaction\", -1)\nhint(\"迅雷：1 反应（看见 6m 内目标正准备对另一目标攻击或施加负面效果前）。\")\nconst p = [0, 0, 70, 85, 95, 100, 110][ring] || 70\nfor (const t of targets) {\n  if (ring >= 6) {\n    if (!save(t, \"体质\").ok) status(t, \"麻痹\", 5)\n  }\n  damage(t, p, { type: \"电\", upcastBonus: false })\n  if (ring >= 3 && ring < 6) {\n    if (!save(t, \"体质\").ok) status(t, \"麻痹\", 3)\n  }\n  if (!save(t, \"感知\").ok) {\n    const pen = ring >= 5 ? 10 : 5\n    const pois = Number(t.status(\"麻痹\")) || 0\n    hint(\"迅雷：\" + t.name + \" 感知豁免失败 → 本次攻击掷骰 -\" + pen + (ring >= 6 ? \"，并额外减少其麻痹层数 \" + pois : \"\") + \"（请手动应用于目标即将进行的攻击）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xun-zi-li-ren",
    "name": "迅子利刃",
    "description": "2 环（钢特殊挥砍，12m 受威胁，1 动作）：两道利刃各 50→70 威力（3 环 55 / 4 环 60 / 5 环 65 / 6 环 70），原始掷骰至少为 5；命中体质豁免失败 2 层共振（5 环再 2 层流血至多 5 层）；3 环可分别射向 2 个目标（同目标第二道优势）；4 环可附赠动作专注凝聚钢剑（140/155 特殊挥砍，6 环 160/175）；5 环无视掩护；6 环路径上宽 1m 敌人亦受伤害（修正 -1），持钢剑命中减值无效。",
    "meta": {
      "ring": 2,
      "power": 50,
      "elemType": "钢",
      "psType": "特殊",
      "costPP": 60,
      "actionCostByRing": {
        "4": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "同目标",
        "label": "3 环：勾选则两道利刃射向同一目标（第二道优势）；否则前两个目标各一道",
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
        "code": "const p = [0, 0, 50, 55, 60, 65, 70][ring] || 50\nif (targets.length > 0) {\n  const first = targets[0]\n  let second = first\n  if (ring >= 3 && !同目标 && targets.length > 1) second = targets[1]\n  const r1 = damage(first, p, { type: \"钢\", aspect: \"挥砍\", naturalFloor: 5, upcastBonus: false })\n  if (r1.damage > 0) {\n    if (!save(first, \"体质\").ok) {\n      status(first, \"共振\", 2)\n      if (ring >= 5) status(first, \"流血\", 2)\n    }\n  }\n  const opts2 = { type: \"钢\", aspect: \"挥砍\", naturalFloor: 5, upcastBonus: false }\n  if (ring >= 3 && second.code === first.code) opts2.adv = 1\n  const r2 = damage(second, p, opts2)\n  if (r2.damage > 0) {\n    if (!save(second, \"体质\").ok) {\n      status(second, \"共振\", 2)\n      if (ring >= 5) status(second, \"流血\", 2)\n    }\n  }\n}\nif (ring >= 4) hint(\"4 环：可用 1 附赠动作与对应环位 PP 专注至多 1 分钟，凝聚钢剑（单手持 140 特殊挥砍 / 双手 155，5 环 150/165，6 环 160/175，钢属性、享受钢一致加成）；持钢剑命中体质豁免失败也附加 2 层共振。\")\nif (ring >= 5) hint(\"5 环：本招式无视掩护且可穿透掩体；流血最多累加到 5 层。\")\nif (ring >= 6) hint(\"6 环：飞行路径上宽 1m 范围内所有敌人也受本招式伤害（修正 -1）；持钢剑以常规方式使出时命中减值无效。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-yan",
    "name": "盐腌",
    "description": "1 环 40→130 岩石特殊（触及；6 环 3m 点 1m 范围）：敏捷豁免失败进入「盐腌」5 回合（4 环 10 回合）；每回合开始体质失败受 40→130 岩石特殊状态伤害（钢/水属性各 +1 修正）；2 环受伤 +2 层干燥（5 环回合开始 +2 干燥）；3 环移动力 -2m；可被次级复原术解除。",
    "meta": {
      "ring": 1,
      "power": 40,
      "elemType": "岩石",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "盐腌",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      },
      {
        "name": "盐腌·重",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -2
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const stName = ring >= 3 ? \"盐腌·重\" : \"盐腌\"\nconst dur = ring >= 4 ? 10 : 5\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (ring >= 6 && t.code === caster.code) continue\n  if (i > 0 && ring < 6) continue\n  if (!save(t, \"敏捷\").ok) status(t, stName, dur)\n}\nhint(\"盐腌：成功施加「\" + stName + \"」\" + dur + \" 回合；每回合开始体质豁免失败受 40→130 岩石特殊状态伤害（钢/水属性各 +1 修正，已挂载回合开始结算）；2 环伤害时 +2 层干燥；3 环移动力 -2m；5 环回合开始 +2 层干燥。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "const stName = target.hasStatus(\"盐腌·重\") ? \"盐腌·重\" : target.hasStatus(\"盐腌\") ? \"盐腌\" : \"\"\nif (stName !== \"\") {\n  const p = [0, 40, 60, 80, 100, 120, 130][ring] || 40\n  if (ring >= 5) status(target, \"干燥\", 2)\n  if (!save(target, \"体质\").ok) {\n    let mod = 0\n    if (target.hasType(\"钢\")) mod += 1\n    if (target.hasType(\"水\")) mod += 1\n    damage(target, p, { type: \"岩石\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n    if (ring >= 2) status(target, \"干燥\", 2)\n  }\n  removeStatus(target, stName, 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ying-ya",
    "name": "硬压",
    "description": "3 环 160→200 钢物理钝击（触及）：目标当前 HP 每低 5% 伤害修正 -0.1（6 环至多 -1）；4 环力量豁免失败可在伤害后专注至多 10 回合视为擒抱（每回合 1 动作不耗 PP 再用本招式；解除擒抱则专注中断）；5 环 HP ≤ 50% 目标力量豁免及擒抱对抗劣势；6 环豁免额外 +1 劣势。",
    "meta": {
      "ring": 3,
      "power": 160,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "保持擒抱",
        "label": "4 环：力量豁免失败后专注保持擒抱（至多 10 回合）",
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
        "code": "const p = [0, 0, 0, 160, 175, 190, 200][ring] || 160\nfor (const t of targets) {\n  const ratio = t.hp / Math.max(1, t.maxHP)\n  const steps = Math.max(0, Math.floor((1 - ratio) * 20))\n  let mod = -Math.round(steps * 0.1 * 10) / 10\n  if (ring >= 6) mod = Math.max(-1, mod)\n  const sv = save(t, \"力量\")\n  damage(t, p, { type: \"钢\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (ring >= 4 && !sv.ok) {\n    grapple(t, caster)\n    if (保持擒抱) concentrate(caster)\n  }\n}\nif (ring >= 4 && 保持擒抱) hint(\"硬压（4 环）：专注保持擒抱至多 10 回合，每回合可用 1 动作不耗 PP 再用本招式；需保持双手姿势；目标解除擒抱则专注中断。\")"
      }
    ]
  }
]
