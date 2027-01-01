# PMDnD-Move-Pack

PMDnD 计算器的**独立招式包**：《招式手册》的批量自动化招式、房规/团内招式包与共享函数库。
独立维护、自动校验、按需发布——计算器**免重装软件即可更新招式**。

完整规范见 [docs/move-pack-spec.md](docs/move-pack-spec.md)。

## 与主仓库的关系

| | [PMDnD-Calculator](https://github.com/foxinwrongpath/PMDnD-Calculator)（主仓库） | 本仓库 |
| --- | --- | --- |
| 职责 | IR 规范、沙箱执行、内核 API、工厂契约、UI 与 `.pmove-pack.json` 导入导出 | 招式数据、参数化定义、共享函数库、版本发布与勘误 |
| 内容 | 30–50 个最高频核心招式开箱即用（`catalog/commonMoves.ts`） | 完整官方招式包（1959 式：手册招式 968 + 规则书法术 291 + 宝可梦特性与职业动作 700，覆盖 971 招、293 法术与 700 特性/职业动作）+ 房规示例包 + 共享函数集 |

包里每个招式都是合法的 `MoveProgram`（IR schema 2），通过主仓库同一套 `validateProgram()`
静态校验与 Acorn AST 沙箱检查，导入计算器招式库时零失败。

## 目录结构

```text
PMDnD-Move-Pack/
├── src/
│   ├── ir.ts                  # MoveProgram IR（vendored 自主仓库，唯一事实来源）
│   ├── factory.ts             # 参数化招式工厂（vendored）
│   ├── validate.ts            # 招式程序校验（vendored）
│   ├── validate-fns.ts        # 共享函数集校验
│   ├── script-scope.ts        # 脚本作用域约定（内置函数/上下文绑定/保留名）
│   ├── sandbox-check.ts       # Acorn AST 沙箱安全检查（vendored 校验子集）
│   ├── builtin-names.ts       # 内置状态名 / 伤害属性名单
│   ├── pack-types.ts          # .pmove-pack.json / .pfn.json 容器类型
│   ├── packs/
│   │   ├── official/          # 官方包：招式（cantrips / gen1–gen9 / supplement / special）、法术（spells/ring0–ring6）、特性（abilities/）、职业动作（class-actions/）
│   │   ├── examples/          # 示例招式包（迁移自计算器 presets.ts，18 个演示招式）
│   │   └── homebrew-example/  # 房规/团内示例包（演示参数、变量、自定义函数、自定义状态）
│   └── shared-functions/      # 可复用的跨招式自定义函数（导出为 .pfn.json）
├── docs/
│   ├── ai-move-prompt.md      # 从主仓库同步的 IR / 内置 API 速查（勿手动改）
│   ├── move-pack-spec.md      # 招式包规范
│   ├── manual-boundary.md     # 自动化与人工裁定边界
│   ├── gen/                   # 招式解析快照、冻结 ID、manifest、约定与 QA 报告
│   ├── gen-spells/            # 法术解析快照、spell-ids、manifest、约定与 QA 报告
│   └── gen-extras/            # 特性与职业动作解析快照、extra-ids、manifest、约定与 QA 报告
├── scripts/
│   ├── build-packs.mjs        # 打包生成 dist/*.pmove-pack.json 与 *.pfn.json
│   ├── validate-packs.mjs     # Schema + AST 安全 + 同名/ID 冲突 + 内置 API lint 校验
│   ├── parse-moves.mjs        # 解析手册 md → docs/gen/parsed.json
│   ├── gen-move-ids.mjs       # 生成冻结 id 映射与 manifest
│   ├── check-move-api.mjs     # 招式脚本内置 API/字面量静态检查
│   ├── coverage.mjs           # 招式覆盖率与 meta 一致性核对（--strict 收尾验收）
│   ├── parse-spells.mjs       # 解析规则书法术表 md → docs/gen-spells/
│   ├── classify-spells.mjs    # 重建法术难度分级（L1/L2/L3）
│   ├── coverage-spells.mjs    # 法术覆盖率与 meta 一致性核对（--strict 收尾验收）
│   ├── parse-extras.mjs       # 解析特性与职业动作索引 → docs/gen-extras/
│   ├── classify-extras.mjs    # 重建特性与职业动作难度分级（L1/L2/L3）
│   └── coverage-extras.mjs    # 特性与职业动作覆盖率核对（--strict 收尾验收）
├── dist/                      # 构建产物（GitHub Release 附件，不入库）
└── .github/workflows/
    ├── ci.yml                 # push / PR 自动校验
    └── release.yml            # 打 tag（vX.Y.Z）自动构建并发布 Release
```

## 快速开始

```bash
npm ci
npm run check    # = typecheck + validate + build
```

| 命令 | 作用 |
| --- | --- |
| `npm run validate` | 校验全部包：结构、semver、ID 前缀与冲突、脚本语法/沙箱 AST、自定义状态重名 |
| `npm run build` | 生成 `dist/*.pmove-pack.json` 与 `dist/*.pfn.json` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint:api` | 招式脚本内置函数/状态/技能/属性字面量静态检查 |
| `npm run coverage` | 招式 manifest 完整性与 meta 一致性核对（`-- --strict` 收尾验收） |
| `npm run coverage:spells` | 法术 manifest 完整性与 meta 一致性核对（`-- --strict` 收尾验收） |
| `npm run classify:spells` / `parse:spells` | 重建法术分级 / 重新解析法术手册 |
| `npm run coverage:extras` | 特性与职业动作 manifest 完整性与一致性核对（`-- --strict` 收尾验收） |
| `npm run classify:extras` / `parse:extras` | 重建特性与职业动作分级 / 重新解析索引 |
| `npm run parse` / `npm run ids` | 重新解析招式手册 / 重生成冻结 id 与 manifest（幂等） |

## 如何新增招式

1. 选合适的文件：官方招式按《招式手册》章节归档在 `src/packs/official/` 下
   （`cantrips.ts`、`gen1.ts`~`gen9.ts`、`supplement.ts`、`special.ts`），
   并在 `src/packs/official/index.ts` 注册。房规包则复制 `homebrew-example/` 自建目录。
2. 常规招式优先用参数化工厂（`src/factory.ts`）：几行数据配置生成标准 `MoveProgram`，
   支持按环位缩放威力/段数/层数/击退、命中状态、反伤、联携附伤等。
3. 特殊招式手写 `MoveProgram`（参考 `homebrew-example`：参数、变量、自定义函数、
   自定义状态、回合/反应事件）。
4. **ID 全球稳定**：官方包 `official.<kebab-case-slug>`，房规包 `hb.<author>.<slug>`；
   发版后只改 `name` 不改 `id`（计算器按 `id` upsert 更新、按 `name`/`originName` 匹配角色招式）。
5. 本地 `npm run check` 通过后再提交；CI 会在 push / PR 时重复校验。

## 共享函数（.pfn.json）

`src/shared-functions/index.ts` 维护跨招式复用的纯计算函数（升环威力、多段递减威力等），
构建为 `dist/official-functions.pfn.json`。容器格式：

```json
{
  "format": "pmdnd-move-functions",
  "version": 1,
  "setName": "PMDnD 官方共享函数集",
  "setVersion": "1.0.0",
  "functions": [{ "name": "升环威力", "params": ["base", "ring", "baseRing", "step"], "code": "return ..." }]
}
```

## 发布与导入

- 当前官方包版本：`official-moves` **v2.2.0**（1959 式 = 手册招式 968 + 规则书法术 291 + 宝可梦特性与职业动作 700）。
- 推送 `vX.Y.Z` tag → GitHub Actions 自动校验、构建，并把 `dist/official-*.json` 附到 Release
  （tag 与包内 `packVersion` 不一致时给出警告）。
- 用户在计算器「招式库 → 导入 `.pmove-pack.json`」：整包信任确认显示包名与招式数量，
  确认后按 `id` upsert 写入本地招式库；包内自定义状态自动注册（不覆盖内置状态）。

## License

[AGPL-3.0](LICENSE)（与主仓库一致）