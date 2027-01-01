# 批量生成进度

> 约定见 [CONVENTIONS.md](./CONVENTIONS.md)；主数据见 [manifest.json](./manifest.json)。

| 批次 | 章节/范围 | 招式 | 状态 | 备注 |
| --- | --- | --- | --- | --- |
| batch-00 ~ batch-02 | 试跑 5 + 种族戏法 40 + 第一世代 5 | （见 manifest） | 已生成/verified | 模板 / 工厂 aspect / 音爆特攻 |
| batch-03 ~ batch-08 | 第一世代 115 | 光墙 … 飞翔（俯冲攻击） | 已生成、校验通过 | 屏障 / zone / 反应 / 专注 / 自定义状态 / 15 PP 系列 |
| batch-09 | 第一世代收尾 6 + 第二世代前 14 | 飞膝踢、骨头回力镖、高速星星、高速移动、黑夜魔影、黑雾；借力摔、光合作用、光愈、再来一次、冰冻之风、冰雹、十字劈、原始之力、可怕面孔、同命、喝牛奶（喝羊奶）、围攻、大晴天、天使之吻 | 已生成、校验通过 | 自然骰预掷 / 天气 env.set / restrictMoves / 自定义移动力状态 |
| batch-10 | 第二世代（20） | 小偷、心之眼、打鼾、挺住、接棒、撒娇、撒菱、暗影球、梦话、棉孢子、气压场、气旋攻击、污泥炸弹、治愈铃声、滚动、潮旋、火焰轮、点到为止、爆裂拳、甜甜香气 | 已生成、校验通过 | 挺住 incomingDamageMod + hpFloor；潮旋/撒菱 zone；滚动 onEnterReach；nextAttackMod；能力等级偷取/交换 |

## 累计

- 手册总数：971
- 已覆盖：234 / 971（verified 31；generated 200 = batch-01~10 共 200；excluded 3）
- 待生成：737
- 排除（excluded）：3
