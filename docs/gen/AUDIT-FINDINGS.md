# PMDnD 官方招式静态审核疑点清单

> 扫描时间：2027-01-02　目标：`dist/official-moves.pmove-pack.json`（v2.2.0，共 **1959** 式）
> 生成命令：`node scripts/audit-moves.mjs`（只读脚本，不修改任何源码）

## 汇总

| 类别 | 命中数 |
| --- | ---: |
| P0 · 死参数（声明了但脚本未引用） | 0 |
| P0 · 元数据与手册 parsed.json 不一致 | 9 |
| P0 · 声明了 power > 0 但无伤害/治疗/护盾调用 | 43 |
| P1 · 升环双倍风险（含 ring/upcast 数值逻辑但未设 upcastBonus: false） | 0 |
| P1 · 参数似乎仅用于 hint/remind（需人工核实是否该影响数值/资源） | 299 |
| P1 · 描述含范围/冲刺词但缺少 aim 地图瞄准预览 | 119 |
| P1 · 直接使用 targets[0] 且未见明显判空 | 3 |
| P1 · 区域/延迟效果缺少清理钩子或提醒 | 0 |
| P2 · 占位/调试标记 | 0 |
| P2 · 含“手动”字样的 hint/remind（可评估是否能用新 API 升级） | 386 |

## P0 · 死参数（声明了但脚本未引用）（0）

_无命中_

## P0 · 元数据与手册 parsed.json 不一致（9）

- 生长 (`official.sheng-zhang`) — power 0 ≠ 手册 110
- 水炮 (`official.shui-pao`) — elemType 水 ≠ 手册 无属性；psType 特殊 ≠ 手册 物理
- 瞬间失忆 (`official.shun-jian-shi-yi`) — power 0 ≠ 手册 200
- 啄钻 (`official.zhuo-zuan`) — elemType 飞行 ≠ 手册 无属性
- 骨棒召唤 (`official.gu-bang-zhao-huan`) — power 75 ≠ 手册 90
- 挡路 (`official.dang-lu`) — power 0 ≠ 手册 130
- 大地掌控 (`official.da-di-zhang-kong`) — power 0 ≠ 手册 100
- 沥青射击 (`official.li-qing-she-ji`) — power 0 ≠ 手册 75
- 阳春风暴 (`official.yang-chun-feng-bao`) — power 0 ≠ 手册 150；elemType 妖精 ≠ 手册 草

## P0 · 声明了 power > 0 但无伤害/治疗/护盾调用（43）

- 恶魔之吻 (`official.e-mo-zhi-wen`) — meta.power=150，但未调用 damage/heal/shield/statusDamage
- 骨棒召唤 (`official.gu-bang-zhao-huan`) — meta.power=75，但未调用 damage/heal/shield/statusDamage
- 撒菱 (`official.sa-ling`) — meta.power=100，但未调用 damage/heal/shield/statusDamage
- 蛛网 (`official.zhu-wang`) — meta.power=50，但未调用 damage/heal/shield/statusDamage
- 芳香治疗 (`official.fang-xiang-zhi-liao`) — meta.power=130，但未调用 damage/heal/shield/statusDamage
- 隐形岩 (`official.yin-xing-yan`) — meta.power=100，但未调用 damage/heal/shield/statusDamage
- 粉尘 (`official.fen-chen`) — meta.power=130，但未调用 damage/heal/shield/statusDamage
- 岩斧 (`official.yan-fu`) — meta.power=110，但未调用 damage/heal/shield/statusDamage
- 精神剑 (`official.jing-shen-jian`) — meta.power=95，但未调用 damage/heal/shield/statusDamage
- 棘雹术 (`official.spell.ji-bao-shu`) — meta.power=30，但未调用 damage/heal/shield/statusDamage
- 激愤斩 (`official.spell.ji-fen-zhan`) — meta.power=40，但未调用 damage/heal/shield/statusDamage
- 炽焰斩 (`official.spell.chi-yan-zhan`) — meta.power=40，但未调用 damage/heal/shield/statusDamage
- 神恩 (`official.spell.shen-en`) — meta.power=30，但未调用 damage/heal/shield/statusDamage
- 脆弱诅咒 (`official.spell.cui-ruo-zu-zhou`) — meta.power=15，但未调用 damage/heal/shield/statusDamage
- 雷鸣斩 (`official.spell.lei-ming-zhan`) — meta.power=40，但未调用 damage/heal/shield/statusDamage
- 印记斩 (`official.spell.yin-ji-zhan`) — meta.power=55，但未调用 damage/heal/shield/statusDamage
- 幽影刃（幽影之刃） (`official.spell.you-ying-ren-you-ying-zhi-ren`) — meta.power=90，但未调用 damage/heal/shield/statusDamage
- 荆棘丛生 (`official.spell.jing-ji-cong-sheng`) — meta.power=40，但未调用 damage/heal/shield/statusDamage
- 蛛网术 (`official.spell.zhu-wang-shu`) — meta.power=40，但未调用 damage/heal/shield/statusDamage
- 十字军披风 (`official.spell.shi-zi-jun-pi-feng`) — meta.power=30，但未调用 damage/heal/shield/statusDamage
- 守卫刻纹 (`official.spell.shou-wei-ke-wen`) — meta.power=170，但未调用 damage/heal/shield/statusDamage
- 致盲斩 (`official.spell.zhi-mang-zhan`) — meta.power=65，但未调用 damage/heal/shield/statusDamage
- 融身入石 (`official.spell.rong-shen-ru-shi`) — meta.power=120，但未调用 damage/heal/shield/statusDamage
- 闪电箭矢 (`official.spell.shan-dian-jian-shi`) — meta.power=90，但未调用 damage/heal/shield/statusDamage
- 降咒术 (`official.spell.jiang-zhou-shu`) — meta.power=20，但未调用 damage/heal/shield/statusDamage
- 任意门 (`official.spell.ren-yi-men`) — meta.power=120，但未调用 damage/heal/shield/statusDamage
- 惊惧斩 (`official.spell.jing-ju-zhan`) — meta.power=75，但未调用 damage/heal/shield/statusDamage
- 指使术 (`official.spell.zhi-shi-shu`) — meta.power=120，但未调用 damage/heal/shield/statusDamage
- 放逐斩 (`official.spell.fang-zhu-zhan`) — meta.power=85，但未调用 damage/heal/shield/statusDamage
- 禁制术 (`official.spell.jin-zhi-shu`) — meta.power=130，但未调用 damage/heal/shield/statusDamage
- 污泥浆 (`official.ability.wu-ni-jiang`) — meta.power=100，但未调用 damage/heal/shield/statusDamage
- 术式改进：警戒箭阵 (`official.class.shu-shi-gai-jin-jing-jie-jian-zhen`) — meta.power=90，但未调用 damage/heal/shield/statusDamage
- 魔能祈唤：降咒术 (`official.class.mo-neng-qi-huan-jiang-zhou-shu`) — meta.power=20，但未调用 damage/heal/shield/statusDamage
- 剑歌：激昂 (`official.class.jian-ge-ji-ang`) — meta.power=70，但未调用 damage/heal/shield/statusDamage
- 元素战刃 (`official.class.yuan-su-zhan-ren`) — meta.power=30，但未调用 damage/heal/shield/statusDamage
- 狂野浪潮：武器附魔 (`official.class.kuang-ye-lang-chao-wu-qi-fu-mo`) — meta.power=30，但未调用 damage/heal/shield/statusDamage
- 神性之怒 (`official.class.shen-xing-zhi-nu`) — meta.power=40，但未调用 damage/heal/shield/statusDamage
- 精通至圣斩 (`official.class.jing-tong-zhi-sheng-zhan`) — meta.power=30，但未调用 damage/heal/shield/statusDamage
- 赐福打击 (`official.class.ci-fu-da-ji`) — meta.power=30，但未调用 damage/heal/shield/statusDamage
- 技巧：棘雹簇生 (`official.class.ji-qiao-ji-bao-cu-sheng`) — meta.power=40，但未调用 damage/heal/shield/statusDamage
- 技巧：气息之刃 (`official.class.ji-qiao-qi-xi-zhi-ren`) — meta.power=25，但未调用 damage/heal/shield/statusDamage
- 技巧：诱捕打击 (`official.class.ji-qiao-you-bu-da-ji`) — meta.power=20，但未调用 damage/heal/shield/statusDamage
- 显灵体 (`official.class.xian-ling-ti`) — meta.power=20，但未调用 damage/heal/shield/statusDamage

## P1 · 升环双倍风险（含 ring/upcast 数值逻辑但未设 upcastBonus: false）（0）

_无命中_

## P1 · 参数似乎仅用于 hint/remind（需人工核实是否该影响数值/资源）（299）

- 溶化 (`official.rong-hua`) — 参数 `不保持专注`（4 环起：不保持专注施放（只获得 2 回合增益））似乎仅用于 hint/remind
- 十万伏特 (`official.thunderbolt`) — 参数 `目标为溅射`（所选目标为周围溅射单位（需敏捷豁免））似乎仅用于 hint/remind
- 潮旋 (`official.chao-xuan`) — 参数 `半径`（2 / 5 环可自选半径：2 环 1.5–3m，5 环 1.5–5m（其余环位固定 1.5m））似乎仅用于 hint/remind
- 钢翼 (`official.gang-yi`) — 参数 `力量检定`（2 环起：施放后尝试 DC = 12 + 环位 的力量检定，成功物防 +35（每短休仅首次成功生效））似乎仅用于 hint/remind
- 骨棒乱打 (`official.gu-bang-luan-da`) — 参数 `连斩次数`（预计连续攻击次数（命中减值需手动体现；遇大失败自动停止））似乎仅用于 hint/remind
- 金属爪 (`official.jin-shu-zhua`) — 参数 `力量检定`（2 环起：施放后尝试 DC = 12 + 环位 的力量检定，成功物攻 +35（每短休仅首次成功生效））似乎仅用于 hint/remind
- 觉醒力量 (`official.jue-xing-li-liang`) — 参数 `属性`（觉醒力量的属性（学会时选定））似乎仅用于 hint/remind
- 连斩 (`official.lian-zhan`) — 参数 `连斩次数`（预计连续攻击次数（每次攻击 -5 命中减值需手动体现在掷骰；遇大失败自动停止））似乎仅用于 hint/remind
- 龙卷风 (`official.long-juan-feng`) — 参数 `起风不影响友方`（产生的起风不对你与队友造成负面影响）似乎仅用于 hint/remind
- 龙息 (`official.long-xi`) — 参数 `属性`（3 环起：选择你拥有的除龙系外的一个属性（默认龙））似乎仅用于 hint/remind
- 气旋攻击 (`official.qi-xuan-gong-ji`) — 参数 `牵引`（4 环起：发动前使中线两侧目标进行力量豁免，失败被拉向中线）似乎仅用于 hint/remind
- 神速 (`official.shen-su`) — 参数 `未使用移动力`（3 环起：神速后剩余的移动力（米））似乎仅用于 hint/remind
- 碎岩 (`official.sui-yan`) — 参数 `专注发动`（5 环起：保持专注后以动作发动（不消耗 PP））似乎仅用于 hint/remind
- 碎岩 (`official.sui-yan`) — 参数 `已专注回合`（5 环起：发动时已保持的专注回合数（≥1））似乎仅用于 hint/remind
- 纹理 2（纹理2） (`official.wen-li-2`) — 参数 `原属性`（你的原属性（多个用 / 分隔；留空表示不自动恢复））似乎仅用于 hint/remind
- 音速拳 (`official.yin-su-quan`) — 参数 `收束拳锋`（2 环起：收束拳锋，改为前方 1m 宽 4m 远（4 环起 8m）直线）似乎仅用于 hint/remind
- 预知未来 (`official.yu-zhi-wei-lai`) — 参数 `引爆`（主动结束专注并引爆指定点（需已保持 ≥1 回合））似乎仅用于 hint/remind
- 预知未来 (`official.yu-zhi-wei-lai`) — 参数 `未被发现`（没有敌人知道爆炸点位置（视为隐形攻击：优势且大失败仍命中））似乎仅用于 hint/remind
- 治愈铃声 (`official.zhi-yu-ling-sheng`) — 参数 `状态名`（驱散状态时：要驱散的负面累积型状态名）似乎仅用于 hint/remind
- 治愈铃声 (`official.zhi-yu-ling-sheng`) — 参数 `能力`（恢复能力时：目标能力名（物攻/物防/特攻/特防/速度等））似乎仅用于 hint/remind
- 吵闹 (`official.chao-nao`) — 参数 `最后一回合`（5 环：吵闹状态剩余最后一回合时以动作施放（修正 +1 并追加体质豁免））似乎仅用于 hint/remind
- 吹捧 (`official.chui-peng`) — 参数 `伤害加成`（4 环：期间攻击伤害修正「1」或「2」）似乎仅用于 hint/remind
- 吹捧 (`official.chui-peng`) — 参数 `自愿失败`（6 环：目标自愿使豁免失败（混乱结束后伤害加成额外持续 1 回合））似乎仅用于 hint/remind
- 弹跳：冲坠攻击 (`official.tan-tiao-chong-zhui-gong-ji`) — 参数 `高度`（冲坠时所在高空高度（米））似乎仅用于 hint/remind
- 挡路 (`official.dang-lu`) — 参数 `动作施放`（4 环：消耗 1 个动作施放（不耗 PP，目标对抗劣势））似乎仅用于 hint/remind
- 彗星拳 (`official.hui-xing-quan`) — 参数 `飞行`（4 环：消耗等量移动力飞至 3m 内目标身前并攻击）似乎仅用于 hint/remind
- 假哭 (`official.jia-ku`) — 参数 `反应施放`（6 环：即将被敌人瞄准为攻击目标时（攻击生效前）以 1 个反应施放）似乎仅用于 hint/remind
- 洁净光芒 (`official.jie-jing-guang-mang`) — 参数 `直线形态`（4 环：改为前方 1m 宽 12m 远区域）似乎仅用于 hint/remind
- 流沙深渊 (`official.liu-sha-shen-yuan`) — 参数 `半径`（流沙半径（米）：1 环 1.5；2 环 1.5–3；5 环 1.5–5）似乎仅用于 hint/remind
- 冥想 (`official.calm-mind`) — 参数 `专注模式`（3 环起使用专注蓄力模式）似乎仅用于 hint/remind
- 拍落 (`official.pai-luo`) — 参数 `无物可缴`（目标没有武器/物品可缴械（先于伤害进行力量豁免，失败伤害修正 +1））似乎仅用于 hint/remind
- 气象球 (`official.qi-xiang-qiu`) — 参数 `环境`（触发哪个环境（无/暴晒/下雨/下雪或冰雹/沙尘暴/起风或气压上升/起雾/电气场地/薄雾场地/精神场地/青草场地/幽暗场地/龙之场地））似乎仅用于 hint/remind
- 挑衅 (`official.tiao-xin`) — 参数 `专注强化`（5 环：对单个目标保持专注至多 10 回合（豁免劣势、对你攻击劣势、不自然消失））似乎仅用于 hint/remind
- 玩泥巴 (`official.wan-ni-ba`) — 参数 `自身周围`（改为自身周围 3m 范围（失败 5 层，成功无；占 1 动作））似乎仅用于 hint/remind
- 玩水 (`official.wan-shui`) — 参数 `自身周围`（改为自身周围 3m 范围（失败 5 层，成功无；占 1 动作））似乎仅用于 hint/remind
- 岩石封锁 (`official.yan-shi-feng-suo`) — 参数 `障碍形态`（2 环：不攻击，改为对 6m 内未占据空间创造实心岩石障碍物）似乎仅用于 hint/remind
- 燕返 (`official.yan-fan`) — 参数 `敏捷施法`（2 环：选择敏捷作为施法关键属性）似乎仅用于 hint/remind
- 燕返 (`official.yan-fan`) — 参数 `二连斩`（2 环敏捷施法：斩切 2 次（每次伤害修正 -2））似乎仅用于 hint/remind
- 真气拳 (`official.zhen-qi-quan`) — 参数 `蓄力`（消耗 1 附赠动作 + 每环 15 PP 专注蓄力（不攻击））似乎仅用于 hint/remind
- 种子机关枪 (`official.zhong-zi-ji-guan-qiang`) — 参数 `穿透`（5 环：连发时种子穿透至后续目标（每穿透 1 目标修正 -2））似乎仅用于 hint/remind
- 波导弹 (`official.bo-dao-dan`) — 参数 `蓄力修正`（蓄力累计的伤害修正（2 环上限 +2，6 环 +4））似乎仅用于 hint/remind
- 磁铁炸弹 (`official.ci-tie-zha-dan`) — 参数 `极性`（施加的极性：正电 或 负电）似乎仅用于 hint/remind
- 打草结 (`official.da-cao-jie`) — 参数 `反应拦截`（5 环：以 1 反应拦截正在冲刺/突进的敌人（敏捷豁免失败坠落并打断））似乎仅用于 hint/remind
- 二连击 (`official.er-lian-ji`) — 参数 `借机攻击`（3 环起：以借机攻击（1 反应）形式使用本招式）似乎仅用于 hint/remind
- 飞叶风暴 (`official.fei-ye-feng-bao`) — 参数 `叶暴风`（使用后叶片暴风包绕边界 5 回合（重度遮蔽，远程弹射物/光束无法穿过））似乎仅用于 hint/remind
- 诡计 (`official.gui-ji`) — 参数 `反应施放`（3 环起：以 1 反应施放（消耗 60PP 与使用次数，目标智力豁免失败则你对其所有攻击优势至其下回合开始；不触发原有效果））似乎仅用于 hint/remind
- 诡计 (`official.gui-ji`) — 参数 `额外检定`（6 环：额外进行一次 DC 10 智力技术检定，成功则获得下一次攻击优势（检定每超 10 达 5 点额外 +1 次））似乎仅用于 hint/remind
- 急速折返 (`official.ji-su-zhe-fan`) — 参数 `跳跃离场`（3 环：之后改为以附赠动作跳跃离场（距离/高度 +3m，消耗 -3m））似乎仅用于 hint/remind
- 尖石攻击 (`official.jian-shi-gong-ji`) — 参数 `石阵形态`（3 环：改为 6m 内指定点 2m 范围所有目标（敏捷豁免失败 -1、成功 -3 修正）并生成岩刃场地 3 回合）似乎仅用于 hint/remind
- 近身战 (`official.jin-shen-zhan`) — 参数 `整轮攻击`（5 环：进行整轮攻击（同一目标多次攻击，伤害修正 -1，每击追加 -5 攻击减值））似乎仅用于 hint/remind
- 精神利刃 (`official.jing-shen-li-ren`) — 参数 `剑气`（3 环：改为 6m/12m 剑气攻击（伤害修正 -2））似乎仅用于 hint/remind
- 奇异之风 (`official.qi-yi-zhi-feng`) — 参数 `技术检定成功`（DC 99 施法属性技术检定成功（大成功））似乎仅用于 hint/remind
- 双刃头锤 (`official.shuang-ren-tou-chui`) — 参数 `目标豁免劣势`（6 环：使目标体质豁免劣势，但你也需同豁免（劣势）失败则自身昏迷 2 回合）似乎仅用于 hint/remind
- 顺风 (`official.shun-feng`) — 参数 `起风层数`（5 环：顺风场起风层数 6 或 9）似乎仅用于 hint/remind
- 以牙还牙 (`official.yi-ya-huan-ya`) — 参数 `远程反击`（3 环：目标在触及外但 6m 内，用远程武器反击）似乎仅用于 hint/remind
- 羽栖 (`official.yu-qi`) — 参数 `不降落`（5 环：不降落使用（治疗修正 -2，不触发其他效果））似乎仅用于 hint/remind
- 真气弹 (`official.zhen-qi-tan`) — 参数 `传递真气`（6 环：已传递的真气份数（每份 30 PP → 伤害修正 +0.4））似乎仅用于 hint/remind
- 指令：回复 (`official.zhi-ling-hui-fu`) — 参数 `对友方`（4 环：对 12m 内除你之外一名友方使用（4–5 环修正 -1））似乎仅用于 hint/remind
- 制裁光砾 (`official.zhi-cai-guang-li`) — 参数 `属性`（伤害/属性一致属性（随携带或装备的石板变化，默认一般））似乎仅用于 hint/remind
- 重力 (`official.zhong-li`) — 参数 `跟随移动`（重力场改为跟随你移动（不勾选则固定在施放地点））似乎仅用于 hint/remind
- 冰息 (`official.bing-xi`) — 参数 `寒流模式`（6 环：不造成伤害，改为强化寒冷（体质豁免 -2 劣势，失败 10 层寒冷并追加寒冷转冻结豁免））似乎仅用于 hint/remind
- 疯狂伏特 (`official.feng-kuang-fu-te`) — 参数 `狂乱攻击`（4 环：本回合发动狂乱攻击（你本回合所有攻击优势，直到下回合开始你受到的所有攻击也优势））似乎仅用于 hint/remind
- 高科技光炮 (`official.gao-ke-ji-guang-pao`) — 参数 `浮游炮激光`（4 环：浮游炮额外发射一道激光（额外攻击掷骰，额外伤害修正 -7））似乎仅用于 hint/remind
- 火之舞 (`official.huo-zhi-wu`) — 参数 `敏捷检定`（攻击后的敏捷检定（DC 12+环位）结果：「未检定」/「成功」/「失败」）似乎仅用于 hint/remind
- 精神冲击 (`official.jing-shen-chong-ji`) — 参数 `范围攻击`（3 环起：改为攻击目标点附近 2m（6 环 3m）范围内所有目标，伤害修正 -2）似乎仅用于 hint/remind
- 快速防守 (`official.kuai-su-fang-shou`) — 参数 `位移`（5 环：消耗移动力位移至目标身旁（最多 3m，6 环 6m；不招致借机攻击，成功则修正额外 +1））似乎仅用于 hint/remind
- 龙尾 (`official.long-wei`) — 参数 `附赠施放`（2 环：改用 1 附赠动作施放（伤害修正 -2））似乎仅用于 hint/remind
- 盘蜷 (`official.pan-quan`) — 参数 `盘蜷状态`（3 环起：使用后进入「盘蜷」状态（刚毅 + 伤害修正 -1，6 环附 130 威力护盾））似乎仅用于 hint/remind
- 下盘踢 (`official.xia-pan-ti`) — 参数 `施法属性`（3 环起：施法关键属性（力量 / 敏捷））似乎仅用于 hint/remind
- 蓄能焰袭 (`official.xu-neng-yan-xi`) — 参数 `解除束缚`（6 环：额外花费 3m 移动力解除束缚/直接移动力下降状态之一）似乎仅用于 hint/remind
- 自由落体：投掷攻击 (`official.zi-you-luo-ti-tou-zhi-gong-ji`) — 参数 `投掷高度`（投掷时所在高空高度（米；>3m 时目标额外受到坠落效应））似乎仅用于 hint/remind
- 大地神力 (`official.da-di-shen-li`) — 参数 `背景场地`（2 环起：背景场地状态名（「无」/青草场地/电气场地/薄雾场地/精神场地/幽暗场地/龙之场地/失序场地））似乎仅用于 hint/remind
- 飞身重压 (`official.fei-shen-zhong-ya`) — 参数 `保持浮空`（4 环：使用本招式飞上高空后保持浮空到下一回合）似乎仅用于 hint/remind
- 画龙点睛 (`official.hua-long-dian-jing`) — 参数 `在高空`（当前位于高空（否则仅飞入高空不攻击））似乎仅用于 hint/remind
- 纠缠不休 (`official.jiu-chan-bu-xiu`) — 参数 `半径`（飞虫区域半径（1 环 1.5；2 环 1.5–3；5 环 1.5–5））似乎仅用于 hint/remind
- 冷冻干燥 (`official.leng-dong-gan-zao`) — 参数 `消耗潮湿`（4 环：目标有潮湿时在伤害前消耗其潮湿层数换取额外寒冷/干燥与伤害修正）似乎仅用于 hint/remind
- 魔法火焰 (`official.mo-fa-huo-yan`) — 参数 `检定成功`（3 环起：施法属性技术检定（DC 12+环位）成功）似乎仅用于 hint/remind
- 魔法闪耀 (`official.mo-fa-shan-yao`) — 参数 `十二米锥形`（5 环：改用前方 12m 锥形范围（否则自身周围 4m 环绕））似乎仅用于 hint/remind
- 破灭之光 (`official.po-mie-zhi-guang`) — 参数 `收束`（3 环：收束为 12m（6 环 20m）单体光线（伤害修正 +1，目标所有豁免劣势））似乎仅用于 hint/remind
- 千波激荡 (`official.qian-bo-ji-dang`) — 参数 `细胞标记`（2 环：目标身上的细胞标记层数（消耗全部，每层豁免 DC +2））似乎仅用于 hint/remind
- ……（其余 219 条已省略，按需调高脚本内 limit 查看）

## P1 · 描述含范围/冲刺词但缺少 aim 地图瞄准预览（119）

- 唱歌 (`official.chang-ge`) — target.mode=`manual`，描述含「6m 内所有」
- 大蛇瞪眼 (`official.da-she-deng-yan`) — target.mode=`manual`，描述含「锥形」
- 地球上投：飞空坠地 (`official.di-qiu-shang-tou-fei-kong-zhui-di`) — target.mode=`manual`，描述含「圆形」
- 电光一闪 (`official.dian-guang-yi-shan`) — target.mode=`manual`，描述含「直线」
- 吼叫 (`official.hou-jiao`) — target.mode=`manual`，描述含「锥形」
- 尖刺加农炮 (`official.jian-ci-jia-nong-pao`) — target.mode=`manual`，描述含「锥形」
- 居合劈：圆斩 (`official.ju-he-pi-yuan-zhan`) — target.mode=`manual`，描述含「3m 内所有」
- 奇异之光 (`official.qi-yi-zhi-guang`) — target.mode=`manual`，描述含「2m 内所有」
- 神鸟猛击：攻击 (`official.shen-niao-meng-ji-gong-ji`) — target.mode=`manual`，描述含「直线」
- 摇尾巴 (`official.yao-wei-ba`) — target.mode=`manual`，描述含「12m 内所有」
- 啄钻 (`official.zhuo-zuan`) — target.mode=`manual`，描述含「直线」
- 光愈 (`official.guang-yu`) — target.mode=`manual`，描述含「3m 内所有」
- 火焰轮 (`official.huo-yan-lun`) — target.mode=`manual`，描述含「直线」
- 棉孢子 (`official.mian-bao-zi`) — target.mode=`manual`，描述含「锥形」
- 十字劈 (`official.shi-zi-pi`) — target.mode=`manual`，描述含「锥形」
- 甜甜香气 (`official.tian-tian-xiang-qi`) — target.mode=`manual`，描述含「自身周围 6m（升环每环 +1m）内所有敌方感知豁免失败」
- 音速拳 (`official.yin-su-quan`) — target.mode=`manual`，描述含「直线」
- 终焉之歌 (`official.zhong-yan-zhi-ge`) — target.mode=`self`，描述含「自身周围 6m 内所有单位（含自己与队友）造成 80 威力黯蚀特殊伤害（不耗 PP）」
- 草笛 (`official.cao-di`) — target.mode=`manual`，描述含「自身周围 3m（3 环 4m、5 环 6m）能听见的目标感知豁免（优势）失败睡眠 1 分钟（4 环 1 小时、6 环至下次长休）」
- 吵闹 (`official.chao-nao`) — target.mode=`manual`，描述含「自身周围 3m）：感知豁免失败受伤、成功修正 -2」
- 弹跳：冲坠攻击 (`official.tan-tiao-chong-zhui-gong-ji`) — target.mode=`manual`，描述含「圆形」
- 电击波 (`official.dian-ji-bo`) — target.mode=`manual`，描述含「自身周围 3m」
- 过热 (`official.guo-re`) — target.mode=`manual`，描述含「自身周围 5m 所有其他目标」
- 洁净光芒 (`official.jie-jing-guang-mang`) — target.mode=`manual`，描述含「自身周围 3m」
- 金属音 (`official.jin-shu-yin`) — target.mode=`manual`，描述含「自身周围 3m（3 环 6m 且不伤友方）内能听见声音的目标感知豁免（劣势）失败特防 -35（3 环 -45、5 环 -55）」
- 看我嘛 (`official.kan-wo-ma`) — target.mode=`manual`，描述含「6m 内所有」
- 玩泥巴 (`official.wan-ni-ba`) — target.mode=`manual`，描述含「自身周围 3m（失败 5 层」
- 玩水 (`official.wan-shui`) — target.mode=`manual`，描述含「自身周围 3m（失败 5 层」
- 摇晃舞 (`official.yao-huang-wu`) — target.mode=`manual`，描述含「12m 内所有」
- 虫啸 (`official.chong-xiao`) — target.mode=`manual`，描述含「自身周围 3m」
- 电磁悬浮 (`official.dian-ci-xuan-fu`) — target.mode=`manual`，描述含「5m 内所有」
- 喋喋不休 (`official.die-die-bu-xiu`) — target.mode=`manual`，描述含「自身周围 5m」
- 放电 (`official.fang-dian`) — target.mode=`manual`，描述含「自身周围 3m」
- 飞叶风暴 (`official.fei-ye-feng-bao`) — target.mode=`manual`，描述含「锥形」
- 喷烟 (`official.pen-yan`) — target.mode=`manual`，描述含「自身周围 3m」
- 清除浓雾 (`official.qing-chu-nong-wu`) — target.mode=`self`，描述含「自身周围 30m」
- 新月舞 (`official.xin-yue-wu`) — target.mode=`manual`，描述含「3m 内所有」
- 勇鸟猛攻 (`official.yong-niao-meng-gong`) — target.mode=`manual`，描述含「直线」
- 种子闪光 (`official.zhong-zi-shan-guang`) — target.mode=`manual`，描述含「自身周围 3m）：敏捷豁免失败受伤并特防 -20」
- 子弹拳 (`official.zi-dan-quan`) — target.mode=`manual`，描述含「直线」
- 暗黑爆破 (`official.an-hei-bao-po`) — target.mode=`manual`，描述含「自身周围 2m」
- 冰封世界 (`official.bing-feng-shi-jie`) — target.mode=`manual`，描述含「自身周围 3m」
- 大声咆哮 (`official.da-sheng-pao-xiao`) — target.mode=`manual`，描述含「自身周围 3m」
- 古老之歌 (`official.gu-lao-zhi-ge`) — target.mode=`manual`，描述含「自身周围 3m 所有敌方）：感知豁免失败受伤并 +3 层瞌睡」
- 广域防守 (`official.guang-yu-fang-shou`) — target.mode=`manual`，描述含「3m 内所有」
- 雷击 (`official.lei-ji`) — target.mode=`manual`，描述含「直线」
- 奇妙空间 (`official.qi-miao-kong-jian`) — target.mode=`manual`，描述含「30m 内所有」
- 清除之烟 (`official.qing-chu-zhi-yan`) — target.mode=`manual`，描述含「自身周围 3m」
- 同步干扰 (`official.tong-bu-gan-rao`) — target.mode=`manual`，描述含「自身周围 12m 内与你至少共享一个属性的敌方目标造成伤害」
- 污泥波 (`official.wu-ni-bo`) — target.mode=`manual`，描述含「自身周围 3m）：敏捷豁免失败受伤并 +3 层中毒」
- 直冲钻 (`official.zhi-chong-zuan`) — target.mode=`manual`，描述含「直线」
- 重踏 (`official.zhong-ta`) — target.mode=`manual`，描述含「自身周围 3m 站在地面上的目标」
- 大地神力 (`official.da-di-shen-li`) — target.mode=`manual`，描述含「自身周围 3m」
- 根源波动 (`official.gen-yuan-bo-dong`) — target.mode=`manual`，描述含「直线」
- 耕地 (`official.geng-di`) — target.mode=`self`，描述含「自身周围 30m（迷宫房间整间）内所有背景/普通场地状态与屏障分别进行施法属性对抗（无施术者 DC 10）」
- 落英缤纷 (`official.luo-ying-bin-fen`) — target.mode=`manual`，描述含「自身周围 3m」
- 魅惑之声 (`official.mei-huo-zhi-sheng`) — target.mode=`manual`，描述含「锥形」
- 魔法闪耀 (`official.mo-fa-shan-yao`) — target.mode=`manual`，描述含「锥形」
- 抛物面充电 (`official.pao-wu-mian-chong-dian`) — target.mode=`manual`，描述含「自身周围 2m」
- 千波激荡 (`official.qian-bo-ji-dang`) — target.mode=`manual`，描述含「锥形」
- 钻石风暴 (`official.zuan-shi-feng-bao`) — target.mode=`manual`，描述含「锥形」
- 冲岩 (`official.chong-yan`) — target.mode=`manual`，描述含「直线」
- 电气场地 (`official.electric-terrain`) — target.mode=`self`，描述含「自身周围 30m 展开 5 层「电气场地」（5 环 10 层）」
- 多属性攻击 (`official.duo-shu-xing-gong-ji`) — target.mode=`manual`，描述含「5m 内所有」
- 跺脚 (`official.duo-jiao`) — target.mode=`manual`，描述含「自身周围 3m」
- 极光幕 (`official.ji-guang-mu`) — target.mode=`manual`，描述含「自身周围 3m（5 环 6m）友方 170→215 威力护盾 10 回合」
- 流星闪冲 (`official.liu-xing-shan-chong`) — target.mode=`manual`，描述含「直线」
- 十万马力 (`official.shi-wan-ma-li`) — target.mode=`manual`，描述含「直线」
- 水流裂破 (`official.shui-liu-lie-po`) — target.mode=`manual`，描述含「直线」
- 自然之怒 (`official.zi-ran-zhi-nu`) — target.mode=`manual`，描述含「自身周围 6m 所有敌方）：魅力豁免失败受 80 威力妖精特殊伤害、成功修正 -2」
- DD 金勾臂（DD金勾臂） (`official.d-d-jin-gou-bi`) — target.mode=`manual`，描述含「直线」
- 丛林治疗 (`official.cong-lin-zhi-liao`) — target.mode=`manual`，描述含「自身周围 3m 所有友方含自己）：可选驱散一种常见负面累积状态 3 层（每升一环 +1 层）」
- 腐蚀气体 (`official.fu-shi-qi-ti`) — target.mode=`manual`，描述含「自身周围 4m（每升 1 环 +0.5m）内除你之外所有敌方体质豁免失败获得 5 层腐蚀」
- 破音 (`official.po-yin`) — target.mode=`manual`，描述含「自身周围 3m（5 环每专注回合 +1m 至多 6m）所有目标感知豁免（耳聋自动成功）失败受伤并 3 层共振（力场）/3 层麻痹（电）」
- 铁滚轮 (`official.tie-gun-lun`) — target.mode=`manual`，描述含「直线」
- 虫扑 (`official.chong-pu`) — target.mode=`manual`，描述含「直线」
- 豁出去 (`official.huo-chu-qu`) — target.mode=`manual`，描述含「直线」
- 铠农炮 (`official.kai-nong-pao`) — target.mode=`manual`，描述含「3m 内所有」
- 魅诱之声 (`official.mei-you-zhi-sheng`) — target.mode=`manual`，描述含「3m 内所有」
- 喷射拳 (`official.pen-she-quan`) — target.mode=`manual`，描述含「直线」
- ……（其余 39 条已省略，按需调高脚本内 limit 查看）

## P1 · 直接使用 targets[0] 且未见明显判空（3）

- 伏特攻击 (`official.fu-te-gong-ji`) — 直接使用 `targets[0]` 且未见明显判空
- 大地神力 (`official.da-di-shen-li`) — 直接使用 `targets[0]` 且未见明显判空
- 沥青射击 (`official.li-qing-she-ji`) — 直接使用 `targets[0]` 且未见明显判空

## P1 · 区域/延迟效果缺少清理钩子或提醒（0）

_无命中_

## P2 · 占位/调试标记（0）

_无命中_

## P2 · 含“手动”字样的 hint/remind（可评估是否能用新 API 升级）（386）

- 绑紧 (`official.bang-jin`) — "2 环起：每次受伤力量豁免失败物攻叠加 -10，最多 -50（请手动控制上限）。" "4 环起：可用攻击动作施放绑紧。" "6 环：脱离绑紧擒抱时移除该招式附
- 变身 (`official.bian-shen`) — "变身：请手动在角色卡中替换战斗数据为目标生物（挑战等级 ≤ 环位×30 且不超过自身挑战等级）；保留自身思想与智力/感知/魅力，HP/PP 与上限不变；变身期
- 地球上投：飞空坠地 (`official.di-qiu-shang-tou-fei-kong-zhui-di`) — t.name + " 未被你擒抱，无法使用飞空坠地。" t.name + " 与你一起从 " + h + "m 坠落；落点直径 " + h + "m 内其他目标
- 瞪眼 (`official.deng-yan`) — "4 环：因瞪眼陷入恐慌的敌人须在回合内执行疾走远离且不能做其他动作（含附赠动作与反应），请由 DM 手动处理。"
- 电光一闪 (`official.dian-guang-yi-shan`) — "4 环：对被本招式命中的目标，你的借机攻击获得优势，直到你的下回合开始（请手动记录）。" "6 环：可消耗 PP 进入「无羁」状态至本回合结束：可不消耗资源移
- 定身法 (`official.ding-shen-fa`) — t.name + " 被定身：无法使用含姿势（S）成分的招式、敏捷豁免劣势；每次使用招式需感知豁免失败则无法成功并扣除资源；移动力消耗 +1 倍；每回合开始可再
- 恶魔之吻 (`official.e-mo-zhi-wen`) — "4 环：被催眠的目标醒来后进入对你的恐慌 2 回合（每回合开始感知豁免，失败须用全部移动力远离你；成功则恐慌自然结束），请手动添加。" "6 环：梦想状态中的
- 反射壁 (`official.fan-she-bi`) — "反射壁" + "：请选中范围内（" + rad + "m）的所有友方（含自己）；护盾持续 10 回合，目标回合开始时若离开中心超过 " + rad + "m，
- 光墙 (`official.guang-qiang`) — "光墙" + "：请选中范围内（" + rad + "m）的所有友方（含自己）；护盾持续 10 回合，目标回合开始时若离开中心超过 " + rad + "m，请
- 吼叫 (`official.hou-jiao`) — "吼叫范围：你前方 " + (ring >= 6 ? 12 : 6 t.name + " 陷入恐慌：回合开始时需再次感知豁免，失败则必须用全部动作疾走远离你（请
- 火焰旋涡 (`official.huo-yan-xuan-wo`) — t.name + " 被拉向漩涡中心 " + (ring >= 6 ? 3 : 1.5 "火焰旋涡（半径 " + rad + "m，困难地形）：区域内开始回合或
- 汲取 (`official.ji-qu`) — "6 环：濒死状态目标受到伤害时获得 1 层力竭（未自动化，请 DM 手动记录）。"
- 寄生种子 (`official.ji-sheng-zhong-zi`) — "6 环：寄生种子结束时可传染给目标周围 3m 内随机一名未被寄生的敌人（请手动处理）。"
- 夹住 (`official.jia-zhu`) — "3 环起：被擒抱目标每回合开始额外敏捷豁免，失败物防可叠加 -10（5 环起上限 -70）；4 环起其脱离擒抱的运动对抗劣势；请手动叠加与记录。"
- 尖刺加农炮 (`official.jian-ci-jia-nong-pao`) — "尖刺加农炮（锥形）：前方 3m 锥形范围内所有目标承受相同次数的尖刺攻击（请选中范围内所有目标）。" "3 / 6 环：常规形态尖刺可穿透主目标命中身后另一目
- 角撞 (`official.jiao-zhuang`) — "4 环起：本招式的物防下降可叠加，最多 -50（请手动控制）。" "6 环起：可用攻击动作施放角撞。"
- 居合劈 (`official.ju-he-pi`) — "预备居合劈时自动获得固有招式「居合劈：圆斩」，解除预备时移除（请手动添加/移除）。"
- 剧毒 (`official.ju-du`) — "剧毒：若你拥有至少 30 点毒属性一致加成（STAB），目标的体质豁免具有劣势，请手动改为劣势或自行判断。" "6 环：若目标处于剧毒状态且本次体质豁免失败，
- 泡沫光线 (`official.pao-mo-guang-xian`) — t.name + " 附着泡泡（持续 2 回合，隐身也不消失）；其受击或持续时间结束时泡泡破裂：体质豁免失败获得 " + (ring >= 6 ? 5 : 2 
- 劈开 (`official.pi-kai`) — "2 环起：预备本招式时获得同环位派生招式「劈开：普通攻击」，解除预备时移除（请在招式库手动添加/移除）。" "5 环：劈开暴击时攻击掷骰额外 +5（请手动在掷
- 破坏光线 (`official.po-huai-guang-xian`) — "破坏光线范围：前方 " + (ring >= 6 ? 5 : 3 t.name + " 受击：每 1 点伤害消耗其护盾 2 点（溢出伤害不转移）；并需魅力豁免
- 三重攻击 (`official.san-chong-gong-ji`) — "三重攻击 6 环：正文写「每道光束威力增加到 45」与升环规则「每升一环 +5」冲突，当前按 " + p + " 威力结算，请 DM 确认。" "三重攻击：后
- 深渊翻滚 (`official.shen-yuan-fan-gun`) — "深渊翻滚：擒抱失败（运动 " + mine.total + " vs " + theirs.total + "），招式失败且不返还 PP。" "3 环起：擒抱
- 摔打 (`official.shuai-da`) — "5 环起：可用攻击动作施放摔打。" t.name + " 未通过力量豁免：请手动缴械" + (已缴械或无法缴械 ? "。" : "（若其无法被缴械或已被缴械，
- 双倍奉还 (`official.shuang-bei-feng-huan`) — "双倍奉还：状态持续至你的下回合开始（6 环至下下回合开始）；期间每次受到物理伤害会记录伤害量；可主动结束状态（移除状态时自动触发反击）；失能则移除且不反击。"
- 水炮 (`official.shui-pao`) — "水炮范围：你前方 3m 宽 12m 远洪流（受威胁）；请选中范围内目标。" "撞击墙面：受 60 威力无属性物理钝击状态伤害（每已被击退 1m，威力 -5；5
- 泰山压顶 (`official.tai-shan-ya-ding`) — "泰山压顶：该招式攻击受重力加速度系数影响（请按桌面规则手动调整）。"
- 替身 (`official.ti-shen`) — "替身：消耗 " + cost + " HP，当前 " + n + " 个替身（阈值 d20 ≥ " + threshold + " 命中本体）；替身 HP 约
- 挖洞 (`official.wa-dong`) — "挖洞：处于地下（最多 10 回合）：直接攻击伤害修正 -1，可无视地面障碍移动；可随时无消耗回到地面（请手动移除状态）；可用同环位「挖洞：掘地攻击」；专注时视
- 纹理 (`official.wen-li`) — "纹理：" + 属性 + " 属性一致加成 +30（最高不超过 +40，若原 STAB 已有 +30 请手动只加 +10）；环境隐匿优势由 DM 判定。"
- 吸取 (`official.xi-qu`) — "吸取 5 环：已放弃治疗；目标的力量/智力豁免获得劣势。" "吸取 6 环：目标 HP≤50% 受到伤害时需体质豁免，失败获得 1 层力竭（HP≤25% 自动
- 折弯汤匙 (`official.zhe-wan-tang-chi`) — t.name + " 被魅惑（10 回合）：其回合内被迫用全部移动力沿最近路径靠近你且无法执行其他操作；每回合开始可感知豁免解除（请手动处理）。" "3 环起：
- 啄钻 (`official.zhuo-zuan`) — "啄钻：直线冲锋至多 " + (ring >= 4 ? 12 : 6 t.name + " 未能阻挡：被卷入冲锋并击退到终点（撞击者不会再次受伤害与豁免）；请手
- 冰雹 (`official.bing-bao`) — "冰雹 / 光照不足（1 分钟）", layers + " 层" + envName + "持续 1 分钟（10 回合），到期请手动移除。", { turns:
- 大晴天 (`official.da-qing-tian`) — "大晴天：无法驱散已有法术创造的黑暗。" "暴晒 / 强烈光照（1 分钟）", layers + " 层" + envName + "持续 1 分钟（10 回合
- 电磁炮 (`official.dian-ci-pao`) — "电磁炮范围：自身前方 3m 宽、12m 长直线（请选中范围内所有目标）。" "电磁炮：施放后自身陷入 2 回合失能（该状态无法被驱散）。" "电气场地（10 
- 钢翼 (`official.gang-yi`) — "钢翼：力量检定成功（DC " + (12 + ring "钢翼：力量检定失败（DC " + (12 + ring "钢翼 5 环起：你的借机攻击可以使用本招式
- 高速旋转 (`official.gao-su-xuan-zhuan`) — "高速旋转：对自身触及范围内所有目标造成 105 威力一般物理钝击（请选中范围内目标，请跳过自己）；若你拥有束缚、导致移动力下降的状态（仅移动力下降）或弱化，或
- 骨棒乱打 (`official.gu-bang-luan-da`) — "骨棒乱打：消耗 1 动作 + 1 附赠动作，以主手骨棒普通攻击连续攻击同一目标（每次累计额外攻击减值 -" + penalty + "，6 环起 -4）；本工
- 骨棒召唤 (`official.gu-bang-zhao-huan`) — "骨棒召唤：需主手与副手均不持物；以 1 附赠动作召唤两根骨棒（长棍，地面属性一致加成，威力 " + p + "，地面物理钝击，1kg，轻型/灵巧），持续专注至
- 光合作用 (`official.guang-he-zuo-yong`) — "3 / 5 环：治疗后可令自身一项能力弱化向基准值回归 10 / 20（请手动调整）。" "6 环：本次消耗全部移动力换取治疗 +2；直到你的下回合开始不能主
- 光愈 (`official.guang-yu`) — "3 环追加：移除受到治疗的友方身上各一项能力弱化（请手动处理）。" "光愈·持续", "每回合开始对周围 3m 友方再次治疗（威力 " + p + "，伤害修
- 滚动 (`official.gun-dong`) — "滚动：消耗 1 动作 + 1 附赠动作进入「滚动」状态（最多 10 回合，可在自己回合无消耗结束）；期间无法使用其他大部分招式/法术与投掷、使用道具，但可跳跃
- 接棒 (`official.jie-bang`) — "接棒：消耗 3m 移动力并移动到 6m 内目标身旁（该移动会招致借机攻击；5 环起不招致。请手动处理位置与借机攻击）。" "4 环起才可指定非自愿目标。" "
- 借力摔 (`official.jie-li-shuai`) — t.name + " 运动对抗失败（" + theirs.total + " vs " + mine.total + "）：可将其投掷至最远 6m 的位置（受威
- 镜面反射 (`official.jing-mian-fan-she`) — "镜面反射：受到特殊伤害时可用 1 反应进入状态（至多至下回合开始，6 环至下回合结束）；期间记录每次受到的特殊伤害；状态主动或被动结束时立即对 12m（4 环
- 看穿 (`official.kan-chuan`) — "看穿：施法距离 6m；升环每翻一倍可多指定一个目标（请手动多选）；剧情上用于洞悉或察觉技术检定时可获得优势。"
- 连斩 (`official.lian-zhan`) — "连斩：消耗 1 动作 + 1 附赠动作；每次攻击后累计额外攻击减值（第 2 次 -5、第 3 次 -10…），直到大失败或攻击掷骰最终值 ≤0；本工具按参数「
- 棉孢子 (`official.mian-bao-zi`) — "棉孢子范围：你前方 1m 宽 6m 远（5 环改为 6m 锥形且不再影响友方）；目标敏捷豁免失败后移动力下降 " + drop + "m，持续 " + tur
- 目标锁定 (`official.mu-biao-suo-ding`) — "目标锁定：施法距离 6m；升环每翻一倍可多指定一个目标（请手动多选）；剧情上用于调查或洞悉技术检定时可获得优势。"
- 气旋攻击 (`official.qi-xuan-gong-ji`) — "气旋攻击范围：自身前方 " + (ring >= 6 ? "3m" : "1m" "气旋攻击·" + 区域效果, layers + " 层" + 区域效果 +
- 气压场 (`official.qi-ya-chang`) — "气压场使用失败：仅露天环境或不可思议迷宫内可用（否则本招式失败，仍消耗动作与次数）。" "气压上升（1 分钟）", layers + " 层气压上升持续 1 
- 撒娇 (`official.sa-jiao`) — "撒娇：施法距离 6m 单体；4 环起可改为反应（当施法距离内生物要攻击你时，在其攻击前施放）；6 环若目标被魅惑成功，则该次攻击失效且不消耗其原本要消耗的施法
- 神速 (`official.shen-su`) — "神速：消耗 1 附赠动作奔跑至 " + (6 + extra "神速：消耗 " + (steps * 2 "神速 6 环：直到你的下回合开始前，每有 1m 未
- 甜甜香气 (`official.tian-tian-xiang-qi`) — "甜甜香气范围：以你为中心 " + (6 + Math.max(0, ring - 2 t.name + "：敏捷检定与豁免具有劣势（已由状态施加）；受到伤害时
- 铁尾 (`official.tie-wei`) — "铁尾 6 环：你选择攻击触及范围内的所有生物，本次攻击伤害修正 -1。" "铁尾（3 环预备反应）：若本次攻击为近战或远程投射物/光束等可被盾牌防御的攻击（非
- 小偷 (`official.xiao-tou`) — "小偷：偷取 " + t.name + " 的「" + 偷取项 + "」能力变化等级 " + amt + " 层（目标 -" + amt + "，你 +" + 
- 心之眼 (`official.xin-zhi-yan`) — "心之眼（4 环）：本回合内所有攻击无视命中减值（已注入 10 次；本回合结束时请手动清空剩余次数）；每短休可使用 2 次。" "心之眼：本回合内下一次攻击无视
- 音速拳 (`official.yin-su-quan`) — "收束拳锋需 2 环起（2–3 环 1m×4m，4 环起 1m×8m）。" "音速拳范围：" + (收束拳锋 ? "前方 1m 宽 " + (ring >= 4
- 章鱼桶炮 (`official.zhang-yu-tong-pao`) — "章鱼桶炮：12m 单体（受威胁）；墨汁沾身期间目标命中 -2 且无法受益于常规隐形；若在水中使用，还会以你为中心制造 1m×1m×1m 墨水区域（区域内目标受
- 治愈铃声 (`official.zhi-yu-ling-sheng`) — "治愈铃声：作用范围为 6m 内听得见你的友方目标（含自己），请选中范围内友方。" "5 环起：可驱散的状态范围扩大到高等复原术范围（由 DM 判定）。" "恢
- 终焉之歌 (`official.zhong-yan-zhi-ge`) — "终焉之歌：获得 4 回合状态；施放回合不结算，此后每个你的回合开始时（含状态结束的那回合）对自身周围 6m 内所有单位（含自己与队友，4 环起不影响友方）造成
- 蛛网 (`official.zhu-wang`) — "蛛网：在 6m 内指定一点生成 1m×1m×1m 蛛网区域（持续 8 小时；仪式可 1 分钟施放；升环每翻一倍可多指定一个 1m³ 区域）。区域内的生物与一回
- 暗影拳 (`official.an-ying-quan`) — "暗影拳：3 环起可使用 1 个攻击动作施放；2 环起施法距离 3m；本招式视为徒手近战攻击。" "暗影拳（5 环）：若你处于幽暗场地或光照不足 ≥5 层区域，
- 爆炸烈焰 (`official.bao-zha-lie-yan`) — "爆炸烈焰：半径 4m 范围内获得 5 层气温上升（5 回合，重叠不叠加）；你陷入 2 回合无法驱散的失能。" + (ring >= 6 ? "6 环：区域开始
- 冰球 (`official.bing-qiu`) — "冰球：消耗 1 动作 + 1 附赠动作进入「冰球」状态（最多 10 回合，可在自己回合不消耗资源结束）；期间无法使用其他大部分招式/法术与投掷、使用道具，但可
- 充电 (`official.chong-dian`) — "充电：专注至多 1 分钟。专注期间你使用不需要专注的电属性招式时，该招式伤害修正 +1 且攻击获得优势，随后终止对本招式的专注（请手动结束专注）。"
- 疯狂植物 (`official.feng-kuang-zhi-wu`) — "疯狂植物：半径 4m 困难地形 1 分钟；区域内每主动/被动移动 1m 受 50 威力草特殊穿刺状态伤害（请手动结算）；你陷入 2 回合无法驱散的失能。" +
- 过热 (`official.guo-re`) — "过热：你周围 5m 内除你外所有目标（请全部选中且不要包含自己）；使用后自身特攻 -60（可叠加）；不受受威胁影响。" "6 环：残留「过热区域」5 回合（炎
- 火焰踢 (`official.huo-yan-ti`) — t.name + "：火焰踢暴击 → 其所有豁免具有劣势（请手动记录）。" t.name + "：被击退 → 你下次火焰踢对其暴击阈值 -1，持续 1 回合。"
- 金属音 (`official.jin-shu-yin`) — "金属音：自身周围 " + rad + "m 内能听见声音的所有目标（感知豁免劣势）；3 环起不再影响友方。" "金属音 6 环：" + t.name + " 
- 渴望 (`official.ke-wang`) — t.name + "：力量豁免失败被缴械（请手动移除其武器/物品）。" "渴望：夺取 " + t.name + " 的「" + st + "」能力变化等级 " 
- 蛮干 (`official.man-gan`) — "蛮干（剧情）：不造成伤害，你的一次力量技术检定获得优势（请手动处理）。" "蛮干：" + t.name + " 剩余 HP 百分比（" + Math.roun
- 蛮力 (`official.man-li`) — "蛮力：处于「蛮力」状态期间不能再次使用本招式。" "蛮力：进入「蛮力」状态 " + turns + " 回合，力量 +" + str + "、力量豁免优势；期
- 冥想 (`official.calm-mind`) — "2 环每短休 2 次，5 环每短休 3 次。" "冥想专注模式：期间不可行动/移动/视听，力敏豁免自动失败，智感豁免优势" + (ring >= 6 ? "，
- 魔法反射 (`official.mo-fa-fan-she`) — "魔法反射：1 反应（看见 12m 内一个目标即将对另一目标使用种族招式时）。反弹所有不依赖攻击掷骰的效果与治疗效果，视为攻击者对自己使用了该招式（请手动把被反
- 拍落 (`official.pai-luo`) — t.name + "：无物可缴 → 伤害前力量豁免失败，本次伤害修正 +1。" t.name + "：力量豁免失败被缴械（请手动移除其武器/物品）" + (ri
- 喷水：暴雨 (`official.pen-shui-bao-yu`) — "喷水：暴雨：12m 内指定点周围半径 " + rad + "m、高 30m 的柱状区域（请用瞄准点并把范围内目标选中）；当前 HP 缺失 " + hpLoss
- 潜水 (`official.qian-shui`) — "潜水", "潜入地下水中至多 10 回合：特殊隐形、直接攻击伤害修正 -1、可无视地面障碍移动；获得同环位「潜水：潜水突袭」。", { turns: 10, 
- 神通力 (`official.shen-tong-li`) — t.name + "：到下下回合开始不能使用反应（请手动记录）。" t.name + "：专注被打断。"
- ……（其余 306 条已省略，按需调高脚本内 limit 查看）
