/**
 * 批次 19（20 招）：万圣夜 / 万有引力 / 三旋击 / 三连箭 / 三连钻 / 上菜 / 下压踢 / 丛林治疗 /
 * 临别礼物 / 二连击 / 亚空裂斩 / 以牙还牙 / 仪仗魅剑 / 仪仗魅剑：普通攻击 / 伏特攻击 / 佯攻 /
 * 信号光束 / 信号打击 / 假哭 / 假跪真撞。
 */
import { IR_SCHEMA, type MoveProgram } from '../../../ir'

export const BATCH_19: MoveProgram[] = [
  // 万圣夜
  {
    schema: IR_SCHEMA,
    id: 'official.wan-sheng-ye',
    name: '万圣夜',
    description:
      '2 环（1 动作，6m）：魅力豁免失败（可主动放弃）获得「万圣夜」状态 1 分钟——计算属性相克时追加一次来自幽灵属性的属性修正；视为诅咒，可被移除诅咒/高等复原术移除。',
    meta: { ring: 2, power: 0, elemType: '幽灵', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '万圣夜', accumulate: false, stack: 10, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0, tags: ['诅咒'] }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (!save(t, "魅力").ok) {',
          '    status(t, "万圣夜", 10)',
          '    hint(t.name + " 获得「万圣夜」状态 1 分钟：计算属性相克时追加获得一次来自幽灵属性的属性修正（请手动按幽灵属性追加相克计算）；视为诅咒，可被移除诅咒或高等复原术等效应移除。")',
          '  } else {',
          '    hint(t.name + " 魅力豁免成功：未获得万圣夜状态（目标可主动选择让豁免失败）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 万有引力
  {
    schema: IR_SCHEMA,
    id: 'official.wan-you-yin-li',
    name: '万有引力',
    description:
      '1 环 70→140 草物理钝击（12m 受威胁）：敏捷豁免失败物防 -20；2 环体质豁免失败 +3 层困惑（5 环 5 层），对困惑目标伤害修正 +0.5；3 环可改自 6m 高处坠下苹果（≤100kg）并追加高空抛物效应；4 环可附赠专注至多 2 回合，下回合召唤半径 2m（6 环 3m）巨型苹果群攻。',
    meta: { ring: 1, power: 70, elemType: '草', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 70, 90, 110, 120, 130, 140][ring] ?? 70',
          'for (const t of targets) {',
          '  const mod = t.hasStatus("困惑") ? 0.5 : 0',
          '  damage(t, p, { type: "草", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  if (!save(t, "敏捷").ok) attrMod(t, "物防", -20)',
          '  if (ring >= 2 && !save(t, "体质").ok) status(t, "困惑", ring >= 5 ? 5 : 3)',
          '}',
          'hint("万有引力：该招式攻击受重力加速度系数影响；看不见目标但能看到其上空时也可施放。" + (ring >= 3 ? "3 环起可改让苹果自 6m 高处坠下（重量≤100kg，需场景有足够高度），额外触发高空抛物效应。" : "") + (ring >= 4 ? "4 环起可用 1 附赠动作开始专注本招式（不消耗 PP，至多 2 回合），保持到下回合可召唤半径 2m（6 环 3m）巨型苹果（≤200kg；6 环专注苹果 ≤400kg）对落点附近所有目标结算。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 三旋击
  {
    schema: IR_SCHEMA,
    id: 'official.san-xuan-ji',
    name: '三旋击',
    description:
      '2 环（触及）：连续 3 次冰物理钝击（20/40/50→115），任一击未命中或未造成伤害则中断；3 环起三击全命中则目标敏捷豁免失败物防 -20（5 环 -30）；4 环第 3 击命中 +3 层寒冷；6 环可攻击不同目标（每次可无移动力突进 2m 不招致借机），最后一击命中过的目标每次 +1 优势与 +0.5 修正。',
    meta: { ring: 2, power: 50, elemType: '冰', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const last = [0, 0, 50, 75, 90, 105, 115][ring] ?? 50',
          'const multi = ring >= 6 && targets.length > 1',
          'const main = targets[0]',
          'const prev = []',
          'let allHit = true',
          'for (let i = 0; i < 3; i++) {',
          '  const t = multi ? targets[Math.min(i, targets.length - 1)] : main',
          '  const pw = i === 0 ? 20 : i === 1 ? 40 : last',
          '  let advN = 0',
          '  let mod = 0',
          '  if (i === 2 && ring >= 6) {',
          '    let cnt = 0',
          '    for (const c of prev) { if (c === t.code) cnt++ }',
          '    advN = cnt',
          '    mod = 0.5 * cnt',
          '  }',
          '  const opts = { type: "冰", aspect: "钝击", modifier: mod, upcastBonus: false }',
          '  if (advN > 0) opts.adv = advN',
          '  const r = damage(t, pw, opts)',
          '  if (!r.hit || r.damage <= 0) { allHit = false; break }',
          '  prev.push(t.code)',
          '  if (i === 2 && ring >= 4) status(t, "寒冷", 3)',
          '}',
          'if (allHit && ring >= 3) {',
          '  if (!save(main, "敏捷").ok) attrMod(main, "物防", ring >= 5 ? -30 : -20)',
          '}',
          'if (multi) hint("三旋击 6 环：3 次踢击可攻击不同目标（列表前 3 个），每次可无移动力突进至多 2m 且不招致借机攻击；最后一击每命中过一次该目标 +1 优势与 +0.5 修正。")'
        ].join('\n')
      }
    ]
  },

  // 三连箭
  {
    schema: IR_SCHEMA,
    id: 'official.san-lian-jian',
    name: '三连箭',
    description:
      '1 环（1 动作）：对触及内目标腿技 35→65 格斗物理钝击（智力豁免失败 +3 层看破，6 环暴击自动失败且 5 层），随后射出 3 箭各 10→25 格斗物理穿刺（远程普通攻击，不受受威胁影响），全部攻击具有优势；2 环 ≥1 箭命中则目标敏捷豁免失败物防 -20；5 环全射主目标额外 +1 优势；6 环每箭命中 +1 层流血（暴击 3 层，上限 10），目标每 3 层流血全部攻击暴击阈值 -1。',
    meta: { ring: 1, power: 35, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const kickP = [0, 35, 40, 45, 55, 60, 65][ring] ?? 35',
          'const arrowP = [0, 10, 15, 20, 20, 20, 25][ring] ?? 10',
          'const main = targets[0]',
          'const extra = ring >= 4 ? targets.slice(1) : []',
          'const bleedMain = ring >= 6 ? Number(main.status("流血")) || 0 : 0',
          'const cut = ring >= 6 ? Math.min(5, Math.floor(bleedMain / 3)) : 0',
          'const kopts = { type: "格斗", aspect: "钝击", adv: 1, upcastBonus: false }',
          'if (cut > 0) kopts.critThreshold = 20 - cut',
          'const kr = damage(main, kickP, kopts)',
          'if (kr.hit) {',
          '  const autoFail = ring >= 6 && kr.crit',
          '  if (autoFail || !save(main, "智力").ok) status(main, "看破", ring >= 6 && kr.crit ? 5 : 3)',
          '  const arrowList = extra.length > 0 ? extra : [main]',
          '  let hitMain = 0',
          '  for (let i = 0; i < 3; i++) {',
          '    const ti = i < arrowList.length ? i : i - arrowList.length',
          '    const t = arrowList[ti]',
          '    const far = distance(caster, t) > 1.5',
          '    const aopts = { type: "格斗", aspect: "穿刺", upcastBonus: false }',
          '    aopts.adv = ring >= 5 && extra.length === 0 ? 2 : 1',
          '    if (ring < 4 || !far) aopts.ignoreMissPenalty = true',
          '    if (cut > 0) aopts.critThreshold = 20 - cut',
          '    const ar = damage(t, arrowP, aopts)',
          '    if (ar.hit) {',
          '      if (t.code === main.code) hitMain++',
          '      if (ring >= 6) status(t, "流血", ar.crit ? 3 : 1)',
          '    }',
          '  }',
          '  if (ring >= 2 && hitMain > 0 && !save(main, "敏捷").ok) attrMod(main, "物防", -20)',
          '}',
          'if (extra.length > 0) hint("三连箭：列表第一个为腿技目标，其余目标分配 3 发箭矢（4 环起可射击 12m 内其他目标，超出触及仍受受威胁影响）；5 环分流后直到你的下下回合开始，你对这些箭矢命中过的其他目标的下一次本招式踢击具有额外 +1 优势。")',
          'if (ring >= 3) hint("3 环起：腿技命中后可立即消耗等量移动力位移至多 2m 再进行射击（不招致借机攻击）。")',
          'if (ring >= 6) hint("6 环：每箭命中 +1 层流血（暴击 3 层，上限 10）；腿技暴击则目标智力豁免自动失败且获得 5 层看破；目标每 3 层流血全部攻击暴击阈值 -1。")'
        ].join('\n')
      }
    ]
  },

  // 三连钻
  {
    schema: IR_SCHEMA,
    id: 'official.san-lian-zuan',
    name: '三连钻',
    description:
      '1 环（触及）：3 次水物理穿刺（30→60，升环每环 +5）；2 环起受到至少一次伤害则体质豁免失败 +2 层潮湿；3 环该失败额外物防 -10×受击次数；4 环可攻击触及内不同目标；5 环潮湿 = 2×受击次数；6 环施法距离 3m 且可用攻击动作。',
    meta: { ring: 1, power: 30, elemType: '水', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 30, 35, 40, 50, 55, 60][ring] ?? 30',
          'const multi = ring >= 4 && targets.length > 1',
          'const main = targets[0]',
          'const list = multi ? targets.slice(0, 3) : [main]',
          'const hits = {}',
          'const hitCodes = []',
          'for (let i = 0; i < 3; i++) {',
          '  const idx = i < list.length ? i : i - list.length',
          '  const t = multi ? list[idx] : main',
          '  const r = damage(t, p, { type: "水", aspect: "穿刺", upcastBonus: false })',
          '  if (r.damage > 0) hitCodes.push(t.code)',
          '}',
          'const done = []',
          'for (const t of targets) {',
          '  if (done.indexOf(t.code) >= 0) continue',
          '  done.push(t.code)',
          '  let n = 0',
          '  for (const c of hitCodes) { if (c === t.code) n++ }',
          '  if (n <= 0) continue',
          '  if (ring >= 2 && !save(t, "体质").ok) {',
          '    status(t, "潮湿", ring >= 5 ? 2 * n : 2)',
          '    if (ring >= 3) attrMod(t, "物防", -10 * n)',
          '  }',
          '}',
          'if (ring >= 6) hint("三连钻 6 环：施法距离改为 3m，可使用 1 个攻击动作施放。")'
        ].join('\n')
      }
    ]
  },

  // 上菜
  {
    schema: IR_SCHEMA,
    id: 'official.shang-cai',
    name: '上菜',
    description:
      '1 环 85→175 龙物理钝击（触及）：口含米立龙时可进行 DC 12+环位 施法属性检定，成功按姿势获得物攻 +25（4 环 +35）/物防 +25（+35）/移动力 +2m（+4m，5 回合）；2 环可改为治疗友方（同威力，施法属性感知）；3 环无米立龙可检定随机获得一种加成；6 环敌方魅力豁免失败一项 >0 能力强化向 0 变化 20，治疗友方则一项 <0 弱化向 0 变化 20，可自疗，治疗队友时加成给队友。',
    meta: { ring: 1, power: 85, elemType: '龙', psType: '物理', costPP: 30 },
    params: [
      { key: '目标类型', label: '「敌方」造成伤害 或「友方」治疗（2 环起；6 环可用「自己」自疗）', type: 'string', default: '敌方' },
      { key: '检定成功', label: '施法关键属性检定（DC 12+环位）是否成功', type: 'bool', default: false },
      { key: '姿势', label: '米立龙姿势：「上弓」物攻 / 「下垂」物防 / 「平挺」移动力 / 「随机」3 环随机', type: 'string', default: '上弓' }
    ],
    vars: [],
    target: { mode: 'manual' },
    statuses: [
      { name: '上菜·平挺', accumulate: false, stack: 5, lossOnTurn: 1, lossOnHit: 0, lossOnHeal: 0, grandMdf: 0, onAttackMdf: 0, underAttackMdf: 0 }
    ],
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const kind = String(目标类型)',
          'const healMode = ring >= 2 && (kind === "友方" || (ring >= 6 && kind === "自己"))',
          'const gain = ring >= 4 ? 35 : 25',
          'const movGain = ring >= 4 ? 4 : 2',
          'const pose = String(姿势)',
          'if (healMode) {',
          '  if (ring >= 6 && kind === "自己") heal(caster, p, {})',
          '  for (const t of targets) heal(t, p, {})',
          '  hint("上菜：治疗 " + p + " 威力（施法属性为感知）。")',
          '} else {',
          '  for (const t of targets) {',
          '    damage(t, p, { type: "龙", aspect: "钝击", upcastBonus: false })',
          '    if (ring >= 6 && !save(t, "魅力").ok) {',
          '      for (const stat of ["物攻", "物防", "特攻", "特防", "速度"]) {',
          '        const cur = levelOf(t, stat)',
          '        if (cur > 0) { levelMod(t, stat, -Math.min(20, cur)); break }',
          '      }',
          '    }',
          '  }',
          '}',
          'if (ring >= 6 && healMode) {',
          '  if (ring >= 6) {',
          '    for (const t of targets) {',
          '      for (const stat of ["物攻", "物防", "特攻", "特防", "速度"]) {',
          '        const cur = levelOf(t, stat)',
          '        const base = levelBaseOf(t, stat)',
          '        if (cur < base) { levelMod(t, stat, Math.min(20, base - cur)); break }',
          '      }',
          '    }',
          '  }',
          '}',
          'const buffTarget = healMode ? (targets.length > 0 ? targets[0] : caster) : caster',
          'if (检定成功) {',
          '  let poseFinal = pose',
          '  if (pose === "随机") {',
          '    const roll = randInt(1, 3)',
          '    poseFinal = roll === 1 ? "上弓" : roll === 2 ? "下垂" : "平挺"',
          '  }',
          '  if (poseFinal === "下垂") {',
          '    attrMod(buffTarget, "物防", gain)',
          '    hint("上菜：施法属性检定成功 → " + buffTarget.name + " 物防 +" + gain + "。")',
          '  } else if (poseFinal === "平挺") {',
          '    status(buffTarget, "上菜·平挺", 5)',
          '    hint("上菜：施法属性检定成功 → " + buffTarget.name + " 移动力 +" + movGain + "m（不叠加，持续 5 回合；请手动修正移动力）。")',
          '  } else {',
          '    attrMod(buffTarget, "物攻", gain)',
          '    hint("上菜：施法属性检定成功 → " + buffTarget.name + " 物攻 +" + gain + "。")',
          '  }',
          '  if (healMode && ring >= 6) hint("6 环：治疗队友时检定成功加成给予该队友，本招式不再对你自己强化。")',
          '}',
          'if (ring >= 5) hint("5 环：若口中含米立龙，招式结束后其可不消耗资源立即从你嘴里出来，位移至你周围 3m 内一处未被占据的地点（不影响本招式强化效果）。")'
        ].join('\n')
      }
    ]
  },

  // 下压踢
  {
    schema: IR_SCHEMA,
    id: 'official.xia-ya-ti',
    name: '下压踢',
    description:
      '1 环 100→200 格斗物理钝击（触及）：攻击掷骰原始值 ≤4 时目标不受伤、自身受同威力无属性物理钝击（修正 -2）；受伤目标智力豁免失败 +3 层看破（3 环 +3 层困惑）；2 环可敏捷检定（DC 12+环位）免自伤；4 环低骰改为目标伤害修正 -2；5 环目标束缚/失能/移动力 0 时额外 +1 优势；6 环可附赠跳跃（3m 内每米 +1 优势且看破/困惑 +1 层）。',
    meta: { ring: 1, power: 100, elemType: '格斗', psType: '物理', costPP: 30 },
    params: [
      { key: '目标无法移动', label: '5 环：目标处于束缚/失能/移动力 0 等不能移动状态（本招式额外 +1 优势）', type: 'bool', default: false },
      { key: '跳跃高度', label: '6 环：附赠动作跳跃高度（米，0–3；每米 +1 优势且看破/困惑 +1 层）', type: 'number', default: 0 }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 130, 155, 175, 190, 200][ring] ?? 100',
          'const nat = rollAttackNatural()',
          'const low = nat <= 4',
          'const jump = ring >= 6 ? Math.max(0, Math.min(3, Number(跳跃高度) || 0)) : 0',
          'if (low && ring < 4) {',
          '  let saved = false',
          '  if (ring >= 2) saved = check(caster, "敏捷", { dc: 12 + ring }).ok',
          '  if (saved) hint("下压踢：攻击原始掷骰 " + nat + " ≤ 4，目标不受伤害；2 环敏捷检定成功 → 免除自身反伤。")',
          '  else {',
          '    damage(caster, p, { type: "无属性", aspect: "钝击", noAttackRoll: true, modifier: -2, upcastBonus: false })',
          '    hint("下压踢：攻击原始掷骰 " + nat + " ≤ 4，目标不受伤害；自身受到 " + p + " 威力无属性物理钝击伤害（修正 -2）。")',
          '  }',
          '} else {',
          '  const layer = 3 + jump',
          '  for (const t of targets) {',
          '    const opts = { type: "格斗", aspect: "钝击", natural: nat, upcastBonus: false }',
          '    if (low) opts.modifier = -2',
          '    let advN = 0',
          '    if (ring >= 5 && 目标无法移动) advN += 1',
          '    advN += jump',
          '    if (advN > 0) opts.adv = advN',
          '    const r = damage(t, p, opts)',
          '    if (r.damage > 0) {',
          '      if (!save(t, "智力").ok) {',
          '        status(t, "看破", layer)',
          '        if (ring >= 3) status(t, "困惑", layer)',
          '      }',
          '    }',
          '  }',
          '  if (low) hint("下压踢：攻击原始掷骰 " + nat + " ≤ 4 → 4 环起仍对目标造成伤害，修正 -2。")',
          '  if (ring >= 6 && jump > 0) hint("6 环跳跃攻击：跳跃 " + jump + "m → 攻击额外 +" + jump + " 优势，看破/困惑额外 +" + jump + " 层（受重力加速度系数影响；跳出敌人触及不受借机攻击）。")',
          '}'
        ].join('\n')
      }
    ]
  },

  // 丛林治疗
  {
    schema: IR_SCHEMA,
    id: 'official.cong-lin-zhi-liao',
    name: '丛林治疗',
    description:
      '3 环 80→110 治疗（自身周围 3m 所有友方含自己）：可选驱散一种常见负面累积状态 3 层（每升一环 +1 层）；4 环可附赠动作扩展至 30m 青草场地上生物；5 环可留下一棵丛林树（1.5m 内友方受伤 -0.5 且有半身掩护）；6 环 ≥3 目标时治疗优势、青草场地每 5 层暴击阈值 -1（最多 -2）。',
    meta: { ring: 3, power: 80, elemType: '草', costPP: 90 },
    params: [
      { key: '驱散状态', label: '治疗后为每个目标驱散一种常见负面累积状态（3 层起，每升一环 +1 层）', type: 'bool', default: false },
      { key: '附赠扩展', label: '4 环：消耗 1 附赠动作使本招式同时影响 30m 青草场地上的生物', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 80, 90, 100, 110][ring] ?? 80',
          'const layers = 3 + Math.max(0, ring - 3)',
          'const negs = ["中毒", "灼伤", "冻伤", "溶解", "破防", "麻痹", "瞌睡", "潮湿", "干燥", "寒冷", "炎热", "困惑", "畏缩", "恍惚", "迷离", "腐蚀", "信息素", "看破", "共振", "诅咒", "流血"]',
          'if (ring >= 4 && 附赠扩展) resource(caster, "bonusAction", -1)',
          'hint("丛林治疗：治疗自身周围 3m 内所有友方（含自己，请选中范围内友方）。" + (ring >= 4 && 附赠扩展 ? "已消耗 1 附赠动作：同时影响 30m 青草场地上的所有友方（" + (ring >= 4 ? "你的解锁层数已提升" : "") + "）。" : ""))',
          'for (const t of targets) {',
          '  heal(t, p, {})',
          '  if (驱散状态) {',
          '    for (const s of negs) {',
          '      if ((Number(t.status(s)) || 0) > 0) { removeStatus(t, s, layers); break }',
          '    }',
          '  }',
          '}',
          'if (ring >= 5) hint("5 环：治疗后可在范围一处未占据位置留下一棵丛林树（1m×1m、高至 3m，持续至你的下回合开始，最多同时 1 棵）：周围 1.5m 友方受伤修正 -0.5 且视为至少拥有半身掩护；草属性 2 HP，直接攻击扣 1 HP、克制攻击扣 2 HP。")',
          'if (ring >= 6) hint("6 环：即将治疗至少 3 个目标时治疗具有优势；处于青草场地时每 5 层使本招式暴击阈值 -1（最多 -2，不与类似效应叠加）。")'
        ].join('\n')
      }
    ]
  },

  // 临别礼物
  {
    schema: IR_SCHEMA,
    id: 'official.lin-bie-li-wu',
    name: '临别礼物',
    description:
      '4 环（1 动作，触及）：魅力豁免（劣势）失败则驱散目标所有正向能力变化等级，然后物攻与特攻 -45；施放后自身昏迷 2 回合（至下下回合开始解除，无法被驱散）。',
    meta: { ring: 4, power: 0, elemType: '恶', costPP: 120 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code) continue',
          '  if (save(t, "魅力", { dis: 1 }).ok) { hint(t.name + " 魅力豁免成功：临别礼物未生效。"); continue }',
          '  for (const stat of ["物攻", "物防", "特攻", "特防", "速度"]) {',
          '    const cur = levelOf(t, stat)',
          '    const base = levelBaseOf(t, stat)',
          '    if (cur > base) levelMod(t, stat, base - cur)',
          '  }',
          '  attrMod(t, "物攻", -45)',
          '  attrMod(t, "特攻", -45)',
          '  hint(t.name + " 魅力豁免失败：所有正向能力变化等级被驱散，物攻与特攻 -45。")',
          '}',
          'status(caster, "昏迷", 2)',
          'hint("临别礼物：施放后自身昏迷 2 回合（至你的下下回合开始解除；该昏迷无法被驱散）。")'
        ].join('\n')
      }
    ]
  },

  // 二连击
  {
    schema: IR_SCHEMA,
    id: 'official.er-lian-ji',
    name: '二连击',
    description:
      '1 环（1 动作，触及）：2 次一般物理钝击（50→75→95），每次视为徒手普通攻击；3 环起可作为借机攻击（1 反应）使用但伤害修正 -1；5 环起不再有修正惩罚。',
    meta: { ring: 1, power: 50, elemType: '一般', psType: '物理', costPP: 30 },
    params: [{ key: '借机攻击', label: '3 环起：以借机攻击（1 反应）形式使用本招式', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 5 ? 95 : ring >= 3 ? 75 : 50',
          'const mod = 借机攻击 && ring >= 3 && ring < 5 ? -1 : 0',
          'for (const t of targets) {',
          '  damage(t, p, { type: "一般", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '  damage(t, p, { type: "一般", aspect: "钝击", modifier: mod, upcastBonus: false })',
          '}',
          'hint("二连击：视为进行 2 次徒手普通攻击" + (借机攻击 && ring >= 3 ? "（以借机攻击形式使用，伤害修正 " + mod + "）" : "") + "。")'
        ].join('\n')
      }
    ]
  },

  // 亚空裂斩
  {
    schema: IR_SCHEMA,
    id: 'official.ya-kong-lie-zhan',
    name: '亚空裂斩',
    description:
      '3 环 100→130 龙特殊挥砍（自身前方 1m 宽 12m，6 环宽 1–3m）：敏捷豁免失败受伤，成功修正 -2；产生持续 5 回合「空间裂缝」区域（最多 1 处，6 环 3 处）：裂缝内外互相隔绝，跨裂缝伤害/治疗/护盾修正 -2 且目标检定豁免优势；4 环失败者额外魅力豁免失败则束缚 1 回合（无法常规解除）；5 环对裂缝内目标额外 +1 优势且暴击掷骰 +5。',
    meta: { ring: 3, power: 100, elemType: '龙', psType: '特殊', costPP: 90 },
    params: [{ key: '宽度', label: '6 环：能量斩切宽度（1–3m）', type: 'number', default: 1 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 0, 100, 110, 120, 130][ring] ?? 100',
          'const w = Math.max(1, Math.min(3, Number(宽度) || 1))',
          'hint("亚空裂斩：前方 " + (ring >= 6 ? "1–3m（当前 " + w + "m）" : "1m") + " 宽 12m 远直线范围内所有敌人（请选中范围内目标）。")',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const sv = save(t, "敏捷")',
          '  damage(t, p, { type: "龙", aspect: "挥砍", noAttackRoll: true, modifier: sv.ok ? -2 : 0, upcastBonus: false })',
          '  if (!sv.ok && ring >= 4 && !save(t, "魅力").ok) {',
          '    status(t, "束缚", 1)',
          '    hint(t.name + "：被空间束缚 1 回合（无法通过常规手段解除，如力量豁免或队友协助）。")',
          '  }',
          '}',
          'const centerPt = ctx.aimPoint ? { x: ctx.aimPoint.x, y: ctx.aimPoint.y } : targets.length > 0 ? targets[0] : caster',
          'zone.create({ name: "空间裂缝", radius: Math.max(0.5, w / 2), center: centerPt, rounds: 5, maxPerOwner: ring >= 6 ? 3 : 1 })',
          'hint("亚空裂斩：已生成「空间裂缝」（持续 5 回合，普通场地状态，最多 " + (ring >= 6 ? "3" : "1") + " 处）。裂缝内为独立空间：可自由进出移动并无视外部非生物障碍；效应点位于裂缝内无法影响裂缝外目标，反之亦然；施法者与目标分处内外时双方所有伤害/治疗/护盾修正 -2 且目标检定豁免优势。裂缝消失时内部目标回到对应位置（被占则移至最近空位），在裂缝内使用本招式不会产生新裂缝。" + (ring >= 5 ? "5 环：对处于裂缝内的目标本招式额外 +1 优势且暴击掷骰 +5。" : "") + (ring >= 6 ? "6 环：友方在裂缝内可消耗等于两点直线距离的移动力传送至另一片裂缝（不触发借机攻击）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 以牙还牙
  {
    schema: IR_SCHEMA,
    id: 'official.yi-ya-huan-ya',
    name: '以牙还牙',
    description:
      '1 环反应（每短休可用次数 = 环位）：被触及内生物的攻击命中后反击，造成 60（3 环 100，每环 +5）恶物理伤害，视为近战普通攻击；3 环起若目标在触及外但 6m 内可用远程武器反击（临时远程武器）。',
    meta: { ring: 1, power: 60, elemType: '恶', psType: '物理', costPP: 30, maxCharge: 1, chargeAt: '每短休' },
    params: [{ key: '远程反击', label: '3 环：目标在触及外但 6m 内，用远程武器反击', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = ring >= 3 ? 100 + 5 * (ring - 3) : 60',
          'for (const t of targets) {',
          '  damage(t, p, { type: "恶", aspect: "钝击", upcastBonus: false })',
          '}',
          'hint("以牙还牙：" + (远程反击 && ring >= 3 ? "远程武器反击视为一次远程武器普通攻击（无远程武器时视为临时无特效远程武器）。" : "反击视为一次近战徒手或近战武器普通攻击（伤害性相与施法关键属性随武器/身体部位变化）。") + "每短休可用次数等于环位（永久升环每环威力 +5）。")'
        ].join('\n')
      }
    ]
  },

  // 仪仗魅剑
  {
    schema: IR_SCHEMA,
    id: 'official.yi-zhang-mei-jian',
    name: '仪仗魅剑',
    description:
      '1 环 85→175 妖精物理穿刺（触及）：感知豁免失败 +2 层迷离（5 环 3 层）；2 环预备时获固有普通攻击；3 环普通攻击 -2 修正可换本招式对目标额外 +2 易伤（最多 3 层，附加后移除）；6 环成功附加迷离后获 1 攻击动作且普通攻击不耗 PP。',
    meta: { ring: 1, power: 85, elemType: '妖精', psType: '物理', costPP: 30 },
    params: [{ key: '易伤叠加', label: '3 环：普通攻击 -2 修正换取的迷离易伤层数（0–3，每层本招式伤害修正 +2）', type: 'number', default: 0 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const stacks = ring >= 3 ? Math.max(0, Math.min(3, Number(易伤叠加) || 0)) : 0',
          'for (const t of targets) {',
          '  const opts = { type: "妖精", aspect: "穿刺", upcastBonus: false }',
          '  if (stacks > 0) opts.modifier = 2 * stacks',
          '  damage(t, p, opts)',
          '  if (!save(t, "感知").ok) {',
          '    status(t, "迷离", ring >= 5 ? 3 : 2)',
          '    if (stacks > 0) hint(t.name + "：已享受 " + stacks + " 层易伤加成（伤害修正 +" + (2 * stacks) + "），叠加层数请手动全部移除。")',
          '    if (ring >= 4 && stacks > 0) hint("4 环：本场战斗你的下一次仪仗魅剑：普通攻击伤害修正 +2（每多移除 1 层则多受强化 1 次）。")',
          '    if (ring >= 6) {',
          '      resource(caster, "attackAction", 1)',
          '      hint("6 环：成功附加迷离 → 立即获得 1 个攻击动作（用于仪仗魅剑：普通攻击时不消耗 PP）。")',
          '    }',
          '  }',
          '}',
          'if (ring >= 2) hint("2 环起：预备本招式时自动获得相同环位的固有招式「仪仗魅剑：普通攻击」，解除预备时移除。")',
          'if (ring >= 3) hint("3 环：使用仪仗魅剑：普通攻击时可选择伤害修正 -2，换取下一次本招式对目标视作迷离 -2 抗性（+2 易伤），最多叠加 3 次（请用「易伤叠加」参数记录）。")'
        ].join('\n')
      }
    ]
  },

  // 仪仗魅剑：普通攻击
  {
    schema: IR_SCHEMA,
    id: 'official.yi-zhang-mei-jian-pu-tong-gong-ji',
    name: '仪仗魅剑：普通攻击',
    description: '2 环 110→175 妖精物理穿刺（触及，1 攻击动作）：视为一次近战徒手或近战武器普通攻击。',
    meta: { ring: 2, power: 110, elemType: '妖精', psType: '物理', costPP: 60 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 0, 110, 135, 150, 165, 175][ring] ?? 110',
          'for (const t of targets) {',
          '  damage(t, p, { type: "妖精", aspect: "穿刺", upcastBonus: false })',
          '}',
          'hint("仪仗魅剑：普通攻击：1 个攻击动作，视为一次近战徒手或近战武器普通攻击。")'
        ].join('\n')
      }
    ]
  },

  // 伏特攻击
  {
    schema: IR_SCHEMA,
    id: 'official.fu-te-gong-ji',
    name: '伏特攻击',
    description:
      '1 环 80→165 电物理钝击（3m）：突进至目标身旁（不耗移动力、不招致借机）并命中后自身受同威力无属性物理钝击（修正 -4）；体质豁免失败 +2 层麻痹（5 环 3 层且豁免劣势）；2 环可消耗 3m 移动力延长施法距离且不受受威胁影响；3 环可额外指定 2 个目标（6 环 4 个，额外目标修正 -6/-8，主目标每多攻 1 个 -1）。',
    meta: { ring: 1, power: 80, elemType: '电', psType: '物理', costPP: 30 },
    params: [{ key: '延长移动力', label: '2 环：消耗至多 3m 移动力等量增加施法距离', type: 'number', default: 0 }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 105, 130, 145, 155, 165][ring] ?? 80',
          'const main = targets[0]',
          'const extras = ring >= 3 ? targets.slice(1, ring >= 6 ? 5 : 3) : []',
          'const extraMod = ring >= 6 ? -8 : -6',
          'for (const o of extras) {',
          '  damage(o, p, { type: "电", aspect: "钝击", modifier: extraMod, upcastBonus: false })',
          '}',
          'if (main) {',
          '  const opts = { type: "电", aspect: "钝击", modifier: -1 * extras.length, upcastBonus: false }',
          '  if (ring >= 2) opts.ignoreMissPenalty = true',
          '  const r = damage(main, p, opts)',
          '  if (r.hit) {',
          '    damage(caster, p, { type: "无属性", aspect: "钝击", noAttackRoll: true, modifier: -4, upcastBonus: false })',
          '    const svOpts = {}',
          '    if (ring >= 5) svOpts.dis = 1',
          '    if (!save(main, "体质", svOpts).ok) status(main, "麻痹", ring >= 5 ? 3 : 2)',
          '  }',
          '}',
          'const extraDist = ring >= 2 ? Math.max(0, Math.min(3, Number(延长移动力) || 0)) : 0',
          'if (extraDist > 0) resource(caster, "mov", -extraDist)',
          'hint("伏特攻击：突进至目标身旁（不消耗移动力、不招致周围敌人借机攻击）；" + (extraDist > 0 ? "已消耗 " + extraDist + "m 移动力延长施法距离；" : "") + (ring >= 2 ? "2 环起攻击不受受威胁影响；" : "") + (extras.length > 0 ? "额外目标伤害修正 " + extraMod + " 且不触发自伤，主目标修正 " + (-1 * extras.length) + "；" : "") + (ring >= 4 ? "4 环起冲刺总距离超过 6m 时可额外消耗至多 12m 移动力延长冲刺（不延长施法距离）；" : "") + (ring >= 6 ? "6 环：突进路径宽（体型宽度）范围内所有未被指定的生物也受本招式效果（修正 -8，不触发自伤、不附加麻痹）。" : ""))'
        ].join('\n')
      }
    ]
  },

  // 佯攻
  {
    schema: IR_SCHEMA,
    id: 'official.yang-gong',
    name: '佯攻',
    description:
      '1 环附赠（触及）：对本回合下一次近战普通攻击前虚晃——目标智力豁免失败则该次近战普通攻击命中减值无效且获得优势，成功则获得劣势（2 环起不再获得劣势）；4 环起失败时本回合剩余对该目标的所有近战普通攻击均生效。',
    meta: { ring: 1, power: 0, elemType: '格斗', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  if (!save(t, "智力").ok) {',
          '    nextAttackMod(caster, { adv: 1, ignoreMissPenalty: true, uses: ring >= 4 ? 5 : 1 })',
          '    hint(t.name + " 智力豁免失败：你本回合" + (ring >= 4 ? "剩余时间对该目标的所有" : "下一次") + "近战普通攻击命中减值无效且获得优势。")',
          '  } else if (ring < 2) {',
          '    nextAttackMod(caster, { dis: 1, uses: 1 })',
          '    hint(t.name + " 智力豁免成功：你下一次对该目标的近战普通攻击获得劣势。")',
          '  } else {',
          '    hint(t.name + " 智力豁免成功：2 环起该次近战普通攻击不受影响（无劣势）。")',
          '  }',
          '}'
        ].join('\n')
      }
    ]
  },

  // 信号光束
  {
    schema: IR_SCHEMA,
    id: 'official.xin-hao-guang-shu',
    name: '信号光束',
    description:
      '1 环 80→140 虫特殊（12m 受威胁）：2 环起受伤者敏捷豁免失败 +2 层信息素；3 环智力豁免失败 +2 层困惑；4 环起受伤者下下回合开始前，来自你的下一次攻击获得优势；5 环受伤者直接 +1 层信息素与 +1 层困惑；6 环该次攻击无视阻挡与掩护（弹道/光束类自动寻路，如同魔法飞弹）。',
    meta: { ring: 1, power: 80, elemType: '虫', psType: '特殊', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 80, 90, 110, 120, 130, 140][ring] ?? 80',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "虫", upcastBonus: false })',
          '  if (r.damage <= 0) continue',
          '  if (ring >= 2 && !save(t, "敏捷").ok) status(t, "信息素", 2)',
          '  if (ring >= 3 && !save(t, "智力").ok) status(t, "困惑", 2)',
          '  if (ring >= 5) {',
          '    status(t, "信息素", 1)',
          '    status(t, "困惑", 1)',
          '  }',
          '  if (ring >= 4) hint(t.name + "：直到其下下回合开始，其受到的来自你的下一次攻击获得优势" + (ring >= 6 ? "；若该攻击为飞行弹射物/单体能量光束等，只要施法范围内存在命中路径即可无视阻挡与掩护自动寻路命中（如同魔法飞弹）" : "") + "。")',
          '}',
          'hint("剧情：可无害使用本招式传递信息（每环位至多 30 个汉字或 100 个字母，目标智力至少 6）。")'
        ].join('\n')
      }
    ]
  },

  // 信号打击
  {
    schema: IR_SCHEMA,
    id: 'official.xin-hao-da-ji',
    name: '信号打击',
    description:
      '1 环 100→175 虫物理钝击（触及）：视为近战普通攻击；2 环起敏捷豁免失败 +3 层信息素（5 环 5 层）；3 环可用攻击动作；4 环目标魅力豁免失败则其下一个攻击掷骰原始值至少 10（2 回合，受击后解除，6 环至少 15 且弹道/光束可无视阻挡寻路）。',
    meta: { ring: 1, power: 100, elemType: '虫', psType: '物理', costPP: 30 },
    params: [],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 100, 110, 135, 150, 165, 175][ring] ?? 100',
          'for (const t of targets) {',
          '  const r = damage(t, p, { type: "虫", aspect: "钝击", upcastBonus: false })',
          '  if (r.damage <= 0) continue',
          '  if (ring >= 2 && !save(t, "敏捷").ok) status(t, "信息素", ring >= 5 ? 5 : 3)',
          '  if (ring >= 4 && !save(t, "魅力").ok) hint(t.name + "：其下一个攻击掷骰原始值至少为 " + (ring >= 6 ? 15 : 10) + "，持续 2 回合，受击后解除" + (ring >= 6 ? "；若为远程弹道/光束类攻击，只要存在命中路径即可无视阻挡自动寻路（亦可由攻击者选择路径）" : "") + "。")',
          '}',
          'if (ring >= 3) hint("3 环起：可用 1 个攻击动作施放本招式。")'
        ].join('\n')
      }
    ]
  },

  // 假哭
  {
    schema: IR_SCHEMA,
    id: 'official.jia-ku',
    name: '假哭',
    description:
      '1 环（每短休 1 次，2 环 2 次、4 环 3 次，12m）：智力豁免失败特防 -35（3 环 -45），且直到目标下下回合开始其下一次对你的攻击具有劣势；4 环追加感知豁免失败则获得仅对该目标生效的庇护术效果；5 环感知豁免劣势且成功也特防 -25；6 环可在被瞄准时以 1 反应施放（4 环效果仅至其下回合开始）。',
    meta: { ring: 1, power: 0, elemType: '恶', costPP: 30, maxCharge: 1, maxChargeByRing: { 2: 2, 4: 3 }, chargeAt: '每短休' },
    params: [{ key: '反应施放', label: '6 环：即将被敌人瞄准为攻击目标时（攻击生效前）以 1 个反应施放', type: 'bool', default: false }],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const drop = ring >= 3 ? 45 : 35',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const svOpts = {}',
          '  if (ring >= 5) svOpts.dis = 1',
          '  if (!save(t, "智力", svOpts).ok) {',
          '    attrMod(t, "特防", -drop)',
          '    hint(t.name + "：特防 -" + drop + "；直到其下下回合开始，其下一次对你的攻击具有劣势。")',
          '    if (ring >= 4) {',
          '      if (!save(t, "感知").ok) hint(t.name + "：4 环追加感知豁免失败 → 你相对于其获得仅在对其生效的庇护术效果" + (ring >= 6 && 反应施放 ? "（反应施放时仅持续至其下回合开始）" : "，直到其下下回合开始") + "。")',
          '    }',
          '  } else if (ring >= 5) {',
          '    attrMod(t, "特防", -25)',
          '    hint(t.name + "：5 环智力豁免成功 → 仍获得特防 -25（无其他效应）。")',
          '  }',
          '}',
          'if (ring >= 6 && 反应施放) hint("假哭 6 环：以 1 个反应在即将被瞄准为攻击目标时施放；目标可能因 4 环庇护术效果而转移攻击目标。")',
          'hint("剧情：在扮演弱势方情境下，本招式可使你的一次游说/欺瞒/表演检定获得优势（可选择是否产生招式实际效果）。")'
        ].join('\n')
      }
    ]
  },

  // 假跪真撞
  {
    schema: IR_SCHEMA,
    id: 'official.jia-gui-zhen-zhuang',
    name: '假跪真撞',
    description:
      '1 环 85→175 恶物理钝击（触及）：与目标智力对抗检定，成功攻击优势、失败劣势；2 环成功 +3 层恍惚，4 环成功 +3 层困惑（6 环均 5 层）；3 环可使目标对抗 -1 劣势但对方成功则你受非状态伤害 +1 至下回合；5 环成功则目标攻击前无法使用反应且命中减值无效。',
    meta: { ring: 1, power: 85, elemType: '恶', psType: '物理', costPP: 30 },
    params: [
      { key: '对抗成功', label: '施法关键属性对抗目标智力检定是否成功', type: 'bool', default: false },
      { key: '目标失能', label: '目标处于失能或类似心智效应下（不包括恐慌、魅惑）：对抗自动成功', type: 'bool', default: false },
      { key: '激进破绽', label: '3 环：使目标本次对抗检定 -1 劣势（若对方成功则你受伤修正 +1 至下回合）', type: 'bool', default: false }
    ],
    vars: [],
    target: { mode: 'manual' },
    handlers: [
      {
        on: 'cast',
        code: [
          'const p = [0, 85, 110, 135, 150, 165, 175][ring] ?? 85',
          'const win = 目标失能 || 对抗成功',
          'for (const t of targets) {',
          '  if (t.code === caster.code || isAlly(caster, t)) continue',
          '  const opts = { type: "恶", aspect: "钝击", upcastBonus: false }',
          '  if (win) opts.adv = 1',
          '  else opts.dis = 1',
          '  if (win && ring >= 5) opts.ignoreMissPenalty = true',
          '  damage(t, p, opts)',
          '  if (win) {',
          '    if (ring >= 2) status(t, "恍惚", ring >= 6 ? 5 : 3)',
          '    if (ring >= 4) status(t, "困惑", ring >= 6 ? 5 : 3)',
          '    if (ring >= 5) hint(t.name + "：攻击前无法使用任何反应（原本攻击前生效的反应仅能在攻击后触发），命中减值无效。")',
          '    if (ring >= 6) {',
          '      const total = (Number(t.status("恍惚")) || 0) + (Number(t.status("困惑")) || 0)',
          '      hint("6 环：目标恍惚与困惑合计 " + total + " 层 → 本次对抗本应额外 +" + Math.floor(total / 5) + " 劣势。")',
          '    }',
          '  } else if (ring >= 3 && 激进破绽) {',
          '    hint("3 环：目标对抗检定额外 -1 劣势但对方成功 → 直到你的下回合开始，你受到的所有非状态伤害修正 +1。")',
          '  }',
          '}',
          'hint("假跪真撞：若你曾对该目标使用本招式并在对抗中成功过（且目标记得），本次目标对抗检定具有优势。")'
        ].join('\n')
      }
    ]
  }
]
