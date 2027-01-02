/**
 * PMDnD 官方招式包 · 第八世代（94 式）
 * 由 v2.0.0 batch-00~45 及原分类文件按《招式手册》章节归档整理。
 */
import type { MoveProgram } from '../../ir'

export const GEN8_MOVES: MoveProgram[] = [
  {
    "schema": 2,
    "id": "official.an-ming-qiang-ji",
    "name": "暗冥强击",
    "description": "1 环 65→105 恶物理钝击（触及，近战徒手普通攻击，+2 优势）：2 环感知豁免失败 3 层恍惚；3 环可耗附赠动作专注蓄力至多 10 回合，每保持 1 回合暴击阈值 -1（最多 -6），蓄力后可用动作（不耗 PP）释放强力一击且目标所有豁免劣势；4 环力量豁免失败倒地或击退 3m；5 环蓄力 ≥1 时蓄力拳额外命中主目标外前方敌人（修正 -4；≥2 时为 4m 锥状）；6 环恍惚 5 层/成功 2 层且每 -1 额外 +3 层，蓄力拳命中减值无效。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "蓄力施放",
        "label": "3 环：消耗 1 附赠动作并专注开始蓄力（不进行攻击）",
        "type": "bool",
        "default": false
      },
      {
        "key": "蓄力回合数",
        "label": "已保持专注的回合数（用于暴击阈值与追加层数，0–10）",
        "type": "number",
        "default": 0
      },
      {
        "key": "蓄力释放",
        "label": "3 环：使用蓄力后的强力一击（伤害修正命中减值无效，目标所有豁免劣势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "击退方式",
        "label": "4 环：力量豁免失败时选择「倒地」或「击退」",
        "type": "string",
        "default": "倒地"
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "暗冥蓄力",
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
        "code": "const p = [0, 65, 65, 85, 95, 100, 105][ring] || 65\nconst rounds = ring >= 3 ? Math.min(10, Math.max(0, Math.floor(Number(蓄力回合数) || 0))) : 0\nif (ring >= 3 && 蓄力施放 && !蓄力释放) {\n  resource(caster, \"bonusAction\", -1)\n  concentrate(caster)\n  status(caster, \"暗冥蓄力\", 10)\n  hint(\"暗冥强击（蓄力）：消耗 1 附赠动作并专注开始蓄力，至多 10 回合；每保持 1 回合暴击阈值 -1（最多 -6）。请在下回合以「蓄力释放」开关（并填写蓄力回合数）用 1 个动作（不耗 PP）打出蓄力拳。\")\n} else {\n  const charged = ring >= 3 && 蓄力释放\n  const critRed = charged ? Math.min(6, rounds) : 0\n  const wm = String(击退方式 || \"倒地\")\n  for (let i = 0; i < targets.length; i++) {\n    const t = targets[i]\n    const splash = charged && ring >= 5 && critRed >= 1 && i > 0\n    const opts = { type: \"恶\", aspect: \"钝击\", adv: 2, upcastBonus: false }\n    if (charged && critRed > 0) opts.critThreshold = 20 - critRed\n    if (charged && ring >= 6) opts.ignoreMissPenalty = true\n    if (splash) opts.modifier = -4\n    const r = damage(t, p, opts)\n    if (r.damage > 0) {\n      if (ring >= 2) {\n        const svW = save(t, \"感知\", { dis: charged ? 1 : 0 })\n        if (ring >= 6) {\n          const lay = (svW.ok ? 2 : 5) + critRed * 3\n          status(t, \"恍惚\", lay)\n        } else if (!svW.ok) {\n          status(t, \"恍惚\", 3)\n        }\n      }\n      if (ring >= 4) {\n        if (!save(t, \"力量\", { dis: charged ? 1 : 0 }).ok) {\n          if (wm === \"击退\") push(t, 3)\n          else status(t, \"倒地\", 1)\n        }\n      }\n    }\n  }\n  if (charged) {\n    endConcentrate(caster)\n    hint(\"暗冥强击（蓄力释放）：1 动作且不消耗 PP；暴击阈值 -\" + critRed + \"，目标所有豁免劣势（已对感知/力量豁免应用劣势）；\" + (ring >= 6 ? \"蓄力拳命中减值无效。\" : \"\"))\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  removeStatus(caster, \"暗冥蓄力\")\n  hint(\"暗冥强击：蓄力专注结束，清除蓄力状态。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bo-wu-zha-lie",
    "name": "薄雾炸裂",
    "description": "2 环 120→195 妖精特殊：以自身为中心半径 3m（6 环 6m）所有目标（含自己，自己豁免自动失败且伤害不可免）：敏捷豁免成功 -2；3 环场地 ≥5 薄雾场地/起雾各 +1 修正（对自身也生效），其他失败目标 +3 迷离；4 环失败目标体质豁免失败昏迷 1 回合（其他目标优势，薄雾场地 ≥5 时无优势）；5 环产生 5/10 层薄雾场地与起雾 5/10 回合；6 环影响 30m 内薄雾场地上的目标。",
    "meta": {
      "ring": 2,
      "power": 120,
      "elemType": "妖精",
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
        "code": "const p = [0, 0, 120, 150, 165, 180, 195][ring] || 120\nconst field = (Number(env.get(\"薄雾场地\")) || 0) >= 5\nconst fog = (Number(env.get(\"起雾\")) || 0) >= 5\nconst bonus = ring >= 3 ? (field ? 1 : 0) + (fog ? 1 : 0) : 0\nfor (const t of targets) {\n  const isSelf = t.code === caster.code\n  const sv = isSelf ? { ok: false } : save(t, \"敏捷\")\n  damage(t, p, { type: \"妖精\", noAttackRoll: true, modifier: bonus + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (!sv.ok) {\n    if (!isSelf && ring >= 3) status(t, \"迷离\", 3)\n    if (ring >= 4) {\n      const adv = isSelf ? 0 : field ? 0 : 1\n      if (!save(t, \"体质\", { adv: adv }).ok) status(t, \"昏迷\", 1)\n    }\n  }\n}\nif (ring >= 5) {\n  const layers = field ? 10 : 5\n  env.set(\"薄雾场地\", layers)\n  env.set(\"起雾\", layers)\n  remind(\"薄雾场地（\" + layers + \" 层）\", \"由薄雾炸裂产生，持续 \" + layers + \" 回合。\", { turns: layers, unit: \"round\" })\n}\nhint(\"薄雾炸裂：以你为中心攻击范围内所有目标（含自己；请选中自己与范围内目标），自身豁免自动失败；场地加成 +\" + bonus + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bei-shui-yi-zhan",
    "name": "背水一战",
    "description": "1 环（每短休 1 次，2 环 2 次、4 环 3 次）：1 动作 + 4m 移动力，物攻/特攻/物防/特防 +35（3 环 +45）持续 1 分钟：期间移动消耗 +1 倍且不能疾走/回避/撤离（5 环恢复动作，6 环移动不再额外耗）；6 环可选 1 分钟内双方攻击互有优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "格斗",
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
        "key": "鲁莽战意",
        "label": "6 环：1 分钟内你的攻击有优势，敌人对你的攻击也有优势",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "背水一战",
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
        "code": "resource(caster, \"mov\", -4)\nconst up = ring >= 3 ? 45 : 35\nlevelMod(caster, \"物攻\", up)\nlevelMod(caster, \"特攻\", up)\nlevelMod(caster, \"物防\", up)\nlevelMod(caster, \"特防\", up)\nstatus(caster, \"背水一战\", 10)\nhint(\"背水一战：物攻/特攻/物防/特防 +\" + up + \" 持续 1 分钟；移动消耗 +1 倍且不能疾走/回避/撤离\" + (ring >= 5 ? \"（5 环已恢复疾走/回避/撤离）\" : \"\") + (ring >= 6 ? \"；6 环移动不再额外耗\" : \"\") + \"。\")\nif (ring >= 6 && 鲁莽战意) hint(\"背水一战（6 环）：1 分钟内你的攻击具有优势，敌人对你的攻击也具有优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bi-guan",
    "name": "闭关",
    "description": "1 环（钢，自身，1 动作，每短休 1 次；2 环 2 次、4 环 3 次）：自身物防 +45（3 环 +55、5 环 +65）；3 回合（3 环 5 回合）内可在即将受击时以 1 反应（不耗 PP）抵挡，该次攻击掷骰计算时回避 +3；6 环 5 回合内所有高等复原术负面状态抗性 +1。",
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
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const up = ring >= 5 ? 65 : ring >= 3 ? 55 : 45\nlevelMod(caster, \"物防\", up)\nhint(\"闭关：\" + caster.name + \" 物防 +\" + up + \"；\" + (ring >= 3 ? \"5\" : \"3\") + \" 回合内可在即将受到攻击时用 1 反应（不耗 PP）以壳抵挡，使该次攻击掷骰计算时回避 +3（请手动处理）。\" + (ring >= 6 ? \"6 环：这 5 回合内所有高等复原术范围内的负面状态抗性 +1。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bi-bei-wu-qi",
    "name": "臂贝武器",
    "description": "1 环 90→140 毒物理钝击/特殊穿刺：力量施法为触及近战钝击，智力/感知/魅力施法为 4m（3 环 12m）远程特殊穿刺（受受威胁影响）；2 环体质豁免失败 2 层中毒；3 环远程未受威胁命中施加「毒性渗透」2 回合（近战打该目标优势且触发后移除，6 环不移除）；4 环可用攻击动作；5 环近战命中渗透目标后无借机移动 3m。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "毒",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "施法属性",
        "label": "施法关键属性：力量（近战钝击）或 智力/感知/魅力（远程特殊穿刺）",
        "type": "string",
        "default": "力量"
      },
      {
        "key": "未受威胁",
        "label": "3 环远程形态：攻击时未受威胁（触发毒性渗透）",
        "type": "bool",
        "default": false
      },
      {
        "key": "毒性渗透",
        "label": "3 环近战形态：目标处于毒性渗透状态（攻击优势）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "毒性渗透",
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
        "code": "const p = [0, 90, 100, 110, 120, 130, 140][ring] || 90\nconst melee = String(施法属性 || \"力量\") === \"力量\"\nfor (const t of targets) {\n  const opts = { type: \"毒\", aspect: melee ? \"钝击\" : \"穿刺\", upcastBonus: false }\n  if (!melee) opts.attack = \"特攻\"\n  if (melee && ring >= 3 && 毒性渗透) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2) {\n    if (!save(t, \"体质\").ok) status(t, \"中毒\", 2)\n  }\n  if (ring >= 3 && !melee && !未受威胁) status(t, \"毒性渗透\", 2)\n  if (ring >= 3 && melee && 毒性渗透 && ring < 6) removeStatus(t, \"毒性渗透\")\n}\nif (ring >= 4) hint(\"臂贝武器：4 环起可使用 1 个攻击动作施放。\")\nif (ring >= 5) hint(\"臂贝武器（5 环）：近战攻击带毒性渗透目标后可免费无借机移动 3m，且下一次远程攻击不受受威胁影响。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-leng-shi-xian",
    "name": "冰冷视线",
    "description": "1 环 70→140 超能力特殊（12m 受威胁）：智力豁免失败 +3 层寒冷（6 环 5 层，4 环再 +3/5 层困惑）；2 环可选冰属性；3 环可专注至多 1 分钟，专注期间每回合一次攻击动作可再用且优势、命中减值无效、目标豁免自动失败；5 环专注期间每成功一次后续伤害 +0.5（至多 +2）；6 环离开视野不中断专注。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "属性",
        "label": "2 环起：选择伤害属性「超能力」或「冰」（属性一致加成随之变化）",
        "type": "string",
        "default": "超能力"
      },
      {
        "key": "保持专注",
        "label": "3 环：使用后对本招式保持专注（至多 1 分钟）",
        "type": "bool",
        "default": false
      },
      {
        "key": "强化攻击",
        "label": "3 环：专注期间每回合一次，本次攻击具有优势且命中减值无效、目标豁免自动失败",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "视线连击",
        "label": "本次专注期间已成功使用次数",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst ice = ring >= 2 && String(属性) === \"冰\"\nconst type = ice ? \"冰\" : \"超能力\"\nconst layers = ring >= 6 ? 5 : 3\nif (ring >= 3 && 保持专注) {\n  concentrate(caster)\n  vars.视线连击 = 0\n  hint(\"冰冷视线：专注至多 1 分钟，目标需一直在视野内\" + (ring >= 6 ? \"（6 环离开视野也不会中断）\" : \"（回合开始不在视野则专注自动中断）\") + \"；专注期间可用 1 个攻击动作对该目标再次使用本招式，每回合一次可使其优势、命中减值无效且目标豁免自动失败。\")\n}\nlet mod = 0\nif (ring >= 5) {\n  const n = Math.max(0, Math.min(4, Number(vars.视线连击) || 0))\n  mod = 0.5 * n\n}\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: type, modifier: mod, upcastBonus: false }\n  const powerUp = ring >= 3 && 强化攻击\n  if (powerUp) { opts.adv = 1; opts.ignoreMissPenalty = true }\n  damage(t, p, opts)\n  if (powerUp || !save(t, \"智力\").ok) {\n    status(t, \"寒冷\", layers)\n    if (ring >= 4) status(t, \"困惑\", layers)\n  }\n}\nif (ring >= 5) {\n  vars.视线连击 = Math.min(4, (Number(vars.视线连击) || 0) + 1)\n  hint(\"5 环：本次伤害修正 +\" + mod + \"（专注期间每次成功使用后后续 +0.5，至多 +2）。\")\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) vars.视线连击 = 0"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bing-shan-feng",
    "name": "冰山风",
    "description": "1 环 70→150 冰物理钝击（12m 受威胁，半径 3m，5 环 4m）：敏捷豁免失败伤害 +2 层畏缩（6 环 5 层），成功 -2，对畏缩 +0.5；2 环失败 +2 层寒冷（6 环 5 层）；3 环结冰地表 1 分钟；4 环力量豁免失败击退 3m；5 环可选不伤友方，或改为升起 2m×2m×2m 冰山（6 环可调尺寸）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "冰",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "冰山形态",
        "label": "5 环：不造成伤害，改为在指定点升起冰山（6 环可调尺寸）",
        "type": "bool",
        "default": false
      },
      {
        "key": "不伤友方",
        "label": "5 环：不对友方造成伤害与其他效果",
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
        "code": "const p = [0, 70, 90, 115, 125, 140, 150][ring] || 70\nconst rad = ring >= 5 ? 4 : 3\nif (ring >= 5 && 冰山形态) {\n  hint(\"冰山形态：改为在 12m 内指定点升起 2m×2m×2m 冰山（6 环尺寸 长/宽 2–4m、高 2–6m），区域内物体被抬升到冰山顶部；冰山表面视为结冰地表；冰山视为冰+岩石属性、拥有钝击易伤、复制你的战斗数据（HP/最大 HP 为你的 2 倍、PP 为 0）；同一施术者最多 1 座，一次长休后消失；被摧毁时上方生物过体操检定（友方 DC 10，中立/敌方 DC 等于法术豁免 DC）失败则倒地；可用 1 附赠动作直接破坏自己创造的冰山。\")\n} else {\n  for (const t of targets) {\n    if (t.code === caster.code) continue\n    if (ring >= 5 && 不伤友方 && isAlly(caster, t)) continue\n    const sv = save(t, \"敏捷\")\n    const mod = (t.hasStatus(\"畏缩\") ? 0.5 : 0) + (sv.ok ? -2 : 0)\n    damage(t, p, { type: \"冰\", aspect: \"钝击\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n    if (!sv.ok) {\n      status(t, \"畏缩\", ring >= 6 ? 5 : 2)\n      if (ring >= 2) status(t, \"寒冷\", ring >= 6 ? 5 : 2)\n      if (ring >= 4 && !save(t, \"力量\").ok) push(t, 3)\n    }\n  }\n  hint(\"冰山风：12m 内指定点周围 \" + rad + \"m 半径范围内所有目标（请选中范围内目标）。\" + (ring >= 3 ? \"3 环：范围内地面变为结冰地表，持续 1 分钟。\" : \"\"))\n  if (ring >= 5) hint(\"5 环：可选择不对友方造成伤害与其他效果（请取消选择友方目标）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bo-dong-chong",
    "name": "波动冲",
    "description": "2 环 150→200 水物理钝击（触及）：命中后自身受同威力无属性物理钝击（修正 -4，5 环 -6）；自身 HP≤50% 时双方修正 +1，4 环起 ≤25% 再 +1；6 环反作用力不会使自身 HP 低于 1，≤25% 时攻击优势。",
    "meta": {
      "ring": 2,
      "power": 150,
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
        "code": "const p = [0, 0, 150, 155, 175, 190, 200][ring] || 150\nconst ratio = caster.hp / Math.max(1, caster.maxHP)\nlet bonus = 0\nif (ratio <= 0.5) bonus += 1\nif (ring >= 4 && ratio <= 0.25) bonus += 1\nfor (const t of targets) {\n  const opts = { type: \"水\", aspect: \"钝击\", modifier: bonus, upcastBonus: false }\n  if (ring >= 6 && ratio <= 0.25) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  const recoilOpts = { type: \"无属性\", aspect: \"钝击\", noAttackRoll: true, modifier: (ring >= 5 ? -6 : -4) + bonus, upcastBonus: false }\n  if (ring >= 6) recoilOpts.hpFloor = 1\n  damage(caster, p, recoilOpts)\n}\nif (ring >= 5) hint(\"波动冲（5 环）：反作用力修正 -6，可选择优先扣除自身 HP 而非护盾。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.bu-shou-jia",
    "name": "捕兽夹",
    "description": "1 环 50（3 环 85、5 环 100，每永久升 1 环 +10 威力）草物理穿刺（触及 1m×1m 地面）：布置隐形捕兽夹（同时存在数量至多 = 环位）；生物移动到其上或陷阱受伤害时触发，造成伤害并力量豁免失败被束缚（未发现则自动失败；束缚后每回合开始再受效应，通过力量豁免解除）；3 环束缚时 +3 层流血（上限 10；未发现触发则 5 层并立即结束回合）；5 环可选特殊捕兽夹（不隐形、不伤友方，每回合自动向 6m 内最近敌人移动至多 3m）。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "草",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "特殊捕兽夹",
        "label": "5 环：布置特殊捕兽夹（不隐形、不触发友方、每回合向最近敌人移动至多 3m）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "捕兽夹·困缚",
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
        "code": "const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }\nzone.create({ name: \"捕兽夹\", radius: 0.5, center: centerPt, rounds: 100, maxPerOwner: ring })\nhint(\"捕兽夹：已在 1m×1m 未占据地面布置\" + (ring >= 5 && 特殊捕兽夹 ? \"特殊捕兽夹（不隐形、不触发友方，每回合开始自动向 6m 内最近敌方移动至多 3m）\" : \"隐形捕兽夹（可被识破隐形发现）\") + \"；同时存在上限 = \" + ring + \" 个（超出时最早消失）。生物移动到陷阱上或陷阱受伤时触发：受 \" + ([0, 50, 50, 85, 85, 100, 110][ring] || 50) + \" 威力草物理穿刺并力量豁免失败被束缚（未发现则自动失败），请手动结算触发与解除。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"捕兽夹\")) {\n  const p = [0, 50, 50, 85, 85, 100, 110][ring] || 50\n  damage(target, p, { type: \"草\", aspect: \"穿刺\", noAttackRoll: true, upcastBonus: false })\n  if (!save(target, \"力量\").ok) {\n    status(target, \"捕兽夹·困缚\", ring >= 3 ? 10 : 5)\n    if (ring >= 3) {\n      const cur = target.status(\"流血\")\n      const add = cur >= 10 ? 0 : Math.min(10 - cur, 3)\n      if (add > 0) status(target, \"流血\", add)\n    }\n    hint(target.name + \"：被捕兽夹夹住（每回合开始重复本效应，直到通过力量豁免解除）；3 环起束缚时 +3 层流血（上限 10）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.cha-hui",
    "name": "茶会",
    "description": "5 环（每长休 1 次，仪式）10 分钟 + 每回合 1 动作：创造最多 11 人享用的茶会，30 分钟后消失且增益生效：高等复原术与次级复原术效果、一次短休收益、120 威力护盾（任意属性一致，魅力，掷骰至少 10）。",
    "meta": {
      "ring": 5,
      "power": 120,
      "elemType": "一般",
      "costPP": 150,
      "maxCharge": 1,
      "chargeAt": "每长休"
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "for (const t of targets) {\n  shield(t, 120, { power: true, type: \"一般\", mod: \"魅力\" })\n}\nshield(caster, 120, { power: true, type: \"一般\", mod: \"魅力\" })\nhint(\"茶会：需 30 分钟享用（每长休 1 次，仪式）；结束后所有享用者（最多 11 人）各获得高等复原术与次级复原术效果、一次短休收益、120 威力护盾（任意属性一致，魅力，掷骰至少 10）。护盾已施加，其余增益请手动处理。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.cong-lin-zhi-liao",
    "name": "丛林治疗",
    "description": "3 环 80→110 治疗（自身周围 3m 所有友方含自己）：可选驱散一种常见负面累积状态 3 层（每升一环 +1 层）；4 环可附赠动作扩展至 30m 青草场地上生物；5 环可留下一棵丛林树（1.5m 内友方受伤 -0.5 且有半身掩护）；6 环 ≥3 目标时治疗优势、青草场地每 5 层暴击阈值 -1（最多 -2）。",
    "meta": {
      "ring": 3,
      "power": 80,
      "elemType": "草",
      "costPP": 90,
      "actionCostByRing": {
        "4": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "驱散状态",
        "label": "治疗后为每个目标驱散一种常见负面累积状态（3 层起，每升一环 +1 层）",
        "type": "bool",
        "default": false
      },
      {
        "key": "附赠扩展",
        "label": "4 环：消耗 1 附赠动作使本招式同时影响 30m 青草场地上的生物",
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
        "code": "const p = [0, 0, 0, 80, 90, 100, 110][ring] || 80\nconst layers = 3 + Math.max(0, ring - 3)\nconst negs = [\"中毒\", \"灼伤\", \"冻伤\", \"溶解\", \"破防\", \"麻痹\", \"瞌睡\", \"潮湿\", \"干燥\", \"寒冷\", \"炎热\", \"困惑\", \"畏缩\", \"恍惚\", \"迷离\", \"腐蚀\", \"信息素\", \"看破\", \"共振\", \"诅咒\", \"流血\"]\nif (ring >= 4 && 附赠扩展) resource(caster, \"bonusAction\", -1)\nhint(\"丛林治疗：治疗自身周围 3m 内所有友方（含自己，请选中范围内友方）。\" + (ring >= 4 && 附赠扩展 ? \"已消耗 1 附赠动作：同时影响 30m 青草场地上的所有友方（\" + (ring >= 4 ? \"你的解锁层数已提升\" : \"\") + \"）。\" : \"\"))\nfor (const t of targets) {\n  heal(t, p, {})\n  if (驱散状态) {\n    for (const s of negs) {\n      if ((Number(t.status(s)) || 0) > 0) { removeStatus(t, s, layers); break }\n    }\n  }\n}\nif (ring >= 5) hint(\"5 环：治疗后可在范围一处未占据位置留下一棵丛林树（1m×1m、高至 3m，持续至你的下回合开始，最多同时 1 棵）：周围 1.5m 友方受伤修正 -0.5 且视为至少拥有半身掩护；草属性 2 HP，直接攻击扣 1 HP、克制攻击扣 2 HP。\")\nif (ring >= 6) hint(\"6 环：即将治疗至少 3 个目标时治疗具有优势；处于青草场地时每 5 层使本招式暴击阈值 -1（最多 -2，不与类似效应叠加）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-di-bo-dong",
    "name": "大地波动",
    "description": "1 环 70（3 环 110）力场特殊（12m 受威胁）：若所在环境有 ≥5 层可触发场地/天气（电气/薄雾/精神/青草/幽暗/龙之场地，3 环起暴晒/下雨/下雪或冰雹/沙尘暴/起风或气压上升/起雾），效果对应属性 +1 修正并令目标豁免失败附加对应状态。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "环境状态",
        "label": "≥5 层的环境状态名（「无」或 电气场地/薄雾场地/精神场地/青草场地/幽暗场地/龙之场地；3 环起 暴晒/下雨/下雪或冰雹/沙尘暴/起风或气压上升/起雾）",
        "type": "string",
        "default": "无"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "大地波动·迟滞",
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
        "code": "const p = ring >= 3 ? 110 : 70\nconst key = String(环境状态)\nconst infoMap = { \"电气场地\": [\"电\", \"麻痹\", \"体质\"], \"薄雾场地\": [\"妖精\", \"迷离\", \"感知\"], \"精神场地\": [\"超能力\", \"困惑\", \"智力\"], \"青草场地\": [\"草\", \"束缚\", \"力量\"], \"幽暗场地\": [\"幽灵\", \"恍惚\", \"感知\"], \"龙之场地\": [\"龙\", \"畏缩\", \"感知\"], \"暴晒\": [\"火\", \"炎热\", \"体质\"], \"下雨\": [\"水\", \"潮湿\", \"体质\"], \"下雪或冰雹\": [\"冰\", \"寒冷\", \"体质\"], \"沙尘暴\": [\"岩石\", \"干燥\", \"体质\"], \"起风或气压上升\": [\"飞行\", \"移动力\", \"敏捷\"], \"起雾\": [\"一般\", \"命中\", \"体质\"] }\nconst info = infoMap[key]\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (info) {\n    damage(t, p, { type: info[0], modifier: 1, upcastBonus: false })\n    if (!save(t, info[2]).ok) {\n      if (info[1] === \"束缚\") status(t, \"束缚\", 2)\n      else if (info[1] === \"移动力\") { status(t, \"大地波动·迟滞\", 1); hint(t.name + \"：移动力 -4m 持续 1 回合。\") }\n      else if (info[1] === \"命中\") hint(t.name + \"：命中 -5 持续 1 回合（请手动处理）。\")\n      else status(t, info[1], 5)\n    }\n  } else {\n    damage(t, p, { type: \"力场\", upcastBonus: false })\n  }\n}\nif (info) hint(\"大地波动：触发「\" + key + \"」效果 → 伤害属性与属性一致加成变为 \" + info[0] + \"，伤害修正 +1。\")\nif (ring >= 3) hint(\"3 环起额外可选：暴晒/下雨/下雪或冰雹/沙尘暴/起风或气压上升/起雾。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-fen-kai",
    "name": "大愤慨",
    "description": "4 环（1 附赠动作，触及）：进入「大愤慨」3 回合：获得 1 个额外攻击动作，但只能使用对应环位的「大愤慨：攻击」，不能使用其他招式/普通攻击/道具/专注；状态结束进入混乱 3 回合；可用于借机攻击且不受环位限制。",
    "meta": {
      "ring": 4,
      "power": 0,
      "elemType": "火",
      "costPP": 120
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "大愤慨",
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
        "code": "const turns = ring >= 6 ? 3 : 3\nstatus(caster, \"大愤慨\", turns)\nresource(caster, \"attackAction\", 1)\nhint(\"大愤慨：进入状态 3 回合——期间获得 1 个额外攻击动作，但只能使用环位等于本招式环位的「大愤慨：攻击」，无法进行常规普通攻击、使用道具、职业技能或其他招式/法术，也不能专注；状态结束时进入混乱 3 回合。可用于借机攻击且不受环位限制（可永久/临时升环以使用更高环位的大愤慨：攻击）。\")"
      },
      {
        "on": "onStatusExpire",
        "code": "if (target.code === caster.code && statusName === \"大愤慨\") {\n  status(caster, \"混乱\", 3)\n  hint(\"大愤慨状态结束：进入混乱 3 回合。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-fen-kai-gong-ji",
    "name": "大愤慨：攻击",
    "description": "4 环（1 攻击动作，每环 0 PP，触及）：对触及内目标进行一次近战徒手普通攻击，造成 115 威力火物理钝击（升环每环 +15），视为徒手普通攻击但可获得属性一致加成；不能直接升环施放，只能通过升环大愤慨使用。",
    "meta": {
      "ring": 4,
      "power": 115,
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
        "code": "const p = 115 + 15 * Math.max(0, ring - 4)\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"火\", aspect: \"钝击\", upcastBonus: false })\n}\nhint(\"大愤慨：攻击：视为一次徒手普通攻击（伤害性相可随武器/肢体变化），可获得属性一致加成；只能通过临时升环「大愤慨」来使用更高环位版本。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.da-kuai-duo-yi",
    "name": "大快朵颐",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次，1 附赠动作，自身）：吃下树果或可食用物品发挥效果，物防 +35（4 环 +45、6 环 +55）；3 环起效果生效 2 次（6 环 4 次）；可用附赠动作使用原本需 1 动作的道具。",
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
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const buff = ring >= 6 ? 55 : ring >= 4 ? 45 : 35\nlevelMod(caster, \"物防\", buff)\nhint(\"大快朵颐：物防 +\" + buff + \"；吃下的树果/道具效果生效 \" + (ring >= 6 ? 4 : ring >= 3 ? 2 : 1) + \" 次（特殊效果可否重复触发由 DM 判断）；可用 1 附赠动作使用原本需 1 动作的道具。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-hui",
    "name": "电喙",
    "description": "2 环 110→175 电物理穿刺（触及）：先攻先于目标时修正 +0.5；3 环敏捷豁免失败 2 层麻痹，4 环另物防 -20；5 环可消耗最多 20m 移动力每米 +0.1 修正；6 环若目标自其上回合起未被你攻击/影响，攻击优势且修正 +1。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "电",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "先攻更快",
        "label": "你的先攻排序先于目标（伤害修正 +0.5）",
        "type": "bool",
        "default": false
      },
      {
        "key": "消耗移动力",
        "label": "5 环：额外消耗的移动力米数（每 1m 修正 +0.1，至多 +2）",
        "type": "number",
        "default": 0
      },
      {
        "key": "未被攻击",
        "label": "6 环：目标自其上回合起未被你攻击或影响（优势且修正 +1）",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nconst extra = ring >= 5 ? Math.min(2, Math.max(0, Number(消耗移动力) || 0) * 0.1) : 0\nfor (const t of targets) {\n  let mod = (先攻更快 ? 0.5 : 0) + extra\n  if (ring >= 6 && 未被攻击) mod += 1\n  const opts = { type: \"电\", aspect: \"穿刺\", modifier: Math.round(mod * 10) / 10, upcastBonus: false }\n  if (ring >= 6 && 未被攻击) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (r.hit && ring >= 3) {\n    const sv = save(t, \"敏捷\")\n    if (!sv.ok) {\n      status(t, \"麻痹\", 2)\n      if (ring >= 4) levelMod(t, \"物防\", -20)\n    }\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.dian-li-shang-sheng",
    "name": "电力上升",
    "description": "2 环 70→110 电特殊（12m 内 2m×2m 地面，3 环可扩至 3m×3m 但修正 -1，6 环 3m×3m/扩至 5m×5m）：伤害并体质失败 3 层麻痹（6 环 5 层）；低空飞行自动豁免成功且修正 -2，带电地表或 ≥5 层电气场地修正 +1 且取消飞行减免；场地高于 5 层每 5 层额外 +1。",
    "meta": {
      "ring": 2,
      "power": 70,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "目标低空飞行",
        "label": "目标处于低空/飞行状态（自动豁免成功、伤害修正 -2，除非带电地表）",
        "type": "bool",
        "default": false
      },
      {
        "key": "带电地表",
        "label": "区域处于带电地表或 ≥5 层电气场地（修正 +1 且取消飞行减免）",
        "type": "bool",
        "default": false
      },
      {
        "key": "扩大范围",
        "label": "3 环：扩大至 3m×3m（6 环 5m×5m），伤害修正 -1",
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
        "code": "const p = [0, 0, 70, 80, 90, 100, 110][ring] || 70\nlet mod = 0\nlet autoOk = false\nif (目标低空飞行 && !带电地表) { autoOk = true; mod -= 2 }\nif (带电地表) mod += 1\nif (ring >= 5 && 带电地表) {\n  const field = Number(env.get(\"电气场地\")) || 0\n  if (field > 5) mod += Math.floor((field - 5) / 5)\n}\nif (ring >= 3 && 扩大范围) mod -= 1\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  damage(t, p, { type: \"电\", noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (autoOk) {\n  } else if (!save(t, \"体质\").ok) {\n    status(t, \"麻痹\", ring >= 6 ? 5 : 3)\n  }\n}\nhint(\"电力上升：12m 内地面区域上方目标（请选中）；最高 12m；修正 \" + mod + (autoOk ? \"（低空飞行自动豁免）\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-qian-zhen",
    "name": "毒千针",
    "description": "1 环 70→140 毒物理穿刺（自身触及范围所有目标，6 环 +1m）：敏捷豁免失败 2/3/5 层中毒；2 环按目标中毒层数（剧毒按 20）每层 +0.1（上限 +1，6 环 +2，附加前判定）；4 环体质豁免失败另 +3 层流血（上限 10）。",
    "meta": {
      "ring": 1,
      "power": 70,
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nfor (const t of targets) {\n  const poison = t.status(\"中毒\") + t.status(\"剧毒\") * 20\n  let mod = 0\n  if (ring >= 2) {\n    const cap = ring >= 6 ? 2 : 1\n    mod = Math.min(cap, Math.round(poison * 0.1 * 10) / 10)\n  }\n  const r = damage(t, p, { type: \"毒\", aspect: \"穿刺\", modifier: mod, upcastBonus: false })\n  if (r.hit) {\n    if (!save(t, \"敏捷\").ok) status(t, \"中毒\", ring >= 5 ? 5 : ring >= 3 ? 3 : 2)\n    if (ring >= 4) {\n      if (!save(t, \"体质\").ok) {\n        const cur = t.status(\"流血\")\n        const add = cur >= 10 ? 0 : Math.min(10 - cur, 3)\n        if (add > 0) status(t, \"流血\", add)\n      }\n    }\n  }\n}\nhint(\"毒千针：自身触及范围\" + (ring >= 6 ? \" +1m\" : \"\") + \"内所有目标（请选中）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.du-huo",
    "name": "妒火",
    "description": "1 环 50（2 环 70、3 环 85、4 环 95）火特殊（12m 受威胁）：感知豁免失败 +5 层灼伤（2 环 8 层、4 环 10 层）；若目标自上回合起（3 环起两回合）获得过能力等级提升，则豁免劣势且灼伤翻倍，否则豁免优势。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "目标获得过提升",
        "label": "目标自规定时间起获得过任意能力变化等级提升",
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
        "code": "const p = [0, 50, 70, 85, 95, 95, 95][ring] || 50\nconst base = ring >= 4 ? 10 : ring >= 2 ? 8 : 5\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"火\", upcastBonus: false })\n  const svOpts = {}\n  if (目标获得过提升) svOpts.dis = 1\n  else svOpts.adv = 1\n  if (!save(t, \"感知\", svOpts).ok) status(t, \"灼伤\", 目标获得过提升 ? base * 2 : base)\n}\nhint(\"妒火：3 环起判定时间范围为自你上两回合开始起；目标获得过能力变化等级提升则感知豁免劣势且灼伤翻倍，否则豁免优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.fu-shi-qi-ti",
    "name": "腐蚀气体",
    "description": "2 环 1 动作：自身周围 4m（每升 1 环 +0.5m）内除你之外所有敌方体质豁免失败获得 5 层腐蚀，且 3 回合内不能使用带 M 成分的招式与法术。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "酸",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "腐蚀气体·禁材",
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
    "aim": {
      "shape": "circle",
      "range": 4,
      "side": "enemy",
      "centered": true
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const rad = 4 + Math.max(0, ring - 2) * 0.5\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"体质\").ok) {\n    status(t, \"腐蚀\", 5)\n    status(t, \"腐蚀气体·禁材\", 3)\n  }\n}\nhint(\"腐蚀气体：自身周围 \" + rad + \"m 内所有敌方（请选中）；失败获得 5 层腐蚀且 3 回合内不能使用带 M 成分的招式/法术。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gu-ji",
    "name": "鼓击",
    "description": "1 环 50→110（草物理钝击，12m 受威胁，1 动作）：目标敏捷豁免失败倒地；3 环起失败束缚（每回合力量豁免/协助可解除，同时仅束缚 1 个，6 环不限）；4 环可选对目标周围 1.5m 其他敌对目标也攻击（修正 -4，失败倒地不束缚）；5 环对倒地或束缚目标 +1。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "草",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "周围溅射",
        "label": "4 环：对目标周围 1.5m 内除目标外所有敌对目标也进行攻击（修正 -4，失败倒地不束缚）",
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
        "code": "const p = [0, 50, 70, 85, 95, 100, 110][ring] || 50\nif (targets.length > 0) {\n  const main = targets[0]\n  let mod = 0\n  if (ring >= 5 && (main.hasStatus(\"倒地\") || main.hasStatus(\"束缚\"))) mod = 1\n  const r = damage(main, p, { type: \"草\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (!save(main, \"敏捷\").ok) {\n    status(main, \"倒地\", 1)\n    if (ring >= 3) status(main, \"束缚\", 1)\n  }\n}\nif (ring >= 4 && 周围溅射 && targets.length > 1) {\n  for (let i = 1; i < targets.length; i++) {\n    const t = targets[i]\n    if (isAlly(caster, t)) continue\n    damage(t, p, { type: \"草\", aspect: \"钝击\", modifier: -4, upcastBonus: false })\n    if (!save(t, \"敏捷\").ok) status(t, \"倒地\", 1)\n  }\n}\nhint(\"鼓击：选定地面上或低空目标；3 环束缚每回合开始可力量豁免解除，队友可协助；2 环起攻击远程倒地目标优势。\" + (ring >= 5 ? \" 5 环：攻击倒地或束缚目标伤害修正 +1。\" : \"\") + (ring >= 6 ? \" 6 环：同时束缚目标数不限；倒地目标对脱离束缚的豁免/检定劣势。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.guang-yu-po-huai",
    "name": "广域破坏",
    "description": "1 环 70→140 龙物理钝击（自身触及范围所有目标，4 环触及 +1m，≥5 层龙之场地 +2m）：力量豁免失败物攻 -20（5 环 -30）；2 环起失败 +2 层畏缩（6 环 5 层）；3 环失败沿连线击退 3m；6 环击退后倒地且可用攻击动作。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "龙",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst down = ring >= 5 ? -30 : -20\nconst dragonField = (Number(env.get(\"龙之场地\")) || 0) >= 5\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"龙\", aspect: \"钝击\", upcastBonus: false })\n  if (!save(t, \"力量\").ok) {\n    levelMod(t, \"物攻\", down)\n    if (ring >= 2) status(t, \"畏缩\", ring >= 6 ? 5 : 2)\n    if (ring >= 3) {\n      push(t, 3)\n      if (ring >= 6) status(t, \"倒地\", 1)\n    }\n  }\n}\nhint(\"广域破坏：自身触及范围内所有目标（4 环起触及 +1m\" + (dragonField ? \"，当前龙之场地 ≥5 层 → +2m\" : \"，≥5 层龙之场地时 +2m\") + \"）。\" + (ring >= 6 ? \"6 环起可用 1 个攻击动作施放。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.guang-yu-zhan-li",
    "name": "广域战力",
    "description": "2 环 90→150 超能力特殊（12m 受威胁，点周围 1.5m，4 环 2.5m）：敏捷豁免失败受伤、成功修正 -2；目标点处于 ≥5 层精神场地时范围 3m（4 环 5m）且修正 +0.5；3 环不伤友方；5 环 ≥10 层影响 30m 内任意目标；6 环强化时 5m 内目标修正 +1 且优势、可攻击高空。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "超能力",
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nconst ps = Number(env.get(\"精神场地\")) || 0\nconst boost = ps >= 5\nconst rad = ring >= 4 ? (boost ? 5 : 2.5) : (boost ? 3 : 1.5)\nconst mod = boost ? (ring >= 6 ? 1 : 0.5) : 0\nhint(\"广域战力：12m 内指定点周围 \" + rad + \"m 范围内所有目标（请选中范围内目标）。\" + (boost ? \"处于 ≥5 层精神场地 → 范围扩大、伤害修正 +\" + mod + (ring >= 6 ? \" 且具有优势\" : \"\") + \"。\" : \"\"))\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 3 && isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  const opts = { type: \"超能力\", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false }\n  if (boost && ring >= 6) opts.adv = 1\n  damage(t, p, opts)\n}\nif (ring >= 5 && ps >= 10) hint(\"5 环：≥10 层精神场地 → 还会影响 30m 半径精神场地上所有你想攻击的生物（重叠不重复攻击，请手动选择）。\")\nif (ring >= 6 && boost) hint(\"6 环：强化时目标点周围 5m 内目标伤害修正 +1 且具有优势；能量柱高至 12m，可攻击高空飞行目标。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.gui-yi-zhou-yu",
    "name": "诡异咒语",
    "description": "1 环 50→110（超能力特殊，12m 受威胁）：魅力豁免失败受伤并陷入「诡异咒语」5 回合（4 环持续至短/长休；离开可被移除诅咒解除）；2 环起受伤者智力豁免失败 2 层困惑；3 环目标在状态下使用低环种族招式需额外魅力豁免；5 环可同时诅咒 2 人；6 环每回合解除豁免劣势，使用过的种族招式直到状态结束都不可再用。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [],
    "vars": [
      {
        "key": "诡异威力",
        "label": "当前诡异咒语威力",
        "scope": "caster",
        "initial": 50,
        "lifetime": "encounter"
      },
      {
        "key": "诡异环位",
        "label": "当前诡异咒语环位",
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
        "name": "诡异咒语",
        "accumulate": false,
        "stack": 20,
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
        "code": "const p = [0, 50, 70, 85, 95, 100, 110][ring] || 50\nvars.诡异威力 = p\nvars.诡异环位 = ring\nif (ring < 5) hint(\"本招式只能同时对 1 名目标降下诡异咒语。\")\nif (ring < 5 && targets.length > 1) hint(\"当前环位不足 5 环：仅对列表第一个目标生效，其余请忽略。\")\nfor (let i = 0; i < targets.length; i++) {\n  if (ring < 5 && i > 0) break\n  const t = targets[i]\n  if (save(t, \"魅力\").ok) {\n    hint(\"诡异咒语：\" + t.name + \" 通过魅力豁免，未中咒。\")\n    continue\n  }\n  damage(t, p, { type: \"超能力\", upcastBonus: false })\n  status(t, \"诡异咒语\", ring >= 4 ? 30 : 5)\n  if (ring >= 2 && !save(t, \"智力\").ok) status(t, \"困惑\", 2)\n  hint(\"诡异咒语：\" + t.name + \" 陷入「诡异咒语」（持续 \" + (ring >= 4 ? \"至下一次短休/长休结束，已用 30 层标记\" : \"5 回合\") + \"）：每回合开始魅力豁免失败则再受本招式伤害及效应，成功则解除；可被移除诅咒解除。状态期间使用过的种族招式（不含职业法术）在 \" + (ring >= 6 ? \"状态结束前\" : \"其下下回合开始前\") + \" 无法再次使用（请手动追踪）。\" + (ring >= 3 ? \"3 环：使用低环种族招式时需额外魅力豁免，失败则招式失败且不返还资源。\" : \"\") + (ring >= 6 ? \"6 环：每回合解除豁免具有劣势。\" : \"\"))\n}"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.hasStatus(\"诡异咒语\")) {\n  const p = Number(vars.诡异威力) || 50\n  const r0 = Number(vars.诡异环位) || 1\n  const svOpts = {}\n  if (r0 >= 6) svOpts.dis = 1\n  if (save(target, \"魅力\", svOpts).ok) {\n    removeStatus(target, \"诡异咒语\")\n    hint(target.name + \" 通过魅力豁免，「诡异咒语」解除。\")\n  } else {\n    damage(target, p, { type: \"超能力\", upcastBonus: false })\n    if (r0 >= 2 && !save(target, \"智力\").ok) status(target, \"困惑\", 2)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huan-chang",
    "name": "换场",
    "description": "2 环 1 动作（12m）：交换两块中心点在施法范围内的可见普通场地状态（不含背景场地状态与地面物体），或将一片普通场地状态转移至另一处；本招式环位须不小于产生该场地的招式环位；创造者不愿交换时逐块进行施法关键属性对抗，全部成功方可。可临时升环移动更高环位场地。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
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
        "code": "hint(\"换场：需要手动选择 12m 内两块普通场地状态的中心点并交换（或不选第二块则该场地被转移）；本招式环位（当前 \" + ring + \" 环）须不低于产生该场地的招式环位；若创造者不愿交换，逐块进行施法关键属性对抗，全部成功才可交换。背景场地状态与地面物体不可交换。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.hun-wu-lie-yin-bao",
    "name": "魂舞烈音爆",
    "description": "4 环（龙，自身，1 动作）：自身受 150→175 威力无属性物理钝击状态伤害，随后物攻/物防/特攻/特防 +35、移动力 +2m 持续 10 回合；5 环 3m 内听得见的敌方感知豁免失败 5 层畏缩；6 环 1.5m 友方也获四维 +35→+15（描述为攻击/防御/特攻/特防 +15）并于其下回合额外 +2m 移动力。",
    "meta": {
      "ring": 4,
      "power": 150,
      "elemType": "无属性",
      "psType": "物理",
      "costPP": 120
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "魂舞烈音爆",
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
        "code": "const p = ring >= 6 ? 175 : ring >= 5 ? 165 : 150\nstatusDamage(caster, p, { type: \"无属性\", aspect: \"钝击\" })\nlevelMod(caster, \"物攻\", 35)\nlevelMod(caster, \"物防\", 35)\nlevelMod(caster, \"特攻\", 35)\nlevelMod(caster, \"特防\", 35)\nstatus(caster, \"魂舞烈音爆\", 10)\nhint(\"魂舞烈音爆：自身受 \" + p + \" 威力无属性物理钝击状态伤害；获得物攻、物防、特攻、特防 +35、移动力 +2m，持续 10 回合。\")\nif (ring >= 5) {\n  for (const c of allCreatures()) {\n    if (c.code !== caster.code && isEnemy(caster, c) && distance(caster, c) <= 3) {\n      if (!save(c, \"感知\").ok) status(c, \"畏缩\", 5)\n    }\n  }\n  hint(\"5 环：周围 3m 内听得见你声音的敌方（列表中选择范围外目标时请手动调整）感知豁免失败获 5 层畏缩。\")\n}\nif (ring >= 6) {\n  for (const c of allCreatures()) {\n    if (c.code !== caster.code && isAlly(caster, c) && distance(caster, c) <= 1.5) {\n      levelMod(c, \"物攻\", 15)\n      levelMod(c, \"物防\", 15)\n      levelMod(c, \"特攻\", 15)\n      levelMod(c, \"特防\", 15)\n    }\n  }\n  hint(\"6 环：周围 1.5m 内友方获得物攻、物防、特攻、特防 +15，并在其下回合额外获得 +2m 移动力。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.huo-yan-qiu",
    "name": "火焰球",
    "description": "1 环 105→215 火物理钝击（12m 受威胁）：敏捷豁免失败受伤，成功不受影响；2/4 环受伤目标 +2/3 层灼伤；3 环可储存「点燃的小石子」（最多 2 回合、同时 1 个；5 环 3 回合、同时 2 个），施放时可消耗至多 2 个石子追加相同效应（不耗 PP）；6 环按攻击优势层数给目标敏捷豁免等量劣势、≥1 优势时暴击阈值 -2；可附赠+反应+1 倍移动力换优势并结束回合。",
    "meta": {
      "ring": 1,
      "power": 105,
      "elemType": "火",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "储存石子",
        "label": "3 环：不攻击，储存一颗「点燃的小石子」（强度=当前环位）",
        "type": "bool",
        "default": false
      },
      {
        "key": "消耗石子",
        "label": "3 环：本次施放消耗已储存石子的数量（0–2）",
        "type": "number",
        "default": 0
      },
      {
        "key": "优势层数",
        "label": "6 环：本次攻击具有的优势层数（同步目标敏捷豁免劣势；≥1 时暴击阈值 -2）",
        "type": "number",
        "default": 0
      },
      {
        "key": "聚精会神",
        "label": "6 环：消耗 1 附赠动作+1 反应+1 倍移动力使本次攻击获得优势，攻击后立即结束回合",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [
      {
        "key": "火焰球石子强度",
        "label": "储存的点燃小石子强度（0=无）",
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
        "code": "const p = [0, 105, 135, 170, 190, 200, 215][ring] || 105\nif (ring >= 3 && 储存石子) {\n  vars.火焰球石子强度 = ring\n  hint(\"火焰球：已储存「点燃的小石子」（强度 \" + ring + \"，最多持续 \" + (ring >= 5 ? 3 : 2) + \" 回合，同时最多 \" + (ring >= 5 ? 2 : 1) + \" 个）。\")\n} else {\n  const advIn = ring >= 6 ? Math.max(0, Math.floor(Number(优势层数) || 0)) : 0\n  const focus = ring >= 6 && 聚精会神\n  const advN = advIn + (focus ? 1 : 0)\n  const dis = advN\n  const useStones = ring >= 3 ? Math.min(2, Math.max(0, Math.floor(Number(消耗石子) || 0))) : 0\n  const stone = Number(vars.火焰球石子强度) || 0\n  for (const t of targets) {\n    const sv = dis > 0 ? save(t, \"敏捷\", { dis: dis }) : save(t, \"敏捷\")\n    if (!sv.ok) {\n      const opts = { type: \"火\", aspect: \"钝击\", noAttackRoll: true, upcastBonus: false }\n      if (advN >= 1) opts.critThreshold = 18\n      damage(t, p, opts)\n      if (ring >= 2) status(t, \"灼伤\", ring >= 4 ? 3 : 2)\n    }\n  }\n  if (useStones > 0 && stone > 0) {\n    const pStone = [0, 105, 135, 170, 190, 200, 215][stone] ?? 105\n    for (const t of targets) {\n      if (!save(t, \"敏捷\").ok) damage(t, pStone, { type: \"火\", aspect: \"钝击\", noAttackRoll: true, upcastBonus: false })\n    }\n    vars.火焰球石子强度 = 0\n    hint(\"火焰球：消耗 \" + useStones + \" 颗强度 \" + stone + \" 的点燃石子，额外结算相同效应（不消耗 PP）。\")\n  }\n  if (focus) hint(\"火焰球（6 环聚精会神）：已消耗 1 附赠动作 + 1 反应 + 1 倍移动力；本次攻击获得优势，攻击后立即结束你的回合。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ji-ju-pao",
    "name": "极巨炮",
    "description": "2 环 90→150 龙特殊（前方 1m 宽 12m，5 环 3m 宽 20m）：敏捷豁免失败受伤、成功 -2；大型以上劣势、巨型以上自动失败且修正 +2（6 环 +2 同）；3 环额外感知豁免失败 2 层畏缩（6 环 4 层，巨型改为震慑 2 回合）；4 环对极巨化 +2、护盾/屏障伤害翻倍；6 环伤害后体质豁免失败 HP 上限减少等量（大型劣势、巨型自动失败）。",
    "meta": {
      "ring": 2,
      "power": 90,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "目标体型",
        "label": "目标体型：普通/大型/巨型（影响豁免劣势/自动失败与额外修正）",
        "type": "string",
        "default": "普通"
      },
      {
        "key": "极巨化",
        "label": "4 环：目标是极巨化宝可梦（伤害修正额外 +2）",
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
        "code": "const p = [0, 0, 90, 115, 125, 140, 150][ring] || 90\nconst size = String(目标体型 || \"普通\")\nconst isLarge = size === \"大型\" || size === \"巨型\"\nconst isHuge = size === \"巨型\"\nfor (const t of targets) {\n  const autoFail = isHuge\n  const sv = autoFail ? { ok: false } : save(t, \"敏捷\", { dis: isLarge ? 1 : 0 })\n  let mod = sv.ok ? -2 : 0\n  if (autoFail) mod += 2\n  if (ring >= 4 && 极巨化) mod += 2\n  damage(t, p, { type: \"龙\", noAttackRoll: true, modifier: mod, shieldRatio: ring >= 4 ? 2 : 1, upcastBonus: false })\n  if (ring >= 3) {\n    const svW = save(t, \"感知\", { dis: isLarge ? 1 : 0 })\n    if (!svW.ok) {\n      if (ring >= 6 && isHuge) status(t, \"震慑\", 2)\n      else status(t, \"畏缩\", ring >= 6 ? 4 : 2)\n    }\n  }\n  if (ring >= 6) {\n    if (!save(t, \"体质\", { dis: isLarge ? 1 : 0 }).ok || isHuge) hint(t.name + \"：体质豁免失败 → HP 上限减少等量伤害（请手动施加「HP上限减少」状态，持续至下次短休前）。\")\n  }\n}\nhint(\"极巨炮：前方 \" + (ring >= 5 ? \"3m 宽 20m 远\" : \"1m 宽 12m 远\") + \"所有目标（请选中）；体型：\" + size + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jia-gui-zhen-zhuang",
    "name": "假跪真撞",
    "description": "1 环 85→175 恶物理钝击（触及）：与目标智力对抗检定，成功攻击优势、失败劣势；2 环成功 +3 层恍惚，4 环成功 +3 层困惑（6 环均 5 层）；3 环可使目标对抗 -1 劣势但对方成功则你受非状态伤害 +1 至下回合；5 环成功则目标攻击前无法使用反应且命中减值无效。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "对抗成功",
        "label": "施法关键属性对抗目标智力检定是否成功",
        "type": "bool",
        "default": false
      },
      {
        "key": "目标失能",
        "label": "目标处于失能或类似心智效应下（不包括恐慌、魅惑）：对抗自动成功",
        "type": "bool",
        "default": false
      },
      {
        "key": "激进破绽",
        "label": "3 环：使目标本次对抗检定 -1 劣势（若对方成功则你受伤修正 +1 至下回合）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst win = 目标失能 || 对抗成功\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const opts = { type: \"恶\", aspect: \"钝击\", upcastBonus: false }\n  if (win) opts.adv = 1\n  else opts.dis = 1\n  if (win && ring >= 5) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n  if (win) {\n    if (ring >= 2) status(t, \"恍惚\", ring >= 6 ? 5 : 3)\n    if (ring >= 4) status(t, \"困惑\", ring >= 6 ? 5 : 3)\n    if (ring >= 5) hint(t.name + \"：攻击前无法使用任何反应（原本攻击前生效的反应仅能在攻击后触发），命中减值无效。\")\n    if (ring >= 6) {\n      const total = (Number(t.status(\"恍惚\")) || 0) + (Number(t.status(\"困惑\")) || 0)\n      hint(\"6 环：目标恍惚与困惑合计 \" + total + \" 层 → 本次对抗本应额外 +\" + Math.floor(total / 5) + \" 劣势。\")\n    }\n  } else if (ring >= 3 && 激进破绽) {\n    hint(\"3 环：目标对抗检定额外 -1 劣势但对方成功 → 直到你的下回合开始，你受到的所有非状态伤害修正 +1。\")\n  }\n}\nhint(\"假跪真撞：若你曾对该目标使用本招式并在对抗中成功过（且目标记得），本次目标对抗检定具有优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.jin-yao-bu-fang",
    "name": "紧咬不放",
    "description": "1 环 65→130 恶物理穿刺（触及）：命中后力量豁免（2 环劣势）失败被擒抱，施法者专注（每回合可用 1 动作不耗 PP 再用）；命中直接 +1 层流血（3 环体质失败改为 2 层，上限 10）；4 环对方脱离擒抱运动对抗劣势；5 环每次解除失败 +1 流血；6 环命中 +1 恍惚，每回合开始再受一次伤害（修正 -4）。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "恶",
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
        "code": "const p = [0, 65, 85, 100, 115, 125, 130][ring] || 65\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"恶\", aspect: \"穿刺\", upcastBonus: false })\n  if (!r.hit) continue\n  let bleed = 1\n  if (ring >= 3) {\n    if (!save(t, \"体质\").ok) bleed = 2\n  }\n  const cur = t.status(\"流血\")\n  const add = cur >= 10 ? 0 : Math.min(10 - cur, bleed)\n  if (add > 0) status(t, \"流血\", add)\n  if (ring >= 6) status(t, \"恍惚\", 1)\n  if (!save(t, \"力量\", { dis: ring >= 2 ? 1 : 0 }).ok) {\n    grapple(t, caster)\n    concentrate(caster)\n    hint(t.name + \"：被擒抱（紧咬不放）；专注期间你无法说话，可用 1 动作不耗 PP 再次使用本招式\" + (ring >= 4 ? \"；对方脱离擒抱的运动对抗具有劣势\" : \"\") + \"；6 环每回合开始再受一次伤害修正 -4。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-ji",
    "name": "狙击",
    "description": "1 环 70→140 水特殊（6m 受威胁，攻击劣势）：2 环体质豁免失败 2 层潮湿（专心狙击 5 层；攻击锁定目标则体质豁免自动失败）；3/6 环射程提升；4 环按目标每 4 层潮湿暴击阈值 -1（最多 -2）；5 环专心狙击且带狙击准备攻击锁定目标时不解除专注并使目标下回合失去全部移动力；6 环暴击攻击掷骰 +20。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "水",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "专心狙击",
        "label": "处于「专心狙击」状态（自带优势、命中减值无效）",
        "type": "bool",
        "default": false
      },
      {
        "key": "锁定目标",
        "label": "攻击的是已锁定瞄准的目标",
        "type": "bool",
        "default": false
      },
      {
        "key": "狙击准备",
        "label": "5 环：同时拥有「狙击准备」状态",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst focus = Boolean(专心狙击)\nfor (const t of targets) {\n  const opts = { type: \"水\", upcastBonus: false }\n  if (focus) { opts.adv = 1; opts.ignoreMissPenalty = true }\n  else opts.dis = 1\n  if (ring >= 4) opts.critThreshold = 20 - Math.min(2, Math.floor(t.status(\"潮湿\") / 4))\n  if (ring >= 6) opts.critRollBonus = 20\n  let r\n  if (锁定目标) {\n    const baseOpts = { type: \"水\", upcastBonus: false }\n    if (focus) { baseOpts.adv = 1; baseOpts.ignoreMissPenalty = true }\n    else baseOpts.dis = 1\n    if (ring >= 4) baseOpts.critThreshold = 20 - Math.min(2, Math.floor(t.status(\"潮湿\") / 4))\n    if (ring >= 6) baseOpts.critRollBonus = 20\n    r = damage(t, p, baseOpts)\n  } else r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2) {\n    const sv = 锁定目标 ? { ok: false } : save(t, \"体质\")\n    if (!sv.ok) status(t, \"潮湿\", focus ? 5 : 2)\n  }\n  if (ring >= 5 && focus && 狙击准备 && 锁定目标) hint(t.name + \"：狙击不解除专注，且目标下回合开始失去全部移动力（仍可疾走获得）。\")\n}\nif (ring >= 3) hint(\"狙击：射程 6m（3 环 12m / 专心 36m；6 环 30m / 专心 90m；锁定范围 30m / 6 环 300m）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-ji-miao-zhun",
    "name": "狙击：瞄准",
    "description": "1 环 0 PP 1 附赠动作：进入「专心狙击」至多 10 回合（狙击射程 18m、优势、命中减值无效；不能主动移动/传送、敏捷豁免劣势、受击优势；可附赠或反应解除）；每回合一次可锁定 30m 内目标并专注至多 10 回合、获得 1 回合「狙击准备」，专注且无准备时对锁定目标狙击射程 30m 且自带 +3 优势。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "水",
      "costPP": 0
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "专心狙击",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 5,
        "cannotMove": true,
        "abilitySaveMdf": {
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
        "code": "resource(caster, \"bonusAction\", -1)\nstatus(caster, \"专心狙击\", 10)\nremind(\"专心狙击\", \"持续至多 10 回合：狙击射程 18m、攻击优势、命中减值无效；不能主动移动/传送、敏捷豁免劣势、受击优势；可附赠动作或反应解除。\", { turns: 10, unit: \"round\" })\nhint(\"狙击：瞄准：0 PP + 1 附赠动作进入「专心狙击」；每回合 1 次可锁定 30m 内可见生物并对其专注（10 回合）并获得 1 回合「狙击准备」；专注且无准备时对锁定目标狙击射程 30m 并自带 +3 优势；锁定目标每回合可感知对抗你的施法属性察觉被瞄准。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-long-wei-neng",
    "name": "巨龙威能",
    "description": "5 环（1 动作，自身，专注至多 1 分钟）：施放时可立即不耗动作与 PP 使用同环位「巨龙威能：光束」与「巨龙威能：能量爆破」；后续回合不能移动、敏捷豁免劣势，可用对应资源使用上述两种攻击；可临时升环使用更高环位子招式。",
    "meta": {
      "ring": 5,
      "power": 0,
      "elemType": "龙",
      "costPP": 150
    },
    "params": [],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "巨龙威能",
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
        "code": "concentrate(caster)\nstatus(caster, \"巨龙威能\", 10)\nhint(\"巨龙威能：专注至多 1 分钟。施放时可立即不消耗动作与 PP 使用同环位的「巨龙威能：光束」与「巨龙威能：能量爆破」；后续回合在持续时间内你不能移动且敏捷豁免具有劣势，可以对应资源使用上述两种攻击（可临时升环以使用更高环位子招式）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code && caster.hasStatus(\"巨龙威能\")) removeStatus(caster, \"巨龙威能\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-long-wei-neng-guang-shu",
    "name": "巨龙威能：光束",
    "description": "5 环 155+5/环 龙特殊（自身前方 1m 宽 12m，受威胁）：敏捷豁免失败受伤 +5 层畏缩，成功修正 -2 且改为 2 层畏缩；光柱区域内生物可用 1 反应移动 0.5 倍移动力；HP 每少 1% 修正 -0.01；巨龙威能专注期间每回合须用动作维持、可用移动力转向最多一次命中；光柱区域持续存在并攻击区域内开始回合或首次进入者。",
    "meta": {
      "ring": 5,
      "power": 155,
      "elemType": "龙",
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
        "code": "const p = 155 + 5 * Math.max(0, ring - 5)\nconst hpLoss = Math.max(0, Math.min(100, Math.round((1 - caster.hpRatio) * 100)))\nconst hpMod = -0.01 * hpLoss\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\nhint(\"巨龙威能：光束：自身前方 1m 宽 12m 远范围内所有目标（请选中范围内目标）；当前 HP 缺失 \" + hpLoss + \"% → 伤害修正 \" + hpMod + \"。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"龙\", noAttackRoll: true, modifier: hpMod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (!sv.ok) status(t, \"畏缩\", 5)\n  else status(t, \"畏缩\", 2)\n}\nzone.create({ name: \"巨龙光柱\", radius: 0.5, center: centerPt, rounds: 10, maxPerOwner: 1 })\nhint(\"光柱：区域内生物可用 1 个反应移动至多 0.5 倍移动力（不消耗移动力）。巨龙威能专注期间使用后：每回合必须将动作用于本招式，否则自动消耗 1 动作停止喷射；可用移动力转向（每 1° 耗 0.1m），扫到的目标每次最多受击一次；光柱区域持续存在，区域内开始回合或每回合首次进入的目标也会被攻击一次。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"巨龙光柱\")) {\n  const p = 155 + 5 * Math.max(0, ring - 5)\n  const sv = save(target, \"敏捷\")\n  damage(target, p, { type: \"龙\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) status(target, \"畏缩\", 5)\n  else status(target, \"畏缩\", 2)\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-long-wei-neng-neng-liang-bao-po",
    "name": "巨龙威能：能量爆破",
    "description": "5 环 140+5/环 龙特殊（12m 受威胁，目标点周围 4m 球状）：敏捷豁免失败受伤并倒地 +5 层畏缩，成功修正 -2 且改为 2 层畏缩、不倒地；HP 每少 1% 修正 -0.01；非魔法高空者被击落并可能受到高坠伤害。",
    "meta": {
      "ring": 5,
      "power": 140,
      "elemType": "龙",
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
        "code": "const p = 140 + 5 * Math.max(0, ring - 5)\nconst hpLoss = Math.max(0, Math.min(100, Math.round((1 - caster.hpRatio) * 100)))\nconst hpMod = -0.01 * hpLoss\nhint(\"巨龙威能：能量爆破：12m 内指定点周围 4m 球状范围内所有目标（请选中范围内目标）；当前 HP 缺失 \" + hpLoss + \"% → 伤害修正 \" + hpMod + \"。\")\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"龙\", noAttackRoll: true, modifier: hpMod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"倒地\", 1)\n    status(t, \"畏缩\", 5)\n    if ((Number(t.elevation) || 0) >= 3 || t.hasStatus(\"飞行\")) hint(t.name + \"：若其因非魔法状态处于高空（如种族飞行/飘浮），被击落至地面并可能受到高坠伤害（请手动结算）。\")\n  } else {\n    status(t, \"畏缩\", 2)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-shou-tan",
    "name": "巨兽弹",
    "description": "1 环 115→230 钢物理钝击（触及，1 动作）：敏捷豁免失败受伤、成功修正 -2；目标大型+ 豁免劣势、巨型+ 自动失败且伤害修正额外 +2；2 环起失败 +3 层共振（5 环 5 层且成功也 2 层）；3 环可蓄力专注 10 回合（冲击波范围加成）；4 环对护盾/屏障伤害翻倍；6 环可用物防代替物攻击算且专注时获得 2×种族等级 刚毅与专注优势。",
    "meta": {
      "ring": 1,
      "power": 115,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "目标体型",
        "label": "目标体型：「中型及以下」/「大型」/「巨型」",
        "type": "string",
        "default": "中型及以下"
      },
      {
        "key": "物防计算",
        "label": "6 环：改用物防代替物攻计算伤害",
        "type": "bool",
        "default": false
      },
      {
        "key": "蓄力冲撞",
        "label": "3 环：蓄力后冲撞（对目标周围 1.5m 其他单位额外结算，修正 -2）",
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
        "code": "const p = [0, 115, 150, 180, 200, 220, 230][ring] || 115\nconst size = String(目标体型)\nhint(\"巨兽弹：触及内目标（1 动作，近战徒手/武器攻击）。\")\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const isMain = i === 0\n  if (!isMain && !(ring >= 3 && 蓄力冲撞)) continue\n  let ok = false\n  if (isMain) {\n    if (size === \"巨型\") ok = false\n    else {\n      const svOpts = {}\n      if (size === \"大型\") svOpts.dis = 1\n      ok = save(t, \"敏捷\", svOpts).ok\n    }\n  } else {\n    ok = save(t, \"敏捷\").ok\n  }\n  const mod = (isMain && size === \"巨型\" ? 2 : 0) + (ok ? -2 : 0) + (isMain ? 0 : -2)\n  const opts = { type: \"钢\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n  if (ring >= 4) opts.shieldRatio = 2\n  if (ring >= 6 && 物防计算) { opts.attack = \"物防\"; opts.def = \"物防\" }\n  else { opts.attack = \"物攻\"; opts.def = \"物防\" }\n  damage(t, p, opts)\n  if (isMain) {\n    if (!ok && ring >= 2) {\n      status(t, \"共振\", ring >= 5 ? 5 : 3)\n    }\n    if (ring >= 5 && ok) status(t, \"共振\", 2)\n  }\n}\nhint(\"巨兽弹：目标体型大型及以上敏捷豁免劣势，巨型及以上自动失败且伤害修正额外 +2；2 环起失败 +3 层共振（5 环 5 层，成功也 2 层）。\" + (ring >= 3 ? \"3 环蓄力：1 附赠动作 + PP 专注至多 10 回合，期间可用 1 动作（不耗 PP）冲撞目标并产生冲击波（周围 1.5m 其他单位同效果修正 -2），冲撞后结束专注；每保持 1 回合或主动延长可增加施法距离（最多 9m）。\" : \"\") + (ring >= 6 ? \"6 环：专注时获得 \" + (2 * (Number(caster.raceLevel) || 1)) + \" 层刚毅且专注豁免具有优势。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ju-shou-zhan",
    "name": "巨兽斩",
    "description": "1 环 115→230 钢物理挥砍（触及，1 动作）：敏捷豁免失败受伤、成功修正 -2；目标大型+ 劣势、巨型+ 自动失败且 +2；2/5 环共振；3 环可蓄力专注 10 回合后横扫（2 倍宽 × 施法距离范围，修正 -2）；4 环对护盾/屏障伤害翻倍；6 环命中后能量爆炸（目标及周围 2m 除你外，力场物理 钢/力量，修正 -6，主目标自动失败并倒地）。",
    "meta": {
      "ring": 1,
      "power": 115,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "目标体型",
        "label": "目标体型：「中型及以下」/「大型」/「巨型」",
        "type": "string",
        "default": "中型及以下"
      },
      {
        "key": "横扫形态",
        "label": "3 环：蓄力后横向斩击，对前方 2 倍施法距离宽 × 施法距离远所有目标结算（修正 -2）",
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
        "code": "const p = [0, 115, 150, 180, 200, 220, 230][ring] || 115\nconst size = String(目标体型)\nconst sweep = ring >= 3 && 横扫形态\nhint(\"巨兽斩：触及内目标（1 动作，近战武器攻击）。\")\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  const isMain = i === 0\n  let ok = false\n  if (isMain && !sweep) {\n    if (size === \"巨型\") ok = false\n    else {\n      const svOpts = {}\n      if (size === \"大型\") svOpts.dis = 1\n      ok = save(t, \"敏捷\", svOpts).ok\n    }\n  } else {\n    ok = save(t, \"敏捷\").ok\n  }\n  const mod = (isMain && !sweep && size === \"巨型\" ? 2 : 0) + (ok ? -2 : 0) + (sweep ? -2 : 0)\n  const opts = { type: \"钢\", aspect: \"挥砍\", modifier: mod, upcastBonus: false }\n  if (ring >= 4) opts.shieldRatio = 2\n  damage(t, p, opts)\n  if (!ok && ring >= 2) status(t, \"共振\", ring >= 5 ? 5 : 3)\n  else if (ok && ring >= 5) status(t, \"共振\", 2)\n  if (ring >= 6) {\n    const eOk = isMain && !sweep ? false : save(t, \"敏捷\").ok\n    if (!eOk) {\n      damage(t, p, { type: \"力场\", aspect: \"钝击\", attack: \"物攻\", mod: \"力量\", def: \"物防\", noAttackRoll: true, modifier: sweep ? -8 : -6, upcastBonus: false })\n      status(t, \"倒地\", 1)\n    }\n  }\n}\nhint(\"巨兽斩：目标体型大型及以上敏捷豁免劣势，巨型及以上自动失败且伤害修正额外 +2。\" + (ring >= 3 ? \"3 环蓄力：1 附赠动作 + PP 专注至多 10 回合，期间可用 1 动作不耗 PP 横扫前方 2 倍施法距离宽 × 施法距离远区域（修正 -2），之后结束专注；每保持 1 回合或主动延长可增加施法距离（最多 9m）。\" : \"\") + (ring >= 6 ? \"6 环：能量爆炸（力场物理，钢，力量，修正 -6）；蓄力横扫时爆炸范围变为整个横扫范围（无主目标，额外 -2）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ke-ming-zhua",
    "name": "克命爪",
    "description": "1 环 85→175 毒物理挥砍（触及）：受伤目标体质豁免失败 +2 层自选状态（中毒/麻痹/瞌睡，2 环 3 层、6 环 5 层，3 环起可选灼伤/冻伤、5 环起可选溶解/破防，6 环可自选两种）；3 环起豁免成功则目标下一次体质豁免劣势；4 环可用攻击动作。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "毒",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "状态1",
        "label": "体质豁免失败时附加的状态：中毒/麻痹/瞌睡（3 环 +灼伤/冻伤；5 环 +溶解/破防）",
        "type": "string",
        "default": "中毒"
      },
      {
        "key": "状态2",
        "label": "6 环：第二个附加状态（「无」表示不附加）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst layers = ring >= 6 ? 5 : ring >= 2 ? 3 : 2\nconst optsList = [\"中毒\", \"麻痹\", \"瞌睡\", \"灼伤\", \"冻伤\", \"溶解\", \"破防\"]\nconst s1 = optsList.indexOf(String(状态1)) >= 0 ? String(状态1) : \"中毒\"\nconst s2 = optsList.indexOf(String(状态2)) >= 0 ? String(状态2) : \"\"\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  damage(t, p, { type: \"毒\", aspect: \"挥砍\", upcastBonus: false })\n  const sv = save(t, \"体质\")\n  if (!sv.ok) {\n    status(t, s1, layers)\n    if (ring >= 6 && s2 && s2 !== s1) status(t, s2, layers)\n  } else if (ring >= 3) {\n    hint(t.name + \"：3 环体质豁免成功 → 其下一次体质豁免（不限于本招式）具有劣势。\")\n  }\n}\nif (ring >= 4) hint(\"4 环起：可用 1 个攻击动作施放本招式。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ku-ye-feng-bao",
    "name": "枯叶风暴",
    "description": "3 环（每短休 1 次）专注至多 1 分钟：自身 20m 内附加 5 层下雨与 6 层（6 环 10 层）起风或气压上升（自选）及 5 层气温下降，失去专注消失；专注期间每回合 1 次可用 1 动作不耗 PP 对范围内目标使用一次 3 环暴风。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "飞行",
      "costPP": 90,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "天气选择",
        "label": "选择附加的天气：起风 或 气压上升",
        "type": "string",
        "default": "起风"
      }
    ],
    "vars": [
      {
        "key": "枯叶天气",
        "label": "本次枯叶风暴选择的天气名称",
        "scope": "caster",
        "initial": "",
        "lifetime": "encounter"
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const w = String(天气选择 || \"起风\") === \"气压上升\" ? \"气压上升\" : \"起风\"\nconst wl = ring >= 6 ? 10 : 6\nvars.枯叶天气 = w\nconcentrate(caster)\nenv.set(\"下雨\", ring >= 6 ? 10 : 5)\nenv.set(w, wl)\nenv.set(\"气温下降\", 5)\nremind(\"枯叶风暴\", \"专注至多 1 分钟：20m 内下雨 \" + (ring >= 6 ? 10 : 5) + \" 层、\" + w + \" \" + wl + \" 层、气温下降 5 层；失去专注时消失。每回合 1 次可用 1 动作不耗 PP 对范围内目标施放 3 环暴风。\", { turns: 10, unit: \"round\" })\nhint(\"枯叶风暴：已记录天气（下雨 \" + (ring >= 6 ? 10 : 5) + \"、\" + w + \" \" + wl + \"、气温下降 5）；专注期间可每回合 1 次用 1 动作不耗 PP 施放 3 环暴风（请手动操作）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  const w = String(vars.枯叶天气 || \"起风\")\n  env.set(\"下雨\", 0)\n  env.set(w, 0)\n  env.set(\"气温下降\", 0)\n  vars.枯叶天气 = \"\"\n  hint(\"枯叶风暴专注结束：下雨、起风/气压上升与气温下降层数消失。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.kuai-su-zhe-fan",
    "name": "快速折返",
    "description": "2 环 110→175 水物理钝击（触及）：使用后可不招致借机攻击移动最多 3m；3 环可用附赠动作改为特殊跳跃（距离与高度 +3m，消耗为跳跃消耗 -3m）；4 环体质豁免失败 +3 层潮湿；5 环获得撤离效果 2 回合；6 环可 1 反应（3m 移动力，修正 -4，反向移动 3m，2 回合冷却）。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "水",
      "psType": "物理",
      "costPP": 60,
      "actionCostByRing": {
        "3": ["action", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "反应反击",
        "label": "6 环：目标即将对你近战攻击时以 1 反应反向折返（伤害修正 -4，需消耗 3m 移动力，2 回合冷却）",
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
        "name": "快速折返·撤离",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nconst re = ring >= 6 && 反应反击\nconst mod = re ? -4 : 0\nif (re) {\n  resource(caster, \"reaction\", -1)\n  setCooldown(caster, moveName, 2)\n}\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  damage(t, p, { type: \"水\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (ring >= 4 && !save(t, \"体质\").ok) status(t, \"潮湿\", 3)\n}\nif (ring >= 5 && !re) status(caster, \"快速折返·撤离\", 2)\nhint(\"快速折返：使用后可立即不招致借机攻击地移动最多 3m（不额外消耗移动力，不可叠加）。\" + (ring >= 3 ? \"3 环：可改用 1 附赠动作进行特殊跳跃（最大距离与高度 +3m，移动力消耗 -3m 至少 0m，不招致借机）。\" : \"\") + (ring >= 5 ? \"5 环：获得撤离效果，持续 2 回合。\" : \"\") + (re ? \"6 环（反应反击）：伤害修正 -4，只能朝攻击方向反方向移动最多 3m（消耗下回合等量移动力），已设置冷却 2 回合。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lan-du",
    "name": "拦堵",
    "description": "2 环（每短休 1 次，与守住等价招式共用次数）1 反应：受到攻击或目标经过触及范围时，进入「拦堵」状态至下回合开始：回避 +20，物防/特防能力变化等级无法被降低；经过触及范围的目标立刻停止移动且本回合无法再移动，突进类招式被转向你；4 环可改用 1 动作施放（不耗 PP，目标对抗劣势）；6 环获得 130 威力一般体质护盾 1 回合，护盾未破时来自触及内的伤害修正 -1。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "恶",
      "costPP": 60,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "动作施放",
        "label": "4 环：改用 1 个动作施放（不消耗 PP，目标对抗检定劣势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "六环护盾",
        "label": "6 环：获得 130 威力一般体质护盾 1 回合",
        "type": "bool",
        "default": true
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "拦堵",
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
        "code": "status(caster, \"拦堵\", 1)\nif (ring >= 6 && 六环护盾) shield(caster, 130, { power: true, type: \"一般\", mod: \"体质\" })\nif (ring >= 4 && 动作施放) hint(\"拦堵（4 环）：已按 1 个动作施放，本次不消耗 PP；目标对你拦堵的对抗检定具有劣势。\")\nhint(\"拦堵：持续至你的下回合开始；回避 +20（已用受击修正 -20 近似）、物防/特防无法被降低。目标经过你的触及范围时立刻停止移动且本回合无法再移动，突进/位移招式立刻停止并将你设为攻击目标；期间你必须保持姿势，无法使用其他招式/法术与种族职业动作。\" + (ring >= 6 ? \"6 环护盾未击破时，来自触及范围内的伤害修正 -1。\" : \"\") + \"本招式与守住及等价招式共用每短休使用次数上限（请手动共享）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lei-dian-qiu-long",
    "name": "雷电囚笼",
    "description": "1 环 50→110（电特殊，12m，1 动作，专注至多 1 分钟）：1.5m 半径囚笼（2 环 1.5–3m、5 环 1.5–5m）困难地形，范围内目标敏捷豁免失败受伤、成功 -2，回合开始或首次进入同效；3 环失败束缚 1 回合（可力量豁免/协助解除）；4 环束缚目标受伤力量失败拉近 1.5m（6 环 3m）；6 环受伤目标另获 3 层麻痹。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "半径",
        "label": "2 环起自选半径：2 环 1.5–3m、5 环起 1.5–5m",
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
        "code": "const p = [0, 50, 70, 80, 90, 100, 110][ring] || 50\nlet rad = Math.max(1.5, Number(半径) || 1.5)\nif (ring >= 5) rad = Math.min(5, rad)\nelse if (ring >= 2) rad = Math.min(3, rad)\nelse rad = 1.5\nconcentrate(caster)\nconst centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: caster.x, y: caster.y }\nzone.create({ name: \"雷电囚笼\", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })\nhint(\"雷电囚笼：半径 \" + rad + \"m（困难地形），持续至专注结束；范围内目标回合开始或每回合首次进入时也结算；施法者受威胁时攻击劣势。\")\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"电\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (!sv.ok) {\n    if (ring >= 3) status(t, \"束缚\", 1)\n    if (ring >= 6) status(t, \"麻痹\", 3)\n  }\n}\nif (ring >= 4) hint(\"4 环：束缚目标受本招式伤害时，力量豁免失败则被拉向囚笼中心 \" + (ring >= 6 ? \"3\" : \"1.5\") + \"m。\")\nif (ring >= 3) hint(\"3 环：被束缚目标可用 1 动作力量豁免，或由队友协助（协助动作力量对抗施法者施法属性检定 / 令其再豁免）解除。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) hint(\"雷电囚笼专注结束：请手动移除囚笼区域。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lei-ming-cu-ji",
    "name": "雷鸣蹴击",
    "description": "1 环 85→175（格斗物理钝击，触及，1 动作 + 1m 移动力）：体质豁免失败物防 -20；本回合不受目标借机；2 环可改电属性；3 环格斗→3 层看破 / 电→3 层麻痹；4 环目标攻击前反应延后；5 环可用攻击动作；6 环同时麻痹与看破时命中减值无效并可后跳 2m。",
    "meta": {
      "ring": 1,
      "power": 85,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "5": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "电属性",
        "label": "2 环起：改为电属性伤害（属性一致也变电）",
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
        "code": "const p = [0, 85, 110, 135, 150, 165, 175][ring] || 85\nconst electric = ring >= 2 && 电属性\nconst type = electric ? \"电\" : \"格斗\"\nfor (const t of targets) {\n  const opts = { type: type, aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 4) opts.noPreAttackReactions = true\n  if (ring >= 6 && t.hasStatus(\"麻痹\") && t.hasStatus(\"看破\")) opts.ignoreMissPenalty = true\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"体质\").ok) {\n    levelMod(t, \"物防\", -20)\n    if (ring >= 3) {\n      if (electric) status(t, \"麻痹\", 3)\n      else status(t, \"看破\", 3)\n    }\n  }\n}\nhint(\"雷鸣蹴击：本回合内你不会受到来自目标的借机攻击；6 环踢击后可借力后跳至多 2m（不耗移动力、不招致借机）。\" + (ring >= 5 ? \" 5 环起可用攻击动作施放。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.li-liang-zhuan-huan",
    "name": "力量转换",
    "description": "2 环（1 动作，触及）：选择物攻/物防或特攻/特防一组，将目标该组两项能力变化等级相加平分（向下取整并调整到 5 的倍数）；非自愿目标魅力豁免成功则不受影响。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "一般",
      "costPP": 60
    },
    "params": [
      {
        "key": "组",
        "label": "选择「物攻物防」或「特攻特防」",
        "type": "string",
        "default": "物攻物防"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const pair = String(组) === \"特攻特防\" ? [\"特攻\", \"特防\"] : [\"物攻\", \"物防\"]\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (!isAlly(caster, t) && save(t, \"魅力\").ok) { hint(t.name + \" 魅力豁免成功：力量转换未生效。\"); continue }\n  const a = levelOf(t, pair[0])\n  const b = levelOf(t, pair[1])\n  const avg = Math.floor((a + b) / 2)\n  const v = Math.floor(avg / 5) * 5\n  levelMod(t, pair[0], v - a)\n  levelMod(t, pair[1], v - b)\n  hint(t.name + \"：力量转换（\" + pair[0] + \" \" + a + \" / \" + pair[1] + \" \" + b + \"）→ 两者平分取 \" + v + \"（若需朝各自基准调整为其他 5 的倍数请手动修正）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.li-qing-she-ji",
    "name": "沥青射击",
    "description": "2 环 1 动作 6m（4 环 12m，6 环 1.5m 范围）：敏捷豁免失败进入「沥青粘附」至多 10 回合（每回合开始敏捷或力量豁免成功解除；移动力 -3m（5 环 -6m），受到火属性伤害修正 +1；3 环被火焰伤害点燃则每回合开始受 75 威力火特殊状态伤害，受水/冰攻击熄灭）。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "火",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [],
    "vars": [],
    "statuses": [
      {
        "name": "沥青粘附",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -3,
        "typeMdf": {
          "火": 1
        }
      },
      {
        "name": "沥青粘附·强",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": -6,
        "typeMdf": {
          "火": 1
        }
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const stName = ring >= 5 ? \"沥青粘附·强\" : \"沥青粘附\"\nfor (const t of targets) {\n  if (ring >= 6 || t === targets[0]) {\n    if (!save(t, \"敏捷\").ok) {\n      status(t, stName, 10)\n      hint(t.name + \"：获得「\" + stName + \"」10 回合（移动力 \" + (ring >= 5 ? \"-6m\" : \"-3m\") + \"，火属性伤害修正 +1）；每回合开始可敏捷或力量豁免成功解除\" + (ring >= 3 ? \"；受火属性伤害后被点燃，每回合开始受 75 威力火特殊状态伤害，受水/冰伤害熄灭\" : \"\") + \"。\")\n    }\n  }\n}\nhint(\"沥青射击：6 环对目标点周围 1.5m 所有目标生效（请选中全部）；4 环施法距离 12m。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.hasStatus(\"沥青粘附\") || target.hasStatus(\"沥青粘附·强\")) {\n  if (save(target, \"敏捷\").ok || save(target, \"力量\").ok) {\n    removeStatus(target, \"沥青粘附\")\n    removeStatus(target, \"沥青粘附·强\")\n    hint(target.name + \"：沥青粘附解除。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.lin-she",
    "name": "鳞射",
    "description": "1 环（龙物理穿刺，12m 受威胁，1 动作）：1+1d4 片（4 环 2+1d4）每片 25→35 威力，射后获得移动力 +2m 3 回合、每片自身物防 -5；2 环移动力变为每片 +1m；3 环目标体质豁免失败每受 1 次伤害获 1 层流血（至多 10）；6 环附赠/物防上限 -15/移动至少 +4m/失败获每击 1 层畏缩。",
    "meta": {
      "ring": 1,
      "power": 25,
      "elemType": "龙",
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
        "name": "鳞射·迅捷",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 2
      },
      {
        "name": "鳞射·飞扬",
        "accumulate": false,
        "stack": 3,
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
        "code": "const p = [0, 25, 30, 35, 35, 35, 35][ring] || 25\nconst n = (ring >= 4 ? 2 : 1) + randInt(1, 4)\nhint(\"鳞射：共射出 \" + n + \" 片鳞片（每片 \" + p + \" 威力龙物理穿刺，各自掷骰）。\")\nif (targets.length > 0) {\n  const main = targets[0]\n  let hits = 0\n  for (let i = 0; i < n; i++) {\n    const r = damage(main, p, { type: \"龙\", aspect: \"穿刺\", upcastBonus: false })\n    if (r.damage > 0) hits += 1\n  }\n  if (ring >= 3 && hits > 0) {\n    if (!save(main, \"体质\").ok) {\n      status(main, \"流血\", Math.min(10, hits))\n      if (ring >= 6) status(main, \"畏缩\", hits)\n    }\n  }\n}\nconst defDown = ring >= 6 ? Math.min(15, 5 * n) : 5 * n\nlevelMod(caster, \"物防\", -defDown)\nlet mv = 2\nif (ring >= 2) mv = n\nif (ring >= 6) mv = Math.max(4, mv)\nstatus(caster, mv >= 4 ? \"鳞射·飞扬\" : \"鳞射·迅捷\", 3)\nhint(\"鳞射：获得移动力 +\" + mv + \"m（3 回合，刷新不叠加）；自身物防 -\" + defDown + \"（\" + n + \" 片）。\")\nif (ring >= 6) hint(\"6 环：物防下降最多 -15；移动力加成至少 +4m。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ling-hun-chong-ji",
    "name": "灵魂冲击",
    "description": "2 环 150→230 妖精物理钝击（触及）：感知豁免失败受伤并特攻 -20，成功 -2 且无下降；3 环失败 +2 层迷离（5 环 3 层），可选改为特殊伤害（用特攻）；4 环失败 +3 层破防；6 环按目标 6 类负面状态层数每层 +0.1（最多 +2），合计每 5 层豁免 -1 劣势，≥-4 自动失败。",
    "meta": {
      "ring": 2,
      "power": 150,
      "elemType": "妖精",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "特殊伤害",
        "label": "3 环：改为特殊伤害（使用特攻）",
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
        "code": "const p = [0, 0, 150, 180, 200, 220, 230][ring] || 150\nconst special = ring >= 3 && 特殊伤害\nfor (const t of targets) {\n  const names = [\"破防\", \"困惑\", \"瞌睡\", \"畏缩\", \"恍惚\", \"迷离\"]\n  let total = 0\n  for (const s of names) total += t.status(s)\n  let mod = 0\n  if (ring >= 6) mod = Math.min(2, Math.round(total * 0.1 * 10) / 10)\n  const dis = ring >= 6 ? Math.min(4, Math.floor(total / 5)) : 0\n  const sv = dis >= 4 ? { ok: false } : save(t, \"感知\", { dis: dis })\n  const opts = { type: \"妖精\", aspect: \"钝击\", noAttackRoll: true, modifier: (sv.ok ? -2 : 0) + mod, upcastBonus: false }\n  if (special) opts.attack = \"特攻\"\n  damage(t, p, opts)\n  if (!sv.ok) {\n    levelMod(t, \"特攻\", -20)\n    if (ring >= 3) status(t, \"迷离\", ring >= 5 ? 3 : 2)\n    if (ring >= 4) status(t, \"破防\", 3)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ling-sao",
    "name": "灵骚",
    "description": "3 环 专注至多 10 回合（12m，6 环 30m）：以幽灵之力操弄无生命物体（重量不超过最大拾取重量，6 环 2 倍）：飘浮移动 6m（6 环 12m）、临时武器攻击、熟练武器普通攻击、对敌方武器力量豁免失败缴械、对服饰/护甲力量豁免失败束缚、反应格挡获得掩护；进入专注回合可免费操弄一次。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "幽灵",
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
        "code": "concentrate(caster)\nremind(\"灵骚\", \"专注至多 10 回合：每回合可用 1 动作（不耗 PP）操弄一件无生命物体（飘浮移动/临时武器攻击/熟练武器攻击/缴械/束缚/反应格挡）；进入专注回合可免费操弄一次。\", { turns: 10, unit: \"round\" })\nhint(\"灵骚：12m（6 环 30m）内一件无生命物体（重量不超过最大拾取重量，6 环 2 倍）；可使其飘浮移动至多 6m（6 环 12m）、作临时武器攻击、若为熟练武器可作普通攻击、对敌方持有武器力量豁免失败缴械、对服饰/护甲力量豁免失败束缚、反应格挡获得掩护。敌方武器/护甲需力量豁免；束缚目标可用 1 动作再豁免或协助对抗解除。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.liu-xing-guang-shu",
    "name": "流星光束",
    "description": "4 环（每环 15 PP）1 附赠动作：专注至多 2 回合（6 环 5 回合），获得特攻 +20 与 1 回合「流星光束：准备」；准备状态消失后可施放同环位「流星光束：发射」并结束专注；5 环专注豁免优势；6 环第 2 回合起每多保持 1 回合额外特攻 +20 与伤害修正 +0.5（可叠加）。",
    "meta": {
      "ring": 4,
      "power": 0,
      "elemType": "岩石",
      "costPP": 60
    },
    "params": [],
    "vars": [
      {
        "key": "流星光束蓄力",
        "label": "流星光束额外蓄力回合数",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      },
      {
        "key": "流星光束修正",
        "label": "流星光束额外伤害修正",
        "scope": "caster",
        "initial": 0,
        "lifetime": "encounter"
      }
    ],
    "statuses": [
      {
        "name": "流星光束·准备",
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
        "code": "resource(caster, \"bonusAction\", -1)\nconcentrate(caster)\nlevelMod(caster, \"特攻\", 20)\nstatus(caster, \"流星光束·准备\", 1)\nvars.流星光束蓄力 = 0\nvars.流星光束修正 = 0\nhint(\"流星光束：消耗每环 15 PP（4 环 60 PP）与 1 附赠动作，专注至多 \" + (ring >= 6 ? 5 : 2) + \" 回合；获得特攻 +20 与 1 回合「流星光束：准备」；准备状态消失后可施放对应环位「流星光束：发射」并结束专注。\" + (ring >= 5 ? \"5 环：专注豁免优势。\" : \"\") + (ring >= 6 ? \"6 环：第 2 回合起每多保持 1 回合，回合开始额外特攻 +20、伤害修正 +0.5（可叠加）。\" : \"\"))"
      },
      {
        "on": "onTurnStart",
        "code": "if (caster.hasStatus(\"流星光束·准备\") && ring >= 6) {\n  const n = Number(vars.流星光束蓄力) || 0\n  if (n >= 1) {\n    levelMod(caster, \"特攻\", 20)\n    vars.流星光束修正 = (Number(vars.流星光束修正) || 0) + 0.5\n    hint(\"流星光束（6 环）：额外蓄力 1 回合 → 特攻 +20，伤害修正 +\" + vars.流星光束修正 + \"。\")\n  }\n  vars.流星光束蓄力 = n + 1\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  removeStatus(caster, \"流星光束·准备\")\n  hint(\"流星光束专注结束。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.liu-xing-guang-shu-fa-she",
    "name": "流星光束：发射",
    "description": "4 环 180→215 光耀特殊（前方 3m 宽 12m 远，不受受威胁影响）：敏捷豁免失败受伤、成功 -2；5 环可选岩石属性（光耀属性一致仍可用）；6 环不再影响友方。",
    "meta": {
      "ring": 4,
      "power": 180,
      "elemType": "光耀",
      "psType": "特殊",
      "costPP": 60
    },
    "params": [
      {
        "key": "岩石属性",
        "label": "5 环：改为岩石属性伤害（可使用光耀属性一致）",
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
        "code": "if (caster.hasStatus(\"流星光束·准备\")) warn(\"「流星光束·准备」尚未结束（需等待准备状态消失后方可发射）。\")\nconst p = [0, 0, 0, 0, 180, 200, 215][ring] || 180\nconst elem = ring >= 5 && 岩石属性 ? \"岩石\" : \"光耀\"\nfor (const t of targets) {\n  if (ring >= 6 && (t.code === caster.code || isAlly(caster, t))) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: elem, noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n}\nif (caster.concentrating) endConcentrate(caster)\nhint(\"流星光束：发射：前方 3m 宽 12m 远所有目标（已自动结束专注）；不受受威胁影响。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.liu-xing-tu-ji",
    "name": "流星突击",
    "description": "2 环 150→210 格斗物理穿刺（6m 冲锋至触及，不招致借机、不受受威胁）：主目标力量豁免失败击退 6m 并倒地；路径其他目标受攻击（修正 -4，不击退仍倒地）；自身失能 2 回合（不可驱散）；3 环敏捷失败物防 -20；4 环敏捷失败 3 层流血（上限 10）；6 环可选强化：攻击优势、目标豁免劣势、路径修正 -2、自身改为昏迷。",
    "meta": {
      "ring": 2,
      "power": 150,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "六环强化",
        "label": "6 环：攻击优势、目标豁免劣势、路径伤害修正 -2、自身改为昏迷",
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
        "code": "const p = [0, 0, 150, 165, 180, 195, 210][ring] || 150\nconst boost = ring >= 6 && 六环强化\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const isMain = i === 0\n  const opts = { type: \"格斗\", aspect: \"穿刺\", modifier: isMain ? 0 : (boost ? -2 : -4), ignoreMissPenalty: true, upcastBonus: false }\n  if (boost) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (isMain) {\n    if (!save(t, \"力量\", { dis: boost ? 1 : 0 }).ok) {\n      push(t, 6)\n      status(t, \"倒地\", 1)\n    }\n  } else {\n    if (!save(t, \"力量\", { dis: boost ? 1 : 0 }).ok) status(t, \"倒地\", 1)\n  }\n  if (ring >= 3) {\n    if (!save(t, \"敏捷\", { dis: boost ? 1 : 0 }).ok) levelMod(t, \"物防\", -20)\n  }\n  if (ring >= 4) {\n    if (!save(t, \"敏捷\", { dis: boost ? 1 : 0 }).ok) {\n      const cur = t.status(\"流血\")\n      const add = cur >= 10 ? 0 : Math.min(10 - cur, 3)\n      if (add > 0) status(t, \"流血\", add)\n    }\n  }\n}\nstatus(caster, boost ? \"昏迷\" : \"失能\", 2)\nhint(\"流星突击：消耗等量移动力冲锋（不招致借机、不受受威胁）；主目标列表第一位，其余视为路径目标；使用后自身陷入 2 回合无法驱散的\" + (boost ? \"昏迷\" : \"失能\") + \"。\" + (ring >= 5 ? \"5 环可携带路径目标一起冲锋，请手动处理位置。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.long-jian",
    "name": "龙箭",
    "description": "1 环 40→70（龙物理穿刺，12m 受威胁，1 动作）：对 2 个目标（可相同）各一次 40→70 威力；2 环受到伤害者感知豁免失败 2 层畏缩；3 环隐形边界；4 环目标周围 1.5m 其他目标受溅射（修正 -2，无追加效果；5 环起也畏缩）；6 环可分开两次射击，每次后可后坐力移动 2m 并尝试躲藏。",
    "meta": {
      "ring": 1,
      "power": 40,
      "elemType": "龙",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "同一目标两次",
        "label": "两次射击选中同一目标（不勾选则列表前两个目标各一次）",
        "type": "bool",
        "default": false
      },
      {
        "key": "溅射",
        "label": "4 环：目标周围 1.5m 其他目标也受溅射（修正 -2）",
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
        "code": "const p = [0, 40, 45, 55, 60, 65, 70][ring] || 40\nif (targets.length > 0) {\n  const first = targets[0]\n  const second = targets.length > 1 && !同一目标两次 ? targets[1] : first\n  const r1 = damage(first, p, { type: \"龙\", aspect: \"穿刺\", upcastBonus: false })\n  const r2 = damage(second, p, { type: \"龙\", aspect: \"穿刺\", upcastBonus: false })\n  if (ring >= 2) {\n    if ((r1.damage > 0 || (!同一目标两次 && r2.damage > 0)) && !save(first, \"感知\").ok) status(first, \"畏缩\", 2)\n    if ((r2.damage > 0) && second.code !== first.code && !save(second, \"感知\").ok) status(second, \"畏缩\", 2)\n  }\n  if (ring >= 4 && 溅射 && targets.length > 2) {\n    for (let i = 2; i < targets.length; i++) {\n      const t = targets[i]\n      const rs = damage(t, p, { type: \"龙\", aspect: \"穿刺\", modifier: -2, upcastBonus: false })\n      if (ring >= 5 && rs.damage > 0 && !save(t, \"感知\").ok) status(t, \"畏缩\", 2)\n    }\n  }\n}\nhint(\"龙箭：施法距离 12m、两次射击（可同目标）；3 环起隐形下使用不立即解除隐形；6 环可分两次射击，每次后可无耗移动 2m 并尝试躲藏（成功隐形至下回合开始）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mi-jian-qian-chong-tao",
    "name": "秘剑 千重涛",
    "description": "1 环 100→175 恶物理挥砍（触及，近战武器普通攻击）：2 环可选水属性；3 环可于命中目标周围 1.5m 放置一片 3 环撒菱（最多 3 片，5 环不碎剑，6 环 5 环撒菱/最多 5 片，回收每片下次攻击 +0.5 等）；4 环可用攻击动作；5 环攻击处于撒菱上的目标具有优势；回收撒菱可用附赠动作。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "水属性",
        "label": "2 环：改为水属性伤害（属性一致也变为水）",
        "type": "bool",
        "default": false
      },
      {
        "key": "生成撒菱",
        "label": "3 环：命中后于目标周围 1.5m 放置一片撒菱（不耗资源）",
        "type": "bool",
        "default": false
      },
      {
        "key": "撒菱优势",
        "label": "5 环：目标处于撒菱场地上（攻击具有优势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "回收数量",
        "label": "6 环：回收的撒菱片数（每片下次攻击 +0.5）",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nconst elem = ring >= 2 && 水属性 ? \"水\" : \"恶\"\nconst advN = ring >= 5 && 撒菱优势 ? 1 : 0\nconst rec = ring >= 6 ? Math.min(5, Math.max(0, Math.floor(Number(回收数量) || 0))) : 0\nconst mod = Math.round(rec * 0.5 * 10) / 10\nfor (const t of targets) {\n  const opts = { type: elem, aspect: \"挥砍\", modifier: mod, upcastBonus: false }\n  if (advN > 0) opts.adv = advN\n  if (ring >= 6 && rec >= 5) opts.ignoreMissPenalty = true\n  damage(t, p, opts)\n}\nif (ring >= 3 && 生成撒菱) {\n  const centerPt = targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"秘剑撒菱\", radius: 0.5, center: centerPt, rounds: 100, maxPerOwner: ring >= 6 ? 5 : 3 })\n  hint(\"秘剑 千重涛：在目标位置周围 1.5m 放置一片撒菱（\" + (ring >= 6 ? \"5 环撒菱，最多 5 片\" : \"3 环撒菱，最多 3 片\") + \"）；\" + (ring >= 5 ? \"5 环不碎剑。\" : \"秘传剑部分破碎，后续使用其攻击获得劣势。\"))\n}\nif (ring >= 4) hint(\"秘剑 千重涛：4 环起可使用 1 个攻击动作施放。\")\nif (ring >= 6 && rec > 0) hint(\"秘剑 千重涛（6 环）：回收 \" + rec + \" 片撒菱 → 下次攻击伤害修正 +\" + mod + (rec >= 5 ? \"、优势且命中减值无效。\" : \"。\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ming-lei-feng-bao",
    "name": "鸣雷风暴",
    "description": "3 环（电，自身，1 动作，专注至多 1 分钟，每短休 1 次）：60m 内下雨 5 层、起风 8 层（6 环下雨 10 层），覆盖 30m 电气场地 5 层（6 环 10 层）；失去专注消失；6 环专注期间每回合可 1 动作不耗 PP 使用一次 3 环打雷。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "电",
      "psType": "特殊",
      "costPP": 90,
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
        "code": "concentrate(caster)\nenv.set(\"下雨\", ring >= 6 ? 10 : 5)\nenv.set(\"起风\", 8)\nconst centerPt = { x: caster.x, y: caster.y }\nzone.create({ name: \"电气场地\", radius: 30, center: centerPt, rounds: 10, maxPerOwner: 1 })\nhint(\"鸣雷风暴：60m 内下雨 \" + (ring >= 6 ? 10 : 5) + \" 层、起风 8 层，覆盖 30m 电气场地 \" + (ring >= 6 ? 10 : 5) + \" 层；失去专注时天气与场地消失。\")\nif (ring >= 6) hint(\"6 环：专注期间每回合一次可用 1 动作不耗 PP 使用一次 3 环打雷（不受使用次数限制）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) hint(\"鸣雷风暴专注结束：下雨、起风与电气场地消失（请手动移除）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mo-fa-fen",
    "name": "魔法粉",
    "description": "2 环（超能力，6m 受威胁，1 动作）：目标魅力豁免（可主动失败）失败陷入「魔法粉」1 分钟（视为诅咒，可被移除诅咒/高等复原术解除）；状态下计算属性相克时额外获得一次超能力属性修正。",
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
      "mode": "manual"
    },
    "statuses": [
      {
        "name": "魔法粉",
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
        "code": "for (const t of targets) {\n  if (save(t, \"魅力\").ok) {\n    hint(\"魔法粉：\" + t.name + \" 通过魅力豁免，未受影响。\")\n    continue\n  }\n  status(t, \"魔法粉\", 10)\n  hint(\"魔法粉：\" + t.name + \" 获得「魔法粉」状态 1 分钟（视为诅咒，可被移除诅咒/高等复原术解除）；计算属性相克时额外追加一次超能力属性修正（请手动核对）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.mu-zhi-tu-ci",
    "name": "木枝突刺",
    "description": "1 环 65 草物理穿刺（触及，1 攻击动作，视为近战武器攻击）；命中后附加 1 层流血。",
    "meta": {
      "ring": 1,
      "power": 65,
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
        "code": "for (const t of targets) {\n  const r = damage(t, 65, { type: \"草\", aspect: \"穿刺\", upcastBonus: false })\n  if (r.hit) status(t, \"流血\", 1)\n}\nhint(\"木枝突刺：1 攻击动作，视为近战武器攻击。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.nu-huo-zhong-shao",
    "name": "怒火中烧",
    "description": "1 环 70→140 恶特殊（2 环可选火属性，属性一致随变为火）：3 环起按自身灼伤层数（严重灼伤记 20）每层伤害修正 +0.1（6 环 +0.2，上限 +1/+2），并可耗 1 附赠动作自选获得 1–3（5 环 1–6）层灼伤；感知豁免失败 3 层恍惚（6 环额外加自身灼伤层数一半，最多 10）；4 环自身有灼伤时目标额外体质豁免失败获得等量灼伤（最多 10）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "恶",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "火属性",
        "label": "2 环起：改为火属性伤害（属性一致加成也变为火）",
        "type": "bool",
        "default": false
      },
      {
        "key": "附加灼伤",
        "label": "3 环起：攻击前消耗 1 附赠动作，使自身获得指定层数灼伤（3 环 1–3，5 环 1–6；0=不发动）",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nif (ring >= 3 && Number(附加灼伤) > 0) {\n  const n = Math.min(ring >= 5 ? 6 : 3, Math.max(1, Math.floor(Number(附加灼伤))))\n  resource(caster, \"bonusAction\", -1)\n  status(caster, \"灼伤\", n)\n  hint(\"怒火中烧：消耗 1 个附赠动作（不消耗 PP），自身获得 \" + n + \" 层灼伤。\")\n}\nconst burn = caster.status(\"灼伤\") + caster.status(\"严重灼伤\") * 20\nconst rate = ring >= 6 ? 0.2 : 0.1\nconst cap = ring >= 6 ? 2 : 1\nconst mod = ring >= 3 ? Math.min(cap, Math.round(burn * rate * 10) / 10) : 0\nconst elem = ring >= 2 && 火属性 ? \"火\" : \"恶\"\nif (mod > 0) hint(\"怒火中烧：自身灼伤 \" + burn + \" 层（严重灼伤按 20 层计）→ 伤害修正 +\" + mod + \"（上限 +\" + cap + \"）。\")\nfor (const t of targets) {\n  const sv = save(t, \"感知\")\n  damage(t, p, { type: elem, noAttackRoll: true, modifier: mod, upcastBonus: false })\n  if (!sv.ok) {\n    const extra = ring >= 6 ? Math.min(10, Math.floor(burn / 2)) : 0\n    status(t, \"恍惚\", 3 + extra)\n    if (extra > 0) hint(t.name + \"：恍惚层数额外 +\" + extra + \"（来自自身灼伤 \" + burn + \" 层的一半，最多 10）。\")\n  }\n  if (ring >= 4 && burn > 0) {\n    if (!save(t, \"体质\").ok) status(t, \"灼伤\", Math.min(10, burn))\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pa-ji",
    "name": "爬击",
    "description": "2 环 110→175 虫物理钝击（触及，近战武器/徒手普通攻击）：智力豁免失败特攻 -20；3 环躲藏/隐形时攻击 +1 优势，5 环此时目标所有豁免劣势；4 环敏捷豁免失败 3 层信息素；6 环可先隐匿对抗进入隐形，暴击攻击掷骰 +5。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "虫",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "躲藏",
        "label": "3 环：处于躲藏或隐形状态发动（+1 优势；5 环目标所有豁免劣势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "隐匿成功",
        "label": "6 环：施放前隐匿对抗成功进入隐形（攻击 +1 优势）",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nconst hidden = Boolean(躲藏)\nfor (const t of targets) {\n  const opts = { type: \"虫\", aspect: \"钝击\", upcastBonus: false }\n  let advN = 0\n  if (ring >= 3 && hidden) advN += 1\n  if (ring >= 6 && 隐匿成功) advN += 1\n  if (advN > 0) opts.adv = advN\n  if (ring >= 6) opts.critRollBonus = 5\n  const disSaves = ring >= 5 && hidden\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (!save(t, \"智力\", { dis: disSaves ? 1 : 0 }).ok) levelMod(t, \"特攻\", -20)\n  if (ring >= 4) {\n    if (!save(t, \"敏捷\", { dis: disSaves ? 1 : 0 }).ok) status(t, \"信息素\", 3)\n  }\n}\nif (ring >= 6) hint(\"爬击（6 环）：施放前可对所有看得见你的敌方进行隐匿对抗（对抗察觉），成功则隐形至本招式攻击后或你下回合开始。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ping-guo-suan",
    "name": "苹果酸",
    "description": "1 环 70→140 酸特殊（12m 受威胁）：魅力豁免失败特防 -20；2 环起体质豁免失败获得 2/3+3/4+4/5+5 层溶解/腐蚀；3 环可用攻击动作；6 环可选 3m 范围（伤害修正 -2）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "酸",
      "psType": "特殊",
      "costPP": 30,
      "actionCostByRing": {
        "3": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "六环范围",
        "label": "6 环：对目标点周围 3m 所有目标生效（伤害修正 -2）",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst aoe = ring >= 6 && 六环范围\nconst mod = aoe ? -2 : 0\nfor (const t of targets) {\n  const r = damage(t, p, { type: \"酸\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  if (!save(t, \"魅力\").ok) levelMod(t, \"特防\", -20)\n  if (ring >= 2) {\n    if (!save(t, \"体质\").ok) {\n      if (ring >= 6) { status(t, \"溶解\", 5); status(t, \"腐蚀\", 5) }\n      else if (ring >= 5) { status(t, \"溶解\", 4); status(t, \"腐蚀\", 4) }\n      else if (ring >= 4) { status(t, \"溶解\", 3); status(t, \"腐蚀\", 3) }\n      else status(t, \"溶解\", 2)\n    }\n  }\n}\nif (ring >= 3) hint(\"苹果酸：3 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ping-zhang-meng-gong",
    "name": "屏障猛攻",
    "description": "1 环 100→175 超能力物理钝击（触及）：1 附赠动作专注至多 10 回合（盾牌回避 +2，3 环 +3、5 环 +4；无盾时生成不可缴械精神盾），专注期间可用 1 动作再付 PP 盾击；2 环可获物防 +20（每短休 1 次）；4/6 环按护盾量（每 5% 最大 HP 的护盾 +0.1/+0.2，至多 +2）增伤；6 环增伤 ≥+1 时目标体质豁免失败昏迷 1 回合。",
    "meta": {
      "ring": 1,
      "power": 100,
      "elemType": "超能力",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "开启专注",
        "label": "以 1 附赠动作开启专注（不进行盾击）",
        "type": "bool",
        "default": false
      },
      {
        "key": "物防强化",
        "label": "2 环：每短休一次，获得物防 +20",
        "type": "bool",
        "default": false
      },
      {
        "key": "护盾百分比",
        "label": "4/6 环：当前护盾量相当于最大 HP 的百分比（每 5% 增伤 +0.1/+0.2，至多 +2）",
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
        "code": "const p = [0, 100, 110, 135, 150, 165, 175][ring] || 100\nif (开启专注) {\n  concentrate(caster)\n  if (ring >= 2 && 物防强化) levelMod(caster, \"物防\", 20)\n  hint(\"屏障猛攻：专注至多 10 回合，将力量注入盾牌（已开启专注\" + (ring >= 2 && 物防强化 ? \"，物防 +20\" : \"\") + \"）。专注期间可用 1 动作并再次消耗 PP 对触及内目标盾击（\" + p + \" 威力超能力物理钝击）。无盾且副手空位时生成精神盾（回避 +\" + (ring >= 5 ? 4 : ring >= 3 ? 3 : 2) + \"，专注结束时消失、不可缴械）；3 环起原持盾额外回避 +\" + (ring >= 5 ? 2 : 1) + \"。\")\n} else {\n  const step = ring >= 6 ? 0.2 : 0.1\n  const pct = Math.max(0, Number(护盾百分比) || 0)\n  const bonus = Math.min(2, Math.floor(pct / 5) * step)\n  for (const t of targets) {\n    if (t.code === caster.code || isAlly(caster, t)) continue\n    damage(t, p, { type: \"超能力\", aspect: \"钝击\", modifier: bonus, upcastBonus: false })\n    if (ring >= 6 && bonus >= 1 && !t.hasStatus(\"昏迷\") && !save(t, \"体质\").ok) status(t, \"昏迷\", 1)\n  }\n  hint(\"屏障猛攻（盾击）：造成 \" + p + \" 威力超能力物理钝击，伤害修正 +\" + bonus + \"（每有相当于最大 HP 5% 的护盾 +\" + step + \"，至多 +2）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.po-yin",
    "name": "破音",
    "description": "3 环（每回合 1 动作维持）专注至多 1 分钟：自身周围 3m（5 环每专注回合 +1m 至多 6m）所有目标感知豁免（耳聋自动成功）失败受伤并 3 层共振（力场）/3 层麻痹（电），成功 -2；区域开始/进入也生效；每专注回合 +3 层（4 环）、伤害修正 +1（6 环至多 +2）；5 环友方自动成功；6 环专注豁免优势。",
    "meta": {
      "ring": 3,
      "power": 115,
      "elemType": "力场",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "电属性",
        "label": "选择电属性伤害与麻痹（否则为力场与共振）",
        "type": "bool",
        "default": false
      },
      {
        "key": "专注回合数",
        "label": "已保持专注的回合数（4 环每回合 +3 层；5 环半径 +1m；6 环修正 +1）",
        "type": "number",
        "default": 0
      },
      {
        "key": "友方自动成功",
        "label": "5 环：友方目标自动通过豁免",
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
        "code": "const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\nconst rounds = Math.max(0, Math.floor(Number(专注回合数) || 0))\nconst elem = 电属性 ? \"电\" : \"力场\"\nconst mod = ring >= 6 ? Math.min(2, rounds) : 0\nconst layers = 3 + (ring >= 4 ? rounds * 3 : 0)\nconst rad = 3 + (ring >= 5 ? Math.min(3, rounds) : 0)\nconcentrate(caster)\nconst centerPt = { x: Number(caster.x) || 0, y: Number(caster.y) || 0 }\nzone.create({ name: \"破音\", radius: rad, center: centerPt, rounds: 10, maxPerOwner: 1 })\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  if (ring >= 5 && 友方自动成功 && isAlly(caster, t)) continue\n  if (t.hasStatus(\"耳聋\")) continue\n  const sv = save(t, \"感知\")\n  damage(t, p, { type: elem, noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (!sv.ok) status(t, 电属性 ? \"麻痹\" : \"共振\", layers)\n}\nhint(\"破音：半径 \" + rad + \"m（每专注回合 1 动作维持）；耳聋目标自动豁免成功；6 环专注豁免优势；范围内目标可用 1 反应移动至多 1 倍移动力（请手动处理）。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (target.code !== caster.code && zone.inZone(target, \"破音\") && !target.hasStatus(\"耳聋\")) {\n  if (ring >= 5 && 友方自动成功 && isAlly(caster, target)) {\n  } else {\n    const p = [0, 0, 0, 115, 125, 140, 150][ring] || 115\n    const rounds = Math.max(0, Math.floor(Number(专注回合数) || 0))\n    const mod = ring >= 6 ? Math.min(2, rounds) : 0\n    const layers = 3 + (ring >= 4 ? rounds * 3 : 0)\n    const sv = save(target, \"感知\")\n    damage(target, p, { type: 电属性 ? \"电\" : \"力场\", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })\n    if (!sv.ok) status(target, 电属性 ? \"麻痹\" : \"共振\", layers)\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  zone.remove(\"破音\", { caster: caster.code })\n  hint(\"破音专注结束：响声停止。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.pu-ji",
    "name": "扑击",
    "description": "2 环 110→175 格斗物理钝击（触及，使用物防计算攻击）：敏捷豁免失败倒地；3 环对体型更小目标优势；4 环自身体重更大时额外 +1 优势；5 环可选伤害修正 +1，但攻击后自身倒地并立刻结束回合；6 环可耗附赠动作+移动力飞跃 4m 扑击（必选 5 环追加效果，高度差追加坠落伤害），攻击倒地目标暴击阈值 -2。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "格斗",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "体型更小",
        "label": "3 环：目标体型小于自身（攻击获得优势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "体重更大",
        "label": "4 环：自身体重大于目标（额外 +1 优势）",
        "type": "bool",
        "default": false
      },
      {
        "key": "追加效果",
        "label": "5 环：伤害修正 +1，攻击后自身倒地并立刻结束回合",
        "type": "bool",
        "default": false
      },
      {
        "key": "飞跃扑击",
        "label": "6 环：耗 1 附赠动作+等量移动力飞跃 4m 扑击（必须触发 5 环追加效果）",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nconst mustExtra = (ring >= 5 && 追加效果) || (ring >= 6 && 飞跃扑击)\nfor (const t of targets) {\n  const opts = { type: \"格斗\", aspect: \"钝击\", attack: \"物防\", upcastBonus: false }\n  let advN = 0\n  if (ring >= 3 && 体型更小) advN += 1\n  if (ring >= 4 && 体重更大) advN += 1\n  if (advN > 0) opts.adv = advN\n  if (mustExtra) opts.modifier = 1\n  if (ring >= 6 && t.hasStatus(\"倒地\")) opts.critThreshold = 18\n  const r = damage(t, p, opts)\n  if (r.hit && !save(t, \"敏捷\").ok) status(t, \"倒地\", 1)\n}\nif (mustExtra) {\n  status(caster, \"倒地\", 1)\n  hint(\"扑击：本次伤害修正 +1；攻击后自身倒地并立刻结束自身回合。\")\n}\nif (ring >= 6 && 飞跃扑击) hint(\"扑击（6 环飞跃）：消耗 1 附赠动作与等量移动力，扑向 4m 内目标；与目标存在高度差时追加坠落效果（请手动结算）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qi-chang-lun",
    "name": "气场轮",
    "description": "1 环 70→140 物理钝击（3m 冲刺至触及，不耗移动力/不招致借机）：满腹形态为电、空腹形态为恶；使用后移动力 +2m（6 环 3 回合可叠加至 +6m）；2 环敏捷豁免失败物防 -20；3 环另 2 层麻痹（6 环 3 层麻痹 +3 层恍惚）；5 环可额外消耗至多 3m 移动力扩大突进范围。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "电",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "形态",
        "label": "莫鲁贝可形态：满腹（电属性）或 空腹（恶属性）",
        "type": "string",
        "default": "满腹"
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "气场轮·加速",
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
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst elem = String(形态 || \"满腹\") === \"空腹\" ? \"恶\" : \"电\"\nfor (const t of targets) {\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: elem, aspect: \"钝击\", noAttackRoll: true, upcastBonus: false })\n  if (ring >= 2 && !sv.ok) {\n    levelMod(t, \"物防\", -20)\n    if (ring >= 3) status(t, \"麻痹\", ring >= 6 ? 3 : 2)\n    if (ring >= 6) status(t, \"恍惚\", 3)\n  }\n}\nstatus(caster, \"气场轮·加速\", ring >= 6 ? 3 : 2)\nhint(\"气场轮：不耗移动力直线冲向目标至触及（不招致借机攻击）；当前形态「\" + (String(形态 || \"满腹\")) + \"」→ \" + elem + \"属性物理钝击；获得移动力 +2m（\" + (ring >= 6 ? \"3 回合，可叠加至 +6m\" : \"2 回合\") + \"）；受变圆增益。\")\nif (ring >= 5) hint(\"气场轮（5 环）：可额外消耗至多 3m 移动力，扩大突进范围。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qi-chang-zhi-yi",
    "name": "气场之翼",
    "description": "1 环 65→130 超能力特殊挥砍（触及，攻击优势）：暴击获得移动力 +4m（4 环 +6m 且不招致借机 3 回合）；2 环可选飞行属性；3 环感知豁免失败 3 层畏缩（6 环 5 层），攻击畏缩目标 +0.5；5 环可用攻击动作；6 环可选额外 +1 优势（敌人也获得优势）。",
    "meta": {
      "ring": 1,
      "power": 65,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "飞行属性",
        "label": "2 环：改为飞行属性伤害（属性一致也变为飞行）",
        "type": "bool",
        "default": false
      },
      {
        "key": "鲁莽优势",
        "label": "6 环：额外 +1 优势，但直到下回合敌人对你的攻击也有优势",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "气场之翼·加速4",
        "accumulate": false,
        "stack": 2,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 4
      },
      {
        "name": "气场之翼·加速6",
        "accumulate": false,
        "stack": 3,
        "lossOnTurn": 1,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": 0,
        "movMdf": 6,
        "noOpportunity": true
      }
    ],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 65, 85, 100, 110, 120, 130][ring] || 65\nconst elem = ring >= 2 && 飞行属性 ? \"飞行\" : \"超能力\"\nconst advN = 1 + (ring >= 6 && 鲁莽优势 ? 1 : 0)\nlet gotCrit = false\nfor (const t of targets) {\n  const opts = { type: elem, aspect: \"挥砍\", adv: advN, upcastBonus: false }\n  if (ring >= 3 && t.hasStatus(\"畏缩\")) opts.modifier = 0.5\n  const r = damage(t, p, opts)\n  if (r.crit) gotCrit = true\n  if (r.hit && ring >= 3) {\n    if (!save(t, \"感知\").ok) status(t, \"畏缩\", ring >= 6 ? 5 : 3)\n  }\n}\nif (gotCrit) {\n  if (ring >= 4) status(caster, \"气场之翼·加速6\", 3)\n  else status(caster, \"气场之翼·加速4\", 2)\n  hint(\"气场之翼：暴击 → 获得移动力 +\" + (ring >= 4 ? \"6m（不招致借机攻击，3 回合）\" : \"4m（2 回合）\") + \"。\")\n}\nif (ring >= 5) hint(\"气场之翼：5 环起可使用 1 个攻击动作施放。\")\nif (ring >= 6 && 鲁莽优势) hint(\"气场之翼（6 环）：本次额外 +1 优势；直到你的下回合开始，敌人对你的攻击也具有优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qing-cao-hua-ti",
    "name": "青草滑梯",
    "description": "1 环 70→140（草物理钝击，4m，2 环 6m，1 动作 + 等量移动力）：撞至目标身旁（不招致借机），不受受威胁影响；≥5 层青草场地滑行移动力消耗 0.5 倍；3 环起可附赠携带一名友方/物体同突；6 环携带物总重 >20kg 则攻击优势，体质失败昏迷 1 回合。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "草",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "5": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "携带目标",
        "label": "3 环起：额外附赠动作（消耗翻倍，射程 4/6 环起不减半）携带一名体型不大于你的自愿友方或物体",
        "type": "bool",
        "default": false
      },
      {
        "key": "总重超20kg",
        "label": "6 环：携带目标后自身 + 携带总重量 > 20kg（攻击优势，体质失败昏迷 1 回合）",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst heavy = ring >= 6 && 总重超20kg\nif (ring >= 3 && 携带目标) {\n  resource(caster, \"bonusAction\", -1)\n  hint(\"青草滑梯：\" + (ring >= 4 ? \"携带目标同突（4 环起射程不再减半）\" : \"携带目标同突（移动力消耗翻倍、射程减半）\") + \"。\")\n}\nfor (const t of targets) {\n  const opts = { type: \"草\", aspect: \"钝击\", ignoreMissPenalty: true, upcastBonus: false }\n  if (heavy) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (heavy && r.hit && !t.hasStatus(\"昏迷\") && !save(t, \"体质\").ok) status(t, \"昏迷\", 1)\n}\nhint(\"青草滑梯：消耗等量移动力位移至目标身旁（不招致借机）；不受受威胁影响；在 ≥5 层青草场地上滑行时移动力消耗 0.5 倍\" + (ring >= 5 ? \"；5 环起可用攻击动作施放\" : \"\") + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.qun-mo-luan-wu",
    "name": "群魔乱舞",
    "description": "1 环 50→110 幽灵特殊（12m 受威胁）：体质豁免失败受伤并 3 层灼伤（4 环 5 层）；目标高等复原范围内负面累积状态每 5 层（严重状态按 20 层）修正 +0.5（3 环上限 +1.5，6 环 +3；1 环 ≥5 层 +0.5）；2 环失败 +2 恍惚；5 环 ≥10 层时体质与感知豁免劣势。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "幽灵",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "负面累积层数",
        "label": "目标身上高等复原术范围内的负面累积状态总层数（严重状态按 20 计）",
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
        "code": "const p = [0, 50, 70, 85, 95, 100, 110][ring] || 50\nconst layers = Math.max(0, Math.floor(Number(负面累积层数) || 0))\nlet mod = 0\nif (ring >= 3) mod = Math.min(ring >= 6 ? 3 : 1.5, Math.floor(layers / 5) * 0.5)\nelse if (layers >= 5) mod = 0.5\nfor (const t of targets) {\n  const dis = ring >= 5 && layers >= 10 ? 1 : 0\n  const sv = save(t, \"体质\", { dis: dis })\n  damage(t, p, { type: \"幽灵\", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (!sv.ok) {\n    status(t, \"灼伤\", ring >= 4 ? 5 : 3)\n    if (ring >= 2) status(t, \"恍惚\", 2)\n  }\n}\nif (mod > 0) hint(\"群魔乱舞：目标负面累积状态 \" + layers + \" 层 → 伤害修正 +\" + mod + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.re-sha-da-di",
    "name": "热沙大地",
    "description": "1 环 70→140 地面特殊钝击（12m 受威胁）：体质豁免失败 2 层灼伤；2 环另 +2 层炎热；3 环可选火属性；4/6 环改为 3/5 层灼伤 + 3/5 层炎热（或干燥，参数）；5 环若沙尘暴 ≥5 层，路径（1m 宽）其他目标受相同效果（修正 -6）；6 环可用攻击动作。",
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
        "key": "火属性",
        "label": "3 环：改为火属性伤害",
        "type": "bool",
        "default": false
      },
      {
        "key": "选择干燥",
        "label": "4/6 环：体质豁免失败改为附加干燥而非炎热",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nconst elem = ring >= 3 && 火属性 ? \"火\" : \"地面\"\nconst sand = (Number(env.get(\"沙尘暴\")) || 0) >= 5\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const path = i > 0 && ring >= 5 && sand\n  if (i > 0 && !path) continue\n  const mod = path ? -6 : 0\n  const r = damage(t, p, { type: elem, aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (!r.hit) continue\n  const sv = save(t, \"体质\")\n  if (!sv.ok) {\n    if (ring >= 4) {\n      const n = ring >= 6 ? 5 : 3\n      status(t, \"灼伤\", n)\n      if (选择干燥) status(t, \"干燥\", n)\n      else status(t, \"炎热\", n)\n    } else {\n      status(t, \"灼伤\", 2)\n      if (ring >= 2) status(t, \"炎热\", 2)\n    }\n  }\n}\nif (ring >= 5) hint(\"热沙大地（5 环）：当前沙尘暴 \" + (Number(env.get(\"沙尘暴\")) || 0) + \" 层；≥5 层时列表其余目标视为路径目标（修正 -6）。\")\nif (ring >= 6) hint(\"热沙大地：6 环起可使用 1 个攻击动作施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.re-sha-feng-bao",
    "name": "热沙风暴",
    "description": "3 环（每短休 1 次）专注至多 1 分钟：自身 60m 内追加 5 层沙尘暴（6 环 10 层）、8 层起风、5 层气温上升；范围内开始回合的非地面/火属性生物体质豁免失败 2 层灼伤；失去专注消失；专注期间每回合 1 次可用 1 动作不耗 PP 对范围内目标施放 5 环热沙大地。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "地面",
      "costPP": 90,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [],
    "vars": [
      {
        "key": "热沙风暴中",
        "label": "热沙风暴生效中",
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
        "code": "concentrate(caster)\nvars.热沙风暴中 = 1\nconst sand = ring >= 6 ? 10 : 5\nenv.set(\"沙尘暴\", sand)\nenv.set(\"起风\", 8)\nenv.set(\"气温上升\", 5)\nremind(\"热沙风暴\", \"专注至多 1 分钟：60m 内沙尘暴 \" + sand + \" 层、起风 8 层、气温上升 5 层；范围内开始回合的非地面/火属性生物体质豁免失败 2 层灼伤；每回合可用 1 动作不耗 PP 施放 5 环热沙大地。\", { turns: 10, unit: \"round\" })\nhint(\"热沙风暴：已记录天气（沙尘暴 \" + sand + \"、起风 8、气温上升 5）；专注结束消失。\")"
      },
      {
        "on": "onAnyTurnStart",
        "code": "if (Number(vars.热沙风暴中) === 1 && target.code !== caster.code) {\n  if (!target.hasType(\"地面\") && !target.hasType(\"火\")) {\n    if (!save(target, \"体质\").ok) status(target, \"灼伤\", 2)\n  }\n}"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  vars.热沙风暴中 = 0\n  env.set(\"沙尘暴\", 0)\n  env.set(\"起风\", 0)\n  env.set(\"气温上升\", 0)\n  hint(\"热沙风暴专注结束：沙尘暴、起风与气温上升消失。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sai-yao",
    "name": "鳃咬",
    "description": "2 环 110→175（水物理穿刺，触及，1 动作）：先攻先于目标伤害修正 +0.5；3 环起敏捷豁免失败 2 层潮湿；4 环失败再物防 -20；5 环可消耗移动力每 1m +0.1（至多 +2）；6 环若目标自上回合未被你影响则攻击优势且 +1。",
    "meta": {
      "ring": 2,
      "power": 110,
      "elemType": "水",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "先攻在先",
        "label": "你的先攻排序先于目标（伤害修正 +0.5）",
        "type": "bool",
        "default": false
      },
      {
        "key": "消耗移动力",
        "label": "5 环：额外消耗的移动力米数（每 1m 伤害修正 +0.1，至多 +2）",
        "type": "number",
        "default": 0
      },
      {
        "key": "上回合未被你影响",
        "label": "6 环：目标自上回合开始未被你的任何招式攻击或影响（攻击优势且 +1）",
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
        "code": "const p = [0, 0, 110, 135, 150, 165, 175][ring] || 110\nlet mod = 先攻在先 ? 0.5 : 0\nif (ring >= 5) mod += Math.min(2, 0.1 * Math.max(0, Number(消耗移动力) || 0))\nif (ring >= 6 && 上回合未被你影响) mod += 1\nfor (const t of targets) {\n  const opts = { type: \"水\", aspect: \"穿刺\", modifier: mod, upcastBonus: false }\n  if (ring >= 6 && 上回合未被你影响) opts.adv = 1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 3 && !save(t, \"敏捷\").ok) {\n    status(t, \"潮湿\", 2)\n    if (ring >= 4) levelMod(t, \"物防\", -20)\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.san-lian-jian",
    "name": "三连箭",
    "description": "1 环（1 动作）：对触及内目标腿技 35→65 格斗物理钝击（智力豁免失败 +3 层看破，6 环暴击自动失败且 5 层），随后射出 3 箭各 10→25 格斗物理穿刺（远程普通攻击，不受受威胁影响），全部攻击具有优势；2 环 ≥1 箭命中则目标敏捷豁免失败物防 -20；5 环全射主目标额外 +1 优势；6 环每箭命中 +1 层流血（暴击 3 层，上限 10），目标每 3 层流血全部攻击暴击阈值 -1。",
    "meta": {
      "ring": 1,
      "power": 35,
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
        "code": "const kickP = [0, 35, 40, 45, 55, 60, 65][ring] || 35\nconst arrowP = [0, 10, 15, 20, 20, 20, 25][ring] || 10\nconst main = targets[0]\nif (!main) {\n  hint(\"三连箭：请至少选择一个目标。\")\n} else {\n  const extra = ring >= 4 ? targets.slice(1) : []\n  const bleedMain = ring >= 6 ? Number(main.status(\"流血\")) || 0 : 0\n  const cut = ring >= 6 ? Math.min(5, Math.floor(bleedMain / 3)) : 0\n  const kopts = { type: \"格斗\", aspect: \"钝击\", adv: 1, upcastBonus: false }\n  if (cut > 0) kopts.critThreshold = 20 - cut\n  const kr = damage(main, kickP, kopts)\n  if (kr.hit) {\n    const autoFail = ring >= 6 && kr.crit\n    if (autoFail || !save(main, \"智力\").ok) status(main, \"看破\", ring >= 6 && kr.crit ? 5 : 3)\n    const arrowList = extra.length > 0 ? extra : [main]\n    let hitMain = 0\n    for (let i = 0; i < 3; i++) {\n      const ti = i < arrowList.length ? i : i - arrowList.length\n      const t = arrowList[ti]\n      const far = distance(caster, t) > 1.5\n      const aopts = { type: \"格斗\", aspect: \"穿刺\", upcastBonus: false }\n      aopts.adv = ring >= 5 && extra.length === 0 ? 2 : 1\n      if (ring < 4 || !far) aopts.ignoreMissPenalty = true\n      if (cut > 0) aopts.critThreshold = 20 - cut\n      const ar = damage(t, arrowP, aopts)\n      if (ar.hit) {\n        if (t.code === main.code) hitMain++\n        if (ring >= 6) status(t, \"流血\", ar.crit ? 3 : 1)\n      }\n    }\n    if (ring >= 2 && hitMain > 0 && !save(main, \"敏捷\").ok) levelMod(main, \"物防\", -20)\n  }\n  if (extra.length > 0) hint(\"三连箭：列表第一个为腿技目标，其余目标分配 3 发箭矢（4 环起可射击 12m 内其他目标，超出触及仍受受威胁影响）；5 环分流后直到你的下下回合开始，你对这些箭矢命中过的其他目标的下一次本招式踢击具有额外 +1 优势。\")\n  if (ring >= 3) hint(\"3 环起：腿技命中后可立即消耗等量移动力位移至多 2m 再进行射击（不招致借机攻击）。\")\n  if (ring >= 6) hint(\"6 环：每箭命中 +1 层流血（暴击 3 层，上限 10）；腿技暴击则目标智力豁免自动失败且获得 5 层看破；目标每 3 层流血全部攻击暴击阈值 -1。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.san-xuan-ji",
    "name": "三旋击",
    "description": "2 环（触及）：连续 3 次冰物理钝击（20/40/50→115），任一击未命中或未造成伤害则中断；3 环起三击全命中则目标敏捷豁免失败物防 -20（5 环 -30）；4 环第 3 击命中 +3 层寒冷；6 环可攻击不同目标（每次可无移动力突进 2m 不招致借机），最后一击命中过的目标每次 +1 优势与 +0.5 修正。",
    "meta": {
      "ring": 2,
      "power": 50,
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
        "code": "const last = [0, 0, 50, 75, 90, 105, 115][ring] || 50\nconst multi = ring >= 6 && targets.length > 1\nconst main = targets[0]\nconst prev = []\nlet allHit = true\nfor (let i = 0; i < 3; i++) {\n  const t = multi ? targets[Math.min(i, targets.length - 1)] : main\n  const pw = i === 0 ? 20 : i === 1 ? 40 : last\n  let advN = 0\n  let mod = 0\n  if (i === 2 && ring >= 6) {\n    let cnt = 0\n    for (const c of prev) { if (c === t.code) cnt++ }\n    advN = cnt\n    mod = 0.5 * cnt\n  }\n  const opts = { type: \"冰\", aspect: \"钝击\", modifier: mod, upcastBonus: false }\n  if (advN > 0) opts.adv = advN\n  const r = damage(t, pw, opts)\n  if (!r.hit || r.damage <= 0) { allHit = false; break }\n  prev.push(t.code)\n  if (i === 2 && ring >= 4) status(t, \"寒冷\", 3)\n}\nif (allHit && ring >= 3) {\n  if (!save(main, \"敏捷\").ok) levelMod(main, \"物防\", ring >= 5 ? -30 : -20)\n}\nif (multi) hint(\"三旋击 6 环：3 次踢击可攻击不同目标（列表前 3 个），每次可无移动力突进至多 2m 且不招致借机攻击；最后一击每命中过一次该目标 +1 优势与 +0.5 修正。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shao-gu",
    "name": "蛸固",
    "description": "1 环变化（格斗，触及，1 攻击动作）：运动对抗尝试擒抱，成功使目标物防、特防 -20（3 环 -30，5 环 -40）；2 环起目标回合开始时仍被你擒抱则再次施加（不叠加）；6 环目标对本招式擒抱/脱逃检定与豁免劣势，你力量豁免优势并免疫击退。",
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
        "code": "const drop = ring >= 5 ? 40 : ring >= 3 ? 30 : 20\nfor (const t of targets) {\n  const mine = check(caster, \"运动\", ring >= 6 ? { adv: 1 } : {})\n  const theirs = check(t, \"运动\", ring >= 6 ? { dis: 1 } : {})\n  if (mine.total >= theirs.total) {\n    grapple(t, caster)\n    levelMod(t, \"物防\", -drop)\n    levelMod(t, \"特防\", -drop)\n    hint(t.name + \" 被擒抱：物防、特防 -\" + drop + \"（运动 \" + mine.total + \" vs \" + theirs.total + \"）。\")\n  } else {\n    hint(t.name + \" 抵抗了擒抱（你的运动 \" + mine.total + \" vs 对方 \" + theirs.total + \"）。\")\n  }\n}\nif (ring >= 2) hint(\"2 环起：目标回合开始时若仍被你擒抱，可再次施加物防/特防 -\" + drop + \"（不与已有能力变化等级下降叠加，请手动核对）。\")\nif (ring >= 4) hint(\"4 环：以本招式擒抱目标后，移动被擒抱者不再受移动力惩罚。\")\nif (ring >= 6) hint(\"6 环：目标对本招式擒抱及脱逃的各项检定与豁免具有劣势；你擒抱时力量豁免优势且免疫击退。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-mi-zhi-li",
    "name": "神秘之力",
    "description": "1 环 50→110 超能力特殊（12m 受威胁）：选择攻击（伤害，DC=12+环位 施法属性技术检定成功获得物攻/特攻 +10，6 环 +15）或治疗（治疗友方，检定成功给物防/特防 +10/+15）；2 环攻击魅力失败移除一个正面状态 / 治疗驱散累积负面 5 层；3 环攻击附加按种族 5 层困惑/破防/恍惚（其他 2 层，6 环 8/3 层）；5 环攻击可令目标能力向基准变化 20 / 治疗驱散 10 层或持续转累积。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "超能力",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "模式",
        "label": "选择「攻击」或「治疗」",
        "type": "string",
        "default": "攻击"
      },
      {
        "key": "强化属性",
        "label": "检定成功时提升的能力：攻击选物攻/特攻，治疗选物防/特防",
        "type": "string",
        "default": "特攻"
      },
      {
        "key": "种族",
        "label": "攻击附加状态种族：由克希（困惑）/艾姆利多（破防）/亚克诺姆（恍惚）/其他",
        "type": "string",
        "default": "由克希"
      },
      {
        "key": "驱散变化",
        "label": "2/5 环治疗驱散的状态名称，或攻击时向基准变化的能力名称",
        "type": "string",
        "default": "灼伤"
      }
    ],
    "vars": [],
    "target": {
      "mode": "manual"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "const p = [0, 50, 70, 85, 95, 100, 110][ring] || 50\nconst healMode = String(模式 || \"攻击\") === \"治疗\"\nconst st = String(强化属性 || (healMode ? \"物防\" : \"特攻\"))\nconst up = ring >= 6 ? 15 : 10\nfor (const t of targets) {\n  if (!healMode) {\n    const r = damage(t, p, { type: \"超能力\", upcastBonus: false })\n    if (r.hit) {\n      const ok = check(caster, \"奥秘\", { dc: 12 + ring }).ok\n      if (ok) attrMod(caster, st, up)\n      if (ring >= 2) {\n        if (!save(t, \"魅力\").ok) {\n          if (ring >= 3) {\n            const race = String(种族 || \"由克希\")\n            const n = ring >= 6 ? (race === \"其他\" ? 3 : 8) : (race === \"其他\" ? 2 : 5)\n            if (race === \"艾姆利多\") status(t, \"破防\", n)\n            else if (race === \"亚克诺姆\") status(t, \"恍惚\", n)\n            else status(t, \"困惑\", n)\n          }\n          if (ring >= 5) {\n            const cur = levelOf(t, st)\n            const base = levelBaseOf(t, st)\n            if (cur !== base) levelMod(t, st, cur > base ? -Math.min(20, cur - base) : Math.min(20, base - cur))\n          }\n        }\n      }\n    }\n  } else {\n    heal(t, p, {})\n    if (check(caster, \"奥秘\", { dc: 12 + ring }).ok) attrMod(t, st, up)\n    if (ring >= 2) {\n      const targetSt = String(驱散变化 || \"灼伤\")\n      removeStatus(t, targetSt, ring >= 5 ? 10 : 5)\n    }\n  }\n}\nhint(\"神秘之力：\" + (healMode ? \"治疗友方\" : \"攻击敌方\") + \"；检定成功给予 \" + st + \" +\" + up + \"；具体移除正面状态/持续转累积请手动核对。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shen-qi-zheng-qi",
    "name": "神奇蒸汽",
    "description": "1 环 70→150 妖精特殊（前方 1m 宽 6m，2 环 1m×12m，6 环 3m×12m）：智力豁免失败受伤并 2 层困惑（5 环 5 层），成功 -2 且无困惑；对困惑目标 +0.5；3 环失败另特攻 -20；4 环可选范围扩散（修正 -2，6–9m 锥状）；6 环不伤友方、困惑转混乱智力豁免 DC=层数+15。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "范围扩散",
        "label": "4 环：造成伤害修正 -2，改为 6–9m 锥状范围（6 环 6–12m）",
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
        "code": "const p = [0, 70, 90, 115, 125, 140, 150][ring] || 70\nconst spread = ring >= 4 && 范围扩散\nfor (const t of targets) {\n  if (ring >= 6 && (t.code === caster.code || isAlly(caster, t))) continue\n  let mod = t.hasStatus(\"困惑\") ? 0.5 : 0\n  if (spread) mod -= 2\n  const sv = save(t, \"智力\")\n  damage(t, p, { type: \"妖精\", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })\n  if (!sv.ok) {\n    const lay = ring >= 5 ? 5 : 2\n    status(t, \"困惑\", lay)\n    if (ring >= 3) levelMod(t, \"特攻\", -20)\n    if (ring >= 6) {\n      if (!save(t, \"智力\", { dc: lay + 15 }).ok) {\n        removeStatus(t, \"困惑\", lay)\n        status(t, \"混乱\", 1)\n        hint(t.name + \"：困惑转化混乱失败 → 失去全部 \" + lay + \" 层困惑，改为混乱 1 回合。\")\n      }\n    }\n  }\n}\nhint(\"神奇蒸汽：\" + (spread ? \"扩散锥状范围\" : (ring >= 6 ? \"3m 宽 12m\" : ring >= 2 ? \"1m 宽 12m\" : \"1m 宽 6m\")) + \"（请选中范围内目标）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sheng-ming-shui-di",
    "name": "生命水滴",
    "description": "1 环 50→110 水治疗（3m 内友方含自己，5 环 4m/湿度上升 ≥5 层 6m）：治疗并驱散灼伤/严重灼伤/炎热/融化；2 环可选使任意数量目标获得 3 层潮湿（6 环 5 层，不愿者敏捷豁免）；3 环可以 6m 内一点为中心（6 环 12m）；4/6 环下回合（6 环下下回合）对仍在范围内者额外治疗（修正 -4/-2）。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "水",
      "costPP": 30
    },
    "params": [
      {
        "key": "给潮湿",
        "label": "2 环：给予范围内目标潮湿（3 层，6 环 5 层）",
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
        "code": "const p = [0, 50, 70, 80, 90, 100, 110][ring] || 50\nconst humid = (Number(env.get(\"湿度上升\")) || 0) >= 5\nconst group = targets.length > 0 ? targets : [caster]\nfor (const t of group) {\n  heal(t, p, {})\n  removeStatus(t, \"灼伤\")\n  removeStatus(t, \"严重灼伤\")\n  removeStatus(t, \"炎热\")\n  removeStatus(t, \"融化\")\n  if (ring >= 2 && 给潮湿) {\n    const ok = t.code === caster.code || !save(t, \"敏捷\").ok\n    if (ok) status(t, \"潮湿\", ring >= 6 ? 5 : 3)\n  }\n}\nconst rad = ring >= 5 && humid ? 6 : ring >= 5 ? 4 : 3\nhint(\"生命水滴：治疗 \" + p + \" 威力（半径 \" + rad + \"m，请选中范围内友方含自己）；驱散灼伤/严重灼伤/炎热/融化；3 环可指定 6m 内一点为中心，6 环 12m。\" + (ring >= 4 ? \"4 环起下回合开始时对仍在范围内目标再治疗一次（修正 \" + (ring >= 6 ? \"-2，6 环下下回合再结算一次\" : \"-4\") + \"，不耗 PP，请手动结算）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.sheng-li-zhi-wu",
    "name": "胜利之舞",
    "description": "2 环（每短休 1 次，4 环 2 次）1 动作 + 1m 移动力：物攻/物防 +35（6 环 +45），1 分钟内移动力 +2m（6 环 +4m）；3 环期间可附赠撤离；5 环可专注 10 回合（回避 +5、敏捷检定/豁免优势；倒地/束缚/擒抱解除）；6 环下一次攻击优势、专注期间攻击优势、可耗 4m 移动力免疫一次倒地/束缚。",
    "meta": {
      "ring": 2,
      "power": 0,
      "elemType": "格斗",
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
        "label": "5 环：对招式保持专注至多 10 回合（回避 +5，敏捷检定/豁免优势）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "胜利之舞·加速2",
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
        "name": "胜利之舞·加速4",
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
        "name": "胜利之舞·专注",
        "accumulate": false,
        "stack": 10,
        "lossOnTurn": 0,
        "lossOnHit": 0,
        "lossOnHeal": 0,
        "grandMdf": 0,
        "onAttackMdf": 0,
        "underAttackMdf": -5,
        "abilitySaveMdf": {
          "敏捷": 1
        },
        "abilityCheckMdf": {
          "敏捷": 1
        }
      }
    ],
    "target": {
      "mode": "self"
    },
    "handlers": [
      {
        "on": "cast",
        "code": "resource(caster, \"mov\", -1)\nconst up = ring >= 6 ? 45 : 35\nlevelMod(caster, \"物攻\", up)\nlevelMod(caster, \"物防\", up)\nstatus(caster, ring >= 6 ? \"胜利之舞·加速4\" : \"胜利之舞·加速2\", 10)\nif (ring >= 5 && 保持专注) {\n  concentrate(caster)\n  status(caster, \"胜利之舞·专注\", 10)\n}\nif (ring >= 6) nextAttackMod(caster, { adv: 1, uses: 1 })\nhint(\"胜利之舞：物攻/物防 +\" + up + \"，1 分钟内移动力 +\" + (ring >= 6 ? 4 : 2) + \"m；3 环期间可附赠撤离；6 环下一次攻击优势（至下下回合开始）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) {\n  removeStatus(caster, \"胜利之舞·专注\")\n  hint(\"胜利之舞专注结束：回避与敏捷优势移除。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shuang-yi",
    "name": "双翼",
    "description": "1 环（触及，1 动作）：2 次飞行物理钝击 50→85（每升一环 +5）；2 环起施放后可耗最多 3m 移动力移动（不招致借机）；3 环起施放前也可；4 环可攻击不同目标；5 环第一击后可令目标敏捷豁免，失败则第二击优势 +1 修正、成功则第二击劣势；6 环可用攻击动作，并可附赠动作敏捷检定使本招式移动力消耗 0.5 倍。",
    "meta": {
      "ring": 1,
      "power": 50,
      "elemType": "飞行",
      "psType": "物理",
      "costPP": 30,
      "actionCostByRing": {
        "6": ["action", "attackAction", "bonusAction"]
      }
    },
    "params": [
      {
        "key": "二击强化",
        "label": "5 环：第一击后的敏捷豁免结果「无」/「失败」（第二击优势 +1）/「成功」（第二击劣势）",
        "type": "string",
        "default": "无"
      },
      {
        "key": "附赠检定成功",
        "label": "6 环：使用 1 附赠动作进行敏捷检定（DC 12+环位）成功，本招式期间移动消耗 0.5 倍",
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
        "code": "const p = 50 + 5 * (ring - 1)\nconst t1 = targets[0]\nconst t2 = ring >= 4 && targets.length > 1 ? targets[1] : t1\nif (t1) damage(t1, p, { type: \"飞行\", aspect: \"钝击\", upcastBonus: false })\nif (t2) {\n  const opts2 = { type: \"飞行\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 5 && String(二击强化) === \"失败\") { opts2.adv = 1; opts2.modifier = 1 }\n  else if (ring >= 5 && String(二击强化) === \"成功\") opts2.dis = 1\n  damage(t2, p, opts2)\n}\nif (ring >= 2) hint(\"2 环起：施放后可消耗最多 3m 移动力移动且不招致借机攻击\" + (ring >= 3 ? \"；3 环起施放前也可如此移动\" : \"\") + \"。\" + (ring >= 4 ? \"4 环：可让两次攻击攻击不同目标（列表前两个），两次攻击之间也可消耗最多 3m 移动力移动。\" : \"\"))\nif (ring >= 5) hint(\"5 环：第一段命中后可令目标敏捷豁免——失败则第二段获得优势且伤害修正 +1；成功则第二段获得劣势（无论攻击谁）。\")\nif (ring >= 6) {\n  if (附赠检定成功) {\n    resource(caster, \"bonusAction\", -1)\n    hint(\"6 环：已用 1 附赠动作完成 DC \" + (12 + ring) + \" 敏捷检定成功 → 本招式期间所有移动消耗变为 0.5 倍（一般每次可移动 6m）。\")\n  }\n  hint(\"6 环：可用 1 个攻击动作施放本招式。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.shui-liu-lian-da",
    "name": "水流连打",
    "description": "1 环 20（3 环 25、4 环 30）水物理钝击 ×3 次近战徒手攻击，+2 优势：2 环起至少命中 1 次后体质豁免失败获得 2+暴击次数层潮湿（3 环 25 威力、4 环 3+2×暴击、6 环 4+2×暴击）；3 环按潮湿层数每层 +0.1（上限 +1）；5 环可附赠追加一次打击（暴击阈值 -目标潮湿层数）。",
    "meta": {
      "ring": 1,
      "power": 20,
      "elemType": "水",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "追加打击",
        "label": "5 环：体质豁免失败获得潮湿后，消耗 1 附赠动作追加一次打击",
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
        "code": "const p = ring >= 4 ? 30 : ring >= 3 ? 25 : 20\nfor (const t of targets) {\n  const preWet = t.status(\"潮湿\")\n  let mod = 0\n  if (ring >= 3) mod = Math.min(1, Math.round(preWet * 0.1 * 10) / 10)\n  let hits = 0\n  let crits = 0\n  for (let i = 0; i < 3; i++) {\n    const r = damage(t, p, { type: \"水\", aspect: \"钝击\", adv: 2, modifier: mod, upcastBonus: false })\n    if (r.hit) hits += 1\n    if (r.crit) crits += 1\n  }\n  if (ring >= 2 && hits > 0) {\n    if (!save(t, \"体质\").ok) {\n      const base = ring >= 6 ? 4 : ring >= 4 ? 3 : 2\n      const mult = ring >= 4 ? 2 : 1\n      const add = base + mult * crits\n      status(t, \"潮湿\", add)\n      if (ring >= 5 && 追加打击) {\n        resource(caster, \"bonusAction\", -1)\n        const wetNow = t.status(\"潮湿\")\n        const opts = { type: \"水\", aspect: \"钝击\", adv: 2, upcastBonus: false }\n        if (wetNow > 0) opts.critThreshold = 20 - Math.min(10, wetNow)\n        damage(t, p, opts)\n      }\n    }\n  }\n}\nhint(\"水流连打：3 次攻击均具 +2 优势。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tie-gun-lun",
    "name": "铁滚轮",
    "description": "3 环 90→120（钢物理钝击，3m，5 环 6m/场地 12m，1 动作）：直线滚动攻击沿途所有目标；可破坏脚下场地（对抗成功破坏普通场地或背景场地降 5 层，破坏则伤害修正 +1）；不受受威胁影响并受变圆增幅；4 环起可用攻击动作；6 环敏捷豁免失败倒地并获 3 层共振，可自选路径。",
    "meta": {
      "ring": 3,
      "power": 90,
      "elemType": "钢",
      "psType": "物理",
      "costPP": 90,
      "actionCostByRing": {
        "4": ["action", "attackAction"]
      }
    },
    "params": [
      {
        "key": "破坏场地加成",
        "label": "冲撞前成功破坏同名背景场地/普通场地（伤害修正 +1）",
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
        "code": "const p = [0, 0, 0, 90, 100, 110, 120][ring] || 90\nconst rng = ring >= 5 ? 6 : 3\nhint(\"铁滚轮：消耗等量移动力直线滚动至 \" + rng + \"m 内（场地可扩至 12m），路径上宽度等于你占地面积的目标均受伤害；可穿过生物不能穿过障碍物；不受受威胁影响，受变圆增幅。\")\nfor (const t of targets) {\n  const opts = { type: \"钢\", aspect: \"钝击\", ignoreMissPenalty: true, upcastBonus: false }\n  if (破坏场地加成) opts.modifier = 1\n  const r = damage(t, p, opts)\n  if (ring >= 6 && r.hit && !save(t, \"敏捷\").ok) {\n    status(t, \"倒地\", 1)\n    status(t, \"共振\", 3)\n  }\n}\nif (ring >= 4) hint(\"4 环：可用攻击动作施放。\")\nif (ring >= 6) hint(\"6 环：可自选滚动路径（一次滚动中每个目标只受一次伤害）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tie-ti-guang-xian",
    "name": "铁蹄光线",
    "description": "5 环 155→170（钢特殊钝击，自身前方 1m×12m 线，1 动作）：敏捷豁免失败受伤、成功 -2；自身受同威力无属性物理穿刺反伤（修正 -2）；所有受伤目标体质豁免失败震荡 1 回合；6 环可使目标全部豁免劣势（此时自身反伤修正变为 0）且体质豁免成功仍获 5 层共振。",
    "meta": {
      "ring": 5,
      "power": 155,
      "elemType": "钢",
      "psType": "特殊",
      "costPP": 150
    },
    "params": [
      {
        "key": "六环劣势",
        "label": "6 环：使目标对本招式的全部豁免具有劣势（自身反伤修正变为 0 而非 -2）",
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
        "code": "const p = ring >= 6 ? 170 : 155\nconst disAll = ring >= 6 && 六环劣势\nhint(\"铁蹄光线：自身前方 1m 宽 12m 长范围内的所有目标。\")\nfor (const t of targets) {\n  const svOpts = {}\n  if (disAll) svOpts.dis = 1\n  const sv = save(t, \"敏捷\", svOpts)\n  const r = damage(t, p, { type: \"钢\", aspect: \"钝击\", modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (r.damage > 0) {\n    const conOpts = {}\n    if (disAll) conOpts.dis = 1\n    if (!save(t, \"体质\", conOpts).ok) status(t, \"震荡\", 1)\n    else if (ring >= 6) status(t, \"共振\", 5)\n  }\n}\ndamage(caster, p, { type: \"无属性\", aspect: \"穿刺\", modifier: disAll ? 0 : -2, noAttackRoll: true, upcastBonus: false })\nhint(\"铁蹄光线：你也受到同威力无属性物理穿刺反伤（修正 \" + (disAll ? \"0\" : \"-2\") + \"）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.tu-fei-meng-pu",
    "name": "突飞猛扑",
    "description": "1 环 105→215 地面物理钝击：1 动作 + 1 附赠动作 + 3m 移动力飞扑 3m（4 环 4m、6 环 6m），撞到首个目标造成伤害并停在身前（不招致借机），之后自身物防/特防 -45（可叠加）；2 环力量失败倒地；3 环体重大于目标其豁免劣势；5 环额外体质失败昏迷 1 回合；6 环对倒地目标全豁免劣势且伤害修正 +1。",
    "meta": {
      "ring": 1,
      "power": 105,
      "elemType": "地面",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "体重更大",
        "label": "3 环：你的体重大于目标（目标力量豁免劣势）",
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
        "code": "const p = [0, 105, 135, 170, 190, 200, 215][ring] || 105\nresource(caster, \"bonusAction\", -1)\nfor (const t of targets) {\n  const opts = { type: \"地面\", aspect: \"钝击\", upcastBonus: false }\n  if (ring >= 6 && t.hasStatus(\"倒地\")) opts.modifier = 1\n  const r = damage(t, p, opts)\n  if (!r.hit) continue\n  if (ring >= 2) {\n    const dis = (ring >= 3 && 体重更大 ? 1 : 0) + (ring >= 6 && t.hasStatus(\"倒地\") ? 1 : 0)\n    if (!save(t, \"力量\", { dis: dis }).ok) status(t, \"倒地\", 1)\n  }\n  if (ring >= 5) {\n    if (!t.hasStatus(\"昏迷\")) {\n      if (!save(t, \"体质\").ok) status(t, \"昏迷\", 1)\n    }\n  }\n}\nlevelMod(caster, \"物防\", -45)\nlevelMod(caster, \"特防\", -45)\nhint(\"突飞猛扑：消耗 1 动作 + 1 附赠动作 + 3m 移动力，飞扑 \" + (ring >= 6 ? 6 : ring >= 4 ? 4 : 3) + \"m；自身物防/特防 -45（可叠加）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wan-you-yin-li",
    "name": "万有引力",
    "description": "1 环 70→140 草物理钝击（12m 受威胁）：敏捷豁免失败物防 -20；2 环体质豁免失败 +3 层困惑（5 环 5 层），对困惑目标伤害修正 +0.5；3 环可改自 6m 高处坠下苹果（≤100kg）并追加高空抛物效应；4 环可附赠专注至多 2 回合，下回合召唤半径 2m（6 环 3m）巨型苹果群攻。",
    "meta": {
      "ring": 1,
      "power": 70,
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nfor (const t of targets) {\n  const mod = t.hasStatus(\"困惑\") ? 0.5 : 0\n  damage(t, p, { type: \"草\", aspect: \"钝击\", modifier: mod, upcastBonus: false })\n  if (!save(t, \"敏捷\").ok) levelMod(t, \"物防\", -20)\n  if (ring >= 2 && !save(t, \"体质\").ok) status(t, \"困惑\", ring >= 5 ? 5 : 3)\n}\nhint(\"万有引力：该招式攻击受重力加速度系数影响；看不见目标但能看到其上空时也可施放。\" + (ring >= 3 ? \"3 环起可改让苹果自 6m 高处坠下（重量≤100kg，需场景有足够高度），额外触发高空抛物效应。\" : \"\") + (ring >= 4 ? \"4 环起可用 1 附赠动作开始专注本招式（不消耗 PP，至多 2 回合），保持到下回合可召唤半径 2m（6 环 3m）巨型苹果（≤200kg；6 环专注苹果 ≤400kg）对落点附近所有目标结算。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.wu-ji-guang-shu",
    "name": "无极光束",
    "description": "3 环 170→215 龙特殊（12m 指定点周围 3m，4 环 5m）：敏捷豁免失败受伤、成功 -2；使用后可选择生成 5 层（5 环 10 层）特殊龙之场地 10 回合；自身陷入 2 回合无法驱散失能；5 环失败目标额外感知豁免失败 5 层畏缩；6 环不再伤害友方，若不生成龙之场地可改为生成 10 层失序场地 10 回合。",
    "meta": {
      "ring": 3,
      "power": 170,
      "elemType": "龙",
      "psType": "特殊",
      "costPP": 90
    },
    "params": [
      {
        "key": "生成龙之场地",
        "label": "生成 5/10 层特殊龙之场地（持续 10 回合）",
        "type": "bool",
        "default": true
      },
      {
        "key": "生成失序场地",
        "label": "6 环：不生成龙之场地时改为生成 10 层失序场地（持续 10 回合）",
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
        "code": "const p = [0, 0, 0, 170, 190, 200, 215][ring] || 170\nfor (const t of targets) {\n  if (ring >= 6 && (t.code === caster.code || isAlly(caster, t))) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"龙\", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })\n  if (ring >= 5 && !sv.ok) {\n    if (!save(t, \"感知\").ok) status(t, \"畏缩\", 5)\n  }\n}\nif (ring >= 3 && 生成龙之场地) {\n  const layers = ring >= 5 ? 10 : 5\n  env.set(\"龙之场地\", layers)\n  remind(\"龙之场地（\" + layers + \" 层）\", \"由无极光束生成，持续 10 回合：敌方受龙属性伤害/效应强度提高；友方受妖精伤害/效应降低并免疫迷离/魅惑。\", { turns: 10, unit: \"round\" })\n} else if (ring >= 6 && 生成失序场地) {\n  env.set(\"失序场地\", 10)\n  remind(\"失序场地（10 层）\", \"由无极光束生成，持续 10 回合：敌方受力场伤害与任意属性效应强度提高。\", { turns: 10, unit: \"round\" })\n}\nstatus(caster, \"失能\", 2)\nhint(\"无极光束：伤害半径 \" + (ring >= 4 ? 5 : 3) + \"m；使用后自身陷入 2 回合失能（无法被驱散）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xie-fen",
    "name": "泄愤",
    "description": "2 环 100→175 恶物理（触及，近战武器攻击，性相随武器）：若自你上回合起能力被降低/被施负面状态/受重击，则伤害修正 +1（4 环 +1、5 环 +1.5、6 环 +2 且攻击优势、命中减值无效）；3 环感知豁免失败 3 层恍惚（有加成则豁免劣势）。",
    "meta": {
      "ring": 2,
      "power": 100,
      "elemType": "恶",
      "psType": "物理",
      "costPP": 60
    },
    "params": [
      {
        "key": "被削弱",
        "label": "自你上回合起被降低能力/附加负面状态/单次受击 ≥20% 最大 HP",
        "type": "bool",
        "default": false
      },
      {
        "key": "性相",
        "label": "武器/徒手性相（挥砍/穿刺/钝击）",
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
        "code": "const p = [0, 0, 100, 135, 150, 165, 175][ring] || 100\nconst boosted = Boolean(被削弱)\nconst mod = boosted ? (ring >= 6 ? 2 : ring >= 5 ? 1.5 : 1) : 0\nconst aspect = String(性相 || \"钝击\")\nfor (const t of targets) {\n  const opts = { type: \"恶\", aspect: aspect, modifier: mod, upcastBonus: false }\n  if (boosted && ring >= 6) { opts.adv = 1; opts.ignoreMissPenalty = true }\n  const r = damage(t, p, opts)\n  if (r.hit && ring >= 3) {\n    if (!save(t, \"感知\", { dis: boosted ? 1 : 0 }).ok) status(t, \"恍惚\", 3)\n  }\n}\nif (boosted) hint(\"泄愤：获得伤害修正 +\" + mod + \"。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xin-yue-qi-dao",
    "name": "新月祈祷",
    "description": "1 环 20（3 环 35，5/6 环沿用 40）超能力治疗：3m（2 环 6m、4 环 12m）内选一名目标治疗，并驱散次级复原术范围内累积状态共 2 层，重复 4 次（可选自己、可重复选目标）；3 环精神场地 ≥5 层时修正 +1；5 环改为高等复原术范围驱散共 3 层；6 环可额外选 1 目标（治疗修正 -2），每短休 2 次可赐「新月祈祷」状态（下次豁免优势、下次受击攻击掷骰劣势，不叠加），每长休 1 次可仪式施放。",
    "meta": {
      "ring": 1,
      "power": 20,
      "elemType": "超能力",
      "costPP": 30
    },
    "params": [
      {
        "key": "新月赐福",
        "label": "6 环：使受术者获得「新月祈祷」状态（下次豁免优势、下次受击攻击劣势，不叠加）",
        "type": "bool",
        "default": false
      }
    ],
    "vars": [],
    "statuses": [
      {
        "name": "新月祈祷",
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
          "敏捷": 1,
          "体质": 1,
          "智力": 1,
          "感知": 1,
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
        "code": "const p = [0, 20, 25, 35, 40, 40, 40][ring] || 20\nconst mod = ring >= 3 && (Number(env.get(\"精神场地\")) || 0) >= 5 ? 1 : 0\nconst pool = targets.length > 0 ? targets : [caster]\nfor (let i = 0; i < 4; i++) {\n  let idx = i\n  if (idx >= pool.length) idx -= pool.length\n  if (idx >= pool.length) idx -= pool.length\n  if (idx >= pool.length) idx -= pool.length\n  const t = pool[idx]\n  heal(t, p, { modifier: mod })\n  if (ring >= 6 && 新月赐福) status(t, \"新月祈祷\", 1)\n}\nhint(\"新月祈祷：4 次治疗，每次威力 \" + p + (mod > 0 ? \"（精神场地 ≥5 层 → 修正 +1）\" : \"\") + \"，并驱散\" + (ring >= 5 ? \"高等复原术\" : \"次级复原术\") + \"范围内累积状态共 \" + (ring >= 5 ? 3 : 2) + \" 层（请手动选择驱散的状态）；范围 \" + (ring >= 4 ? 12 : ring >= 2 ? 6 : 3) + \"m。\")\nif (ring >= 6) hint(\"新月祈祷（6 环）：可额外选择 1 个范围为施法对象（该目标治疗修正 -2）；每短休 2 次可为所有受术者附加「新月祈祷」状态（下次豁免优势、下次受击时攻击方攻击掷骰劣势，不叠加，持续至下次长休）；每长休 1 次可用仪式施放。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xing-sui",
    "name": "星碎",
    "description": "1 环 90→155 幽灵特殊（6m，4 环 12m 受威胁）：2 环感知豁免失败 3 层恍惚（5 环 5 层）；3 环对主目标周围 1.5m 其他敌方目标造成相同效应（伤害修正 -6，目标豁免优势）；6 环溅射范围 3m（无豁免优势），并可选择射出 3 次较弱灵体（伤害修正额外 -4，可为不同目标）。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "幽灵",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "三连射击",
        "label": "6 环：射出 3 次较弱小灵体（伤害修正额外 -4，可为不同目标）",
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
        "code": "const p = [0, 90, 100, 120, 135, 145, 155][ring] || 90\nconst triple = ring >= 6 && 三连射击\nconst lay = ring >= 5 ? 5 : 3\nfor (let i = 0; i < targets.length; i++) {\n  const t = targets[i]\n  const isMain = i === 0\n  if (t.code === caster.code) continue\n  if (triple) {\n    const r = damage(t, p, { type: \"幽灵\", modifier: -4, upcastBonus: false })\n    if (r.hit && ring >= 2 && !save(t, \"感知\").ok) status(t, \"恍惚\", lay)\n  } else {\n    const mod = isMain ? 0 : -6\n    const r = damage(t, p, { type: \"幽灵\", modifier: mod, upcastBonus: false })\n    if (r.hit && ring >= 2) {\n      const svOpts = { adv: !isMain && ring < 6 ? 1 : 0 }\n      if (!save(t, \"感知\", svOpts).ok) status(t, \"恍惚\", lay)\n    }\n  }\n}\nhint(\"星碎：主目标为列表第一位；3 环起列表其余目标视为主目标周围 1.5m 内其他敌方（伤害修正 -6、豁免优势），6 环范围 3m 且无豁免优势；射程 \" + (ring >= 4 ? 12 : 6) + \"m。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.xue-mao",
    "name": "雪矛",
    "description": "1 环 90→155（冰物理穿刺，6m，4 环 12m，1 动作）：2 环起体质豁免失败 3 层寒冷（6 环 5 层）；3 环轨迹宽 3m 内其他敌方也需体质豁免（优势且不受伤害）；5 环轨迹目标也受伤（修正 -6，无优势）；6 环轨迹宽 5m 且可选结冰地表。",
    "meta": {
      "ring": 1,
      "power": 90,
      "elemType": "冰",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "结冰地表",
        "label": "6 环：轨迹范围内地面变为结冰地表（普通场地）",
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
        "code": "const p = [0, 90, 100, 120, 135, 145, 155][ring] || 90\nconst cold = ring >= 6 ? 5 : 3\nif (targets.length > 0) {\n  const main = targets[0]\n  damage(main, p, { type: \"冰\", aspect: \"穿刺\", upcastBonus: false })\n  if (ring >= 2 && !save(main, \"体质\").ok) status(main, \"寒冷\", cold)\n}\nif (ring >= 3 && targets.length > 1) {\n  const w = ring >= 6 ? 5 : 3\n  hint(\"雪矛：飞行轨迹宽 \" + w + \"m 内除目标外其他敌方（列表第 2 个起）。\")\n  for (let i = 1; i < targets.length; i++) {\n    const t = targets[i]\n    if (ring >= 5) {\n      if (!save(t, \"体质\").ok) status(t, \"寒冷\", cold)\n      damage(t, p, { type: \"冰\", aspect: \"穿刺\", modifier: -6, upcastBonus: false })\n    } else {\n      if (!save(t, \"体质\", { adv: 1 }).ok) status(t, \"寒冷\", cold)\n    }\n  }\n}\nif (ring >= 6 && 结冰地表) {\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : { x: caster.x, y: caster.y }\n  zone.create({ name: \"结冰地表\", radius: 3, center: centerPt, rounds: 5, maxPerOwner: 1 })\n  hint(\"雪矛 6 环：轨迹范围内地面变为结冰地表（普通场地，请手动结算）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yan-fu",
    "name": "岩斧",
    "description": "1 环（1 附赠动作，自身，专注至多 1 分钟）：凝聚岩石斧（战斧，5 回合，视为熟练；单手 95/110 双手 110/125，每升一环各 +5，岩石物理挥砍，享岩石一致加成）；3 环可投掷/重召；4 环命中减值无效；5 环专注豁免优势；6 环可变大触及 +1m 并顺劈（前方两倍宽、触及远范围，修正 -2）。",
    "meta": {
      "ring": 1,
      "power": 110,
      "elemType": "岩石",
      "psType": "物理",
      "costPP": 30
    },
    "params": [
      {
        "key": "握持",
        "label": "武器握持方式：「单手」或「双手」",
        "type": "string",
        "default": "双手"
      }
    ],
    "vars": [],
    "target": {
      "mode": "self"
    },
    "statuses": [
      {
        "name": "岩斧",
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
        "code": "const one = [0, 95, 110, 125, 140, 150, 160][ring] || 95\nconst two = [0, 110, 125, 140, 155, 165, 175][ring] || 110\nconst grip = String(握持) === \"单手\" ? \"单手\" : \"双手\"\nconst p = grip === \"单手\" ? one : two\nconcentrate(caster)\nstatus(caster, \"岩斧\", 5)\nhint(\"岩斧：1 附赠动作凝聚岩石斧（战斧，存在 5 回合，视为拥有熟练；两用武器，单手 \" + one + \" / 双手 \" + two + \" 岩石物理挥砍，享岩石属性一致加成）；当前握持：\" + grip + \"（\" + p + \"）。若主/副手已有战斧类武器则改为 1 分钟内替换其效果。\" + (ring >= 2 ? \"2 环：攻击无视目标挥砍抗性。\" : \"\") + (ring >= 3 ? \"3 环：武器获得投掷标签；不在手中时可随时用 1 附赠动作重新生成（原斧消失）。\" : \"\") + (ring >= 4 ? \"4 环：用本武器攻击时命中减值无效。\" : \"\") + (ring >= 5 ? \"5 环：对本招式的专注豁免具有优势。\" : \"\") + (ring >= 6 ? \"6 环：可选择让岩斧变大（触及 +1m）；普通攻击时可顺劈前方两倍宽、触及远范围内所有目标（修正 -2）。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yang-chun-feng-bao",
    "name": "阳春风暴",
    "description": "3 环（妖精，自身，1 动作，专注至多 1 分钟，每短休 1 次）：60m 内下雨 5 层、起风 8 层（6 环下雨 10 层），覆盖 30m 青草场地 5 层（6 环 10 层）；范围内所有生物（含你）感知与魅力豁免劣势（可指定若干目标改为优势）；失去专注消失；6 环专注期间每回合可 1 动作对 12m 内一点 5m 所有敌方造成 150 草特殊伤害（敏捷成功 -2）。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "妖精",
      "psType": "特殊",
      "costPP": 90,
      "maxCharge": 1,
      "chargeAt": "每短休"
    },
    "params": [
      {
        "key": "优势目标数",
        "label": "风暴中被指定为感知/魅力豁免优势的目标数量（其余为劣势）",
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
        "code": "concentrate(caster)\nenv.set(\"下雨\", ring >= 6 ? 10 : 5)\nenv.set(\"起风\", 8)\nconst centerPt = { x: caster.x, y: caster.y }\nzone.create({ name: \"青草场地\", radius: 30, center: centerPt, rounds: 10, maxPerOwner: 1 })\nhint(\"阳春风暴：60m 内下雨 \" + (ring >= 6 ? 10 : 5) + \" 层、起风 8 层，覆盖 30m 青草场地 \" + (ring >= 6 ? 10 : 5) + \" 层；范围内所有生物（包括你）感知豁免与魅力豁免均获得劣势（可指定 \" + (Number(优势目标数) || 0) + \" 个目标改为优势）；失去专注时天气与场地消失。\")\nif (ring >= 6) hint(\"6 环：专注期间每回合一次可用 1 动作（不耗 PP）对 12m 内一点周围 5m 所有敌方结算 150 威力草特殊伤害（敏捷豁免成功 -2）。\")"
      },
      {
        "on": "onConcentrationEnd",
        "code": "if (target.code === caster.code) hint(\"阳春风暴专注结束：下雨、起风与青草场地消失（请手动移除）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.ye-l-bao-zhen",
    "name": "叶绿爆震",
    "description": "1 环 105→170 草特殊（自身前方 1m 宽 12m，3 环 3m 宽、6 环 5m 宽 20m，受威胁）：敏捷豁免失败受伤、成功修正 -2；使用后自身受同威力无属性特殊伤害（修正 -2）；2 环可消耗全部草一致加成使修正 +2（4 环 10 回合恢复）；5/6 环路径产生 5 层（6 环 10 层）青草场地 5 回合。",
    "meta": {
      "ring": 1,
      "power": 105,
      "elemType": "草",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "消耗草一致",
        "label": "2 环：消耗全部草属性一致加成（≥30）使本招式伤害修正 +2",
        "type": "bool",
        "default": false
      },
      {
        "key": "创造青草场地",
        "label": "6 环：未消耗一致加成时也创造 5 层青草场地",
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
        "code": "const p = [0, 105, 105, 130, 140, 155, 170][ring] || 105\nconst burn = ring >= 2 && 消耗草一致\nconst mod = burn ? 2 : 0\nhint(\"叶绿爆震：自身前方 \" + (ring >= 6 ? \"5m 宽 20m 远\" : ring >= 3 ? \"3m 宽 12m 远\" : \"1m 宽 12m 远\") + \" 范围内所有目标（请选中范围内目标）。\")\nfor (const t of targets) {\n  if (t.code === caster.code) continue\n  const sv = save(t, \"敏捷\")\n  damage(t, p, { type: \"草\", noAttackRoll: true, modifier: mod + (sv.ok ? -2 : 0), upcastBonus: false })\n}\ndamage(caster, p, { type: \"无属性\", noAttackRoll: true, modifier: -2, upcastBonus: false })\nhint(\"叶绿爆震：使用后自身受到 \" + p + \" 威力无属性特殊伤害（修正 -2）。\")\nif (burn) hint(\"已消耗全部草属性一致加成 → 本招式伤害修正 +2；消耗的草一致加成消失至下次短休（4 环起改为 10 回合恢复，在 ≥5 层青草场地或 ≥5 层强烈光照下每回合恢复加倍）。\")\nconst makeField = ring >= 5 && (burn || (ring >= 6 && 创造青草场地))\nif (makeField) {\n  const layers = ring >= 6 && burn ? 10 : 5\n  const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster\n  zone.create({ name: \"叶绿青草场地\", radius: 2, center: centerPt, rounds: 5, maxPerOwner: 1 })\n  hint(\"叶绿爆震：招式路径经过的地面产生 \" + layers + \" 层青草场地（普通场地状态，5 回合，每回合开始 -1 回合；同一施术者最多 1 片）。\")\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yong-qi-tian-chong",
    "name": "勇气填充",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次，自身）：移除自身瞌睡/困惑/畏缩/恍惚/迷离（及对应持续型）合计 20 层，特攻、特防 +35（4 环 +45）；3 环追加 +1 抗性 5 回合（6 环 +2 抗性 10 回合并使周围 3m 友方各自移除 20 层）。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "超能力",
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
      "mode": "self"
    },
    "statuses": [
      {
        "name": "勇气填充·定力",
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
        "code": "const buff = ring >= 4 ? 45 : 35\nconst names = [\"瞌睡\", \"困惑\", \"畏缩\", \"恍惚\", \"迷离\", \"睡眠\", \"混乱\", \"震慑\", \"恐慌\", \"魅惑\"]\nlet left = 20\nfor (const s of names) {\n  if (left <= 0) break\n  const has = Number(caster.status(s)) || 0\n  if (has > 0) {\n    const take = Math.min(has, left)\n    removeStatus(caster, s, take)\n    left -= take\n  }\n}\nlevelMod(caster, \"特攻\", buff)\nlevelMod(caster, \"特防\", buff)\nif (ring >= 3) status(caster, \"勇气填充·定力\", ring >= 6 ? 10 : 5)\nhint(\"勇气填充：移除自身相关状态 \" + (20 - left) + \" 层，特攻、特防 +\" + buff + \"。\" + (ring >= 3 ? \"获得对瞌睡/困惑/畏缩/恍惚/迷离及对应持续型状态的 +\" + (ring >= 6 ? 2 : 1) + \" 抗性 \" + (ring >= 6 ? 10 : 5) + \" 回合（请手动按抗性结算）。\" : \"\"))\nif (ring >= 6) {\n  for (const t of targets) {\n    if (t.code === caster.code) continue\n    let l2 = 20\n    for (const s of names) {\n      if (l2 <= 0) break\n      const has = Number(t.status(s)) || 0\n      if (has > 0) {\n        const take = Math.min(has, l2)\n        removeStatus(t, s, take)\n        l2 -= take\n      }\n    }\n    if (l2 < 20) hint(t.name + \"：6 环 — 移除相关状态 \" + (20 - l2) + \" 层（周围 3m 内友方各自自选）。\")\n  }\n}"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.yuan-yuan-xiang-bao",
    "name": "冤冤相报",
    "description": "1 环 70→140 幽灵特殊（12m 受威胁）：力量豁免失败物攻 -20；2 环起感知豁免失败 +3 层恍惚（6 环 5 层）；3 环起自上回合起目标伤害过你则 +0.5（5 环队友也可）；4 环可作反应反击（修正 -2）；6 环重创/严重状态则优势 +1 且豁免劣势，目标负面累积每 5 层 +0.5（至多 +3），可选 1.5m 范围攻击（修正 -2）。",
    "meta": {
      "ring": 1,
      "power": 70,
      "elemType": "幽灵",
      "psType": "特殊",
      "costPP": 30
    },
    "params": [
      {
        "key": "目标上回合伤害我方",
        "label": "3/5 环：自上回合起目标对你（5 环起含队友）造成过伤害或负面效果",
        "type": "bool",
        "default": false
      },
      {
        "key": "严重伤害或重创",
        "label": "6 环：目标自上回合起造成伤害超过受击者最大 HP 20% 或施加严重状态",
        "type": "bool",
        "default": false
      },
      {
        "key": "负面状态层数",
        "label": "6 环：目标身上高等复原术范围内负面累积状态层数（每 5 层 +0.5，至多 +3）",
        "type": "number",
        "default": 0
      },
      {
        "key": "范围攻击",
        "label": "6 环：改为对目标点周围 1.5m 所有目标生效（伤害修正 -2）",
        "type": "bool",
        "default": false
      },
      {
        "key": "反应反击",
        "label": "4 环：受到攻击后以 1 个反应对攻击者施放（伤害修正 -2）",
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
        "code": "const p = [0, 70, 90, 110, 120, 130, 140][ring] || 70\nlet mod = 0\nlet adv = 0\nlet disSave = 0\nif (ring >= 6 && 严重伤害或重创) { mod = 1; adv = 1; disSave = 1 }\nelse if (ring >= 3 && 目标上回合伤害我方) mod = 0.5\nif (ring >= 6) mod += Math.min(3, Math.floor((Number(负面状态层数) || 0) / 5) * 0.5)\nif (ring >= 4 && 反应反击) mod -= 2\nif (ring >= 6 && 范围攻击) mod -= 2\nfor (const t of targets) {\n  if (t.code === caster.code || isAlly(caster, t)) continue\n  if (!save(t, \"力量\").ok) levelMod(t, \"物攻\", -20)\n  const opts = { type: \"幽灵\", modifier: mod, upcastBonus: false }\n  if (adv > 0) opts.adv = adv\n  damage(t, p, opts)\n  if (ring >= 2) {\n    const svOpts = {}\n    if (disSave > 0) svOpts.dis = 1\n    if (!save(t, \"感知\", svOpts).ok) status(t, \"恍惚\", ring >= 6 ? 5 : 3)\n  }\n}\nhint(\"冤冤相报：伤害修正 \" + (mod >= 0 ? \"+\" : \"\") + mod + (adv > 0 ? \"，攻击具有优势\" : \"\") + (disSave > 0 ? \"，目标感知豁免具有劣势\" : \"\") + \"。\" + (范围攻击 ? \"范围攻击：1.5m 内所有其他目标（请选中）均受本招式影响。\" : \"\"))"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhi-dao",
    "name": "指导",
    "description": "1 环（每短休 1 次，2 环 2 次、5 环 3 次）3m 内除你之外一名目标：物攻/物防 +25（4 环 +35）；可进行 DC=12+环位 的智力检定，成功使目标 3 回合内下一个招式攻击具有优势；3 环起可专注至多 5 回合，期间目标在范围内且你行动/语言不受限时可反应进行同检定给予该次攻击优势；6 环范围 6m，若你某项能力强化等级高于目标，目标额外获得该项差额。剧情：技术检定获得你该技术加值一半。",
    "meta": {
      "ring": 1,
      "power": 0,
      "elemType": "格斗",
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
        "code": "const up = ring >= 4 ? 35 : 25\nconst t = targets.length > 0 ? targets[0] : null\nif (!t || t.code === caster.code) {\n  hint(\"指导：请选择一个 3m（6 环 6m）内除你之外的目标。\")\n} else {\n  levelMod(t, \"物攻\", up)\n  levelMod(t, \"物防\", up)\n  if (check(caster, \"智力\", { dc: 12 + ring }).ok) {\n    nextAttackMod(t, { adv: 1, uses: 1 })\n    remind(\"指导·优势\", t.name + \" 的下一个招式攻击具有优势（3 回合内有效）。\", { turns: 3, unit: \"round\" })\n  }\n  if (ring >= 6) {\n    const stats = [\"物攻\", \"物防\", \"特攻\", \"特防\"]\n    for (const st of stats) {\n      const diff = levelOf(caster, st) - levelOf(t, st)\n      if (diff > 0) levelMod(t, st, diff)\n    }\n    hint(\"指导（6 环）：范围为 6m；若你某项能力强化等级高于目标，已按差额补足（取最高、不叠加）。\")\n  }\n  if (ring >= 3) {\n    concentrate(caster)\n    remind(\"指导·专注\", \"专注至多 5 回合：期间目标在你的施法范围内且你行动/语言不受限时，可用 1 反应进行 DC=\" + (12 + ring) + \" 智力检定，成功使目标该次攻击获得优势。\", { turns: 5, unit: \"round\" })\n  }\n}\nhint(\"指导：基础效果物攻/物防 +\" + up + \"；剧情效果：目标技术检定获得你该技术加值的一半（向下取整）。\")"
      }
    ]
  },
  {
    "schema": 2,
    "id": "official.zhuang-shi",
    "name": "装饰",
    "description": "3 环（每短休 1 次，1 动作，触及）：为目标制作装饰物，使其物攻、特攻 +35，并获得所有魅力检定与魅力豁免优势（装饰于下一次长休结束消失、被取下或破坏，或持有者无法使用 M 成分时失效）；同一时间只能使一人享受效果；剧情上可在战斗外无消耗给予仅魅力优势的装饰。",
    "meta": {
      "ring": 3,
      "power": 0,
      "elemType": "妖精",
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
        "code": "for (const t of targets) {\n  levelMod(t, \"物攻\", 35)\n  levelMod(t, \"特攻\", 35)\n  hint(\"装饰：\" + t.name + \" 物攻、特攻 +35；获得装饰期间所有魅力检定与魅力豁免具有优势。装饰持续至下一次长休结束、被取下/破坏，或持有者无法使用 M 成分（如烧尽）时暂时失效；同一时间只能有一个人享受装饰效果。剧情上可在战斗外无消耗给予他人仅魅力优势的装饰（不触发 +35）。\")\n}"
      }
    ]
  }
]
