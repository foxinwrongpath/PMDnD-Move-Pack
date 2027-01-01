# 宝可梦特性与职业动作生成进度

> 约定见 [CONVENTIONS.md](./CONVENTIONS.md)；数据与状态见 [manifest.json](./manifest.json)。

| 批次 | 范围 | 条目 | 状态 | 备注 |
| --- | --- | --- | --- | --- |
| extras-01 | `abilities/abilities.ts` 前 20 条 | AR系统、一口导弹、一猩一意、一般皮肤、下载、不仁不义、不屈之心、不屈之盾、不挠之剑、不服输、乘风、亲子爱、兆级电压、先行治疗、全能变身、共生、冰冻之躯、冰冻皮肤、冰鳞粉、分析 | 已生成、校验通过 | 首 20 条特性：主动类用 nextAttackMod/setType/attrMod/heal，触发类用 onBeforeAttack/onStatusApplied/onTurnStart/onDamageIncoming，规则类 hint |

| extras-03 | abilities.ts | 20 | 复制、多属性、天恩、太晶变形、太晶甲壳、太阳之力、夸克充能、女王的威严、好胜、妖精皮肤、始源之海、威吓、孢子、尾甲、干燥皮肤、幻影防守、庞克摇滚、异兽提升、引水、引火 | 已生成、校验通过 |

| extras-04 | abilities.ts | 20 | 引爆、强壮之颚、强子引擎、强行、归零化境、德尔塔气流、心眼、怒火冲天、怪力钳、怪药、恒净之躯、恶臭、愤怒甲壳、愤怒穴位、慢出、慢启动、懒惰、战斗切换、战斗盔甲、扬沙 | 已生成、校验通过 |

| extras-05 | abilities.ts | 20 | 拟态、持久力、捡球、掉出种子、接球手、搬岩、斗争心、无关天气、无实体、无形拳、无防守、日照、早起、有色眼镜、梦魇、棉絮、棱镜装甲、款待、正电、毒傀儡 | 已生成、校验通过 |

| extras-06 | abilities.ts | 20 | 毒刺、毒手、毒满地、毒疗、毒锁链、毛皮大衣、毛茸茸、气场破坏、气闸、污泥浆、沙之力、治愈之心、活力、涡轮火焰、淳朴、游魂、湿气、湿润之声、漆黑嘶鸣、火焰之躯 | 已生成、校验通过 |

| extras-07 | abilities.ts | 20 | 灭亡之躯、灾祸之剑、灾祸之玉、灾祸之简、灾祸之鼎、热交换、焦香之躯、熔岩铠甲、熟成、狙击手、甘露之蜜、甜幕、甩不掉的气味、电力转换、电晶体、电气制造者、电气引擎、电气皮肤、画皮、界限盾壳 | 已生成、校验通过 |

| extras-08 | abilities.ts | 20 | 疾风之翼、白色烟雾、看门犬、破格、硬壳盔甲、硬爪、磁力、神奇守护、穿透、笨拙、粉彩护幕、粗糙皮肤、精神制造者、紧张感、终结之地、结冻头、结实、绯红脉动、群聚变形、胆量 | 已生成、校验通过 |

| extras-09 | abilities.ts | 20 | 胜利之星、能量点、脑核之力、自然回复、自由者、舍身、舞者、花之礼、花幕、芳香幕、苍白嘶鸣、草之毛皮、菌丝之力、蒸汽机、蓄电池、薄雾制造者、虫族感应、蜕皮、螺旋尾鳍、诱爆 | 已生成、校验通过 |

| extras-10 | abilities.ts | 20 | 负电、超幸运、超级发射器、跃跃欲逃、跟风、蹒跚、软弱、达摩模式、过滤、远隔、迷人之躯、逃跑、遇水凝固、避雷针、采蜜、金属防护、钢之意志、钢能力者、铁刺、铁拳 | 已生成、校验通过 |

| extras-11 | abilities.ts | 20 | 锋锐、镜甲、防弹、阴晴不定、降雨、降雪、除障、隔音、雨盘、青草制造者、静电、面影辉映、颊囊、风力发电、飞出的内在物、飞毛腿、飞行、飞行皮肤、飞行（代替跳跃）、食草 | 已生成、校验通过 |

| extras-12 | abilities.ts、artificer.ts | 20 | 饱了又饿、魂心、魔法镜、魔法防守、鱼群、鲜艳之躯、鳞粉、黄金之躯、黏滑、龙颚；2–4重不稳定灵药 10 条 | 已生成、校验通过 |

| extras-13 | artificer.ts | 20 | 4–7重不稳定灵药 14 条、上位/下位机关秘术 6 条 | 已生成、校验通过 |

| extras-14 | artificer.ts、bard-fighter.ts、warlock.ts、wizard.ts、barbarian.ts、misc.ts、sorcerer.ts、rogue-ranger.ts | 20 | 机关陷阱 2、不屈、不死图腾、不死奴仆、专心炽志、乱击剑舞、人剑合一、众神眷恩、伟力推动、传送门跃、借力打力、偷袭、催眠凝视、元素之怒、元素亲和、元素佑体、元素凝身 3 条 | 已生成、校验通过 |

| extras-15 | misc.ts、barbarian.ts、sorcerer.ts | 20 | 元素凝身 18 条、元素战刃、元素狂怒 | 已生成、校验通过 |

| extras-16 | warlock.ts、rogue-ranger.ts、wizard.ts、bard-fighter.ts、monk.ts | 20 | 元素赐福、光耀之魂、创造幻影护符、制作甜甜圈、剑刃风暴、剑歌、沉郁、激昂、动作如潮、协同舞步、卓越战技 10 条 | 已生成、校验通过 |

| extras-17 | monk.ts、bard-fighter.ts、wizard.ts、artificer.ts、warlock.ts、cleric-paladin.ts | 20 | 卓越战技 6 条、反射闪避、反魅惑、变换身形、变速齿轮、史诗风格 2 条、咒剑诅咒、唤醒心灵、回影显现/现身、回气、回退指针、圣疗、坚强防守 | 已生成、校验通过 |

| extras-18 | barbarian.ts、wizard.ts、artificer.ts、rogue-ranger.ts、cleric-paladin.ts、monk.ts | 20 | 坚韧狂暴、坟冢之力、复原药剂、大师机关秘术 4 条、曳光弹、天眼通、奇械师注法 4 条、奇袭、奥术回想 3 条、奥术守御、奥术射击 2 条 | 已生成、校验通过 |

| extras-19 | monk.ts、cleric-paladin.ts、misc.ts、wizard.ts、barbarian.ts、rogue-ranger.ts、bard-fighter.ts、warlock.ts、artificer.ts | 20 | 奥术射击 6 条、奥法之书/技艺/暂滞/守御之歌/守御剑舞/守御闪光/宗主之命、威慑之姿、宇宙预兆 2 条、实验性灵药 4 条 | 已生成、校验通过 |

| extras-20 | artificer.ts、rogue-ranger.ts、wizard.ts、warlock.ts、misc.ts、barbarian.ts、sorcerer.ts、monk.ts | 20 | 实验性灵药 2 条、宿敌克星、属性崩解/手雷/探测、巅峰守护、巨人之踢/巨人狂暴、巫咒盔甲、曳光弹（疗）、布置机关、幻影/幻象 5 条、幽影斗篷、序列意识、异界光翼 | 已生成、校验通过 |

| extras-21 | cleric-paladin.ts | 20 | 引导神力充能 2 条 + 引导神力选项 18 条（仇敌誓言…自然之域） | 已生成、校验通过 |

| extras-22 | cleric-paladin.ts、sorcerer.ts、artificer.ts、monk.ts、rogue-ranger.ts、misc.ts、warlock.ts、wizard.ts | 20 | 引导神力 5 条 + 战争祭祀充能、强效治疗、归复平衡、律令之壁、归零、影之殉难 2 条、心如止水、心灵传送、快手、急救术、恶作剧大王吧、惧怖收割、战场即兴药水、战意充能 | 已生成、校验通过 |

| extras-23 | monk.ts、bard-fighter.ts、misc.ts、sorcerer.ts、rogue-ranger.ts、cleric-paladin.ts | 20 | 战意 3 条、战斗激励、战斗风格：守护、扭曲幸运、扰神之词、游侠技巧 12 条、抑制元素 | 已生成、校验通过 |

| extras-24 | wizard.ts、artificer.ts、cleric-paladin.ts、monk.ts、misc.ts、rogue-ranger.ts、barbarian.ts、bard-fighter.ts、sorcerer.ts、warlock.ts | 20 | 投射守御、抗性灵药、护卫灵光、拨挡攻击、指导充能、指引之风、振奋之潮、振奋魔法 2 条、推击剑舞、操控混沌、收割者、收束未来、无尽咒缚、无属性探测盐计数、无常反冲、时间租赁、星座交错、星罗棋布、星耀形态：差不多娃娃座 | 已生成、校验通过 |

| extras-25 | wizard.ts、misc.ts、artificer.ts、sorcerer.ts、rogue-ranger.ts、monk.ts、bard-fighter.ts、barbarian.ts | 20 | 星辰指引、显灵体、暗影一击、暗影技艺 5 条、暗影步、术式改进 3 条、术法点、机械之心 2 条、极效潜行、极致穿刺、构颂史诗充能、树界降诞 2 条 | 已生成、校验通过 |

| extras-26 | artificer.ts、barbarian.ts、rogue-ranger.ts、wizard.ts、monk.ts、misc.ts、warlock.ts | 20 | 校零、根击千钧、梁上君子、次级咒术 6 条、气、气共振 2 条、气息精通、气术转化、治愈之光、治疗防护模块、法师之手·诈术 3 条、波导力：庇护力场 | 已生成、校验通过 |

| extras-27 | monk.ts、rogue-ranger.ts、sorcerer.ts、warlock.ts、misc.ts、bard-fighter.ts、barbarian.ts、artificer.ts | 20 | 波导力：念力控物/波导共鸣/波导打击/灵力跃动、波导斗篷、波导气场、波导看破、波导骰计数 2 条、混乱之潮、混元体、游刃有余、潇洒气质、激励光环、激昂、灵光一闪、灵树枝杈、熵光结界、物品注法、狂怒 | 已生成、校验通过 |

| extras-28 | barbarian.ts、sorcerer.ts | 20 | 狂暴、狂暴：活力之涌、狂热威仪、狂野浪潮 8 条、狂野魔法浪涌 10 条（云雾术/变形术/困惑术/守住/宝箱坠落/撒娇/棘藤棒/油腻术/浮空术/火球术） | 已生成、校验通过 |

| extras-29 | sorcerer.ts、rogue-ranger.ts、warlock.ts、wizard.ts、monk.ts、misc.ts、cleric-paladin.ts、barbarian.ts | 20 | 狂野魔法浪涌 2 条、猎人技巧：遁术、玄奥秘法、王车易位、甜甜圈之主、疾风连击 2 条、痛心复仇、直觉闪避、直觉魅惑、盾墙、真气驻拳、知己知彼 2 条、神佑医者、神圣干预、神圣感知、神圣誓忠、神性之怒 | 已生成、校验通过 |

| extras-30 | barbarian.ts、warlock.ts、rogue-ranger.ts、monk.ts、artificer.ts、wizard.ts、cleric-paladin.ts、bard-fighter.ts | 20 | 神果、神柱诅咒、秘术射击、秘法冲锋、符之契约、策略 9 条、箭雨、粗制药水计数、精通次级幻影、精通至圣斩、精通防护、统御魔法：命令术 | 已生成、校验通过 |

| extras-31 | rogue-ranger.ts、artificer.ts、warlock.ts、misc.ts、cleric-paladin.ts、barbarian.ts、bard-fighter.ts、sorcerer.ts | 20 | 肮脏技巧 3 条、能力变化模块、自然守护、自然行者 2 条、自然馈赠灵药、至圣斩、至高韧性、荒野领主、蓄力重击、融身入影、诗人激励、语出惊人、读心暗示术、赐命之源、赐福打击、超魔法 2 条 | 已生成、校验通过 |

| extras-32 | sorcerer.ts、monk.ts、artificer.ts、misc.ts、rogue-ranger.ts | 20 | 超魔法 5 条、轻身坠、辅助打击模块、闪电发射器、防护场、醉人之拳、醉拳技巧、醉汉机运、锋锐剑影、随战指导 5 条、鉴识之眼、险境求生 | 已生成、校验通过 |

| extras-33 | misc.ts、artificer.ts、monk.ts、wizard.ts、sorcerer.ts、barbarian.ts、cleric-paladin.ts、rogue-ranger.ts、warlock.ts | 20 | 随战指导：迅捷、雷霆战拳、震慑拳、预兆、风暴之心、风暴导向 5 条、风暴灵光 3 条、风暴狂怒、风灵之翼、飞檐走壁、饮命者、魔箭充能、魔素炼金、魔能斩 | 已生成、校验通过 |

| extras-34 | artificer.ts、warlock.ts | 20 | 魔能炮台、魔能祈唤 19 条（不谐低语/交友术/侦测善恶/侦测毒素/侦测魔法/加速术/动物交谈/医疗术/变形术/回生术/困惑术/大步奔行/强迫术/恶毒嘲笑/无声幻影/易容术/死云术/死者交谈/死者复活） | 已生成、校验通过 |

| extras-35 | warlock.ts、bard-fighter.ts | 20 | 魔能祈唤 18 条（治疗祷言/法师护甲/法术无效结界/灾祸术/疫病虫群/短讯术/祝福术/缓慢术/群体治愈真言/群体疗伤术/虚假生命/跳跃术/通晓语言/重伤术/银光锐语/降咒术/高等复原术/魅惑宝可梦）、魔能迅捷、鼓舞之移 | 已生成、校验通过 |

## 累计

- 条目总数：700（宝可梦特性 230 + 职业动作与特性 470）
- 已覆盖：700 / 700（generated 700）
- 待生成：0
- 排除：0
