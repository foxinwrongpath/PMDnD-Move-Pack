# 招式包批量生成计划

> 目标：将《招式手册》全部 971 个招式（`C:\Games\跑团\pmdnd\招式md\单招式\*.md`）分批生成为合法的 `MoveProgram`（IR schema 2），进入官方招式包并通过 `npm run check`，最终发布 `official-moves` v2.0.0。

---

## 一、现状基线

| 项 | 现状 |
| --- | --- |
| 手册源文件 | 971 个 `.md`；结构固定：frontmatter（章节/类型/施法资源/施法距离/法术成分/持续时间/施法关键属性）+ 「2环/3环…」分环正文 |
| 章节分布 | 补充招式 148、第一世代 140、第四世代 102、第三世代 98、第八世代 94、第五世代 85、第二世代 76、第九世代 69、第七世代 57、第六世代 52、种族戏法 45、已弃用 3、特殊 2 |
| 已有招式 | official 31 式（既有 26 式 + M1 试跑 `batch-00` 5 式） |
| 引擎 API | 已随 971 招审计落地 17/17 P1 + 25 项 P2（含 `D6/D16/D23/D28/D39/D46/D49/D50`）；剩 18 项 P2（12 项明确不做 + 5 项低频候补）按 `manual-boundary.md` 用 `hint()` / `remind()` 收口 |
| 校验能力 | `npm run check` = typecheck + validate（语法/AST 沙箱/API 白名单 lint/字面量校验/meta/目标规则）+ build |
| 缺口审计 | `gap-audit-log.md` 已完成 **971/971** 招全量审计（65 份 batch 报告，去重归纳 `D1–D60`） |

---

## 二、总体策略

1. **一个招式一个条目**：971 招全部入库（含复杂到只能 `hint()`/`remind()` 的边界招），保证招式库对手册完整覆盖；仅「已弃用招式」默认排除并在 manifest 记录理由。
2. **先分类后生成**：每招按 `manual-boundary.md` 决策树打 L1–L4 等级（见 §四），不同等级套不同模板，避免硬写复杂规则。
3. **批次隔离、可回滚**：每批产物独立文件 `batches/batch-NN.ts`，一批一个 commit，失败不影响其他批；`index.ts` 汇总既有 26 式 + 全部批次。
4. **手册原文为准**：每招生成前先解析出结构化摘要（环位/威力/层数/豁免/目标/距离），生成后逐项核对；拿不准的规则宁可写 `hint()` 也不瞎自动化。
5. **先修工具再批量跑**：Phase 0 先把「解析、API 白名单 lint、覆盖率核对」三件工具做出来，后续每批都靠机器把关。

---

## 三、目录与数据结构设计

```text
src/packs/official/
├── index.ts                  # 汇总 既有 6 类 + batches/*（不改已有 26 式的 id）
├── cantrips.ts ...           # 既有 26 式，保持不动
└── batches/
    ├── batch-01.ts           # export const BATCH_01: MoveProgram[] = [...]
    ├── batch-02.ts
    └── ...
docs/gen/
├── manifest.json             # 971 条主数据（见下）
├── move-ids.json             # name → id 冻结映射（发版后只增不改）
├── PROGRESS.md               # 批次进度表（批号/章节/招数/状态/commit）
scripts/
├── parse-moves.mjs           # 解析 971 个 md → docs/gen/parsed.json
├── check-move-api.mjs        # AST 静态 API 白名单 + 字面量校验
└── coverage.mjs              # 覆盖率 + meta 一致性核对
```

`manifest.json` 每条记录：

```json
{
  "name": "喷射火焰",
  "source": "喷射火焰.md",
  "chapter": "第一世代",
  "id": "official.flamethrower",
  "batch": "batch-01",
  "tier": "L2",
  "status": "generated",
  "notes": "6 环灼伤即时结算用 tickStatus；严重灼伤波及走 hint",
  "existing": false
}
```

`status` 流转：`pending` → `generated` → `verified` / `excluded`。

---

## 四、招式分级（L1–L4）

| 等级 | 特征 | 写法 | 预期占比 |
| --- | --- | --- | --- |
| **L1 标准型** | 纯直伤、直伤+豁免+状态、纯治疗/护盾/能力修正、简单天气场地 | 直接用 `src/factory.ts` 的 `makeAttackMove` / `makeSaveMove` / `makeBuffMove` / `makeEnvMove`，几行数据 | ~35% |
| **L2 组合型** | 多环位分支/分档威力、多段、params 模式切换、联携反伤、vars/冷却、反应事件、zone/aura、`delay`、自定义状态/函数 | 手写 `MoveProgram`（内联 `functions`，不依赖 `.pfn.json` 引用） | ~45% |
| **L3 边界型** | 核心数学/易忘状态自动算，地图 LOS、变形复制、跨卡等按 `manual-boundary.md` 用 `hint()`/`remind()` 或 params 开关收尾 | 模板 + hint/remind | ~15% |
| **L4 排除** | 已弃用、重复别名、无法给出有意义行为 | 不产出招式，manifest 记 `excluded` + 理由 | ~5%（以 1% 计） |

> 注：L4 仅限「已弃用招式」等明确不做的；2 个「特殊招式」需单独确认是否入库。

---

## 五、Phase 0：工具链与基线冻结（必做，约 1 个工作日）

1. **解析脚本** `scripts/parse-moves.mjs`
   - 读取源目录，产出 `docs/gen/parsed.json`（每招：frontmatter 全字段 + 各环正文纯文本 + 首个出现环位、首环威力、属性、相性、各环威力/层数/豁免的结构化提取，提取不到时保留原文）。
   - 同时输出 `docs/gen/coverage-report.md`：章节统计、与现有 26 式重名清单、解析失败清单。
2. **冻结 ID 映射** `docs/gen/move-ids.json`
   - 971 招一次性生成 slug：优先宝可梦官方英文招式名 kebab-case，缺省回退拼音；重名/slug 冲突人工消歧。
   - 现有 26 式复用已有 id（不改）；映射冻结，发版后只增不改。
3. **增强静态校验** `scripts/check-move-api.mjs`（并入 `npm run validate` 之前）
   - 用 acorn 对每个 handler / function 做作用域感知遍历：凡被调用或引用的自由标识符必须属于「内置函数 ∪ 上下文绑定 ∪ 参数 ∪ vars ∪ 本招式函数」，否则报错（拦截虚构 API）。
   - 字面量校验：`status()` 等状态名必须是内置状态或本招式 `statuses` 声明；`save()` 技能名必须在六属性/技能清单内；`damage({ type })` 必须在属性表内。
   - 禁止沙箱禁用语法（与主仓库一致）。
4. **覆盖率脚本** `scripts/coverage.mjs`
   - 核对 manifest 971 条状态；每个已生成招式的 `meta`（环位/首环威力/属性/相性）与 parsed.json 一致；id 唯一且前缀正确；L4 必须有理由。
5. **拍板约定**（见 §九），写入 `docs/gen/CONVENTIONS.md`。
6. **基线校验**：在改动前跑一次 `npm run check`，记录耗时与输出作为对照。

---

## 六、试跑批（批次 0，5 招，约半个工作日）

从「未覆盖 + 各等级均有」中挑 5 招试跑，验证整套流水线：

- 1 招 L1（如「撞击」类直伤，验证 factory）
- 2 招 L2（含升环分档 + 状态，如「喷射火焰」类）
- 1 招含 reactors/zone/delay 的复杂招（如「求雨」类）
- 1 招 L3 边界招（验证 hint/remind 写法）

试跑产出：批次模板、description/hint 文案风格定稿、`check-move-api.mjs` 补漏、每招耗时与 token 估算，然后进入主循环。

---

## 七、主体批次循环（约 45–55 批，每批 15–25 招）

> 批次划分：按章节顺序（戏法 → 第一世代 → … → 补充招式），每批 20 招；若某批含 ≥4 个 L2/L3 重招拆半。971 招 − 既有 26 ≈ 945 招 ÷ 20 ≈ **48 批**。

**每批标准作业流程（SOP）**：

1. **选批**：从 `manifest.json` 取下一批 `pending`；重名于既有 26 式的直接标记 `existing` 跳过。
2. **输入**：本批各招的 `parsed.json` 摘要 + 对应 `gap-reports`（若已审计）+ `ai-move-prompt.md` API 清单 + `manual-boundary.md`。
3. **逐招分类**：L1–L4 打标，列出拟用 API 清单；L3/L4 写明自动化与人工的切分点。
4. **生成代码**：写入 `src/packs/official/batches/batch-NN.ts`；优先复用已有 pattern；重复 ≥3 次的复合公式抽成招式内 `functions`（共享库仅作模板沉淀，招式不跨文件引用）。
5. **机器校验**：`node scripts/check-move-api.mjs` → `npm run check`，全绿才进下一步。
6. **语义核对**：逐招对照手册原文检查六项：环位威力/层数/豁免技能/目标与距离/PP/特殊条款；歧义处用 `hint()` 并在 manifest `notes` 记录。
7. **更新状态**：manifest 置 `generated`，`PROGRESS.md` 追加一行。
8. **提交**：`feat(official): batch-NN <章节>（N 招）`，一次一 commit；CI 必须通过。
9. **抽检**：每批由人工抽检 2 招（优先抽 L2/L3）；抽检发现问题回炉并补进 lint 或模板。

**节奏建议**：L1 密集批次（戏法/种族戏法/低世代）可 25–30 招；补充招式等复杂批次降到 10–15 招。每批可独立中断，未完成批次不进入 index.ts。

---

## 八、QA 与发布（收尾）

1. **全量核对**：`coverage.mjs` 输出 971/971 覆盖报表（existing + generated + excluded 分类计数）。
2. **一致性审查**：全部招式 id 唯一且 `official.*`；名称与手册逐字一致；description 风格统一；hint/remind 文案统一格式。
3. **重点复检**：随机抽 30 招 + 全部 L3 边界招人工复核；对照手册抽查 6 环特殊条款。
4. **集成验证（可选）**：若主仓库有 headless 回归，用 `dist/official-moves.pmove-pack.json` 跑一次导入回归。
5. **发布**：`packVersion` 1.0.0 → 2.0.0，更新 README（招式数量/范围），`npm run check`，打 tag `v2.0.0`，GitHub Release 附 dist 产物。
6. **勘误机制**：发版后 id 冻结，只改 `name`/`description`/误差修正，走 patch 版本（v2.0.1）。

---

## 九、待拍板约定（建议默认值）

| # | 事项 | 建议默认 |
| --- | --- | --- |
| 1 | 单包 `official-moves` 还是按章节拆多包 | **单包**（源码按 batch 文件隔离即可，971 招 JSON 约 2MB 可接受；导入一次完成） |
| 2 | PP 消耗换算 | `costPP = ring × 30`，0 环戏法为 0（与既有 26 式一致；手册无单独 PP 表时沿用） |
| 3 | 已弃用招式（3 个） | 默认 **excluded**，manifest 记理由；如需要可再补 |
| 4 | 特殊招式（2 个） | 先看原文，能映射则 L2/L3 入库 |
| 5 | ID slug 风格 | 宝可梦官方英文名 kebab-case，缺省拼音回退；一次性冻结 |
| 6 | 每批大小 | 默认 20 招（复杂批次 10–15） |
| 7 | L3 边界招是否也生成条目 | **生成**，核心给 hint/remind，保证招式库覆盖手册 |

---

## 十、风险与对策

| 风险 | 对策 |
| --- | --- |
| AI 虚构 API / 参数名 | `check-move-api.mjs` AST 白名单 lint + `validate` 双重拦截 |
| 状态/技能/属性字面量拼错 | 字面量白名单校验（Phase 0 落地） |
| 误读手册 6 环/特例条款 | 逐招原文核对 checklist + `notes` 记录歧义 + 人工抽检 |
| id 漂移导致覆盖更新错乱 | `move-ids.json` 一次性冻结 |
| 单批复杂度过高导致质量下降 | 批次大小可调 + L2/L3 拆分单独小批 + 失败批次不合并 |
| 大文件 diff 难审查 | 一批一文件一 commit；`index.ts` 只做汇总 |
| 共享函数被误当作跨招式引用 | 明确约定：招式内联 `functions`，`.pfn.json` 仅作模板素材 |

---

## 十一、里程碑

| 阶段 | 产出 | 验收 |
| --- | --- | --- |
| M0 工具就绪 | 解析/lint/覆盖率三脚本 + manifest + 冻结 id 映射 + 基线报告 | ✅ 已完成（`npm run check` 通过，解析 971/971） |
| M1 试跑批 | batch-00（5 招）+ 模板与规范定稿 | ✅ 已完成（`光剑斩 / 剧毒牙 / 三连踢 / 聚气 / 写生` 通过校验与抽检） |
| M2 主体完成 | batch-01…batch-NN，manifest 全部 `generated` | 覆盖 945/945（或含 excluded 说明） |
| M3 验收发布 | 全量核对 + 一致性审查 + v2.0.0 tag | `npm run check` + Release 产物可导入 |
