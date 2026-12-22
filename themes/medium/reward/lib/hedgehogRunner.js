import { rollRunnerChoices } from './runnerUpgrades'

export const RUN_SECONDS = 30
export const PLAYER_LINE = 0.82
export const MAX_POWER = 9999999
export const JUMP_SECONDS = 0.72
export const FEVER_SECONDS = 4.5
export const STEEP_SECONDS = 300
// 药包：沿跑道落下的补给，跑过去捡起。
const PACKET_GAP = { intro: 9, endless: 16 }
export const RUNNER_LIMITS = {
  items: 32,
  shots: 48,
  effects: 12,
  warnings: 4,
  coins: 40,
  bolts: 8,
  waves: 3
}

// Each stretch leans on one skill, then a boss asks for it under pressure.
export const STAGES = [
  { name: '晨露小径', hint: '站在门前连射，门上的数会涨' },
  { name: '荆棘集市', hint: '矮刺丛可以跳过去，高墙要绕开' },
  { name: '纸灯隧道', hint: '跳虫会换道，炮兵沿着跑道打' },
  { name: '石桥', hint: '看见地波就跳' }
]
export const RUSH_BOSSES = [
  { type: 'hammer', name: '重槌', hint: '哪条道变红就离开哪条' },
  { type: 'roller', name: '滚石王', hint: '地波来了就跳' },
  { type: 'weaver', name: '织灯蛾', hint: '它会换道，跟着它打' },
  { type: 'conductor', name: '指挥家', hint: '红道会挨个亮，跟着节拍躲' }
]
export const ROUTES = {
  calm: { name: '稳路', label: '♥ 护盾' },
  risk: { name: '险路', label: '双倍分' },
  secret: { name: '秘路', label: '强化 +1' }
}

export function createRunner(mode = 'intro', seed = Date.now()) {
  return {
    mode,
    phase: 'ready',
    time: 0,
    // Two lanes to learn on, three once the course opens up.
    lanes: mode === 'endless' ? 3 : 2,
    lane: mode === 'endless' ? 1 : 0,
    lastLane: 0,
    laneClock: 1,
    air: 0,
    fuel: 0,
    fever: 0,
    combo: 0,
    comboClock: 0,
    comboBest: 0,
    dodges: 0,
    stomps: 0,
    stage: 0,
    bossRound: 0,
    route: null,
    coins: [],
    bolts: [],
    waves: [],
    cues: [],
    toast: null,
    shake: 0,
    hurtFlash: 0,
    nextBlock: Infinity,
    nextCoins: Infinity,
    hp: 3,
    maxHp: 3,
    power: 1,
    kills: 0,
    score: 0,
    gates: 0,
    bosses: 0,
    felled: [],
    wave: 1,
    level: 1,
    xp: 0,
    nextXp: 10,
    pendingUpgrades: 0,
    choices: [],
    upgrades: {},
    rerolls: 3,
    shield: false,
    shieldClock: 0,
    leechKills: 0,
    invincible: 0,
    items: [],
    shots: [],
    effects: [],
    warnings: [],
    packets: [],
    nextPacket: 7.5,
    nextGate: 0.5,
    nextEnemy: 4.5,
    nextBoss: 30,
    nextShot: 0,
    enemyRows: 0,
    gateRows: 0,
    id: 0,
    seed: seed >>> 0,
    combatSeed: (seed ^ 0x9e3779b9) >>> 0,
    choiceSeed: (seed ^ 0x85ebca6b) >>> 0,
    packetSeed: (seed ^ 0x51ed270b) >>> 0,
    courseSeed: (seed ^ 0x2f6e2b1d) >>> 0
  }
}

function random(run, key = 'seed') {
  run[key] = (Math.imul(run[key], 1664525) + 1013904223) >>> 0
  return run[key] / 4294967296
}
/** Past two minutes the road itself speeds up, until reflexes give out. */
export const roadPace = run =>
  run.mode === 'intro'
    ? 1
    : Math.min(2.8, 1 + Math.max(0, run.time - 100) / 260)
const cue = (run, name) => {
  if (run.cues.length < 24) run.cues.push(name)
}
function toast(run, title, detail = '', tone = 'info') {
  run.toast = { title, detail, tone, life: 2.4 }
}
/** Ten in a row is worth another half; a hit starts the count again. */
export const comboFactor = run =>
  1 + Math.min(8, Math.floor((run.combo || 0) / 10)) * 0.5
function addScore(run, points) {
  run.score += Math.round(
    points * comboFactor(run) * (run.route === 'risk' ? 2 : 1)
  )
}
function gainCombo(run, amount = 1) {
  run.combo += amount
  run.comboClock = 5
  run.comboBest = Math.max(run.comboBest, run.combo)
}
function gainFuel(run, amount) {
  if (run.fever > 0) return
  const before = run.fuel
  run.fuel = Math.min(
    100,
    before + amount * (1 + 0.25 * (run.upgrades.drum || 0))
  )
  if (before < 100 && run.fuel === 100) {
    cue(run, 'charged')
    if (!run.taughtFever)
      toast(run, '可以狂奔了', '下滑或按「狂奔」，撞开一切', 'gain')
    run.taughtFever = true
  }
}
export function moveRunner(run, lane) {
  if (run.phase !== 'playing' || !Number.isFinite(lane)) return
  const next = Math.max(0, Math.min(run.lanes - 1, Math.round(lane)))
  if (next === run.lane) return
  run.lastLane = run.lane
  run.laneClock = 0
  run.lane = next
}
export function jumpRunner(run) {
  if (run.phase !== 'playing' || run.air > 0) return false
  run.air = JUMP_SECONDS * (1 + 0.15 * (run.upgrades.spring || 0))
  cue(run, 'jump')
  return true
}
/** 狂奔：几秒内无敌，撞碎跑道上的一切，光点自己飞过来。 */
export function startFever(run) {
  if (run.phase !== 'playing' || run.fuel < 100) return false
  run.fuel = 0
  run.fever = FEVER_SECONDS + (run.upgrades.drum || 0) * 0.7
  run.shake = 0.25
  run.warnings = []
  cue(run, 'burst')
  return true
}
export function gatePower(power, gate) {
  const next =
    gate.operation === 'multiply'
      ? Math.ceil(power * gate.value)
      : gate.operation === 'add'
        ? power + gate.value
        : power
  return Math.max(1, Math.min(MAX_POWER, Math.floor(next)))
}
export const compact = value =>
  value >= 1000000
    ? `${(value / 1000000).toFixed(1)}m`
    : value >= 10000
      ? `${Math.round(value / 1000)}k`
      : String(Math.ceil(value))
export function gateLabel(gate) {
  if (gate.operation === 'heal') return '♥ +1'
  if (gate.operation === 'shield') return '护盾'
  if (gate.operation === 'xp') return '经验 +18'
  if (gate.operation === 'blood') return '♥ 换 ×3'
  if (gate.operation === 'mystery') return '？'
  if (gate.operation === 'route') return ROUTES[gate.value].name
  return gate.operation === 'multiply'
    ? `×${gate.value}`
    : `${gate.value > 0 ? '+' : '−'}${compact(Math.abs(gate.value))}`
}
function effect(run, lane, y, label, kind) {
  run.effects.push({ id: ++run.id, lane, y, label, kind, life: 0.8 })
  if (run.effects.length > RUNNER_LIMITS.effects) run.effects.shift()
}
export function grantRunnerXp(run, amount) {
  if (run.mode !== 'endless' || !Number.isFinite(amount) || amount <= 0)
    return 0
  const earned = amount * (1 + (run.upgrades.scholar || 0) * 0.2)
  run.xp += earned
  while (run.xp + 1e-9 >= run.nextXp) {
    run.xp = Math.max(0, run.xp - run.nextXp)
    run.level++
    run.pendingUpgrades++
    run.nextXp = Math.min(250, 10 + (run.level - 1) * 5)
  }
  return Math.round(earned * 10) / 10
}
const course = run => random(run, 'courseSeed')
const shuffled = (run, list) => {
  const result = [...list]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(course(run) * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
/** The firepower this point of the road was drawn for. */
const coursePower = run =>
  Math.min(MAX_POWER, 2 ** (run.time / 9 + Math.min(2.3, run.time / 12)))
/** Rows ask one question each. New kinds of question arrive with time. */
function endlessGates(run) {
  // Falling behind makes plain numbers more generous, so a bad gate is a
  // setback and not the end of the run.
  const base = Math.max(run.power, coursePower(run) * 0.4)
  const add = {
    operation: 'add',
    value: Math.max(2, Math.round(base * 0.22)),
    grow: Math.max(1, Math.round(base * 0.06))
  }
  const special = {
    operation: ['heal', 'shield', 'xp'][run.gateRows % 3],
    value: 1
  }
  if (run.routeRow) {
    run.routeRow = false
    return Object.keys(ROUTES).map(value => ({ operation: 'route', value }))
  }
  const turn = run.gateRows % 5
  if (run.time > 28 && turn === 3) {
    const debt = Math.max(3, Math.round(run.power * 0.5))
    return [
      {
        operation: 'add',
        value: -debt,
        grow: Math.max(1, Math.round(run.power * 0.13))
      },
      { operation: 'multiply', value: 1.3 },
      special
    ]
  }
  if (run.time > 55 && turn === 0)
    return [{ operation: 'blood', value: 3 }, add, special]
  if (run.time > 80 && turn === 2)
    return [
      { operation: 'mystery', value: 1 },
      { operation: 'multiply', value: 1.5 },
      add
    ]
  return [
    { operation: 'multiply', value: run.time < 20 ? 2 : 1.6 },
    add,
    run.gateRows % 2 || run.time < 12
      ? { operation: 'add', value: Math.max(1, Math.round(run.power * 0.4)) }
      : special
  ]
}
function spawnGates(run) {
  const row = ++run.id
  run.gateRows++
  const intro = run.mode === 'intro'
  const speed = intro ? 0.16 : Math.min(0.3, 0.19 + run.time * 0.0005)
  const grown = 2 + Math.floor(run.time / 18) * 2
  const gates = shuffled(
    run,
    intro
      ? [
          { operation: 'multiply', value: 2 },
          { operation: 'add', value: grown, grow: 1 }
        ]
      : endlessGates(run)
  )
  // Later rows slide sideways once, halfway down. The arrows give it away.
  const slide =
    !intro &&
    run.time > 100 &&
    run.gateRows % 4 === 1 &&
    gates[0].operation !== 'route'
      ? course(run) < 0.5
        ? 1
        : -1
      : 0
  gates.forEach((gate, lane) =>
    run.items.push({
      id: ++run.id,
      row,
      kind: 'gate',
      lane,
      y: -0.08,
      speed,
      slide,
      charge: 0,
      ...gate
    })
  )
  const gap = intro ? 6 : 7 / roadPace(run)
  run.nextGate = run.time + gap
  run.nextCoins = run.time + 1.3 / roadPace(run)
  if (!intro || run.gateRows > 1) run.nextBlock = run.time + 2.9 / roadPace(run)
}

/** Low thorns can be jumped, tall walls cannot. One lane is always open. */
function spawnBlocks(run) {
  const intro = run.mode === 'intro'
  const speed = intro ? 0.2 : Math.min(0.36, 0.23 + run.time * 0.0006)
  const lanes = shuffled(run, intro ? [0, 1] : [0, 1, 2])
  const loop = Math.floor(run.stage / STAGES.length)
  const theme = run.stage % STAGES.length
  const heavy = run.items.some(e => ['elite', 'boss'].includes(e.type))
  const roll = course(run)
  let row
  if (intro) row = run.gateRows === 2 ? ['thorn'] : ['thorn', 'thorn']
  else if (run.stage === 0) row = roll < 0.6 ? ['thorn'] : ['thorn', 'thorn']
  else if (heavy) row = roll < 0.5 ? ['thorn', 'thorn'] : ['thorn']
  else if (roll < 0.3) row = ['thorn', 'thorn', 'thorn']
  else if (roll < 0.6) row = ['wall', theme === 1 || loop ? 'wall' : 'thorn']
  else if (roll < 0.8) row = ['wall', 'thorn', 'thorn']
  else row = ['crate', 'thorn']
  row.forEach((type, i) => {
    if (run.items.length >= RUNNER_LIMITS.items) return
    const hp = type === 'crate' ? Math.round(enemyHealth(run) * 1.2) : 0
    run.items.push({
      id: ++run.id,
      kind: 'block',
      type,
      lane: lanes[i],
      y: -0.08,
      speed,
      hp,
      maxHp: hp,
      hit: 0
    })
  })
  if (row.every(type => type === 'thorn') && row.length === run.lanes) {
    if (!run.taughtJump) toast(run, '跳！', '上滑，或按「跳」')
    run.taughtJump = true
    // An arc of light over a full row: jump for it, not only to survive.
    if (run.coins.length < RUNNER_LIMITS.coins - 3)
      for (let i = 0; i < 3; i++)
        run.coins.push({
          id: ++run.id,
          lane: run.lane,
          y: -0.02 - i * 0.05,
          speed,
          high: true
        })
  }
  const busy = !intro && (theme === 1 || run.stage > 2)
  run.nextBlock =
    busy && (run.nextGate - run.time) * roadPace(run) > 3.4
      ? run.time + 2.1 / roadPace(run)
      : Infinity
}
function spawnCoins(run) {
  const speed =
    run.mode === 'intro' ? 0.18 : Math.min(0.32, 0.21 + run.time * 0.0005)
  const lane = Math.floor(course(run) * run.lanes)
  for (let i = 0; i < 6 && run.coins.length < RUNNER_LIMITS.coins; i++)
    run.coins.push({
      id: ++run.id,
      // A trail may bend into the next lane halfway along.
      lane:
        i > 2 && run.gateRows % 2 ? Math.min(run.lanes - 1, lane + 1) : lane,
      y: -0.05 - i * 0.05,
      speed,
      high: false
    })
  run.nextCoins = Infinity
}
// Endless enemy health follows the course, never the player's current power or build.
export function enemyHealth(run) {
  if (run.mode === 'intro')
    return Math.max(2, Math.round(run.power * (2 + run.time * 0.025)))
  const pressure =
    3.5 + run.time * 0.045 + (Math.max(0, run.time - 170) / 60) ** 1.5 * 2.5
  return Math.round(coursePower(run) * pressure)
}
function addEnemy(run, lane, type = 'normal', y = -0.08) {
  const hard = run.mode === 'endless'
  const factor = {
    normal: 1,
    armored: hard ? 1.7 : 1.6,
    charger: 0.8,
    elite: 3,
    boss: 13,
    hopper: 0.9,
    shooter: 1.2
  }[type]
  const hp = Math.round(
    enemyHealth(run) *
      factor *
      (type === 'boss' && run.route === 'secret' ? 1.3 : 1)
  )
  const speed = hard ? Math.min(0.3, 0.18 + run.time * 0.0005) : 0.13
  run.items.push({
    id: ++run.id,
    kind: 'enemy',
    type,
    lane,
    y,
    speed: !hard
      ? speed
      : type === 'boss'
        ? 0.085
        : type === 'armored' || type === 'elite'
          ? speed * 0.78
          : speed,
    hp,
    maxHp: hp,
    heavy: ['armored', 'elite', 'boss'].includes(type),
    hit: 0,
    slow: 0,
    frozen: 0,
    charge: 'ready',
    chargeClock: 0,
    attackClock: 0.8,
    holdClock: type === 'boss' ? 10 : 8,
    hopClock: 1.1,
    boss:
      type === 'boss'
        ? RUSH_BOSSES[run.bossRound % RUSH_BOSSES.length].type
        : null,
    pattern: 0
  })
}
function spawnEnemies(run) {
  const hard = run.mode === 'endless'
  const lane = Math.floor(random(run) * run.lanes)
  run.enemyRows++
  if (!hard) {
    addEnemy(run, lane, 'armored')
    addEnemy(run, 1 - lane)
  } else {
    const theme = run.stage % STAGES.length
    const lively = theme === 2 || run.stage > 3
    const row = run.enemyRows
    const type =
      run.time >= 24 && row % 5 === 0
        ? 'elite'
        : run.time >= 15 && row % 3 === 0
          ? 'charger'
          : lively && row % 4 === 1
            ? 'hopper'
            : lively && row % 4 === 2
              ? 'shooter'
              : row % 2 === 0
                ? 'armored'
                : 'normal'
    addEnemy(run, lane, type)
    // Stagger rows so the player always has time to cross behind one.
    const extra =
      Number(run.time > 20 && row % 2 === 0) +
      Number(run.time > 90 && row % 3 === 0) +
      Number(run.route === 'risk')
    for (let i = 1; i <= Math.min(run.lanes - 1, extra); i++)
      if (run.items.length < RUNNER_LIMITS.items)
        addEnemy(run, (lane + i) % run.lanes, 'normal', -0.08 - i * 0.2)
  }
  const boss = run.items.some(e => e.type === 'boss')
  run.nextEnemy =
    run.time +
    (hard
      ? (Math.max(1.8, 3.3 - run.time * 0.006) * (boss ? 2.4 : 1)) /
        roadPace(run)
      : 4.8)
}
/** The road changes after every boss, whether it fell or was outrun. */
function nextStage(run) {
  run.stage++
  run.route = null
  const stage = STAGES[run.stage % STAGES.length]
  const loop = Math.floor(run.stage / STAGES.length)
  toast(
    run,
    loop ? `${stage.name} · 第 ${loop + 1} 圈` : stage.name,
    stage.hint
  )
  run.routeRow = true
  run.nextGate = run.time + 1.4
  run.nextEnemy = run.time + 5
  run.nextBlock = Infinity
}
function killEnemy(run, enemy) {
  if (enemy.dead) return
  enemy.dead = true
  run.kills++
  gainCombo(run)
  gainFuel(run, 3)
  cue(run, 'kill')
  const boss = enemy.type === 'boss',
    elite = enemy.type === 'elite'
  const points = boss ? 150 : elite ? 40 : enemy.heavy ? 20 : 10
  const before = run.score
  const xp = boss ? 45 : elite ? 18 : enemy.heavy ? 8 : 5
  addScore(run, points)
  const earned = grantRunnerXp(run, xp)
  effect(
    run,
    enemy.lane,
    enemy.y,
    run.mode === 'endless' && earned > 9
      ? `+${earned} XP`
      : `+${run.score - before}`,
    'kill'
  )
  if (boss) {
    run.bosses++
    if (enemy.boss) run.felled.push(enemy.boss)
    run.rerolls = Math.min(5, run.rerolls + 1)
    run.hp = Math.min(run.maxHp, run.hp + 1)
    run.warnings = run.warnings.filter(w => w.source !== enemy.id)
    run.bolts = []
    run.waves = []
    run.shake = 0.5
    cue(run, 'bossDown')
    nextStage(run)
    effect(run, enemy.lane, enemy.y - 0.07, '首领击退 · +1 ♥ · +1 重抽', 'gain')
  }
  if (run.upgrades.leech) {
    run.leechKills++
    if (run.leechKills >= 30 - run.upgrades.leech * 6) {
      run.leechKills = 0
      run.hp = Math.min(run.maxHp, run.hp + 1)
      effect(run, run.lane, PLAYER_LINE - 0.1, '+1 ♥', 'gain')
    }
  }
}
function damageEnemy(run, enemy, damage) {
  if (enemy.dead) return
  if (enemy.hp <= enemy.maxHp / 2)
    damage *= 1 + (run.upgrades.execute || 0) * 0.3
  enemy.hp = Math.max(0, enemy.hp - damage)
  enemy.hit = 0.12
  cue(run, 'hit')
  if (enemy.hp === 0) killEnemy(run, enemy)
}
function hurtRunner(run) {
  if (run.invincible > 0 || run.fever > 0 || run.phase !== 'playing') return
  run.invincible = 1.2
  if (run.shield) {
    run.shield = false
    run.shieldClock = 0
    cue(run, 'shield')
    effect(run, run.lane, PLAYER_LINE - 0.12, '护盾抵挡', 'shield')
    return
  }
  // Five minutes in, a stumble at this speed costs two hearts.
  run.hp = Math.max(0, run.hp - (run.time >= STEEP_SECONDS ? 2 : 1))
  run.combo = 0
  run.shake = 0.3
  run.hurtFlash = 0.4
  cue(run, 'hurt')
  effect(run, run.lane, PLAYER_LINE - 0.12, '−1 ♥', 'loss')
  if (!run.hp) {
    run.phase = 'lost'
    cue(run, 'lost')
  }
}
function fire(run) {
  const u = run.upgrades
  const critical = random(run, 'combatSeed') < (u.focus || 0) * 0.12
  const damage =
    run.power *
    (1 + (u.power || 0) * 0.25 + (u.vigor || 0) * 0.05) *
    (u.barrage ? 1.5 : 1) *
    (critical ? (u.crossfire ? 3 : 2) : 1) *
    (run.fever > 0 ? 2 : 1)
  const shoot = (lane, factor) => {
    if (run.shots.length >= RUNNER_LIMITS.shots) return
    run.shots.push({
      id: ++run.id,
      lane,
      y: PLAYER_LINE - 0.05,
      power: damage * factor,
      critical,
      remaining: 1 + (u.pierce || 0) + (u.barrage ? 2 : 0),
      hitIds: []
    })
  }
  shoot(run.lane, 1)
  // Support fire covers the lanes on either side.
  if (u.twin)
    for (const lane of [run.lane - 1, run.lane + 1])
      if (lane >= 0 && lane < run.lanes)
        shoot(lane, u.crossfire ? 1 : 0.1 + u.twin * 0.2)
  cue(run, 'fire')
  run.nextShot = run.time + 0.24 * 0.85 ** (u.haste || 0)
}
function collectGate(run, item) {
  const before = run.power
  let label
  if (item.operation === 'mystery') {
    const roll = course(run)
    if (roll < 0.35) Object.assign(item, { operation: 'multiply', value: 3 })
    else if (roll < 0.6) Object.assign(item, { operation: 'heal', value: 1 })
    else if (roll < 0.8) gainFuel(run, 100)
    else
      Object.assign(item, {
        operation: 'add',
        value: -Math.max(1, Math.round(run.power * 0.35))
      })
  }
  if (item.operation === 'mystery') label = '狂奔攒满了'
  else if (item.operation === 'route') {
    const route = ROUTES[item.value]
    run.route = item.value
    label = route.name
    toast(
      run,
      route.name,
      {
        calm: '回 1 点生命，带上护盾',
        risk: '这一段敌人更多，得分翻倍',
        secret: '免费强化一次，但下个首领更硬'
      }[item.value],
      'gain'
    )
    if (item.value === 'calm') {
      run.hp = Math.min(run.maxHp, run.hp + 1)
      run.shield = true
      run.shieldClock = 0
    }
    if (item.value === 'secret') {
      run.level++
      run.pendingUpgrades++
    }
  } else if (item.operation === 'blood') {
    // Never lethal: with one heart left the deal is simply worse.
    const able = run.hp > 1
    if (able) run.hp--
    run.power = gatePower(run.power, {
      operation: 'multiply',
      value: able ? 3 : 1.5
    })
    label = able ? `−1 ♥ · ×3 → ${run.power}` : `×1.5 → ${run.power}`
  } else if (item.operation === 'heal') {
    const recovered = run.hp < run.maxHp
    run.hp = Math.min(run.maxHp, run.hp + 1)
    label = recovered ? '+1 ♥' : '生命已满 · +12 XP'
    if (!recovered) grantRunnerXp(run, 12)
  } else if (item.operation === 'shield') {
    if (run.shield) {
      grantRunnerXp(run, 12)
      label = '护盾已满 · +12 XP'
    } else {
      run.shield = true
      run.shieldClock = 0
      label = '获得护盾'
    }
  } else if (item.operation === 'xp') {
    grantRunnerXp(run, 18)
    label = '+18 XP'
  } else {
    run.power = gatePower(run.power, item)
    const capped =
      run.mode === 'endless' && before === MAX_POWER && item.value > 0
    if (capped) {
      grantRunnerXp(run, 12)
      addScore(run, 25)
      label = 'MAX · +12 XP · +25 分'
    } else
      label = `${gateLabel(item)} → ${run.power}${run.power === MAX_POWER ? ' MAX' : ''}`
  }
  run.gates++
  gainCombo(run)
  cue(run, run.power < before ? 'loss' : 'gate')
  grantRunnerXp(run, 3)
  for (const sibling of run.items)
    if (sibling.kind === 'gate' && sibling.row === item.row) sibling.dead = true
  effect(
    run,
    item.lane,
    PLAYER_LINE - 0.13,
    label,
    run.power < before ? 'loss' : 'gain'
  )
}
// Kept apart from gates and enemies, so packets never change a seeded course.
function updatePackets(run, dt) {
  // Wait for the last gates to move on; a packet must not cover their labels.
  const clear = !run.items.some(item => item.kind === 'gate' && item.y < 0.2)
  if (run.time >= run.nextPacket && clear) {
    run.packets.push({
      id: `packet-${Math.round(run.time * 60)}`,
      lane: Math.floor(random(run, 'packetSeed') * run.lanes),
      y: -0.08
    })
    run.nextPacket =
      run.time + (run.mode === 'intro' ? PACKET_GAP.intro : PACKET_GAP.endless)
  }
  run.packets = run.packets.filter(packet => {
    const before = packet.y
    packet.y += 0.16 * dt
    if (
      before < PLAYER_LINE &&
      packet.y >= PLAYER_LINE &&
      (packet.lane === run.lane || run.fever > 0)
    ) {
      let label = '药包 · 护盾'
      if (run.hp < run.maxHp) {
        run.hp++
        label = '药包 · +1 ♥'
      } else if (!run.shield) {
        run.shield = true
        run.shieldClock = 0
      } else {
        addScore(run, 30)
        label = '药包 · +30 分'
      }
      effect(run, packet.lane, PLAYER_LINE - 0.16, label, 'gain')
      cue(run, 'packet')
      return false
    }
    return packet.y < 1.1
  })
}
function updateCoins(run, dt) {
  run.coins = run.coins.filter(coin => {
    const before = coin.y
    coin.y += coin.speed * dt
    if (before < PLAYER_LINE && coin.y >= PLAYER_LINE) {
      const reached =
        run.fever > 0 ||
        run.upgrades.magnet >= 2 ||
        (coin.lane === run.lane && coin.high === run.air > 0) ||
        (run.upgrades.magnet && Math.abs(coin.lane - run.lane) < 2)
      if (reached) {
        addScore(run, 2)
        gainFuel(run, 4)
        grantRunnerXp(run, 0.6)
        cue(run, 'gem')
        return false
      }
    }
    return coin.y < 1.1
  })
}

function breakCrate(run, crate, damage) {
  crate.hp = Math.max(0, crate.hp - damage)
  crate.hit = 0.12
  if (crate.hp) return
  crate.dead = true
  gainFuel(run, 20)
  grantRunnerXp(run, 6)
  addScore(run, 15)
  gainCombo(run)
  effect(run, crate.lane, crate.y, '药箱 · 狂奔 +20', 'gain')
  cue(run, 'chest')
}

function dodge(run, lane, label = '擦身') {
  run.dodges++
  gainCombo(run, 2)
  gainFuel(run, 12)
  addScore(run, 8)
  effect(run, lane, PLAYER_LINE - 0.08, label, 'gain')
  cue(run, 'graze')
}

/** Shots and ground waves both travel towards you; a jump clears either. */
function updateThreats(run, dt) {
  for (const list of ['bolts', 'waves'])
    run[list] = run[list].filter(threat => {
      const before = threat.y
      threat.y += threat.speed * dt
      if (
        before < PLAYER_LINE &&
        threat.y >= PLAYER_LINE &&
        (list === 'waves' || threat.lane === run.lane)
      ) {
        if (run.air > 0) dodge(run, run.lane, '跳过')
        else hurtRunner(run)
        return list === 'waves'
      }
      return threat.y < 1.15
    })
}

function bossAttack(run, boss) {
  const angry = boss.hp < boss.maxHp / 2
  const warn = (lane, delay = 0) => {
    if (run.warnings.length < RUNNER_LIMITS.warnings)
      run.warnings.push({
        id: ++run.id,
        source: boss.id,
        lane,
        life: 1.1 + delay,
        duration: 1.1 + delay
      })
  }
  const wave = (speed, y = boss.y) => {
    if (run.waves.length < RUNNER_LIMITS.waves)
      run.waves.push({ id: ++run.id, y, speed })
  }
  const turn = boss.pattern++
  cue(run, 'shot')
  if (boss.boss === 'roller') {
    wave(0.42)
    if (angry) wave(0.42, boss.y - 0.42)
    if (turn % 2) warn(run.lane)
    return angry ? 3.4 : 3
  }
  if (boss.boss === 'weaver') {
    // Always leaves one lane quiet, and it is never the one it sits in.
    const quiet = (boss.lane + 1 + (turn % (run.lanes - 1))) % run.lanes
    for (let lane = 0; lane < run.lanes; lane++)
      if (lane !== quiet && run.bolts.length < RUNNER_LIMITS.bolts)
        run.bolts.push({ id: ++run.id, lane, y: boss.y, speed: 0.46 })
    boss.hopTo = Math.floor(course(run) * run.lanes)
    boss.hopClock = 0.45
    return angry ? 1.9 : 2.6
  }
  if (boss.boss === 'conductor') {
    const forward = turn % 2 === 0
    for (let i = 0; i < run.lanes; i++)
      warn(forward ? i : run.lanes - 1 - i, i * 0.5)
    if (angry) wave(0.34)
    return angry ? 3.6 : 3.9
  }
  warn(run.lane)
  if (angry && run.lanes > 2) warn(run.lane === 1 ? (turn % 2) * 2 : 1, 0.05)
  return angry ? 2.7 : 3.8
}

function moveSideways(run, item, dt) {
  if (item.kind === 'gate') {
    if (!item.slide || item.y < 0.36) return
    item.lane = (item.lane + item.slide + run.lanes) % run.lanes
    item.slide = 0
    return
  }
  const hopping = item.type === 'hopper' || item.boss === 'weaver'
  if (!hopping || item.y < 0.05 || item.frozen) return
  item.hopClock -= dt
  if (item.hopTo !== undefined && item.hopTo !== null) {
    if (item.hopClock > 0) return
    item.lane = item.hopTo
    item.hopTo = null
    item.hopClock = 1.3
  } else if (item.type === 'hopper' && item.hopClock <= 0 && item.y < 0.68) {
    const step = course(run) < 0.5 ? 1 : -1
    const lane = item.lane + step
    item.hopTo = lane < 0 || lane >= run.lanes ? item.lane - step : lane
    item.hopClock = 0.4
  }
}

/** Everything that meets the runner at the line, decided in one place. */
function meet(run, item) {
  const here = item.lane === run.lane
  if (item.kind === 'gate') {
    if (here) collectGate(run, item)
    return
  }
  if (!here) {
    // Leaving at the last moment is worth more than leaving early.
    if (
      item.lane === run.lastLane &&
      run.laneClock < 0.32 &&
      item.type !== 'thorn'
    )
      dodge(run, run.lane)
    return
  }
  const boss = item.type === 'boss'
  if (run.fever > 0 && !boss) {
    item.dead = true
    run.shake = Math.max(run.shake, 0.12)
    if (item.kind === 'enemy') {
      item.dead = false
      killEnemy(run, item)
    } else {
      addScore(run, 6)
      gainCombo(run)
      effect(run, item.lane, PLAYER_LINE - 0.06, '撞碎', 'kill')
      cue(run, 'blast')
    }
    return
  }
  if (run.air > 0) {
    if (item.type === 'thorn') {
      if (!run.cleared || run.time - run.cleared > 0.05) {
        gainFuel(run, 6)
        gainCombo(run)
        addScore(run, 4)
      }
      run.cleared = run.time
      return
    }
    if (item.kind === 'enemy' && !['elite', 'boss'].includes(item.type)) {
      // Land on a head: a heavy blow and a fresh jump.
      run.stomps++
      run.air = JUMP_SECONDS * 0.85
      gainFuel(run, 8)
      cue(run, 'stomp')
      effect(run, item.lane, PLAYER_LINE - 0.1, '踩！', 'gain')
      damageEnemy(run, item, run.power * 10 * (1 + (run.upgrades.spring || 0)))
      return
    }
  }
  if (item.kind === 'block' && item.type === 'crate' && item.dead) return
  hurtRunner(run)
  item.dead = true
  if (boss) nextStage(run)
}

function stepSlice(run, dt) {
  run.time += dt
  run.wave = 1 + Math.floor(run.time / 30)
  run.invincible = Math.max(0, run.invincible - dt)
  run.air = Math.max(0, run.air - dt)
  run.laneClock += dt
  run.shake = Math.max(0, run.shake - dt)
  run.hurtFlash = Math.max(0, run.hurtFlash - dt)
  if (run.fever > 0) {
    run.fever = Math.max(0, run.fever - dt)
    if (!run.fever) run.invincible = Math.max(run.invincible, 0.7)
  }
  if (run.combo && (run.comboClock -= dt) <= 0) run.combo = 0
  if (run.toast && (run.toast.life -= dt) <= 0) run.toast = null
  run.effects = run.effects.filter(item => (item.life -= dt) > 0)
  if (run.mode === 'intro' && run.time + 1e-9 >= RUN_SECONDS) {
    run.time = RUN_SECONDS
    run.phase = 'won'
    cue(run, 'won')
    return
  }
  if (run.upgrades.guard && !run.shield) {
    run.shieldClock += dt
    if (run.shieldClock >= 29 - run.upgrades.guard * 5) {
      run.shield = true
      run.shieldClock = 0
    }
  }
  if (run.time >= run.nextGate && run.items.length <= RUNNER_LIMITS.items - 3)
    spawnGates(run)
  if (run.time >= run.nextEnemy && run.items.length <= RUNNER_LIMITS.items - 3)
    spawnEnemies(run)
  if (run.time >= run.nextBlock) {
    if (run.items.some(e => e.type === 'boss')) run.nextBlock = Infinity
    else spawnBlocks(run)
  }
  if (run.time >= run.nextCoins) spawnCoins(run)
  if (
    run.mode === 'endless' &&
    run.time >= run.nextBoss &&
    run.items.length < RUNNER_LIMITS.items
  ) {
    if (!run.items.some(e => e.type === 'boss' && !e.dead)) {
      const lane = Math.floor(random(run) * run.lanes)
      const { name, hint } = RUSH_BOSSES[run.bossRound % RUSH_BOSSES.length]
      addEnemy(run, lane, 'boss')
      run.bossRound++
      run.nextBlock = Infinity
      toast(run, name, hint, 'danger')
      cue(run, 'boss')
    }
    run.nextBoss = run.time + 45
  }
  // Sprinting speeds up the road, not the rules.
  const roadDt = dt * roadPace(run) * (run.fever > 0 ? 1.45 : 1)
  if (
    run.mode === 'endless' &&
    run.time >= STEEP_SECONDS &&
    run.time - dt < STEEP_SECONDS
  )
    toast(run, '下坡路', '越跑越快，受伤一次掉 2 点生命', 'danger')
  updatePackets(run, roadDt)
  updateCoins(run, roadDt)
  if (run.time >= run.nextShot) fire(run)
  for (const item of run.items) {
    item.before = item.y
    let speed = item.speed
    moveSideways(run, item, dt)
    if (item.kind === 'block') item.hit = Math.max(0, item.hit - dt)
    if (item.kind === 'enemy') {
      if (item.type === 'shooter' && item.y > 0.08 && item.y < 0.55) {
        item.attackClock -= dt
        item.aiming = item.attackClock < 0.55
        if (item.attackClock <= 0 && run.bolts.length < RUNNER_LIMITS.bolts) {
          run.bolts.push({
            id: ++run.id,
            lane: item.lane,
            y: item.y,
            speed: 0.5
          })
          item.attackClock = 2.5
          cue(run, 'shot')
        }
      }
      item.hit = Math.max(0, item.hit - dt)
      item.slow = Math.max(0, (item.slow || 0) - dt)
      item.frozen = Math.max(0, (item.frozen || 0) - dt)
      if (item.type === 'charger') {
        if (item.charge === 'ready' && item.y >= 0.38) {
          item.charge = 'warning'
          item.chargeClock = 0.8
        }
        if (item.charge === 'warning') {
          item.chargeClock -= dt
          speed *= 0.15
          if (item.chargeClock <= 0) item.charge = 'charging'
        } else if (item.charge === 'charging') speed = Math.min(0.52, speed * 2)
      }
      if (item.slow) speed *= 1 - (run.upgrades.frost || 0) * 0.15
      if (item.frozen) speed = 0
      if (item.type === 'boss' && item.y >= 0.18 && item.y < 0.7) {
        if (item.holdClock > 0) {
          item.holdClock -= dt
          speed = 0
        }
        item.attackClock -= dt
        if (
          item.attackClock <= 0 &&
          run.warnings.length < RUNNER_LIMITS.warnings
        ) {
          item.attackClock = bossAttack(run, item)
        }
      }
    }
    item.y += speed * roadDt
  }
  for (const shot of run.shots) {
    const before = shot.y
    const travel = Math.min(dt, Math.max(0, (before + 0.1) / 1.4))
    shot.y -= 1.4 * travel
    shot.hitIds ||= []
    shot.remaining ??= 1
    // Fire through a number gate and the number climbs, debts included.
    for (const gate of run.items)
      if (
        gate.kind === 'gate' &&
        gate.grow &&
        gate.lane === shot.lane &&
        gate.y > 0 &&
        before >= gate.before &&
        shot.y < gate.y
      ) {
        if (gate.charge >= 16) continue
        gate.charge++
        gate.value += gate.grow
        gate.lit = 0.12
      }
    const targets = run.items
      .filter(
        item =>
          (item.kind === 'enemy' || item.type === 'crate') &&
          !item.dead &&
          item.y >= 0 &&
          item.lane === shot.lane &&
          !shot.hitIds.includes(item.id)
      )
      .map(item => {
        const distance = before - item.before
        const relative = 1.4 * travel + ((item.y - item.before) * travel) / dt
        return {
          item,
          t:
            Math.abs(distance) <= 0.025
              ? 0
              : distance > 0.025 && relative > 0
                ? (distance - 0.025) / relative
                : Infinity
        }
      })
      .filter(hit => hit.t >= 0 && hit.t <= 1)
      .sort((a, b) => a.t - b.t || a.item.id - b.item.id)
    for (const { item: target } of targets) {
      if (target.dead) continue
      if (target.type === 'crate') breakCrate(run, target, shot.power)
      else damageEnemy(run, target, shot.power)
      shot.hitIds.push(target.id)
      target.slow = run.upgrades.frost ? 2 : 0
      if (run.upgrades.blast) {
        const range = run.upgrades.blizzard ? 0.2 : 0.12
        for (const other of run.items) {
          if (
            other.kind !== 'enemy' ||
            other.dead ||
            other.id === target.id ||
            Math.abs(other.y - target.y) > range
          )
            continue
          damageEnemy(run, other, shot.power * run.upgrades.blast * 0.25)
          if (run.upgrades.blizzard && !['boss', 'elite'].includes(other.type))
            other.frozen = 0.6
        }
        effect(
          run,
          target.lane,
          target.y,
          run.upgrades.blizzard ? '❄' : '◉',
          'blast'
        )
      }
      shot.remaining--
      if (shot.remaining <= 0) {
        shot.spent = true
        break
      }
    }
  }
  for (const warning of run.warnings) {
    warning.life -= dt
    if (warning.life <= 0 && !warning.fired) {
      warning.fired = true
      if (warning.lane === run.lane) hurtRunner(run)
      effect(run, warning.lane, PLAYER_LINE - 0.2, '轰！', 'loss')
      cue(run, 'blast')
      if (warning.lane === run.lastLane && run.laneClock < 0.3)
        dodge(run, run.lane)
    }
  }
  run.warnings = run.warnings.filter(
    w =>
      w.life > -0.18 &&
      run.items.some(e => e.id === w.source && !e.dead && e.y < PLAYER_LINE)
  )
  updateThreats(run, dt * Math.min(1.6, roadPace(run)))
  for (const item of [...run.items]) {
    if (run.phase !== 'playing') break
    if (item.dead || item.before >= PLAYER_LINE || item.y < PLAYER_LINE)
      continue
    meet(run, item)
  }
  for (const item of run.items)
    if (item.type === 'boss' && !item.dead && item.y >= 1.1) nextStage(run)
  run.items = run.items.filter(item => item.y < 1.1 && !item.dead)
  run.shots = run.shots.filter(shot => shot.y > -0.1 && !shot.spent)
  if (run.phase === 'playing' && run.pendingUpgrades > 0) {
    run.phase = 'upgrade'
    cue(run, 'level')
    rollRunnerChoices(run)
  }
}
// Catch up short stalls in bounded slices. Upgrade decisions freeze the whole world.
export function stepRunner(run, elapsed) {
  if (run.phase !== 'playing' || !Number.isFinite(elapsed) || elapsed <= 0)
    return
  let remaining = Math.min(elapsed, 0.25)
  while (remaining > 1e-9 && run.phase === 'playing') {
    const dt = Math.min(remaining, 1 / 60)
    stepSlice(run, dt)
    remaining -= dt
  }
}
export function swipeLane(startLane, dx, width, lanes = 2) {
  if (width <= 0 || Math.abs(dx) < 22) return startLane
  return Math.max(0, Math.min(lanes - 1, startLane + Math.sign(dx)))
}
