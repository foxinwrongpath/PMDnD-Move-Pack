# PMDnD-Move-Pack 文档索引

| 文档 | 维护方式 | 说明 |
| --- | --- | --- |
| [ai-move-prompt.md](./ai-move-prompt.md) | **从主仓库同步**（勿手动修改） | 招式程序 `MoveProgram`（`schema: 2`）、内置函数、事件钩子、`aim` 瞄准与沙箱限制 |
| [move-pack-spec.md](./move-pack-spec.md) | 与主仓库同步 | `.pmove-pack.json` 目录结构、字段约定、稳定 `id` 命名与 API 边界 |
| [manual-boundary.md](./manual-boundary.md) | 与主仓库同步 | 自动招式与人工裁定边界清单（什么时候用 `remind()` / `hint()`） |
| [gap-audit-log.md](./gap-audit-log.md) | 审计记录 | 跨批次招式缺口汇总（已审计 165/971 个招式），按批次索引至 `gap-reports/` |
| [gap-audit-prompt.md](./gap-audit-prompt.md) | 审计模板 | 用于分批审查《招式手册》与引擎能力缺口的提示词模板 |
| `gap-reports/` | 审计明细 | 各批次单招式缺口审计报告（`batch-2026-12-31-*.md`） |
