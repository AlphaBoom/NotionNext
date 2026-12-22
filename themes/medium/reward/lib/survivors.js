// Small, deterministic simulation. Rendering and browser lifecycle live elsewhere.
import {
  DEEP_NIGHT,
  LIMITS,
  burst,
  collectExperience,
  cue,
  distance,
  effect,
  hit,
  hurtPlayer,
  random,
  toast
} from './nightCore'
import { direct, lampDone, openChest } from './nightDirector'
import {
  moveEnemy,
  segmentHitTime,
  updateHazards,
  updateZones
} from './nightFoes'
import { offerRemedies, takeRemedy } from './nightRemedies'
import { UPGRADES, applyUpgrade, upgradeAvailable } from './survivorsUpgrades'
export { LIMITS } from './nightCore'
export { UPGRADES } from './survivorsUpgrades'

export const RUN_SECONDS = 60
// 药包：夜里散落的补给，走过去才会捡起。
export const PACKETS = {
  heal: { name: '感冒冲剂', detail: '恢复 2 点生命' },
  magnet: { name: '磁石糖浆', detail: '收回全部微光' },
  calm: { name: '退烧贴', detail: '普通敌人停下 2.5 秒' }
}
const PACKET_KINDS = Object.keys(PACKETS)
const PACKET_LIFE = 14

export function createRun(seed = Date.now(), mode = 'intro') {
  const intro = mode !== 'endless'
  return {
    seed: seed >>> 0 || 1,
    visualSeed: (seed ^ 0x9e3779b9) >>> 0 || 1,
    // Separate stream: packets must not shift enemy spawns or upgrade offers.
    packetSeed: (seed ^ 0x51ed270b) >>> 0 || 1,
    eventSeed: (seed ^ 0x2f6e2b1d) >>> 0 || 1,
    kit: null,
    mods: {
      damage: 1,
      foeSpeed: 1,
      foeCount: 1,
      foeHp: 1,
      xp: 1,
      energy: 1,
      hurt: 0,
      chest: 1,
      noPackets: false
    },
    energy: 0,
    combo: 0,
    comboClock: 0,
    comboBest: 0,
    grazes: 0,
    slowmo: 0,
    hitstop: 0,
    shake: 0,
    hurtFlash: 0,
    calm: 0,
    bossCount: 0,
    nextEvent: 18,
    eventCount: 0,
    rainLeft: 0,
    rainClock: 0,
    pendingBargains: 0,
    bargain: [],
    remedies: [],
    toast: null,
    chests: [],
    rings: [],
    zones: [],
    floats: [],
    cues: [],
    nextPacket: intro ? 12 : 20,
    packets: [],
    packetNote: null,
    mode: intro ? 'intro' : 'endless',
    wave: 1,
    nextBoss: intro ? 38 : 60,
    nextElite: 30,
    bosses: 0,
    felled: [],
    phase: 'ready',
    time: 0,
    kills: 0,
    level: 1,
    xp: 0,
    nextXp: 5,
    pendingUpgrades: 0,
    upgrades: {},
    rerolls: intro ? 0 : 3,
    xpFraction: 0,
    xpEarned: 0,
    pickupFlash: 0,
    pickupValue: 0,
    stormClock: 0,
    novaClock: 0,
    leechKills: 0,
    leechClock: 0,
    choices: [],
    spawnClock: 0,
    shotClock: 0,
    bossSpawned: false,
    bossDefeated: false,
    quality: 'full',
    player: {
      x: 0,
      y: 0,
      hp: 6,
      maxHp: 6,
      speed: 150,
      damage: 2,
      rate: 0.48,
      quills: 1,
      pierce: 0,
      orbit: 0,
      magnet: 90,
      invincible: 0,
      crit: 0,
      shotSpeed: 410,
      shotSize: 5,
      shield: false,
      shieldClock: 0,
      regenClock: 0,
      facing: 1,
      moving: false,
      rolling: 0,
      rollClock: 0,
      rollEvery: 2.2,
      rollPower: 2,
      rollX: 1,
      rollY: 0,
      grazed: false
    },
    enemies: [],
    shots: [],
    gems: [],
    sparks: [],
    hazards: [],
    effects: [],
    nextId: 1
  }
}

export function offerUpgrades(run, exclude = []) {
  const pool = UPGRADES.filter(u => upgradeAvailable(run, u))
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random(run) * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  // Make an earned evolution visible, and prefer different choices on reroll.
  pool.sort(
    (a, b) =>
      Number(exclude.includes(a.id)) - Number(exclude.includes(b.id)) ||
      Number(Boolean(b.evolution)) - Number(Boolean(a.evolution))
  )
  const selected = pool.slice(0, 3)
  // Keep investing in a build possible instead of forcing eight random pickups.
  const existing = pool.find(u => run.upgrades[u.id] && !exclude.includes(u.id))
  if (
    run.mode === 'endless' &&
    existing &&
    !selected.some(u => run.upgrades[u.id])
  ) {
    let replace = selected.length - 1
    while (replace >= 0 && selected[replace].evolution) replace--
    if (replace >= 0) selected[replace] = existing
  }
  run.choices = selected.map(u => ({
    ...u,
    rank: (run.upgrades[u.id] || 0) + 1
  }))
  run.phase = 'upgrade'
}

export function rerollUpgrades(run) {
  if (run.phase !== 'upgrade' || run.rerolls <= 0) return false
  const ids = run.choices.map(u => u.id)
  if (!UPGRADES.some(u => !ids.includes(u.id) && upgradeAvailable(run, u)))
    return false
  run.rerolls--
  offerUpgrades(run, ids)
  return true
}

export function chooseUpgrade(run, id) {
  if (run.phase !== 'upgrade' || !run.choices.some(u => u.id === id))
    return false
  applyUpgrade(run, id)
  run.choices = []
  run.pendingUpgrades = Math.max(0, run.pendingUpgrades - 1)
  resume(run)
  return true
}

/** Decisions queue up: every earned level first, then the boss's remedy. */
function resume(run) {
  if (run.pendingUpgrades) offerUpgrades(run)
  else if (!run.pendingBargains || !offerRemedies(run, random))
    run.phase = 'playing'
}

export function chooseRemedy(run, id = null) {
  if (!takeRemedy(run, id)) return false
  resume(run)
  return true
}

const ROLL_TIME = 0.26
const ROLL_SPEED = 560
export const BURST_REACH = 235

/** A roll is short, untouchable, and hurts whatever it goes through. */
export function roll(run, input = {}) {
  const p = run.player
  if (run.phase !== 'playing' || p.rollClock > 0 || p.rolling > 0) return false
  const length = Math.hypot(input.x || 0, input.y || 0)
  p.rollX = length ? input.x / length : p.facing
  p.rollY = length ? input.y / length : 0
  p.rolling = ROLL_TIME
  p.rollClock = p.rollEvery * (1 - 0.15 * (run.upgrades.roll || 0))
  p.grazed = false
  p.rollHits = []
  if (run.upgrades.wheel) scatter(run, 8, 1.2)
  cue(run, 'roll')
  return true
}

function scatter(run, count, power) {
  const p = run.player
  for (let i = 0; i < count && run.shots.length < LIMITS.shots; i++) {
    const angle = (i * Math.PI * 2) / count
    run.shots.push({
      x: p.x,
      y: p.y,
      vx: Math.cos(angle) * p.shotSpeed,
      vy: Math.sin(angle) * p.shotSpeed,
      life: 0.9,
      hits: [],
      damage: p.damage * power,
      pierce: p.pierce + 1
    })
  }
}

/** 炸毛：清掉近身弹幕，把围上来的都推出去。 */
export function release(run) {
  const p = run.player
  if (run.phase !== 'playing' || run.energy < 100) return false
  run.energy = 0
  run.shake = Math.max(run.shake, 0.35)
  p.invincible = Math.max(p.invincible, 0.8)
  const reach = BURST_REACH + (run.upgrades.fury || 0) * 20
  run.hazards = run.hazards.filter(h => distance(h, p) > reach + 40)
  run.rings = []
  // Everything it shook loose comes home as well.
  for (const gem of run.gems) gem.attracted = true
  const power = 6 * (1 + (run.upgrades.fury || 0) * 0.35)
  for (const e of [...run.enemies]) {
    const d = distance(e, p) || 1
    if (e.hp <= 0 || d > reach + e.radius) continue
    if (e.kind !== 'boss') e.frozen = 0.5
    hit(run, e, p.damage * power * (e.kind === 'boss' ? 1.6 : 1), {
      big: true,
      push: { x: ((e.x - p.x) / d) * 620, y: ((e.y - p.y) / d) * 620 }
    })
  }
  effect(run, { kind: 'burst', x: p.x, y: p.y, radius: reach, life: 0.5 })
  cue(run, 'burst')
  return true
}

function resolveLevels(run) {
  while (run.xp >= run.nextXp) {
    run.xp -= run.nextXp
    run.level++
    run.pendingUpgrades++
    const growth = run.level - 1
    run.nextXp =
      run.mode === 'intro'
        ? run.nextXp + 4
        : 5 + growth * 3 + Math.floor(Math.max(0, growth - 4) ** 2 * 1.1)
  }
  if (run.pendingUpgrades) cue(run, 'level')
  if (run.pendingUpgrades || run.pendingBargains) resume(run)
}

export function orbitPositions(run) {
  return Array.from({ length: run.player.orbit }, (_, i) => {
    const angle = run.time * 2.8 + (i * Math.PI * 2) / run.player.orbit
    return {
      x:
        run.player.x +
        Math.cos(angle) * (57 + (run.upgrades.resonance || 0) * 8),
      y:
        run.player.y +
        Math.sin(angle) * (57 + (run.upgrades.resonance || 0) * 8)
    }
  })
}

function castAbilities(run, dt) {
  const p = run.player,
    u = run.upgrades
  run.stormClock -= dt
  if (u.storm && run.stormClock <= 0) {
    let from = p
    const struck = new Set()
    for (let i = 0; i < u.storm + 1 + (u.tempest ? 3 : 0); i++) {
      let target,
        best = i ? 190 : 460
      for (const e of run.enemies) {
        const d = distance(e, from)
        if (e.hp > 0 && !struck.has(e.id) && d < best) {
          target = e
          best = d
        }
      }
      if (!target) break
      hit(run, target, p.damage * (1.5 + u.storm * 0.25))
      struck.add(target.id)
      effect(run, {
        kind: 'lightning',
        x: from.x,
        y: from.y,
        tx: target.x,
        ty: target.y,
        life: 0.22
      })
      from = target
    }
    if (struck.size) run.stormClock = u.tempest ? 1.5 : 3
  }
  run.novaClock -= dt
  const radius = 95 + (u.nova || 0) * 25
  if (
    u.nova &&
    run.novaClock <= 0 &&
    run.enemies.some(e => e.hp > 0 && distance(e, p) < radius)
  ) {
    for (const e of run.enemies) {
      const d = distance(e, p)
      if (e.hp <= 0 || d > radius + e.radius) continue
      hit(run, e, p.damage * (1.5 + u.nova * 0.35) * (u.blizzard ? 2 : 1))
      if (u.blizzard && e.kind !== 'boss') e.frozen = 1.2
      if (d && e.kind !== 'boss') {
        e.x += ((e.x - p.x) / d) * 32
        e.y += ((e.y - p.y) / d) * 32
      }
    }
    effect(run, {
      kind: u.blizzard ? 'ice' : 'nova',
      x: p.x,
      y: p.y,
      radius,
      life: 0.45
    })
    run.novaClock = 6 - u.nova * 0.6
  }
}

// At most one packet waits at a time, near enough to reach but never underfoot.
function updatePackets(run, dt, width, height) {
  const p = run.player
  if (run.packetNote && (run.packetNote.life -= dt) <= 0) run.packetNote = null
  if (run.time >= run.nextPacket && !run.mods.noPackets) {
    const angle = random(run, 'packet') * Math.PI * 2
    const reach = Math.max(120, Math.min(width, height) * 0.42)
    // A hurt hedgehog gets medicine; otherwise any packet may turn up.
    const kind =
      p.hp <= p.maxHp / 3
        ? 'heal'
        : PACKET_KINDS[Math.floor(random(run, 'packet') * PACKET_KINDS.length)]
    run.packets = [
      {
        x: p.x + Math.cos(angle) * reach,
        y: p.y + Math.sin(angle) * reach,
        kind,
        life: PACKET_LIFE
      }
    ]
    run.nextPacket = run.time + (run.mode === 'intro' ? 18 : 32)
  }
  run.packets = run.packets.filter(packet => {
    packet.life -= dt
    if (packet.life <= 0) return false
    if (distance(packet, p) >= 24) return true
    if (packet.kind === 'heal') p.hp = Math.min(p.maxHp, p.hp + 2)
    if (packet.kind === 'magnet')
      for (const gem of run.gems) gem.attracted = true
    if (packet.kind === 'calm')
      for (const enemy of run.enemies)
        if (enemy.kind !== 'boss') enemy.frozen = 2.5
    run.packetNote = { kind: packet.kind, life: 2 }
    burst(run, packet.x, packet.y, '#ffffff')
    cue(run, 'packet')
    return false
  })
}

export function stepRun(run, input, elapsed, width = 900, height = 400) {
  if (!Number.isFinite(elapsed) || elapsed <= 0) return
  // A few frozen frames give the heaviest blows their weight.
  if (run.hitstop > 0 && run.phase === 'playing') {
    run.hitstop = Math.max(0, run.hitstop - elapsed)
    return
  }
  // Catch up short frame stalls in bounded slices without skipping collisions.
  let remaining = Math.min(elapsed, 0.1)
  while (remaining > 1e-9 && run.phase === 'playing') {
    const dt = Math.min(remaining, 1 / 60)
    stepFrame(run, input, dt, width, height)
    remaining -= dt
  }
}

function stepFrame(run, input, elapsed, width, height) {
  if (run.phase !== 'playing') return
  const dt = Math.max(0, Math.min(elapsed, 1 / 30))
  const p = run.player
  run.time += dt
  run.wave = 1 + Math.floor(run.time / 30)
  if (
    run.mode === 'endless' &&
    DEEP_NIGHT.some(t => run.time >= t && run.time - dt < t)
  ) {
    toast(run, '夜更深了', '从现在起，每次受伤多掉 1 点生命', 'danger')
    cue(run, 'event')
  }
  if (run.mode === 'intro' && run.time >= RUN_SECONDS) {
    run.time = RUN_SECONDS
    run.phase = 'won'
    cue(run, 'won')
    return
  }
  const ix = input.x || 0,
    iy = input.y || 0
  // A stick may lean halfway; keys always arrive at full tilt.
  const length = Math.max(1, Math.hypot(ix, iy))
  p.rollClock = Math.max(0, p.rollClock - dt)
  if (p.rolling > 0) {
    p.rolling = Math.max(0, p.rolling - dt)
    p.x += p.rollX * ROLL_SPEED * dt
    p.y += p.rollY * ROLL_SPEED * dt
    // Coming out of a roll leaves one breath to get clear.
    if (!p.rolling) p.invincible = Math.max(p.invincible, 0.12)
  } else {
    p.x += (ix / length) * p.speed * dt
    p.y += (iy / length) * p.speed * dt
  }
  p.moving = Boolean(ix || iy)
  if (ix) p.facing = ix > 0 ? 1 : -1
  p.invincible = Math.max(0, p.invincible - dt)

  for (const key of [
    'pickupFlash',
    'slowmo',
    'shake',
    'hurtFlash',
    'leechClock'
  ])
    run[key] = Math.max(0, run[key] - dt)
  if (run.combo && (run.comboClock -= dt) <= 0) run.combo = 0
  if (run.toast && (run.toast.life -= dt) <= 0) run.toast = null
  run.floats = run.floats.filter(item => (item.life -= dt) > 0)
  // Time thickens for everyone else after a perfect dodge.
  const foeDt = run.slowmo > 0 ? dt * 0.35 : dt
  run.effects = run.effects.filter(effect => (effect.life -= dt) > 0)
  if (run.upgrades.guard && !p.shield) {
    p.shieldClock += dt
    if (p.shieldClock >= 16 - run.upgrades.guard * 2) {
      p.shield = true
      p.shieldClock = 0
    }
  }
  if (run.upgrades.regen) {
    p.regenClock += dt
    if (p.regenClock >= 14 - run.upgrades.regen * 2) {
      p.hp = Math.min(p.maxHp, p.hp + 1)
      p.regenClock = 0
    }
  }
  direct(run, dt, width, height)
  run.shotClock -= dt
  if (run.shotClock <= 0 && run.enemies.length) {
    const targets = run.enemies
      .filter(e => e.hp > 0)
      .sort((a, b) => distance(a, p) - distance(b, p))
    if (targets.length) {
      for (
        let i = 0;
        i < p.quills + (run.upgrades.thornstorm ? 3 : 0) &&
        run.shots.length < LIMITS.shots;
        i++
      ) {
        const target = targets[i % targets.length]
        const angle =
          Math.atan2(target.y - p.y, target.x - p.x) +
          (i >= targets.length ? (i % 2 ? 0.12 : -0.12) : 0)
        run.shots.push({
          x: p.x,
          y: p.y,
          vx: Math.cos(angle) * p.shotSpeed,
          vy: Math.sin(angle) * p.shotSpeed,
          life: 1.8,
          hits: [],
          damage:
            p.damage *
            (run.upgrades.thornstorm ? 1.5 : 1) *
            (p.crit > 0 && random(run) < p.crit ? 2 : 1),
          pierce: p.pierce
        })
      }
      run.shotClock = p.rate
      cue(run, 'fire')
    }
  }
  updatePackets(run, dt, width, height)
  castAbilities(run, dt)
  const orbits = orbitPositions(run)
  for (const e of run.enemies) {
    if (e.hp <= 0) continue
    const d = distance(e, p) || 1
    moveEnemy(run, e, foeDt)
    if (e.hp <= 0) continue

    e.flash = Math.max(0, e.flash - dt)
    e.orbitHit = Math.max(0, e.orbitHit - dt)
    if (!e.orbitHit && orbits.some(o => distance(o, e) < e.radius + 9)) {
      hit(run, e, p.damage * (1 + (run.upgrades.resonance || 0) * 0.4))
      e.orbitHit = 0.45
    }
    if (
      p.rolling > 0 &&
      !p.rollHits.includes(e.id) &&
      distance(e, p) < e.radius + 20
    ) {
      p.rollHits.push(e.id)
      hit(
        run,
        e,
        p.damage * p.rollPower * (1 + 0.5 * (run.upgrades.roll || 0)),
        {
          push: { x: ((e.x - p.x) / d) * 420, y: ((e.y - p.y) / d) * 420 }
        }
      )
    }
    if (
      e.hp > 0 &&
      distance(e, p) < e.radius + 9 &&
      !p.invincible &&
      !p.rolling
    ) {
      hurtPlayer(run)
      e.x -= ((p.x - e.x) / d) * 35
      e.y -= ((p.y - e.y) / d) * 35
      burst(run, p.x, p.y, '#e6b785')
      if (!p.hp) {
        run.phase = 'lost'
        return
      }
    }
    // Keep pursuit local during long runs, retaining the boss.
    if (e.kind !== 'boss' && distance(e, p) > Math.max(width, height) * 1.4)
      e.escaped = true
  }
  for (const shot of run.shots) {
    if (shot.life <= 0) continue
    const from = { x: shot.x, y: shot.y }
    const travel = Math.min(dt, shot.life)
    shot.x += shot.vx * travel
    shot.y += shot.vy * travel
    shot.life -= dt
    const collisions = []
    for (const e of run.enemies) {
      if (e.hp <= 0 || shot.hits.includes(e.id)) continue
      const time = segmentHitTime(from, shot, e, e.radius + p.shotSize)
      if (time !== Infinity) collisions.push({ enemy: e, time })
    }
    collisions.sort((a, b) => a.time - b.time || a.enemy.id - b.enemy.id)
    for (const { enemy: e } of collisions) {
      if (shot.hits.length > shot.pierce) break
      hit(run, e, shot.damage, {
        push: { x: shot.vx * 0.22, y: shot.vy * 0.22 }
      })
      if (run.upgrades.frost) e.slow = 2
      shot.hits.push(e.id)
      if (shot.hits.length > shot.pierce) shot.life = 0
    }
  }
  updateHazards(run, foeDt)
  if (run.phase === 'lost') return
  updateZones(run, foeDt, lampDone)
  if (run.phase === 'lost') return
  run.chests = run.chests.filter(chest => {
    if (distance(chest, p) < 26) openChest(run)
    else return (chest.life -= dt) > 0
    return false
  })
  run.enemies = run.enemies.filter(e => e.hp > 0 && !e.escaped)
  run.shots = run.shots.filter(s => s.life > 0)
  for (const gem of run.gems) {
    const d = distance(gem, p)
    gem.age = (gem.age || 0) + dt
    if (
      run.mode === 'endless' &&
      (gem.age >= 12 || d > Math.max(width, height) * 1.3)
    ) {
      collectExperience(run, gem.value)
      gem.collected = true
      continue
    }
    if (d < p.magnet) gem.attracted = true
    if (gem.attracted && d > 0) {
      const travel = Math.min(d, 330 * dt)
      gem.x += ((p.x - gem.x) / d) * travel
      gem.y += ((p.y - gem.y) / d) * travel
    }
    if (distance(gem, p) < 14) {
      collectExperience(run, gem.value)
      gem.collected = true
    }
  }
  run.gems = run.gems.filter(g => !g.collected)
  for (const spark of run.sparks) {
    spark.x += spark.vx * dt
    spark.y += spark.vy * dt
    spark.life -= dt
  }
  run.sparks = run.sparks.filter(s => s.life > 0)
  resolveLevels(run)
}

// Use measured frame work, not user-agent or an arbitrary device score.
export function assessPerformance(samples, quality = 'full', slowWindows = 0) {
  if (samples.length < 60) return { quality, slowWindows, stop: false, p95: 0 }
  const sorted = [...samples].sort((a, b) => a - b)
  const p95 = sorted[Math.floor((sorted.length - 1) * 0.95)]
  const slow = p95 > 24
  return {
    p95,
    quality: p95 > 10 ? 'low' : quality,
    slowWindows: slow ? slowWindows + 1 : 0,
    stop: quality === 'low' && slow && slowWindows >= 1
  }
}
