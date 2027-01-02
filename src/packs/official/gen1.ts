/**
 * PMDnD 官方招式包 · 第一世代（140 式）
 * 由 v2.0.0 batch-00~45 及原分类文件按《招式手册》章节归档整理。
 */
import type { MoveProgram } from '../../ir'

export const GEN1_MOVES: MoveProgram[] = [
  {
    "schema": 2,
    "id": "official.bai-wu",
    "name": "白雾",
    "description": "3 环专注至多 1 分钟：释放以当前位置为圆心半径 4m 的白雾区域（不随你移动）；区域内单位不会被非友方/环境降低能力变化等级（提示）；对外部视为重度遮蔽。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "冰",
      "psType": "特殊",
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
        "code": "concentrate(caster)\nzone.create({ name: \"白雾\", radius: 4, center: { x: caster.x, y: caster.y } })\nhint(\"白雾（半径 4m，不随你移动，持续专注）：区域内单位不会因非友方生物或环境降低能力变化等级（自身/友方招式仍可降低，如过热）；对外部观察者为重度遮蔽，内部视野正常。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  zone.remove(\"白雾\", { owner: caster })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bai-wan-dun-zhong-quan",
    "name": "百万吨重拳",
    "description": "1 环起近战重拳（130→230 一般物理钝击，自带劣势）：2 环起对束缚/失能目标无劣势；3 / 4 环暴击掷骰 +5 / +10；5 环体质豁免失败昏迷 1 回合；6 环若目标受其他生物威胁则无劣势（参数）。",
    "meta": {
      "ring": 1,
      "power": 130,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "受他方威胁",
        "label": "6 环：目标已被其他生物给予受威胁状态（不再自带劣势）",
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
        "code": "const p = [0, 130, 150, 180, 200, 220, 230][ring] || 130\nfor (const t of targets) {\n  const opts = { type: \"一般\", aspect: \"钝击\", upcastBonus: false }\n  let dis = true\n  if (ring >= 2 && (t.hasStatus(\"束缚\") || t.hasStatus(\"失能\"))) dis = false\n  if (ring >= 6 && 受他方威胁) dis = false\n  if (dis) opts.dis = 1\n  if (ring >= 3) opts.critRollBonus = ring >= 4 ? 10 : 5\n  const r = damage(t, p, opts)\n  if (ring >= 5 && r.hit && !save(t, \"体质\").ok) status(t, \"昏迷\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bai-wan-dun-zhong-ti",
    "name": "百万吨重踢",
    "description": "3 环起飞踢（4m，5 环 6m 且不触发借机）：180→230 一般物理钝击，自带劣势；4 环力量豁免失败击退至多 3m；6 环目标未昏迷且体质豁免失败则昏迷 1 回合。",
    "meta": {
      "ring": 3,
      "power": 180,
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
        "code": "const p = [0, 0, 0, 180, 200, 220, 230][ring] || 180\nhint(\"百万吨重踢：飞身踢向目标身旁（3–4 环该移动会触发借机攻击，5 环起不会）；攻击自带劣势。\")\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"一般\", aspect: \"钝击\", dis: 1, upcastBonus: false })\n  if (ring >= 4 && r.hit && !save(t, \"力量\").ok) push(t, 3)\n  if (ring >= 6 && r.hit && !t.hasStatus(\"昏迷\") && !save(t, \"体质\").ok) status(t, \"昏迷\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bang-jin",
    "name": "绑紧",
    "description": "1 环起近战缠绕（65→130 一般物理钝击）：命中后运动对抗尝试擒抱，成功则目标每回合开始再受本招式伤害（修正 -2）；2 环起受伤时力量豁免失败物攻 -10（可叠至 -50，提示）；6 环起每回合开始受伤时体质豁免失败获 1 层窒息。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [],
    "vars": [
      {
        "key": "绑紧环位",
        "label": "施放绑紧时的环位",
        "scope": "caster",
        "initial": 1,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "绑紧",
        "accumulate": false,
        "stack": 99,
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
        "code": "const p = [0, 65, 85, 100, 115, 125, 130][ring] || 65\nvars.绑紧环位 = ring\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"一般\", aspect: \"钝击\", upcastBonus: false })\n  if (!r.hit) continue\n  const mine = ring >= 3 ? check(caster, \"运动\", { adv: 1 }) : check(caster, \"运动\")\n  const theirs = ring >= 3 ? check(t, \"运动\", { dis: 1 }) : check(t, \"运动\")\n  if (mine.total >= theirs.total) {\n    grapple(t, caster)\n    status(t, \"绑紧\", 99)\n  }\n  if (ring >= 2 && !save(t, \"力量\").ok) levelMod(t, \"物攻\", -10)\n}\nif (ring >= 2) hint(\"2 环起：每次受伤力量豁免失败物攻叠加 -10，最多 -50（请手动控制上限）。\")\nif (ring >= 4) hint(\"4 环起：可用攻击动作施放绑紧。\")\nif (ring >= 6) hint(\"6 环：脱离绑紧擒抱时移除该招式附加的窒息状态；每回合开始受绑紧伤害时体质豁免失败获 1 层窒息。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && target.hasStatus(\"绑紧\")) {\n  const held = grappledBy(target)\n  if (held && held.code === caster.code) {\n    const r0 = Math.max(1, Number(vars.绑紧环位) || 1)\n    const p = [0, 65, 85, 100, 115, 125, 130][r0] ?? 65\n    const r = damage(target, p, { type: \"一般\", aspect: \"钝击\", modifier: -2, upcastBonus: false })\n    if (r0 >= 6 && r.hit && !save(target, \"体质\").ok) status(target, \"窒息\", 1)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bao-feng-xue",
    "name": "暴风雪",
    "description": "3 环起（每短休 1 次）12m 指定点半径 3m（5 环 4m）暴风雪：敏捷豁免失败受 150→190 威力冰特殊伤害并获 3 层寒冷，成功伤害修正 -2；气温下降 ≥5 层时豁免劣势；4 环起区域持续并在你回合开始再结算（伤害修正 -6）；6 环取消短休限制改 5 回合冷却（区域寒冷不衰减等提示）。",
    "meta": {
      "ring": 3,
      "power": 150,
      "elemType": "冰",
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
    "aim": {
      "shape": "circle",
      "range": 3,
      "castRange": 12,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 150, 165, 180, 190][ring] || 150\nconst rad = ring >= 5 ? 4 : 3\nconst cold = (Number(env.get(\"气温下降\")) || 0) >= 5\nfor (const t of targets) {\n  const svOpts = {}\n  if (cold) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  const r = damage(t, p, { type: \"冰\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.hit && !sv.ok) status(t, \"寒冷\", 3)\n}\nif (ring >= 4) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  const rounds = ring >= 5 && cold ? undefined : 4\n  zone.create({ name: \"暴风雪\", radius: rad, center: centerPt, rounds: rounds, maxPerOwner: 1 })\n  remind(\"暴风雪后续结算\", \"你回合开始时对区域内所有目标再次结算本招式全部效应（伤害修正 -6），持续 \" + (rounds || \"按环境气温下降层数\") + \"；多个区域不叠加。\", { turns: 4, unit: \"round\" })\n}\nif (ring >= 6) hint(\"6 环：本招式不再受每短休一次限制，改为 5 回合冷却；暴风雪区域内目标寒冷不自然减少，区域内开始回合的体质豁免失败再获 2 层寒冷。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bian-shen",
    "name": "变身",
    "description": "1 环（边界型）：专注至多 1 小时，变成 12m 内一个可见生物（挑战等级受限），替换战斗数据但保留思想与智/感/魅；跨卡数据替换不自动化，仅提示与计时提醒。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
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
        "code": "concentrate(caster)\nhint(\"变身：请手动在角色卡中替换战斗数据为目标生物（挑战等级 ≤ 环位×30 且不超过自身挑战等级）；保留自身思想与智力/感知/魅力，HP/PP 与上限不变；变身期间不能使用自身职业动作与招式（仍可用种族特性），可随时无消耗结束。\")\nhint(\"伪装成物体：请由 DM 按调查检定（对抗你的法术 DC）裁定是否识破；升环提升可变形挑战等级与精细度。\")\nremind(\"变身（专注）\", \"变身持续至专注结束（至多 1 小时）；结束或专注中断时恢复原形态并还原战斗数据。\", { turns: 10, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bian-xiao",
    "name": "变小",
    "description": "1 环起（每短休 1 次：2 环 2 次、4 环 3 次）：专注至多 1 分钟，获得缩小术效果与回避 +2（3 环 +4、5 环 +6），移动不招致借机攻击；3 环起敏捷豁免优势；6 环半身/全身掩护等由 DM 裁定。",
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
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "变小",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -2,
        "noOpportunity": true,
        "abilitySaveMdf": {
          "敏捷": 1
        }
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nconst eva = ring >= 5 ? 6 : ring >= 3 ? 4 : 2\nstatus(caster, \"变小\", 10)\nhint(\"变小：回避 +\" + eva + \"（状态自带回避 +2，3 环起请再手动追加回避 -\" + (eva - 2) + \"）、移动不招致借机攻击；缩小术效果（体型变为小一级等）与 6 环掩护规则请由 DM 手动处理。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && target.hasStatus(\"变小\")) {\n  removeStatus(target, \"变小\")\n  hint(\"变小结束：请同步移除由变小提供的体型变化与额外回避修正。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bian-ying",
    "name": "变硬",
    "description": "1 环起（每短休 1 次：2 环 2 次、4 环 3 次）：物防 +45（3 环 +55、5 环 +65），直到下回合开始受到的非状态伤害修正 -0.5（3 环 -1）；6 环可在被攻击前以反应发动且持续至下下回合开始。",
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
    "vars": [
      {
        "key": "变硬物防",
        "label": "本次变硬提供的物防修正",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      }
    ],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "变硬",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "incomingDamageMod": -0.5
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const def = ring >= 5 ? 65 : ring >= 3 ? 55 : 45\nlevelMod(caster, \"物防\", def)\nvars.变硬物防 = def\nstatus(caster, \"变硬\", ring >= 6 ? 2 : 1)\nhint(\"变硬：物防 +\" + def + \"；非状态伤害修正 \" + (ring >= 3 ? \"-1\" : \"-0.5\") + \"（已通过状态 incomingDamageMod 施加，6 环请手动核对至下下回合开始的持续时间）。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (ring >= 6 && target.code === caster.code && !target.hasStatus(\"变硬\")) {\n  hint(\"变硬（6 环）：你可以使用 1 个反应主动施放「变硬」，在本次攻击前使物防 +65 并获得非状态伤害修正 -1。\")\n}"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"变硬\") {\n  if (vars.变硬物防 > 0) levelMod(target, \"物防\", -vars.变硬物防)\n  vars.变硬物防 = 0\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bian-yuan",
    "name": "变圆",
    "description": "1 环附赠动作（每短休 1 次，4 环 2 次）：专注至多 1 分钟，物防 +35（4 环 +45），每回合开始再获得物防 +25（4 环不叠加的 +30），敏捷豁免优势；滚动/冰球等联动伤害修正 +1（提示）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
      },
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [
      {
        "key": "变圆已加物防",
        "label": "本次变圆累计提供的物防修正",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      },
      {
        "key": "变圆回合",
        "label": "变圆持续回合计数",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      }
    ],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "变圆",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "abilitySaveMdf": {
          "敏捷": 1
        }
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const base = ring >= 4 ? 45 : 35\nconcentrate(caster)\nstatus(caster, \"变圆\", 10)\nlevelMod(caster, \"物防\", base)\nvars.变圆已加物防 = base\nvars.变圆回合 = 0\nhint(\"变圆：持续期间敏捷豁免优势；使用滚动 / 冰球等联动招式时伤害修正 +1（请在对应招式结算时手动追加）。\")"
      },
      {
        "on": "onTurnStart",
        "code": "if (caster.hasStatus(\"变圆\")) {\n  const gain = ring >= 4 ? 30 : 25\n  if (ring < 4 || vars.变圆回合 === 0) {\n    levelMod(caster, \"物防\", gain)\n    vars.变圆已加物防 = vars.变圆已加物防 + gain\n  }\n  vars.变圆回合 = vars.变圆回合 + 1\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && target.hasStatus(\"变圆\")) {\n  const back = vars.变圆已加物防\n  if (back > 0) levelMod(target, \"物防\", -back)\n  removeStatus(target, \"变圆\")\n  vars.变圆已加物防 = 0\n  vars.变圆回合 = 0\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ice-beam",
    "name": "冰冻光束",
    "description": "2 环起前方 1m 宽 12m 远寒光：敏捷豁免失败受伤并冻伤，成功伤害修正 -2 且不冻伤。",
    "meta": {
      "ring": 2,
      "power": 95,
      "elemType": "冰",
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
        "code": "const p = ring >= 6 ? 150 : ring >= 5 ? 140 : ring >= 4 ? 120 : ring >= 3 ? 115 : 95\nhint(\"冰冻光束范围：前方 1m 宽、12m 远线形区域（自身受威胁）。\")\nfor (const t of targets) {\n  const frostBefore = t.status(\"冻伤\")\n  const sv = save(t, \"敏捷\")\n  const bonus = ring >= 3 ? frostBefore * 0.1 : 0\n  const mod = sv.ok ? -2 + bonus : bonus\n  const r = damage(t, p, { type: \"冰\", modifier: mod, upcastBonus: false })\n  if (r.hit && !sv.ok) {\n    if (ring >= 6) {\n      if (!save(t, \"体质\").ok) {\n        if (t.hasStatus(\"严重冻伤\")) {\n          hint(t.name + \" 已处于严重冻伤：对其周围 3m 内其他敌方触发一次严重冻伤伤害，并附加 5 层冻伤。\")\n        } else {\n          const cur = t.status(\"冻伤\")\n          hint(t.name + \" 立即触发一次冻伤伤害（不减层数），该次冻伤伤害修正 +\" + (cur * 0.3).toFixed(1) + \"。\")\n        }\n        status(t, \"冻伤\", 2)\n      } else {\n        status(t, \"冻伤\", 3)\n      }\n    } else if (ring >= 5) {\n      status(t, \"冻伤\", 3)\n      if (!save(t, \"体质\").ok) status(t, \"冻伤\", 2)\n    } else if (ring >= 4) {\n      status(t, \"冻伤\", 3)\n    } else {\n      status(t, \"冻伤\", 2)\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-dong-quan",
    "name": "冰冻拳",
    "description": "1 环起冰属性近战徒手攻击（85→175 威力物理钝击）：体质豁免失败附加冻伤（2 环 3 层、5 环 5 层）；3 环暴击阈值 -1；4 / 6 环目标每 5 / 3 层冻伤使攻击原始掷骰 +1（至多 +20）。",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const opts = { type: \"冰\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 3) opts.critThreshold = 19\n  if (ring >= 4) {\n    const frost = t.status(\"冻伤\")\n    const per = ring >= 6 ? 3 : 5\n    opts.naturalBonus = Math.min(20, Math.floor(frost / per))\n  }\n  const r = damage(t, p, opts)\n  if (r.hit && !save(t, \"体质\").ok) {\n    const n = ring >= 5 ? 5 : ring >= 2 ? 3 : 2\n    status(t, \"冻伤\", n)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.cai-ta",
    "name": "踩踏",
    "description": "1 环起一般物理钝击（85→175）：感知豁免失败 2 层畏缩（6 环 5 层）；2 环对体型更小目标优势；4 环敏捷豁免失败倒地；5 环体重 ≥ 目标 2 倍时优势；3 环跳跃踩踏 +0.5 修正与 6 环周围溅射提示。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "体型小于自身",
        "label": "2 环起：目标体型小于你（攻击具有优势）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const opts = { type: \"一般\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 2 && 体型小于自身) opts.adv = 1\n  if (ring >= 5 && (Number(caster.weight) || 0) >= (Number(t.weight) || 0) * 2) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"感知\").ok) status(t, \"畏缩\", ring >= 6 ? 5 : 2)\n  if (ring >= 4 && !save(t, \"敏捷\").ok) status(t, \"倒地\", 1)\n}\nif (ring >= 3) hint(\"3 环起：可额外消耗 1 附赠动作与移动力跳跃踩踏（伤害修正 +0.5，可能触发借机与坠落判定）；6 环起落点周围你触及内其他目标也受伤（修正 -1）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chang-ge",
    "name": "唱歌",
    "description": "1 环专注至多 1 分钟：6m 内所有能听见的目标感知豁免（3 环前具有优势）失败陷入睡眠；专注结束或离开范围时苏醒；2 / 4 环移动消耗降低，5 环主动结束获得「安可」，6 环可选不影响友方。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "不影响友方",
        "label": "6 环：不对友方目标生效",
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
      "range": 6,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nhint(\"唱歌范围：你周围 6m 内所有能听见声音的目标（不分敌我，请全部选中）。\")\nif (ring < 3) hint(\"1–2 环：目标的感知豁免具有优势。\")\nif (ring >= 2) hint(\"2 环起专注期间可移动（2 环移动消耗 +3 倍，4 环起 +1 倍）；专注期间敏捷豁免劣势、范围外敌人攻击你具有优势。\")\nfor (const t of targets) {\n  if (不影响友方 && ring >= 6 && isAlly(caster, t)) continue\n  const opts = {}\n  if (ring < 3) opts.adv = 1\n  if (!save(t, \"感知\", opts).ok) status(t, \"睡眠\", 10)\n}\nif (ring >= 5) hint(\"5 环：主动结束唱歌后获得「安可」状态（回合数=保持专注回数）；安可期间每回合一次可用 1 动作再唱 6m 睡眠 1 回合，并使安可回合数 -3。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  let removed = 0\n  for (const c of allCreatures()) {\n    removed += removeStatusBySource(c, { caster: caster.code, move: moveName })\n  }\n  if (removed > 0) log(\"唱歌结束：驱散本招式造成的 \" + removed + \" 层睡眠\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chao-yin-bo",
    "name": "超音波",
    "description": "3 环起（每短休 1 次，6 环 2 次）：周围 6m（6 环 12m）能听见声音的敌方目标智力豁免失败进入混乱 3 回合；6 环成功改为 5 层困惑并可发现范围内隐形目标位置（提示）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "6": 2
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
        "code": "hint(\"超音波范围：你周围 \" + (ring >= 6 ? 12 : 6) + \"m 内能听见声音的敌方目标（请选中范围内敌人）。\")\nfor (const t of targets) {\n  if (isAlly(caster, t)) continue\n  if (!save(t, \"智力\").ok) status(t, \"混乱\", 3)\n  else if (ring >= 6) status(t, \"困惑\", 5)\n}\nif (ring >= 6) hint(\"6 环：可发现范围内隐形目标当前位置（不解除隐形；目标移动改变位置前对你无法受益于隐形）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chi-bang-gong-ji",
    "name": "翅膀攻击",
    "description": "1 环起飞行物理钝击（100→175）：4 环起敏捷豁免失败倒地；5 环起力量豁免失败击退 3m（可对自愿友方使用）；2 / 4 / 6 环施放后位移 1.5m / 3m / 免移动力且不招致借机（提示）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "飞行",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"飞行\", aspect: \"钝击\", upcastBonus: false })\n  if (ring >= 4 && r.hit && !save(t, \"敏捷\").ok) status(t, \"倒地\", 1)\n  if (ring >= 5 && r.hit && !save(t, \"力量\").ok) push(t, 3)\n}\nif (ring >= 2) hint(\"2 / 4 / 6 环：施放后可消耗（2 环至多 1.5m、4 环至多 3m、6 环免移动力并可拆分到攻击前后）移动，且不招致借机攻击；5 环可对自愿队友使用（只击退无伤害）。\")\nif (ring >= 3) hint(\"3 环起：可用攻击动作施放翅膀攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chong-lang",
    "name": "冲浪",
    "description": "3 环起自选：巨浪冲向选中的目标（敏捷豁免失败受 115→150 威力水特殊伤害，成功伤害修正 -2；5 环失败加 3 层潮湿），或进入专注「冲浪」状态（移动力 +2m、敏捷豁免优势）；巨浪受妨碍/专注中断后的体操检定等由 DM 裁定。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "模式",
        "label": "模式：攻击（巨浪冲击）/ 乘浪（进入冲浪状态）",
        "type": "string",
        "default": "攻击"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "冲浪",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 2,
        "abilitySaveMdf": {
          "敏捷": 1
        }
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nif (模式 === \"乘浪\") {\n  concentrate(caster)\n  status(caster, \"冲浪\", 10)\n  hint(\"冲浪状态：移动力 +2m、不受困难地形影响、敏捷豁免优势；受伤时的专注豁免使用敏捷调整值；巨浪受妨碍或专注中断时进行体操检定（DC=专注 DC 或 10），失败则倒地。\")\n  if (ring >= 4) hint(\"4 环起：可承载友方/物品；友方近身时可花 0.5 倍移动力登上巨浪，或你以 1 附赠动作抬起目标。\")\n  if (ring >= 6) hint(\"6 环：巨浪可继续乘坐并冲撞目标；巨浪高度至多 3m（高地优势）。\")\n} else {\n  for (const t of targets) {\n    const sv = save(t, \"敏捷\")\n    const r = damage(t, p, { type: \"水\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n    if (ring >= 5 && !sv.ok && r.hit) status(t, \"潮湿\", 3)\n  }\n  hint(\"冲浪攻击范围：你前方 5m 宽 3m 远矩形；若地图可控请自行框选范围内目标。\")\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && target.hasStatus(\"冲浪\")) {\n  removeStatus(target, \"冲浪\")\n  hint(\"冲浪专注结束：请进行 DC=专注 DC（非专注失败则 DC 10）的体操检定，失败则倒地；若仍保持专注可再次花费 1 动作乘上巨浪。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chui-fei",
    "name": "吹飞",
    "description": "1 环起吹出 1m 宽 12m 远（4 环 3m 宽）强风（风力 8 级）：范围内单位力量豁免失败沿风向击退至多 3m（6 环动作 6m）；2 环起敏捷豁免失败倒地；6 环可附赠动作施放。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "飞行",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "6": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "不影响友方",
        "label": "2 环起：不对友方单位造成影响",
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
        "code": "const dist = ring >= 6 ? 6 : 3\nhint(\"吹飞范围：你前方 \" + (ring >= 4 ? 3 : 1) + \"m 宽 12m 远的强风（风力 8 级，可吹散毒气/雾气、吹熄无保护火焰）；击退沿风向前方，请选中范围内单位分别结算。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (不影响友方 && isAlly(caster, t)) continue\n  if (!save(t, \"力量\").ok) push(t, dist)\n  if (ring >= 2 && !save(t, \"敏捷\").ok) status(t, \"倒地\", 1)\n}\nif (ring >= 6) hint(\"6 环：可用 1 附赠动作施放；用动作施放时击退距离为 6m 且可为每个目标单独决定击退距离。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ci-er-sheng",
    "name": "刺耳声",
    "description": "1 环起（每短休 1 次：2 环 2 次、4 环 3 次）：周围 3m（4 环 6m、6 环 12m）内其他目标感知豁免（劣势）失败则物防 -35（3 环 -45、5 / 6 环 -55）；6 环对敌方且失败者下回合开始前无法使用反应，通过仍物防 -25。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "力场",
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
        "key": "不影响友方",
        "label": "4 环起：不对友方生物造成影响",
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
        "name": "刺耳声·禁反应",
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
    "handlers": [
      {
        "on": "cast",
        "code": "const pen = ring >= 5 ? 55 : ring >= 3 ? 45 : 35\nconst radius = ring >= 6 ? 12 : ring >= 4 ? 6 : 3\nhint(\"刺耳声范围：你周围 \" + radius + \"m 内能听见声音的其他目标（选多个目标分别结算）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (不影响友方 && isAlly(caster, t)) continue\n  const sv = save(t, \"感知\", { dis: 1 })\n  if (!sv.ok) {\n    levelMod(t, \"物防\", -pen)\n    if (ring >= 6) status(t, \"刺耳声·禁反应\", 1)\n  } else if (ring >= 6) {\n    levelMod(t, \"物防\", -25)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.cui-mian-shu",
    "name": "催眠术",
    "description": "2 环起专注至多 1 分钟：目标感知豁免失败陷入睡眠 3 回合（3 环豁免成功也获得 5 层瞌睡）；专注期间每回合可再施放（5 环起动作或附赠动作）；6 环首次目标豁免劣势且目标每层瞌睡使 DC +1；专注结束时驱散本招式造成的睡眠 / 瞌睡。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 60,
      "actionCostByRing": {
        "5": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "首次目标",
        "label": "6 环：本回合对该目标是否为本次专注期间首次施放（是则目标感知豁免劣势）",
        "type": "bool",
        "default": true
      }
    ],
    "vars": [
      {
        "key": "专注中",
        "label": "是否正在维持催眠术专注",
        "scope": "caster",
        "initial": false,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "if (!vars.专注中) {\n  concentrate(caster)\n  vars.专注中 = true\n}\nif (ring >= 4) hint(\"催眠术 4 环：被催眠目标的睡眠状态自然结束时会额外获得 5 层瞌睡（共 10 层），请在睡眠自然结束时由 DM 补加。\")\nif (ring >= 5) hint(\"催眠术 5 环：专注期间每回合一次，可用 1 动作或 1 附赠动作再次施放本招式（不消耗 PP）。\")\nfor (const t of targets) {\n  const opts = { dc: moveDC() + (ring >= 6 ? t.status(\"瞌睡\") : 0) }\n  if (ring >= 6 && 首次目标) opts.dis = 1\n  const sv = save(t, \"感知\", opts)\n  if (!sv.ok) {\n    status(t, \"睡眠\", 3)\n    log(t.name + \" 感知豁免失败：陷入睡眠 3 回合\")\n  } else if (ring >= 3) {\n    status(t, \"瞌睡\", 5)\n    log(t.name + \" 感知豁免成功：获得 5 层瞌睡\")\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && vars.专注中) {\n  vars.专注中 = false\n  let removed = 0\n  for (const c of allCreatures()) {\n    removed += removeStatusBySource(c, { caster: caster.code, move: moveName })\n  }\n  if (removed > 0) log(\"催眠术专注结束：驱散本招式造成的 \" + removed + \" 层瞌睡 / 睡眠\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-lei",
    "name": "打雷",
    "description": "3 环起（每短休 1 次）12m 指定点半径 3m（5 环 4m）雷云：敏捷豁免失败受 150→190 威力电特殊伤害并获 3 层麻痹（6 环 5 层），成功伤害修正 -2；每 5 层下雨使豁免 -1 劣势、每 5 层暴晒 +1 优势；4 环起雷云持续 2 / 5 回合，后续回合开始再劈（修正 -6 / -3）；6 环取消每短休限制改 5 回合冷却。",
    "meta": {
      "ring": 3,
      "power": 150,
      "elemType": "电",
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
        "code": "const p = [0, 0, 0, 150, 165, 180, 190][ring] || 150\nconst rad = ring >= 5 ? 4 : 3\nconst rain = Math.floor((Number(env.get(\"下雨\")) || 0) / 5)\nconst sun = Math.floor((Number(env.get(\"暴晒\")) || 0) / 5)\nfor (const t of targets) {\n  const svOpts = {}\n  if (rain > 0) svOpts.dis = rain\n  if (sun > 0) svOpts.adv = sun\n  const sv = save(t, \"敏捷\", svOpts)\n  const r = damage(t, p, { type: \"电\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.hit && !sv.ok) status(t, \"麻痹\", ring >= 6 ? 5 : 3)\n}\nif (ring >= 4) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"雷云\", radius: rad, center: centerPt, rounds: ring >= 5 ? 5 : 2, maxPerOwner: 1 })\n  remind(\"雷云后续落雷\", \"雷云持续 \" + (ring >= 5 ? 5 : 2) + \" 回合：你后续回合开始对范围内所有目标再次结算本招式全部效应，伤害修正 \" + (ring >= 6 ? \"-3\" : \"-6\") + \"（请手动结算）。\", { turns: ring >= 5 ? 5 : 2, unit: \"round\" })\n}\nif (ring >= 6) hint(\"6 环：本招式不再受每短休一次限制，改为 5 回合冷却；每回合一次可用 1 附赠动作不耗 PP 移动雷云。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-nao-yi-fan",
    "name": "大闹一番",
    "description": "4 环附赠动作：进入「大闹一番」状态 3 回合，期间每回合获得 1 个额外攻击动作（仅可用于「大闹一番（攻击）」，其他招式/专注受限）；状态结束时陷入混乱 3 回合。",
    "meta": {
      "ring": 4,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 120
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "大闹一番",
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
        "code": "status(caster, \"大闹一番\", 3)\nresource(caster, \"attackAction\", 1)\nhint(\"大闹一番：期间你只能使用「大闹一番（攻击）」进行攻击，无法使用常规普通攻击/道具/其他招式或专注；持续 3 回合，结束时进入混乱 3 回合。\")"
      },
      {
        "on": "onTurnStart",
        "code": "if (caster.hasStatus(\"大闹一番\")) resource(caster, \"attackAction\", 1)"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"大闹一番\") {\n  status(target, \"混乱\", 3)\n  log(target.name + \" 的大闹一番结束：陷入混乱 3 回合\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-nao-yi-fan-gong-ji",
    "name": "大闹一番（攻击）",
    "description": "4 环专用普通攻击（0 PP，1 攻击动作）：造成 115 威力一般物理钝击伤害，每升一环威力 +15（4–6 环：115 / 130 / 145）。",
    "meta": {
      "ring": 4,
      "power": 115,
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
        "code": "const p = (ring >= 6 ? 145 : ring >= 5 ? 130 : ring >= 4 ? 115 : 115)\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"一般\", aspect: \"钝击\", upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-she-deng-yan",
    "name": "大蛇瞪眼",
    "description": "1 环起对前方 6m 锥形范围内可见你的敌人：感知豁免失败获得 5 层麻痹（2 环起 +5 层恍惚；5 环起 +5 层迷离）；3 环起豁免成功也获得 3 层（5 环加迷离）；4 环可用反应；6 环追加魅力豁免（DC=目标麻痹+恍惚+迷离层数）失败进入特殊魅惑（提示）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "reaction"]
      }
    },
    "params": [],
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
        "code": "hint(\"大蛇瞪眼范围：你前方 6m 锥形范围内能看见你的敌方目标（4 环反应施放时仅作用于攻击你的目标）。\")\nfor (const t of targets) {\n  if (isAlly(caster, t)) continue\n  const sv = save(t, \"感知\")\n  if (!sv.ok) {\n    status(t, \"麻痹\", 5)\n    if (ring >= 2) status(t, \"恍惚\", 5)\n    if (ring >= 5) status(t, \"迷离\", 5)\n  } else if (ring >= 3) {\n    status(t, \"麻痹\", 3)\n    status(t, \"恍惚\", 3)\n    if (ring >= 5) status(t, \"迷离\", 3)\n  }\n  if (ring >= 6) {\n    const dc = t.status(\"麻痹\") + t.status(\"恍惚\") + t.status(\"迷离\")\n    if (!save(t, \"魅力\", { dc }).ok) hint(t.name + \" 未通过魅力豁免（DC \" + dc + \"）：进入特殊魅惑状态（持续 1 回合，智/感/魅豁免劣势；可用专注每回合附赠动作延续，提示与解除条件由 DM 裁定）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-zi-bao-yan",
    "name": "大字爆炎",
    "description": "3 环起（每短休 1 次）：12m 内一点 3m（5 环 4m）范围 150→190 威力火特殊伤害，敏捷豁免成功伤害修正 -2；失败附加 3 层灼伤；4 环起生成持续 2 / 5 回合的灼热区域（区域内开始回合/首次进入 50 威力火状态伤害 + 体质豁免 3 层灼伤，提示）；6 环取消每短休限制并改为 5 回合冷却。",
    "meta": {
      "ring": 3,
      "power": 150,
      "elemType": "火",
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
        "code": "const p = [0, 0, 0, 150, 165, 180, 190][ring] || 150\nconst rad = ring >= 5 ? 4 : 3\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"火\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.hit && !sv.ok) status(t, \"灼伤\", 3)\n}\nif (ring >= 4) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"灼热区域\", radius: rad, center: centerPt, rounds: ring >= 5 ? 5 : 2 })\n  hint(\"已创建「灼热区域」（半径 \" + rad + \"m，持续 \" + (ring >= 5 ? 5 : 2) + \" 回合，每回合开始衰减 1）：区域内开始回合或首次进入的目标受 50 威力火特殊状态伤害并体质豁免，失败 3 层灼伤，请手动结算。\")\n}\nif (ring >= 6) hint(\"6 环：本招式不再受每短休一次限制，改为 5 回合冷却（请在施放后手动设置冷却）；灼热区域内目标的灼伤/炎热不自然衰减，区域内每次受火属性伤害获得 1 层炎热。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.di-lie",
    "name": "地裂",
    "description": "5 环 12m 内选一点，3m 范围内所有目标敏捷豁免：失败受 180 威力地面物理钝击伤害，成功伤害修正 -2；本招式攻击具有劣势（地形已有沟壑时由 DM 取消）。",
    "meta": {
      "ring": 5,
      "power": 180,
      "elemType": "地面",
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
        "code": "const p = 180\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const r = sv.ok ? damage(t, p, { type: \"地面\", aspect: \"钝击\", dis: 1, modifier: -2 }) : damage(t, p, { type: \"地面\", aspect: \"钝击\", dis: 1 })\n  if (!r.hit && !sv.ok) log(t.name + \" 豁免失败\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.di-qiu-shang-tou",
    "name": "地球上投",
    "description": "4 环：不消耗移动力突进至目标身边并尝试擒抱（运动对抗检定具有优势）；成功擒抱后可对其各使用 1 次「地球上投：扔出」与「地球上投：飞空坠地」；对已被自己擒抱的目标再次施放不耗动作（仍耗 PP）并刷新次数。",
    "meta": {
      "ring": 4,
      "power": 0,
      "elemType": "格斗",
      "psType": "特殊",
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
        "code": "for (const t of targets) {\n  const held = grappledBy(t)\n  if (held && held.code === caster.code) {\n    hint(t.name + \" 已被你擒抱：无需消耗动作（仍耗 PP），刷新「扔出」与「飞空坠地」的可用次数为各 1 次。\")\n    continue\n  }\n  const mine = check(caster, \"运动\", { adv: 1 })\n  const theirs = check(t, \"运动\")\n  if (mine.total >= theirs.total) {\n    grapple(t, caster)\n    hint(t.name + \" 被擒抱：本次擒抱期间你可对其使用 1 次「地球上投：扔出」与 1 次「地球上投：飞空坠地」。\")\n  } else {\n    hint(t.name + \" 抵抗了擒抱（你的运动 \" + mine.total + \" vs 对方 \" + theirs.total + \"）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.di-qiu-shang-tou-fei-kong-zhui-di",
    "name": "地球上投：飞空坠地",
    "description": "4 环附赠动作（0 PP）：带被你擒抱的目标飞/跳至至少 4m 高空（消耗等量移动力）并在回合结束时一起坠落；对自身与目标结算等同高度的坠落伤害（自身可用剩余移动力减免）；对落点直径=高度的圆形范围内其他目标造成（双方体重和 × 高度）威力力场物理伤害（修正 -2），之后解除擒抱。",
    "meta": {
      "ring": 4,
      "power": 0,
      "elemType": "力场",
      "psType": "物理",
      "costPP": 0
    },
    "params": [
      {
        "key": "坠落高度",
        "label": "坠落高度（米，至少 4m）",
        "type": "number",
        "default": 4
      },
      {
        "key": "自身减免高度",
        "label": "你消耗剩余移动力减免的坠落高度（米）",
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
      "range": 4,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const h = Math.max(4, Number(坠落高度) || 4)\nconst cut = Math.max(0, Number(自身减免高度) || 0)\nfor (const t of targets) {\n  const held = grappledBy(t)\n  if (!held || held.code !== caster.code) {\n    hint(t.name + \" 未被你擒抱，无法使用飞空坠地。\")\n    continue\n  }\n  fallDamage(t, h)\n  const selfH = Math.max(0, h - cut)\n  if (selfH > 0) fallDamage(caster, selfH)\n  const powerVal = Math.round(((Number(caster.weight) || 0) + (Number(t.weight) || 0)) * h)\n  releaseGrapple(t)\n  hint(t.name + \" 与你一起从 \" + h + \"m 坠落；落点直径 \" + h + \"m 内其他目标受 \" + powerVal + \" 威力力场物理伤害（修正 -2，请手动选择范围内其他目标结算）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.di-qiu-shang-tou-reng-chu",
    "name": "地球上投：扔出",
    "description": "4 环附赠动作（0 PP）：将被你擒抱的目标扔出至多 6m 并使其倒地；若撞上墙壁等不可通过地形，额外受坠落（10 − 投掷距离）伤害。",
    "meta": {
      "ring": 4,
      "power": 0,
      "elemType": "格斗",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [
      {
        "key": "投掷距离",
        "label": "投掷距离（米，至多 6m）",
        "type": "number",
        "default": 3
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const dist = Math.max(0, Math.min(6, Number(投掷距离) || 0))\nfor (const t of targets) {\n  const held = grappledBy(t)\n  if (!held || held.code !== caster.code) {\n    hint(t.name + \" 未被你擒抱，无法使用地球上投：扔出。\")\n    continue\n  }\n  releaseGrapple(t)\n  status(t, \"倒地\", 1)\n  hint(t.name + \" 被投掷 \" + dist + \"m 并倒地；若撞上墙壁/不可通过地形，额外受 \" + Math.max(0, 10 - dist) + \"m 坠落伤害（请手动结算或使用 fallDamage）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.earthquake",
    "name": "地震",
    "description": "4 环起自身 12m 地面范围震荡：敏捷豁免失败受伤并倒地，成功伤害修正 -2 且不倒地。",
    "meta": {
      "ring": 4,
      "power": 140,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 120
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "inRange",
      "side": "any",
      "range": 12
    },
    "aim": {
      "shape": "circle",
      "range": 12,
      "centered": true,
      "side": "any"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 6 ? 170 : ring >= 5 ? 155 : 140\nconst grassPenalty = env.get(\"青草场地\") > 0 ? -2 : 0\nconst aftermathTurns = ring >= 6 ? 5 : 2\nhint(\"地震不受「受威胁」影响；高空生物免疫；近地生物伤害修正 -2 且敏捷豁免优势；地下目标与建筑/障碍物伤害修正 +2。\")\nif (ring < 6) hint(\"可进行施法属性技术检定以划分不受影响的连续扇形安全区。\")\nremind(\"地震余波\", ring >= 6 ? \"12m 范围内持续 5 回合地震余波（困难地形），余波内开始回合者需敏捷豁免否则倒地。\" : \"12m 范围内持续 2 回合地震余波（困难地形）。\", { turns: aftermathTurns, unit: \"round\" })\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const sv = save(t, \"敏捷\")\n  const mod = (sv.ok ? -2 : 0) + grassPenalty\n  const r = damage(t, p, { type: \"地面\", modifier: mod, upcastBonus: false })\n  if (r.hit && !sv.ok) {\n    log(t.name + \" 敏捷豁免失败，陷入倒地状态\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.deng-yan",
    "name": "瞪眼",
    "description": "1 环起（每短休 1 次，4 环 2 次）12m 内能看见你的目标感知豁免失败物防 -45；2 环起 +5 层畏缩或恍惚（3 环 10 层）；4 环起 +震慑或恐慌 1 回合（由参数选择）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "二三环异常",
        "label": "2 / 3 环：畏缩 或 恍惚",
        "type": "string",
        "default": "畏缩"
      },
      {
        "key": "四环异常",
        "label": "4 环：震慑 或 恐慌",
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
        "code": "for (const t of targets) {\n  if (!save(t, \"感知\").ok) {\n    levelMod(t, \"物防\", -45)\n    if (ring >= 2) {\n      const st2 = 二三环异常 === \"恍惚\" ? \"恍惚\" : \"畏缩\"\n      status(t, st2, ring >= 3 ? 10 : 5)\n    }\n    if (ring >= 4) {\n      const st4 = 四环异常 === \"恐慌\" ? \"恐慌\" : \"震慑\"\n      status(t, st4, 1)\n    }\n  }\n}\nif (ring >= 4) hint(\"4 环：因瞪眼陷入恐慌的敌人须在回合内执行疾走远离且不能做其他动作（含附赠动作与反应），请由 DM 手动处理。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-ci-bo",
    "name": "电磁波",
    "description": "1 环起（每短休 1 次，4 环 2 次）附赠动作 12m 内目标：体质豁免（4 环劣势）失败获 5 层麻痹（4 环 8 层），并使敏捷/体质豁免劣势至目标下下回合开始。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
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
        "name": "电磁波",
        "accumulate": false,
        "stack": 2,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "abilitySaveMdf": {
          "敏捷": -1,
          "体质": -1
        }
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  const opts = {}\n  if (ring >= 4) opts.dis = 1\n  if (!save(t, \"体质\", opts).ok) {\n    status(t, \"麻痹\", ring >= 4 ? 8 : 5)\n    status(t, \"电磁波\", 2)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-guang-yi-shan",
    "name": "电光一闪",
    "description": "1 环起不消耗移动力直线冲到 3m（2 环 4m、5 环 6m）内目标身旁并造成 80→140 威力一般物理钝击（不触发借机）；4 环起对其借机攻击获得优势至下回合（提示）；6 环「无羁」状态由提示处理。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "一般",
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
      "range": 3,
      "width": 1,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nfor (const t of targets) {\n  damage(t, p, { type: \"一般\", aspect: \"钝击\", upcastBonus: false })\n}\nif (ring >= 4) hint(\"4 环：对被本招式命中的目标，你的借机攻击获得优势，直到你的下回合开始（请手动记录）。\")\nif (ring >= 6) hint(\"6 环：可消耗 PP 进入「无羁」状态至本回合结束：可不消耗资源移向范围内任意目标身旁（无伤害/追加效果），且可不耗 PP 仅用动作正常施放本招式。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ding-shen-fa",
    "name": "定身法",
    "description": "1 环专注至多 1 分钟：目标感知豁免失败进入「定身法」状态（不能用含姿势成分的招式、敏捷豁免劣势、使用招式需再豁免、移动消耗 +1 倍）；目标每回合开始可感知豁免结束；专注结束解除。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "定身法",
        "accumulate": false,
        "stack": 10,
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
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nfor (const t of targets) {\n  if (!save(t, \"感知\").ok) {\n    status(t, \"定身法\", 10)\n    hint(t.name + \" 被定身：无法使用含姿势（S）成分的招式、敏捷豁免劣势；每次使用招式需感知豁免失败则无法成功并扣除资源；移动力消耗 +1 倍；每回合开始可再感知豁免结束（请手动处理）。\")\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  let removed = 0\n  for (const c of allCreatures()) {\n    removed += removeStatusBySource(c, { caster: caster.code, move: moveName })\n  }\n  if (removed > 0) log(\"定身法专注结束：驱散了 \" + removed + \" 层定身法状态\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-wa-si",
    "name": "毒瓦斯",
    "description": "2 环起 12m 指定点半径 2m（3 环 3m、6 环 4m）毒瓦斯区域 3 回合：重度遮蔽；区域内开始回合或每回合首次进入者体质豁免失败获 3 层中毒并被下毒（5 环失败 7 层/成功 3 层）；4 环起可选择专注维持；6 环离开后仍被下毒 3 回合。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "毒",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "保持专注",
        "label": "4 环起：保持专注使毒瓦斯持续至主动终止或失去专注",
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
        "code": "const rad = ring >= 6 ? 4 : ring >= 3 ? 3 : 2\nconst conc = ring >= 4 && 保持专注\nif (conc) concentrate(caster)\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"毒瓦斯\", radius: rad, center: centerPt, rounds: conc ? undefined : 3 })\nhint(\"已生成「毒瓦斯」区域（半径 \" + rad + \"m）：重度遮蔽；每回合首次进入或在区域内开始回合的目标体质豁免，失败 \" + (ring >= 5 ? \"7\" : \"3\") + \" 层中毒\" + (ring >= 5 ? \"（成功仍 3 层）\" : \"\") + \" 并进入被下毒状态\" + (ring >= 6 ? \"（离开后仍持续 3 回合）\" : \"（持续至离开）\") + \"；请手动结算。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  zone.remove(\"毒瓦斯\", { owner: caster })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-zhen",
    "name": "毒针",
    "description": "0 环毒属性远程戏法（12m）：造成 10 威力物理穿刺伤害；体质豁免失败获得 3 层中毒。",
    "meta": {
      "ring": 0,
      "power": 10,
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
        "code": "for (const t of targets) {\n  const r = damage(t, 10, { type: \"毒\", aspect: \"穿刺\" })\n  if (r.hit && !save(t, \"体质\").ok) status(t, \"中毒\", 3)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.e-mo-zhi-wen",
    "name": "恶魔之吻",
    "description": "2 环近战亲吻：感知豁免失败陷入睡眠 10 回合；3 环目标魅力低于你时豁免劣势；4 环醒来后恐慌 2 回合（提示）；5 环豁免成功且魅力低于你时直接恐慌；6 环睡眠中每回合开始受 150 威力恶特殊状态伤害（自定义状态「噩梦」）。",
    "meta": {
      "ring": 2,
      "power": 150,
      "elemType": "恶",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "噩梦",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "damageOnTurn": {
          "power": 150,
          "elemType": "恶"
        }
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  let chaLower = false\n  if (ring >= 3) {\n    chaLower = Number(t.attr(\"魅力\")) < Number(caster.attr(\"魅力\"))\n  }\n  const opts = {}\n  if (ring >= 3 && chaLower) opts.dis = 1\n  const sv = save(t, \"感知\", opts)\n  if (!sv.ok) {\n    status(t, \"睡眠\", 10)\n    if (ring >= 6) status(t, \"噩梦\", 10)\n  } else if (ring >= 5 && chaLower) {\n    status(t, \"恐慌\", 2)\n  }\n}\nif (ring >= 4) hint(\"4 环：被催眠的目标醒来后进入对你的恐慌 2 回合（每回合开始感知豁免，失败须用全部移动力远离你；成功则恐慌自然结束），请手动添加。\")\nif (ring >= 6) hint(\"6 环：梦想状态中的目标每回合开始受 150 威力恶属性特殊状态伤害（已用「噩梦」状态近似，其自然流逝与睡眠同步请核对）；睡眠被强制解除时恐慌延长至 5 回合。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.er-lian-ti",
    "name": "二连踢",
    "description": "1 环起连续踢击 2 次，每次按环位提升的格斗物理钝击伤害（1–6 环：50/55/65/75/80/85）；2 环起两次均命中则目标敏捷豁免失败物防 -20；4 / 6 环暴击获得额外攻击动作（每回合 1 / 2 次，用该动作施放不耗 PP）；5 环可额外消耗附赠动作与 1 倍移动力换本次攻击优势。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "消耗附赠与移动换优势",
        "label": "5 环起：额外消耗 1 附赠动作与 1 倍移动力，使本次二连踢两次攻击均获得优势",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "额外攻击次数",
        "label": "本回合暴击获得的额外攻击次数",
        "scope": "caster",
        "initial": 0,
        "min": 0,
        "max": 2,
        "lifetime": "turn"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 50, 55, 65, 75, 80, 85][ring] || 50\nlet adv = 0\nif (ring >= 5 && 消耗附赠与移动换优势) {\n  adv = 1\n  resource(caster, \"bonusAction\", -1)\n  resource(caster, \"mov\", -caster.maxMov())\n}\nfor (const t of targets) {\n  const opts = { type: \"格斗\", aspect: \"钝击\", upcastBonus: false }\n  if (adv) opts.adv = 1\n  const r1 = damage(t, p, opts)\n  const r2 = damage(t, p, opts)\n  if (ring >= 2 && r1.hit && r2.hit && !save(t, \"敏捷\").ok) {\n    levelMod(t, \"物防\", -20)\n    log(t.name + \" 敏捷豁免失败：物防 -20\")\n  }\n  const crits = (r1.crit ? 1 : 0) + (r2.crit ? 1 : 0)\n  if (ring >= 4 && crits > 0) {\n    const limit = ring >= 6 ? 2 : 1\n    const used = vars.额外攻击次数\n    const gain = Math.min(crits, Math.max(0, limit - used))\n    if (gain > 0) {\n      vars.额外攻击次数 = used + gain\n      resource(caster, \"attackAction\", gain)\n      hint(\"二连踢暴击：获得 \" + gain + \" 个额外攻击动作（每回合上限 \" + limit + \" 次，本回合已触发 \" + (used + gain) + \" 次）；用该攻击动作施放二连踢不消耗 PP。\")\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fan-she-bi",
    "name": "反射壁",
    "description": "3 环起（每短休 1 次，5 环起 2 次）：专注至多 10 回合，给予 3m（5 环 6m）内友方 170 威力护盾（逐环 190/200/215），护盾存在时物防 +50（6 环 +100）；专注中断时全部消失。",
    "meta": {
      "ring": 3,
      "power": 170,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "5": 2
      },
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [
      {
        "key": "屏障护盾",
        "label": "本次施放的护盾值",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      },
      {
        "key": "屏障属性加成",
        "label": "本次施放的属性加成",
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
        "code": "const p = [0, 0, 0, 170, 190, 200, 215][ring] || 170\nconst bonusVal = ring >= 6 ? 100 : 50\nconst rad = ring >= 5 ? 6 : 3\nlet realShield = 0\nvars.屏障属性加成 = bonusVal\nconcentrate(caster)\nfor (const t of targets) {\n  const gained = shield(t, p, { power: true, type: \"超能力\", mod: \"感知\" })\n  if (gained > realShield) realShield = gained\n  levelMod(t, \"物防\", bonusVal)\n}\nvars.屏障护盾 = realShield\nhint(\"反射壁\" + \"：请选中范围内（\" + rad + \"m）的所有友方（含自己）；护盾持续 10 回合，目标回合开始时若离开中心超过 \" + rad + \"m，请手动移除其护盾与 \" + \"物防\" + \" +\" + bonusVal + \" 修正。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  const p = vars.屏障护盾\n  const b = vars.屏障属性加成\n  if (p > 0 || b > 0) {\n    for (const c of allCreatures()) {\n      if (c.code === caster.code || isAlly(caster, c)) {\n        removeShield(c, p)\n        levelMod(c, \"物防\", -b)\n      }\n    }\n    vars.屏障护盾 = 0\n    vars.屏障属性加成 = 0\n    hint(\"反射壁\" + \" 专注结束：已移除所有友方的护盾与 \" + \"物防\" + \" 加成（若同时存在其他来源护盾，请手动核对剩余值）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fei-dan-zhen",
    "name": "飞弹针",
    "description": "2 环起连续发射 1+1d4 根虫物理穿刺针（35→45 威力）：3 环敏捷检定（DC 12+环位）成功可穿阻挡并无视掩护、修正 +0.5；4 环起全部射击后若造成伤害则体质豁免失败获 2×（6 环 3×）伤害次数层信息素；5 环按目标信息素层数给检定优势。",
    "meta": {
      "ring": 2,
      "power": 35,
      "elemType": "虫",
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
        "code": "const p = [0, 0, 35, 35, 40, 40, 45][ring] || 35\nconst total = 1 + dice(\"1d4\")\nlet phe = 0\nfor (const t of targets) phe += t.status(\"信息素\")\nlet pathOk = false\nif (ring >= 3) {\n  if (ring >= 5 && phe >= 10) {\n    pathOk = true\n  } else {\n    const ckOpts = { dc: 12 + ring }\n    if (ring >= 5 && phe >= 5) ckOpts.adv = 2\n    else if (ring >= 5 && phe >= 1) ckOpts.adv = 1\n    pathOk = check(caster, \"敏捷\", ckOpts).ok\n  }\n  if (pathOk) hint(\"飞弹针 3 环：敏捷检定成功（DC \" + (12 + ring) + \"），本次飞针无视阻挡与掩护，伤害修正 +0.5。\")\n}\nconst bonus = pathOk ? 0.5 : 0\nfor (const t of targets) {\n  let hurt = 0\n  for (let i = 0; i < total; i++) {\n    const r = damage(t, p, { type: \"虫\", aspect: \"穿刺\", modifier: bonus, upcastBonus: false })\n    if (r.hit && r.damage > 0) hurt += 1\n  }\n  if (ring >= 4 && hurt > 0 && !save(t, \"体质\").ok) status(t, \"信息素\", (ring >= 6 ? 3 : 2) * hurt)\n}\nif (ring >= 6) hint(\"6 环：可预知针数并把任意数量分配给多个目标（请多选目标分别结算；信息素层数按所有目标之和计算）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fei-xi-ti",
    "name": "飞膝踢",
    "description": "1 环起飞身膝撞（115→230 格斗物理钝击）：攻击自然掷骰 ≤4（6 环 ≤3）时反受同威力自伤（修正 -2）；2 环可敏捷检定（DC 12+环位）免除；4 环起低骰仍伤害目标（修正 -2）；5 环触及内仅大失败自伤；6 环目标智力豁免失败获 3 回合超会心。",
    "meta": {
      "ring": 1,
      "power": 115,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "目标在触及内",
        "label": "5 环起：目标在触及范围内（无需位移，仅大失败才自伤）",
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
        "code": "const p = [0, 115, 150, 180, 200, 220, 230][ring] || 115\nconst nat = rollAttackNatural()\nconst threshold = ring >= 6 ? 3 : 4\nconst trigger = nat <= threshold && !(ring >= 5 && 目标在触及内 && nat !== 1)\nlet negated = false\nif (trigger && ring >= 2) negated = check(caster, \"敏捷\", { dc: 12 + ring }).ok\nconst dealTarget = nat > threshold || ring >= 4\nfor (const t of targets) {\n  if (!dealTarget) continue\n  const opts = { type: \"格斗\", aspect: \"钝击\", natural: nat, upcastBonus: false }\n  if (ring >= 4 && nat <= threshold) opts.modifier = -2\n  const r = damage(t, p, opts)\n  if (ring >= 6 && r.damage > 0 && !save(t, \"智力\").ok) status(t, \"超会心\", 3)\n}\nif (dealTarget) hint(\"飞膝踢：攻击原始掷骰 \" + nat + (nat <= threshold ? \"（≤\" + threshold + \"）\" : \"\") + \"；若 ≤\" + threshold + \"，4 环起仍对目标造成伤害（修正 -2）。\")\nif (trigger && !negated) {\n  damage(caster, p, { type: ring >= 6 ? \"一般\" : \"无属性\", aspect: \"钝击\", modifier: -2, upcastBonus: false })\n  hint(\"飞膝踢反伤：原始掷骰 \" + nat + \" 过低，自身受到 \" + p + \" 威力反伤（修正 -2）。\")\n} else if (trigger && negated) {\n  hint(\"飞膝踢 2 环：敏捷检定成功（DC \" + (12 + ring) + \"），免除自身反伤。\")\n}\nif (ring >= 3) hint(\"3 环起：本招式位移不再触发借机攻击；6 环施法距离扩大到 6m。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fei-xiang",
    "name": "飞翔",
    "description": "3 环（15 PP/环，costPPCustom）：飞入 3m 高空（可额外消耗移动力更高），获得「飞翔：俯冲攻击」，最多持续至下下回合开始；高空移动消耗 0.5 倍；升空触发借机等提示。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "飞行",
      "psType": "特殊",
      "costPP": 45
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "飞翔（高空）",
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
        "code": "status(caster, \"飞翔（高空）\", 2)\nhint(\"飞翔：飞入 3m 以上高空（可额外消耗移动力更高），获得「飞翔：俯冲攻击」；高空移动消耗 0.5 倍移动力；最多持续至你的下下回合开始（届时若仍在高空强行降落至最近空位）；在敌人触及内升空会触发其借机攻击。\")\nremind(\"飞翔（高空）\", \"处于高空至多到你的下下回合开始；记得使用「飞翔：俯冲攻击」或随时免费落回地面。\", { turns: 2, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fei-xiang-fu-chong-gong-ji",
    "name": "飞翔：俯冲攻击",
    "description": "3 环（15 PP/环，costPPCustom）：从高空俯冲 12m 内目标，造成 200 威力飞行物理钝击伤害并落至目标身旁最近空位；受高地规则加成。",
    "meta": {
      "ring": 3,
      "power": 200,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 45
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 200\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"飞行\", aspect: \"钝击\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.razor-leaf",
    "name": "飞叶快刀",
    "description": "草属性远程攻击（6m，4 环 12m），攻击具有优势；高环附加流血并按流血层数增伤。",
    "meta": {
      "ring": 1,
      "power": 55,
      "elemType": "草",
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
        "code": "const p = ring >= 6 ? 115 : ring >= 5 ? 110 : ring >= 4 ? 100 : ring >= 3 ? 90 : ring >= 2 ? 75 : 55\nconst usedAtk = ring >= 3 && Boolean(ctx.usedAttackAction)\nif (ring >= 3) hint(usedAtk ? \"3 环起以攻击动作施放飞叶快刀：已应用伤害修正 -1。\" : \"3 环起可使用攻击动作施放飞叶快刀（攻击动作伤害修正 -1）。\")\nif (ring >= 4) hint(\"4 环起施法距离改为 12m（受威胁）。\")\nif (ring >= 6) hint(\"6 环手册原文写为敏捷豁免且在伤害前结算；请核对是否按体质豁免处理。\")\nconst bleedCap = ring >= 6 ? 10 : 5\nfor (const t of targets) {\n  const curBleed = t.status(\"流血\")\n  let sv = null\n  if (ring >= 6) {\n    sv = save(t, \"敏捷\", { dis: 1 })\n  }\n  const dmgOpts = { type: \"草\", adv: 1, upcastBonus: false }\n  const totalMod = (ring >= 6 && curBleed > 0 ? curBleed * 0.2 : 0) + (usedAtk ? -1 : 0)\n  if (totalMod !== 0) dmgOpts.modifier = totalMod\n  const r = damage(t, p, dmgOpts)\n  if (ring >= 2 && r.hit) {\n    if (!sv) sv = save(t, \"体质\", ring >= 5 ? { dis: 1 } : undefined)\n    if (!sv.ok) {\n      const cur = t.status(\"流血\")\n      const add = Math.max(0, Math.min(2, bleedCap - cur))\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n  if (ring >= 6 && r.crit) {\n    status(t, \"流血\", 5)\n    log(t.name + \" 因飞叶快刀暴击额外获得 5 层流血\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fen-mo-mi-man",
    "name": "粉末弥漫",
    "description": "1 环（边界/索引入口）：向前方洒出同环位「毒粉 / 麻痹粉 / 催眠粉」任意一种；粉末瓶与武器涂层由 DM 记录（3 环可选 2 种，6 环 3 种或同种两次）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "草",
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
        "code": "hint(\"粉末弥漫：请按所选粉末直接使用「粉末弥漫：毒粉 / 睡眠粉 / 麻痹粉」并按其环位结算（本条目用于记录混合/粉末瓶/涂层）。\")\nhint(\"3 环可选 2 种、6 环选 3 种或同种两次；粉末瓶（1 小时工时、消耗一次招式 PP）可投掷或涂武器；6 环保存 72 小时。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fen-mo-mi-man-du-fen",
    "name": "粉末弥漫：毒粉",
    "description": "1 环起前方 3m（4 环 6m）锥状毒粉：范围内目标体质豁免失败获得 5 层中毒（2 环 8 层、5 环豁免劣势）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "草",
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
        "code": "hint(\"粉末弥漫：毒粉\" + \" 范围：你前方 \" + (ring >= 4 ? 6 : 3) + \"m 锥状范围内的所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  const opts = {}\n  if (ring >= 5) opts.dis = 1\n  if (!save(t, \"体质\", opts).ok) status(t, \"中毒\", ring >= 2 ? 8 : 5)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fen-mo-mi-man-ma-bi-fen",
    "name": "粉末弥漫：麻痹粉",
    "description": "1 环起前方 3m（4 环 6m）锥状麻痹粉：范围内目标体质豁免失败获得 5 层麻痹（2 环 8 层、5 环豁免劣势）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "草",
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
        "code": "hint(\"粉末弥漫：麻痹粉\" + \" 范围：你前方 \" + (ring >= 4 ? 6 : 3) + \"m 锥状范围内的所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  const opts = {}\n  if (ring >= 5) opts.dis = 1\n  if (!save(t, \"体质\", opts).ok) status(t, \"麻痹\", ring >= 2 ? 8 : 5)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fen-mo-mi-man-shui-mian-fen",
    "name": "粉末弥漫：睡眠粉",
    "description": "1 环起前方 3m（4 环 6m）锥状睡眠粉：范围内目标感知豁免失败获得 5 层瞌睡（2 环 8 层、5 环豁免劣势）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "草",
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
        "code": "hint(\"粉末弥漫：睡眠粉\" + \" 范围：你前方 \" + (ring >= 4 ? 6 : 3) + \"m 锥状范围内的所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  const opts = {}\n  if (ring >= 5) opts.dis = 1\n  if (!save(t, \"感知\", opts).ok) status(t, \"瞌睡\", ring >= 2 ? 8 : 5)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fen-nu-men-ya",
    "name": "愤怒门牙",
    "description": "4 环近战撕咬（200→230 一般物理穿刺）：敏捷豁免失败受伤、成功伤害修正 -2；自上回合起受过直接伤害则修正 +1 否则 -2；5 环若本回合开始受过状态伤害 +1；6 环若 HP ≤ 50% +1。",
    "meta": {
      "ring": 4,
      "power": 200,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 120
    },
    "params": [
      {
        "key": "受直接伤害",
        "label": "自你上回合开始至今受到过敌方直接伤害（修正 +1，否则 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "受状态伤害",
        "label": "5 环：本回合开始时受到过状态伤害（修正 +1）",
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
        "code": "const p = [0, 0, 0, 0, 200, 220, 230][ring] || 200\nlet base = 受直接伤害 ? 1 : -2\nif (ring >= 5 && 受状态伤害) base += 1\nif (ring >= 6 && caster.hp <= caster.maxHP * 0.5) base += 1\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const mod = base + (sv.ok ? -2 : 0)\n  damage(t, p, { type: \"一般\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gao-su-xing-xing",
    "name": "高速星星",
    "description": "1 环起发射 5→10 颗星星（每颗 15 威力一般特殊穿刺，共用一次攻击掷骰且原始掷骰至少 5）：2 环可无视路径与掩护；3 环命中后体质豁免（DC+2×星数、目标优势）失败获 10 回合「星光浸染」；5 环可分配多目标；6 环 3 颗以上命中附加「曳光」。",
    "meta": {
      "ring": 1,
      "power": 15,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "星光浸染",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      },
      {
        "name": "曳光",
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
        "code": "const count = [0, 5, 6, 7, 8, 9, 10][ring] || 5\nconst nat = Math.max(5, rollAttackNatural())\nif (targets.length === 0) {\n  hint(\"高速星星需要至少选择 1 个目标。\")\n} else {\n  if (targets.length > 1 && ring < 5) hint(\"高速星星 5 环前仅命中第一个目标（其余目标已忽略）。\")\n  const list = ring >= 5 ? targets : [targets[0]]\n  const per = Math.floor(count / list.length)\n  const extra = count - per * list.length\n  for (let k = 0; k < list.length; k++) {\n    const t = list[k]\n    const shots = per + (k === 0 ? extra : 0)\n    let hits = 0\n    for (let s = 0; s < shots; s++) {\n      const r = damage(t, 15, { type: \"一般\", aspect: \"穿刺\", natural: nat, naturalFloor: 5, upcastBonus: false })\n      if (r.hit && r.damage > 0) hits += 1\n    }\n    if (ring >= 3 && hits > 0) {\n      if (!save(t, \"体质\", { adv: 1, dc: moveDC() + hits * 2 }).ok) status(t, \"星光浸染\", 10)\n    }\n    if (ring >= 6 && hits >= 3) status(t, \"曳光\", 1)\n  }\n}\nif (ring >= 2) hint(\"2 环起：只要路径存在，星星可无视阻挡自动寻路命中并无视掩护。\")\nhint(\"高速星星：可改为保留星星（附赠动作 +30 PP，1 环最多 3 颗 / 4 环最多 4 颗，最多保留 5 / 8 颗，需专注至多 10 回合），常规施放时可额外射出已保留星星。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gao-su-yi-dong",
    "name": "高速移动",
    "description": "1 环起（每短休 1 次：2 环 2 次、4 环 3 次）：移动力 +4m（3 环 +6m、5 环 +8m）持续 10 回合，重复施放刷新；回合开始/施放后移动力大于初始移动力时回避 +1（6 环改为 +2 且移动不招致借机、可花 6m 移动力使用回避）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "飞行",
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
      "mode": "self"
    },
    "statuses": [
      {
        "name": "高速移动·4",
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
        "name": "高速移动·6",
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
        "name": "高速移动·8",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 8
      },
      {
        "name": "高速移动·8无借机",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 8,
        "noOpportunity": true
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const st = ring >= 6 ? \"高速移动·8无借机\" : ring >= 5 ? \"高速移动·8\" : ring >= 3 ? \"高速移动·6\" : \"高速移动·4\"\nstatus(caster, st, 10)\nhint(\"高速移动：移动力提升状态持续 10 回合（重复施放刷新）；若本回合开始或施放后当前移动力大于初始移动力，回避 +1（6 环改为回避 +2 且移动不触发借机，并可花 6m 移动力使用回避动作）。\")\nif (ring >= 3) hint(\"3 环起：施放后获得一次疾走动作的增益（在移动力提升后触发）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gu-tou-hui-li-biao",
    "name": "骨头回力镖",
    "description": "3 环起掷出回旋骨棒（65→85 地面物理钝击）：首个目标全伤，后续目标修正 -4（6 环 -2）；下一回合开始骨棒沿返回路径再结算一次；5 环起首个目标敏捷豁免失败移动力 -2m 持续 10 回合；接住/回程落点/武器化等由提示处理。",
    "meta": {
      "ring": 3,
      "power": 65,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "骨头回力镖·减速",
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
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 65, 75, 80, 85][ring] || 65\nfor (let i = 0; i < targets.length; i++) {\n  if (i > 0) {\n    hint(\"骨头回力镖：后续目标按修正 \" + (ring >= 6 ? \"-2\" : \"-4\") + \" 结算（其敏捷检定成功可接住骨棒），请手动核对。\")\n    damage(targets[i], p, { type: \"地面\", aspect: \"钝击\", modifier: ring >= 6 ? -2 : -4, upcastBonus: false })\n  } else {\n    const r = damage(targets[i], p, { type: \"地面\", aspect: \"钝击\", upcastBonus: false })\n    if (ring >= 5 && r.hit && !save(targets[i], \"敏捷\").ok) status(targets[i], \"骨头回力镖·减速\", 10)\n  }\n}\nhint(\"骨头回力镖：下一回合开始时骨棒将沿返回路径再次结算一次（对返回路径首个目标同伤害，5 环起同样判定减速）；4 环起可指定回程落点；接住后可作为武器或收起（不耗动作）；6 环每次成功接住使本招式后续伤害 +1（可叠加，未接住清空，先攻检定后清空）。\")\nif (targets[0]) {\n  delay(1, \"回程打击\", { unit: \"round\", args: [targets[0], p, ring], confirm: true, label: \"骨头回力镖：回程\", description: \"沿返回路径再次结算首个目标（\" + p + \" 威力地面物理钝击；5 环起失败移动力 -2m 10 回合）。\" })\n}"
      },
      {
        "on": "onTurnStart",
        "code": "hint(\"骨头回力镖：若骨棒上回合未被接住/已到回程时机，请在下一回合开始时结算返回路径上的攻击。\")"
      }
    ],
    "functions": [
      {
        "name": "回程打击",
        "params": ["t", "p", "r0"],
        "code": "if (!t) return\nconst r = damage(t, p, { type: \"地面\", aspect: \"钝击\", upcastBonus: false })\nif (r0 >= 5 && r.hit && !save(t, \"敏捷\").ok) status(t, \"骨头回力镖·减速\", 10)"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.guai-li",
    "name": "怪力",
    "description": "3 环专注至多 1 分钟：力量提高（= 施放时施法属性调整值，至少 +0），并获得力量豁免优势；狂暴衍生效果由 DM 裁定。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "格斗",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [],
    "vars": [
      {
        "key": "怪力力量",
        "label": "本次怪力提高的力量值",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      }
    ],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "怪力",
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
        }
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const bonusVal = Math.max(0, Math.floor(Number(caster.attr(castStat)) || 0))\nconcentrate(caster)\nattrMod(caster, \"力量\", bonusVal)\nvars.怪力力量 = bonusVal\nstatus(caster, \"怪力\", 10)\nhint(\"怪力：力量 +\" + bonusVal + \"，力量豁免优势；重复施放时提高量以施放时属性值为准（不计入上一次怪力）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && target.hasStatus(\"怪力\")) {\n  if (vars.怪力力量 > 0) attrMod(target, \"力量\", -vars.怪力力量)\n  vars.怪力力量 = 0\n  removeStatus(target, \"怪力\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.guang-qiang",
    "name": "光墙",
    "description": "3 环起（每短休 1 次，5 环起 2 次）：专注至多 10 回合，给予 3m（5 环 6m）内友方 170 威力护盾（逐环 190/200/215），护盾存在时特防 +50（6 环 +100）；专注中断时全部消失。",
    "meta": {
      "ring": 3,
      "power": 170,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "5": 2
      },
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [
      {
        "key": "屏障护盾",
        "label": "本次施放的护盾值",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      },
      {
        "key": "屏障属性加成",
        "label": "本次施放的属性加成",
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
        "code": "const p = [0, 0, 0, 170, 190, 200, 215][ring] || 170\nconst bonusVal = ring >= 6 ? 100 : 50\nconst rad = ring >= 5 ? 6 : 3\nlet realShield = 0\nvars.屏障属性加成 = bonusVal\nconcentrate(caster)\nfor (const t of targets) {\n  const gained = shield(t, p, { power: true, type: \"超能力\", mod: \"感知\" })\n  if (gained > realShield) realShield = gained\n  levelMod(t, \"特防\", bonusVal)\n}\nvars.屏障护盾 = realShield\nhint(\"光墙\" + \"：请选中范围内（\" + rad + \"m）的所有友方（含自己）；护盾持续 10 回合，目标回合开始时若离开中心超过 \" + rad + \"m，请手动移除其护盾与 \" + \"特防\" + \" +\" + bonusVal + \" 修正。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  const p = vars.屏障护盾\n  const b = vars.屏障属性加成\n  if (p > 0 || b > 0) {\n    for (const c of allCreatures()) {\n      if (c.code === caster.code || isAlly(caster, c)) {\n        removeShield(c, p)\n        levelMod(c, \"特防\", -b)\n      }\n    }\n    vars.屏障护盾 = 0\n    vars.屏障属性加成 = 0\n    hint(\"光墙\" + \" 专注结束：已移除所有友方的护盾与 \" + \"特防\" + \" 加成（若同时存在其他来源护盾，请手动核对剩余值）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hei-wu",
    "name": "黑雾",
    "description": "4 环（每短休 2 次）：12m 内一点半径 5m 黑雾；范围内目标能力变化等级各向基准值回归最多 70 层，不愿被影响者体质豁免成功则不受影响。",
    "meta": {
      "ring": 4,
      "power": 0,
      "elemType": "冰",
      "psType": "特殊",
      "costPP": 120,
      "maxCharge": 2,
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
        "code": "hint(\"黑雾：12m 内一点半径 5m 的神秘黑雾（请选中范围内所有目标；不愿被影响者需体质豁免，成功不受影响）。\")\nconst stats = [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]\nfor (const t of targets) {\n  if (!save(t, \"体质\").ok) continue\n  for (const st of stats) {\n    const cur = levelOf(t, st)\n    const base = levelBaseOf(t, st)\n    const diff = base - cur\n    const step = Math.max(-70, Math.min(70, diff))\n    if (step !== 0) levelMod(t, st, step)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hei-ye-mo-ying",
    "name": "黑夜魔影",
    "description": "3 环反应（看见 12m 内生物施放招式时）：目标感知豁免失败受 85→110 威力幽灵特殊伤害并恐慌 1 回合，成功伤害修正 -2 且不恐慌；5 环成功也获 3 层恍惚；4 环高环压制可打断施法（提示）；6 环触发恐慌或伤害恐慌目标回复 1 反应。",
    "meta": {
      "ring": 3,
      "power": 85,
      "elemType": "幽灵",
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
        "code": "const p = [0, 0, 0, 85, 95, 100, 110][ring] || 85\nfor (const t of targets) {\n  const sv = save(t, \"感知\")\n  const r = damage(t, p, { type: \"幽灵\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(t, \"恐慌\", 1)\n  else if (ring >= 5) status(t, \"恍惚\", 3)\n}\nif (ring >= 4) hint(\"4 环：目标因本招式陷入恐慌且本招式环位高于其正在施放的种族招式环位时，可直接打断该招式（不返还动作与 PP）；职业法术不受影响。\")\nif (ring >= 6) hint(\"6 环：造成恐慌或对恐慌目标造成伤害时，你可以回复 1 个反应。\")"
      },
      {
        "on": "onEnemyCast",
        "code": "hint(\"黑夜魔影：看见 \" + target.name + \" 正在施放「\" + moveName + \"」——可使用 1 个反应主动施放黑夜魔影反制（需在 12m 内且其正对你使用种族招式）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hou-jiao",
    "name": "吼叫",
    "description": "3 环起（每短休 1 次，6 环 2 次）：前方 6m（6 环 12m）锥形范围内能听见的敌人感知豁免失败进入恐慌 3 回合（强制疾走等由 DM 裁定）；6 环豁免成功也获得 5 层恍惚。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "6": 2
      },
      "chargeAt": "每短休"
    },
    "params": [],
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
        "code": "hint(\"吼叫范围：你前方 \" + (ring >= 6 ? 12 : 6) + \"m 锥形范围内能听见声音的敌方目标。\")\nfor (const t of targets) {\n  const sv = save(t, \"感知\")\n  if (!sv.ok) {\n    status(t, \"恐慌\", 3)\n    hint(t.name + \" 陷入恐慌：回合开始时需再次感知豁免，失败则必须用全部动作疾走远离你（请 DM 在先攻面板手动处理）。\")\n  } else if (ring >= 6) {\n    status(t, \"恍惚\", 5)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hua-ban-wu",
    "name": "花瓣舞",
    "description": "4 环对周围 4m 敌方：敏捷豁免失败受 140 威力草特殊伤害、成功修正 -2；随后进入「花瓣舞」3 回合（移动力 +2m、消耗 0.5 倍、回避 +5、敏捷豁免优势、移动不招致借机、每回合可无 PP 再施放）；结束时混乱 3 回合。",
    "meta": {
      "ring": 4,
      "power": 140,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 120
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "花瓣舞",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -5,
        "movMdf": 2,
        "noOpportunity": true,
        "abilitySaveMdf": {
          "敏捷": 1
        }
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, 140, { type: \"草\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n}\nstatus(caster, \"花瓣舞\", 3)\nhint(\"花瓣舞状态：期间移动力 +2m、消耗 0.5 倍、回避 +5、敏捷豁免优势、移动不招致借机，每回合一次可用 1 动作再次施放本招式（不耗 PP）；无法进行普通攻击、道具、其他招式或专注；状态结束进入混乱 3 回合。\")"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"花瓣舞\") {\n  status(target, \"混乱\", 3)\n  log(target.name + \" 的花瓣舞结束：陷入混乱 3 回合\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huan-xiang-guang-xian",
    "name": "幻象光线",
    "description": "1 环起超能力特殊光束（80→140）：2 环智力豁免失败获 2 层困惑；3 环体质豁免失败目盲 1 回合；4 环混乱目标 2 环豁免失败再延长混乱 1 回合；5 环体质豁免劣势；6 环 2 环豁免失败改为 2 + 施法属性调整值层困惑。",
    "meta": {
      "ring": 1,
      "power": 80,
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"超能力\", upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2 && !save(t, \"智力\").ok) {\n    const n = ring >= 6 ? 2 + Math.max(0, Math.floor(Number(caster.attr(castStat)) || 0)) : 2\n    status(t, \"困惑\", n)\n    if (ring >= 4 && t.hasStatus(\"混乱\")) status(t, \"混乱\", 1)\n  }\n  if (ring >= 3) {\n    const svOpts = {}\n    if (ring >= 5) svOpts.dis = 1\n    if (!save(t, \"体质\", svOpts).ok) status(t, \"目盲\", 1)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hui-zhi",
    "name": "挥指",
    "description": "1 环（边界型）：随机施放一个环位低于本招式的宝可梦招式；随机抽取、面朝方向与目标选择均交 DM 人工执行，仅提供提示。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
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
        "code": "hint(\"挥指：由 DM 随机抽取一个环位低于本招式当前环位的宝可梦招式并施放（排除挥指及类似随机招式、专有/传奇动作、会直接导致自己死亡的招式等）。\")\nhint(\"选取规则：范围招式中心点在你面朝方向延长线上（不超过施法距离）随机一点；需指定目标的招式自动选中面朝方向延长线上最近的合理目标。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hui-xuan-ti",
    "name": "回旋踢",
    "description": "1 环起对触及范围内所有敌人进行徒手近战普通攻击（120→215 威力格斗物理钝击）：敏捷豁免失败受伤并附加 2 层看破（4 环 3 层）；5 环起另一次力量豁免失败可倒地或击退 3m；6 环豁免成功也受伤但修正 -4 且无附加效果。",
    "meta": {
      "ring": 1,
      "power": 120,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "五环击退",
        "label": "5 环：力量豁免失败时改为击退 3m（默认改为倒地）",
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
        "code": "const p = [0, 120, 135, 170, 190, 200, 215][ring] || 120\nif (ring >= 3) hint(\"3 环起：可用攻击动作施放回旋踢。\")\nif (ring >= 6) hint(\"6 环：范围扩大为触及 +1.5m。\")\nfor (const t of targets) {\n  if (isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  if (!sv.ok) {\n    damage(t, p, { type: \"格斗\", aspect: \"钝击\", upcastBonus: false })\n    if (ring >= 2) status(t, \"看破\", ring >= 4 ? 3 : 2)\n    if (ring >= 5 && !save(t, \"力量\").ok) {\n      if (五环击退) push(t, 3)\n      else status(t, \"倒地\", 1)\n    }\n  } else if (ring >= 6) {\n    damage(t, p, { type: \"格斗\", aspect: \"钝击\", modifier: -4, upcastBonus: false })\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-yan-quan",
    "name": "火焰拳",
    "description": "1 环起火属性近战徒手攻击（85→175 威力物理钝击）：体质豁免失败附加灼伤（2 环 3 层、5 环 5 层）；3 环暴击阈值 -1；4 / 6 环目标每 5 / 3 层灼伤使攻击原始掷骰 +1（至多 +20）。",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const opts = { type: \"火\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 3) opts.critThreshold = 19\n  if (ring >= 4) {\n    const burn = t.status(\"灼伤\")\n    const per = ring >= 6 ? 3 : 5\n    opts.naturalBonus = Math.min(20, Math.floor(burn / per))\n  }\n  const r = damage(t, p, opts)\n  if (r.hit && !save(t, \"体质\").ok) {\n    const n = ring >= 5 ? 5 : ring >= 2 ? 3 : 2\n    status(t, \"灼伤\", n)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-yan-xuan-wo",
    "name": "火焰旋涡",
    "description": "1 环起专注至多 1 分钟：12m 指定点半径 1.5m（2 环 1.5–3m、5 环 1.5–5m）火焰漩涡（困难地形）：敏捷豁免失败受 50→110 威力火特殊伤害，成功修正 -2；3 环失败束缚 1 回合；4 环束缚目标受伤后再力量豁免失败拉近 1.5m（6 环 3m）；6 环受伤附加 3 层灼伤；区域内开始/进入重复结算由 DM 处理。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "漩涡半径",
        "label": "2 / 5 环自选半径（1.5–3m / 1.5–5m）",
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
        "code": "const p = [0, 50, 70, 80, 90, 100, 110][ring] || 50\nconst maxR = ring >= 5 ? 5 : ring >= 2 ? 3 : 1.5\nconst rad = Math.max(1.5, Math.min(maxR, Number(漩涡半径) || 1.5))\nconcentrate(caster)\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"火焰旋涡\", radius: rad, center: centerPt })\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"火\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    if (ring >= 3) status(t, \"束缚\", 1)\n    if (ring >= 4 && r.hit && t.hasStatus(\"束缚\") && !save(t, \"力量\").ok) hint(t.name + \" 被拉向漩涡中心 \" + (ring >= 6 ? 3 : 1.5) + \"m（请手动移动）。\")\n  }\n  if (ring >= 6 && r.hit) status(t, \"灼伤\", 3)\n}\nhint(\"火焰旋涡（半径 \" + rad + \"m，困难地形）：区域内开始回合或每回合首次进入的目标同样需敏捷豁免（每回合每目标最多一次）；若施法者受威胁则攻击具有劣势（请手动处理）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  zone.remove(\"火焰旋涡\", { owner: caster })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-qu",
    "name": "汲取",
    "description": "2 环起虫物理穿刺（85→130）并回复造成伤害的 50%（4 环攻击流血目标有优势且回复 75%）：3 环起体质豁免失败 2 层流血（上限 10）；5 环起另加 2 层信息素；6 环对 HP≥50% 目标伤害 +1 且其豁免劣势，对 HP<50% 目标施加四维 -15。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "虫",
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
        "code": "const p = [0, 0, 85, 100, 115, 125, 130][ring] || 85\nfor (const t of targets) {\n  const bleed = t.hasStatus(\"流血\")\n  const opts = { type: \"虫\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 4 && bleed) opts.adv = 1\n  const highHP = t.hp * 2 >= t.maxHP\n  if (ring >= 6 && highHP) opts.modifier = 1\n  const r = damage(t, p, opts)\n  if (r.damage > 0) heal(caster, Math.floor(r.damage * (ring >= 4 && bleed ? 0.75 : 0.5)))\n  if (ring >= 3 && r.hit) {\n    const svOpts = {}\n    if (ring >= 6 && highHP) svOpts.dis = 1\n    if (!save(t, \"体质\", svOpts).ok) {\n      const cur = t.status(\"流血\")\n      const add = Math.max(0, Math.min(10 - cur, 2))\n      if (add > 0) status(t, \"流血\", add)\n      if (ring >= 5) status(t, \"信息素\", 2)\n    }\n  }\n  if (ring >= 6 && !highHP && r.hit) {\n    levelMod(t, \"物攻\", -15)\n    levelMod(t, \"物防\", -15)\n    levelMod(t, \"特攻\", -15)\n    levelMod(t, \"特防\", -15)\n  }\n}\nif (ring >= 6) hint(\"6 环：濒死状态目标受到伤害时获得 1 层力竭（未自动化，请 DM 手动记录）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-guang-shu",
    "name": "极光束",
    "description": "1 环起冰特殊光束（80→140）：2 环力量豁免失败物攻 -20；4 环智力豁免失败特攻 -20；3 环起气温下降 ≥5 时给予目标点附近友方同威力护盾（修正 -2 / 5 环 -1 / 6 环无修正且 3m），提示手算。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "冰",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"冰\", upcastBonus: false })\n  if (r.hit && ring >= 2 && !save(t, \"力量\").ok) levelMod(t, \"物攻\", -20)\n  if (r.hit && ring >= 4 && !save(t, \"智力\").ok) levelMod(t, \"特攻\", -20)\n}\nconst cold = (Number(env.get(\"气温下降\")) || 0) >= 5\nif (ring >= 3 && (cold || ring >= 6)) hint(\"极光束护盾：给予目标点附近 \" + (ring >= 6 && cold ? 3 : 1.5) + \"m 内友方 \" + p + \" 威力护盾（修正 \" + (ring >= 6 && cold ? \"0\" : ring >= 5 ? \"-1\" : \"-2\") + \"），持续至你的下回合开始（6 环 5 回合）；持盾者处于气温下降 ≥5 层时受伤修正 -1。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-luo-qian",
    "name": "极落钳",
    "description": "5 环近战巨钳（触及）：只能对被擒抱或束缚的目标使用；敏捷豁免失败受 245 威力一般物理挥砍伤害，成功伤害修正 -2；被自身或队友擒抱的目标豁免具有劣势。",
    "meta": {
      "ring": 5,
      "power": 245,
      "elemType": "一般",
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
        "code": "for (const t of targets) {\n  const held = grappledBy(t)\n  const isHeld = !!held\n  if (!isHeld && !t.hasStatus(\"束缚\")) {\n    hint(t.name + \" 未被擒抱或束缚，极落钳无法对其使用。\")\n    continue\n  }\n  const svOpts = {}\n  if (isHeld && isAlly(caster, held)) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  damage(t, 245, { type: \"一般\", aspect: \"挥砍\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-sheng-zhong-zi",
    "name": "寄生种子",
    "description": "1 环起 12m 内目标力量豁免失败进入「寄生种子」状态 10 回合：目标每回合开始再力量豁免，成功解除，失败受 50→110 威力草特殊伤害并等量治疗施法者；2 / 4 环移动力 -3m / -5m；3 / 5 环附加物防 / 特防 -10；4 环目标自身豁免劣势；6 环状态结束可传染（提示）。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [
      {
        "key": "种子环位",
        "label": "施放寄生种子时的环位",
        "scope": "caster",
        "initial": 1,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "寄生种子",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      },
      {
        "name": "寄生种子·减速3",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -3
      },
      {
        "name": "寄生种子·减速5",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -5
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "vars.种子环位 = ring\nconst seed = ring >= 4 ? \"寄生种子·减速5\" : ring >= 2 ? \"寄生种子·减速3\" : \"寄生种子\"\nfor (const t of targets) {\n  const opts = {}\n  if (ring >= 4) opts.dis = 1\n  if (!save(t, \"力量\", opts).ok) status(t, seed, 10)\n}"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code === caster.code) {\n} else {\n  const seedName = target.hasStatus(\"寄生种子·减速5\") ? \"寄生种子·减速5\" : target.hasStatus(\"寄生种子·减速3\") ? \"寄生种子·减速3\" : target.hasStatus(\"寄生种子\") ? \"寄生种子\" : \"\"\n  if (seedName) {\n    const r0 = Math.max(1, Number(vars.种子环位) || 1)\n    const p = [0, 50, 70, 85, 95, 100, 110][r0] ?? 50\n    const opts = {}\n    if (r0 >= 4) opts.dis = 1\n    if (save(target, \"力量\", opts).ok) {\n      removeStatus(target, seedName)\n      log(target.name + \" 挣脱了寄生种子\")\n    } else {\n      const r = damage(target, p, { type: \"草\", upcastBonus: false })\n      if (r.damage > 0) heal(caster, r.damage)\n      if (r0 >= 3) levelMod(target, \"物防\", -10)\n      if (r0 >= 5) levelMod(target, \"特防\", -10)\n    }\n  }\n}\nif (ring >= 6 && target.code === caster.code) hint(\"6 环：寄生种子结束时可传染给目标周围 3m 内随机一名未被寄生的敌人（请手动处理）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jia-zhu",
    "name": "夹住",
    "description": "1 环起夹击目标（65→130 一般物理挥砍）：敏捷豁免失败被擒抱，2 环起同时物防 -20；3 环起每回合开始额外豁免失败物防可再叠加 -10（5 环上限 -70，提示）；6 环对已被本招式擒抱的目标伤害修正 +2。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "一般",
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
        "code": "const p = [0, 65, 85, 100, 115, 125, 130][ring] || 65\nfor (const t of targets) {\n  const held = grappledBy(t)\n  const heldByMe = !!(held && held.code === caster.code)\n  const mod = ring >= 6 && heldByMe ? 2 : 0\n  const r = damage(t, p, { type: \"一般\", aspect: \"挥砍\", modifier: mod, upcastBonus: false })\n  if (r.hit && !save(t, \"敏捷\").ok) {\n    grapple(t, caster)\n    if (ring >= 2) levelMod(t, \"物防\", -20)\n  }\n}\nif (ring >= 3) hint(\"3 环起：被擒抱目标每回合开始额外敏捷豁免，失败物防可叠加 -10（5 环起上限 -70）；4 环起其脱离擒抱的运动对抗劣势；请手动叠加与记录。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jian-ci-jia-nong-pao",
    "name": "尖刺加农炮",
    "description": "1 环起向目标射出 1+1d4 发尖刺（25→40 威力一般物理穿刺，4 环 2+1d4）；2 环可改为附赠动作向 3m 锥形所有目标射击（1d2 发，4 环 1d3，6 环 1+1d2）；3 / 6 环可穿透身后目标（修正 -2 / -4）；5 环命中后体质豁免失败附加流血（=命中次数，上限 10）。",
    "meta": {
      "ring": 1,
      "power": 25,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "2": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "锥形形态",
        "label": "2 环起：消耗附赠动作改为前方 3m 锥形范围形态",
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
        "code": "const p = [0, 25, 30, 40, 40, 40, 40][ring] || 25\nconst cone = ring >= 2 && 锥形形态\nif (cone) {\n  resource(caster, \"bonusAction\", -1)\n  hint(\"尖刺加农炮（锥形）：前方 3m 锥形范围内所有目标承受相同次数的尖刺攻击（请选中范围内所有目标）。\")\n  const total = ring >= 6 ? 1 + dice(\"1d2\") : ring >= 4 ? dice(\"1d3\") : dice(\"1d2\")\n  for (const t of targets) {\n    let hitCount = 0\n    for (let i = 0; i < total; i++) {\n      const r = damage(t, p, { type: \"一般\", aspect: \"穿刺\", upcastBonus: false })\n      if (r.hit) hitCount += 1\n    }\n    if (ring >= 5 && hitCount > 0 && !save(t, \"体质\").ok) {\n      const cur = t.status(\"流血\")\n      const add = Math.max(0, Math.min(10 - cur, hitCount))\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n} else {\n  const total = (ring >= 4 ? 2 : 1) + dice(\"1d4\")\n  for (const t of targets) {\n    let hitCount = 0\n    for (let i = 0; i < total; i++) {\n      const r = damage(t, p, { type: \"一般\", aspect: \"穿刺\", upcastBonus: false })\n      if (r.hit) hitCount += 1\n    }\n    if (ring >= 5 && hitCount > 0 && !save(t, \"体质\").ok) {\n      const cur = t.status(\"流血\")\n      const add = Math.max(0, Math.min(10 - cur, hitCount))\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n  if (ring >= 3) hint(\"3 / 6 环：常规形态尖刺可穿透主目标命中身后另一目标（修正 -2 / -4，仅一次 / 两次，射程内），请手动选择穿透目标结算。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.swords-dance",
    "name": "剑舞",
    "description": "1 环起（每短休 1 次）：耗 1m 移动力，物攻 +45（3 环 +55，5 环 +65），下次攻击命中减值无效。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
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
    "params": [],
    "vars": [
      {
        "key": "免劣势",
        "scope": "caster",
        "initial": 0,
        "min": 0,
        "max": 1,
        "lifetime": "encounter"
      },
      {
        "key": "剑舞增伤",
        "scope": "caster",
        "initial": 0,
        "min": 0,
        "max": 1,
        "lifetime": "encounter"
      },
      {
        "key": "剑舞优势",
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
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"2 环每短休 2 次，4 环每短休 3 次；增益持续至下下回合开始。\")\nresource(caster, \"mov\", -1)\nlevelMod(caster, \"物攻\", ring >= 5 ? 65 : ring >= 3 ? 55 : 45)\nvars.免劣势 = 1\nif (ring >= 3) vars.剑舞增伤 = 1\nif (ring >= 6) vars.剑舞优势 = 1\nremind(\"剑舞增益\", \"至下下回合开始前：第一次攻击命中减值无效\" + (ring >= 3 ? \"、伤害修正 +0.5\" : \"\") + (ring >= 6 ? \"、获得优势\" : \"\") + \"。\", { turns: 2, unit: \"turn\" })"
      },
      {
        "on": "onBeforeAttack",
        "code": "if (vars.免劣势 > 0) {\n  vars.免劣势 = 0\n  ignoreDis()\n  log(\"剑舞：本次攻击命中减值无效\")\n}\nif (vars.剑舞增伤 > 0) {\n  vars.剑舞增伤 = 0\n  hint(\"剑舞（3 环起）：本次攻击伤害修正 +0.5。\")\n}\nif (vars.剑舞优势 > 0) {\n  vars.剑舞优势 = 0\n  attackAdv(1)\n  log(\"剑舞（6 环）：本次攻击获得优势\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jiao-zhuang",
    "name": "角撞",
    "description": "1 环起一般物理穿刺（100→175）：2 / 4 环敏捷豁免失败物防 -20 / -30（4 环起可叠加至 -50）；3 环起未过敏捷豁免者再体质豁免失败获 3 层流血（上限 10）；5 环起对物防等级 < 0 目标攻击优势；6 环目标豁免劣势、可用攻击动作。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "一般",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const opts = { type: \"一般\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 5 && levelOf(t, \"物防\") < 0) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  const svOpts = {}\n  if (ring >= 6) svOpts.dis = 1\n  if (!save(t, \"敏捷\", svOpts).ok) {\n    levelMod(t, \"物防\", ring >= 4 ? -30 : -20)\n    if (ring >= 3 && !save(t, \"体质\").ok) {\n      const cur = t.status(\"流血\")\n      const add = Math.max(0, Math.min(10 - cur, 3))\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n}\nif (ring >= 4) hint(\"4 环起：本招式的物防下降可叠加，最多 -50（请手动控制）。\")\nif (ring >= 6) hint(\"6 环起：可用攻击动作施放角撞。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jiao-zuan",
    "name": "角钻",
    "description": "5 环近战角刺：攻击具有劣势；目标敏捷豁免失败受 285 威力一般物理穿刺伤害，成功伤害修正 -2。",
    "meta": {
      "ring": 5,
      "power": 285,
      "elemType": "一般",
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
        "code": "const p = 285\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const r = sv.ok ? damage(t, p, { type: \"一般\", aspect: \"穿刺\", dis: 1, modifier: -2 }) : damage(t, p, { type: \"一般\", aspect: \"穿刺\", dis: 1 })\n  if (!r.hit && !sv.ok) log(t.name + \" 豁免失败\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jiao-sheng",
    "name": "叫声",
    "description": "1 环起（每短休 1 次，4 环 2 次）：周围 12m 内能听见的敌人感知豁免（劣势）失败则物攻 -25；4 环起失败者额外获得 5 层共振。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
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
        "code": "hint(\"叫声范围：你周围 12m 内能听见声音的敌方目标（请选中范围内敌人分别结算）。\")\nfor (const t of targets) {\n  if (!save(t, \"感知\", { dis: 1 }).ok) {\n    levelMod(t, \"物攻\", -25)\n    if (ring >= 4) status(t, \"共振\", 5)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-bo",
    "name": "精神波",
    "description": "0 环超能力远程戏法（12m）：造成 35 威力特殊伤害；智力豁免失败获得 1 层破防。",
    "meta": {
      "ring": 0,
      "power": 35,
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
        "code": "for (const t of targets) {\n  const r = damage(t, 35, { type: \"超能力\" })\n  if (r.hit && !save(t, \"智力\").ok) status(t, \"破防\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-qiang-nian",
    "name": "精神强念",
    "description": "1 环起 3m 内超能力特殊攻击（95→165）：2 环魅力豁免失败特防 -20；3 / 5 环再失败 2 / 3 层困惑；4 环受伤目标下回合前无法用反应；6 环第二次魅力豁免失败则两回合禁反应，且豁免 DC 随目标困惑/畏缩/恍惚层数、特防等级负值提升，混乱/失能/恐慌时自动失败。",
    "meta": {
      "ring": 1,
      "power": 95,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "精神强念·禁反",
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
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 95, 105, 130, 145, 155, 165][ring] || 95\nfor (const t of targets) {\n  const dc = moveDC() + (ring >= 6 ? t.status(\"困惑\") + t.status(\"畏缩\") + t.status(\"恍惚\") + Math.floor(Math.max(0, -levelOf(t, \"特防\")) / 5) : 0)\n  const autoFail = ring >= 6 && (t.hasStatus(\"混乱\") || t.hasStatus(\"失能\") || t.hasStatus(\"恐慌\"))\n  const r = damage(t, p, { type: \"超能力\", upcastBonus: false })\n  if (!r.hit) continue\n  const saved = autoFail ? false : save(t, \"魅力\", { dc }).ok\n  if (!saved) {\n    if (ring >= 2) levelMod(t, \"特防\", -20)\n    if (ring >= 3) status(t, \"困惑\", ring >= 5 ? 3 : 2)\n  }\n  if (ring >= 4 && ring < 6 && r.damage > 0) status(t, \"精神强念·禁反\", 1)\n  if (ring >= 6 && r.damage > 0) {\n    const saved2 = autoFail ? false : save(t, \"魅力\", { dc }).ok\n    if (!saved2) status(t, \"精神强念·禁反\", 2)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-he-pi",
    "name": "居合劈",
    "description": "2 环近战普通攻击（110 威力一般物理挥砍）：对植物类敌人具有优势；预备时自动获得固有招式「居合劈：圆斩」，解除预备时移除。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "植物类目标",
        "label": "目标是植物类敌人（攻击具有优势）",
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
        "code": "hint(\"预备居合劈时自动获得固有招式「居合劈：圆斩」，解除预备时移除（请手动添加/移除）。\")\nfor (const t of targets) {\n  const opts = { type: \"一般\", aspect: \"挥砍\", upcastBonus: false }\n  if (植物类目标) opts.adv = 1\n  damage(t, 110, opts)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-he-pi-yuan-zhan",
    "name": "居合劈：圆斩",
    "description": "2 环（每短休 1 次）：以自身为圆心对半径 3m 内所有单位各进行一次近战普通攻击（90 威力一般物理挥砍，对植物类敌人具有优势）；可清除范围内非魔法植物相关困难地形/范围效果，魔法造成需力量技术检定（提示）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 60,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "植物类目标",
        "label": "范围目标按植物类敌人处理（攻击具有优势）",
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
        "code": "hint(\"居合劈：圆斩范围：以你为圆心半径 3m 内所有单位（请选中范围内所有目标）。\")\nfor (const t of targets) {\n  const opts = { type: \"一般\", aspect: \"挥砍\", upcastBonus: false }\n  if (植物类目标) opts.adv = 1\n  damage(t, 90, opts)\n}\nhint(\"非魔法植物类困难地形与范围效果自动清除；魔法造成的需进行力量技术检定（DC=效应强度），成功才可清除（请 DM 裁定）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-du",
    "name": "剧毒",
    "description": "3 环起对 12m 内目标施加毒素：体质豁免失败获得 10 层中毒（5 环改为剧毒，成功仍 5 层中毒；6 环成功仍 10 层）；4 环附加「被下毒」；6 环对已剧毒目标失败时立即结算剧毒伤害并产生 2m 毒素迸发（提示）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "毒",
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
        "code": "if (ring >= 3) hint(\"剧毒：若你拥有至少 30 点毒属性一致加成（STAB），目标的体质豁免具有劣势，请手动改为劣势或自行判断。\")\nif (ring >= 6) hint(\"6 环：若目标处于剧毒状态且本次体质豁免失败，其剧毒立即结算一次伤害，并对目标周围 2m 其他目标产生毒素迸发（体质豁免失败 10 层中毒 / 成功 5 层中毒），请手动选择范围目标结算。\")\nfor (const t of targets) {\n  const alreadyToxic = t.hasStatus(\"剧毒\")\n  const sv = save(t, \"体质\")\n  if (!sv.ok) {\n    if (ring >= 5) {\n      status(t, \"剧毒\", 1)\n    } else {\n      status(t, \"中毒\", 10)\n    }\n    if (ring >= 4) status(t, \"被下毒\", 1)\n    if (ring >= 6 && alreadyToxic) {\n      tickStatus(t, \"剧毒\")\n      hint(t.name + \" 的剧毒立即结算一次伤害，并请结算 2m 毒素迸发。\")\n    }\n  } else {\n    if (ring >= 6) {\n      status(t, \"中毒\", 10)\n    } else if (ring >= 5) {\n      status(t, \"中毒\", 5)\n    }\n  }\n}\nhint(\"剧毒对食物/水源的污染效果（使饮用者获得被下毒至下一次长休）请由 DM 手动记录。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-qi",
    "name": "聚气",
    "description": "1 环自身增益：保持专注至多 2 回合，期间自身所有攻击掷骰具有优势；专注结束时「聚气」状态解除。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "聚气",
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
        "code": "concentrate(caster)\nstatus(caster, \"聚气\", 2)\nhint(\"聚气持续至你的下下回合开始（约 2 回合）；期间你的所有攻击掷骰具有优势，专注被打断时状态立即解除。\")"
      },
      {
        "on": "onBeforeAttack",
        "code": "if (attacker.hasStatus(\"聚气\")) attackAdv(1)"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && target.hasStatus(\"聚气\")) {\n  removeStatus(target, \"聚气\")\n  log(target.name + \" 的聚气随专注结束而解除\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lei-dian-quan",
    "name": "雷电拳",
    "description": "1 环起电属性近战徒手攻击（85→175 威力物理钝击）：体质豁免失败附加麻痹（2 环 3 层、5 环 5 层）；3 环暴击阈值 -1；4 / 6 环目标每 5 / 3 层麻痹使攻击原始掷骰 +1（至多 +20）。",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const opts = { type: \"电\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 3) opts.critThreshold = 19\n  if (ring >= 4) {\n    const para = t.status(\"麻痹\")\n    const per = ring >= 6 ? 3 : 5\n    opts.naturalBonus = Math.min(20, Math.floor(para / per))\n  }\n  const r = damage(t, p, opts)\n  if (r.hit && !save(t, \"体质\").ok) {\n    const n = ring >= 5 ? 5 : ring >= 2 ? 3 : 2\n    status(t, \"麻痹\", n)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.luan-ji",
    "name": "乱击",
    "description": "1 环起用角或喙连续刺击 1+1d4 次（4 环改为 2+1d4 次），每次 25 威力一般物理穿刺；2 环起攻击后目标体质豁免失败则物防变化等级 -5×命中次数（6 环计入暴击且限制在 -20 至 -70）；3 环起目标物防等级每低 20 暴击阈值 -1；5 环攻击前目标敏捷豁免失败则本次攻击具有优势。",
    "meta": {
      "ring": 1,
      "power": 25,
      "elemType": "一般",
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
        "code": "const p = [0, 25, 35, 45, 50, 50, 50][ring] || 25\nfor (const t of targets) {\n  const low = Math.max(0, -levelOf(t, \"物防\"))\n  const opts = { type: \"一般\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 3) opts.critThreshold = Math.max(2, 20 - Math.floor(low / 20))\n  if (ring >= 5 && !save(t, \"敏捷\").ok) opts.adv = 1\n  const total = (ring >= 4 ? 2 : 1) + dice(\"1d4\")\n  let hits = 0\n  let crits = 0\n  for (let i = 0; i < total; i++) {\n    const r = damage(t, p, opts)\n    if (r.hit) hits += 1\n    if (r.crit) crits += 1\n  }\n  if (ring >= 2 && hits > 0 && !save(t, \"体质\").ok) {\n    let loss = 5 * hits\n    if (ring >= 6) loss = Math.max(20, Math.min(70, 5 * (hits + crits * 2)))\n    levelMod(t, \"物防\", -loss)\n    log(t.name + \" 体质豁免失败：物防变化等级 -\" + loss + \"（命中 \" + hits + \" 次）\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.luan-zhua",
    "name": "乱抓",
    "description": "1 环起疯狂抓击 1+1d4 次（3 环起 2+1d4，6 环 2+1d6），每次 25 威力一般物理挥砍；造成伤害后目标敏捷豁免失败获得等于命中伤害次数的流血（上限 5 层，4 环起 10 层；2 环 DC + 伤害次数，6 环 DC +2×次数；5 环流血翻倍）。",
    "meta": {
      "ring": 1,
      "power": 25,
      "elemType": "一般",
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
        "code": "const p = [0, 25, 30, 30, 35, 35, 35][ring] || 25\nif (ring >= 4) hint(\"乱抓 4 环：本招式造成伤害后不会触发流血的受击衰减（其他来源仍会减少），请勿在本次结算中扣减流血层数。\")\nfor (const t of targets) {\n  const total = ring >= 6 ? 2 + dice(\"1d6\") : ring >= 3 ? 2 + dice(\"1d4\") : 1 + dice(\"1d4\")\n  let hurt = 0\n  for (let i = 0; i < total; i++) {\n    const r = damage(t, p, { type: \"一般\", aspect: \"挥砍\", upcastBonus: false })\n    if (r.hit && r.damage > 0) hurt += 1\n  }\n  if (hurt > 0) {\n    const dc = moveDC() + (ring >= 6 ? hurt * 2 : ring >= 2 ? hurt : 0)\n    if (!save(t, \"敏捷\", { dc }).ok) {\n      const want = (ring >= 5 ? 2 : 1) * hurt\n      const cap = ring >= 4 ? 10 : 5\n      const cur = t.status(\"流血\")\n      const add = Math.max(0, Math.min(cap - cur, want))\n      if (add > 0) {\n        status(t, \"流血\", add)\n        log(t.name + \" 敏捷豁免失败（DC \" + dc + \"）：获得 \" + add + \" 层流血（上限 \" + cap + \" 层）\")\n      }\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mo-fang",
    "name": "模仿",
    "description": "1 环（边界型）：附赠动作复制 30m 内见过的种族招式或职业法术（环位低于本招式），覆盖本招式 1 分钟后还原；复制不改写招式库，仅提示与计时。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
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
        "code": "hint(\"模仿：手动复制一个自你上回合开始至今见过（30m 内）的种族招式或职业法术（环位必须低于本招式环位），覆盖本招式并在招式库中记录。\")\nhint(\"复制招式继承原施术者的施法关键属性；伤害修正 -2；目标对其豁免具有优势；施放不消耗 PP；1 分钟后还原为「模仿」。不能复制种族/职业动作、专有动作与传奇动作。\")\nremind(\"模仿（1 分钟）\", \"1 分钟后本招式变回「模仿」；复制招式施放不耗 PP、伤害修正 -2、目标豁免优势。\", { turns: 10, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mo-gu-bao-zi",
    "name": "蘑菇孢子",
    "description": "4 环 12m 指定点半径 4m 孢子区域 2 回合（6 环 3 回合，可选专注至多 10 回合）：区域内目标体质豁免失败睡眠 3 回合、成功 5 层瞌睡；5 环瞌睡目标豁免劣势；6 环睡眠自然结束再豁免失败重回睡眠（提示）。",
    "meta": {
      "ring": 4,
      "power": 0,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 120
    },
    "params": [
      {
        "key": "保持专注",
        "label": "6 环：保持专注使孢子区域最多持续 10 回合（断专注仍至少 3 回合）",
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
        "code": "const conc = ring >= 6 && 保持专注\nif (conc) concentrate(caster)\nconst rounds = conc ? 10 : ring >= 6 ? 3 : 2\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"蘑菇孢子\", radius: 4, center: centerPt, rounds: rounds })\nfor (const t of targets) {\n  const svOpts = {}\n  if (ring >= 5 && t.status(\"瞌睡\") > 0) svOpts.dis = 1\n  if (!save(t, \"体质\", svOpts).ok) status(t, \"睡眠\", 3)\n  else status(t, \"瞌睡\", 5)\n}\nhint(\"蘑菇孢子区域（半径 4m，持续 \" + rounds + \" 回合）：每回合首次进入或在区域内开始回合的未睡眠目标同样需体质豁免（失败睡眠 3 回合 / 成功 5 层瞌睡）；可收集孢子制作粉末瓶。\")\nif (ring >= 6) hint(\"6 环：区域内睡眠自然结束的目标需额外体质豁免，失败则重新陷入睡眠至其下回合开始；专注被打断仍至少持续 3 回合。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pai-ji",
    "name": "拍击",
    "description": "1 环一般属性近战攻击（触及，视为徒手打击）：造成 100 威力物理钝击伤害。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "一般",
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
        "code": "const p = 100\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"一般\", aspect: \"钝击\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pan-pu",
    "name": "攀瀑",
    "description": "1 环起冲向 3m 内目标（4 环 5m、6 环 6m，不触发借机）造成 80→140 威力水物理钝击：2 环感知豁免失败 2 层畏缩；3 环体质豁免失败 2 层潮湿；5 环均改为 4 层；6 环触及内目标时攻击优势且目标豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "水",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "触及范围内",
        "label": "6 环：目标处于触及范围内（攻击优势且目标豁免劣势）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst inTouch = ring >= 6 && 触及范围内\nfor (const t of targets) {\n  const opts = { type: \"水\", aspect: \"钝击\", upcastBonus: false }\n  if (inTouch) opts.adv = 1\n  damage(t, p, opts)\n  const svOpts = {}\n  if (inTouch) svOpts.dis = 1\n  const stacks = ring >= 5 ? 4 : 2\n  if (ring >= 2 && !save(t, \"感知\", svOpts).ok) status(t, \"畏缩\", stacks)\n  if (ring >= 3 && !save(t, \"体质\", svOpts).ok) status(t, \"潮湿\", stacks)\n}\nhint(\"攀瀑位移：向目标直线移动等量距离并消耗移动力（4 环起消耗 0.5 倍），不触发借机攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pao-mo-guang-xian",
    "name": "泡沫光线",
    "description": "1 环起水特殊（80→140）：2 环敏捷豁免失败下回合移动力 -2m（5 环 -4m）；3 环起命中附加泡泡（2 回合，受击破裂时体质豁免失败 2 层潮湿，6 环 5 层并额外受 40 威力水特殊伤害）；4 环路径 1m 内其他目标也会被粘附（提示）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "泡沫减速2",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -2
      },
      {
        "name": "泡沫减速4",
        "accumulate": false,
        "stack": 1,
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"水\", upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2 && !save(t, \"敏捷\").ok) status(t, ring >= 5 ? \"泡沫减速4\" : \"泡沫减速2\", 1)\n  if (ring >= 3) hint(t.name + \" 附着泡泡（持续 2 回合，隐身也不消失）；其受击或持续时间结束时泡泡破裂：体质豁免失败获得 \" + (ring >= 6 ? 5 : 2) + \" 层潮湿\" + (ring >= 6 ? \"，且 6 环破裂视为额外受到 40 威力水特殊伤害（非附伤）\" : \"\") + \"，请手动触发与结算。\")\n}\nif (ring >= 4) hint(\"4 环：路径 1m 内除目标外的其他目标也需敏捷豁免，失败同样被泡泡粘附（请手动选择路径目标）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.flamethrower",
    "name": "喷射火焰",
    "description": "2 环起前方 1m 宽 12m 远火线：敏捷豁免失败受伤并灼伤，成功伤害修正 -2 且不灼伤。",
    "meta": {
      "ring": 2,
      "power": 95,
      "elemType": "火",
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
        "code": "const p = ring >= 6 ? 150 : ring >= 5 ? 140 : ring >= 4 ? 120 : ring >= 3 ? 115 : 95\nhint(\"喷射火焰范围：前方 1m 宽、12m 远线形区域（自身受威胁）。\")\nfor (const t of targets) {\n  const burnBefore = t.status(\"灼伤\")\n  const sv = save(t, \"敏捷\")\n  const bonus = ring >= 3 ? burnBefore * 0.1 : 0\n  const mod = sv.ok ? -2 + bonus : bonus\n  const r = damage(t, p, { type: \"火\", modifier: mod, upcastBonus: false })\n  if (r.hit && !sv.ok) {\n    if (ring >= 6) {\n      if (!save(t, \"体质\").ok) {\n        if (t.hasStatus(\"严重灼伤\")) {\n          hint(t.name + \" 已处于严重灼伤：对其周围 3m 内其他敌方触发一次严重灼伤伤害，并附加 5 层灼伤。\")\n        } else {\n          const cur = t.status(\"灼伤\")\n          hint(t.name + \" 立即触发一次灼伤伤害（不减层数），该次灼伤伤害修正 +\" + (cur * 0.3).toFixed(1) + \"。\")\n        }\n        status(t, \"灼伤\", 2)\n      } else {\n        status(t, \"灼伤\", 3)\n      }\n    } else if (ring >= 5) {\n      status(t, \"灼伤\", 3)\n      if (!save(t, \"体质\").ok) status(t, \"灼伤\", 2)\n    } else if (ring >= 4) {\n      status(t, \"灼伤\", 3)\n    } else {\n      status(t, \"灼伤\", 2)\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pi-kai",
    "name": "劈开",
    "description": "1 环起带优势的近战挥砍（75→130 威力一般物理）：3 环起命中后体质豁免失败附加 3 层流血（叠加上限 5）；4 环起目标每 2 层流血暴击阈值 -1（至多 -2）；6 环对无流血目标豁免劣势、对有流血目标每 2 层额外 +1 优势（至多 +2）。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "一般",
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
        "code": "const p = [0, 75, 85, 100, 110, 120, 130][ring] || 75\nif (ring >= 2) hint(\"2 环起：预备本招式时获得同环位派生招式「劈开：普通攻击」，解除预备时移除（请在招式库手动添加/移除）。\")\nfor (const t of targets) {\n  const bleed = t.status(\"流血\")\n  const opts = { type: \"一般\", aspect: \"挥砍\", adv: 1, upcastBonus: false }\n  if (ring >= 4 && bleed > 0) opts.critThreshold = 20 - Math.min(2, Math.floor(bleed / 2))\n  if (ring >= 6 && bleed > 0) opts.adv = 1 + Math.min(2, Math.floor(bleed / 2))\n  const r = damage(t, p, opts)\n  if (ring >= 3 && r.hit) {\n    const svOpts = {}\n    if (ring >= 6 && bleed === 0) svOpts.dis = 1\n    if (!save(t, \"体质\", svOpts).ok) {\n      const cur = t.status(\"流血\")\n      const add = Math.max(0, Math.min(5 - cur, 3))\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n  if (ring >= 5 && r.crit) hint(\"5 环：劈开暴击时攻击掷骰额外 +5（请手动在掷骰结果上追加）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pi-kai-pu-tong-gong-ji",
    "name": "劈开：普通攻击",
    "description": "2 环起专用普通攻击（1 攻击动作，视为近战徒手或武器普通攻击）：造成 110→175 威力一般物理挥砍伤害。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "一般",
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
        "code": "const p = (ring >= 6 ? 175 : ring >= 5 ? 165 : ring >= 4 ? 150 : ring >= 3 ? 135 : ring >= 2 ? 110 : 110)\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"一般\", aspect: \"挥砍\", upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.po-sha",
    "name": "泼沙",
    "description": "1 环起（每短休 1 次，4 环 2 次）附赠动作前方 2m（4 环 4m）锥状：敌方敏捷豁免失败命中 -2 持续 10 回合；正在专注的目标额外进行专注豁免（DC 12+2×施法属性调整值）失败则断专注。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "岩石",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
      },
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "cone",
      "range": 2,
      "angle": 90,
      "side": "enemy"
    },
    "statuses": [
      {
        "name": "泼沙·命中下降",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": -2,
        "underAttackMdf": 0
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const dc = 12 + 2 * Math.floor(Number(caster.attr(castStat)) || 0)\nhint(\"泼沙范围：你前方 \" + (ring >= 4 ? 4 : 2) + \"m 锥状范围内的敌方单位（请选中范围内敌人）。\")\nfor (const t of targets) {\n  if (isAlly(caster, t)) continue\n  if (!save(t, \"敏捷\").ok) status(t, \"泼沙·命中下降\", 10)\n  if (t.concentrating) {\n    if (!concentrationSave(t, 0, dc).ok) log(t.name + \" 专注豁免失败（DC \" + dc + \"）：专注被打断\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.po-huai-guang-xian",
    "name": "破坏光线",
    "description": "5 环起前方 3m 宽 20m 远（6 环 5m）力场特殊光束（200→215）：敏捷豁免失败受伤、成功修正 -2；护盾 2 倍消耗与强化降低 50 等由提示处理；用后自身失能 2 回合。",
    "meta": {
      "ring": 5,
      "power": 200,
      "elemType": "力场",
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
        "code": "const p = ring >= 6 ? 215 : 200\nhint(\"破坏光线范围：前方 \" + (ring >= 6 ? 5 : 3) + \"m 宽 20m 远；请选中范围内所有目标；发射后摧毁路径上普通掩体/屏障/场地效果（失序场地除外，由 DM 判定）。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"力场\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.damage > 0) hint(t.name + \" 受击：每 1 点伤害消耗其护盾 2 点（溢出伤害不转移）；并需魅力豁免，失败则一项高于 0 的能力强化向 0 变化 50（请手动结算）。\")\n}\nstatus(caster, \"失能\", 2)\nhint(\"破坏光线后遗症：自身陷入 2 回合失能（无法驱散）。\")\nif (ring >= 6) hint(\"6 环：目标所有可在攻击前生效的反应均需等到攻击后再生效。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qi-yi-zhi-guang",
    "name": "奇异之光",
    "description": "3 环起 12m 内目标智力豁免失败进入混乱 3 回合；4 环起若目标已有困惑则豁免劣势；5 环可对已混乱目标暗示其下一回合行动（提示）；6 环可改为影响一点 2m 内所有目标。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "幽灵",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "范围2米",
        "label": "6 环：改为影响施法范围内一点 2m 内的所有目标",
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
        "code": "if (ring >= 6 && 范围2米) hint(\"奇异之光 6 环：请选中目标点 2m 范围内的所有目标。\")\nfor (const t of targets) {\n  const opts = {}\n  if (ring >= 4 && t.hasStatus(\"困惑\")) opts.dis = 1\n  if (!save(t, \"智力\", opts).ok) status(t, \"混乱\", 3)\n}\nif (ring >= 5) hint(\"5 环：对已处于混乱的目标可给予笼统暗示（如朝某方向攻击/移动），由 DM 裁定其下个混乱回合行为。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ri-guang-ren",
    "name": "日光刃",
    "description": "4 环光耀属性物理挥砍巨剑（290→330）：敏捷豁免失败受伤、成功伤害修正 -2；光照不足 ≥5 层时攻击具有劣势；5 环可选改为草属性伤害（仍可用光耀 STAB）；6 环强烈光照 ≥10 层时射程 4m 且不受受威胁影响。",
    "meta": {
      "ring": 4,
      "power": 290,
      "elemType": "光耀",
      "psType": "物理",
      "costPP": 120
    },
    "params": [
      {
        "key": "转为草属性",
        "label": "5 环起：转为草属性（不勾=光耀，均可用光耀属性一致加成）",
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
        "code": "if (caster.hasStatus(\"日光蓄力·准备\")) warn(\"「日光蓄力·准备」尚未结束（需等待 1 回合或强烈光照 ≥5 层后方可释放日光刃）。\")\nconst p = [0, 0, 0, 0, 290, 315, 330][ring] || 290\nconst dmgType = ring >= 5 && 转为草属性 ? \"草\" : \"光耀\"\nconst dim = (Number(env.get(\"光照不足\")) || 0) >= 5\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const opts = { type: dmgType, aspect: \"挥砍\", modifier: sv.ok ? -2 : 0, upcastBonus: false }\n  if (dim) opts.dis = 1\n  damage(t, p, opts)\n}\nif (caster.concentrating) endConcentrate(caster)\nif (ring >= 6 && (Number(env.get(\"强烈光照\")) || 0) >= 10) hint(\"6 环强烈光照 ≥10：施法距离变为 4m 且攻击不受受威胁状态影响。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ri-guang-shu",
    "name": "日光束",
    "description": "4 环前方 3m 宽 12m 远光耀特殊光束（190→215）：敏捷豁免失败受伤、成功伤害修正 -2；不受受威胁影响；光照不足 ≥5 层时攻击具有劣势；5 环可选改为草属性；6 环强烈光照 ≥10 层时范围 5m 宽 20m 远。",
    "meta": {
      "ring": 4,
      "power": 190,
      "elemType": "光耀",
      "psType": "特殊",
      "costPP": 120
    },
    "params": [
      {
        "key": "转为草属性",
        "label": "5 环起：转为草属性（不勾=光耀，均可用光耀属性一致加成）",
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
      "width": 3,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "if (caster.hasStatus(\"日光蓄力·准备\")) warn(\"「日光蓄力·准备」尚未结束（需等待 1 回合或强烈光照 ≥5 层后方可释放日光束）。\")\nconst p = [0, 0, 0, 0, 190, 200, 215][ring] || 190\nconst dmgType = ring >= 5 && 转为草属性 ? \"草\" : \"光耀\"\nconst dim = (Number(env.get(\"光照不足\")) || 0) >= 5\nhint(\"日光束范围：前方 3m 宽 12m 远（6 环强烈光照 ≥10 层时改为 5m 宽 20m 远），不受受威胁影响；请选中范围内所有目标。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const opts = { type: dmgType, modifier: sv.ok ? -2 : 0, upcastBonus: false }\n  if (dim) opts.dis = 1\n  damage(t, p, opts)\n}\nif (caster.concentrating) endConcentrate(caster)"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ri-guang-xu-li",
    "name": "日光蓄力",
    "description": "4 环（15 PP/环）：附赠动作专注至多 2 回合吸收阳光；强烈光照 <5 层时先获得 1 回合「准备」状态；蓄力完成后可用对应环位日光束 / 日光刃并结束专注；5 环蓄力期间未受伤/异常则本次伤害修正 +1；6 环专注豁免优势。",
    "meta": {
      "ring": 4,
      "power": 0,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 45
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "日光蓄力·准备",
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
        "code": "concentrate(caster)\nconst bright = Number(env.get(\"强烈光照\")) || 0\nif (bright < 5) {\n  status(caster, \"日光蓄力·准备\", 1)\n  hint(\"日光蓄力：强烈光照不足 5 层，获得 1 回合「准备」状态；该状态消失后（下回合起）方可用对应环位日光束 / 日光刃并结束专注。\")\n} else {\n  hint(\"日光蓄力：强烈光照充足，可立即用对应环位日光束 / 日光刃并结束对日光蓄力的专注。\")\n}\nif (ring >= 5) hint(\"5 环：蓄力期间未受到任何招式伤害或异常效果时，本次日光束 / 日光刃伤害修正 +1。\")\nif (ring >= 6) hint(\"6 环：对日光蓄力的专注豁免具有优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.rong-hua",
    "name": "溶化",
    "description": "1 环起（每短休 1 次：2 环 2 次）专注至多 5 回合：物防 +45（3 环 +55、5 环 +65），对钝击/穿刺/挥砍 +1 抗性，视为微型生物，液体中永久隐形；4 环可不保持专注获得 2 回合增益或专注至多 1 小时；6 环敏捷豁免优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "酸",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "2": 2
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "不保持专注",
        "label": "4 环起：不保持专注施放（只获得 2 回合增益）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "溶化物防",
        "label": "本次溶化提供的物防修正",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      }
    ],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "溶化",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "typeMdf": {
          "钝击": -0.5,
          "穿刺": -0.5,
          "挥砍": -0.5
        },
        "abilitySaveMdf": {
          "敏捷": 1
        }
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const def = ring >= 5 ? 65 : ring >= 3 ? 55 : 45\nconst noConc = ring >= 4 && 不保持专注\nif (!noConc) concentrate(caster)\nlevelMod(caster, \"物防\", def)\nvars.溶化物防 = def\nstatus(caster, \"溶化\", noConc ? 2 : (ring >= 4 ? 10 : 5))\nhint(\"溶化：物防 +\" + def + \"；对钝击/穿刺/挥砍获得抗性（状态 typeMdf -0.5 近似 +1 抗性）；视为微型生物；液体中永久隐形。6 环专注期间敏捷豁免优势；4 环可专注至多 1 小时。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (ring >= 6 && target.code === caster.code && !target.hasStatus(\"溶化\")) {\n  hint(\"溶化（6 环）：可用 1 反应主动施放（只能选择不保持专注的 2 回合版本）。\")\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && target.hasStatus(\"溶化\")) {\n  if (vars.溶化物防 > 0) levelMod(target, \"物防\", -vars.溶化物防)\n  vars.溶化物防 = 0\n  removeStatus(target, \"溶化\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.san-chong-gong-ji",
    "name": "三重攻击",
    "description": "3 环起向最多 3 个目标发射火 / 电 / 冰三道 35 威力特殊光束（每升一环各 +5，每道光束命中后体质豁免失败附加 2 层对应异常）；4 环起可改一道光束属性，5 环状态 3 层且三道光束同目标时改为 5 / 4 / 3 层，6 环追加后续 150 威力能量光束（提示与提醒）。",
    "meta": {
      "ring": 3,
      "power": 35,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "改属性光束",
        "label": "4 环起：要改变属性的光束（不改 / 火 / 电 / 冰）",
        "type": "string",
        "default": "不改"
      },
      {
        "key": "改为属性",
        "label": "4 环起：该光束改为火 / 电 / 冰",
        "type": "string",
        "default": "火"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 35 + Math.max(0, ring - 3) * 5\nif (ring >= 6) hint(\"三重攻击 6 环：正文写「每道光束威力增加到 45」与升环规则「每升一环 +5」冲突，当前按 \" + p + \" 威力结算，请 DM 确认。\")\nif (ring >= 6) {\n  remind(\"三重攻击：后续光束（6 环）\", \"施放后至你的下下回合开始前，可花费 1 动作 + 180 PP 发射 1m 宽 12m 远能量光束：范围内目标敏捷豁免，失败受 150 威力（本招式属性一致加成属性）特殊伤害，成功伤害修正 -2；目标每有灼伤 / 麻痹 / 冻伤之一，该光束伤害修正 +0.5。\", { turns: 2, unit: \"round\" })\n}\nconst elems = [\"火\", \"电\", \"冰\"]\nconst sts = [\"灼伤\", \"麻痹\", \"冻伤\"]\nif (ring >= 4 && elems.indexOf(改属性光束) >= 0 && elems.indexOf(改为属性) >= 0 && 改为属性 !== 改属性光束) {\n  const i = elems.indexOf(改属性光束)\n  elems[i] = 改为属性\n  sts[i] = 改为属性 === \"火\" ? \"灼伤\" : 改为属性 === \"电\" ? \"麻痹\" : \"冻伤\"\n}\nif (targets.length === 0) {\n  hint(\"三重攻击需要至少选择 1 个目标（最多 3 个）：选中 1 个目标时三道光束均命中该目标。\")\n} else {\n  if (targets.length > 3) hint(\"三重攻击最多指定 3 个目标，仅使用前 3 个。\")\n  const ts = [targets[0], targets[1] ?? targets[0], targets[2] ?? targets[1] ?? targets[0]]\n  const same = targets.length === 1\n  if (ring >= 5 && same) hint(\"5 环三道光束射向同一目标：默认第 1 道 5 层、第 2 道 4 层、第 3 道 3 层，可按需手动调整。\")\n  for (let i = 0; i < 3; i++) {\n    const t = ts[i]\n    const r = damage(t, p, { type: elems[i], upcastBonus: false })\n    if (!r.hit) continue\n    if (save(t, \"体质\").ok) continue\n    let n = ring >= 5 ? 3 : 2\n    if (ring >= 5 && same) n = i === 0 ? 5 : i === 1 ? 4 : 3\n    status(t, sts[i], n)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shan-guang",
    "name": "闪光",
    "description": "2 环起（仪式）：周围 6m 看得见你的目标体质豁免失败目盲 1 回合（4 环 2 回合、6 环 3 回合）；清除范围内不高/低环位黑暗并产生明亮光照 1 分钟（仪式 1 小时可跟随）；4 环起友方自动豁免成功。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "光耀",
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
        "code": "hint(\"闪光范围：你周围 6m 内看得见你的目标；同时清除环位不高于本招式的黑暗效果并产生明亮光照（1 分钟；仪式施法可跟随至多 1 小时：8 小时）。\")\nfor (const t of targets) {\n  if (ring >= 4 && isAlly(caster, t)) continue\n  if (!save(t, \"体质\").ok) status(t, \"目盲\", ring >= 6 ? 3 : ring >= 4 ? 2 : 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.she-tian",
    "name": "舌舔",
    "description": "0 环幽灵属性近战戏法（触及）：造成 30 威力物理钝击伤害；体质豁免失败获得 2 层恍惚。",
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
        "code": "for (const t of targets) {\n  const r = damage(t, 30, { type: \"幽灵\", aspect: \"钝击\" })\n  if (r.hit && !save(t, \"体质\").ok) status(t, \"恍惚\", 2)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.double-edge",
    "name": "舍身冲撞",
    "description": "2 环起高威力近战撞击，命中后自身承受同一次掷骰的无属性反伤（修正 -4，5 环起 -6）。",
    "meta": {
      "ring": 2,
      "power": 150,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "优先扣HP",
        "label": "5 环起反伤优先扣除 HP 而非护盾",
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
        "code": "const p = ring >= 6 ? 200 : ring >= 5 ? 190 : ring >= 4 ? 175 : ring >= 3 ? 155 : 150\nconst ratio = clamp(caster.hp / Math.max(1, caster.maxHP), 0, 1)\nconst lossBonus = ring >= 3 ? Math.min(2, Math.floor((1 - ratio) * 25) * 0.1) : 0\nconst adv = ring >= 6 && ratio <= 0.25 ? 1 : 0\nconst recoilBase = ring >= 5 ? -6 : -4\nconst recoilMod = ring === 3 ? recoilBase + lossBonus : recoilBase\nif (ring >= 5 && 优先扣HP) hint(\"5 环舍身冲撞：本次自身反伤选择优先扣除当前 HP 而非护盾（请确认护盾未抵扣）。\")\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"一般\", modifier: lossBonus, adv, upcastBonus: false })\n  if (r.hit) {\n    damage(caster, p, { linked: true, type: \"无属性\", modifier: recoilMod, upcastBonus: false })\n    if (ring >= 6 && caster.hp < 1) {\n      resource(caster, \"hp\", 1 - caster.hp)\n      log(caster.name + \" 因 6 环舍身冲撞挺住，HP 保留为 1\")\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-yuan-fan-gun",
    "name": "深渊翻滚",
    "description": "2 环起抓住触及内目标尝试擒抱（运动对抗），成功则连同自身摔向地面：对目标造成 170→230 格斗物理钝击，自身受等威力无属性物理钝击（修正 -4），随后解除擒抱（6 环不解除且目标力量豁免失败倒地）；3 / 4 环位移等由 DM 裁定。",
    "meta": {
      "ring": 2,
      "power": 170,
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
        "code": "const p = [0, 0, 170, 180, 200, 220, 230][ring] || 170\nfor (const t of targets) {\n  const held = grappledBy(t)\n  const heldByMe = !!(held && held.code === caster.code)\n  if (!heldByMe) {\n    const mine = check(caster, \"运动\")\n    const theirs = check(t, \"运动\")\n    if (mine.total < theirs.total) {\n      hint(\"深渊翻滚：擒抱失败（运动 \" + mine.total + \" vs \" + theirs.total + \"），招式失败且不返还 PP。\")\n      continue\n    }\n    grapple(t, caster)\n  }\n  damage(t, p, { type: \"格斗\", aspect: \"钝击\", upcastBonus: false })\n  damage(caster, p, { type: \"无属性\", aspect: \"钝击\", modifier: -4, upcastBonus: false })\n  if (ring >= 6) {\n    if (!save(t, \"力量\").ok) status(t, \"倒地\", 1)\n  } else {\n    releaseGrapple(t)\n  }\n}\nif (ring >= 3) hint(\"3 环起：擒抱成功后可在伤害前选择与你及目标一起沿连线突进至多 3m（5 环任意方向）；4 环：伤害后可将目标移至触及内任意空位（请手动移动）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-niao-meng-ji",
    "name": "神鸟猛击",
    "description": "5 环（15 PP/环，costPPCustom）：动作专注至多 1 回合蓄力，12m 内变为明亮光照并目盲失败者；专注到下一回合可用同环位「神鸟猛击：攻击」。",
    "meta": {
      "ring": 5,
      "power": 0,
      "elemType": "飞行",
      "psType": "特殊",
      "costPP": 75
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nhint(\"神鸟猛击：专注蓄力（15 PP/环）：你周围 12m 光照变为明亮并清除低于本环位的黑暗效果；看到强光的敌人需体质豁免，失败陷入目盲（持续至强光消失或离开）。\")\nhint(\"可以 1 附赠动作 + 至少 3m 移动力飞入高空（离地≥3m）；在敌人触及内升空会触发其借机攻击；高空不能主动移动。专注持续至你的下回合开始后，可用同环位「神鸟猛击：攻击」并结束专注。\")\nremind(\"神鸟猛击：蓄力就绪\", \"下一回合可用同环位「神鸟猛击：攻击」并结束对本招式的专注。\", { turns: 1, unit: \"round\" })\nif (ring >= 6) hint(\"6 环：目标对抗强光目盲的体质豁免具有劣势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-niao-meng-ji-gong-ji",
    "name": "神鸟猛击：攻击",
    "description": "5 环（6 环 170 威力）沿 3m 宽直线冲锋（18m，不招致借机）：路径目标敏捷豁免失败受 155 威力飞行物理钝击并震慑 1 回合，成功伤害修正 -2；6 环对目盲目标攻击优势且其豁免劣势。",
    "meta": {
      "ring": 5,
      "power": 155,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 150
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "aim": {
      "shape": "dash",
      "range": 18,
      "width": 3,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 6 ? 170 : 155\nhint(\"神鸟猛击：攻击范围：3m 宽直线 18m；冲锋不招致借机攻击（高空俯冲后冲锋移动力减半）；可冲散路径上雾气/粉尘/植物等地形效果（DM 判定）。\")\nfor (const t of targets) {\n  const blind = ring >= 6 && t.hasStatus(\"目盲\")\n  const svOpts = {}\n  if (blind) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  const opts = { type: \"飞行\", aspect: \"钝击\", modifier: sv.ok ? -2 : 0, upcastBonus: false }\n  if (blind) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (!sv.ok && r.hit) status(t, \"震慑\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sheng-dan",
    "name": "生蛋",
    "description": "1 环起 12m 内一个目标或自身获得治疗（80→140 威力）；3 环对自身治疗伤害修正 +0.5；2 / 5 / 6 环（保存/反应/冲撞 6m）等由提示处理。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "一般",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nfor (const t of targets) {\n  const isSelf = t.code === caster.code\n  heal(t, p, { power: true, modifier: ring >= 3 && isSelf ? 0.5 : 0 })\n}\nif (ring >= 2) hint(\"2 环起：可将蛋状组织保存（同一施术者最多 1 个，5 环 2 个，保存 10 回合），后续以 1 附赠动作投掷治疗。\")\nif (ring >= 4) hint(\"4 环：已保存蛋且范围内有目标受伤后 HP<20% 时，可用 1 反应向其投掷保存的蛋立即治疗。\")\nif (ring >= 6) hint(\"6 环：对他人投掷时若移动力足够，可消耗等量移动力朝其移动至多 6m 靠近（不招致借机）；路径上敌方目标敏捷豁免失败受 \" + p + \" 威力一般物理钝击伤害并倒地。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sheng-zhang",
    "name": "生长",
    "description": "1 环起（每短休 1 次：2 环 2 次、5 环 3 次）：自身物攻与特攻 +35（4 环 +45），强烈光照 ≥5 层时改为 +45（4 环 +55、6 环 +70）；3 环强光时可改获次级复原术或 110 威力治疗。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "草",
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
        "key": "三环光照增益",
        "label": "3 环且强光 ≥5 层时：无 / 次级复原 / 治疗",
        "type": "string",
        "default": "无"
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const bright = (Number(env.get(\"强烈光照\")) || 0) >= 5\nlet bonusVal = ring >= 4 ? 45 : 35\nif (bright) bonusVal = ring >= 6 ? 70 : ring >= 4 ? 55 : 45\nlevelMod(caster, \"物攻\", bonusVal)\nlevelMod(caster, \"特攻\", bonusVal)\nif (ring >= 3 && bright) {\n  if (三环光照增益 === \"次级复原\") restore(caster, \"次级\")\n  else if (三环光照增益 === \"治疗\") heal(caster, 110, { power: true })\n}\nlog(caster.name + \" 物攻/特攻 +\" + bonusVal + (bright ? \"（强烈光照≥5 层）\" : \"\"))\nif (ring >= 6) hint(\"6 环：强烈光照每超过 5 层且再多 5 层，可额外叠加 +20（不超过 +70；按手册描述存在歧义，请 DM 确认后手动追加）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.thunderbolt",
    "name": "十万伏特",
    "description": "2 环起电属性单体强击并溅射周围目标（2 环 1.5m，3 环起 3m 且不伤友方）。",
    "meta": {
      "ring": 2,
      "power": 105,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "目标为溅射",
        "label": "所选目标为周围溅射单位（需敏捷豁免）",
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
        "code": "const p = ring >= 6 ? 150 : ring >= 5 ? 140 : ring >= 4 ? 125 : ring >= 3 ? 115 : 105\nhint(ring >= 3 ? \"溅射范围 3m 且不伤害友方；请对周围单位单独勾选「目标为溅射」结算。\" : \"溅射范围 1.5m（包括其余单位）；请对周围单位单独勾选「目标为溅射」结算。\")\nfor (const t of targets) {\n  const paraBefore = t.status(\"麻痹\")\n  const bonus = ring >= 4 ? paraBefore * 0.1 : 0\n  let splashSaved = false\n  if (目标为溅射) {\n    const svDex = save(t, \"敏捷\")\n    if (svDex.ok) {\n      if (ring >= 6) {\n        splashSaved = true\n      } else {\n        log(t.name + \" 敏捷豁免成功，躲开十万伏特溅射\")\n        continue\n      }\n    }\n  }\n  const mod = splashSaved ? -2 + bonus : bonus\n  const r = damage(t, p, { type: \"电\", modifier: mod, upcastBonus: false })\n  if (ring >= 3 && r.hit && !splashSaved) {\n    if (!save(t, \"体质\").ok) {\n      const add = ring >= 5 && paraBefore > 0 ? 5 : 2\n      const after = status(t, \"麻痹\", add)\n      if (ring >= 6 && after < 20) {\n        const paraDC = after + 15\n        const svPara = save(t, \"体质\", { dc: paraDC })\n        if (!svPara.ok) {\n          removeStatus(t, \"麻痹\")\n          status(t, \"完全麻痹\", 1)\n          log(t.name + \" 未通过 DC \" + paraDC + \" 体质豁免，麻痹转为完全麻痹\")\n        }\n      }\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shuai-da",
    "name": "摔打",
    "description": "2 环起因劣势的鞭打（170→230 一般物理钝击）：3 环起敏捷豁免失败倒地；4 环攻击前力量豁免失败缴械，若目标无法/已被缴械本次伤害修正 +1；6 环敏捷豁免提前进行且对倒地敌人改为优势。",
    "meta": {
      "ring": 2,
      "power": 170,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "5": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "已缴械或无法缴械",
        "label": "4 环：目标未能通过力量豁免且无法被缴械或已被缴械（伤害修正 +1）",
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
        "code": "const p = [0, 0, 170, 180, 200, 220, 230][ring] || 170\nif (ring >= 5) hint(\"5 环起：可用攻击动作施放摔打。\")\nfor (const t of targets) {\n  let mod = 0\n  if (ring >= 4) {\n    if (!save(t, \"力量\").ok) {\n      hint(t.name + \" 未通过力量豁免：请手动缴械\" + (已缴械或无法缴械 ? \"。\" : \"（若其无法被缴械或已被缴械，则本次伤害修正 +1，请勾选参数）。\"))\n      if (已缴械或无法缴械) mod += 1\n    }\n  }\n  let downed = t.hasStatus(\"倒地\")\n  if (ring >= 6) {\n    if (!save(t, \"敏捷\").ok) { status(t, \"倒地\", 1); downed = true }\n  }\n  const opts = { type: \"一般\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n  if (ring >= 6 && downed) opts.adv = 1\n  else opts.dis = 1\n  const r = damage(t, p, opts)\n  if (ring >= 3 && ring < 6 && r.hit && !save(t, \"敏捷\").ok) status(t, \"倒地\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shuang-bei-feng-huan",
    "name": "双倍奉还",
    "description": "3 环反应：进入「双倍奉还」状态（至下回合开始），期间记录每次受到的物理伤害；状态结束时自动以记录的伤害量换算额外威力（每 0.25% 最大 HP = 1 威力）进行一次反击（4 环可远程、6 环加成 +1 等由 DM 确认）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "格斗",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [],
    "vars": [
      {
        "key": "奉还伤害",
        "label": "本次状态期间记录的物理伤害总量",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      },
      {
        "key": "奉还对象",
        "label": "最后攻击你的生物代码",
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
        "name": "双倍奉还",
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
        "code": "status(caster, \"双倍奉还\", 1)\nvars.奉还伤害 = 0\nvars.奉还对象 = \"\"\nhint(\"双倍奉还：状态持续至你的下回合开始（6 环至下下回合开始）；期间每次受到物理伤害会记录伤害量；可主动结束状态（移除状态时自动触发反击）；失能则移除且不反击。\")"
      },
      {
        "on": "onDamageIncoming",
        "code": "if (target.code === caster.code && target.hasStatus(\"双倍奉还\") && ctx.damageDef === \"物防\") {\n  addVar(caster, \"奉还伤害\", amount)\n  if (attacker && attacker.code) setVar(caster, \"奉还对象\", attacker.code)\n}"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"双倍奉还\") {\n  const total = vars.奉还伤害\n  if (total > 0) {\n    const bonus = Math.floor(total * 400 / Math.max(1, target.maxHP))\n    const foe = getCreature(vars.奉还对象)\n    if (foe && bonus > 0) {\n      damage(foe, bonus, { type: \"格斗\", aspect: \"钝击\", upcastBonus: false })\n      hint(\"双倍奉还反击：对 \" + foe.name + \" 追加 \" + bonus + \" 威力额外伤害（继承徒手/武器普通攻击掷骰，请核对普通攻击部分）。\")\n    } else if (bonus > 0) {\n      hint(\"双倍奉还反击：额外伤害威力 \" + bonus + \"，请手动对目标结算（未找到最后攻击者）。\")\n    }\n  }\n  setVar(caster, \"奉还伤害\", 0)\n  setVar(caster, \"奉还对象\", \"\")\n}"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && !target.hasStatus(\"双倍奉还\") && caster.currentReaction > 0) {\n  hint(\"即将受到攻击：如需消耗反应使用「双倍奉还」（记录物理伤害并在结束时反击），请主动施放。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shuang-zhen",
    "name": "双针",
    "description": "1 环起向最多 2 个目标各射出 1 根针（35→70 威力虫物理穿刺）：受到伤害的目标体质豁免失败获得 2 层中毒（3 环 3 层、6 环 6 层）；2 环起另一次体质豁免失败获得麻痹（5 环 3 层、6 环 6 层）；4 / 6 环双针同目标或 6 环单针均使豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 35,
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
        "code": "const p = [0, 35, 45, 55, 60, 65, 70][ring] || 35\nif (targets.length === 0) {\n  hint(\"双针需要至少选择 1 个目标；选择 1 个目标时两根针均射向它，选择 2 个目标时各射 1 根。\")\n} else {\n  const t1 = targets[0]\n  const t2 = targets[1] ?? targets[0]\n  damage(t1, p, { type: \"虫\", aspect: \"穿刺\", upcastBonus: false })\n  damage(t2, p, { type: \"虫\", aspect: \"穿刺\", upcastBonus: false })\n  const uniq = t2.code === t1.code ? [t1] : [t1, t2]\n  for (const t of uniq) {\n    const hits = (t1.code === t.code ? 1 : 0) + (t2.code === t.code ? 1 : 0)\n    let dis = 0\n    if (ring >= 6) dis = hits\n    else if (ring >= 4 && hits === 2) dis = 1\n    const svOpts = {}\n    if (dis > 0) svOpts.dis = dis\n    if (!save(t, \"体质\", svOpts).ok) {\n      const n = ring >= 6 ? 6 : ring >= 3 ? 3 : 2\n      status(t, \"中毒\", n)\n    }\n    if (ring >= 2 && !save(t, \"体质\", svOpts).ok) {\n      const n = ring >= 6 ? 6 : ring >= 5 ? 3 : 2\n      status(t, \"麻痹\", n)\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-pao",
    "name": "水炮",
    "description": "3 环起（每短休 1 次）前方 3m 宽 12m 远洪流：敏捷豁免失败受 150→190 威力水特殊伤害并被击退 6m，成功伤害修正 -2；5 环失败获 5 层潮湿且成功也被击退；4 环撞墙受 60 威力状态伤害（每击退 1m -5）并倒地；6 环每击退 1m 受 5 威力水状态伤害 + 1 层潮湿（冷却 5 回合）。",
    "meta": {
      "ring": 3,
      "power": 150,
      "elemType": "水",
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
    "aim": {
      "shape": "line",
      "range": 12,
      "width": 3,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 150, 165, 180, 190][ring] || 150\nhint(\"水炮范围：你前方 3m 宽 12m 远洪流（受威胁）；请选中范围内目标。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"水\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    push(t, 6)\n    if (ring >= 5) status(t, \"潮湿\", 5)\n  } else if (ring >= 5) {\n    push(t, 6)\n  }\n}\nif (ring >= 4) hint(\"撞击墙面：受 60 威力无属性物理钝击状态伤害（每已被击退 1m，威力 -5；5 环豁免成功被击退时改为 30 威力）并倒地（6 环每击退 1m 改为 5 威力水特殊状态伤害 + 1 层潮湿），请手动结算位移与碰撞。\")\nif (ring >= 6) hint(\"6 环：本招式不再受每短休一次限制，改为 5 回合冷却。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-jiao",
    "name": "睡觉",
    "description": "2 环起进入主动睡眠 2 回合（3 环选 2–3 回合）：立即治疗 170→265 威力（按威力公式），睡眠期间每回合开始再治疗一次；4 环 HP ≤ 一半时治疗修正 +0.5；5 / 6 环掩护与范围打鼾等由提示处理。",
    "meta": {
      "ring": 2,
      "power": 170,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "睡眠回合",
        "label": "3 环起：主动睡眠持续回合数（2–3）",
        "type": "number",
        "default": 2
      }
    ],
    "vars": [
      {
        "key": "睡觉威力",
        "label": "本次睡觉的治疗威力",
        "scope": "caster",
        "initial": 170,
        "lifetime": "encounter"
      },
      {
        "key": "睡觉半血加成",
        "label": "4 环起：HP≤一半时治疗修正",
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
        "name": "主动睡眠",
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
        "code": "const p = [0, 0, 170, 205, 230, 250, 265][ring] || 170\nconst turns = ring >= 3 ? Math.max(2, Math.min(3, Math.floor(Number(睡眠回合) || 2))) : 2\nvars.睡觉威力 = p\nvars.睡觉半血加成 = ring >= 4 ? 0.5 : 0\nheal(caster, p, { power: true, modifier: ring >= 4 && caster.hp <= caster.maxHP * 0.5 ? 0.5 : 0 })\nstatus(caster, \"主动睡眠\", turns)\nhint(\"主动睡眠：期间每回合开始（含结束回合）再次获得同威力治疗；睡眠期间不能行动（睡眠状态的常规限制）。\")\nif (ring >= 5) hint(\"5 环：睡眠期间你对触及内友方视为一直施加掩护（掩护对抗自动失败，友方掩护需消耗 3m 移动力）。\")\nif (ring >= 6) hint(\"6 环：睡眠期间触及范围内开始回合或首次进入的生物需体质豁免，失败获 10 层瞌睡；可用 1 附赠动作移动至多 1m。\")"
      },
      {
        "on": "onTurnStart",
        "code": "if (caster.hasStatus(\"主动睡眠\")) {\n  const mod = Number(vars.睡觉半血加成) > 0 && caster.hp <= caster.maxHP * 0.5 ? 0.5 : 0\n  heal(caster, Number(vars.睡觉威力) || 170, { power: true, modifier: mod })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shun-jian-shi-yi",
    "name": "瞬间失忆",
    "description": "1 环起（每短休 1 次：2 环 2 次、4 环 3 次）附赠动作或反应：清除自身心智异常并免疫至下回合，特防 +45（3 / 5 环 +55 / +65）；期间无法行动/移动且中断其他专注；6 环可改专注 1 分钟并给 200 威力特殊伤害护盾（提示）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "2": 2,
        "4": 3
      },
      "chargeAt": "每短休",
      "actionCostByRing": {
        "4": ["action", "reaction"]
      }
    },
    "params": [],
    "vars": [
      {
        "key": "瞬间失忆特防",
        "label": "本次瞬间失忆提供的特防修正",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      }
    ],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "瞬间失忆",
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
        "code": "const def = ring >= 5 ? 65 : ring >= 3 ? 55 : 45\nlevelMod(caster, \"特防\", def)\nvars.瞬间失忆特防 = def\nconst mental = [\"迷离\", \"魅惑\", \"恍惚\", \"恐慌\", \"畏缩\", \"震慑\", \"困惑\", \"混乱\"]\nfor (const s of mental) removeStatus(caster, s)\nif (caster.concentrating) endConcentrate(caster)\nstatus(caster, \"瞬间失忆\", 1)\nhint(\"瞬间失忆：心智异常已清除并获得免疫至下回合开始；特防 +\" + def + \"；期间不能执行动作/附赠动作/反应、不能主动移动。4 环起可在受击前/后以反应施放。\")\nif (ring >= 6) hint(\"6 环：可改为专注至多 1 分钟（下回合开始后），期间对心智异常 +2 抗性；附赠动作施放时获得 200 威力护盾（仅挡特殊伤害、不可合并）。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && !target.hasStatus(\"瞬间失忆\")) hint(\"瞬间失忆：可用 1 反应主动施放本招式（清除自身心智异常并阻止本次攻击相关效果）。\")"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"瞬间失忆\") {\n  if (vars.瞬间失忆特防 > 0) levelMod(target, \"特防\", -vars.瞬间失忆特防)\n  vars.瞬间失忆特防 = 0\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shun-jian-yi-dong",
    "name": "瞬间移动",
    "description": "1 环附赠动作专注至多 1 分钟（仪式）：专注结束（非受伤打断）时可传送至范围内空位或原地，距离基础 3m（3 环 6m / 4 环 12m / 6 环 30m）+ 每保持专注 1 回合 3m；2/3/4/5/6 环多目标与敌人传送由提示处理。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [
      {
        "key": "传送专注回合",
        "label": "已连续保持专注的回合数",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nvars.传送专注回合 = 0\nhint(\"瞬间移动：保持专注；结束专注时可传送至空位或原地。同一回合结束专注基础 3m（3 环 6m、4 环 12m、6 环 30m），每多保持 1 回合 +3m；因受伤打断专注不会传送；连续 10 回合后可传至熟悉地点。\")\nif (ring >= 2) hint(\"2 环起：可带队友传送（自己+至多 2/3/5 人，依环位）或互换两名队友位置；传送他人额外消耗 1 动作 +1 附赠动作；3 环起可对敌人使用（魅力豁免）。\")"
      },
      {
        "on": "onTurnStart",
        "code": "if (caster.concentrating) vars.传送专注回合 = Number(vars.传送专注回合) + 1"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  const base = ring >= 6 ? 30 : ring >= 4 ? 12 : ring >= 3 ? 6 : 3\n  const dist = base + Number(vars.传送专注回合) * 3\n  if (ctx.reason === \"broken\") hint(\"瞬间移动：因受伤打断专注，不会触发传送。\")\n  else hint(\"瞬间移动：可将目标传送至 \" + dist + \"m 内的未占据空间或原地（10 回合专注后可传至熟悉地点）。\")\n  vars.传送专注回合 = 0\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.suo-ru-ke-zhong",
    "name": "缩入壳中",
    "description": "1 环起（每短休 1 次，4 环 2 次）附赠动作或反应：5 回合内物防 +35（4 环 +45）并获得（30 / 60 + 战斗等级）层刚毅；期间移动消耗增加且攻击劣势（提示），可提前解除。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
      },
      "chargeAt": "每短休",
      "actionCostByRing": {
        "4": ["action", "reaction"]
      }
    },
    "params": [],
    "vars": [
      {
        "key": "缩壳物防",
        "label": "本次缩壳提供的物防修正",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      }
    ],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "缩入壳中",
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
        "code": "const def = ring >= 4 ? 45 : 35\nconst n = (ring >= 4 ? 60 : 30) + Math.max(0, Math.floor(Number(caster.lv) || 0))\nlevelMod(caster, \"物防\", def)\nvars.缩壳物防 = def\nstatus(caster, \"刚毅\", n)\nstatus(caster, \"缩入壳中\", 5)\nhint(\"缩入壳中：物防 +\" + def + \"，获得 \" + n + \" 层刚毅；期间攻击掷骰具有劣势，1 环移动消耗 +3 倍且不能跳跃（4 环无额外消耗）。可主动提前解除。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && !target.hasStatus(\"缩入壳中\")) hint(\"缩入壳中：可用 1 反应主动施放本招式（视为即将受攻时触发）。\")"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"缩入壳中\") {\n  if (vars.缩壳物防 > 0) levelMod(target, \"物防\", -vars.缩壳物防)\n  vars.缩壳物防 = 0\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tai-shan-ya-ding",
    "name": "泰山压顶",
    "description": "2 环起近战碾压（110→175 一般物理钝击）：体质豁免失败 2 层麻痹；3 环对体型小于自身目标攻击优势；4 环额外伤害修正 +1；5 环其豁免劣势；6 环体重 ≥ 目标 2 倍时再 +1 优势与 +1 修正。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "体型小于自身",
        "label": "目标体型小于你（3 环起优势、4 环起伤害 +1、5 环起豁免劣势）",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  let mod = 0\n  const opts = { type: \"一般\", aspect: \"钝击\", upcastBonus: false }\n  if (体型小于自身) {\n    if (ring >= 3) opts.adv = 1\n    if (ring >= 4) mod += 1\n  }\n  if (ring >= 6 && (Number(caster.weight) || 0) >= (Number(t.weight) || 0) * 2) {\n    opts.adv = (opts.adv || 0) + 1\n    mod += 1\n  }\n  opts.modifier = mod\n  const r = damage(t, p, opts)\n  const svOpts = {}\n  if (ring >= 5 && 体型小于自身) svOpts.dis = 1\n  if (r.hit && !save(t, \"体质\", svOpts).ok) status(t, \"麻痹\", 2)\n}\nhint(\"泰山压顶：该招式攻击受重力加速度系数影响（请按桌面规则手动调整）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.teng-bian",
    "name": "藤鞭",
    "description": "0 环 6m 戏法，自选效应：伤害（40 威力草物理钝击）或 缠绕（力量对抗劣势，失败则远程擒抱，可用附赠动作拖动 6m）或 交互（提示）。",
    "meta": {
      "ring": 0,
      "power": 40,
      "elemType": "草",
      "psType": "物理",
      "costPP": 0
    },
    "params": [
      {
        "key": "模式",
        "label": "模式：伤害 / 缠绕 / 交互",
        "type": "string",
        "default": "伤害"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "if (模式 === \"缠绕\") {\n  for (const t of targets) {\n    const mine = check(caster, \"力量\", { dis: 1 })\n    const theirs = check(t, \"力量\")\n    if (theirs.total <= mine.total) {\n      grapple(t, caster)\n      hint(t.name + \" 被藤鞭远程擒抱：其脱离擒抱的检定/对抗具有优势；你可随时无消耗终止，并可用附赠动作将其相对你移动最多 6m（不超过 6m 范围）。\")\n    }\n  }\n} else if (模式 === \"交互\") {\n  hint(\"藤鞭（交互）：可拿取物品等操作，视情况可能需要额外检定（由 DM 决定）。\")\n} else {\n  for (const t of targets) {\n    damage(t, 40, { type: \"草\", aspect: \"钝击\" })\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ti-dao",
    "name": "踢倒",
    "description": "1 环起格斗物理钝击（65→130）+ 敏捷豁免失败视为从 6m（3 环 9m、6 环 12m）坠落；4 环起豁免成功也会进入「踉跄」2 回合（可主动令豁免成功）；5 环豁免劣势；6 环可用攻击动作。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "6": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "令豁免成功",
        "label": "4 环起：主动选择让目标的敏捷豁免成功（进入踉跄）",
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
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 65, 85, 100, 115, 125, 130][ring] || 65\nconst fall = ring >= 6 ? 12 : ring >= 3 ? 9 : 6\nfor (const t of targets) {\n  damage(t, p, { type: \"格斗\", aspect: \"钝击\", upcastBonus: false })\n  const svOpts = {}\n  if (ring >= 5) svOpts.dis = 1\n  const forcedOk = ring >= 4 && 令豁免成功\n  const passed = forcedOk ? true : save(t, \"敏捷\", svOpts).ok\n  if (!passed) {\n    fallDamage(t, fall)\n  } else if (ring >= 4) {\n    status(t, \"踉跄\", 2)\n  }\n}\nif (ring >= 4) hint(\"踉跄：移动消耗 +1 倍、敏捷豁免与体操检定劣势；陷入倒地/束缚/失能或协助动作可解除。\")\nif (ring >= 6) hint(\"6 环起：可用攻击动作施放踢倒。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ti-shen",
    "name": "替身",
    "description": "1 环起（每短休 1 次：4 环反应可用）消耗 25% 最大 HP 制造替身持续 10 回合：被攻击时 d20 需达到阈值（1 个 11、2 个 14、3 个 16）才命中本体，替身 HP=25% 最大 HP；2/3/6 环等差异由提示交 DM。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "以附赠动作施放",
        "label": "2 环起：用附赠动作施放（替身 HP 变为 1）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "替身数量",
        "label": "当前替身数量",
        "scope": "caster",
        "initial": 0,
        "min": 0,
        "max": 3,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "替身",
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
        "code": "const maxN = ring >= 6 ? 3 : ring >= 3 ? 2 : 1\nconst n = Math.min(maxN, (Number(vars.替身数量) || 0) + 1)\nvars.替身数量 = n\nconst cost = Math.max(1, Math.floor(caster.maxHP * 0.25))\nresource(caster, \"hp\", -cost)\nstatus(caster, \"替身\", 10)\nconst threshold = [0, 11, 14, 16, 17, 18, 19][n] ?? 11\nconst subHP = 2 <= ring && 以附赠动作施放 ? 1 : Math.max(1, Math.floor(caster.maxHP * 0.25))\nhint(\"替身：消耗 \" + cost + \" HP，当前 \" + n + \" 个替身（阈值 d20 ≥ \" + threshold + \" 命中本体）；替身 HP 约 \" + subHP + \"；替身不承受状态/附带效应；无视觉/盲视/真实视觉无效；可随时无消耗解除。\")\nif (ring >= 4) hint(\"4 环起：可在即将受击时以 1 反应施放替身。\")\nif (ring >= 6) hint(\"6 环：每个替身使你命中 +2、效应强度 +2（请手动追加修正）。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code) {\n  const n = Number(vars.替身数量) || 0\n  if (n > 0) {\n    const threshold = [0, 11, 14, 16, 17, 18, 19][n] ?? 11\n    hint(\"替身：本次攻击需 d20 ≥ \" + threshold + \" 才命中本体，否则命中替身（请按替身 HP 结算）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tou-chui",
    "name": "头锤",
    "description": "2 环起近战头槌（110→175 一般物理钝击）：智力豁免失败附加 2 层看破（4 环 4 层）；5 环力量豁免失败倒地或击退 3m；3 环起可用攻击动作（伤害修正 -0.5），同回合多次使用需体质豁免（DC 10+3×次数）失败则自身失能 1 回合；6 环攻击动作可免除 -0.5 但 DC 改为 14+4×次数。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "使用攻击动作",
        "label": "3 环起：用攻击动作施放（伤害修正 -0.5）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环免罚",
        "label": "6 环：攻击动作时不承受 -0.5（体质豁免 DC 改为 14+4×次数）",
        "type": "bool",
        "default": false
      },
      {
        "key": "五环击退",
        "label": "5 环：力量豁免失败时击退 3m（默认倒地）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "本回合使用次数",
        "label": "本回合施放头锤的次数",
        "scope": "caster",
        "initial": 0,
        "lifetime": "turn"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nconst used = vars.本回合使用次数 + 1\nvars.本回合使用次数 = used\nconst useAttack = ring >= 3 && (Boolean(使用攻击动作) || Boolean(ctx.usedAttackAction))\nconst noPenalty = ring >= 6 && 六环免罚\nconst mod = useAttack && !noPenalty ? -0.5 : 0\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"一般\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (r.hit && !save(t, \"智力\").ok) status(t, \"看破\", ring >= 4 ? 4 : 2)\n  if (ring >= 5 && r.hit && !save(t, \"力量\").ok) {\n    if (五环击退) push(t, 3)\n    else status(t, \"倒地\", 1)\n  }\n}\nif (useAttack && used >= 2) {\n  const dc = noPenalty ? 14 + 4 * used : 10 + 3 * used\n  if (!save(caster, \"体质\", { dc }).ok) {\n    status(caster, \"失能\", 1)\n    hint(caster.name + \" 体质豁免失败（DC \" + dc + \"）：自身进入失能 1 回合。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tu-si",
    "name": "吐丝",
    "description": "1 环起（每短休 1 次：2 环 2 次、4 环 3 次）：目标力量豁免（劣势）失败移动力 -4m 持续 10 回合；3 环改为敏捷豁免且 -6m；5 环 -8m；6 环可叠加并使移动力 ≤0m 的目标额外束缚（提示）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "虫",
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
    "statuses": [
      {
        "name": "吐丝·减速4",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -4
      },
      {
        "name": "吐丝·减速6",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -6
      },
      {
        "name": "吐丝·减速8",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -8
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const skill = ring >= 3 ? \"敏捷\" : \"力量\"\nconst st = ring >= 5 ? \"吐丝·减速8\" : ring >= 3 ? \"吐丝·减速6\" : \"吐丝·减速4\"\nfor (const t of targets) {\n  if (!save(t, skill, { dis: 1 }).ok) {\n    status(t, st, 10)\n    hint(t.name + \" 被吐丝缠绕：移动力下降（\" + (ring >= 5 ? \"-8\" : ring >= 3 ? \"-6\" : \"-4\") + \"m）持续 10 回合；目标可花 1 动作重试\" + skill + \"豁免（劣势）解除，或由队友协助解除。\")\n  }\n}\nif (ring >= 6) hint(\"6 环：吐丝减速可叠加（仅限 6 环吐丝来源，刷新持续时间）；移动力 ≤0m 时额外进入束缚，直至移动力恢复或所有本招式减速解除。\")\nif (ring >= 4) hint(\"4 环起：可用 1 动作或 1 附赠动作施放吐丝。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wa-dong",
    "name": "挖洞",
    "description": "3 环（15 PP/环）：进入地下至多 10 回合，直接攻击伤害修正 -1，可无视地面障碍移动并获得同环位「挖洞：掘地攻击」；专注期间视为特殊隐形；被发现、地道、被打出地面等规则由 DM 裁定。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "地面",
      "psType": "特殊",
      "costPP": 45
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "挖洞（地下）",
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
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nstatus(caster, \"挖洞（地下）\", 10)\nhint(\"挖洞：处于地下（最多 10 回合）：直接攻击伤害修正 -1，可无视地面障碍移动；可随时无消耗回到地面（请手动移除状态）；可用同环位「挖洞：掘地攻击」；专注时视为特殊隐形（受击劣势/攻击优势，非视觉感官仍可发现）；被打出地面需按专注 DC 作施法属性豁免。\")\nremind(\"挖洞（地下）\", \"处于地下至多 10 回合；可随时无消耗回到地面并解除状态；记得使用同环位「挖洞：掘地攻击」。\", { turns: 10, unit: \"round\" })"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  hint(\"挖洞专注结束：地下状态仍可维持；若离开地下请手动移除「挖洞（地下）」状态。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wa-dong-jue-di-gong-ji",
    "name": "挖洞：掘地攻击",
    "description": "3 环（15 PP/环）：在地下从敌人脚下突袭，造成 200 威力地面物理钝击伤害；若处于挖洞特殊隐形且未被发现，本次攻击命中减值无效。",
    "meta": {
      "ring": 3,
      "power": 200,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 45
    },
    "params": [
      {
        "key": "隐形未被发现",
        "label": "处于挖洞的特殊隐形且未被发现（命中减值无效）",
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
        "code": "for (const t of targets) {\n  const opts = { type: \"地面\", aspect: \"钝击\", upcastBonus: false }\n  if (隐形未被发现) opts.ignoreMissPenalty = true\n  damage(t, 200, opts)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wen-li",
    "name": "纹理",
    "description": "0 环专注至多 1 小时：选择已预备招式的属性，获得该属性一致加成 +30（上限 +40）；专注结束恢复；环境隐匿优势交 DM。",
    "meta": {
      "ring": 0,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [
      {
        "key": "属性",
        "label": "选择纹理属性（火/水/电/草/… 任意属性名）",
        "type": "string",
        "default": "火"
      }
    ],
    "vars": [
      {
        "key": "纹理属性",
        "label": "纹理选定的属性",
        "scope": "caster",
        "initial": "火",
        "lifetime": "cast"
      },
      {
        "key": "纹理加成",
        "label": "本次纹理的 STAB 加成值",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nconst delta = 30\nstabMod(caster, 属性, delta)\nvars.纹理属性 = 属性\nvars.纹理加成 = delta\nhint(\"纹理：\" + 属性 + \" 属性一致加成 +30（最高不超过 +40，若原 STAB 已有 +30 请手动只加 +10）；环境隐匿优势由 DM 判定。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && vars.纹理加成 > 0) {\n  stabMod(target, vars.纹理属性, -vars.纹理加成)\n  vars.纹理加成 = 0\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wu-ni-gong-ji",
    "name": "污泥攻击",
    "description": "1 环起毒特殊（80→140）：2 环体质豁免失败 2 层中毒；3 环起失败附加「污泥」状态（最多 10 回合，每回合开始 +2 层中毒）；4 环污泥期间中毒不衰减（提示）；6 环污泥不自消且每回合 +5 层（提示）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "毒",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [
      {
        "key": "污泥强度",
        "label": "污泥每回合附加中毒层数",
        "scope": "caster",
        "initial": 2,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "污泥",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nvars.污泥强度 = ring >= 6 ? 5 : 2\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"毒\", upcastBonus: false })\n  if (r.hit && ring >= 2 && !save(t, \"体质\").ok) {\n    status(t, \"中毒\", 2)\n    if (ring >= 3) status(t, \"污泥\", ring >= 6 ? 99 : 10)\n  }\n}\nif (ring >= 4) hint(\"4 环：污泥粘附期间目标的中毒层数不会自然衰减（请勿自动扣减）。\")\nif (ring >= 5) hint(\"5 环：协助解除污泥需力量/敏捷对抗或目标敏捷豁免（DC=施法 DC）。\")\nif (ring >= 6) hint(\"6 环：污泥不会自行消失，每回合开始改为附加 5 层中毒；需高等复原术或类似效应解除。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code === caster.code) {\n} else if (target.hasStatus(\"污泥\")) {\n  status(target, \"中毒\", Math.max(2, Number(vars.污泥强度) || 2))\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xi-qu",
    "name": "吸取",
    "description": "1 环起造成草特殊伤害（50→110）并治疗造成伤害的 50%（5 环 75%）；2 环起可令目标力量/智力豁免失败物攻/特攻 -20（4 环 -30）；3 环起目标 HP 比例每多 10% 伤害修正 +0.1；5 环可放弃治疗使豁免劣势；6 环力竭由 DM 处理。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "豁免属性",
        "label": "2 环起附加的豁免（力量 / 智力 / 无）",
        "type": "string",
        "default": "力量"
      },
      {
        "key": "放弃治疗换劣势",
        "label": "5 环起：不治疗自身，改为使目标上述豁免具有劣势",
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
        "code": "const p = [0, 50, 70, 85, 95, 100, 110][ring] || 50\nconst ratio = ring >= 5 ? 0.75 : 0.5\nconst skipHeal = ring >= 5 && 放弃治疗换劣势\nfor (const t of targets) {\n  const hpRatio = t.hp / Math.max(1, t.maxHP)\n  const mod = ring >= 3 ? Math.max(0, Math.floor(hpRatio * 10 - 1)) * 0.1 : 0\n  const r = damage(t, p, { type: \"草\", modifier: mod, upcastBonus: false })\n  if (!skipHeal && r.damage > 0) heal(caster, Math.floor(r.damage * ratio))\n  if (ring >= 2 && (豁免属性 === \"力量\" || 豁免属性 === \"智力\")) {\n    const svOpts = {}\n    if (skipHeal) svOpts.dis = 1\n    if (!save(t, 豁免属性, svOpts).ok) {\n      const drop = ring >= 4 ? 30 : 20\n      if (豁免属性 === \"力量\") levelMod(t, \"物攻\", -drop)\n      else levelMod(t, \"特攻\", -drop)\n    }\n  }\n}\nif (skipHeal) hint(\"吸取 5 环：已放弃治疗；目标的力量/智力豁免获得劣势。\")\nif (ring >= 6) hint(\"吸取 6 环：目标 HP≤50% 受到伤害时需体质豁免，失败获得 1 层力竭（HP≤25% 自动失败；力竭未自动化，请 DM 手动记录与解除）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xie-qian-chui",
    "name": "蟹钳锤",
    "description": "3 环起水属性物理钝击（115→130），攻击具有优势；5 环对正被擒抱（不含束缚）目标伤害 +1 且额外 +1 优势；6 环暴击时体质豁免（劣势）失败震慑 1 回合、成功 10 层畏缩。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "水",
      "psType": "物理",
      "costPP": 90,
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
        "code": "const p = [0, 0, 0, 115, 120, 125, 130][ring] || 115\nfor (const t of targets) {\n  const held = grappledBy(t)\n  const opts = { type: \"水\", aspect: \"钝击\", adv: 1, modifier: 0, upcastBonus: false }\n  if (ring >= 5 && held) {\n    opts.adv = 2\n    opts.modifier = 1\n  }\n  const r = damage(t, p, opts)\n  if (ring >= 6 && r.crit) {\n    if (!save(t, \"体质\", { dis: 1 }).ok) status(t, \"震慑\", 1)\n    else status(t, \"畏缩\", 10)\n  }\n}\nif (ring >= 4) hint(\"4 环起：可用攻击动作施放蟹钳锤。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xuan-feng-dao",
    "name": "旋风刀",
    "description": "3 环（总 45 PP/环）：附赠动作蓄力专注至下回合后用动作释放面前 9m 宽 6m 远风刃（115→150 一般特殊挥砍，攻击具有优势）；4 环可改飞行属性（仍用一般 STAB）；5 环 15m 宽 9m 远且可跳过友方；6 环敏捷豁免失败 10 层 / 成功 5 层流血（上限 10）。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 135
    },
    "params": [
      {
        "key": "属性",
        "label": "4 环起：伤害属性（一般 / 飞行，均使用一般属性一致加成）",
        "type": "string",
        "default": "一般"
      },
      {
        "key": "不影响友方",
        "label": "5 环起：不对友方生物造成影响",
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
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nconst dmgType = ring >= 4 && 属性 === \"飞行\" ? \"飞行\" : \"一般\"\nhint(\"旋风刀：须先以 1 附赠动作 +15 PP/环蓄力并专注至下一回合，再用 1 动作 +30 PP/环释放；范围 \" + (ring >= 5 ? \"15m 宽 9m 远\" : \"9m 宽 6m 远\") + \"，不受受威胁影响；请选中范围内目标。\")\nfor (const t of targets) {\n  if (ring >= 5 && 不影响友方 && isAlly(caster, t)) continue\n  const opts = { type: dmgType, aspect: \"挥砍\", adv: 1, upcastBonus: false }\n  const r = damage(t, p, opts)\n  if (ring >= 6 && r.hit) {\n    const cur = t.status(\"流血\")\n    const want = save(t, \"敏捷\").ok ? 5 : 10\n    const add = Math.max(0, Math.min(10 - cur, want))\n    if (add > 0) status(t, \"流血\", add)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-mu",
    "name": "烟幕",
    "description": "1 环起（每短休 1 次，4 环 2 次）：12m 指定点 3m 范围内目标敏捷豁免失败命中 -2 持续 10 回合；该范围重度遮蔽 10 回合（风力吹散由 DM 裁定）；4 环起范围内开始/进入目标体质豁免失败也获命中 -2。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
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
        "name": "烟幕·命中下降",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": -2,
        "underAttackMdf": 0
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (!save(t, \"敏捷\").ok) status(t, \"烟幕·命中下降\", 10)\n}\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"烟幕\", radius: 3, center: centerPt, rounds: 10 })\nhint(\"烟幕（半径 3m，重度遮蔽 10 回合）：被至少 4 级风力吹袭 4 轮或 6 级风力 1 轮后消散（由 DM 判断）。\")\nif (ring >= 4) hint(\"4 环起：烟雾范围内开始回合或每回合首次进入的目标体质豁免，失败同样获得命中 -2（与基础效果不叠加，取更久者）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-beng",
    "name": "岩崩",
    "description": "2 环起（6m，6 环 4m 半径）岩石物理钝击（105→170）：敏捷豁免失败受伤并获 2 层畏缩，成功伤害修正 -2；对畏缩目标伤害修正 +0.5；3 环起留尖锐岩石区域（困难地形，每移动 1m 受 50 威力状态伤害）；4 环附加 2 层干燥；5 环无岩石属性生物在区域内攻击具优势；6 环区域内移动叠流血（提示）。",
    "meta": {
      "ring": 2,
      "power": 105,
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
        "code": "const p = [0, 0, 105, 130, 145, 160, 170][ring] || 105\nconst rad = ring >= 6 ? 4 : 3\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const mod = (sv.ok ? -2 : 0) + (t.hasStatus(\"畏缩\") ? 0.5 : 0)\n  const r = damage(t, p, { type: \"岩石\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (!sv.ok) status(t, \"畏缩\", 2)\n  if (r.damage > 0 && ring >= 4) status(t, \"干燥\", 2)\n}\nif (ring >= 3) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"尖锐岩石\", radius: rad, center: centerPt, maxPerOwner: 1 })\n  hint(\"已生成「尖锐岩石」区域（半径 \" + rad + \"m）：非岩石属性生物视为困难地形，每移动 1m 受 50 威力岩石物理穿刺状态伤害；可用 1 附赠动作清除（6 环清除时可选择对范围内生物造成 100 威力状态伤害）；每名施术者最多 1 个。\")\n}\nif (ring >= 5) hint(\"5 环：无岩石属性生物处于尖锐岩石区域内时，本招式攻击掷骰获得优势。\")\nif (ring >= 6) hint(\"6 环：无岩石属性生物在尖锐岩石区域内每移动 1m 另获 1 层流血（上限 10）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yao-wei-ba",
    "name": "摇尾巴",
    "description": "1 环起（每短休 1 次，4 环 2 次）：12m 内所有看得见你的敌方目标智力豁免失败物防 -35；4 环起豁免具有劣势（手册写「感知豁免」，按智力豁免处理，存疑）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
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
      "range": 12,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"摇尾巴范围：你周围 12m 内看得见你的敌方目标（请选中范围内敌人）。\")\nfor (const t of targets) {\n  if (isAlly(caster, t)) continue\n  const opts = {}\n  if (ring >= 4) opts.dis = 1\n  if (!save(t, \"智力\", opts).ok) levelMod(t, \"物防\", -35)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yao-sui",
    "name": "咬碎",
    "description": "1 环起恶属性近战穿刺（100→175）：2 环感知豁免失败 2 层恍惚；4 环敏捷豁免失败物防 -20；5 环另一次敏捷豁免失败被擒抱；6 环回复造成伤害 50%（已擒抱目标 100%），且对已擒抱目标攻击优势、其对抗本招式豁免劣势。",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const held = grappledBy(t)\n  const heldByMe = !!(held && held.code === caster.code)\n  const opts = { type: \"恶\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 6 && heldByMe) opts.adv = 1\n  const r = damage(t, p, opts)\n  const svOpts = {}\n  if (ring >= 6 && heldByMe) svOpts.dis = 1\n  if (ring >= 2 && !save(t, \"感知\", svOpts).ok) status(t, \"恍惚\", 2)\n  if (ring >= 4 && !save(t, \"敏捷\", svOpts).ok) levelMod(t, \"物防\", -20)\n  if (ring >= 5 && !heldByMe && !save(t, \"敏捷\", svOpts).ok) grapple(t, caster)\n  if (ring >= 6 && r.damage > 0) heal(caster, Math.floor(r.damage * (heldByMe ? 1 : 0.5)))\n}\nif (ring >= 3) hint(\"3 环起：可用攻击动作施放咬碎。\")\nif (ring >= 5) hint(\"5 环起：维持擒抱需保持咬住目标，可能限制含言语成分的招式或其他动作（请 DM 裁定）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ying-zi-fen-shen",
    "name": "影子分身",
    "description": "1 环（每短休 1 次）：附赠动作或看到攻击时反应，创造 1 个（每升 1 环 +1，至多 6 个）持续 1 分钟的幻影分身；被攻击时 d20 需达到阈值（1 个 11、2 个 14、3 个 16、4 个 17、5 个 18、6 个 19）才命中本体，命中分身则分身破碎；无视觉/盲视/真实视觉无视（提示）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [
      {
        "key": "分身数量",
        "label": "当前幻影分身数量",
        "scope": "caster",
        "initial": 0,
        "min": 0,
        "max": 6,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const n = Math.min(6, 1 + Math.max(0, ring - 1))\nvars.分身数量 = n\nconst threshold = [0, 11, 14, 16, 17, 18, 19][n] ?? 11\nhint(\"影子分身：已创造 \" + n + \" 个幻影（持续 1 分钟）；被攻击时目标需掷 d20 ≥ \" + threshold + \" 才命中本体，否则命中分身并摧毁该分身；无视觉/盲视/真实视觉生物不受影响；不可与镜影术/替身叠加；可随时无消耗解除。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code) {\n  const n = Number(vars.分身数量) || 0\n  if (n > 0) {\n    const threshold = [0, 11, 14, 16, 17, 18, 19][n] ?? 11\n    hint(\"影子分身：本次攻击需 d20 ≥ \" + threshold + \" 才命中本体；若命中分身则分身 -1（当前 \" + n + \" 个）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yu-shi-ju-sui",
    "name": "玉石俱碎",
    "description": "2 环起以自身为中心 3m（6 环 6m）爆炸（120→195 力场物理）：范围内需敏捷豁免，成功修正 -2；自身自动失败且无法免伤；3 环失败物防/特防 -35；4 环失败再体质豁免（4 环优势、5 环起无优势）失败昏迷 1 回合；6 环其他目标豁免劣势；不受受威胁影响，对场景物品自动暴击。",
    "meta": {
      "ring": 2,
      "power": 120,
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
        "code": "const p = [0, 0, 120, 150, 165, 180, 195][ring] || 120\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const svOpts = {}\n  if (ring >= 6) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  const r = damage(t, p, { type: \"力场\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok && r.hit) {\n    if (ring >= 3) {\n      levelMod(t, \"物防\", -35)\n      levelMod(t, \"特防\", -35)\n    }\n    if (ring >= 4) {\n      const cOpts = {}\n      if (ring === 4) cOpts.adv = 1\n      if (!save(t, \"体质\", cOpts).ok) status(t, \"昏迷\", 1)\n    }\n  }\n}\ndamage(caster, p, { type: \"力场\", noAttackRoll: true, upcastBonus: false })\nhint(\"玉石俱碎：你自己自动豁免失败（伤害无法免除）；攻击场景物品自动暴击；不受受威胁影响；请确认已选中半径 \" + (ring >= 6 ? 6 : 3) + \"m 内所有其他目标。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yue-qi",
    "name": "跃起",
    "description": "0 环自身：直到下回合开始，跳跃不再消耗附赠动作、最大跳跃高度 +2m、移动不招致借机攻击。",
    "meta": {
      "ring": 0,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "跃起",
        "accumulate": false,
        "stack": 1,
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
        "code": "status(caster, \"跃起\", 1)\nhint(\"跃起：直到下回合开始，跳跃不再消耗附赠动作、最大跳跃高度 +2m，移动不招致借机攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhe-wan-tang-chi",
    "name": "折弯汤匙",
    "description": "1 环起（每短休 1 次：2 环 2 次、4 环 3 次）：12m 内能看见你动作的目标智力豁免失败命中 -1（4 环 -2、6 环 -3）持续 10 回合；2 / 5 环另获 5 / 10 层困惑；3 环起自身特攻 +45；6 环追加感知豁免失败被魅惑（提示）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "超能力",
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
    "statuses": [
      {
        "name": "折弯汤匙·-1",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": -1,
        "underAttackMdf": 0
      },
      {
        "name": "折弯汤匙·-2",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": -2,
        "underAttackMdf": 0
      },
      {
        "name": "折弯汤匙·-3",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": -3,
        "underAttackMdf": 0
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const pen = ring >= 6 ? 3 : ring >= 4 ? 2 : 1\nconst st = pen === 3 ? \"折弯汤匙·-3\" : pen === 2 ? \"折弯汤匙·-2\" : \"折弯汤匙·-1\"\nif (ring >= 3) levelMod(caster, \"特攻\", 45)\nfor (const t of targets) {\n  if (!save(t, \"智力\").ok) {\n    status(t, st, 10)\n    if (ring >= 2) status(t, \"困惑\", ring >= 5 ? 10 : 5)\n    if (ring >= 6 && !save(t, \"感知\").ok) hint(t.name + \" 被魅惑（10 回合）：其回合内被迫用全部移动力沿最近路径靠近你且无法执行其他操作；每回合开始可感知豁免解除（请手动处理）。\")\n  }\n}\nif (ring >= 3) hint(\"3 环起：施放后自身获得特攻 +45（无持续时间说明，请按桌面需要手动移除）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhua",
    "name": "抓",
    "description": "0 环一般属性近战戏法（触及）：造成 40 威力物理挥砍伤害；体质豁免失败获得 1 层流血（本招式最多叠至 5 层）。",
    "meta": {
      "ring": 0,
      "power": 40,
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
        "code": "for (const t of targets) {\n  const r = damage(t, 40, { type: \"一般\", aspect: \"挥砍\" })\n  if (r.hit && !save(t, \"体质\").ok) {\n    const cur = t.status(\"流血\")\n    if (cur < 5) status(t, \"流血\", 1)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhuo-wu",
    "name": "浊雾",
    "description": "0 环前方 2m 锥状浊雾：体质豁免失败受 20 威力毒特殊伤害并获得 2 层中毒；豁免成功伤害修正 -2 且不中毒。",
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
        "code": "hint(\"浊雾范围：你前方 2m 锥状范围内的所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  const sv = save(t, \"体质\")\n  const r = damage(t, 20, { type: \"毒\", modifier: sv.ok ? -2 : 0 })\n  if (r.hit && !sv.ok) status(t, \"中毒\", 2)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhuo",
    "name": "啄",
    "description": "0 环飞行属性近战戏法（触及，1 攻击动作，视为徒手打击）：造成 50 威力物理穿刺伤害。",
    "meta": {
      "ring": 0,
      "power": 50,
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
        "code": "const p = 50\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"飞行\", aspect: \"穿刺\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhuo-zuan",
    "name": "啄钻",
    "description": "2 环起沿直线冲锋至多 6m（4 环 12m）并刺击路径上阻挡你的目标（105→165 飞行物理穿刺）；冲锋不足 4m 伤害修正 -2；3 环起冲锋 ≥4m 且目标力量豁免失败则不可阻挡、被卷入冲锋并击退到终点；6 环冲锋 ≥6m 伤害修正 +1。",
    "meta": {
      "ring": 2,
      "power": 105,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "冲锋距离",
        "label": "本次实际冲锋距离（米，≥4 不受 -2 惩罚）",
        "type": "number",
        "default": 4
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
        "code": "const p = [0, 0, 105, 130, 145, 155, 165][ring] || 105\nconst dist = Math.max(0, Number(冲锋距离) || 0)\nlet mod = dist < 4 ? -2 : 0\nif (ring >= 6 && dist >= 6) mod += 1\nhint(\"啄钻：直线冲锋至多 \" + (ring >= 4 ? 12 : 6) + \"m，不招致借机攻击；路径与落点由地图人工确认，请选中被撞击的目标。\")\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"飞行\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n  if (ring >= 3 && dist >= 4 && r.hit) {\n    if (!save(t, \"力量\").ok) {\n      hint(t.name + \" 未能阻挡：被卷入冲锋并击退到终点（撞击者不会再次受伤害与豁免）；请手动移动该目标。\")\n    } else {\n      hint(t.name + \" 力量豁免成功：成功阻挡你的冲锋。\")\n    }\n  }\n}\nif (ring >= 4) hint(\"4 环起：被卷入冲锋的目标在之后每次撞击新目标或障碍物时额外受一次同威力伤害（无属性物理钝击，修正 -4，6 环撞击停止时改为 -2）。\")\nif (ring >= 5) hint(\"5 环：冲锋 ≥4m 时，招式结束后你的移动不招致借机攻击，持续至你的下回合结束。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.recover",
    "name": "自我再生",
    "description": "1 环起回复自身 HP（100 威力起），按环位提升威力并支持低血增疗与细胞再生。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "细胞再生",
        "label": "3 环起启用细胞再生（修正 -2，获持续再生）",
        "type": "bool",
        "default": false
      },
      {
        "key": "额外投入",
        "label": "4 环起耗 1 附赠动作或 6m 移动力（修正 +0.5）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "细胞再生",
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
        "code": "const p = ring >= 6 ? 175 : ring >= 5 ? 165 : ring >= 4 ? 150 : ring >= 3 ? 135 : ring >= 2 ? 110 : 100\nfor (const t of targets) {\n  const ratio = t.hp / Math.max(1, t.maxHP)\n  let mod = 0\n  if (ring >= 5 && ratio <= 0.5) mod += 0.5\n  else if (ring >= 2 && ratio <= 0.25) mod += 0.5\n  if (ring >= 4 && 额外投入) mod += 0.5\n  if (ring >= 3 && 细胞再生) mod -= 2\n  heal(t, p, { power: true, modifier: mod })\n  if (ring >= 3 && 细胞再生) {\n    const turns = ring >= 6 ? 3 : 2\n    status(t, \"细胞再生\", turns)\n    remind(\"细胞再生\", \"每回合开始（结算负面状态前）自疗 \" + p + \" 威力（体质，特防，修正 -4），共触发 \" + turns + \" 次。\", { turns, unit: \"turn\" })\n  }\n}"
      }
    ]
  }
]
