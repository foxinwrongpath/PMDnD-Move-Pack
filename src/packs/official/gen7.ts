/**
 * PMDnD 官方招式包 · 第七世代（57 式）
 * 由 v2.0.0 batch-00~45 及原分类文件按《招式手册》章节归档整理。
 */
import type { MoveProgram } from '../../ir'

export const GEN7_MOVES: MoveProgram[] = [
  {
    "schema": 2,
    "id": "official.an-ying-tou-dao",
    "name": "暗影偷盗",
    "description": "2 环 85→130 幽灵物理钝击（触及，4 环 3m、6 环 5m）：魅力豁免失败可从目标偷取任意 >0 的能力变化等级（5 的倍数，总量上限 20/30/40 层，目标减少等量、自己设为对应量）；4 环起触及外目标修正 -1；6 环可改为造成伤害前先偷取，可消耗附赠动作与移动力瞬移至目标身旁（不招致借机、不受触及外惩罚），且不受受威胁影响。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "幽灵",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "偷取能力",
        "label": "偷取的能力变化等级种类：不偷取 / 物攻 / 物防 / 特攻 / 特防 / 速度",
        "type": "string",
        "default": "不偷取"
      },
      {
        "key": "偷取层数",
        "label": "偷取层数（5 的倍数；总上限 2 环 20 / 3 环 30 / 5 环 40）",
        "type": "number",
        "default": 5
      },
      {
        "key": "目标在触及外",
        "label": "4 环起：目标在触及范围外（伤害修正 -1）",
        "type": "bool",
        "default": false
      },
      {
        "key": "先偷后打",
        "label": "6 环：先进行魅力豁免尝试偷取，再造成伤害",
        "type": "bool",
        "default": false
      },
      {
        "key": "瞬移",
        "label": "6 环：对触及外目标同时消耗 1 附赠动作与等量移动力瞬移至其身旁再攻击（不招致借机、无触及外修正）",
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
        "code": "const p = [0, 0, 85, 100, 115, 125, 130][ring] || 85\nconst cap = ring >= 5 ? 40 : ring >= 3 ? 30 : 20\nconst tele = ring >= 6 && 瞬移\nconst mod = ring >= 4 && 目标在触及外 && !tele ? -1 : 0\nif (tele) {\n  resource(caster, \"bonusAction\", -1)\n  hint(\"暗影偷盗 6 环：消耗 1 附赠动作与等量移动力从阴影中瞬移至目标身旁空位（不招致借机攻击、视为传送），本次攻击不受触及外伤害修正。\")\n}\nhint(\"暗影偷盗：伤害修正 \" + mod + \"；魅力豁免失败可偷取目标 >0 的「\" + 偷取能力 + \"」能力变化等级至多 \" + cap + \" 层（须为 5 的倍数），自身设为对应量而非叠加；需偷取多种能力时请分次施放或手动处理。\")\nfor (const t of targets) {\n  const first = ring >= 6 && 先偷后打\n  let canSteal = false\n  if (first) canSteal = !save(t, \"魅力\").ok\n  const r = damage(t, p, { type: \"幽灵\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (!first && r.hit) canSteal = !save(t, \"魅力\").ok\n  if (canSteal && 偷取能力 !== \"不偷取\") {\n    const amt = Math.min(cap, Math.max(0, Math.floor((Number(偷取层数) || 0) / 5) * 5))\n    const cur = levelOf(t, 偷取能力)\n    const take = Math.min(amt, Math.floor(Math.max(0, cur) / 5) * 5)\n    if (take > 0) {\n      levelMod(t, 偷取能力, -take)\n      const mine = levelOf(caster, 偷取能力)\n      levelMod(caster, 偷取能力, take - mine)\n      hint(\"暗影偷盗：从 \" + t.name + \" 偷取「\" + 偷取能力 + \"」\" + take + \" 层（目标 -\" + take + \"，你设为 +\" + take + \"）。\")\n    } else {\n      hint(\"暗影偷盗：\" + t.name + \" 没有可偷取的正向「\" + 偷取能力 + \"」能力变化等级。\")\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.an-ying-zhi-gu",
    "name": "暗影之骨",
    "description": "1 环 85→175 幽灵物理钝击（触及）：敏捷豁免失败物防 -20（3 环起 -30）；2 环起造成有效伤害的 25% 治疗自身（5 环 50%）；4 环起可用攻击动作；6 环未通过感知豁免再获 5 层恍惚，对恍惚 ≥10 层目标治疗改为 100% 且目标对本招式所有豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "幽灵",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const heavy = ring >= 6 && t.status(\"恍惚\") >= 10\n  const svOpts = {}\n  if (heavy) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  const r = damage(t, p, { type: \"幽灵\", aspect: \"钝击\", upcastBonus: false })\n  if (!r.hit) continue\n  if (!sv.ok) levelMod(t, \"物防\", ring >= 3 ? -30 : -20)\n  if (ring >= 2 && r.damage > 0) {\n    let ratio = ring >= 5 ? 0.5 : 0.25\n    if (heavy) ratio = 1\n    heal(caster, Math.floor(r.damage * ratio))\n  }\n  if (ring >= 6 && !save(t, \"感知\").ok) status(t, \"恍惚\", 5)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.an-ying-zhi-guang",
    "name": "暗影之光",
    "description": "2 环 90→140 幽灵特殊伤害（12m）：目标攻击前反应延后至攻击后；3 环可选光耀属性；4 环可附赠动作 + 每环 15 PP 跃至高空发出月光，12m 友方（含自己）获 3 层祝福后可从高空射击并落回；5 环可停留高空至下下回合开始；6 环月光下敵方感知豁免失败获 5 层诅咒与恍惚、3 回合内下一个攻击掷骰优势、失去且无法获得隐形 3 回合。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "幽灵",
      "psType": "特殊",
      "costPP": 60,
      "actionCostByRing": {
        "4": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "光耀属性",
        "label": "3 环起：改为造成光耀属性伤害",
        "type": "bool",
        "default": false
      },
      {
        "key": "月光祝福",
        "label": "4 环起：额外消耗 1 附赠动作与每环 15 PP 跃至高空发出月光，12m 友方获 3 层祝福",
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
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nconst type = 光耀属性 && ring >= 3 ? \"光耀\" : \"幽灵\"\nif (ring >= 4 && 月光祝福) {\n  resource(caster, \"bonusAction\", -1)\n  resource(caster, \"pp\", -(ring * 15))\n  for (const c of allCreatures()) {\n    if ((c.code === caster.code || isAlly(caster, c)) && distance(c, caster) <= 12) status(c, \"祝福\", 3)\n  }\n  hint(\"暗影之光 4 环：消耗 1 附赠动作与 \" + (ring * 15) + \" PP 跃至 3m 高空（移动力允许可更高）发出月光，12m 内友方（含自己）获得 3 层祝福（已施加）；随后可高空发射光束并落回地面。\" + (ring >= 5 ? \"5 环起可停留高空至下下回合开始，并可在自己回合无消耗落回。\" : \"\"))\n  if (ring >= 6) {\n    for (const c of allCreatures()) {\n      if (isEnemy(caster, c) && distance(c, caster) <= 12) {\n        if (!save(c, \"感知\").ok) {\n          status(c, \"诅咒\", 5)\n          status(c, \"恍惚\", 5)\n          removeStatus(c, \"隐形\")\n          hint(c.name + \" 被月光照耀且感知豁免失败：获得 5 层诅咒与 5 层恍惚，3 回合内受到的下一个攻击掷骰具有优势，失去并无法获得隐形 3 回合（请手动标记）。\")\n        }\n      }\n    }\n  }\n}\nfor (const t of targets) {\n  damage(t, p, { type: type, upcastBonus: false, noPreAttackReactions: true })\n}\nhint(\"暗影之光：12m 单体，属性 \" + type + \"；目标攻击前反应延后至攻击后生效。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bo-wu-chang-di",
    "name": "薄雾场地",
    "description": "2 环（自身）：以自身为中心 30m 展开 5 层薄雾场地（5 环 10 层），持续 1 分钟；迷宫内房间影响整间，走廊沿走廊扩散且不进入房间。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "妖精",
      "psType": "特殊",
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
        "code": "const layers = ring >= 5 ? 10 : 5\nenv.set(\"薄雾场地\", layers)\nlog(\"薄雾场地：以你为中心 30m 内展开 \" + layers + \" 层薄雾场地，持续 1 分钟\")\nhint(\"薄雾场地：在不可思议迷宫内，若你在房间则影响整个房间；若在走廊则沿走廊扩散计算距离且不进入房间。\")\nremind(\"薄雾场地（1 分钟）\", layers + \" 层薄雾场地持续 1 分钟（10 回合），到期请手动移除。\", { turns: 10, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-chui",
    "name": "冰锤",
    "description": "1 环 115→200 冰物理钝击（触及，6 环 3m）：使用后自身移动力 -2m 持续 5 回合（可叠加并刷新，4 环起 3 回合）；2 环起目标通过体质豁免则获得 3 层寒冷（6 环单体 5 层）；3 环可凝聚大锤攻击前方 3m×3m（6 环 4m×4m）所有目标（修正 -2）；5 环起未通过体质豁免者再降 3m 移动力 2 回合（6 环按每层寒冷 1m、至少 3m）。",
    "meta": {
      "ring": 1,
      "power": 115,
      "elemType": "冰",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "大锤形态",
        "label": "3 环起：凝聚大锤攻击前方 3m 宽 3m 远（6 环 4m×4m）所有目标，伤害修正 -2",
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
        "name": "冰锤·迟滞1",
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
        "name": "冰锤·迟滞2",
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
        "name": "冰锤·迟滞3",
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
        "name": "冰锤·目标迟滞",
        "accumulate": false,
        "stack": 2,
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
        "code": "const p = [0, 115, 130, 155, 175, 190, 200][ring] || 115\nconst big = ring >= 3 && 大锤形态\nconst mod = big ? -2 : 0\nhint(\"冰锤范围：\" + (big ? \"前方 \" + (ring >= 6 ? \"4m 宽 4m 远\" : \"3m 宽 3m 远\") + \" 所有目标（伤害修正 -2）\" : \"触及内单体\" + (ring >= 6 ? \"（6 环施法距离 3m）\" : \"\")) + \"。\")\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"冰\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2) {\n    const sv = save(t, \"体质\")\n    if (sv.ok) {\n      status(t, \"寒冷\", ring >= 6 && !big ? 5 : 3)\n    } else if (ring >= 5) {\n      if (ring >= 6) {\n        const layers = Math.max(3, t.status(\"寒冷\"))\n        hint(t.name + \" 体质豁免失败：移动力下降 \" + layers + \"m（按每层寒冷 1m、至少 3m），持续 2 回合（请手动施加/修改减速）。\")\n      } else {\n        status(t, \"冰锤·目标迟滞\", 2)\n      }\n    }\n  }\n}\nconst turns = ring >= 4 ? 3 : 5\nif (caster.hasStatus(\"冰锤·迟滞2\")) {\n  removeStatus(caster, \"冰锤·迟滞2\")\n  status(caster, \"冰锤·迟滞3\", turns)\n} else if (caster.hasStatus(\"冰锤·迟滞1\")) {\n  removeStatus(caster, \"冰锤·迟滞1\")\n  status(caster, \"冰锤·迟滞2\", turns)\n} else {\n  status(caster, \"冰锤·迟滞1\", turns)\n}\nhint(\"冰锤：自身移动力下降 2m，持续 \" + turns + \" 回合（可叠加并刷新，最多自动叠 3 层；超出请手动追加）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chong-yan",
    "name": "冲岩",
    "description": "1 环 80→140 岩石物理钝击（3m）：消耗移动力直线突进至目标触及内（不招致借机）；2 环起目标攻击前反应延后至攻击后；3 环起可用攻击动作；4 环起突进不消耗移动力；5 环可额外消耗移动力延长突进至多 +6m；6 环施放后获得 1 片护身岩石（最多 3 片，受击时可消耗 1 片选择回避 +5 / 豁免优势 / 攻击后移动 2m）。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "岩石",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "额外移动力",
        "label": "5 环起：额外消耗的移动力（最多 6m），等量延长突进范围",
        "type": "number",
        "default": 0
      }
    ],
    "vars": [
      {
        "key": "冲岩岩石数",
        "label": "6 环护身岩石数量（上限 3）",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      }
    ],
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nlet extra = 0\nif (ring >= 5) extra = Math.min(6, Math.max(0, Number(额外移动力) || 0))\nif (ring < 4) resource(caster, \"mov\", -(3 + extra))\nelse if (extra > 0) resource(caster, \"mov\", -extra)\nhint(\"冲岩：消耗移动力直线突进至 3m 内目标触及范围（4 环起不消耗移动力；5 环起可额外消耗最多 6m 移动力延长突进；本次突进不招致借机攻击；请手动移动）。\")\nfor (const t of targets) {\n  const opts = { type: \"岩石\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 2) opts.noPreAttackReactions = true\n  damage(t, p, opts)\n}\nif (ring >= 6) {\n  const cur = Math.min(3, Number(vars.冲岩岩石数) || 0)\n  if (cur < 3) vars.冲岩岩石数 = cur + 1\n  hint(\"冲岩 6 环：获得 1 片护身岩石（当前 \" + (Number(vars.冲岩岩石数) || 0) + \"/3，直到战斗结束）。持有岩石受到一次攻击掷骰时，可消耗 1 片获得其一：回避 +5；本次攻击掷骰的所有豁免检定具有优势；攻击完全结束后不消耗移动力移动至多 2m（不招致借机攻击）。请手动扣减并处理效果。\")\n}\nif (ring >= 3) hint(\"冲岩 3 环起可用攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.deng-li-zi-shan-dian-quan",
    "name": "等离子闪电拳",
    "description": "3 环 115→145 电物理钝击（6m 受威胁，目标点半径 3m 内除你之外）：敏捷豁免失败受伤（5 环起再获 5 层麻痹），成功修正 -2；不受受威胁影响；生成 3 回合「等离子场」（最多 1 片，新场覆盖旧场）：场内除你之外生物对麻痹/完全麻痹易伤 +1（6 环 +2）且麻痹不自然衰减（4 环起按麻痹层数失去移动力、≥10 层视为困难地形）；预备时自动获得同环位固有招式「等离子闪电拳：普通攻击」。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "电",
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
        "code": "const p = [0, 0, 0, 115, 125, 135, 145][ring] || 115\nhint(\"等离子闪电拳：6m（受威胁）内指定点半径 3m 内除你之外所有目标（请选中范围目标）；本招式攻击不受受威胁影响；预备本招式时自动获得同环位固有招式「等离子闪电拳：普通攻击」（解除预备时移除，请手动管理）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"电\", aspect: \"钝击\", modifier: sv.ok ? -2 : 0, ignoreMissPenalty: true, upcastBonus: false })\n  if (ring >= 5 && !sv.ok && r.hit) status(t, \"麻痹\", 5)\n}\nenv.set(\"等离子场\", 3)\nremind(\"等离子场（3 回合）\", \"等离子场持续 3 回合（以你的回合计时，最多同时 1 片）：除你之外生物对麻痹/完全麻痹易伤 +\" + (ring >= 6 ? 2 : 1) + \"（每次新获得麻痹多 +\" + (ring >= 6 ? 2 : 1) + \" 层，完全麻痹豁免 -\" + (ring >= 6 ? 2 : 1) + \" 劣势），麻痹不自然衰减\" + (ring >= 4 ? \"；回合开始按麻痹层数失去至多 0.5×层数移动力（可被疾走恢复），≥10 层视为困难地形\" : \"\") + \"。\", { turns: 3, unit: \"round\" })\nhint(\"等离子场：已在环境中记录 3 回合；场内易伤、麻痹不衰减、移动力削减与困难地形请手动结算。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.deng-li-zi-shan-dian-quan-pu-tong-gong-ji",
    "name": "等离子闪电拳：普通攻击",
    "description": "3 环 100→130 电物理钝击（触及，攻击动作，视为近战徒手/武器普通攻击）：目标处于等离子场内则受伤后获得 1 层麻痹（6 环 2 层）；4 环起攻击麻痹目标修正 +0.5、完全麻痹 +1；5 环起处于等离子场内时攻击范围扩至整个场且不受威胁。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "电",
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
        "code": "const p = [0, 0, 0, 100, 115, 125, 130][ring] || 100\nconst field = (Number(env.get(\"等离子场\")) || 0) > 0\nhint(\"等离子闪电拳：普通攻击：1 攻击动作，视为一次近战徒手或武器普通攻击；5 环起若你处于等离子场内，攻击范围扩大至整个等离子场且不受受威胁影响。本工具以环境中存在等离子场近似目标处于场内，请按实际位置核对。\")\nfor (const t of targets) {\n  const opts = { type: \"电\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 4) {\n    if (t.hasStatus(\"完全麻痹\")) opts.modifier = 1\n    else if (t.hasStatus(\"麻痹\")) opts.modifier = 0.5\n  }\n  const r = damage(t, p, opts)\n  if (r.hit && field) status(t, \"麻痹\", ring >= 6 ? 2 : 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.electric-terrain",
    "name": "电气场地",
    "description": "2 环起在自身周围 30m 展开 5 层「电气场地」（5 环 10 层），持续 1 分钟。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 60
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
        "code": "const layers = (ring >= 5 ? 10 : 5)\nenv.set(\"电气场地\", layers)\nlog(\"电气场地\" + \" 已设为 \" + layers + \" 层\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.diao-bao-2",
    "name": "碉堡",
    "description": "2 环反应（每短休 1 次，至下回合开始）：进入「碉堡」状态：回避 +20（underAttackMdf -20 近似）、物防与特防无法被降低；若攻击来自触及内，每个攻击掷骰后攻击者体质豁免失败获得 5 层中毒；与守住类共用每短休使用次数上限。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "毒",
      "psType": "特殊",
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
        "name": "碉堡",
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
        "code": "status(caster, \"碉堡\", 1)\nhint(\"碉堡：进入「碉堡」状态至你下回合开始：回避 +20（已用 underAttackMdf -20 近似）、物防与特防无法被降低（lockDefense）；若攻击来自你的触及范围内，每个攻击掷骰后攻击者体质豁免失败则获得 5 层中毒（已在本招式挂载时通过受击反应自动结算）。本招式与守住及等价招式共用每短休使用次数上限（请手动共享次数）。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && target.hasStatus(\"碉堡\") && attacker && attacker.code !== caster.code) {\n  if (distance(attacker, caster) <= 1.5) {\n    if (!save(attacker, \"体质\").ok) status(attacker, \"中毒\", 5)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-si",
    "name": "毒丝",
    "description": "2 环（每短休 2 次，12m）：目标敏捷豁免失败获得 5 层中毒，且接下来 1 分钟内移动力下降 2m。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "毒",
      "psType": "特殊",
      "costPP": 60,
      "maxCharge": 2,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "毒丝·减速",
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
        "code": "hint(\"毒丝：12m 单体；每短休 2 次。施法资源栏为 1 附赠动作、正文写 1 个动作，请 DM 确认资源消耗。\")\nfor (const t of targets) {\n  if (!save(t, \"敏捷\").ok) {\n    status(t, \"中毒\", 5)\n    status(t, \"毒丝·减速\", 10)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.duo-shu-xing-gong-ji",
    "name": "多属性攻击",
    "description": "1 环 100→175（触及）物理钝击：属性随储存碟变化；2 环起可选力量/敏捷施法属性并自由选择性相；3 环起可选智力/感知/魅力改为 12m 特攻光束特殊伤害（修正 -1）并可选无性相/穿刺/钝击/挥砍；4 环可任选物攻或特攻计算伤害；5 环可冲锋（消耗移动力，修正 -1，不受受威胁影响）；6 环可消耗附赠动作攻击触及范围 +1.5m 内所有目标（修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "伤害属性",
        "label": "伤害属性（一般或储存碟属性）",
        "type": "string",
        "default": "一般"
      },
      {
        "key": "施法属性",
        "label": "2 环起：力量/敏捷；3 环起还可选智力/感知/魅力",
        "type": "string",
        "default": "力量"
      },
      {
        "key": "性相",
        "label": "伤害性相：钝击 / 挥砍 / 穿刺 / 无性相",
        "type": "string",
        "default": "钝击"
      },
      {
        "key": "物攻特攻",
        "label": "4 环起：选择物攻或特攻计算伤害",
        "type": "string",
        "default": "物攻"
      },
      {
        "key": "冲锋形态",
        "label": "5 环起：消耗等量移动力直线冲向 6m 内目标并攻击（修正 -1，不受受威胁影响）",
        "type": "bool",
        "default": false
      },
      {
        "key": "群体攻击",
        "label": "6 环起：同时消耗 1 附赠动作，攻击触及范围 +1.5m 内所有目标（修正 -1）",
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
      "range": 1.5,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nconst mental = 施法属性 === \"智力\" || 施法属性 === \"感知\" || 施法属性 === \"魅力\"\nconst special = ring >= 3 && mental\nlet mod = 0\nif (special) mod -= 1\nif (ring >= 5 && 冲锋形态) mod -= 1\nif (ring >= 6 && 群体攻击) mod -= 1\nif (ring >= 6 && 群体攻击) resource(caster, \"bonusAction\", -1)\nconst stat = special ? \"特攻\" : (ring >= 4 && 物攻特攻 === \"特攻\" ? \"特攻\" : \"物攻\")\nconst opts = { type: 伤害属性, attack: stat, modifier: mod, upcastBonus: false }\nif (性相 && 性相 !== \"无性相\") opts.aspect = 性相\nif (ring >= 5 && 冲锋形态) opts.ignoreMissPenalty = true\nhint(\"多属性攻击：形态=\" + (special ? \"12m 特攻光束（特殊，修正 -1）\" : (ring >= 5 && 冲锋形态 ? \"冲锋物理攻击（物攻，修正 -1，不受受威胁影响）\" : \"近战物理攻击\")) + \"；属性 \" + 伤害属性 + \"，攻击属性 \" + stat + \"，性相 \" + (性相 || \"无性相\") + \"，伤害修正 \" + mod + \"。\" + (ring >= 6 && 群体攻击 ? \"6 环群体：攻击触及范围 +1.5m 内所有目标。\" : \"\"))\nfor (const t of targets) {\n  damage(t, p, opts)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.duo-jiao",
    "name": "跺脚",
    "description": "2 环 70（4 环 90）地面物理钝击（自身周围 3m，4 环 6m 全部目标）：自你上回合起骰出过大失败则修正 +2 且攻击优势，否则攻击劣势；4 环有大失败时受伤目标敏捷豁免失败倒地。",
    "meta": {
      "ring": 2,
      "power": 70,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "有大失败",
        "label": "自你上个回合开始至今，任意攻击掷骰/豁免/检定中骰出过大失败",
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
        "code": "const p = ring >= 4 ? 90 : 70\nconst had = 有大失败\nconst rad = ring >= 4 && had ? 6 : 3\nhint(\"跺脚：自身周围 \" + rad + \"m 范围内所有目标（请选中范围内目标）；\" + (had ? \"有大失败 → 伤害修正 +2 且攻击具有优势\" : \"无大失败 → 攻击具有劣势\") + \"。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const opts = { type: \"地面\", aspect: \"钝击\", modifier: had ? 2 : 0, upcastBonus: false }\n  if (had) opts.adv = 1\n  else opts.dis = 1\n  const r = damage(t, p, opts)\n  if (ring >= 4 && had && r.damage > 0 && !save(t, \"敏捷\").ok) status(t, \"倒地\", 1)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.feng-ying",
    "name": "缝影",
    "description": "1 环 50→110 幽灵物理穿刺（12m 受威胁，3 环 18m）：敏捷豁免失败束缚 2 回合（4 环 3 回合，可用力量豁免/协助挣脱）；2 环起可用附赠动作拉弓专注，改为前方 1m 宽 3m 远穿透箭（不束缚，修正 -1，可延长射程）；3 环穿透箭首个目标也判束缚；5 环射程延长至 12m 时修正 +1（净 0）且目标豁免劣势；6 环可用攻击动作，穿透箭所有目标均判束缚。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "幽灵",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "2": ["action", "bonusAction"],
        "6": ["action", "attackAction", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "蓄力射击",
        "label": "2 环起：已拉弓专注，改为前方 1m 宽 3m 远穿透箭形态（伤害修正 -1）",
        "type": "bool",
        "default": false
      },
      {
        "key": "射程延长至12m",
        "label": "5 环：蓄力箭射程已延长至 12m（伤害修正 +1 抵消为 0，目标敏捷豁免劣势）",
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
        "code": "const p = [0, 50, 70, 85, 95, 100, 110][ring] || 50\nconst bindTurns = ring >= 4 ? 3 : 2\nif (蓄力射击 && ring >= 2) {\n  const disSave = ring >= 5 && 射程延长至12m\n  const mod = disSave ? 0 : -1\n  hint(\"缝影·蓄力穿透箭：前方 1m 宽 3m 远（可通过动作 +6m / 附赠 +3m 延长，最多至施法距离 2 倍）所有目标受伤害（基础不附带束缚）；须先以附赠动作拉弓专注（本工具未自动开始专注）。\" + (disSave ? \"5 环：射程已延长至 12m，伤害修正 +1 与基础 -1 抵消为 0，目标敏捷豁免劣势。\" : \"\"))\n  for (let i = 0; i < targets.length; i++) {\n    const t = targets[i]\n    const r = damage(t, p, { type: \"幽灵\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n    if (!r.hit) continue\n    if ((ring >= 3 && i === 0) || ring >= 6) {\n      const svOpts = {}\n      if (disSave) svOpts.dis = 1\n      if (!save(t, \"敏捷\", svOpts).ok) status(t, \"束缚\", bindTurns)\n    }\n  }\n} else {\n  hint(\"缝影：12m\" + (ring >= 3 ? \" / 18m\" : \"\") + \"（受威胁）单体；视为远程武器或徒手普通攻击；2 环起可用附赠动作（不耗 PP）拉弓专注最多 1 分钟并改用穿透箭（请勾选「蓄力射击」）；\" + (ring >= 6 ? \"6 环起可用攻击动作使用常规攻击模式；\" : \"\") + \"受缚目标每回合开始可力量豁免解除，队友可用协助动作或让其再豁免。\")\n  for (const t of targets) {\n    const r = damage(t, p, { type: \"幽灵\", aspect: \"穿刺\", upcastBonus: false })\n    if (r.hit && !save(t, \"敏捷\").ok) status(t, \"束缚\", bindTurns)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gang-quan-shuang-ji",
    "name": "钢拳双击",
    "description": "3 环 65→85 钢物理钝击（触及）×2 次：受伤 ≥1 次的目标结束后体质豁免失败，每次受伤获得 2 层共振（5 环 3 层）；4 环起可打 2 个不同目标，或附赠动作 + 6m 移动力回旋攻击触及内所有目标两次（修正 -1）；6 环单一目标双拳全中时豁免失败改为震荡 1 回合，回旋时还可移动至多 3m。",
    "meta": {
      "ring": 3,
      "power": 65,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "回旋攻击",
        "label": "4 环起：额外消耗 1 附赠动作与 6m 移动力，对触及内所有目标各攻击两次（伤害修正 -1）",
        "type": "bool",
        "default": false
      },
      {
        "key": "额外移动",
        "label": "6 环回旋：额外消耗的移动力（最多 3m）",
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
        "code": "const p = [0, 0, 0, 65, 75, 80, 85][ring] || 65\nif (ring >= 4 && 回旋攻击) {\n  resource(caster, \"bonusAction\", -1)\n  resource(caster, \"mov\", -6)\n  if (ring >= 6) {\n    const extra = Math.min(3, Math.max(0, Number(额外移动) || 0))\n    if (extra > 0) resource(caster, \"mov\", -extra)\n  }\n}\nconst mod = ring >= 4 && 回旋攻击 ? -1 : 0\nhint(\"钢拳双击：对被选中的每个目标各进行两次近战普通攻击\" + (ring >= 4 ? \"（4 环起可分配给触及内不同目标；回旋攻击消耗 1 附赠 + 6m 移动力，修正 -1）\" : \"\") + \"；击颤（震荡）等请手动处理。\")\nfor (const t of targets) {\n  let hits = 0\n  for (let i = 0; i < 2; i++) {\n    const r = damage(t, p, { type: \"钢\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n    if (r.hit) hits += 1\n  }\n  if (hits > 0 && !save(t, \"体质\").ok) {\n    const single = targets.length === 1 && !回旋攻击\n    if (ring >= 6 && single && hits === 2) {\n      status(t, \"震荡\", 1)\n    } else {\n      const per = ring >= 5 ? 3 : 2\n      status(t, \"共振\", per * hits)\n    }\n  }\n  hint(\"钢拳双击：\" + t.name + \" 命中 \" + hits + \" 次。\")\n}\nif (ring >= 6 && 回旋攻击) hint(\"钢拳双击 6 环回旋：若还有额外移动力可再消耗等量移动力移动至多 3m，期间进入你触及范围的目标也受到本招式攻击（不招致借机攻击；请手动处理）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.guang-zi-pen-yong",
    "name": "光子喷涌",
    "description": "2 环 90→140 光耀特殊伤害或同威力光耀物理钝击（12m 受威胁，自选）：目标攻击前反应延后至攻击后生效；3 环魅力豁免失败 3 层诅咒（5 环 5 层）；4 环体质豁免失败目盲 1 回合；6 环可用攻击动作，可吸收强烈光照层数（每层伤害修正 +0.4，1 分钟后复原）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "光耀",
      "psType": "特殊",
      "costPP": 60,
      "actionCostByRing": {
        "6": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "物理",
        "label": "改为造成光耀属性物理钝击伤害（默认特殊）",
        "type": "bool",
        "default": false
      },
      {
        "key": "吸收层数",
        "label": "6 环：吸收的强烈光照层数（每层伤害修正 +0.4，1 分钟后复原）",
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
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nlet absorb = 0\nif (ring >= 6 && Number(吸收层数) > 0) {\n  const cur = Number(env.get(\"强烈光照\")) || 0\n  absorb = Math.min(cur, Math.max(0, Math.floor(Number(吸收层数) || 0)))\n  if (absorb > 0) env.add(\"强烈光照\", -absorb)\n}\nconst mod = absorb * 0.4\nfor (const t of targets) {\n  const opts = { type: \"光耀\", attack: 物理 ? \"物攻\" : \"特攻\", upcastBonus: false, noPreAttackReactions: true }\n  if (物理) opts.aspect = \"钝击\"\n  if (mod !== 0) opts.modifier = mod\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 3 && !save(t, \"魅力\").ok) status(t, \"诅咒\", ring >= 5 ? 5 : 3)\n  if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"目盲\", 1)\n}\nif (absorb > 0) {\n  remind(\"强烈光照复原（1 分钟）\", \"已被光子喷涌吸收 \" + absorb + \" 层强烈光照，1 分钟后请手动恢复 \" + absorb + \" 层。\", { turns: 10, unit: \"round\" })\n}\nhint(\"光子喷涌：12m 单体（受威胁）；当前为\" + (物理 ? \"光耀物理钝击\" : \"光耀特殊\") + \"伤害；目标所有攻击前生效的反应均延后至攻击后（已跳过攻击前反应）。\" + (ring >= 6 ? \"6 环可用攻击动作施放；已吸收 \" + absorb + \" 层强烈光照（伤害修正 +\" + mod.toFixed(1) + \"，1 分钟后复原）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hao-ling",
    "name": "号令",
    "description": "2 环（1 动作 + 1 附赠动作，6m）：令目标以 1 个反应再次使出最近使用过、施法资源仅 1 动作或 1 攻击动作的招式/法术；若上一回合没有满足条件的招式则失败；只能令其使出环位低于本招式的招式；目标若不愿可魅力豁免；升环可号令更高环位招式。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "目标招式",
        "label": "目标上一回合使用过的、施法资源为 1 动作或 1 攻击动作的招式/法术名（提示用）",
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
        "code": "hint(\"号令：消耗 1 动作 + 1 附赠动作，向 6m 内目标发出指令，使其使用 1 个反应再次使出最近使用过的、施法资源仅为 1 动作或 1 攻击动作的招式或法术（种族招式或职业法术）；若目标上一回合内没有使用过满足条件的招式（或因资源不足/不满足条件等无法使用），号令失败；只能让其使出环位低于本招式的招式；具体施放方式由目标自选；目标若不想被号令可进行魅力豁免，成功则不受影响；升环可号令更高环位的招式。本工具仅提示并记录豁免。\")\nfor (const t of targets) {\n  if (!save(t, \"魅力\").ok) {\n    hint(t.name + \" 魅力豁免失败：\" + (目标招式 ? \"请其以 1 反应再次使用「\" + 目标招式 + \"」。\" : \"请其以 1 反应再次使用最近使用过的满足条件招式。\"))\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.he-xin-cheng-fa-zhe",
    "name": "核心惩罚者",
    "description": "1 环 70→140 龙特殊伤害（12m 受威胁，指定点 2m 半径，3 环 3m、6 环 4m）：敏捷豁免失败受伤、成功修正 -2；2 环起目标每种 >0 的能力变化等级伤害修正 +0.5（最多 +2）；4 环可不伤害友方并驱散范围内友方 <0 的能力变化等级 10 层（6 环 25 层）；5 环起 ≥2 种强化豁免劣势、≥3 种攻击优势。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "不伤害友方",
        "label": "4 环：不对友方造成任何负面影响",
        "type": "bool",
        "default": false
      },
      {
        "key": "驱散友方弱化",
        "label": "4 环：对范围内友方驱散低于基准的能力变化等级（10 层，6 环 25 层）",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst rad = ring >= 6 ? 4 : ring >= 3 ? 3 : 2\nconst dispel = ring >= 6 ? 25 : 10\nconst stats = [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]\nhint(\"核心惩罚者：12m（受威胁）内指定点半径 \" + rad + \"m 内所有目标（请选中目标）；敏捷豁免失败受伤，成功伤害修正 -2。\")\nfor (const t of targets) {\n  const ally = t.code !== caster.code && isAlly(caster, t)\n  if (ally && ring >= 4 && 驱散友方弱化) {\n    for (const st of stats) {\n      const cur = levelOf(t, st)\n      const base = levelBaseOf(t, st)\n      if (cur < base) levelMod(t, st, Math.min(dispel, base - cur))\n    }\n    hint(\"核心惩罚者 \" + ring + \" 环：\" + t.name + \" 的负面能力变化等级可向基准恢复至多 \" + dispel + \" 层。\")\n  }\n  if (ally && ring >= 4 && 不伤害友方) continue\n  let pos = 0\n  for (const st of stats) {\n    if (levelOf(t, st) > 0) pos += 1\n  }\n  const svOpts = {}\n  if (ring >= 5 && pos >= 2) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  let mod = sv.ok ? -2 : 0\n  if (ring >= 2 && pos > 0) mod += Math.min(2, pos * 0.5)\n  const opts = { type: \"龙\", modifier: mod, upcastBonus: false }\n  if (ring >= 5 && pos >= 3) opts.adv = 1\n  damage(t, p, opts)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hua-duo-jia-nong-pao",
    "name": "花朵加农炮",
    "description": "3 环 170→215 妖精特殊伤害（自身前方 3m 宽 12m 远，6 环 20m）：敏捷豁免失败受伤并获 5 层迷离（4 环起失败需再感知豁免失败才获 5 层、成功也获 3 层），成功修正 -2；使用后自身获得可叠加特攻 -60；5 环起附加迷离后立即进行迷离转魅惑豁免（DC=层数+15）；6 环可操控迷离目标移动。",
    "meta": {
      "ring": 3,
      "power": 170,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 90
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
        "code": "const p = [0, 0, 0, 170, 190, 200, 215][ring] || 170\nhint(\"花朵加农炮：前方 3m 宽 12m\" + (ring >= 6 ? \" / 20m\" : \"\") + \" 范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"妖精\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!r.hit) continue\n  let gained = false\n  if (!sv.ok) {\n    if (ring >= 4) {\n      if (!save(t, \"感知\").ok) {\n        status(t, \"迷离\", 5)\n        gained = true\n      }\n    } else {\n      status(t, \"迷离\", 5)\n      gained = true\n    }\n  } else if (ring >= 4) {\n    status(t, \"迷离\", 3)\n    gained = true\n  }\n  if (gained && ring >= 5) statusConvertCheck(t, \"迷离\", \"魅惑\")\n}\nlevelMod(caster, \"特攻\", -60)\nhint(\"花朵加农炮：使用后自身获得可叠加的特攻 -60（已施加）。\" + (ring >= 6 ? \"6 环：可消耗附赠动作或在该目标回合开始后自由移动前以反应，令其感知豁免失败则操控其移动（最长 = 迷离层数 m，消耗等量移动力、招致借机、不可前往明显危险地点），请手动处理。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hua-fen-tuan",
    "name": "花粉团",
    "description": "1 环 70→140（12m 受威胁）：敌方受虫物理钝击伤害、友方受同威力治疗（感知，不受受威胁影响）；2 环起敌方敏捷豁免失败 3 层信息素（5 环 5 层）；3 环起友方可使身上一种次级复原范围累积状态减少 3 层；4 环起可保存花粉团最多 1 分钟（最多 1 个），之后附赠动作不耗 PP 施放；6 环起可爆炸（1.5m 范围，伤害/治疗修正 -1）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "虫",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "驱散状态",
        "label": "3 环起（对友方）：使目标身上该累积型状态减少 3 层（留空不处理）",
        "type": "string",
        "default": ""
      },
      {
        "key": "爆炸范围",
        "label": "6 环：让团子爆炸，对 1.5m 范围内所有目标结算（伤害/治疗修正 -1）",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst mod = ring >= 6 && 爆炸范围 ? -1 : 0\nhint(\"花粉团：12m（受威胁）单体；敌方受伤害、友方受治疗（感知，不受受威胁影响）；\" + (ring >= 6 ? \"6 环可爆炸（1.5m 范围，请选中范围内目标，修正 -1）\" : \"\") + (ring >= 4 ? \"；4 环起可保存花粉团 1 分钟（最多 1 个），之后用 1 附赠动作不耗 PP 施放（请手动记录）\" : \"\") + \"。\")\nfor (const t of targets) {\n  const ally = t.code === caster.code || isAlly(caster, t)\n  if (ally) {\n    heal(t, p, { power: true, type: \"虫\", mod: \"感知\", modifier: mod })\n    if (ring >= 3 && 驱散状态) {\n      removeStatus(t, 驱散状态, 3)\n      hint(\"花粉团 3 环：\" + t.name + \" 的「\" + 驱散状态 + \"」减少 3 层（须在次级复原效应范围内）。\")\n    }\n  } else {\n    const r = damage(t, p, { type: \"虫\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n    if (r.hit && ring >= 2 && !save(t, \"敏捷\").ok) status(t, \"信息素\", ring >= 5 ? 5 : 3)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hua-liao",
    "name": "花疗",
    "description": "1 环 80→140 治疗（12m，属性学习时选草/妖精）：2 环起你或目标处于 ≥5 层青草/薄雾场地修正 +0.5；3 环起可消耗采摘鲜花 +0.5（5 环起可与场地叠加 +1）；4 环治疗触及内目标 +0.5 并可使一项能力弱化向基准恢复 20；6 环可保留 3 朵并额外消耗 1 朵再恢复一项弱化。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "属性",
        "label": "花疗属性（学习时选择：草 / 妖精）",
        "type": "string",
        "default": "草"
      },
      {
        "key": "消耗鲜花",
        "label": "3 环起：消耗采摘鲜花数量（0–1，6 环 0–3）；每朵 +0.5，6 环第 2 朵起额外恢复一项弱化",
        "type": "number",
        "default": 0
      },
      {
        "key": "在场地内",
        "label": "2 环起：你或目标处于 ≥5 层青草场地或薄雾场地上（修正 +0.5）",
        "type": "bool",
        "default": false
      },
      {
        "key": "目标在触及内",
        "label": "4 环起：目标处于你的触及范围内（修正 +0.5）",
        "type": "bool",
        "default": false
      },
      {
        "key": "能力",
        "label": "4 环起：可使目标一项能力弱化向基准恢复 20（留空不处理）",
        "type": "string",
        "default": ""
      },
      {
        "key": "能力2",
        "label": "6 环：额外消耗 1 朵鲜花再恢复的一项不同于「能力」的弱化（留空不处理）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst maxFlowers = ring >= 6 ? 3 : 1\nconst flowers = Math.min(maxFlowers, Math.max(0, Math.floor(Number(消耗鲜花) || 0)))\nconst inField = ring >= 2 && 在场地内\nlet mod = 0\nif (flowers > 0) {\n  mod += 0.5\n  if (ring >= 5 && inField) mod += 0.5\n} else if (inField) {\n  mod += 0.5\n}\nif (ring >= 4 && 目标在触及内) mod += 0.5\nhint(\"花疗：12m 单体治疗；属性 \" + 属性 + \"；\" + (ring >= 3 ? \"3 环起可消耗采摘鲜花（战斗开始获 1 朵，6 环 3 朵，请手动记录库存）\" : \"\") + \"；修正 \" + (mod >= 0 ? \"+\" : \"\") + mod + \"。\")\nfor (const t of targets) {\n  heal(t, p, { power: true, type: 属性, modifier: mod })\n  if (ring >= 4 && 能力) {\n    const cur = levelOf(t, 能力)\n    const base = levelBaseOf(t, 能力)\n    if (cur < base) levelMod(t, 能力, Math.min(20, base - cur))\n  }\n  if (ring >= 6 && flowers >= 2 && 能力2) {\n    const cur2 = levelOf(t, 能力2)\n    const base2 = levelBaseOf(t, 能力2)\n    if (cur2 < base2) levelMod(t, 能力2, Math.min(20, base2 - cur2))\n  }\n  hint(\"花疗：\" + t.name + \" 治疗 \" + p + \" 威力（修正 \" + (mod >= 0 ? \"+\" : \"\") + mod + \"）；消耗鲜花 \" + flowers + \" 朵。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-yan-bian",
    "name": "火焰鞭",
    "description": "3 环 120→150 火物理挥砍（4m，6 环 6m，不受受威胁影响）：敏捷豁免失败物防 -20；4 环起对体型 ≤ 大型且重量达标目标可力量豁免失败拉至触及内；5 环起可用攻击动作；6 环目标对该力量豁免与敏捷豁免均具劣势。",
    "meta": {
      "ring": 3,
      "power": 120,
      "elemType": "火",
      "psType": "物理",
      "costPP": 90,
      "actionCostByRing": {
        "5": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "拉近",
        "label": "4 环起：目标体型 ≤ 大型且重量 ≤ 你的最大拾取重量，令其力量豁免失败则被拉至触及范围",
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
        "code": "const p = [0, 0, 0, 120, 130, 140, 150][ring] || 120\nhint(\"火焰鞭：施法距离 4m\" + (ring >= 6 ? \" / 6m\" : \"\") + \" 单体；本招式攻击不受受威胁状态影响\" + (ring >= 5 ? \"；5 环起可用攻击动作施放\" : \"\") + \"。\")\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"火\", aspect: \"挥砍\", ignoreMissPenalty: true, upcastBonus: false })\n  if (!r.hit) continue\n  const dexOpts = {}\n  if (ring >= 6) dexOpts.dis = 1\n  if (!save(t, \"敏捷\", dexOpts).ok) levelMod(t, \"物防\", -20)\n  if (ring >= 4 && 拉近) {\n    const strOpts = {}\n    if (ring >= 6) strOpts.dis = 1\n    if (!save(t, \"力量\", strOpts).ok) {\n      pull(t, 2)\n      hint(t.name + \" 力量豁免失败：被拉至你的触及范围内（请手动核对位置与体型/重量条件）。\")\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-guang-mu",
    "name": "极光幕",
    "description": "3 环（每短休 1 次，5 环 2 次，专注至多 10 回合）：给予自身周围 3m（5 环 6m）友方 170→215 威力护盾 10 回合；护盾存在时处于 ≥5 层气温下降者受伤修正 -1（6 环 -2，≥10 层 -3）；专注打断时护盾消失；回合开始离中心超过范围护盾消失；4 环可以 12m 内指定点为中心。",
    "meta": {
      "ring": 3,
      "power": 170,
      "elemType": "冰",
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
        "key": "极光护盾",
        "label": "本次极光幕护盾值",
        "scope": "caster",
        "initial": 0,
        "lifetime": "cast"
      }
    ],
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
        "code": "const p = [0, 0, 0, 170, 190, 200, 215][ring] || 170\nconst rad = ring >= 5 ? 6 : 3\nvars.极光护盾 = p\nconcentrate(caster)\nfor (const t of targets) {\n  shield(t, p, true)\n}\nhint(\"极光幕：专注至多 10 回合；给予以\" + (ring >= 4 ? \" 12m 内指定点（请用瞄准点或把中心目标放第一位）\" : \"你\") + \"为中心的 \" + rad + \"m 内所有友方（含自己）\" + p + \" 威力护盾（请选中范围内友方，含自己）。护盾存在时若目标处于 ≥5 层气温下降，则其受到的所有伤害修正 \" + (ring >= 6 ? \"-2（≥10 层改为 -3）\" : \"-1\") + \"（请手动核对/追加）；专注被打断时全部护盾立即消失；目标在自己回合开始时若离中心超过 \" + rad + \"m，护盾立即消失（即使之后回到范围也不再恢复）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  const p = Number(vars.极光护盾) || 0\n  if (p > 0) {\n    for (const c of allCreatures()) {\n      if (c.code === caster.code || isAlly(caster, c)) removeShield(c, p)\n    }\n    vars.极光护盾 = 0\n    hint(\"极光幕专注结束：已移除所有友方的护盾（若同时存在其他来源护盾，请手动核对剩余值）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-sha",
    "name": "集沙",
    "description": "2 环 110→175 治疗自身（地面）：环境 ≥5 层沙尘暴时修正 +1（4 环起每 5 层 +1 最多 +2）；6 环可用附赠动作施放（修正 -2），并可消耗至多 5 层沙尘暴（每层 +0.4，若有施术者需先对抗检定）。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "地面",
      "psType": "特殊",
      "costPP": 60,
      "actionCostByRing": {
        "6": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "附赠动作施放",
        "label": "6 环：改为 1 附赠动作施放（伤害修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "消耗沙尘暴",
        "label": "6 环：消耗的环境沙尘暴层数（最多 5，每层 +0.4；有施术者需先对抗成功）",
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
        "code": "const p = ring >= 6 ? 175 : ring >= 4 ? 150 : 110\nconst dust = Number(env.get(\"沙尘暴\")) || 0\nlet mod = 0\nif (ring >= 4) mod += Math.min(2, Math.floor(dust / 5))\nelse if (dust >= 5) mod += 1\nif (ring >= 6 && 附赠动作施放) {\n  resource(caster, \"bonusAction\", -1)\n  mod -= 2\n}\nconst use = ring >= 6 ? Math.min(5, Math.max(0, Math.min(dust, Math.floor(Number(消耗沙尘暴) || 0)))) : 0\nmod += use * 0.4\nif (use > 0) env.add(\"沙尘暴\", -use)\nheal(caster, p, { power: true, type: \"地面\", modifier: mod })\nhint(\"集沙：对自身治疗 \" + p + \" 威力地面（当前沙尘暴 \" + dust + \" 层，伤害修正 \" + (mod >= 0 ? \"+\" : \"\") + mod.toFixed(1) + \"）；\" + (use > 0 ? \"已消耗 \" + use + \" 层沙尘暴（若有对应施术者需先进行施法关键属性对抗，请手动确认）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-bao-da-tou",
    "name": "惊爆大头",
    "description": "2 环 120→190 火特殊伤害：以自身（3 环起 6m、5 环 12m 内一点）为中心半径 3m（6 环 6m）内所有目标包括自己；敏捷豁免成功伤害修正 -2，自己自动失败且自伤无法被阻止；不受受威胁影响；攻击场景物品自动暴击；4 环起其他失败目标额外体质豁免失败则失能 1 回合；6 环所有目标敏捷豁免劣势。",
    "meta": {
      "ring": 2,
      "power": 120,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "投掷引爆",
        "label": "3 环起：把头扔到施法距离（6m / 5 环 12m）内一点引爆（仍视作攻击到自己）",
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
        "code": "const p = [0, 0, 120, 150, 165, 180, 190][ring] || 120\nconst rad = ring >= 6 ? 6 : 3\nhint(\"惊爆大头：半径 \" + rad + \"m 内所有目标（包括自己）结算 120→190 威力火特殊伤害（请选中范围内目标并把你自己加入）；自己敏捷豁免自动失败且自伤无法被阻止；不受受威胁影响；攻击场景物品自动暴击。\" + (ring >= 3 ? (投掷引爆 ? \"已启用投掷引爆：可把头扔到 \" + (ring >= 5 ? \"12m\" : \"6m\") + \" 内一点引爆（仍视作攻击到自己）。\" : \"未启用投掷引爆：以自身为中心结算（3 环起可勾选参数改为扔到 \" + (ring >= 5 ? \"12m\" : \"6m\") + \" 内一点引爆）。\") : \"\"))\nfor (const t of targets) {\n  const isSelf = t.code === caster.code\n  const svOpts = {}\n  if (ring >= 6 && !isSelf) svOpts.dis = 1\n  const sv = isSelf ? null : save(t, \"敏捷\", svOpts)\n  const ok = isSelf ? false : Boolean(sv && sv.ok)\n  const r = damage(t, p, { type: \"火\", modifier: ok ? -2 : 0, upcastBonus: false })\n  if (ring >= 4 && !isSelf && !ok && r.damage > 0) {\n    if (!t.hasStatus(\"失能\") && !save(t, \"体质\").ok) status(t, \"失能\", 1)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-chang-di",
    "name": "精神场地",
    "description": "2 环（自身）：以自身为中心 30m 展开 5 层精神场地（5 环 10 层），持续 1 分钟；迷宫内房间影响整间，走廊沿走廊扩散且不进入房间。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "超能力",
      "psType": "特殊",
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
        "code": "const layers = ring >= 5 ? 10 : 5\nenv.set(\"精神场地\", layers)\nlog(\"精神场地：以你为中心 30m 内展开 \" + layers + \" 层精神场地，持续 1 分钟\")\nhint(\"精神场地：在不可思议迷宫内，若你在房间则影响整个房间；若在走廊则沿走廊扩散计算距离且不进入房间。\")\nremind(\"精神场地（1 分钟）\", layers + \" 层精神场地持续 1 分钟（10 回合），到期请手动移除。\", { turns: 10, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-zhi-ya",
    "name": "精神之牙",
    "description": "3 环 135→175 超能力物理穿刺（触及）：每 1 点伤害消耗目标护盾 2 点 HP（5 环 3 点，溢出不转移本体）；可击破环位不高于本招式的屏障，否则需施法属性对抗（+屏障环位）；4 环起感知豁免失败 2 层破防（击破护盾/屏障则 5 层）；6 环若减少目标 HP，且其物防或特防等级 >0，则体质豁免失败使其归 0（击破护盾/屏障时该豁免劣势）。",
    "meta": {
      "ring": 3,
      "power": 135,
      "elemType": "超能力",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "击破护盾或屏障",
        "label": "4 环起：本次攻击已击破目标的护盾或屏障（破防改为 5 层；6 环体质豁免劣势）",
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
        "code": "const p = [0, 0, 0, 135, 150, 165, 175][ring] || 135\nconst ratio = ring >= 5 ? 3 : 2\nhint(\"精神之牙：触及；每 1 点伤害消耗目标护盾 \" + ratio + \" 点 HP（护盾不足 2/3 点时溢出不转移到本体）；对屏障：环位不低于创造屏障法术环位可直接击破，否则需施法属性对抗（+屏障环位）成功才可击破，无施法者由 DM 定难度。\")\nfor (const t of targets) {\n  const hadShield = t.tempHP > 0\n  const beforeHP = t.hp\n  const r = damage(t, p, { type: \"超能力\", aspect: \"穿刺\", shieldRatio: ratio, upcastBonus: false })\n  if (!r.hit) continue\n  const hurtHP = t.hp < beforeHP\n  const broke = ring >= 4 && 击破护盾或屏障\n  if (ring >= 4) {\n    if (!save(t, \"感知\").ok) status(t, \"破防\", broke ? 5 : 2)\n  }\n  if (ring >= 6 && hurtHP) {\n    const dPos = Math.max(0, levelOf(t, \"物防\"))\n    const sPos = Math.max(0, levelOf(t, \"特防\"))\n    if (dPos > 0 || sPos > 0) {\n      const svOpts = {}\n      if (broke) svOpts.dis = 1\n      if (!save(t, \"体质\", svOpts).ok) {\n        if (dPos > 0) levelMod(t, \"物防\", -dPos)\n        if (sPos > 0) levelMod(t, \"特防\", -sPos)\n        hint(t.name + \" 体质豁免失败：物防/特防高于 0 的能力变化等级归 0（已扣除）。\")\n      }\n    }\n  }\n  if (hadShield) hint(\"精神之牙：目标持有护盾，已按每 1 伤害消耗 \" + ratio + \" 点护盾结算（护盾吸收情况请核对；击破护盾或屏障时请勾选对应参数）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-hua",
    "name": "净化",
    "description": "1 环 12m 单体：治疗 70→140 威力，并驱散目标身上次级复原范围内的负面累积型状态至多共 5 层（3 环 10 层、6 环 20 层）；2 环可驱散一项直接命中/回避/移动力下降状态（视为 5 层）；3 环可驱散非负面常规累积状态；4 环可将负面持续状态转为 10 层对应累积状态；5 环范围扩至高等复原；6 环可驱散低于 0 的能力弱化（每次向 0 变化 5，视为 2 层）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "毒",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "驱散状态",
        "label": "要驱散的负面累积型状态名（留空仅治疗；层数上限自动按环位）",
        "type": "string",
        "default": ""
      },
      {
        "key": "能力",
        "label": "6 环：要驱散弱化的能力名（物攻/物防/特攻/特防/速度；留空不处理）",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst cap = ring >= 6 ? 20 : ring >= 3 ? 10 : 5\nfor (const t of targets) {\n  heal(t, p, { power: true, type: \"毒\" })\n  if (驱散状态) {\n    removeStatus(t, 驱散状态, cap)\n    hint(\"净化：对 \" + t.name + \" 驱散「\" + 驱散状态 + \"」至多 \" + cap + \" 层（须在\" + (ring >= 5 ? \"高等复原\" : \"次级复原\") + \"效应范围内）。\")\n  }\n  if (ring >= 6 && 能力) {\n    const cur = levelOf(t, 能力)\n    if (cur < 0) {\n      const step = Math.min(5, -cur)\n      levelMod(t, 能力, step)\n      hint(\"净化 6 环：\" + t.name + \" 的「\" + 能力 + \"」能力弱化向 0 恢复 \" + step + \"（每 5 点视为驱散 2 层，请计入总层数上限 \" + cap + \"）。\")\n    }\n  }\n}\nhint(\"净化：12m 单体治疗 \" + p + \" 威力并驱散负面累积状态（总和上限 \" + cap + \" 层\" + (ring >= 3 ? \"；3 环起可驱散非负面常规累积状态\" : \"\") + \"）。2 环起可驱散一项直接的命中/回避/移动力下降状态（视为 5 层）；4 环起可将负面持续状态转为 10 层对应累积状态；5 环范围扩至高等复原；以上特殊驱散请手动处理。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jue-xing-zhi-wu",
    "name": "觉醒之舞",
    "description": "2 环（1 附赠动作 + 3m 移动力，专注至多 1 分钟）：专注期间徒手普通攻击与武器普通攻击享受该招式属性的属性一致加成（伤害属性不变，通常为无属性）；4 环起可在造成伤害前选择让这些攻击的伤害属性变为该招式属性；不同属性版本视为不同招式，可多次学习。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "无属性",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "属性",
        "label": "觉醒之舞的属性（学习时选择）",
        "type": "string",
        "default": "一般"
      }
    ],
    "vars": [
      {
        "key": "觉醒之舞属性",
        "label": "本次觉醒之舞属性",
        "scope": "caster",
        "initial": "一般",
        "lifetime": "encounter"
      },
      {
        "key": "觉醒之舞加成",
        "label": "本次已附加的无属性 STAB 近似值",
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
        "code": "resource(caster, \"mov\", -3)\nconcentrate(caster)\nstabMod(caster, \"无属性\", 30)\nvars.觉醒之舞属性 = 属性\nvars.觉醒之舞加成 = 30\nhint(\"觉醒之舞：消耗 1 附赠动作与 3m 移动力，专注至多 1 分钟；期间徒手与武器普通攻击享受「\" + 属性 + \"」属性一致加成（伤害属性不变，通常为无属性——已对无属性附加 STAB +30 近似，若原已有 STAB 请手动调整）。\" + (ring >= 4 ? \"4 环起专注期间造成伤害前可选择让徒手/武器普通攻击的伤害属性变为「\" + 属性 + \"」。\" : \"\") + \"不同属性版本视为本质不同的招式，可多次学习。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && vars.觉醒之舞加成 > 0) {\n  stabMod(target, \"无属性\", -vars.觉醒之舞加成)\n  vars.觉醒之舞加成 = 0\n  hint(\"觉醒之舞专注结束：已移除属性一致加成。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.kuang-wu-hui-da",
    "name": "狂舞挥打",
    "description": "1 环 90→140 恶物理钝击（自身触及范围内所有目标）：2 环起感知豁免失败 2 层恍惚（5 环 3 层）；3 环起可用攻击动作；4 环起失败目标直到下一回合开始不能使用反应；6 环可用 1 附赠动作不消耗 PP 再使用一次（该次修正 -4）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "追加挥打",
        "label": "6 环：以 1 附赠动作不消耗 PP 追加使用一次（本次伤害修正 -4）",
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
        "code": "const p = [0, 90, 100, 110, 120, 130, 140][ring] || 90\nlet mod = 0\nif (ring >= 6 && 追加挥打) {\n  mod = -4\n  resource(caster, \"bonusAction\", -1)\n  resource(caster, \"pp\", ring * 30)\n}\nhint(\"狂舞挥打：对自身触及范围内所有目标结算（请选中范围内目标，含友方时请按 DM 判断是否剔除）。\")\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"恶\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  if (ring >= 2 && !save(t, \"感知\").ok) {\n    status(t, \"恍惚\", ring >= 5 ? 3 : 2)\n    if (ring >= 4) hint(t.name + \" 直到其下一回合开始之前不能使用反应（请手动标记）。\")\n  }\n}\nif (ring >= 3) hint(\"狂舞挥打 3 环起可用攻击动作施放。\")\nif (ring >= 6 && !追加挥打) hint(\"狂舞挥打 6 环：使用后可立即用 1 附赠动作不消耗 PP 再次使用一次（伤害修正 -4），请勾选「追加挥打」再次施放结算。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lei-yan-wang-wang",
    "name": "泪眼汪汪",
    "description": "1 环（每短休 1 次，2 环 2 次、6 环 3 次，12m）：感知豁免失败物攻与特攻 -25（4 环 -35），并对你的攻击具有劣势 1 回合（6 环 1 分钟且每回合可再豁免）；3 环可改为反应施放；5 环目标感知豁免劣势；6 环反应施放时豁免自动失败。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "一般",
      "psType": "特殊",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "2": 2,
        "6": 3
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "反应施放",
        "label": "3 环起：在目标即将攻击你前以 1 反应施放（6 环时目标感知豁免自动失败）",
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
        "code": "const drop = ring >= 4 ? 35 : 25\nhint(\"泪眼汪汪：12m 内能看见你的单体目标（目标也需能看见你）；剧情上以卖可怜/博同情进行游说检定时可获得优势（可选是否产生实际效果）。\")\nfor (const t of targets) {\n  let fail = false\n  if (ring >= 6 && 反应施放) {\n    fail = true\n  } else {\n    const svOpts = {}\n    if (ring >= 5) svOpts.dis = 1\n    fail = !save(t, \"感知\", svOpts).ok\n  }\n  if (fail) {\n    levelMod(t, \"物攻\", -drop)\n    levelMod(t, \"特攻\", -drop)\n    hint(t.name + \" 感知豁免失败：物攻与特攻 -\" + drop + \"；对你的攻击具有劣势，持续 \" + (ring >= 6 ? \"1 分钟（每回合开始可再进行感知豁免，成功解除但至少持续 1 回合）\" : \"1 回合\") + \"（请手动追踪）。\")\n  }\n}\nif (ring >= 6 && 反应施放) hint(\"6 环反应施放：目标的感知豁免自动失败。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.leng-jing-lei-she",
    "name": "棱镜镭射",
    "description": "3 环 170→215 光耀特殊伤害（12m 受威胁，指定点 5m 半径，6 环 6m）：敏捷豁免失败受伤并致盲 3 回合、成功修正 -2；4 环起失败加 5 层诅咒、成功加 3 层；5 环起结束后追加 5 层强烈光照（5 回合，6 环 1 分钟）；施放后自身失能 2 回合（无法驱散，6 环不受影响）；6 环在 ≥5 层强烈光照中失能期间隐形。",
    "meta": {
      "ring": 3,
      "power": 170,
      "elemType": "光耀",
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
        "code": "const p = [0, 0, 0, 170, 190, 200, 215][ring] || 170\nconst rad = ring >= 6 ? 6 : 5\nhint(\"棱镜镭射：12m（受威胁）内指定点半径 \" + rad + \"m 范围内所有目标（请选中目标）。\")\nfor (const t of targets) {\n  if (ring >= 6 && t.code === caster.code) continue\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"光耀\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!r.hit) continue\n  if (!sv.ok) {\n    status(t, \"目盲\", 3)\n    if (ring >= 4) status(t, \"诅咒\", 5)\n  } else if (ring >= 4) {\n    status(t, \"诅咒\", 3)\n  }\n}\nif (ring < 6) {\n  status(caster, \"失能\", 2)\n  hint(\"棱镜镭射：施放后自身陷入 2 回合失能（无法被驱散）。\")\n}\nif (ring >= 5) {\n  const turns = ring >= 6 ? 10 : 5\n  env.set(\"强烈光照\", 5)\n  remind(\"强烈光照（\" + turns + \" 回合）\", \"棱镜镭射范围内追加 5 层强烈光照，持续 \" + turns + \" 回合，到期请手动移除。\", { turns: turns, unit: \"round\" })\n}\nif (ring >= 6) hint(\"棱镜镭射 6 环：不再对你自己造成任何影响；若你处于 ≥5 层强烈光照环境中，失能期间获得隐形状态直到失能结束（请手动处理）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lin-pian-zao-yin",
    "name": "鳞片噪音",
    "description": "2 环 105→170 力场特殊伤害（前方 6m 锥状，4 环 9m）：感知豁免失败受伤并获 2 层畏缩（5 环改为震慑 1 回合），成功修正 -2；无法听见者自动通过；使用后自身物防 -45（可叠加）；3 环可选龙属性且不影响友方；4 环可选力量/敏捷改为力场物理伤害；6 环伤害 ≥1 目标获 85 威力龙/体质护盾（每多 1 目标修正 +1 最多 +4，3 回合）。",
    "meta": {
      "ring": 2,
      "power": 105,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "龙属性",
        "label": "3 环起：改为造成龙属性伤害",
        "type": "bool",
        "default": false
      },
      {
        "key": "不影响友方",
        "label": "3 环起：范围内友方不受本招式影响",
        "type": "bool",
        "default": false
      },
      {
        "key": "施法属性",
        "label": "4 环起：施法关键属性（力量/敏捷/智力/感知/魅力；力量或敏捷改为力场物理伤害）",
        "type": "string",
        "default": "力量"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 105, 130, 140, 155, 170][ring] || 105\nconst type = ring >= 3 && 龙属性 ? \"龙\" : \"力场\"\nconst physical = ring >= 4 && (施法属性 === \"力量\" || 施法属性 === \"敏捷\")\nconst radius = ring >= 4 ? 9 : 6\nlet damaged = 0\nhint(\"鳞片噪音：自身前方 \" + radius + \"m 锥状范围内所有目标（请选中范围目标）；无法听到声音的目标自动通过豁免；使用后自身获得物防 -45（可叠加）。\")\nfor (const t of targets) {\n  if (ring >= 3 && 不影响友方 && isAlly(caster, t) && t.code !== caster.code) continue\n  const sv = save(t, \"感知\")\n  const opts = { type: type, modifier: sv.ok ? -2 : 0, upcastBonus: false }\n  if (physical) opts.attack = \"物攻\"\n  if (ring >= 4) opts.mod = 施法属性\n  const r = damage(t, p, opts)\n  if (r.damage > 0) damaged += 1\n  if (!sv.ok && r.hit) {\n    if (ring >= 5) status(t, \"震慑\", 1)\n    else status(t, \"畏缩\", 2)\n  }\n}\nlevelMod(caster, \"物防\", -45)\nif (ring >= 6 && damaged >= 1) {\n  const bonus = Math.min(4, damaged - 1)\n  shield(caster, 85, { power: true, type: \"龙\", mod: \"体质\", modifier: bonus })\n  hint(\"鳞片噪音 6 环：对 \" + damaged + \" 个生物造成伤害，获得 85 威力护盾（龙，体质，修正 +\" + bonus + \"，持续 3 回合）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.liu-xing-shan-chong",
    "name": "流星闪冲",
    "description": "2 环 90→140 钢物理钝击（6m）：消耗移动力直线突进至目标触及内（不招致借机），目标攻击前反应延后至攻击后；3 环可选光耀属性；4 环可附赠动作 + 每环 15 PP 跃至高空发光，12m 敌方感知豁免失败目盲 1 回合（6 环 3 回合）并获高地加成，6 环友方获 3 层祝福；5 环高空冲撞时主目标周围 2m 其他敌方豁免失败也受攻击（修正 -2）；6 环攻击目盲目标优势且命中减值无效。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "4": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "光耀属性",
        "label": "3 环起：改为造成光耀属性伤害",
        "type": "bool",
        "default": false
      },
      {
        "key": "高空冲锋",
        "label": "4 环起：额外消耗 1 附赠动作与每环 15 PP 跃至高空发光后再自高空冲撞目标",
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
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nconst type = 光耀属性 && ring >= 3 ? \"光耀\" : \"钢\"\nif (ring >= 4 && 高空冲锋) {\n  resource(caster, \"bonusAction\", -1)\n  resource(caster, \"pp\", -(ring * 15))\n  const blindTurns = ring >= 6 ? 3 : 1\n  for (const c of allCreatures()) {\n    if (isEnemy(caster, c) && distance(c, caster) <= 12) {\n      if (!save(c, \"感知\").ok) status(c, \"目盲\", blindTurns)\n    }\n  }\n  if (ring >= 6) {\n    for (const c of allCreatures()) {\n      if ((c.code === caster.code || isAlly(caster, c)) && distance(c, caster) <= 12) status(c, \"祝福\", 3)\n    }\n  }\n  hint(\"流星闪冲 \" + ring + \" 环：额外消耗 1 附赠动作与 \" + (ring * 15) + \" PP 跃至高空（3m 或更高）发光：12m 内敌方感知豁免失败陷入目盲 \" + blindTurns + \" 回合\" + (ring >= 6 ? \"，12m 内友方（含自己）获得 3 层祝福\" : \"\") + \"；随后自高空冲向目标，按高空最大海拔享受高地攻击掷骰与效应强度加值（移动力消耗按地表投影到目标距离计）。\")\n} else {\n  hint(\"流星闪冲：3m\" + (ring >= 2 ? \" / 6m\" : \"\") + \" 内目标直线突进至其触及内（消耗等量移动力，不招致周围目标借机攻击；请手动移动）；目标所有攻击前生效的反应延后至攻击后生效。\")\n}\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const main = i === 0\n  const opts = { type: type, aspect: \"钝击\", upcastBonus: false, noPreAttackReactions: true }\n  if (ring >= 5 && 高空冲锋 && !main) opts.modifier = -2\n  if (ring >= 6 && t.hasStatus(\"目盲\")) {\n    opts.adv = 1\n    opts.ignoreMissPenalty = true\n  }\n  damage(t, p, opts)\n}\nif (ring >= 5 && 高空冲锋) hint(\"5 环高空冲撞：请把主目标放在目标列表第一位，其余为周围 2m 内其他敌方目标（敏捷豁免失败则受本招式攻击，伤害修正 -2；本工具对非主目标直接按 -2 结算，请先确认其豁免失败）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-chui",
    "name": "龙锤",
    "description": "3 环 135（6 环 175）龙物理钝击（触及）：单体伤害；或身体倾倒攻击前方区域（宽=占据空间边长、长=身高）所有目标（敏捷豁免失败受伤、成功修正 -2），之后自身倒地；6 环倾倒后额外感知豁免失败震慑 1 回合，并可进行 DC=12+环位 敏捷检定成功下回合不耗移动力站起。",
    "meta": {
      "ring": 3,
      "power": 135,
      "elemType": "龙",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "身体倾倒",
        "label": "改为身体倾倒攻击前方区域所有目标（之后自身倒地）",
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
        "code": "const p = ring >= 6 ? 175 : 135\nif (身体倾倒) {\n  hint(\"龙锤·身体倾倒：攻击前方区域（宽 = 你占据空间的边长，长 = 你的身高）内所有目标（请选中范围目标）；攻击后你进入倒地状态。\")\n  for (const t of targets) {\n    const sv = save(t, \"敏捷\")\n    const r = damage(t, p, { type: \"龙\", aspect: \"钝击\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n    if (ring >= 6 && r.hit && !sv.ok && !save(t, \"感知\").ok) status(t, \"震慑\", 1)\n  }\n  status(caster, \"倒地\", 1)\n  if (ring >= 6) {\n    if (check(caster, \"敏捷\", { dc: 12 + ring }).ok) hint(\"敏捷检定成功（DC \" + (12 + ring) + \"）：你下一回合可不消耗移动力地站起来（请手动处理）。\")\n    else hint(\"敏捷检定失败（DC \" + (12 + ring) + \"）：下一回合站起仍需正常消耗移动力。\")\n  }\n} else {\n  for (const t of targets) {\n    damage(t, p, { type: \"龙\", aspect: \"钝击\", upcastBonus: false })\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-zhi-chang-di",
    "name": "龙之场地",
    "description": "2 环（自身）：以自身为中心 30m 展开 5 层龙之场地（5 环 10 层），持续 1 分钟；迷宫内房间影响整间，走廊沿走廊扩散且不进入房间。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "龙",
      "psType": "特殊",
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
        "code": "const layers = ring >= 5 ? 10 : 5\nenv.set(\"龙之场地\", layers)\nlog(\"龙之场地：以你为中心 30m 内展开 \" + layers + \" 层龙之场地，持续 1 分钟\")\nhint(\"龙之场地：在不可思议迷宫内，若你在房间则影响整个房间；若在走廊则沿走廊扩散计算距离且不进入房间。\")\nremind(\"龙之场地（1 分钟）\", layers + \" 层龙之场地持续 1 分钟（10 回合），到期请手动移除。\", { turns: 10, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ma-ma-ci-ci",
    "name": "麻麻刺刺",
    "description": "2 环 110→175 电物理钝击（触及）：感知豁免失败 3 层畏缩（5 环 5 层）；对畏缩目标修正 +0.5；3 环起额外体质豁免失败 3 层麻痹（5 环 5 层）、对麻痹目标修正 +0.5；4 环可用攻击动作；6 环预备时受触及内攻击可用反应消耗同 PP 使本次攻击修正 -2 并以修正 -6 反击。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "电",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "反应反击",
        "label": "6 环：作为反应反击本次攻击（伤害修正 -6）",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nhint(\"麻麻刺刺：触及目标；对畏缩目标伤害修正 +0.5，3 环起对麻痹目标再加 +0.5；6 环预备时受到触及内攻击可用 1 反应消耗同 PP 使本次攻击伤害修正 -2，并在每个攻击掷骰后以修正 -6 反击（请勾选「反应反击」结算本次反击）。\")\nfor (const t of targets) {\n  let mod = 0\n  if (t.hasStatus(\"畏缩\")) mod += 0.5\n  if (ring >= 3 && t.hasStatus(\"麻痹\")) mod += 0.5\n  if (ring >= 6 && 反应反击) mod -= 6\n  const r = damage(t, p, { type: \"电\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  const layers = ring >= 5 ? 5 : 3\n  if (!save(t, \"感知\").ok) status(t, \"畏缩\", layers)\n  if (ring >= 3 && !save(t, \"体质\").ok) status(t, \"麻痹\", layers)\n}\nif (ring >= 4) hint(\"麻麻刺刺 4 环起可用攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.meng-pu",
    "name": "猛扑",
    "description": "2 环 90→140 虫物理钝击（3m；3 环 4m、5 环 6m）：消耗 3m 移动力猛扑（不招致借机）；力量豁免失败物攻 -20；4 环起感知豁免失败恐慌 1 回合；6 环改为敏捷豁免失败物攻 -30，目标感知豁免劣势，攻击恐慌目标修正 +1 且具有优势。",
    "meta": {
      "ring": 2,
      "power": 90,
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
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nhint(\"猛扑：消耗 1 动作与 3m 移动力，向 3m\" + (ring >= 5 ? \" / 6m\" : ring >= 3 ? \" / 4m\" : \"\") + \" 内目标猛扑（本次移动不招致周围目标借机攻击；请手动移动）。\")\nfor (const t of targets) {\n  const opts = { type: \"虫\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 6 && t.hasStatus(\"恐慌\")) {\n    opts.modifier = 1\n    opts.adv = 1\n  }\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 6) {\n    if (!save(t, \"敏捷\").ok) levelMod(t, \"物攻\", -30)\n    const svOpts = { dis: 1 }\n    if (!save(t, \"感知\", svOpts).ok) status(t, \"恐慌\", 1)\n  } else {\n    if (!save(t, \"力量\").ok) levelMod(t, \"物攻\", -20)\n    if (ring >= 4 && !save(t, \"感知\").ok) status(t, \"恐慌\", 1)\n  }\n}\nif (ring >= 4) hint(\"4 环起恐慌目标每回合中必须使用疾走并消耗所有移动力沿安全路线远离你，不能进行其他操作。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.niao-zui-jia-nong-pao",
    "name": "鸟嘴加农炮",
    "description": "1 环（1 附赠动作 + 每环位 15 PP，专注至多 2 回合，6 环 1 分钟）：获得 1 回合「鸟嘴加热」；专注期间触及内目标攻击你时体质豁免失败获 2 层灼伤（3 环 3 层、5 环 5 层）；2 环专注期间获炎热/融化、灼伤/严重灼伤 +2 抗性；4 环专注豁免优势；6 环发射不再强制结束专注。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "飞行",
      "psType": "特殊",
      "costPP": 15
    },
    "params": [],
    "vars": [
      {
        "key": "鸟嘴灼伤层数",
        "label": "本次鸟嘴加农炮附加的灼伤层数",
        "scope": "caster",
        "initial": 2,
        "lifetime": "encounter"
      },
      {
        "key": "鸟嘴专注",
        "label": "是否正在专注鸟嘴加农炮（1=是）",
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
        "name": "鸟嘴加热",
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
        "code": "concentrate(caster)\nconst layers = ring >= 5 ? 5 : ring >= 3 ? 3 : 2\nstatus(caster, \"鸟嘴加热\", 1)\nvars.鸟嘴灼伤层数 = layers\nvars.鸟嘴专注 = 1\nhint(\"鸟嘴加农炮：消耗 \" + (ring * 15) + \" PP 与 1 附赠动作，开始加热鸟嘴（获得 1 回合「鸟嘴加热」状态），专注至多 \" + (ring >= 6 ? \"1 分钟\" : \"2 回合\") + \"。专注期间你的鸟嘴炽热：触及范围内目标攻击你时体质豁免失败获得 \" + layers + \" 层灼伤\" + (ring >= 2 ? \"；专注期间获得对炎热/融化、灼伤/严重灼伤的 +2 抗性\" : \"\") + (ring >= 4 ? \"；专注豁免优势\" : \"\") + \"。专注于本招式且不具有「鸟嘴加热」状态时，可使用对应环位的「鸟嘴加农炮：发射」\" + (ring >= 6 ? \"（发射不再强制结束专注，可一直发射）\" : \"并结束专注\") + \"。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && Number(vars.鸟嘴专注) === 1 && attacker && attacker.code !== caster.code) {\n  if (distance(attacker, caster) <= 1.5) {\n    if (!save(attacker, \"体质\").ok) status(attacker, \"灼伤\", Math.max(2, Number(vars.鸟嘴灼伤层数) || 2))\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  vars.鸟嘴专注 = 0\n  hint(\"鸟嘴加农炮专注结束。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.niao-zui-jia-nong-pao-fa-she",
    "name": "鸟嘴加农炮：发射",
    "description": "1 环 95→200 飞行物理穿刺（12m 受威胁，对应环位 PP 15/环）：体质豁免失败 2 层灼伤（3 环 3 层、5 环 5 层）；2 环可选火属性伤害；4 环起可用攻击动作；6 环可选爆开对目标点周围 1.5m 所有目标造成伤害（修正 -2）。",
    "meta": {
      "ring": 1,
      "power": 95,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 15,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "火属性",
        "label": "2 环起：改为造成火属性伤害（STAB 随之改变）",
        "type": "bool",
        "default": false
      },
      {
        "key": "爆开",
        "label": "6 环：命中时爆开，对目标点周围 1.5m 内所有目标造成伤害（修正 -2）",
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
        "code": "const p = [0, 95, 125, 160, 175, 190, 200][ring] || 95\nconst type = ring >= 2 && 火属性 ? \"火\" : \"飞行\"\nconst layers = ring >= 5 ? 5 : ring >= 3 ? 3 : 2\nhint(\"鸟嘴加农炮：发射：12m（受威胁）单体（对应环位 PP \" + (ring * 15) + \"，需在专注鸟嘴加农炮且无「鸟嘴加热」时使用）；属性 \" + type + \"，命中后体质豁免失败获得 \" + layers + \" 层灼伤\" + (ring >= 6 ? \"；6 环爆开请把主目标放第一位并一并选中 1.5m 内目标（全部修正 -2）\" : \"\") + \"。\")\nfor (const t of targets) {\n  const opts = { type: type, aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 6 && 爆开) opts.modifier = -2\n  const r = damage(t, p, opts)\n  if (r.hit && !save(t, \"体质\").ok) status(t, \"灼伤\", layers)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pao-ying-de-yong-tan-diao",
    "name": "泡影的咏叹调",
    "description": "1 环 70→150 水特殊伤害（12m 受威胁，指定点 2.5m 半径，5 环 4m）：敏捷豁免失败受伤、成功修正 -2；范围内友方灼伤/严重灼伤直接驱散；2 环可选友方不受伤；3 环可选友方改为治疗（水，感知，修正 -2）；4 环起按灼伤层数加伤害/治疗修正（+0.2/层，至多 +2；严重灼伤记 20 层），6 环改为统计全部目标灼伤总和至多 +4，并可选不治疗（敌方攻击优势且命中减值无效）或不伤害（友方治疗无 -2）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "友方不受伤",
        "label": "2 环起：友方不受到伤害（但仍会驱散灼伤）",
        "type": "bool",
        "default": false
      },
      {
        "key": "友方治疗",
        "label": "3 环起：范围内友方（含自己）改为治疗同等威力（水，感知，修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环不治疗",
        "label": "6 环：不造成治疗，而对敌方的攻击具有优势且命中减值无效",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环不伤害",
        "label": "6 环：不造成伤害，但对友方治疗不再有 -2 修正",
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
        "code": "const p = [0, 70, 90, 115, 125, 140, 150][ring] || 70\nconst rad = ring >= 5 ? 4 : 2.5\nlet totalBurn = 0\nconst burn = (c) => c.status(\"灼伤\") + c.status(\"严重灼伤\") * 20\nif (ring >= 6) {\n  for (const t of targets) totalBurn += burn(t)\n}\nhint(\"泡影的咏叹调：12m（受威胁）内指定点半径 \" + rad + \"m 范围内所有目标（请选中范围内目标及友方）。\")\nfor (const t of targets) {\n  const ally = t.code === caster.code || isAlly(caster, t)\n  const b = burn(t)\n  if (ally) {\n    if (b > 0) {\n      removeStatus(t, \"灼伤\")\n      removeStatus(t, \"严重灼伤\")\n    }\n    if (ring >= 3 && 友方治疗) {\n      if (ring >= 6 && 六环不治疗) hint(t.name + \" 不获得治疗（6 环不治疗选项）。\")\n      else {\n        let hmod = -2\n        if (ring >= 6) hmod += Math.min(4, totalBurn * 0.2)\n        else if (ring >= 4) hmod += Math.min(2, b * 0.2)\n        if (ring >= 6 && 六环不伤害) hmod += 2\n        heal(t, p, { power: true, type: \"水\", mod: \"感知\", modifier: hmod })\n      }\n      continue\n    }\n    if (ring >= 2 && 友方不受伤) continue\n  }\n  if (ring >= 6 && 六环不伤害) continue\n  let mod = 0\n  if (ring >= 6) mod += Math.min(4, totalBurn * 0.2)\n  else if (ring >= 4) mod += Math.min(2, b * 0.2)\n  const sv = save(t, \"敏捷\")\n  const opts = { type: \"水\", upcastBonus: false, modifier: sv.ok ? mod - 2 : mod }\n  if (ring >= 6 && 六环不治疗) {\n    opts.adv = 1\n    opts.ignoreMissPenalty = true\n  }\n  damage(t, p, opts)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qing-cao-chang-di",
    "name": "青草场地",
    "description": "2 环（自身）：以自身为中心 30m 展开 5 层青草场地（5 环 10 层），持续 1 分钟；迷宫内房间影响整间，走廊沿走廊扩散且不进入房间。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "草",
      "psType": "特殊",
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
        "code": "const layers = ring >= 5 ? 10 : 5\nenv.set(\"青草场地\", layers)\nlog(\"青草场地：以你为中心 30m 内展开 \" + layers + \" 层青草场地，持续 1 分钟\")\nhint(\"青草场地：在不可思议迷宫内，若你在房间则影响整个房间；若在走廊则沿走廊扩散计算距离且不进入房间。\")\nremind(\"青草场地（1 分钟）\", layers + \" 层青草场地持续 1 分钟（10 回合），到期请手动移除。\", { turns: 10, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ran-jin",
    "name": "燃尽",
    "description": "3 环 115（6 环 150）火特殊伤害（前方 6m 锥状，6 环 12m）：吸收自身及周围 3m 目标的严重灼伤/灼伤/炎热（严重灼伤记 20 层灼伤，各最多记录 10 层）并驱散对应层数；前方锥状目标敏捷豁免失败受伤并获得等量灼伤与炎热，成功修正 -2 且不附加；可消耗火 STAB（每 5 点吸收 3/5 层，STAB 临时减少，6 环 5 回合/通常 1 分钟）；6 环至少附加 3 层。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "消耗火STAB",
        "label": "消耗的火属性一致加成（5 的倍数；每 5 点吸收 3 层灼伤+炎热，6 环 5 层）",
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
        "code": "const p = ring >= 6 ? 150 : 115\nconst cone = ring >= 6 ? 12 : 6\nconst perFive = ring >= 6 ? 5 : 3\nconst pool = [caster]\nfor (const t of targets) {\n  if (t.code !== caster.code) pool.push(t)\n}\nlet burnPool = 0\nlet heatPool = 0\nfor (const c of pool) {\n  burnPool += c.status(\"严重灼伤\") * 20 + c.status(\"灼伤\")\n  heatPool += c.status(\"炎热\")\n}\nlet burn = Math.min(10, burnPool)\nlet heat = Math.min(10, heatPool)\nconst usedRaw = Math.max(0, Math.floor(Number(消耗火STAB) || 0) / 5) * 5\nconst used = Math.min(usedRaw, 30)\nconst add = Math.floor(used / 5) * perFive\nburn = Math.min(10, burn + add)\nheat = Math.min(10, heat + add)\nif (ring >= 6) {\n  burn = Math.min(10, Math.max(3, burn))\n  heat = Math.min(10, Math.max(3, heat))\n}\nfor (const c of pool) {\n  if (c.hasStatus(\"严重灼伤\") || c.hasStatus(\"灼伤\")) {\n    removeStatus(c, \"严重灼伤\")\n    removeStatus(c, \"灼伤\")\n  }\n  if (c.hasStatus(\"炎热\")) removeStatus(c, \"炎热\")\n}\nif (used > 0) {\n  stabMod(caster, \"火\", -used)\n  remind(\"燃尽·火 STAB 回复\", \"已消耗 \" + used + \" 点火属性一致加成，持续 \" + (ring >= 6 ? \"5 回合\" : \"1 分钟\") + \"，到期请手动恢复。\", { turns: ring >= 6 ? 5 : 10, unit: \"round\" })\n}\nhint(\"燃尽：吸收自身及周围 3m 目标的状态，记录灼伤 \" + burn + \" 层、炎热 \" + heat + \" 层（各上限 10；已清除范围 3m 内目标及自身的灼伤/严重灼伤/炎热，若记录达上限请手动补回未吸收部分）；向自身前方 \" + cone + \"m 锥状喷出（请选中锥状范围内目标）。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, p, { type: \"火\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.hit && !sv.ok) {\n    if (burn > 0) status(t, \"灼伤\", burn)\n    if (heat > 0) status(t, \"炎热\", heat)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.re-dai-ti",
    "name": "热带踢",
    "description": "1 环 85→175 草物理钝击（触及）：力量豁免失败物攻 -20（3 环 -30）；2 环起感知豁免失败 2 层迷离（5 环 3 层，6 环目标物攻下降则豁免劣势且 5 层），对迷离目标伤害修正 +0.5（6 环对魅惑目标 +1）；4 环起可用攻击动作。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "草",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "目标物攻下降",
        "label": "6 环：目标处于物攻能力下降状态（对本招式的感知豁免具有劣势）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nfor (const t of targets) {\n  const opts = { type: \"草\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 6 && t.hasStatus(\"魅惑\")) opts.modifier = 1\n  else if (ring >= 2 && t.hasStatus(\"迷离\")) opts.modifier = 0.5\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"力量\").ok) levelMod(t, \"物攻\", ring >= 3 ? -30 : -20)\n  if (ring >= 2) {\n    const svOpts = {}\n    if (ring >= 6 && 目标物攻下降) svOpts.dis = 1\n    if (!save(t, \"感知\", svOpts).ok) {\n      const layers = ring >= 6 ? 5 : ring >= 5 ? 3 : 2\n      status(t, \"迷离\", layers)\n    }\n  }\n}\nif (ring >= 4) hint(\"热带踢 4 环起可用攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-yuan-tu-ci",
    "name": "深渊突刺",
    "description": "2 环 90→140 恶物理穿刺（3m）：消耗移动力冲刺至目标触及内（不招致借机）；体质豁免失败无法发出声音（不能使用含 V 成分的招式/法术）1 回合（4 环起 2 回合，5 环起需高等复原）；3 环施法关键属性可选力量/敏捷；6 环可作为反应打断即将使用 V 成分招式的目标（伤害修正 -6，豁免失败则打断且资源不返还）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "6": ["action", "reaction"]
      }
    },
    "params": [
      {
        "key": "施法属性",
        "label": "3 环起：施法关键属性（力量 / 敏捷）",
        "type": "string",
        "default": "力量"
      },
      {
        "key": "反应打断",
        "label": "6 环：立即以反应打断目标即将使用的含 V 成分招式/法术（本招式伤害修正 -6）",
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
        "code": "const p = [0, 0, 90, 110, 120, 130, 140][ring] || 90\nhint(\"深渊突刺：向 3m 内目标消耗等量移动力冲刺至其触及之内（不招致借机攻击；请手动移动）。\")\nfor (const t of targets) {\n  const opts = { type: \"恶\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 3) opts.mod = 施法属性\n  if (ring >= 6 && 反应打断) opts.modifier = -6\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"体质\").ok) {\n    const turns = ring >= 4 ? 2 : 1\n    hint(t.name + \" 体质豁免失败：无法发出声音、无法使用任何含言语(V)成分的招式/法术，持续 \" + turns + \" 回合（\" + (ring >= 5 ? \"需高等复原术或更强效果解除\" : \"可被次级复原术或更强效果解除\") + \"；请手动标记）。\")\n    if (ring >= 6 && 反应打断) hint(\"6 环反应打断：\" + t.name + \" 即将使用的招式/法术被打断，且其资源不返还。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shi-wan-ma-li",
    "name": "十万马力",
    "description": "3 环 110（6 环 140）地面物理钝击（12m）：消耗等量移动力直线狂奔并冲撞目标，随后移动到目标附近任意未被占据位置；狂奔期间可用 1 附赠动作跳跃（距离/高度 2 倍）、不招致借机；6 环可沿任意路径冲刺，撞击其他敌人可力量对抗成功将其沿连线击退至多 6m 并穿过其位置（每次招式每目标一次）。",
    "meta": {
      "ring": 3,
      "power": 110,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 90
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
        "code": "const p = ring >= 6 ? 140 : 110\nhint(\"十万马力：消耗等量移动力沿直线（6 环可沿任意可到达路径）冲向 12m 内目标并冲撞，造成 \" + p + \" 威力地面物理钝击；随后移动到目标附近任意未被占据的位置；狂奔期间不招致借机攻击，可用 1 附赠动作正常跳跃（最大跳跃距离与高度 2 倍）。\" + (ring >= 6 ? \"6 环撞击其他敌方目标时可与其力量对抗：成功沿连线击退至多 6m 且本次冲刺可穿过该目标；失败无法穿过但可改道继续冲刺（每目标每次招式一次，请手动结算）。\" : \"\") + \" 冲刺路径与落点请手动移动。\")\nfor (const t of targets) {\n  damage(t, p, { type: \"地面\", aspect: \"钝击\", upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-liu-lie-po",
    "name": "水流裂破",
    "description": "3 环 110→140 水物理钝击（4m）：消耗等量移动力直线冲至目标触及内（不招致借机）；敏捷豁免失败获得可叠加物防 -10（4 环 -20，6 环 -30）；5 环起目标物防等级变化 ≤-20 时攻击优势且目标豁免劣势；6 环对触及内目标额外 +1 优势与目标额外 +1 豁免劣势。",
    "meta": {
      "ring": 3,
      "power": 110,
      "elemType": "水",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "目标在触及内",
        "label": "6 环：攻击目标处于你的触及范围内（额外 +1 优势，目标敏捷豁免额外 +1 劣势）",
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
        "code": "const p = [0, 0, 0, 110, 120, 130, 140][ring] || 110\nhint(\"水流裂破：向 4m 内目标直线冲刺至其触及内（消耗等量移动力，不招致借机攻击；请手动移动）。\")\nfor (const t of targets) {\n  const lowDef = levelOf(t, \"物防\") <= -20\n  const opts = { type: \"水\", aspect: \"钝击\", upcastBonus: false }\n  let adv = 0\n  if (ring >= 5 && lowDef) adv += 1\n  if (ring >= 6 && 目标在触及内) adv += 1\n  if (adv > 0) opts.adv = adv\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  let dis = 0\n  if (ring >= 5 && lowDef) dis += 1\n  if (ring >= 6 && 目标在触及内) dis += 1\n  const svOpts = {}\n  if (dis > 0) svOpts.dis = dis\n  if (!save(t, \"敏捷\", svOpts).ok) {\n    levelMod(t, \"物防\", ring >= 6 ? -30 : ring >= 4 ? -20 : -10)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.su-du-hu-huan",
    "name": "速度互换",
    "description": "1 环（1 附赠动作，12m，每短休次数 = 环位）：仅下一轮内你与目标的先攻检定结果值互换；非自愿目标可魅力豁免成功则互换失败；永久升环提升次数，临时升环无效。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "超能力",
      "psType": "特殊",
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
        "code": "hint(\"速度互换：1 附赠动作，12m 内你能看见的目标；仅在下一轮中你与目标的先攻检定结果值互换（请手动记录并在下一轮应用）；非自愿目标可进行魅力豁免，成功则互换失败；每短休使用次数等于该招式环位（永久升环提升次数，临时升环无效；本工具次数先按 1 次记录，请手动按环位核对）。\")\nfor (const t of targets) {\n  if (!save(t, \"魅力\").ok) hint(t.name + \" 魅力豁免失败：下一轮先攻与你互换（请手动处理）。\")\n  else hint(t.name + \" 魅力豁免成功：互换失败。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xi-qu-li-liang",
    "name": "吸取力量",
    "description": "3 环（12m）：选择目标物攻或特攻，对自己治疗 100 威力（目标该项能力强化每比 0 高 5，治疗修正 +0.2）；随后目标进行力量（物攻）或智力（特攻）豁免，失败则其该项能力变化等级减半（向下取整到 5 的倍数），自身获得等量对应能力变化等级。",
    "meta": {
      "ring": 3,
      "power": 100,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "吸取能力",
        "label": "选择吸取：物攻 / 特攻",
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
        "code": "const stat = 吸取能力 === \"特攻\" ? \"特攻\" : \"物攻\"\nhint(\"吸取力量：12m 单体；选择目标物攻或特攻，对自己治疗 100 威力（目标该项能力强化每比 0 高 5，治疗修正 +0.2）。\")\nfor (const t of targets) {\n  const boost = Math.max(0, levelOf(t, stat))\n  const mod = Math.floor(boost / 5) * 0.2\n  heal(caster, 100, { power: true, type: \"草\", modifier: mod })\n  hint(\"吸取力量：治疗 100 威力（目标「\" + stat + \"」强化 \" + boost + \" → 治疗修正 +\" + mod.toFixed(1) + \"）。\")\n  const sv = save(t, stat === \"物攻\" ? \"力量\" : \"智力\")\n  if (!sv.ok) {\n    const cur = levelOf(t, stat)\n    if (cur > 0) {\n      const next = Math.floor((cur / 2) / 5) * 5\n      const cut = cur - next\n      if (cut > 0) {\n        levelMod(t, stat, -cut)\n        levelMod(caster, stat, cut)\n        hint(t.name + \" 的「\" + stat + \"」能力变化等级由 \" + cur + \" 减半为 \" + next + \"；你获得 +\" + cut + \"（可叠加）。\")\n      }\n    } else {\n      hint(t.name + \" 没有正的「\" + stat + \"」能力变化等级可吸取。\")\n    }\n  } else {\n    hint(t.name + \" 通过了\" + (stat === \"物攻\" ? \"力量\" : \"智力\") + \"豁免，未失去能力变化等级。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xian-jing-jia-qiao",
    "name": "陷阱甲壳",
    "description": "2 环 70（4 环 120、6 环 140）火物理钝击：受触及内攻击后可用反应引爆甲壳，对触及内除你外所有目标结算；或 1 动作在 6m 内未被占据地点放置持续 1 分钟的地雷甲壳（最多 1 个，6 环 3 个且隐形），目标进入时 1.5m 内爆炸（敏捷豁免失败受伤、成功修正 -2）；4 环起敌方站在甲壳上自动豁免失败、友方伤害 -2 且自动通过豁免。",
    "meta": {
      "ring": 2,
      "power": 70,
      "elemType": "火",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "形态",
        "label": "形态：地雷（放置）/ 反应引爆 / 地雷引爆（对 1.5m 内目标结算）",
        "type": "string",
        "default": "地雷"
      },
      {
        "key": "目标在甲壳上",
        "label": "地雷引爆 4 环起：敌方目标站在甲壳占据空间上（敏捷豁免自动失败）",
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
        "code": "const p = ring >= 6 ? 140 : ring >= 4 ? 120 : 70\nif (形态 === \"反应引爆\") {\n  hint(\"陷阱甲壳·反应引爆：受到来自触及范围内的攻击后以 1 反应引爆甲壳，对触及范围内除你之外所有目标造成伤害（请选中范围内其他目标）。\")\n  for (const t of targets) {\n    if (t.code === caster.code) continue\n    const mod = ring >= 4 && isAlly(caster, t) ? -2 : 0\n    damage(t, p, { type: \"火\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  }\n} else if (形态 === \"地雷\") {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"陷阱甲壳\", radius: 0.5, center: centerPt, rounds: 10, maxPerOwner: ring >= 6 ? 3 : 1 })\n  hint(\"陷阱甲壳·地雷：在 6m 内未被占据地点放置地雷甲壳（占据 1m×1m，持续至多 1 分钟/10 回合，最多同时 \" + (ring >= 6 ? 3 : 1) + \" 个，新放置时最旧的失效）。当任意目标进入其空间时爆炸：1.5m 内所有目标敏捷豁免失败受 \" + p + \" 威力火物理钝击、成功修正 -2（4 环：站在甲壳上的敌方自动失败；友方受到伤害修正 -2 且自动通过所有豁免；6 环：甲壳隐形，1.5m 内目标需智力/感知对抗你的施法属性检定成功才发现）。触发时请再次施放并选择「地雷引爆」结算。\")\n} else {\n  hint(\"陷阱甲壳·地雷引爆：对 1.5m 内所有目标结算爆炸（请选中范围内目标）。\")\n  for (const t of targets) {\n    const ally = t.code === caster.code || isAlly(caster, t)\n    const fail = !ally && ring >= 4 && 目标在甲壳上\n    const ok = ally ? true : fail ? false : save(t, \"敏捷\").ok\n    let mod = ok ? -2 : 0\n    if (ring >= 4 && ally) mod -= 2\n    damage(t, p, { type: \"火\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ao-zhang",
    "name": "嚣张",
    "description": "3 环 75 恶物理伤害（触及，性相随武器/肢体）：自身能力变化等级总和 >0 时每比 0 高 10 伤害修正 +0.3；<0 时每比 0 低 10 伤害修正 -0.3。",
    "meta": {
      "ring": 3,
      "power": 75,
      "elemType": "恶",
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
        "code": "const stats = [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]\nlet total = 0\nfor (const st of stats) total += levelOf(caster, st)\nlet mod = 0\nif (total > 0) mod = Math.floor(total / 10) * 0.3\nelse if (total < 0) mod = -Math.floor(-total / 10) * 0.3\nhint(\"嚣张：自身能力变化等级总和 \" + total + \" → 伤害修正 \" + (mod >= 0 ? \"+\" : \"\") + mod.toFixed(1) + \"。伤害性相随攻击武器/肢体变化，请自行选择。\")\nfor (const t of targets) {\n  damage(t, 75, { type: \"恶\", modifier: mod, upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xiu-chang-zhi-jiao",
    "name": "修长之角",
    "description": "2 环 120→160 钢物理穿刺（3m，3 环 4m、6 环 6m）：视为近战攻击；3 环起不受受威胁影响、可用攻击动作、攻击原始掷骰至少为 5；6 环对目标点与你之间 1m 宽路径上目标造成伤害（修正 -2），对触及内目标与主目标命中减值无效。",
    "meta": {
      "ring": 2,
      "power": 120,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 60,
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
        "code": "const p = [0, 0, 120, 130, 130, 130, 160][ring] || 120\nhint(\"修长之角：施法距离 3m\" + (ring >= 6 ? \" / 6m\" : ring >= 3 ? \" / 4m\" : \"\") + \"；视为一次近战攻击；3 环起可用攻击动作施放、不受受威胁影响、攻击原始掷骰至少为 5；6 环请把主目标放在目标列表第一位，其余为路径上（目标点与你之间 1m 宽）的目标（伤害修正 -2）。\")\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const main = i === 0\n  const opts = { type: \"钢\", aspect: \"穿刺\", upcastBonus: false }\n  if (ring >= 3) opts.naturalFloor = 5\n  if (ring >= 6 && !main) opts.modifier = -2\n  if (ring >= 6 && (main || distance(caster, t) <= 1.5)) opts.ignoreMissPenalty = true\n  else if (ring >= 3 && main) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ying-tou-yi-ji",
    "name": "迎头一击",
    "description": "3 环（1 动作或作为借机攻击的 1 反应，触及）：敏捷豁免失败受 135 威力虫物理钝击伤害、成功修正 -2（视为近战徒手/武器普通攻击）；未通过敏捷豁免的目标受伤后额外感知豁免，失败则震慑 1 回合（每生物每长休仅一次）。",
    "meta": {
      "ring": 3,
      "power": 135,
      "elemType": "虫",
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
        "code": "hint(\"迎头一击：3 环触及；可用 1 动作，或作为借机攻击以 1 反应发动（不受环位限制）；伤害视为近战徒手或武器普通攻击，性相随武器/肢体（默认钝击）。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const r = damage(t, 135, { type: \"虫\", aspect: \"钝击\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok && r.damage > 0) {\n    if (!save(t, \"感知\").ok) {\n      status(t, \"震慑\", 1)\n      hint(t.name + \" 额外感知豁免失败：陷入震慑 1 回合（每个生物每长休只会因迎头一击震慑一次，不管来自哪个施术者，请手动确认）。\")\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.you-an-chang-di",
    "name": "幽暗场地",
    "description": "2 环（自身）：以自身为中心 30m 展开 5 层幽暗场地（5 环 10 层），持续 1 分钟；迷宫内房间影响整个房间，走廊沿走廊扩散且不进入房间。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "幽灵",
      "psType": "特殊",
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
        "code": "const layers = ring >= 5 ? 10 : 5\nenv.set(\"幽暗场地\", layers)\nlog(\"幽暗场地：以你为中心 30m 内展开 \" + layers + \" 层幽暗场地，持续 1 分钟\")\nhint(\"幽暗场地：在不可思议迷宫内，若你在房间则影响整个房间；若在走廊则沿走廊扩散计算距离且不进入房间。\")\nremind(\"幽暗场地（1 分钟）\", layers + \" 层幽暗场地持续 1 分钟（10 回合），到期请手动移除。\", { turns: 10, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-mao",
    "name": "掷锚",
    "description": "2 环 75→120 钢物理钝击（6m 受威胁，4 环 12m）：力量豁免失败视为被远程擒抱（距离 ≤ 施法距离可免费移动，超出可拖拽）；3 环起若已擒抱可附赠动作沿锁链冲向目标再造成一次（修正 -4，需 ≥3m，消耗移动力并触发借机）；5 环起冲刺不触发借机，失败目标震荡 1 回合；6 环冲刺对目标及周围 1.5m 其他生物结算（修正 -4），均体质豁免失败震荡，非主目标豁免优势。",
    "meta": {
      "ring": 2,
      "power": 75,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "3": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "沿锁链冲刺",
        "label": "3 环起：已成功远程擒抱目标后，消耗 1 附赠动作沿锁链冲向目标再造成一次效果（修正 -4）",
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
        "code": "const p = [0, 0, 75, 90, 105, 110, 120][ring] || 75\nhint(\"掷锚：6m\" + (ring >= 4 ? \" / 12m\" : \"\") + \" 单体（受威胁），造成 \" + p + \" 威力钢物理钝击；力量豁免失败视为被你远程擒抱（期间距离不超过施法距离可无额外移动力消耗移动，超过则目标被你拖拽）。\")\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const main = i === 0\n  const mod = 沿锁链冲刺 && ring >= 3 ? -4 : 0\n  const r = damage(t, p, { type: \"钢\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  if (!沿锁链冲刺) {\n    if (!save(t, \"力量\").ok) {\n      grapple(t)\n      hint(t.name + \" 力量豁免失败：视为被你远程擒抱。\")\n    }\n  } else if (ring >= 5) {\n    const svOpts = {}\n    if (ring >= 6 && !main) svOpts.adv = 1\n    if (!save(t, \"体质\", svOpts).ok) status(t, \"震荡\", 1)\n  }\n}\nif (沿锁链冲刺 && ring >= 3) {\n  resource(caster, \"bonusAction\", -1)\n  if (ring < 5) hint(\"掷锚 3/4 环冲刺：需距目标至少 3m，消耗等量移动力沿锁链冲至目标身旁，移动会触发周围目标借机攻击（修正 -4）。\")\n  else hint(\"掷锚 5 环起冲刺：移动不触发借机攻击\" + (ring >= 6 ? \"；6 环对目标及周围 1.5m 内所有其他生物（不含你）结算，修正 -4，非主目标体质豁免优势\" : \"\") + \"。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zi-ran-zhi-nu",
    "name": "自然之怒",
    "description": "3 环（自身周围 6m 所有敌方）：魅力豁免失败受 80 威力妖精特殊伤害、成功修正 -2；目标 HP 每比 0% 高 10% 伤害修正 +0.2；HP > 50% 时魅力豁免劣势。",
    "meta": {
      "ring": 3,
      "power": 80,
      "elemType": "妖精",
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
      "range": 6,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "hint(\"自然之怒：自身周围 6m 内所有敌方目标（请选中范围内敌人）；魅力豁免失败受伤，成功修正 -2；目标 HP 每高于 0% 10% 伤害修正 +0.2；HP > 50% 时魅力豁免劣势。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const svOpts = {}\n  if (t.hpRatio > 0.5) svOpts.dis = 1\n  const sv = save(t, \"魅力\", svOpts)\n  const ratioMod = Math.floor(t.hpRatio * 10) * 0.2\n  const mod = (sv.ok ? -2 : 0) + ratioMod\n  damage(t, 80, { type: \"妖精\", modifier: mod, upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.d-d-jin-gou-bi",
    "name": "DD 金勾臂（DD金勾臂）",
    "description": "1 环 80→130 恶物理钝击（3m，3 环 4m、6 环 6m）：消耗移动力直线移动到目标触及内（不招致借机）；力量属性不低于目标时攻击命中减值无效；2 环起感知豁免失败 3 层恍惚（6 环 5 层，5 环对恍惚目标豁免劣势）；4 环起可附赠动作擒抱；6 环擒抱成功后可无资源以该目标发起一次临时武器攻击。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "进行擒抱",
        "label": "4 环起：招式结束后用 1 附赠动作擒抱目标",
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
        "code": "const p = [0, 80, 85, 100, 115, 125, 130][ring] || 80\nhint(\"DD 金勾臂：向 3m\" + (ring >= 6 ? \" / 6m\" : ring >= 3 ? \" / 4m\" : \"\") + \" 内目标直线冲刺至其触及范围内（消耗等量移动力，不招致借机攻击；请手动移动棋子）；3 环起攻击不受受威胁影响。\")\nfor (const t of targets) {\n  const opts = { type: \"恶\", aspect: \"钝击\", upcastBonus: false }\n  if (caster.mod(\"力量\") >= t.mod(\"力量\")) opts.ignoreMissPenalty = true\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2) {\n    const svOpts = {}\n    if (ring >= 5 && t.hasStatus(\"恍惚\")) svOpts.dis = 1\n    if (!save(t, \"感知\", svOpts).ok) status(t, \"恍惚\", ring >= 6 ? 5 : 3)\n  }\n  if (ring >= 4 && 进行擒抱) {\n    resource(caster, \"bonusAction\", -1)\n    grapple(t)\n    hint(\"DD 金勾臂 4 环：消耗 1 附赠动作擒抱 \" + t.name + \"（5 环起对其擒抱检定具有优势；6 环若成功擒抱，本回合可不消耗资源地以该目标发起一次临时武器攻击——近战或远程均可，视为使用了 1 动作攻击，且此前不能使用其他招式/法术/种族与职业动作，也不会因擒抱目标额外消耗移动力）。\")\n  }\n}"
      }
    ]
  }
]
