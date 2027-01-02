/**
 * PMDnD 官方招式包 · 补充招式（148 式）
 * 由 v2.0.0 batch-00~45 及原分类文件按《招式手册》章节归档整理。
 */
import type { MoveProgram } from '../../ir'

export const SUPPLEMENT_MOVES: MoveProgram[] = [
  {
    "schema": 2,
    "id": "official.ai-zhi-jian",
    "name": "爱之箭",
    "description": "1 环 80→140 妖精物理穿刺（12m 受威胁，远程武器普通攻击）：2 环感知豁免失败 3 层迷离（5 环 5 层）；3 环可用攻击动作；4 环有效伤害 25% 回复自身 HP；6 环给予迷离后立即以 DC=层数+15 感知豁免尝试转为魅惑（失败失去全部迷离）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "妖精",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"妖精\", aspect: \"穿刺\", upcastBonus: false })\n  if (r.damage > 0 && ring >= 4) heal(caster, r.damage * 0.25, {})\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"感知\").ok) {\n      const lay = ring >= 5 ? 5 : 3\n      status(t, \"迷离\", lay)\n      if (ring >= 6) {\n        if (!save(t, \"感知\", { dc: lay + 15 }).ok) {\n          removeStatus(t, \"迷离\", lay)\n          status(t, \"魅惑\", 1)\n          hint(t.name + \"：迷离转化魅惑失败 → 失去全部 \" + lay + \" 层迷离，改为魅惑 1 回合。\")\n        }\n      }\n    }\n  }\n}\nif (ring >= 3) hint(\"爱之箭：3 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.an-ying-zhi-hun",
    "name": "暗影之魂",
    "description": "2 环 95→150 黯蚀特殊（前方 1m 宽 12m 远所有目标）：敏捷豁免失败受伤并 2 层溶解（4 环 3 层），成功 -2 且无溶解；3 环目标每有 1 层溶解，伤害修正 +0.1；5 环失败目标额外魅力豁免失败 +2 层溶解；6 环该额外魅力豁免失败改为先使目标溶解立即结算一次伤害（不扣层数），再获得 2 层溶解。",
    "meta": {
      "ring": 2,
      "power": 95,
      "elemType": "黯蚀",
      "psType": "特殊",
      "costPP": 60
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
        "code": "const p = [0, 0, 95, 115, 120, 140, 150][ring] || 95\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  let mod = sv.ok ? -2 : 0\n  if (ring >= 3) {\n    const dis = t.status(\"溶解\")\n    if (dis > 0) mod += Math.round(dis * 0.1 * 10) / 10\n  }\n  damage(t, p, { type: \"黯蚀\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"溶解\", ring >= 4 ? 3 : 2)\n    if (ring >= 5) {\n      if (!save(t, \"魅力\").ok) {\n        if (ring >= 6) {\n          if (t.status(\"溶解\") > 0) tickStatus(t, \"溶解\")\n          status(t, \"溶解\", 2)\n        } else {\n          status(t, \"溶解\", 2)\n        }\n      }\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bao-shi-shan-bao",
    "name": "宝石闪爆",
    "description": "2 环 90→150 岩石特殊（12m 受威胁，点半径 3m，5 环 4m）：敏捷豁免失败受伤并 +2 层干燥（3 环 3 层、6 环 5 层），成功修正 -2；4 环失败者额外体质豁免失败目盲 1 回合（6 环 3 回合）；6 环不伤友方。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "岩石",
      "psType": "特殊",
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nconst rad = ring >= 5 ? 4 : 3\nconst dry = ring >= 6 ? 5 : ring >= 3 ? 3 : 2\nhint(\"宝石闪爆：12m 内指定点周围 \" + rad + \"m 范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 6 && isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"岩石\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"干燥\", dry)\n    if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"目盲\", ring >= 6 ? 3 : 1)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bao-po-ren",
    "name": "爆破刃",
    "description": "1 环 75→130 力场物理挥砍（触及，攻击优势）：3 环体质豁免失败 3 层共振；4 环对共振目标额外优势；5 环暴击攻击掷骰 +5；6 环按目标每 10 层共振暴击阈值 -1（最多 -2）；2 环起预备获得同环位「爆破刃：普通攻击」（6 环普通攻击命中直接 +1 共振）。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "力场",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "目标共振",
        "label": "4 环：目标已被本招式附加共振（额外 +1 优势）",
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
        "code": "const p = [0, 75, 85, 100, 110, 120, 130][ring] || 75\nfor (const t of targets) {\n  const opts = { type: \"力场\", aspect: \"挥砍\", adv: 1 + (ring >= 4 && 目标共振 ? 1 : 0), upcastBonus: false }\n  if (ring >= 5) opts.critRollBonus = 5\n  if (ring >= 6) opts.critThreshold = 20 - Math.min(2, Math.floor(t.status(\"共振\") / 10))\n  const r = damage(t, p, opts)\n  if (r.hit && ring >= 3) {\n    if (!save(t, \"体质\").ok) status(t, \"共振\", 3)\n  }\n}\nif (ring >= 2) hint(\"爆破刃：预备 2 环及以上自动获得同环位「爆破刃：普通攻击」（解除预备移除；6 环普通攻击命中直接 +1 共振；请手动管理）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bao-po-ren-pu-tong-gong-ji",
    "name": "爆破刃：普通攻击",
    "description": "2 环 110→175 力场物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击；6 环起命中直接附加 1 层共振。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "力场",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"力场\", aspect: \"挥砍\", upcastBonus: false })\n  if (r.hit && ring >= 6) status(t, \"共振\", 1)\n}\nhint(\"爆破刃：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bao-po-shu",
    "name": "爆破术",
    "description": "1 环 80→140 力场特殊（12m 受威胁）：2 环体质豁免失败 3 层共振（5 环 5 层）；4 环额外感知失败 2 层破防（5 环 4 层）；5 环主目标对本招式所有豁免劣势；3 环可选 1.5m 爆炸（修正 -2），6 环可选 3m 仅敌方爆炸（修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "扩大爆炸",
        "label": "3 环：目标点周围 1.5m 所有目标（伤害修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "大范围爆炸",
        "label": "6 环：目标点周围 3m 所有敌方目标（伤害修正 -1）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst big = ring >= 6 && 大范围爆炸\nconst small = !big && ring >= 3 && 扩大爆炸\nconst mod = big ? -1 : small ? -2 : 0\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const isMain = i === 0\n  if (!isMain && big && (t.code === caster.code || isAlly(caster, t))) continue\n  if (!isMain && !big && !small) continue\n  const svCon = save(t, \"体质\", { dis: isMain && ring >= 5 ? 1 : 0 })\n  const r = damage(t, p, { type: \"力场\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2 && !svCon.ok) status(t, \"共振\", isMain && ring >= 5 ? 5 : 3)\n  if (ring >= 4) {\n    if (!save(t, \"感知\", { dis: isMain && ring >= 5 ? 1 : 0 }).ok) status(t, \"破防\", isMain && ring >= 5 ? 4 : 2)\n  }\n}\nif (big) hint(\"爆破术：3m 范围爆炸（仅敌方，伤害修正 -1）。\")\nif (small) hint(\"爆破术：1.5m 范围爆炸（所有目标，伤害修正 -2）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ben-lei-zhu-fu",
    "name": "奔雷祝福",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次，6m，6 环 12m）：使目标移动力 +4m 持续 5 回合（3 环 +6m、6 环 +8m）；4 环先解除目标的减速/踉跄/束缚/擒抱等状态再给予加成。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "电",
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
    "statuses": [
      {
        "name": "奔雷祝福·4",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 4
      },
      {
        "name": "奔雷祝福·6",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 6
      },
      {
        "name": "奔雷祝福·8",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 8
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const mov = ring >= 6 ? 8 : ring >= 3 ? 6 : 4\nconst stName = mov === 8 ? \"奔雷祝福·8\" : mov === 6 ? \"奔雷祝福·6\" : \"奔雷祝福·4\"\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 4) {\n    if (t.hasStatus(\"束缚\")) removeStatus(t, \"束缚\")\n    if (t.hasStatus(\"擒抱\")) releaseGrapple(t)\n    hint(t.name + \"：4 环 — 先解除移动力减少/踉跄/束缚/擒抱等状态，再获得移动力加成。\")\n  }\n  status(t, stName, 5)\n}\nhint(\"奔雷祝福：目标移动力 +\" + mov + \"m，持续 5 回合；\" + (ring >= 6 ? \"6 环施法距离 12m。\" : \"施法距离 6m。\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-du-tu-ji",
    "name": "病毒突击",
    "description": "1 环 80→140 毒物理钝击（4m 突进，3 环 6m）：2 环体质豁免失败 2 层中毒（5 环 3 层）；4 环另 +3 层腐蚀；6 环路径 1m 宽其他敌人也受效应（修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 80,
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (i > 0 && ring < 6) continue\n  const mod = i > 0 ? -1 : 0\n  const r = damage(t, p, { type: \"毒\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"体质\").ok) status(t, \"中毒\", ring >= 5 ? 3 : 2)\n  }\n  if (ring >= 4) {\n    if (!save(t, \"体质\").ok) status(t, \"腐蚀\", 3)\n  }\n}\nhint(\"病毒突击：4m（3 环 6m）突进不招致借机\" + (ring >= 6 ? \"；列表其余目标视为路径敌人（修正 -1）\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bo-dao-guang-shu",
    "name": "波导光束",
    "description": "2 环 90→150 格斗特殊（前方 1m 宽 12m，6 环 3m 宽）：敏捷豁免失败受伤并获 2 层看破（3 环 3 层、5 环 5 层），成功 -2；4 环失败另 +3 层破防；6 环给予看破后立即以 DC=层数+15 智力豁免尝试转为超会心（失败失去全部看破）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "格斗",
      "psType": "特殊",
      "costPP": 60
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"格斗\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    const lay = ring >= 5 ? 5 : ring >= 3 ? 3 : 2\n    status(t, \"看破\", lay)\n    if (ring >= 4) status(t, \"破防\", 3)\n    if (ring >= 6) {\n      if (!save(t, \"智力\", { dc: lay + 15 }).ok) {\n        removeStatus(t, \"看破\", lay)\n        status(t, \"超会心\", 1)\n        hint(t.name + \"：看破转化超会心失败 → 失去本次全部看破层数，获得 1 层超会心。\")\n      }\n    }\n  }\n}\nhint(\"波导光束：前方 \" + (ring >= 6 ? \"3m 宽 12m 远\" : \"1m 宽 12m 远\") + \"所有目标（请选中）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.cai-die-huan-meng",
    "name": "彩蝶幻梦",
    "description": "2 环 90→150 虫特殊（12m 受威胁，点半径 3m，5 环 4m）：敏捷豁免失败受伤 +2 层信息素（3 环 3 层），成功修正 -2；4 环失败者额外感知豁免失败睡眠 1 回合（6 环成功者也需感知豁免）；6 环信息素后追加信息素转锁定敏捷豁免（DC=层数+15）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "虫",
      "psType": "特殊",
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nconst rad = ring >= 5 ? 4 : 3\nconst info = ring >= 3 ? 3 : 2\nhint(\"彩蝶幻梦：12m 内指定点周围 \" + rad + \"m 范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"虫\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"信息素\", info)\n    if (ring >= 6) {\n      const total = Number(t.status(\"信息素\")) || 0\n      if (total > 0 && !save(t, \"敏捷\", { dc: total + 15 }).ok) hint(t.name + \"：信息素转锁定敏捷豁免（DC \" + (total + 15) + \"）失败 → 进入锁定（层数不足 20 时信息素全部消失，请手动处理）。\")\n    }\n    if (ring >= 4 && !save(t, \"感知\").ok) status(t, \"睡眠\", 1)\n  } else if (ring >= 6) {\n    if (!save(t, \"感知\").ok) status(t, \"睡眠\", 1)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chan-rao-zu-zhou",
    "name": "缠绕诅咒",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次）6m（6 环 12m）：敏捷豁免失败移动力 -4m（3 环 -6m、6 环 -10m）5 回合（不低于 1m）；豁免成功不消耗使用次数；4 环先驱散目标直接移动力上升状态。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "虫",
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
    "statuses": [
      {
        "name": "缠绕诅咒·减速4",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -4
      },
      {
        "name": "缠绕诅咒·减速6",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -6
      },
      {
        "name": "缠绕诅咒·减速10",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -10
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const stName = ring >= 6 ? \"缠绕诅咒·减速10\" : ring >= 3 ? \"缠绕诅咒·减速6\" : \"缠绕诅咒·减速4\"\nfor (const t of targets) {\n  if (!save(t, \"敏捷\").ok) {\n    if (ring >= 4) hint(t.name + \"：4 环先驱散其直接移动力上升状态（请手动移除）。\")\n    status(t, stName, 5)\n  } else hint(t.name + \"：敏捷豁免成功，本招式使用次数不消耗（请手动返还）。\")\n}\nhint(\"缠绕诅咒：移动力下降不使目标移动力低于 1m；距离 \" + (ring >= 6 ? 12 : 6) + \"m。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chi-mei-wang-liang",
    "name": "魑魅魍魉",
    "description": "3 环（幽灵，6m，1 动作，每短休 1 次；5 环 2 次）：指定地点周围 3m（4 环 4m）内敌方目标智力豁免失败特攻 -35（6 环 -55，豁免劣势），成功仍 -15（6 环 -25）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "幽灵",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "5": 2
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
        "code": "const drop = ring >= 6 ? 55 : 35\nconst okDrop = ring >= 6 ? 25 : 15\nhint(\"魑魅魍魉：指定地点周围 \" + (ring >= 4 ? \"4\" : \"3\") + \"m 内所有敌方目标。\")\nfor (const t of targets) {\n  const svOpts = {}\n  if (ring >= 6) svOpts.dis = 1\n  const sv = save(t, \"智力\", svOpts)\n  levelMod(t, \"特攻\", sv.ok ? -okDrop : -drop)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chi-yang-da-ji",
    "name": "炽阳打击",
    "description": "1 环 100→175 光耀物理钝击（触及，视为近战徒手/武器普通攻击）：2 环魅力豁免失败 3 层诅咒（5 环 5 层）；3 环可用攻击动作；4 环体质失败目盲 1 回合；6 环目标对本招式所有豁免劣势，且有效伤害 50% 回复自身 HP。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "光耀",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"光耀\", aspect: \"钝击\", upcastBonus: false })\n  if (r.damage > 0 && ring >= 6) heal(caster, r.damage * 0.5, {})\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"魅力\", { dis: ring >= 6 ? 1 : 0 }).ok) status(t, \"诅咒\", ring >= 5 ? 5 : 3)\n  }\n  if (ring >= 4) {\n    if (!save(t, \"体质\", { dis: ring >= 6 ? 1 : 0 }).ok) status(t, \"目盲\", 1)\n  }\n}\nif (ring >= 3) hint(\"炽阳打击：3 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ci-bao-she-xian",
    "name": "磁暴射线",
    "description": "1 环 80→140 电特殊（12m 受威胁）：2 环体质豁免失败 3 层麻痹（4 环 5 层）；3 环对目标周围 1.5m 内 1 名随机目标追加伤害（修正 -4）；5 环改为 2 名随机目标；6 环 3m 内 2 名自选目标、可用攻击动作。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "电",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst extraMax = ring >= 5 ? 2 : ring >= 3 ? 1 : 0\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const isMain = i === 0\n  const isExtra = i > 0 && i <= extraMax\n  if (i > 0 && !isExtra) continue\n  const mod = isExtra ? -4 : 0\n  const r = damage(t, p, { type: \"电\", modifier: mod, upcastBonus: false })\n  if (!isMain || !r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"体质\").ok) status(t, \"麻痹\", ring >= 4 ? 5 : 3)\n  }\n}\nif (ring >= 6) hint(\"磁暴射线：6 环附带目标可从周围 3m 内自选（列表其余目标，修正 -4）；可使用 1 个攻击动作施放。\")\nelse if (ring >= 3) hint(\"磁暴射线：\" + (ring >= 5 ? \"2 名\" : \"1 名\") + \"随机附带目标请在 1.5m 内选择（列表其余目标，修正 -4）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-di-zhi-dun",
    "name": "大地之盾",
    "description": "3 环 100→130 地面护盾（自身周围 3m 友方，4 环 6m，5 环可 6m 内指定点）：沙尘暴 ≥5 层时伤害修正 +1；4 环持有者视为拥有沙暴适应；6 环沙尘暴 ≥5 层时回避 +3，可用 1 附赠动作施放（修正 -2）。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "地面",
      "costPP": 90
    },
    "params": [
      {
        "key": "附赠施放",
        "label": "6 环：改用 1 个附赠动作施放（伤害修正 -2）",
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
      "side": "ally",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 100, 110, 120, 130][ring] || 100\nconst bonus = ring >= 6 && 附赠施放\nconst dustMod = (Number(env.get(\"沙尘暴\")) || 0) >= 5 ? 1 : 0\nconst mod = dustMod + (bonus ? -2 : 0)\nif (bonus) resource(caster, \"bonusAction\", -1)\nconst rad = ring >= 4 ? 6 : 3\nhint(\"大地之盾：给予 \" + rad + \"m 范围内所有友方 \" + p + \" 威力护盾（地面）\" + (ring >= 5 ? \"；5 环起可在 6m 内指定任意一点，该点附近所有友方获得效果（请选中范围内友方，含自己）\" : \"（含自己，请选中范围内友方）\") + (dustMod > 0 ? \"；当前沙尘暴 ≥5 层 → 护盾修正 +1\" : \"\") + (bonus ? \"；6 环附赠施放 → 修正 -2\" : \"\") + \"。\")\nfor (const t of targets) {\n  shield(t, p, { power: true, type: \"地面\", modifier: mod })\n}\nif (ring >= 4) hint(\"4 环：持有该护盾的目标视为拥有沙暴适应。\" + (ring >= 6 ? \"6 环：持有护盾且处于 ≥5 层沙尘暴天气下时拥有回避 +3。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-di-zhi-quan",
    "name": "大地之拳",
    "description": "1 环 100→175 地面物理钝击（触及，6 环 3m）：视为近战普通攻击；2 环起体质豁免失败 +3 层干燥（5 环 5 层）；4 环力量豁免失败击退至多 3m；6 环攻击触及外目标时改为向自身方向牵引至多 3m。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "地面",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const near = distance(caster, t) <= 1.5\n  damage(t, p, { type: \"地面\", aspect: \"钝击\", upcastBonus: false })\n  if (ring >= 2 && !save(t, \"体质\").ok) status(t, \"干燥\", ring >= 5 ? 5 : 3)\n  if (ring >= 4 && !save(t, \"力量\").ok) {\n    if (ring >= 6 && !near) pull(t, 3)\n    else push(t, 3)\n  }\n}\nhint(\"大地之拳：视为一次近战徒手或武器普通攻击。\" + (ring >= 3 ? \"3 环起可用 1 个攻击动作施放。\" : \"\") + (ring >= 6 ? \"6 环：可带动大地攻击 3m 内目标；攻击触及范围外目标且其力量豁免失败时，击退改为朝自身方向牵引至多 3m。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tan-mu-tian-tang",
    "name": "弹幕天堂",
    "description": "1 环（6m/18m，6 环 12m/30m；受威胁）：1+1d4（4 环 2+1d4）颗钢物理穿刺各 25→50（每升一环 +5），每层「弹幕天堂：连发」子弹 +1（最多 4 层，6 环 5 层）；2 环可耗 6m 移动力使攻击优势；3 环起每次使用 +1 层连发；5 环有连发状态时子弹穿透（每层多穿 1 个目标，每次 -2 修正）。",
    "meta": {
      "ring": 1,
      "power": 25,
      "elemType": "钢",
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
        "name": "弹幕天堂：连发",
        "accumulate": false,
        "stack": 5,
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
        "code": "const p = 25 + 5 * (ring - 1)\nconst maxLay = ring >= 6 ? 5 : 4\nconst layers = Math.min(maxLay, Number(caster.status(\"弹幕天堂：连发\")) || 0)\nconst bullets = (ring >= 4 ? 2 : 1) + randInt(1, 4) + layers\nconst pen = ring >= 5 && layers > 0 ? 1 + layers : 1\nconst maxN = Math.min(targets.length, pen)\nfor (let ti = 0; ti < maxN; ti++) {\n  const t = targets[ti]\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const mod = -2 * ti\n  for (let k = 0; k < bullets; k++) {\n    damage(t, p, { type: \"钢\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n  }\n}\nif (ring >= 3) {\n  const cur = Number(caster.status(\"弹幕天堂：连发\")) || 0\n  if (cur < maxLay) status(caster, \"弹幕天堂：连发\", 1)\n}\nhint(\"弹幕天堂：共射出 \" + bullets + \" 颗子弹（含连发状态 \" + layers + \" 层加成\" + (ring >= 5 && layers > 0 ? \"，穿透最多 \" + pen + \" 个目标，每个后续目标修正 -2\" : \"\") + \"）。两段施法距离同远程武器常规/最大射程，超过常规射程攻击具有劣势。\" + (ring >= 2 ? \"2 环：可消耗 6m 移动力使本次攻击获得优势。\" : \"\") + (ring >= 3 ? \"3 环起每次使用叠加 1 层「弹幕天堂：连发」（最多 \" + maxLay + \" 层，每回合未使用则下回合开始失去全部）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.di-mai-sheng-jian",
    "name": "地脉圣剑",
    "description": "1 环 85→175 地面物理挥砍（触及）：体质豁免失败 +2 层干燥（5 环 3 层）；2 环预备自动获普通攻击；3 环普通攻击命中干燥目标 2 次后下次本招式变范围斩击（触及 +1m，6 环 +2.5m）；4 环可选剑气（1m 宽 6m，-2；强化后 1m 宽 12m，-1；6 环 3m 宽 12m，附加 5 层干燥）。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "剑气",
        "label": "4 环：挥出 1m 宽 6m 远剑气（修正 -2；强化后 1m 宽 12m，-1；6 环 3m 宽 12m，5 层干燥）",
        "type": "bool",
        "default": false
      },
      {
        "key": "强化斩击",
        "label": "3 环：已被普通攻击强化（本次为范围斩击，触及 +1m，6 环 +2.5m）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst slash = ring >= 4 && 剑气\nconst mod = slash ? (强化斩击 ? -1 : -2) : 0\nconst dry = ring >= 6 && (slash || 强化斩击) ? 5 : ring >= 5 ? 3 : 2\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"地面\", aspect: \"挥砍\", modifier: mod, upcastBonus: false })\n  if (!save(t, \"体质\").ok) status(t, \"干燥\", dry)\n}\nif (ring >= 2) hint(\"2 环起：预备本招式时自动获得相同环位的固有招式「地脉圣剑：普通攻击」，解除预备时移除。\")\nif (ring >= 3) hint(\"3 环：地脉圣剑：普通攻击每对干燥目标成功命中 2 次，下一次地脉圣剑变为范围斩击（攻击你触及范围 +\" + (ring >= 6 ? \"2.5\" : \"1\") + \"m 内所有敌人，可用「强化斩击」参数标记）。\")\nif (slash) hint(\"剑气：1m 宽 \" + (ring >= 6 ? \"3m 宽\" : 强化斩击 ? \"\" : \"6m\") + \" 远范围内所有目标（\" + (ring >= 6 ? \"12m 远\" : 强化斩击 ? \"12m 远\" : \"6m 远\") + \"），伤害修正 \" + mod + (ring >= 6 ? \"，附加 5 层干燥\" : \"\") + \"，受威胁状态。\")\nif (ring >= 6) hint(\"6 环：地脉圣剑：普通攻击造成伤害后附加 1 层干燥（不视为本招式附加的干燥）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.di-mai-sheng-jian-pu-tong-gong-ji",
    "name": "地脉圣剑：普通攻击",
    "description": "2 环 110→175 地面物理挥砍（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "地面",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  damage(t, p, { type: \"地面\", aspect: \"挥砍\", upcastBonus: false })\n}\nhint(\"地脉圣剑：普通攻击：视为一次近战徒手或近战武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.deng-li-zi-hu-dun",
    "name": "等离子护盾",
    "description": "3 环 100→130 电护盾：给予自身周围 3m（6 环 6m）内所有友方（含自己）威力护盾；持有者回合开始若上回合起未受伤可免费重获护盾；4 环可专注（修正 +1，护盾破仍可重获，断专注移除）；5 环可反应转移护盾给 3m 内持盾队友；6 环可选额外 +2 修正但 HP 上限减少 20%。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "电",
      "costPP": 90,
      "actionCostByRing": {
        "5": ["action", "reaction"]
      }
    },
    "params": [
      {
        "key": "保持专注",
        "label": "4 环：保持专注（伤害修正 +1，护盾破仍可重获）",
        "type": "bool",
        "default": false
      },
      {
        "key": "额外强化",
        "label": "6 环：伤害修正额外 +2，但自身 HP 上限 -20%（可叠加）",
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
      "side": "ally",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 100, 110, 120, 130][ring] || 100\nlet mod = ring >= 4 && 保持专注 ? 1 : 0\nif (ring >= 6 && 额外强化) mod += 2\nconst list = targets.length > 0 ? targets : [caster]\nfor (const t of list) {\n  if (t.code === caster.code || isAlly(caster, t)) shield(t, p, { power: true, type: \"电\", modifier: mod })\n}\nif (ring >= 4 && 保持专注) concentrate(caster)\nif (ring >= 6 && 额外强化) hint(\"等离子护盾（6 环）：额外 +2 修正，但你 HP 上限减少 20%（可叠加，持续至战斗结束，请手动记录）。\")\nhint(\"等离子护盾：范围 \" + (ring >= 6 ? 6 : 3) + \"m 内所有友方（含自己，请选中）获得 \" + p + \" 威力护盾（修正 +\" + mod + \"）；持有者回合开始若上回合起未受伤可免费重获。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.die-yi-jian",
    "name": "蝶翼箭",
    "description": "1 环 80→140（虫物理穿刺，12m 受威胁，1 动作）：视为远程武器普通攻击；2 环敏捷豁免失败 3 层信息素；3 环起可用攻击动作；4 环再感知豁免失败 3 层瞌睡；5 环可额外消耗移动力等量延长射程，或对友方无伤射击使其下回合 1 倍移动力飞行至多 4m；6 环每额外消耗 2m 移动力本次攻击原始掷骰 +1（至多到 19）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "额外移动力",
        "label": "5 环：额外消耗的移动力米数（等量延长射程）；6 环每 2m 使本次攻击原始掷骰 +1（至多到 19）",
        "type": "number",
        "default": 0
      },
      {
        "key": "友方目标",
        "label": "5 环：对友方目标（可以是自己）射出，不造成伤害并使其下回合可 1 倍移动力飞行至多 4m",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nfor (const t of targets) {\n  if (ring >= 5 && 友方目标) {\n    hint(\"蝶翼箭（友方）：对 \" + t.name + \" 不造成伤害与追加效果，使其接下来一回合可以 1 倍移动力飞行至多 4m（不叠加；射击自己则本回合获得）。\")\n    continue\n  }\n  const opts = { type: \"虫\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 6 && 额外移动力 > 0) {\n    const bonus = Math.min(9, Math.floor(额外移动力 / 2))\n    if (bonus > 0) {\n      opts.naturalBonus = bonus\n      hint(\"蝶翼箭 6 环：额外消耗移动力 \" + 额外移动力 + \"m → 本次攻击原始掷骰 +\" + bonus + \"（至多到 19）。\")\n    }\n  }\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2 && !save(t, \"敏捷\").ok) status(t, \"信息素\", 3)\n  if (ring >= 4 && !save(t, \"感知\").ok) status(t, \"瞌睡\", 3)\n}\nhint(\"蝶翼箭视为一次远程武器普通攻击\" + (ring >= 3 ? \"；3 环起可用攻击动作施放\" : \"\") + (ring >= 5 ? \"；5 环起可额外消耗移动力等量延长射程\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dong-han-chong-feng",
    "name": "冻寒冲锋",
    "description": "4 环 145→165 黯蚀物理钝击（6m，1 动作）：消耗等量移动力沿任意轨迹冲锋至目标处（不招致借机），对第一个目标造成伤害；魅力豁免失败 +3 层溶解；命中则自身受同威力无属性物理钝击（修正 -4）；5 环起可继续冲锋（每个后续目标敏捷豁免失败受攻击修正 -2，不触发额外效果，自伤改 -6）；6 环可用跳跃，可多次伤害同一目标（间隔 3m）。",
    "meta": {
      "ring": 4,
      "power": 145,
      "elemType": "黯蚀",
      "psType": "物理",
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
        "code": "const p = [0, 0, 0, 0, 145, 155, 165][ring] || 145\nconst main = targets[0]\nif (main) {\n  const r = damage(main, p, { type: \"黯蚀\", aspect: \"钝击\", upcastBonus: false })\n  if (!save(main, \"魅力\").ok) status(main, \"溶解\", 3)\n  if (r.hit) {\n    damage(caster, p, { type: \"无属性\", aspect: \"钝击\", noAttackRoll: true, modifier: -4, upcastBonus: false })\n    hint(\"冻寒冲锋：命中 \" + main.name + \"，自身受到 \" + p + \" 威力无属性物理钝击伤害（修正 -4）。\")\n  }\n}\nif (ring >= 5) {\n  for (let i = 1; i < targets.length; i++) {\n    const o = targets[i]\n    if (o.code === caster.code || isAlly(caster, o)) continue\n    if (save(o, \"敏捷\").ok) { hint(o.name + \" 敏捷豁免成功：不受本招式伤害。\"); continue }\n    const r2 = damage(o, p, { type: \"黯蚀\", aspect: \"钝击\", modifier: -2, upcastBonus: false })\n    if (r2.hit) damage(caster, p, { type: \"无属性\", aspect: \"钝击\", noAttackRoll: true, modifier: -6, upcastBonus: false })\n  }\n  hint(\"冻寒冲锋 5 环：撞到第一个目标后可继续消耗等量移动力冲锋且不再停下（列表其余目标依次判定：敏捷豁免失败受攻击修正 -2 且不触发其余附加效果，自伤修正改 -6；每个目标每次施放仅被攻击一次）。\")\n}\nhint(\"冻寒冲锋：6m 内任意轨迹冲锋至第一个目标（列表第一个），消耗等量移动力，不招致借机攻击，不能超出施法距离。\" + (ring >= 6 ? \"6 环：冲锋期间可不消耗附赠动作使用跳跃（长度/高度不限但不能超出施法距离）；同一目标可多次伤害，但需在上次撞到后至少再冲锋 3m。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dou-qi-zhan-hun",
    "name": "斗气战魂",
    "description": "3 环（每短休 1 次，5 环 2 次）：自身与 3m（4 环 6m）内友方物攻 +35（6 环 +55）；也可选择仅强化范围内一名友方（可为自身），物攻 +45（6 环 +65）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "格斗",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "5": 2
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "单体目标",
        "label": "仅强化一名友方目标（可为自身），物攻 +45（6 环 +65）",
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
        "code": "if (单体目标) {\n  const t = targets.length > 0 ? targets[0] : caster\n  const amt = ring >= 6 ? 65 : 45\n  levelMod(t, \"物攻\", amt)\n  hint(\"斗气战魂：仅强化 \" + t.name + \"，物攻 +\" + amt + \"。\")\n} else {\n  const amt = ring >= 6 ? 55 : 35\n  levelMod(caster, \"物攻\", amt)\n  for (const t of targets) {\n    if (t.code !== caster.code && isAlly(caster, t)) levelMod(t, \"物攻\", amt)\n  }\n  hint(\"斗气战魂：你与范围内 \" + (ring >= 4 ? 6 : 3) + \"m 所有友方物攻 +\" + amt + \"（请选中范围内友方）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-biao",
    "name": "毒镖",
    "description": "1 环 75→155 毒物理穿刺（6m 受威胁，远程武器普通攻击）：体质豁免失败 2/3/5 层中毒；3 环可用攻击动作；4 环不受受威胁影响，使用后可免费无借机移动 1m；6 环攻击优势层数同步为目标体质豁免劣势，攻击 ≥8 层中毒目标具有优势。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "毒",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "攻击优势层数",
        "label": "6 环：本次攻击已有的优势层数（目标体质豁免获得等量劣势）",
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
        "code": "const p = [0, 75, 100, 120, 135, 145, 155][ring] || 75\nconst advIn = ring >= 6 ? Math.max(0, Math.floor(Number(攻击优势层数) || 0)) : 0\nfor (const t of targets) {\n  const opts = { type: \"毒\", aspect: \"穿刺\", upcastBonus: false }\n  let adv = advIn\n  if (ring >= 6 && t.status(\"中毒\") >= 8) adv += 1\n  if (adv > 0) opts.adv = adv\n  if (ring >= 4) opts.ignoreMissPenalty = true\n  const r = damage(t, p, opts)\n  if (r.hit) {\n    const lay = ring >= 5 ? 5 : ring >= 2 ? 3 : 2\n    if (!save(t, \"体质\", { dis: advIn }).ok) status(t, \"中毒\", lay)\n  }\n}\nif (ring >= 3) hint(\"毒镖：3 环起可使用 1 个攻击动作施放。\")\nif (ring >= 4) hint(\"毒镖（4 环）：不受受威胁影响；使用后可不耗移动力立即移动 1m 且不招致借机攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-yu",
    "name": "毒雨",
    "description": "3 环（每短休 1 次，5 环 2 次）6m 指定点 3m（4 环 4m）所有敌方：魅力豁免失败特防 -35（6 环 -55 且豁免劣势），成功特防 -15（6 环 -25）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "毒",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "5": 2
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
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"魅力\", { dis: ring >= 6 ? 1 : 0 })\n  const down = ring >= 6 ? (sv.ok ? -25 : -55) : (sv.ok ? -15 : -35)\n  levelMod(t, \"特防\", down)\n}\nhint(\"毒雨：6m 指定点周围 \" + (ring >= 4 ? 4 : 3) + \"m 内所有敌方目标（请选中）；6 环魅力豁免劣势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.e-yi-man-guan",
    "name": "恶意满贯",
    "description": "3 环（每短休 1 次，5 环 2 次）6m 指定点 3m（4 环 4m）范围所有敌方：力量豁免失败物攻 -35（6 环 -55 且豁免劣势），成功物攻 -15（6 环 -25）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "恶",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "5": 2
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
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"力量\", { dis: ring >= 6 ? 1 : 0 })\n  const down = ring >= 6 ? (sv.ok ? -25 : -55) : (sv.ok ? -15 : -35)\n  levelMod(t, \"物攻\", down)\n}\nhint(\"恶意满贯：6m 指定点周围 \" + (ring >= 4 ? 4 : 3) + \"m 范围内所有敌方目标（请选中）；6 环目标力量豁免劣势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.e-yi-zhi-dun",
    "name": "恶意之盾",
    "description": "1 环 80→165 威力护盾（12m）：受护盾目标被一次完整攻击后，攻击者命中 -3（5 环 -5；3 环同时回避 -3），持续 1 回合、同一攻击者不叠加（6 环可叠加）；2 环护盾被击破时周围 2.5m 敌方感知豁免失败 3 层恍惚（6 环 5 层且击破者豁免劣势）；4 环目标回合开始若上回合未受攻击可免费对触及内目标施加命中 -3。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "恶",
      "costPP": 30
    },
    "params": [
      {
        "key": "触发四环效果",
        "label": "4 环：护盾目标回合开始且上回合未受攻击时，对触及内目标施加命中 -3（1 回合）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "恶意之盾·威压",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -3
      },
      {
        "name": "恶意之盾·强威压",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -5
      },
      {
        "name": "恶意之盾·回避",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -3
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 80, 105, 130, 145, 155, 165][ring] || 80\nconst stName = ring >= 5 ? \"恶意之盾·强威压\" : \"恶意之盾·威压\"\nfor (const t of targets) {\n  shield(t, p, { power: true, type: \"恶\" })\n  status(t, stName, 1)\n  if (ring >= 3) status(t, \"恶意之盾·回避\", 1)\n  hint(t.name + \"：获得 \" + p + \" 威力恶属性护盾；受击修正 -\" + (ring >= 5 ? 5 : 3) + \"（以攻击者命中下降近似）\" + (ring >= 3 ? \"，并附带回避 -3\" : \"\") + \"，持续 1 回合；同一攻击者不可重复叠加（6 环改为可叠加、仅刷新持续时间）。\")\n}\nif (ring >= 2) hint(\"恶意之盾：护盾因受击消失时，周围 2.5m 敌方感知豁免失败获得 \" + (ring >= 6 ? 5 : 3) + \" 层恍惚\" + (ring >= 6 ? \"（击破护盾者该豁免劣势）\" : \"\") + \"；请手动在护盾消失时结算。\")\nif (ring >= 4 && 触发四环效果) {\n  if (targets.length >= 2) {\n    status(targets[1], stName, 1)\n    hint(\"恶意之盾（4 环）：已对第二个选中目标施加命中下降效果；目标回合开始若上回合未受敌方攻击可免费发动（触及内一名目标，持续 1 回合）。\")\n  } else hint(\"恶意之盾（4 环）：目标回合开始且上回合未受攻击时，可免费对其触及内一名目标施加命中 -3（请手动选择目标）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fang-xian-wa-jie",
    "name": "防线瓦解",
    "description": "5 环 180（力场特殊，12m 受威胁，1 动作）：感知豁免失败受伤并严重破防；成功伤害修正 -2 并获 10 层破防。",
    "meta": {
      "ring": 5,
      "power": 180,
      "elemType": "力场",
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
        "code": "for (const t of targets) {\n  if (!save(t, \"感知\").ok) {\n    damage(t, 180, { type: \"力场\", upcastBonus: false })\n    status(t, \"严重破防\", 1)\n  } else {\n    damage(t, 180, { type: \"力场\", modifier: -2, upcastBonus: false })\n    status(t, \"破防\", 10)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fu-shi-pen-lin",
    "name": "腐蚀喷淋",
    "description": "1 环 1 动作（6m）：体质豁免失败获得 5 层腐蚀（3 环 10 层）；5 环失败改为 1 回合腐化，成功也获 5 层腐蚀；环位每翻倍可多指定一个目标。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "酸",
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
        "code": "for (const t of targets) {\n  const sv = save(t, \"体质\")\n  if (ring >= 5) {\n    if (!sv.ok) status(t, \"腐化\", 1)\n    else status(t, \"腐蚀\", 5)\n  } else if (!sv.ok) {\n    status(t, \"腐蚀\", ring >= 3 ? 10 : 5)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fu-shi-zhi-ren",
    "name": "腐蚀之刃",
    "description": "1 环 75→130 酸物理挥砍（触及，攻击优势）：3 环体质豁免失败 3 层腐蚀；4 环对腐蚀目标额外优势；5 环暴击攻击掷骰 +5；6 环按目标每 10 层腐蚀暴击阈值 -1（最多 -2）；2 环起预备获得同环位普通攻击（6 环命中直接 +1 腐蚀）。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "酸",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "目标腐蚀",
        "label": "4 环：目标已被本招式附加腐蚀（额外 +1 优势）",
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
        "code": "const p = [0, 75, 85, 100, 110, 120, 130][ring] || 75\nfor (const t of targets) {\n  const opts = { type: \"酸\", aspect: \"挥砍\", adv: 1 + (ring >= 4 && 目标腐蚀 ? 1 : 0), upcastBonus: false }\n  if (ring >= 5) opts.critRollBonus = 5\n  if (ring >= 6) opts.critThreshold = 20 - Math.min(2, Math.floor(t.status(\"腐蚀\") / 10))\n  const r = damage(t, p, opts)\n  if (r.hit && ring >= 3) {\n    if (!save(t, \"体质\").ok) status(t, \"腐蚀\", 3)\n  }\n}\nif (ring >= 2) hint(\"腐蚀之刃：预备 2 环及以上自动获得同环位「腐蚀之刃：普通攻击」（解除预备移除；6 环普通攻击命中直接 +1 腐蚀；请手动管理）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fu-shi-zhi-ren-pu-tong-gong-ji",
    "name": "腐蚀之刃：普通攻击",
    "description": "2 环 110→175 酸物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击；6 环起命中直接附加 1 层腐蚀。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "酸",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"酸\", aspect: \"挥砍\", upcastBonus: false })\n  if (r.hit && ring >= 6) status(t, \"腐蚀\", 1)\n}\nhint(\"腐蚀之刃：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fu-zhi-ze",
    "name": "腐汁泽",
    "description": "3 环（每短休 1 次，6 环改 5 回合冷却）150→190 酸特殊（12m 目标点半径 3m，5 环 4m）：敏捷豁免失败受伤 +3 溶解，成功 -2 无溶解；4 环产生 5 回合酸雾区域（回合开始/进入受 50 酸特殊状态伤害，体质失败 +3 溶解）；6 环区域内溶解/腐蚀不自然减少，每次酸伤 +1 溶解。",
    "meta": {
      "ring": 3,
      "power": 150,
      "elemType": "酸",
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
        "code": "const p = [0, 0, 0, 150, 165, 180, 190][ring] || 150\nconst rad = ring >= 5 ? 4 : 3\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"酸\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(t, \"溶解\", 3)\n}\nif (ring >= 4) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"酸雾区域\", radius: rad, center: centerPt, rounds: 5, maxPerOwner: 1 })\n  hint(\"酸雾区域（半径 \" + rad + \"m，5 回合）：回合开始/首次进入受 50 酸特殊状态伤害，体质失败 +3 溶解（已挂载回合开始结算）。\" + (ring >= 6 ? \"6 环：区域内溶解/腐蚀不自然减少，每次受酸属性伤害 +1 溶解。\" : \"\"))\n}\nif (ring >= 6) { setCooldown(caster, moveName, 5); hint(\"腐汁泽（6 环）：改为 5 回合冷却。\") }"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"酸雾区域\")) {\n  damage(target, 50, { type: \"酸\", noAttackRoll: true, upcastBonus: false })\n  if (!save(target, \"体质\").ok) status(target, \"溶解\", 3)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gang-tie-zhu-fu",
    "name": "钢铁祝福",
    "description": "1 环（钢，6m，1 动作，每短休 1 次；2 环 2 次、5 环 3 次）：目标物防 +35（3 环 +45、6 环 +70）；4 环起目标本场战斗下一次受到攻击具有劣势；6 环距离 12m。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "钢",
      "psType": "特殊",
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
        "code": "const up = ring >= 6 ? 70 : ring >= 3 ? 45 : 35\nfor (const t of targets) {\n  levelMod(t, \"物防\", up)\n  if (ring >= 4) nextAttackMod(t, { dis: 1, uses: 1 })\n  hint(\"钢铁祝福：\" + t.name + \" 物防 +\" + up + (ring >= 4 ? \"；本场战斗其受到的下一次攻击具有劣势（已注入下一次攻击修正）。\" : \"。\"))\n}\nif (ring >= 6) hint(\"6 环：施法距离改为 12m。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gong-zheng-cai-jue",
    "name": "公正裁决",
    "description": "5 环（1 动作，12m 受威胁）：感知豁免失败受 180 威力光耀特殊伤害并进入严重破防，成功伤害修正 -2 且改为获得 10 层破防；必须属于守序侧或善良侧才能使用。",
    "meta": {
      "ring": 5,
      "power": 180,
      "elemType": "光耀",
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
        "code": "hint(\"公正裁决：你必须属于守序侧或善良侧才能使用该招式。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"感知\")\n  damage(t, 180, { type: \"光耀\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(t, \"严重破防\", 1)\n  else status(t, \"破防\", 10)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gong-zhen-qian-yin",
    "name": "共振牵引",
    "description": "1 环（6m）：体质豁免失败 +5 层共振（3 环 10 层；5 环改为 1 回合震荡、成功也 +5 层共振）；升环环位每翻倍多指定 1 个目标。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "力场",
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
        "code": "for (const t of targets) {\n  const sv = save(t, \"体质\")\n  if (ring >= 5) {\n    if (!sv.ok) status(t, \"震荡\", 1)\n    else status(t, \"共振\", 5)\n  } else if (!sv.ok) {\n    status(t, \"共振\", ring >= 3 ? 10 : 5)\n  }\n}\nhint(\"共振牵引：升环施法时环位每翻倍可多指定 1 个目标。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.guang-neng-mai-chong",
    "name": "光能脉冲",
    "description": "3 环（每短休 1 次）150→190 光耀特殊（12m 指定点半径 3m，5 环 4m）：敏捷豁免失败受伤并获 3 层破防，成功修正 -2；4 环起生成 5 回合「耀光区域」：区域内开始回合或首次进入者受 50 威力光耀特殊状态伤害，感知豁免失败 +3 层破防；6 环改为 5 回合冷却，区域内破防/诅咒不自然衰减且每次受光耀伤害 +1 层破防。",
    "meta": {
      "ring": 3,
      "power": 150,
      "elemType": "光耀",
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
        "code": "const p = [0, 0, 0, 150, 165, 180, 190][ring] || 150\nconst rad = ring >= 5 ? 4 : 3\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nhint(\"光能脉冲：12m 内指定点周围 \" + rad + \"m 半径范围内所有目标（请用瞄准点并把范围内目标选中）。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"光耀\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(t, \"破防\", 3)\n}\nif (ring >= 4) {\n  zone.create({ name: \"耀光区域\", radius: rad, center: centerPt, rounds: 5, maxPerOwner: 1 })\n  hint(\"光能脉冲：已生成与伤害范围等大的「耀光区域」（最多持续 5 回合）。区域内开始回合或每回合首次进入者受 50 威力光耀特殊状态伤害，若感知豁免失败则 +3 层破防。\" + (ring >= 6 ? \"6 环：区域内目标破防与诅咒层数不会自然减少，且每受到一次光耀属性伤害会 +1 层破防（请手动追加）。\" : \"\"))\n}\nif (ring >= 6) {\n  setCooldown(caster, moveName, 5)\n  hint(\"6 环：本招式不受每短休一次限制，改为 5 回合冷却（已设置冷却 5 回合）。\")\n}"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"耀光区域\")) {\n  damage(target, 50, { type: \"光耀\", noAttackRoll: true, upcastBonus: false })\n  if (!save(target, \"感知\").ok) status(target, \"破防\", 3)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.han-bing-jian",
    "name": "寒冰箭",
    "description": "1 环 80→140 冰物理穿刺（12m 受威胁，远程武器普通攻击）：2 环体质豁免失败 +3 层寒冷（5 环 5 层）；4 环额外体质豁免失败 +3 层冻伤（6 环 5 层）；6 环附加寒冷后立即追加寒冷转冻结豁免（DC=层数+15）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "冰",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst coldL = ring >= 5 ? 5 : 3\nconst frostL = ring >= 6 ? 5 : 3\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"冰\", aspect: \"穿刺\", upcastBonus: false })\n  if (ring >= 2 && !save(t, \"体质\").ok) {\n    status(t, \"寒冷\", coldL)\n    if (ring >= 6) {\n      const total = Number(t.status(\"寒冷\")) || 0\n      if (total > 0 && !save(t, \"体质\", { dc: total + 15 }).ok) hint(t.name + \"：寒冷转冻结体质豁免（DC \" + (total + 15) + \"）失败 → 进入冻结（层数不足 20 时寒冷全部消失，请手动处理）。\")\n    }\n  }\n  if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"冻伤\", frostL)\n}\nhint(\"寒冰箭：视为一次远程武器普通攻击。\" + (ring >= 3 ? \"3 环起可用 1 个攻击动作施放。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.han-bing-ping-zhang",
    "name": "寒冰屏障",
    "description": "1 环 80→165 冰护盾（12m，1 动作）：可反应施放（修正 -2）；2 环可选自愿使目标回避 +10 1 回合但期间无法行动且使护盾在结束后移除；3 环受触及内攻击时攻击者 +2 层寒冷；4 环可反应为友方施放（-2）；5 环给予护盾时 2.5m 内敌方体质失败 +2 层寒冷（触发 2 环效果时 5 层且劣势）；6 环特殊效果可延长至 5 回合并每回合治疗（冰感知 -2），每场战斗一次濒死时免费自用（回避 +30）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "冰",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "reaction"]
      }
    },
    "params": [
      {
        "key": "反应施放",
        "label": "消耗 1 反应施放（伤害修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "自愿回避",
        "label": "2 环：目标自愿获得回避 +10 但期间无法行动（护盾在结束后移除）",
        "type": "bool",
        "default": false
      },
      {
        "key": "延长回避",
        "label": "6 环：2 环特殊效果延长至最多 5 回合（每回合开始治疗）",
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
        "name": "寒冰屏障·凝滞",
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
        "code": "const p = [0, 80, 105, 130, 145, 155, 165][ring] || 80\nconst re = 反应施放\nconst mod = re ? -2 : 0\nif (re) resource(caster, \"reaction\", -1)\nfor (const t of targets) {\n  shield(t, p, { power: true, type: \"冰\", modifier: mod })\n  if (ring >= 2 && 自愿回避) {\n    let turns = 1\n    if (ring >= 6 && 延长回避) turns = 5\n    else if (t.code === caster.code && !re) turns = 2\n    status(t, \"寒冰屏障·凝滞\", turns)\n    hint(t.name + \"：自愿回避 +10 \" + turns + \" 回合，期间无法进行任何其他行动、专注中断，护盾在该回避结束后移除（回避期间护盾即使被击破无法行动仍持续）。\")\n  }\n}\nhint(\"寒冰屏障：给予 \" + p + \" 威力护盾（冰）\" + (re ? \"（已消耗 1 反应，伤害修正 -2）\" : \"\") + \"。\")\nif (ring >= 3) hint(\"3 环：持有该护盾的目标每受到一次来自其触及范围内的攻击掷骰，攻击者获得 2 层寒冷。\")\nif (ring >= 4) hint(\"4 环：可在 12m 内友方即将受到伤害时以 1 反应 + PP 对其使用（伤害修正 -2）。\")\nif (ring >= 5) hint(\"5 环：给予护盾时目标周围 2.5m 内所有敌方体质豁免失败获得 2 层寒冷（触发 2 环特殊效果时为 5 层且豁免劣势；请手动选择范围内敌人）。\")\nif (ring >= 6) hint(\"6 环：2 环特殊效果可延长至 5 回合，期间目标每回合开始（含解除回合）受到来自你的 \" + p + \" 威力治疗（冰，感知，修正 -2）；每场战斗一次，即将因受击 HP 降至 0 或以下时可无消耗立即对自己使用本招式（强制触发 2 环效果且回避加成改为 +30）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.han-leng-tu-ji",
    "name": "寒冷突击",
    "description": "1 环 80→140 冰物理钝击（4m，3 环 6m）：消耗等量移动力直线突进至目标身旁（不招致借机）；2 环体质豁免失败 +2 层寒冷（5 环 3 层）；4 环失败还 +3 层冻伤；6 环同时有寒冷与冻伤时攻击优势，起点与终点 1.5m 内其他目标体质失败 +3 层寒冷（每目标最多一次）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "冰",
      "psType": "物理",
      "costPP": 30
    },
    "params": [],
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst coldL = ring >= 5 ? 3 : 2\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"冰\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 6 && t.hasStatus(\"寒冷\") && t.hasStatus(\"冻伤\")) opts.adv = 1\n  damage(t, p, opts)\n  if (ring >= 2 && !save(t, \"体质\").ok) status(t, \"寒冷\", coldL)\n  if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"冻伤\", 3)\n}\nhint(\"寒冷突击：\" + (ring >= 3 ? \"6m\" : \"4m\") + \" 内目标；消耗等量移动力直线突进至目标身旁（不招致借机攻击）。\" + (ring >= 6 ? \"6 环：目标同时拥有寒冷与冻伤时攻击获得优势；位移起点与终点周围 1.5m 其他目标体质豁免失败获得 3 层寒冷（同一目标最多一次，请手动结算）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.han-leng-zu-zhou",
    "name": "寒冷诅咒",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次，6m，6 环 12m）：智力豁免失败特攻 -35（3 环 -45、6 环 -70）；豁免成功则本次使用次数不被消耗；4 环起失败者本场战斗下一次攻击具有劣势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "冰",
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
        "code": "const drop = ring >= 6 ? 70 : ring >= 3 ? 45 : 35\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"智力\").ok) {\n    levelMod(t, \"特攻\", -drop)\n    if (ring >= 4) hint(t.name + \"：4 环 — 本场战斗其下一次攻击具有劣势。\")\n  } else {\n    hint(t.name + \" 智力豁免成功：本招式本次使用次数不会被消耗（请手动返还次数）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.he-jin-guang-shu",
    "name": "合金光束",
    "description": "2 环 90→150 钢特殊（自身前方 1m 宽 12m，4 环 3m 宽，受威胁）：敏捷豁免失败受伤并 +2 层共振（3 环 3 层、6 环 5 层），成功修正 -2；5 环力量豁免失败被击退至多 3m（共用距离）；6 环共振后追加共振转震荡豁免（DC=层数+15）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "钢",
      "psType": "特殊",
      "costPP": 60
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nconst res = ring >= 6 ? 5 : ring >= 3 ? 3 : 2\nhint(\"合金光束：自身前方 \" + (ring >= 4 ? \"3m 宽 12m 长\" : \"1m 宽 12m 长\") + \" 范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"钢\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"共振\", res)\n    if (ring >= 6) {\n      const total = Number(t.status(\"共振\")) || 0\n      if (total > 0 && !save(t, \"体质\", { dc: total + 15 }).ok) hint(t.name + \"：共振转震荡体质豁免（DC \" + (total + 15) + \"）失败 → 进入震荡（层数不足 20 时共振全部消失）。\")\n    }\n  }\n  if (ring >= 5 && !save(t, \"力量\").ok) push(t, 3)\n}\nif (ring >= 5) hint(\"5 环：未通过力量豁免的目标沿招式范围被击退至多 3m（所有目标共用击退距离）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.he-jin-jian",
    "name": "合金箭",
    "description": "1 环 80→140 钢物理穿刺（12m 受威胁）：2 环体质豁免失败 +2 层共振（6 环 5 层）；4 环力量豁免失败物攻 -20；5 环未通过上述任一豁免则物防 -20；6 环可穿透至多 2 个后续目标（每个 -2 修正，共 3 个目标）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "钢",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst maxN = ring >= 6 ? Math.min(3, targets.length) : 1\nfor (let i = 0; i < maxN; i++) {\n  const t = targets[i]\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const mod = ring >= 6 ? -2 * i : 0\n  damage(t, p, { type: \"钢\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n  const failCon = ring >= 2 && !save(t, \"体质\").ok\n  if (failCon) status(t, \"共振\", ring >= 6 ? 5 : 2)\n  const failStr = ring >= 4 && !save(t, \"力量\").ok\n  if (failStr) levelMod(t, \"物攻\", -20)\n  if (ring >= 5 && (failCon || failStr)) levelMod(t, \"物防\", -20)\n}\nif (ring >= 6 && targets.length > 1) hint(\"合金箭 6 环：箭矢命中后可继续飞行至最远处，穿透最多 2 个后续目标（列表前 3 个依次受击，修正 0 / -2 / -4）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hei-an-jiang-lin",
    "name": "黑暗降临",
    "description": "1 环（黯蚀，6m，1 动作）：魅力豁免失败 5 层诅咒；3 环 10 层；5 环 20 层且成功也 5 层；升环每环豁免 DC +1。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "黯蚀",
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
        "code": "const layers = ring >= 5 ? 20 : ring >= 3 ? 10 : 5\nfor (const t of targets) {\n  const sv = save(t, \"魅力\")\n  if (!sv.ok) status(t, \"诅咒\", layers)\n  else if (ring >= 5) status(t, \"诅咒\", 5)\n}\nif (ring > 1) hint(\"升环：豁免 DC 每环 +1（当前 +\" + (ring - 1) + \"）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hong-lian-hu-you",
    "name": "红莲护佑",
    "description": "1 环 80→165 火属性护盾（12m）：护盾持有者周围 1.5m（5 环 2.5m）内敌方回合开始受同威力火物理穿刺伤害（用物防，修正 -2）；2 环失败体质 +2 炎热；3 环另 +2 灼伤；4 环护盾持有者获寒冷/冻结抗性；6 环每次伤害使后续附加炎热/灼伤 +1 层（可叠加）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "火",
      "psType": "物理",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "红莲护佑",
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
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 80, 105, 130, 145, 155, 165][ring] || 80\nfor (const t of targets) {\n  shield(t, p, { power: true, type: \"火\" })\n  status(t, \"红莲护佑\", 10)\n}\nhint(\"红莲护佑：给予目标 \" + p + \" 威力火属性护盾；护盾持有者周围 \" + (ring >= 5 ? 2.5 : 1.5) + \"m 内敌方回合开始受同威力火物理穿刺伤害（用物防、修正 -2，已挂载持盾者回合开始结算近似）。\" + (ring >= 4 ? \"4 环：护盾持有者获寒冷/冻结 +2 抗性。\" : \"\") + (ring >= 6 ? \"6 环：每次伤害使后续附加炎热/灼伤 +1 层（可叠加，请手动记录）。\" : \"\"))"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.hasStatus(\"红莲护佑\")) {\n  const p = [0, 80, 105, 130, 145, 155, 165][ring] || 80\n  const rad = ring >= 5 ? 2.5 : 1.5\n  for (const c of allCreatures()) {\n    if (c.code === target.code || c.code === caster.code || isAlly(caster, c)) continue\n    if (distance(target, c) <= rad) {\n      damage(c, p, { type: \"火\", aspect: \"穿刺\", attack: \"物防\", noAttackRoll: true, modifier: -2, upcastBonus: false })\n      if (ring >= 2) {\n        if (!save(c, \"体质\").ok) {\n          status(c, \"炎热\", 2)\n          if (ring >= 3) status(c, \"灼伤\", 2)\n        }\n      }\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hui-yao-zhan",
    "name": "辉耀斩",
    "description": "1 环 75→130（光耀物理挥砍，触及，1 动作）：攻击具有优势；2 环起预备时自动获得「辉耀斩：普通攻击」（解除预备移除）；3 环魅力豁免失败 3 层诅咒；5 环暴击时攻击掷骰额外 +5；6 环按目标诅咒层数每 10 层暴击阈值 -1（至多 -2）。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "光耀",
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
        "code": "const p = [0, 75, 85, 100, 110, 120, 130][ring] || 75\nfor (const t of targets) {\n  const opts = { type: \"光耀\", aspect: \"挥砍\", adv: 1, upcastBonus: false }\n  if (ring >= 5) opts.critRollBonus = 5\n  if (ring >= 6) {\n    const cu = Number(t.status(\"诅咒\")) || 0\n    const ct = Math.min(2, Math.floor(cu / 10))\n    if (ct > 0) opts.critThreshold = 20 - ct\n  }\n  const r = damage(t, p, opts)\n  if (r.hit && ring >= 3 && !save(t, \"魅力\").ok) status(t, \"诅咒\", 3)\n}\nif (ring >= 2) hint(\"2 环：预备本招式时自动获得相同环位的固有招式「辉耀斩：普通攻击」；解除预备时自动移除。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hui-yao-zhan-pu-tong-gong-ji",
    "name": "辉耀斩：普通攻击",
    "description": "2 环 110→175（光耀物理挥砍，触及，1 攻击动作）：视为近战徒手/近战武器普通攻击；4 环攻击带诅咒目标具有优势；5 环暴击掷骰额外 +5；6 环命中直接附加 1 层诅咒且按诅咒层数暴击阈值 -1（至多 -2）。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "光耀",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  const opts = { type: \"光耀\", aspect: \"挥砍\", upcastBonus: false }\n  if (ring >= 4 && t.hasStatus(\"诅咒\")) opts.adv = 1\n  if (ring >= 5) opts.critRollBonus = 5\n  if (ring >= 6) {\n    const cu = Number(t.status(\"诅咒\")) || 0\n    const ct = Math.min(2, Math.floor(cu / 10))\n    if (ct > 0) opts.critThreshold = 20 - ct\n  }\n  const r = damage(t, p, opts)\n  if (ring >= 6 && r.hit) status(t, \"诅咒\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hui-tu-zu-zhou",
    "name": "秽土诅咒",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次）6m（6 环 12m）：敏捷豁免失败物防 -35（3 环 -45、6 环 -70）；豁免成功不消耗使用次数；4 环失败者本场战斗下一次攻击具有劣势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "地面",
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
        "code": "const down = ring >= 6 ? -70 : ring >= 3 ? -45 : -35\nfor (const t of targets) {\n  if (!save(t, \"敏捷\").ok) {\n    levelMod(t, \"物防\", down)\n    if (ring >= 4) hint(t.name + \"：本场战斗下一次攻击具有劣势（请手动记录）。\")\n  } else {\n    hint(t.name + \"：敏捷豁免成功，本招式使用次数不消耗（请手动返还）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-yan-biao",
    "name": "火焰镖",
    "description": "1 环 90→155 火物理挥砍（6m 受威胁，远程武器普通攻击）：2 环体质豁免失败 2 层流血（5 环 3 层，上限 10）；3 环可用攻击动作；4 环体质失败 +3 层炎热；6 环可改用附赠动作（每环 15 PP，伤害修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "火",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"],
        "6": ["action", "attackAction", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "附赠施放",
        "label": "6 环：改用 1 个附赠动作施放（每环 15 PP，伤害修正 -1）",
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
        "code": "const p = [0, 90, 100, 120, 135, 145, 155][ring] || 90\nconst bonusCast = ring >= 6 && 附赠施放\nif (bonusCast) resource(caster, \"bonusAction\", -1)\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"火\", aspect: \"挥砍\", modifier: bonusCast ? -1 : 0, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"体质\").ok) {\n      const cur = t.status(\"流血\")\n      const want = ring >= 5 ? 3 : 2\n      const add = cur >= 10 ? 0 : Math.min(10 - cur, want)\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n  if (ring >= 4) {\n    if (!save(t, \"体质\").ok) status(t, \"炎热\", 3)\n  }\n}\nif (ring >= 3) hint(\"火焰镖：3 环起可使用 1 个攻击动作施放。\")\nif (bonusCast) hint(\"火焰镖（6 环附赠）：消耗 1 附赠动作与每环 15 PP（共 \" + (ring * 15) + \" PP），伤害修正 -1。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-han-meng-ji",
    "name": "极寒猛击",
    "description": "1 环 100→175 冰物理钝击（触及，视为近战徒手/武器普通攻击）：2 环体质豁免失败 3 层寒冷（5 环 5 层）；4 环另一次体质豁免失败 3 层冻伤；6 环所有体质豁免劣势，附加冻伤时立即进行 DC=层数+15 体质豁免尝试转为严重冻伤（不足 20 层则失去全部冻伤）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "冰",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"冰\", aspect: \"钝击\", upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"体质\", { dis: ring >= 6 ? 1 : 0 }).ok) status(t, \"寒冷\", ring >= 5 ? 5 : 3)\n  }\n  if (ring >= 4) {\n    if (!save(t, \"体质\", { dis: ring >= 6 ? 1 : 0 }).ok) {\n      status(t, \"冻伤\", 3)\n      if (ring >= 6) {\n        const dc = t.status(\"冻伤\") + 15\n        if (!save(t, \"体质\", { dc: dc, dis: 1 }).ok) {\n          const cur = t.status(\"冻伤\")\n          removeStatus(t, \"冻伤\", cur)\n          status(t, \"严重冻伤\", 1)\n        } else if (t.status(\"冻伤\") < 20) {\n          const cur = t.status(\"冻伤\")\n          removeStatus(t, \"冻伤\", cur)\n        }\n      }\n    }\n  }\n}\nif (ring >= 3) hint(\"极寒猛击：3 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-feng-tu-ji",
    "name": "疾风突击",
    "description": "1 环 80→140 格斗物理钝击（4m 突进至目标，3 环 6m 不招致借机）：2 环智力豁免失败 3 层看破（5 环 5 层）；4 环可用攻击动作；6 环可附赠施放（每环 15 PP，修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "附赠施放",
        "label": "6 环：改用 1 附赠动作（每环 15 PP，伤害修正 -1）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst bonusCast = ring >= 6 && 附赠施放\nif (bonusCast) resource(caster, \"bonusAction\", -1)\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"格斗\", aspect: \"钝击\", modifier: bonusCast ? -1 : 0, upcastBonus: false })\n  if (r.hit && ring >= 2) {\n    if (!save(t, \"智力\").ok) status(t, \"看破\", ring >= 5 ? 5 : 3)\n  }\n}\nhint(\"疾风突击：4m（3 环 6m）突进不招致借机。\" + (ring >= 4 ? \"4 环起可攻击动作施放。\" : \"\") + (bonusCast ? \"6 环附赠：每环 15 PP（共 \" + (ring * 15) + \" PP），修正 -1。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-feng-zhan",
    "name": "疾风斩",
    "description": "1 环 85→175 飞行物理挥砍（触及，原始掷骰至少 5）：3 环使用后免费无借机移动 3m；4 环目标每被普通攻击命中一次，本招式修正 +0.5（最多 +2）；5 环可先免费移动 3m；6 环可额外消耗移动力延长位移（每次最多 +2m），从 4 个不同角度普通攻击后可用本招式并获得优势；2 环起预备获得同环位普通攻击。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "普通攻击命中次数",
        "label": "4 环：目标被疾风斩：普通攻击命中过的次数（每次修正 +0.5，最多 +2）",
        "type": "number",
        "default": 0
      },
      {
        "key": "四角度",
        "label": "6 环：目标被 4 个不同角度的普通攻击命中过（本次优势）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst hitCnt = Math.min(4, Math.max(0, Math.floor(Number(普通攻击命中次数) || 0)))\nconst mod = ring >= 4 ? Math.min(2, hitCnt * 0.5) : 0\nfor (const t of targets) {\n  const opts = { type: \"飞行\", aspect: \"挥砍\", naturalFloor: 5, modifier: mod, upcastBonus: false }\n  if (ring >= 6 && 四角度) opts.adv = 1\n  damage(t, p, opts)\n}\nhint(\"疾风斩：原始掷骰至少 5；3/5 环使用后/前可无消耗无借机移动 3m；2 环起预备获得同环位「疾风斩：普通攻击」（请手动管理）；6 环可额外消耗移动力延长位移（每次至多 +2m）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-feng-zhan-pu-tong-gong-ji",
    "name": "疾风斩：普通攻击",
    "description": "2 环 110→175 飞行物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击；3 环使用后免费无借机移动 1m。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "飞行",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) damage(t, p, { type: \"飞行\", aspect: \"挥砍\", upcastBonus: false })\nif (ring >= 3) hint(\"疾风斩：普通攻击：使用后可无消耗无借机移动 1m。\")\nelse hint(\"疾风斩：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jin-shui",
    "name": "浸水",
    "description": "2 环 1 动作（6m）：目标魅力豁免失败（可自愿失败）获得「浸水」1 分钟：计算属性相克时追加一次水属性修正；视为诅咒，可被移除诅咒/高等复原术移除。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "水",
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
        "name": "浸水",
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
        "code": "for (const t of targets) {\n  if (目标自愿失败 || !save(t, \"魅力\").ok) {\n    status(t, \"浸水\", 10)\n    hint(t.name + \"：获得「浸水」1 分钟——属性相克追加一次水属性修正（可被移除诅咒/高等复原术移除）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-biao",
    "name": "精神镖",
    "description": "1 环 90→155 超能力物理挥砍（6m 受威胁，远程武器普通攻击）：2 环体质失败 2 层流血（5 环 3 层，上限 10）；3 环可用攻击动作；4 环智力失败 3 层困惑；6 环可附赠施放（每环 15 PP，修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "超能力",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "附赠施放",
        "label": "6 环：改用 1 个附赠动作（每环 15 PP，伤害修正 -1）",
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
        "code": "const p = [0, 90, 100, 120, 135, 145, 155][ring] || 90\nconst bonusCast = ring >= 6 && 附赠施放\nif (bonusCast) resource(caster, \"bonusAction\", -1)\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"超能力\", aspect: \"挥砍\", modifier: bonusCast ? -1 : 0, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"体质\").ok) {\n      const cur = t.status(\"流血\")\n      const want = ring >= 5 ? 3 : 2\n      const add = cur >= 10 ? 0 : Math.min(10 - cur, want)\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n  if (ring >= 4) {\n    if (!save(t, \"智力\").ok) status(t, \"困惑\", 3)\n  }\n}\nif (ring >= 3) hint(\"精神镖：3 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-tu-ji",
    "name": "精神突击",
    "description": "1 环 80→140 超能力物理钝击（4m 突进，3 环 6m，不招致借机）：2 环智力豁免失败 2 层困惑（5 环 3 层）；4 环另 +3 破防；6 环改为传送且目标攻击前反应延后，目标同时有破防与困惑时攻击优势。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "超能力",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nfor (const t of targets) {\n  const opts = { type: \"超能力\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 6 && t.hasStatus(\"破防\") && t.hasStatus(\"困惑\")) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"智力\").ok) {\n      status(t, \"困惑\", ring >= 5 ? 3 : 2)\n      if (ring >= 4) status(t, \"破防\", 3)\n    }\n  }\n}\nhint(\"精神突击：4m（3 环 6m）突进不招致借机\" + (ring >= 6 ? \"；6 环改为传送，目标攻击前反应延后\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-jiao-she-xian",
    "name": "聚焦射线",
    "description": "1 环 80→140 火特殊（12m 受威胁）：2 环体质豁免失败 3 层炎热；3 环可专注至多 10 回合，对同一目标第二次起修正 +1（上限 +2，6 环 +4），可用攻击动作；4/6 环失败另 3/5 层灼伤；5 环可耗 6m 移动力（敏捷豁免劣势至下回合）使本回合攻击优势且目标豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "6": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "专注回合数",
        "label": "3 环：对同一目标已连续命中的次数（每次修正 +1，上限 +2，6 环 +4）",
        "type": "number",
        "default": 0
      },
      {
        "key": "优势消耗",
        "label": "5 环：消耗 6m 移动力并使自身敏捷豁免劣势至下回合，本回合本招式攻击优势、目标豁免劣势",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst cnt = Math.max(0, Math.floor(Number(专注回合数) || 0))\nconst mod = ring >= 3 ? Math.min(ring >= 6 ? 4 : 2, cnt) : 0\nconst advOn = ring >= 5 && 优势消耗\nif (advOn) { resource(caster, \"mov\", -6); hint(\"聚焦射线（5 环）：已消耗 6m 移动力，本回合本招式攻击优势、目标豁免劣势；直到下回合开始你的敏捷豁免劣势。\") }\nfor (const t of targets) {\n  const sv = save(t, \"体质\", { dis: advOn ? 1 : 0 })\n  damage(t, p, { type: \"火\", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (ring >= 2 && !sv.ok) {\n    status(t, \"炎热\", 3)\n    if (ring >= 4) status(t, \"灼伤\", ring >= 6 ? 5 : 3)\n  }\n}\nif (ring >= 3 && cnt > 0) hint(\"聚焦射线：连续聚焦修正 +\" + mod + \"（3 环上限 +2，6 环 +4）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jue-xing-fu-su",
    "name": "觉醒复苏",
    "description": "3 环（自身周围 3m 所有友方含自己，1 动作）：一次 100→130 威力的治疗（4 环 110 / 5 环 120 / 6 环 130）。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "无属性",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "circle",
      "range": 3,
      "side": "ally",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 100, 110, 120, 130][ring] || 100\nfor (const t of targets) heal(t, p)"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jue-xing-ping-zhang",
    "name": "觉醒屏障",
    "description": "3 环（自身周围 3m 所有友方含自己，1 动作）：给予 115→150 威力护盾（4 环 125 / 5 环 140 / 6 环 150）。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "无属性",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "circle",
      "range": 3,
      "side": "ally",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nfor (const t of targets) shield(t, p, { power: true })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jue-xing-zhi-dun",
    "name": "觉醒之盾",
    "description": "1 环（12m，1 动作）：将力量凝聚为护盾保护友方，给予 90→190 威力护盾（2 环 120 / 3 环 150 / 4 环 165 / 5 环 180 / 6 环 190）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "无属性",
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
        "code": "const p = [0, 90, 120, 150, 165, 180, 190][ring] || 90\nfor (const t of targets) shield(t, p, { power: true })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jue-xing-zhi-jian",
    "name": "觉醒之箭",
    "description": "1 环 65（任意属性，物攻，12m 受威胁，1 攻击动作）：属性一致加成属性与性相（钝击/挥砍/穿刺）在学习时选择；视为远程武器普通攻击；升环 6 环前每环 +15 威力，超过 6 环每环 +10。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "无属性",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "属性",
        "label": "学习时选定的属性一致加成属性（任选一项，如 无属性/火/水/草…）",
        "type": "string",
        "default": "无属性"
      },
      {
        "key": "性相",
        "label": "学习时选定的攻击性相：钝击 / 挥砍 / 穿刺",
        "type": "string",
        "default": "穿刺"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring <= 6 ? 65 + 15 * (ring - 1) : 140 + 10 * (ring - 6)\nconst type = 属性 || \"无属性\"\nconst asp = 性相 === \"钝击\" || 性相 === \"挥砍\" ? 性相 : \"穿刺\"\nfor (const t of targets) {\n  damage(t, p, { type: type, aspect: asp, upcastBonus: false })\n}\nhint(\"觉醒之箭：属性「\" + type + \"」、性相「\" + asp + \"」，视为远程武器普通攻击；属性与性相不同视为本质不同的招式（可重复学习）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jue-xing-zhi-ren",
    "name": "觉醒之刃",
    "description": "1 环 100（任意属性，物攻，触及，1 攻击动作）：属性一致加成属性与性相（钝击/挥砍/穿刺）在学习时选择；视为近战徒手/近战武器普通攻击；升环 6 环前每环 +15 威力，超过 6 环每环 +10。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "无属性",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "属性",
        "label": "学习时选定的属性一致加成属性（任选一项，如 无属性/火/水/草…）",
        "type": "string",
        "default": "无属性"
      },
      {
        "key": "性相",
        "label": "学习时选定的攻击性相：钝击 / 挥砍 / 穿刺",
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
        "code": "const p = ring <= 6 ? 100 + 15 * (ring - 1) : 175 + 10 * (ring - 6)\nconst type = 属性 || \"无属性\"\nconst asp = 性相 === \"挥砍\" || 性相 === \"穿刺\" ? 性相 : \"钝击\"\nfor (const t of targets) {\n  damage(t, p, { type: type, aspect: asp, upcastBonus: false })\n}\nhint(\"觉醒之刃：属性「\" + type + \"」、性相「\" + asp + \"」，视为近战徒手/近战武器普通攻击；属性与性相不同视为本质不同的招式（可重复学习）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jue-xing-zhi-yu",
    "name": "觉醒之愈",
    "description": "1 环（12m，1 动作）：将力量凝聚为治愈能量，进行一次 80→165 威力的治疗（2 环 105 / 3 环 130 / 4 环 145 / 5 环 155 / 6 环 165）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "无属性",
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
        "code": "const p = [0, 80, 105, 130, 145, 155, 165][ring] || 80\nfor (const t of targets) heal(t, p)"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lei-ming-quan",
    "name": "雷鸣拳",
    "description": "1 环 85→175（力场物理钝击，触及，1 动作）：徒手近战普通攻击；体质豁免失败 2 层破防（2 环 3 层、5 环 5 层）；3 环暴击阈值 -1；4 环目标每 5 层破防原始掷骰 +1（6 环每 3 层 +1，至多 20）。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "力场",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const po = Number(t.status(\"破防\")) || 0\n  const opts = { type: \"力场\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 3) opts.critThreshold = 19\n  if (ring >= 4) opts.naturalBonus = Math.floor(po / (ring >= 6 ? 3 : 5))\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"体质\").ok) status(t, \"破防\", ring >= 5 ? 5 : ring >= 2 ? 3 : 2)\n}\nhint(\"雷鸣拳视为一次徒手近战普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lei-qiang",
    "name": "雷枪",
    "description": "1 环 90→155（电物理穿刺，6m，4 环 12m，1 动作）：视为远程武器普通攻击；2 环体质豁免失败 3 层麻痹（5 环 5 层）；3 环起可用攻击动作；6 环路径宽 1m 内其他敌人也受伤（修正 -4）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "电",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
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
        "code": "const p = [0, 90, 100, 120, 135, 145, 155][ring] || 90\nif (targets.length > 0) {\n  const main = targets[0]\n  damage(main, p, { type: \"电\", aspect: \"穿刺\", upcastBonus: false })\n  if (ring >= 2 && !save(main, \"体质\").ok) status(main, \"麻痹\", ring >= 5 ? 5 : 3)\n}\nif (ring >= 6 && targets.length > 1) {\n  for (let i = 1; i < targets.length; i++) {\n    const t = targets[i]\n    damage(t, p, { type: \"电\", aspect: \"穿刺\", modifier: -4, upcastBonus: false })\n    if (!save(t, \"体质\").ok) status(t, \"麻痹\", ring >= 5 ? 5 : 3)\n  }\n}\nhint(\"雷枪视为一次远程武器普通攻击\" + (ring >= 3 ? \"；3 环起可用攻击动作施放\" : \"\") + (ring >= 6 ? \"；6 环路径宽 1m 内其他敌人（列表第 2 个起）也受伤害与效应（修正 -4）。\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lei-shen-zhi-chui",
    "name": "雷神之锤",
    "description": "1 环 85→175（电物理钝击，触及，1 动作）：体质豁免失败 2 层麻痹（4 环 3 层）；2 环起预备时自动获得「雷神之锤：普通攻击」；3 环起可向 3m（5 环 6m）内有本招式麻痹的敌人投掷雷锤（视作一次普通攻击）；6 环普通攻击命中时产生电磁波（每回合一次，1.5m 敌方体质失败获一半麻痹）。",
    "meta": {
      "ring": 1,
      "power": 85,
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"电\", aspect: \"钝击\", upcastBonus: false })\n  if (r.hit && !save(t, \"体质\").ok) status(t, \"麻痹\", ring >= 4 ? 3 : 2)\n}\nif (ring >= 2) hint(\"2 环：预备本招式时自动获得相同环位固有招式「雷神之锤：普通攻击」，解除预备自动移除。\")\nif (ring >= 3) hint(\"3 环：周围 3m（5 环 6m）内有被本招式麻痹的敌人时，可向其投掷雷锤（视作一次「雷神之锤：普通攻击」，投掷攻击；5 环超过 3m 受威胁）。\")\nif (ring >= 5) hint(\"5 环：普通攻击命中被本招式麻痹的目标后，其麻痹层数 +1。\")\nif (ring >= 6) hint(\"6 环：普通攻击命中被本招式麻痹的目标后（5 环 +1 之前），每回合一次，目标点周围 1.5m 所有敌方体质豁免失败获其麻痹层数一半（向下取整）的麻痹（不视作本招式附加）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lei-shen-zhi-chui-pu-tong-gong-ji",
    "name": "雷神之锤：普通攻击",
    "description": "2 环 110→175（电物理钝击，触及，1 攻击动作）：视为近战徒手/近战武器普通攻击。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "电",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) damage(t, p, { type: \"电\", aspect: \"钝击\", upcastBonus: false })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lei-ting-da-ji",
    "name": "雷霆打击",
    "description": "1 环 100→175（电物理钝击，触及，1 动作）：视为近战普通攻击；2 环体质豁免失败 3 层麻痹（4 环 5 层）；3 环可用攻击动作；5 环目标每层麻痹伤害修正 +0.1；6 环命中时若已有麻痹，触及内其他敌方体质豁免失败获同层麻痹（至多 10 层）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "电",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const pre = Number(t.status(\"麻痹\")) || 0\n  const opts = { type: \"电\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 5) opts.modifier = 0.1 * pre\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2 && !save(t, \"体质\").ok) status(t, \"麻痹\", ring >= 4 ? 5 : 3)\n  if (ring >= 6 && pre > 0) {\n    const n = Math.min(10, pre)\n    for (const c of allCreatures()) {\n      if (c.code === caster.code || c.code === t.code) continue\n      if (isEnemy(caster, c) && distance(t, c) <= 1.5) {\n        if (!save(c, \"体质\").ok) status(c, \"麻痹\", n)\n      }\n    }\n  }\n}\nhint(\"雷霆打击视为一次近战徒手/武器普通攻击\" + (ring >= 3 ? \"；3 环起可用攻击动作施放\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.leng-feng",
    "name": "冷锋",
    "description": "1 环 85→175 冰物理穿刺（触及）：体质豁免失败 +2 层寒冷（5 环 3 层）；2 环预备自动获冷锋：普通攻击；3 环起普通攻击对有本招式寒冷的目标 +1 层流血（上限 5）；4 环目标有寒冷时其流血不自然减少（驱散流血可耗 3 层寒冷无效化）；6 环普通攻击额外 +1 层寒冷且流血伤害修正改为 +0.5+0.1×流血层数（最多 5 层）。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "冰",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst cold = ring >= 5 ? 3 : 2\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"冰\", aspect: \"穿刺\", upcastBonus: false })\n  if (!save(t, \"体质\").ok) status(t, \"寒冷\", cold)\n}\nif (ring >= 2) hint(\"2 环起：预备本招式时自动获得相同环位的固有招式「冷锋：普通攻击」，解除预备时移除。\")\nif (ring >= 3) hint(\"3 环起：受到冷锋：普通攻击的目标若身上有本招式附加的寒冷，则获得 1 层流血（普通攻击最多叠加至 5 层）。\")\nif (ring >= 4) hint(\"4 环：被本招式施加寒冷的目标只要仍有寒冷，其流血不会自然减少；流血即将被驱散时（含协助/次级复原术），可消耗 3 层寒冷使该次驱散无效化。\")\nif (ring >= 6) hint(\"6 环：冷锋：普通攻击造成伤害后额外 +1 层寒冷（不视为本招式附加）；若目标同时有流血与本招式附加的寒冷，流血带来的伤害修正改为 +(0.5 + 0.1×流血层数)，最多计入 5 层。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.leng-feng-pu-tong-gong-ji",
    "name": "冷锋：普通攻击",
    "description": "2 环 110→175 冰物理穿刺（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "冰",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  damage(t, p, { type: \"冰\", aspect: \"穿刺\", upcastBonus: false })\n}\nhint(\"冷锋：普通攻击：视为一次近战徒手或近战武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.li-chang-hu-dun",
    "name": "力场护盾",
    "description": "3 环 100→130 力场护盾（自身周围 3m 友方含自己，5 环 6m）：力场属性一致加成 ≥30 时可消耗全部使护盾修正 +2；4 环起持有护盾受到的非状态伤害修正 -1；6 环附加时选择钝击/挥砍/穿刺之一使持有者获得 +2 抗性，且消耗的力场一致加成改为 10 回合恢复（每受一次敌方攻击伤害额外 -1 回合）。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "力场",
      "costPP": 90
    },
    "params": [
      {
        "key": "消耗力场一致",
        "label": "力场属性一致加成 ≥30：消耗全部力场属性一致加成，护盾伤害修正 +2",
        "type": "bool",
        "default": false
      },
      {
        "key": "护盾抗性",
        "label": "6 环：选择「无」/「钝击」/「挥砍」/「穿刺」（持有者对应对应对抗 +2 抗性）",
        "type": "string",
        "default": "无"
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
        "code": "const p = [0, 0, 0, 100, 110, 120, 130][ring] || 100\nconst rad = ring >= 5 ? 6 : 3\nconst mod = ring >= 3 && 消耗力场一致 ? 2 : 0\nhint(\"力场护盾：自身周围 \" + rad + \"m 内所有友方（含自己，请选中范围内友方）。\")\nfor (const t of targets) {\n  shield(t, p, { power: true, type: \"力场\", modifier: mod })\n  if (ring >= 6 && [\"钝击\", \"挥砍\", \"穿刺\"].indexOf(String(护盾抗性)) >= 0) {\n    hint(t.name + \"：附加护盾时选择了「\" + String(护盾抗性) + \"」→ 持有该护盾时对此类伤害获得 +2 抗性（请手动应用属性抗性）。\")\n  }\n}\nhint(\"力场护盾：给予 \" + p + \" 威力护盾（力场）\" + (mod > 0 ? \"（已消耗全部力场属性一致加成，护盾修正 +2；力场一致加成可在长休/短休后恢复）\" : \"\") + \"。\" + (ring >= 4 ? \"4 环起持有该护盾时受到的所有非状态伤害修正 -1。\" : \"\") + (ring >= 6 ? \"6 环：消耗的力场一致加成改为 10 回合恢复，持有该护盾期间每受到一次敌方攻击掷骰伤害，恢复时间额外 -1 回合。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lie-ri-she-xian",
    "name": "烈日射线",
    "description": "2 环 95→150 光耀特殊（前方 1m 宽 12m 远）：敏捷豁免失败受伤并 2 层破防（4 环 3 层），成功 -2 且无破防；3 环按目标破防层数每层伤害修正 +0.1；5 环额外魅力失败 +2 层破防；6 环额外魅力失败改为先令破防立即结算一次伤害（不扣层数）再 +2 层破防。",
    "meta": {
      "ring": 2,
      "power": 95,
      "elemType": "光耀",
      "psType": "特殊",
      "costPP": 60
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
        "code": "const p = [0, 0, 95, 115, 120, 140, 150][ring] || 95\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  let mod = sv.ok ? -2 : 0\n  if (ring >= 3) mod += Math.round(t.status(\"破防\") * 0.1 * 10) / 10\n  damage(t, p, { type: \"光耀\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"破防\", ring >= 4 ? 3 : 2)\n    if (ring >= 5) {\n      if (!save(t, \"魅力\").ok) {\n        if (ring >= 6) {\n          if (t.status(\"破防\") > 0) tickStatus(t, \"破防\")\n          status(t, \"破防\", 2)\n        } else status(t, \"破防\", 2)\n      }\n    }\n  }\n}\nhint(\"烈日射线：前方 1m 宽 12m 远所有目标（请选中）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.liu-shui-zhu-fu",
    "name": "流水祝福",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次）6m（6 环 12m）：目标特防 +35（3 环 +45、6 环 +70）；4 环目标本场战斗受到的下一次攻击具有劣势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "水",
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
    "statuses": [
      {
        "name": "流水祝福·庇佑",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 0,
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
        "code": "const amt = ring >= 6 ? 70 : ring >= 3 ? 45 : 35\nfor (const t of targets) {\n  levelMod(t, \"特防\", amt)\n  if (ring >= 4) status(t, \"流水祝福·庇佑\", 1)\n}\nhint(\"流水祝福：目标特防 +\" + amt + \"；距离 \" + (ring >= 6 ? 12 : 6) + \"m。\" + (ring >= 4 ? \"4 环：目标本场战斗受到的下一次攻击具有劣势（已施加受击修正 -5，触发后请手动移除）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-ji-qiang",
    "name": "龙击枪",
    "description": "1 环 85→175（龙物理穿刺，触及，1 动作）：感知豁免失败 2 层畏缩（5 环 3 层）；2 环预备时自动获得「龙击枪：普通攻击」；3 环使用后触击 +0.5m（至多 +1.5m，2 回合，刷新）；4 环效果期间普通攻击可作借机；6 环畏缩目标在触及内时来自其的伤害 -2，普通攻击命中使其 +1 层畏缩。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "龙",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"龙\", aspect: \"穿刺\", upcastBonus: false })\n  if (r.hit && !save(t, \"感知\").ok) status(t, \"畏缩\", ring >= 5 ? 3 : 2)\n}\nif (ring >= 2) hint(\"2 环：预备本招式时自动获得相同环位固有招式「龙击枪：普通攻击」，解除预备自动移除。\")\nif (ring >= 3) hint(\"3 环：使用本招式或「龙击枪：普通攻击」后，你使用二者的触及 +0.5m（最多叠加至 +1.5m），持续 2 回合，叠加刷新。\")\nif (ring >= 4) hint(\"4 环：3 环效果期间「龙击枪：普通攻击」可作为借机攻击使用（无视环位限制）。\")\nif (ring >= 6) hint(\"6 环：触及内有被你本招式畏缩的敌人时，来自它们以外来源的伤害修正 -2（含状态伤害）；「龙击枪：普通攻击」命中这些目标时使其 +1 层畏缩（不视作本招式附加）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-ji-qiang-pu-tong-gong-ji",
    "name": "龙击枪：普通攻击",
    "description": "2 环 110→175（龙物理穿刺，触及，1 攻击动作）：视为近战徒手/近战武器普通攻击。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "龙",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) damage(t, p, { type: \"龙\", aspect: \"穿刺\", upcastBonus: false })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-lin-hu-dun",
    "name": "龙鳞护盾",
    "description": "1 环（龙，12m，1 动作）：给予目标 80→165 威力护盾；护盾存在期间目标获得次级复原术范围内常见负面累积型状态 +1 抗性；2 环起持续型也 +1 抗性且疾病类豁免优势；3 环起失能/昏迷/定身/石化/倒地/束缚豁免优势；4 环可附赠施放（修正 -2）；5 环扩至高等复原术范围；6 环抗性 +2 且四属性豁免优势。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "附赠施放",
        "label": "4 环：改用 1 附赠动作施放（修正 -2）",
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
        "code": "const p = [0, 80, 105, 130, 145, 155, 165][ring] || 80\nconst mod = ring >= 4 && 附赠施放 ? -2 : 0\nfor (const t of targets) {\n  shield(t, p, { power: true, modifier: mod })\n  hint(\"龙鳞护盾：\" + t.name + \" 获得 \" + (p + mod) + \" 威力护盾；护盾存在期间获得 \" + (ring >= 6 ? \"+2\" : \"+1\") + \" 抗性（\" + (ring >= 5 ? \"高等复原术\" : ring >= 2 ? \"次级复原术（含持续型）\" : \"次级复原术\") + \"范围内常见负面状态）\" + (ring >= 2 ? \"，疾病类豁免优势\" : \"\") + (ring >= 3 ? \"，失能/昏迷/定身/石化/倒地/束缚豁免优势\" : \"\") + (ring >= 6 ? \"，力量/智力/感知/魅力豁免均优势\" : \"\") + \"（请手动处理）。\")\n}\nif (ring >= 4) hint(\"4 环：可用 1 附赠动作施放（修正 -2）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-yin-jian",
    "name": "龙吟箭",
    "description": "1 环 80→140（龙物理穿刺，12m 受威胁，1 动作）：视为远程武器普通攻击；2 环感知豁免失败 3 层畏缩（5 环 5 层）；3 环起可用攻击动作；4 环主目标周围 3m 其他敌方感知失败也获同层畏缩；6 环主目标豁免劣势，所有获畏缩者立即进行畏缩转震慑豁免（DC=层数+15）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "龙",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "周围目标",
        "label": "4 环：主目标周围 3m 内其他敌方（列表第 2 个起，感知豁免失败获同层畏缩）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst lay = ring >= 5 ? 5 : 3\nlet mainFail = false\nif (targets.length > 0) {\n  const main = targets[0]\n  damage(main, p, { type: \"龙\", aspect: \"穿刺\", upcastBonus: false })\n  const svOpts = {}\n  if (ring >= 6) svOpts.dis = 1\n  if (ring >= 2 && !save(main, \"感知\", svOpts).ok) {\n    status(main, \"畏缩\", lay)\n    mainFail = true\n    if (ring >= 6) {\n      const n = Number(main.status(\"畏缩\")) || 0\n      if (!save(main, \"感知\", { dc: n + 15 }).ok) hint(\"龙吟箭 6 环：\" + main.name + \" 畏缩转震慑豁免失败（不足 20 层时全部畏缩层数消失，请手动转为震慑）。\")\n    }\n  }\n}\nif (ring >= 4 && 周围目标 && mainFail) {\n  for (let i = 1; i < targets.length; i++) {\n    const t = targets[i]\n    if (isAlly(caster, t)) continue\n    if (!save(t, \"感知\").ok) {\n      status(t, \"畏缩\", lay)\n      if (ring >= 6) {\n        const n = Number(t.status(\"畏缩\")) || 0\n        if (!save(t, \"感知\", { dc: n + 15 }).ok) hint(\"龙吟箭 6 环：\" + t.name + \" 畏缩转震慑豁免失败。\")\n      }\n    }\n  }\n}\nhint(\"龙吟箭视为一次远程武器普通攻击\" + (ring >= 3 ? \"；3 环起可用攻击动作施放\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.man-tian-fei-yu",
    "name": "漫天飞羽",
    "description": "1 环 90→155 飞行物理穿刺（6m 受威胁，远程武器普通攻击）：2 环体质豁免失败 2 层流血（5 环 3 层，上限 10）；3 环可附赠动作施放（修正 -2）；4 环可用攻击动作；6 环对 ≥5 层流血目标攻击优势，每次攻击后免费无借机移动 1.5m。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "飞行",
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
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 90, 100, 120, 135, 145, 155][ring] || 90\nconst bonusCast = ring >= 3 && 附赠施放\nif (bonusCast) resource(caster, \"bonusAction\", -1)\nfor (const t of targets) {\n  const opts = { type: \"飞行\", aspect: \"穿刺\", modifier: bonusCast ? -2 : 0, upcastBonus: false }\n  if (ring >= 6 && t.status(\"流血\") >= 5) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (r.hit && ring >= 2) {\n    if (!save(t, \"体质\").ok) {\n      const cur = t.status(\"流血\")\n      const want = ring >= 5 ? 3 : 2\n      const add = cur >= 10 ? 0 : Math.min(10 - cur, want)\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n}\nif (ring >= 4) hint(\"漫天飞羽：4 环起可使用 1 个攻击动作施放。\")\nif (ring >= 6) hint(\"漫天飞羽（6 环）：每次攻击后可不耗移动力且不招致借机地移动 1.5m。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mei-li-fei-pu",
    "name": "魅力飞扑",
    "description": "1 环 80→140（妖精物理钝击，3m；2 环 4m、5 环 6m，1 动作 + 等量移动力）：不招致借机，受重力系数影响；3 环感知豁免失败 3 层迷离（6 环 5 层）；4 环敏捷豁免失败倒地；6 环可选择擒抱失败者。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "妖精",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "擒抱",
        "label": "6 环：对未通过敏捷豁免的目标选择直接擒抱",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst rng = ring >= 5 ? 6 : ring >= 2 ? 4 : 3\nhint(\"魅力飞扑：消耗等量移动力扑向 \" + rng + \"m 内目标（不招致借机，受重力系数影响）。\")\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"妖精\", aspect: \"钝击\", ignoreMissPenalty: true, upcastBonus: false })\n  if (ring >= 3 && !save(t, \"感知\").ok) status(t, \"迷离\", ring >= 6 ? 5 : 3)\n  if (ring >= 4 && !save(t, \"敏捷\").ok) {\n    status(t, \"倒地\", 1)\n    if (ring >= 6 && 擒抱) grapple(t, caster)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mo-fa-zha-dan",
    "name": "魔法炸弹",
    "description": "3 环 150→190（力场特殊，12m 受威胁，1 动作；6 环 5 回合冷却）：目标点 3m（5 环 4m）内目标敏捷豁免失败受伤并 3 层破防，成功 -2；4 环起产生魔爆区域 5 回合（回合开始/首次进入 50 威力力场特殊状态伤害，感知失败 3 层破防）；6 环区域内破防/共振不自然衰减、受伤获 1 层破防。",
    "meta": {
      "ring": 3,
      "power": 150,
      "elemType": "力场",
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
        "code": "const p = [0, 0, 0, 150, 165, 180, 190][ring] || 150\nconst rad = ring >= 5 ? 4 : 3\nhint(\"魔法炸弹：目标点 \" + rad + \"m 半径内所有目标。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  if (!sv.ok) {\n    damage(t, p, { type: \"力场\", upcastBonus: false })\n    status(t, \"破防\", 3)\n  } else {\n    damage(t, p, { type: \"力场\", modifier: -2, upcastBonus: false })\n  }\n}\nif (ring >= 4) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"魔爆区域\", radius: rad, center: centerPt, rounds: 5, maxPerOwner: 1 })\n  hint(\"魔爆区域 5 回合：\" + rad + \"m 内目标回合开始或每回合首次进入时受 50 威力力场特殊状态伤害，感知豁免失败获 3 层破防\" + (ring >= 6 ? \"；区域内目标破防/共振不会自然减少，受伤时获得 1 层破防\" : \"\") + \"。\")\n}\nif (ring >= 6) {\n  setCooldown(caster, moveName, 5)\n  hint(\"6 环：本招式改为 5 回合冷却（不再受每短休一次限制）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.neng-liang-yong-dong",
    "name": "能量涌动",
    "description": "3 环（每短休 1 次，5 环 2 次）：自身与 3m（4 环 6m）内友方特攻 +35（6 环 +55）；也可仅强化一名友方（可为自身）特攻 +45（6 环 +65）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "力场",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "5": 2
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "单体目标",
        "label": "仅强化一名友方（可为自身），特攻 +45（6 环 +65）",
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
        "code": "if (单体目标) {\n  const t = targets.length > 0 ? targets[0] : caster\n  const amt = ring >= 6 ? 65 : 45\n  levelMod(t, \"特攻\", amt)\n  hint(\"能量涌动：仅强化 \" + t.name + \"，特攻 +\" + amt + \"。\")\n} else {\n  const amt = ring >= 6 ? 55 : 35\n  levelMod(caster, \"特攻\", amt)\n  for (const t of targets) {\n    if (t.code !== caster.code && isAlly(caster, t)) levelMod(t, \"特攻\", amt)\n  }\n  hint(\"能量涌动：你与 \" + (ring >= 4 ? 6 : 3) + \"m 内所有友方特攻 +\" + amt + \"（请选中范围内友方）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.nian-li-da-ji",
    "name": "念力打击",
    "description": "1 环 100→175 超能力物理钝击（触及，6 环 3m）：视为近战普通攻击；2 环智力豁免失败 +3 层困惑（5 环 5 层）；4 环魅力豁免失败 +3 层破防；6 环目标同时有破防与困惑时伤害修正 +1。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "超能力",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const both = t.hasStatus(\"破防\") && t.hasStatus(\"困惑\")\n  const mod = ring >= 6 && both ? 1 : 0\n  damage(t, p, { type: \"超能力\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (ring >= 2 && !save(t, \"智力\").ok) status(t, \"困惑\", ring >= 5 ? 5 : 3)\n  if (ring >= 4 && !save(t, \"魅力\").ok) status(t, \"破防\", 3)\n}\nhint(\"念力打击：视为一次近战徒手或武器普通攻击；3 环起可用 1 个攻击动作施放；6 环施法距离 3m 且目标同时具有破防与困惑时伤害修正 +1。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pen-qi-zhuang-ji",
    "name": "喷气撞击",
    "description": "1 环 80→140 飞行物理钝击（4m，2 环 6m）：消耗等量移动力直线突进至目标身旁（不招致借机）；3 环力量豁免失败被击退至多 3m；4 环可用攻击动作；5 环突进无视地形与高地差；6 环可用附赠动作施放（每环 15 PP，修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "attackAction"],
        "6": ["action", "attackAction", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "附赠施放",
        "label": "6 环：改用 1 个附赠动作施放（每环 15 PP，伤害修正 -1）",
        "type": "bool",
        "default": false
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst bonus = ring >= 6 && 附赠施放\nconst mod = bonus ? -1 : 0\nif (bonus) resource(caster, \"bonusAction\", -1)\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"飞行\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (ring >= 3 && !save(t, \"力量\").ok) push(t, 3)\n}\nhint(\"喷气撞击：\" + (ring >= 2 ? \"6m\" : \"4m\") + \" 内目标；消耗等量移动力直线突进至目标身旁（不招致借机攻击）\" + (ring >= 5 ? \"；5 环起可无视高地差及地形阻碍直接飞跃至目标地点\" : \"\") + (bonus ? \"；6 环以附赠动作施放（每环 15 PP），伤害修正 -1\" : \"\") + \"。\" + (ring >= 4 ? \"4 环起可用 1 个攻击动作施放。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qiang-li-beng-jie",
    "name": "强力崩解",
    "description": "5 环（1 动作，12m 受威胁）：体质豁免失败受 180 威力酸特殊伤害并陷入严重溶解；成功伤害修正 -2 并改为获得 10 层溶解。",
    "meta": {
      "ring": 5,
      "power": 180,
      "elemType": "酸",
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
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"体质\")\n  damage(t, 180, { type: \"酸\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(t, \"严重溶解\", 1)\n  else status(t, \"溶解\", 10)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.quan-feng-she-ji",
    "name": "拳锋射击",
    "description": "1 环 90→155 格斗物理穿刺（6m 受威胁，视为远程徒手/武器普通攻击）：2 环体质豁免失败 2 层看破；3 环力量豁免失败击退至多 3m；4 环可用攻击动作；5 环改为智力豁免失败 5 层看破；6 环可改用附赠动作施放（仅耗每环 15 PP，伤害修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "attackAction"],
        "6": ["action", "attackAction", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "附赠施放",
        "label": "6 环：改用 1 个附赠动作（每环 15 PP，伤害修正 -1）",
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
        "code": "const p = [0, 90, 100, 120, 135, 145, 155][ring] || 90\nconst bonusCast = ring >= 6 && 附赠施放\nconst mod = bonusCast ? -1 : 0\nfor (const t of targets) {\n  damage(t, p, { type: \"格斗\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n  if (ring >= 5) {\n    if (!save(t, \"智力\").ok) status(t, \"看破\", 5)\n  } else if (ring >= 2) {\n    if (!save(t, \"体质\").ok) status(t, \"看破\", 2)\n  }\n  if (ring >= 3) {\n    if (!save(t, \"力量\").ok) push(t, 3)\n  }\n}\nif (ring >= 4) hint(\"拳锋射击：4 环起可使用 1 个攻击动作施放。\")\nif (bonusCast) {\n  resource(caster, \"bonusAction\", -1)\n  hint(\"拳锋射击（6 环附赠施放）：消耗 1 个附赠动作与每环 15 PP（共 \" + (ring * 15) + \" PP），伤害修正 -1。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.rong-jie-chong-feng",
    "name": "溶解冲锋",
    "description": "4 环 145→165 酸物理钝击（6m 冲锋，不招致借机）：首个目标体质豁免失败 3 层溶解；命中后自身也受同威力无属性物理钝击（修正 -4）；5 环撞到首个目标后可继续冲锋，后续目标敏捷豁免失败受伤（修正 -2，无附加效果，自身反伤修正 -6）；6 环冲锋中可附赠跳跃并多次伤害同一目标（需间隔 3m）。",
    "meta": {
      "ring": 4,
      "power": 145,
      "elemType": "酸",
      "psType": "物理",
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
        "code": "const p = [0, 0, 0, 0, 145, 155, 165][ring] || 145\nlet hitAny = false\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (i === 0) {\n    const r = damage(t, p, { type: \"酸\", aspect: \"钝击\", upcastBonus: false })\n    if (!r.hit) continue\n    hitAny = true\n    if (!save(t, \"体质\").ok) status(t, \"溶解\", 3)\n  } else if (ring >= 5) {\n    if (!save(t, \"敏捷\").ok) {\n      const r = damage(t, p, { type: \"酸\", aspect: \"钝击\", modifier: -2, upcastBonus: false })\n      if (r.hit) hitAny = true\n    }\n  }\n}\nif (hitAny) {\n  const recoilMod = ring >= 5 && targets.length > 1 ? -6 : -4\n  damage(caster, p, { type: \"无属性\", aspect: \"钝击\", noAttackRoll: true, modifier: recoilMod, upcastBonus: false })\n}\nif (ring >= 5) hint(\"溶解冲锋（5 环）：列表第一位为首个目标，其余为继续冲锋撞到的目标（敏捷豁免失败才受击，修正 -2、无附加效果）；自身反伤修正 -6。\")\nif (ring >= 6) hint(\"溶解冲锋（6 环）：冲锋中可附赠跳跃（长度高度不受限，不超出施法范围）；同一目标间隔至少 3m 后可再次受击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.rong-yan-zhan-ren",
    "name": "熔岩战刃",
    "description": "1 环 85→175 火物理挥砍（触及）：体质豁免失败 2 层灼伤；4 环另一次体质失败 +2 层炎热；6 环每层叠加使附加灼伤/炎热各 +1（最多 +3）；2 环起预备获得同环位「熔岩战刃：普通攻击」，3 环普通攻击可引爆灼伤，5 环灼伤+炎热时灼伤 + 炎热层数（至多 5），6 环每引爆一次永久强化。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "火",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "叠加次数",
        "label": "6 环：已累计的 6 环强化次数（0–3，使灼伤/炎热附加各 +1）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst extra = ring >= 6 ? Math.min(3, Math.max(0, Math.floor(Number(叠加次数) || 0))) : 0\nconst layers = 2 + extra\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"火\", aspect: \"挥砍\", upcastBonus: false })\n  if (!r.hit) continue\n  if (!save(t, \"体质\").ok) status(t, \"灼伤\", layers)\n  if (ring >= 4) {\n    if (!save(t, \"体质\").ok) status(t, \"炎热\", layers)\n  }\n}\nif (ring >= 2) hint(\"熔岩战刃：预备 2 环及以上自动获得同环位「熔岩战刃：普通攻击」（解除预备时移除；请手动管理）。3 环起普通攻击命中灼伤/严重灼伤目标会引爆一次灼伤伤害（不扣层数）；5 环同时有灼伤与炎热时灼伤层数 + 炎热层数（至多 5）。\")\nif (ring >= 6) hint(\"熔岩战刃（6 环）：每引爆一次，本招式附加的灼伤与炎热永久 +1 层（最多 +3），普通攻击范围 +0.5m（请手动记录叠加次数）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.rong-yan-zhan-ren-pu-tong-gong-ji",
    "name": "熔岩战刃：普通攻击",
    "description": "2 环 110→175 火物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击；命中可引爆灼伤（3 环）、灼伤+炎热增层（5 环）、命中直接 +1 灼伤/炎热（6 环普通攻击描述见主招式）。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "火",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"火\", aspect: \"挥砍\", upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 3 && (t.hasStatus(\"灼伤\") || t.hasStatus(\"严重灼伤\"))) {\n    if (t.status(\"灼伤\") > 0) tickStatus(t, \"灼伤\")\n    else tickStatus(t, \"严重灼伤\")\n  }\n  if (ring >= 5 && t.status(\"灼伤\") > 0 && t.status(\"炎热\") > 0) {\n    status(t, \"灼伤\", Math.min(5, t.status(\"炎热\")))\n  }\n}\nhint(\"熔岩战刃：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-yuan-jian-xiao",
    "name": "深渊尖啸",
    "description": "3 环（每短休 1 次，6 环改为 5 回合冷却）150→190 黯蚀特殊（12m 指定点 3m，5 环 4m）：力量豁免失败受伤 +3 层溶解，成功 -2 无溶解；4 环起产生 5 回合虚空区域（回合开始/首次进入受 50 黯蚀特殊状态伤害，魅力失败 3 层溶解）；6 环区域内溶解/诅咒不自然减少，每次受黯蚀伤害 +1 溶解。",
    "meta": {
      "ring": 3,
      "power": 150,
      "elemType": "黯蚀",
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
        "code": "const p = [0, 0, 0, 150, 165, 180, 190][ring] || 150\nconst rad = ring >= 5 ? 4 : 3\nfor (const t of targets) {\n  const sv = save(t, \"力量\")\n  damage(t, p, { type: \"黯蚀\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(t, \"溶解\", 3)\n}\nif (ring >= 4) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"虚空区域\", radius: rad, center: centerPt, rounds: 5, maxPerOwner: 1 })\n  hint(\"虚空区域（半径 \" + rad + \"m，5 回合）：区域内开始回合/首次进入受 50 威力黯蚀特殊状态伤害，魅力失败 3 层溶解（已挂载回合开始结算）。\" + (ring >= 6 ? \"6 环：区域内目标溶解/诅咒不自然减少，每次受到黯蚀伤害 +1 溶解。\" : \"\"))\n}\nif (ring >= 6) {\n  setCooldown(caster, moveName, 5)\n  hint(\"深渊尖啸（6 环）：不再受每短休一次限制，改为 5 回合冷却（每短休标记仍会限制，请以冷却为准）。\")\n}"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"虚空区域\")) {\n  damage(target, 50, { type: \"黯蚀\", noAttackRoll: true, upcastBonus: false })\n  if (!save(target, \"魅力\").ok) status(target, \"溶解\", 3)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-pan",
    "name": "审判",
    "description": "1 环（1 动作，6m）：魅力豁免失败获得 5 层诅咒（3 环 10 层、5 环 20 层且成功也 5 层）；必须属于守序侧或善良侧；环数每翻倍多指定 1 个目标。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "光耀",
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
        "code": "const cur = ring >= 5 ? 20 : ring >= 3 ? 10 : 5\nhint(\"审判：必须属于守序侧或善良侧才能使用；环数每翻一倍可多指定 1 个目标。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"魅力\").ok) status(t, \"诅咒\", cur)\n  else if (ring >= 5) status(t, \"诅咒\", 5)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sheng-guang-biao",
    "name": "圣光镖",
    "description": "1 环 90→155 光耀物理穿刺（6m 受威胁，远程武器普通攻击）：2 环体质豁免失败 +2 层流血（5 环 3 层，上限 10）；3 环可用攻击动作；4 环魅力豁免失败 +3 层诅咒；6 环可用附赠动作施放（每环 15 PP，修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "光耀",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"],
        "6": ["action", "attackAction", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "附赠施放",
        "label": "6 环：改用 1 个附赠动作施放（每环 15 PP，伤害修正 -1）",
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
        "code": "const p = [0, 90, 100, 120, 135, 145, 155][ring] || 90\nconst bonus = ring >= 6 && 附赠施放\nconst mod = bonus ? -1 : 0\nif (bonus) resource(caster, \"bonusAction\", -1)\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"光耀\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n  if (ring >= 2 && !save(t, \"体质\").ok) status(t, \"流血\", ring >= 5 ? 3 : 2)\n  if (ring >= 4 && !save(t, \"魅力\").ok) status(t, \"诅咒\", 3)\n}\nhint(\"圣光镖：视为一次远程武器普通攻击；本招式流血最多叠加至 10 层。\" + (ring >= 3 ? \"3 环起可用 1 个攻击动作施放。\" : \"\") + (bonus ? \"6 环：已以附赠动作施放（每环 15 PP），伤害修正 -1。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sheng-guang-chong-feng",
    "name": "圣光冲锋",
    "description": "4 环 145→165 光耀物理钝击（6m，1 动作）：消耗等量移动力沿任意轨迹冲锋至第一个目标（不招致借机），命中则自身受同威力无属性物理钝击（修正 -4）；魅力豁免失败 +3 层破防；5 环起可继续冲锋多目标（每个敏捷失败受攻击 -2，自伤 -6）；6 环可用跳跃与多次伤害同一目标（间隔 3m）。",
    "meta": {
      "ring": 4,
      "power": 145,
      "elemType": "光耀",
      "psType": "物理",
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
        "code": "const p = [0, 0, 0, 0, 145, 155, 165][ring] || 145\nconst main = targets[0]\nif (main) {\n  const r = damage(main, p, { type: \"光耀\", aspect: \"钝击\", upcastBonus: false })\n  if (!save(main, \"魅力\").ok) status(main, \"破防\", 3)\n  if (r.hit) {\n    damage(caster, p, { type: \"无属性\", aspect: \"钝击\", noAttackRoll: true, modifier: -4, upcastBonus: false })\n    hint(\"圣光冲锋：命中 \" + main.name + \"，自身受到 \" + p + \" 威力无属性物理钝击伤害（修正 -4）。\")\n  }\n}\nif (ring >= 5) {\n  for (let i = 1; i < targets.length; i++) {\n    const o = targets[i]\n    if (o.code === caster.code || isAlly(caster, o)) continue\n    if (save(o, \"敏捷\").ok) continue\n    const r2 = damage(o, p, { type: \"光耀\", aspect: \"钝击\", modifier: -2, upcastBonus: false })\n    if (r2.hit) damage(caster, p, { type: \"无属性\", aspect: \"钝击\", noAttackRoll: true, modifier: -6, upcastBonus: false })\n  }\n  hint(\"圣光冲锋 5 环：撞到第一个目标后可继续消耗等量移动力冲锋且不再停下（列表其余目标依次判定：敏捷豁免失败受攻击修正 -2 且不触发额外效果，自伤修正 -6；每个目标每次施放仅被攻击一次）。\")\n}\nhint(\"圣光冲锋：6m 内任意轨迹冲锋至第一个目标（列表第一个），消耗等量移动力，不招致借机攻击，不能超出施法距离。\" + (ring >= 6 ? \"6 环：冲锋期间可不消耗附赠动作使用跳跃（长度/高度不限但不能超出施法距离）；同一目标可多次伤害，但需在上次撞到后至少再冲锋 3m。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sheng-guang-tan",
    "name": "圣光弹",
    "description": "1 环 80→140 光耀特殊（12m 受威胁）：2 环魅力豁免失败 +3 层诅咒（5 环 5 层）；3 环可选目标点 1.5m 范围爆炸（修正 -2；6 环 3m 范围内敌方，修正 -1）；4 环额外感知豁免失败 +2 层破防（5 环 4 层）；5 环主目标豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "光耀",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "范围爆炸",
        "label": "3 环：目标点 1.5m（6 环 3m 敌方）范围内目标也受伤害（3 环 -2、6 环 -1 修正）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst aoe = ring >= 3 && 范围爆炸\nconst aoeMod = ring >= 6 ? -1 : -2\nconst main = targets[0]\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (t.code === caster.code) continue\n  const isMain = main && t.code === main.code\n  if (aoe && !isMain && isAlly(caster, t)) continue\n  const mod = aoe && !isMain ? aoeMod : 0\n  damage(t, p, { type: \"光耀\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  const svOpts = {}\n  if (ring >= 5 && isMain) svOpts.dis = 1\n  if (ring >= 2 && !save(t, \"魅力\", svOpts).ok) status(t, \"诅咒\", ring >= 5 ? 5 : 3)\n  if (ring >= 4 && !save(t, \"感知\", svOpts).ok) status(t, \"破防\", ring >= 5 ? 4 : 2)\n}\nif (aoe) hint(\"圣光弹：范围爆炸 — 3 环 1.5m（修正 -2）；6 环 3m 范围内所有敌方目标（修正 -1，不伤友方）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sheng-guang-jian",
    "name": "圣光箭",
    "description": "1 环 70→140 光耀物理穿刺（12m 受威胁，远程武器普通攻击）：魅力豁免失败 +2 层诅咒（3 环 3 层、6 环 5 层）；2 环起还需 2 层破防（5 环 3 层、6 环 5 层）；4 环对同时有诅咒与破防的目标攻击优势；6 环诅咒+破防合计每 10 层暴击阈值 -1（最多 -4）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "光耀",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst curseL = ring >= 6 ? 5 : ring >= 3 ? 3 : 2\nconst breakL = ring >= 6 ? 5 : ring >= 5 ? 3 : 2\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const both = t.hasStatus(\"诅咒\") && t.hasStatus(\"破防\")\n  const opts = { type: \"光耀\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 4 && both) opts.adv = 1\n  if (ring >= 6) {\n    const total = (Number(t.status(\"诅咒\")) || 0) + (Number(t.status(\"破防\")) || 0)\n    const cut = Math.min(4, Math.floor(total / 10))\n    if (cut > 0) opts.critThreshold = 20 - cut\n  }\n  damage(t, p, opts)\n  if (!save(t, \"魅力\").ok) {\n    status(t, \"诅咒\", curseL)\n    if (ring >= 2) status(t, \"破防\", breakL)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shi-jian-ning-zhi",
    "name": "时间凝滞",
    "description": "3 环（每短休 1 次，5 环 2 次）6m 指定点周围 3m（4 环 4m）所有敌方：魅力豁免失败移动力 -2m 5 回合（不会低于 1m），成功仍 -1m；6 环失败 -6m 且豁免劣势，成功 -2m。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "超能力",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "5": 2
      },
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "时间凝滞·减速1",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -1
      },
      {
        "name": "时间凝滞·减速2",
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
        "name": "时间凝滞·减速6",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -6
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"魅力\", { dis: ring >= 6 ? 1 : 0 })\n  let st = \"时间凝滞·减速1\"\n  if (ring >= 6) st = sv.ok ? \"时间凝滞·减速2\" : \"时间凝滞·减速6\"\n  else st = sv.ok ? \"时间凝滞·减速1\" : \"时间凝滞·减速2\"\n  status(t, st, 5)\n}\nhint(\"时间凝滞：6m 指定点周围 \" + (ring >= 4 ? 4 : 3) + \"m 内所有敌方目标（请选中）；移动力下降不会使目标移动力低于 1m。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shu-xing-xi-chu",
    "name": "属性析出",
    "description": "2 环（1 附赠动作，自身，2 回合）：本回合下一个造成一般属性伤害的招式变为自选属性伤害（属性一致加成也变为该属性）；4 环可选保留一般属性一致加成；6 环可专注至多 10 回合（被打断也至少存在 2 回合），期间所有造成一般属性伤害的招式均变该属性，可用附赠动作不耗 PP 重选。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "costPP": 60
    },
    "params": [
      {
        "key": "属性",
        "label": "析出的属性（如 火/水/电/冰/龙 等）",
        "type": "string",
        "default": "火"
      },
      {
        "key": "保持专注",
        "label": "6 环：保持专注至多 10 回合（期间所有一般属性伤害招式变为该属性）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "析出属性",
        "label": "当前析出的属性",
        "scope": "caster",
        "initial": "",
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "属性析出",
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
        "code": "const elem = String(属性) || \"火\"\nvars.析出属性 = elem\nconst keep = ring >= 6 && 保持专注\nif (keep) concentrate(caster)\nstatus(caster, \"属性析出\", keep ? 10 : 2)\nhint(\"属性析出：接下来\" + (keep ? \"（专注期间所有）\" : \"本回合下一个\") + \"造成一般属性伤害的招式将改为造成「\" + elem + \"」属性伤害（属性一致加成也变为该属性）。\" + (ring >= 4 ? \"4 环：该招式也可选择继续使用一般属性的属性一致加成。\" : \"\") + (keep ? \"专注至多 10 回合（被中途打断也至少存在 2 回合）；可用 1 附赠动作不消耗 PP 重新选择属性。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-pao-jian",
    "name": "水泡箭",
    "description": "1 环 80→140 水物理穿刺（12m 受威胁，远程武器普通攻击）：2 环体质豁免失败 3 层潮湿（5 环 5 层）；3 环可用攻击动作；4 环命中后主目标周围 3m 其他目标敏捷豁免失败获得同层潮湿（无伤害，可主动失败）；6 环攻击潮湿目标 +1 修正，附加潮湿者下回合开始损失一半层数移动力。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "水",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "主动失败",
        "label": "4 环：周围目标可主动选择让敏捷豁免失败",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nlet mainLayers = 0\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (i > 0) {\n    if (ring >= 4 && mainLayers > 0) {\n      if (主动失败 || !save(t, \"敏捷\").ok) status(t, \"潮湿\", mainLayers)\n    }\n    continue\n  }\n  const mod = ring >= 6 && t.hasStatus(\"潮湿\") ? 1 : 0\n  const r = damage(t, p, { type: \"水\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n  if (r.hit && ring >= 2) {\n    const lay = ring >= 5 ? 5 : 3\n    if (!save(t, \"体质\").ok) {\n      status(t, \"潮湿\", lay)\n      mainLayers = lay\n      if (ring >= 6) hint(t.name + \"：下回合开始损失 \" + Math.floor(lay / 2) + \" 点移动力。\")\n    }\n  }\n}\nif (ring >= 3) hint(\"水泡箭：3 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.suan-shi-da-ji",
    "name": "酸蚀打击",
    "description": "1 环 100→175（酸物理钝击，触及，1 动作）：视为近战普通攻击；2 环体质豁免失败 3 层腐蚀（5 环 5 层）；3 环起可用攻击动作；4 环再体质豁免失败 3 层溶解；6 环再额外体质豁免失败物防 -20 且 2 回合内体质豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "酸",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"酸\", aspect: \"钝击\", upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2 && !save(t, \"体质\").ok) status(t, \"腐蚀\", ring >= 5 ? 5 : 3)\n  if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"溶解\", 3)\n  if (ring >= 6 && !save(t, \"体质\").ok) {\n    levelMod(t, \"物防\", -20)\n    hint(\"酸蚀打击 6 环：\" + t.name + \" 物防 -20，且 2 回合内所有体质豁免具有劣势（请手动处理）。\")\n  }\n}\nhint(\"酸蚀打击视为一次近战徒手/武器普通攻击\" + (ring >= 3 ? \"；3 环起可用攻击动作施放\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.suan-shi-quan",
    "name": "酸蚀拳",
    "description": "1 环 85→175（酸物理钝击，触及，1 动作）：徒手近战普通攻击；体质豁免失败 2 层溶解（2 环 3 层、5 环 5 层）；3 环暴击阈值 -1；4 环目标每 5 层溶解原始掷骰 +1（6 环每 3 层 +1，至多 20）。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "酸",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const dis = Number(t.status(\"溶解\")) || 0\n  const opts = { type: \"酸\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 3) opts.critThreshold = 19\n  if (ring >= 4) opts.naturalBonus = Math.floor(dis / (ring >= 6 ? 3 : 5))\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"体质\").ok) status(t, \"溶解\", ring >= 5 ? 5 : ring >= 2 ? 3 : 2)\n}\nhint(\"酸蚀拳视为一次徒手近战普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.suan-xing-jie-jing",
    "name": "酸性结晶",
    "description": "1 环 70→140（酸物理穿刺，12m 受威胁，1 动作）：视为远程武器普通攻击；体质豁免失败 2 层溶解（3 环 3 层）与 2 层中毒（5 环 3 层、6 环各 5 层）；4 环同时有中毒与溶解时攻击优势；6 环按两者层数总和每 10 层暴击阈值 -1（至多 -4）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "酸",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nfor (const t of targets) {\n  const opts = { type: \"酸\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 4 && t.hasStatus(\"中毒\") && t.hasStatus(\"溶解\")) opts.adv = 1\n  if (ring >= 6) {\n    const sum = (Number(t.status(\"中毒\")) || 0) + (Number(t.status(\"溶解\")) || 0)\n    const ct = Math.min(4, Math.floor(sum / 10))\n    if (ct > 0) opts.critThreshold = 20 - ct\n  }\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"体质\").ok) {\n    if (ring >= 6) {\n      status(t, \"溶解\", 5)\n      status(t, \"中毒\", 5)\n    } else {\n      status(t, \"溶解\", ring >= 3 ? 3 : 2)\n      if (ring >= 2) status(t, \"中毒\", ring >= 5 ? 3 : 2)\n    }\n  }\n}\nhint(\"酸性结晶视为一次远程武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.suan-ye-dun",
    "name": "酸液盾",
    "description": "1 环（酸，12m，1 动作）：给予 80→165 威力护盾（2 环 105 / 3 环 130 / 4 环 145 / 5 环 155 / 6 环 165）；敌方在持有者触及内攻击时每个攻击掷骰受你本招式同威力酸物理穿刺伤害（修正 -4）；2 环可选你触及内一名敌方；3 环可附赠施放（修正 -2）；4 环飞溅范围 +1.5m；5 环可附赠无 PP 引爆护盾并移除（修正 +1）；6 环飞溅全体并附加 1 层溶解。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "酸",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "附赠施放",
        "label": "3 环：改用 1 附赠动作施放本招式（修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "爆裂",
        "label": "5 环：以 1 附赠动作引爆 12m 内一名持有你酸液盾的友方护盾（不耗 PP，立即飞溅并移除护盾）",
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
        "code": "const p = [0, 80, 105, 130, 145, 155, 165][ring] || 80\nif (ring >= 5 && 爆裂) {\n  hint(\"酸液盾（5 环爆裂）：引爆 12m 内一名持有你酸液盾的友方护盾（不耗 PP），立即产生一次酸液飞溅（修正 +1），随后该护盾移除。\")\n} else {\n  const mod = ring >= 3 && 附赠施放 ? -2 : 0\n  for (const t of targets) {\n    shield(t, p, { power: true, modifier: mod })\n    hint(\"酸液盾：\" + t.name + \" 获得 \" + (p + mod) + \" 威力护盾；当其他敌方在其触及范围\" + (ring >= 4 ? \" +1.5m\" : \"\") + \"内攻击时，每个攻击掷骰都受来自你的 \" + p + \" 威力酸物理穿刺伤害（修正 -4\" + (ring >= 2 ? \"；可选择你触及内一名敌方为目标\" : \"\") + (ring >= 6 ? \"；6 环飞溅范围内全部敌方并附加 1 层溶解\" : \"\") + \"）。\")\n  }\n  if (ring >= 3) hint(\"3 环：可用 1 附赠动作施放本招式（此时数值修正 -2）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.suan-ye-jian",
    "name": "酸液箭",
    "description": "1 环 80→140（酸物理穿刺，12m 受威胁，1 动作）：视为远程武器普通攻击；2 环体质豁免失败 2 层腐蚀；3 环起可用攻击动作；4 环再体质豁免失败 2 层溶解；5 环攻击前同时有腐蚀与溶解则额外叠加物防 -10；6 环命中后可飞溅 1.5m 内其他目标（修正 -4）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "酸",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "飞溅",
        "label": "6 环：命中后对 1.5m 内除主目标外所有目标飞溅（列表其余目标，修正 -4）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nif (targets.length > 0) {\n  const main = targets[0]\n  const pre = main.hasStatus(\"腐蚀\") && main.hasStatus(\"溶解\")\n  const r = damage(main, p, { type: \"酸\", aspect: \"穿刺\", upcastBonus: false })\n  if (r.hit) {\n    if (ring >= 2 && !save(main, \"体质\").ok) status(main, \"腐蚀\", 2)\n    if (ring >= 4 && !save(main, \"体质\").ok) status(main, \"溶解\", 2)\n    if (ring >= 5 && pre) levelMod(main, \"物防\", -10)\n  }\n}\nif (ring >= 6 && 飞溅 && targets.length > 1) {\n  hint(\"酸液箭 6 环：飞溅 1.5m 内除主目标外所有目标（修正 -4）。\")\n  for (let i = 1; i < targets.length; i++) {\n    damage(targets[i], p, { type: \"酸\", aspect: \"穿刺\", modifier: -4, upcastBonus: false })\n  }\n}\nhint(\"酸液箭视为一次远程武器普通攻击\" + (ring >= 3 ? \"；3 环起可用攻击动作施放\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.suan-ye-pen-she",
    "name": "酸液喷射",
    "description": "2 环 95→150（酸特殊，自身前方 1m×12m 线，1 动作）：敏捷豁免失败受伤并 2 层溶解（4 环 3 层），成功修正 -2 不附加；3 环起目标每 1 层溶解伤害修正 +0.1；5 环失败再体质豁免失败 +2 层溶解；6 环改为失败时溶解立即产生一次伤害（不耗层数）再 +2 层。",
    "meta": {
      "ring": 2,
      "power": 95,
      "elemType": "酸",
      "psType": "特殊",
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
        "code": "const p = [0, 0, 95, 115, 120, 140, 150][ring] || 95\nhint(\"酸液喷射：自身前方 1m 宽 12m 长范围内的所有目标（受威胁）。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  let mod = sv.ok ? -2 : 0\n  if (ring >= 3) mod += 0.1 * (Number(t.status(\"溶解\")) || 0)\n  damage(t, p, { type: \"酸\", modifier: mod, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"溶解\", ring >= 4 ? 3 : 2)\n    if (ring >= 5) {\n      if (ring >= 6) {\n        if (!save(t, \"体质\").ok) {\n          hint(\"酸液喷射 6 环：\" + t.name + \" 的溶解立即产生一次伤害（不减少层数），随后获得 2 层溶解。\")\n          status(t, \"溶解\", 2)\n        }\n      } else if (!save(t, \"体质\").ok) {\n        status(t, \"溶解\", 2)\n      }\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.suan-yu",
    "name": "酸雨",
    "description": "3 环（酸，6m，1 动作，每短休 1 次；5 环 2 次）：指定地点周围 3m（4 环 4m）内敌方目标敏捷豁免失败物防 -35（6 环 -55，且豁免劣势），成功仍 -15（6 环 -25）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "酸",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "5": 2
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
        "code": "const drop = ring >= 6 ? 55 : 35\nconst okDrop = ring >= 6 ? 25 : 15\nhint(\"酸雨：指定地点周围 \" + (ring >= 4 ? \"4\" : \"3\") + \"m 内所有敌方目标。\")\nfor (const t of targets) {\n  const svOpts = {}\n  if (ring >= 6) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  levelMod(t, \"物防\", sv.ok ? -okDrop : -drop)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tai-yang-quan",
    "name": "太阳拳",
    "description": "1 环 85→175 光耀物理钝击（触及）：视为徒手近战普通攻击；魅力豁免失败 +2 层破防（2 环 3 层、5 环 5 层）；3 环暴击阈值 -1；4 环目标每 5 层破防攻击原始掷骰 +1（最多 20），6 环每 3 层。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "光耀",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst brk = ring >= 5 ? 5 : ring >= 2 ? 3 : 2\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"光耀\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 3) opts.critThreshold = 19\n  if (ring >= 4) {\n    const b = Number(t.status(\"破防\")) || 0\n    const bonus = Math.min(20, Math.floor(b / (ring >= 6 ? 3 : 5)))\n    if (bonus > 0) opts.naturalBonus = bonus\n  }\n  damage(t, p, opts)\n  if (!save(t, \"魅力\").ok) status(t, \"破防\", brk)\n}\nhint(\"太阳拳：视为一次徒手近战普通攻击（伤害性相可随拳头变化）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tie-mu",
    "name": "铁幕",
    "description": "3 环 100→130（钢，3m，1 动作）：给予目标点周围 2m 内所有友方（含自己）护盾，并对范围内不具有钢属性的敌方造成同威力钢物理钝击（修正 -2）；4 环可专注 10 回合（每回合开始重复结算，附赠调整位置）；5 环受击修正 -2 至下回合开始；6 环可只对一名友方使用（护盾 +2，且回避 +30 1 回合）。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "保持专注",
        "label": "4 环：使用后对本招式保持专注至多 10 回合（持续产生能量场）",
        "type": "bool",
        "default": false
      },
      {
        "key": "仅单一友方",
        "label": "6 环：仅对一名除你之外的友方使用（护盾修正 +2，且其回避 +30 1 回合）",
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
      "castRange": 12
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 100, 110, 120, 130][ring] || 100\nif (ring >= 6 && 仅单一友方) {\n  for (const t of targets) {\n    if (t.code === caster.code) continue\n    shield(t, p + 2, { power: true, type: \"钢\", mod: \"体质\" })\n    hint(\"铁幕 6 环：\" + t.name + \" 获得 \" + (p + 2) + \" 威力护盾（钢，体质）；只要距你不远于最大施法距离，其回避 +30 持续 1 回合（以上目标当前位置为中心）。\")\n  }\n  concentrate(caster)\n} else {\n  hint(\"铁幕：目标点周围 2m 内所有友方（含自己）获得 \" + p + \" 威力护盾（钢，体质）；范围内不具有钢属性的敌方受 \" + p + \" 威力钢物理钝击（修正 -2）。\")\n  for (const t of targets) {\n    const ally = t.code === caster.code || isAlly(caster, t)\n    if (ally) shield(t, p, { power: true, type: \"钢\", mod: \"体质\" })\n    else if ((t.types || []).indexOf(\"钢\") < 0) damage(t, p, { type: \"钢\", aspect: \"钝击\", modifier: -2, upcastBonus: false })\n  }\n  if (ring >= 4 && 保持专注) {\n    concentrate(caster)\n    hint(\"铁幕 4 环专注：至多 10 回合，每回合开始范围内友方获护盾、敌方受伤害（请手动重复结算）；期间无法再通过本招式给自己护盾；离中心超过最大施法距离（3m，6 环 6m）专注立刻中断；可用 1 附赠动作调整能量场位置；同时只能存在 1 个能量场。\")\n  }\n}\nif (ring >= 5) hint(\"5 环：目标获得护盾后受到的下次攻击伤害修正 -2，持续 1 回合（专注期间持续至目标下回合开始，专注中断立即解除）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tui-bian-zhi-ci",
    "name": "蜕变之刺",
    "description": "1 环 85→175（虫物理穿刺，触及，1 动作）：敏捷豁免失败 2 层信息素；2 环预备时自动获得「蜕变之刺：普通攻击」；3 环起命中叠 1 层化蝶（5 层触发永久 +1，5 环 10 层解锁飞行，6 环 15 层触发 +2 优势并清空），4 环目标有信息素改 2 层、锁定改 5 层；6 环可消耗化蝶每层 +0.2。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "消耗化蝶",
        "label": "6 环：本次攻击消耗的化蝶层数（每层伤害修正 +0.2）",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [
      {
        "key": "化蝶",
        "label": "当前化蝶层数",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      },
      {
        "key": "化蝶增益",
        "label": "3 环永久伤害修正 +1 是否已获得（1=是）",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      },
      {
        "key": "化蝶飞行",
        "label": "5 环飞行增益是否已获得（1=是）",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      },
      {
        "key": "化蝶优势",
        "label": "6 环永久 +2 优势是否已获得（1=是）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nif (ring >= 2) hint(\"2 环：预备本招式时自动获得相同环位的固有招式「蜕变之刺：普通攻击」；解除预备时自动移除。\")\nfor (const t of targets) {\n  const opts = { type: \"虫\", aspect: \"穿刺\", upcastBonus: false }\n  if (Number(vars.化蝶增益) > 0) opts.modifier = 1\n  if (Number(vars.化蝶优势) > 0) opts.adv = 2\n  if (ring >= 6 && 消耗化蝶 > 0 && Number(vars.化蝶) > 0) {\n    const use = Math.min(消耗化蝶, Number(vars.化蝶))\n    opts.modifier = (opts.modifier || 0) + 0.2 * use\n    vars.化蝶 = Number(vars.化蝶) - use\n  }\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"敏捷\").ok) status(t, \"信息素\", 2)\n  if (ring >= 3) {\n    let gain = 1\n    if (ring >= 4) {\n      if (t.hasStatus(\"信息素\")) gain = 2\n      if (t.hasStatus(\"锁定\")) gain = 5\n    }\n    addVar(caster, \"化蝶\", gain)\n  }\n}\nconst n = Number(vars.化蝶) || 0\nif (ring >= 3 && n >= 5 && Number(vars.化蝶增益) === 0) {\n  vars.化蝶增益 = 1\n  hint(\"蜕变之刺：化蝶达到 5 层 → 本场战斗本招式与「蜕变之刺：普通攻击」永久伤害修正 +1（已记录）。\")\n}\nif (ring >= 5 && n >= 10 && Number(vars.化蝶增益) === 1 && Number(vars.化蝶飞行) === 0) {\n  vars.化蝶飞行 = 1\n  hint(\"蜕变之刺：化蝶达到 10 层且已获 3 环增益 → 本场战斗可随时以 0.5 倍移动力飞行（已记录）。\")\n}\nif (ring >= 6 && n >= 15 && Number(vars.化蝶增益) === 1 && Number(vars.化蝶飞行) === 1 && Number(vars.化蝶优势) === 0) {\n  vars.化蝶优势 = 1\n  vars.化蝶 = 0\n  hint(\"蜕变之刺：化蝶达到 15 层且已获 5 环增益 → 本招式与「蜕变之刺：普通攻击」永久获得 +2 优势，化蝶层数清空。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tui-bian-zhi-ci-pu-tong-gong-ji",
    "name": "蜕变之刺：普通攻击",
    "description": "2 环 110→175（虫物理穿刺，触及，1 攻击动作）：视为近战徒手/近战武器普通攻击；3 环起命中叠 1 层化蝶并共享本招式的化蝶增益。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 60
    },
    "params": [],
    "vars": [
      {
        "key": "化蝶",
        "label": "当前化蝶层数",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      },
      {
        "key": "化蝶增益",
        "label": "3 环永久伤害修正 +1 是否已获得（1=是）",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      },
      {
        "key": "化蝶飞行",
        "label": "5 环飞行增益是否已获得（1=是）",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      },
      {
        "key": "化蝶优势",
        "label": "6 环永久 +2 优势是否已获得（1=是）",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  const opts = { type: \"虫\", aspect: \"穿刺\", upcastBonus: false }\n  if (Number(vars.化蝶增益) > 0) opts.modifier = 1\n  if (Number(vars.化蝶优势) > 0) opts.adv = 2\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 3) addVar(caster, \"化蝶\", 1)\n}\nconst n = Number(vars.化蝶) || 0\nif (ring >= 3 && n >= 5 && Number(vars.化蝶增益) === 0) {\n  vars.化蝶增益 = 1\n  hint(\"化蝶达到 5 层 → 本招式与「蜕变之刺」永久伤害修正 +1（已记录）。\")\n}\nif (ring >= 5 && n >= 10 && Number(vars.化蝶增益) === 1 && Number(vars.化蝶飞行) === 0) {\n  vars.化蝶飞行 = 1\n  hint(\"化蝶达到 10 层 → 本场战斗可随时以 0.5 倍移动力飞行（已记录）。\")\n}\nif (ring >= 6 && n >= 15 && Number(vars.化蝶增益) === 1 && Number(vars.化蝶飞行) === 1 && Number(vars.化蝶优势) === 0) {\n  vars.化蝶优势 = 1\n  vars.化蝶 = 0\n  hint(\"化蝶达到 15 层 → 本招式与「蜕变之刺」永久 +2 优势，化蝶层数清空。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wa-pian-she-ji",
    "name": "瓦片射击",
    "description": "1 环 90→155 地面物理穿刺（6m 受威胁，远程武器普通攻击；6 环 12m）：2 环敏捷豁免失败 2 层流血（5 环 3 层，上限 10）；3 环可用攻击动作；4 环体质失败 3 层干燥；6 环可碎裂对主目标周围 1.5m 其他目标造成相同效应（修正 -6）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "碎裂",
        "label": "6 环：命中后碎裂，对主目标周围 1.5m 其他目标也造成效应（修正 -6）",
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
        "code": "const p = [0, 90, 100, 120, 135, 145, 155][ring] || 90\nconst shatter = ring >= 6 && 碎裂\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (i > 0 && !shatter) continue\n  const mod = i > 0 ? -6 : 0\n  const r = damage(t, p, { type: \"地面\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2) {\n    const sv = save(t, \"敏捷\")\n    if (!sv.ok) {\n      const cur = t.status(\"流血\")\n      const want = ring >= 5 ? 3 : 2\n      const add = cur >= 10 ? 0 : Math.min(10 - cur, want)\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n  if (ring >= 4) {\n    if (!save(t, \"体质\").ok) status(t, \"干燥\", 3)\n  }\n}\nif (ring >= 3) hint(\"瓦片射击：3 环起可使用 1 个攻击动作施放。\")\nif (ring >= 6) hint(\"瓦片射击：6 环射程 12m，可按参数碎裂 1.5m 范围。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xie-ying-meng-ji",
    "name": "邪影猛击",
    "description": "1 环 100→175（恶物理钝击，触及，1 动作）：视为近战普通攻击；2 环感知豁免失败 3 层恍惚（5 环 5 层）；3 环起可用攻击动作；4 环智力豁免失败特攻 -20；6 环力量豁免失败物攻 -20，且攻击恍惚目标时原始掷骰不低于其恍惚层数（至多 15）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const opts = { type: \"恶\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 6 && t.hasStatus(\"恍惚\")) {\n    const n = Math.min(15, Number(t.status(\"恍惚\")) || 0)\n    if (n > 0) opts.naturalFloor = n\n  }\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2 && !save(t, \"感知\").ok) status(t, \"恍惚\", ring >= 5 ? 5 : 3)\n  if (ring >= 4 && !save(t, \"智力\").ok) levelMod(t, \"特攻\", -20)\n  if (ring >= 6 && !save(t, \"力量\").ok) levelMod(t, \"物攻\", -20)\n}\nhint(\"邪影猛击视为一次近战徒手/武器普通攻击\" + (ring >= 3 ? \"；3 环起可用攻击动作施放\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xin-hao-da-ji",
    "name": "信号打击",
    "description": "1 环 100→175 虫物理钝击（触及）：视为近战普通攻击；2 环起敏捷豁免失败 +3 层信息素（5 环 5 层）；3 环可用攻击动作；4 环目标魅力豁免失败则其下一个攻击掷骰原始值至少 10（2 回合，受击后解除，6 环至少 15 且弹道/光束可无视阻挡寻路）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"虫\", aspect: \"钝击\", upcastBonus: false })\n  if (r.damage <= 0) continue\n  if (ring >= 2 && !save(t, \"敏捷\").ok) status(t, \"信息素\", ring >= 5 ? 5 : 3)\n  if (ring >= 4 && !save(t, \"魅力\").ok) hint(t.name + \"：其下一个攻击掷骰原始值至少为 \" + (ring >= 6 ? 15 : 10) + \"，持续 2 回合，受击后解除\" + (ring >= 6 ? \"；若为远程弹道/光束类攻击，只要存在命中路径即可无视阻挡自动寻路（亦可由攻击者选择路径）\" : \"\") + \"。\")\n}\nif (ring >= 3) hint(\"3 环起：可用 1 个攻击动作施放本招式。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xiu-shi-zhi-ren",
    "name": "锈蚀之刃",
    "description": "1 环 75→130（黯蚀物理挥砍，触及，1 动作）：攻击具有优势；2 环起预备时自动获得「锈蚀之刃：普通攻击」；3 环魅力豁免失败 3 层诅咒；5 环暴击时攻击掷骰额外 +5；6 环按目标诅咒层数每 10 层暴击阈值 -1（至多 -2）。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "黯蚀",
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
        "code": "const p = [0, 75, 85, 100, 110, 120, 130][ring] || 75\nfor (const t of targets) {\n  const opts = { type: \"黯蚀\", aspect: \"挥砍\", adv: 1, upcastBonus: false }\n  if (ring >= 5) opts.critRollBonus = 5\n  if (ring >= 6) {\n    const cu = Number(t.status(\"诅咒\")) || 0\n    const ct = Math.min(2, Math.floor(cu / 10))\n    if (ct > 0) opts.critThreshold = 20 - ct\n  }\n  const r = damage(t, p, opts)\n  if (r.hit && ring >= 3 && !save(t, \"魅力\").ok) status(t, \"诅咒\", 3)\n}\nif (ring >= 2) hint(\"2 环：预备本招式时自动获得相同环位的固有招式「锈蚀之刃：普通攻击」；解除预备自动移除。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xiu-shi-zhi-ren-pu-tong-gong-ji",
    "name": "锈蚀之刃：普通攻击",
    "description": "2 环 110→175（黯蚀物理挥砍，触及，1 攻击动作）：视为近战徒手/近战武器普通攻击；4 环攻击带诅咒目标具有优势；5 环暴击掷骰 +5；6 环命中附加 1 层诅咒且按诅咒层数暴击阈值 -1（至多 -2）。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "黯蚀",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  const opts = { type: \"黯蚀\", aspect: \"挥砍\", upcastBonus: false }\n  if (ring >= 4 && t.hasStatus(\"诅咒\")) opts.adv = 1\n  if (ring >= 5) opts.critRollBonus = 5\n  if (ring >= 6) {\n    const cu = Number(t.status(\"诅咒\")) || 0\n    const ct = Math.min(2, Math.floor(cu / 10))\n    if (ct > 0) opts.critThreshold = 20 - ct\n  }\n  const r = damage(t, p, opts)\n  if (ring >= 6 && r.hit) status(t, \"诅咒\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xu-kong-biao",
    "name": "虚空镖",
    "description": "1 环 90→155（黯蚀物理穿刺，6m 受威胁，1 动作）：视为远程武器普通攻击；2 环起体质豁免失败 2 层流血（5 环 3 层、上限 10），3 环起可用攻击动作施放，4 环再魅力豁免失败 3 层诅咒；6 环可选附赠动作施放（仅每环 15 PP，伤害修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "黯蚀",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"],
        "6": ["action", "attackAction", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "六环附赠",
        "label": "6 环：改用 1 附赠动作施放，此时仅消耗每环 15 PP，伤害修正 -1",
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
        "code": "const p = [0, 90, 100, 120, 135, 145, 155][ring] || 90\nconst bonusCast = ring >= 6 && 六环附赠\nif (bonusCast) resource(caster, \"bonusAction\", -1)\nconst mod = bonusCast ? -1 : 0\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"黯蚀\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2 && !save(t, \"体质\").ok) {\n    status(t, \"流血\", ring >= 5 ? 3 : 2)\n  }\n  if (ring >= 4 && !save(t, \"魅力\").ok) status(t, \"诅咒\", 3)\n}\nhint(\"虚空镖视为一次远程武器普通攻击\" + (ring >= 2 ? \"；流血上限 10 层（请手动控制）\" : \"\") + (ring >= 3 ? \"；3 环起可用攻击动作施放\" : \"\") + \"。\")\nif (bonusCast) hint(\"6 环附赠施放：消耗 1 附赠动作与每环 15 PP，伤害修正 -1。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xu-kong-hu-jia",
    "name": "虚空护甲",
    "description": "1 环 80→165 黯蚀护盾（12m）：持盾者受到一次完整攻击后，攻击者受到的所有治疗修正 -1 持续 2 回合（可叠 2 层；3 环 3 回合、4 环 4 层、6 环 -2/层；次级复原可移除）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "黯蚀",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "虚空护甲",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      },
      {
        "name": "虚空护甲·禁疗",
        "accumulate": false,
        "stack": 4,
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
        "code": "const p = [0, 80, 105, 130, 145, 155, 165][ring] || 80\nfor (const t of targets) {\n  shield(t, p, { power: true, type: \"黯蚀\" })\n  status(t, \"虚空护甲\", 10)\n}\nhint(\"虚空护甲：给予 \" + p + \" 威力黯蚀护盾；持盾者受一次完整攻击后，攻击者获得「虚空护甲·禁疗」（治疗修正 \" + (ring >= 6 ? \"-2\" : \"-1\") + \"/层，持续 \" + (ring >= 3 ? 3 : 2) + \" 回合，可叠 \" + (ring >= 4 ? 4 : 2) + \" 层；次级复原可移除）。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && target.hasStatus(\"虚空护甲\") && attacker && attacker.code !== target.code) {\n  status(attacker, \"虚空护甲·禁疗\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xu-kong-jian",
    "name": "虚空箭",
    "description": "1 环 70→140 黯蚀物理穿刺（12m 受威胁，远程武器普通攻击）：魅力豁免失败 2/3/5 层溶解；2 环另 +2 诅咒（5 环 +3，6 环诅咒/溶解各 5 层）；4 环目标同时有诅咒与溶解时攻击优势；6 环按两者总层数每 10 层暴击阈值 -1（最多 -4）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "黯蚀",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nfor (const t of targets) {\n  const total = t.status(\"诅咒\") + t.status(\"溶解\")\n  const opts = { type: \"黯蚀\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 4 && t.hasStatus(\"诅咒\") && t.hasStatus(\"溶解\")) opts.adv = 1\n  if (ring >= 6) opts.critThreshold = 20 - Math.min(4, Math.floor(total / 10))\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"魅力\").ok) {\n    if (ring >= 6) { status(t, \"溶解\", 5); status(t, \"诅咒\", 5) }\n    else {\n      status(t, \"溶解\", ring >= 3 ? 3 : 2)\n      if (ring >= 2) status(t, \"诅咒\", ring >= 5 ? 3 : 2)\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xuan-feng-wo-liu",
    "name": "旋风涡流",
    "description": "2 环 90→150 飞行特殊（12m 指定点周围 3m，3 环 4m、5 环 5m、6 环 6m）：敏捷豁免失败受伤并倒地，成功 -2；对倒地目标远程攻击由劣势转为优势（提示）；3 环可不伤友方；4 环额外力量豁免失败沿连线击退或吸引至多 3m（6 环 6m，全场统一方向），6 环倒地目标该力量豁免劣势。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "飞行",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "不伤友方",
        "label": "3 环：范围内友方不受伤害与其他效应",
        "type": "bool",
        "default": false
      },
      {
        "key": "方向",
        "label": "4 环：向外击退或朝中心吸引（全部目标统一方向）",
        "type": "string",
        "default": "击退"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nconst rad = ring >= 6 ? 6 : ring >= 5 ? 5 : ring >= 3 ? 4 : 3\nconst dir = String(方向 || \"击退\")\nfor (const t of targets) {\n  if (ring >= 3 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"飞行\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"倒地\", 1)\n    if (ring >= 4) {\n      const svStr = save(t, \"力量\", { dis: ring >= 6 ? 1 : 0 })\n      if (!svStr.ok) {\n        const dist = ring >= 6 ? 6 : 3\n        if (dir === \"吸引\") pull(t, dist)\n        else push(t, dist)\n      }\n    }\n  }\n}\nhint(\"旋风涡流：作用范围 \" + rad + \"m（请选中范围内所有目标）；对本招式攻击倒地的目标，远程攻击不获得劣势而是获得优势（请手动处理）。\" + (ring >= 4 ? \"4 环击退/吸引方向：\" + dir + \"（全部目标统一，至多 \" + (ring >= 6 ? 6 : 3) + \"m，不会越过中心点）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-ling-jian",
    "name": "岩灵箭",
    "description": "1 环 80→140 岩石物理穿刺（12m 受威胁，远程武器普通攻击）：2 环体质豁免失败 +2 层干燥；4 环额外体质豁免失败 +2 层流血；5 环沙尘暴 ≥5 层时射程 24m、无视阻挡寻路且攻击原始掷骰至少 5；6 环可选崩裂（1.5m 内除目标其他目标也受伤，修正额外 -4）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "岩石",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "崩裂",
        "label": "6 环：命中后崩裂，同时攻击 1.5m 范围内除目标外的其他目标（伤害修正额外 -4）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst sand = (Number(env.get(\"沙尘暴\")) || 0) >= 5\nconst main = targets[0]\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (t.code === caster.code) continue\n  const isMain = main && t.code === main.code\n  if (!isMain && !(ring >= 6 && 崩裂)) continue\n  const opts = { type: \"岩石\", aspect: \"穿刺\", modifier: isMain ? 0 : -4, upcastBonus: false }\n  if (ring >= 5 && sand && isMain) opts.naturalFloor = 5\n  damage(t, p, opts)\n  if (isMain) {\n    if (ring >= 2 && !save(t, \"体质\").ok) status(t, \"干燥\", 2)\n    if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"流血\", 2)\n  }\n}\nhint(\"岩灵箭：视为一次远程武器普通攻击。3 环起可用 1 个攻击动作施放。\" + (ring >= 5 && sand ? \"当前沙尘暴 ≥5 层：施法距离 24m、可无视阻挡寻路并忽视掩护、攻击原始掷骰至少 5。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-shi-kai-jia",
    "name": "岩石铠甲",
    "description": "1 环 100→200 岩石护盾（自身）：存在期间回避 +2（4 环 +4）；2 环起触及内友方也获同威力护盾（修正 -4，5 环 -2）；3 环护盾存在期间受地形/天气/场地/持续型招式伤害 -2；6 环友方范围扩大至触及 +1.5m 且属性克制伤害修正不超过 +0.5。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "岩石",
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
        "code": "const p = [0, 100, 130, 155, 175, 190, 200][ring] || 100\nshield(caster, p, { power: true, type: \"岩石\", mod: \"体质\" })\nif (ring >= 2) {\n  const fmod = ring >= 5 ? -2 : -4\n  for (const t of targets) {\n    if (t.code === caster.code || !isAlly(caster, t)) continue\n    shield(t, p, { power: true, type: \"岩石\", mod: \"体质\", modifier: fmod })\n  }\n}\nhint(\"岩石铠甲：给予自身 \" + p + \" 威力护盾（岩石，体质），存在期间回避 +\" + (ring >= 4 ? 4 : 2) + \"（请手动应用回避修正）。\" + (ring >= 2 ? \"2 环起触及内其他友方（请选中）也获得同威力护盾（修正 \" + (ring >= 5 ? -2 : -4) + \"，无其他特殊效果）\" + (ring >= 6 ? \"，6 环范围扩大至触及 +1.5m\" : \"\") + \"。\" : \"\") + (ring >= 3 ? \"3 环：护盾存在期间受到地形/天气/场地/大范围持续型招式的伤害修正 -2。\" : \"\") + (ring >= 6 ? \"6 环：护盾存在期间受到的属性克制伤害修正不会大于 +0.5。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yao-mei-da-ji",
    "name": "妖媚打击",
    "description": "1 环 100→175 妖精物理钝击（触及）：视为近战普通攻击；2 环感知豁免失败 +3 层迷离（5 环 5 层）；4 环敏捷豁免失败物防 -20；6 环魅力豁免失败特防 -20，且目标处于迷离时攻击原始掷骰不低于其迷离层数（最多计 15 层）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "妖精",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"妖精\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 6) {\n    const lay = Math.min(15, Number(t.status(\"迷离\")) || 0)\n    if (lay > 0) opts.naturalFloor = lay\n  }\n  damage(t, p, opts)\n  if (ring >= 2 && !save(t, \"感知\").ok) status(t, \"迷离\", ring >= 5 ? 5 : 3)\n  if (ring >= 4 && !save(t, \"敏捷\").ok) levelMod(t, \"物防\", -20)\n  if (ring >= 6 && !save(t, \"魅力\").ok) levelMod(t, \"特防\", -20)\n}\nhint(\"妖媚打击：视为一次近战徒手或武器普通攻击；3 环起可用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yao-mei-zu-zhou",
    "name": "妖魅诅咒",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次，6m，6 环 12m）：魅力豁免失败特防 -35（3 环 -45、6 环 -70）；豁免成功则本次使用次数不被消耗；4 环起失败者本场战斗受到的下一次攻击获得优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "妖精",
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
        "code": "const drop = ring >= 6 ? 70 : ring >= 3 ? 45 : 35\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"魅力\").ok) {\n    levelMod(t, \"特防\", -drop)\n    if (ring >= 4) hint(t.name + \"：4 环 — 本场战斗其受到的下一次攻击获得优势。\")\n  } else {\n    hint(t.name + \" 魅力豁免成功：本招式本次使用次数不会被消耗（请手动返还次数）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yi-zhang-mei-jian",
    "name": "仪仗魅剑",
    "description": "1 环 85→175 妖精物理穿刺（触及）：感知豁免失败 +2 层迷离（5 环 3 层）；2 环预备时获固有普通攻击；3 环普通攻击 -2 修正可换本招式对目标额外 +2 易伤（最多 3 层，附加后移除）；6 环成功附加迷离后获 1 攻击动作且普通攻击不耗 PP。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "妖精",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "易伤叠加",
        "label": "3 环：普通攻击 -2 修正换取的迷离易伤层数（0–3，每层本招式伤害修正 +2）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst stacks = ring >= 3 ? Math.max(0, Math.min(3, Number(易伤叠加) || 0)) : 0\nfor (const t of targets) {\n  const opts = { type: \"妖精\", aspect: \"穿刺\", upcastBonus: false }\n  if (stacks > 0) opts.modifier = 2 * stacks\n  damage(t, p, opts)\n  if (!save(t, \"感知\").ok) {\n    status(t, \"迷离\", ring >= 5 ? 3 : 2)\n    if (stacks > 0) hint(t.name + \"：已享受 \" + stacks + \" 层易伤加成（伤害修正 +\" + (2 * stacks) + \"），叠加层数请手动全部移除。\")\n    if (ring >= 4 && stacks > 0) hint(\"4 环：本场战斗你的下一次仪仗魅剑：普通攻击伤害修正 +2（每多移除 1 层则多受强化 1 次）。\")\n    if (ring >= 6) {\n      resource(caster, \"attackAction\", 1)\n      hint(\"6 环：成功附加迷离 → 立即获得 1 个攻击动作（用于仪仗魅剑：普通攻击时不消耗 PP）。\")\n    }\n  }\n}\nif (ring >= 2) hint(\"2 环起：预备本招式时自动获得相同环位的固有招式「仪仗魅剑：普通攻击」，解除预备时移除。\")\nif (ring >= 3) hint(\"3 环：使用仪仗魅剑：普通攻击时可选择伤害修正 -2，换取下一次本招式对目标视作迷离 -2 抗性（+2 易伤），最多叠加 3 次（请用「易伤叠加」参数记录）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yi-zhang-mei-jian-pu-tong-gong-ji",
    "name": "仪仗魅剑：普通攻击",
    "description": "2 环 110→175 妖精物理穿刺（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "妖精",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  damage(t, p, { type: \"妖精\", aspect: \"穿刺\", upcastBonus: false })\n}\nhint(\"仪仗魅剑：普通攻击：1 个攻击动作，视为一次近战徒手或近战武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yin-ran-zu-zhou",
    "name": "阴燃诅咒",
    "description": "1 环（火，6m，1 动作，每短休 1 次；2 环 2 次、5 环 3 次）：力量豁免失败物攻 -35（3 环 -45、6 环 -70；6 环距离 12m）；豁免成功不消耗使用次数；4 环失败者本场战斗下一次攻击具有劣势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "火",
      "psType": "特殊",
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
        "code": "const drop = ring >= 6 ? 70 : ring >= 3 ? 45 : 35\nfor (const t of targets) {\n  if (save(t, \"力量\").ok) {\n    hint(\"阴燃诅咒：\" + t.name + \" 通过力量豁免，本次使用次数不消耗。\")\n    continue\n  }\n  levelMod(t, \"物攻\", -drop)\n  if (ring >= 4) nextAttackMod(t, { dis: 1, uses: 1 })\n  hint(\"阴燃诅咒：\" + t.name + \" 物攻 -\" + drop + (ring >= 4 ? \"，且本场战斗下一次攻击具有劣势（已注入下一次攻击修正）。\" : \"。\"))\n}\nif (ring >= 6) hint(\"6 环：施法距离改为 12m。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yin-bao-chong-ji",
    "name": "音爆冲击",
    "description": "1 环 70→140（力场物理穿刺，12m 受威胁，1 动作）：视为远程武器普通攻击；体质豁免失败 2 层共振（3 环 3 层、6 环 5 层）与 2 层破防（5 环 3 层、6 环 5 层）；4 环同时有共振与破防时攻击优势；6 环按两者层数总和每 10 层暴击阈值 -1（至多 -4）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "力场",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nfor (const t of targets) {\n  const opts = { type: \"力场\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 4 && t.hasStatus(\"共振\") && t.hasStatus(\"破防\")) opts.adv = 1\n  if (ring >= 6) {\n    const sum = (Number(t.status(\"共振\")) || 0) + (Number(t.status(\"破防\")) || 0)\n    const ct = Math.min(4, Math.floor(sum / 10))\n    if (ct > 0) opts.critThreshold = 20 - ct\n  }\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"体质\").ok) {\n    if (ring >= 6) { status(t, \"共振\", 5); status(t, \"破防\", 5) }\n    else {\n      status(t, \"共振\", ring >= 3 ? 3 : 2)\n      if (ring >= 2) status(t, \"破防\", ring >= 5 ? 3 : 2)\n    }\n  }\n}\nhint(\"音爆冲击视为一次远程武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yin-bao-meng-ji",
    "name": "音爆猛击",
    "description": "1 环 100→175（力场物理钝击，触及，1 动作）：视为近战普通攻击；2 环体质豁免失败 3 层共振（5 环 5 层）；3 环可用攻击动作；4 环力量豁免失败沿连线击退至多 3m；6 环可扩大到主目标周围 1.5m 所有敌方（修正 -1，主目标全豁免劣势）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "力场",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "扩大范围",
        "label": "6 环：攻击主目标及其周围 1.5m 所有敌方（额外伤害修正 -1，主目标全豁免劣势）",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nconst wide = ring >= 6 && 扩大范围\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const isMain = i === 0\n  if (wide && !isMain) {\n    if (isAlly(caster, t)) continue\n    damage(t, p, { type: \"力场\", aspect: \"钝击\", modifier: -1, upcastBonus: false })\n    const cOpts = {}\n    if (!save(t, \"体质\", cOpts).ok) status(t, \"共振\", ring >= 5 ? 5 : 3)\n    continue\n  }\n  const opts = { type: \"力场\", aspect: \"钝击\", upcastBonus: false }\n  if (wide) opts.modifier = -1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"体质\", wide ? { dis: 1 } : {}).ok) status(t, \"共振\", ring >= 5 ? 5 : 3)\n  if (ring >= 4 && !save(t, \"力量\", wide ? { dis: 1 } : {}).ok) push(t, 3)\n}\nhint(\"音爆猛击视为一次近战徒手/武器普通攻击\" + (ring >= 3 ? \"；3 环起可用攻击动作施放\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ying-yong-zhu-fu",
    "name": "英勇祝福",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次）6m（6 环 12m）：目标物攻 +35（3 环 +45、6 环 +70）；4 环目标本场战斗下一次攻击优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "光耀",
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
        "code": "const up = ring >= 6 ? 70 : ring >= 3 ? 45 : 35\nfor (const t of targets) {\n  levelMod(t, \"物攻\", up)\n  if (ring >= 4) nextAttackMod(t, { adv: 1, uses: 1 })\n}\nhint(\"英勇祝福：目标物攻 +\" + up + \"；距离 \" + (ring >= 6 ? 12 : 6) + \"m。\" + (ring >= 4 ? \"4 环：本场战斗下一次攻击获得优势。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yong-quan",
    "name": "涌拳",
    "description": "1 环 100→175 水物理钝击（触及，视为近战徒手/武器普通攻击）：2 环体质豁免失败 2 层潮湿（5 环 3 层）；3 环可用攻击动作；4 环目标有 ≥5 层潮湿时伤害修正 +1；6 环可选自身周围 3m（或前方 1m 宽 3m 修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "水",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "六环形态",
        "label": "6 环：单体 / 自身周围 3m / 前方 1m 宽 3m（前方修正 -1）",
        "type": "string",
        "default": "单体"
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nconst form = String(六环形态 || \"单体\")\nconst mod = ring >= 6 && form === \"前方\" ? -1 : 0\nfor (const t of targets) {\n  let m = mod\n  if (ring >= 4 && t.status(\"潮湿\") >= 5) m += 1\n  const r = damage(t, p, { type: \"水\", aspect: \"钝击\", modifier: m, upcastBonus: false })\n  if (r.hit && ring >= 2) {\n    if (!save(t, \"体质\").ok) status(t, \"潮湿\", ring >= 5 ? 3 : 2)\n  }\n}\nif (ring >= 3) hint(\"涌拳：3 环起可使用 1 个攻击动作施放。\")\nif (ring >= 6) hint(\"涌拳（6 环）：形态「\" + form + \"」。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.you-ming-biao",
    "name": "幽冥镖",
    "description": "1 环 90→155 幽灵物理穿刺（6m 受威胁，远程武器普通攻击）：2 环体质豁免失败 +2 层流血（5 环 3 层，上限 10）；3 环可用攻击动作；4 环感知豁免失败 +3 层恍惚；6 环可用附赠动作施放（每环 15 PP，修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "幽灵",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"],
        "6": ["action", "attackAction", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "附赠施放",
        "label": "6 环：改用 1 个附赠动作施放（每环 15 PP，伤害修正 -1）",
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
        "code": "const p = [0, 90, 100, 120, 135, 145, 155][ring] || 90\nconst bonus = ring >= 6 && 附赠施放\nconst mod = bonus ? -1 : 0\nif (bonus) resource(caster, \"bonusAction\", -1)\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"幽灵\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n  if (ring >= 2 && !save(t, \"体质\").ok) status(t, \"流血\", ring >= 5 ? 3 : 2)\n  if (ring >= 4 && !save(t, \"感知\").ok) status(t, \"恍惚\", 3)\n}\nhint(\"幽冥镖：视为一次远程武器普通攻击；本招式流血最多叠加至 10 层。\" + (ring >= 3 ? \"3 环起可用 1 个攻击动作施放。\" : \"\") + (bonus ? \"6 环：以附赠动作施放（每环 15 PP），伤害修正 -1。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.you-ming-guang-shu",
    "name": "幽冥光束",
    "description": "2 环 90→150 幽灵特殊（自身前方 1m 宽 12m，受威胁）：敏捷豁免失败受伤 +2 层恍惚（3 环 3 层、6 环 5 层），成功修正 -2；4 环受伤者魅力豁免失败特防 -20；5 环光束附近 2m 目标感知豁免失败 +2 层恍惚（不受伤）；6 环恍惚后追加恍惚转恐慌感知豁免（DC=层数+15）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "幽灵",
      "psType": "特殊",
      "costPP": 60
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nconst daze = ring >= 6 ? 5 : ring >= 3 ? 3 : 2\nhint(\"幽冥光束：自身前方 1m 宽 12m 远范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"幽灵\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"恍惚\", daze)\n    if (ring >= 4 && !save(t, \"魅力\").ok) levelMod(t, \"特防\", -20)\n    if (ring >= 6) {\n      const total = Number(t.status(\"恍惚\")) || 0\n      if (total > 0 && !save(t, \"感知\", { dc: total + 15 }).ok) hint(t.name + \"：恍惚转恐慌感知豁免（DC \" + (total + 15) + \"）失败 → 进入恐慌（层数不足 20 时恍惚全部消失，请手动处理）。\")\n    }\n  }\n}\nif (ring >= 5) hint(\"5 环：光束附近 2m（距中心线直线距离）的目标也进行感知豁免，失败获得 2 层恍惚（不受伤害；请手动选择这些目标）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.you-ming-ju-ji",
    "name": "幽冥狙击",
    "description": "1 环 70→140 幽灵物理穿刺（12m 受威胁，远程武器普通攻击）：感知豁免失败 +2 层恍惚（5 环 3 层、暴击 8 层）；2 环可耗 6m 移动力使攻击优势；3 环可附赠动作进入狙击模式（暴击阈值 -2、射程 24m，不能移动/疾走）；4 环暴击攻击掷骰 +5；6 环狙击模式可耗 90 PP 获隐形 2 回合，且对 ≥10 层恍惚目标命中减值无效。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "幽灵",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "额外移动力",
        "label": "2 环：额外消耗 6m 移动力使本招式攻击获得优势",
        "type": "bool",
        "default": false
      },
      {
        "key": "狙击模式",
        "label": "3 环：处于狙击模式（暴击阈值 -2，射程 24m）",
        "type": "bool",
        "default": false
      },
      {
        "key": "狙击隐形",
        "label": "6 环：进入狙击模式时消耗 90 PP 给予自身隐形 2 回合",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"幽灵\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 2 && 额外移动力) {\n    opts.adv = 1\n    resource(caster, \"mov\", -6)\n  }\n  if (ring >= 3 && 狙击模式) opts.critThreshold = 18\n  if (ring >= 6 && 狙击模式 && (Number(t.status(\"恍惚\")) || 0) >= 10) opts.ignoreMissPenalty = true\n  const r = damage(t, p, opts)\n  if (r.crit && ring >= 4) hint(\"幽冥狙击：暴击 → 攻击掷骰额外 +5（请手动计入）。\")\n  if (!save(t, \"感知\").ok) {\n    let lay = ring >= 5 ? 3 : 2\n    if (ring >= 5 && r.crit) lay = 8\n    status(t, \"恍惚\", lay)\n  }\n}\nif (ring >= 3 && 狙击模式) {\n  hint(\"狙击模式：暴击阈值 -2（已设置 18），射程 24m；期间不能疾走/跳跃/主动移动，敏捷豁免劣势、受击优势；可用 1 附赠动作（不耗 PP）或 1 反应（受击前）结束。\" + (ring >= 6 ? \"6 环：狙击模式下可主动移动（消耗 +1 倍）。\" : \"\"))\n  if (ring >= 6 && 狙击隐形) status(caster, \"隐形\", 2)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.you-ying-bei-ci",
    "name": "幽影背刺",
    "description": "1 环 80→140 幽灵物理穿刺（3m，3 环 6m）：消耗等量移动力直线突进至目标身旁（不招致借机）；2 环感知豁免失败 +2 层恍惚（5 环 3 层）；4 环体质豁免失败 +3 层流血（上限 10）；6 环对有恍惚目标命中减值无效，命中后可无移动力移至目标触及内空位；≥5 层幽暗场地时射程 12m 且改为阴影传送。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "幽灵",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "幽暗场地",
        "label": "6 环：处于 ≥5 层幽暗场地（射程 12m，改为阴影传送）",
        "type": "bool",
        "default": false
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst dark = ring >= 6 && 幽暗场地\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"幽灵\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 6 && t.hasStatus(\"恍惚\")) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n  if (ring >= 2 && !save(t, \"感知\").ok) status(t, \"恍惚\", ring >= 5 ? 3 : 2)\n  if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"流血\", 3)\n}\nhint(\"幽影背刺：\" + (dark ? \"12m 内目标（阴影传送）\" : ring >= 3 ? \"6m\" : \"3m\") + \"；消耗等量移动力直线突进至目标身旁（不招致借机攻击）。流血最多叠加至 10 层。\" + (ring >= 6 ? \"6 环：命中并突进后可无移动力移至目标触及内任意未被占据空间；处于 ≥5 层幽暗场地时射程 12m 且改为通过阴影传送至目标身旁。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.you-ying-dun",
    "name": "幽影盾",
    "description": "1 环 80→165 幽灵护盾（12m，1 动作）：持有者处于躲藏/隐形/黑暗/重度遮蔽或 ≥5 层幽暗场地时敏捷豁免优势；2 环受击时可 1 反应回避 +5（每次护盾一次）；3 环可用附赠动作施放（修正 -2）；4 环该回避持续至下回合开始；5 环上述条件下受击劣势；6 环持有者可用附赠动作不耗 PP 隐形 2 回合（每次护盾一次）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "幽灵",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "bonusAction"]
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
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 80, 105, 130, 145, 155, 165][ring] || 80\nconst bonus = ring >= 3 && 附赠施放\nconst mod = bonus ? -2 : 0\nif (bonus) resource(caster, \"bonusAction\", -1)\nfor (const t of targets) {\n  shield(t, p, { power: true, type: \"幽灵\", modifier: mod })\n}\nhint(\"幽影盾：给予 \" + p + \" 威力护盾（幽灵）\" + (bonus ? \"（已用附赠动作施放，修正 -2）\" : \"\") + \"；护盾持有者处于躲藏/隐形/黑暗/重度遮蔽或 ≥5 层幽暗场地时敏捷豁免具有优势。\" + (ring >= 2 ? \"2 环：受击时可使用 1 个反应使本次攻击回避 +5（每次获得护盾仅一次\" + (ring >= 4 ? \"，4 环起持续至其下回合开始\" : \"\") + \"）。\" : \"\") + (ring >= 5 ? \"5 环：上述条件下目标受到的攻击掷骰具有劣势。\" : \"\") + (ring >= 6 ? \"6 环：持有者可用 1 附赠动作不消耗 PP 进入隐形 2 回合（攻击或施法提前解除；每次获得护盾仅一次）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yu-feng",
    "name": "驭风",
    "description": "3 环（飞行，自身，1 动作，每短休 1 次；5 环 2 次）：你与 3m（4 环 6m）内友方移动力 +2m（6 环 +6m）5 回合；可只强化一名友方使其 +4m（6 环 +8m）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "飞行",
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
        "label": "仅强化一名友方（可为自己）：移动力加成翻倍（6 环 +8m）",
        "type": "bool",
        "default": false
      },
      {
        "key": "目标名",
        "label": "仅一名目标时填写的目标名（留空则作用于列表第一个目标）",
        "type": "string",
        "default": ""
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "驭风",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 2
      },
      {
        "name": "驭风·迅捷",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 4
      },
      {
        "name": "驭风·疾风",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 6
      },
      {
        "name": "驭风·神速",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 8
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const rad = ring >= 4 ? 6 : 3\nif (仅一名目标) {\n  const st = ring >= 6 ? \"驭风·神速\" : \"驭风·迅捷\"\n  for (const t of targets) {\n    if (目标名 && t.name !== 目标名) continue\n    status(t, st, 5)\n    hint(\"驭风（单体）：\" + t.name + \" 获得「\" + st + \"」（移动力 +\" + (ring >= 6 ? \"8\" : \"4\") + \"m，5 回合）。\")\n  }\n} else {\n  const st = ring >= 6 ? \"驭风·疾风\" : \"驭风\"\n  for (const t of targets) {\n    if (t.code === caster.code || isAlly(caster, t)) {\n      status(t, st, 5)\n    }\n  }\n  hint(\"驭风：你与 \" + rad + \"m 内所有友方获得「\" + st + \"」（移动力 +\" + (ring >= 6 ? \"6\" : \"2\") + \"m，5 回合）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yuan-du-fu-shi",
    "name": "怨毒腐蚀",
    "description": "5 环 180 黯蚀特殊（12m 受威胁）：魅力豁免失败受 180 威力伤害并陷入严重溶解；豁免成功伤害修正 -2 并改为获得 10 层溶解。",
    "meta": {
      "ring": 5,
      "power": 180,
      "elemType": "黯蚀",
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
        "code": "for (const t of targets) {\n  const sv = save(t, \"魅力\")\n  damage(t, 180, { type: \"黯蚀\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(t, \"严重溶解\", 1)\n  else status(t, \"溶解\", 10)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yuan-ying-tan",
    "name": "怨影弹",
    "description": "1 环 80→140 黯蚀特殊（12m 受威胁）：2 环魅力豁免失败 3 层诅咒；3 环可选 1.5m 范围爆炸（修正 -2）；4 环额外体质豁免失败 2 层溶解；5 环主目标对本招式豁免均具劣势且诅咒 5 层、溶解 4 层；6 环可选 3m 范围爆炸（仅敌方，修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "黯蚀",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "扩大爆炸",
        "label": "3 环：扩大至目标点周围 1.5m 所有目标（伤害修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "大范围爆炸",
        "label": "6 环：扩大至目标点周围 3m 所有敌方目标（伤害修正 -1）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst big = ring >= 6 && 大范围爆炸\nconst small = !big && ring >= 3 && 扩大爆炸\nconst mod = big ? -1 : small ? -2 : 0\nconst list = targets\nfor (let i = 0; i < list.length; i++) {\n  const t = list[i]\n  const isMain = i === 0\n  if (!isMain && big && (t.code === caster.code || isAlly(caster, t))) continue\n  const svCha = save(t, \"魅力\", { dis: isMain && ring >= 5 ? 1 : 0 })\n  damage(t, p, { type: \"黯蚀\", modifier: mod, upcastBonus: false })\n  if (ring >= 2 && !svCha.ok) status(t, \"诅咒\", ring >= 5 && isMain ? 5 : 3)\n  if (ring >= 4) {\n    const svCon = save(t, \"体质\", { dis: isMain && ring >= 5 ? 1 : 0 })\n    if (!svCon.ok) status(t, \"溶解\", ring >= 5 && isMain ? 4 : 2)\n  }\n}\nif (small) hint(\"怨影弹：已按 1.5m 范围爆炸结算（所有选中目标伤害修正 -2）。\")\nif (big) hint(\"怨影弹：已按 3m 范围爆炸结算（仅敌方目标，伤害修正 -1）。\")\nif (ring >= 5) hint(\"怨影弹：主目标（列表第一位）对本招式的魅力/体质豁免具有劣势，诅咒 5 层、溶解 4 层。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zai-e-jian",
    "name": "灾厄箭",
    "description": "1 环 80→140 恶物理穿刺（12m 受威胁，远程武器普通攻击）：2 环感知豁免失败 3 层恍惚（5 环 5 层）；3 环可用攻击动作；4 环伤害前魅力豁免失败缴械（无物可缴则伤害前判定，失败伤害修正 +1；6 环缴械持续 3 回合）；6 环攻击后若目标恍惚 ≥5 层可消耗 5 层使其下一次攻击伤害修正 -1 2 回合（恐慌则免消耗）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "无物可缴",
        "label": "4 环：目标无法被缴械或无物可缴（伤害前判定，失败修正 +1）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nfor (const t of targets) {\n  let bonus = 0\n  let disarmed = false\n  if (ring >= 4) {\n    if (无物可缴) {\n      if (!save(t, \"魅力\").ok) bonus = 1\n    } else {\n      if (!save(t, \"魅力\").ok) { disarmed = true }\n    }\n  }\n  const r = damage(t, p, { type: \"恶\", aspect: \"穿刺\", modifier: bonus, upcastBonus: false })\n  if (!r.hit) continue\n  if (disarmed) hint(t.name + \"：魅力豁免失败被缴械（持续至其下回合；6 环 3 回合内捡起需再通过同 DC 魅力豁免）。\")\n  if (ring >= 2) {\n    if (!save(t, \"感知\").ok) status(t, \"恍惚\", ring >= 5 ? 5 : 3)\n  }\n  if (ring >= 6) {\n    if (t.status(\"恍惚\") >= 5 || t.hasStatus(\"恐慌\")) {\n      if (t.hasStatus(\"恐慌\")) hint(t.name + \"：处于恐慌 → 下一次攻击伤害修正 -1（2 回合）生效，不消耗恍惚。\")\n      else {\n        removeStatus(t, \"恍惚\", 5)\n        hint(t.name + \"：消耗 5 层恍惚 → 2 回合内下一次攻击伤害修正 -1（请手动记录）。\")\n      }\n    }\n  }\n}\nif (ring >= 3) hint(\"灾厄箭：3 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zai-e-she-xian",
    "name": "灾厄射线",
    "description": "1 环 80→140 恶特殊（12m 受威胁）：2 环感知豁免失败 3 层恍惚（4 环 5 层）；3 环命中后魅力失败获得 +1 恍惚/恐慌易伤 3 回合（5 环对 ≥5 层恍惚目标该魅力豁免劣势）；6 环改为 +1 所有常规负面状态易伤 3 回合，且攻击拥有该易伤的目标具有优势。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "恶",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "灾厄·易伤",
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
        "name": "灾厄·全易伤",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nfor (const t of targets) {\n  const opts = { type: \"恶\", upcastBonus: false }\n  if (ring >= 6 && (t.hasStatus(\"灾厄·全易伤\") || t.hasStatus(\"灾厄·易伤\"))) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"感知\").ok) status(t, \"恍惚\", ring >= 4 ? 5 : 3)\n  }\n  if (ring >= 3) {\n    const dis = ring >= 5 && t.status(\"恍惚\") >= 5 ? 1 : 0\n    if (!save(t, \"魅力\", { dis: dis }).ok) {\n      if (ring >= 6) status(t, \"灾厄·全易伤\", 3)\n      else status(t, \"灾厄·易伤\", 3)\n    }\n  }\n}\nif (ring >= 6) hint(\"灾厄射线（6 环）：命中后目标获得所有常规负面累积/持续状态易伤 +1（3 回合，用「灾厄·全易伤」标记），攻击具有该状态的目标时优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhen-qi-bao",
    "name": "真气爆",
    "description": "2 环 95→150 力场特殊（前方 1m 宽 12m 远）：敏捷豁免失败受伤并 2 层破防（4 环 3 层），成功 -2 且无破防；3 环按目标破防层数每层 +0.1 修正；5 环额外体质豁免失败 +2 破防；6 环额外体质失败改为先令破防结算一次伤害（不扣层数）再 +2 破防。",
    "meta": {
      "ring": 2,
      "power": 95,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 60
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
        "code": "const p = [0, 0, 95, 115, 120, 140, 150][ring] || 95\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  let mod = sv.ok ? -2 : 0\n  if (ring >= 3) mod += Math.round(t.status(\"破防\") * 0.1 * 10) / 10\n  damage(t, p, { type: \"力场\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"破防\", ring >= 4 ? 3 : 2)\n    if (ring >= 5) {\n      if (!save(t, \"体质\").ok) {\n        if (ring >= 6) {\n          if (t.status(\"破防\") > 0) tickStatus(t, \"破防\")\n          status(t, \"破防\", 2)\n        } else status(t, \"破防\", 2)\n      }\n    }\n  }\n}\nhint(\"真气爆：前方 1m 宽 12m 远所有目标（请选中）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhen-qi-meng-ji",
    "name": "真气猛击",
    "description": "1 环 100→175 格斗物理钝击（触及，近战徒手/武器普通攻击）：2 环智力豁免失败 3 层看破（5 环 5 层）；3 环可用攻击动作；4 环力量豁免失败击退 3m；6 环额外体质豁免失败物防 -20 且 2 回合体质豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"格斗\", aspect: \"钝击\", upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"智力\").ok) status(t, \"看破\", ring >= 5 ? 5 : 3)\n  }\n  if (ring >= 4) {\n    if (!save(t, \"力量\").ok) push(t, 3)\n  }\n  if (ring >= 6) {\n    if (!save(t, \"体质\").ok) {\n      levelMod(t, \"物防\", -20)\n      hint(t.name + \"：2 回合内体质豁免具有劣势（请手动记录）。\")\n    }\n  }\n}\nif (ring >= 3) hint(\"真气猛击：3 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhen-du-mo-bi",
    "name": "鸩毒魔匕",
    "description": "1 环 85→175（毒物理挥砍，触及，1 动作）：体质豁免失败 2 层中毒；2 环预备时自动获得「鸩毒魔匕：普通攻击」；3 环命中带中毒（剧毒记 20）目标记录其层数（至下回合结束，普通攻击命中者体质失败获其一半）；4 环再体质失败 2 层腐蚀；5 环同记录腐蚀（与 3 环仅一个生效，6 环可同时）。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "毒",
      "psType": "物理",
      "costPP": 30
    },
    "params": [],
    "vars": [
      {
        "key": "记录中毒",
        "label": "记录的半层中毒数（普通攻击命中胆怯者体质失败时施加）",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      },
      {
        "key": "记录腐蚀",
        "label": "记录的半层腐蚀数",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const prePoison = Number(t.status(\"中毒\")) || 0\n  const preCorr = Number(t.status(\"腐蚀\")) || 0\n  const r = damage(t, p, { type: \"毒\", aspect: \"挥砍\", upcastBonus: false })\n  if (!r.hit) continue\n  if (!save(t, \"体质\").ok) status(t, \"中毒\", 2)\n  if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"腐蚀\", 2)\n  if (ring >= 3 && prePoison > 0) {\n    vars.记录中毒 = Math.floor(Math.min(20, prePoison) / 2)\n    hint(\"鸩毒魔匕 3 环：记录 \" + t.name + \" 中毒层数 \" + prePoison + \" → 至你下回合结束，被「鸩毒魔匕：普通攻击」攻击的目标体质豁免失败获 \" + vars.记录中毒 + \" 层中毒。\")\n  }\n  if (ring >= 5 && preCorr > 0) {\n    vars.记录腐蚀 = Math.floor(Math.min(20, preCorr) / 2)\n    hint(\"鸩毒魔匕 5 环：记录 \" + t.name + \" 腐蚀层数 \" + preCorr + \" → 至你下回合结束，被「鸩毒魔匕：普通攻击」攻击的目标体质豁免失败获 \" + vars.记录腐蚀 + \" 层腐蚀\" + (ring >= 6 ? \"（6 环可与中毒记录同时生效）。\" : \"（与 3 环记录只能同时起效一个）。\"))\n  }\n}\nif (ring >= 2) hint(\"2 环：预备本招式时自动获得相同环位固有招式「鸩毒魔匕：普通攻击」，解除预备自动移除。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhen-du-mo-bi-pu-tong-gong-ji",
    "name": "鸩毒魔匕：普通攻击",
    "description": "2 环 110→175（毒物理挥砍，触及，1 攻击动作）：视为近战徒手/近战武器普通攻击。",
    "meta": {
      "ring": 2,
      "power": 110,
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) damage(t, p, { type: \"毒\", aspect: \"挥砍\", upcastBonus: false })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhen-dang-chong-feng",
    "name": "震荡冲锋",
    "description": "4 环 145→165（力场物理钝击，6m，1 动作）：消耗等量移动力冲锋撞到首个目标（不招致借机），体质豁免失败 3 层破防，命中则自身受同威力无属性物理钝击反伤（修正 -4）；5 环可继续冲锋撞击更多目标（敏捷豁免失败修正 -2，反伤 -6）；6 环可无限跳跃、同一目标间隔 3m 可多次攻击。",
    "meta": {
      "ring": 4,
      "power": 145,
      "elemType": "力场",
      "psType": "物理",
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
        "code": "const p = ring >= 6 ? 165 : ring >= 5 ? 155 : 145\nhint(\"震荡冲锋：消耗等量移动力沿任意轨迹冲锋至多 6m（不招致借机）；列表第 1 个为主目标，第 2 个起为 5 环继续冲锋的后续目标。\")\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (i === 0) {\n    const r = damage(t, p, { type: \"力场\", aspect: \"钝击\", ignoreMissPenalty: true, upcastBonus: false })\n    if (r.hit) {\n      if (!save(t, \"体质\").ok) status(t, \"破防\", 3)\n      damage(caster, p, { type: \"无属性\", aspect: \"钝击\", modifier: -4, noAttackRoll: true, upcastBonus: false })\n    }\n  } else if (ring >= 5) {\n    const sv = save(t, \"敏捷\")\n    const r = damage(t, p, { type: \"力场\", aspect: \"钝击\", modifier: sv.ok ? 0 : -2, ignoreMissPenalty: true, upcastBonus: false })\n    if (sv.ok) hint(\"震荡冲锋：\" + t.name + \" 通过敏捷豁免，不受后续撞击伤害。\")\n    if (r.hit) damage(caster, p, { type: \"无属性\", aspect: \"钝击\", modifier: -6, noAttackRoll: true, upcastBonus: false })\n  }\n}\nif (ring >= 6) hint(\"6 环：冲锋期间可无附赠跳跃且长度/高度不限（仍不得超出 6m 施法范围）；可间隔 3m 多次攻击同一目标。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhen-dang-jian",
    "name": "震荡箭",
    "description": "1 环 80→140（力场物理穿刺，12m 受威胁，1 动作）：视为远程武器普通攻击；2 环体质豁免失败 2 层共振（6 环 5 层）；3 环可用攻击动作；4/5/6 环命中后可选特殊效果：沉默领域 3m 1 回合（4 环）/ 震荡波击退 3m + 主目标倒地（5 环）/ 3m 爆炸（修正 -2，6 环）；6 环以动作施放则 +1 修正且可附多效果、目标豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "力场",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "箭矢特效",
        "label": "4/5/6 环命中后特殊效果：无 / 沉默领域 / 震荡波 / 爆炸",
        "type": "string",
        "default": "无"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nlet mainHit = false\nif (targets.length > 0) {\n  const main = targets[0]\n  const r = damage(main, p, { type: \"力场\", aspect: \"穿刺\", upcastBonus: false })\n  mainHit = r.hit\n  if (r.hit && ring >= 2 && !save(main, \"体质\").ok) status(main, \"共振\", ring >= 6 ? 5 : 2)\n}\nconst main = targets.length > 0 ? targets[0] : null\nif (mainHit && main && ring >= 4) {\n  if (箭矢特效 === \"沉默领域\") {\n    const centerPt = { x: main.x, y: main.y }\n    zone.create({ name: \"沉默领域\", radius: 3, center: centerPt, rounds: 1, maxPerOwner: 1 })\n    hint(\"震荡箭 4 环：命中点 3m 沉默领域 1 回合（需 V 成分的招式/法术无法施放，声音无法传播）。\")\n  } else if (箭矢特效 === \"震荡波\" && ring >= 5) {\n    for (const c of allCreatures()) {\n      if (c.code === caster.code || c.code === main.code) continue\n      if (isEnemy(caster, c) && distance(main, c) <= 3) {\n        if (!save(c, \"力量\").ok) push(c, 3)\n      }\n    }\n    if (!save(main, \"力量\", { dis: 1 }).ok) status(main, \"倒地\", 1)\n    hint(\"震荡箭 5 环：主目标周围 3m 其他敌方力量豁免失败被击退至多 3m；主目标力量豁免劣势失败倒地。\")\n  } else if (箭矢特效 === \"爆炸\" && ring >= 6) {\n    for (let i = 1; i < targets.length; i++) {\n      damage(targets[i], p, { type: \"力场\", aspect: \"穿刺\", modifier: -2, upcastBonus: false })\n    }\n    hint(\"震荡箭 6 环：爆炸 3m 范围内所有目标（列表第 2 个起，伤害修正 -2）。\")\n  }\n}\nhint(\"震荡箭视为一次远程武器普通攻击\" + (ring >= 3 ? \"；3 环起可用攻击动作施放\" : \"\") + \"；6 环若以动作施放则伤害修正 +1 且可同时附带多个特效（目标豁免劣势）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zheng-fu-yu-yan",
    "name": "征服预言",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次，6m，6 环 12m）：使目标特攻 +35（3 环 +45、6 环 +70）；4 环起目标本场战斗下一次攻击获得优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "黯蚀",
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
        "code": "const buff = ring >= 6 ? 70 : ring >= 3 ? 45 : 35\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  levelMod(t, \"特攻\", buff)\n  if (ring >= 4) hint(t.name + \"：4 环 — 本场战斗其下一次攻击获得优势。\")\n}\nhint(\"征服预言：使目标特攻 +\" + buff + \"（每短休次数随环位 1/2/3；6 环施法距离 12m）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-liang-she-ji",
    "name": "质量射击",
    "description": "1 环 80→140（一般物理，12m 受威胁，1 动作）：视为远程武器普通攻击；2 环可选钝击/穿刺/挥砍并智力豁免失败 3 层看破（5 环 5 层）；3 环无视钝击/挥砍/穿刺抗性；4 环起可用攻击动作；6 环体质失败（非昏迷）昏迷 1 回合，攻击看破目标命中减值无效。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "形态",
        "label": "2 环起：物质形态 钝击 / 穿刺 / 挥砍",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst asp = ring >= 2 && (形态 === \"穿刺\" || 形态 === \"挥砍\") ? 形态 : \"钝击\"\nfor (const t of targets) {\n  const opts = { type: \"一般\", aspect: asp, upcastBonus: false }\n  if (ring >= 6 && t.hasStatus(\"看破\")) opts.ignoreMissPenalty = true\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2 && !save(t, \"智力\").ok) status(t, \"看破\", ring >= 5 ? 5 : 3)\n  if (ring >= 6 && !t.hasStatus(\"昏迷\") && !save(t, \"体质\").ok) status(t, \"昏迷\", 1)\n}\nif (ring >= 3) hint(\"3 环：本招式攻击无视目标的钝击/挥砍/穿刺抗性（请手动核对）。\")\nhint(\"质量射击视为一次远程武器普通攻击\" + (ring >= 4 ? \"；4 环起可用攻击动作施放\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-liang-xiao-ying",
    "name": "质量效应",
    "description": "2 环 90→150（一般特殊，12m 受威胁，1 动作）：2m（3 环起 3m）范围敏捷豁免失败受伤并 2 层看破（5 环 3 层、6 环 5 层），成功修正 -2；4 环失败倒地且对倒地目标改为优势；6 环获得看破后立即智力豁免（DC=层数+15）转超会心。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "一般",
      "psType": "特殊",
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nconst rad = ring >= 3 ? 3 : 2\nhint(\"质量效应：目标点 \" + rad + \"m 内所有目标（请将范围内目标加入列表）。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"一般\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    const layers = ring >= 6 ? 5 : ring >= 5 ? 3 : 2\n    status(t, \"看破\", layers)\n    if (ring >= 4) status(t, \"倒地\", 1)\n    if (ring >= 6) {\n      if (!save(t, \"智力\", { dc: layers + 15 }).ok) {\n        status(t, \"超会心\", 1)\n        removeStatus(t, \"看破\", 5)\n        hint(\"质量效应 6 环：\" + t.name + \" 智力豁免失败 → 看破转为超会心，看破层数清空。\")\n      }\n    }\n  }\n}\nif (ring >= 4) hint(\"4 环：本招式远程攻击倒地目标时不会劣势而是优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhong-yan-da-ji",
    "name": "终焉打击",
    "description": "1 环 100→175 黯蚀物理钝击（触及，近战徒手/武器普通攻击）：2/5 环魅力豁免失败 3/5 层诅咒；3 环可用攻击动作；4 环体质豁免失败目盲 1 回合；6 环目标豁免劣势，有效伤害 50% 回复自身 HP。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "黯蚀",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"黯蚀\", aspect: \"钝击\", upcastBonus: false })\n  if (r.damage > 0 && ring >= 6) heal(caster, r.damage * 0.5, {})\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"魅力\", { dis: ring >= 6 ? 1 : 0 }).ok) status(t, \"诅咒\", ring >= 5 ? 5 : 3)\n  }\n  if (ring >= 4) {\n    if (!save(t, \"体质\", { dis: ring >= 6 ? 1 : 0 }).ok) status(t, \"目盲\", 1)\n  }\n}\nif (ring >= 3) hint(\"终焉打击：3 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhong-yan-zhi-quan",
    "name": "终焉之拳",
    "description": "1 环 85→175 黯蚀物理钝击（触及，徒手近战普通攻击）：魅力豁免失败 2/3/5 层溶解；3 环暴击阈值 -1；4 环目标每 5 层溶解攻击原始掷骰 +1（6 环每 3 层，至多 +20）。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "黯蚀",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const disLay = t.status(\"溶解\")\n  const opts = { type: \"黯蚀\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 3) opts.critThreshold = 19\n  if (ring >= 4 && disLay > 0) opts.naturalBonus = Math.min(20, Math.floor(disLay / (ring >= 6 ? 3 : 5)))\n  const r = damage(t, p, opts)\n  if (r.hit) {\n    if (!save(t, \"魅力\").ok) status(t, \"溶解\", ring >= 5 ? 5 : ring >= 2 ? 3 : 2)\n  }\n}"
      }
    ]
  }
]
