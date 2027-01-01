# 批量生成约定（Phase 0 冻结）

> 本文件记录 `docs/batch-generation-plan.md` 中待拍板项的**已确认默认值**与工具链用法。
> 后续批次一律按本约定执行；需要变更时先改本文件再改代码。

## 一、已确认的默认项

| # | 事项 | 约定 |
| --- | --- | --- |
| 1 | 包结构 | **单包** `official-moves.pmove-pack.json`；源码按批次文件 `src/packs/official/batches/batch-NN.ts` 隔离，`src/packs/official/index.ts` 汇总 |
| 2 | PP 消耗换算 | `costPP = ring × 30`，0 环戏法为 0（与既有 26 式一致） |
| 3 | 已弃用招式 | 不入包，`manifest.json` 标记 `excluded` 并写明理由（3 个：光墙（弃用版本）、反射壁（弃用版本）、极光幕（弃用版本）） |
| 4 | 特殊招式 | 正常入库（千变万花：传奇动作、投掷：传奇动作） |
| 5 | ID slug | 既有 26 式保留原英文 id；其余 945 招统一用**拼音 kebab-case**（`pinyin-pro`，无音调），形如 `X（X）` 的重复别名括注只取主名。一次性冻结于 `docs/gen/move-ids.json`，**发版后只增不改**。1 组拼音冲突已消歧：`碉堡 → official.diao-bao-2`（`掉包 → official.diao-bao`） |
| 6 | 批次大小 | 默认 20 招/批；含 4 个以上 L2/L3 重招时拆成 10–15 招 |
| 7 | L3 边界招 | 仍生成条目（核心数学自动 + `hint()`/`remind()` 交人工） |

## 二、ID 与 manifest 规则

- `docs/gen/move-ids.json`：`{ version, count, ids: { 招式名: official.<slug> } }`，由 `node scripts/gen-move-ids.mjs` 维护；已有条目永不覆盖。
- `docs/gen/manifest.json`：971 条主数据，字段 `{ name, source, chapter, id, batch, tier, status, notes, existing }`。
  - `status` 流转：`pending` → `generated`（代码已写、校验通过）→ `verified`（人工抽检通过）/ `excluded`（仅 L4，必须写 `notes` 理由）。
  - 既有 26 式：`existing: true`, `status: verified`, `batch: "existing"`。
  - 每批生成后更新本条目的 `batch`（如 `batch-01`）、`tier`（L1–L3）、`status` 与 `notes`（歧义/欠自动化之处）。
- 手册源目录仅本机存在（`C:/Games/跑团/pmdnd/招式md/单招式`），生成时读 `docs/gen/parsed.json` 快照即可，不依赖本机路径。

## 三、每批必须满足的检查

1. `npm run check`（typecheck + validate[含 API lint] + build）全绿。
2. `node scripts/coverage.mjs` 无错误、无 meta 不一致警告。
3. `meta`（`ring` / `power` / `elemType` / `psType`）与 `parsed.json` 推导值一致；`costPP = ring × 30`。
4. 命名与文案：
   - `id` 取 `move-ids.json` 对应值，不改写；
   - `name` 与手册招式名逐字一致；
   - `description` 用中文简述核心效果与关键环位特例；自动化未覆盖的规则写进 `hint()` 并在 manifest `notes` 标注。

## 四、API 静态检查（`src/api-lint.ts`）

`npm run validate` / `node scripts/check-move-api.mjs` 会对每个招式执行：

- **标识符白名单**：脚本里引用的自由标识符必须属于 内置函数 / 上下文绑定 / `api` `ctx` / 参数 / `functions` 函数名 / `vars` 表 / 安全 JS 内置（Math、JSON、Object、Array、Number、String、Boolean、Map、Set 等），否则报错。
- **字面量校验**：
  - `status` / `refreshStatus` / `tickStatus` / `statusMdfMod` / `statusBaseOf` / `removeStatus` / `statusConvertCheck` 的状态名必须是内置状态或本招式 `statuses` 里声明的状态；
  - `save` / `check` 的技能名必须是六属性或十八技能；
  - `damage` 的 `opts.type` 必须是伤害属性表之一（`heal`/`shield`/`statusDamage` 另允许 治疗/护盾）；
  - `delay(turns, "函数名")` 的字符串必须是本招式 `functions` 里定义的函数名；
  - `getVar` / `setVar` / `addVar` 的键必须是 `vars` 声明过的 key；
  - `resource` 的资源名必须是 `action/bonusAction/bonus/reaction/attackAction/attack/mov/pp/hp`。

## 五、工具链命令

| 命令 | 作用 |
| --- | --- |
| `node scripts/parse-moves.mjs [--src <目录>]` | 解析手册 md → `docs/gen/parsed.json` + `docs/gen/coverage-report.md` |
| `node scripts/gen-move-ids.mjs` | 增量冻结 id 映射 + 初始化/合并 `docs/gen/manifest.json` |
| `node scripts/check-move-api.mjs` | 单独运行 API 语义 lint（快速定位） |
| `node scripts/coverage.mjs [--strict]` | 覆盖率与 meta 一致性核对 → `docs/gen/coverage-status.md`；`--strict` 用于收尾验收 |
| `npm run check` | typecheck + validate（含 API lint）+ build |

## 六、与主仓库同步的 vendored 文件（Phase 0 已对齐）

- `src/ir.ts`、`src/script-scope.ts`、`src/validate.ts` 已同步至 `PMDnD-Calculator` 最新版（新增 `onAttackRolled`、`onConcentrationEnd`、`onAnyTurnStart`、`onRest`、`onStatusApplied` 事件；`incomingDamageMod`、`movMdfPerStack` 状态字段；全部 P2 内置函数与 `castStat`、`zone` 上下文绑定）。
- `src/builtin-names.ts` 增补 `ABILITY_NAMES` / `SKILL_NAMES` / `CHECK_SKILL_NAMES` 供 lint 使用；内置状态 53 项、伤害属性 23 项与主仓库核对一致。
- 主仓库更新上述文件或 `ai-move-prompt.md` 后，请同步更新本仓库对应文件并重跑 `npm run check`。

## 七、常见运行时坑与省 Token 写作守则

### 运行时必避坑
1. **`onConcentrationEnd` 必须加 `target.code === caster.code` 守卫**：运行时不会自动按持有者过滤该事件；不加守卫时，场上多名角色同持该状态（如「聚气」）时，一人断专注会触发其他人的处理器并产生重复日志。
2. **明确写明挥砍 / 穿刺 / 钝击的物理招式**：若目标可能拥有物理性相抗性/易伤，在 `damage()` 的 `opts` 中传入 `aspect: "挥砍" | "穿刺" | "钝击"`。
3. **默认 `stack: 0` 的持续型/进阶状态**：如 `剧毒`、`完全麻痹` 等，调用 `status()` 时显式传入层数（如 `status(t, "剧毒", 1)`）。

### 省 Token 批量写作法
1. **L1 招式一律用 `src/factory.ts`**（5–8 行配置），不要展开手写完整 `MoveProgram`。
2. **禁止全量读取 `gap-audit-log.md`（255KB）与 `gap-reports/`**：每批只读本批招式的 `parsed.json` 摘要、本文件与 `ai-move-prompt.md`。
3. **分档威力用查表代替长 `if-else`**：例如 `const p = [0, 55, 75, 90, 100, 110, 115][ring] ?? 55`。
4. **整批写完再跑 1 次 `npm run check`**：减少工具调用轮数，避免反复重发对话上下文。
