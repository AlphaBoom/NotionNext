// Shared rules of the night: random streams, damage, drops and spawning.
// Nothing here knows about the page, so every run stays reproducible.
export const LIMITS = {
  enemies: 96,
  shots: 160,
  gems: 100,
  sparks: 80,
  hazards: 96,
  effects: 40,
  rings: 6,
  zones: 14,
  floats: 28,
  chests: 3,
  cues: 24
}

export const BOSSES = [
  { type: 'watcher', name: '夜巡者', hint: '弹幕有缝，横着走' },
  { type: 'queen', name: '蛾后', hint: '俯冲前会画出红线' },
  { type: 'bell', name: '沉钟', hint: '钻缺口，或翻滚穿过声波' },
  { type: 'shadow', name: '你的影子', hint: '它也会翻滚，等它停下' }
]

export const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

const STREAMS = { packet: 'packetSeed', event: 'eventSeed' }
export function random(run, stream = false) {
  const key = STREAMS[stream] || (stream ? 'visualSeed' : 'seed')
  let x = run[key]
  x ^= x << 13
  x ^= x >>> 17
  x ^= x << 5
  run[key] = x >>> 0
  return run[key] / 4294967296
}

const push = (list, limit, item) => {
  if (list.length < limit) list.push(item)
}
/** Sounds and vibrations are only named here; the page decides to play them. */
export const cue = (run, name) => push(run.cues, LIMITS.cues, name)
export const effect = (run, data) => push(run.effects, LIMITS.effects, data)
export const addZone = (run, zone) =>
  push(run.zones, LIMITS.zones, { age: 0, ...zone })
export const addRing = (run, ring) =>
  push(run.rings, LIMITS.rings, { r: 20, ...ring })
export function toast(run, title, detail = '', tone = 'info') {
  run.toast = { title, detail, tone, life: 2.6 }
}
export function float(run, x, y, text, tone = 'hit') {
  if (run.floats.length >= LIMITS.floats) run.floats.shift()
  run.floats.push({ x, y, text: String(text), tone, life: 0.7 })
}
export function burst(run, x, y, color, count = 5) {
  if (run.quality === 'low') return
  for (let i = 0; i < count && run.sparks.length < LIMITS.sparks; i++) {
    const angle = random(run, true) * Math.PI * 2
    const speed = 30 + random(run, true) * 110
    run.sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.35,
      color
    })
  }
}
export function shoot(run, x, y, angle, speed, life = 5) {
  push(run.hazards, LIMITS.hazards, {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life
  })
}

export function gainEnergy(run, amount) {
  const before = run.energy
  run.energy = Math.min(100, before + amount * run.mods.energy)
  if (before < 100 && run.energy === 100) {
    cue(run, 'charged')
    if (!run.taughtBurst)
      toast(run, '炸毛就绪', '推开敌人，清掉弹幕，收回微光', 'gain')
    run.taughtBurst = true
  }
}

export const comboBonus = run => Math.min(5, Math.floor(run.combo / 20)) * 0.1

export function collectExperience(run, value) {
  const reward =
    value *
      (1 + (run.upgrades.scholar || 0) * 0.12 + comboBonus(run)) *
      run.mods.xp +
    run.xpFraction
  const whole = Math.floor(reward + 1e-9)
  run.xpFraction = Math.max(0, reward - whole)
  run.xp += whole
  run.xpEarned += whole
  // Keep a fixed display window so continuous pickups cannot inflate one popup.
  if (run.pickupFlash <= 0) {
    run.pickupValue = 0
    run.pickupFlash = 0.65
  }
  run.pickupValue += whole
  cue(run, 'gem')
}

function dropExperience(run, enemy, value) {
  // Retire the oldest drop at capacity, banking its XP, and keep the new drop
  // at the kill. Never teleport a nearby kill's reward into an off-screen gem.
  if (run.gems.length >= LIMITS.gems)
    collectExperience(run, run.gems.shift().value)
  run.gems.push({ x: enemy.x, y: enemy.y, value, age: 0, attracted: false })
}

export function dropChest(run, x, y) {
  if (run.chests.length >= LIMITS.chests) run.chests.shift()
  run.chests.push({ x, y, life: 40 })
}

/** A lantern keeper halves damage for its neighbours, but not for itself. */
function guarded(run, enemy) {
  return (
    enemy.kind !== 'lantern' &&
    run.enemies.some(
      e => e.kind === 'lantern' && e.hp > 0 && distance(e, enemy) < 95
    )
  )
}

const HEAVY = { boss: 0, tank: 0.25, lantern: 0.5 }
export function hit(run, enemy, damage, options = {}) {
  if (enemy.hp <= 0 || enemy.untouchable > 0) return
  if (enemy.hp < enemy.maxHp / 2)
    damage *= 1 + (run.upgrades.execute || 0) * 0.25
  damage *= run.mods.damage
  if (guarded(run, enemy)) damage *= 0.5
  enemy.hp -= damage
  enemy.flash = 0.09
  if (options.push) {
    const weight = HEAVY[enemy.kind] ?? (enemy.elite ? 0.3 : 1)
    enemy.kx = (enemy.kx || 0) + options.push.x * weight
    enemy.ky = (enemy.ky || 0) + options.push.y * weight
  }
  if (options.big || enemy.kind === 'boss' || enemy.elite)
    float(
      run,
      enemy.x,
      enemy.y - enemy.radius,
      Math.max(1, Math.round(damage)),
      options.big ? 'crit' : 'hit'
    )
  if (enemy.hp > 0) return cue(run, 'hit')
  kill(run, enemy)
}

function kill(run, enemy) {
  const boss = enemy.kind === 'boss'
  run.kills++
  run.combo++
  run.comboBest = Math.max(run.comboBest, run.combo)
  run.comboClock = 2.8
  if (run.combo % 50 === 0)
    float(run, run.player.x, run.player.y - 42, `连击 ${run.combo}`, 'gain')
  gainEnergy(run, 100 / (run.mode === 'intro' ? 24 : 34 + run.wave * 5))
  if (boss) {
    run.bossDefeated = true
    run.bosses++
    if (enemy.boss) run.felled.push(enemy.boss)
    run.player.hp =
      run.mode === 'intro'
        ? run.player.maxHp
        : Math.min(run.player.maxHp, run.player.hp + 2)
    run.rerolls = Math.min(5, run.rerolls + 1)
    for (const gem of run.gems) gem.attracted = true
    run.hazards = []
    run.rings = []
    run.zones = run.zones.filter(z => z.kind === 'lamp')
    run.shake = 0.5
    run.hitstop = 0.12
    cue(run, 'bossDown')
    if (run.mode === 'endless') {
      run.pendingBargains++
      run.calm = 5
    }
    dropChest(run, enemy.x, enemy.y)
  } else if (enemy.elite) {
    run.hitstop = 0.06
    run.shake = Math.max(run.shake, 0.2)
    dropChest(run, enemy.x, enemy.y)
    cue(run, 'elite')
  } else cue(run, 'kill')
  if (run.upgrades.leech) {
    run.leechKills++
    if (run.leechKills >= 42 - run.upgrades.leech * 7 && !run.leechClock) {
      run.leechKills = 0
      run.leechClock = 9
      run.player.hp = Math.min(run.player.maxHp, run.player.hp + 1)
    }
  }
  if (enemy.kind === 'jelly')
    for (const side of [-1, 1])
      spawnAt(run, enemy.x + side * 14, enemy.y, 'mini')
  // A shot-down bomber still goes off, and may take its friends along.
  if (enemy.kind === 'bomber')
    addZone(run, { kind: 'blast', x: enemy.x, y: enemy.y, r: 62, delay: 0.45 })
  dropExperience(run, enemy, enemy.xpValue || (boss ? 20 : 1))
  effect(run, {
    kind: 'pop',
    x: enemy.x,
    y: enemy.y,
    radius: boss ? 90 : enemy.radius * 1.8,
    life: 0.28
  })
  burst(run, enemy.x, enemy.y, boss ? '#ffb3a8' : '#bfe6dd', boss ? 26 : 5)
}

/** Deep in the night one mistake costs two hearts, and later three. */
export const DEEP_NIGHT = [300, 480]
const blow = run => 1 + DEEP_NIGHT.filter(from => run.time >= from).length

export function hurtPlayer(run) {
  const p = run.player
  if (p.invincible > 0 || p.rolling > 0) return
  if (p.shield) {
    p.shield = false
    p.shieldClock = 0
    cue(run, 'shield')
  } else {
    p.hp = Math.max(0, p.hp - blow(run) - run.mods.hurt)
    run.combo = 0
    run.hurtFlash = 0.35
    run.shake = Math.max(run.shake, 0.22)
    cue(run, 'hurt')
  }
  p.invincible = run.mode === 'intro' ? 1.2 : 0.9
  if (!p.hp) {
    run.phase = 'lost'
    cue(run, 'lost')
  }
}

// Each creature arrives after the player has had time to learn the last one.
const ARRIVALS = [
  { kind: 'charger', from: 45, weight: 0.16 },
  { kind: 'tank', from: 45, weight: 0.13 },
  { kind: 'spitter', from: 66, weight: 0.1 },
  { kind: 'bomber', from: 96, weight: 0.1 },
  { kind: 'jelly', from: 126, weight: 0.12 },
  { kind: 'lantern', from: 156, weight: 0.05 }
]
export const FOES = {
  blob: { name: '梦团', radius: 11, speed: 42, hp: 1, xp: 1 },
  mini: { name: '小梦团', radius: 8, speed: 74, hp: 0.5, xp: 1 },
  moth: { name: '夜蛾', radius: 11, speed: 88, hp: 0.9, xp: 1 },
  charger: { name: '冲撞虫', radius: 12, speed: 42, hp: 1.1, xp: 2 },
  tank: { name: '沉睡石', radius: 16, speed: 27, hp: 2.5, xp: 3 },
  spitter: { name: '咳嗽菇', radius: 13, speed: 46, hp: 1.3, xp: 2 },
  bomber: { name: '胀气泡', radius: 13, speed: 70, hp: 0.8, xp: 2 },
  jelly: { name: '双生冻', radius: 15, speed: 38, hp: 1.6, xp: 2 },
  lantern: { name: '提灯人', radius: 14, speed: 34, hp: 2.2, xp: 4 }
}

function pickKind(run) {
  let kind = run.time > 18 && random(run) < 0.3 ? 'moth' : 'blob'
  if (run.mode !== 'endless' || run.time <= 45) return kind
  let roll = random(run)
  for (const arrival of ARRIVALS) {
    if (run.time < arrival.from) break
    if (roll < arrival.weight) return arrival.kind
    roll -= arrival.weight
  }
  return kind
}

/** Two and a half minutes in, health growth starts to outpace an established build. */
function endurance(run) {
  if (run.mode !== 'endless') return 1
  return Math.min(
    4000,
    1.17 ** Math.max(0, run.wave - 5) * 1.12 ** Math.max(0, run.wave - 11)
  )
}

export function spawnAt(run, x, y, kind, { boss = false, elite = false } = {}) {
  if (run.enemies.length >= LIMITS.enemies) {
    if (!boss && !elite) return null
    const expendable = run.enemies.findIndex(
      e => e.kind !== 'boss' && (!elite || !e.elite)
    )
    if (expendable < 0) return null
    run.enemies.splice(expendable, 1)
  }
  const intro = run.mode === 'intro'
  const pressure = intro ? 0 : Math.max(0, run.wave - 1)
  const foe = FOES[kind]
  const design = boss ? BOSSES[(run.bossCount || 0) % BOSSES.length] : null
  const hp = Math.max(
    1,
    (boss
      ? intro
        ? 46
        : 70 + pressure * 120
      : (2 + Math.floor(run.time / 26) + pressure) * foe.hp * (elite ? 5 : 1)) *
      endurance(run) *
      run.mods.foeHp
  )
  const enemy = {
    id: run.nextId++,
    x,
    y,
    kind,
    hp,
    maxHp: hp,
    radius: boss ? 25 : elite ? 19 : foe.radius,
    elite,
    boss: design?.type || null,
    xpValue: boss
      ? intro
        ? 12
        : 20 + pressure * 5
      : (1 + Math.floor(pressure / 3)) * foe.xp * (elite ? 5 : 1),
    slow: 0,
    frozen: 0,
    attackClock: boss ? 2.2 : 1.6 + random(run) * 1.2,
    pattern: 0,
    warning: 0,
    dash: 0,
    speed:
      (intro
        ? boss
          ? 40
          : foe.speed + run.time * 0.22
        : Math.min(180, (boss ? 44 : foe.speed) + pressure * 4)) *
      (elite ? 0.9 : 1),
    flash: 0,
    orbitHit: 0
  }
  run.enemies.push(enemy)
  if (boss) {
    run.bossCount = (run.bossCount || 0) + 1
    toast(run, design.name, design.hint, 'danger')
    cue(run, 'boss')
  }
  return enemy
}

export function spawn(run, width, height, boss = false, elite = false) {
  const side = Math.floor(random(run) * 4)
  const along = random(run) * 2 - 1
  const x =
    side < 2 ? (side === 0 ? -1 : 1) * (width / 2 + 28) : (along * width) / 2
  const y =
    side >= 2 ? (side === 2 ? -1 : 1) * (height / 2 + 28) : (along * height) / 2
  let kind = boss ? 'boss' : pickKind(run)
  if (elite && ['bomber', 'lantern', 'jelly'].includes(kind)) kind = 'tank'
  return spawnAt(run, run.player.x + x, run.player.y + y, kind, { boss, elite })
}
