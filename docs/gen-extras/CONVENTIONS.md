# 宝可梦特性与职业动作编写约定（CONVENTIONS）

> 适用于 `src/packs/official/abilities/`（230 条，`official.ability.*`）与
> `src/packs/official/class-actions/`（470 条，`official.class.*`）。

## 1. 元数据（`meta`）约定

- **无环位（源数据 `环位: -1` 或缺省）**：统一写 `meta.ring: 0`、`meta.costPP: 0`；无明确属性时 `elemType: '无属性'`、`psType: '物理'`（或按正文写 `'特殊'`）。
- **明确 `PP` 字段**（如 `30 / 60 / 150 / 300`）：直接写入 `meta.costPP`。若 `costPP` 与 `ring * 30` 不一致，脚本按实际 PP 结算即可，并在 `manifest` 备注（`coverage-extras.mjs` 不强制校验 `costPP === ring * 30`）。
- **无 PP 但有使用次数/恢复限制**（如「每短休 1 次」「每长休熟练加值次」）：
  - 优先使用 `meta.maxCharge` + `meta.chargeAt`（`'short'` / `'long'`）；
  - 按环位缩放的次数使用 `meta.maxChargeByRing`；
  - 跨条目共享次数池使用 `meta.chargeGroup`；
  - 其他自定义资源（如「2 个土魔素」「气」「术法点」）在 `cast` 中用 `hint()` / `remind()` 提示 DM 扣除，或用 `vars` 计数。

## 2. 被动 / 触发型效果约定

- 宝可梦特性和职业特性多为**持续 / 触发型**，优先使用标准事件钩子：
  - 受击前 / 攻击前：`onAttacked` / `onBeforeAttack`
  - 伤害进入前 / 扣血后：`onDamageIncoming` / `onDamaged`
  - 掷骰后（只读）：`onAttackRolled`
  - 回合开始 / 任意生物回合开始：`onTurnStart` / `onAnyTurnStart`
  - 状态到期 / 专注结束 / 休息：`onStatusExpire` / `onConcentrationEnd` / `onRest`
- 被动反伤 / 治疗（如「粗糙皮肤」「雨盘」）应归 **L2**（而非 L1），在对应钩子里调用 `statusDamage` / `damage` / `heal`；无法精确判断触发条件的（如「接触攻击」「特定地形」）加 `hint()` 交 DM 确认。
- 纯规则 / 位移 / 视野 / 叙事类（如「无实体」3 倍移动力穿墙）归 **L3**：提供开关状态（若合适）+ 清晰的 `hint()` / `remind()` 说明。

## 3. 变量型威力与属性

- 类似「徒手攻击威力」「自选属性」「XX 属性伤害」的条目归 **L2**：
  - 威力/属性变化优先用 `params` 提供可填写字段（如 `威力` / `属性` / `等级`）并给出合理默认值；
  - 若需要 DM 现场查表（如武器/道具效果），直接用 `hint()` 输出规则摘要与当前参数计算结果。

## 4. 校验与验收命令

```bash
npm run parse:extras      # 重新解析 索引.json → docs/gen-extras/
npm run classify:extras   # 重建 L1/L2/L3 分级并输出 tier-report.md
npm run coverage:extras   # 核对 manifest / extra-ids / 包内注册一致性
npm run coverage          # 确认招式核对不受 official.ability.* / official.class.* 影响
npm run check             # typecheck + validate + build
```
