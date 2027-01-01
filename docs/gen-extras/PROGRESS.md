# 宝可梦特性与职业动作生成进度

> 约定见 [CONVENTIONS.md](./CONVENTIONS.md)；数据与状态见 [manifest.json](./manifest.json)。

| 批次 | 范围 | 条目 | 状态 | 备注 |
| --- | --- | --- | --- | --- |
| extras-01 | `abilities/abilities.ts` 前 20 条 | AR系统、一口导弹、一猩一意、一般皮肤、下载、不仁不义、不屈之心、不屈之盾、不挠之剑、不服输、乘风、亲子爱、兆级电压、先行治疗、全能变身、共生、冰冻之躯、冰冻皮肤、冰鳞粉、分析 | 已生成、校验通过 | 首 20 条特性：主动类用 nextAttackMod/setType/attrMod/heal，触发类用 onBeforeAttack/onStatusApplied/onTurnStart/onDamageIncoming，规则类 hint |

| extras-03 | abilities.ts | 20 | 复制、多属性、天恩、太晶变形、太晶甲壳、太阳之力、夸克充能、女王的威严、好胜、妖精皮肤、始源之海、威吓、孢子、尾甲、干燥皮肤、幻影防守、庞克摇滚、异兽提升、引水、引火 | 已生成、校验通过 |

| extras-04 | abilities.ts | 20 | 引爆、强壮之颚、强子引擎、强行、归零化境、德尔塔气流、心眼、怒火冲天、怪力钳、怪药、恒净之躯、恶臭、愤怒甲壳、愤怒穴位、慢出、慢启动、懒惰、战斗切换、战斗盔甲、扬沙 | 已生成、校验通过 |

## 累计

- 条目总数：700（宝可梦特性 230 + 职业动作与特性 470）
- 已覆盖：80 / 700（generated 80）
- 待生成：620
- 排除：0
