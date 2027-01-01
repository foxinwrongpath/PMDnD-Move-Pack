# 规则书法术表批量生成约定

> 本文件记录 `docs/spell-batch-generation-plan.md` 的约定与工具链用法。
> 与 `docs/gen/CONVENTIONS.md` 相同的通用约定不再重复，仅列法术差异项。

## 一、文件与 ID

| 项 | 约定 |
| --- | --- |
| 源码文件 | `src/packs/official/spells/ring0.ts` ~ `ring6.ts`，各自导出 `SPELL_RINGn_MOVES: MoveProgram[]`；`src/packs/official/index.ts` 已汇总 |
| ID 映射 | `docs/gen-spells/spell-ids.json` 冻结；新法术 `official.spell.<拼音 kebab>`；迁入的 `圣火术`/`亡者丧钟` 保留 `official.sheng-huo-shu` / `official.wang-zhe-sang-zhong`，**不再改动** |
| 主数据 | `docs/gen-spells/manifest.json`：`{ name, source, chapter, ring, id, file, tier, status, notes }`；`notes` 记录近似、歧义与人工裁定点 |
| 状态流转 | `pending` → `generated`（代码写入、校验通过）→ `verified`（人工抽检）；`excluded` 需理由 |

## 二、meta 约定

- `ring` = 解析环位。
- `power` = 解析到的首个威力（`basePower`）；无威力法术写 `0`。
- `elemType` / `psType` = 解析值；解析为空（纯治疗/无属性辅助等）则省略。
- `costPP = ring × 30`（0 环为 0）；如遇非标准消耗，在 manifest 标记 `costPPCustom: true` 并在 `notes` 说明。
- 目标默认 `{ mode: 'manual' }`（法术多为范围/多目标，由 DM 点选）；自施法术可用 `self`。

## 三、脚本写法

1. **豁免类伤害**：
   ```js
   const sv = save(t, "敏捷")
   damage(t, p, { type: "火", aspect: "钝击", modifier: sv.ok ? -2 : 0, noAttackRoll: true, upcastBonus: false })
   ```
   `noAttackRoll: true` 表示不走攻击掷骰；`modifier` 表达「豁免成功伤害修正 -2」。
2. **攻击类伤害**：
   ```js
   const r = damage(t, p, { type: "冰", aspect: "穿刺", upcastBonus: false })
   ```
   默认攻防由 `meta.psType` 决定；「物理（特攻）」传 `{ attack: "特攻", def: "物防" }`；“特殊（物攻）”传 `{ attack: "物攻", def: "特防" }`。
3. **治疗 / 护盾**：`heal(t, p, { power: true, type: "无属性" })` 或 `heal(t, p, {})`；`shield(t, p, { power: true })` 或 `shield(t, p)`。根据正文决定是否按威力公式。
4. **升环**：自定义威力表/线性公式一律 `upcastBonus: false`；无自定义时不要传，让默认 +10 生效。
5. **专注状态**：`concentrate(caster)` 起手；`onConcentrationEnd` 加 `if (target.code !== caster.code) ...` 守卫并按来源清理；持续效果用自定义状态声明 + `onTurnStart` / `onAnyTurnStart` / `onStatusExpire` 等。
6. **区域**：`zone.create({ name, x, y, radius, rounds, maxPerOwner, ... })`；清理用 `zone.remove(name, { caster: caster.code })`。
7. **L3 边界**：核心数值（若有）自动结算，其余用 `hint()` 说明 + `remind()` 计时；不臆造系统级自动化。

## 四、工具链

| 命令 | 作用 |
| --- | --- |
| `npm run parse:spells` | 重新解析法术 md → `docs/gen-spells/parsed.json`（保留已有 id/状态） |
| `npm run classify:spells` | 重建难度分级并写回 manifest + `tier-report.md` |
| `npm run coverage:spells [-- --strict]` | 法术覆盖率与 meta 一致性核对 → `docs/gen-spells/coverage-status.md` |
| `npm run check` | typecheck + validate（含 API lint）+ build |
| `npm run coverage` | 招式覆盖率核对（已忽略 `official.spell.*`） |

## 五、常见坑（沿用招式经验）

- 自定义状态名不得与内置状态同名；
- 参数名只能是合法标识符（不能含 `.` `/` 或空格）；
- `VarDef.lifetime` 只能用 `cast / turn / round / encounter / permanent`；
- 避免 `arr[i % arr.length]` 这类计算成员访问，改用条件表达式取下标；
- handler 内不要写顶层 `return`，用 `if/else` 控制流程；
- `statusName` / `allies` / `center` / `resource` 等为保留绑定或内置名，局部变量需改名。
