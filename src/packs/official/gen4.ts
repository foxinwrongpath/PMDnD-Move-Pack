/**
 * PMDnD 官方招式包 · 第四世代（102 式）
 * 由 v2.0.0 batch-00~45 及原分类文件按《招式手册》章节归档整理。
 */
import type { MoveProgram } from '../../ir'

export const GEN4_MOVES: MoveProgram[] = [
  {
    "schema": 2,
    "id": "official.an-hei-dong",
    "name": "暗黑洞",
    "description": "2 环 专注至多 1 分钟：自身附近 2m（5 环 3m）区域黑暗重度遮蔽；范围内目标感知豁免失败睡眠至结束或离开（每回合开始可再豁免醒来）；3 环睡眠时 +2 层恍惚；4 环受伤/协助/推撞醒来豁免成功则继续睡（优势）；6 环可跟随移动且离开范围延迟到下一回合解除。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "恶",
      "costPP": 60
    },
    "params": [
      {
        "key": "跟随移动",
        "label": "6 环：暗黑洞跟随你移动（移动力消耗 +1 倍）",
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
        "code": "const rad = ring >= 5 ? 3 : 2\nconst centerPt = { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }\nzone.create({ name: \"暗黑洞\", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })\nconcentrate(caster)\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (!save(t, \"感知\").ok) {\n    status(t, \"睡眠\", 10)\n    if (ring >= 3) status(t, \"恍惚\", 2)\n  }\n}\nhint(\"暗黑洞：半径 \" + rad + \"m 黑暗重度遮蔽区域（不跟随，请按地图确认范围）；专注期间不能对区域外使用攻击/招式/法术；离开区域专注立刻终止。睡眠目标每回合开始可感知豁免醒来；非睡眠目标每回合首次进入或开始回合也需豁免。\" + (ring >= 4 ? \"4 环：睡眠目标受伤/协助/推撞时的醒来豁免具有优势，失败则不会醒来。\" : \"\") + (ring >= 6 ? \"6 环：目标离开范围后睡眠延迟至其下一回合开始解除。\" : \"\"))\nif (ring >= 6 && 跟随移动) hint(\"暗黑洞（6 环）：选择跟随你移动，期间移动力消耗 +1 倍；路径进入区域的目标受到一次进入效应。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"暗黑洞\")) {\n  const sv = save(target, \"感知\")\n  if (!sv.ok) {\n    if (!target.hasStatus(\"睡眠\")) status(target, \"睡眠\", 10)\n    if (ring >= 3 && target.hasStatus(\"睡眠\")) status(target, \"恍惚\", 2)\n  } else if (target.hasStatus(\"睡眠\")) {\n    removeStatus(target, \"睡眠\")\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  zone.remove(\"暗黑洞\", { caster: caster.code })\n  hint(\"暗黑洞专注结束：区域消散，睡眠目标自然醒来。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.an-xi-yao-hai",
    "name": "暗袭要害",
    "description": "1 环 75→130 恶物理挥砍（触及，攻击优势）：2 环起预备获得同环位「暗袭要害：普通攻击」；3 环感知豁免失败 3 层恍惚（5 环 5 层）；4 环普通攻击对被附恍惚目标每 5 层 +1 优势（至多 +2）；6 环可消耗目标恍惚（每 4 层暴击阈值 -1，可把恐慌当 20 层）。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "消耗恍惚",
        "label": "6 环：攻击前消耗目标恍惚/恐慌层数（每 4 层暴击阈值 -1）",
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
        "code": "const p = [0, 75, 85, 100, 110, 120, 130][ring] || 75\nconst consume = ring >= 6 ? Math.max(0, Math.floor(Number(消耗恍惚) || 0)) : 0\nfor (const t of targets) {\n  const preLay = t.status(\"恍惚\") + t.status(\"恐慌\") * 20\n  let critRed = 0\n  if (consume > 0) {\n    const usable = Math.min(consume, preLay)\n    critRed = Math.min(6, Math.floor(usable / 4))\n    if (t.status(\"恐慌\") > 0 && consume >= 20) removeStatus(t, \"恐慌\", 1)\n    else removeStatus(t, \"恍惚\", Math.min(t.status(\"恍惚\"), usable))\n  }\n  const opts = { type: \"恶\", aspect: \"挥砍\", adv: 1 + (ring >= 4 && preLay >= 5 ? 1 : 0), upcastBonus: false }\n  if (critRed > 0) opts.critThreshold = 20 - critRed\n  const r = damage(t, p, opts)\n  if (r.damage > 0 && ring >= 3) {\n    if (!save(t, \"感知\").ok) status(t, \"恍惚\", ring >= 5 ? 5 : 3)\n  }\n}\nif (ring >= 2) hint(\"暗袭要害：预备时自动获得同环位「暗袭要害：普通攻击」（解除预备时移除；请手动管理）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.an-xi-yao-hai-pu-tong-gong-ji",
    "name": "暗袭要害：普通攻击",
    "description": "2 环 110→175 恶物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "恶",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) damage(t, p, { type: \"恶\", aspect: \"挥砍\", upcastBonus: false })\nhint(\"暗袭要害：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.an-ying-qian-xi",
    "name": "暗影潜袭",
    "description": "3 环（每环 15 PP，仪式；6 环可反应）：1 动作进入反转世界至多 10 回合，视作特殊隐形（识破隐形/真实视觉/同在反转世界可发现），无法影响原世界；获得同环位「暗影潜袭：暗影突袭」；经过生物 1.5m 内其感知对抗你的敏捷（DM 暗骰）成功则发现你；可无消耗返回原世界。4 环移动力消耗 0.5 倍；5 环察觉对抗劣势；6 环可反应打借机或长休 1 次反应规避攻击。",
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
        "key": "反应施放",
        "label": "6 环：即将受击时以 1 反应进入反转世界规避（每长休 1 次）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "暗影潜袭·反转",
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
        "code": "status(caster, \"暗影潜袭·反转\", 10)\nconcentrate(caster)\nremind(\"暗影潜袭·反转世界\", \"处于反转世界至多 10 回合：特殊隐形，无法影响原世界，自动获得同环位「暗影潜袭：暗影突袭」；可无消耗返回原世界。\", { turns: 10, unit: \"round\" })\nhint(\"暗影潜袭：进入反转世界（每环 15 PP；3 环 45 PP）；经过生物 1.5m 内其感知对抗你的敏捷（DM 暗骰），成功则被发现至你下回合或离开 1.5m。\" + (ring >= 4 ? \"4 环：移动力消耗 0.5 倍。\" : \"\") + (ring >= 5 ? \"5 环：对方察觉对抗劣势。\" : \"\") + (ring >= 6 ? \"6 环：可反应对离开触及范围的敌人发动暗影突袭（修正 -1，视为借机）；每长休 1 次可反应规避即将到来的攻击。\" : \"\") + \"仪式可带领队伍进入反转世界（无 10 回合限制）。\")\nif (反应施放) {\n  if (ring >= 6) resource(caster, \"reaction\", -1)\n  hint(\"暗影潜袭（6 环反应）：已按 1 个反应进入反转世界规避本次攻击。\")\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  removeStatus(caster, \"暗影潜袭·反转\")\n  hint(\"暗影潜袭结束：回到原世界，移除反转状态。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.an-ying-qian-xi-an-ying-tu-xi",
    "name": "暗影潜袭：暗影突袭",
    "description": "3 环 155→200 幽灵物理钝击（触及，每环 15 PP）：从反转世界返回原世界突袭，命中减值无效；未被发现时通常享有隐形优势（参数默认）。",
    "meta": {
      "ring": 3,
      "power": 155,
      "elemType": "幽灵",
      "psType": "物理",
      "costPP": 45
    },
    "params": [
      {
        "key": "未被发现",
        "label": "攻击时未被目标发现（获得隐形优势）",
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
        "code": "const p = [0, 0, 0, 155, 175, 190, 200][ring] || 155\nfor (const t of targets) {\n  const opts = { type: \"幽灵\", aspect: \"钝击\", ignoreMissPenalty: true, upcastBonus: false }\n  if (未被发现) opts.adv = 1\n  damage(t, p, opts)\n}\nhint(\"暗影潜袭：暗影突袭：消耗每环 15 PP 回到原世界并突袭（命中减值无效）；若原世界位置被占据则移至最近未占据空间；攻击后离开反转世界（请手动移除反转状态）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.an-ying-zhua",
    "name": "暗影爪",
    "description": "1 环 75→130 幽灵物理挥砍（触及，攻击优势）：3 环可附赠动作专注进入「暗影狂热」（本招式及普通攻击命中掷骰可叠加 +2/+1，上限 +10；暴击阈值 -1；未连续使用则下回合开始结束）；4 环感知豁免失败 4 层恍惚；5/6 环强化连段与暴击、移动力等；2 环起可预备获得同环位「暗影爪：普通攻击」。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "幽灵",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "进入暗影狂热",
        "label": "3 环：消耗 1 附赠动作并专注进入「暗影狂热」",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "暗影狂热",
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
        "code": "const p = [0, 75, 85, 100, 110, 120, 130][ring] || 75\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"幽灵\", aspect: \"挥砍\", adv: 1, upcastBonus: false })\n  if (ring >= 4 && r.damage > 0 && !save(t, \"感知\").ok) status(t, \"恍惚\", 4)\n}\nif (ring >= 3 && 进入暗影狂热) {\n  resource(caster, \"bonusAction\", -1)\n  concentrate(caster)\n  status(caster, \"暗影狂热\", 10)\n  hint(\"暗影爪：进入「暗影狂热」——本招式命中掷骰可叠加 +2、暗影爪：普通攻击 +1（合计至多 +10），暴击阈值 -1；连续使用维持，未使用则下回合开始结束。5/6 环的额外效果请手动记录。\")\n}\nif (ring >= 2) hint(\"暗影爪：预备 2 环及以上时自动获得同环位固有招式「暗影爪：普通攻击」，解除预备时移除（请手动管理）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  removeStatus(caster, \"暗影狂热\")\n  hint(\"暗影狂热结束。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.an-ying-zhua-pu-tong-gong-ji",
    "name": "暗影爪：普通攻击",
    "description": "2 环 110→175 幽灵物理挥砍（触及），1 攻击动作，视为近战徒手/武器普通攻击。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "幽灵",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) damage(t, p, { type: \"幽灵\", aspect: \"挥砍\", upcastBonus: false })\nhint(\"暗影爪：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bi-chui",
    "name": "臂锤",
    "description": "3 环 180→230 格斗物理钝击（触及）：使用后自身移动力 -2m 持续 5 回合（4 环 3 回合，6 环 -1m 3 回合，可叠加并刷新）；5 环敏捷豁免失败可选击退 6m / 倒地 / 再体质失败昏迷 1 回合。",
    "meta": {
      "ring": 3,
      "power": 180,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "五环效果",
        "label": "5 环：敏捷豁免失败后选择「击退」/「倒地」/「昏迷」",
        "type": "string",
        "default": "击退"
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "臂锤·沉重2",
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
        "name": "臂锤·沉重1",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -1
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 180, 200, 220, 230][ring] || 180\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"格斗\", aspect: \"钝击\", upcastBonus: false })\n  if (r.hit && ring >= 5) {\n    if (!save(t, \"敏捷\").ok) {\n      const eff = String(五环效果 || \"击退\")\n      if (eff === \"倒地\") status(t, \"倒地\", 1)\n      else if (eff === \"昏迷\") { if (!t.hasStatus(\"昏迷\") && !save(t, \"体质\").ok) status(t, \"昏迷\", 1) }\n      else push(t, 6)\n    }\n  }\n}\nconst stName = ring >= 6 ? \"臂锤·沉重1\" : \"臂锤·沉重2\"\nstatus(caster, stName, ring >= 6 ? 3 : ring >= 4 ? 3 : 5)\nhint(\"臂锤：自身移动力下降（\" + stName + \"，可叠加并刷新持续时间）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-dong-ya",
    "name": "冰冻牙",
    "description": "1 环 85→175 冰物理穿刺（触及）：感知豁免失败 +2 层畏缩（6 环 4 层），对畏缩目标 +0.5；2 环体质豁免失败 +2 层流血（6 环 4 层，上限 10）；3 环 3m 且可飞扑（不耗移动力，5 环不招致借机）；4 环可用攻击动作；6 环畏惧+流血合计 ≥10 时飞扑 6m 且攻击优势。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "冰",
      "psType": "物理",
      "costPP": 30,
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst layers = ring >= 6 ? 4 : 2\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"冰\", aspect: \"穿刺\", modifier: t.hasStatus(\"畏缩\") ? 0.5 : 0, upcastBonus: false }\n  if (ring >= 6) {\n    const total = (Number(t.status(\"畏缩\")) || 0) + (Number(t.status(\"流血\")) || 0)\n    if (total >= 10) opts.adv = 1\n  }\n  damage(t, p, opts)\n  if (!save(t, \"感知\").ok) status(t, \"畏缩\", layers)\n  if (ring >= 2 && !save(t, \"体质\").ok) status(t, \"流血\", layers)\n}\nhint(\"冰冻牙：\" + (ring >= 3 ? \"施法距离 3m，目标不在触及内时不耗移动力飞扑至其身边\" + (ring >= 5 ? \"（不招致借机攻击）\" : \"（会招致借机攻击）\") + \"；\" : \"\") + (ring >= 6 ? \"6 环目标畏缩+流血合计 ≥10 层时飞扑距离延长至 6m 且本招式攻击具有优势；\" : \"\") + (ring >= 4 ? \"4 环起可用攻击动作施放。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-li",
    "name": "冰砾",
    "description": "0 环戏法（1 动作，12m 受威胁）：35 威力冰物理挥砍；体质豁免失败 +1 层寒冷。",
    "meta": {
      "ring": 0,
      "power": 35,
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
        "code": "for (const t of targets) {\n  damage(t, 35, { type: \"冰\", aspect: \"挥砍\", upcastBonus: false })\n  if (!save(t, \"体质\").ok) status(t, \"寒冷\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bo-dao-dan",
    "name": "波导弹",
    "description": "1 环 70→140 格斗特殊钝击（12m 受威胁，原始掷骰至少 5）：2 环起可专注至多 1 分钟蓄力，每回合可用动作 +0.5（5 环 +0.7）、附赠动作 +0.2（+0.3）叠加修正（上限 +2，6 环 +4），每保持 1 回合原始掷骰保底 +2；蓄力后附赠动作发射；3 环可选性相、触及内不受受威胁；4 环无视阻挡与掩护；5 环修正 ≥1 时命中减值无效；6 环 +2 优势、+3 爆开 3m。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "格斗",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "蓄力",
        "label": "2 环：不立即发射，改为专注蓄力（消耗 PP）",
        "type": "bool",
        "default": false
      },
      {
        "key": "蓄力回合数",
        "label": "已保持专注的回合数（原始掷骰保底 +2/回合）",
        "type": "number",
        "default": 0
      },
      {
        "key": "蓄力修正",
        "label": "蓄力累计的伤害修正（2 环上限 +2，6 环 +4）",
        "type": "number",
        "default": 0
      },
      {
        "key": "性相",
        "label": "3 环：选择攻击性相（无性相/钝击/挥砍/穿刺）",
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
        "code": "const p = [0, 70, 105, 110, 120, 130, 140][ring] || 70\nif (ring >= 2 && 蓄力) {\n  concentrate(caster)\n  hint(\"波导弹：进入蓄力（已支付 PP）；每回合可用动作 +\" + (ring >= 5 ? \"0.7\" : \"0.5\") + \" 或附赠动作 +\" + (ring >= 5 ? \"0.3\" : \"0.2\") + \" 提高伤害修正（上限 +\" + (ring >= 6 ? \"4\" : \"2\") + \"）；蓄力后可附赠动作发射并结束专注；每保持 1 回合原始掷骰保底 +2。\")\n} else {\n  const rounds = ring >= 2 ? Math.max(0, Math.floor(Number(蓄力回合数) || 0)) : 0\n  const cap = ring >= 6 ? 4 : 2\n  const bonus = Math.min(cap, Math.max(0, Number(蓄力修正) || 0))\n  const aspect = ring >= 3 ? String(性相 || \"钝击\") : \"钝击\"\n  const floorV = 5 + rounds * 2\n  const aoe = ring >= 6 && bonus >= 2\n  for (let i = 0; i < targets.length; i++) {\n    const t = targets[i]\n    const opts = { type: \"格斗\", aspect: aspect, noAttackRoll: false, naturalFloor: floorV, modifier: bonus, upcastBonus: false }\n    if (aoe) opts.adv = 1\n    if (ring >= 5 && bonus >= 1) opts.ignoreMissPenalty = true\n    if (aoe && i > 0) opts.modifier = bonus\n    damage(t, p, opts)\n  }\n}\nif (ring >= 4) hint(\"波导弹：4 环起自动寻找路径，无视阻挡与目标掩护（请手动确认可命中路径）。\")\nif (ring >= 6) hint(\"波导弹（6 环）：蓄力修正达到 +2 时攻击具有优势；达到 +3 时命中后对主目标周围 3m 所有目标造成相同效应（请选中范围目标）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chong-dian-guang-shu",
    "name": "充电光束",
    "description": "1 环 50→100 电特殊（12m 受威胁）：发射后进行 DC 12+环位 施法属性技术检定，成功获得可叠加特攻 +15（3 环 +20），上限 +35（3 环 +50）；5 环检定掷骰 ≥20 时额外视为不耗动作与 PP 使用一次 1 环「充电」（仅持续 2 回合）。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "检定结果",
        "label": "发射后施法属性技术检定（DC 12+环位）：「未检定」/「成功」/「失败」",
        "type": "string",
        "default": "未检定"
      },
      {
        "key": "检定掷骰",
        "label": "5 环：技术检定最终掷骰值（≥20 时额外获得瞬发充电）",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [
      {
        "key": "充电特攻",
        "label": "充电光束累计获得的特攻修正",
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
        "name": "充电·瞬发",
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
        "code": "const p = ring >= 5 ? 100 : ring >= 3 ? 85 : 50\nconst gain = ring >= 3 ? 20 : 15\nconst cap = ring >= 3 ? 50 : 35\nfor (const t of targets) {\n  damage(t, p, { type: \"电\", upcastBonus: false })\n}\nif (String(检定结果) === \"成功\") {\n  const cur = Number(vars.充电特攻) || 0\n  const add = Math.max(0, Math.min(gain, cap - cur))\n  if (add > 0) {\n    vars.充电特攻 = cur + add\n    levelMod(caster, \"特攻\", add)\n  }\n  hint(\"充电光束：技术检定成功（DC \" + (12 + ring) + \"）→ 特攻 +\" + add + \"（累计 \" + (cur + add) + \" / 上限 \" + cap + \"）。\")\n  if (ring >= 5 && (Number(检定掷骰) || 0) >= 20) {\n    status(caster, \"充电·瞬发\", 2)\n    hint(\"5 环：属性检定最终掷骰 ≥ 20 → 额外视为不消耗动作与 PP 对自身使用一次 1 环「充电」（不需专注，仅持续 2 回合，强化一次电属性招式后提前结束）。\")\n  }\n} else if (String(检定结果) === \"失败\") {\n  hint(\"充电光束：技术检定失败（DC \" + (12 + ring) + \"）→ 未获得特攻提升。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chong-qun-zhi-ling",
    "name": "虫群指令",
    "description": "2 环变化（虫）：每回合开始获得 1 层「虫群」（上限 3，5 环 5，短/长休补满）；可消耗虫群使用「指令：攻击/防御/回复」并额外消耗至多 2 层（6 环 4 层）获得增益；3 环受伤时自动消耗 1 层使该次伤害命中 -3（6 环 -5）；4 环可附赠动作主动获得；5 环可动作 60PP 获得 2 层。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "虫",
      "psType": "特殊",
      "costPP": 60,
      "actionCostByRing": {
        "4": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "主动获得",
        "label": "主动获得虫群方式：不获得 / 动作 30PP / 附赠 30PP（4 环起）/ 动作 60PP 得 2 层（5 环起）",
        "type": "string",
        "default": "不获得"
      }
    ],
    "vars": [
      {
        "key": "虫群",
        "label": "当前虫群层数",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const cap = ring >= 5 ? 5 : 3\nif (主动获得 === \"动作 30PP\") {\n  if (Number(vars.虫群) < cap) addVar(caster, \"虫群\", 1)\n  resource(caster, \"action\", -1)\n  resource(caster, \"pp\", -30)\n} else if (主动获得 === \"附赠 30PP\" && ring >= 4) {\n  if (Number(vars.虫群) < cap) addVar(caster, \"虫群\", 1)\n  resource(caster, \"bonusAction\", -1)\n  resource(caster, \"pp\", -30)\n} else if (主动获得 === \"动作 60PP\" && ring >= 5) {\n  const n = Math.min(2, cap - Number(vars.虫群))\n  if (n > 0) addVar(caster, \"虫群\", n)\n  resource(caster, \"action\", -1)\n  resource(caster, \"pp\", -60)\n}\nhint(\"虫群指令：当前虫群 \" + (Number(vars.虫群) || 0) + \" / \" + cap + \" 层（上限 3 层，5 环起 5 层；短休/长休补满）。\")\nhint(\"使用「指令：攻击 / 指令：防御 / 指令：回复」时消耗 1 层虫群＋对应 PP，并可额外消耗至多 \" + (ring >= 6 ? \"4\" : \"2\") + \" 层虫群获得额外增益（各指令见对应招式）。\")\nif (ring >= 3) hint(\"3 环：受到伤害时可直接消耗 1 层虫群，使该次伤害的命中额外 -\" + (ring >= 6 ? \"5\" : \"3\") + \"（是否开启可在自己回合自由决定，回合外用 1 反应更改；请手动处理）。\")"
      },
      {
        "on": "onTurnStart",
        "code": "const cap = ring >= 5 ? 5 : 3\nif (Number(vars.虫群) < cap) addVar(caster, \"虫群\", 1)"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chong-xiao",
    "name": "虫啸",
    "description": "3 环 115→150（自身周围 3m，5 环 5m）力场特殊：感知豁免失败 2 层共振（4 环 3 层），成功伤害修正 -2 且不附加；4 环可选改为虫属性并改附加等量信息素；5 环可选友方自动通过；6 环命中减值无效并无视掩护、失败目标无法使用反应 1 回合。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "虫属性",
        "label": "4 环起：改为造成虫属性伤害，共振改为等量信息素",
        "type": "bool",
        "default": false
      },
      {
        "key": "友方自动成功",
        "label": "5 环起：友方目标自动通过感知豁免",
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
        "name": "虫啸·禁反",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "reactionMdf": -1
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
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nconst useBug = ring >= 4 && 虫属性\nconst dmgType = useBug ? \"虫\" : \"力场\"\nconst layers = ring >= 4 ? 3 : 2\nhint(\"虫啸：自身周围 \" + (ring >= 5 ? \"5\" : \"3\") + \"m 所有听得见你声音的目标（不分敌我）；听不见的目标自动通过感知豁免（仍会受到伤害）。\")\nfor (const t of targets) {\n  let ok = save(t, \"感知\").ok\n  if (ring >= 5 && 友方自动成功 && (t.code === caster.code || isAlly(caster, t))) ok = true\n  const opts = { type: dmgType, modifier: ok ? -2 : 0, upcastBonus: false }\n  if (ring >= 6) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n  if (!ok) {\n    if (useBug) status(t, \"信息素\", layers)\n    else status(t, \"共振\", layers)\n    if (ring >= 6) status(t, \"虫啸·禁反\", 1)\n  }\n}\nif (ring >= 6) hint(\"6 环：本招式无视掩护，未通过感知豁免的目标 1 回合内无法使用反应。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chong-yao",
    "name": "虫咬",
    "description": "1 环 65→130（虫物理穿刺，触及）：魅力豁免失败则夺取目标一项大于 0 的能力变化等级（最多 25 层，4 环 35），2 环其被夺取能力向基准变化 25 层；3 环豁免前移、可夺取种类每多 1 种 +1 优势；5 环暴击可额外夺 1 项；6 环可多夺 1 项且暴击掷骰每多 1 种 +5。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "夺取能力",
        "label": "不填写为自动（按物攻→物防→特攻→特防取首个 >0）；也可指定单项，由 DM 裁定",
        "type": "string",
        "default": "自动"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 65, 85, 100, 115, 125, 130][ring] || 65\nconst cap = ring >= 4 ? 35 : 25\nconst maxTake = ring >= 6 ? 2 : 1\nfor (const t of targets) {\n  const charmOk = save(t, \"魅力\").ok\n  let extra = 0\n  if (levelOf(t, \"物攻\") > 0) extra += 1\n  if (levelOf(t, \"物防\") > 0) extra += 1\n  if (levelOf(t, \"特攻\") > 0) extra += 1\n  if (levelOf(t, \"特防\") > 0) extra += 1\n  const opts = { type: \"虫\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 3 && extra > maxTake) opts.adv = extra - maxTake\n  const r = damage(t, p, opts)\n  if (!charmOk && r.hit) {\n    const list = [\"物攻\", \"物防\", \"特攻\", \"特防\"]\n    let count = 0\n    for (let i = 0; i < list.length; i++) {\n      if (count >= maxTake) break\n      const ab = list[i]\n      if (夺取能力 !== \"自动\" && 夺取能力 !== ab) continue\n      const cur = levelOf(t, ab)\n      if (cur > 0) {\n        const amt = Math.min(cur, cap)\n        levelMod(t, ab, -amt)\n        levelMod(caster, ab, amt)\n        count += 1\n        hint(\"虫咬：从 \" + t.name + \" 夺取「\" + ab + \"」\" + amt + \" 层（目标 -\" + amt + \"，你 +\" + amt + \"）。\")\n      }\n    }\n    if (count === 0) hint(\"虫咬：\" + t.name + \" 没有符合条件的可夺取能力变化等级。\")\n  }\n}\nhint(\"虫咬：随机夺取可手动改选；3 环起魅力豁免在攻击前判定。\")\nif (ring >= 2) hint(\"2 环起：被夺取的每种能力向基准变化 25 层（不会低于基准）。\")\nif (ring >= 5) hint(\"5 环：暴击后可在攻击后额外夺取另一项能力（无论目标是否豁免成功）。\")\nif (ring >= 6) hint(\"6 环：可多夺取 1 项；暴击时按可夺取种类超出数量每多 1 种攻击掷骰 +5。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ci-tie-zha-dan",
    "name": "磁铁炸弹",
    "description": "1 环 80→140 钢物理钝击（12m 受威胁，原始掷骰至少 5）：2 环魅力豁免失败获得正/负电 3 回合（由你选）；3 环可用攻击动作；4 环可对友方免伤仅施加极性；5 环每回合 1 附赠可翻转范围内任意数量极性；6 环可令 3m 内另一极性目标同极击退 3m / 异极互吸。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "极性",
        "label": "施加的极性：正电 或 负电",
        "type": "string",
        "default": "正电"
      },
      {
        "key": "友方免伤",
        "label": "4 环：对友方目标不造成伤害和负面效果，仅施加极性",
        "type": "bool",
        "default": false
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst pos = String(极性 || \"正电\") !== \"负电\"\nfor (const t of targets) {\n  const friendly = t.code === caster.code || isAlly(caster, t)\n  if (ring >= 4 && 友方免伤 && friendly) {\n    removeStatus(t, pos ? \"负电\" : \"正电\")\n    status(t, pos ? \"正电\" : \"负电\", 3)\n    continue\n  }\n  const r = damage(t, p, { type: \"钢\", aspect: \"钝击\", naturalFloor: 5, upcastBonus: false })\n  if (r.hit && ring >= 2) {\n    if (!save(t, \"魅力\").ok) {\n      removeStatus(t, pos ? \"负电\" : \"正电\")\n      status(t, pos ? \"正电\" : \"负电\", 3)\n    }\n  }\n}\nif (ring >= 3) hint(\"磁铁炸弹：3 环起可使用 1 个攻击动作施放。\")\nif (ring >= 5) hint(\"磁铁炸弹（5 环）：每回合 1 次可用 1 附赠动作翻转范围内任意数量目标的正/负电状态。\")\nif (ring >= 6) hint(\"磁铁炸弹（6 环）：命中后可在 3m 内选择另一带极性目标：同极击退合计至多 3m，异极互相吸引至多 3m（力量豁免抵抗，请手动结算）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-cao-jie",
    "name": "打草结",
    "description": "1 环 50→110 草特殊钝击（12m 受威胁）：敏捷豁免失败视为从 6m（3 环 9m、6 环 12m）高空坠落；2 环起可专注至多 10 回合持续操控藤蔓，造成伤害后目标力量豁免失败进入束缚（停止专注即解除）；4 环豁免成功也进入「踉跄」2 回合；5 环可反应拦截冲刺/突进目标（若目标招式环位不低于本招式则其豁免优势）；6 环目标对本招式所有豁免具有 -1 劣势。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "5": ["action", "reaction"]
      }
    },
    "params": [
      {
        "key": "持续束缚",
        "label": "2 环：造成伤害后专注操控藤蔓，目标力量豁免失败则束缚（至多 10 回合）",
        "type": "bool",
        "default": false
      },
      {
        "key": "反应拦截",
        "label": "5 环：以 1 反应拦截正在冲刺/突进的敌人（敏捷豁免失败坠落并打断）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "踉跄",
        "accumulate": false,
        "stack": 2,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "abilitySaveMdf": {
          "敏捷": -1
        }
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 50, 70, 85, 95, 100, 110][ring] || 50\nconst h = ring >= 6 ? 12 : ring >= 3 ? 9 : 6\nconst disAll = ring >= 6 ? 1 : 0\nconst reactionCast = ring >= 5 && 反应拦截\nlet hold = false\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\", { dis: disAll })\n  if (reactionCast) {\n    if (!sv.ok) {\n      fallDamage(t, h)\n      status(t, \"倒地\", 1)\n      hint(t.name + \"：被藤蔓绊倒并被打断当前冲刺/突进，动作与 PP 不返还；若其招式环位不低于本招式，其豁免应有优势。\")\n    }\n  } else {\n    damage(t, p, { type: \"草\", aspect: \"钝击\", upcastBonus: false })\n    if (!sv.ok) {\n      fallDamage(t, h)\n    } else if (ring >= 4) {\n      status(t, \"踉跄\", 2)\n    }\n    if (ring >= 2 && 持续束缚) {\n      if (!save(t, \"力量\", { dis: disAll }).ok) {\n        status(t, \"束缚\", 10)\n        hold = true\n        hint(t.name + \"：力量豁免失败被藤蔓束缚；若同时倒地，施法时可选择是否解除其倒地。\")\n      }\n    }\n  }\n}\nif (hold) {\n  concentrate(caster)\n  remind(\"打草结·束缚\", \"保持专注以维持藤蔓束缚，至多 10 回合；停止专注时束缚立即解除。目标可用 1 动作重复力量豁免或由队友协助对抗挣脱。\", { turns: 10, unit: \"round\" })\n}\nif (reactionCast) hint(\"打草结（5 环反应）：消耗等同于本招式消耗的 PP，1 反应拦截冲刺/突进目标；打断后资源不返还。\")\nif (ring >= 6) hint(\"打草结（6 环）：目标对本招式的所有豁免（不含 5 环反应拦截的敏捷豁免）具有 -1 劣势。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  for (const c of allCreatures()) {\n    removeStatusBySource(c, { caster: caster.code, move: moveName })\n  }\n  hint(\"打草结专注结束：藤蔓束缚解除。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-di-zhi-li",
    "name": "大地之力",
    "description": "2 环 90→150 地面特殊（12m 受威胁，点源 3m 半径 3m 高，6 环 4m 半径 12m 高）：敏捷豁免失败受伤 +2 层干燥（3 环 3 层、5 环 5 层），成功修正 -2；4 环对飞行属性 +2 修正且失败后魅力豁免失败特防 -20；6 环不伤友方，改为给予友方同威力护盾（地面，魅力，修正 -2）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "地面",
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nconst dry = ring >= 5 ? 5 : ring >= 3 ? 3 : 2\nhint(\"大地之力：12m 内地面指定点源 \" + (ring >= 6 ? \"4m 半径 12m 高\" : \"3m 半径 3m 高\") + \" 柱状范围内目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 6 && isAlly(caster, t)) {\n    shield(t, p, { power: true, type: \"地面\", mod: \"魅力\", modifier: -2 })\n    continue\n  }\n  const sv = save(t, \"敏捷\")\n  let mod = sv.ok ? -2 : 0\n  if (ring >= 4 && (t.types || []).indexOf(\"飞行\") >= 0) mod += 2\n  damage(t, p, { type: \"地面\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"干燥\", dry)\n    if (ring >= 4 && !save(t, \"魅力\").ok) levelMod(t, \"特防\", -20)\n  }\n}\nif (ring >= 6) hint(\"6 环：本招式不会对友方造成伤害或负面效果，友方（选入列表）改为获得 \" + p + \" 威力护盾（地面，魅力，修正 -2）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-xue",
    "name": "点穴",
    "description": "3 环（每短休次数=环位，永久升环提升次数，临时升环无效）1 动作（触及）：DC 16 施法属性技术检定，成功随机获得：随机一项能力 +45 / 移动力 +4m 5 回合 / 命中 +4 5 回合 / 回避 +4 5 回合；失败不消耗次数与 PP，且下次检定 +1 优势（可叠加，成功清空）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "一般",
      "costPP": 90,
      "maxCharge": 3,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [
      {
        "key": "点穴优势",
        "label": "点穴检定累计优势",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      }
    ],
    "statuses": [
      {
        "name": "点穴·轻身",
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
        "name": "点穴·命中",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 4,
        "underAttackMdf": 0
      },
      {
        "name": "点穴·回避",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -4
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const adv = Math.max(0, Math.min(5, Number(vars.点穴优势) || 0))\nconst ok = check(caster, \"奥秘\", { dc: 16, adv: adv }).ok\nconst t = targets.length > 0 ? targets[0] : caster\nif (!ok) {\n  vars.点穴优势 = adv + 1\n  hint(\"点穴：DC 16 施法属性技术检定失败（不消耗使用次数与 PP）；下次点穴检定获得 +1 优势（当前累计 +\" + vars.点穴优势 + \"）。\")\n} else {\n  vars.点穴优势 = 0\n  const roll = randInt(1, 4)\n  if (roll === 1) {\n    const stats = [\"物攻\", \"物防\", \"特攻\", \"特防\"]\n    const st = stats[randInt(0, 3)]\n    attrMod(t, st, 45)\n    hint(\"点穴成功：随机能力「\" + st + \"」+45 → \" + t.name + \"。\")\n  } else if (roll === 2) {\n    status(t, \"点穴·轻身\", 5)\n    hint(\"点穴成功：移动力 +4m，持续 5 回合 → \" + t.name + \"。\")\n  } else if (roll === 3) {\n    status(t, \"点穴·命中\", 5)\n    hint(\"点穴成功：命中 +4，持续 5 回合 → \" + t.name + \"。\")\n  } else {\n    status(t, \"点穴·回避\", 5)\n    hint(\"点穴成功：回避 +4，持续 5 回合 → \" + t.name + \"。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-ci-xuan-fu",
    "name": "电磁悬浮",
    "description": "1 环（仪式）1 动作：专注至多 1 分钟（2 环 1 小时）获得飘浮与低空悬浮；3 环可对触及内友方使用，也可不保持专注（仅 3 回合）；4 环可使目标 1.5m 内所有生物受益。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "电",
      "costPP": 30
    },
    "params": [
      {
        "key": "不保持专注",
        "label": "3 环：不保持专注（效果仅 3 回合）",
        "type": "bool",
        "default": false
      },
      {
        "key": "周围范围",
        "label": "4 环：使目标 1.5m 范围内所有生物受益",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "电磁悬浮",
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
    "aim": {
      "shape": "circle",
      "range": 1.5,
      "side": "any",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const dest = ring >= 3 && targets.length > 0 ? targets[0] : caster\nconst dur = ring >= 3 && 不保持专注 ? 3 : 10\nstatus(dest, \"电磁悬浮\", dur)\nif (!(ring >= 3 && 不保持专注)) concentrate(caster)\nif (ring >= 4 && 周围范围) {\n  for (const t of targets) {\n    if (t.code !== dest.code) status(t, \"电磁悬浮\", dur)\n  }\n}\nhint(\"电磁悬浮：目标获得飘浮特性与低空悬浮 \" + dur + \" 回合\" + (ring >= 2 ? \"（2 环持续至多 1 小时）\" : \"（至多 1 分钟）\") + \"；多个效果不叠加；3 环可对触及内友方使用，4 环可覆盖目标 1.5m 内所有生物。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  hint(\"电磁悬浮专注结束：若未提前结束，请手动移除目标悬浮状态。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.diao-bao",
    "name": "掉包",
    "description": "1 环（每短休 1 次，2 环 2 次、4 环 3 次）6m：选择物攻/物防/特攻/特防之一，若你与目标该项能力变化等级差距 ≤25 层（3 环 35、5 环 45、6 环 55），则交换两者该项能力变化等级。",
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
        "key": "交换能力",
        "label": "选择交换的能力变化项：物攻/物防/特攻/特防",
        "type": "string",
        "default": "物攻"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const limit = ring >= 6 ? 55 : ring >= 5 ? 45 : ring >= 3 ? 35 : 25\nconst st = String(交换能力 || \"物攻\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const a = levelOf(caster, st)\n  const b = levelOf(t, st)\n  if (Math.abs(a - b) <= limit) {\n    levelMod(caster, st, b - a)\n    levelMod(t, st, a - b)\n    hint(\"掉包：已交换你与 \" + t.name + \" 的「\" + st + \"」能力变化等级（\" + a + \" ↔ \" + b + \"）。\")\n  } else {\n    hint(\"掉包：\" + t.name + \" 的「\" + st + \"」差距 \" + Math.abs(a - b) + \" 层超过上限 \" + limit + \"，交换失败。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.die-die-bu-xiu",
    "name": "喋喋不休",
    "description": "2 环 50（4 环 70、6 环 85）力场特殊（自身周围 5m，6 环 12m，含友方）：感知豁免失败受伤并混乱 1 回合（6 环 3 回合）；聋者自动通过；4 环豁免劣势；专注至多 3 回合且期间每回合必须用 1 动作持续发声。",
    "meta": {
      "ring": 2,
      "power": 50,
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
      "shape": "circle",
      "range": 5,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 6 ? 85 : ring >= 4 ? 70 : 50\nconst rad = ring >= 6 ? 12 : 5\nconst dur = ring >= 6 ? 3 : 1\nconcentrate(caster)\nhint(\"喋喋不休：自身周围 \" + rad + \"m 内所有目标（含友方，请选中范围内目标）；不能听见你声音的目标自动通过。\" + \"专注至多 3 回合：期间你不能进行其他操作，每回合必须消耗 1 动作在原地持续发出噪音，且无法主动停止专注。多次混乱只取最高持续时间。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const svOpts = {}\n  if (ring >= 4) svOpts.dis = 1\n  if (save(t, \"感知\", svOpts).ok) continue\n  damage(t, p, { type: \"力场\", noAttackRoll: true, upcastBonus: false })\n  status(t, \"混乱\", dur)\n}\nhint(\"剧情：可在 6 秒内传达 30 个音节的信息（可选择是否造成实际影响）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-ji",
    "name": "毒击",
    "description": "1 环 100→175 毒物理穿刺（触及）：2 环体质豁免失败 2 层中毒；3 环起按目标中毒层数（剧毒按 20、被下毒不计）每层伤害修正 +0.1（上限 +1，5 环 +2，附加中毒前判定）；6 环若目标中毒 ≥10 层，伤害时先使其中毒/剧毒立即结算一次伤害（不扣层数）。",
    "meta": {
      "ring": 1,
      "power": 100,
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const poison = t.status(\"中毒\") + t.status(\"剧毒\") * 20\n  let mod = 0\n  if (ring >= 3) {\n    const cap = ring >= 5 ? 2 : 1\n    mod = Math.min(cap, Math.round(poison * 0.1 * 10) / 10)\n  }\n  damage(t, p, { type: \"毒\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n  if (ring >= 6 && poison >= 10) {\n    if (t.status(\"剧毒\") >= 10) tickStatus(t, \"剧毒\")\n    else if (t.status(\"中毒\") >= 10) tickStatus(t, \"中毒\")\n  }\n  if (ring >= 2) {\n    if (!save(t, \"体质\").ok) status(t, \"中毒\", 2)\n  }\n}\nif (ring >= 4) hint(\"毒击：4 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-ling",
    "name": "毒菱",
    "description": "1 环（仪式）1 动作 6m：布置 1m³ 毒菱区域（敌方隐形，1.5m 内智力/感知对抗发现；最多 5 片）；未发现时首个进入者受 100（3 环 200）威力毒物理穿刺状态伤害并获 5 层中毒后显形；显形后困难地形，区域内开始回合或首次进入敏捷豁免失败受 50 威力毒物理穿刺状态伤害并 2 层中毒；5 环未发现命中后感知豁免失败立即结束回合并打断冲刺招式。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "毒",
      "psType": "物理",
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
        "code": "const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }\nzone.create({ name: \"毒菱\", radius: 0.5, center: centerPt, rounds: 100, maxPerOwner: 5 })\nhint(\"毒菱：已布置 1m×1m×1m 毒菱区域（最多 5 片，超出最早消失）；未发现时首个进入者受 \" + (ring >= 3 ? 200 : 100) + \" 威力毒物理穿刺状态伤害并获 5 层中毒，随后显形（请手动结算首次触发）。显形后困难地形：回合开始/首次进入敏捷豁免失败受 50 威力毒物理穿刺状态伤害并 2 层中毒（已挂载回合开始结算）。\" + (ring >= 5 ? \"5 环：未发现命中后若感知豁免失败，目标立即结束回合并打断冲刺招式。\" : \"\"))"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"毒菱\")) {\n  const sv = save(target, \"敏捷\")\n  if (!sv.ok) {\n    damage(target, 50, { type: \"毒\", aspect: \"穿刺\", noAttackRoll: true, upcastBonus: false })\n    status(target, \"中毒\", 2)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.e-du-tou-zhi",
    "name": "恶毒投掷",
    "description": "1 附赠动作：为下一次投掷攻击附魔，使其对主目标伤害修正 +0.5、效应强度（豁免 DC）+1；每临时升 1 环额外 +0.5 伤害与 +1 DC。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "恶",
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
        "code": "const bonus = 0.5 + 0.5 * Math.max(0, ring - 1)\nconst dcBonus = 1 + Math.max(0, ring - 1)\nnextAttackMod(caster, { modifier: bonus, tags: [\"投掷\"], uses: 1 })\nhint(\"恶毒投掷：下一次投掷攻击对主目标伤害修正 +\" + bonus + \"，效应强度（豁免 DC）+\" + dcBonus + \"（已注入下一次攻击的伤害修正；DC 加值请手动应用）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.e-yi-zhui-ji",
    "name": "恶意追击",
    "description": "1 反应：触及内敌方目标被除你之外的目标攻击后追打，60 威力恶物理（3 环 100）；3 环若目标在触及外但 6m 内，可改用远程武器攻击。每短休次数等于环位（永久升环提升次数，临时升环无效）。",
    "meta": {
      "ring": 1,
      "power": 60,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "2": 2,
        "3": 3,
        "4": 4,
        "5": 5,
        "6": 6
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "远程攻击",
        "label": "3 环：目标在触及外但在 6m 内，改用远程武器攻击",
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
        "code": "const p = ring >= 3 ? 100 : 60\nconst ranged = ring >= 3 && 远程攻击\nfor (const t of targets) {\n  damage(t, p, { type: \"恶\", aspect: \"钝击\", upcastBonus: false })\n}\nhint(\"恶意追击：1 反应，仅在触及内敌方目标被除你之外的目标攻击后触发\" + (ranged ? \"；3 环已按 6m 内远程武器攻击结算（视为远程武器普通攻击）\" : \"；本次视为近战徒手/武器普通攻击，伤害性相与施法关键属性随武器或身体部位变化\") + \"；每短休使用次数 = 永久环位。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.e-zhi-bo-dong",
    "name": "恶之波动",
    "description": "2 环 90→150 恶特殊（前方 1m 宽 12m 远所有目标）：敏捷豁免失败受伤并获 2 层恍惚（4 环 3 层、6 环 5 层；3 环另获 3 层破防），成功伤害修正 -2 且无恍惚；5 环命中恐慌目标时若其额外感知豁免失败，周围 1.5m 其他目标恐慌 1 回合；6 环给予恍惚时立即以 DC=层数+15 感知豁免转化为恐慌（失败则失去全部本次恍惚）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "恶",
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"恶\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    const lay = ring >= 6 ? 5 : ring >= 4 ? 3 : 2\n    status(t, \"恍惚\", lay)\n    if (ring >= 3) status(t, \"破防\", 3)\n    if (ring >= 6) {\n      if (!save(t, \"感知\", { dc: lay + 15 }).ok) {\n        removeStatus(t, \"恍惚\", lay)\n        status(t, \"恐慌\", 1)\n        hint(t.name + \"：恍惚转化恐慌失败 → 失去本次全部 \" + lay + \" 层恍惚，改为恐慌 1 回合。\")\n      }\n    }\n  }\n  if (ring >= 5 && t.hasStatus(\"恐慌\")) {\n    if (!save(t, \"感知\").ok) {\n      for (const o of targets) {\n        if (o.code !== t.code && o.code !== caster.code) status(o, \"恐慌\", 1)\n      }\n      hint(\"恶之波动：命中恐慌目标并使其额外感知豁免失败 → 周围 1.5m 内其他目标恐慌 1 回合（恐慌对象为 \" + t.name + \"）。\")\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.er-lian-ji",
    "name": "二连击",
    "description": "1 环（1 动作，触及）：2 次一般物理钝击（50→75→95），每次视为徒手普通攻击；3 环起可作为借机攻击（1 反应）使用但伤害修正 -1；5 环起不再有修正惩罚。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "借机攻击",
        "label": "3 环起：以借机攻击（1 反应）形式使用本招式",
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
        "code": "const p = ring >= 5 ? 95 : ring >= 3 ? 75 : 50\nconst mod = 借机攻击 && ring >= 3 && ring < 5 ? -1 : 0\nfor (const t of targets) {\n  damage(t, p, { type: \"一般\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  damage(t, p, { type: \"一般\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n}\nhint(\"二连击：视为进行 2 次徒手普通攻击\" + (借机攻击 && ring >= 3 ? \"（以借机攻击形式使用，伤害修正 \" + mod + \"）\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fa-jin",
    "name": "发劲",
    "description": "1 环 85→175 格斗物理钝击（触及）：体质豁免失败 +2 层麻痹（6 环 4 层）；2 环失败击退 3m（5 环 6m，每米额外 +1 麻痹与看破）；3 环智力豁免失败 +2 层看破（6 环 4 层）；4 环麻痹后追加麻痹转完全麻痹豁免（DC=层数+15）；6 环看破后追加看破转超会心豁免。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "格斗",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst layer = ring >= 6 ? 4 : 2\nconst pushDist = ring >= 5 ? 6 : ring >= 2 ? 3 : 0\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"格斗\", aspect: \"钝击\", upcastBonus: false })\n  if (!save(t, \"体质\").ok) {\n    status(t, \"麻痹\", layer)\n    if (pushDist > 0) {\n      push(t, pushDist)\n      hint(t.name + \"：被击退至多 \" + pushDist + \"m。\")\n      if (ring >= 5) {\n        status(t, \"麻痹\", pushDist)\n        status(t, \"看破\", pushDist)\n        hint(t.name + \"：5 环每被击退 1m 额外 +1 层麻痹与 +1 层看破（共 +\" + pushDist + \" 层，不触发 4/6 环转化判定）。\")\n      }\n    }\n    if (ring >= 4) {\n      const total = Number(t.status(\"麻痹\")) || 0\n      if (total > 0 && !save(t, \"体质\", { dc: total + 15 }).ok) hint(t.name + \"：麻痹转完全麻痹体质豁免（DC \" + (total + 15) + \"）失败 → 进入完全麻痹（层数不足 20 时麻痹全部消失，请手动处理）。\")\n    }\n  }\n  if (ring >= 3) {\n    if (!save(t, \"智力\").ok) {\n      status(t, \"看破\", layer)\n      if (ring >= 6) {\n        const total = Number(t.status(\"看破\")) || 0\n        if (total > 0 && !save(t, \"体质\", { dc: total + 15 }).ok) hint(t.name + \"：看破转超会心体质豁免（DC \" + (total + 15) + \"）失败 → 进入超会心（层数不足 20 时看破全部消失，请手动处理）。\")\n      }\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fan-nao-zhong-zi",
    "name": "烦恼种子",
    "description": "2 环 1 动作（12m）：驱散目标睡眠/瞌睡/主动睡眠并附着种子 5 回合（6 环 1 分钟）；种子期间不眠、不能主动进入主动睡眠；敏捷豁免成功不被附着（6 环劣势）；每回合开始力量豁免成功解除（协助可再豁免）；3 环解除时获 2×附着回合并清醒瞌睡；4 环附着期间命中 -2 且智力/感知检定豁免劣势；5 环解除时另获 2×回合困惑；6 环解除时可将效果传给触及内友方，附赠动作可解除任意数量。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "草",
      "costPP": 60
    },
    "params": [
      {
        "key": "亢奋疲劳",
        "label": "3 环：种子解除时给予 2×附着回合的瞌睡",
        "type": "bool",
        "default": false
      },
      {
        "key": "心烦意乱",
        "label": "4 环：附着期间命中 -2，智力/感知检定与豁免劣势",
        "type": "bool",
        "default": false
      },
      {
        "key": "附加困惑",
        "label": "5 环：种子解除时另给予 2×附着回合的困惑",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "烦恼种子",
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
        "name": "烦恼种子·心烦",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": -2,
        "underAttackMdf": 0,
        "abilitySaveMdf": {
          "智力": -1,
          "感知": -1
        },
        "abilityCheckMdf": {
          "智力": -1,
          "感知": -1
        }
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const stName = ring >= 4 && 心烦意乱 ? \"烦恼种子·心烦\" : \"烦恼种子\"\nconst total = ring >= 6 ? 10 : 5\nfor (const t of targets) {\n  removeStatus(t, \"睡眠\")\n  removeStatus(t, \"瞌睡\")\n  const sv = save(t, \"敏捷\", { dis: ring >= 6 ? 1 : 0 })\n  if (!sv.ok) {\n    status(t, stName, total)\n    hint(t.name + \"：被种下烦恼种子（\" + total + \" 回合）；期间不眠、无法主动进入主动睡眠；每回合开始力量豁免成功可解除（协助可再豁免）；返还后按参数结算瞌睡/困惑。\")\n  }\n}\nif (ring >= 6) hint(\"烦恼种子（6 环）：目标对本招式所有豁免劣势；敌方种子被解除时若触及内有友方，可将种子效果传给其中一名友方；自己回合可附赠动作解除任意数量。\")\nelse hint(\"烦恼种子：自己回合可消耗 1 附赠动作解除一名可见目标身上的种子。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "const stName = target.hasStatus(\"烦恼种子·心烦\") ? \"烦恼种子·心烦\" : target.hasStatus(\"烦恼种子\") ? \"烦恼种子\" : \"\"\nif (stName !== \"\") {\n  const rem = target.status(stName)\n  const maxR = ring >= 6 ? 10 : 5\n  const elapsed = Math.max(1, maxR - rem + 1)\n  if (save(target, \"力量\").ok) {\n    removeStatus(target, stName)\n    if (ring >= 3 && 亢奋疲劳) status(target, \"瞌睡\", 2 * elapsed)\n    if (ring >= 5 && 附加困惑) status(target, \"困惑\", 2 * elapsed)\n    if (ring >= 6) hint(\"烦恼种子：解除时可传给触及内一名友方角色（请手动处理）。\")\n  } else {\n    removeStatus(target, stName, 1)\n    if (rem <= 1) {\n      removeStatus(target, stName)\n      if (ring >= 3 && 亢奋疲劳) status(target, \"瞌睡\", 2 * elapsed)\n      if (ring >= 5 && 附加困惑) status(target, \"困惑\", 2 * elapsed)\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fang-dian",
    "name": "放电",
    "description": "3 环 115→150 电特殊（自身周围 3m，6 环 6m）：敏捷豁免失败受伤并 3 层麻痹（5 环 5 层），成功 -2 且无麻痹；若电属性一致加成 ≥30 可选择猛烈放电（攻击优势、命中减值无效、目标豁免劣势、麻痹层数翻倍，但失去全部电属性一致加成 1 分钟，4 环 3 回合）；4 环可不伤友方；6 环可生成 5 层电气场地 2 回合，或消耗脚下 ≥5 层电气场地避免失去 STAB。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "猛烈放电",
        "label": "电 STAB≥30 时选择猛烈放电（攻击优势、命中减值无效、目标豁免劣势、麻痹翻倍，失去电 STAB）",
        "type": "bool",
        "default": false
      },
      {
        "key": "不伤友方",
        "label": "4 环：范围内友方不受影响",
        "type": "bool",
        "default": false
      },
      {
        "key": "生成电气场地",
        "label": "6 环：脚下没有电气场地时生成 5 层电气场地（2 回合）",
        "type": "bool",
        "default": false
      },
      {
        "key": "消耗电气场地",
        "label": "6 环：消耗脚下 ≥5 层电气场地以免失去电 STAB",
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
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nconst fierce = ring >= 3 && 猛烈放电\nconst field = Number(env.get(\"电气场地\")) || 0\nconst consumed = ring >= 6 && 消耗电气场地 && field >= 5\nfor (const t of targets) {\n  if (ring >= 4 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue\n  const sv = save(t, \"敏捷\", { dis: fierce ? 1 : 0 })\n  damage(t, p, { type: \"电\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    const base = ring >= 5 ? 5 : 3\n    status(t, \"麻痹\", fierce ? base * 2 : base)\n  }\n}\nif (ring >= 6 && 生成电气场地 && field < 5) {\n  env.set(\"电气场地\", 5)\n  remind(\"电气场地（5 层）\", \"由放电生成，持续 2 回合。\", { turns: 2, unit: \"round\" })\n}\nif (fierce) {\n  if (consumed) {\n    env.add(\"电气场地\", -5)\n    hint(\"放电（猛烈）：已消耗脚下 5 层电气场地，本次不失去电属性一致加成（若场地非你所创，需先通过覆盖对抗检定，请手动确认）。\")\n  } else {\n    stabMod(caster, \"电\", -30)\n    remind(\"放电·电 STAB 恢复\", \"失去的电属性一致加成（按 -30 计，若实际更高请手动调整）持续 \" + (ring >= 4 ? \"3 回合\" : \"1 分钟\") + \"；使用升至本招式环位的充电可提前恢复。\", { turns: ring >= 4 ? 3 : 10, unit: \"round\" })\n    hint(\"放电（猛烈）：失去全部电属性一致加成（已扣 -30，可按实际值调整）；攻击优势与命中减值无效近似为自动命中/无减值，目标豁免已按劣势处理。\")\n  }\n  hint(\"放电（猛烈）：需电属性一致加成 ≥30；攻击获得优势且命中减值无效，基础麻痹层数翻倍。\")\n}\nhint(\"放电：自身周围 \" + (ring >= 6 ? 6 : 3) + \"m 内所有目标（请选中，4 环起可排除友方）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fei-ye-feng-bao",
    "name": "飞叶风暴",
    "description": "4 环 190→215（草特殊挥砍，前方 9m 锥形，1 动作）：敏捷豁免失败受伤、成功 -2；使用后自身特攻 -60（可叠加）；可选叶暴风区域 5 回合（重度遮蔽、远程弹射物无法穿过）；5 环特攻等级 ≥0 时产生 5 层青草场地 5 回合；6 环敌方进出区域受同威力伤害（修正 -2）。",
    "meta": {
      "ring": 4,
      "power": 190,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 120
    },
    "params": [
      {
        "key": "叶暴风",
        "label": "使用后叶片暴风包绕边界 5 回合（重度遮蔽，远程弹射物/光束无法穿过）",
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
      "range": 9,
      "angle": 90,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 6 ? 215 : ring >= 5 ? 200 : 190\nhint(\"飞叶风暴：前方 9m 锥形范围内所有目标。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"草\", aspect: \"挥砍\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n}\nconst sp = levelOf(caster, \"特攻\")\nlevelMod(caster, \"特攻\", -60)\nhint(\"飞叶风暴：使用后自身特攻 -60（可叠加）。\")\nif (叶暴风) {\n  const centerPt = { x: caster.x, y: caster.y }\n  zone.create({ name: \"叶暴风\", radius: 9, center: centerPt, rounds: 5, maxPerOwner: 1 })\n  hint(\"叶暴风：9m 锥形边界区域 5 回合，重度遮蔽，远程弹射物/光束（原始骰+施法调整值 ≤15）无法穿过；最多同时 1 片，可随时无耗移除\" + (ring >= 6 ? \"；6 环阈值改为 15 + 施法属性调整值，敌方进出区域受同威力伤害（修正 -2）\" : \"\") + \"。\")\n}\nif (ring >= 5 && sp >= 0) {\n  const centerPt2 = { x: caster.x, y: caster.y }\n  zone.create({ name: \"青草场地\", radius: 9, center: centerPt2, rounds: 5, maxPerOwner: 1 })\n  hint(\"飞叶风暴 5 环（施放时特攻等级 \" + sp + \" ≥ 0）：范围内产生 5 层青草场地 5 回合（治疗仅友方，增伤仅非友方）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gui-ji",
    "name": "诡计",
    "description": "1 环（每短休 1 次，2 环 2 次、4 环 3 次；1 动作）：特攻 +45（3 环 +55、5 环 +65），直到下下回合开始智力技术检定与智力豁免优势；3 环起可改反应（60PP + 次数）使攻击你的目标智力豁免失败则你对其所有攻击优势至其下回合开始；6 环可额外智力技术检定 DC10 换取下一次攻击优势（每超 5 多 1 次，至多至下次诡计或休整）；剧情上可使一次智力检定优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "恶",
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
        "key": "反应施放",
        "label": "3 环起：以 1 反应施放（消耗 60PP 与使用次数，目标智力豁免失败则你对其所有攻击优势至其下回合开始；不触发原有效果）",
        "type": "bool",
        "default": false
      },
      {
        "key": "额外检定",
        "label": "6 环：额外进行一次 DC 10 智力技术检定，成功则获得下一次攻击优势（检定每超 10 达 5 点额外 +1 次）",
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
        "code": "const up = ring >= 5 ? 65 : ring >= 3 ? 55 : 45\nif (反应施放 && ring >= 3) {\n  resource(caster, \"reaction\", -1)\n  resource(caster, \"pp\", -60)\n  for (const t of targets) {\n    if (!save(t, \"智力\").ok) {\n      nextAttackMod(caster, { adv: 1, uses: 99 })\n      hint(\"诡计（反应）：\" + t.name + \" 智力豁免失败 → 你对其所有攻击具有优势，直到其下一个回合开始（请手动在到期后清除）。\")\n    } else {\n      hint(\"诡计（反应）：\" + t.name + \" 通过智力豁免。\")\n    }\n  }\n  hint(\"反应施放：消耗 1 反应、60PP 与使用次数，不触发原有效果与升环效果。\")\n} else {\n  levelMod(caster, \"特攻\", up)\n  hint(\"诡计：\" + caster.name + \" 特攻 +\" + up + \"（可叠加）；直到下下回合开始，智力技术检定与智力豁免优势（请手动处理到期）。\")\n  if (ring >= 6 && 额外检定) {\n    const ck = check(caster, \"智力\", { dc: 10 })\n    if (ck.ok) {\n      const bonus = 1 + Math.floor((ck.total - 10) / 5)\n      nextAttackMod(caster, { adv: 1, uses: bonus })\n      hint(\"诡计 6 环：额外检定成功（\" + ck.total + \"）→ 下 \" + bonus + \" 次攻击掷骰获得优势（持续至下次释放诡计或短/长休）。\")\n    } else {\n      hint(\"诡计 6 环：额外智力技术检定失败（\" + ck.total + \"），不获得攻击优势。\")\n    }\n  }\n}\nhint(\"剧情效果：使用本招式可让你在一次智力检定中获得优势（可选是否发动原有效果）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hui-fu-feng-suo",
    "name": "回复封锁",
    "description": "2 环（1 动作，12m）：魅力豁免失败进入「回复封锁」5 回合（6 环直到长休，豁免劣势），期间任何形式回复 HP 无效；4 环起也无法治疗其他目标；可被次级复原术尝试解除（施术者施法属性对抗）；6 环仅能由高等复原术以上尝试解除。",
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
    "statuses": [
      {
        "name": "回复封锁",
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
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const svOpts = {}\n  if (ring >= 6) svOpts.dis = 1\n  if (!save(t, \"魅力\", svOpts).ok) {\n    status(t, \"回复封锁\", ring >= 6 ? 10 : 5)\n    hint(t.name + \"：进入「回复封锁」\" + (ring >= 6 ? \"直到下一次短休或长休\" : \" 5 回合\") + \"——期间任何形式的 HP 回复均无效\" + (ring >= 4 ? \"，也无法对其他目标造成任何形式的治疗\" : \"\") + \"。解除：次级复原术尝试驱散时施术者需进行施法属性对抗检定（对抗施术者属性）成功才可解除\" + (ring >= 6 ? \"；6 环起只能被高等复原术或更高级效应尝试解除\" : \"\") + \"。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-yan-ya",
    "name": "火焰牙",
    "description": "1 环 85→175 火物理穿刺（触及，2 环? 3 环 3m 飞扑，4 环攻击动作）：感知豁免失败 2 层畏缩（6 环 4 层）；2 环体质豁免失败 2 层流血（6 环 4 层，上限 10）；对畏缩目标 +0.5；5 环飞扑不招致借机；6 环对畏缩+流血合计 ≥10 的目标优势且飞扑 6m。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "火",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const opts = { type: \"火\", aspect: \"穿刺\", upcastBonus: false }\n  if (t.hasStatus(\"畏缩\")) opts.modifier = 0.5\n  const total = t.status(\"畏缩\") + t.status(\"流血\")\n  if (ring >= 6 && total >= 10) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"感知\").ok) status(t, \"畏缩\", ring >= 6 ? 4 : 2)\n  if (ring >= 2) {\n    if (!save(t, \"体质\").ok) {\n      const cur = t.status(\"流血\")\n      const want = ring >= 6 ? 4 : 2\n      const add = cur >= 10 ? 0 : Math.min(10 - cur, want)\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n}\nif (ring >= 3) hint(\"火焰牙：3 环起施法距离 3m，可飞扑至目标（5 环起不招致借机）；4 环起可使用攻击动作。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-su-zhe-fan",
    "name": "急速折返",
    "description": "2 环 110→175 虫物理钝击（触及）：使用后可不招致借机攻击地最多移动 3m（不额外耗移动力）；3 环可改为立即用附赠动作跳跃（距离/高度 +3m，消耗 -3m，不招致借机）；4 环敏捷豁免失败 3 层信息素；5 环获得 2 回合撤离（不招致借机）；6 环可用 1 反应 + 3m 移动力在受击前反打（修正 -4，反方向退 3m，冷却 2 回合）。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "3": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "反应施放",
        "label": "6 环：使用 1 反应 + 3m 移动力在目标攻击你前反打（伤害修正 -4，冷却 2 回合）",
        "type": "bool",
        "default": false
      },
      {
        "key": "跳跃离场",
        "label": "3 环：之后改为以附赠动作跳跃离场（距离/高度 +3m，消耗 -3m）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "急速折返·撤离",
        "accumulate": false,
        "stack": 2,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "noOpportunity": true
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nconst reactionCast = ring >= 6 && 反应施放\nconst mod = reactionCast ? -4 : 0\nfor (const t of targets) {\n  damage(t, p, { type: \"虫\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (ring >= 4 && !reactionCast && !save(t, \"敏捷\").ok) status(t, \"信息素\", 3)\n}\nif (reactionCast) {\n  resource(caster, \"reaction\", -1)\n  resource(caster, \"mov\", -3)\n  setCooldown(caster, moveName, 2)\n  hint(\"急速折返（反应）：消耗 1 反应与 3m 移动力，对触及内即将攻击你的目标反打（伤害修正 -4）；随后只能朝攻击方向的反方向移动最多 3m（消耗等量下回合移动力），若移出目标攻击范围则其攻击可能打空；冷却 2 回合。\")\n} else {\n  if (ring >= 5) status(caster, \"急速折返·撤离\", 2)\n  if (ring >= 3 && 跳跃离场) hint(\"急速折返：使用后立即以附赠动作跳跃离场（最大距离与高度 +3m，移动力消耗 -3m，不招致借机攻击）。\")\n  else hint(\"急速折返：使用后可不招致借机攻击地最多移动 3m，期间不额外消耗移动力（3 环起可改为附赠动作跳跃离场）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jia-nong-guang-pao",
    "name": "加农光炮",
    "description": "1 环 80→140 钢特殊（12m 受威胁）：2 环起感知豁免失败 +3 层共振（5 环 5 层）；3 环起魅力豁免失败特防 -20；4 环可用攻击动作；6 环自身能力强化每合计 +20 共振 +1 层、特防下降 +5，合计 +60 时目标全部豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "钢",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "自身强化合计",
        "label": "6 环：你身上能力变化等级的正向强化合计（每 +20 使共振 +1 层、特防下降 +5；≥60 时目标豁免劣势）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst buff = ring >= 6 ? Math.max(0, Number(自身强化合计) || 0) : 0\nconst extra = Math.floor(buff / 20)\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"钢\", upcastBonus: false })\n  const svOpts = {}\n  if (buff >= 60) svOpts.dis = 1\n  if (ring >= 2 && !save(t, \"感知\", svOpts).ok) status(t, \"共振\", (ring >= 5 ? 5 : 3) + extra)\n  if (ring >= 3 && !save(t, \"魅力\", svOpts).ok) levelMod(t, \"特防\", -(20 + 5 * extra))\n}\nif (ring >= 4) hint(\"4 环起：可用 1 个攻击动作施放本招式。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jian-shi-gong-ji",
    "name": "尖石攻击",
    "description": "1 环 75→130 岩石物理穿刺（触及，优势）：2 环预备获普通攻击；3 环可选 6m 点 2m 范围石阵形态（敏捷豁免失败 -1 修正、成功 -3 修正）并生成 3 回合「岩刃场地」（内普通攻击与本招式 +1 优势）；4 环体质豁免失败 +3 层流血；5 环场地内普通攻击命中减值无效；6 环可选不伤队友、场地为困难地形并可突进至施法点。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "岩石",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "石阵形态",
        "label": "3 环：改为 6m 内指定点 2m 范围所有目标（敏捷豁免失败 -1、成功 -3 修正）并生成岩刃场地 3 回合",
        "type": "bool",
        "default": false
      },
      {
        "key": "不伤队友",
        "label": "6 环：不对你和队友造成影响",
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
        "code": "const p = [0, 75, 85, 100, 110, 120, 130][ring] || 75\nconst field = ring >= 3 && 石阵形态\nif (field) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  hint(\"尖石攻击（石阵形态）：6m 内指定点 2m 范围内所有目标（请选中范围内目标）。\")\n  for (const t of targets) {\n    if (t.code === caster.code) continue\n    if (ring >= 6 && 不伤队友 && isAlly(caster, t)) continue\n    const sv = save(t, \"敏捷\")\n    damage(t, p, { type: \"岩石\", aspect: \"穿刺\", noAttackRoll: true, modifier: sv.ok ? -3 : -1, upcastBonus: false })\n    if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"流血\", 3)\n  }\n  zone.create({ name: \"岩刃场地\", radius: 2, center: centerPt, rounds: 3, maxPerOwner: 1 })\n  hint(\"岩刃场地：已生成（半径 2m，3 回合，同一施术者最多 1 片）；范围内你的尖石攻击：普通攻击与本招式的常规攻击形式获得 +1 优势；5 环起普通攻击在场地内命中减值无效；6 环视为困难地形（对近地飞行生物也生效，不含高空飞行），并可消耗等量移动力突进至施法点（未被占据，不招致借机）后再造成伤害并展开场地。\")\n} else {\n  for (const t of targets) {\n    if (t.code === caster.code || isAlly(caster, t)) continue\n    damage(t, p, { type: \"岩石\", aspect: \"穿刺\", adv: 1, upcastBonus: false })\n    if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"流血\", 3)\n  }\n  hint(\"尖石攻击：触及内目标，攻击具有优势；流血最多累加至 10 层。\" + (ring >= 2 ? \"2 环起预备时自动获得 2 环固有招式「尖石攻击：普通攻击」，解除预备时移除。\" : \"\") + (ring >= 5 ? \"5 环：普通攻击在岩刃场地里发动攻击时命中减值无效。\" : \"\"))\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jian-shi-gong-ji-pu-tong-gong-ji",
    "name": "尖石攻击：普通攻击",
    "description": "2 环 110→175 岩石物理穿刺（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  damage(t, p, { type: \"岩石\", aspect: \"穿刺\", upcastBonus: false })\n}\nhint(\"尖石攻击：普通攻击：视为一次近战徒手或近战武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jin-shu-bao-zha",
    "name": "金属爆炸",
    "description": "2 环（钢物理钝击，自身，1 反应，4 环 110 威力）：被敌方攻击命中后，对自身触及范围内所有目标结算 80 威力（敏捷豁免成功修正 -2）；4 环可以攻击者位置为中心 1.5m 范围。",
    "meta": {
      "ring": 2,
      "power": 80,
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
        "code": "resource(caster, \"reaction\", -1)\nconst p = ring >= 4 ? 110 : 80\nhint(\"金属爆炸：1 反应（被敌方攻击命中后）；\" + (ring >= 4 ? \"以攻击者位置为中心 1.5m 内所有目标（修正 -2）。\" : \"自身触及范围内所有目标。\"))\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"钢\", aspect: \"钝击\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jin-shen-zhan",
    "name": "近身战",
    "description": "4 环 200→230（格斗物理钝击，触及，1 动作）：自身物防、特防 -45（可叠加），目标智力豁免失败 5 层看破；5 环可整轮攻击同一目标（伤害修正 -1，每次追加 -5 攻击减值，防降只一次，看破=攻击次数×2）；6 环每多命中 1 次昏迷豁免 DC +2，失败昏迷 1 回合。",
    "meta": {
      "ring": 4,
      "power": 200,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 120
    },
    "params": [
      {
        "key": "整轮攻击",
        "label": "5 环：进行整轮攻击（同一目标多次攻击，伤害修正 -1，每击追加 -5 攻击减值）",
        "type": "bool",
        "default": false
      },
      {
        "key": "攻击次数",
        "label": "5/6 环整轮攻击时的攻击次数",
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
        "code": "const p = [0, 0, 0, 0, 200, 220, 230][ring] || 200\nconst hits = ring >= 5 && 整轮攻击 ? Math.max(1, Math.floor(Number(攻击次数) || 1)) : 1\nlet landed = 0\nfor (const t of targets) {\n  for (let i = 0; i < hits; i++) {\n    const opts = { type: \"格斗\", aspect: \"钝击\", upcastBonus: false }\n    if (hits > 1) opts.modifier = -1 - 5 * i\n    const r = damage(t, p, opts)\n    if (r.hit || r.damage > 0) landed += 1\n    else if (hits > 1) break\n  }\n}\nlevelMod(caster, \"物防\", -45)\nlevelMod(caster, \"特防\", -45)\nhint(\"近身战：自身物防、特防 -45（可叠加）。\")\nif (landed > 0) {\n  for (const t of targets) {\n    const seen = hits > 1 && ring >= 5 ? landed * 2 : 5\n    if (!save(t, \"智力\").ok) status(t, \"看破\", seen)\n    if (ring >= 6 && !t.hasStatus(\"昏迷\")) {\n      const dc = moveDC() + 2 * Math.max(0, landed - 1)\n      if (!save(t, \"体质\", { dc: dc }).ok) status(t, \"昏迷\", 1)\n    }\n  }\n}\nif (hits > 1) hint(\"整轮攻击：\" + hits + \" 次攻击，伤害修正自 -1 起每次追加 -5，命中 \" + landed + \" 次。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-li-ren",
    "name": "精神利刃",
    "description": "1 环 75→130 超能力物理挥砍（触及，攻击优势）：3 环可选 6m/12m 剑气（修正 -2），命中施加「精神撕裂」（1 回合，6 环近战 3 回合：期间受普通攻击额外受同威力超能力挥砍伤害修正 -2）；4 环智力失败 3 层困惑；2 环起预备获得同环位普通攻击；6 环剑气打 1m 宽 12m 所有敌方。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "超能力",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "剑气",
        "label": "3 环：改为 6m/12m 剑气攻击（伤害修正 -2）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "精神撕裂",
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
        "code": "const p = [0, 75, 85, 100, 110, 125, 130][ring] || 75\nconst sword = ring >= 3 && 剑气\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (i > 0 && !(sword && ring >= 6)) continue\n  const mod = sword ? -2 : 0\n  const r = damage(t, p, { type: \"超能力\", aspect: \"挥砍\", adv: 1, modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  status(t, \"精神撕裂\", ring >= 6 && !sword ? 3 : 1)\n  if (ring >= 4) {\n    if (!save(t, \"智力\").ok) status(t, \"困惑\", 3)\n  }\n}\nif (ring >= 2) hint(\"精神利刃：预备 2 环及以上自动获得同环位「精神利刃：普通攻击」（解除预备移除）；3 环起剑气 6m/12m（6 环 1m 宽 12m 所有敌方），命中附加「精神撕裂」。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-li-ren-pu-tong-gong-ji",
    "name": "精神利刃：普通攻击",
    "description": "2 环 110→175 超能力物理挥砍（触及），1 攻击动作；攻击「精神撕裂」目标具有优势（5 环）。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "超能力",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  const opts = { type: \"超能力\", aspect: \"挥砍\", upcastBonus: false }\n  if (ring >= 5 && t.hasStatus(\"精神撕裂\")) opts.adv = 1\n  damage(t, p, opts)\n}\nhint(\"精神利刃：普通攻击：1 攻击动作，视为近战徒手/武器普通攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.kong-qi-zhi-ren",
    "name": "空气之刃",
    "description": "2 环：力量施法为触及 110→175 飞行物理挥砍；否则为 12m 内 90→140 飞行特殊挥砍（用特攻）；感知豁免失败 2 层畏缩（5 环额外体质失败 3 流血上限 5），对畏缩目标 +0.5；3 环敏捷也可近战；4 环对 ≥5 层畏缩/震慑（视作 20 层）优势；6 环可用攻击动作，且物攻/特攻形态交替使用获得优势与目标豁免劣势。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "6": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "施法属性",
        "label": "施法关键属性：力量/敏捷/智力/感知/魅力（力量/敏捷为近战物理形态）",
        "type": "string",
        "default": "力量"
      },
      {
        "key": "交叉强化",
        "label": "6 环：上次使用另一形态后本次获得优势且目标豁免劣势",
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
        "code": "const attr = String(施法属性 || \"力量\")\nconst melee = attr === \"力量\" || (ring >= 3 && attr === \"敏捷\")\nconst p = melee ? ([0, 0, 110, 135, 150, 165, 175][ring] || 110) : ([0, 0, 90, 110, 120, 130, 140][ring] || 90)\nfor (const t of targets) {\n  const opts = { type: \"飞行\", aspect: \"挥砍\", upcastBonus: false }\n  if (!melee) opts.attack = \"特攻\"\n  else opts.attack = \"物攻\"\n  if (t.hasStatus(\"畏缩\")) opts.modifier = 0.5\n  const fearLay = t.status(\"畏缩\") + (t.hasStatus(\"震慑\") ? 20 : 0)\n  if (ring >= 4 && fearLay >= 5) opts.adv = 1\n  if (ring >= 6 && 交叉强化) opts.adv = (opts.adv || 0) + 1\n  const r = damage(t, p, opts)\n  if (r.hit && !save(t, \"感知\", { dis: ring >= 6 && 交叉强化 ? 1 : 0 }).ok) status(t, \"畏缩\", 2)\n  if (ring >= 5 && !save(t, \"体质\", { dis: ring >= 6 && 交叉强化 ? 1 : 0 }).ok) {\n    const cur = t.status(\"流血\")\n    const add = cur >= 5 ? 0 : Math.min(5 - cur, 3)\n    if (add > 0) status(t, \"流血\", add)\n  }\n}\nif (ring >= 6) hint(\"空气之刃：6 环起可使用 1 个攻击动作；物攻/特攻形态交替使用可获交叉强化（用参数声明）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.la-ji-she-ji",
    "name": "垃圾射击",
    "description": "3 环 150→190 毒物理钝击（每短休 1 次，6 环 5 回合冷却；12m 受威胁，点周围 3m，5 环 4m）：敏捷豁免失败受伤并 +3 层中毒 +5 层腐蚀，成功修正 -2 无腐蚀；4 环起生成 2 回合（6 环 5 回合）垃圾场（困难地形，内开始回合或首次进入体质失败 +3 层中毒与腐蚀；5 环内部对中毒/腐蚀 +1 易伤；6 环内部移动触发中毒伤害）。",
    "meta": {
      "ring": 3,
      "power": 150,
      "elemType": "毒",
      "psType": "物理",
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
        "code": "const p = [0, 0, 0, 150, 165, 180, 190][ring] || 150\nconst rad = ring >= 5 ? 4 : 3\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nhint(\"垃圾射击：12m 内指定点周围 \" + rad + \"m 范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"毒\", aspect: \"钝击\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) { status(t, \"中毒\", 3); status(t, \"腐蚀\", 5) }\n}\nif (ring >= 4) {\n  const rounds = ring >= 6 ? 5 : 2\n  zone.create({ name: \"垃圾场\", radius: rad, center: centerPt, rounds: rounds, maxPerOwner: 1 })\n  hint(\"垃圾场：已生成半径 \" + rad + \"m 的垃圾场（普通场地状态，持续 \" + rounds + \" 回合，困难地形，对近地飞行目标也生效）。每回合首次进入或在内开始回合的目标体质豁免失败则 +3 层中毒与 +3 层腐蚀；多个区域不叠加。\" + (ring >= 5 ? \"5 环：区域内目标对中毒/剧毒、腐蚀/腐化状态获得 +1 易伤。\" : \"\") + (ring >= 6 ? \"6 环：区域内目标每主动移动 1m，其中毒/剧毒/腐化状态立即产生一次伤害（不消耗层数）。\" : \"\"))\n}\nif (ring >= 6) {\n  setCooldown(caster, moveName, 5)\n  hint(\"6 环：本招式不受每短休一次限制，改为 5 回合冷却（已设置冷却 5 回合）。\")\n}"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (ring >= 4 && target.code !== caster.code && zone.inZone(target, \"垃圾场\")) {\n  if (!save(target, \"体质\").ok) { status(target, \"中毒\", 3); status(target, \"腐蚀\", 3) }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lei-dian-ya",
    "name": "雷电牙",
    "description": "1 环 85→175（电物理穿刺，触及；3 环 3m 飞扑），1 动作：感知豁免失败 2 层畏缩（6 环 4 层），对畏缩目标 +0.5；2 环体质豁免失败 2 层流血（6 环 4 层、上限 10）；3 环飞扑招致借机（5 环免借机）；4 环起可用攻击动作；6 环畏缩+流血 ≥10 层时飞扑 6m 且优势。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "电",
      "psType": "物理",
      "costPP": 30,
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst lay = ring >= 6 ? 4 : 2\nfor (const t of targets) {\n  const opts = { type: \"电\", aspect: \"穿刺\", upcastBonus: false }\n  if (t.hasStatus(\"畏缩\")) opts.modifier = 0.5\n  if (ring >= 6) {\n    const sum = (Number(t.status(\"畏缩\")) || 0) + (Number(t.status(\"流血\")) || 0)\n    if (sum >= 10) opts.adv = 1\n  }\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"感知\").ok) status(t, \"畏缩\", lay)\n  if (ring >= 2 && !save(t, \"体质\").ok) status(t, \"流血\", lay)\n}\nif (ring >= 3) hint(\"3 环：目标不在触及内时可不耗移动力飞扑至其触及内再攻击（4 环前会招致借机，5 环起不再招致）；6 环：畏缩与流血合计 ≥10 层时飞扑距离 6m 且本次攻击优势。\")\nif (ring >= 4) hint(\"4 环：可用攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.li-liang-bao-shi",
    "name": "力量宝石",
    "description": "1 环 80→140 岩石特殊钝击（12m 受威胁）：2 环可附赠动作赋予某属性力量，追加同威力该属性伤害（修正 -8，仍用岩石一致）；岩石属性强化且无其他属性时修正 +0.5；3 环起该属性强化首次攻击优势；6 环魅力豁免失败按属性附加对应状态（见手册对照表），并可用攻击动作。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "岩石",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "2": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "强化属性",
        "label": "2 环起：附加力量的属性（「无」或任意属性名，如 火/水/电/岩石 等）",
        "type": "string",
        "default": "无"
      },
      {
        "key": "强化生效",
        "label": "2 环：已消耗 1 附赠动作并满足一致加成/受击/使用过等触发条件",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst elem = String(强化属性)\nconst active = ring >= 2 && 强化生效 && elem !== \"无\"\nconst stMap = { \"一般\": \"看破\", \"格斗\": \"看破\", \"力场\": \"共振\", \"钢\": \"共振\", \"飞行\": \"寒冷\", \"水\": \"寒冷\", \"冰\": \"寒冷\", \"毒\": \"腐蚀\", \"酸\": \"腐蚀\", \"地面\": \"干燥\", \"火\": \"干燥\", \"虫\": \"信息素\", \"幽灵\": \"恍惚\", \"恶\": \"恍惚\", \"草\": \"束缚\", \"电\": \"麻痹\", \"超能力\": \"困惑\", \"龙\": \"畏缩\", \"妖精\": \"迷离\", \"光耀\": \"诅咒\", \"黯蚀\": \"诅咒\" }\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const rockOnly = active && elem === \"岩石\"\n  damage(t, p, { type: \"岩石\", aspect: \"钝击\", modifier: rockOnly ? 0.5 : 0, upcastBonus: false })\n  if (active && elem !== \"岩石\") damage(t, p, { type: elem, aspect: \"钝击\", modifier: -8, upcastBonus: false })\n  if (ring >= 6 && elem !== \"无\") {\n    if (!save(t, \"魅力\").ok) {\n      const stName = stMap[elem]\n      if (stName === \"束缚\") status(t, \"束缚\", 1)\n      else if (stName) status(t, stName, 3)\n    }\n  }\n}\nif (active) hint(\"力量宝石：附加「\" + elem + \"」属性力量 → 追加同威力该属性伤害（伤害修正 -8，仍使用岩石属性一致加成）\" + (elem === \"岩石\" ? \"；岩石属性强化且未附加其他属性 → 伤害修正 +0.5\" : \"\") + \"。\")\nif (ring >= 3) hint(\"3 环：本场战斗中某种属性强化版本首次使用时攻击获得优势；每使用 3 次其他属性强化版本后刷新该次数。4 环起受到过该属性伤害即可触发；5 环起使用过该属性招式/法术即可触发。\")\nif (ring >= 6) hint(\"6 环：可根据附加属性使目标魅力豁免失败后获得对应状态（对照表见手册）；可用 1 个攻击动作施放本招式。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.li-liang-xi-fa",
    "name": "力量戏法",
    "description": "2 环（1 动作，自身，专注持续 1 分钟）：进入「力量戏法」状态——仅在与自身相关的伤害计算中，物攻与物防互换。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "超能力",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "力量戏法",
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
        "code": "concentrate(caster)\nstatus(caster, \"力量戏法\", 10)\nhint(\"力量戏法：专注 1 分钟；状态期间仅在与自身相关的伤害计算中，原本使用物攻的地方改为物防，原本使用物防的地方改为物攻（请手动按此结算）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && caster.hasStatus(\"力量戏法\")) removeStatus(caster, \"力量戏法\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.liu-xing-qun",
    "name": "流星群",
    "description": "4 环 45→55 龙特殊钝击（12m，目标点 3m，不受受威胁）：敏捷豁免失败受伤、成功 -2；使用后自身特攻 -60（可叠加）；5 环可附赠多射 1 颗流星，受伤目标感知失败获得 2×受伤次数层畏缩；6 环 ≥4 次伤害感知豁免劣势；可选专注至下回合再放巨型流星（380 威力 20m 范围，自身 -140 特攻并昏迷 3 回合）。",
    "meta": {
      "ring": 4,
      "power": 45,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 120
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
        "label": "5 环：消耗 1 附赠动作多射 1 颗流星",
        "type": "bool",
        "default": false
      },
      {
        "key": "专注蓄力",
        "label": "6 环：不立即给予特攻下降，改为专注至下回合准备巨型流星",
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
        "code": "const p = ring >= 6 ? 55 : ring >= 5 ? 50 : 45\nlet hits = Math.min(5, Math.max(1, Math.floor(Number(每目标流星数) || 1)))\nif (ring >= 5 && 附赠多射) { resource(caster, \"bonusAction\", -1); hits = Math.min(5, hits + 1) }\nfor (const t of targets) {\n  let cnt = 0\n  for (let i = 0; i < hits; i++) {\n    const sv = save(t, \"敏捷\")\n    const r = damage(t, p, { type: \"龙\", aspect: \"钝击\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n    if (r.damage > 0) cnt += 1\n  }\n  if (cnt > 0 && ring >= 5) {\n    if (!save(t, \"感知\", { dis: ring >= 6 && cnt >= 4 ? 1 : 0 }).ok) {\n      const base = ring >= 6 && cnt >= 4 ? Math.max(1, cnt - 1) : cnt\n      status(t, \"畏缩\", 2 * base)\n    }\n  }\n}\nif (ring >= 6 && 专注蓄力) {\n  concentrate(caster)\n  hint(\"流星群（6 环）：改为专注至下回合开始（期间不能移动/其他动作）；下回合可用 1 动作再次消耗同环位 PP，释放以自身为中心 20m 巨型流星：380 威力龙特殊钝击（触及内为安全区；敏捷失败震慑 1 回合，成功 -2 并 10 层畏缩；命中减值无效），之后特攻 -140 并昏迷 3 回合（不可驱散）。\")\n} else {\n  levelMod(caster, \"特攻\", -60)\n  hint(\"流星群：使用后自身特攻 -60（可叠加）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-zhi-bo-dong",
    "name": "龙之波动",
    "description": "1 环 80→140（龙特殊，12m 受威胁，1 动作）：2 环起受伤者感知豁免失败 2 层畏缩（4 环 3 层；5 环若攻击前已有 ≥3 层则改 6 层）；3 环可用攻击动作；6 环可改前方 1m×12m 区域（敏捷豁免成功 -3 / 失败 -1）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "六环线形",
        "label": "6 环：改为前方 1m×12m 区域所有目标（敏捷豁免失败 -1 / 成功 -3）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nif (ring >= 6 && 六环线形) {\n  hint(\"龙之波动 6 环：前方 1m 宽 12m 长范围内所有目标（敏捷豁免失败修正 -1，成功修正 -3）。\")\n  for (const t of targets) {\n    const sv = save(t, \"敏捷\")\n    damage(t, p, { type: \"龙\", modifier: sv.ok ? -3 : -1, upcastBonus: false })\n  }\n} else {\n  for (const t of targets) {\n    const pre = Number(t.status(\"畏缩\")) || 0\n    const r = damage(t, p, { type: \"龙\", upcastBonus: false })\n    if (r.damage <= 0) continue\n    if (ring >= 2 && !save(t, \"感知\").ok) {\n      let lay = ring >= 4 ? 3 : 2\n      if (ring >= 5 && pre >= 3) lay = 6\n      status(t, \"畏缩\", lay)\n    }\n  }\n}\nif (ring >= 3) hint(\"3 环起可用攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-zhi-fu-chong",
    "name": "龙之俯冲",
    "description": "2 环 90→140（龙物理钝击，6m，1 动作 + 6m 移动力）：不招致借机、不受受威胁影响，至少 3m 高地加值；感知豁免失败 2 层畏缩（3 环 3 层、6 环 5 层）；3 环起可击退 3m；4 环落点触及其他目标也受伤（修正 -2）；5 环移动力按实际距离消耗；6 环落点目标也获畏缩且全部受伤目标敏捷失败倒地。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "龙",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "落点其他目标",
        "label": "4 环：落点触及范围内的其他目标也受攻击（修正 -2，不触发其他效果）",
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
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nlet mod = 0\nif (ring >= 4 && 落点其他目标) mod -= 2\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const main = i === 0\n  if (!main && !(ring >= 4 && 落点其他目标)) continue\n  if (!main && ring >= 5 && isAlly(caster, t)) continue\n  const r = damage(t, p, { type: \"龙\", aspect: \"钝击\", modifier: main ? 0 : mod, ignoreMissPenalty: true, upcastBonus: false })\n  if (!r.hit) continue\n  const wis = save(t, \"感知\")\n  if (main || ring >= 6) {\n    if (!wis.ok) status(t, \"畏缩\", ring >= 6 ? 5 : ring >= 3 ? 3 : 2)\n  }\n  if (main && ring >= 3 && !wis.ok) hint(\"龙之俯冲 3 环：可击退 \" + t.name + \" 至多 3m（请手动执行）。\")\n  if (ring >= 6 && !save(t, \"敏捷\").ok) status(t, \"倒地\", 1)\n}\nhint(\"龙之俯冲：不招致借机、不受受威胁影响，享受至少 3m 高地加值；5 环起按实际距离消耗移动力。\" + (ring >= 4 ? \" 4 环起可在钝击/挥砍/穿刺中任选性相（默认钝击）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mu-chui",
    "name": "木槌",
    "description": "4 环 200→230 无属性物理钝击（触及）：命中后自身也受到同威力无属性物理钝击伤害（修正 -4）；5 环目标力量豁免失败倒地；6 环可选横扫 3m 宽 3m 远区域（伤害修正 -2，目标力量豁免优势，自身伤害修正仍为 -4）。",
    "meta": {
      "ring": 4,
      "power": 200,
      "elemType": "无属性",
      "psType": "物理",
      "costPP": 120
    },
    "params": [
      {
        "key": "六环横扫",
        "label": "6 环：改为横扫前方 3m 宽 3m 远区域（伤害修正 -2，目标力量豁免优势）",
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
        "code": "const p = [0, 0, 0, 0, 200, 220, 230][ring] || 200\nconst sweep = ring >= 6 && 六环横扫\nconst mod = sweep ? -2 : 0\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"无属性\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (r.hit && ring >= 5) {\n    if (!save(t, \"力量\", { adv: sweep ? 1 : 0 }).ok) status(t, \"倒地\", 1)\n  }\n}\ndamage(caster, p, { type: \"无属性\", aspect: \"钝击\", noAttackRoll: true, modifier: -4, upcastBonus: false })\nhint(\"木槌：命中目标后自身也受到同威力无属性物理钝击（修正 -4）。\" + (sweep ? \"6 环横扫：目标力量豁免具有优势，范围 3m 宽 3m 远（请选中范围内目标）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.neng-liang-qiu",
    "name": "能量球",
    "description": "1 环 80→140 草特殊（12m 受威胁）：HP >75% 时修正 +0.5（6 环未损血 +1.5 共 +2）；3/6 环魅力失败特防 -20/-30；4 环可用攻击动作；5 环 HP >75% 时目标魅力豁免劣势；6 环未损血时目标魅力豁免自动失败。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 30,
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst ratio = caster.hp / Math.max(1, caster.maxHP)\nconst high = ratio > 0.75\nconst full = caster.hp >= caster.maxHP\nfor (const t of targets) {\n  let mod = 0\n  if (ring >= 2 && high) mod += 0.5\n  if (ring >= 6 && full) mod += 1.5\n  const autoFail = ring >= 6 && full\n  const dis = ring >= 5 && high ? 1 : 0\n  const r = damage(t, p, { type: \"草\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 3) {\n    if (autoFail || !save(t, \"魅力\", { dis: dis }).ok) levelMod(t, \"特防\", ring >= 6 ? -30 : -20)\n  }\n}\nif (ring >= 4) hint(\"能量球：4 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.nie-sui",
    "name": "捏碎",
    "description": "2 环 150→200 一般物理钝击（触及）：目标当前 HP 每低于最大 HP 5%，伤害修正 -0.1；3 环力量豁免失败被擒抱；4 环体型大于目标时攻击优势；5 环体型大于目标时目标豁免劣势；6 环可用攻击动作，且已擒抱目标再次被本招式命中后若未失能则体质豁免失败失能 1 回合。",
    "meta": {
      "ring": 2,
      "power": 150,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "6": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "体型更大",
        "label": "4/5 环：你的体型大于目标",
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
        "code": "const p = [0, 0, 150, 160, 175, 190, 200][ring] || 150\nfor (const t of targets) {\n  const ratio = t.hp / Math.max(1, t.maxHP)\n  const steps = Math.max(0, Math.floor((1 - ratio) * 20))\n  const mod = -Math.round(steps * 0.1 * 10) / 10\n  const opts = { type: \"一般\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n  if (ring >= 4 && 体型更大) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (ring >= 3 && r.damage > 0) {\n    if (!save(t, \"力量\", { dis: ring >= 5 && 体型更大 ? 1 : 0 }).ok) {\n      grapple(t, caster)\n    }\n  }\n  if (ring >= 6 && t.hasStatus(\"擒抱\") && !t.hasStatus(\"失能\")) {\n    if (!save(t, \"体质\").ok) status(t, \"失能\", 1)\n  }\n}\nif (ring >= 6) hint(\"捏碎：6 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pen-yan",
    "name": "喷烟",
    "description": "2 环 90→150 火特殊（自身周围 3m，5 环 5m）：敏捷豁免失败受伤 +2 层灼伤（6 环 4 层），成功修正 -2；3 环可留下灼热火烟雾 3 回合（6 环 5 回合，重度遮蔽，内开始回合或首次进入体质豁免失败 +2 层灼伤，风力 ≥4 吹散）；4 环可选烟雾不伤队友；6 环可选本招式与烟雾均不影响队友。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "留下烟雾",
        "label": "3 环：在攻击范围内留下灼热火烟雾（持续 3 回合，6 环 5 回合）",
        "type": "bool",
        "default": false
      },
      {
        "key": "烟雾不伤队友",
        "label": "4 环：火烟雾不会再让你和队友获得灼伤（仍受重度遮蔽）",
        "type": "bool",
        "default": false
      },
      {
        "key": "不影响队友",
        "label": "6 环：本招式与火烟雾均不对你和队友造成任何影响",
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nconst rad = ring >= 5 ? 5 : 3\nconst burn = ring >= 6 ? 4 : 2\nhint(\"喷烟：自身周围 \" + rad + \"m 范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 6 && 不影响队友 && isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"火\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(t, \"灼伤\", burn)\n}\nif (ring >= 3 && 留下烟雾) {\n  const rounds = ring >= 6 ? 5 : 3\n  const centerPt = { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }\n  zone.create({ name: \"火烟雾\", radius: rad, center: centerPt, rounds: rounds, maxPerOwner: 1 })\n  hint(\"火烟雾：已生成半径 \" + rad + \"m 的灼热火烟雾（普通场地状态，持续 \" + rounds + \" 回合，内部重度遮蔽；可被至少 4 级风力吹散）。在烟雾内开始回合或每回合首次进入的目标（含你自己）体质豁免失败则获得 \" + burn + \" 层灼伤。\")\n}"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (zone.inZone(target, \"火烟雾\")) {\n  const friendly = target.code === caster.code || isAlly(caster, target)\n  const skip = friendly && ((ring >= 6 && 不影响队友) || (ring >= 4 && 烟雾不伤队友))\n  if (!skip && !save(target, \"体质\").ok) status(target, \"灼伤\", ring >= 6 ? 4 : 2)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qi-yi-zhi-feng",
    "name": "奇异之风",
    "description": "1 环 50→110 属性特殊（自身 3m，2 环 6m 指定点，4 环 12m；指定点时受受威胁影响）：进行 DC 99 施法属性技术检定，成功获得物攻/物防/特攻/特防 +35 与移动力 +2m 1 分钟（每长休一次，失败不消耗次数）；3 环起感知豁免失败 +2 层恍惚（6 环 5 层）；4 环可选目标不受影响；5 环每长休一次产生 8 层起风 3 回合；6 环起风 ≥8 可攻击范围内任意目标且失败后 DC -20。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "黯蚀",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "属性",
        "label": "招式属性与属性一致加成：「黯蚀」/「幽灵」/「飞行」",
        "type": "string",
        "default": "黯蚀"
      },
      {
        "key": "技术检定成功",
        "label": "DC 99 施法属性技术检定成功（大成功）",
        "type": "bool",
        "default": false
      },
      {
        "key": "产生起风",
        "label": "5 环：每长休一次，施放后产生 60m 内指定方向 8 层起风 3 回合",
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
        "name": "奇异之风·轻步",
        "accumulate": false,
        "stack": 10,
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
        "code": "const p = [0, 50, 70, 80, 90, 100, 110][ring] || 50\nconst elem = [\"飞行\", \"幽灵\", \"黯蚀\"].indexOf(String(属性)) >= 0 ? String(属性) : \"黯蚀\"\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  let svOk = true\n  if (ring >= 3) svOk = save(t, \"感知\").ok\n  damage(t, p, { type: elem, noAttackRoll: true, upcastBonus: false })\n  if (ring >= 3 && !svOk) status(t, \"恍惚\", ring >= 6 ? 5 : 2)\n}\nif (技术检定成功) {\n  levelMod(caster, \"物攻\", 35)\n  levelMod(caster, \"物防\", 35)\n  levelMod(caster, \"特攻\", 35)\n  levelMod(caster, \"特防\", 35)\n  status(caster, \"奇异之风·轻步\", 10)\n  hint(\"奇异之风：DC 99 技术检定成功 → 物攻、物防、特攻、特防 +35，移动力 +2m，持续 1 分钟（每长休仅一次，失败不消耗次数）。\")\n}\nif (ring >= 5 && 产生起风) hint(\"奇异之风 5 环：以你为中心 60m 内获得指定方向 8 层起风气候 3 回合（你与友方不受实体飞行物射程减半与困难地形影响；每长休一次）。\")\nif (ring >= 2) hint(\"2 环起施法距离 6m 指定点（4 环 12m）；施法点不是自身时本招式受受威胁状态影响。\")\nif (ring >= 6) hint(\"6 环：在 ≥8 层起风或气压上升下可攻击起风范围内任意目标；每次使用后若技术检定未成功，后续该检定 DC -20（可叠加直到成功，成功后可选择是否重置回 99）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qiang-li-bian-da",
    "name": "强力鞭打",
    "description": "4 环 120（5 环 12m，6 环 140）草物理钝击（6m）：三选一效应——抽打（伤害）；缠绕（力量对抗失败视为远程擒抱，可附赠动作拉动 6m）；交互（拿取物品等，由 DM 裁定）；6 环对触及内敌人 +1 修正、远程擒抱力量对抗优势且目标挣脱劣势。",
    "meta": {
      "ring": 4,
      "power": 120,
      "elemType": "草",
      "psType": "物理",
      "costPP": 120
    },
    "params": [
      {
        "key": "模式",
        "label": "选择效应：「抽打」/「缠绕」/「交互」",
        "type": "string",
        "default": "抽打"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 0, 120, 130, 140][ring] || 120\nconst mode = String(模式)\nif (mode === \"缠绕\") {\n  for (const t of targets) {\n    if (t.code === caster.code || isAlly(caster, t)) continue\n    if (!check(t, \"力量\").ok) {\n      grapple(t, caster)\n      hint(t.name + \"：力量对抗失败 → 视为被你远程擒抱（你可在自己回合随时无消耗终止）；可用附赠动作将其相对你移动最多 6m（不超出招式范围，\" + (ring >= 5 ? \"2\" : \"1\") + \" 倍距离；5 环射程 12m）或作为临时武器攻击。\")\n    }\n  }\n  if (ring >= 6) hint(\"6 环：远程擒抱的力量对抗具有优势，目标后续摆脱该擒抱的相关豁免与检定具有劣势。\")\n} else if (mode === \"交互\") {\n  hint(\"强力鞭打（交互）：尝试与目标互动（如拿取物品等），按情况可能需要不同检定，部分检定可能具有优势（由 DM 裁定）。\")\n} else {\n  for (const t of targets) {\n    if (t.code === caster.code || isAlly(caster, t)) continue\n    const mod = ring >= 6 && distance(caster, t) <= 1.5 ? 1 : 0\n    damage(t, p, { type: \"草\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  }\n  hint(\"强力鞭打（抽打）：\" + (ring >= 5 ? \"12m\" : \"6m\") + \" 内目标，造成 \" + p + \" 威力草物理钝击。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qing-chu-nong-wu",
    "name": "清除浓雾",
    "description": "3 环 1 动作（自身周围 30m，迷宫房间为整间）：对范围内所有背景/普通场地状态与屏障分别进行施法关键属性对抗，成功清除；无施术者 DC 10；环境因素由 DM 裁定；每比 3 环多 1 环检定 +2。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "飞行",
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
        "code": "hint(\"清除浓雾：30m 内所有背景/普通场地状态与屏障（含友方）分别进行施法关键属性对抗（无施术者 DC 10），成功清除；当前环位 \" + ring + \" 对抗检定获得 +\" + (Math.max(0, ring - 3) * 2) + \"；环境/地理因素能否清除及时间由 DM 裁定（请手动移除对应场地/屏障）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.rong-yan-feng-bao",
    "name": "熔岩风暴",
    "description": "2 环 50→85 火特殊（12m 指定点半径 3m，4 环 4m、6 环 5m，专注至多 1 分钟）：敏捷豁免失败受伤并束缚 1 回合（力量豁免或协助解除，离开范围解除）；3 环 +2 层炎热，5 环 +2 层灼伤，6 环改为各 4 层；4 环不伤友方；回合开始/首次进入同样结算；每回合可用动作移 3m 或附赠动作移 1.5m（6 环 6m/3m）。",
    "meta": {
      "ring": 2,
      "power": 50,
      "elemType": "火",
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
        "code": "const p = [0, 0, 50, 65, 70, 75, 85][ring] || 50\nconst rad = ring >= 6 ? 5 : ring >= 4 ? 4 : 3\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nconcentrate(caster)\nzone.create({ name: \"熔岩风暴\", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })\nconst lay = ring >= 6 ? 4 : 2\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 4 && isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"火\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.damage > 0) {\n    if (!sv.ok) status(t, \"束缚\", 1)\n    if (ring >= 3) status(t, \"炎热\", lay)\n    if (ring >= 5) status(t, \"灼伤\", lay)\n  }\n}\nhint(\"熔岩风暴：半径 \" + rad + \"m 专注至多 1 分钟；每回合可 1 动作移动 3m（6 环 6m）或 1 附赠动作移动 1.5m（6 环 3m）；回合开始/首次进入受相同效应（已挂载回合开始结算）；束缚离开范围即解除。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"熔岩风暴\")) {\n  if (ring >= 4 && isAlly(caster, target)) {\n  } else {\n    const p = [0, 0, 50, 65, 70, 75, 85][ring] || 50\n    const sv = save(target, \"敏捷\")\n    const r = damage(target, p, { type: \"火\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n    if (r.damage > 0) {\n      if (!sv.ok) status(target, \"束缚\", 1)\n      if (ring >= 3) status(target, \"炎热\", ring >= 6 ? 4 : 2)\n      if (ring >= 5) status(target, \"灼伤\", ring >= 6 ? 4 : 2)\n    }\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  zone.remove(\"熔岩风暴\", { caster: caster.code })\n  hint(\"熔岩风暴专注结束：漩涡消散。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shan-yan-chong-feng",
    "name": "闪焰冲锋",
    "description": "4 环 145→165（火物理钝击，6m，1 动作）：消耗等量移动力向目标地点冲锋，撞到第一个目标后停下并攻击（不招致借机），体质豁免失败 3 层灼伤；命中则自身受同威力无属性物理钝击反伤（修正 -4）；5 环可继续冲锋撞击更多目标（敏捷豁免失败伤害修正 -2，反伤修正 -6，每目标一次）；6 环 0.5 倍移动力消耗、可无限跳跃、同一目标间隔 3m 可多次攻击。",
    "meta": {
      "ring": 4,
      "power": 145,
      "elemType": "火",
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
        "code": "const p = ring >= 6 ? 165 : ring >= 5 ? 155 : 145\nhint(\"闪焰冲锋：消耗等量移动力沿任意轨迹冲锋至多 6m（不招致借机）；列表第 1 个为主目标，第 2 个起为 5 环继续冲锋的后续目标，每个目标只能被攻击一次\" + (ring >= 6 ? \"（6 环间隔 ≥3m 可再次攻击同一目标，请重复列出）\" : \"\") + \"。\")\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (i === 0) {\n    const r = damage(t, p, { type: \"火\", aspect: \"钝击\", ignoreMissPenalty: true, upcastBonus: false })\n    if (r.hit) {\n      if (!save(t, \"体质\").ok) status(t, \"灼伤\", 3)\n      damage(caster, p, { type: \"无属性\", aspect: \"钝击\", modifier: -4, noAttackRoll: true, upcastBonus: false })\n    }\n  } else if (ring >= 5) {\n    const r = damage(t, p, { type: \"火\", aspect: \"钝击\", modifier: -2, ignoreMissPenalty: true, upcastBonus: false })\n    if (r.hit) damage(caster, p, { type: \"无属性\", aspect: \"钝击\", modifier: -6, noAttackRoll: true, upcastBonus: false })\n  }\n}\nif (ring >= 6) hint(\"6 环：冲锋期间基础移动力消耗 0.5 倍，可无附赠跳跃且跳跃长度/高度不限（仍不得超出 6m 施法范围）；可间隔 3m 多次攻击同一目标。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shi-zi-du-ren",
    "name": "十字毒刃",
    "description": "2 环（触及）2 次 40→65 毒（或酸）物理挥砍，攻击具有优势；≥1 次伤害则体质豁免失败 +2 层中毒（3 环 中毒+腐蚀 各 2 层、5 环各 3 层、6 环 中毒/腐蚀/溶解 各 3 层）；4 环起对中毒/腐蚀/溶解目标暴击阈值 -1（6 环可叠加至 -3）。",
    "meta": {
      "ring": 2,
      "power": 40,
      "elemType": "毒",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "属性",
        "label": "选择属性「毒」或「酸」",
        "type": "string",
        "default": "毒"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 40, 50, 55, 60, 65][ring] || 40\nconst elem = String(属性) === \"酸\" ? \"酸\" : \"毒\"\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: elem, aspect: \"挥砍\", adv: 1, upcastBonus: false }\n  if (ring >= 4) {\n    let cnt = 0\n    for (const s of [\"中毒\", \"腐蚀\", \"溶解\"]) { if (t.hasStatus(s)) cnt++ }\n    if (cnt > 0) opts.critThreshold = ring >= 6 ? 20 - Math.min(3, cnt) : 19\n  }\n  const r1 = damage(t, p, opts)\n  const r2 = damage(t, p, opts)\n  const hurt = (r1.damage > 0 ? 1 : 0) + (r2.damage > 0 ? 1 : 0)\n  if (hurt > 0 && !save(t, \"体质\").ok) {\n    if (ring >= 6) { status(t, \"中毒\", 3); status(t, \"腐蚀\", 3); status(t, \"溶解\", 3) }\n    else if (ring >= 5) { status(t, \"中毒\", 3); status(t, \"腐蚀\", 3) }\n    else if (ring >= 3) { status(t, \"中毒\", 2); status(t, \"腐蚀\", 2) }\n    else status(t, \"中毒\", 2)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shi-zi-jian",
    "name": "十字剪",
    "description": "1 环（触及）2 次 40→65 虫物理挥砍（每升一环 +5），攻击具有优势；2 环起 ≥1 次伤害则体质豁免失败 +3 层流血（上限 5）；3 环起敏捷豁免失败 +3 层信息素；4 环暴击攻击掷骰 +5；5 环对流血/信息素目标暴击阈值 -1（可叠加）；6 环暴击次数使体质豁免额外劣势并使流血/信息素 +3 层/次。",
    "meta": {
      "ring": 1,
      "power": 40,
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
        "code": "const p = 40 + 5 * (ring - 1)\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const b = t.hasStatus(\"流血\") ? 1 : 0\n  const ph = t.hasStatus(\"信息素\") ? 1 : 0\n  const opts = { type: \"虫\", aspect: \"挥砍\", adv: 1, upcastBonus: false }\n  if (ring >= 5) {\n    const cut = b + ph\n    if (cut > 0) opts.critThreshold = 20 - Math.min(2, cut)\n  }\n  const r1 = damage(t, p, opts)\n  const r2 = damage(t, p, opts)\n  const crits = (r1.crit ? 1 : 0) + (r2.crit ? 1 : 0)\n  const hurt = (r1.damage > 0 ? 1 : 0) + (r2.damage > 0 ? 1 : 0)\n  if (crits > 0) hint(\"十字剪：本次暴击 \" + crits + \" 次 → 攻击掷骰额外 +\" + (ring >= 4 ? 5 : 0) + \"（\" + (ring >= 4 ? \"4 环起\" : \"4 环前无额外加值\") + \"）。\")\n  if (ring >= 2 && hurt > 0) {\n    const svOpts = {}\n    if (ring >= 6 && crits > 0) svOpts.dis = crits\n    if (!save(t, \"体质\", svOpts).ok) status(t, \"流血\", 3 + 3 * crits)\n  }\n  if (ring >= 3 && hurt > 0) {\n    if (!save(t, \"敏捷\").ok) status(t, \"信息素\", 3 + (ring >= 6 ? 3 * crits : 0))\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shi-guang-pao-xiao",
    "name": "时光咆哮",
    "description": "3 环 115→150 龙特殊（前方 3m 宽 12m 远）：敏捷豁免失败受伤并 2 回合无法反应、移动消耗 +1 倍、回避与敏捷豁免 -3，成功 -2 且无额外效果；自身 2 回合无法驱散失能。4 环失败目标额外魅力豁免失败下回合失去 1 动作与附赠动作，且不再伤友方；5 环友方消耗移动力仅 0.5 倍、回避与敏捷豁免 +3 持续 2 回合；6 环豁免成功也获 -3 回避/敏捷豁免，且处于本招式负面效果的目标再次受击且 4 环魅力豁免失败时获「时间静止」1 回合（昏迷不倒地、所有检定豁免自动失败、受击全自动暴击）。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "时光咆哮·迟滞",
        "accumulate": false,
        "stack": 2,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 3,
        "reactionMdf": -1,
        "abilitySaveMdf": {
          "敏捷": -1
        }
      },
      {
        "name": "时光咆哮·衰弱",
        "accumulate": false,
        "stack": 2,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 3,
        "abilitySaveMdf": {
          "敏捷": -1
        }
      },
      {
        "name": "时光咆哮·加速",
        "accumulate": false,
        "stack": 2,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -3,
        "abilitySaveMdf": {
          "敏捷": 1
        }
      },
      {
        "name": "时间静止",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 20
      }
    ],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "line",
      "range": 12,
      "width": 3,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nfor (const t of targets) {\n  const friendly = t.code === caster.code || isAlly(caster, t)\n  if (friendly) {\n    if (ring >= 5) {\n      status(t, \"时光咆哮·加速\", 2)\n      hint(t.name + \"：5 环友方增益——移动力消耗 0.5 倍，回避 +3（近似受击修正 -3）、敏捷豁免 +3，持续 2 回合。\")\n    }\n    continue\n  }\n  if (ring >= 4) hint(t.name + \"：4 环起本招式不再对友方造成伤害与负面效果（已跳过）。\")\n  const had = t.hasStatus(\"时光咆哮·迟滞\") || t.hasStatus(\"时光咆哮·衰弱\") || t.hasStatus(\"时间静止\")\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"龙\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"时光咆哮·迟滞\", 2)\n    if (ring >= 4 && ring < 6) {\n      if (!save(t, \"魅力\").ok) hint(t.name + \"：额外魅力豁免失败，其接下来一回合失去 1 个动作和 1 个附赠动作。\")\n    }\n    if (ring >= 6) {\n      if (!save(t, \"魅力\").ok) {\n        if (had) {\n          status(t, \"时间静止\", 1)\n          hint(t.name + \"：再次受击且魅力豁免失败 → 获得「时间静止」1 回合（视同昏迷：不放下手持物、不倒地；所有检定与豁免自动失败，受到所有攻击自动暴击）。\")\n        }\n      }\n    }\n  } else if (ring >= 6) {\n    status(t, \"时光咆哮·衰弱\", 2)\n    if (!save(t, \"魅力\").ok) {\n      if (!save(t, \"魅力\").ok && had) {\n        status(t, \"时间静止\", 1)\n        hint(t.name + \"：已有本招式负面效果，额外魅力豁免失败 → 获得「时间静止」1 回合。\")\n      }\n    }\n  }\n}\nstatus(caster, \"失能\", 2)\nhint(\"时光咆哮：作用范围前方 3m 宽 12m 远（请选中范围内目标）；使用后自身陷入 2 回合无法被驱散的失能。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shuang-ren-tou-chui",
    "name": "双刃头锤",
    "description": "5 环 245（6 环 260）岩石物理钝击（触及）：攻击具有劣势；命中自身受同威力无属性物理钝击（修正 -2）；目标非昏迷则体质豁免失败昏迷 1 回合；6 环可取消劣势（则自伤无减免），或使目标豁免劣势但自己也要同豁免（劣势）否则昏迷 2 回合。",
    "meta": {
      "ring": 5,
      "power": 245,
      "elemType": "岩石",
      "psType": "物理",
      "costPP": 150
    },
    "params": [
      {
        "key": "取消劣势",
        "label": "6 环：本招式攻击不具有劣势（自身反伤不再有 -2 减免）",
        "type": "bool",
        "default": false
      },
      {
        "key": "目标豁免劣势",
        "label": "6 环：使目标体质豁免劣势，但你也需同豁免（劣势）失败则自身昏迷 2 回合",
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
        "code": "const p = ring >= 6 ? 260 : 245\nconst noDis = ring >= 6 && 取消劣势\nconst disTarget = ring >= 6 && 目标豁免劣势\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"岩石\", aspect: \"钝击\", upcastBonus: false }\n  if (!noDis) opts.dis = 1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  damage(caster, p, { type: \"无属性\", aspect: \"钝击\", noAttackRoll: true, modifier: noDis ? 0 : -2, upcastBonus: false })\n  hint(\"双刃头锤：命中 \" + t.name + \"，自身受到 \" + p + \" 威力无属性物理钝击反伤（修正 \" + (noDis ? 0 : -2) + \"）。\")\n  if (!t.hasStatus(\"昏迷\")) {\n    const svOpts = {}\n    if (disTarget) svOpts.dis = 1\n    if (!save(t, \"体质\", svOpts).ok) status(t, \"昏迷\", 1)\n  }\n}\nif (disTarget) {\n  if (!save(caster, \"体质\", { dis: 1 }).ok) {\n    status(caster, \"昏迷\", 2)\n    hint(\"双刃头锤 6 环：你选择让目标豁免劣势 → 你也需进行同豁免（劣势），失败 → 自身昏迷 2 回合。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-liu-huan",
    "name": "水流环",
    "description": "2 环 85→130 专注至多 1 分钟（触及，自己或自愿目标）：施放及目标回合开始：严重灼伤转 15 层灼伤（否则驱散 5 层灼伤）；无护盾则获得同威力护盾，否则获得同威力治疗（溢出转护盾）；3 环护盾存在时体质豁免优势；4 环每次可选给 2 层潮湿；5 环 HP≤50% 时修正 +1；6 环可自由选择治疗或护盾，并可在目标濒死时牺牲效果保留 1 HP。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "水",
      "costPP": 60
    },
    "params": [
      {
        "key": "给潮湿",
        "label": "4 环：每次给予治疗/护盾时使目标获得 2 层潮湿",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环模式",
        "label": "6 环：选择「治疗」或「护盾」或「自动」",
        "type": "string",
        "default": "自动"
      }
    ],
    "vars": [
      {
        "key": "水流环目标",
        "label": "水流环目标代码",
        "scope": "caster",
        "initial": "",
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 85, 100, 115, 125, 130][ring] || 85\nconst dest = targets.length > 0 ? targets[0] : caster\nvars.水流环目标 = dest.code\nconcentrate(caster)\nconst severe = dest.status(\"严重灼伤\")\nif (severe > 0) { removeStatus(dest, \"严重灼伤\", severe); status(dest, \"灼伤\", 15) }\nelse removeStatus(dest, \"灼伤\", 5)\nconst mod = ring >= 5 && dest.hp / Math.max(1, dest.maxHP) <= 0.5 ? 1 : 0\nif (ring >= 6 && String(六环模式 || \"自动\") === \"护盾\") shield(dest, p, { power: true, type: \"水\", modifier: mod })\nelse heal(dest, p, { modifier: mod })\nif (ring >= 4 && 给潮湿) status(dest, \"潮湿\", 2)\nhint(\"水流环：目标 \" + dest.name + \" 被水幕包裹，专注至多 1 分钟；每回合开始重复净化灼伤与治疗/护盾。\" + (ring >= 3 ? \"3 环护盾存在时目标体质豁免优势。\" : \"\") + (ring >= 4 ? \"4 环可每次给予 2 层潮湿。\" : \"\") + (ring >= 6 ? \"6 环可自由选择治疗或护盾；目标濒死时可结束专注使其保留 1 HP。\" : \"\") + \" 水幕提供灼伤/干燥抗性（请手动应用）。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (vars.水流环目标 !== \"\" && target.code === String(vars.水流环目标)) {\n  const p = [0, 0, 85, 100, 115, 125, 130][ring] || 85\n  const severe = target.status(\"严重灼伤\")\n  if (severe > 0) { removeStatus(target, \"严重灼伤\", severe); status(target, \"灼伤\", 15) }\n  else removeStatus(target, \"灼伤\", 5)\n  const mod = ring >= 5 && target.hp / Math.max(1, target.maxHP) <= 0.5 ? 1 : 0\n  heal(target, p, { modifier: mod })\n  if (ring >= 4 && 给潮湿) status(target, \"潮湿\", 2)\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  vars.水流环目标 = \"\"\n  hint(\"水流环专注结束：水幕消散。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-liu-pen-she",
    "name": "水流喷射",
    "description": "戏法：1 动作 + 等量移动力冲向 3m 内目标至触及，造成 40 威力水物理钝击；移动不招致借机攻击。",
    "meta": {
      "ring": 0,
      "power": 40,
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
        "code": "for (const t of targets) damage(t, 40, { type: \"水\", aspect: \"钝击\", upcastBonus: false })\nhint(\"水流喷射：消耗等量移动力冲向 3m 内目标至触及，移动不招致借机攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-liu-wei",
    "name": "水流尾",
    "description": "2 环 90→140 水物理钝击（前方 3m 宽 1m 远，6 环 5m 宽 2m 远所有目标）：3 环体质豁免失败 3 层潮湿；4 环可用攻击动作；5 环力量豁免失败击退 3m；6 环力量豁免劣势。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "水",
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
    "aim": {
      "shape": "line",
      "range": 1,
      "width": 3,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"水\", aspect: \"钝击\", upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 3) {\n    if (!save(t, \"体质\").ok) status(t, \"潮湿\", 3)\n  }\n  if (ring >= 5) {\n    if (!save(t, \"力量\", { dis: ring >= 6 ? 1 : 0 }).ok) push(t, 3)\n  }\n}\nhint(\"水流尾：前方 \" + (ring >= 6 ? \"5m 宽 2m 远\" : \"3m 宽 1m 远\") + \"范围内所有目标（请选中）。\")\nif (ring >= 4) hint(\"水流尾：4 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shun-feng",
    "name": "顺风",
    "description": "2 环（飞行，自身，1 动作，专注至多 1 分钟）：6m（4 环 12m）内「顺风场」视为 6 层起风（5 环 6/9 层）并随你移动；逆风 60° 内移动力 0.5 倍、顺风 120° 以上 +1 倍（3 环起友方不增耗、敌方不减耗）；附赠改风向或加力击退 3m；≥8 层友方不受困难地形与射程减半；6 环敌方进入/开始回合敏捷失败倒地。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "飞行",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "起风层数",
        "label": "5 环：顺风场起风层数 6 或 9",
        "type": "number",
        "default": 6
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nconst rad = ring >= 4 ? 12 : 6\nconst layer = ring >= 5 && Number(起风层数) === 9 ? 9 : 6\nconst centerPt = { x: caster.x, y: caster.y }\nzone.create({ name: \"顺风场\", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })\nhint(\"顺风：半径 \" + rad + \"m 顺风场（随你移动），视为 \" + layer + \" 层起风（需为环境最高起风层数才生效）；风向下 60° 内移动力消耗 0.5 倍，逆向 120° 以上 +1 倍（3 环起友方不增耗、敌方不减耗）；附赠动作可改变风向或加力（敌方力量豁免失败沿风向击退至多 3m）；≥8 层时友方不受困难地形与射程减半影响。\")\nif (ring >= 6) hint(\"6 环：敌方在顺风场内开始回合或每回合首次进入时敏捷豁免，失败倒地。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) hint(\"顺风专注结束：请手动移除顺风场区域。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tie-tou",
    "name": "铁头",
    "description": "1 环 85→175（钢物理钝击，触及，1 动作）：体质豁免失败 2 层共振（5 环 5 层）；2 环每短休一次伤害后可自身物防 +20；3 环攻击后自身获同威力护盾（钢，体质，修正 -4），持盾视为物防 +25（6 环 +35）；6 环共振目标立即进行转震荡体质豁免（DC=层数+15）。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "防御提升",
        "label": "2 环起：每短休 1 次，造成伤害后自身物防 +20",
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
        "code": "const p = [0, 85, 115, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"钢\", aspect: \"钝击\", upcastBonus: false })\n  if (!r.hit) continue\n  if (!save(t, \"体质\").ok) {\n    status(t, \"共振\", ring >= 5 ? 5 : 2)\n    if (ring >= 6) {\n      const n = Number(t.status(\"共振\")) || 0\n      if (!save(t, \"体质\", { dc: n + 15 }).ok) hint(\"铁头 6 环：\" + t.name + \" 共振转震荡豁免失败 → 转为震荡（共振不足 20 层时全部共振层数消失，请手动处理）。\")\n    }\n  }\n}\nif (ring >= 2 && 防御提升) levelMod(caster, \"物防\", 20)\nif (ring >= 3) {\n  shield(caster, p, { power: true, type: \"钢\", mod: \"体质\", modifier: -4 })\n  hint(\"铁头 \" + ring + \" 环：自身获得 \" + p + \" 威力护盾（钢，体质，修正 -4）；持此护盾时视为物防 +\" + (ring >= 6 ? \"35\" : ring >= 4 ? \"25\" : \"0\") + \"（请手动处理）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tu-xi",
    "name": "突袭",
    "description": "2 环（每短休 1 次）1 反应 + 3m 移动力（3m，5 环 4m 不受受威胁）：在目标攻击/施负面效果前突进至其身旁，造成 70→110 恶物理钝击（不招致借机）；3 环感知失败 2 层恍惚；4 环也可拦截治疗/增益；6 环感知失败另失能 1 回合。",
    "meta": {
      "ring": 2,
      "power": 70,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 60,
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
        "code": "const p = [0, 0, 70, 80, 90, 100, 110][ring] || 70\nfor (const t of targets) {\n  const opts = { type: \"恶\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 5) opts.ignoreMissPenalty = true\n  const r = damage(t, p, opts)\n  if (r.hit && ring >= 3) {\n    if (!save(t, \"感知\").ok) {\n      status(t, \"恍惚\", 2)\n      if (ring >= 6) status(t, \"失能\", 1)\n    }\n  }\n}\nhint(\"突袭：1 反应 + 3m 移动力（5 环 4m），在目标攻击/施负面效果/（4 环）治疗增益前突进至触及内，不招致借机；可能使目标受威胁或拦截攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tuo-luo-qiu",
    "name": "陀螺球",
    "description": "1 环 70→140（钢物理钝击，3m，4 环 4m；1 动作 + 3m 移动力）：敏捷属性低于目标则伤害修正 +0.5；2 环可原地旋转攻击触及内所有目标（修正 -1）；3 环可专注旋转至多 1 分钟（移动不招致借机、力量豁免优势，其他目标回合开始或首次进入触及敏捷豁免失败受同环位伤害）；6 环单体攻击体质失败昏迷 1 回合、专注范围触及 +1.5m 且不伤友方。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "敏捷更低",
        "label": "你的敏捷属性值小于目标（伤害修正 +0.5）",
        "type": "bool",
        "default": false
      },
      {
        "key": "原地旋转",
        "label": "2 环：不移动，改为攻击触及内所有其他目标（修正 -1）",
        "type": "bool",
        "default": false
      },
      {
        "key": "保持专注",
        "label": "3 环：攻击后对本招式保持专注至多 1 分钟（旋转状态）",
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
        "name": "陀螺旋转",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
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
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nlet mod = 敏捷更低 ? 0.5 : 0\nif (ring >= 2 && 原地旋转) mod -= 1\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"钢\", aspect: \"钝击\", modifier: mod, ignoreMissPenalty: ring >= 4, upcastBonus: false })\n  if (ring >= 6 && r.hit && targets.length === 1 && !t.hasStatus(\"昏迷\")) {\n    if (!save(t, \"体质\").ok) status(t, \"昏迷\", 1)\n  }\n}\nif (ring >= 3 && 保持专注) {\n  concentrate(caster)\n  status(caster, \"陀螺旋转\", 10)\n  hint(\"陀螺球 3 环专注：保持旋转（移动不招致借机攻击、力量豁免优势，移动力消耗增加 1 倍，不能用大部分招式/跳跃/投掷/道具）；其他目标回合开始或每回合首次进入你触及范围时敏捷豁免，失败受 \" + p + \" 威力钢物理钝击并停止移动，成功修正 -2；可随时无消耗解除专注，陷入束缚则中断。\")\n}\nif (ring >= 5) hint(\"5 环：专注期间移动力消耗不再额外相加。\")\nif (ring >= 6) hint(\"6 环：专注期间伤害范围为你的触及范围 +1.5m 且不再伤害友方。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && target.hasStatus(\"陀螺旋转\")) {\n  removeStatus(target, \"陀螺旋转\")\n  hint(\"陀螺球专注结束：旋转停止。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wei-ye",
    "name": "胃液",
    "description": "4 环 1 动作（12m 目标点半径 1.5m，5 环 3m）：敏捷豁免失败（6 环劣势）进入「胃液」1 分钟：腐蚀不自然减少，每回合开始受 70→85 威力酸物理穿刺伤害（用特攻）并 +6 层腐蚀（6 环 +8 腐蚀 +8 溶解），魅力检定/豁免劣势且无法用反应；每回合开始受伤后可再敏捷豁免移除；入净水或被 ≥本环位水属性攻击移除。",
    "meta": {
      "ring": 4,
      "power": 70,
      "elemType": "酸",
      "psType": "物理",
      "costPP": 120
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "胃液",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "abilityCheckMdf": {
          "魅力": -1
        },
        "abilitySaveMdf": {
          "魅力": -1
        }
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (t.code === caster.code) continue\n  if (!save(t, \"敏捷\", { dis: ring >= 6 ? 1 : 0 }).ok) status(t, \"胃液\", 10)\n}\nhint(\"胃液：半径 \" + (ring >= 5 ? 3 : 1.5) + \"m 内所有目标（请选中）；每回合开始受酸物理穿刺伤害并 +6 层腐蚀（6 环 8 层腐蚀 +8 溶解）；入净水或受 ≥\" + ring + \" 环水属性攻击移除（请手动处理）。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.hasStatus(\"胃液\")) {\n  const p = [0, 0, 0, 0, 70, 80, 85][ring] || 70\n  damage(target, p, { type: \"酸\", aspect: \"穿刺\", attack: \"特攻\", noAttackRoll: true, upcastBonus: false })\n  status(target, \"腐蚀\", ring >= 6 ? 8 : 6)\n  if (ring >= 6) status(target, \"溶解\", 8)\n  if (save(target, \"敏捷\", { dis: ring >= 6 ? 1 : 0 }).ok) removeStatus(target, \"胃液\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xi-qu-quan",
    "name": "吸取拳",
    "description": "2 环 85→130 格斗物理钝击（触及）：有效伤害 50% 回复 HP；3 环可选不回复改为对自身造成同威力无属性特殊伤害（物攻，修正 -2，不触发专注豁免、无视护盾）且本招式修正 +1；4 环回复前目标体质豁免失败则回复 75% 并使目标 +3 层看破（3 环自伤时目标豁免劣势）；5 环 HP ≤25% 时 +1 优势；6 环可改为等量护盾，且与上次选择不同则暴击阈值 -1 与 +1 优势。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "扣除自HP",
        "label": "3 环：不吸取 HP，改为对自身造成无属性特殊伤害（物攻，修正 -2），本招式伤害修正 +1",
        "type": "bool",
        "default": false
      },
      {
        "key": "转为护盾",
        "label": "6 环：将回复量改为等量护盾",
        "type": "bool",
        "default": false
      },
      {
        "key": "上次选择不同",
        "label": "6 环：本次吸取/扣血的选择与上次使用本招式时不同（暴击阈值 -1 且 +1 优势）",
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
        "code": "const p = [0, 0, 85, 100, 115, 125, 130][ring] || 85\nconst useSelf = ring >= 3 && 扣除自HP\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"格斗\", aspect: \"钝击\", upcastBonus: false }\n  if (useSelf) opts.modifier = 1\n  let advN = 0\n  if (ring >= 5 && caster.hpRatio <= 0.25) advN += 1\n  if (ring >= 6 && 上次选择不同) { advN += 1; opts.critThreshold = 19 }\n  if (advN > 0) opts.adv = advN\n  const r = damage(t, p, opts)\n  if (r.damage <= 0) continue\n  if (useSelf) {\n    damage(caster, p, { type: \"无属性\", attack: \"物攻\", def: \"特防\", noAttackRoll: true, modifier: -2, upcastBonus: false })\n    hint(\"吸取拳：改为对自身造成 \" + p + \" 威力无属性特殊伤害（物攻，修正 -2；不触发专注豁免、无视护盾），本招式伤害修正 +1。\")\n    if (ring >= 4 && !save(t, \"体质\", { dis: 1 }).ok) status(t, \"看破\", 3)\n  } else {\n    let ratio = 0.5\n    if (ring >= 4) {\n      if (!save(t, \"体质\").ok) { ratio = 0.75; status(t, \"看破\", 3) }\n    }\n    const amt = Math.floor(r.damage * ratio)\n    if (amt > 0) {\n      if (ring >= 6 && 转为护盾) { shield(caster, amt, true); hint(\"吸取拳：回复量 \" + amt + \" 转为等量护盾。\") }\n      else { heal(caster, amt); hint(\"吸取拳：有效伤害 \" + r.damage + \" → 回复 HP \" + amt + \"。\") }\n    }\n  }\n}\nif (ring >= 5) hint(\"5 环起：可用 1 个攻击动作施放本招式；HP 不多于 25% 时本招式 +1 优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xi-fa-kong-jian",
    "name": "戏法空间",
    "description": "3 环（每短休 1 次）1 动作：使自身与 30m 内（迷宫房间内为整个房间）生物获得「戏法空间」状态（仅下一轮生效）：受影响生物之间先攻顺序颠倒并在原先攻位置重排。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "超能力",
      "costPP": 90,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "戏法空间",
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
        "code": "status(caster, \"戏法空间\", 1)\nfor (const t of targets) {\n  if (t.code !== caster.code) status(t, \"戏法空间\", 1)\n}\nremind(\"戏法空间（下一轮生效）\", \"所有带「戏法空间」状态的生物在下一轮先攻顺序颠倒，并在原先攻顺序位置重排（例如 AB1C234DEF → FE1D234CBA）；已记录「戏法空间」状态 1 回合。\", { turns: 1, unit: \"round\" })\nhint(\"戏法空间：30m 内（迷宫房间内为整个房间）所有目标（请选中，含友方）；下一轮先攻顺序反转仅在带状态者之间进行，请手动调整先攻列表。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xin-yue-wu",
    "name": "新月舞",
    "description": "2 环 90→150 超能力治疗：1 动作 + 3m 移动力，自身 3m 内所有友方（不含自己）将次级复原术范围对应持续状态变为 15 层累积状态，然后驱散该范围累积状态各 5 层；治疗 90→150，溢出转护盾；使用后自身陷入无法被驱散的 2 回合昏迷。3 环受治疗者获 5 层祝福；4 环每短休一次可选隐形术（无专注 10 回合）；5 环改为高等复原术范围；6 环额外使一项低于基准的弱化恢复 30，可选高等隐形术。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "超能力",
      "costPP": 60
    },
    "params": [
      {
        "key": "隐形选择",
        "label": "4 环/6 环：受治疗目标选择获得隐形（无专注 10 回合；6 环高等隐形）",
        "type": "bool",
        "default": false
      },
      {
        "key": "恢复能力",
        "label": "6 环：选择恢复的能力项（物攻/物防/特攻/特防）",
        "type": "string",
        "default": "物攻"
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nresource(caster, \"mov\", -3)\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  heal(t, p, {})\n  if (ring >= 3) status(t, \"祝福\", 5)\n  if (ring >= 4 && 隐形选择) {\n    status(t, \"隐形\", 10)\n    hint(t.name + \"：获得\" + (ring >= 6 ? \"高等隐形术\" : \"隐形术\") + \"效果（无需专注，持续至多 10 回合）。\")\n  }\n  if (ring >= 6) {\n    const st = String(恢复能力 || \"物攻\")\n    const cur = levelOf(t, st)\n    const base = levelBaseOf(t, st)\n    if (cur < base) levelMod(t, st, Math.min(30, base - cur))\n  }\n}\nstatus(caster, \"昏迷\", 2)\nhint(\"新月舞：消耗 1 动作 + 3m 移动力；3m 内所有友方（不含自己）治疗 \" + p + \" 威力（溢出转为护盾，请手动结算）；\" + (ring >= 5 ? \"高等复原术\" : \"次级复原术\") + \"范围内持续状态先转为对应 15 层累积状态、再各驱散 5 层（请手动处理）。你陷入无法被驱散的 2 回合昏迷。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xin-yue-wu-chuan-qi-dong-zuo",
    "name": "新月舞：传奇动作",
    "description": "10 环：1 动作 + 3m 移动力，自身 1km 内友方（不含自己）驱散自然环境或不高于 9 环法术施加的负面状态；10 环以上来源逐个 DC 25+2×环位 感知检定驱散；治疗 225 威力（溢出转护盾），接下来 1 分钟所有豁免自动成功；获得高等隐形与 100 层「快速回复」（每层回合开始回复 1 HP，持续 1 分钟）；1km 内敌方感知豁免失败陷入 24 小时不可驱散睡眠，成功则 1 分钟睡眠；每次使用获得 1 层不可驱散力竭（长休 -1）。",
    "meta": {
      "ring": 10,
      "power": 225,
      "elemType": "超能力",
      "costPP": 300
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "快速回复",
        "accumulate": true,
        "stack": 100,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      },
      {
        "name": "力竭",
        "accumulate": false,
        "stack": 1,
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
        "code": "resource(caster, \"mov\", -3)\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (isAlly(caster, t)) {\n    heal(t, 225, {})\n    status(t, \"快速回复\", 100)\n    status(t, \"隐形\", 10)\n    hint(t.name + \"：驱散友方 1km 内负面状态（自然环境或 ≤9 环来源直接驱散；≥10 环来源需逐个 DC 25+2×环位 感知检定，请手动处理）；治疗 225 威力（溢出转护盾），接下来 1 分钟所有豁免自动成功；获得高等隐形术与 100 层「快速回复」（每层回合开始回复 1 HP，持续 1 分钟）。\")\n  } else {\n    if (!save(t, \"感知\").ok) status(t, \"睡眠\", 100)\n    else status(t, \"睡眠\", 10)\n    hint(t.name + \"：敌方 1km 内——感知豁免失败陷入 24 小时不可驱散睡眠；成功则 1 分钟睡眠（请手动管理不可驱散与时长）。\")\n  }\n}\nstatus(caster, \"力竭\", 1)\nhint(\"新月舞：传奇动作——范围 1km 内友方与敌方（请选中）；每次使用使你获得 1 层无法被驱散的力竭（长休后 -1 层）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xue-beng",
    "name": "雪崩",
    "description": "2 环 90→150（冰物理钝击，12m 受威胁，1 动作）：布置「雪崩预警区」与「雪崩袭击区」（各 3m，5 环 5m，敌方不可见，最多 1 分钟且生效一次后消失）；预警区目标受击则袭击区雪崩：敏捷豁免失败受伤害，成功 -2（触发攻击者在袭击区内则劣势且 +1）；3 环给予预警区友方同威力护盾（冰，魅力，修正 -4，6 环 -2）；4 环失败倒地；6 环目标获 2 层寒冷、袭击区变困难地形。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "冰",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "触发雪崩",
        "label": "预警区目标已被攻击触发：对列表中袭击区内目标结算雪崩（取消勾选则仅布置区域）",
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nconst rad = ring >= 5 ? 5 : 3\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: caster.x, y: caster.y }\nzone.create({ name: \"雪崩袭击区\", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })\nhint(\"雪崩：布置「雪崩预警区」与「雪崩袭击区」（半径 \" + rad + \"m，敌方不可见，最多 1 分钟且生效一次后消失）；预警区内任意目标受到攻击时触发袭击区雪崩。\")\nif (触发雪崩) {\n  for (const t of targets) {\n    const sv = save(t, \"敏捷\")\n    const r = damage(t, p, { type: \"冰\", aspect: \"钝击\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n    if (ring >= 4 && !sv.ok) status(t, \"倒地\", 1)\n    if (ring >= 6) status(t, \"寒冷\", 2)\n  }\n}\nif (ring >= 3) {\n  for (const t of targets) {\n    if (t.code === caster.code || isAlly(caster, t)) shield(t, p, { power: true, type: \"冰\", mod: \"魅力\", modifier: ring >= 6 ? -2 : -4 })\n  }\n  hint(\"3 环：给予预警区内友方 \" + p + \" 威力护盾（冰，魅力，修正 \" + (ring >= 6 ? \"-2\" : \"-4\") + \"）。\")\n}\nif (ring >= 6) hint(\"6 环：受雪崩伤害的目标获得 2 层寒冷；袭击区被积雪掩埋视为困难地形（至手动解除或重设）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ya-kong-lie-zhan",
    "name": "亚空裂斩",
    "description": "3 环 100→130 龙特殊挥砍（自身前方 1m 宽 12m，6 环宽 1–3m）：敏捷豁免失败受伤，成功修正 -2；产生持续 5 回合「空间裂缝」区域（最多 1 处，6 环 3 处）：裂缝内外互相隔绝，跨裂缝伤害/治疗/护盾修正 -2 且目标检定豁免优势；4 环失败者额外魅力豁免失败则束缚 1 回合（无法常规解除）；5 环对裂缝内目标额外 +1 优势且暴击掷骰 +5。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "宽度",
        "label": "6 环：能量斩切宽度（1–3m）",
        "type": "number",
        "default": 1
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
        "code": "const p = [0, 0, 0, 100, 110, 120, 130][ring] || 100\nconst w = Math.max(1, Math.min(3, Number(宽度) || 1))\nhint(\"亚空裂斩：前方 \" + (ring >= 6 ? \"1–3m（当前 \" + w + \"m）\" : \"1m\") + \" 宽 12m 远直线范围内所有敌人（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"龙\", aspect: \"挥砍\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok && ring >= 4 && !save(t, \"魅力\").ok) {\n    status(t, \"束缚\", 1)\n    hint(t.name + \"：被空间束缚 1 回合（无法通过常规手段解除，如力量豁免或队友协助）。\")\n  }\n}\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"空间裂缝\", radius: Math.max(0.5, w / 2), center: centerPt, rounds: 5, maxPerOwner: ring >= 6 ? 3 : 1 })\nhint(\"亚空裂斩：已生成「空间裂缝」（持续 5 回合，普通场地状态，最多 \" + (ring >= 6 ? \"3\" : \"1\") + \" 处）。裂缝内为独立空间：可自由进出移动并无视外部非生物障碍；效应点位于裂缝内无法影响裂缝外目标，反之亦然；施法者与目标分处内外时双方所有伤害/治疗/护盾修正 -2 且目标检定豁免优势。裂缝消失时内部目标回到对应位置（被占则移至最近空位），在裂缝内使用本招式不会产生新裂缝。\" + (ring >= 5 ? \"5 环：对处于裂缝内的目标本招式额外 +1 优势且暴击掷骰 +5。\" : \"\") + (ring >= 6 ? \"6 环：友方在裂缝内可消耗等于两点直线距离的移动力传送至另一片裂缝（不触发借机攻击）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-shi-da-mo",
    "name": "岩石打磨",
    "description": "1 环（每短休 1 次，2 环 2 次、4 环 3 次，1 动作，自身）：移动力 +4m（3 环 +6m、5 环 +8m）持续 1 分钟；使用前可使物攻/物防/特攻/特防弱化朝基准回归至多 25 层（6 环 70 层，每 5 层一档）；3 环可移除自身直接的回避下降与移动力下降状态。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "岩石",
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
        "key": "弱化回归",
        "label": "使用前使物攻/物防/特攻/特防弱化朝基准回归的层数（0–25，6 环 0–70，按 5 层一档）",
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
        "name": "岩石打磨·轻身4",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 4
      },
      {
        "name": "岩石打磨·轻身6",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 6
      },
      {
        "name": "岩石打磨·轻身8",
        "accumulate": false,
        "stack": 10,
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
        "code": "const mov = ring >= 5 ? 8 : ring >= 3 ? 6 : 4\nconst cap = ring >= 6 ? 70 : 25\nlet reg = Math.max(0, Math.min(cap, Math.floor((Number(弱化回归) || 0) / 5) * 5))\nlet healed = 0\nfor (const stat of [\"物攻\", \"物防\", \"特攻\", \"特防\"]) {\n  if (reg <= 0) break\n  const cur = levelOf(caster, stat)\n  const base = levelBaseOf(caster, stat)\n  if (cur < base) {\n    const step = Math.min(reg, base - cur)\n    levelMod(caster, stat, step)\n    reg -= step\n    healed += step\n  }\n}\nconst stName = mov === 8 ? \"岩石打磨·轻身8\" : mov === 6 ? \"岩石打磨·轻身6\" : \"岩石打磨·轻身4\"\nstatus(caster, stName, 10)\nhint(\"岩石打磨：移动力 +\" + mov + \"m，持续 1 分钟；已使能力弱化向基准回归 \" + healed + \" 层。\" + (ring >= 3 ? \"3 环：使用前可移除自身所有直接的回避下降与移动力下降状态（请手动移除）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-shi-pao",
    "name": "岩石炮",
    "description": "5 环 200（6 环 215）岩石物理钝击（12m 受威胁，路径 3m 宽 + 落点 5m 范围）：敏捷豁免失败受伤、成功修正 -2；爆炸范围获得 5 层沙尘暴 5 回合；使用后自身失能 2 回合（无法驱散）；6 环不伤友方，失败 +10 层干燥并倒地、成功 5 层干燥。",
    "meta": {
      "ring": 5,
      "power": 200,
      "elemType": "岩石",
      "psType": "物理",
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
        "code": "const p = ring >= 6 ? 215 : 200\nhint(\"岩石炮：12m 内指定点（路径 3m 宽及落点 5m 范围内所有目标，重叠不累加，请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 6 && isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"岩石\", aspect: \"钝击\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (ring >= 6) {\n    if (!sv.ok) { status(t, \"干燥\", 10); status(t, \"倒地\", 1) }\n    else status(t, \"干燥\", 5)\n  }\n}\nenv.set(\"沙尘暴\", 5)\nstatus(caster, \"失能\", 2)\nhint(\"岩石炮：爆炸范围内获得 5 层沙尘暴，持续 5 回合；使用后自身陷入失能 2 回合（无法被驱散）。\" + (ring >= 6 ? \"6 环：不对友方造成伤害；路径上命中的目标若力量豁免（劣势）失败则被岩石带至目标点，并在爆炸时统一结算敏捷豁免与伤害；失败者 +10 层干燥并倒地，成功者 +5 层干燥。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-shui",
    "name": "盐水",
    "description": "1 环 50→110 水特殊（6m 目标点半径 2m，3 环 3m、5 环 4m）：目标 HP ≤ 50% 时伤害修正 +1（4 环 +2）；2 环体质豁免失败 2 层潮湿；6 环 HP ≤ 50% 额外体质失败昏迷 1 回合（≤25% 豁免劣势）。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "水",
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
        "code": "const p = [0, 50, 70, 80, 90, 100, 110][ring] || 50\nconst rad = ring >= 5 ? 4 : ring >= 3 ? 3 : 2\nfor (const t of targets) {\n  const ratio = t.hp / Math.max(1, t.maxHP)\n  let mod = 0\n  if (ratio <= 0.5) mod = ring >= 4 ? 2 : 1\n  damage(t, p, { type: \"水\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (ring >= 2) {\n    if (!save(t, \"体质\").ok) {\n      status(t, \"潮湿\", 2)\n      if (ring >= 6 && ratio <= 0.5) {\n        const dis = ratio <= 0.25 ? 1 : 0\n        if (!save(t, \"体质\", { dis: dis }).ok) status(t, \"昏迷\", 1)\n      }\n    }\n  }\n}\nhint(\"盐水：目标点周围 \" + rad + \"m 内所有目标（请选中）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yang-gong",
    "name": "佯攻",
    "description": "1 环附赠（触及）：对本回合下一次近战普通攻击前虚晃——目标智力豁免失败则该次近战普通攻击命中减值无效且获得优势，成功则获得劣势（2 环起不再获得劣势）；4 环起失败时本回合剩余对该目标的所有近战普通攻击均生效。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "格斗",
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
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"智力\").ok) {\n    nextAttackMod(caster, { adv: 1, ignoreMissPenalty: true, uses: ring >= 4 ? 5 : 1 })\n    hint(t.name + \" 智力豁免失败：你本回合\" + (ring >= 4 ? \"剩余时间对该目标的所有\" : \"下一次\") + \"近战普通攻击命中减值无效且获得优势。\")\n  } else if (ring < 2) {\n    nextAttackMod(caster, { dis: 1, uses: 1 })\n    hint(t.name + \" 智力豁免成功：你下一次对该目标的近战普通攻击获得劣势。\")\n  } else {\n    hint(t.name + \" 智力豁免成功：2 环起该次近战普通攻击不受影响（无劣势）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yi-ya-huan-ya",
    "name": "以牙还牙",
    "description": "1 环反应（每短休可用次数 = 环位）：被触及内生物的攻击命中后反击，造成 60（3 环 100，每环 +5）恶物理伤害，视为近战普通攻击；3 环起若目标在触及外但 6m 内可用远程武器反击（临时远程武器）。",
    "meta": {
      "ring": 1,
      "power": 60,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "远程反击",
        "label": "3 环：目标在触及外但 6m 内，用远程武器反击",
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
        "code": "const p = ring >= 3 ? 100 + 5 * (ring - 3) : 60\nfor (const t of targets) {\n  damage(t, p, { type: \"恶\", aspect: \"钝击\", upcastBonus: false })\n}\nhint(\"以牙还牙：\" + (远程反击 && ring >= 3 ? \"远程武器反击视为一次远程武器普通攻击（无远程武器时视为临时无特效远程武器）。\" : \"反击视为一次近战徒手或近战武器普通攻击（伤害性相与施法关键属性随武器/身体部位变化）。\") + \"每短休可用次数等于环位（永久升环每环威力 +5）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yi-nian-tou-chui",
    "name": "意念头锤",
    "description": "1 环 85→175 超能力物理钝击（触及）：智力豁免失败 2 层困惑（5 环 5 层）；2 环可选力量/智力施法（智力按特攻结算）；3 环攻击后无论命中均获得同威力超能力护盾（体质），但伤害修正 -4（6 环 -2）；4/6 环拥有该护盾时视为特防 +25/+35。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "超能力",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "智力施法",
        "label": "2 环：改为智力施法（伤害按特攻结算）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst useInt = ring >= 2 && 智力施法\nconst mod = ring >= 3 ? (ring >= 6 ? -2 : -4) : 0\nfor (const t of targets) {\n  const opts = { type: \"超能力\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n  if (useInt) opts.attack = \"特攻\"\n  const r = damage(t, p, opts)\n  if (r.hit && !save(t, \"智力\").ok) status(t, \"困惑\", ring >= 5 ? 5 : 2)\n}\nif (ring >= 3) {\n  shield(caster, p, { power: true, type: \"超能力\", mod: \"体质\" })\n  hint(\"意念头锤：获得 \" + p + \" 威力超能力护盾（体质）；本次伤害修正 \" + mod + \"。\" + (ring >= 4 ? \"拥有该护盾时视为特防 +\" + (ring >= 6 ? 35 : 25) + \"（请手动应用或记录）。\" : \"\"))\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yin-xing-yan",
    "name": "隐形岩",
    "description": "1 环（岩石，6m，1 动作）：布置 1m 见方隐形岩区域（普通场地，敌方不可见）；未发现时首个进入目标受 100 威力（3 环 200）岩石物理穿刺状态伤害并获 5 层干燥后显形；显形后困难地形，回合开始或首次进入敏捷豁免失败受 50 威力穿刺伤害并 2 层干燥；最多 5 片；5 环未发现受击后感知豁免失败则回合结束。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "岩石",
      "psType": "物理",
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
        "code": "const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: caster.x, y: caster.y }\nzone.create({ name: \"隐形岩\", radius: 1, center: centerPt, maxPerOwner: 5 })\nhint(\"隐形岩：1m×1m×1m 区域（敌方不可见，需对抗你的施法属性技术检定才能发现，每个目标对每片只能检定一次；放在敌人占据空间则隐形判定默认失败）；未发现时首个进入目标受 \" + (ring >= 3 ? 200 : 100) + \" 威力岩石物理穿刺状态伤害并获 5 层干燥，随后显形；显形后困难地形，回合开始或首次进入敏捷豁免失败受 50 威力岩石物理穿刺状态伤害并获 2 层干燥；最多同时 5 片。\")\nif (ring >= 5) hint(\"5 环：未发现时受击目标若感知豁免失败则其回合立即结束（冲刺中被原地打断）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ying-zi-tou-xi",
    "name": "影子偷袭",
    "description": "0 环戏法（3m）：30 威力幽灵物理钝击，视为近战普通攻击；消耗等量移动力传送至目标周围 1.5m 内任意未被占据空间（不触发借机）；目标与施法者同处于一片相连的 ≥15 层光照不足区域时攻击范围延伸至整片区域。",
    "meta": {
      "ring": 0,
      "power": 30,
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
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, 30, { type: \"幽灵\", aspect: \"钝击\", upcastBonus: false })\n}\nhint(\"影子偷袭：3m 内目标；消耗等量移动力传送至目标周围 1.5m 内任意未被占据空间（不触发借机攻击）；视为一次近战普通攻击；若你与目标同处于相连的 ≥15 层光照不足区域（非自然黑暗），攻击范围延伸至整片区域。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yong-niao-meng-gong",
    "name": "勇鸟猛攻",
    "description": "4 环 145（6 环 165）飞行物理钝击（6m 直线突击，攻击动作）：命中第一个目标后自身受同威力无属性物理钝击（修正 -4）；5 环可继续冲锋多目标，每次额外 -2（反伤同步叠加），修正 ≤-4 必须停；6 环每次额外 -1，且每次自伤使下一次本招式伤害修正 +0.5（最多 +4）。",
    "meta": {
      "ring": 4,
      "power": 145,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 120
    },
    "params": [
      {
        "key": "撞击次数",
        "label": "5 环起：本次突击撞到的目标数（按列表顺序取目标）",
        "type": "number",
        "default": 1
      },
      {
        "key": "自伤累计修正",
        "label": "6 环：此前自伤累计获得的伤害修正层数（每层 +0.5，最多 8 层即 +4）",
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
        "code": "const p = ring >= 6 ? 165 : 145\nconst want = ring >= 5 ? Math.max(1, Number(撞击次数) || 1) : 1\nconst n = Math.min(targets.length, want)\nconst per = ring >= 6 ? -1 : -2\nconst bonus = ring >= 6 ? 0.5 * Math.min(8, Math.max(0, Number(自伤累计修正) || 0)) : 0\nfor (let i = 0; i < n; i++) {\n  const t = targets[i]\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const r = damage(t, p, { type: \"飞行\", aspect: \"钝击\", modifier: per * i + bonus, upcastBonus: false })\n  if (r.hit) {\n    damage(caster, p, { type: \"无属性\", aspect: \"钝击\", noAttackRoll: true, modifier: -4 + per * i + bonus, upcastBonus: false })\n    if (ring >= 5 && per * (i + 1) <= -4) { hint(\"勇鸟猛攻：伤害修正累计已达 \" + (per * (i + 1)) + \"（≤ -4）→ 必须停止突击。\"); break }\n  }\n}\nhint(\"勇鸟猛攻：直线突击 6m 内第一个目标（列表第一个）并停在目标身旁，不招致周围目标借机攻击；命中后自身受到同威力无属性物理钝击反伤（修正 -4）。\" + (ring >= 5 ? \"5 环起可继续冲锋多个目标（每次额外 -2，反伤同步叠加）。\" : \"\") + (ring >= 6 ? \"6 环：每次自伤使你的下一次本招式伤害修正 +0.5（最多 +4）；你的回合开始时若你直到上个回合开始未使用本招式则该修正 -2（至少 0）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yu-qi",
    "name": "羽栖",
    "description": "1 环 115→200 飞行治疗（自身）：降落休息治疗；直到下回合开始失去飞行、视为站立地面；2 环可额外附赠动作结束回合（修正 +1）；3/6 环低于基准能力向基准 +10/+20；4 环可维持状态（每环 15 PP 再治疗）；5 环可不降落（修正 -2 且仅治疗）；6 环下回合 +1 倍移动力、敏捷豁免优势。",
    "meta": {
      "ring": 1,
      "power": 115,
      "elemType": "飞行",
      "costPP": 30
    },
    "params": [
      {
        "key": "不降落",
        "label": "5 环：不降落使用（治疗修正 -2，不触发其他效果）",
        "type": "bool",
        "default": false
      },
      {
        "key": "附赠结束回合",
        "label": "2 环：额外消耗 1 附赠动作并在治疗后结束本回合（治疗修正 +1）",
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
        "code": "const p = [0, 115, 130, 155, 175, 190, 200][ring] || 115\nif (ring >= 5 && 不降落) {\n  heal(caster, p, { modifier: -2 })\n  hint(\"羽栖（5 环不降落）：仅治疗（修正 -2），不触发失去飞行等效果。\")\n} else {\n  let mod = 0\n  if (ring >= 2 && 附赠结束回合) { mod = 1; resource(caster, \"bonusAction\", -1) }\n  heal(caster, p, { modifier: mod })\n  if (ring >= 3) {\n    const step = ring >= 6 ? 20 : 10\n    for (const st of [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]) {\n      const cur = levelOf(caster, st)\n      const base = levelBaseOf(caster, st)\n      if (cur < base) levelMod(caster, st, Math.min(step, base - cur))\n    }\n  }\n  if (ring >= 6) hint(\"羽栖（6 环）：下回合开始额外获得 1 倍移动力，且至下下回合开始敏捷豁免优势。\")\n  if (ring >= 2 && 附赠结束回合) hint(\"羽栖（2 环）：已消耗 1 附赠动作，治疗后立即结束你的回合。\")\n  hint(\"羽栖：治疗 \" + p + \" 威力；直到你下回合开始视为站立在地面，失去飞行能力与飞行属性抗性/易伤。4 环可维持状态（每回合 15 PP 再治疗，不能主动移动）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhen-cang",
    "name": "珍藏",
    "description": "2 环 110（4 环 150、6 环 175）一般物理钝击/穿刺/挥砍或特殊伤害（触及；可选 12m 受威胁修正 -1）：需已记录 3 个（4 环起 4 个）d4 骰数；三骰各不相同修正 -2、三骰相同修正 +2；6 环可改无属性/有 STAB 属性，四骰全同可消耗 4 骰使总计 +4、命中减值无效、原始掷骰至少 10，或攻击周围 3m 全体。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "骰子a",
        "label": "记录的第一个 d4 骰值（1–4；0=尚未记录）",
        "type": "number",
        "default": 0
      },
      {
        "key": "骰子b",
        "label": "记录的第二个 d4 骰值（1–4）",
        "type": "number",
        "default": 0
      },
      {
        "key": "骰子c",
        "label": "记录的第三个 d4 骰值（1–4）",
        "type": "number",
        "default": 0
      },
      {
        "key": "远距",
        "label": "改为 12m（受威胁），伤害修正 -1",
        "type": "bool",
        "default": false
      },
      {
        "key": "特殊伤害",
        "label": "改为一般属性特殊伤害（使用特攻）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环属性",
        "label": "6 环：选择无属性或拥有 ≥+30 STAB 的属性（默认一般）",
        "type": "string",
        "default": "一般"
      },
      {
        "key": "四骰全同",
        "label": "6 环：4 个 d4 骰全相同，消耗 4 骰获得额外效果",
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
        "code": "const p = ring >= 6 ? 175 : ring >= 4 ? 150 : 110\nconst a = Math.floor(Number(骰子a) || 0)\nconst b = Math.floor(Number(骰子b) || 0)\nconst c = Math.floor(Number(骰子c) || 0)\nif (a < 1 || b < 1 || c < 1) {\n  hint(\"珍藏：尚未记录至少 3 个 d4 骰数，无法使用（请在战斗中消耗攻击/附赠/反应使用种族招式或职业法术后投掷 d4 记录，最多 3/4 个）。\")\n} else {\n  let mod = 0\n  let allSame = false\n  if (a === b && b === c) { mod = 2; allSame = true }\n  else if (a !== b && b !== c && a !== c) mod = -2\n  if (ring >= 6 && 四骰全同) { mod += 2; allSame = true }\n  if (远距) mod -= 1\n  const special = Boolean(特殊伤害)\n  const elem = ring >= 6 ? String(六环属性 || \"一般\") : \"一般\"\n  for (let i = 0; i < targets.length; i++) {\n    const t = targets[i]\n    const opts = { type: elem, modifier: mod, upcastBonus: false }\n    if (special) opts.attack = \"特攻\"\n    else opts.aspect = \"钝击\"\n    if (ring >= 6 && 四骰全同) { opts.ignoreMissPenalty = true; opts.naturalFloor = 10 }\n    if (!special) opts.attack = \"物攻\"\n    damage(t, p, opts)\n  }\n  hint(\"珍藏：骰值 \" + a + \"/\" + b + \"/\" + c + (ring >= 4 ? \"/\" + Math.floor(Number(骰子c) || 0) : \"\") + \" → 伤害修正 \" + mod + (allSame ? \"（同值）\" : \"\") + \"；使用后请清空记录的 d4 骰数\" + (ring >= 6 && 四骰全同 ? \"（可改为攻击周围 3m 全体，请手动选目标）。\" : \"。\"))\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhen-kong-bo",
    "name": "真空波",
    "description": "戏法：1 动作 12m（受威胁），35 威力格斗特殊伤害（用物攻），智力豁免失败 1 层看破。",
    "meta": {
      "ring": 0,
      "power": 35,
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
        "code": "for (const t of targets) {\n  const r = damage(t, 35, { type: \"格斗\", attack: \"物攻\", upcastBonus: false })\n  if (r.hit && !save(t, \"智力\").ok) status(t, \"看破\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhen-qi-tan",
    "name": "真气弹",
    "description": "3 环（每短休 1 次，6 环改 5 回合冷却）180→230 格斗特殊（12m 目标点半径 3m，蓄力后 5m）：敏捷豁免失败受伤并特防 -35/-55（5 环成功也 -25；蓄力 -70/-40），成功 -2；攻击具劣势；4 环可专注蓄力 2 回合，蓄力后附赠动作投掷（自然掷骰至少 10、豁免劣势）；6 环不伤友方、可传递真气每 30 PP +0.4 修正（最多 +2.4，≥+2 时自然掷骰至少 15）。",
    "meta": {
      "ring": 3,
      "power": 180,
      "elemType": "格斗",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "蓄力",
        "label": "4 环：不投掷，专注蓄力（至多 2 回合）",
        "type": "bool",
        "default": false
      },
      {
        "key": "蓄力释放",
        "label": "4 环：投掷已蓄力的真气弹（范围 5m，自然掷骰至少 10，目标豁免劣势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "传递真气",
        "label": "6 环：已传递的真气份数（每份 30 PP → 伤害修正 +0.4）",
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
        "code": "const p = [0, 0, 0, 180, 200, 220, 230][ring] || 180\nif (ring >= 4 && 蓄力 && !蓄力释放) {\n  concentrate(caster)\n  hint(\"真气弹：专注蓄力至多 2 回合；下回合可用 1 附赠动作（不耗 PP）投掷：范围 5m、原始掷骰至少 10、目标敏捷豁免劣势；专注超时或被打断则随机方向 1d12m 发射并获得强化效果。\")\n} else {\n  const charged = ring >= 4 && 蓄力释放\n  const units = ring >= 6 ? Math.max(0, Math.floor(Number(传递真气) || 0)) : 0\n  const bonus = Math.min(2.4, units * 0.4)\n  const mod = Math.round(bonus * 10) / 10\n  for (const t of targets) {\n    if (ring >= 6 && (t.code === caster.code || isAlly(caster, t))) continue\n    const sv = charged ? save(t, \"敏捷\", { dis: 1 }) : save(t, \"敏捷\")\n    damage(t, p, { type: \"格斗\", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })\n    if (!sv.ok) {\n      levelMod(t, \"特防\", ring >= 5 ? (charged ? -70 : -55) : -35)\n    } else if (ring >= 5) {\n      levelMod(t, \"特防\", charged ? -40 : -25)\n    }\n  }\n  if (charged) hint(\"真气弹（蓄力释放）：范围 5m，目标敏捷豁免劣势，伤害修正 +\" + mod + \"。\")\n  if (ring >= 6 && units > 0) hint(\"真气弹（6 环）：传递真气 \" + units + \" 份 → 伤害修正 +\" + mod + \"（达到 +2 时原始掷骰至少 15）。\")\n  if (ring >= 6) { setCooldown(caster, moveName, 5); hint(\"真气弹（6 环）：改为 5 回合冷却。\") }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-ling-fang-yu",
    "name": "指令：防御",
    "description": "2 环（每短休 1 次，3 环 2 次、5 环 3 次）：消耗 1 层「虫群」，自身物防/特防 +25（6 环 +35）；每额外消耗 1 层额外 +5；4 环起可对 12m 内除你之外一名友方使用（基础 +15，6 环 +25）。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "虫",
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
        "key": "额外虫群",
        "label": "额外消耗的「虫群」层数（每层物防/特防额外 +5）",
        "type": "number",
        "default": 0
      },
      {
        "key": "对友方",
        "label": "4 环：对 12m 内除你之外一名友方使用（基础值 +15，6 环 +25）",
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
        "code": "const extra = Math.max(0, Math.floor(Number(额外虫群) || 0))\nconst allyUse = ring >= 4 && 对友方\nconst dest = allyUse && targets.length > 0 ? targets[0] : caster\nlet base = 25\nif (allyUse) base = ring >= 6 ? 25 : 15\nelse base = ring >= 6 ? 35 : 25\nconst amt = base + extra * 5\nlevelMod(dest, \"物防\", amt)\nlevelMod(dest, \"特防\", amt)\nhint(\"指令：防御：消耗 1 层「虫群」\" + (extra > 0 ? \" + 额外 \" + extra + \" 层\" : \"\") + \" → \" + dest.name + \" 物防/特防 +\" + amt + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-ling-gong-ji",
    "name": "指令：攻击",
    "description": "2 环 35→55 虫物理穿刺（6m，4 环 12m）：消耗 1 层「虫群」，本次攻击具有优势；每额外消耗 1 层「虫群」额外攻击一次目标。",
    "meta": {
      "ring": 2,
      "power": 35,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "额外虫群",
        "label": "额外消耗的「虫群」层数（每层额外攻击一次）",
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
        "code": "const p = [0, 0, 35, 40, 45, 50, 55][ring] || 35\nconst extra = Math.max(0, Math.floor(Number(额外虫群) || 0))\nconst hits = 1 + extra\nfor (const t of targets) {\n  for (let i = 0; i < hits; i++) {\n    damage(t, p, { type: \"虫\", aspect: \"穿刺\", adv: 1, upcastBonus: false })\n  }\n}\nhint(\"指令：攻击：消耗 1 层「虫群」\" + (extra > 0 ? \" + 额外 \" + extra + \" 层\" : \"\") + \"，共进行 \" + hits + \" 次攻击（每次均具优势）；范围 \" + (ring >= 4 ? 12 : 6) + \"m。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-ling-hui-fu",
    "name": "指令：回复",
    "description": "2 环 85→130 治疗（自身；4 环起可 12m 内除你之外一名友方，远程使用修正 -1，6 环取消）：消耗 1 层「虫群」，每额外消耗 1 层使治疗修正 +1。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "虫",
      "costPP": 60
    },
    "params": [
      {
        "key": "额外虫群",
        "label": "额外消耗的「虫群」层数（每层治疗修正 +1）",
        "type": "number",
        "default": 0
      },
      {
        "key": "对友方",
        "label": "4 环：对 12m 内除你之外一名友方使用（4–5 环修正 -1）",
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
        "code": "const p = [0, 0, 85, 100, 115, 125, 130][ring] || 85\nconst extra = Math.max(0, Math.floor(Number(额外虫群) || 0))\nconst allyUse = ring >= 4 && 对友方\nlet mod = extra\nif (allyUse && ring < 6) mod -= 1\nconst dest = allyUse && targets.length > 0 ? targets[0] : caster\nif (allyUse && dest.code === caster.code) hint(\"指令：回复：对友方使用时请选择除你之外的友方目标。\")\nheal(dest, p, { modifier: mod })\nhint(\"指令：回复：消耗 1 层「虫群」\" + (extra > 0 ? \" + 额外 \" + extra + \" 层\" : \"\") + \"，治疗 \" + p + \" 威力（修正 \" + (mod >= 0 ? \"+\" : \"\") + mod + \"）→ \" + dest.name + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-cai-guang-li",
    "name": "制裁光砾",
    "description": "1 环 70→140 一般特殊钝击（6m，不受受威胁影响）：2 环起攻击能力可选物攻/特攻/物防/特防；4 环可选物理/特殊伤害；5 环可选性相（无性相/钝击/穿刺/挥砍，物理不可无性相）；6 环属性相克修正至少 +0；属性与伤害属性可随携带石板变化。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "属性",
        "label": "伤害/属性一致属性（随携带或装备的石板变化，默认一般）",
        "type": "string",
        "default": "一般"
      },
      {
        "key": "攻击能力",
        "label": "2 环起：攻击使用的能力值「物攻」/「特攻」/「物防」/「特防」",
        "type": "string",
        "default": "特攻"
      },
      {
        "key": "伤害类别",
        "label": "4 环起：选择「特殊」或「物理」伤害",
        "type": "string",
        "default": "特殊"
      },
      {
        "key": "性相",
        "label": "5 环起：伤害性相「钝击」/「无性相」/「穿刺」/「挥砍」",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst elem = String(属性) || \"一般\"\nconst atkList = [\"物攻\", \"特攻\", \"物防\", \"特防\"]\nconst atk = atkList.indexOf(String(攻击能力)) >= 0 ? String(攻击能力) : \"特攻\"\nconst phys = ring >= 4 && String(伤害类别) === \"物理\"\nconst aspList = [\"钝击\", \"无性相\", \"穿刺\", \"挥砍\"]\nconst asp = aspList.indexOf(String(性相)) >= 0 ? String(性相) : \"钝击\"\nfor (const t of targets) {\n  const opts = { type: elem, upcastBonus: false, ignoreMissPenalty: true }\n  opts.attack = atk\n  opts.def = phys ? \"物防\" : \"特防\"\n  if (ring >= 5 && asp !== \"无性相\") opts.aspect = asp\n  if (ring < 5) opts.aspect = \"钝击\"\n  damage(t, p, opts)\n}\nhint(\"制裁光砾：不受受威胁状态影响；3 环起施法属性可为六项任意属性；6 环起属性相克带来的伤害修正至少为 +0。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-yu-zhi-yuan",
    "name": "治愈之愿",
    "description": "4 环 160（5 环 175、6 环 185）超能力治疗：12m 内一点周围 4m 所有友方（含自己）受次级复原术影响（5 环高等复原）、低于基准的能力弱化向基准变化 40，并获治疗；自身陷入无法驱散昏迷 2 回合（6 环可反应施放且自身昏迷改为 1 回合）。",
    "meta": {
      "ring": 4,
      "power": 160,
      "elemType": "超能力",
      "costPP": 120,
      "actionCostByRing": {
        "6": ["action", "reaction"]
      }
    },
    "params": [
      {
        "key": "反应施放",
        "label": "6 环：改以 1 反应在友方受击前/后以其为中心施放（自身昏迷 1 回合）",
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
        "code": "const p = [0, 0, 0, 0, 160, 175, 185][ring] || 160\nconst stats = [\"物攻\", \"物防\", \"特攻\", \"特防\"]\nconst affected = [caster]\nfor (const t of targets) {\n  if (t.code !== caster.code && isAlly(caster, t)) affected.push(t)\n}\nfor (const t of affected) {\n  for (const st of stats) {\n    const cur = levelOf(t, st)\n    const base = levelBaseOf(t, st)\n    if (cur < base) levelMod(t, st, Math.min(40, base - cur))\n  }\n  heal(t, p, {})\n}\nstatus(caster, \"昏迷\", ring >= 6 && 反应施放 ? 1 : 2)\nhint(\"治愈之愿：12m 内一点周围 4m 所有友方（含你）受\" + (ring >= 5 ? \"高等复原术\" : \"次级复原术\") + \"影响、弱化能力向基准恢复 40、治疗 \" + p + \" 威力；你陷入无法被驱散的昏迷 \" + (ring >= 6 && 反应施放 ? 1 : 2) + \" 回合。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhong-ji-chong-ji",
    "name": "终极冲击",
    "description": "5 环 200（6 环 230）一般物理钝击（12m 冲锋主目标，不招致借机）：主目标倒地，体质豁免（劣势）失败且非失能则失能 1 回合；路径敌人敏捷豁免失败受伤（修正 -2，体质豁免优势）；自身失能 2 回合（不可驱散）；6 环可选强击：攻击优势，失败且非昏迷改为昏迷 1 回合，自身改为昏迷 2 回合。",
    "meta": {
      "ring": 5,
      "power": 200,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 150
    },
    "params": [
      {
        "key": "六环强化",
        "label": "6 环：攻击优势；体质失败且非昏迷改为昏迷 1 回合，自身改为昏迷 2 回合",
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
        "code": "const p = ring >= 6 ? 230 : 200\nconst boost = ring >= 6 && 六环强化\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const isMain = i === 0\n  if (isMain) {\n    const opts = { type: \"一般\", aspect: \"钝击\", upcastBonus: false }\n    if (boost) opts.adv = 1\n    const r = damage(t, p, opts)\n    if (!r.hit) continue\n    status(t, \"倒地\", 1)\n    if (!t.hasStatus(\"失能\")) {\n      if (!save(t, \"体质\", { dis: 1 }).ok) {\n        if (boost) {\n          if (!t.hasStatus(\"昏迷\")) status(t, \"昏迷\", 1)\n        } else status(t, \"失能\", 1)\n      }\n    }\n  } else {\n    if (!save(t, \"敏捷\").ok) {\n      const r = damage(t, p, { type: \"一般\", aspect: \"钝击\", modifier: -2, upcastBonus: false })\n      if (r.hit) status(t, \"倒地\", 1)\n    }\n  }\n}\nstatus(caster, boost ? \"昏迷\" : \"失能\", 2)\nhint(\"终极冲击：消耗 1 动作向 12m 内目标直线冲锋（不招致借机）；主目标倒地并体质失败\" + (boost ? \"昏迷\" : \"失能\") + \" 1 回合；路径敌人（列表其余目标）敏捷失败受 -2 伤害并倒地；自身陷入 2 回合无法驱散的\" + (boost ? \"昏迷\" : \"失能\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhong-zi-shan-guang",
    "name": "种子闪光",
    "description": "3 环 115→150 草特殊（自身周围 3m）：敏捷豁免失败受伤并特防 -20，成功 -2 且无下降；4 环可驱散自身最多 5 层累积状态（每层修正 +0.2）；5 环可不伤友方并改为驱散自身/3m 友方最多共用 5 层（高等复原范围）；6 环驱散上限 10 层、持续状态可转 10 层累积。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "驱散层数",
        "label": "4/5/6 环：实际驱散的负面累积状态层数（修正 +0.2/层，上限 5/10）",
        "type": "number",
        "default": 0
      },
      {
        "key": "不伤友方",
        "label": "5 环：不再对友方造成伤害",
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
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nconst disp = Math.min(ring >= 6 ? 10 : 5, Math.max(0, Math.floor(Number(驱散层数) || 0)))\nconst mod = ring >= 4 ? Math.round(disp * 0.2 * 10) / 10 : 0\nfor (const t of targets) {\n  if (ring >= 5 && 不伤友方 && (t.code === caster.code || isAlly(caster, t))) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"草\", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (!sv.ok) levelMod(t, \"特防\", -20)\n}\nhint(\"种子闪光：自身周围 3m 所有目标（请选中）；4 环起按驱散 \" + disp + \" 层获得伤害修正 +\" + mod + \"（请手动移除自身/友方对应状态）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhong-zi-zha-dan",
    "name": "种子炸弹",
    "description": "2 环 60+45（3 环 70+55、4 环 80+60、5 环 90+65、6 环 100+70）草物理钝击 + 2m（4 环 3m）力场物理爆炸：首次攻击命中后爆炸范围内所有目标敏捷豁免失败受第二段伤害（成功 -2）；3/5 环失败 +2/3 层共振；4 环首次命中目标爆炸豁免劣势；6 环首次攻击对共振/震荡目标 +1，可选延迟爆炸（占用同一空间至多 10 回合，附赠/反应引爆修正 +2 且豁免劣势 +1）。",
    "meta": {
      "ring": 2,
      "power": 60,
      "elemType": "草",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "延迟爆破",
        "label": "6 环：命中后不立刻爆炸，种子停留原地（最多 3 颗）",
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
        "code": "const p1 = [0, 0, 60, 70, 80, 90, 100][ring] || 60\nconst p2 = [0, 0, 45, 55, 60, 65, 70][ring] || 45\nconst main = targets.length > 0 ? targets[0] : null\nlet mainHit = false\nif (main) {\n  const opts = { type: \"草\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 6 && (main.hasStatus(\"共振\") || main.hasStatus(\"震荡\"))) opts.modifier = 1\n  const r = damage(main, p1, opts)\n  mainHit = r.hit\n}\nif (ring >= 6 && 延迟爆破) {\n  hint(\"种子炸弹（6 环）：首次命中后未引爆，种子停留在目标空间至多 10 回合（最多 3 颗）；下回合起可用 1 附赠动作或反应引爆（修正 +2、目标所有豁免劣势 +1）。\")\n} else {\n  for (let i = 0; i < targets.length; i++) {\n    const t = targets[i]\n    const dis = i === 0 && ring >= 4 && mainHit ? 1 : 0\n    const sv = save(t, \"敏捷\", { dis: dis })\n    damage(t, p2, { type: \"力场\", aspect: \"钝击\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n    if (!sv.ok && ring >= 3) status(t, \"共振\", ring >= 5 ? 3 : 2)\n  }\n}\nhint(\"种子炸弹：爆炸范围 \" + (ring >= 4 ? 3 : 2) + \"m（请选中范围内所有目标，第一位为首次攻击目标）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhong-li",
    "name": "重力",
    "description": "3 环（超能力，自身，1 动作，专注至多 1 分钟，每短休 1 次）：30m 内生成「重力场」（普通场地），重力加速度 2g（跳跃/负重减半、高坠伤害翻倍、实体飞行物射程减半、飞行地面抗性消失、近地生物落地不可飞空）；可用 1 动作强化 3m 区域（移动消耗 +1 倍、力量豁免失败束缚 1 回合）；可选固定或跟随。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "跟随移动",
        "label": "重力场改为跟随你移动（不勾选则固定在施放地点）",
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
        "code": "concentrate(caster)\nconst centerPt = { x: caster.x, y: caster.y }\nzone.create({ name: \"重力场\", radius: 30, center: centerPt, rounds: 10, maxPerOwner: 1 })\nhint(\"重力场（半径 30m，\" + (跟随移动 ? \"跟随你移动\" : \"固定在施放地点\") + \"）：重力加速度 2g——跳跃与负重减半、高坠伤害翻倍、实体飞行物射程减半、飞行/飘浮带来的地面抗性消失，近地生物落地且无法飞向空中；释放当回合可不耗动作使用一次 3m 区域强化（目标下回合移动力消耗 +1 倍，力量豁免失败束缚 1 回合）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) hint(\"重力专注结束：请手动移除「重力场」区域。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhuo-shi",
    "name": "啄食",
    "description": "1 环 65→130 飞行物理穿刺（触及）：魅力豁免失败则随机夺取目标一项 >0 能力变化等级（最多 25，4/6 环 35）；2 环目标该项向基准降 25；3 环魅力豁免在攻击前且可夺取能力种类多于可夺数时每多 1 种 +1 优势；5 环暴击可额外夺 1 项；6 环可多夺 1 项且每多 1 种暴击掷骰 +5。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "夺取项",
        "label": "夺取的能力（「自动随机」或 物攻/物防/特攻/特防/速度）",
        "type": "string",
        "default": "自动随机"
      },
      {
        "key": "可夺种类数",
        "label": "3/6 环：目标可夺取的能力种类数（用于计算额外优势）",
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
        "code": "const p = [0, 65, 85, 100, 115, 125, 130][ring] || 65\nconst cap = ring >= 4 ? 35 : 25\nconst stats = [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const avail = []\n  for (const s of stats) { if (levelOf(t, s) > 0) avail.push(s) }\n  let charmFail = false\n  let advN = 0\n  if (ring >= 3) {\n    charmFail = !save(t, \"魅力\").ok\n    const more = Math.max(0, Number(可夺种类数) || avail.length) - 1\n    if (charmFail && more > 0) advN = Math.min(4, more)\n  }\n  const opts = { type: \"飞行\", aspect: \"穿刺\", upcastBonus: false }\n  if (advN > 0) opts.adv = advN\n  if (ring >= 6 && avail.length > Math.max(1, Number(可夺种类数) || 0) && (Number(可夺种类数) || 0) > 0) opts.critRollBonus = 5\n  const r = damage(t, p, opts)\n  if (ring < 3) charmFail = !save(t, \"魅力\").ok\n  if (charmFail && avail.length > 0) {\n    let pick = String(夺取项)\n    if (stats.indexOf(pick) < 0 || levelOf(t, pick) <= 0) {\n      const idx = randInt(0, avail.length - 1)\n      pick = avail[idx]\n    }\n    const cur = levelOf(t, pick)\n    const take = Math.min(cur, cap)\n    levelMod(caster, pick, take)\n    if (ring >= 2) levelMod(t, pick, -take)\n    hint(\"啄食：夺取 \" + t.name + \" 的「\" + pick + \"」能力变化等级 \" + take + \" 层（你 +\" + take + (ring >= 2 ? \"，目标 -\" + take : \"\") + \"）。\")\n  }\n  if (ring >= 5 && r.crit && avail.length > 1) hint(\"5 环暴击：可再夺取另一项能力变化等级（无论目标是否通过魅力豁免）。\")\n}\nif (ring >= 6) hint(\"6 环：可选择多夺取 1 项能力强化（可在目标魅力豁免结果出来后决定）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zi-dan-quan",
    "name": "子弹拳",
    "description": "0 环戏法（1 动作，12m）：35 威力钢物理穿刺（直线上无阻挡），体质豁免失败 +1 层共振；不受受威胁影响。",
    "meta": {
      "ring": 0,
      "power": 35,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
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
        "code": "for (const t of targets) {\n  damage(t, 35, { type: \"钢\", aspect: \"穿刺\", ignoreMissPenalty: true, upcastBonus: false })\n  if (!save(t, \"体质\").ok) status(t, \"共振\", 1)\n}"
      }
    ]
  }
]
