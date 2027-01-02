/**
 * PMDnD 官方招式包 · 第二世代（76 式）
 * 由 v2.0.0 batch-00~45 及原分类文件按《招式手册》章节归档整理。
 */
import type { MoveProgram } from '../../ir'

export const GEN2_MOVES: MoveProgram[] = [
  {
    "schema": 2,
    "id": "official.an-ying-qiu",
    "name": "暗影球",
    "description": "1 环 80→140 幽灵特殊伤害（12m 受威胁）：2 环起魅力豁免失败特防 -20（5 环主目标劣势且 -30）；4 环起失败加 2 层恍惚（5 环主目标 4 层）；3 环起可对目标点 1.5m（6 环 3m）范围造成效果但本次伤害修正 -2；5 环距离 18m 并可用攻击动作。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "幽灵",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "5": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "范围伤害",
        "label": "3 环起：对目标点 1.5m（6 环 3m）范围内所有目标也造成效果（本次伤害修正 -2）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nif (范围伤害 && ring < 3) hint(\"范围伤害需 3 环起（3 环 1.5m、6 环 3m）。\")\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const main = i === 0\n  const opts = { type: \"幽灵\", upcastBonus: false }\n  if (范围伤害 && ring >= 3) opts.modifier = -2\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2) {\n    const svOpts = {}\n    if (ring >= 5 && main) svOpts.dis = 1\n    if (!save(t, \"魅力\", svOpts).ok) {\n      levelMod(t, \"特防\", ring >= 5 && main ? -30 : -20)\n      if (ring >= 4) status(t, \"恍惚\", ring >= 5 && main ? 4 : 2)\n    }\n  }\n}\nhint(\"暗影球：请把直接命中的主目标放在目标列表第一位；\" + (ring >= 6 ? \"6 环范围 3m\" : \"3 环范围 1.5m\") + \" 内的溅射目标请一并选中（范围伤害时本次伤害修正 -2）。5 环起施法距离 18m（受威胁）且可用攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bao-lie-quan",
    "name": "爆裂拳",
    "description": "4 环 225→260 格斗物理钝击（触及）：敏捷豁免失败受伤害并获得混乱 1 回合（5 环 2 回合、6 环 3 回合）；6 环豁免成功也受伤害但修正 -2 且不获得混乱。",
    "meta": {
      "ring": 4,
      "power": 225,
      "elemType": "格斗",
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
        "code": "const p = [0, 0, 0, 0, 225, 245, 260][ring] || 225\nconst turns = ring >= 6 ? 3 : ring >= 5 ? 2 : 1\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  if (!sv.ok) {\n    const r = damage(t, p, { type: \"格斗\", aspect: \"钝击\", upcastBonus: false })\n    if (r.hit) status(t, \"混乱\", turns)\n  } else if (ring >= 6) {\n    damage(t, p, { type: \"格斗\", aspect: \"钝击\", modifier: -2, upcastBonus: false })\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-bao",
    "name": "冰雹",
    "description": "1 环起（每短休 1 次：2 环 2 次、5 环 3 次）：露天/迷宫获得 60m 内 5 层冰雹（4 环 10 层）持续 1 分钟；否则改为 5 / 10 层光照不足。",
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
        "key": "露天或迷宫",
        "label": "当前为露天环境或不可思议迷宫内（否则改为光照不足）",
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
        "code": "const layers = ring >= 4 ? 10 : 5\nconst envName = 露天或迷宫 ? \"冰雹\" : \"光照不足\"\nenv.set(envName, layers)\nlog(\"冰雹：以你为中心 60m 内（迷宫整层）获得 \" + layers + \" 层\" + envName + \"，持续 1 分钟\")\nremind(\"冰雹 / 光照不足（1 分钟）\", layers + \" 层\" + envName + \"持续 1 分钟（10 回合），到期请手动移除。\", { turns: 10, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-dong-zhi-feng",
    "name": "冰冻之风",
    "description": "0 环前方 3m 锥状：体质豁免失败受 35 威力冰特殊伤害并下回合移动力 -3m。",
    "meta": {
      "ring": 0,
      "power": 35,
      "elemType": "冰",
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
        "name": "冰冻之风·减速",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -3
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"冰冻之风范围：你前方 3m 锥状范围内的所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (!save(t, \"体质\").ok) {\n    damage(t, 35, { type: \"冰\" })\n    status(t, \"冰冻之风·减速\", 1)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chao-ji-jiao-ji",
    "name": "超级角击",
    "description": "4 环 150→175 虫物理穿刺（触及）：命中后可令目标力量豁免，失败沿连线方向被击退至多 6m（5 环 9m、6 环 12m 且可自选方向）并倒地；5 环加体质豁免失败 3 层流血（上限 10 层）；6 环力量豁免劣势。",
    "meta": {
      "ring": 4,
      "power": 150,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 120
    },
    "params": [
      {
        "key": "进行击退",
        "label": "命中后是否令目标进行力量豁免（失败击退并倒地）",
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
        "code": "const p = [0, 0, 0, 0, 150, 165, 175][ring] || 150\nconst pushDist = ring >= 6 ? 12 : ring >= 5 ? 9 : 6\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"虫\", aspect: \"穿刺\", upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 5 && !save(t, \"体质\").ok) {\n    const cur = t.status(\"流血\")\n    const add = Math.min(3, Math.max(0, 10 - cur))\n    if (add > 0) status(t, \"流血\", add)\n  }\n  if (进行击退) {\n    const strOpts = {}\n    if (ring >= 6) strOpts.dis = 1\n    if (!save(t, \"力量\", strOpts).ok) {\n      push(t, pushDist)\n      status(t, \"倒地\", 1)\n      hint(t.name + \" 力量豁免失败：被击退至多 \" + pushDist + \"m\" + (ring >= 6 ? \"（可自由选择方向）\" : \"（沿你与目标连线方向）\") + \"并陷入倒地（请手动移动）。\")\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chao-xuan",
    "name": "潮旋",
    "description": "1 环（专注至多 1 分钟）：12m 内指定点 1.5m 半径水流漩涡（困难地形）：范围内目标及每回合首次进入者敏捷豁免，失败受 50→110 威力水特殊伤害，成功伤害修正 -2；2 环起半径 1.5–3m（5 环 1.5–5m）；3 环失败束缚 1 回合；4 环束缚目标再受伤害时力量豁免失败拉近 1.5m（6 环 3m）且获 3 层潮湿。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "半径",
        "label": "2 / 5 环可自选半径：2 环 1.5–3m，5 环 1.5–5m（其余环位固定 1.5m）",
        "type": "number",
        "default": 1.5
      }
    ],
    "vars": [
      {
        "key": "潮旋环位",
        "label": "本次施放潮旋的环位",
        "scope": "caster",
        "initial": 1,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 50, 70, 80, 90, 100, 110][ring] || 50\nconst maxRad = ring >= 5 ? 5 : ring >= 2 ? 3 : 1.5\nconst rad = Math.min(maxRad, Math.max(1.5, Number(半径) || 1.5))\nvars.潮旋环位 = ring\nconcentrate(caster)\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"潮旋\", radius: rad, center: centerPt, rounds: 10 })\nhint(\"潮旋：在 12m 内指定点生成半径 \" + rad + \"m 的水流漩涡（专注至多 1 分钟，困难地形）。范围内目标及每回合首次进入者敏捷豁免：失败受伤害，成功伤害修正 -2；若造成伤害时你受威胁则该次攻击具有劣势。范围内开始回合的目标会由本招式在回合开始时自动结算。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"水\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.damage > 0) {\n    if (ring >= 3 && !sv.ok) status(t, \"束缚\", 1)\n    if (ring >= 4 && t.hasStatus(\"束缚\")) {\n      if (!save(t, \"力量\").ok) hint(t.name + \" 力量豁免失败，被拉向漩涡中心至多 \" + (ring >= 6 ? 3 : 1.5) + \"m（请手动移动）。\")\n    }\n    if (ring >= 6) status(t, \"潮湿\", 3)\n  }\n}"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"潮旋\")) {\n  const r0 = Number(vars.潮旋环位) || 1\n  const p2 = [0, 50, 70, 80, 90, 100, 110][r0] ?? 50\n  const sv = save(target, \"敏捷\")\n  const r = damage(target, p2, { type: \"水\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.damage > 0) {\n    if (r0 >= 3 && !sv.ok) status(target, \"束缚\", 1)\n    if (r0 >= 4 && target.hasStatus(\"束缚\") && !save(target, \"力量\").ok) {\n      hint(target.name + \" 力量豁免失败，被拉向漩涡中心至多 \" + (r0 >= 6 ? 3 : 1.5) + \"m（请手动移动）。\")\n    }\n    if (r0 >= 6) status(target, \"潮湿\", 3)\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  zone.remove(\"潮旋\", { owner: caster })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chi-huan-zu-zhou",
    "name": "迟缓诅咒",
    "description": "3 环（每短休 1 次）：若不具有幽灵/黯蚀属性，获得物攻与物防 +45 但 1 分钟内移动力 -2m；若具有其一，对自己造成 100 威力无属性特殊伤害，并使 12m 内目标魅力豁免失败陷入「迟缓诅咒」10 回合（每回合开始受 85 威力幽灵/黯蚀特殊伤害、移动力 -2m、敏捷豁免劣势；可被高等复原术/移除诅咒解除，施咒者死亡立即解除）。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "无属性",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "诅咒属性",
        "label": "迟缓诅咒的伤害属性（幽灵 / 黯蚀）",
        "type": "string",
        "default": "幽灵"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "迟缓诅咒·自降",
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
        "name": "迟缓诅咒·幽灵",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -2,
        "abilitySaveMdf": {
          "敏捷": -1
        },
        "damageOnTurn": {
          "power": 85,
          "elemType": "幽灵"
        }
      },
      {
        "name": "迟缓诅咒·黯蚀",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -2,
        "abilitySaveMdf": {
          "敏捷": -1
        },
        "damageOnTurn": {
          "power": 85,
          "elemType": "黯蚀"
        }
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const hasGhost = caster.types.indexOf(\"幽灵\") >= 0 || caster.types.indexOf(\"黯蚀\") >= 0\nif (!hasGhost) {\n  levelMod(caster, \"物攻\", 45)\n  levelMod(caster, \"物防\", 45)\n  status(caster, \"迟缓诅咒·自降\", 10)\n  hint(\"迟缓诅咒：你不具有幽灵或黯蚀属性，获得物攻 +45、物防 +45，但接下来 1 分钟（10 回合）移动力下降 2m。\")\n} else {\n  damage(caster, 100, { type: \"无属性\", upcastBonus: false })\n  const st = 诅咒属性 === \"黯蚀\" ? \"迟缓诅咒·黯蚀\" : \"迟缓诅咒·幽灵\"\n  for (const t of targets) {\n    if (!save(t, \"魅力\").ok) status(t, st, 10)\n  }\n  hint(\"迟缓诅咒：先对自己造成 100 威力无属性特殊伤害，再对 12m（受威胁）内目标施咒（魅力豁免失败陷入 10 回合「迟缓诅咒」）：每回合开始受 85 威力\" + (诅咒属性 === \"黯蚀\" ? \"黯蚀\" : \"幽灵\") + \"属性特殊伤害（已由状态自动结算）、移动力 -2m、敏捷豁免劣势；可被高等复原术/移除诅咒解除；施咒者死亡则立即解除。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-han",
    "name": "打鼾",
    "description": "3 环：处于睡眠/主动睡眠时，1 动作或当触及范围内生物要攻击你时 1 反应，对触及范围内所有目标造成 100 威力力场特殊穿刺伤害；未通过感知豁免的目标获得 4 层共振。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "力场",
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
        "code": "hint(\"打鼾：需处于睡眠或主动睡眠状态；可花 1 动作施放，或在触及范围内生物要攻击你时以 1 反应施放（反应施放请先在目标列表中选中攻击者/范围内所有目标）。对触及范围内所有目标结算。\")\nfor (const t of targets) {\n  const r = damage(t, 100, { type: \"力场\", aspect: \"穿刺\", upcastBonus: false })\n  if (r.hit && !save(t, \"感知\").ok) status(t, \"共振\", 4)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-qing-tian",
    "name": "大晴天",
    "description": "1 环起（每短休 1 次：2 环 2 次、5 环 3 次）：露天/迷宫获得 60m 内 5 层暴晒（4 环 10 层）持续 1 分钟；否则改为 5 / 10 层强烈光照；无法驱散法术黑暗。",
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
    "params": [
      {
        "key": "露天或迷宫",
        "label": "当前为露天环境或不可思议迷宫内（否则改为强烈光照）",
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
        "code": "const layers = ring >= 4 ? 10 : 5\nconst envName = 露天或迷宫 ? \"暴晒\" : \"强烈光照\"\nenv.set(envName, layers)\nlog(\"大晴天：以你为中心 60m 内（迷宫整层）获得 \" + layers + \" 层\" + envName + \"，持续 1 分钟\")\nhint(\"大晴天：无法驱散已有法术创造的黑暗。\")\nremind(\"暴晒 / 强烈光照（1 分钟）\", layers + \" 层\" + envName + \"持续 1 分钟（10 回合），到期请手动移除。\", { turns: 10, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-dao-wei-zhi",
    "name": "点到为止",
    "description": "0 环戏法（1 附赠动作）：副手徒手攻击，20 威力无属性物理钝击；攻击期间始终视为开启非致命打击（目标 HP 下限锁定为 1）。",
    "meta": {
      "ring": 0,
      "power": 20,
      "elemType": "无属性",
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
        "code": "hint(\"点到为止：1 附赠动作副手徒手攻击；攻击期间始终视为开启非致命打击（已将目标 HP 下限锁定为 1）。\")\nfor (const t of targets) {\n  damage(t, 20, { type: \"无属性\", aspect: \"钝击\", hpFloor: 1, upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-ci-pao",
    "name": "电磁炮",
    "description": "4 环 190→215 电特殊（前方 3m 宽 12m 长）：敏捷豁免失败受伤并获 10 层麻痹（6 环改为 1 回合完全麻痹，成功仍获 5 层），成功伤害修正 -2；施放后自身失能 2 回合（无法驱散）；5 环起每短休 1 次可在范围内生成 5 层电气场地 10 回合（最多 1 片）。",
    "meta": {
      "ring": 4,
      "power": 190,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 120
    },
    "params": [
      {
        "key": "生成电气场地",
        "label": "5 环起：每短休 1 次，施放后在范围内生成 5 层电气场地（持续 10 回合，最多 1 片）",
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
        "code": "const p = [0, 0, 0, 0, 190, 200, 215][ring] || 190\nhint(\"电磁炮范围：自身前方 3m 宽、12m 长直线（请选中范围内所有目标）。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"电\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    if (ring >= 6) status(t, \"完全麻痹\", 1)\n    else status(t, \"麻痹\", 10)\n  } else if (ring >= 6) {\n    status(t, \"麻痹\", 5)\n  }\n}\nstatus(caster, \"失能\", 2)\nhint(\"电磁炮：施放后自身陷入 2 回合失能（该状态无法被驱散）。\")\nif (ring >= 5 && 生成电气场地) {\n  env.set(\"电气场地\", 5)\n  remind(\"电气场地（10 回合）\", \"5 层电气场地持续 10 回合：驱散与免疫瞌睡/睡眠仅影响友方；伤害修正与动作效应强度增加仅影响非友方；最多同时 1 片；到期请手动移除。\", { turns: 10, unit: \"round\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-guang",
    "name": "电光",
    "description": "1 环 70→140 电物理钝击（3m，4 环 6m）：消耗移动力移动到目标触及内（不招致借机）；体质豁免失败 2 层麻痹；2 环施法关键属性可选力量/敏捷；3 环起获得「电光护甲」（接触你的目标受同威力电穿刺修正 -6，5 环持续 1 分钟且可选不影响队友，6 环修正 -4、有盾时 -2 并获得 110 威力电护盾 2 回合）；4 环攻击不受受威胁影响。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "电",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "施法属性",
        "label": "2 环起：施法关键属性（力量 / 敏捷）",
        "type": "string",
        "default": "力量"
      },
      {
        "key": "护甲影响队友",
        "label": "5 环起：电光护甲是否影响队友（默认 true；改为 false 表示不影响队友）",
        "type": "bool",
        "default": true
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "电光护甲",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nhint(\"电光：向 3m\" + (ring >= 4 ? \" / 6m\" : \"\") + \" 内的目标冲刺并移动到其触及范围内（消耗等量移动力；移动不招致借机攻击；请手动移动棋子）。4 环起本招式攻击不受「受威胁」影响。\")\nfor (const t of targets) {\n  const opts = { type: \"电\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 2) opts.mod = 施法属性\n  const r = damage(t, p, opts)\n  if (r.hit && !save(t, \"体质\").ok) status(t, \"麻痹\", 2)\n}\nif (ring >= 3) {\n  status(caster, \"电光护甲\", ring >= 5 ? 10 : 1)\n  if (ring >= 6) shield(caster, 110, { power: true, type: \"电\", mod: \"体质\" })\n  hint(\"电光护甲：持续 \" + (ring >= 5 ? \"1 分钟\" : \"1 回合\") + \"，任何目标接触你（近战攻击、协助、被扔到你身上等）时受到 \" + p + \" 威力电属性物理穿刺伤害，伤害修正 \" + (ring >= 6 ? \"-4（护盾存在时 -2）\" : \"-6\") + \"；多次获得不叠加。\" + (ring >= 5 ? \"5 环起可选择不影响队友，6 环施放后自身获得 110 威力护盾（电，体质）持续 2 回合。\" : \"\") + \"护甲反击请手动结算。\")\n  if (ring >= 5 && 护甲影响队友) hint(\"5 环：当前未排除队友——接触你的队友也会受到护甲反弹伤害，请按 DM 决定是否对其结算。\")\n} else {\n  hint(\"3 环起：使用后获得 1 回合「电光护甲」状态。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fu-gu",
    "name": "腹鼓",
    "description": "4 环（专注至多 3 回合）：起手对自己造成 200 威力无属性物理钝击状态伤害并获得物攻 +40；之后每回合可用 1 动作或附赠动作（不耗 PP）追加鼓击：对自己造成 150 威力无属性物理状态钝击伤害，并获得可叠加物攻 +30（动作）或 +15（附赠）；自伤不中断专注。",
    "meta": {
      "ring": 4,
      "power": 200,
      "elemType": "无属性",
      "psType": "物理",
      "costPP": 120
    },
    "params": [
      {
        "key": "鼓击方式",
        "label": "鼓击方式：起手 / 动作 / 附赠（追加鼓击不消耗 PP）",
        "type": "string",
        "default": "起手"
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "if (鼓击方式 === \"动作\" || 鼓击方式 === \"附赠\") {\n  resource(caster, \"pp\", 120)\n  if (鼓击方式 === \"动作\") resource(caster, \"action\", -1)\n  else resource(caster, \"bonusAction\", -1)\n  statusDamage(caster, 150, { type: \"无属性\", aspect: \"钝击\" })\n  levelMod(caster, \"物攻\", 鼓击方式 === \"动作\" ? 30 : 15)\n  hint(\"腹鼓追加鼓击（\" + 鼓击方式 + \"）：已对自身造成 150 威力无属性物理状态钝击伤害并获得物攻 +\" + (鼓击方式 === \"动作\" ? 30 : 15) + \"（可叠加，不消耗 PP；需仍在专注期间）。\")\n} else {\n  concentrate(caster)\n  statusDamage(caster, 200, { type: \"无属性\", aspect: \"钝击\" })\n  levelMod(caster, \"物攻\", 40)\n  hint(\"腹鼓：专注至多 3 回合，起手对自身造成 200 威力无属性物理状态钝击伤害并获得物攻 +40；接下来保持专注的回合（含本回合）可用 1 动作或附赠动作（不耗 PP）追加鼓击：对自己造成 150 威力无属性物理状态钝击伤害，并获得可叠加物攻 +30（动作）或 +15（附赠）。该自伤不会中断你对本招式的专注（请以「鼓击方式」参数再次施放结算追加鼓击）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gang-yi",
    "name": "钢翼",
    "description": "1 环 100→175 钢物理钝击（触及）：2 环起施放后 DC=12+环位 力量检定成功物防 +35（每短休仅首次成功）；3 环起目标体质豁免失败 3 层共振（6 环 5 层）；4 环起可改用物防作为攻击属性；5 环起可用于借机攻击；6 环视为无消耗使用 1 环护盾术。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "力量检定",
        "label": "2 环起：施放后尝试 DC = 12 + 环位 的力量检定，成功物防 +35（每短休仅首次成功生效）",
        "type": "bool",
        "default": true
      },
      {
        "key": "使用物防",
        "label": "4 环起：改为使用物防作为攻击属性造成伤害",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const opts = { type: \"钢\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 4 && 使用物防) opts.attack = \"物防\"\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 3 && !save(t, \"体质\").ok) status(t, \"共振\", ring >= 6 ? 5 : 3)\n}\nif (ring >= 2 && 力量检定) {\n  if (check(caster, \"力量\", { dc: 12 + ring }).ok) {\n    levelMod(caster, \"物防\", 35)\n    hint(\"钢翼：力量检定成功（DC \" + (12 + ring) + \"），获得物防 +35（每短休仅首次成功生效）。\")\n  } else {\n    hint(\"钢翼：力量检定失败（DC \" + (12 + ring) + \"），不消耗每短休触发次数。\")\n  }\n}\nif (ring >= 5) hint(\"钢翼 5 环起：你的借机攻击可以使用本招式进行，即使其环位大于 1 环。\")\nif (ring >= 6) hint(\"钢翼 6 环：使用后视为无消耗地对自己使用了 1 环护盾术（本工具未自动添加，请手动施放护盾术或添加对应护盾）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gao-su-xuan-zhuan",
    "name": "高速旋转",
    "description": "2 环（每短休 1 次，4 环 2 次）：对自身触及范围内所有目标造成 105 威力一般物理钝击；若有束缚/移动力下降/弱化或范围内普通场地状态，可进行施法关键属性对抗检定，成功解除（6 环优势且清除场地范围 3m）；4 环起可专注至多 1 分钟持续旋转（移动力 +4m，移动/目标进入触及或开始回合触发伤害与清除检定）。",
    "meta": {
      "ring": 2,
      "power": 105,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 60,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "保持专注",
        "label": "4 环起：施放后保持专注（至多 1 分钟）持续旋转，移动力 +4m",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "高速旋转环位",
        "label": "高速旋转的环位",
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
        "name": "高速旋转",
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
        "code": "const clearRad = ring >= 6 ? 3 : 1.5\nhint(\"高速旋转：对自身触及范围内所有目标造成 105 威力一般物理钝击（请选中范围内目标，请跳过自己）；若你拥有束缚、导致移动力下降的状态（仅移动力下降）或弱化，或招式范围内有普通场地状态，可进行一次施法关键属性对抗检定（对抗来源角色施法关键属性）；成功则解除自身相关状态并清除附近普通场地状态（\" + (ring >= 6 ? \"6 环清除范围 3m 且对抗检定具有优势\" : \"清除范围 1.5m\") + \"）。请手动结算对抗与清除。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  damage(t, 105, { type: \"一般\", aspect: \"钝击\", upcastBonus: false })\n}\nif (ring >= 4 && 保持专注) {\n  concentrate(caster)\n  status(caster, \"高速旋转\", 10)\n  vars.高速旋转环位 = ring\n  hint(\"高速旋转（专注至多 1 分钟）：保持旋转，移动力 +4m（已施加状态）；不能跳跃、回避、使用道具及绝大多数其他招式与法术。你移动期间或有普通场地状态/目标每回合首次进入你触及范围时，对目标造成一次相同的 105 威力伤害与清除检定；目标在自己回合首次进入或在你触及范围内开始回合也受一次（每目标每回合最多一次）；专注期间若你受到束缚/移动力下降/弱化，每回合开始进行一次解除检定。以上触发请手动处理或再次施放核对。\")\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  removeStatus(caster, \"高速旋转\")\n  hint(\"高速旋转专注结束：停止旋转并失去移动力 +4m。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gu-bang-luan-da",
    "name": "骨棒乱打",
    "description": "2 环（1 动作 + 1 附赠动作，触及）：以主手骨棒普通攻击连续攻击，每次累计额外攻击减值 -5（6 环 -4），直到大失败或最终值 ≤0；3 环可额外耗 6m 移动力使第一击优势；4 环结束后目标体质豁免（优势，DC+命中次数）失败震慑 1 回合；5 环后可不耗反应甩棍花防御并结束回合；升环每升一环攻击掷骰 +1。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "连斩次数",
        "label": "预计连续攻击次数（命中减值需手动体现；遇大失败自动停止）",
        "type": "number",
        "default": 2
      },
      {
        "key": "骨棒威力",
        "label": "所用骨棒的威力（骨棒召唤 2/3/4/5/6 环：75/90/105/115/125）",
        "type": "number",
        "default": 75
      },
      {
        "key": "额外消耗移动力",
        "label": "3 环起：额外消耗 6m 移动力使第一次攻击掷骰获得优势",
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
        "code": "const times = Math.max(1, Math.floor(Number(连斩次数) || 2))\nconst bp = Math.max(1, Number(骨棒威力) || 75)\nconst penalty = ring >= 6 ? 4 : 5\nresource(caster, \"bonusAction\", -1)\nif (ring >= 3 && 额外消耗移动力) resource(caster, \"mov\", -6)\nhint(\"骨棒乱打：消耗 1 动作 + 1 附赠动作，以主手骨棒普通攻击连续攻击同一目标（每次累计额外攻击减值 -\" + penalty + \"，6 环起 -4）；本工具按「连斩次数」循环结算，命中减值与升环每升一环攻击掷骰 +1 请手动体现在掷骰中，遇大失败自动停止。\")\nfor (const t of targets) {\n  let hits = 0\n  for (let i = 0; i < times; i++) {\n    const o = { type: \"地面\", aspect: \"钝击\", upcastBonus: false }\n    if (ring >= 3 && 额外消耗移动力 && i === 0) o.adv = 1\n    const r = damage(t, bp, o)\n    if (!r.hit) {\n      if (r.natural <= 1) break\n      continue\n    }\n    hits += 1\n  }\n  if (ring >= 4 && hits > 0) {\n    if (!save(t, \"体质\", { dc: moveDC() + hits, adv: 1 }).ok) status(t, \"震慑\", 1)\n  }\n  hint(\"骨棒乱打：\" + t.name + \" 命中 \" + hits + \" 次；4 环起豁免 DC = 招式 DC + 命中次数。\")\n}\nif (ring >= 5) hint(\"骨棒乱打 5 环：使用完本招式后可不消耗反应地甩起棍花防御并结束自己的回合。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gu-bang-zhao-huan",
    "name": "骨棒召唤",
    "description": "2 环附赠动作（自身，专注至多 1 分钟，需双手空）：召唤两根骨棒（长棍，地面 STAB，威力 75/90/105/115/125，地面物理钝击，轻型/灵巧），主手/副手普通攻击享地面 STAB 与施法关键属性调整值；持双棒可施放对应环位骨棒乱打；3 环不可缴械/脱手可附赠重召；4 环反应回避 +5（每次防御 30 PP）；5 环专注豁免优势；6 环可投掷（6m 回手）并命中后突进捡起。",
    "meta": {
      "ring": 2,
      "power": 75,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nconst p = ring >= 6 ? 125 : ring >= 5 ? 115 : ring >= 4 ? 105 : ring >= 3 ? 90 : 75\nhint(\"骨棒召唤：需主手与副手均不持物；以 1 附赠动作召唤两根骨棒（长棍，地面属性一致加成，威力 \" + p + \"，地面物理钝击，1kg，轻型/灵巧），持续专注至多 1 分钟；骨棒的主手与副手普通攻击均享地面 STAB，副手攻击也享你的施法关键属性调整值作为攻击掷骰加值；双持时可在骨棒乱打中填写骨棒威力 \" + p + \"。若已持有骨棒或类似武器，则改为在 1 分钟内替换其效果。\")\nif (ring >= 3) hint(\"骨棒召唤 3 环：骨棒无法被缴械；若因故脱手，可用 1 附赠动作不消耗 PP 地重新召唤。\")\nif (ring >= 4) hint(\"骨棒召唤 4 环：专注期间即将受到近战或远程投射物/光束攻击时，可用 1 反应甩起棍花防御，使回避 +5 至你下回合开始；每防御 1 个攻击掷骰消耗 30 PP，PP 不足则该特效失败（请手动处理）。\")\nif (ring >= 5) hint(\"骨棒召唤 5 环：你对于本招式的专注豁免具有优势。\")\nif (ring >= 6) hint(\"骨棒召唤 6 环：骨棒可作为投掷武器（6m）保持威力并自动回手；每回合一次，投掷命中后可消耗等量移动力突进至骨棒位置并立即捡起（不招致借机攻击）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.guang-he-zuo-yong",
    "name": "光合作用",
    "description": "1 环起治疗自身（85→175 威力）：强烈光照 +0.5（4 环 ≥10 层 +1）、光照不足/黑暗 -0.5；2 环起可用附赠动作（修正 -2，6 环 -1）；3 / 5 环可移除自身一项能力弱化 10 / 20；6 环可耗全部移动力 +2（提示）。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "2": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "附赠动作施放",
        "label": "2 环起：用附赠动作施放（修正 -2；6 环改为 -1）",
        "type": "bool",
        "default": false
      },
      {
        "key": "消耗移动力加值",
        "label": "6 环：消耗全部移动力使治疗修正 +2（提示后续限制）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst glow = Number(env.get(\"强烈光照\")) || 0\nconst dim = (Number(env.get(\"光照不足\")) || 0) > 0 || (Number(env.get(\"黑暗\")) || 0) > 0\nlet mod = 0\nif (ring >= 4 && glow >= 10) mod = 1\nelse if (glow > 0) mod = 0.5\nelse if (dim) mod = -0.5\nif (ring >= 2 && 附赠动作施放) mod += ring >= 6 ? -1 : -2\nif (ring >= 6 && 消耗移动力加值) mod += 2\nheal(caster, p, { power: true, modifier: mod })\nif (ring >= 3) hint(\"3 / 5 环：治疗后可令自身一项能力弱化向基准值回归 10 / 20（请手动调整）。\")\nif (ring >= 6 && 消耗移动力加值) hint(\"6 环：本次消耗全部移动力换取治疗 +2；直到你的下回合开始不能主动移动/获得移动力，且受到的攻击具有优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.guang-yu",
    "name": "光愈",
    "description": "2 环起治疗 3m 内所有友方（70→110 威力）：强光 +0.5（4 环 ≥10 层 +1）、光照不足/黑暗 -0.5；3 环起每短休可选追加（移除一项能力弱化 / 次级复原术，5 环 2 次）；6 环可用附赠动作并可维持专注每回合再治疗（修正 -4）。",
    "meta": {
      "ring": 2,
      "power": 70,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 60,
      "actionCostByRing": {
        "6": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "三环追加",
        "label": "3 环起：无 / 移除弱化 / 次级复原（每短休 1 次，5 环 2 次）",
        "type": "string",
        "default": "无"
      },
      {
        "key": "六环附赠施放",
        "label": "6 环：用附赠动作代替动作施放（每短休 1 次）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环保持专注",
        "label": "6 环：施放后保持专注至多 10 回合，每回合开始再治疗（修正 -4）",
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
        "name": "光愈·持续",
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
    "aim": {
      "shape": "circle",
      "range": 3,
      "side": "ally",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 70, 80, 90, 100, 110][ring] || 70\nif (ring >= 6 && 六环附赠施放) resource(caster, \"bonusAction\", -1)\nconst glow = Number(env.get(\"强烈光照\")) || 0\nconst dim = (Number(env.get(\"光照不足\")) || 0) > 0 || (Number(env.get(\"黑暗\")) || 0) > 0\nlet mod = 0\nif (ring >= 4 && glow >= 10) mod = 1\nelse if (glow > 0) mod = 0.5\nelse if (dim) mod = -0.5\nfor (const t of targets) {\n  if (!isAlly(caster, t) && t.code !== caster.code) continue\n  heal(t, p, { power: true, modifier: mod })\n  if (ring >= 3 && 三环追加 === \"次级复原\") restore(t, \"次级\")\n}\nif (ring >= 3 && 三环追加 === \"移除弱化\") hint(\"3 环追加：移除受到治疗的友方身上各一项能力弱化（请手动处理）。\")\nif (ring >= 6 && 六环保持专注) {\n  concentrate(caster)\n  status(caster, \"光愈·持续\", 10)\n  remind(\"光愈·持续\", \"每回合开始对周围 3m 友方再次治疗（威力 \" + p + \"，伤害修正 -4），持续至专注结束（至多 10 回合）。\", { turns: 10, unit: \"round\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gun-dong",
    "name": "滚动",
    "description": "0 环戏法（1 动作 + 1 附赠动作）：进入「滚动」状态至多 10 回合（可随时无消耗结束），期间无法使用大部分招式/投掷/道具（可跳跃），移动不招致借机攻击；进入你触及范围的目标受 60 威力岩石物理钝击，每保持 1 回合伤害修正 +1；变圆期间再 +1 且攻击具有优势；无法主动移动时中断。",
    "meta": {
      "ring": 0,
      "power": 60,
      "elemType": "岩石",
      "psType": "物理",
      "costPP": 0
    },
    "params": [],
    "vars": [
      {
        "key": "滚动回合数",
        "label": "滚动已保持的回合数",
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
        "name": "滚动",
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
        "code": "status(caster, \"滚动\", 10)\nresource(caster, \"bonusAction\", -1)\nvars.滚动回合数 = 0\nhint(\"滚动：消耗 1 动作 + 1 附赠动作进入「滚动」状态（最多 10 回合，可在自己回合无消耗结束）；期间无法使用其他大部分招式/法术与投掷、使用道具，但可跳跃，移动不招致借机攻击。你的回合内首次进入你触及范围、或回合外每回合首次进入你触及范围的目标受 60 威力岩石物理钝击（每保持 1 回合伤害修正 +1，已按回合自动叠加；处于变圆状态时修正再 +1 且攻击具有优势）。若陷入束缚/倒地/移动力为 0/被擒抱等无法主动移动，请手动移除「滚动」状态。\")"
      },
      {
        "on": "onTurnStart",
        "code": "if (caster.hasStatus(\"滚动\")) addVar(caster, \"滚动回合数\", 1)"
      },
      {
        "on": "onEnterReach",
        "code": "if (caster.hasStatus(\"滚动\") && target.code !== caster.code) {\n  const held = Math.min(10, Number(vars.滚动回合数) || 0)\n  const isBall = caster.hasStatus(\"变圆\")\n  const mod = held + (isBall ? 1 : 0)\n  const opts = { type: \"岩石\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n  if (isBall) opts.adv = 1\n  damage(target, 60, opts)\n  hint(\"滚动：\" + target.name + \" 进入触及范围，受到 60 威力岩石物理钝击（修正 +\" + mod + (isBall ? \"，含变圆 +1 与优势\" : \"\") + \"）。\")\n}"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"滚动\") {\n  vars.滚动回合数 = 0\n  hint(\"滚动状态结束。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.he-niu-nai-he-yang-nai",
    "name": "喝牛奶（喝羊奶）",
    "description": "1 环（每短休 1 次，边界型）：10 分钟/每分钟 1 动作产生 100ml 奶（哞哞牛奶 / 坐骑山羊奶）；附赠动作饮用恢复 50+5d10 HP 与 5 饱腹度，保质期 12 小时。",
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
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"喝牛奶：产生一瓶奶（哞哞牛奶或坐骑山羊奶，100ml），保质期 12 小时；饮用者以 1 附赠动作内服恢复 50 + 5d10 HP 与 5 饱腹度（失能目标不能饮用）。\")\nremind(\"牛奶保质期（12 小时）\", \"该瓶奶 12 小时后可能变质。\", { turns: 10, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hei-se-mu-guang",
    "name": "黑色目光",
    "description": "3 环（6m，专注至多 1 分钟）：指定点 3m 范围内所有能看见你的敌方生物感知豁免失败陷入束缚（无法被协助及常规方式解除）；目盲/重度遮蔽/移出范围/距离超范围立即解除；6 环施法距离 12m、未束缚目标豁免劣势、专注期间可再次施放使已束缚失败目标定身 1 回合；每升一环豁免 DC +1。",
    "meta": {
      "ring": 3,
      "power": 0,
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
        "code": "concentrate(caster)\nconst dc = moveDC() + Math.max(0, ring - 3)\nfor (const t of targets) {\n  if (isAlly(caster, t)) continue\n  const already = t.hasStatus(\"束缚\")\n  const svOpts = { dc: dc }\n  if (ring >= 6 && !already) svOpts.dis = 1\n  if (!save(t, \"感知\", svOpts).ok) {\n    if (ring >= 6 && already) status(t, \"定身\", 1)\n    else status(t, \"束缚\", 10)\n  }\n}\nhint(\"黑色目光：施法距离 6m\" + (ring >= 6 ? \"（6 环 12m）\" : \"\") + \"，指定一点周围 3m 范围内所有能看见你的敌方生物（请选中范围敌人）；感知豁免失败陷入束缚（无法被协助及常规方式解除）。若你目盲或目标区域对你重度遮蔽、目标移出范围、或你与施法点距离超出施法范围，束缚立即解除。\" + (ring >= 6 ? \"6 环：未束缚目标豁免劣势；专注期间可再次对原范围施放（不打断专注，仍消耗 PP），已束缚目标失败则进入定身 1 回合。\" : \"\") + \" 每升一环豁免 DC +1。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  for (const c of allCreatures()) {\n    removeStatusBySource(c, { caster: caster.code, move: moveName })\n  }\n  hint(\"黑色目光专注结束：束缚与定身解除。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-yan-lun",
    "name": "火焰轮",
    "description": "1 环 60→120 火物理钝击：消耗 1 动作与 6m 移动力直线冲向 3m（2 环 6m、4 环 9m，仍只耗 6m 移动力）内一点，路径上所有目标结算，范围宽度=体型宽度，移动不招致借机攻击，受变圆增益；3 环起失败体质豁免 2 层灼伤；5 环对有灼伤/严重灼伤目标伤害修正 +0.5；6 环可改用 1 附赠动作施放（伤害修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 60,
      "elemType": "火",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "附赠动作施放",
        "label": "6 环起：改为消耗 1 附赠动作施放（伤害修正 -1）",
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
      "range": 3,
      "width": 1,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 60, 80, 90, 100, 110, 120][ring] || 60\nresource(caster, \"mov\", -6)\nif (附赠动作施放) resource(caster, \"bonusAction\", -1)\nconst bonusMod = ring >= 6 && 附赠动作施放 ? -1 : 0\nhint(\"火焰轮：指定 3m\" + (ring >= 2 ? \" / 6m\" : \"\") + (ring >= 4 ? \" / 9m\" : \"\") + \" 内一点直线冲刺，路径上所有目标结算（范围宽度与你的体型宽度一致，请选中路径目标）；移动不招致借机攻击；若指定位置被占据则沿反方向退回最近空位；本招式受变圆增益（请手动补 +1 修正与优势）。\")\nfor (const t of targets) {\n  let mod = bonusMod\n  if (ring >= 5 && (t.hasStatus(\"灼伤\") || t.hasStatus(\"严重灼伤\"))) mod += 0.5\n  const r = damage(t, p, { type: \"火\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (ring >= 3 && r.hit && !save(t, \"体质\").ok) status(t, \"灼伤\", 2)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jie-bang",
    "name": "接棒",
    "description": "2 环（每短休 1 次；3 环 2 次、5 环 3 次）：消耗 3m 移动力移动到 6m 内目标身旁，交换彼此的物攻/物防/特攻/特防能力变化等级；4 环起可指定非自愿目标（魅力豁免成功则只移动不交换）；5 环起移动不招致借机攻击。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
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
        "key": "目标自愿",
        "label": "目标是否自愿（4 环起非自愿目标需通过魅力豁免，成功则只移动不交换）",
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
        "code": "resource(caster, \"mov\", -3)\nhint(\"接棒：消耗 3m 移动力并移动到 6m 内目标身旁（该移动会招致借机攻击；5 环起不招致。请手动处理位置与借机攻击）。\")\nfor (const t of targets) {\n  let doSwap = true\n  if (!目标自愿) {\n    if (ring < 4) {\n      hint(\"4 环起才可指定非自愿目标。\")\n      doSwap = false\n    } else if (save(t, \"魅力\").ok) {\n      doSwap = false\n    }\n  }\n  if (doSwap) {\n    for (const st of [\"物攻\", \"物防\", \"特攻\", \"特防\"]) {\n      const a = levelOf(caster, st)\n      const b = levelOf(t, st)\n      if (a !== b) {\n        levelMod(caster, st, b - a)\n        levelMod(t, st, a - b)\n      }\n    }\n    hint(\"接棒：已交换你与 \" + t.name + \" 的物攻/物防/特攻/特防能力变化等级。\")\n  } else {\n    hint(\"接棒：\" + t.name + \" 通过魅力豁免（或不满足 4 环条件），仅移动而不交换能力变化等级。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jie-li-shuai",
    "name": "借力摔",
    "description": "2 环起（动作或受近战后反应）：触及内目标受 85 威力格斗物理钝击，随后运动对抗失败则将其投掷至多 6m（临时武器伤害由 DM 处理）。",
    "meta": {
      "ring": 2,
      "power": 85,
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
        "code": "for (const t of targets) {\n  damage(t, 85, { type: \"格斗\", aspect: \"钝击\", upcastBonus: false })\n  const mine = check(caster, \"运动\")\n  const theirs = check(t, \"运动\")\n  if (mine.total >= theirs.total) {\n    hint(t.name + \" 运动对抗失败（\" + theirs.total + \" vs \" + mine.total + \"）：可将其投掷至最远 6m 的位置（受威胁）；砸中目标/物体按临时武器攻击结算，请手动移动与结算。\")\n  }\n}"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code) hint(\"借力摔：若 \" + (attacker ? attacker.name : \"目标\") + \" 对你进行近身攻击，可用 1 个反应施放借力摔反击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jin-shu-zhua",
    "name": "金属爪",
    "description": "1 环 100→175 钢物理挥砍（触及，6 环 3m）：2 环起施放后可进行 DC=12+环位 的力量检定，成功物攻 +35（每短休仅首次成功生效，失败不消耗次数）；3 环起可用攻击动作；4 环起目标敏捷豁免失败物防 -20（6 环若已有物防弱化可改为 -10 可叠加）；5 环起目标体质豁免失败 3 层流血（上限 5 层）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "力量检定",
        "label": "2 环起：施放后尝试 DC = 12 + 环位 的力量检定，成功物攻 +35（每短休仅首次成功生效）",
        "type": "bool",
        "default": true
      },
      {
        "key": "已有物防弱化",
        "label": "6 环：目标已拥有物防能力弱化（可改为获得可叠加的物防 -10 而非 -20）",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"钢\", aspect: \"挥砍\", upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 4 && !save(t, \"敏捷\").ok) {\n    if (ring >= 6 && 已有物防弱化) levelMod(t, \"物防\", -10)\n    else levelMod(t, \"物防\", -20)\n  }\n  if (ring >= 5 && !save(t, \"体质\").ok) {\n    const cur = t.status(\"流血\")\n    const add = Math.min(3, Math.max(0, 5 - cur))\n    if (add > 0) status(t, \"流血\", add)\n  }\n}\nif (ring >= 2 && 力量检定) {\n  if (check(caster, \"力量\", { dc: 12 + ring }).ok) {\n    levelMod(caster, \"物攻\", 35)\n    hint(\"金属爪：力量检定成功（DC \" + (12 + ring) + \"），获得物攻 +35（每短休仅首次成功生效）。\")\n  } else {\n    hint(\"金属爪：力量检定失败（DC \" + (12 + ring) + \"），不消耗每短休触发次数。\")\n  }\n}\nif (ring >= 3) hint(\"金属爪 3 环起可用攻击动作施放；6 环起施法距离改为 3m。\" + (ring >= 6 && 已有物防弱化 ? \"已按 6 环改为使物防 -10（可叠加）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-mian-fan-she",
    "name": "镜面反射",
    "description": "3 环反应（即将受到特殊伤害时）：进入「镜面反射」状态至多至下回合开始（6 环至下回合结束）；期间记录每次受到的特殊伤害；状态结束时对 12m 内目标造成无属性特殊伤害（威力 = 记录总伤害 / 最大 HP 的 0.25%）；失能则移除且不反击；6 环若目标期间攻击过你则反击修正 +1、无视命中减值，并可选用记录的属性/性相。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "无属性",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "反击属性",
        "label": "6 环：反击可选用记录过的伤害属性（默认 无属性）",
        "type": "string",
        "default": "无属性"
      }
    ],
    "vars": [
      {
        "key": "镜面伤害",
        "label": "镜面反射期间记录的特殊伤害总量",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      },
      {
        "key": "镜面目标",
        "label": "攻击过你的目标代码",
        "scope": "caster",
        "initial": "",
        "lifetime": "encounter"
      },
      {
        "key": "镜面被击",
        "label": "期间是否被攻击过",
        "scope": "caster",
        "initial": false,
        "lifetime": "encounter"
      },
      {
        "key": "镜面环位",
        "label": "施放镜面反射的环位",
        "scope": "caster",
        "initial": 3,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "镜面反射",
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
        "code": "vars.镜面伤害 = 0\nvars.镜面目标 = \"\"\nvars.镜面被击 = false\nvars.镜面环位 = ring\nstatus(caster, \"镜面反射\", ring >= 6 ? 2 : 1)\nhint(\"镜面反射：受到特殊伤害时可用 1 反应进入状态（至多至下回合开始，6 环至下回合结束）；期间记录每次受到的特殊伤害；状态主动或被动结束时立即对 12m（4 环起不受受威胁）内目标造成无属性特殊伤害（威力 = 记录总伤害 ÷ 最大 HP × 400；请把反击对象放在目标列表第一位或保持在列表中）。若期间陷入失能则状态移除且不触发反击。\")"
      },
      {
        "on": "onDamageIncoming",
        "code": "if (target.code === caster.code && target.hasStatus(\"镜面反射\") && !ctx.isStatusDamage && ctx.damageDef === \"特防\" && amount > 0) {\n  addVar(caster, \"镜面伤害\", amount)\n  if (attacker && attacker.code) {\n    setVar(caster, \"镜面目标\", attacker.code)\n    setVar(caster, \"镜面被击\", true)\n  }\n}"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"镜面反射\") {\n  const total = Number(vars.镜面伤害) || 0\n  const r0 = Number(vars.镜面环位) || 3\n  const power = Math.floor(total * 400 / Math.max(1, target.maxHP))\n  if (target.hasStatus(\"失能\")) {\n    vars.镜面伤害 = 0\n    vars.镜面目标 = \"\"\n    vars.镜面被击 = false\n    hint(\"镜面反射因失能解除：不触发反击。\")\n  } else if (power > 0) {\n    const foe = getCreature(vars.镜面目标)\n    if (foe) {\n      const opts = { type: 反击属性, upcastBonus: false }\n      if (r0 >= 6 && vars.镜面被击) {\n        opts.modifier = 1\n        opts.ignoreMissPenalty = true\n      }\n      damage(foe, power, opts)\n      hint(\"镜面反射反击：对 \" + foe.name + \" 造成 \" + power + \" 威力\" + 反击属性 + \"特殊伤害（记录伤害 \" + total + \" ÷ 最大 HP \" + target.maxHP + \" × 400）；6 环若其期间攻击过你则修正 +1 且无视命中减值；请核对属性/性相选择与超能力 STAB。\")\n    } else {\n      hint(\"镜面反射反击：威力 \" + power + \"（记录伤害 \" + total + \"），请手动指定 12m 内目标结算。\")\n    }\n  }\n  vars.镜面伤害 = 0\n  vars.镜面目标 = \"\"\n  vars.镜面被击 = false\n}"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && !target.hasStatus(\"镜面反射\") && caster.currentReaction > 0) {\n  hint(\"即将受到攻击：若为特殊伤害，如需消耗反应使用「镜面反射」（记录特殊伤害并在结束时反击），请主动施放。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jue-chu-feng-sheng",
    "name": "绝处逢生",
    "description": "2 环 110→175 格斗物理钝击（触及）：HP≤25% 伤害修正 +1（6 环 +1.5），HP>50%（4 环起改为 >75%）伤害修正 -1；3 环 HP≤25% 时暴击阈值 -1；5 环若自己上回合起受敌方一次攻击累计损失 >20% HP，视为 HP≤25%。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "上回合重伤",
        "label": "5 环：自你上回合开始至今受到敌方一次攻击累计损失 >20% HP（视为 HP≤25%）",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nconst ratio = caster.hpRatio\nlet low = ratio <= 0.25\nif (ring >= 5 && 上回合重伤) low = true\nlet mod = 0\nif (low) mod += ring >= 6 ? 1.5 : 1\nif (ratio > (ring >= 4 ? 0.75 : 0.5)) mod -= 1\nfor (const t of targets) {\n  const opts = { type: \"格斗\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n  if (ring >= 3 && low) opts.critThreshold = 19\n  damage(t, p, opts)\n}\nhint(\"绝处逢生：当前 HP 比例 \" + Math.round(ratio * 100) + \"%，伤害修正 \" + (mod >= 0 ? \"+\" : \"\") + mod + (ring >= 3 && low ? \"，暴击阈值 19\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jue-xing-li-liang",
    "name": "觉醒力量",
    "description": "1 环 80 威力任意属性特殊伤害（12m 受威胁，属性学习时选择）：1–6 环每升 1 环威力 +15，超过 6 环每升 1 环 +10；不同属性视为不同招式，可重复学习。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "无属性",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "属性",
        "label": "觉醒力量的属性（学会时选定）",
        "type": "string",
        "default": "一般"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring <= 6 ? 80 + Math.max(0, ring - 1) * 15 : 80 + 5 * 15 + (ring - 6) * 10\nhint(\"觉醒力量：伤害属性为「\" + 属性 + \"」（学习时选定；不同属性视为本质不同的招式，可学习多个）；本次威力 \" + p + \"。\")\nfor (const t of targets) {\n  damage(t, p, { type: 属性, upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.kan-chuan",
    "name": "看穿",
    "description": "1 环 6m 单体：智力豁免失败获得 5 层看破（3 环 10 层；5 环失败改为 1 回合超会心、成功仍获 5 层看破）；升环每翻一倍可多指定一个目标；剧情上洞悉/察觉技术检定可获优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "格斗",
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
        "code": "hint(\"看穿：施法距离 6m；升环每翻一倍可多指定一个目标（请手动多选）；剧情上用于洞悉或察觉技术检定时可获得优势。\")\nfor (const t of targets) {\n  const sv = save(t, \"智力\")\n  if (!sv.ok) {\n    if (ring >= 5) status(t, \"超会心\", 1)\n    else status(t, \"看破\", ring >= 3 ? 10 : 5)\n  } else if (ring >= 5) {\n    status(t, \"看破\", 5)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ke-pa-mian-kong",
    "name": "可怕面孔",
    "description": "1 环 6m 恶：目标感知豁免（每升一环 DC +1）失败获 5 层恍惚（3 环 10 层）；5 环失败改为 3 回合恐慌、成功也获 5 层恍惚。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "恶",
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
        "code": "const dc = moveDC() + Math.max(0, ring - 1)\nfor (const t of targets) {\n  const sv = save(t, \"感知\", { dc })\n  if (ring >= 5) {\n    if (!sv.ok) status(t, \"恐慌\", 3)\n    else status(t, \"恍惚\", 5)\n  } else if (!sv.ok) {\n    status(t, \"恍惚\", ring >= 3 ? 10 : 5)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.li-wu",
    "name": "礼物",
    "description": "0 环戏法（触及）：掷 d4，为 1 时对目标治疗 15 威力（魅力），否则造成 15 威力一般物理钝击（魅力）；再掷两枚 d4，其乘积作为该招式的伤害/治疗修正（+1~+16）。",
    "meta": {
      "ring": 0,
      "power": 15,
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
        "code": "const d = randInt(1, 4)\nconst a = randInt(1, 4)\nconst b = randInt(1, 4)\nconst mod = a * b\nfor (const t of targets) {\n  if (d === 1) {\n    heal(t, 15, { power: true, type: \"一般\", mod: \"魅力\", modifier: mod })\n    hint(\"礼物：掷出 1，改为治疗 \" + t.name + \" 15 威力（魅力），修正 +\" + mod + \"（两枚 d4 乘积 \" + a + \"×\" + b + \"）。\")\n  } else {\n    damage(t, 15, { type: \"一般\", aspect: \"钝击\", mod: \"魅力\", modifier: mod, upcastBonus: false })\n    hint(\"礼物：对 \" + t.name + \" 造成 15 威力一般物理钝击（魅力），伤害修正 +\" + mod + \"（两枚 d4 乘积 \" + a + \"×\" + b + \"）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lian-zhan",
    "name": "连斩",
    "description": "2 环（1 动作 + 1 附赠动作，触及）85→105 虫物理挥砍：连续攻击目标，每次攻击累计额外攻击减值 -5/-10…，直到大失败或最终值 ≤0；3 环结束后体质豁免失败每次攻击 2 层流血（上限 5）；4 环可切换目标；5 环每次受击体质豁免失败 3 层/成功 1 层流血；6 环流血上限 10 且对流血>5 的目标具有优势（发动前判断）；升环每升一环攻击掷骰 +1。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "连斩次数",
        "label": "预计连续攻击次数（每次攻击 -5 命中减值需手动体现在掷骰；遇大失败自动停止）",
        "type": "number",
        "default": 2
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 85, 85, 95, 100, 105][ring] || 85\nconst times = Math.max(1, Math.floor(Number(连斩次数) || 1))\nresource(caster, \"bonusAction\", -1)\nhint(\"连斩：消耗 1 动作 + 1 附赠动作；每次攻击后累计额外攻击减值（第 2 次 -5、第 3 次 -10…），直到大失败或攻击掷骰最终值 ≤0；本工具按参数「连斩次数」循环结算，命中减值请手动体现在掷骰中或按实际结果调整次数；升环每升一环攻击掷骰 +1（请手动补入）。\")\nfor (const t of targets) {\n  const opts = { type: \"虫\", aspect: \"挥砍\", upcastBonus: false }\n  if (ring >= 6 && t.status(\"流血\") > 5) opts.adv = 1\n  const cap = ring >= 6 ? 10 : 5\n  let hits = 0\n  let bleedDone = 0\n  for (let i = 0; i < times; i++) {\n    const r = damage(t, p, opts)\n    if (!r.hit) {\n      if (r.natural <= 1) break\n      continue\n    }\n    hits += 1\n    if (ring >= 5 && bleedDone < cap) {\n      const ok = save(t, \"体质\").ok\n      const add = Math.min(cap - bleedDone, ok ? 1 : 3)\n      if (add > 0) {\n        status(t, \"流血\", add)\n        bleedDone += add\n      }\n    }\n  }\n  if (ring >= 3 && ring < 5 && hits > 0 && !save(t, \"体质\").ok) {\n    const add = Math.min(5, hits * 2)\n    if (add > 0) status(t, \"流血\", add)\n  }\n  hint(\"连斩：\" + t.name + \" 命中 \" + hits + \" 次（流血累计上限 \" + cap + \" 层）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-juan-feng",
    "name": "龙卷风",
    "description": "1 环 50→110 龙/飞行特殊伤害（12m 受威胁，指定点 1.5m 半径，4 环 3m、6 环 5m）：飞行/飞翔（离地 ≥3m）目标修正 +1（6 环 +2）；2 环起感知豁免失败 2 层畏缩（4 环起改体质豁免 3 层）；3 环起每短休 1 次（5 环 2 次）施法后产生 6/7/8/10 层起风 3 回合（可选不影响友方）；6 环不再伤害及附加于友方。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "属性",
        "label": "伤害属性（学习时选择：龙 / 飞行）",
        "type": "string",
        "default": "龙"
      },
      {
        "key": "产生起风",
        "label": "3 环起：施法后产生起风气候（每短休 1 次，5 环 2 次）",
        "type": "bool",
        "default": false
      },
      {
        "key": "起风不影响友方",
        "label": "产生的起风不对你与队友造成负面影响",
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
        "code": "const p = [0, 50, 70, 80, 90, 100, 110][ring] || 50\nconst rad = ring >= 6 ? 5 : ring >= 4 ? 3 : 1.5\nhint(\"龙卷风：施法距离 12m（受威胁），指定点半径 \" + rad + \"m 内所有\" + (ring >= 6 ? \"敌方\" : \"\") + \"生物（请选中目标）；属性：\" + 属性 + \"；飞行或飞翔状态（离地 ≥3m）目标伤害修正 +\" + (ring >= 6 ? 2 : 1) + \"。\")\nfor (const t of targets) {\n  if (ring >= 6 && isAlly(caster, t)) continue\n  const fly = elevation(t) >= 3\n  const opts = { type: 属性, upcastBonus: false, modifier: fly ? (ring >= 6 ? 2 : 1) : 0 }\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (ring >= 4) {\n      if (!save(t, \"体质\").ok) status(t, \"畏缩\", 3)\n    } else {\n      if (!save(t, \"感知\").ok) status(t, \"畏缩\", 2)\n    }\n  }\n}\nif (ring >= 3 && 产生起风) {\n  const layers = ring >= 6 ? 10 : ring >= 5 ? 8 : ring >= 4 ? 7 : 6\n  env.set(\"起风\", layers)\n  remind(\"起风（3 回合）\", layers + \" 层起风持续 3 回合\" + (起风不影响友方 ? \"（不影响你与友方）\" : \"\") + \"，到期请手动移除。\", { turns: 3, unit: \"round\" })\n}\nif (ring >= 5) hint(\"龙卷风 5 环：每短休可产生两次起风。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-xi",
    "name": "龙息",
    "description": "1 环 60→120 龙特殊伤害（前方 3m 锥状，4 环 4m、6 环 6m）：2 环起感知豁免失败 2 层畏缩（5 环 5 层）；3 环起可选你拥有的其他属性（需该属性或 STAB≥+30）；4 环起不受受威胁影响；6 环龙属性攻击无视命中减值，非龙属性对有畏缩目标修正 +0.5 且失败按属性附加 3 层对应效果。",
    "meta": {
      "ring": 1,
      "power": 60,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "属性",
        "label": "3 环起：选择你拥有的除龙系外的一个属性（默认龙）",
        "type": "string",
        "default": "龙"
      },
      {
        "key": "异常选择",
        "label": "6 环多选一属性的指定：物防/特防、腐化/中毒/溶解、灼伤/炎热、物攻/特攻、困惑/破防、寒冷/冻伤",
        "type": "string",
        "default": ""
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 60, 80, 90, 100, 110, 120][ring] || 60\nconst type = ring >= 3 ? 属性 : \"龙\"\nconst radius = ring >= 6 ? 6 : ring >= 4 ? 4 : 3\nhint(\"龙息范围：你前方 \" + radius + \"m 锥状（请选中范围内所有目标）；3 环起可选择除龙系外你拥有的属性（或该属性 STAB ≥ +30 的属性）；4 环起攻击不受受威胁影响。\")\nfor (const t of targets) {\n  const opts = { type: type, upcastBonus: false }\n  if (ring >= 6 && type !== \"龙\" && t.hasStatus(\"畏缩\")) opts.modifier = 0.5\n  if (ring >= 6 && type === \"龙\") opts.ignoreMissPenalty = true\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2 && !save(t, \"感知\").ok) {\n    status(t, \"畏缩\", ring >= 5 ? 5 : 2)\n    if (ring >= 6 && type !== \"龙\") {\n      const sel = 异常选择\n      if (type === \"一般\" || type === \"格斗\") status(t, \"看破\", 3)\n      else if (type === \"力场\" || type === \"钢\") status(t, \"共振\", 3)\n      else if (type === \"飞行\") attrMod(t, sel === \"特防\" ? \"特防\" : \"物防\", -20)\n      else if (type === \"毒\" || type === \"酸\") status(t, sel === \"腐化\" || sel === \"溶解\" ? sel : \"中毒\", 3)\n      else if (type === \"地面\" || type === \"岩石\") status(t, \"干燥\", 3)\n      else if (type === \"虫\") status(t, \"信息素\", 3)\n      else if (type === \"幽灵\" || type === \"恶\") status(t, \"恍惚\", 3)\n      else if (type === \"火\") status(t, sel === \"炎热\" ? \"炎热\" : \"灼伤\", 3)\n      else if (type === \"水\") status(t, \"潮湿\", 3)\n      else if (type === \"草\") attrMod(t, sel === \"特攻\" ? \"特攻\" : \"物攻\", -20)\n      else if (type === \"电\") status(t, \"麻痹\", 3)\n      else if (type === \"超能力\") status(t, sel === \"破防\" ? \"破防\" : \"困惑\", 3)\n      else if (type === \"冰\") status(t, sel === \"冻伤\" ? \"冻伤\" : \"寒冷\", 3)\n      else if (type === \"妖精\") status(t, \"迷离\", 3)\n      else if (type === \"光耀\" || type === \"黯蚀\") status(t, \"诅咒\", 3)\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.meng-hua",
    "name": "梦话",
    "description": "1 环（边界型）：仅睡眠/主动睡眠中可用；随机使用记忆位中满足条件、环位不大于本招式的非戏法招式/法术（不额外消耗动作/PP），否则随机主手普通攻击或随机戏法；选择动作不受嵌套限制。仅提示 + 计时提醒。",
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
        "code": "hint(\"梦话：仅在睡眠或主动睡眠状态下可用。随机使用一个记忆位中满足使用条件、环位不大于本招式的非戏法招式/法术（各种加值使用该动作的加值；不额外消耗动作、附赠动作、PP 等其他施法资源，仅消耗品与消耗型施法材料照常）。若无满足条件的招式或资源不足，随机使用一次主手普通攻击或一个随机戏法。选择动作时除不会发动梦话自身外，不受嵌套发动动作的限制（仍有可能发动挥指）。\")\nremind(\"梦话\", \"从记忆位随机抽选一个满足条件的非戏法招式并结算；临时升环可随机出更高环位招式。\", { turns: 1, unit: \"turn\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mi-ren",
    "name": "迷人",
    "description": "1 环（专注至多 1 分钟，6m）：感知豁免失败则魅惑至法术终止或你/同伴对其做出伤害行为（结束会察觉曾被魅惑）；性别性向相同则豁免劣势、否则优势；正在战斗则 +1 优势；升环每翻一倍多指定一个目标（彼此距离 ≤6m）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "性别性向相同",
        "label": "你的性别与该生物的性取向相同（是则感知豁免劣势，否则优势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "正与目标战斗",
        "label": "你或同伴正在与该生物战斗（其豁免获得 +1 优势）",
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
        "code": "concentrate(caster)\nconst svOpts = {}\nif (性别性向相同) svOpts.dis = 1\nelse svOpts.adv = 1\nif (正与目标战斗) svOpts.adv = (Number(svOpts.adv) || 0) + 1\nfor (const t of targets) {\n  if (!save(t, \"感知\", svOpts).ok) status(t, \"魅惑\", 10)\n}\nhint(\"迷人：专注至多 1 分钟；施法距离 6m；升环每翻一倍可多指定一个目标（各目标间距离不能超过 6m）；若你或同伴对其做出伤害行为，魅惑提前解除；法术终止后该生物会发觉曾被你魅惑过（反应由 DM 决定）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  for (const c of allCreatures()) {\n    removeStatusBySource(c, { caster: caster.code, move: moveName })\n  }\n  hint(\"迷人专注结束：受影响目标解除魅惑，并察觉自己曾被魅惑。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mian-bao-zi",
    "name": "棉孢子",
    "description": "1 环（每短休 1 次；2 环 2 次、4 环 3 次）：前方 1m 宽 6m 远（5 环 6m 锥形且不伤友方）范围内目标敏捷豁免失败，移动力下降 3m（3 环 5m、6 环 7m）持续 3 回合（6 环 5 回合）；3 环失败还触发一次专注豁免；2 环起可制作棉孢子瓶（提示）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "草",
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
        "name": "棉孢子·-3",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -3
      },
      {
        "name": "棉孢子·-5",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -5
      },
      {
        "name": "棉孢子·-7",
        "accumulate": false,
        "stack": 5,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -7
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
        "code": "const drop = ring >= 6 ? 7 : ring >= 3 ? 5 : 3\nconst turns = ring >= 6 ? 5 : 3\nconst st = \"棉孢子·-\" + drop\nhint(\"棉孢子范围：你前方 1m 宽 6m 远（5 环改为 6m 锥形且不再影响友方）；目标敏捷豁免失败后移动力下降 \" + drop + \"m，持续 \" + turns + \" 回合。叠加规则：多次施用可叠加移动力下降并刷新持续时间，同名状态本工具仅刷新时长，叠加请手动追加。\")\nfor (const t of targets) {\n  if (ring >= 5 && isAlly(caster, t)) continue\n  if (!save(t, \"敏捷\").ok) {\n    status(t, st, turns)\n    if (ring >= 3) concentrationSave(t, 0, moveDC())\n  }\n}\nif (ring >= 2) hint(\"2 环起：每短休 2 次（4 环 3 次）；可消耗 1 倍 PP 往 ≥100ml 容器填充粉末（≥1 小时工时）制作「棉孢子瓶」，该瓶在下一次长休后过期；可用 1 附赠动作使用对应环位棉孢子，或投掷对 1.5m（6 环 2.5m）范围生效。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mu-biao-suo-ding",
    "name": "目标锁定",
    "description": "1 环 6m 单体：敏捷豁免失败获得 5 层信息素（3 环 10 层；5 环失败改为 1 回合锁定、成功仍获 5 层信息素）；升环每翻一倍可多指定一个目标；剧情上调查/洞悉技术检定可获优势。",
    "meta": {
      "ring": 1,
      "power": 0,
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
        "code": "hint(\"目标锁定：施法距离 6m；升环每翻一倍可多指定一个目标（请手动多选）；剧情上用于调查或洞悉技术检定时可获得优势。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  if (!sv.ok) {\n    if (ring >= 5) status(t, \"锁定\", 1)\n    else status(t, \"信息素\", ring >= 3 ? 10 : 5)\n  } else if (ring >= 5) {\n    status(t, \"信息素\", 5)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ni-lin",
    "name": "逆鳞",
    "description": "4 环附赠动作（触及）：进入「逆鳞」状态 3 回合，期间获得 1 个额外攻击动作（仅可用于逆鳞：攻击），无法使用其他招式/道具/法术或专注；状态结束时陷入混乱 3 回合；可永久/临时升环至 6 环以使用更高环位的逆鳞：攻击。",
    "meta": {
      "ring": 4,
      "power": 0,
      "elemType": "龙",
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
        "name": "逆鳞",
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
        "code": "endConcentrate(caster)\nstatus(caster, \"逆鳞\", 3)\nresource(caster, \"attackAction\", 1)\nhint(\"逆鳞：进入状态 3 回合；期间获得额外攻击动作（仅可用于「逆鳞：攻击」），无法使用常规普通攻击、道具、大部分职业技能及任何其他招式/法术，也无法进行法术专注；状态结束时进入混乱 3 回合。可升环至 6 环以使用更高环位的逆鳞：攻击。\")"
      },
      {
        "on": "onTurnStart",
        "code": "if (caster.hasStatus(\"逆鳞\")) resource(caster, \"attackAction\", 1)"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"逆鳞\") {\n  status(caster, \"混乱\", 3)\n  hint(\"逆鳞状态结束：进入混乱状态 3 回合。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ni-lin-gong-ji",
    "name": "逆鳞：攻击",
    "description": "4 环攻击动作（触及，每环 0 PP）：一次近战徒手普通攻击，115 威力龙物理钝击，每升一环威力 +15；可用于借机攻击；不能临时升环直接施放，只能通过临时升环逆鳞使用更高环位。",
    "meta": {
      "ring": 4,
      "power": 115,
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
        "code": "const p = 115 + Math.max(0, ring - 4) * 15\nhint(\"逆鳞：攻击：每环 0 PP；视为普通攻击但可获得属性一致加成；性相可随你的武器或肢体变化（默认钝击）；可用于借机攻击且不受环位限制；不能临时升环直接施放，只能通过临时升环「逆鳞」使用更高环位版本。\")\nfor (const t of targets) {\n  damage(t, p, { type: \"龙\", aspect: \"钝击\", upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qi-xuan-gong-ji",
    "name": "气旋攻击",
    "description": "2 环 80→130 飞行特殊钝击（自身前方 1m 宽 12m 长，6 环 3m 宽）：范围目标敏捷豁免失败受伤害并被击退至多 3m（统一距离），成功伤害修正 -2，攻击具有优势；3 环起每短休 1 次（5 环 2 次）可在范围内产生 5（5 环 10）层气压上升或起风；4 环起可选牵引中线两侧目标（6 环 2.5m 并强化劣势）。",
    "meta": {
      "ring": 2,
      "power": 80,
      "elemType": "飞行",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "区域效果",
        "label": "3 环起：招式结束后产生（无 / 气压上升 / 起风），每短休一次",
        "type": "string",
        "default": "无"
      },
      {
        "key": "牵引",
        "label": "4 环起：发动前使中线两侧目标进行力量豁免，失败被拉向中线",
        "type": "bool",
        "default": false
      },
      {
        "key": "击退距离",
        "label": "豁免失败时所有目标统一击退距离（米，0–3）",
        "type": "number",
        "default": 3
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
        "code": "const p = [0, 0, 80, 100, 110, 120, 130][ring] || 80\nconst pushDist = Math.max(0, Math.min(3, Number(击退距离) || 0))\nhint(\"气旋攻击范围：自身前方 \" + (ring >= 6 ? \"3m\" : \"1m\") + \" 宽、12m 长直线（请选中范围内所有目标）；施放时视为受威胁，本招式攻击具有优势（已按敏捷豁免劣势近似处理）。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\", { dis: 1 })\n  const r = damage(t, p, { type: \"飞行\", aspect: \"钝击\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok && pushDist > 0) push(t, pushDist)\n}\nif (ring >= 3 && (区域效果 === \"气压上升\" || 区域效果 === \"起风\")) {\n  const layers = ring >= 5 ? 10 : 5\n  env.set(区域效果, layers)\n  remind(\"气旋攻击·\" + 区域效果, layers + \" 层\" + 区域效果 + \"持续 10 回合，到期请手动移除。\", { turns: 10, unit: \"round\" })\n}\nif (ring >= 4 && 牵引) {\n  const pr = ring >= 6 ? 2.5 : 1.5\n  hint(\"气旋攻击 \" + ring + \" 环牵引：中线两侧各 \" + pr + \"m 内目标进行力量豁免，失败被向中线牵引至多 \" + pr + \"m（不越过中线）\" + (ring >= 6 ? \"；距中线 1.5m 内目标该力量豁免具有劣势，失败后（即使牵引 0m）对本次敏捷豁免也具有劣势\" : \"\") + \"。请手动结算牵引与豁免。\")\n}\nif (ring >= 5) hint(\"5 环：每短休可使用两次；产生的气压上升/起风层数提高至 10 层。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qi-ya-chang",
    "name": "气压场",
    "description": "1 环（每短休 1 次；2 环 2 次、5 环 3 次）：仅露天环境或不可思议迷宫内可用，以自身为中心 60m（迷宫整层）获得 5 层气压上升（4 环 10 层）持续 1 分钟；否则使用失败。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "飞行",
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
        "key": "露天或迷宫",
        "label": "当前为露天环境或不可思议迷宫内（否则本招式使用失败）",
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
        "code": "const layers = ring >= 4 ? 10 : 5\nif (!露天或迷宫) {\n  hint(\"气压场使用失败：仅露天环境或不可思议迷宫内可用（否则本招式失败，仍消耗动作与次数）。\")\n} else {\n  env.set(\"气压上升\", layers)\n  log(\"气压场：以你为中心 60m 内（迷宫整层）获得 \" + layers + \" 层气压上升，持续 1 分钟\")\n  remind(\"气压上升（1 分钟）\", layers + \" 层气压上升持续 1 分钟（10 回合），到期请手动移除。\", { turns: 10, unit: \"round\" })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.rain-dance",
    "name": "求雨",
    "description": "1 环起（每短休 1 次）：露天/迷宫设为 5 层「下雨」（4 环 10 层），否则设为「光照不足」。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "水",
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
        "key": "露天或迷宫",
        "label": "露天环境或不可思议迷宫内",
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
        "code": "const layers = ring >= 4 ? 10 : 5\nconst targetEnv = 露天或迷宫 ? \"下雨\" : \"光照不足\"\nenv.set(targetEnv, layers)\nhint(\"2 环每短休 2 次，5 环每短休 3 次；范围自身 60m（迷宫为整层），持续 1 分钟。\")\nlog(targetEnv + \" 已设为 \" + layers + \" 层\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sa-jiao",
    "name": "撒娇",
    "description": "1 环 6m 单体（每短休 1 次；2 环 2 次、5 环 3 次）：感知豁免失败物攻 -45（3 环 -55）；3 环目标接下来 1 回合对你的攻击劣势；4 环可改为反应施放；6 环失败额外魅惑 3 回合。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "2": 2,
        "5": 3
      },
      "chargeAt": "每短休",
      "actionCostByRing": {
        "4": ["action", "reaction"]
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
        "code": "hint(\"撒娇：施法距离 6m 单体；4 环起可改为反应（当施法距离内生物要攻击你时，在其攻击前施放）；6 环若目标被魅惑成功，则该次攻击失效且不消耗其原本要消耗的施法资源。\")\nconst drop = ring >= 3 ? 55 : 45\nfor (const t of targets) {\n  if (!save(t, \"感知\").ok) {\n    levelMod(t, \"物攻\", -drop)\n    if (ring >= 3) hint(t.name + \" 接下来 1 回合内对你的攻击具有劣势（若被范围攻击波及，仅针对你的攻击掷骰劣势，请手动处理）。\")\n    if (ring >= 6) status(t, \"魅惑\", 3)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sa-ling",
    "name": "撒菱",
    "description": "1 环（仪式）：在 6m 内一点布置 1m×1m×1m 菱石区域（同一施术者最多 5 片）：未发现时第一个进入者受 100（3 环 200）威力无属性物理穿刺状态伤害并获 5 层流血（上限 10），随后显形为困难地形；显形后进入/开始回合敏捷豁免失败受 50 威力伤害并获 2 层流血；5 环首次未发现伤害后感知豁免失败回合立即结束。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "无属性",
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
        "code": "const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"菱石区域\", radius: 0.5, center: centerPt, maxPerOwner: 5 })\nhint(\"撒菱：已创建「菱石区域」（普通场地状态，每名施术者最多同时 5 片，超出时最早生成的消失）。未发现时对敌方隐形：周围 1.5m 目标自动进行智力/感知对抗你的施法属性技术检定（暗骰）成功才发现，识破隐形等亦可发现；放置于敌方占据空间时默认判负。第一个进入者受 \" + (ring >= 3 ? 200 : 100) + \" 威力无属性物理穿刺状态伤害并获得 5 层流血（本招式流血上限 10 层），随后区域显形并视为困难地形。显形后在其内开始回合或每回合首次进入者敏捷豁免，失败受 50 威力无属性物理穿刺状态伤害并获得 2 层流血（上限 10 层）。\" + (ring >= 5 ? \"5 环：首次未发现伤害后目标若感知豁免失败则其回合立即结束（招式冲刺被打断并停留原地）。\" : \"\") + \"以上请手动结算。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.san-lian-ti",
    "name": "三连踢",
    "description": "2 环起对触及范围目标连续踢击 3 次（20 / 40 / 60 威力格斗物理），可为每次踢击指定不同目标；第三次踢击前可选择进行运动检定（DC 15，成功优势 / 失败劣势）；每升一环第三次踢击威力 +20、检定 DC +2。",
    "meta": {
      "ring": 2,
      "power": 20,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "进行运动检定",
        "label": "第三次踢击前进行 DC 15 运动检定（成功优势 / 失败劣势）",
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
        "code": "if (targets.length === 0) {\n  hint(\"三连踢需要至少选择 1 个目标：选中 1 个目标时 3 次踢击均命中该目标；选中多个目标时按所选顺序分别对应第 1 / 2 / 3 次踢击。\")\n} else {\n  if (targets.length > 3) hint(\"三连踢只结算 3 次踢击，仅使用所选的前 3 个目标。\")\n  const up = Math.max(0, ring - 2)\n  const p3 = 60 + up * 20\n  const dc = 15 + up * 2\n  const opts3 = { type: \"格斗\", upcastBonus: false }\n  if (进行运动检定) {\n    const ck = check(caster, \"运动\", { dc })\n    if (ck.ok) {\n      opts3.adv = 1\n      log(\"三连踢运动检定成功（DC \" + dc + \"）：第三次踢击获得优势\")\n    } else {\n      opts3.dis = 1\n      log(\"三连踢运动检定失败（DC \" + dc + \"）：第三次踢击获得劣势\")\n    }\n  }\n  const t1 = targets[0]\n  const t2 = targets[1] ?? targets[0]\n  const t3 = targets[2] ?? targets[1] ?? targets[0]\n  damage(t1, 20, { type: \"格斗\", upcastBonus: false })\n  damage(t2, 40, { type: \"格斗\", upcastBonus: false })\n  damage(t3, p3, opts3)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sandstorm",
    "name": "沙暴",
    "description": "1 环起（每短休 1 次）：设为 5 层「沙尘暴」及「光照不足」（4 环 10 层），并自带 6~8 层「起风」。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "岩石",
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
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const layers = ring >= 4 ? 10 : 5\nenv.set(\"沙尘暴\", layers)\nenv.set(\"光照不足\", layers)\nhint(\"沙尘暴自带 6~8 层「起风」（由施法者决定层数与方向）。2 环每短休 2 次，5 环每短休 3 次；范围自身 60m，持续 1 分钟。\")\nlog(\"沙尘暴与光照不足已设为 \" + layers + \" 层\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-mi-shou-hu",
    "name": "神秘守护",
    "description": "3 环（每短休 1 次，5 环 2 次、7 环 3 次）：专注至多 1 分钟，你身边 3m 范围内的友方目标（不含你自己）所有豁免检定（含死亡豁免）获得优势（自定义状态 abilitySaveMdf +1）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "5": 2,
        "7": 3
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
        "name": "神秘守护",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "abilitySaveMdf": {
          "力量": 1,
          "敏捷": 1,
          "体质": 1,
          "智力": 1,
          "感知": 1,
          "魅力": 1
        }
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nhint(\"神秘守护：专注至多 1 分钟；请选中你身边 3m 内的所有友方（不含你自己）。他们所有豁免检定（含死亡豁免）具有优势；你每短休可用次数随环位提升。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  status(t, \"神秘守护\", 10)\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  for (const c of allCreatures()) {\n    if (c.hasStatus(\"神秘守护\")) removeStatus(c, \"神秘守护\")\n  }\n  hint(\"神秘守护专注结束：所有友方失去豁免优势。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-sheng-zhi-huo",
    "name": "神圣之火",
    "description": "2 环 90→140 火物理穿刺（12m 受威胁，6 环 24m）：体质豁免失败 3 层灼伤；3 环可选光耀属性；4 环魅力豁免失败 3 层诅咒；5 环体质失败再加 3 层炎热；6 环按满足条件（距 1.5–12m / 灼伤≥5 / 炎热≥5 / 诅咒≥5）每项暴击阈值 -1，满足至少 3 项时攻击 +2 优势。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "火",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "光耀属性",
        "label": "3 环起：改为造成光耀属性伤害（STAB 随之改变）",
        "type": "bool",
        "default": false
      },
      {
        "key": "距离条件满足",
        "label": "6 环：目标距你不超过 12m 且远于你的触及范围",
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
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nconst type = 光耀属性 && ring >= 3 ? \"光耀\" : \"火\"\nfor (const t of targets) {\n  const conds = (ring >= 6 && 距离条件满足 ? 1 : 0) + (t.status(\"灼伤\") >= 5 ? 1 : 0) + (t.status(\"炎热\") >= 5 ? 1 : 0) + (t.status(\"诅咒\") >= 5 ? 1 : 0)\n  const opts = { type: type, aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 6 && conds > 0) opts.critThreshold = 20 - conds\n  if (ring >= 6 && conds >= 3) opts.adv = 2\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  const sv = save(t, \"体质\")\n  if (!sv.ok) {\n    status(t, \"灼伤\", 3)\n    if (ring >= 5) status(t, \"炎热\", 3)\n  }\n  if (ring >= 4 && !save(t, \"魅力\").ok) status(t, \"诅咒\", 3)\n}\nif (ring >= 6) hint(\"神圣之火 6 环：施法距离 24m（受威胁）；已按目标状态自动计算暴击阈值（每项条件 -1）与至少 3 项时的 +2 优势；距离条件需在参数中勾选。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-su",
    "name": "神速",
    "description": "2 环附赠动作：奔跑至 6m 内可见空位（不耗移动力、不触发借机）；3 环每 2m 未使用移动力换本回合下一次攻击伤害修正 +0.3（上限 +1.5）；4 环可额外消耗至多 6m 移动力延长距离；5 环可跳跃（提示）；6 环每 1m 未使用移动力回避 +1 直到下回合开始。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "消耗额外移动力",
        "label": "4 环：额外消耗的移动力（0–6m），等量延长奔跑距离",
        "type": "number",
        "default": 0
      },
      {
        "key": "未使用移动力",
        "label": "3 环起：神速后剩余的移动力（米）",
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
        "code": "let extra = 0\nif (ring >= 4) {\n  extra = Math.min(6, Math.max(0, Number(消耗额外移动力) || 0))\n  if (extra > 0) resource(caster, \"mov\", -extra)\n}\nhint(\"神速：消耗 1 附赠动作奔跑至 \" + (6 + extra) + \"m 内可见且未被占据、正常移动可到达的空位；不消耗移动力，不触发借机攻击（请手动移动棋子）。\" + (ring >= 5 ? \"5 环起奔跑期间可跳跃（不耗附赠动作、不耗移动力，距离与高度 2 倍，但不能超过奔跑范围）。\" : \"\"))\nif (ring >= 3) {\n  const left = Math.max(0, Number(未使用移动力) || 0)\n  const steps = Math.min(5, Math.floor(left / 2))\n  if (steps > 0) {\n    resource(caster, \"mov\", -steps * 2)\n    nextAttackMod(caster, { modifier: steps * 0.3, uses: 1 })\n    hint(\"神速：消耗 \" + (steps * 2) + \"m 移动力，本回合下一次攻击伤害修正 +\" + (steps * 0.3).toFixed(1) + \"（每 2m +0.3，上限 +1.5）。\")\n  }\n}\nif (ring >= 6) hint(\"神速 6 环：直到你的下回合开始前，每有 1m 未使用移动力回避 +1（请手动追加回避修正）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shi-zi-pi",
    "name": "十字劈",
    "description": "3 环格斗物理挥砍：选单体（115 威力，触及，优势）或锥形（145 威力，前方 2m，劣势）。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "模式",
        "label": "模式：单体（115 优势）/ 锥形（145 劣势）",
        "type": "string",
        "default": "单体"
      }
    ],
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
    "handlers": [
      {
        "on": "cast",
        "code": "const cone = 模式 === \"锥形\"\nif (cone) hint(\"十字劈（锥形）：前方 2m 锥状范围内所有目标受 145 威力伤害，攻击具有劣势。\")\nfor (const t of targets) {\n  if (cone) damage(t, 145, { type: \"格斗\", aspect: \"挥砍\", dis: 1, upcastBonus: false })\n  else damage(t, 115, { type: \"格斗\", aspect: \"挥砍\", adv: 1, upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.protect",
    "name": "守住",
    "description": "2 环（每短休 1 次，所有守住类共用）：以反应进入「守住」状态（回避 +30，双防无法下降），持续至下回合开始。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 60,
      "maxCharge": 1,
      "chargeAt": "每短休",
      "chargeGroup": "protect"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "守住",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -30,
        "lockDefense": true
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"所有「守住」类招式（如火焰守护、尖刺防守）共用「每短休 1 次」的使用次数限制。\")\nstatus(caster, \"守住\", 1)\nlog(caster.name + \" 进入了守住状态（回避 +30，双防无法下降）\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && !target.hasStatus(\"守住\")) { hint(\"即将受到攻击：如需消耗反应与 1 次/短休使用「守住」，请主动施放（回避 +30，双防无法下降）。\") }"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sui-yan",
    "name": "碎岩",
    "description": "1 环 100→175 格斗物理钝击（触及）：2 环起敏捷豁免失败物防 -20（4 环 -30）；3 环可粉碎岩石/岩墙（运动检定提示）；5 环可附赠动作+PP 开始专注（至多 5 回合），保持≥1 回合后以动作（不耗 PP）发动：伤害修正 = 已专注回合数、运动检定优势；6 环对护盾消耗 3 倍（盾破不对本体溢出）、持盾目标豁免劣势、命中无盾强化目标需魅力豁免失败使物防/特防等级向 0 变化 35、击破力场墙。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "5": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "专注发动",
        "label": "5 环起：保持专注后以动作发动（不消耗 PP）",
        "type": "bool",
        "default": false
      },
      {
        "key": "已专注回合",
        "label": "5 环起：发动时已保持的专注回合数（≥1）",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nlet mod = 0\nlet skillAdv = false\nif (专注发动) {\n  if (ring < 5) {\n    hint(\"专注蓄力发动需 5 环起。\")\n  } else {\n    const held = Math.max(0, Number(已专注回合) || 0)\n    if (held < 1) {\n      hint(\"需保持至少 1 回合专注后才能发动。\")\n    } else {\n      mod = held\n      skillAdv = true\n    }\n  }\n}\nfor (const t of targets) {\n  const hadShield = t.tempHP > 0\n  const svOpts = {}\n  if (ring >= 6 && hadShield) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  const beforeShield = t.tempHP\n  const r = damage(t, p, { type: \"格斗\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (ring >= 6 && beforeShield > 0) hint(\"碎岩 6 环：本招式每 1 点伤害会消耗护盾/屏障 3 点 HP，护盾不足 3 点时溢出不转移到本体（请核对护盾扣减）。\")\n  if (!sv.ok) {\n    levelMod(t, \"物防\", ring >= 4 ? -30 : -20)\n  }\n  if (ring >= 6 && r.hit && !hadShield) {\n    const dLevel = levelOf(t, \"物防\")\n    const sLevel = levelOf(t, \"特防\")\n    if (dLevel > 0 || sLevel > 0) {\n      if (!save(t, \"魅力\").ok) {\n        if (dLevel > 0) levelMod(t, \"物防\", -Math.min(35, dLevel))\n        if (sLevel > 0) levelMod(t, \"特防\", -Math.min(35, sLevel))\n        hint(\"碎岩 6 环：\" + t.name + \" 魅力豁免失败，物防/特防能力强化向 0 变化 35（等级下降）。\")\n      }\n    }\n  }\n}\nif (ring >= 3) hint(\"碎岩 3 环起：可粉碎岩石或 1m 宽 1m 深 2m 高的岩墙（需运动检定，DC 由 DM 决定，迷宫内岩墙 DC 不低于 30）。\")\nif (ring >= 5) hint(\"碎岩 5 环：可花 1 附赠动作并消耗本招式 PP 开始专注（至多 5 回合）；保持至少 1 回合专注后可用 1 动作（不耗 PP）发动：请勾选「专注发动」并填写已专注回合数，伤害修正 = 已专注回合数\" + (skillAdv ? \"，本次运动检定具有优势\" : \"，运动检定具有优势\") + \"；专注被打断则无法发动。\")\nif (ring >= 6) hint(\"碎岩 6 环：可直接击破力场墙及类似效应。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tian-shi-zhi-wen",
    "name": "天使之吻",
    "description": "1 环起触及目标感知豁免（劣势，每升一环 DC +1）失败获 5 层迷离（3 环 10 层）；5 环失败改为 3 回合魅惑、成功也获 5 层迷离。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "妖精",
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
        "code": "const dc = moveDC() + Math.max(0, ring - 1)\nfor (const t of targets) {\n  const sv = save(t, \"感知\", { dc, dis: 1 })\n  if (ring >= 5) {\n    if (!sv.ok) status(t, \"魅惑\", 3)\n    else status(t, \"迷离\", 5)\n  } else if (!sv.ok) {\n    status(t, \"迷离\", ring >= 3 ? 10 : 5)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tian-tian-xiang-qi",
    "name": "甜甜香气",
    "description": "2 环（每短休 1 次，4 环 2 次）：自身周围 6m（升环每环 +1m）内所有敌方感知豁免失败，1 分钟内敏捷检定与豁免均具有劣势，且受到伤害时攻击掷骰原始掷骰至少为 10；受一次完整攻击后可再豁免提前解除；潜行/掩体目标失败会发出 12m 可闻声响；剧情技术检定可用优势。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 60,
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
        "name": "甜甜香气",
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
        },
        "abilityCheckMdf": {
          "敏捷": -1
        }
      }
    ],
    "aim": {
      "shape": "circle",
      "range": 6,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"甜甜香气范围：以你为中心 \" + (6 + Math.max(0, ring - 2)) + \"m 内所有敌方生物（请选中范围内敌人；4 环起手册范围栏与升环规则冲突，由 DM 裁定）；潜行或掩体后的生物豁免失败会发出 12m 内可听到的声响；剧情上做技术检定时可指定对范围内目标获得优势（可选是否产生实际效果）。\")\nfor (const t of targets) {\n  if (isAlly(caster, t)) continue\n  if (!save(t, \"感知\").ok) {\n    status(t, \"甜甜香气\", 10)\n    hint(t.name + \"：敏捷检定与豁免具有劣势（已由状态施加）；受到伤害时其攻击掷骰原始掷骰至少为 10（请手动应用）；目标受到一次完整攻击后可再进行一次相同感知豁免，成功提前解除。\")\n  }\n}\nremind(\"甜甜香气（1 分钟）\", \"受影响目标敏捷检定/豁免劣势、受到伤害时攻击原始掷骰至少 10；受完整攻击后可再豁免提前解除；10 回合后到期。\", { turns: 10, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tie-wei",
    "name": "铁尾",
    "description": "1 环 100→175 钢物理挥砍（触及）：2 环起力量豁免失败物攻 -20（4 环 -30）；5 环起额外体质豁免失败 5 层共振；6 环可选择攻击触及内所有生物（本次伤害修正 -1）；3 环起预备时可用 1 反应与 60 PP 格挡近战/投射物/光束攻击，使本次伤害修正 -1（提示处理）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "全体攻击",
        "label": "6 环：攻击触及范围内所有生物（本次攻击伤害修正 -1）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "铁尾可反应",
        "label": "已满足 3 环反应格挡条件（1=是）",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nvars.铁尾可反应 = ring >= 3 ? 1 : 0\nif (ring >= 6 && 全体攻击) hint(\"铁尾 6 环：你选择攻击触及范围内的所有生物，本次攻击伤害修正 -1。\")\nfor (const t of targets) {\n  const opts = { type: \"钢\", aspect: \"挥砍\", upcastBonus: false }\n  if (ring >= 6 && 全体攻击) opts.modifier = -1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2 && !save(t, \"力量\").ok) levelMod(t, \"物攻\", ring >= 4 ? -30 : -20)\n  if (ring >= 5 && !save(t, \"体质\").ok) status(t, \"共振\", 5)\n}"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && Number(vars.铁尾可反应) === 1) {\n  hint(\"铁尾（3 环预备反应）：若本次攻击为近战或远程投射物/光束等可被盾牌防御的攻击（非脚下/直接伤害类，由 DM 判断），你可使用 1 反应与 60 PP 甩尾格挡，使本次伤害修正 -1（请手动扣除 PP 并确认是否采用）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ting-zhu",
    "name": "挺住",
    "description": "1 环反应（每长休 1 次）：专注至多 1 回合，受到的攻击伤害修正 -1（5 环 -2）；当伤害将导致濒死时进行本招式专注豁免，成功则锁定剩余 1 HP、失败正常结算；HP≤1 时该专注豁免劣势（3 环 DC≤15 时优势）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "chargeAt": "每长休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "挺住·-1",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "incomingDamageMod": -1
      },
      {
        "name": "挺住·-2",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "incomingDamageMod": -2
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "concentrate(caster)\nconst st = ring >= 5 ? \"挺住·-2\" : \"挺住·-1\"\nstatus(caster, st, 1)\nhint(\"挺住：专注期间受到的攻击伤害修正 \" + (ring >= 5 ? \"-2\" : \"-1\") + \"（已通过状态施加）；当伤害将导致你进入濒死时，会自动进行本招式的专注豁免：成功则锁定为剩余 1 HP，失败则正常结算并结束专注。HP≤1 时该专注豁免具有劣势；3 环起 DC≤15 时具有优势；5 环若本场战斗未成功阻挡过濒死攻击，则下一次短休后重获一次使用次数。\")"
      },
      {
        "on": "onDamageIncoming",
        "code": "const st = target.hasStatus(\"挺住·-2\") ? \"挺住·-2\" : target.hasStatus(\"挺住·-1\") ? \"挺住·-1\" : \"\"\nif (target.code === caster.code && st && amount >= target.hp) {\n  const res = concentrationSave(caster, amount)\n  if (res.ok) {\n    hpFloor(1)\n    hint(\"挺住：专注豁免成功（DC \" + res.dc + \"），本次伤害不会使你进入濒死，锁定为剩余 1 HP。\")\n  } else {\n    hint(\"挺住：专注豁免失败（DC \" + res.dc + \"），正常结算本次伤害并结束专注。\")\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  removeStatus(caster, \"挺住·-1\")\n  removeStatus(caster, \"挺住·-2\")\n}"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && !target.hasStatus(\"挺住·-1\") && !target.hasStatus(\"挺住·-2\") && caster.currentReaction > 0) {\n  hint(\"即将受到攻击：如需消耗反应与 1 次/长休使用「挺住」，请主动施放（专注期间受击伤害修正 -1/-2，濒死伤害可过专注豁免锁 1 HP）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tong-ming",
    "name": "同命",
    "description": "2 环反应（受到有来源攻击后）：对 12m 内攻击者造成 60 威力黯蚀物理穿刺（力/敏）或黯蚀特殊（智/感/魅）伤害（每升一环 +10），魅力豁免失败获 2 层（每升一环 +1）诅咒。",
    "meta": {
      "ring": 2,
      "power": 60,
      "elemType": "黯蚀",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "伤害类型",
        "label": "伤害类型：物理（力/敏施法）或 特殊（智/感/魅施法）",
        "type": "string",
        "default": "物理"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = 60 + Math.max(0, ring - 2) * 10\nconst special = 伤害类型 === \"特殊\"\nfor (const t of targets) {\n  const opts = special\n    ? { type: \"黯蚀\", upcastBonus: false }\n    : { type: \"黯蚀\", aspect: \"穿刺\", upcastBonus: false }\n  const r = damage(t, p, opts)\n  if (r.hit && !save(t, \"魅力\").ok) status(t, \"诅咒\", 2 + Math.max(0, ring - 2))\n}"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code) hint(\"同命：受到来自 \" + (attacker ? attacker.name : \"攻击者\") + \" 的攻击后，可用 1 个反应主动施放同命（12m 内），对其造成黯蚀伤害并尝试附加诅咒。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wei-gong",
    "name": "围攻",
    "description": "3 环 12m 内目标受 65 威力恶特殊伤害（6 环 85），随后其 3m（6 环 6m）内敌对其可各用 1 反应发动借机攻击；6 环可先围攻后结算本伤害（每次围攻伤害 +1）。",
    "meta": {
      "ring": 3,
      "power": 65,
      "elemType": "恶",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "暂缓自身伤害",
        "label": "6 环：先让其他目标围攻，再结算本招式伤害",
        "type": "bool",
        "default": false
      },
      {
        "key": "围攻次数",
        "label": "6 环暂缓时：目标受到的围攻伤害次数（每 1 次伤害修正 +1）",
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
        "code": "const p = ring >= 6 ? 85 : 65\nconst rad = ring >= 6 ? 6 : 3\nconst defer = ring >= 6 && 暂缓自身伤害\nfor (const t of targets) {\n  if (!defer) damage(t, p, { type: \"恶\", upcastBonus: false })\n  hint(t.name + \"：其 \" + rad + \"m 内看得见攻击或听得见号令且未失能的敌对生物可各用 1 反应对其发动借机攻击（远程亦可）；\" + (ring >= 6 ? \"6 环可先移动 3m（不耗移动力但招致借机）再攻击。\" : \"\"))\n}\nif (defer) {\n  const mod = Math.max(0, Math.floor(Number(围攻次数) || 0))\n  for (const t of targets) damage(t, p, { type: \"恶\", modifier: mod, upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wen-li-2",
    "name": "纹理 2（纹理2）",
    "description": "2 环反应（被攻击命中时）：将自身属性临时改为能抵抗该攻击属性的单属性，仅改变属性抗性（不影响 STAB 及其他特性），至你下回合开始时恢复；使用 setType 近似并提示 STAB 差异。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "新属性",
        "label": "选择抵抗来袭属性的单属性（如受火攻可选火/水）",
        "type": "string",
        "default": "水"
      },
      {
        "key": "原属性",
        "label": "你的原属性（多个用 / 分隔；留空表示不自动恢复）",
        "type": "string",
        "default": ""
      }
    ],
    "vars": [
      {
        "key": "纹理2原属性",
        "label": "施放前的原属性字符串",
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
        "name": "纹理 2",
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
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"纹理 2（反应，被攻击命中时）：选择能抵抗该次攻击属性的单属性，在你下回合开始前改变你的属性抗性。注意：手册说明仅改变属性抗性、不改 STAB 与其他特性；本工具使用 setType 近似，会同时改变 STAB，请 DM 核对。\")\nif (vars.纹理2原属性 === \"\") {\n  vars.纹理2原属性 = caster.types && caster.types.length > 0 ? caster.types.join(\"/\") : \"无属性\"\n}\nsetType(caster, 新属性)\nstatus(caster, \"纹理 2\", 10)\nhint(\"纹理 2：你的属性已临时变为 \" + 新属性 + \"（原属性：\" + (原属性 || vars.纹理2原属性) + \"），将在你的下回合开始时恢复。\")"
      },
      {
        "on": "onTurnStart",
        "code": "if (vars.纹理2原属性 !== \"\") {\n  const restore = 原属性 || vars.纹理2原属性\n  setType(caster, restore === \"无属性\" ? [] : restore.split(\"/\"))\n  vars.纹理2原属性 = \"\"\n  removeStatus(caster, \"纹理 2\")\n  hint(\"纹理 2 结束：属性已恢复为 \" + restore + \"。\")\n}"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && !target.hasStatus(\"纹理 2\") && caster.currentReaction > 0) {\n  hint(\"即将受到攻击：如需消耗反应使用「纹理 2」（临时改为抵抗该属性的单属性），请主动施放。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wu-ni-zha-dan",
    "name": "污泥炸弹",
    "description": "2 环 70→110 毒特殊伤害（12m 受威胁）：首个命中目标及其周围 1.5m（3 环 3m、5 环 4m）范围；受伤目标体质豁免失败获得 2 层中毒（4 环 3 层、6 环 5 层且主目标豁免劣势/中毒 10 层）；4 环起直接命中的主目标豁免劣势。",
    "meta": {
      "ring": 2,
      "power": 70,
      "elemType": "毒",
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
        "code": "const p = [0, 0, 70, 80, 90, 100, 110][ring] || 70\nconst radius = ring >= 5 ? 4 : ring >= 3 ? 3 : 1.5\nconst stacks = ring >= 6 ? 5 : ring >= 4 ? 3 : 2\nhint(\"污泥炸弹范围：直线投掷，请把第一个命中的主目标放在目标列表第一位，其余为半径 \" + radius + \"m 内的溅射目标。\")\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const main = i === 0\n  const r = damage(t, p, { type: \"毒\", upcastBonus: false })\n  if (!r.hit) continue\n  const svOpts = {}\n  if (ring >= 4 && main) svOpts.dis = 1\n  if (!save(t, \"体质\", svOpts).ok) {\n    const n = ring >= 6 && main ? 10 : stacks\n    status(t, \"中毒\", n)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xiao-tou",
    "name": "小偷",
    "description": "1 环 65→130 恶物理钝击（触及）：造成伤害后选择物攻/物防/特攻/特防之一，若目标该项能力变化等级 >0 则偷取 20 层（3 环起 30 层，目标等量下降）；2 环可用攻击动作；4 环施法距离 3m；5 环可改偷招式、6 环可改偷状态（均提示处理）。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "2": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "偷取项",
        "label": "造成伤害后偷取：不偷取 / 物攻 / 物防 / 特攻 / 特防 / 招式 / 状态",
        "type": "string",
        "default": "不偷取"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 65, 85, 100, 115, 125, 130][ring] || 65\nconst steal = ring >= 3 ? 30 : 20\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"恶\", aspect: \"钝击\", upcastBonus: false })\n  if (!r.hit) continue\n  if ([\"物攻\", \"物防\", \"特攻\", \"特防\"].indexOf(偷取项) >= 0) {\n    const cur = levelOf(t, 偷取项)\n    if (cur > 0) {\n      const amt = Math.min(cur, steal)\n      levelMod(t, 偷取项, -amt)\n      levelMod(caster, 偷取项, amt)\n      hint(\"小偷：偷取 \" + t.name + \" 的「\" + 偷取项 + \"」能力变化等级 \" + amt + \" 层（目标 -\" + amt + \"，你 +\" + amt + \"）。\")\n    } else {\n      hint(\"小偷：\" + t.name + \" 的「\" + 偷取项 + \"」能力变化等级不大于 0，无法偷取。\")\n    }\n  } else if (偷取项 === \"招式\") {\n    if (ring < 5) {\n      hint(\"偷取招式需 5 环起。\")\n    } else {\n      hint(\"小偷 5 环偷取招式：每短休一次。若目标拥有道具或武器给予的招式（需有对应环位，且施法时间仅 1 动作或 1 附赠动作），攻击后你可在本回合用 1 附赠动作与对应 PP 施放相同招式；环位不能超过本次小偷环位的一半（向下取整），且不能是专有动作或传奇动作。请手动选择与记录。\")\n    }\n  } else if (偷取项 === \"状态\") {\n    if (ring < 6) {\n      hint(\"偷取状态需 6 环起。\")\n    } else {\n      hint(\"小偷 6 环偷取状态：每短休一次。指定目标身上的一个状态（一般为正面状态），攻击后你获得 1 回合（或 1 层）该状态（无需原有效应维持）；种族/职业动作给予的状态多可偷取，部分状态不可偷取由 DM 判定。\")\n    }\n  }\n}\nif (ring >= 2) hint(\"小偷 2 环起可用攻击动作施放；4 环起施法距离改为 3m。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xie-sheng",
    "name": "写生",
    "description": "1 环（人工裁定边界）：临摹最近施放的招式并覆盖；复制行为的实际改表/次数限制由 DM 与玩家在招式库手工处理，本条只提供提示与计时提醒。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "无属性",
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
        "code": "hint(\"写生：请在招式库手动复制目标招式（须为自你上一回合开始以来见过、在 30m 内施放且环位不高于你最大环位的招式；种族/职业/专有动作无法复制）。\")\nhint(\"复制后的招式：PP 消耗 -30（至少 0）、伤害修正 -2、目标对其豁免具有优势、其施加状态的回合数/层数折半（能力变化等级按 5 的倍数取整）；使用一次后恢复为「写生」。\")\nhint(\"手册施法资源栏写「1 附赠动作」而正文写「1 个动作」，动作消耗请以桌面约定为准。\")\nremind(\"写生：复制招式状态\", \"复制的招式使用一次后恢复为「写生」；若对写生临时升环，每升一环复制招式可多使用一次。\", { turns: 10, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xin-zhi-yan",
    "name": "心之眼",
    "description": "1 环附赠动作（每短休 1 次，4 环 2 次）：本回合下一次攻击无视命中减值（nextAttackMod 注入 1 次）；4 环本回合内所有攻击无视命中减值（注入 10 次并提示本回合后清空）。",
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
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "if (ring >= 4) {\n  nextAttackMod(caster, { ignoreMissPenalty: true, ignoreDis: true, uses: 10 })\n  hint(\"心之眼（4 环）：本回合内所有攻击无视命中减值（已注入 10 次；本回合结束时请手动清空剩余次数）；每短休可使用 2 次。\")\n} else {\n  nextAttackMod(caster, { ignoreMissPenalty: true, uses: 1 })\n  hint(\"心之眼：本回合内下一次攻击无视命中减值（已注入 1 次）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xu-zhang-sheng-shi",
    "name": "虚张声势",
    "description": "1 环 6m 单体（每短休 1 次，2 环 2 次、4 环 3 次）：智力豁免失败获得 1 回合混乱与物攻 +35（3 环 2 回合 / +45，5 环 3 回合 / +45）；6 环对敌方豁免劣势，对友方失败改为 15 层困惑；友方可主动选择失败。",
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
        "key": "友方主动失败",
        "label": "目标为友方时：令其主动放弃本次豁免（视为失败）",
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
        "code": "const turns = ring >= 5 ? 3 : ring >= 3 ? 2 : 1\nconst atk = ring >= 3 ? 45 : 35\nfor (const t of targets) {\n  const ally = t.code !== caster.code && isAlly(caster, t)\n  let failed = false\n  if (ally && 友方主动失败) {\n    failed = true\n  } else {\n    const svOpts = {}\n    if (ring >= 6 && !ally) svOpts.dis = 1\n    failed = !save(t, \"智力\", svOpts).ok\n  }\n  if (failed) {\n    levelMod(t, \"物攻\", atk)\n    if (ring >= 6 && ally) status(t, \"困惑\", 15)\n    else status(t, \"混乱\", turns)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yin-su-quan",
    "name": "音速拳",
    "description": "1 环 80→140 格斗物理钝击：基础 2m 锥状（3 环 3m、5 环 4m）；2 环起可收束为前方 1m 宽 4m 直线（4 环起 8m）；6 环受击目标 1 回合不能使用反应，且面前 1m 宽 4m 范围内目标伤害修正 +0.5。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "收束拳锋",
        "label": "2 环起：收束拳锋，改为前方 1m 宽 4m 远（4 环起 8m）直线",
        "type": "bool",
        "default": false
      },
      {
        "key": "近前方4m",
        "label": "6 环：目标位于你面前 1m 宽 4m 远范围内（伤害修正 +0.5）",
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
      "range": 2,
      "angle": 90,
      "side": "enemy"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst coneR = ring >= 5 ? 4 : ring >= 3 ? 3 : 2\nif (收束拳锋 && ring < 2) hint(\"收束拳锋需 2 环起（2–3 环 1m×4m，4 环起 1m×8m）。\")\nif (ring >= 2) hint(\"音速拳范围：\" + (收束拳锋 ? \"前方 1m 宽 \" + (ring >= 4 ? (ring >= 6 ? \"4m（6 环 +0.5 修正区）\" : \"8m\") : \"4m\") + \" 直线\" : \"前方 \" + coneR + \"m 锥状\") + \"（请选中范围内所有目标）。\")\nconst nearMod = ring >= 6 && 近前方4m ? 0.5 : 0\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"格斗\", aspect: \"钝击\", modifier: nearMod, upcastBonus: false })\n  if (ring >= 6 && r.damage > 0) hint(t.name + \" 受到伤害后 1 回合内不能使用反应（请手动标记）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yu-zhi-wei-lai",
    "name": "预知未来",
    "description": "2 环（6m，专注至多 5 回合，每环位 15 PP）：对指定点保持专注，至少 1 回合后可用 1 动作与 15 PP/环 主动结束专注，对周围 2m 造成 135/190/215 超能力特殊伤害；每多保持 1 回合修正 +1（至多 +3）；3m 内敌方与你进行对抗检定，未发现则视为隐形攻击（优势、大失败也命中）；4 环起不伤友方；6 环 12m、专注豁免优势、可附赠动作改点、对抗检定优势。",
    "meta": {
      "ring": 2,
      "power": 135,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "6": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "引爆",
        "label": "主动结束专注并引爆指定点（需已保持 ≥1 回合）",
        "type": "bool",
        "default": false
      },
      {
        "key": "已专注回合",
        "label": "引爆时已保持的专注回合数（1–5）",
        "type": "number",
        "default": 1
      },
      {
        "key": "未被发现",
        "label": "没有敌人知道爆炸点位置（视为隐形攻击：优势且大失败仍命中）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "预知环位",
        "label": "施放预知未来的环位",
        "scope": "caster",
        "initial": 2,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 135, 135, 190, 190, 215][ring] || 135\nif (!引爆) {\n  concentrate(caster)\n  vars.预知环位 = ring\n  hint(\"预知未来：施法距离 6m（6 环 12m）；消耗 1 动作与每环位 15 PP，对 6m 内指定点保持专注至多 5 回合；至少保持 1 回合（到自身下回合开始）后，可用 1 动作与每环位 15 PP 主动结束专注，使该点周围 2m 所有目标受到 \" + p + \" 威力超能力特殊伤害（请勾选「引爆」再次施放结算，或待到期后在「后续效果」面板直接点击应用）。未引爆时被中断或超时则无效果。\")\n  if (targets[0]) {\n    delay(1, \"预知未来引爆\", { unit: \"round\", args: [targets[0], p, ring], confirm: true, label: \"预知未来：引爆\", description: \"至少保持 1 回合后可点击「应用」引爆（\" + p + \" 威力超能力特殊）；若需多回合增伤/隐形攻击/AoE 多目标请勾选「引爆」重新施放。\" })\n  } else {\n    remind(\"预知未来（专注至多 5 回合）\", \"至少保持 1 回合后可用 1 动作引爆指定点周围 2m（\" + p + \" 威力超能力特殊）；每多保持 1 回合伤害修正 +1（最多 +3）。\", { turns: 5, unit: \"round\" })\n  }\n} else {\n  const held = Math.max(1, Math.min(5, Number(已专注回合) || 1))\n  const mod = Math.min(3, Math.max(0, held - 1))\n  endConcentrate(caster)\n  for (const t of targets) {\n    if (ring >= 4 && (t.code === caster.code || isAlly(caster, t))) continue\n    const opts = { type: \"超能力\", upcastBonus: false, modifier: mod }\n    if (未被发现) {\n      opts.adv = 1\n      opts.noFumble = true\n    }\n    damage(t, p, opts)\n  }\n  hint(\"预知未来爆炸：指定点周围 2m，已专注 \" + held + \" 回合（伤害修正 +\" + mod + \"）；\" + (未被发现 ? \"未被敌人发现，视为隐形攻击（优势且大失败也命中）。\" : \"若未被敌人发现，请勾选「未被发现」以获得隐形攻击优势与大失败仍命中。\") + \" 3m 内敌方与你进行智力/感知/魅力对抗检定，失败则无法发现爆炸点（6 环你在该对抗中获得优势）；6 环可用附赠动作更改爆炸点（当回合不能用动作引爆）。\")\n}"
      }
    ],
    "functions": [
      {
        "name": "预知未来引爆",
        "params": ["t", "p", "r0"],
        "code": "if (!t) return\nif (r0 >= 4 && (t.code === caster.code || isAlly(caster, t))) return\nendConcentrate(caster)\ndamage(t, p, { type: \"超能力\", upcastBonus: false })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yuan-shi-zhi-li",
    "name": "原始之力",
    "description": "1 环起 6m 岩石特殊（70→140）：造成伤害后作 DC 99 施法属性技术检定，成功获得四维 +35 与 1 分钟移动力 +2（每长休 1 次）；2 环可对 1.5m 范围（修正 -2，6 环 3m）；3 / 5 环体质豁免失败 2 / 3 层干燥；4 环范围不含友方、触及内单体豁免劣势且检定优势；6 环失败后检定 DC 累计 -20。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "岩石",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "范围攻击",
        "label": "2 环起：对目标点 1.5m（6 环 3m）范围攻击（伤害修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "触及内单体",
        "label": "4 环：单体攻击触及内目标（其体质豁免劣势、检定优势）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "原始之力DC",
        "label": "原始之力技术检定当前 DC",
        "scope": "caster",
        "initial": 99,
        "lifetime": "encounter"
      },
      {
        "key": "原始之力已获得",
        "label": "本长休是否已获得过增益",
        "scope": "caster",
        "initial": false,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "原始之力增益",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst area = ring >= 2 && 范围攻击\nfor (const t of targets) {\n  if (area && ring >= 4 && t.code !== caster.code && isAlly(caster, t)) continue\n  const opts = { type: \"岩石\", upcastBonus: false }\n  if (area) opts.modifier = -2\n  const r = damage(t, p, opts)\n  if (r.damage > 0 && ring >= 3) {\n    const svOpts = {}\n    if (ring >= 4 && !area && 触及内单体) svOpts.dis = 1\n    if (!save(t, \"体质\", svOpts).ok) status(t, \"干燥\", ring >= 5 ? 3 : 2)\n  }\n}\nconst dc = ring >= 6 ? Math.max(1, Number(vars.原始之力DC) || 99) : 99\nconst techOpts = { dc: dc }\nif (ring >= 4 && !area && 触及内单体) techOpts.adv = 1\nconst tech = check(caster, castStat, techOpts)\nif (tech.ok) {\n  if (!vars.原始之力已获得) {\n    vars.原始之力已获得 = true\n    levelMod(caster, \"物攻\", 35)\n    levelMod(caster, \"物防\", 35)\n    levelMod(caster, \"特攻\", 35)\n    levelMod(caster, \"特防\", 35)\n    status(caster, \"原始之力增益\", 10)\n    hint(\"原始之力：技术检定成功（DC \" + dc + \"），获得物攻/物防/特攻/特防 +35 与 1 分钟移动力 +2（每长休仅一次）。\")\n  }\n  if (ring >= 6) vars.原始之力DC = 99\n} else if (ring >= 6) {\n  vars.原始之力DC = Math.max(1, dc - 20)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zai-lai-yi-ci",
    "name": "再来一次",
    "description": "2 环 6m 内目标魅力豁免（每升一环 DC +1）失败后，其接下来 1 回合只能使用你指定的招式或法术（restrictMoves 近似）。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "指定招式",
        "label": "目标上一回合使用过的招式或法术名",
        "type": "string",
        "default": ""
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const dc = moveDC() + Math.max(0, ring - 2)\nif (!指定招式) hint(\"再来一次：请在参数中填写目标上一回合用过的招式/法术名，再对其施放。\")\nfor (const t of targets) {\n  if (!save(t, \"魅力\", { dc }).ok) {\n    if (指定招式) restrictMoves(t, { allow: [指定招式], reason: \"再来一次\", turns: 1 })\n    hint(t.name + \" 魅力豁免失败（DC \" + dc + \"）：接下来 1 回合只能使用「\" + (指定招式 || \"指定招式\") + \"」，其他招式/法术均不可用。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhang-yu-tong-pao",
    "name": "章鱼桶炮",
    "description": "1 环 70→130 水特殊钝击（12m，1 攻击动作）：命中后体质豁免失败获得 3 回合命中 -2（3 环 5 回合）；5 环先进行敏捷豁免（已有本招式命中下降者该豁免劣势）失败目盲 3 回合；墨汁沾身期间无法获益常规隐形；水中使用会生成 1m³ 墨水区域（其中目标受击视为 +1 回避）。",
    "meta": {
      "ring": 1,
      "power": 70,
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
        "name": "章鱼桶炮·墨汁",
        "accumulate": false,
        "stack": 3,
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
        "code": "const p = [0, 70, 70, 110, 110, 130, 130][ring] || 70\nhint(\"章鱼桶炮：12m 单体（受威胁）；墨汁沾身期间目标命中 -2 且无法受益于常规隐形；若在水中使用，还会以你为中心制造 1m×1m×1m 墨水区域（区域内目标受击视为 +1 回避，请手动放置区域）。\")\nfor (const t of targets) {\n  if (ring >= 5) {\n    const dexOpts = t.hasStatus(\"章鱼桶炮·墨汁\") ? { dis: 1 } : {}\n    if (!save(t, \"敏捷\", dexOpts).ok) status(t, \"目盲\", 3)\n  }\n  const r = damage(t, p, { type: \"水\", aspect: \"钝击\", upcastBonus: false })\n  if (r.hit && !save(t, \"体质\").ok) status(t, \"章鱼桶炮·墨汁\", ring >= 3 ? 5 : 3)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhen-ji",
    "name": "震级",
    "description": "2 环（自身 12m 地面除你外所有敌人）：掷 d6，对 70 威力地面物理钝击伤害获得修正 +（d6 - 4）；不受受威胁影响；青草场地目标修正 -2；地下目标（挖洞）修正 +2。",
    "meta": {
      "ring": 2,
      "power": 70,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "目标在地下",
        "label": "目标处于地下（如正在使用挖洞）：伤害修正 +2",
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
        "code": "const roll = randInt(1, 6)\nconst baseMod = roll - 4\nconst grass = Number(env.get(\"青草场地\")) > 0 || Number(env.get(\"草地\")) > 0\nhint(\"震级：攻击 12m 范围内地面上除你之外的所有敌方目标（请选中目标）；d6 掷出 \" + roll + \"，基础伤害修正 \" + (baseMod >= 0 ? \"+\" : \"\") + baseMod + (grass ? \"；青草场地修正再 -2\" : \"\") + (目标在地下 ? \"；目标在地下修正再 +2\" : \"\") + \"；本招式不受受威胁状态影响（已忽略命中减值）。\")\nfor (const t of targets) {\n  let mod = baseMod\n  if (grass) mod -= 2\n  if (目标在地下) mod += 2\n  damage(t, 70, { type: \"地面\", aspect: \"钝击\", modifier: mod, ignoreMissPenalty: true, upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-yu-ling-sheng",
    "name": "治愈铃声",
    "description": "1 环自身 6m 内友方（含自己）：对每个目标驱散一种普通负面累积型状态 10 层（须在次级复原术驱散范围内）；2 环可改为将某项低于基准的能力变化等级向基准恢复 15 层（4 环 25 层）；3 环可将负面持续状态转为对应 10 层累积状态；5 环范围扩至高等复原；6 环可同时驱散状态与恢复能力等级。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "模式",
        "label": "模式：驱散状态 / 恢复能力 / 持续转累积",
        "type": "string",
        "default": "驱散状态"
      },
      {
        "key": "状态名",
        "label": "驱散状态时：要驱散的负面累积型状态名",
        "type": "string",
        "default": ""
      },
      {
        "key": "能力",
        "label": "恢复能力时：目标能力名（物攻/物防/特攻/特防/速度等）",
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
        "code": "hint(\"治愈铃声：作用范围为 6m 内听得见你的友方目标（含自己），请选中范围内友方。\")\nif (ring >= 5) hint(\"5 环起：可驱散的状态范围扩大到高等复原术范围（由 DM 判定）。\")\nfor (const t of targets) {\n  if (模式 === \"恢复能力\") {\n    if (ring < 2) {\n      hint(\"恢复能力等级需 2 环起。\")\n      continue\n    }\n    const steps = ring >= 4 ? 25 : 15\n    const cur = levelOf(t, 能力)\n    const base = levelBaseOf(t, 能力)\n    if (cur < base) {\n      const step = Math.min(steps, base - cur)\n      levelMod(t, 能力, step)\n      hint(t.name + \" 的「\" + 能力 + \"」能力变化等级向基准值 \" + base + \" 恢复 \" + step + \" 层。\")\n    } else {\n      hint(t.name + \" 的「\" + 能力 + \"」能力变化等级不低于基准值，无需恢复。\")\n    }\n  } else if (模式 === \"持续转累积\") {\n    if (ring < 3) {\n      hint(\"持续状态转累积状态需 3 环起。\")\n      continue\n    }\n    hint(\"3 环：请手动移除 \" + t.name + \" 身上一项负面持续型状态，并施加对应的 10 层累积型状态（视为驱散 10 层）。\")\n  } else {\n    if (!状态名) {\n      hint(\"请在参数「状态名」中填写要驱散的普通负面累积型状态名（须在次级复原术驱散范围内）。\")\n      continue\n    }\n    removeStatus(t, 状态名, 10)\n    hint(\"已对 \" + t.name + \" 驱散「\" + 状态名 + \"」最多 10 层（若该状态不在次级复原范围或层数不足，请手动核对）。\")\n  }\n}\nif (ring >= 6) hint(\"6 环：可同时驱散负面状态并恢复能力等级（请分别操作或重复施放）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhong-yan-zhi-ge",
    "name": "终焉之歌",
    "description": "2 环（自身）：获得「终焉之歌」状态 4 回合；此后每个你的回合开始时（不含施放回合，含结束回合）对自身周围 6m 内所有单位（含自己与队友）造成 80 威力黯蚀特殊伤害（不耗 PP）；4 环 110 威力且不影响友方；6 环 130 威力，每个敌方每受一次伤害下次伤害修正 +1（最多 +2），叠至 +2 后下次攻击无视命中减值且原始掷骰至少 15（手动追踪）。",
    "meta": {
      "ring": 2,
      "power": 80,
      "elemType": "黯蚀",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [],
    "vars": [
      {
        "key": "终焉环位",
        "label": "施放终焉之歌的环位",
        "scope": "caster",
        "initial": 2,
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "终焉之歌",
        "accumulate": false,
        "stack": 4,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      }
    ],
    "aim": {
      "shape": "circle",
      "range": 6,
      "side": "any",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "vars.终焉环位 = ring\nstatus(caster, \"终焉之歌\", 4)\nhint(\"终焉之歌：获得 4 回合状态；施放回合不结算，此后每个你的回合开始时（含状态结束的那回合）对自身周围 6m 内所有单位（含自己与队友，4 环起不影响友方）造成 \" + (ring >= 6 ? 130 : ring >= 4 ? 110 : 80) + \" 威力黯蚀特殊伤害。期间保持咏唱（相当于持续拥有 V 成分），无法使用其他含 V 成分的法术及用嘴的攻击；可在自己回合无消耗停止咏唱并移除状态。\")"
      },
      {
        "on": "onTurnStart",
        "code": "if (caster.hasStatus(\"终焉之歌\")) {\n  const r0 = Number(vars.终焉环位) || baseRing\n  const p = r0 >= 6 ? 130 : r0 >= 4 ? 110 : 80\n  for (const c of allCreatures()) {\n    if (c.code === caster.code) {\n      damage(c, p, { type: \"黯蚀\", upcastBonus: false })\n    } else if (distance(c, caster) <= 6 && (r0 < 4 || !isAlly(caster, c))) {\n      damage(c, p, { type: \"黯蚀\", upcastBonus: false })\n    }\n  }\n  if (r0 >= 6) hint(\"终焉之歌 6 环：每个敌方单位每受一次本招式伤害，其下次受到的终焉之歌伤害修正 +1（最多 +2）；叠至 +2 时下次攻击命中减值无效且原始掷骰至少 15；状态结束或重新施加时清空叠加（请手动追踪）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhu-wang",
    "name": "蛛网",
    "description": "1 环（仪式 1 分钟，6m 内一点）：生成 1m×1m×1m 蛛网区域（持续 8 小时）；区域内及首次进入者敏捷豁免失败获得「蛛网缠身」（无法移动），可用 1 动作力量豁免挣脱；蛛网可被点燃，对区域内物体造成 50 威力火属性特殊状态伤害后消失；升环每翻一倍多指定一个区域。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "火",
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
        "name": "蛛网缠身",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 0,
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
        "code": "const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nzone.create({ name: \"蛛网\", radius: 0.5, center: centerPt })\nhint(\"蛛网：在 6m 内指定一点生成 1m×1m×1m 蛛网区域（持续 8 小时；仪式可 1 分钟施放；升环每翻一倍可多指定一个 1m³ 区域）。区域内的生物与一回合内首次进入者敏捷豁免，失败获得「蛛网缠身」（无法移动），直到蛛网消失或挣脱；受困者可用 1 个动作进行力量豁免，成功则解除。蛛网可被点燃：点燃后对所有仍在区域内的物体造成 50 威力火属性特殊状态伤害，然后立即消失。请手动结算。\")\nfor (const t of targets) {\n  if (!save(t, \"敏捷\").ok) status(t, \"蛛网缠身\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zi-wo-an-shi",
    "name": "自我暗示",
    "description": "2 环 12m 单体（每短休 1 次，3–6 环 2/3/4/5 次）：选择一种效应——将自身某项能力变化等级变为与目标相同；若目标上回合起进行过带优势的攻击/技术检定/豁免，则使自己 2 回合内下一次相应检定获得同等级优势；剧情可使一项技术检定优势 1 分钟。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 60,
      "maxCharge": 1,
      "maxChargeByRing": {
        "3": 2,
        "4": 3,
        "5": 4,
        "6": 5
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "效果",
        "label": "效果：复制能力等级 / 攻击优势 / 技术检定优势 / 豁免优势",
        "type": "string",
        "default": "复制能力等级"
      },
      {
        "key": "能力",
        "label": "复制能力等级时：物攻 / 物防 / 特攻 / 特防",
        "type": "string",
        "default": "物攻"
      },
      {
        "key": "优势层数",
        "label": "优势效果时：与目标同等级别的优势层数",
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
        "code": "const adv = Math.max(1, Number(优势层数) || 1)\nhint(\"自我暗示：12m 内指定一个生物；每短休可用次数随环位提升（2–6 环：1/2/3/4/5 次）；剧情上可在技术检定前使用使一项技术检定获优势 1 分钟（欺瞒额外 +1 优势，但他人的欺瞒对你同样 +1 优势）。\")\nfor (const t of targets) {\n  if (效果 === \"复制能力等级\") {\n    const delta = levelOf(t, 能力) - levelOf(caster, 能力)\n    if (delta !== 0) levelMod(caster, 能力, delta)\n    hint(\"自我暗示：你的「\" + 能力 + \"」能力变化等级已变为与 \" + t.name + \" 相同（\" + levelOf(caster, 能力) + \"）。\")\n  } else if (效果 === \"攻击优势\") {\n    nextAttackMod(caster, { adv: adv, uses: 1 })\n    hint(\"自我暗示：获得 \" + adv + \" 层攻击优势，应用于 2 回合内的下一次攻击（请确认目标自其上一回合起进行过带优势的攻击）。\")\n  } else if (效果 === \"技术检定优势\") {\n    hint(\"自我暗示：获得 \" + adv + \" 层技术检定优势，应用于 2 回合内的下一次技术检定（请确认目标自其上一回合起进行过带优势的技术检定；本工具未自动应用检定优势）。\")\n  } else {\n    hint(\"自我暗示：获得 \" + adv + \" 层豁免优势，应用于 2 回合内的下一次豁免检定（请确认目标自其上一回合起进行过带优势的豁免检定；本工具未自动应用豁免优势）。\")\n  }\n}"
      }
    ]
  }
]
