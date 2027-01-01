# 规则书法术表批量生成进度

> 约定见 [CONVENTIONS.md](./CONVENTIONS.md)；主数据见 [manifest.json](./manifest.json)；分级见 [tier-report.md](./tier-report.md)。

## 批次进度

| 批次 | 环位 | 数量 | 状态 | 备注 |
| --- | --- | --- | --- | --- |
| spell-00 | 0 环 | 27（+2 迁入） | 已生成、校验通过 | 直伤/辅助/边界；圣火术、亡者丧钟沿用原稳定 ID |
| spell-01 ~ spell-03 | 1 环 | 61 | 已生成、校验通过 | 直伤/治疗/反应/专注/幻术仪式 |
| spell-04 ~ spell-06 | 2 环 | 55 | 已生成、校验通过 | 状态/区域/专注/侦测定位 |
| spell-07 ~ spell-09 | 3 环 | 47 | 已生成、校验通过 | 群体、反制、区域、变形/传送边界 |
| spell-10 ~ spell-11 | 4 环 | 30 | 已生成、校验通过 | 灵光、区域、控制、预言/创造边界 |
| spell-12 ~ spell-14 | 5 环 | 41 | 已生成、校验通过 | 高阶区域、复活、创造、位面边界 |
| spell-15 ~ spell-16 | 6 环 | 30 | 已生成、校验通过 | 高阶范围、连锁、禁制、灵魂边界 |

## 累计

- 法术总数：293
- 已覆盖：293 / 293（verified 2 + generated 291；pending 0；excluded 0）
- 官方包总条目：1259（招式 968 + 新增法术 291）
- 分级：L1 27 / L2 145 / L3 121

## 收尾核对

- `npm run check`：通过（typecheck + validate[含 API lint] + build）。
- `npm run coverage -- --strict`：971/971 招式通过（`official.spell.*` 由法术脚本接管）。
- `npm run coverage:spells -- --strict`：293/293 通过，0 警告 / 0 meta 不一致。
- 一致性审计：0 未使用参数 / 0 未使用变量 / 0 孤立自定义状态 / 0 占位词；121 个 L3 全部含 `hint()` 或 `remind()`。
