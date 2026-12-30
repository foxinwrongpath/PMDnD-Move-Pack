# PMDnD-Move-Pack 编写指南（AGENTS）

在本仓库新增或修改招式、房规包或共享函数前，请先阅读：

1. [docs/ai-move-prompt.md](docs/ai-move-prompt.md) — 招式程序 `MoveProgram`（`schema: 2`）、内置函数、上下文变量、事件钩子与沙箱限制（从主仓库 `PMDnD-Calculator` 同步，**请勿手动修改该文件**）。
2. [docs/move-pack-spec.md](docs/move-pack-spec.md) — 目录结构、`.pmove-pack.json` 格式、稳定 `id` 命名规范、校验与发布流程。
3. [docs/manual-boundary.md](docs/manual-boundary.md) — 自动招式与人工裁定边界清单（什么该自动化、什么该用 `remind()` / `hint()` 交给人类）。

## 必须遵守的约定

- **只用已列出的内置函数与变量**，不要臆造未在 `docs/ai-move-prompt.md` 中出现的 API。
- **优先使用 `src/factory.ts` 的参数化工厂**（`makeAttackMove` / `makeSaveMove` / `makeBuffMove` / `makeEnvMove` / `makeReactionMove`），复合公式或模式切换优先用自定义函数 / 共享函数解决。
- **稳定命名空间 `id`**：官方包使用 `official.<slug>`，房规包使用 `hb.<group>.<slug>`，发版后禁止随意更改已有 `id`。
- **提交前必须通过**：`npm run check`（`typecheck` + `validate` + `build`）。
