# PMDnD 自动招式 AI 编写手册（可直接发给任意 AI）

> 本文件由 `npm run generate:move-prompt` 从 `src/renderer/src/automation/scriptScope.ts` 与 `ir.ts` 自动生成，请勿手工修改。
> **使用方法**：把本文件内容连同你的招式描述（如招式手册原文或自创设定）一起发给 AI，拿到生成的 `.pmove.json` 后，在计算器「招式库 → 导入 .pmove.json」中导入即可。

## 给 AI 的指令

请根据用户提供的招式描述，只输出一个**合法的 JSON 对象**（可保存为 `.pmove.json`），满足以下要求：
1. `schema` 固定为 `2`。
2. 所有逻辑都是纯 JS **函数体字符串**（不要写外层 `function`）。
3. 优先使用顶层内置函数（下表），**严禁**使用 `Math.random`、`Date`、`window`、`document`、`fetch`、`eval`、`Function`、`Proxy`、`constructor`、`__proto__`、`prototype`、`async/await`。
4. 命名规范：`camelCase`；`HP`/`PP`/`DC` 全大写（推荐 `t.hp` / `t.maxHP` / `t.pp` / `t.maxPP`）；`resource()` 推荐 `action` / `bonusAction` / `reaction` / `mov` / `pp` / `hp`；`opts` 键用英文 `camelCase`。
5. 仅对纯数学、高频状态、冷却/次数、豁免/伤害进行自动化；纯剧情/RP 语义条件（如“舞蹈表演检定优势”）请用 `hint("...")` 输出提示交给 DM/PL 裁定。
6. 若使用 `delay()`，优先传入本招式 `functions` 里定义的**函数名字符串**（如 `delay(1, "到期结算", { args: [targets[0]], unit: "round" })`），避免箭头函数闭包丢失局部变量。
7. **先校验条件再产生副作用**：先检查 `targets` 与距离，确认至少有 1 个目标生效后再调用 `concentrate(caster)` 等状态/资源操作。
8. **严格使用下方的合法枚举值**（例如光属性必须写 `"光耀"`，不能写 `"光"`）；非法值会在导入校验时被直接拦截。

## JSON 结构（IR schema 2）

```json
{
  "schema": 2,
  "id": "user.example-move",
  "name": "示例招式",
  "description": "简短描述（可选）",
  "meta": {
    "ring": 1,
    "power": 50,
    "elemType": "火",
    "psType": "特殊",
    "costPP": 30,
    "cooldown": 0,
    "maxCharge": 0,
    "chargeAt": ""
  },
  "params": [
    {
      "key": "蓄力",
      "label": "蓄力",
      "type": "bool",
      "default": false
    }
  ],
  "vars": [
    {
      "key": "剑意",
      "scope": "caster",
      "initial": 0,
      "min": 0,
      "max": 5,
      "lifetime": "encounter"
    }
  ],
  "target": {
    "mode": "manual"
  },
  "handlers": [
    {
      "on": "cast",
      "code": "for (const t of targets) {\n  const r = damage(t, power)\n  if (r.hit && !save(t, \"体质\").ok) status(t, \"灼伤\", 2)\n}"
    }
  ],
  "statuses": [],
  "functions": [
    {
      "name": "生命比例",
      "params": [
        "t"
      ],
      "code": "return t.hp / Math.max(1, t.maxHP)"
    }
  ]
}
```

- `target.mode` 可选：`manual` / `self` / `allEnemies` / `allAllies` / `all` / `inRange`（此时加 `side: "enemy"|"ally"|"any"`, `range: 米`）。
- `aim`（可选，用于地图范围预览与鼠标指定方向/落点）：`{ shape: "circle" | "cone" | "line" | "rect" | "dash", range?: 米, width?: 米, angle?: 度, side?: "enemy"|"ally"|"any", directionParam?: 参数名 }`。确认瞄准后，运行时可通过 `ctx.aimDir`（度，0=向右、顺时针）、`ctx.aimPoint`（`{ x, y }` 网格米）、`ctx.aimLength`（米）读取。
- `vars[].scope`：`caster` / `target` / `battle` / `move`；`lifetime`：`cast` / `turn` / `round` / `encounter` / `permanent`；`initial` 支持 `number` / `boolean` / `string`。
- `statuses[]`（自定义状态，可选）：常用字段 `{ name, accumulate: false, stack: 0, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, maxStack?, opposite?, tags?: string[], movMdf?, attributeMdf?, abilityCheckMdf?, abilitySaveMdf?, typeMdf?, onAttackMdf?, underAttackMdf?, grandMdf?, cannotMove?, noHeal?, cannotConcentrate?, lockDefense?, lockStats? }`；`accumulate` 缺省为 `false`、`stack` 缺省为 `0`，建议显式填写。`name` **不可**与内置状态同名，否则不会生效。
  - **移动力修正请用 `movMdf`**（如 `"movMdf": -2` 表示移动力 `-2m`，随状态到期自动恢复），**不要**用 `attrMod(t, "速度", -2)`（`速度` 是战斗速度数值，不是米数）。
  - **`abilitySaveMdf` / `abilityCheckMdf`**：键为六属性中文名（`力量`/`敏捷`/`体质`/`智力`/`感知`/`魅力`），值为优势/劣势层数（负=劣势）。
- **合法枚举值（校验会直接拦截非法值）**：
  - `meta.elemType` / `damage(..., { type })`：`"无属性"`、`"一般"`、`"力场"`、`"格斗"`、`"飞行"`、`"毒"`、`"酸"`、`"地面"`、`"岩石"`、`"虫"`、`"幽灵"`、`"钢"`、`"火"`、`"水"`、`"草"`、`"电"`、`"超能力"`、`"冰"`、`"龙"`、`"恶"`、`"妖精"`、`"光耀"`、`"黯蚀"`。
  - `damage(..., { aspect })`：`"无性相"`、`"钝击"`、`"挥砍"`、`"穿刺"`。
  - `meta.psType`：`物理` / `特殊`；`damage(..., { attack })`：`物攻` / `特攻`；`damage(..., { def })`：`物防` / `特防`。
  - `meta.chargeAt`：`""`（不自动恢复）/ `"每短休"` / `"每长休"`。
  - `meta.ring`：`0`–`12` 的整数；`meta.costPP`：`>= 0`（允许非标准 PP，如 4 环 75 PP；若角色已有同名招式则保留角色原 `costPP`，临时升环默认按 `ring / baseRing` 比例缩放）。
  - 动作消耗（`1动作` / `1附赠` / `1反应`）由角色卡招式本身字段控制，不在 `meta` 中填写。

## 上下文绑定

处理器与自定义函数内可直接使用：`api`、`ctx`、`caster`、`targets`、`target`、`attacker`、`amount`、`moveName`、`statusName`、`power`、`moveType`、`ring`、`baseRing`、`upcast`、`castStat`、`params`、`vars`、`env`、`zone`。
- **地图瞄准上下文**：`ctx.aimDir`（方向角，度，0=向右、顺时针）、`ctx.aimPoint`（`{ x, y }` 网格坐标，米）、`ctx.aimLength`（长度/距离，米）；未通过地图瞄准施放时均为 `null`。

- **生物对象推荐属性**：`code`、`name`、`hp`、`tempHP`、`maxHP`、`pp`、`maxPP`、`lv`、`raceLevel`、`weight`、`totalWeight`、`faction`、`species`、`gender`、`size`、`concentrating`、`dead`、`types`、`statuses`、`moves`、`preparedMoves`、`recentMoves`、`hpRatio`、`x`、`y`、`elevation`、`opportunity`、`action`、`currentAction`、`bonusAction`、`currentBonusAction`、`reaction`、`currentReaction`、`mov`、`currentMov`。
- **生物对象常用方法**：`status(name)`、`hasStatus(name)`、`hasStatusFrom(name, moveOrCaster)`、`statusMdf(name)`、`hasType(elem)`、`typeMdf(elem)`、`hasMove(name)`、`isPrepared(name)`、`level(stat)`、`attr(name)`、`mod(name)`、`save(skill)`、`check(skill)`、`saveAdvance(skill)`、`checkAdvance(skill)`、`var(key)`、`acc()`、`eva()`、`maxAction()`、`maxBonusAction()`、`maxReaction()`、`maxMov()`。
- **`env` 对象**：`env.get(name)`、`env.set(name, layers)`、`env.add(name, delta)`、`env.clear()`、`env.intensity(elem)`、`env.list()`。

## 升环与多环位写法

- **上下文变量**：`ring` 为本次施放环位，`baseRing` 为招式基础环位（`meta.ring`），`upcast = Math.max(0, ring - baseRing)`。`ring === 0` 表示戏法，不能升环。
- **默认升环规则**：当 `upcast > 0` 且未传 `upcastBonus: false` 时，运行时会给**首次** `damage()` 自动追加 **`+10` 威力**；如果招式自带自定义升环缩放（如「每升一环威力 +15」或分档威力表），**必须**传入 `upcastBonus: false` 避免重复叠加。
- **线性升环示例**：`const p = power + upcast * 15; damage(t, p, { type: "火", upcastBonus: false })`
- **分档威力/段数/层数示例**：`const p = (ring >= 5 ? 130 : ring >= 3 ? 110 : 90)`、`const hits = (ring >= 4 ? 2 : 1)`、`if (ring >= 4) status(t, "灼伤", 3)`。

## 常用进阶写法速查

- **多模式/属性切换**：用 `params` 定义 `bool`/`string` 开关（如 `转为特殊`、`双目标`），代码里动态传 `damage(t, p, { type: 切换草 ? "草" : "光耀", attack: 转为特殊 ? "特攻" : "物攻", def: 转为特殊 ? "特防" : "物防", modifier: 双目标 ? -1 : 0, upcastBonus: false })`。
- **豁免招式必传 `noAttackRoll: true`**：先做 `save()` 豁免再结算伤害时，`damage()` 必须传 `noAttackRoll: true`，否则会额外掷一次攻击骰（可能大失败打空或暴击翻倍）。
- **持续场地优先用 `zone`**：用 `zone.create(...)` / `zone.inZone(target, name)` / `zone.remove(name)` 管理持久区域（不要手写 `vars` 存 X/Y + `Math.hypot`），这样地图才能渲染且可被其他招式清除。
- **队友判定排除自身**：用 `isAlly(caster, attacker)` 判断“仅免疫队友伤害”时，必须同时写 `attacker.code != caster.code`（避免把自身反伤/代价伤害也免掉）。
- **联携附伤 / 反伤**：第二段或自身反伤传 `linked: true` 复用同一次攻击掷骰（如 `if (r.hit) damage(caster, 155, { linked: true, type: "一般", modifier: -4 })`）。
- **距离校验兼容无棋子**：`distance(caster, t)` 在任一方不在地图上时会抛 `ScriptError`。非强制地图招式请写 `let d = null; try { d = distance(caster, t) } catch {} if (d != null && d > 12) { hint("..."); continue }`。
- **攻击方被动（`onBeforeAttack` / `onDealtCrit`）**：一次性优势或免劣势用 `vars` 计数，触发时扣减并调用 `attackAdv(1)` 或 `ignoreDis()`（免疫所有劣势且保留已有优势）。
- **状态到期清理避坑（`onStatusExpire`）**：该事件会遍历场上**所有存活且挂载了该招式的生物**触发——多个角色共用同招式时会重复执行，施法者倒下则不会触发。凡是能写在 `statuses[]` 上的修正（`movMdf` / `attributeMdf` / `abilitySaveMdf` 等）**必须优先写进状态定义**让引擎自动回收，避免在 `onStatusExpire` 里手动 `attrMod` 回滚。
- **防御与反制反应（`onAttacked` / `onDamageIncoming` / `onEnemyCast` / `onBeforeAttack`）**：`preventDamage()` 取消攻击/伤害、`modifyDamage(-20)` 减伤、`redirectDamage(ally)` 转移伤害、`hpFloor(1)` 挺住锁血。若在处理器内调用 `hint("...")`，运行时会自动把该反应提升为预览区可点击按钮（`target.mode === "self"` 打自己，否则 `onEnemyCast` 默认打向正在施法的角色）。
- **延迟效果与人工提醒**：`delay(2, "到期打击", { unit: "round", args: [targets[0]], confirm: true, description: "到期确认" })`（`"到期打击"` 须写在 `functions` 里）；纯人工/剧情效果用 `remind("标题", "说明", { turns: 10, unit: "round" })` 或 `hint("...")`。
- **自定义状态**：在 `statuses` 数组中声明，`name` **不可**与内置状态（如灼伤/中毒/麻痹/冻伤等）同名；否则不会生效。
- **多招式复用的复合公式**：如升环威力、斩杀增伤、连击计数等无需新增特化 API，直接写在 `functions`（或全局共享函数库 `.pfn.json`）里即可。

## 事件列表

| 事件 | 中文名 | 说明 |
|---|---|---|
| `cast` | 施放时 | 施放时。可用 caster、targets（选中的目标数组）、power、ring、upcast、参数与 vars。 |
| `afterDamage` | 造成伤害后 | 每次主伤害结算后。target 为受伤者；damage() 的返回值里有 crit/hit/damage。 |
| `onHit` | 命中时 | 主伤害命中时。target 为被命中者。 |
| `onCrit` | 暴击时 | 主伤害暴击时。target 为被暴击者。 |
| `onMiss` | 未命中时 | 主伤害未命中时。target 为原目标。 |
| `onTurnStart` | 回合开始 | 角色自己的回合开始时（先攻面板「下一位」推进）。caster 为角色。 |
| `onTurnEnd` | 回合结束 | 角色自己的回合结束时。 |
| `onRoundStart` | 轮开始 | 新一轮开始时（每个角色各触发一次）。 |
| `onRoundEnd` | 轮结束 | 一轮结束时（每个角色各触发一次）。 |
| `onBeforeAttack` | 即将发起攻击 | 自身即将发起攻击（掷骰前，攻击方视角）：target 为被攻击者、attacker 为自身。可 attackAdv(n) / attackDis(n) / ignoreDis() / attackModifier(d) / attackCritThreshold(d) / modifyDamage(d) / preventDamage。 |
| `onDealtCrit` | 造成暴击时 | 自身造成暴击时（攻击方视角，任意非附伤攻击暴击后触发）：target 为被暴击者、attacker 为自身、amount 为伤害量。 |
| `onAttacked` | 即将被攻击 | 即将被攻击（掷骰前）：target 为被攻击者、attacker 为攻击者。可 preventDamage / attackDis(n) / attackCritThreshold(d) / modifyDamage(d) / redirectDamage(c) / hpFloor(n) / hpFirst。 |
| `onAttackRolled` | 攻击掷骰后 | 攻击掷骰后（无论命中，伤害结算前，不可改伤）：ctx.hit、ctx.crit、ctx.rawRoll、ctx.amount 可读。 |
| `onDamageIncoming` | 即将受到伤害 | 即将受到伤害（掷骰后扣血前）：target、attacker、amount 为最终伤害。可 preventDamage / modifyDamage(d) / redirectDamage(c) / hpFloor(n) / hpFirst。 |
| `onDamaged` | 受到伤害后 | 受到伤害后：target、attacker、amount。 |
| `onEnemyCast` | 敌方施放招式时 | 敌方施放招式时：target 为施放者，moveName 为招式名。 |
| `onEnterReach` | 进入触及范围 | 有生物进入 1.5m 触及范围：target 为移动者，ctx.distance 为距离。 |
| `onLeaveReach` | 离开触及范围 | 有生物离开 1.5m 触及范围：target 为移动者，ctx.distance 为距离。 |
| `onStatusExpire` | 状态到期时 | 目标身上某个状态层数归零：target 为该生物，statusName 为状态名。 |
| `onDeath` | 死亡时 | 有生物死亡时：target 为死亡者，attacker 为伤害来源。 |
| `onRevive` | 复活时 | 有生物复活时：target 为复活者，attacker 为来源。 |
| `onConcentrationEnd` | 专注结束时 | 自身专注结束时：target 为失去专注者，ctx.reason（如 voluntary / broken / timeout）。 |
| `onAnyTurnStart` | 任意生物回合开始时 | 任意生物回合开始时：target 为开始回合者，caster 为本被动持有者。 |
| `onRest` | 休息结束时 | 短休或长休结算后：ctx.reason（"short" 或 "long"）。 |
| `onStatusApplied` | 获得状态时 | 目标获得新状态或层数增加时：target 为获得者，ctx.statusName、ctx.amount（增加层数）。 |

## 内置函数速查

### 伤害 / 治疗 / 状态

| 函数签名 | 说明 |
|---|---|
| `damage(target, amount, opts?)` | 攻击/伤害结算；opts：type、def、attack、aspect、mod、adv、dis、modifier、critThreshold、canCrit、noFumble、ignoreMissPenalty、linked、noAttackRoll、shieldRatio、upcastBonus、hpFirst、hpFloor、tags、naturalFloor、naturalBonus、critRollBonus、noPreAttackReactions。返回 { damage, crit, hit, natural, rawRoll, rollPct, modifier, effectiveness, shieldAbsorbed, linked, tags } |
| `heal(target, amount, opts?)` | 治疗；opts：power（按威力公式）、type、aspect、attack、mod、modifier、toShield（溢出转护盾） |
| `shield(target, amount, stackOrOpts?)` | 获得护盾（传 true 叠加；或传 { stack, power, type, aspect, attack, mod, modifier } 按威力公式计算） |
| `removeShield(target, amount?)` | 移除护盾（amount 省略时清空全部，返回实际移除量） |
| `status(target, name, stacks?, opts?)` | 施加状态（自动记录 source；可传 opts.source 覆盖），返回施加后的层数 |
| `statusDamage(target, power, opts?)` | 按状态面板公式结算一次状态伤害；opts：type、def、aspect、modifier、hpFirst、hpFloor |
| `tickStatus(target, name, opts?)` | 按状态自带 damageOnTurn 立即结算一次状态伤害（不扣层数、不触发到期） |
| `statusConvertCheck(target, from, to?, opts?)` | 累积型→持续型转化豁免（默认 DC = 层数+15），失败则移除 from 并施加 to |
| `statusMdfMod(target, statusName, delta)` | 临时调整目标对某状态的抗性/易伤修正（负=抗性，正=易伤） |
| `refreshStatus(target, name, stacks?)` | 刷新状态至不低于指定层数（低于则补足，高于保持不变） |
| `statusBaseOf(target, name)` | 查询状态基准值（综合 env 气候层数与 vars["statusBase:状态名"]） |
| `rollAttackNatural(adv?, dis?)` | 预掷攻击 d20 自然值（可配合 damage(..., { natural }) 做阈值分支） |
| `removeStatus(target, name?, stacks?)` | 移除指定状态（传 stacks 仅扣减对应层数）；name 省略或 "all" 时清除全部 |
| `removeStatusBySource(target, filter, stacks?)` | 按来源 { name?, caster?, move?, ring? } 移除状态 |
| `removeStatusByTag(target, tag)` | 按状态标签（如 "诅咒"）移除状态 |
| `restore(target, tier)` | 执行复原术效果（"初等"/"次级"=1，"高等"=2），返回移除数量 |
| `restoreableStatuses(target, tier)` | 列出目标身上可被对应档位复原术移除的状态 |
| `grapple(target, by?)` | 施加「擒抱」状态并记录施擒者来源（默认施法者） |
| `releaseGrapple(target)` | 解除目标的「擒抱」状态 |
| `grappledBy(target)` | 返回正在擒抱目标的生物代理（未擒抱返回 null） |
| `cleanse(target)` | 清除目标全部状态 |
| `resource(target, res, delta)` | 调整行动资源：action / bonusAction（兼容 bonus）/ reaction / attackAction（兼容 attack）/ mov / pp / hp |
| `setCooldown(target, moveName, turns)` | 设置目标指定招式的冷却回合数 |
| `addCooldown(target, moveName, delta)` | 增减目标指定招式的冷却回合数 |
| `setCharge(target, moveName, value)` | 设置目标指定招式的剩余使用次数 |
| `addCharge(target, moveName, delta)` | 增减目标指定招式的剩余使用次数 |
| `grantMove(target, opts)` | 动态授予临时/派生招式（opts：name、ring、power、elemType、psType、costPP、cooldown、maxCharge、chargeAt、program、replace） |
| `revokeMove(target, nameOrFilter)` | 移除派生招式（字符串名称或 { name?, grantedBy? }） |
| `restrictMoves(target, opts)` | 限制目标可用招式（opts：allow、deny("all"|string[])、reason、turns） |
| `clearMoveRestriction(target)` | 解除目标的招式使用限制 |
| `setType(target, types)` | 临时覆盖目标属性（字符串或字符串数组，如 "水" 或 ["水", "飞行"]） |
| `addType(target, type)` | 临时为目标追加属性 |
| `typeMdfMod(target, elem, delta)` | 临时调整目标对某属性/性相的抗性修正（负=抗性，正=易伤） |
| `stabMod(target, elem, delta)` | 临时调整目标对某属性的属性一致加成（STAB） |
| `nextAttackMod(target, opts)` | 注入跨招式「下一次攻击」修正（opts：adv、dis、ignoreDis、modifier、naturalFloor、naturalBonus、critThreshold、critThresholdDelta、critRollBonus、noFumble、ignoreMissPenalty、noPreAttackReactions、tags、uses） |
| `clearNextAttackMod(target)` | 清空目标的「下一次攻击」修正队列 |
| `setNoOpportunity(target, active)` | 标记/取消目标移动不招致借机攻击 |
| `fallDamage(target, heightMeters, opts?)` | 按坠落高度（米）结算坠落钝击状态伤害，默认附加「倒地」 |
| `concentrationDC(target, damage)` | 计算目标因伤害触发的专注豁免 DC |
| `moveComponents()` | 读取当前招式法术成分 { V, S, M } |
| `levelMod(target, stat, delta)` | 调整能力变化等级（物攻/物防/特攻/特防/速度/HP/PP） |
| `levelOf(target, stat)` | 读取能力变化等级 |
| `levelBaseOf(target, stat)` | 读取能力变化等级基准值 |
| `attrMod(target, stat, delta)` | 调整固定属性修正（HP/物攻/物防/特攻/特防/速度/PP、命中/闪避/先攻/效应强度或六属性） |

### 豁免 / 检定 / 专注 / 回合

| 函数签名 | 说明 |
|---|---|
| `save(target, skill, opts?)` | 豁免（skill 为六属性或技能名；opts：dc、adv、dis）。返回 { ok, natural, total, dc, advance }，ok=true 表示通过 |
| `check(target, skill, opts?)` | 属性/技能检定，返回值同 save |
| `moveDC()` | 当前招式的豁免 DC（含环境强度） |
| `concentrate(target)` | 开始专注 |
| `endConcentrate(target)` | 结束专注 |
| `concentrationSave(target, damage, dc?)` | 专注豁免，失败自动结束专注。返回 { ok, natural, total, dc } |
| `endTurn()` | 标记施法者本回合立即结束（由先攻面板「下一位」推进） |
| `dice("2d6+3")` | 确定性掷骰 |
| `d20()` | 掷一个 d20（计入掷骰记录） |
| `randInt(min, max)` | 确定性区间随机整数（含两端） |
| `pick(list)` | 从数组中确定性随机抽取一个元素（空数组返回 undefined） |
| `clamp(value, min, max)` | 将数值限制在 [min, max] 区间内 |
| `delay(turns, callback | "自定义函数名", opts?)` | 延迟效果：可传回调函数或本招式自定义函数名（推荐）。opts：unit("round"|"turn")、label、args、confirm(true=到期等 DM 确认)、description、kind("countdown"|"once")、trigger |
| `remind(label, description?, opts?)` | 向「后续效果 / 计时板」添加一张人工提醒卡片（opts：turns=10、unit="round"|"turn"、targets=目标数组） |

### 变量 / 日志

| 函数签名 | 说明 |
|---|---|
| `getVar(target, key)` | 读取声明过的变量（也可直接写 vars.变量名） |
| `setVar(target, key, value)` | 设置变量 |
| `addVar(target, key, delta)` | 增减变量 |
| `log(...parts)` | 输出日志（结算后复制到剪贴板） |
| `warn(text)` | 输出警告（推演面板显示） |
| `hint(text)` | 输出人工裁定/剧情提示（以 [提示] 前缀显示在推演面板） |

### 反应（仅 onAttacked / onDamageIncoming）

| 函数签名 | 说明 |
|---|---|
| `preventDamage()` | 取消本次攻击/伤害 |
| `attackAdv(layers?)` | 本次攻击掷骰追加优势层数（onBeforeAttack / onAttacked） |
| `attackDis(layers?)` | 本次攻击掷骰追加劣势层数（onBeforeAttack / onAttacked） |
| `ignoreDis()` | 本次攻击免疫所有劣势，且保留已有优势（onBeforeAttack / onAttacked） |
| `attackModifier(delta)` | 本次攻击追加伤害修正乘区 x（onBeforeAttack / onAttacked） |
| `attackCritThreshold(delta)` | 本次攻击追加暴击阈值偏移（负数降低阈值，多个来源可叠加，如两个 -1 → 18 暴击；onBeforeAttack / onAttacked） |
| `modifyDamage(delta)` | 增减本次伤害量 |
| `redirectDamage(target)` | 把本次伤害转移给另一个生物 |
| `hpFloor(value)` | 本次伤害不会使 HP 低于该值 |
| `hpFirst()` | 本次伤害优先扣除 HP（再扣护盾） |

### 地图 / 位移 / 环境 / 几何

| 函数签名 | 说明 |
|---|---|
| `push(target, distance, dir?, opts?)` | 击退；opts.noOpportunity 不招致借机（需开启地图控制） |
| `pull(target, distance, dir?, opts?)` | 拉近（需开启地图控制） |
| `pathDash(target, dir, distance, opts?)` | 沿方向冲刺（需开启地图控制） |
| `teleportToFree(target, x, y, opts?)` | 传送到最近空位（需开启地图控制） |
| `moveAdjacent(target, anchor?, opts?)` | 移动到参照生物身旁（默认施法者） |
| `setElevation(target, value)` | 设置高度（米） |
| `elevate(target, delta)` | 增减高度（米） |
| `elevation(target)` | 读取高度（米） |
| `markOpportunity(target)` | 标记已进行借机攻击 |
| `clearOpportunity(target)` | 清除借机攻击标记 |
| `opportunity(target)` | 读取借机攻击标记 |
| `inCircle(cx, cy, r, side?)` | 圆形范围内的生物数组（side：enemy / ally / other / any） |
| `inCone(x, y, dir, len, angle?, side?)` | 锥形范围内的生物数组 |
| `inLine(x, y, dir, len, width?, side?)` | 矩形/线形范围内的生物数组 |
| `inRect(x1, y1, x2, y2, side?)` | 矩形范围内的生物数组 |
| `distance(a, b)` | 两生物间距离（米，含高度差）；任一方不在地图上时会抛错，需兼容无棋子场景时请用 try/catch |
| `angleTo(a, b)` | 从 a 指向 b 的角度（度，0=东，顺时针） |
| `isAlly(a, b)` | 是否友方 |
| `isEnemy(a, b)` | 是否敌方 |
| `allCreatures()` | 返回场上全部生物代理数组（无需地图控制） |
| `allies(of?)` | 返回指定生物（默认施法者）一侧的全体生物代理（含自身） |
| `enemies(of?)` | 返回指定生物（默认施法者）的全部敌方生物代理 |
| `getCreature(codeOrName)` | 按代码或名称查找生物代理，找不到返回 null |
| `env.get(name) / env.set(name, layers) / env.add(name, delta) / env.clear() / env.intensity(elem) / env.list()` | 天气/气候/场地/地表层数与元素环境强度 |
| `zone.create(opts) / zone.list(filter?) / zone.get(idOrName) / zone.remove(idOrName, filter?) / zone.inZone(target, idOrName) / zone.creaturesIn(idOrName, side?)` | 持久区域/光环实体（支持固定坐标或跟随生物 center、半径、回合数、maxPerOwner FIFO 上限） |
| `moveToken(code, x, y)` | 把棋子移到指定坐标（需开启地图控制） |
| `shiftToken(code, dx, dy)` | 按偏移移动棋子 |
| `template(shape, x, y, size, angle?)` | 放置范围模板（circle / cone / rectangle） |
| `center(code)` | 镜头聚焦到棋子 |
| `maxRing()` | 施法者的最大环位 |
