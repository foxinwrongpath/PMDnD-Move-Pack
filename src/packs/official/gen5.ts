/**
 * PMDnD 官方招式包 · 第五世代（85 式）
 * 由 v2.0.0 batch-00~45 及原分类文件按《招式手册》章节归档整理。
 */
import type { MoveProgram } from '../../ir'

export const GEN5_MOVES: MoveProgram[] = [
  {
    "schema": 2,
    "id": "official.an-hei-bao-po",
    "name": "暗黑爆破",
    "description": "1 环 70→130 恶特殊（自身周围 2m，4 环 3m、6 环 5m）：感知豁免失败受伤并命中 -2 1 回合，成功修正 -2；2 环起生成 2 回合（5 环 3 回合）「幻影场」，场内你视为永久隐形（攻击/施法后消失，可 1 附赠或 1 反应重获）；3 环失败 +3 层恍惚且可选不影响队友；5 环场内移动消耗 0.5 倍；6 环对外重度遮蔽/内部 20 层光照不足。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "恶",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "不影响队友",
        "label": "3 环：本招式与幻影场不对你的队友造成影响",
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
        "name": "暗黑爆破·目眩",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": -2,
        "underAttackMdf": 0
      }
    ],
    "aim": {
      "shape": "circle",
      "range": 2,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 80, 100, 110, 120, 130][ring] || 70\nconst rad = ring >= 6 ? 5 : ring >= 4 ? 3 : 2\nhint(\"暗黑爆破：自身周围 \" + rad + \"m 范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 3 && 不影响队友 && isAlly(caster, t)) continue\n  const sv = save(t, \"感知\")\n  damage(t, p, { type: \"恶\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"暗黑爆破·目眩\", 1)\n    if (ring >= 3) status(t, \"恍惚\", 3)\n  }\n}\nif (ring >= 2) {\n  const rounds = ring >= 5 ? 3 : 2\n  const centerPt = { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }\n  zone.create({ name: \"幻影场\", radius: rad, center: centerPt, rounds: rounds, maxPerOwner: 1 })\n  hint(\"暗黑爆破：已生成「幻影场」（普通场地状态，半径 \" + rad + \"m，持续 \" + rounds + \" 回合，同一施术者最多 1 片）。场内你视为永久隐形（受击不解除，受识破隐形/妖火等影响除外；攻击、施法或使用招式后消失，可用 1 附赠动作或 1 反应重获）\" + (ring >= 5 ? \"；场内移动基础移动力消耗 0.5 倍\" : \"\") + (ring >= 6 ? \"；幻影场对外界视为重度遮蔽，内部拥有 20 层光照不足（你无视，3 环效果可让队友也无视）\" : \"\") + \"。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ba-tou",
    "name": "巴投",
    "description": "2 环（1 附赠动作，自身）：本回合内将敌方生物作为临时武器投掷时，运动对抗具有优势，投掷重量上限与投掷距离翻倍；成功投掷造成伤害修正 +1、属性变为格斗且享受格斗属性一致加成，被击中的目标无视投掷物重量直接击退并倒地，作为投掷物的生物落地体操检定直接失败并倒地（投掷友方则其落地体操自动成功）。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "格斗",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "巴投",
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
        "code": "status(caster, \"巴投\", 1)\nhint(\"巴投（本回合）：将敌方生物作为临时武器投掷时——运动对抗检定具有优势；投掷重量上限与投掷距离翻倍；投掷造成伤害修正 +1、伤害属性变为格斗并享受格斗属性一致加成；被击中的目标无视投掷物重量直接击退并倒地；作为投掷物的生物落地体操检定直接失败并倒地（若投掷的是友方，其落地体操检定自动成功）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bao-chou",
    "name": "报仇",
    "description": "3 环（每短休 3 次，触及）：135 威力一般或格斗属性的物理穿刺/特殊伤害（自选）；按队友死亡/濒死/半血等条件自动计算伤害修正（玩家方 +20 至 -12，中立方 0 至 +2）。",
    "meta": {
      "ring": 3,
      "power": 135,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 90,
      "maxCharge": 3,
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "属性",
        "label": "选择伤害属性：「一般」或「格斗」",
        "type": "string",
        "default": "格斗"
      },
      {
        "key": "类型",
        "label": "选择伤害类型：「物理」或「特殊」",
        "type": "string",
        "default": "物理"
      },
      {
        "key": "中立或敌方",
        "label": "施法者为中立或敌方角色时使用简化修正表",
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
        "code": "let n = 0\nlet dead = 0\nlet zero = 0\nlet half = 0\nlet allFull = true\nlet allAbove75 = true\nlet allAbove50 = true\nfor (const c of allCreatures()) {\n  if (c.code === caster.code || !isAlly(caster, c)) continue\n  n++\n  const isDead = c.dead || c.hp <= 0\n  if (isDead) dead++\n  if (c.hp <= 0) zero++\n  if (c.hpRatio <= 0.5) half++\n  if (c.hpRatio < 1) allFull = false\n  if (c.hpRatio <= 0.75) allAbove75 = false\n  if (c.hpRatio <= 0.5) allAbove50 = false\n}\nlet mod = 0\nif (中立或敌方) {\n  if (dead > 0) mod = 2\n  else if (zero === 1 && half >= 1) mod = 1\n  else if (allAbove50) mod = 0\n} else {\n  const team = n + 1\n  if (team >= 4 && n > 0 && dead === n) mod = 20\n  else if (team >= 3 && n > 0 && dead === n) mod = 16\n  else if (dead >= 1 && zero >= 1) mod = 12\n  else if (dead >= 1) mod = 8\n  else if (zero >= 2) mod = 6\n  else if (zero === 1) mod = 3\n  else if (half >= 2) mod = 2\n  else if (half === 1) mod = 1\n  else if (n > 0 && allFull) mod = -12\n  else if (n > 0 && allAbove75) mod = -4\n  else mod = 0\n}\nconst elem = String(属性) === \"一般\" ? \"一般\" : \"格斗\"\nconst phys = String(类型) !== \"特殊\"\nfor (const t of targets) {\n  if (phys) damage(t, 135, { type: elem, aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n  else damage(t, 135, { type: elem, modifier: mod, attack: \"特攻\", upcastBonus: false })\n}\nhint(\"报仇：按当前队友状态判定伤害修正 \" + (mod >= 0 ? \"+\" : \"\") + mod + \"（\" + elem + (phys ? \"物理穿刺\" : \"特殊\") + \"）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bao-feng",
    "name": "暴风",
    "description": "3 环 150→190 飞行特殊（每短休 1 次，6 环 5 回合冷却；12m 点半径 3m，5 环 4m）：敏捷豁免失败受伤 +2 层困惑，成功修正 -2；对困惑目标 +0.5；风力 ≥6 层时豁免劣势；4 环起生成 1 分钟暴风区域（8 层起风仅敌 / 8 层气压上升仅友，6 环 10 层）；5 环失败后力量豁免失败被拉向中心 6m。",
    "meta": {
      "ring": 3,
      "power": 150,
      "elemType": "飞行",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "区域效果",
        "label": "4 环：暴风区域效果——「起风」（仅敌方受影响，8 层；6 环 10 层）或「气压上升」（仅友方受益）",
        "type": "string",
        "default": "起风"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 150, 165, 180, 190][ring] || 150\nconst rad = ring >= 5 ? 4 : 3\nconst windUp = Number(env.get(\"气压上升\")) || 0\nconst windDown = Number(env.get(\"气压下降\")) || 0\nconst windy = windUp >= 6 || windDown >= 6\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nhint(\"暴风：12m 内指定点周围 \" + rad + \"m 半径范围内所有目标（请用瞄准点并把范围内目标选中）。\" + (windy ? \"当前风力 ≥6 层，目标敏捷豁免具有劣势。\" : \"\"))\nfor (const t of targets) {\n  const svOpts = {}\n  if (windy) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  const conf = t.hasStatus(\"困惑\") ? 0.5 : 0\n  damage(t, p, { type: \"飞行\", noAttackRoll: true, modifier: conf + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"困惑\", 2)\n    if (ring >= 5 && !save(t, \"力量\").ok) push(t, 6)\n  }\n}\nif (ring >= 4) {\n  const layers = ring >= 6 ? 10 : 8\n  const kind = String(区域效果) === \"气压上升\" ? \"气压上升\" : \"起风\"\n  zone.create({ name: \"暴风区域\", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })\n  hint(\"暴风：已生成「暴风区域」（普通场地状态，半径 \" + rad + \"m，持续 1 分钟，同一施术者最多 1 片）。区域内视为拥有 \" + layers + \" 层「\" + kind + \"」：\" + (kind === \"起风\" ? \"只有敌方生物会受到该状态的负面影响\" : \"只有友方生物才能享受该状态的正面影响\") + \"。\")\n}\nif (ring >= 5) hint(\"5 环：未通过敏捷豁免的目标若力量豁免失败，则被暴风中心吸引向中心强制位移 6m（不会越过中心，停留在最近的未被占据位置）。\")\nif (ring >= 6) {\n  setCooldown(caster, moveName, 5)\n  hint(\"6 环：本招式不受每短休一次限制，改为 5 回合冷却（已设置冷却 5 回合）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bao-zha-tou-tu-ji",
    "name": "爆炸头突击",
    "description": "1 环 115→200 一般物理钝击（触及）：命中后自身受同威力反伤（修正 -4）；2 环敏捷豁免成功免自伤；3 环命中额外对周围 1.5m（5 环 2.5m）其他目标造成同威力力场物理伤害（修正 -2）；4 环自豁免优势且成功获得同威力护盾（一般体质，修正 -2）；6 环豁免成功时冲击波内友方改为获护盾（一般魅力），可选伤害修正 -1 换自豁免自动成功。",
    "meta": {
      "ring": 1,
      "power": 115,
      "elemType": "一般",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "减伤换自动成功",
        "label": "6 环：本招式伤害修正 -1，你对本招式的敏捷豁免自动成功",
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
        "code": "const p = [0, 115, 130, 155, 175, 190, 200][ring] || 115\nconst rad = ring >= 5 ? 2.5 : 1.5\nconst autoSave = ring >= 6 && 减伤换自动成功\nconst mod = autoSave ? -1 : 0\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const r = damage(t, p, { type: \"一般\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  let selfSaved = autoSave\n  if (ring >= 2) {\n    const svOpts = {}\n    if (ring >= 4) svOpts.adv = 1\n    if (!selfSaved) selfSaved = save(caster, \"敏捷\", svOpts).ok\n  }\n  if (ring >= 2 && selfSaved) {\n    if (ring >= 4) {\n      shield(caster, p, { power: true, type: \"一般\", mod: \"体质\", modifier: -2 })\n      hint(\"爆炸头突击：\" + t.name + \" 命中，你对反作用力的敏捷豁免成功 → 获得 \" + p + \" 威力护盾（一般，体质，修正 -2）。\")\n    } else {\n      hint(\"爆炸头突击：\" + t.name + \" 命中，敏捷豁免成功 → 免除本次反作用力伤害。\")\n    }\n  } else {\n    damage(caster, p, { type: \"一般\", aspect: \"钝击\", noAttackRoll: true, modifier: mod - 4, upcastBonus: false })\n    hint(\"爆炸头突击：命中 \" + t.name + \"，自身受到 \" + p + \" 威力反伤（修正 -4）。\")\n  }\n  if (ring >= 3) {\n    for (const o of targets) {\n      if (o.code === caster.code || o.code === t.code) continue\n      if (ring >= 6 && selfSaved && isAlly(caster, o)) {\n        shield(o, p, { power: true, type: \"一般\", mod: \"魅力\", modifier: -2 })\n      } else {\n        damage(o, p, { type: \"力场\", aspect: \"钝击\", modifier: -2, upcastBonus: false })\n      }\n    }\n    hint(\"冲击波：\" + t.name + \" 周围 \" + rad + \"m 内除你与目标外的所有目标（列表中其余目标）受到 \" + p + \" 威力力场物理伤害（修正 -2）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bei-ke-ren",
    "name": "贝壳刃",
    "description": "2 环 110→175（水物理挥砍，触及，1 动作）：敏捷豁免失败物防 -20；4 环目标物防等级 ≤ -10 改 -30；5 环 ≤ -30 改可叠物防 -10；6 环目标物防等级每低 20 攻击 +1 优势；3 环起可用攻击动作施放。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "水",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  const lv = levelOf(t, \"物防\")\n  const opts = { type: \"水\", aspect: \"挥砍\", upcastBonus: false }\n  if (ring >= 6 && lv < 0) opts.adv = Math.floor(-lv / 20)\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"敏捷\").ok) {\n    if (ring >= 5 && lv <= -30) {\n      levelMod(t, \"物防\", -10)\n      hint(\"贝壳刃 5 环：\" + t.name + \" 物防等级已 ≤ -30，改为叠加物防 -10。\")\n    } else if (ring >= 4 && lv <= -10) {\n      levelMod(t, \"物防\", -30)\n    } else {\n      levelMod(t, \"物防\", -20)\n    }\n  }\n}\nhint(\"贝壳刃视为一次近战武器攻击\" + (ring >= 3 ? \"；3 环起可用攻击动作施放\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-dong-fu-te",
    "name": "冰冻伏特",
    "description": "3 环（1 附赠动作 + 每环位 15 PP，专注至多 2 回合）：获得「寒电蓄力」1 回合；专注中且无寒电蓄力时可用「冰冻伏特：攻击」并结束专注；4 环起专注开始时获 130（6 环 175）威力冰/体质护盾，专注结束时消失；护盾存在时对本法术专注豁免具有优势。",
    "meta": {
      "ring": 3,
      "power": 130,
      "elemType": "冰",
      "costPP": 45
    },
    "params": [],
    "vars": [
      {
        "key": "护盾值",
        "label": "本次冰冻伏特护盾威力",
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
        "name": "寒电蓄力",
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
        "code": "concentrate(caster)\nstatus(caster, \"寒电蓄力\", 1)\nif (ring >= 4) {\n  const sp = ring >= 6 ? 175 : 130\n  shield(caster, sp, { power: true, type: \"冰\", mod: \"体质\" })\n  vars.护盾值 = sp\n  hint(\"冰冻伏特：给予自身 \" + sp + \" 威力护盾（冰，体质），专注结束时消失；护盾存在时你对本招式的专注豁免具有优势（包括一次攻击击破护盾时的那次豁免）。\")\n} else {\n  vars.护盾值 = 0\n}\nhint(\"冰冻伏特：1 附赠动作 + 每环位 15 PP，专注至多 2 回合；已获得 1 回合「寒电蓄力」。当你专注且不具有寒电蓄力时，可使用对应环位的「冰冻伏特：攻击」（同施法关键属性）并结束专注。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  const sp = Number(vars.护盾值) || 0\n  if (sp > 0) {\n    removeShield(caster, sp)\n    vars.护盾值 = 0\n    hint(\"冰冻伏特专注结束：已移除对应护盾。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-dong-fu-te-gong-ji",
    "name": "冰冻伏特：攻击",
    "description": "3 环（1 动作，6m）：90→120 冰物理钝击 + 70→120 电物理钝击（升环各 +10，4 环起两部分相同）；消耗等量移动力移动至目标身旁且不招致借机攻击；不受受威胁状态影响；受到伤害目标体质豁免失败获 5 层寒冷与 5 层麻痹（5 环 10+10，且豁免成功也得 5+5）。",
    "meta": {
      "ring": 3,
      "power": 90,
      "elemType": "冰",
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
        "code": "const pIce = 90 + 10 * (ring - 3)\nconst pEle = ring >= 4 ? 100 + 10 * (ring - 4) : 70\nfor (const t of targets) {\n  const a = damage(t, pIce, { type: \"冰\", aspect: \"钝击\", ignoreMissPenalty: true, upcastBonus: false })\n  const b = damage(t, pEle, { type: \"电\", aspect: \"钝击\", ignoreMissPenalty: true, upcastBonus: false })\n  if (a.hit || b.hit) {\n    const fail = !save(t, \"体质\").ok\n    const layers = fail ? (ring >= 5 ? 10 : 5) : (ring >= 5 ? 5 : 0)\n    if (layers > 0) {\n      status(t, \"寒冷\", layers)\n      status(t, \"麻痹\", layers)\n    }\n  }\n}\nhint(\"冰冻伏特：攻击时消耗等量移动力移动至目标身旁（不触发目标的借机攻击）；本招式不受受威胁状态影响；若目标为 5 环以下且体质豁免成功，则不获得寒冷/麻痹。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-feng-shi-jie",
    "name": "冰封世界",
    "description": "3 环 80→110 冰特殊（自身周围 3m，体质豁免失败受伤并移动力 -2m 1 回合，成功修正 -2 且不减速）：制造半径 60m 天气「冰封世界」2 层（最多 10 层，每轮开始 -1 层）；可选保持专注至多 10 回合，期间每回合可用 1 附赠动作（不耗 PP）再制造 1 层；4 环起范围内生物每回合开始 +1 层寒冷；5 环起专注期间不衰减；6 环改 +floor(层数/2) 至少 1 层，敌方 ≥10 层再获寒冷需体质豁免失败进入冻结。",
    "meta": {
      "ring": 3,
      "power": 80,
      "elemType": "冰",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "保持专注",
        "label": "施放前选择保持专注（至多 10 回合；期间每回合可用 1 附赠动作再制造 1 层冰封世界）",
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
        "name": "冰封寒滞",
        "accumulate": false,
        "stack": 1,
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
      "shape": "circle",
      "range": 3,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 80, 90, 100, 110][ring] || 80\nif (保持专注) {\n  concentrate(caster)\n  hint(\"冰封世界：专注至多 10 回合；专注期间每回合可用 1 附赠动作（不消耗 PP）向周围再散发寒气制造 1 层冰封世界，也可常规施放本招式。\")\n}\nenv.set(\"冰封世界\", 2)\nfor (const t of targets) {\n  const sv = save(t, \"体质\")\n  damage(t, p, { type: \"冰\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(t, \"冰封寒滞\", 1)\n}\nhint(\"冰封世界：半径 60m 天气「冰封世界」2 层（最多 10 层，每轮开始时 -1 层；迷宫房间内范围为整个房间）；范围内获得等层数气温下降且寒冷不自然衰减；4 环起范围内所有生物（含你和队友）每回合开始 +1 层寒冷；5 环起专注期间层数不自然衰减；6 环起每回合开始改为获得 floor(层数/2) 至少 1 层寒冷，且敌方回合开始已有 ≥10 层寒冷时再获寒冷需体质豁免失败进入冻结（寒冷仍按叠加上限处理）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-xi",
    "name": "冰息",
    "description": "1 环 60→110 冰特殊（面前 3m 锥状，2 环 4m、4 环 5m）：敏捷豁免失败受伤、成功修正 -2；3 环起受伤目标额外体质豁免失败 +3 层寒冷（6 环 5 层）；5 环起暴击则目标后续体质豁免劣势且成功也 +2 层寒冷；6 环可改为不造成伤害的寒流模式（体质豁免 -2 劣势失败 10 层寒冷并追加寒冷转冻结豁免 DC=层数+15）。",
    "meta": {
      "ring": 1,
      "power": 60,
      "elemType": "冰",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "寒流模式",
        "label": "6 环：不造成伤害，改为强化寒冷（体质豁免 -2 劣势，失败 10 层寒冷并追加寒冷转冻结豁免）",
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
        "code": "const p = [0, 60, 70, 80, 90, 100, 110][ring] || 60\nhint(\"冰息：面前 \" + (ring >= 4 ? \"5m\" : ring >= 2 ? \"4m\" : \"3m\") + \" 锥状范围内所有目标（请选中范围内目标）。\")\nif (ring >= 6 && 寒流模式) {\n  for (const t of targets) {\n    const sv = save(t, \"体质\", { dis: 2 })\n    if (!sv.ok) {\n      status(t, \"寒冷\", 10)\n      if (!save(t, \"体质\", { dc: 25 }).ok) hint(t.name + \"：寒冷转化为冻结的体质豁免（DC=寒冷层数+15=25）失败 → 进入冻结状态（请手动处理；层数不足 20 时寒冷全部消失）。\")\n    }\n  }\n  hint(\"冰息（6 环寒流模式）：不造成伤害；目标体质豁免具有 -2 劣势，失败获得 10 层寒冷（叠加一般上限 10 层），并追加一次寒冷转冻结的体质豁免（DC=层数+15）。\")\n} else {\n  for (const t of targets) {\n    const sv = save(t, \"敏捷\")\n    const r = damage(t, p, { type: \"冰\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n    if (!sv.ok && ring >= 3) {\n      if (!save(t, \"体质\").ok) status(t, \"寒冷\", ring >= 6 ? 5 : 3)\n    }\n    if (ring >= 5 && r.crit) hint(t.name + \"：本招式产生暴击 → 其接下来的体质豁免具有劣势，且即使通过也获得 2 层寒冷（请手动追加）。\")\n  }\n  hint(\"冰息：手册注明本招式攻击具有 +2 优势（豁免类招式，请由 DM 裁定为攻击方有利；全自动结算按标准豁免进行）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-zhu-zhui-ji",
    "name": "冰柱坠击",
    "description": "3 环 120→160 冰物理穿刺（3m）：感知豁免失败 +3 层畏缩（5 环 5 层），对畏缩目标伤害修正 +0.5；4 环起额外体质豁免失败 +2 层流血（上限 10）；6 环力量施法：额外力量豁免失败钉地（倒地 + 1 分钟束缚）；6 环敏捷施法：改为四根冰柱各 -6 修正，流程结束各一次感知/敏捷豁免叠 3 层/次。",
    "meta": {
      "ring": 3,
      "power": 120,
      "elemType": "冰",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "施法属性",
        "label": "6 环：选择施法属性——「力量」钉地 / 「敏捷」四根冰柱",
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
        "code": "const p = [0, 0, 0, 120, 135, 145, 160][ring] || 120\nconst four = ring >= 6 && String(施法属性) === \"敏捷\"\nfor (const t of targets) {\n  if (four) {\n    let hits = 0\n    for (let i = 0; i < 4; i++) {\n      const r = damage(t, p, { type: \"冰\", aspect: \"穿刺\", modifier: -6, upcastBonus: false })\n      if (r.hit) hits++\n    }\n    if (hits > 0) {\n      if (!save(t, \"感知\").ok) status(t, \"畏缩\", 3 * hits)\n      if (!save(t, \"敏捷\").ok) status(t, \"流血\", Math.min(10, 3 * hits))\n    }\n    hint(\"冰柱坠击（6 环敏捷分支）：四根冰柱投向同一目标、分别投掷攻击掷骰（每根伤害修正 -6）；体质与感知豁免在攻击流程结束时各进行一次——感知失败则每次冰柱伤害各 +3 层畏缩，敏捷失败则每次冰柱伤害各 +3 层流血（流血上限 10，请手动核对）。\")\n  } else {\n    const mod = t.hasStatus(\"畏缩\") ? 0.5 : 0\n    damage(t, p, { type: \"冰\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n    if (!save(t, \"感知\").ok) status(t, \"畏缩\", ring >= 5 ? 5 : 3)\n    if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"流血\", 2)\n    if (ring >= 6 &&!four && String(施法属性) !== \"敏捷\" && !save(t, \"力量\").ok) {\n      status(t, \"倒地\", 1)\n      status(t, \"束缚\", 10)\n      hint(t.name + \"：被冰锥钉在地上——倒地 + 束缚 1 分钟；束缚期间力量技术检定与力量豁免具有劣势；被束缚者每回合开始可力量豁免解除束缚（不解除倒地），队友可用协助动作进行力量对抗（对抗施法者施法关键属性检定）或让其再豁免一次。\")\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bo-ming",
    "name": "搏命",
    "description": "4 环（触及，每环位 0 PP）：仅在濒死状态可用；0 HP 回合开始死亡豁免前用 1 动作，或目标进入触及范围时用 1 反应，造成 150 威力格斗物理伤害；使用后记一次失败的死亡豁免（若伤势稳定则失去稳定，无需再进行回合开始的死亡豁免）。",
    "meta": {
      "ring": 4,
      "power": 150,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 0
    },
    "params": [
      {
        "key": "反应施放",
        "label": "以 1 个反应施放（目标进入你的触及范围时）",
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
        "code": "resource(caster, 反应施放 ? \"reaction\" : \"action\", -1)\nif (Number(caster.hp) > 0) hint(\"搏命：只能在你处于濒死状态（0 HP）时使用；即使濒死也能使用本招式。\")\nfor (const t of targets) {\n  damage(t, 150, { type: \"格斗\", upcastBonus: false })\n}\nhint(\"搏命（\" + (反应施放 ? \"1 反应\" : \"1 动作 + 每环位 0 PP\") + \"）：使用后记一次失败的死亡豁免；若此时处于伤势稳定则失去伤势稳定，但不需要再进行一次回合开始的死亡豁免。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chi-lun-fei-pan",
    "name": "齿轮飞盘",
    "description": "1 环（钢物理挥砍，6m 受威胁，4 环 12m，1 动作）：掷 2 枚齿轮各 45→80 威力；2 环同一目标受 ≥2 次伤害则敏捷豁免失败束缚 2 回合；3 环每次伤害敏捷失败移动力 -4m 1 回合；5 环附赠多掷 1 枚（修正 -1）；6 环束缚目标回合开始受 150 钢物理挥砍状态伤害。",
    "meta": {
      "ring": 1,
      "power": 45,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "附赠多掷",
        "label": "5 环：额外使用 1 附赠动作多掷 1 枚齿轮（伤害修正 -1）",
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
        "code": "const p = [0, 45, 50, 60, 70, 75, 80][ring] || 45\nif (targets.length > 0) {\n  const main = targets[0]\n  let hits = 0\n  for (let i = 0; i < 2; i++) {\n    const r = damage(main, p, { type: \"钢\", aspect: \"挥砍\", upcastBonus: false })\n    if (r.hit || r.damage > 0) hits += 1\n    if (ring >= 3 && !save(main, \"敏捷\").ok) hint(\"齿轮飞盘 3 环：\" + main.name + \" 移动力 -4m 1 回合（请手动处理）。\")\n  }\n  if (ring >= 5 && 附赠多掷) {\n    resource(caster, \"bonusAction\", -1)\n    const r3 = damage(main, p, { type: \"钢\", aspect: \"挥砍\", modifier: -1, upcastBonus: false })\n    if (r3.hit || r3.damage > 0) hits += 1\n  }\n  if (ring >= 2 && hits >= 2 && !save(main, \"敏捷\").ok) status(main, \"束缚\", 2)\n}\nif (ring >= 6) hint(\"6 环：处于本招式束缚状态的目标每回合开始时（先于解除检定）受 150 威力钢物理挥砍状态伤害。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.chong-zhi-di-kang",
    "name": "虫之抵抗",
    "description": "1 环（12m 受威胁，1 反应）：受到敌方攻击后对攻击者造成 50 威力虫特殊伤害，感知豁免失败其特攻 -20；升环每环豁免 DC +1。",
    "meta": {
      "ring": 1,
      "power": 50,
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
        "code": "resource(caster, \"reaction\", -1)\nhint(\"虫之抵抗：1 反应（在你受到一次来自敌方的攻击后），对 12m 内攻击者使用。\")\nfor (const t of targets) {\n  damage(t, 50, { type: \"虫\", upcastBonus: false })\n  if (!save(t, \"感知\").ok) levelMod(t, \"特攻\", -20)\n}\nif (ring > 1) hint(\"升环：本招式豁免 DC 每环 +1（当前 +\" + (ring - 1) + \"）。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && caster.currentReaction > 0) {\n  hint(\"即将受到攻击：受击后如需消耗反应使用「虫之抵抗」（反击 12m 内攻击者并降特攻），请主动施放。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-sheng-pao-xiao",
    "name": "大声咆哮",
    "description": "1 环 75→170 恶特殊（自身周围 3m，4 环 4m、6 环 6m）：能听见声音的目标感知豁免失败受伤并特攻 -20（5 环 -30），成功或智力 ≤4 不受影响；2 环可让友方自动通过；3 环受伤目标额外感知豁免失败 +3 层恍惚；6 环成功或智力 ≤4 改为受伤修正 -2 且特攻 -15，并可令友方不受影响。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "恶",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "友方自动通过",
        "label": "2 环起：范围内友方自动通过本次感知豁免",
        "type": "bool",
        "default": false
      },
      {
        "key": "友方不受影响",
        "label": "6 环：友方不受本招式任何影响",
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
        "code": "const p = [0, 75, 105, 130, 140, 155, 170][ring] || 75\nconst drop = ring >= 5 ? 30 : 20\nconst rad = ring >= 6 ? 6 : ring >= 4 ? 4 : 3\nhint(\"大声咆哮：自身周围 \" + rad + \"m 内所有能听见声音的生物（含友方，请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const ally = isAlly(caster, t)\n  if (ally && ((ring >= 2 && 友方自动通过) || (ring >= 6 && 友方不受影响))) continue\n  const lowInt = (Number(t.attr(\"智力\")) || 0) <= 4\n  const sv = save(t, \"感知\")\n  if (sv.ok || lowInt) {\n    if (ring >= 6) {\n      damage(t, p, { type: \"恶\", noAttackRoll: true, modifier: -2, upcastBonus: false })\n      levelMod(t, \"特攻\", -15)\n    }\n    continue\n  }\n  damage(t, p, { type: \"恶\", noAttackRoll: true, upcastBonus: false })\n  levelMod(t, \"特攻\", -drop)\n  if (ring >= 3 && !save(t, \"感知\").ok) status(t, \"恍惚\", 3)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dan-chun-guang-shu",
    "name": "单纯光束",
    "description": "2 环（12m）：魅力豁免失败获得「单纯」状态 1 分钟；期间目标每次受到能力变化等级的直接上升或下降时，幅度（绝对值）增加 10。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "单纯",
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
        "code": "for (const t of targets) {\n  if (t.code !== caster.code && !isAlly(caster, t)) {\n    if (save(t, \"魅力\").ok) { hint(t.name + \" 魅力豁免成功：不受单纯光束影响。\"); continue }\n  }\n  status(t, \"单纯\", 10)\n  hint(t.name + \" 获得「单纯」状态 1 分钟：期间每次受到能力变化等级的直接上升或下降时，上升与下降的幅度（绝对值）均增加 10（请手动在每次能力变化时额外多施加 10 层）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-qiu",
    "name": "电球",
    "description": "1 环 70→140 电特殊（12m 受威胁）：与目标敏捷对抗检定成功则本招式命中减值无效；2 环起攻击被突袭目标自动暴击；3 环体质豁免失败 +3 层麻痹；4 环先攻靠前伤害修正 +0.5；5 环先攻靠前或敏捷高于目标 +0.5；6 环两者同时存在叠加，且对抗成功额外麻痹 floor(敏捷调整值/2) 层。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "敏捷对抗成功",
        "label": "与目标的敏捷对抗检定成功（本招式命中减值无效）",
        "type": "bool",
        "default": false
      },
      {
        "key": "先攻靠前",
        "label": "你的先攻顺序在目标之前",
        "type": "bool",
        "default": false
      },
      {
        "key": "目标被突袭",
        "label": "2 环：目标被突袭（自动暴击）",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nfor (const t of targets) {\n  const dexHigher = Number(caster.attr(\"敏捷\")) > Number(t.attr(\"敏捷\"))\n  let mod = 0\n  if (ring >= 6) mod = (先攻靠前 ? 0.5 : 0) + (dexHigher ? 0.5 : 0)\n  else if (ring >= 5) mod = 先攻靠前 || dexHigher ? 0.5 : 0\n  else if (ring >= 4) mod = 先攻靠前 ? 0.5 : 0\n  const opts = { type: \"电\", modifier: mod, upcastBonus: false }\n  if (敏捷对抗成功) opts.ignoreMissPenalty = true\n  if (ring >= 2 && 目标被突袭) opts.tags = [\"突袭自动暴击\"]\n  damage(t, p, opts)\n  if (ring >= 3) {\n    if (!save(t, \"体质\").ok) {\n      let layers = 3\n      if (ring >= 6 && 敏捷对抗成功) layers += Math.max(0, Math.floor((Number(caster.mod(\"敏捷\")) || 0) / 2))\n      status(t, \"麻痹\", layers)\n    }\n  }\n}\nif (ring >= 2 && 目标被突袭) hint(\"2 环：目标被突袭 → 本招式自动暴击（请手动确认暴击结算）。\")\nif (ring >= 2) hint(\"2 环起施法关键属性可选 敏捷/智力/感知/魅力。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-wang",
    "name": "电网",
    "description": "3 环 90 电特殊（6m 受威胁）：敏捷豁免失败受伤并进入 1 分钟电气束缚（「电网」）；被束缚者每回合开始力量豁免，失败受 50 威力电特殊状态伤害并 +3 层麻痹，成功解除（队友可用协助动作力量对抗或令其再豁免，失败同样受伤害与麻痹）。",
    "meta": {
      "ring": 3,
      "power": 90,
      "elemType": "电",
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
        "name": "电网",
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
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  if (t.code === caster.code) continue\n  if (save(t, \"敏捷\").ok) continue\n  damage(t, 90, { type: \"电\", noAttackRoll: true, upcastBonus: false })\n  status(t, \"电网\", 10)\n  hint(t.name + \" 被电网束缚 1 分钟：每回合开始可力量豁免解除，失败受 50 威力电特殊状态伤害并 +3 层麻痹；队友可用协助动作力量对抗（对抗施法者施法关键属性检定）或令其再豁免，检定失败同样受上述伤害与麻痹。\")\n}"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && target.hasStatus(\"电网\")) {\n  const svOpts = { dc: moveDC() }\n  if (save(target, \"力量\", svOpts).ok) {\n    removeStatus(target, \"电网\")\n    log(target.name + \" 挣脱了电网\")\n  } else {\n    damage(target, 50, { type: \"电\", noAttackRoll: true, upcastBonus: false })\n    status(target, \"麻痹\", 3)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.die-wu",
    "name": "蝶舞",
    "description": "2 环（每短休 1 次，4 环 2 次；1 动作 + 3m 移动力）：特攻、特防 +35（6 环 +45），1 分钟内移动力 +2m（6 环 +4m）；3 环期间可附赠撤离；5 环期间每回合可附赠飞行至多 6m（消耗移动力、会招致借机、需着陆），6 环不招致借机且可附赠回避。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "虫",
      "psType": "特殊",
      "costPP": 60,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
      },
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [
      {
        "key": "蝶舞加成",
        "label": "本次蝶舞提供的特攻/特防加值",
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
        "name": "蝶舞",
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
        "name": "蝶舞·高阶",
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
        "code": "const b = ring >= 6 ? 45 : 35\nconst st = ring >= 6 ? \"蝶舞·高阶\" : \"蝶舞\"\nif (Number(vars.蝶舞加成) > 0) {\n  levelMod(caster, \"特攻\", -Number(vars.蝶舞加成))\n  levelMod(caster, \"特防\", -Number(vars.蝶舞加成))\n}\nlevelMod(caster, \"特攻\", b)\nlevelMod(caster, \"特防\", b)\nvars.蝶舞加成 = b\nstatus(caster, st, 10)\nhint(\"蝶舞：特攻、特防 +\" + b + \"（持续 1 分钟，已用 \" + st + \" 10 回合标记），移动力 +\" + (ring >= 6 ? \"4\" : \"2\") + \"m。\" + (ring >= 3 ? \"3 环：期间可用附赠动作撤离。\" : \"\") + (ring >= 5 ? \"5 环：期间每回合一次可用附赠动作飞行至多 6m（消耗等量移动力，需着陆\" + (ring >= 6 ? \"，不招致借机攻击并可附赠回避\" : \"，会招致借机攻击\") + \"）。\" : \"\"))"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && (statusName === \"蝶舞\" || statusName === \"蝶舞·高阶\")) {\n  const b = Number(vars.蝶舞加成) || 0\n  if (b > 0) {\n    levelMod(target, \"特攻\", -b)\n    levelMod(target, \"特防\", -b)\n  }\n  vars.蝶舞加成 = 0\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-ye-chong-ji",
    "name": "毒液冲击",
    "description": "3 环 65（6 环 85）毒特殊（12m 受威胁）：目标每有 1 层中毒伤害修正 +0.2（剧毒视为 20 层），每有 1 种「被下毒」状态 +1，总加成上限 +4（6 环 +8）。",
    "meta": {
      "ring": 3,
      "power": 65,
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
        "code": "const p = ring >= 6 ? 85 : 65\nconst cap = ring >= 6 ? 8 : 4\nfor (const t of targets) {\n  const pos = (Number(t.status(\"中毒\")) || 0) + ((Number(t.status(\"剧毒\")) || 0) > 0 ? 20 : 0)\n  let m = 0.2 * pos\n  if (t.hasStatus(\"被下毒\")) m += 1\n  const mod = Math.min(cap, m)\n  damage(t, p, { type: \"毒\", modifier: mod, upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fang-shou-ping-fen",
    "name": "防守平分",
    "description": "2 环（超能力，12m，1 动作）：选择物防或特防，将你与目标该项能力变化等级相加后平分（向下取整，再朝各自基准方向取 5 的倍数）；非自愿目标魅力豁免成功则平分失败；升环每环豁免 DC +1。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "能力",
        "label": "选择物防或特防",
        "type": "string",
        "default": "物防"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const stat = 能力 === \"特防\" ? \"特防\" : \"物防\"\nconst a = levelOf(caster, stat)\nfor (const t of targets) {\n  if (!save(t, \"魅力\", { dc: moveDC() + Math.max(0, ring - 2) }).ok) {\n    const b = levelOf(t, stat)\n    const avg = Math.floor((a + b) / 2)\n    const bc = levelBaseOf(caster, stat)\n    const bt = levelBaseOf(t, stat)\n    let vc = avg\n    let vt = avg\n    let g1 = 0\n    while (vc % 5 !== 0 && g1 < 10) { if (vc > bc) vc -= 1; else vc += 1; g1 += 1 }\n    let g2 = 0\n    while (vt % 5 !== 0 && g2 < 10) { if (vt > bt) vt -= 1; else vt += 1; g2 += 1 }\n    levelMod(caster, stat, vc - a)\n    levelMod(t, stat, vt - b)\n    hint(\"防守平分（\" + stat + \"）：你 \" + a + \" → \" + vc + \"，\" + t.name + \" \" + b + \" → \" + vt + \"。\")\n  } else {\n    hint(\"防守平分：\" + t.name + \" 通过魅力豁免，平分失败。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fen-nu-fen",
    "name": "愤怒粉",
    "description": "2 环附赠（触及；3 环 3m）：感知豁免失败进入「恼怒」（2 回合，5 环 1 分钟）：优先用威力最高招式攻击你、对你伤害修正 +1、每个动作 +1 攻击拆解（6 环取消）、智力豁免劣势/感知豁免优势、不受魅惑恐慌畏缩行动限制、三类状态 +2 抗性；4 环命中降低 2+施法调整值一半（至少 2）；5 环成功则下次本招式豁免额外 -1 劣势；6 环可用 1 动作向 3m 锥状所有敌方撒粉（豁免劣势）。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "虫",
      "costPP": 60
    },
    "params": [
      {
        "key": "群体撒粉",
        "label": "6 环：改用 1 个动作向前方 3m 锥状范围内所有敌方撒粉（所有目标感知豁免劣势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "施法调整值",
        "label": "4 环：施法关键属性调整值（用于计算命中降低 2 + 调整值一半，向下取整，至少 2）",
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
        "name": "恼怒",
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
        "code": "const dur = ring >= 5 ? 10 : 2\nconst group = ring >= 6 && 群体撒粉\nconst drop = Math.max(2, 2 + Math.floor((Number(施法调整值) || 0) / 2))\nhint(\"愤怒粉：\" + (group ? \"6 环群体模式——前方 3m 锥状范围内所有敌方（请选中范围内敌人），其感知豁免具有劣势。\" : \"触及内单体目标（3 环起 3m）。\"))\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (group && isAlly(caster, t)) continue\n  const svOpts = {}\n  if (group) svOpts.dis = 1\n  if (!save(t, \"感知\", svOpts).ok) {\n    status(t, \"恼怒\", dur)\n    if (ring >= 4) attrMod(t, \"命中\", -drop)\n    hint(t.name + \" 进入「恼怒」\" + dur + \" 回合：必须优先使用威力最高的招式/法术攻击你（无法攻击时用尽移动力沿安全路线靠近）；对你造成的伤害修正 +1；\" + (ring >= 6 ? \"不获得额外攻击动作\" : \"每个动作可多拆 1 个攻击动作\") + \"；智力豁免劣势、感知豁免优势；不受魅惑/恐慌/畏缩的行动限制（不直接移除状态）；获得迷离/魅惑、恍惚/恐慌、畏缩/震慑 +2 抗性\" + (ring >= 4 ? \"；命中 -\" + drop : \"\") + \"；每回合开始可再感知豁免解除（被附加后的第一个自身回合不可）。\")\n  } else if (ring >= 5) {\n    hint(t.name + \" 感知豁免成功：5 环起其对下次本招式的感知豁免具有额外 -1 劣势（持续 1 回合）。\")\n  }\n}\nhint(\"愤怒粉：每个角色同时只能被一个嘲讽类效应影响；与庇护术等阻止接触/攻击的效应不能共存；不被发现地使用时改为剧情心烦意乱效果（由 DM 裁定）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.feng-kuang-fu-te",
    "name": "疯狂伏特",
    "description": "3 环 175→200 电物理钝击（触及）：命中后自身受同威力无属性物理钝击反伤（修正 -4，不重掷）；4 环可每回合一次发动狂乱攻击（本回合所有攻击优势，直到下回合开始你受的所有攻击也优势）；5/6 环 HP≤50% 时伤害修正 +1/+2（含反伤）；6 环暴击时目标体质豁免失败完全麻痹 1 回合（HP≤50% 时豁免劣势）。",
    "meta": {
      "ring": 3,
      "power": 175,
      "elemType": "电",
      "psType": "物理",
      "costPP": 90
    },
    "params": [
      {
        "key": "狂乱攻击",
        "label": "4 环：本回合发动狂乱攻击（你本回合所有攻击优势，直到下回合开始你受到的所有攻击也优势）",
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
        "code": "const p = [0, 0, 0, 175, 175, 190, 200][ring] || 175\nconst lowHp = caster.hpRatio <= 0.5\nconst bonus = ring >= 6 ? (lowHp ? 2 : 0) : ring >= 5 ? (lowHp ? 1 : 0) : 0\nif (ring >= 4 && 狂乱攻击) {\n  nextAttackMod(caster, { adv: 1, uses: 1 })\n  hint(\"4 环狂乱攻击：本回合你的所有攻击具有优势，直到你下一回合开始前你受到的所有攻击也具有优势（可与狂战士类似特性叠加）。\")\n}\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"电\", aspect: \"钝击\", modifier: bonus, upcastBonus: false })\n  if (!r.hit) continue\n  damage(caster, p, { type: \"无属性\", aspect: \"钝击\", noAttackRoll: true, modifier: bonus - 4, upcastBonus: false })\n  hint(\"疯狂伏特：命中 \" + t.name + \"，自身受到 \" + p + \" 威力无属性物理钝击反伤（修正 \" + (bonus - 4) + \"）。\")\n  if (ring >= 6 && r.crit) {\n    const svOpts = {}\n    if (lowHp) svOpts.dis = 1\n    if (!save(t, \"体质\", svOpts).ok) status(t, \"完全麻痹\", 1)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fu-te-ti-huan",
    "name": "伏特替换",
    "description": "2 环 110→175 电物理钝击（触及）：使用后可立即不招致借机攻击移动最多 3m（不额外消耗移动力）；3 环可改为附赠动作特殊跳跃；4 环敏捷豁免失败 3 层麻痹；5 环后获撤离效果 2 回合；6 环可作为反应在触及内目标即将攻击你时使用（伤害修正 -4，朝反方向移动最多 3m）。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "电",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "6": ["action", "reaction"]
      }
    },
    "params": [
      {
        "key": "反应反击",
        "label": "6 环：作为反应反击本次攻击（伤害修正 -4）",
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
        "name": "伏特替换·撤离",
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
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nconst mod = ring >= 6 && 反应反击 ? -4 : 0\nhint(\"伏特替换：触及单体\" + (ring >= 6 ? \"；可作为反应在触及内目标即将攻击你时使用（伤害修正 -4，随后朝攻击方向反方向移动最多 3m，消耗下回合等量移动力，2 回合冷却）\" : \"\") + \"；使用后可立即不招致借机攻击地移动最多 3m（不额外消耗移动力，效果不可叠加；3 环起可改为附赠动作特殊跳跃并延长 3m，跳跃移动力消耗 -3m；请手动移动）。\")\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"电\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (ring >= 4 && r.hit && !save(t, \"敏捷\").ok) status(t, \"麻痹\", 3)\n}\nif (ring >= 5) status(caster, \"伏特替换·撤离\", 2)"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fu-zhu-li-liang",
    "name": "辅助力量",
    "description": "3 环（超能力特殊，12m 受威胁，1 动作）：65 威力；自身能力变化等级总和每比 0 高 10 伤害修正 +0.3，每低 10 修正 -0.3。",
    "meta": {
      "ring": 3,
      "power": 65,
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
        "code": "let sum = 0\nfor (const st of [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]) sum += levelOf(caster, st)\nlet mod = 0\nif (sum >= 10) mod = Math.floor(sum / 10) * 0.3\nelse if (sum <= -10) mod = -Math.floor(-sum / 10) * 0.3\nfor (const t of targets) {\n  damage(t, 65, { type: \"超能力\", modifier: mod, upcastBonus: false })\n}\nhint(\"辅助力量：自身能力变化等级总和 \" + sum + \" → 伤害修正 \" + (mod >= 0 ? \"+\" : \"\") + Math.round(mod * 10) / 10 + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gao-ke-ji-guang-pao",
    "name": "高科技光炮",
    "description": "1 环 105→215（力场特殊，12m 受威胁，1 动作）：敏捷豁免失败受伤；持有属性卡带可改属性（不改一致加成）；2 环可附赠给予 6m 内友方浮游炮 10 回合（可从其位置发射，修正 -1）；3 环可改为前方 1m×12m 群体（修正 -2）；4 环浮游炮额外激光（合计 -8）；6 环浮游炮最多 2 个且命中增强主激光。",
    "meta": {
      "ring": 1,
      "power": 105,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "属性",
        "label": "卡带属性（默认力场，不改属性一致加成）",
        "type": "string",
        "default": "力场"
      },
      {
        "key": "群体",
        "label": "3 环：改为前方 1m×12m 范围内所有目标（伤害修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "浮游炮激光",
        "label": "4 环：浮游炮额外发射一道激光（额外攻击掷骰，额外伤害修正 -7）",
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
        "code": "const p = [0, 105, 135, 170, 190, 200, 215][ring] || 105\nconst type = 属性 && 属性 !== \"力场\" ? 属性 : \"力场\"\nlet mod = 0\nif (ring >= 3 && 群体) mod -= 2\nfor (const t of targets) {\n  if (!save(t, \"敏捷\").ok) damage(t, p, { type: type, modifier: mod, upcastBonus: false })\n}\nif (ring >= 4 && 浮游炮激光) hint(\"4 环浮游炮辅助激光：额外攻击掷骰（额外伤害修正 -7，合计 -8），固定单体。\")\nif (ring >= 2) hint(\"2 环：可附赠给予 6m 内一名友方浮游炮（10 回合，可从其位置发射，修正 -1）；浮游炮持有者受击需进行一次施法属性豁免，失败浮游炮移除。\" + (ring >= 6 ? \"6 环：最多 2 个；主激光攻击前每有一道浮游炮激光命中目标，主激光额外 +1 优势、暴击阈值 -1，目标敏捷豁免 -1 劣势。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gao-wen-zhong-ya",
    "name": "高温重压",
    "description": "1 环 75→130（火物理钝击，触及，1 动作）：体重 ≥ 目标 2 倍（3 环 1.5 倍）伤害修正 +1；2 环体型大 ≥1 级且体重 ≥ 目标则攻击优势并体质豁免失败 2 层炎热（5 环 3 层）；4 环即使不满足条件也需豁免，满足条件再倒地；6 环距离 6m，可冲锋并伤害路径目标（修正 -2）。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "火",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "体重倍数",
        "label": "你的体重 ÷ 目标体重（如 2 表示体重为目标 2 倍）",
        "type": "number",
        "default": 1
      },
      {
        "key": "体型差",
        "label": "你的体型比目标大几级",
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
        "code": "const p = [0, 75, 90, 100, 115, 125, 130][ring] || 75\nconst w = Number(体重倍数) || 1\nconst sz = Number(体型差) || 0\nconst heavy1 = ring >= 3 ? w >= 1.5 : w >= 2\nconst big = sz >= 1 && w >= 1\nfor (const t of targets) {\n  const opts = { type: \"火\", aspect: \"钝击\", upcastBonus: false }\n  if (heavy1) opts.modifier = 1\n  if (ring >= 2 && big) opts.adv = 1\n  damage(t, p, opts)\n  if (ring >= 2 && (ring >= 4 || big)) {\n    if (!save(t, \"体质\").ok) {\n      status(t, \"炎热\", ring >= 5 ? 3 : 2)\n      if (ring >= 4 && big) status(t, \"倒地\", 1)\n    }\n  }\n}\nhint(\"高温重压：攻击受重力加速度系数影响。\" + (ring >= 6 ? \" 6 环：施法距离 6m；可消耗等量移动力直线冲至目标旁（不招致借机），路径上宽度等于你体型的目标敏捷豁免失败受同威力伤害（修正 -2，不触发其余效果）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gu-lao-zhi-ge",
    "name": "古老之歌",
    "description": "1 环 70→150 超能力特殊（自身周围 3m 所有敌方）：感知豁免失败受伤并 +3 层瞌睡，成功修正 -2 且无瞌睡；2 环起驱散范围内友方（含自己）的瞌睡/困惑/畏缩/恍惚/迷离各 5 层（4 环 10 层，可改为将 5 种持续状态转化为 10 层累积状态）；3 环起失败 5 层、成功也 +2 层瞌睡；5 环起失败目标额外感知豁免失败则被魅惑 2 回合；6 环魅惑目标再次命中转为 2 回合特殊魅惑（原地跳舞等）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30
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
        "code": "const p = [0, 70, 90, 115, 125, 140, 150][ring] || 70\nhint(\"古老之歌：自身周围 3m 内所有生物（敌方受影响，队友享驱散；请选中范围内目标，含友方）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (isAlly(caster, t)) {\n    if (ring >= 2) {\n      const cap = ring >= 4 ? 10 : 5\n      for (const s of [\"瞌睡\", \"困惑\", \"畏缩\", \"恍惚\", \"迷离\"]) {\n        if (t.hasStatus(s)) removeStatus(t, s, cap)\n      }\n    }\n    continue\n  }\n  const sv = save(t, \"感知\")\n  if (sv.ok) {\n    damage(t, p, { type: \"超能力\", noAttackRoll: true, modifier: -2, upcastBonus: false })\n    if (ring >= 3) status(t, \"瞌睡\", 2)\n  } else {\n    damage(t, p, { type: \"超能力\", noAttackRoll: true, upcastBonus: false })\n    status(t, \"瞌睡\", ring >= 3 ? 5 : 3)\n    if (ring >= 5 && !save(t, \"感知\").ok) {\n      status(t, \"魅惑\", 2)\n      hint(t.name + \"：被魅惑 2 回合（可在自己回合开始时感知豁免成功使其自然结束）；6 环中该魅惑被本招式再次命中时转为「特殊魅惑」2 回合——原地跳舞、用尽移动力、无法完成复杂动作（含 S 成分招式/法术）、敏捷豁免与攻击劣势、其他目标对其攻击优势。\")\n    }\n  }\n}\nif (ring >= 4) hint(\"4 环：可选择将范围内友方的 睡眠/混乱/震慑/恐慌/迷离 直接转化为 10 层对应累积型状态（视为驱散 10 层而非自然结束）。\")\nhint(\"古老之歌：手册属性栏作「力场」，正文伤害为超能力属性；本实现按超能力结算。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.guang-yu-fang-shou",
    "name": "广域防守",
    "description": "3 环（每短休 1 次，5 环 2 次）：你与周围 3m 内所有友方物防 +35，或仅强化 1 名友方（可以是自己）物防 +45；4 环范围 6m；6 环改为 +55 / 单体 +65。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "岩石",
      "costPP": 90,
      "maxCharge": 1,
      "maxChargeByRing": {
        "5": 2
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "仅单体",
        "label": "改为仅强化 1 名友方（可以是自己）：物防 +45（6 环 +65）",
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
        "code": "const rng = ring >= 4 ? 6 : 3\nconst solo = 仅单体\nconst add = ring >= 6 ? (solo ? 65 : 55) : (solo ? 45 : 35)\nhint(\"广域防守：你与周围 \" + rng + \"m 内\" + (solo ? \" 1 名友方（请只选中 1 名友方，可以是自己）\" : \"所有友方（请选中范围内友方，含自己）\") + \"物防 +\" + add + \"。\")\nfor (const t of targets) {\n  levelMod(t, \"物防\", add)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huan-dang",
    "name": "换档",
    "description": "2 环附赠（每短休 1 次，自身）：物攻 +35，且接下来 1 分钟内移动力上升 4m。",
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
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "换档",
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
        "code": "levelMod(caster, \"物攻\", 35)\nstatus(caster, \"换档\", 10)\nhint(\"换档：物攻 +35，移动力上升 4m，持续 1 分钟。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hui-sheng",
    "name": "回声",
    "description": "2 环 90 力场特殊（前方 6m 锥状）：感知豁免失败受伤、成功修正 -2；自上回合起 12m 内每个除你外的队友或挑战等级不低于你一半的生物使用过回声或轮唱（任意环位），半径 +3m 且伤害修正 +0.5（最多 4 次）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "叠加次数",
        "label": "自上回合起 12m 内符合条件的同伴使用过回声/轮唱的次数（0–4，每次半径 +3m、伤害修正 +0.5）",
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
        "code": "const n = Math.max(0, Math.min(4, Number(叠加次数) || 0))\nhint(\"回声：前方 \" + (6 + 3 * n) + \"m 锥状范围内所有目标（请选中范围内目标）；叠加次数 \" + n + \" → 伤害修正 +\" + (0.5 * n) + \"。\")\nfor (const t of targets) {\n  const sv = save(t, \"感知\")\n  damage(t, 90, { type: \"力场\", noAttackRoll: true, modifier: 0.5 * n + (sv.ok ? -2 : 0), upcastBonus: false })\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-yan-tan",
    "name": "火焰弹",
    "description": "2 环 70→105 火特殊（12m 受威胁）：主目标受伤后炸裂，周围 2.5m（6 环 4m）其余单位敏捷豁免失败受 40→75 火特殊伤害；受伤至少一次者体质豁免失败 +2 层灼伤（4 环 3 层）；3 环起你与友方不受伤害，处于范围内改为获得物攻/特攻 +10（5 环 +20）；6 环范围内友方驱散一种常见负面累积状态 5 层。",
    "meta": {
      "ring": 2,
      "power": 70,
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
        "code": "const pMain = [0, 0, 70, 85, 95, 100, 105][ring] || 70\nconst pSplash = [0, 0, 40, 50, 60, 70, 75][ring] || 40\nconst rad = ring >= 6 ? 4 : 2.5\nconst burn = ring >= 4 ? 3 : 2\nconst buff = ring >= 5 ? 20 : 10\nconst negs = [\"中毒\", \"灼伤\", \"冻伤\", \"溶解\", \"破防\", \"麻痹\", \"瞌睡\", \"潮湿\", \"干燥\", \"寒冷\", \"炎热\", \"困惑\", \"畏缩\", \"恍惚\", \"迷离\", \"腐蚀\", \"信息素\", \"看破\", \"共振\", \"诅咒\", \"流血\"]\nhint(\"火焰弹：12m 内指定目标为主目标（列表第一个），其周围 \" + rad + \"m 内的其余单位请一并选中；3 环起你与友方不受伤害，若选入列表则改为获得增益。\")\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const isFriend = t.code === caster.code || isAlly(caster, t)\n  if (i > 0 && isFriend && ring >= 3) {\n    levelMod(t, \"物攻\", buff)\n    levelMod(t, \"特攻\", buff)\n    if (ring >= 6) {\n      for (const s of negs) {\n        if ((Number(t.status(s)) || 0) > 0) { removeStatus(t, s, 5); break }\n      }\n    }\n    continue\n  }\n  if (i === 0) {\n    const r = damage(t, pMain, { type: \"火\", upcastBonus: false })\n    if (r.damage > 0 && !save(t, \"体质\").ok) status(t, \"灼伤\", burn)\n  } else {\n    const sv = save(t, \"敏捷\")\n    if (!sv.ok) {\n      const r = damage(t, pSplash, { type: \"火\", noAttackRoll: true, upcastBonus: false })\n      if (r.damage > 0 && !save(t, \"体质\").ok) status(t, \"灼伤\", burn)\n    }\n  }\n}\nif (ring >= 3) hint(\"3 环起：处于爆炸范围内的你/友方获得物攻、特攻 +\" + buff + \"（持续 1 分钟）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-zhi-wu",
    "name": "火之舞",
    "description": "1 环 85→175 火特殊（触及，1 动作 + 1m 移动力）：之后可进行 DC 12+环位 敏捷检定，成功特攻 +35（6 环 +45；每短休限 1 次，6 环 2 次，失败不耗次数）；3 环成功移动不招致借机 1 回合；4 环可用攻击动作；5 环成功获得回避动作效果至下回合开始；6 环可攻击前检定并选择攻击触及内所有目标（修正 -2）。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "敏捷检定",
        "label": "攻击后的敏捷检定（DC 12+环位）结果：「未检定」/「成功」/「失败」",
        "type": "string",
        "default": "未检定"
      },
      {
        "key": "群体攻击",
        "label": "6 环：检定成功时可改为攻击触及范围内所有目标（伤害修正 -2）",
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
        "name": "火之舞·无影",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst res = String(敏捷检定)\nconst ok = res === \"成功\"\nconst group = ring >= 6 && 群体攻击 && ok\nconst mod = group ? -2 : 0\nif (group) hint(\"火之舞 6 环：攻击触及范围内所有目标，伤害修正 -2。\")\nfor (const t of targets) {\n  damage(t, p, { type: \"火\", modifier: mod, upcastBonus: false })\n}\nif (ok) {\n  const gain = ring >= 6 ? 45 : 35\n  levelMod(caster, \"特攻\", gain)\n  hint(\"火之舞：敏捷检定成功（DC \" + (12 + ring) + \"）→ 特攻 +\" + gain + \"（每短休限享受 \" + (ring >= 6 ? \"2\" : \"1\") + \" 次增益，检定失败不消耗次数）。\")\n  if (ring >= 3) status(caster, \"火之舞·无影\", 1)\n  if (ring >= 5) hint(\"5 环：直到你的下一回合开始，获得一次回避动作的效果。\")\n} else if (res === \"失败\") {\n  hint(\"火之舞：敏捷检定失败（DC \" + (12 + ring) + \"）→ 未获得特攻增益，且不消耗每短休次数。\")\n}\nif (ring >= 2) hint(\"2 环：施法关键属性可选择 敏捷/智力/感知/魅力。\")\nif (ring >= 4) hint(\"4 环：可用 1 个攻击动作（+1m 移动力）施放本招式。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-bu-dan-hang",
    "name": "祸不单行",
    "description": "2 环 70→110 幽灵特殊（12m 受威胁）：目标每有一种常见负面累积型状态伤害修正 +0.1（严重状态视为 20 层），上限 +2（4 环 +3、6 环 +4）；3 环起可在幽灵/黯蚀中选属性并改为该属性伤害；5 环起感知豁免失败 1 回合恐慌（修正 ≥3 时自动失败）；6 环修正 ≥2 时命中减值无效。",
    "meta": {
      "ring": 2,
      "power": 70,
      "elemType": "幽灵",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "属性",
        "label": "3 环起：选择属性「幽灵」或「黯蚀」（同时决定伤害属性）",
        "type": "string",
        "default": "幽灵"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 70, 85, 95, 100, 110][ring] || 70\nconst cap = ring >= 6 ? 4 : ring >= 4 ? 3 : 2\nconst elem = ring >= 3 && String(属性) === \"黯蚀\" ? \"黯蚀\" : \"幽灵\"\nconst negs = [\"中毒\", \"灼伤\", \"冻伤\", \"溶解\", \"破防\", \"麻痹\", \"瞌睡\", \"潮湿\", \"干燥\", \"寒冷\", \"炎热\", \"困惑\", \"畏缩\", \"恍惚\", \"迷离\", \"腐蚀\", \"信息素\", \"看破\", \"共振\", \"诅咒\", \"流血\"]\nconst sevs = [\"严重灼伤\", \"严重冻伤\", \"剧毒\", \"严重溶解\", \"严重破防\"]\nfor (const t of targets) {\n  let kinds = 0\n  let sev = 0\n  for (const s of negs) { if ((Number(t.status(s)) || 0) > 0) kinds++ }\n  for (const s of sevs) { if ((Number(t.status(s)) || 0) > 0) sev++ }\n  const bonus = Math.min(cap, 0.1 * kinds + 2 * sev)\n  const opts = { type: elem, modifier: bonus, upcastBonus: false }\n  if (ring >= 6 && bonus >= 2) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n  if (ring >= 5) {\n    if (bonus >= 3) {\n      status(t, \"恐慌\", 1)\n      hint(t.name + \"：负面状态修正 \" + bonus + \" ≥ 3 → 5 环感知豁免自动失败，获得 1 回合恐慌（可设为自动失败）。\")\n    } else if (!save(t, \"感知\").ok) {\n      status(t, \"恐慌\", 1)\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-luo",
    "name": "击落",
    "description": "1 环 105→215 岩石物理钝击（12m 受威胁）：敏捷豁免失败受伤并将高空飞行目标击落（坠落伤害 + 倒地并立即结算落地场地效果），成功不击落；2 环起漂浮/近地飞行也会被击落；3 环浮空目标豁免劣势且不受高地减益；4 环高空（≥3m）目标伤害修正 +1；5 环坠落 ≥3m 目标体质豁免失败昏迷 1 回合；6 环豁免成功也受伤（修正 -2）但不会被击落，失败时即使不在高空也倒地。",
    "meta": {
      "ring": 1,
      "power": 105,
      "elemType": "岩石",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "飞行状态",
        "label": "目标飞行状态：无 / 漂浮 / 近地 / 高空（离地≥3m）",
        "type": "string",
        "default": "无"
      },
      {
        "key": "因他方效应浮空",
        "label": "目标因非自身效应浮空（如心灵遥控）时不会被击落",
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
        "code": "const p = [0, 105, 135, 170, 190, 200, 215][ring] || 105\nconst state = String(飞行状态)\nconst high = state === \"高空\"\nconst low = state === \"漂浮\" || state === \"近地\"\nconst canKnock = (high || (ring >= 2 && low)) && !因他方效应浮空\nfor (const t of targets) {\n  const svOpts = {}\n  if (ring >= 3 && (high || low)) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  const mod = (ring >= 4 && high ? 1 : 0) + (sv.ok && ring >= 6 ? -2 : 0)\n  damage(t, p, { type: \"岩石\", aspect: \"钝击\", noAttackRoll: true, modifier: mod, ignoreMissPenalty: ring >= 3 && (high || low), upcastBonus: false })\n  if (sv.ok && ring < 6) continue\n  if (canKnock && !(ring >= 6 && sv.ok)) {\n    if (high) {\n      const h = Math.max(3, Number(t.elevation) || 3)\n      fallDamage(t, h)\n      if (ring >= 5 && h >= 3 && !save(t, \"体质\").ok) status(t, \"昏迷\", 1)\n      hint(t.name + \"：被击落至地面（约 \" + h + \"m），请手动移动至落点并立即结算落地位置的场地效果（如燃烧地表等）。\")\n    } else {\n      status(t, \"倒地\", 1)\n      hint(t.name + \"：被击落至地面并陷入倒地（2 环起适用于漂浮/近地飞行），请立即结算落地位置的场地效果。\")\n    }\n  } else if (ring >= 6 && !sv.ok && !high && !low) {\n    status(t, \"倒地\", 1)\n  }\n}\nhint(\"击落：12m 内（受威胁状态）单体目标；3 环起对浮空目标不受高地减益影响（高地为增益时照常获得）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-han-bing-yan-gong-ji",
    "name": "极寒冰焰：攻击",
    "description": "3 环（1 动作，自身前方 3m 宽 12m 远）：敏捷豁免失败受 65→105 冰特殊 + 85→105 火特殊伤害并获 5 层冻伤与 5 层灼伤（5 环 10+10，且成功也 5+5），成功修正 -2；不受受威胁影响。",
    "meta": {
      "ring": 3,
      "power": 65,
      "elemType": "冰",
      "psType": "特殊",
      "costPP": 45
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
        "code": "const pIce = 65 + 10 * (ring - 3)\nconst pFire = ring >= 4 ? 95 + 10 * (ring - 4) : 85\nhint(\"极寒冰焰：前方 3m 宽 12m 远范围内所有目标（请选中范围内目标）；不受受威胁状态影响。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  const mod = sv.ok ? -2 : 0\n  damage(t, pIce, { type: \"冰\", noAttackRoll: true, modifier: mod, ignoreMissPenalty: true, upcastBonus: false })\n  damage(t, pFire, { type: \"火\", noAttackRoll: true, modifier: mod, ignoreMissPenalty: true, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"冻伤\", ring >= 5 ? 10 : 5)\n    status(t, \"灼伤\", ring >= 5 ? 10 : 5)\n  } else if (ring >= 5) {\n    status(t, \"冻伤\", 5)\n    status(t, \"灼伤\", 5)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-han-leng-yan",
    "name": "极寒冷焰",
    "description": "3 环（1 附赠动作 + 每环位 15 PP，专注至多 2 回合）：获得 1 回合「冷焰蓄力」；专注中且无冷焰蓄力时可用「极寒冰焰：攻击」并结束专注；4 环起专注开始时获 130（6 环 175）威力冰/体质护盾，专注结束时消失；护盾存在时专注豁免具有优势。",
    "meta": {
      "ring": 3,
      "power": 130,
      "elemType": "冰",
      "costPP": 45
    },
    "params": [],
    "vars": [
      {
        "key": "护盾值",
        "label": "本次极寒冷焰护盾威力",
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
        "name": "冷焰蓄力",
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
        "code": "concentrate(caster)\nstatus(caster, \"冷焰蓄力\", 1)\nif (ring >= 4) {\n  const sp = ring >= 6 ? 175 : 130\n  shield(caster, sp, { power: true, type: \"冰\", mod: \"体质\" })\n  vars.护盾值 = sp\n  hint(\"极寒冷焰：给予自身 \" + sp + \" 威力护盾（冰，体质），专注结束时消失；护盾存在时你对本招式的专注豁免具有优势（包括一次攻击击破护盾时的那次豁免）。\")\n} else {\n  vars.护盾值 = 0\n}\nhint(\"极寒冷焰：1 附赠动作 + 每环位 15 PP，专注至多 2 回合；已获得 1 回合「冷焰蓄力」。当你专注且不具有冷焰蓄力时，可使用对应环位的「极寒冰焰：攻击」（同施法关键属性）并结束专注。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  const sp = Number(vars.护盾值) || 0\n  if (sp > 0) {\n    removeShield(caster, sp)\n    vars.护盾值 = 0\n    hint(\"极寒冷焰专注结束：已移除对应护盾。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jiao-cuo-huo-yan",
    "name": "交错火焰",
    "description": "2 环 90→150 火特殊伤害（12m 受威胁，指定点 3m 半径）：敏捷豁免失败受伤、成功修正 -2；若自你上回合起 30m 内有生物使用交错闪电则强化（范围 6m/6 环 9m，修正 +1/+2）或使用环位达标攻击型电属性招式则部分强化（4m/6 环 6m，修正 +0.5/+1）；3 环起主目标失败 2 层灼伤（强化时全部失败目标 4 层灼伤与麻痹）；4 环强化时无视命中减值且目标豁免劣势；5/6 环属性相克修正下限与原始掷骰保底。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "强化来源",
        "label": "强化来源：无 / 交错闪电 / 电属性招式（自你上回合起 30m 内满足条件的招式）",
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nconst enh = 强化来源 === \"交错闪电\" ? 2 : 强化来源 === \"电属性招式\" ? 1 : 0\nlet rad = 3\nlet mod = 0\nif (enh === 2) { rad = ring >= 6 ? 9 : 6; mod = ring >= 6 ? 2 : 1 }\nelse if (enh === 1) { rad = ring >= 6 ? 6 : 4; mod = ring >= 6 ? 1 : 0.5 }\nhint(\"交错火焰：12m（受威胁）内指定点半径 \" + rad + \"m 范围内所有敌方目标（请把直接命中的目标放第一位，其余为溅射目标）；\" + (enh > 0 ? \"强化状态（\" + 强化来源 + \"）：伤害修正 +\" + mod + \"；使用后从此时间点重新统计强化条件。\" : \"未强化：若自你上回合起 30m 内有生物使用交错闪电或环位不低于本招式的攻击型电属性招式（需以属性一致加成属性为准，不含自选属性招式），可用参数指定强化。\"))\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (isAlly(caster, t) && t.code !== caster.code) continue\n  const svOpts = {}\n  if (ring >= 4 && enh > 0) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  const opts = { type: \"火\", modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false }\n  if (ring >= 4 && enh > 0) opts.ignoreMissPenalty = true\n  if (ring >= 6) {\n    if (enh > 0) { opts.adv = 1; opts.naturalFloor = 10 }\n    else opts.naturalFloor = 2\n  }\n  const r = damage(t, p, opts)\n  if (ring >= 3 && !sv.ok && r.hit) {\n    if (enh > 0) {\n      status(t, \"灼伤\", 4)\n      status(t, \"麻痹\", 4)\n    } else if (i === 0) {\n      status(t, \"灼伤\", 2)\n    }\n  }\n}\nif (ring >= 5) hint(\"交错火焰 5 环：直接命中目标的属性相克伤害修正下限提升至 \" + (enh > 0 ? \"0\" : \"-0.5\") + \"（本工具无法自动钳制属性相克修正，请手动核对）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jiao-cuo-shan-dian",
    "name": "交错闪电",
    "description": "2 环 105→170 电物理钝击（6m，指定点 3m 半径内除自身所有敌方）：消耗等量移动力冲刺至该点（不招致借机），敏捷豁免失败受伤、成功修正 -2；不受受威胁影响；若自你上回合起 30m 内有生物使用交错火焰则强化（范围 6m/6 环 9m，修正 +1/+2）或使用环位达标攻击型火属性招式则部分强化（4m/6 环 6m，修正 +0.5/+1）；3 环起主目标失败 2 层麻痹（强化时全部失败目标 4 层灼伤与麻痹）；4/5/6 环同交错火焰。",
    "meta": {
      "ring": 2,
      "power": 105,
      "elemType": "电",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "强化来源",
        "label": "强化来源：无 / 交错火焰 / 火属性招式（自你上回合起 30m 内满足条件的招式）",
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
        "code": "const p = [0, 0, 105, 130, 145, 160, 170][ring] || 105\nconst enh = 强化来源 === \"交错火焰\" ? 2 : 强化来源 === \"火属性招式\" ? 1 : 0\nlet rad = 3\nlet mod = 0\nif (enh === 2) { rad = ring >= 6 ? 9 : 6; mod = ring >= 6 ? 2 : 1 }\nelse if (enh === 1) { rad = ring >= 6 ? 6 : 4; mod = ring >= 6 ? 1 : 0.5 }\nhint(\"交错闪电：消耗等量移动力冲向 6m 内一点（不招致借机攻击，请手动移动），对该点半径 \" + rad + \"m 内除自身外所有敌方目标结算（请把直接命中的目标放第一位）；\" + (enh > 0 ? \"强化状态（\" + 强化来源 + \"）：伤害修正 +\" + mod + \"；使用后从此时间点重新统计强化条件。\" : \"未强化：若自你上回合起 30m 内有生物使用交错火焰或环位不低于本招式的攻击型火属性招式（以属性一致加成属性为准，不含自选属性招式），可用参数指定强化。\"))\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const svOpts = {}\n  if (ring >= 4 && enh > 0) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  const opts = { type: \"电\", aspect: \"钝击\", modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false, ignoreMissPenalty: true }\n  if (ring >= 4 && enh > 0) opts.ignoreMissPenalty = true\n  if (ring >= 6) {\n    if (enh > 0) { opts.adv = 1; opts.naturalFloor = 10 }\n    else opts.naturalFloor = 2\n  }\n  const r = damage(t, p, opts)\n  if (ring >= 3 && !sv.ok && r.hit) {\n    if (enh > 0) {\n      status(t, \"灼伤\", 4)\n      status(t, \"麻痹\", 4)\n    } else if (i === 0) {\n      status(t, \"麻痹\", 2)\n    }\n  }\n}\nif (ring >= 5) hint(\"交错闪电 5 环：直接命中目标的属性相克伤害修正下限提升至 \" + (enh > 0 ? \"0\" : \"-0.5\") + \"（本工具无法自动钳制属性相克修正，请手动核对）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jiao-huan-chang-di",
    "name": "交换场地",
    "description": "3 环（3m，6 环 6m）：1 动作与 3m 内自己或一个目标交换位置；或在自己/目标即将受攻击时以 1 反应与其交换（反应目标须为友方，6 环可对敌方但其魅力豁免 +1 优势）；不愿者可魅力豁免成功则失败。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "反应交换",
        "label": "以 1 反应进行交换（须友方目标；6 环可对敌方）",
        "type": "bool",
        "default": false
      },
      {
        "key": "目标为敌方",
        "label": "6 环反应：以敌方为目标（敌方魅力豁免 +1 优势）",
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
        "code": "if (反应交换) resource(caster, \"reaction\", -1)\nconst dist = ring >= 6 ? 6 : 3\nhint(\"交换场地：施法距离 \" + dist + \"m；1 动作：与自己或距离内的一个目标交换位置；或在你自己/距离内目标即将受到攻击时以 1 反应与其交换位置（反应交换时目标必须是友方\" + (ring >= 6 ? \"；6 环起可以敌方为目标，但敌方魅力豁免获得 +1 优势\" : \"\") + \"）。位置交换请手动移动棋子。\")\nfor (const t of targets) {\n  const ally = t.code === caster.code || isAlly(caster, t)\n  if (反应交换 && ring < 6 && !ally) {\n    hint(\"3 环反应交换只能以友方为目标。\")\n    continue\n  }\n  if (反应交换 || 目标为敌方) {\n    const svOpts = {}\n    if (ring >= 6 && 目标为敌方) svOpts.adv = 1\n    if (!save(t, \"魅力\", svOpts).ok) hint(t.name + \" 魅力豁免失败：与你交换位置（请手动交换双方棋子位置）。\")\n    else hint(t.name + \" 魅力豁免成功：位置交换失败。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-chong-ji",
    "name": "精神冲击",
    "description": "2 环 105→140 超能力物理钝击（12m 受威胁，特攻）：3 环可任选钝击/穿刺/挥砍性相，且可改为目标点 2m 范围内所有目标（修正 -2）；4 环可用攻击动作；5 环受伤目标智力豁免失败 +3 层困惑；6 环范围 3m，且按自身物攻变化等级与目标特防变化等级每 5 层 +0.1。",
    "meta": {
      "ring": 2,
      "power": 105,
      "elemType": "超能力",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "性相",
        "label": "3 环起：选择伤害性相「钝击」/「穿刺」/「挥砍」",
        "type": "string",
        "default": "钝击"
      },
      {
        "key": "范围攻击",
        "label": "3 环起：改为攻击目标点附近 2m（6 环 3m）范围内所有目标，伤害修正 -2",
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
        "code": "const p = [0, 0, 105, 110, 120, 130, 140][ring] || 105\nconst aspList = [\"钝击\", \"穿刺\", \"挥砍\"]\nconst asp = aspList.indexOf(String(性相)) >= 0 ? String(性相) : \"钝击\"\nconst aoe = ring >= 3 && 范围攻击\nlet baseMod = aoe ? -2 : 0\nif (ring >= 6) {\n  const myAtk = levelOf(caster, \"物攻\")\n  if (myAtk > 0) baseMod += Math.floor(myAtk / 5) * 0.1\n}\nif (aoe) hint(\"精神冲击范围攻击：\" + (ring >= 6 ? \"3m\" : \"2m\") + \" 范围内所有目标（请选中），伤害修正 -2。\")\nfor (const t of targets) {\n  let mod = baseMod\n  if (ring >= 6) {\n    const theirDef = levelOf(t, \"特防\")\n    if (theirDef < 0) mod += Math.floor(Math.abs(theirDef) / 5) * 0.1\n  }\n  damage(t, p, { type: \"超能力\", aspect: asp, attack: \"特攻\", def: \"物防\", modifier: mod, upcastBonus: false })\n  if (ring >= 5 && !save(t, \"智力\").ok) status(t, \"困惑\", 3)\n}\nif (ring >= 4) hint(\"4 环起：可用 1 个攻击动作施放本招式。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-shen-ji-po",
    "name": "精神击破",
    "description": "1 环 80→140 超能力物理穿刺（12m 受威胁，特攻）：2 环可选施法属性；选力量/敏捷时改为触及、不受受威胁、超能力特殊穿刺（物攻）且伤害修正 +1；3 环物理形态失败智力豁免 +3 层困惑（6 环 5 层），特殊形态失败感知豁免 +3 层畏缩（6 环 5 层），对畏缩目标 +0.5；4 环可用攻击动作；5 环同回合两形态各一次可叠物攻/特攻 +15；6 环物理后受特殊伤害 -1、特殊后受物理伤害 -1 至下回合开始。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "超能力",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "施法属性",
        "label": "2 环起：选择施法属性「力量」/「敏捷」/「智力」/「感知」/「魅力」（力量/敏捷时改为触及与特殊形态）",
        "type": "string",
        "default": "智力"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst stat = String(施法属性)\nconst specialForm = ring >= 2 && (stat === \"力量\" || stat === \"敏捷\")\nfor (const t of targets) {\n  let opts\n  if (specialForm) opts = { type: \"超能力\", aspect: \"穿刺\", attack: \"物攻\", def: \"特防\", modifier: 1, ignoreMissPenalty: true, upcastBonus: false }\n  else opts = { type: \"超能力\", aspect: \"穿刺\", attack: \"特攻\", def: \"物防\", modifier: 0, upcastBonus: false }\n  if (ring >= 3 && t.hasStatus(\"畏缩\")) opts.modifier += 0.5\n  damage(t, p, opts)\n  if (ring >= 3) {\n    const layers = ring >= 6 ? 5 : 3\n    if (specialForm) {\n      if (!save(t, \"感知\").ok) status(t, \"畏缩\", layers)\n    } else {\n      if (!save(t, \"智力\").ok) status(t, \"困惑\", layers)\n    }\n  }\n}\nif (specialForm) hint(\"精神击破（\" + stat + \"）：施法范围触及、不受受威胁影响，改为超能力特殊穿刺（物攻），伤害修正 +1。\")\nif (ring >= 4) hint(\"4 环起：可用 1 个攻击动作施放本招式。\")\nif (ring >= 5) hint(\"5 环：每回合一次，若你在同一回合内用本招式造成过物理与特殊两种伤害，获得可叠加的物攻、特攻 +15。\")\nif (ring >= 6) hint(\"6 环：造成物理伤害后你受到的所有特殊伤害修正 -1；造成特殊伤害后你受到的所有物理伤害修正 -1；均持续至你的下一回合开始或再次使用本招式。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jing-mian-shu-xing",
    "name": "镜面属性",
    "description": "1 环（一般，12m，1 附赠动作，专注至多 1 分钟）：反射目标属性到你身上——受到攻击时属性克制修正只考虑目标属性带来的抗性与易伤；若该次攻击的属性修正 ≤ -1 则对该次专注豁免具有优势（受伤后判定）；可在自己回合或即将受击前以 1 反应提前结束。",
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
        "code": "resource(caster, \"bonusAction\", -1)\nconcentrate(caster)\nhint(\"镜面属性：专注至多 1 分钟，反射 12m 内目标的属性到你身上。期间受到攻击时，属性克制带来的伤害修正只考虑目标属性带来的抗性与易伤（忽略其他来源的加值/减值）；若某次攻击的属性修正 ≤ -1，则该次专注豁免具有优势（受伤后判定）；可在自己回合或即将受击前用 1 反应提前结束专注。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) hint(\"镜面属性专注结束：属性反射效果消失。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.kuai-su-fang-shou",
    "name": "快速防守",
    "description": "2 环反应（6m，5 环 12m；6 环可用 1 动作主动施放）：目标受击前给予 70→110 威力护盾；3 环起受护盾保护时所有豁免具有优势至目标下回合开始；4 环可选护盾修正 +2 但失去 3 环豁免优势；5 环可消耗移动力位移至目标身旁（最多 3m，6 环 6m，不招致借机攻击，位移成功则修正额外 +1）。",
    "meta": {
      "ring": 2,
      "power": 70,
      "elemType": "格斗",
      "costPP": 60
    },
    "params": [
      {
        "key": "额外修正",
        "label": "4 环：护盾伤害修正 +2（不再给予 3 环的豁免优势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "位移",
        "label": "5 环：消耗移动力位移至目标身旁（最多 3m，6 环 6m；不招致借机攻击，成功则修正额外 +1）",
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
        "name": "快速防守·庇佑",
        "accumulate": false,
        "stack": 1,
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
        "code": "const p = [0, 0, 70, 85, 95, 100, 110][ring] || 70\nconst bonus = ring >= 4 && 额外修正 ? 2 : 0\nconst mb = ring >= 5 && 位移 ? 1 : 0\nconst rng = ring >= 5 ? 12 : 6\nhint(\"快速防守：当目标即将受到攻击时以 1 个反应施放（6 环可用 1 个动作主动施放；范围为 \" + rng + \"m 内友方或自己）；在其受击前给予护盾。\")\nfor (const t of targets) {\n  shield(t, p + bonus + mb, true)\n  if (ring >= 3 && !(ring >= 4 && 额外修正)) status(t, \"快速防守·庇佑\", 1)\n}\nif (ring >= 5 && 位移) hint(\"5 环位移：若移动力足够且路径通畅，可消耗移动力位移至目标身旁（最多 \" + (ring >= 6 ? \"6m\" : \"3m\") + \"，不招致借机攻击）；成功位移则本招式伤害修正额外 +1（已计入护盾值）；对自身使用时无法触发。\")\nif (ring >= 6) hint(\"6 环：3 环的「所有豁免具有优势」效果持续至护盾被击破（不再限于目标下回合开始前）。\")"
      },
      {
        "on": "onAttacked",
        "code": "if (target.code === caster.code && caster.currentReaction > 0) {\n  hint(\"即将受到攻击：如需消耗反应使用「快速防守」（给予护盾），请主动施放。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lei-ji",
    "name": "雷击",
    "description": "3 环 110→140（电物理钝击，6m，1 动作）：不消耗移动力地直线位移至目标触及内（不触发借机，不受受威胁影响），命中体质豁免失败 5 层麻痹；4 环起可用攻击动作；5 环触及内目标可消耗 3m 移动力使本次 +0.5 且优势；6 环目标周围 3m 其他敌方敏捷豁免失败受同威力伤害（修正 -1，成功 -3）。",
    "meta": {
      "ring": 3,
      "power": 110,
      "elemType": "电",
      "psType": "物理",
      "costPP": 90,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "轻击强化",
        "label": "5 环：目标在触及内且消耗 3m 移动力（伤害修正 +0.5、攻击优势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "电弧扩散",
        "label": "6 环：目标周围 3m 其他敌方也受攻击（敏捷失败 -1 / 成功 -3）",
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
        "code": "const p = [0, 0, 0, 110, 120, 130, 140][ring] || 110\nlet mod = 0\nlet advN = 0\nif (ring >= 5 && 轻击强化) { mod += 0.5; advN += 1 }\nif (targets.length > 0) {\n  const main = targets[0]\n  const opts = { type: \"电\", aspect: \"钝击\", modifier: mod, ignoreMissPenalty: true, upcastBonus: false }\n  if (advN > 0) opts.adv = advN\n  const r = damage(main, p, opts)\n  if (r.hit && !save(main, \"体质\").ok) status(main, \"麻痹\", 5)\n}\nif (ring >= 6 && 电弧扩散) {\n  hint(\"雷击 6 环：目标周围 3m 内除你与该目标外所有敌方（列表第 2 个起）。\")\n  for (let i = 1; i < targets.length; i++) {\n    const t = targets[i]\n    const sv = save(t, \"敏捷\")\n    damage(t, p, { type: \"电\", aspect: \"钝击\", modifier: sv.ok ? -3 : -1, upcastBonus: false })\n  }\n}\nhint(\"雷击：消耗等量移动力直线移至目标触及内（不触发借机）；不受受威胁影响\" + (ring >= 4 ? \"；4 环起可用攻击动作施放\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.li-liang-ping-fen",
    "name": "力量平分",
    "description": "2 环（12m）：选择物攻或特攻，将你与目标该项能力变化等级求和后平分（向下取整，若不是 5 的倍数则各自朝自身基准调整到 5 的倍数）；非自愿目标可魅力豁免成功则平分失败；升环每环 DC +1。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "超能力",
      "costPP": 60
    },
    "params": [
      {
        "key": "能力",
        "label": "选择「物攻」或「特攻」",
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
        "code": "const stat = String(能力) === \"特攻\" ? \"特攻\" : \"物攻\"\nfor (const t of targets) {\n  if (t.code !== caster.code && !isAlly(caster, t)) {\n    if (save(t, \"魅力\").ok) { hint(t.name + \" 魅力豁免成功：力量平分失败（升环每环 DC +1）。\"); continue }\n  }\n  const a = levelOf(caster, stat)\n  const b = levelOf(t, stat)\n  const sum = a + b\n  const avg = Math.floor(sum / 2)\n  const v = Math.floor(avg / 5) * 5\n  levelMod(caster, stat, v - a)\n  levelMod(t, stat, v - b)\n  hint(\"力量平分（\" + stat + \"）：你 \" + a + \"、目标 \" + b + \"，合计 \" + sum + \"，平分并向下取整为 \" + avg + \"；已统一按 5 的倍数取 \" + v + \"（若某一方应朝自身基准调整到其他 5 的倍数，请手动修正该方的等级）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lie-huo-shen-yuan",
    "name": "烈火深渊",
    "description": "5 环 180（6 环 190）火特殊（12m 受威胁）：体质豁免失败进入严重灼伤（6 环可选改为融化），成功获得 10 层灼伤（6 环融化形态改 10 层炎热）；若火属性一致加成不足 30，攻击具有劣势且目标体质豁免具有优势。",
    "meta": {
      "ring": 5,
      "power": 180,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 150
    },
    "params": [
      {
        "key": "属性一致不足30",
        "label": "火属性一致加成不足 30：本招式攻击劣势、目标体质豁免优势",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环形态",
        "label": "6 环：豁免失败改为「融化」、成功改为 10 层炎热",
        "type": "string",
        "default": "严重灼伤"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 6 ? 190 : 180\nconst melt = ring >= 6 && String(六环形态) === \"融化\"\nfor (const t of targets) {\n  const opts = { type: \"火\", noAttackRoll: true, upcastBonus: false }\n  if (属性一致不足30) opts.dis = 1\n  damage(t, p, opts)\n  const svOpts = {}\n  if (属性一致不足30) svOpts.adv = 1\n  if (!save(t, \"体质\", svOpts).ok) status(t, melt ? \"融化\" : \"严重灼伤\", 1)\n  else status(t, melt ? \"炎热\" : \"灼伤\", 10)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lie-yan-jian-she",
    "name": "烈焰溅射",
    "description": "1 环 50→105 火特殊（12m 受威胁）：主目标受伤后爆裂，周围 1.5m（2 环 2.5m、4 环 4m）其余单位敏捷豁免失败受 30→75 火特殊伤害；受伤者体质豁免失败 +2 层炎热（5 环主 5/溅射 3）；3 环主目标体质豁免劣势；4 环起不伤友方；6 环可选窄域（1.5m、修正 +1、溅射同威力、成功也受伤 -2、5 层炎热且豁免劣势）或广域（6m、10/5 层、成功 5/3 层并追加炎热转融化豁免）。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "六环形态",
        "label": "6 环：选择形态——「普通」/「窄域」/「广域」",
        "type": "string",
        "default": "普通"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const pMain = [0, 50, 70, 85, 95, 100, 105][ring] || 50\nconst pSplash = [0, 30, 40, 50, 60, 70, 75][ring] || 30\nconst shape = ring >= 6 ? String(六环形态) : \"普通\"\nconst narrow = shape === \"窄域\"\nconst wide = shape === \"广域\"\nconst rad = wide ? 6 : narrow ? 1.5 : ring >= 4 ? 4 : ring >= 2 ? 2.5 : 1.5\nconst hotMain = wide ? 10 : ring >= 5 ? 5 : 2\nconst hotSplash = wide ? 5 : ring >= 5 ? 3 : 2\nhint(\"烈焰溅射：12m 内主目标为列表第一个，周围 \" + rad + \"m 内的其余单位请一并选中。\")\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (i > 0 && ring >= 4 && (t.code === caster.code || isAlly(caster, t))) continue\n  if (i === 0) {\n    damage(t, pMain, { type: \"火\", modifier: narrow ? 1 : 0, upcastBonus: false })\n    const svOpts = {}\n    if (ring >= 3 || narrow) svOpts.dis = 1\n    const sv = save(t, \"体质\", svOpts)\n    if (!sv.ok) {\n      status(t, \"炎热\", hotMain)\n      if (wide) {\n        if (!save(t, \"体质\", { dc: hotMain + 15 }).ok) hint(t.name + \"：炎热转化为融化的体质豁免（DC \" + (hotMain + 15) + \"）失败 → 进入融化状态（层数不足 20 时炎热全部消失）。\")\n      }\n    } else if (wide) {\n      status(t, \"炎热\", 5)\n    }\n  } else if (narrow) {\n    const sv = save(t, \"敏捷\")\n    damage(t, pMain, { type: \"火\", noAttackRoll: true, modifier: sv.ok ? -2 : 1, upcastBonus: false })\n    if (!save(t, \"体质\", { dis: 1 }).ok) status(t, \"炎热\", 5)\n  } else {\n    const sv = save(t, \"敏捷\")\n    if (!sv.ok) {\n      damage(t, pSplash, { type: \"火\", noAttackRoll: true, upcastBonus: false })\n      if (!save(t, \"体质\").ok) status(t, \"炎热\", hotSplash)\n    }\n  }\n}\nif (ring >= 4) hint(\"4 环起：溅射不再对友方造成伤害和其他影响（友方可选择自行获得对应层数的炎热）。\")\nif (narrow) hint(\"6 环窄域：溅射范围缩小至 1.5m，本招式伤害修正 +1，溅射威力与主目标一致，目标即使通过敏捷豁免也受伤害（修正 -2），周围目标获得 5 层炎热且体质豁免具有劣势。\")\nif (wide) hint(\"6 环广域：溅射范围扩大至 6m；体质豁免失败主目标 10 层、溅射 5 层炎热，成功主目标 5 层、溅射 3 层炎热。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-wei",
    "name": "龙尾",
    "description": "2 环 110→175（龙物理钝击，触及，1 动作或 1 附赠动作）：力量豁免失败受伤并被击退至多 3m；附赠动作施放伤害修正 -2（6 环附赠改为每环 15 PP）；4 环再感知豁免失败 5 层畏缩；6 环以动作施放可回旋横扫触及内所有目标（修正 -2）。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "龙",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "附赠施放",
        "label": "2 环：改用 1 附赠动作施放（伤害修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "回旋横扫",
        "label": "6 环：以动作为之时对触及范围内所有目标攻击（修正 -2）",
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
        "code": "const p = ring >= 6 ? 175 : ring >= 4 ? 150 : 110\nconst bonus = 附赠施放\nlet mod = 0\nif (bonus) { mod -= 2; resource(caster, \"bonusAction\", -1) }\nif (ring >= 6 && 回旋横扫 && !bonus) mod -= 2\nfor (const t of targets) {\n  if (!save(t, \"力量\").ok) {\n    damage(t, p, { type: \"龙\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n    push(t, 3)\n    if (ring >= 4 && !save(t, \"感知\").ok) status(t, \"畏缩\", 5)\n  } else {\n    hint(\"龙尾：\" + t.name + \" 通过力量豁免，不受伤害与击退。\")\n  }\n}\nif (bonus && ring >= 6) hint(\"6 环附赠施放：PP 消耗改为每环 15 PP。\")\nif (ring >= 6 && 回旋横扫 && !bonus) hint(\"龙尾 6 环：回旋横扫触及范围内所有目标（伤害修正 -2）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lun-chang",
    "name": "轮唱",
    "description": "1 环 70→110（力场特殊，12m 受威胁，1 动作）：自你上回合开始每有 1 个 12m 内队友或 CR≥你一半的生物用过本招式则伤害修正 +1（至多 +4）；2 环起使用后 12m 内友方获得 1 回合「轮唱：和声」（强度=环位-1，可消耗资源再唱一次）；3 环起 1 分钟内每回合可附赠表演（DC=10+2×环位）成功再施加和声（强度=环位-2）；4 环起类似魔法飞弹无视掩护；5 环不受受威胁影响。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "轮唱人数",
        "label": "自你上回合开始至今，12m 内使用过本招式的队友或 CR≥你一半的生物数量（每个伤害修正 +1，至多 +4）",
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
        "name": "轮唱·和声",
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
        "code": "const p = [0, 70, 70, 85, 95, 100, 110][ring] || 70\nconst bonus = Math.min(4, Number(轮唱人数) || 0)\nfor (const t of targets) {\n  const opts = { type: \"力场\", modifier: bonus, upcastBonus: false }\n  if (ring >= 5) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n}\nif (ring >= 2) {\n  const str = Math.max(1, ring - 1)\n  for (const c of allCreatures()) {\n    if (distance(caster, c) <= 12 && (c.code === caster.code || isAlly(caster, c))) {\n      status(c, \"轮唱·和声\", 1)\n    }\n  }\n  hint(\"轮唱 \" + ring + \" 环：12m 内友方获得 1 回合「轮唱：和声」，强度 \" + (ring - 1) + \"（可消耗对应资源用 1 次该环位轮唱，不需学习；强度更高者覆盖较低者，不叠加）。\")\n}\nif (ring >= 3) hint(\"3 环：使用后 1 分钟内每回合可附赠表演检定（DC \" + (10 + 2 * ring) + \"），成功则 12m 内友方获得 1 回合和声（强度 \" + (ring - 2) + \"）。\")\nif (ring >= 4) hint(\"4 环：只要存在通向目标的路径即可命中，无视掩护（类似魔法飞弹）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mian-hua-fang-shou",
    "name": "棉花防守",
    "description": "2 环（每短休 2 次，1 动作，自身）：用绒毛包裹自身，获得物防 +55。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "草",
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
        "code": "levelMod(caster, \"物防\", 55)\nhint(\"棉花防守：自身物防 +55。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mo-zhua",
    "name": "磨爪",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次，1 动作，自身）：物攻 +35（4 环 +45）且 1 分钟命中 +2（4 环 +3）；命中加成生效期间对触及内生物近战攻击原始掷骰至少 5；3 环起 3 回合内第一次近战命中减值无效（6 环用动作施放则 3 回合内所有近战命中减值无效）。",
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
    "params": [
      {
        "key": "附赠动作",
        "label": "6 环：改用 1 个附赠动作施放（不再获得「3 回合内所有近战命中减值无效」）",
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
        "code": "const atk = ring >= 4 ? 45 : 35\nconst hit = ring >= 4 ? 3 : 2\nlevelMod(caster, \"物攻\", atk)\nattrMod(caster, \"命中\", hit)\nhint(\"磨爪：物攻 +\" + atk + \"，命中 +\" + hit + \"，持续 1 分钟；命中加成生效期间，你对触及范围内生物发动的近战攻击原始掷骰至少为 5（请手动核对）。\")\nif (ring >= 3) {\n  if (ring >= 6 && !附赠动作) hint(\"6 环（1 动作施放）：3 回合内你对触及范围内生物发动的所有近战攻击命中减值无效。\")\n  else {\n    nextAttackMod(caster, { ignoreMissPenalty: true, uses: 1 })\n    hint(\"3 环起：3 回合内你对触及范围内生物发动的第一次近战攻击命中减值无效（已注入下一次攻击修正）。\")\n  }\n}\nif (ring >= 6 && 附赠动作) hint(\"6 环：已以 1 个附赠动作施放本招式。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mu-jiao",
    "name": "木角",
    "description": "2 环 85→130 草物理穿刺（触及）：回复有效伤害 50% HP（4 环起攻击流血目标改为 75%，≥5 层流血 100%）；体质豁免失败 +2 层流血（3 环 3 层，上限 10；6 环成功也 +1 层）；5 环对流血目标伤害后物攻与特攻 -15；6 环可用攻击动作。",
    "meta": {
      "ring": 2,
      "power": 85,
      "elemType": "草",
      "psType": "物理",
      "costPP": 60,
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
        "code": "const p = [0, 0, 85, 100, 115, 125, 130][ring] || 85\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"草\", aspect: \"穿刺\", upcastBonus: false })\n  if (r.damage > 0) {\n    const had = Number(t.status(\"流血\")) || 0\n    let ratio = 0.5\n    if (ring >= 4 && had > 0) ratio = had >= 5 ? 1 : 0.75\n    heal(caster, Math.floor(r.damage * ratio))\n    if (ring >= 5 && had > 0) {\n      levelMod(t, \"物攻\", -15)\n      levelMod(t, \"特攻\", -15)\n    }\n  }\n  if (r.damage > 0) {\n    const sv = save(t, \"体质\")\n    if (!sv.ok) status(t, \"流血\", ring >= 3 ? 3 : 2)\n    else if (ring >= 6) status(t, \"流血\", 1)\n  }\n}\nhint(\"木角：回复量为本次有效伤害的 50%\" + (ring >= 4 ? \"（攻击流血目标 75%、≥5 层流血 100%）\" : \"\") + \"；流血上限 10 层\" + (ring >= 6 ? \"；6 环可用攻击动作使用本招式\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.nin-xian-qing",
    "name": "您先请",
    "description": "3 环（每短休 1 次，6 环 2 次，12m）：指定一个仍拥有反应的自愿友方，其消耗 1 个反应立即施放一个 1 动作、持续时间为立即的攻击/招式/法术（6 环可含 1 附赠动作且无持续时间限制）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "妖精",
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
        "code": "hint(\"您先请：请在 12m 内选择一名仍拥有反应的友方生物作为目标。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  resource(t, \"reaction\", -1)\n  hint(t.name + \"：消耗 1 个反应，立即施放其接下来一回合的动作——\" + (ring >= 6 ? \"施法资源为 1 动作或 1 附赠动作、持续时间不限（可专注/持续多回合）的招式或法术\" : \"施法资源为 1 动作、持续时间为立即的攻击、招式或法术\") + \"（PP 等资源照常消耗）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pan-quan",
    "name": "盘蜷",
    "description": "2 环（每短休 1 次，4 环 2 次，1 动作，自身）：物攻、物防 +35（6 环 +45）且 1 分钟命中 +2（6 环 +4）；3 环起可选进入「盘蜷」状态：获得 2×种族等级 层刚毅、所受伤害修正 -1，移动/改姿势/倒地等解除；6 环进入状态时获 130 威力护盾（体质，状态结束消失，力量豁免优势）。",
    "meta": {
      "ring": 2,
      "power": 130,
      "elemType": "无属性",
      "costPP": 60,
      "maxCharge": 1,
      "maxChargeByRing": {
        "4": 2
      },
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "盘蜷状态",
        "label": "3 环起：使用后进入「盘蜷」状态（刚毅 + 伤害修正 -1，6 环附 130 威力护盾）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "护盾值",
        "label": "盘蜷状态护盾威力",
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
        "name": "盘蜷",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 0,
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
        "code": "const buff = ring >= 6 ? 45 : 35\nconst hitBonus = ring >= 6 ? 4 : 2\nlevelMod(caster, \"物攻\", buff)\nlevelMod(caster, \"物防\", buff)\nattrMod(caster, \"命中\", hitBonus)\nhint(\"盘蜷：物攻、物防 +\" + buff + \"，命中 +\" + hitBonus + \"，持续 1 分钟。\")\nif (ring >= 3 && 盘蜷状态) {\n  const layers = Math.max(1, 2 * (Number(caster.raceLevel) || 1))\n  status(caster, \"刚毅\", layers)\n  status(caster, \"盘蜷\", 10)\n  if (ring >= 6) {\n    shield(caster, 130, { power: true, type: \"无属性\", mod: \"体质\" })\n    vars.护盾值 = 130\n  }\n  hint(\"盘蜷状态：获得 \" + layers + \" 层刚毅（2×种族等级），受到的所有伤害修正 -1；视为需要保持 S 成分；移动（含被动/被击退，不含传送）或使用会改变身体姿势的普通攻击/招式/法术/基础动作（含疾走、回避）或陷入倒地/恐慌/魅惑/失能时解除（可保持至长休；5 环起不含 S 成分的动作不解除）\" + (ring >= 6 ? \"；6 环：给予自身 130 威力护盾（体质），护盾存在期间力量豁免具有优势，状态结束时护盾消失；状态期间可用 1 动作（不耗 PP）再次获得该护盾\" : \"\") + \"。\")\n}"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"盘蜷\") {\n  const sp = Number(vars.护盾值) || 0\n  if (sp > 0) {\n    removeShield(caster, sp)\n    vars.护盾值 = 0\n    hint(\"盘蜷状态结束：对应护盾立即消失。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.po-ke",
    "name": "破壳",
    "description": "3 环（每短休 1 次，1 动作，自身）：物攻、特攻 +45，物防、特防 -45，接下来 1 分钟移动力上升 4m。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "一般",
      "costPP": 90,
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
        "name": "破壳",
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
        "code": "levelMod(caster, \"物攻\", 45)\nlevelMod(caster, \"特攻\", 45)\nlevelMod(caster, \"物防\", -45)\nlevelMod(caster, \"特防\", -45)\nstatus(caster, \"破壳\", 10)\nhint(\"破壳：物攻、特攻 +45，物防、特防 -45，移动力上升 4m，持续 1 分钟。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qi-zha",
    "name": "欺诈",
    "description": "1 环附赠（每短休 1 次，3 环 2 次，触及）：智力豁免失败——若你的物攻变化等级低于目标则提升至与目标相同（5 环目标等量下降，最多降至其基准）；否则本回合内你对目标的近战攻击相关豁免具有劣势（3 环获得优势，5 环持续 1 回合并作用于所有近战攻击）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "恶",
      "costPP": 30,
      "maxCharge": 1,
      "maxChargeByRing": {
        "3": 2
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
        "code": "for (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (save(t, \"智力\").ok) { hint(t.name + \" 智力豁免成功：欺诈失败。\"); continue }\n  const mine = levelOf(caster, \"物攻\")\n  const theirs = levelOf(t, \"物攻\")\n  if (mine < theirs) {\n    const diff = theirs - mine\n    levelMod(caster, \"物攻\", diff)\n    if (ring >= 5) {\n      const base = levelBaseOf(t, \"物攻\")\n      const cur = levelOf(t, \"物攻\")\n      const drop = Math.min(diff, Math.max(0, cur - base))\n      if (drop > 0) levelMod(t, \"物攻\", -drop)\n      hint(t.name + \"：你的物攻变化等级 +\" + diff + \"（提升至与目标相同）；5 环起目标等量下降 \" + drop + \"（最多降至其基准值 \" + base + \"）。\")\n    } else {\n      hint(t.name + \"：你的物攻变化等级 +\" + diff + \"（提升至与目标相同）。\")\n    }\n  } else {\n    if (ring >= 5) {\n      nextAttackMod(caster, { adv: 1, uses: 1 })\n      hint(t.name + \"：5 环——本回合你对目标的近战攻击具有优势，且目标对该攻击相关豁免具有劣势（持续至目标下下回合开始）。\")\n    } else if (ring >= 3) {\n      nextAttackMod(caster, { adv: 1, uses: 1 })\n      hint(t.name + \"：本回合你对目标（处于触及内）的近战攻击具有优势。\")\n    } else {\n      hint(t.name + \"：本回合你对其下一次近战攻击（目标处于触及内）的相关豁免具有劣势。\")\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qi-miao-kong-jian",
    "name": "奇妙空间",
    "description": "3 环（每短休 1 次，30m 内所有生物 3 回合，升环每环 +1 回合）：状态期间仅在计算伤害时物防与特防互换（能力变化等级不互换）；非自愿目标在空间创造时或自身回合开始时可魅力豁免免除至下回合开始。",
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
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "奇妙空间",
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
    "aim": {
      "shape": "circle",
      "range": 30,
      "side": "any",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const dur = 3 + Math.max(0, ring - 3)\nhint(\"奇妙空间：使你与 30m 范围内所有生物进入「奇妙空间」\" + dur + \" 回合（状态已施加，请为范围内所有生物选中）。状态期间仅在计算伤害时物防与特防互换（能力变化等级不互换，例如获得物防变化等级不会加到特防上）。\")\nfor (const t of targets) {\n  if (t.code !== caster.code && !isAlly(caster, t)) {\n    if (save(t, \"魅力\").ok) { hint(t.name + \" 魅力豁免成功：免受奇妙空间影响，持续至其下回合开始（其回合开始时可再豁免）。\"); continue }\n  }\n  status(t, \"奇妙空间\", dur)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qing-cao-jiao-ban-ji",
    "name": "青草搅拌机",
    "description": "1 环 70→150（草特殊挥砍，12m 一点，半径 2m/3 环 3m/6 环 4m，1 动作）：敏捷豁免失败受伤并命中 -2 1 回合（4 环 -4），成功 -2；2 环起力量豁免失败束缚（5 环 3 回合）；6 环可生成 5 层青草场地 10 回合（每短休一次）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "生成场地",
        "label": "6 环：每短休一次，在范围内产生 5 层青草场地 10 回合",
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
        "name": "青草搅拌机·失准",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": -2,
        "underAttackMdf": 0
      },
      {
        "name": "青草搅拌机·失准4",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": -4,
        "underAttackMdf": 0
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 115, 125, 140, 150][ring] || 70\nconst rad = ring >= 6 ? 4 : ring >= 3 ? 3 : 2\nhint(\"青草搅拌机：12m 内一点周围 \" + rad + \"m 半径内所有目标。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"草\", aspect: \"挥砍\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    status(t, ring >= 4 ? \"青草搅拌机·失准4\" : \"青草搅拌机·失准\", 1)\n    if (ring >= 2 && !save(t, \"力量\").ok) status(t, \"束缚\", ring >= 5 ? 3 : 1)\n  }\n}\nif (ring >= 2) hint(\"2 环：束缚目标每回合开始可力量豁免解除，队友也可协助（力量对抗施法者施法属性检定或令其再豁免）。\")\nif (ring >= 6 && 生成场地) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"青草场地\", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })\n  hint(\"青草搅拌机 6 环：影响范围产生 5 层青草场地 10 回合（治疗仅友方，伤害与效应增强仅非友方；同一施术者同时只能 1 片）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qing-yan",
    "name": "青焰",
    "description": "3 环 120→150（火特殊，前方 1m×12m 线，5 环 3m 宽，1 动作）：敏捷豁免失败受伤并 5 层灼伤，成功 -2 无灼伤；4 环可用攻击动作；6 环不伤友方，或用凝聚射线指定 12m 单体（豁免成功也不减伤且仍 5 灼伤；失败 +1 且附加严重灼伤）。",
    "meta": {
      "ring": 3,
      "power": 120,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 90,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "凝聚射线",
        "label": "6 环：改为对 12m 内一名指定目标射出（豁免成功不减伤且仍 5 灼伤；失败 +1 且附加严重灼伤）",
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
        "code": "const p = [0, 0, 0, 120, 130, 140, 150][ring] || 120\nconst ray = ring >= 6 && 凝聚射线\nif (!ray) hint(\"青焰：前方 \" + (ring >= 5 ? \"3\" : \"1\") + \"m 宽 12m 长范围内的所有目标\" + (ring >= 6 ? \"（6 环不伤友方）\" : \"\") + \"。\")\nfor (const t of targets) {\n  const friendly = t.code === caster.code || isAlly(caster, t)\n  if (ray) {\n    if (t.code === caster.code) continue\n    const sv = save(t, \"敏捷\")\n    if (!sv.ok) {\n      damage(t, p, { type: \"火\", modifier: 1, upcastBonus: false })\n      status(t, \"严重灼伤\", 1)\n    } else {\n      damage(t, p, { type: \"火\", upcastBonus: false })\n      status(t, \"灼伤\", 5)\n    }\n  } else {\n    if (ring >= 6 && friendly) continue\n    const sv = save(t, \"敏捷\")\n    damage(t, p, { type: \"火\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n    if (!sv.ok) status(t, \"灼伤\", 5)\n  }\n}\nif (ring >= 4) hint(\"4 环起可用攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qing-chu-zhi-yan",
    "name": "清除之烟",
    "description": "1 环 40→85 毒特殊（自身周围 3m，2 环 4m、5 环 6m）：魅力豁免失败使各项能力变化等级朝各自基准值回归 20 层（4 环 30、6 环 40）；2 环不受受威胁影响；3 环可选不伤害友方（其魅力豁免自动成功）；升环 DC +1。",
    "meta": {
      "ring": 1,
      "power": 40,
      "elemType": "毒",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "不伤害友方",
        "label": "3 环：不对友方造成伤害（友方魅力豁免视为自动成功）",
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
        "code": "const p = [0, 40, 50, 65, 70, 80, 85][ring] || 40\nconst rad = ring >= 5 ? 6 : ring >= 2 ? 4 : 3\nconst reduce = ring >= 6 ? 40 : ring >= 4 ? 30 : 20\nhint(\"清除之烟：距离你 \" + rad + \"m 范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  const ally = t.code !== caster.code && isAlly(caster, t)\n  if (ally && ring >= 3 && 不伤害友方) continue\n  const opts = { type: \"毒\", noAttackRoll: true, upcastBonus: false }\n  if (ring >= 2) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n  if (save(t, \"魅力\").ok) continue\n  for (const stat of [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]) {\n    const cur = levelOf(t, stat)\n    const base = levelBaseOf(t, stat)\n    if (cur === base) continue\n    const step = Math.min(reduce, Math.abs(cur - base))\n    levelMod(t, stat, cur > base ? -step : step)\n  }\n  hint(t.name + \" 魅力豁免失败：各项能力变化等级朝各自基准值回归 \" + reduce + \" 层。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.re-shui",
    "name": "热水",
    "description": "2 环 45→70 水特殊 + 45→70 火特殊（12m 受威胁，同一攻击掷骰）：受到火属性伤害者体质豁免失败 +3 层灼伤（4 环 5 层）；3 环可任选水/火为属性一致加成属性；5 环不受受威胁影响；6 环主目标周围 1.5m 其他目标体质豁免失败 +3 层灼伤（不受伤），主目标获得灼伤后立即追加灼伤转严重灼伤豁免（DC=层数+15）。",
    "meta": {
      "ring": 2,
      "power": 45,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "属性一致",
        "label": "3 环：属性一致加成属性选「水」或「火」",
        "type": "string",
        "default": "水"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 45, 55, 60, 65, 70][ring] || 45\nconst burn = ring >= 4 ? 5 : 3\nhint(\"热水：\" + (ring >= 5 ? \"本招式不受受威胁状态影响。\" : \"12m 受威胁。\") + \"3 环起可在水/火中选择属性一致加成属性（当前参数：\" + String(属性一致) + \"）。\")\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (i > 0) {\n    if (ring < 6) continue\n    if (!save(t, \"体质\").ok) status(t, \"灼伤\", 3)\n    continue\n  }\n  const nat = rollAttackNatural()\n  damage(t, p, { type: \"水\", natural: nat, ignoreMissPenalty: ring >= 5, upcastBonus: false })\n  const rf = damage(t, p, { type: \"火\", natural: nat, ignoreMissPenalty: ring >= 5, upcastBonus: false })\n  if (rf.damage > 0) {\n    if (!save(t, \"体质\").ok) {\n      status(t, \"灼伤\", burn)\n      if (ring >= 6) {\n        const layers = Number(t.status(\"灼伤\")) || 0\n        if (layers > 0 && !save(t, \"体质\", { dc: layers + 15 }).ok) hint(t.name + \"：灼伤转严重灼伤体质豁免（DC \" + (layers + 15) + \"）失败 → 进入严重灼伤（层数不足 20 时灼伤全部消失，请手动处理）。\")\n      }\n    }\n  }\n}\nif (ring >= 6) hint(\"6 环：主目标周围 1.5m 的其他目标也进行体质豁免（可选入列表），失败获得 3 层灼伤（不受伤）；列表第一个以外的目标按此处理。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sao-wei-pai-da",
    "name": "扫尾拍打",
    "description": "1 环 30/35/45 一般物理钝击（触及）：1+1d4（4 环 1d3+1d4、6 环 2d4）次；2 环起攻击后 ≥1 次伤害则感知豁免失败叠等同伤害次数的畏缩（5 环 ×2），对畏缩目标 +0.5；3 环 ≥5 次伤害则豁免劣势；6 环对震慑目标 +1 且攻击次数掷两次取高。",
    "meta": {
      "ring": 1,
      "power": 30,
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
        "code": "const pFirst = ring <= 3 ? [0, 30, 35, 45][ring] : 45 + 10 * (ring - 3)\nconst pOther = [0, 30, 35, 45, 45, 45, 45][ring] || 30\nfor (const t of targets) {\n  let hits = 0\n  if (ring >= 6) {\n    const a = randInt(1, 4) + randInt(1, 4)\n    hits = t.hasStatus(\"震慑\") ? Math.max(a, randInt(1, 4) + randInt(1, 4)) : a\n  } else if (ring >= 4) {\n    hits = randInt(1, 3) + randInt(1, 4)\n  } else {\n    hits = 1 + randInt(1, 4)\n  }\n  const mod = ring >= 6 && t.hasStatus(\"震慑\") ? 1 : t.hasStatus(\"畏缩\") ? 0.5 : 0\n  let hurt = 0\n  for (let i = 0; i < hits; i++) {\n    const r = damage(t, i === 0 ? pFirst : pOther, { type: \"一般\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n    if (r.damage > 0) hurt++\n  }\n  if (ring >= 2 && hurt > 0) {\n    const svOpts = {}\n    if (ring >= 3 && hurt >= 5) svOpts.dis = 1\n    if (!save(t, \"感知\", svOpts).ok) status(t, \"畏缩\", ring >= 5 ? hurt * 2 : hurt)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shan-lan-shuai",
    "name": "山岚摔",
    "description": "1 环 60→105 格斗物理钝击（触及）：攻击具有 +2 优势；2 环力量豁免失败被擒抱；3 环暴击时目标体质豁免失败昏迷 1 回合；4 环攻击掷骰最终值 ≥10+环位可无视豁免直接擒抱；5 环目标已被你擒抱时暴击阈值 -2；6 环暴击时攻击掷骰额外加一次力量调整值（至少 0）。",
    "meta": {
      "ring": 1,
      "power": 60,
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
        "code": "const p = [0, 60, 65, 80, 90, 95, 105][ring] || 60\nfor (const t of targets) {\n  const held = grappledBy(t)\n  const opts = { type: \"格斗\", aspect: \"钝击\", adv: 2, upcastBonus: false }\n  if (ring >= 5 && held && held.code === caster.code) opts.critThreshold = 18\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2 && !save(t, \"力量\").ok) grapple(t, caster)\n  if (ring >= 3 && r.crit && !t.hasStatus(\"昏迷\") && !save(t, \"体质\").ok) status(t, \"昏迷\", 1)\n  if (ring >= 4 && Number(r.rawRoll) >= 10 + ring) {\n    if (!held || held.code !== caster.code) grapple(t, caster)\n    hint(t.name + \"：攻击掷骰最终值 \" + r.rawRoll + \" ≥ \" + (10 + ring) + \" → 直接擒抱（无视 2 环力量豁免结果）。\")\n  }\n  if (ring >= 6 && r.crit) hint(t.name + \" 被 6 环山岚摔暴击：攻击掷骰额外增加一次你的力量调整值（至少 0），请手动加值。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shao-jin",
    "name": "烧尽",
    "description": "1 环 50 火特殊（12m 受威胁）：魅力豁免失败进入「烧尽」状态 1 分钟——目标无法使用带材料（M）成分的招式与法术；每回合开始可敏捷豁免解除，队友可协助动作敏捷对抗或令其再豁免。",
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
        "name": "烧尽",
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
        "code": "for (const t of targets) {\n  damage(t, 50, { type: \"火\", upcastBonus: false })\n  if (!save(t, \"魅力\").ok) {\n    status(t, \"烧尽\", 10)\n    hint(t.name + \" 进入「烧尽」状态 1 分钟：无法使用带材料（M）成分的招式及法术（不是烧毁其身上的施法材料）；每回合开始可敏捷豁免解除，队友可用协助动作进行敏捷对抗检定（对抗施法者施法关键属性检定）或令其再豁免一次。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-mi-zhi-jian",
    "name": "神秘之剑",
    "description": "1 环 100→175 格斗物理挥砍（触及，1 动作，特攻）：2 环起无视掩护；3 环可用攻击动作；4 环攻击前目标魅力豁免失败则目标物防 -15 且你特攻 +15；5 环攻击具有优势时命中减值无效；6 环施法距离 3m、触及内攻击优势、触及外目标的 4 环魅力豁免劣势。",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nfor (const t of targets) {\n  const near = distance(caster, t) <= 1.5\n  if (ring >= 4) {\n    const svOpts = {}\n    if (ring >= 6 && !near) svOpts.dis = 1\n    if (!save(t, \"魅力\", svOpts).ok) {\n      levelMod(t, \"物防\", -15)\n      levelMod(caster, \"特攻\", 15)\n    }\n  }\n  const opts = { type: \"格斗\", aspect: \"挥砍\", attack: \"特攻\", def: \"物防\", upcastBonus: false }\n  if (ring >= 6 && near) opts.adv = 1\n  damage(t, p, opts)\n}\nif (ring >= 2) hint(\"2 环起：攻击无视掩护，可直接攻击触及内被掩体/墙壁遮挡的目标。\")\nif (ring >= 3) hint(\"3 环起：可用 1 个攻击动作施放本招式。\")\nif (ring >= 5) hint(\"5 环：当本招式攻击具有优势时，同时获得命中减值无效。\")\nif (ring >= 6) hint(\"6 环：施法距离改为 3m；攻击触及范围内目标时获得优势；攻击触及范围外目标时，目标对 4 环的魅力豁免具有劣势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sheng-jian",
    "name": "圣剑",
    "description": "1 环 85→175 格斗物理挥砍（触及）：攻击原始掷骰至少为 5；2 环起预备时自动获得固有招式「圣剑：普通攻击」；3 环起满 HP 或上回合起未受伤时获得「圣剑解封」（攻击具有优势且命中减值无效），可付 1 附赠动作进入；4 环起解封时可选剑气（前方 3m 宽 6m 远，6 环 12m，修正 -2）；5 环起解封时可选剑阵（自身半径 2m，6 环 3m，修正 -1）；6 环护盾未击穿 HP 视为未受伤。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "剑气形态",
        "label": "4 环：解封时向前斩出剑气（3m 宽 6m 远，6 环 12m；范围内所有敌人，修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "剑阵形态",
        "label": "5 环：解封时以自身为中心剑阵（半径 2m，6 环 3m；范围内所有敌人，修正 -1）",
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
        "name": "圣剑解封",
        "accumulate": false,
        "stack": 1,
        "lossOnTurn": 1,
        "lossOnHit": 1,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0
      }
    ],
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst 解封 = ring >= 3 && (caster.hpRatio >= 1 || caster.hasStatus(\"圣剑解封\"))\nif (ring >= 3 && caster.hpRatio >= 1 && !caster.hasStatus(\"圣剑解封\")) status(caster, \"圣剑解封\", 1)\nif (ring >= 2) hint(\"圣剑：预备 2 环或以上本招式时自动获得 2 环固有招式「圣剑：普通攻击」，解除预备时移除。\")\nconst 剑气 = ring >= 4 && 剑气形态\nconst 剑阵 = !剑气 && ring >= 5 && 剑阵形态\nconst mod = 剑气 ? -2 : 剑阵 ? -1 : 0\nif (解封) hint(\"圣剑解封：本招式与圣剑：普通攻击攻击具有优势且命中减值无效（请手动处理，或使用 nextAttackMod 注入）。\")\nif (剑气) hint(\"剑气：前方 3m 宽 \" + (ring >= 6 ? \"12m\" : \"6m\") + \" 远范围内所有敌人（友方不受影响，不受受威胁影响），伤害修正 -2。\")\nif (剑阵) hint(\"剑阵：以自身为中心半径 \" + (ring >= 6 ? \"3m\" : \"2m\") + \" 所有敌人（友方不受影响），伤害修正 -1；被剑阵命中的目标 1 回合内受到圣剑：普通攻击时属性相克伤害修正至少 +1。\")\nfor (const t of targets) {\n  damage(t, p, { type: \"格斗\", aspect: \"挥砍\", modifier: mod, naturalFloor: 5, upcastBonus: false })\n}\nif (ring >= 6) hint(\"6 环：当你持有护盾且伤害未击穿护盾伤及 HP 时，对 3 环解封判定视为未受到伤害。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sheng-jian-pu-tong-gong-ji",
    "name": "圣剑：普通攻击",
    "description": "2 环 110→175 格斗物理挥砍（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nfor (const t of targets) {\n  damage(t, p, { type: \"格斗\", aspect: \"挥砍\", upcastBonus: false })\n}\nhint(\"圣剑：普通攻击：1 个攻击动作，视为一次近战徒手或近战武器普通攻击（可与其他普通攻击增益叠加）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.suan-ye-zha-dan",
    "name": "酸液炸弹",
    "description": "1 环 80→140（酸特殊，12m 受威胁，1 动作）：2 环体质豁免失败 2 层腐蚀（4 环 3 层）；3 环起目标点 1.5m（6 环 3m）内其他目标敏捷豁免失败受同威力伤害但修正 -2（5 环 -1 且触发其他效果）；6 环起可用攻击动作。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "酸",
      "psType": "特殊",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nif (targets.length > 0) {\n  const main = targets[0]\n  damage(main, p, { type: \"酸\", upcastBonus: false })\n  if (ring >= 2 && !save(main, \"体质\").ok) status(main, \"腐蚀\", ring >= 4 ? 3 : 2)\n}\nif (ring >= 3 && targets.length > 1) {\n  const mod = ring >= 5 ? -1 : -2\n  hint(\"酸液炸弹：\" + (ring >= 6 ? \"目标点 3m\" : \"目标点 1.5m\") + \" 内其他目标（列表第 2 个起）。\")\n  for (let i = 1; i < targets.length; i++) {\n    const t = targets[i]\n    if (!save(t, \"敏捷\").ok) {\n      damage(t, p, { type: \"酸\", modifier: mod, upcastBonus: false })\n      if (ring >= 5 && !save(t, \"体质\").ok) status(t, \"腐蚀\", ring >= 4 ? 3 : 2)\n    }\n  }\n}\nif (ring >= 6) hint(\"6 环：可用攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tong-bu-gan-rao",
    "name": "同步干扰",
    "description": "4 环 140→170 超能力特殊：对自身周围 12m 内与你至少共享一个属性的敌方目标造成伤害；5 环起若你身上有常规负面累积/持续状态，目标魅力豁免失败可转移其中一种（累积至多 20 层，持续至多 3 回合）；6 环可对属性不同者施放但不造成伤害且目标豁免优势；属性完全一致时伤害修正 +1 且豁免劣势，且失能/魅惑中也可施放。",
    "meta": {
      "ring": 4,
      "power": 140,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 120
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
        "code": "const p = [0, 0, 0, 0, 140, 155, 170][ring] || 140\nconst mine = caster.types || []\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const theirs = t.types || []\n  let shared = false\n  for (const ty of mine) { if (theirs.indexOf(ty) >= 0) shared = true }\n  let same = mine.length > 0 && mine.length === theirs.length\n  for (const ty of mine) { if (theirs.indexOf(ty) < 0) same = false }\n  if (!shared) {\n    if (ring >= 6) hint(t.name + \"：属性不同，6 环下不造成伤害，可尝试施放（目标魅力豁免具有优势）。\")\n    else hint(t.name + \"：与你无相同属性，不受影响。\")\n    continue\n  }\n  const svOpts = {}\n  if (ring >= 6 && same) svOpts.dis = 1\n  damage(t, p, { type: \"超能力\", noAttackRoll: true, modifier: ring >= 6 && same ? 1 : 0, upcastBonus: false })\n  if (ring >= 5) {\n    const sv = save(t, \"魅力\", svOpts)\n    if (!sv.ok) hint(t.name + \" 魅力豁免失败：若你身上有常规负面累积/持续状态，可选择将其中一种转移给该目标（累积至多 20 层、持续至多 3 回合，来源随你；专注类状态视为同一来源，占用同一专注）。\")\n  }\n}\nif (ring >= 6) hint(\"同步干扰 6 环：即使你处于失能、魅惑等通常无法行动的状态也可施放；目标与你的属性完全一致时伤害修正 +1 且其魅力豁免具有劣势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wu-ni-bo",
    "name": "污泥波",
    "description": "3 环 115→150 毒特殊（自身周围 3m）：敏捷豁免失败受伤并 +3 层中毒，成功修正 -2；4 环每层中毒伤害修正 +0.1（最多 +1）；5 环失败后体质豁免失败再 +3 层中毒；6 环该次失败改为立即结算中毒与剧毒伤害（不扣层数）再 +5 层中毒。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "毒",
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
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nhint(\"污泥波：自身周围 3m 范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const sv = save(t, \"敏捷\")\n  let mod = sv.ok ? -2 : 0\n  if (ring >= 4) mod += Math.min(1, 0.1 * (Number(t.status(\"中毒\")) || 0))\n  damage(t, p, { type: \"毒\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (sv.ok) continue\n  status(t, \"中毒\", 3)\n  if (ring >= 5 && !save(t, \"体质\").ok) {\n    if (ring >= 6) {\n      if ((Number(t.status(\"中毒\")) || 0) > 0) tickStatus(t, \"中毒\")\n      if ((Number(t.status(\"剧毒\")) || 0) > 0) tickStatus(t, \"剧毒\")\n      status(t, \"中毒\", 5)\n    } else {\n      status(t, \"中毒\", 3)\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xia-pan-ti",
    "name": "下盘踢",
    "description": "1 环 65（3 环 100、5 环 125）格斗物理钝击（触及）：敏捷豁免失败倒地，即使成功也获得「踉跄」2 回合（5 环 3 回合）；3 环施法属性可选力量/敏捷并用攻击动作；5 环拥有踉跄的目标对本招式敏捷豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "施法属性",
        "label": "3 环起：施法关键属性（力量 / 敏捷）",
        "type": "string",
        "default": "力量"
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
        "code": "const p = [0, 65, 65, 100, 100, 125, 125][ring] || 65\nhint(\"下盘踢：触及单体；3 环起施法属性可选力量/敏捷并用攻击动作施放；踉跄：移动消耗 +1 倍、敏捷豁免与体操检定劣势，陷入倒地/束缚/失能或协助动作可解除。\")\nfor (const t of targets) {\n  const svOpts = {}\n  if (ring >= 5 && t.hasStatus(\"踉跄\")) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  const opts = { type: \"格斗\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 3) opts.mod = 施法属性\n  damage(t, p, opts)\n  if (!sv.ok) status(t, \"倒地\", 1)\n  status(t, \"踉跄\", ring >= 5 ? 3 : 2)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xu-neng-yan-xi",
    "name": "蓄能焰袭",
    "description": "1 环 70→140 火物理钝击（3m 冲锋，4 环 6m 不受受威胁，不招致借机）：之后本回合获得 +2m 移动力（2 环 +4m，3 环攻击动作施放为 +2m）；5 环体质失败 3 层灼伤；6 环可选下回合开始获得移动力，并可耗 3m 移动力解除束缚/直接移动力下降状态，经过困难地形不受额外消耗。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "火",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "延迟移动",
        "label": "6 环：改为下回合开始获得移动力",
        "type": "bool",
        "default": false
      },
      {
        "key": "解除束缚",
        "label": "6 环：额外花费 3m 移动力解除束缚/直接移动力下降状态之一",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nfor (const t of targets) {\n  const opts = { type: \"火\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 4) opts.ignoreMissPenalty = true\n  const r = damage(t, p, opts)\n  if (r.hit && ring >= 5) {\n    if (!save(t, \"体质\").ok) status(t, \"灼伤\", 3)\n  }\n}\nif (ring >= 6 && 解除束缚) { resource(caster, \"mov\", -3); removeStatus(caster, \"束缚\"); hint(\"蓄能焰袭（6 环）：已消耗 3m 移动力解除束缚（其他直接移动力下降状态请手动移除）。\") }\nconst extra = ring >= 2 && ring !== 3 ? 4 : 2\nif (ring >= 6 && 延迟移动) hint(\"蓄能焰袭（6 环）：下回合开始获得额外 +\" + extra + \"m 移动力。\")\nelse resource(caster, \"mov\", extra)\nhint(\"蓄能焰袭：消耗等量移动力冲刺至目标（不招致借机）；本回合获得 +\" + extra + \"m 移动力；6 环经过困难地形不受额外消耗。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-hou",
    "name": "延后",
    "description": "3 环（1 反应，6m，战斗开始先攻检定之前）：指定一个你能看见的生物，魅力豁免失败则其本次先攻检定 -1d10；升环每环豁免 DC +1。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "恶",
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
        "code": "hint(\"延后：战斗开始时、先攻检定之前以 1 个反应指定 6m 内你能看见的一个生物。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"魅力\").ok) hint(t.name + \" 魅力豁免失败：本次先攻检定 -1d10（请手动在先攻检定中减去 1d10）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yuan-su-shi-yue",
    "name": "元素誓约",
    "description": "4 环 125 水/火/草特殊伤害（12m 受威胁，指定点 4m 半径 12m 高柱）：敌方敏捷豁免失败受伤、成功修正 -2；招式后留下对应誓约场 5 回合；若范围内有另一属性誓约场则目标修正 +1 且不生成新地形而是转化整片地形（不延长）；组合地形：彩虹（水+火，友方豁免优势/敌方劣势）、湿地（水+草，敌方移动 2 倍/回合开始力量失败束缚 1 回合）、火海（草+火，回合开始 100 威力火特殊状态伤害 + 4 层灼伤与炎热）。",
    "meta": {
      "ring": 4,
      "power": 125,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 120
    },
    "params": [
      {
        "key": "属性",
        "label": "选择属性：水 / 火 / 草（作为本招式属性一致加成属性）",
        "type": "string",
        "default": "火"
      },
      {
        "key": "转化已有地形",
        "label": "范围内存在另一属性的誓约场（目标修正 +1 且转化整片地形，不生成新地形）",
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
        "code": "const type = 属性 === \"水\" ? \"水\" : 属性 === \"草\" ? \"草\" : \"火\"\nconst mod = 转化已有地形 ? 1 : 0\nhint(\"元素誓约：12m（受威胁）内指定点半径 4m、12m 高的 \" + type + \" 柱；范围内所有敌方目标（请选中范围内敌人）敏捷豁免失败受伤、成功修正 -2。\" + (转化已有地形 ? \"范围内存在另一属性的誓约场：目标受到伤害修正 +1，且不生成新地形，而是将范围内的整片地形转化为「\" + type + \"之誓约场」（不延长持续时间）。\" : \"招式过后在 4m 范围内留下「\" + type + \"之誓约场」（持续 5 回合）。\"))\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, 125, { type: type, modifier: (sv.ok ? -2 : 0) + mod, upcastBonus: false })\n}\nenv.set(type + \"之誓约场\", 5)\nremind(\"誓约场（5 回合）\", type + \"之誓约场持续 5 回合（转化地形不延长）；组合：彩虹（水+火，友方所有豁免优势/敌方劣势）、湿地（水+草，敌方移动消耗 2 倍、回合开始力量豁免失败束缚 1 回合）、火海（草+火，敌方回合开始受 100 威力火特殊状态伤害 + 4 层灼伤与炎热）。组合规则请手动结算。\", { turns: 5, unit: \"round\" })"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.za-ji",
    "name": "杂技",
    "description": "1 环 85→175 飞行物理钝击（触及，1 动作 + 3m 移动力）：可先进行 DC 12+环位 敏捷技术检定，成功伤害修正 +1 否则 -1；成功时 2 环移动不耗移动力且无借机、4 环 +1 优势、5 环回避 +5、6 环命中减值无效并获得回避动作效果。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "敏捷检定",
        "label": "施放前的敏捷技术检定（DC 12+环位）结果：「未检定」/「成功」/「失败」",
        "type": "string",
        "default": "未检定"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst res = String(敏捷检定)\nconst ok = res === \"成功\"\nconst tried = ok || res === \"失败\"\nconst mod = tried ? (ok ? 1 : -1) : 0\nif (tried) hint(\"杂技：敏捷技术检定 DC \" + (12 + ring) + \" \" + res + \" → 伤害修正 \" + (mod >= 0 ? \"+\" : \"\") + mod + \"。\")\nfor (const t of targets) {\n  const opts = { type: \"飞行\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n  if (ok && ring >= 4) opts.adv = 1\n  if (ok && ring >= 6) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n}\nif (ring >= 2) hint(\"2 环\" + (ok ? \"（检定成功）\" : \"\") + \"：施放时可不消耗移动力直线移动到目标附近直至其进入触及（施法资源仍需 3m 移动力）\" + (ok ? \"，且该移动不会招致借机攻击\" : \"\") + \"。\")\nif (ring >= 3) hint(\"3 环：可用 1 个攻击动作（+3m 移动力）施放本招式。\")\nif (ok && ring >= 5) hint(\"5 环：直到你的下一回合开始，获得回避 +5。\")\nif (ok && ring >= 6) hint(\"6 环：本次攻击命中减值无效，并获得一次回避动作的效果。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhao-huo-ban",
    "name": "找伙伴",
    "description": "4 环（12m，专注至多 1 分钟）：与目标建立连接，魅力豁免可抵抗；期间你或目标受到能力等级/移动力直接升降或获得常见累积/持续状态时对方同步获得；你因失能等中断专注时先让目标获得该状态再中断；临时来源状态在连接断开且不再满足条件时立刻消失；升环每多 1 环多连接 1 个目标。",
    "meta": {
      "ring": 4,
      "power": 0,
      "elemType": "妖精",
      "costPP": 120
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "找伙伴·连接",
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
        "code": "concentrate(caster)\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (!isAlly(caster, t) && save(t, \"魅力\").ok) { hint(t.name + \" 魅力豁免成功：不受找伙伴连接影响。\"); continue }\n  status(t, \"找伙伴·连接\", 10)\n  hint(\"找伙伴：\" + t.name + \" 与你建立连接（专注至多 1 分钟；每比 4 环多升 1 环可多连接 1 个目标）。期间你或目标受到能力等级/移动力直接上升或下降、或获得常见累积/持续状态时，对方同步获得同样效果；你因失能等中断专注时先让目标获得该状态再中断专注；因专注/环境等临时来源获得的状态在连接断开时若目标不再满足条件立刻消失。请手动同步。\")\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  for (const c of allCreatures()) {\n    if (c.hasStatus(\"找伙伴·连接\")) removeStatus(c, \"找伙伴·连接\")\n  }\n  hint(\"找伙伴专注结束：已断开与所有目标的连接（临时来源状态请按规则手动移除）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-chong-zuan",
    "name": "直冲钻",
    "description": "2 环 70→105 地面物理穿刺（3m，4 环 6m；1 动作 + 等量移动力）：攻击具有优势且不受受威胁影响，直线移动至目标身旁不触发借机攻击；3 环体质豁免失败 +3 层流血（5 环 4 层，上限 10；暴击时豁免劣势）；6 环主目标每 2 层流血暴击阈值 -1（最多 -5）。",
    "meta": {
      "ring": 2,
      "power": 70,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 60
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
        "code": "const p = [0, 0, 70, 85, 95, 100, 105][ring] || 70\nconst layer = ring >= 5 ? 4 : 3\nhint(\"直冲钻：\" + (ring >= 4 ? \"6m\" : \"3m\") + \" 内单体目标；直线移动至其身旁（不触发借机攻击）；攻击具有优势且不受受威胁状态影响。\")\nfor (const t of targets) {\n  const opts = { type: \"地面\", aspect: \"穿刺\", adv: 1, ignoreMissPenalty: true, upcastBonus: false }\n  if (ring >= 6) {\n    const bleed = Number(t.status(\"流血\")) || 0\n    const cut = Math.min(5, Math.floor(bleed / 2))\n    if (cut > 0) opts.critThreshold = 20 - cut\n  }\n  const r = damage(t, p, opts)\n  if (ring >= 3 && r.damage > 0) {\n    const svOpts = {}\n    if (ring >= 5 && r.crit) svOpts.dis = 1\n    if (!save(t, \"体质\", svOpts).ok) status(t, \"流血\", layer)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-yu-bo-dong",
    "name": "治愈波动",
    "description": "1 环 80→140 治疗（12m 单体）：2 环可改为目标点 1.5m 范围群体治疗（修正 -2）；4 环治疗后驱散一种常见负面累积状态 5 层；5 环可用附赠动作施放（修正 -2）；6 环治疗后一项低于基准的能力弱化向基准回归 10，群体范围改为 3m 及波动路径。",
    "meta": {
      "ring": 1,
      "power": 80,
      "elemType": "超能力",
      "costPP": 30,
      "actionCostByRing": {
        "5": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "群体治疗",
        "label": "2 环：改为治疗目标点 1.5m 范围内所有友方（6 环 3m 及路径，治疗修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "附赠施放",
        "label": "5 环：改用 1 个附赠动作施放（治疗修正 -2）",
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
        "code": "const p = [0, 80, 90, 110, 120, 130, 140][ring] || 80\nconst bonus = ring >= 5 && 附赠施放\nconst group = ring >= 2 && 群体治疗\nconst mod = (group ? -2 : 0) + (bonus ? -2 : 0)\nif (bonus) resource(caster, \"bonusAction\", -1)\nhint(\"治愈波动：\" + (group ? \"目标点周围 \" + (ring >= 6 ? \"3m 及波动路径宽 1m 内的友方\" : \"1.5m 内的所有友方\") + \"（请选中范围内友方）\" : \"12m 内单个目标\") + \"；治疗\" + (mod !== 0 ? \"修正 \" + mod : \"\") + (bonus ? \"（已扣除 1 附赠动作）\" : \"\") + \"。\")\nconst negs = [\"中毒\", \"灼伤\", \"冻伤\", \"溶解\", \"破防\", \"麻痹\", \"瞌睡\", \"潮湿\", \"干燥\", \"寒冷\", \"炎热\", \"困惑\", \"畏缩\", \"恍惚\", \"迷离\", \"腐蚀\", \"信息素\", \"看破\", \"共振\", \"诅咒\", \"流血\"]\nfor (const t of targets) {\n  heal(t, p, { modifier: mod })\n  if (ring >= 4) {\n    for (const s of negs) {\n      if ((Number(t.status(s)) || 0) > 0) { removeStatus(t, s, 5); break }\n    }\n  }\n  if (ring >= 6) {\n    for (const stat of [\"物攻\", \"物防\", \"特攻\", \"特防\", \"速度\"]) {\n      const cur = levelOf(t, stat)\n      const base = levelBaseOf(t, stat)\n      if (cur < base) { levelMod(t, stat, Math.min(10, base - cur)); break }\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhong-bang-chong-zhuang",
    "name": "重磅冲撞",
    "description": "1 环 75→130（钢物理钝击，触及，1 动作）：体重 ≥ 目标 2 倍（3 环 1.5 倍）伤害修正 +1；2 环体型大 ≥1 级且体重 ≥ 目标则攻击优势并体质豁免失败 2 层共振（5 环 3 层）；4 环即使不满足条件也需豁免，满足条件再倒地；6 环距离 6m、不受受威胁影响、可冲锋并伤害路径目标（修正 -2）。",
    "meta": {
      "ring": 1,
      "power": 75,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "体重倍数",
        "label": "你的体重 ÷ 目标体重（如 2 表示体重为目标 2 倍）",
        "type": "number",
        "default": 1
      },
      {
        "key": "体型差",
        "label": "你的体型比目标大几级（如 1 表示大 1 级）",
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
        "code": "const p = [0, 75, 90, 100, 115, 125, 130][ring] || 75\nconst w = Number(体重倍数) || 1\nconst sz = Number(体型差) || 0\nconst heavy1 = ring >= 3 ? w >= 1.5 : w >= 2\nconst big = sz >= 1 && w >= 1\nfor (const t of targets) {\n  const opts = { type: \"钢\", aspect: \"钝击\", upcastBonus: false }\n  if (heavy1) opts.modifier = 1\n  if (ring >= 2 && big) opts.adv = 1\n  damage(t, p, opts)\n  if (ring >= 2 && (ring >= 4 || big)) {\n    if (!save(t, \"体质\").ok) {\n      status(t, \"共振\", ring >= 5 ? 3 : 2)\n      if (ring >= 4 && big) status(t, \"倒地\", 1)\n    }\n  }\n}\nif (ring >= 6) hint(\"6 环：施法距离 6m、不受受威胁影响；可消耗等量移动力直线冲至目标旁（不招致借机），路径上宽度等于你体型的目标敏捷豁免失败受同威力伤害（修正 -2，不触发其余效果）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhong-ta",
    "name": "重踏",
    "description": "2 环 105→130（地面物理钝击，自身周围 3m 站在地面上的目标，1 动作）：敏捷豁免失败受伤并倒地，成功修正 -2；3 环友方自动通过，敌方成功也获「踉跄」2 回合；青草场地目标修正 -2 且不倒；近地飞行自动成功、高空飞行不受影响。",
    "meta": {
      "ring": 2,
      "power": 105,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "友方自动成功",
        "label": "3 环：友方目标自动通过本招式敏捷豁免",
        "type": "bool",
        "default": false
      },
      {
        "key": "青草场地",
        "label": "目标处于青草场地上（伤害修正 -2 且不会倒地）",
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
    "aim": {
      "shape": "circle",
      "range": 3,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = ring >= 3 ? 130 : 105\nhint(\"重踏：自身周围 3m 内站在地面上的所有目标；近地飞行生物敏捷豁免自动成功，高空飞行不受影响。\")\nfor (const t of targets) {\n  const friendly = t.code === caster.code || isAlly(caster, t)\n  let ok = save(t, \"敏捷\").ok\n  if (ring >= 3 && 友方自动成功 && friendly) ok = true\n  const mod = (ok ? -2 : 0) + (青草场地 ? -2 : 0)\n  damage(t, p, { type: \"地面\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (!ok) {\n    if (!青草场地) status(t, \"倒地\", 1)\n  } else if (ring >= 3 && !friendly) {\n    status(t, \"踉跄\", 2)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zi-wo-ji-li",
    "name": "自我激励",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次，1 动作，自身）：物攻、特攻 +35（4 环 +45）；可选周围 12m 内目标满足条件则进行 DC 12+环位 技术检定，成功改为 +45（4 环 +55，3 环特殊条件 +55/4 环 +65，6 环四维两项满足触发 3 环额外效果并复制目标一项能力变化）。",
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
        "key": "检定结果",
        "label": "目标满足条件时的技术检定（DC 12+环位）结果：「未检定」/「成功」/「失败」",
        "type": "string",
        "default": "未检定"
      },
      {
        "key": "目标两项均高",
        "label": "3 环：目标的物攻与特攻变化等级均高于你",
        "type": "bool",
        "default": false
      },
      {
        "key": "四维两项满足",
        "label": "6 环：目标物攻/特攻/物防/特防四项中有两项高于你（可触发检定与 3 环额外效果）",
        "type": "bool",
        "default": false
      },
      {
        "key": "复制能力",
        "label": "6 环：检定成功后复制目标的一项能力变化到自身（「无」/「物攻」/「物防」/「特攻」/「特防」）",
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
        "code": "const base = ring >= 4 ? 45 : 35\nconst bonus = ring >= 4 ? 55 : 45\nconst triple = ring >= 4 ? 65 : 55\nconst ok = String(检定结果) === \"成功\"\nconst trig3 = ring >= 3 && 目标两项均高\nconst trig6 = ring >= 6 && 四维两项满足\nlet gain = base\nif (ok) {\n  if (trig3 || trig6) gain = triple\n  else gain = bonus\n}\nlevelMod(caster, \"物攻\", gain)\nlevelMod(caster, \"特攻\", gain)\nhint(\"自我激励：物攻、特攻 +\" + gain + (ok ? \"（技术检定成功，DC \" + (12 + ring) + \"）\" : \"\") + \"。\")\nif (ring >= 6 && ok && String(复制能力) !== \"无\" && targets.length > 0) {\n  const t = targets[0]\n  const stList = [\"物攻\", \"物防\", \"特攻\", \"特防\"]\n  const st = stList.indexOf(String(复制能力)) >= 0 ? String(复制能力) : \"物攻\"\n  const cur = levelOf(caster, st)\n  const tv = levelOf(t, st)\n  levelMod(caster, st, tv - cur)\n  hint(\"6 环：已把 \" + t.name + \" 的\" + st + \"能力变化等级（\" + tv + \"）复制到自身（原 \" + cur + \"）。\")\n}\nif (!ok && String(检定结果) === \"失败\") hint(\"自我激励：技术检定失败，仅获得基础增益 \" + base + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zi-you-luo-ti",
    "name": "自由落体",
    "description": "3 环（触及，1 动作）：对触及内目标擒抱，成功后消耗等量移动力带其飞至高空（至少 3m）；高空期间无视大部分障碍物移动并获得「自由落体：投掷攻击」；可随时落回；至多至下下回合开始强行降落；敌人在高空失去擒抱则直接坠落；起飞可被借机攻击。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "飞行",
      "costPP": 90
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "自由落体·高空",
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
        "code": "for (const t of targets) {\n  if (t.code === caster.code) continue\n  const held = grappledBy(t)\n  if (held && held.code === caster.code) {\n    hint(\"自由落体：\" + t.name + \" 已被你擒抱，可直接消耗 PP 带其进入高空（无需擒抱检定）。\")\n  } else if (check(caster, \"运动\").ok) {\n    grapple(t, caster)\n  } else {\n    hint(\"自由落体：对 \" + t.name + \" 的擒抱检定失败（运动检定未通过），未能起飞。\")\n    continue\n  }\n  status(caster, \"自由落体·高空\", 2)\n  hint(\"自由落体：你带着 \" + t.name + \" 进入高空（至少 3m，可消耗更多移动力飞得更高；消耗等量移动力）。高空期间可无视大部分障碍物移动并获得招式「自由落体：投掷攻击」；可随时不耗动作一同落回地面；状态至多持续至你的下下回合开始，届时若仍在高空则一起强行降落（落点被占则随机最近空位）\" + \"；敌人在高空失去受擒抱状态则直接坠落（按高度结算坠落伤害，砸到其他目标时一并结算）；在敌人触及内起飞会引发其借机攻击（反应）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zi-you-luo-ti-tou-zhi-gong-ji",
    "name": "自由落体：投掷攻击",
    "description": "3 环（1 动作，每环位 0 PP，12m）：将擒抱的目标扔向 12m 内指定点，造成 155 威力飞行物理钝击伤害并位移至该点（被占则最近空位），攻击后立即降落至地面；投掷高度 >3m 时目标额外受到对应高度坠落效应；目标点有其他目标时其也受到砸击效应。",
    "meta": {
      "ring": 3,
      "power": 155,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 0
    },
    "params": [
      {
        "key": "投掷高度",
        "label": "投掷时所在高空高度（米；>3m 时目标额外受到坠落效应）",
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
        "code": "const h = Number(投掷高度) || 3\nfor (const t of targets) {\n  damage(t, 155, { type: \"飞行\", aspect: \"钝击\", upcastBonus: false })\n  if (h > 3) fallDamage(t, h)\n  hint(t.name + \"：被投掷至 12m 内指定点（落点被占则移动至最近空位）；攻击后你立即降落至地面。\")\n}\nif (h > 3) hint(\"投掷高度 \" + h + \"m（>3m）：已对目标额外结算坠落伤害；若目标点存在其他目标，其也会受到高空坠落砸击的相关效应（请手动结算）。\")\nelse hint(\"若投掷时高度大于 3m，目标还会受到额外坠落效应；目标点存在其他目标时其也会受到砸击效应。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.v-re-yan",
    "name": "V 热焰（V热焰）",
    "description": "1 环 90→190 火物理钝击（3m，2 环 4m、4 环 6m）：消耗移动力冲刺至目标触及内（不招致借机）；使用后自身物防与特防 -45（可叠加），若将目标 HP 降至 0 则不下降；2 环不受受威胁影响；3 环可选优势/修正 +1/原始掷骰至少 10，但双防改为 -70（5 环允许双防低于 -45 时使用并获 1 层力竭）；4 环可跨地形冲刺；6 环可令目标体质豁免失败昏迷 1 回合（可选目标劣势、自身也豁免失败则同昏迷）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "火",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "全力一击",
        "label": "3 环起：攻击优势 + 伤害修正 +1 + 原始掷骰至少 10，但本次双防下降改为 -70",
        "type": "bool",
        "default": false
      },
      {
        "key": "双防低于负45",
        "label": "5 环：你的双防能力变化等级有一项低于 -45（仅 5 环起可配合全力一击）",
        "type": "bool",
        "default": false
      },
      {
        "key": "昏迷判定",
        "label": "6 环：目标未处于昏迷时进行 DC=专注豁免难度 的体质豁免，失败昏迷 1 回合",
        "type": "bool",
        "default": false
      },
      {
        "key": "目标昏迷劣势",
        "label": "6 环：令目标该体质豁免具有劣势（你也因此进行 DC=招式DC 的体质豁免，失败也昏迷 1 回合）",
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
        "code": "const p = [0, 90, 120, 155, 165, 180, 190][ring] || 90\nhint(\"V 热焰：向 3m\" + (ring >= 4 ? \" / 6m\" : ring >= 2 ? \" / 4m\" : \"\") + \" 内目标冲刺至其触及内（消耗等量移动力，不招致周围目标借机攻击；4 环起可跨峡谷/高台等不可行走地形冲刺；请手动移动）。\")\nconst opts = { type: \"火\", aspect: \"钝击\", upcastBonus: false }\nif (ring >= 2) opts.ignoreMissPenalty = true\nif (ring >= 3 && 全力一击) {\n  opts.adv = 1\n  opts.modifier = 1\n  opts.naturalFloor = 10\n}\nlet ko = false\nfor (const t of targets) {\n  const before = t.hp\n  const r = damage(t, p, opts)\n  if (before > 0 && t.hp <= 0) ko = true\n  if (ring >= 6 && 昏迷判定 && r.damage > 0 && !t.hasStatus(\"昏迷\")) {\n    const dc = concentrationDC(t, r.damage)\n    const svOpts = { dc: dc }\n    if (目标昏迷劣势) svOpts.dis = 1\n    if (!save(t, \"体质\", svOpts).ok) status(t, \"昏迷\", 1)\n  }\n}\nlet drop = ring >= 3 && 全力一击 ? 70 : 45\nif (ring >= 3 && 全力一击 && 双防低于负45) {\n  if (ring < 5) hint(\"3 环特效：你的双防能力变化等级有一项低于 -45 时不能使用（本工具按参数判定，请确认）。\")\n  else hint(\"V 热焰 5 环：双防低于 -45 时使用全力一击，你获得 1 层力竭（只能靠一次长休每次解除 1 层，请手动记录）。\")\n}\nif (!ko) {\n  levelMod(caster, \"物防\", -drop)\n  levelMod(caster, \"特防\", -drop)\n  hint(\"V 热焰：使用后自身物防与特防 -\" + drop + \"（可叠加，已施加）。\")\n} else {\n  hint(\"V 热焰：本次攻击将目标 HP 降至 0 或更低，不获得物防/特防下降。\")\n}\nif (ring >= 6 && 昏迷判定 && 目标昏迷劣势) {\n  if (!save(caster, \"体质\", { dc: moveDC(), dis: 1 }).ok) status(caster, \"昏迷\", 1)\n  hint(\"V 热焰 6 环：你因令目标豁免劣势而进行 DC \" + moveDC() + \" 的体质豁免（劣势）。\")\n}"
      }
    ]
  }
]
