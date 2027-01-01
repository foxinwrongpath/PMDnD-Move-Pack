# 规则书法术表批量生成计划

> 目标：将《龙与地下城》规则书法术表（`C:/Games/跑团/pmdnd/法术md/单法术/*.md`）全部 293 个法术生成为合法的 `MoveProgram`（IR schema 2），并入 `official-moves` 包通过 `npm run check`、`coverage` 与 `coverage:spells`。
> 本计划承接 [batch-generation-plan.md](./batch-generation-plan.md) 的招式批量生成经验，沿用既有约定与校验工具链。

---

## 一、现状基线

| 项 | 现状 |
| --- | --- |
| 法术源文件 | 293 个 `.md`，环位 0–6；字段固定：章节 / 类型 / 施法资源 / 施法距离 / 法术成分 / 持续时间 |
| 解析快照 | `docs/gen-spells/parsed.json`（由 `scripts/parse-spells.mjs` 生成） |
| 冻结 ID | `docs/gen-spells/spell-ids.json`：新法术统一 `official.spell.<拼音 kebab>`；自《招式手册》迁入的 `圣火术`、`亡者丧钟` 沿用 `official.sheng-huo-shu` / `official.wang-zhe-sang-zhong` |
| 主数据 | `docs/gen-spells/manifest.json`：293 条（verified 2 / pending 291） |
| 目标源码 | `src/packs/official/spells/ring0.ts` ~ `ring6.ts`，导出 `SPELL_RINGn_MOVES`，已由 `src/packs/official/index.ts` 汇总 |
| 难度分级 | `scripts/classify-spells.mjs` 重建并输出 `docs/gen-spells/tier-report.md`：**L1 27 / L2 145 / L3 121** |
| 校验 | `npm run check`（typecheck + validate[含 API lint] + build）；`npm run coverage`（971 招）；`npm run coverage:spells`（293 法，支持 `--strict`） |

---

## 二、分级口径（重建后的难度分级）

| 等级 | 含义 | 规模 | 实现策略 |
| --- | --- | --- | --- |
| **L1 模板型** | 单体/简单范围的直接伤害、治疗、护盾，纯数值可套模板 | 27 | 套标准豁免/攻击/治疗/护盾模板（可复用 `src/factory.ts` 或紧凑本地模板） |
| **L2 复合型** | 状态、专注、区域、多段、条件分支、多轮触发、反应、增益/减益等 | 145 | 手写 cast + 事件钩子（`onTurnStart` / `onAnyTurnStart` / `onAttacked` / `onConcentrationEnd` / `onStatusExpire` 等），无法自动化的交 `hint()` / `remind()` |
| **L3 边界型** | 预言、幻术、传送、创造、变形、复活、召唤、位面与剧情/系统级效果 | 121 | 核心数值（如有）自动化 + `hint()` / `remind()`；跨卡/系统级效果一律交 DM |

分级为**实现复杂度**而非规则强弱；所有 293 个法术均生成条目（含 L3 仅提示类），保证手册完整覆盖。

---

## 三、约定（详见 `docs/gen-spells/CONVENTIONS.md`）

1. **单包、按环分文件**：`src/packs/official/spells/ringN.ts`，不改动既有招式文件；`index.ts` 已汇总 7 个环文件。
2. **稳定 ID**：一律取 `spell-ids.json` 冻结值，发版后只增不改；`name` 与法术名逐字一致。
3. **meta 口径**：
   - `ring` = 解析环位；
   - `power` = 解析 `basePower`（无威力法术写 `0`）；
   - `elemType` / `psType` = 解析值（无属性/纯治疗法术省略）；
   - `costPP = ring × 30`（0 环为 0）；特殊例外在 manifest 标 `costPPCustom`。
4. **伤害写法**：
   - 豁免类：`damage(t, p, { type, aspect?, modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })`；
   - 攻击类：`damage(t, p, { type, aspect?, ... })`，默认按 `meta.psType` 取攻防（特殊 → 特攻/特防，物理 → 物攻/物防）；
   - 手册注明「物理（特攻）」时传 `{ attack: "特攻", def: "物防" }`；
   - 法术后端属性、性相照解析值；物理法术的手册明确性相（挥砍/穿刺/钝击）传 `aspect`。
5. **升环**：所有自定义分档/线性公式必须传 `upcastBonus: false`，避免运行时默认 +10 重复叠加。
6. **专注/状态**：
   - `onConcentrationEnd` 必须加 `target.code === caster.code` 守卫；
   - 动态持续状态须写清层数或回合；自定义状态不得与内置状态同名；
   - 范围/区域/位移/召唤/幻象等地图与系统级细节用 `hint()`，持续效果用 `remind()`。
7. **禁止事项**：不使用未在 `docs/ai-move-prompt.md` 出现的 API；参数名/变量名/函数名不得与保留绑定冲突；避免 `arr[i % arr.length]` 这类沙箱不允许的计算成员访问（改用条件表达式）。

---

## 四、批次拆分

按环位分 7 个源码文件；实际生成按环顺序推进，每批约 15–20 个法术：

| 批次 | 文件 | 范围 | 数量 | 预计重点 |
| --- | --- | --- | --- | --- |
| spell-00 | `ring0.ts` | 0 环（续：27 个 pending + 2 已迁入） | 29 | 戏法：直伤/简易辅助/边界 |
| spell-01 | `ring1.ts` | 1 环上半 | ~20 | 直伤、治疗、反应、状态 |
| spell-02 | `ring1.ts` | 1 环下半 | ~20 | 专注、控制、幻术/侦测边界 |
| spell-03 | `ring1.ts` | 1 环收尾 | ~21 | 混合 |
| spell-04 | `ring2.ts` | 2 环上 | ~20 | 状态、区域、增益 |
| spell-05 | `ring2.ts` | 2 环中 | ~18 | 混合 |
| spell-06 | `ring2.ts` | 2 环下 | ~17 | 混合 |
| spell-07 | `ring3.ts` | 3 环上 | ~16 | 群体、反应、召唤/区域 |
| spell-08 | `ring3.ts` | 3 环中 | ~16 | 混合 |
| spell-09 | `ring3.ts` | 3 环下 | ~15 | 混合 |
| spell-10 | `ring4.ts` | 4 环上 | ~15 | 控制、区域、变形/位面边界 |
| spell-11 | `ring4.ts` | 4 环下 | ~15 | 混合 |
| spell-12 | `ring5.ts` | 5 环上 | ~14 | 高阶范围、复活、创造 |
| spell-13 | `ring5.ts` | 5 环中 | ~14 | 混合 |
| spell-14 | `ring5.ts` | 5 环下 | ~13 | 混合 |
| spell-15 | `ring6.ts` | 6 环上 | ~15 | 高阶区域、连锁、禁制 |
| spell-16 | `ring6.ts` | 6 环下 | ~15 | 收尾 + QA |

> 最终各环实际数量以 `manifest.json` 为准；同一环可由多批写入同一文件（增量追加）。

---

## 五、每批 SOP

1. 从 `docs/gen-spells/manifest.json` 取当前环 pending 列表，阅读对应 `parsed.json` 的字段与完整正文。
2. 按 `CONVENTIONS` 编写代码：L1 套模板、L2 组合自动化 + 必要 hint/remind、L3 以 hint/remind 收口。
3. 运行 `npm run check`（必要时先 `node scripts/validate-packs.mjs` 快速迭代）→ 修复所有错误。
4. 更新 `manifest.json`：该批条目 `status` 置 `generated`，`notes` 记录近似/歧义与人工裁定点；如需非标准 PP，标 `costPPCustom`。
5. 运行 `npm run coverage`、`npm run coverage:spells`，确保 0 错误、0 meta 不一致。
6. 全部完成后进入 QA：`coverage --strict` / `coverage:spells --strict`、L3 逐条复核、抽检 L2、更新 README 与版本号，打 tag 发布。

---

## 六、验收标准

- `npm run check` 全绿（含 typecheck / 校验 / API lint / 构建）。
- `npm run coverage` 保持通过（招式覆盖率不受法术影响；`official.spell.*` 已由法术核对脚本接管）。
- `npm run coverage:spells -- --strict` 通过：293/293 覆盖、0 pending、0 meta 不一致。
- 抽检与 L3 复核记录写入 `docs/gen-spells/QA-REPORT.md`；主仓库 headless 导入回归验证新包可导入。

---

## 七、风险与对策

| 风险 | 对策 |
| --- | --- |
| 法术量大（291 个待生成） | 按环推进、模板化 L1/L2；每批跑校验，错误不跨批累积 |
| 属性/相性/攻防语义混淆（如「物理（特攻）」） | 统一按 `CONVENTIONS` 规则传 `type/aspect/attack/def`，coverage 核对 meta |
| 升环自动 +10 叠加 | 全部自定义公式显式传 `upcastBonus: false` |
| 专注/状态跨角色串扰 | `onConcentrationEnd` 加 `target.code === caster.code` 守卫；自定义状态声明唯一 |
| 沙箱语法限制 | 避免 `%` 取模计算成员访问、禁用 `return` 顶层；按既有批次模式书写 |
| L3 边界只写 hint 被误认为未实现 | manifest `notes` 与 `description` 写清自动化范围与 DM 裁定项；QA 逐条复核 |
