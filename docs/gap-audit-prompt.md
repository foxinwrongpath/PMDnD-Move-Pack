# PMDnD 招式随机抽样缺口审计 Prompt 文档

本文件用于把「从导出的全部招式中随机抽取十几个招式 → 对照现有引擎 API 与人工边界 → 产出缺口文档」的工作交给任意新会话反复执行，并自动避免重复抽样。

---

## 直接复制给新会话的 Prompt

```text
请执行一轮「PMDnD 招式自动化 API 缺口审计」（本轮仅调研与写文档，不修改计算器代码）：

### 1. 先阅读基准文档
1. `d:\codes\PMDnD-Calculator\docs\ai-move-prompt.md`（以主仓库最新版为准，含最新内置 API 与上下文）
2. `d:\codes\PMDnD-Move-Pack\docs\manual-boundary.md`（自动招式与人工裁定边界）
3. `d:\codes\PMDnD-Move-Pack\docs\move-pack-spec.md` 第六节（「引擎 API vs 自定义函数」边界）
4. 若存在 `d:\codes\PMDnD-Move-Pack\docs\gap-audit-log.md`，先读取已审计招式列表与已有缺口汇总（不存在则新建）。

> 注意：以下 P0/P1 能力已在主仓库实现，审计时**不要**再误报为缺口：
> - `removeStatus(target, name, stacks?)` 按层数扣减
> - `damage()` 选项 `hpFirst`、`hpFloor`（含 `linked: true`）
> - `onBeforeAttack` / `onAttacked` 中的 `attackModifier(delta)`
> - `meta.maxChargeByRing`、`meta.chargeGroup`
> - 生物代理只读属性 `raceLevel`、上下文绑定 `castStat`

### 2. 随机抽取 15 个未审计招式
从 `C:\Games\跑团\pmdnd\招式md\单招式\` 中随机抽取 **15 个**未出现在 `gap-audit-log.md`「已审计招式」中的 `.md` 文件（Windows PowerShell 示例）：

```powershell
$dir = "C:\Games\跑团\pmdnd\招式md\单招式"
$done = @() # 从 gap-audit-log.md 中提取已审计的文件名（不含或含 .md 保持一致）
Get-ChildItem -Path $dir -Filter "*.md" -File |
  Where-Object { $done -notcontains $_.Name } |
  Get-Random -Count 15 |
  Select-Object -ExpandProperty FullName
```

完整阅读这 15 个招式文件。

### 3. 按四类边界逐招拆解
对每个招式的每条核心机制/升环效果，归入以下四类之一：
- **A. 已支持**：现有内置 API、事件或参数化工厂可直接自动化。
- **B. 可组合解决（不需新 API）**：可用自定义函数、共享函数、`params` 开关、`vars`、`delay()` 等解决。
- **C. 人工边界（不建议自动化）**：符合 `manual-boundary.md` 第二节（瞬时直觉、剧情/RP、地图墙体/任意落点/破坏地形、跨卡复制/变身、替代动作资源、疾走、低频回滚重算等），用 `hint()` / `remind()` 提示即可。
- **D. 真实内核 API 缺口**：脚本无法绕过、高频通用或显著减轻记忆负担，且不属于 C 类。

### 4. 更新缺口文档
1. 创建或追加批次报告到 `d:\codes\PMDnD-Move-Pack\docs\gap-reports\batch-YYYY-MM-DD-NN.md`（`NN` 为当日序号，如 `01`、`02`），包含：
   - 本批抽样的 15 个招式清单与一句话分类结论表（A/B/C/D）。
   - 本批新发现或再次命中的 **D 类真实缺口**详情：缺口名、所属分类（伤害/状态/资源/生物属性/地图/事件）、涉及招式及环位、原文关键句、当前退化方案、最小化泛化 API 建议、建议优先级（P0/P1/P2）。
   - 本批值得记录为「典型人工边界示例」的 **C 类** 条目（简短列举，避免后续会话重复争论）。
2. 更新 `d:\codes\PMDnD-Move-Pack\docs\gap-audit-log.md`：
   - 将本批 15 个招式文件名追加到「已审计招式」清单（便于下轮去重）。
   - 更新「累计缺口汇总表」：若命中已有缺口，**累加命中招式与频次**（而不是重复建行）；若为新缺口则新增一行。

### 5. 回复要求
最后在对话中只给简短摘要：本批抽样数量、累计已审计总数、新发现或频次上升的 P0/P1 缺口，以及报告与日志文件的 clickable 链接。
```

---

## 输出文件约定

- **单批报告目录**：`d:\codes\PMDnD-Move-Pack\docs\gap-reports\`（按 `batch-YYYY-MM-DD-NN.md` 命名）
- **去重与累计汇总日志**：`d:\codes\PMDnD-Move-Pack\docs\gap-audit-log.md`

建议 `gap-audit-log.md` 采用如下骨架（首次审计会话自动创建）：

```markdown
# PMDnD 招式缺口审计日志

- 数据源：`C:\Games\跑团\pmdnd\招式md\单招式\`（共约 984 个单招式文件）
- 基准文档：`d:\codes\PMDnD-Calculator\docs\ai-move-prompt.md`、`manual-boundary.md`、`move-pack-spec.md`

## 一、累计缺口汇总（跨批次去重合并）

| 优先级 | 缺口 | 分类 | 命中次数 | 涉及招式 | 建议最小 API | 状态 |
| --- | --- | --- | --- | --- | --- | --- |

## 二、批次索引

| 批次 | 日期 | 抽样数 | 报告链接 | 新发现缺口数 |
| --- | --- | --- | --- | --- |

## 三、已审计招式（用于下轮去重）

- （每行一个 `.md` 文件名）
```

---

## 审计判定自检表（防过度设计）

在把某个机制写进 **D 类（真实缺口）** 之前，先问自己三个问题：
1. 它是否只是「下一次优势 / 疾走 / 剧情检定 / 代替动作 / 目测墙体或破坏地形」？→ **如果是，归入 C 类。**
2. 它是否能用现有 `params` 开关、`vars` 计数、自定义函数或 `delay()` 凑出 80%–90% 效果？→ **如果是，归入 B 类。**
3. 未来是否有多个招式会复用这个能力，而不是某个 6 环孤例？→ **如果是孤例且改造管线成本高，标为 P2 或归入 C 类。**
