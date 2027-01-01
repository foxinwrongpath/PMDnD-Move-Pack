# PMDnD-Move-Pack 文档索引

> 当前官方包版本：**`official-moves` v2.2.0**（共 **1,959** 式：手册招式 968 + 规则书法术 291 + 宝可梦特性与职业动作 700）。

## 核心规范与约定

| 文档 | 维护方式 | 说明 |
| --- | --- | --- |
| [ai-move-prompt.md](./ai-move-prompt.md) | **从主仓库同步**（勿手动修改） | 招式程序 `MoveProgram`（`schema: 2`）、内置函数、事件钩子、`aim` 瞄准与沙箱限制 |
| [move-pack-spec.md](./move-pack-spec.md) | 与主仓库同步 | `.pmove-pack.json` 目录结构、字段约定、稳定 `id` 命名与 API 边界 |
| [manual-boundary.md](./manual-boundary.md) | 与主仓库同步 | 自动招式与人工裁定边界清单（什么时候用 `remind()` / `hint()`） |
| [gen/CONVENTIONS.md](./gen/CONVENTIONS.md) | 编写约定 | 招式 id/manifest 规则、lint 约束与常见运行时坑 |
| [gen-spells/CONVENTIONS.md](./gen-spells/CONVENTIONS.md) | 编写约定 | 规则书法术 meta/PP/伤害写法约定 |
| [gen-extras/CONVENTIONS.md](./gen-extras/CONVENTIONS.md) | 编写约定 | 无环位（`ring: 0`）宝可梦特性与职业动作编写约定 |

## 验收报告

| 文档 | 对应版本 | 说明 |
| --- | --- | --- |
| [gen/QA-REPORT.md](./gen/QA-REPORT.md) | v2.0.0 | 968 式手册招式 QA 与主仓库 headless 导入回归报告（`added 968 / failed 0`） |
| [gen-spells/QA-REPORT.md](./gen-spells/QA-REPORT.md) | v2.1.0 | 293 个规则书法术表 QA 与严格覆盖验收 |
| [gen-extras/QA-REPORT.md](./gen-extras/QA-REPORT.md) | v2.2.0 | 700 条宝可梦特性与职业动作 QA 与三项严格覆盖验收 |

## 校验与冻结数据目录（脚本依赖，勿删）

| 目录 | 文件 |
| --- | --- |
| `gen/` | `parsed.json`、`move-ids.json`、`manifest.json`、`coverage-report.md`、`coverage-status.md` |
| `gen-spells/` | `parsed.json`、`spell-ids.json`、`manifest.json`、`coverage-report.md`、`coverage-status.md` |
| `gen-extras/` | `parsed.json`、`extra-ids.json`、`manifest.json`、`coverage-report.md`、`coverage-status.md` |
