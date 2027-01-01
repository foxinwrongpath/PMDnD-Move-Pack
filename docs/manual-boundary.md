# PMDnD 自动招式与人工裁定边界清单

> 更新日期：2027-01-01（基于 `PMDnD-Move-Pack` 971 招式全量审计 `D1–D60` 定稿）  
> 核心原则：**计算器用来减轻 DM / PL 的繁复数值与状态记忆压力，而不是为了追求 100% 自动化去复制整套 CRPG 引擎。**  
> 凡是人类一眼就能记住、依赖地图/剧情判断、或强行自动化会带来极高复杂度与脆弱性的规则，一律交给「提醒卡片（`remind()`） / 提示文案（`hint()`）+ 人类裁定」。

---

## 一、已自动化、必须 / 强烈建议交给计算器的部分

| 类别 | 典型示例 | 对应能力 |
| --- | --- | --- |
| **高频数值公式** | 威力/属性/抗性/STAB/暴击/护盾吸收、多段伤害、线性或分档升环、反伤优先扣 HP 与保底 1、溢出治疗转护盾、预掷自然值与无视特定来源抗性 | `damage({ hpFirst, hpFloor, linked, tags, natural, naturalFloor, naturalBonus, critRollBonus, noPreAttackReactions, ignoreResistFrom })`、`rollAttackNatural()`、`heal({ toShield })`、`shield({ power })`、`removeShield()`、`fallDamage()`、`upcastBonus: false`、`ring` / `upcast` |
| **易漏状态与层数** | 灼伤/中毒/麻痹/冻伤/倒地/隐形/窒息/擒抱、自定义减益、每回合衰减、按层扣减、刷新保底、基准值查询、修正项查询、来源与标签清理 | `status()`、`refreshStatus()`、`statusBaseOf()`、`removeStatus(t, name, stacks?)`、`removeStatusBySource()`、`removeStatusByTag()`、`statusDamage()`、`tickStatus()`、`statusConvertCheck()`、`restore()`、`cleanse()`、`statusMdfMod()`、`creature.statusEffects()`、`grapple()` / `releaseGrapple()`、自定义 `statuses`（含 `tags / cannotMove / autoCrit / noOpportunity / lockStats / cannotConcentrate / noHeal / incomingDamageMod / movMdfPerStack`） |
| **资源、动作经济与次数池** | PP 消耗、动作/附赠动作/反应/攻击动作拆分、短休/长休次数、按环位缩放次数、共享次数池、招式冷却、限制/临时授予招式 | `meta.cooldown` / `meta.maxCharge` / `meta.maxChargeByRing` / `meta.chargeGroup` / `meta.chargeAt`、`resource()`（含 `attackAction`）、`setCooldown()`、`setCharge()`、`grantMove()` / `revokeMove()`、`restrictMoves()` / `clearMoveRestriction()` |
| **能力等级与固定修正** | 剑舞/铁壁/冥想等能力等级变化、龙之舞物攻 +35、基准值查询 | `levelMod()`、`levelOf()`、`levelBaseOf()`、`attrMod()`、`stabMod()`、`typeMdfMod()` |
| **跨回合计数与被动反应** | 下一次攻击优势/修正、免疫劣势、首次暴击效果、守住/拦截/反击、专注结束回调、休息钩子、状态施加钩子 | `vars`、`nextAttackMod()`、`onBeforeAttack`（`attackAdv`/`ignoreDis`/`attackModifier`）、`onDealtCrit`、`onAttacked` / `onDamageIncoming`（`preventDamage`/`modifyDamage`/`redirectDamage`/`hpFloor`/`hpFirst`）、`onConcentrationEnd`、`onAnyTurnStart`、`onRest`、`onStatusApplied`、`setNoOpportunity()` |
| **全局天气 / 场地与持久区域** | 下雨、沙尘暴、暴晒、电气/青草/精神场地、持久光环/陷阱区域与地图圆圈绘制 | `env.set()`、`env.add()`、`env.intensity()`、`zone.create()` / `inZone()` / `creaturesIn()` / `remove()`、`aim` 地图瞄准预览（`circle / cone / line / rect / dash / centered / castRange`） |
| **到期延迟效果与提醒** | 预知未来、几轮后结算的定时效果、跨回合规则提醒 | `delay(turns, "函数名", { unit, args, confirm: true })`、`remind()` → 进入「后续效果」面板等待 DM 确认 |

---

## 二、交给人类记 + 轻量提醒（**不建议**强行自动化）

### 1. 瞬时单次直觉类
- **「下一次攻击具有优势」「下一次受击不受伤害」**（若无其他复杂联动，PL/DM 自己一眼能记住；若容易忘，用 `remind("标题", "说明")` 挂一张卡片到「后续效果」面板即可）。
- **「本回合你可以多移动 2m / 获得疾走效果」**：地图上按实际情况走格子即可，用 `hint()` 提示。

### 2. 剧情、RP 与自然语言语义条件
- 舞蹈表演检定优势、说服/威吓特定种族时优势、特定天气/气候下的叙事效果、非战斗场景互动。
- **推荐做法**：`hint("剧情效果：进行舞蹈表演时表演检定获得优势")`。

### 3. 依赖地图人工判断 / 交互暂停的规则
- **障碍物与视线（LOS）阻挡**（例如「不会被敌方阻挡，但会被障碍物阻挡；无可达路径则回收失败」）：地图无结构化墙体图层与寻路算法，由 DM 目测路径决定成功与否。
- **施法中途自由选点**（例如「在目标周围 2m 任意一点放置撒菱」）：脚本执行不能暂停等待地图点击。
- **复杂环境交互与破坏地形**：点燃植被、砸塌墙壁、水导电扩散范围等。

### 4. 跨卡 / 跨招式复制与变形类
- **`变身 / 模仿 / 写生 / 替身 / 道具投掷`**：涉及动态拷贝他人招式表/种族值/外观或创建独立衍生物模型，强行自动化投入产出比极低。
- **推荐做法**：用 `remind()` / `hint()` 记录持续时间与核心效果，具体数值变动由 DM 在角色卡或「单目标详算」面板临时处理。

### 5. 未结构化的装备 / 动作来源判定
- **「使用某把特定武器发动的攻击」**：当前招式引擎没有「本次攻击使用了哪把武器」的元数据。
- **替代动作资源**（如「1 动作 + 1m 移动，或 1 附赠动作 + 1m 移动」）：用 `params` 开关调整伤害修正，具体消耗的动作/附赠动作/攻击动作由 DM 在先攻卡或自动施法栏快捷扣减（或用 `resource()` 处理）。

---

## 三、971 招式审计剩余 P2 的明确边界（`D1–D60`）

> 截至 2027-01-01，审计共归纳 **60 项缺口**（17 项 P1 + 43 项 P2）：**17/17 P1 与 25 项高频/中频 P2 已落地**（含 `D6 / D16 / D23 / D28 / D39 / D46 / D49 / D50`），其余 **18 项 P2** 按以下边界收口。

### A. 明确不做（交给人工裁定 / `hint()` / `remind()`）

| 缺口 | 原因与替代做法 |
| --- | --- |
| **D42** 可攻击实体 / 召唤物 / 障碍物 | 引擎不引入第二套实体生命系统；在地图上直接放普通棋子或用 `remind()` 追踪 HP。 |
| **D43** 先攻顺序重排 / 战斗开始前钩子 | 涉及全局先攻队列变更，由 DM 在先攻面板直接调整先攻值更直观安全。 |
| **D27** 打断施法并回滚资源 | 异步回滚已扣资源极易引入一致性 Bug；使用撤销栈（`Ctrl+Z`）或 DM 手动返还资源 + `hint()`。 |
| **D24** 移动事件总线 / 累计位移自动解除状态 | 依赖持续追踪拖拽路径，DM 在地图移动后手动移除状态或看 `remind()` 即可。 |
| **D35** 属性相克表覆盖 / `setDefensiveType` | 用现有 `setType()` / `typeMdfMod()` 处理绝大多数情况，极端例外走「单目标详算」。 |
| **D48** 历史掷骰 / 大失败计数 | 极低频（3 命中）；需要时在招式内用 `vars` 自建计数器。 |
| **D9** 内置状态「力竭」 | 极低频（5 命中）；如跑团需要直接在招式包声明为自定义 `statuses`。 |
| **D53** 能力属性互换 `swapStats` | 仅 1 命中，走「单目标详算」。 |
| **D57** 状态级能力变化等级变动幅度修正 | 仅 1 命中，在招式脚本调整 delta 或「单目标详算」。 |
| **D58** 状态级触及范围修正 | 仅 1 命中，地图上由 DM 直接目测触及距离。 |
| **D59** 状态级按双方状态标签比较的修正 | 仅 1 命中，用招式自定义函数实现。 |
| **D60** 忽略自身负面状态带来的攻击修正 | 仅 1 命中，用 `attackModifier` 或「单目标详算」。 |

### B. 暂缓、按实际跑团需求再议的低频候选 P2

- 仅剩 5 项低频候补（遇到真实卡表需求再考虑）：`D45` 受治疗修正聚合（4）、`D33` `onAnyCast`（4）、`D17` `onHealed`（2）、`D44` 治疗/护盾掷骰优劣势与暴击阈值（2）、`D54` 状态级攻击优劣势 `onAttackAdv/onAttackDis`（2）。

---

## 四、写自动招式时的快速决策树

1. **是纯数学 / 固定公式 / 查表吗？** → **自动化**（优先用 `src/factory.ts` 或 `functions` 自定义函数 / 共享 `.pfn.json`）。
2. **是跨多回合容易忘记的层数 / 冷却 / 定时结算 / 持久区域吗？** → **自动化**（`vars` / `status` / `cooldown` / `delay` / `zone`）。
3. **只是一句「下次 XX 优势」、剧情检定、看地图墙体或上述「明确不做」项吗？** → **不要硬写**，用 `hint()` 或 `remind()` 挂到「后续效果」面板交给 DM/PL 裁定。
4. **确实需要改动战斗管线内部规则吗？** → 先核对 [ai-move-prompt.md](./ai-move-prompt.md) 与 §一；若命中 §三.B 的暂缓候选且在真实跑团中高频出现，再提给主仓库补内核 API。

---

## 五、给 DM 的三个好习惯

- 遇到**规则极其复杂的自定义/高环招式**：自动化它 **80%–90% 的高频数学与状态**，剩下 10% 用 `params` 开关 + `hint()` / `remind()` 交给人类收尾。
- 遇到**临时剧情裁定或暗调数值**：直接打开 **`单目标详算`（`Ctrl/⌘+5`）** 手调修正或填自定义数值，不必为了单次例外去改招式代码。
- 遇到**改名招式**：在自动卡「自定义法表」填好「招式原名」，导入时即可自动匹配并复用官方/用户招式库。
