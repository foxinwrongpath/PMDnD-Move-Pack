# v2.0.0 QA 收尾报告

> 对应计划：[batch-generation-plan.md](../batch-generation-plan.md) 第八节「QA 与发布」。
> 日期：2027-01-01　版本：`official-moves` v2.0.0（968 式，手册 971 招中 3 个弃用版本排除）

## 1. 全量核对（通过）

`npm run coverage -- --strict`：

```
覆盖：971/971（pending 0 / generated 937 / verified 31 / excluded 3）
✔ 覆盖率核对通过
```

- `verified` 31 = 原有 26 式 + batch-00 试跑 5 式（已人工抽检）
- `generated` 937 = batch-01 ~ batch-45
- `excluded` 3 = 光墙 / 反射壁 / 极光幕的弃用版本（manifest 已记理由）
- 已核对全部已生成招式的 `ring / power / elemType / psType / costPP` 与手册解析值一致（1 处解析歧义经人工覆盖，见 §4）

## 2. 自动一致性审查（通过）

对 `dist/official-moves.pmove-pack.json` 全量 968 式扫描：

- id：全部 `official.*` 前缀、全局唯一、与冻结映射 `docs/gen/move-ids.json` 一致
- 名称：与手册逐字一致（`manifest.name` == `program.name` == 手册文件名去扩展名）
- 描述：全部非空
- 参数 / 变量 / 自定义状态：声明后均在脚本中被引用（无死参数、无未使用变量、无孤立状态；`棉孢子·-*` 为动态拼接已单独确认）
- 占位 / 调试词扫描（`TODO`、`FIXME`、`待补` 等）：0 命中
- `undefined` 字面量只出现在 `zone.create(... rounds: undefined)`（表示区域不按回合衰减），
  `undefined` 已在 `script-scope.ts` 白名单中，运行时可正常创建永久区域
- `npm run check`（typecheck + validate + API lint + build）：通过

## 3. 重点复检

### 3.1 全部 L3 边界型（28 式）

`亡者丧钟、交换场地、写生、冲浪、变身、号令、喝牛奶（喝羊奶）、圣火术、影子分身、找伙伴、挥指、换场、描绘、断尾、暗影潜袭、替身、梦话、模仿、清除浓雾、灵骚、特性互换、白雾、瞬间移动、粉末弥漫、耕地、自由落体、速度互换、飞翔`

- 全部包含 `hint()` / `remind()` 使用户/裁定方得到明确提示（无静默失败）
- 自动化部分（专注、护盾、状态、vars 计数等）均在状态结束时带有清理或计时提醒（如 `onConcentrationEnd`、`onStatusExpire`、`remind`）
- 与 `docs/manual-boundary.md` 一致：地形/遮蔽/LOS、跨卡变形复制、随机抽取、改表等均交 DM

### 3.2 随机抽检 30 招

以固定种子 `20270101` 从 `generated` 且非 L3 的招式中随机抽取 30 招，逐一对照手册原文复核描述与关键实现（含 6 环特例条款）：

背水一战、冻寒冲锋、刷刷茶炮、V 热焰（V热焰）、酸蚀打击、破壳、破坏光线、蹭蹭脸颊、喷火：熔岩巨石、酸液喷射、鸟嘴加农炮：发射、冷笑话、借力摔、吵闹、狙击：瞄准、音爆、蟹钳锤、指令：回复、暗影之光、冰封世界、盘蜷、喷水：水柱、气压场、盐水、冰息、溶解冲锋、觉醒之刃、妖精之锁、冲岩、天使之吻

复核结论：描述与手册条款一致，6 环特殊条款（如刷刷茶炮灼伤合计 ≥6、吵闹 6 环免疫睡眠/言语法术、暗影之光 6 环月光诅咒、冰封世界 6 环冻结判定、盘蜷 6 环护盾、冲岩 6 环护身岩石）均在 `description` 与参数/提示中体现。

### 3.3 复检中修复的问题（3 处）

| 招式 | 问题 | 修复 |
| --- | --- | --- |
| 光愈 | 参数「六环附赠施放」已声明但脚本未消费 | 消费 1 附赠动作资源，并在描述/参数中保持一致 |
| 惊爆大头 | 参数「投掷引爆」已声明但提示未根据它切换 | 提示区分「启用投掷引爆（6m/12m 一点）」与「以自身为中心」两种形态 |
| 流水旋舞 | 参数「预先位移」已声明但未扣除移动力/未提示 | 4 环勾选时扣 3m 移动力（6 环不扣）并提示位移效果 |

修复后 `npm run check` 与 `coverage --strict` 重新通过。

## 4. 发布准备

- `src/packs/official/index.ts`：`packVersion` 1.0.0 → **2.0.0**
- `README.md`：更新官方包规模（968 式）、目录结构（`batches/`、`docs/gen/`、脚本清单）与命令表
- `scripts/coverage.mjs`：新增 `MANUAL_OVERRIDES` 人工覆盖表，记录 `阳春风暴` 在手册「类型」栏与正文伤害属性上的冲突裁定（按类型栏取「妖精」）
- 构建产物：`dist/official-moves.pmove-pack.json`（968 式）、`dist/official-functions.pfn.json`（2 个共享函数）、`dist/example-moves.pmove-pack.json`、`dist/homebrew-example.pmove-pack.json`
- Git tag：`v2.0.0`；推 tag 后由 `.github/workflows/release.yml` 自动校验、构建并附 `dist/official-*.json` 到 GitHub Release

## 5. 已知保留项（非阻塞）

- 937 条 `generated` 尚未逐条人工确认，按需抽检后可分批置 `verified`（不影响发版与导入）
- 部分「按结果动态追加」「需 DM 现场裁定」的细则以 `hint()` 交人工，已在 `manifest.notes` 中逐条记录
- 主仓库 headless 导入回归（可选步骤）已执行并通过：`PMDnD-Calculator` 中以 `importMovePackJson()` 导入 `dist/official-moves.pmove-pack.json` 首次 added 968 / failed 0，重复导入 updated 968（幂等），无 id/名称冲突；`official-functions.pfn.json` 导入 added 2。
