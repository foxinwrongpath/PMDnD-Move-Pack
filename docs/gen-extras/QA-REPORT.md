# 宝可梦特性与职业动作 QA 与验收报告

> 生成范围：`C:/Games/跑团/pmdnd/宝可梦特性与职业动作md` 共 700 条（宝可梦特性 230 + 职业动作与特性 470）。
> 约定与工具链：`docs/gen-extras/CONVENTIONS.md`、`docs/gen-extras/tier-report.md`、`scripts/*-extras.mjs`。

## 1. 工具链与分级

- `scripts/parse-extras.mjs`：解析索引与单条 md → `parsed.json` / `extra-ids.json` / `manifest.json`。
- `scripts/classify-extras.mjs`：重建难度分级并写回 manifest + 生成 `tier-report.md`。
- `scripts/coverage-extras.mjs`：覆盖率与 meta/ID 一致性核对，支持 `--strict`，输出 `coverage-status.md`。

分级结果（700）：**L1 33 / L2 573 / L3 94**；分类归档见 `coverage-report.md`。

## 2. 生成结果

- 源码：`src/packs/official/abilities/abilities.ts`（宝可梦特性 230 条）与 `src/packs/official/class-actions/*.ts`（职业动作与特性 470 条，按职业归档），共享样板压缩于 `src/packs/official/extras-kit.ts`，由 `src/packs/official/index.ts` 汇总。
- 官方包规模：968 手册招式 + 291 新增法术 + 700 特性/职业动作 = **1959 个招式程序**；构建产物 `dist/official-moves.pmove-pack.json`（`packVersion` v2.2.0）。
- manifest：700 条全部非 pending（generated 700 / pending 0 / verified 0 / excluded 0）；`notes` 记录每条实现要点与近似裁定点。
- 全部条目按每批 20 条逐条手工数值实现（`extras-01` ~ `extras-35`），进度见 `PROGRESS.md`。

## 3. 自动核验

| 检查 | 结果 |
| --- | --- |
| `npm run check`（typecheck + validate[含 API lint] + build） | 通过（官方 1959 式 / 全部包 1978 式） |
| `npm run coverage -- --strict` | 通过：971/971（pending 0，meta 一致） |
| `npm run coverage:spells -- --strict` | 通过：293/293（pending 0，meta 一致） |
| `npm run coverage:extras -- --strict` | 通过：700/700（pending 0，meta 一致） |
| 校验器规则 | 每条均通过 schema 2 结构、沙箱 AST、同一包内 id 唯一、参数名合法、状态名与内置/自定义一致、内置 API lint |

## 4. 实现约定与人工边界

- 主动/被动可数值化条目：用 `damage` / `heal` / `shield` / `status` / `attrMod` / `nextAttackMod` / `resource` / `zone` / `env` 与对应事件钩子（`onBeforeAttack` / `onAttacked` / `onDamageIncoming` / `onDamaged` / `onTurnStart` / `onAnyTurnStart` / `onDealtCrit` / `onDeath` / `onConcentrationEnd` / `onStatusApplied` / `onRest` 等）逐条实现。
- 依赖 DM 裁定、跨卡变形、创造物品、长时剧情效果等：保留原文关键数值于 `desc`，并以 `hint()` / `remind()` 标注人工处理点。
- 无环位特性统一 `ring: 0 / costPP: 0 / elemType: 无属性 / psType: 物理`；带环位/PP/次数限制的条目按原文写入 `meta.ring` / `meta.costPP` / `meta.maxCharge` / `meta.chargeAt`，并与 manifest 一致。

## 5. 结论

- 700/700 条全部生成并通过 `npm run check` 与三项严格覆盖核对；官方包版本升至 **v2.2.0**。
