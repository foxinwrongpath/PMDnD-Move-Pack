# PMDnD-Move-Pack 文档索引

| 文档 | 维护方式 | 说明 |
| --- | --- | --- |
| [ai-move-prompt.md](./ai-move-prompt.md) | **从主仓库同步**（勿手动修改） | 招式程序 `MoveProgram`（`schema: 2`）、内置函数、事件钩子、`aim` 瞄准与沙箱限制 |
| [move-pack-spec.md](./move-pack-spec.md) | 与主仓库同步 | `.pmove-pack.json` 目录结构、字段约定、稳定 `id` 命名与 API 边界 |
| [manual-boundary.md](./manual-boundary.md) | 与主仓库同步 | 自动招式与人工裁定边界清单（什么时候用 `remind()` / `hint()`） |
| [gap-audit-log.md](./gap-audit-log.md) | 审计记录 | 跨批次招式缺口汇总（已完成 971/971 招全量审计，65 批去重归纳 `D1–D60`），按批次索引至 `gap-reports/` |
| [gap-audit-prompt.md](./gap-audit-prompt.md) | 审计模板 | 用于分批审查《招式手册》与引擎能力缺口的提示词模板 |
| [batch-generation-plan.md](./batch-generation-plan.md) | 批量生成计划 | 971 招分批生成总体计划（Phase 0 → 试跑 → 主体循环 → 发布） |
| [gen/CONVENTIONS.md](./gen/CONVENTIONS.md) | 批量生成约定 | 已确认默认项、id/manifest 规则、lint 约束、常见运行时坑与省 Token 写作守则 |
| [gen/PROGRESS.md](./gen/PROGRESS.md) | 批量生成进度 | 批次进度表与 971 招覆盖统计（M1 `batch-00` 已完成） |
| `gap-reports/` | 审计明细 | 各批次单招式缺口审计报告（`batch-2026-12-31-*.md`，**批量写招式时勿全量读取**） |
| `gen/` | 生成产物 | `parsed.json`（手册解析快照）、`move-ids.json`（冻结 id 映射）、`manifest.json`（971 条主数据）、`coverage-report.md` / `coverage-status.md` |
