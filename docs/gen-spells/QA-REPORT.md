# 规则书法术表 QA 与验收报告

> 生成范围：`C:/Games/跑团/pmdnd/法术md/单法术/*.md` 共 293 个法术（0–6 环）。
> 工具链：`docs/spell-batch-generation-plan.md`、`docs/gen-spells/CONVENTIONS.md`。

## 1. 工具链与分级

- `scripts/parse-spells.mjs`：解析 293 个 md → `parsed.json` / `spell-ids.json` / `manifest.json`。
- `scripts/classify-spells.mjs`：重建难度分级并写回 manifest + 生成 `tier-report.md`。
- `scripts/coverage-spells.mjs`：法术覆盖率与 meta 一致性核对，支持 `--strict`，输出 `coverage-status.md`。
- `scripts/coverage.mjs`：招式覆盖率核对已忽略 `official.spell.*`，避免与法术清单混淆。

分级结果（293）：**L1 27 / L2 145 / L3 121**；各环分布见 `tier-report.md`。

## 2. 生成结果

- 源码：`src/packs/official/spells/ring0.ts` ~ `ring6.ts`（共享 `kit.ts` 压缩样板），`src/packs/official/index.ts` 汇总。
- 新增法术 291 条（另有 圣火术/亡者丧钟 2 条沿用原稳定 ID 迁入 ring0）。
- 官方包规模：968 招式 + 291 新增法术 = **1259 个招式程序**；构建产物 `dist/official-moves.pmove-pack.json`。
- manifest：293 条全部非 pending（verified 2 / generated 291 / excluded 0）；`notes` 记录近似与人工裁定点。

## 3. 自动核验

| 检查 | 结果 |
| --- | --- |
| `npm run check`（typecheck + validate[含 API lint] + build） | 通过（1259 式 / 全部包 1278 式） |
| `npm run coverage -- --strict` | 通过：971/971（pending 0，meta 一致） |
| `npm run coverage:spells -- --strict` | 通过：293/293（pending 0，0 警告，meta 一致） |
| 一致性审计（死参数 / 死变量 / 孤立状态 / 占位词 / 空处理） | 0 项问题 |
| L3 边界型复核 | 121/121 均含 `hint()` 或 `remind()` |

## 4. 人工抽检建议

- L2 复杂状态/区域类（如 `火墙术`、`死云术`、`石化术`、`镜影术`、`心灵遥控`、`阳炎射线`）建议在计算器中实跑一次核对事件时机与层数。
- L3 边界型（预言/幻术/传送/创造/变形/召唤/位面）已按 `manual-boundary.md` 仅自动化可稳定计算部分，其余 `hint()` / `remind()` 明示交 DM。

## 5. 结论

293 个规则书法术已全部生成、通过校验与覆盖率核对，可被计算器导入；`official-moves` 包版本升至 **2.1.0**。
