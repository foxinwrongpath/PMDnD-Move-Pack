# PMDnD-Move-Pack 独立招式包规范

> 状态：草案 v1（与主仓库 `.pmove-pack.json` 导入/导出实现对齐）  
> 目标：将《招式手册》的批量自动化招式（以及团内房规包、自创招式包）从计算器本体解耦，实现**独立维护、自动校验、按需发布、免重装软件即可更新**。

---

## 一、拆分原则

1. **引擎与内容解耦**
   - `PMDnD-Calculator` 负责：IR 规范、沙箱执行、内核 API、工厂契约、UI 与 `.pmove-pack.json` 导入导出。
   - `PMDnD-Move-Pack` 负责：海量招式数据、参数化定义、常用共享函数库（`.pfn.json`）、版本发布与勘误。
2. **主仓库仅保留轻量核心包与回归用例**
   - 主仓库 `src/renderer/src/automation/catalog/commonMoves.ts` 与 `presets.ts` 仅保留作为开箱离线回退与 headless 回归测试；完整官方招式包、示例招式包（`src/packs/examples/`）与各房规包由 `PMDnD-Move-Pack` 统一维护并通过 Release 产物分发。
3. **单一真相源**
   - 招式包里的每个招式都必须是合法的 `MoveProgram`（`schema: 2`），能通过主仓库 `validateProgram()` 静态校验和 Acorn AST 沙箱检查。

---

## 二、建议仓库结构

```text
PMDnD-Move-Pack/
├── package.json
├── README.md
├── tsconfig.json
├── src/
│   ├── packs/
│   │   ├── official/              # 官方《招式手册》招式
│   │   │   ├── cantrips.ts        # 戏法
│   │   │   ├── attacks.ts         # 直伤 / 多段 / 吸血 / 先制
│   │   │   ├── saves.ts           # 伤害 + 豁免 / 状态 / 位移
│   │   │   ├── buffs.ts           # 强化 / 治疗 / 护盾
│   │   │   ├── env.ts             # 天气 / 气候 / 场地 / 地表
│   │   │   ├── reactions.ts       # 防御 / 反击 / 反应拦截
│   │   │   └── index.ts
│   │   ├── examples/              # 示例招式包（迁移自计算器 presets.ts）
│   │   └── homebrew-example/      # 房规/团内示例包（可选）
│   └── shared-functions/          # 可复用的跨招式自定义函数（导出为 .pfn.json）
├── scripts/
│   ├── build-packs.mjs            # 打包生成 dist/*.pmove-pack.json
│   └── validate-packs.mjs         # Schema + AST 安全 + 同名/ID 冲突校验
├── dist/                          # 构建产物（GitHub Release 附件）
│   ├── official-moves.pmove-pack.json
│   └── official-functions.pfn.json
└── .github/
    └── workflows/
        ├── ci.yml                 # PR / push 自动校验
        └── release.yml            # 打 tag（如 v1.2.0）自动构建并发布 Release
```

---

## 三、`.pmove-pack.json` 文件格式规范（v1）

与主仓库 [library.ts](https://github.com/foxinwrongpath/PMDnD-Calculator/blob/main/src/renderer/src/automation/library.ts) 中的 `MovePackFile` 严格对齐：

```json
{
  "format": "pmdnd-move-pack",
  "version": 1,
  "packName": "PMDnD 官方招式包",
  "packVersion": "1.0.0",
  "description": "依据《招式手册》整理的高频自动化招式集合。",
  "programs": [
    {
      "schema": 2,
      "id": "official.ember",
      "name": "火花",
      "description": "火属性远程戏法，造成 40 威力特殊伤害。",
      "meta": {
        "ring": 0,
        "power": 40,
        "elemType": "火",
        "psType": "特殊",
        "costPP": 0
      },
      "params": [],
      "vars": [],
      "target": { "mode": "manual" },
      "handlers": [
        {
          "on": "cast",
          "code": "for (const t of targets) {\n  damage(t, 40, { type: \"火\" })\n}"
        }
      ]
    }
  ]
}
```

### 字段约定
- `format`：固定为 `"pmdnd-move-pack"`。
- `version`：包容器格式版本，当前固定为 `1`。
- `packName`：面向 DM 显示的包名。
- `packVersion`：语义化版本号（如 `"1.2.0"`），用于更新比对与 Release tag 对应。
- `description`：可选，包的适用规则版本/范围说明。
- `programs`：`MoveProgram[]` 数组（每项 `schema` 必须为 `2`）。
- **可选地图瞄准声明 `aim`**：方向性或范围招式（如冲刺 `dash`、锥形 `cone`、直线 `line`、圆形 `circle`、矩形 `rect`）可附带 `aim: { shape, range?, width?, angle?, side?, directionParam?, centered?, castRange? }`，主仓库地图会在瞄准/预览时绘制对应形状，并将鼠标选定的方向与落点写入 `ctx.aimDir / ctx.aimPoint / ctx.aimLength`。
- **可选环位次数与共享次数池**：`meta` 支持 `maxChargeByRing`（按环位缩放使用次数）与 `chargeGroup`（跨招式共享次数池，如守住类共用 `protect`）。
- **向后兼容**：主仓库导入器同时兼容直接传入纯 `MoveProgram[]` JSON 数组。

---

## 四、ID 命名与更新策略

1. **ID 必须全球稳定且带命名空间前缀**
   - 官方包：`official.<kebab-case-slug>`（如 `official.flamethrower`、`official.dragon-dance`）
   - 房规包：`hb.<author-or-group>.<slug>`
   - **禁止**在发版后随意修改已有招式的 `id`（改名请保持 `id` 不变，仅改 `name`）。
2. **导入更新行为**
   - 主仓库按 `id` 执行 **upsert**：已有相同 `id` 的用户招式直接覆盖更新，新增 `id` 自动追加。
   - 若包内某个招式 `id` 与主仓库内置示例/核心包冲突，导入器会自动分配新的用户 `id`，避免覆盖内置。
   - 包内包含的任何自定义状态（`statuses`）会在导入时自动注册到状态目录（禁止覆盖内置状态）。
3. **改名招式兼容**
   - 只要招式的 `name` 与《招式手册》官方名一致，自动卡「自定义法表」填写了 `招式原名`（`originName`）的玩家即可自动匹配。

---

## 五、校验、安全与发布流程

1. **CI 必查项**
   - 全部 `programs` 通过 `validateProgram()` 与 Acorn AST 沙箱检查。
   - 无重复 `id`；警告重复 `name`（除非是有意的多版本变体）。
   - 若包含 `statuses`，检查不与内置状态重名。
   - `build-packs.mjs` 生成的 `dist/*.pmove-pack.json` 可被 `importMovePackJson(..., { allowScript: true })` 零失败导入。
2. **安全模型与信任确认**
   - 招式脚本仍在本机进程受限沙箱中执行（非 OS 级安全隔离）。
   - 主仓库导入 `.pmove-pack.json` 时**必须经过一次整包信任确认**，提示包名与招式数量；用户确认来源可信后再写入本地招式库。
3. **版本发布**
   - 推送 `vX.Y.Z` tag 时由 GitHub Actions 自动构建 `official-moves.pmove-pack.json` 与 `official-functions.pfn.json` 并附到 Release。

---

## 六、引擎 API vs 自定义函数的边界

为避免主仓库 API 无限膨胀，遵循以下准则：

- **应该做成内核内置 API 的**（仅限脚本无法自己完成的事）：
  - 修改核心计算管线内部状态（如 `ignoreDis()` 免疫劣势、`preventDamage()` 取消攻击、`linked` 共享掷骰、`shieldRatio` 护盾比例）。
  - 访问/写入宿主持久化模型（`damage`、`heal`、`status`、`attrMod`、`env.*`、`delay`、`remind`、`setCooldown`、`setCharge`）。
- **应该用招式内自定义函数或共享 `.pfn.json` 函数解决的**（不需要加特化 API）：
  - 复合公式计算（如 `升环威力(base, ring, baseRing, step)`、斩杀增伤、按已损 HP 比例增伤、多段递减伤害）。
  - 属性/模式分支切换（如光耀↔草、物理↔特殊、单目标↔双目标、攻击动作替代）。
  - 场地/计数状态机（如 `撒菱层数` 上限与增减、连击计数、蓄力阶段判定）。
  - 条件型提示与日志格式化（如组装 `hint()` 文案、判断是否满足特殊条件并提醒 DM 人工裁定）。
  - 基于现有几何函数的组合查询（如用 `inLine()` 对多片场地坐标逐片结算直线路径命中）。
