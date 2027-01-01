# PMDnD-Move-Pack 文档索引

| 文档 | 维护方式 | 说明 |
| --- | --- | --- |
| [ai-move-prompt.md](./ai-move-prompt.md) | **从主仓库同步**（勿手动修改） | 招式程序 `MoveProgram`（`schema: 2`）、内置函数、事件钩子、`aim` 瞄准与沙箱限制 |
| [move-pack-spec.md](./move-pack-spec.md) | 与主仓库同步 | `.pmove-pack.json` 目录结构、字段约定、稳定 `id` 命名与 API 边界 |
| [manual-boundary.md](./manual-boundary.md) | 与主仓库同步 | 自动招式与人工裁定边界清单（什么时候用 `remind()` / `hint()`） |
| [gap-audit-log.md](./gap-audit-log.md) | 历史审计存档 | 971/971 招全量缺口审计汇总（`D1–D60`，65 批去重记录） |
| [batch-generation-plan.md](./batch-generation-plan.md) | 历史计划（已完成） | 971 招分批生成总体计划（已达成 v2.0.0 发布） |
| [spell-batch-generation-plan.md](./spell-batch-generation-plan.md) | 计划（已完成） | 293 个规则书法术表批量生成计划、分级与验收 |
| [gen-spells/CONVENTIONS.md](./gen-spells/CONVENTIONS.md) / [PROGRESS.md](./gen-spells/PROGRESS.md) / [QA-REPORT.md](./gen-spells/QA-REPORT.md) | 生成约定与验收 | 法术 meta/PP/伤害写法约定、批次进度与 QA 结果 |
| `gen-spells/` | 生成与校验数据 | `parsed.json`、`spell-ids.json`（冻结法术 id）、`manifest.json`（293 条）、`tier-report.md` 与覆盖率报告 |
| [gen/QA-REPORT.md](./gen/QA-REPORT.md) | 验收报告 | v2.0.0 QA 收尾与主仓库 headless 导入回归报告（968 式 `added 968 / failed 0`） |
| [gen/CONVENTIONS.md](./gen/CONVENTIONS.md) | 编写约定 | id/manifest 规则、lint 约束与常见运行时坑 |
| [gen/PROGRESS.md](./gen/PROGRESS.md) | 历史进度（已完成） | 批次生成历史进度表与 971 招覆盖统计（已归档至 `src/packs/official/` 12 个章节文件） |
| `gen/` | 招式生成与校验数据 | `parsed.json`、`move-ids.json`、`manifest.json`、`coverage-report.md` / `coverage-status.md` |
| `gen-spells/` | 法术表生成与校验数据 | `parsed.json`、`spell-ids.json`、`manifest.json`、`tier-report.md`、`coverage-report.md` |
| [gen-extras/QA-REPORT.md](./gen-extras/QA-REPORT.md) | 验收报告 | 700 条宝可梦特性与职业动作生成结果与三项严格覆盖核验（v2.2.0） |
| [gen-extras/CONVENTIONS.md](./gen-extras/CONVENTIONS.md) / [PROGRESS.md](./gen-extras/PROGRESS.md) / [tier-report.md](./gen-extras/tier-report.md) | 生成约定、进度与分级 | 无环位特性/职业动作约定、35 批进度与 L1/L2/L3 分级 |
| `gen-extras/` | 特性与职业动作数据 | `parsed.json`、`extra-ids.json`、`manifest.json`、`tier-report.md`、`CONVENTIONS.md`、`coverage-report.md` |
