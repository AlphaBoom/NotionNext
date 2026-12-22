import {
  addRing,
  addZone,
  cue,
  distance,
  effect,
  gainEnergy,
  hit,
  hurtPlayer,
  random,
  shoot,
  spawnAt,
  float
} from './nightCore'

const angleTo = (from, to) => Math.atan2(to.y - from.y, to.x - from.x)
const chill = (run, e) =>
  e.slow > 0 ? 1 - (run.upgrades.frost || 0) * 0.12 : 1

function walk(e, angle, speed, dt) {
  e.x += Math.cos(angle) * speed * dt
  e.y += Math.sin(angle) * speed * dt
}

function radial(run, e, count, speed, offset = 0) {
  const aim = angleTo(e, run.player) + offset
  for (let i = 0; i < count; i++)
    shoot(run, e.x, e.y, aim + (i * Math.PI * 2) / count, speed)
}
function fan(run, e, count, speed, spread = 0.2) {
  const aim = angleTo(e, run.player)
  for (let i = 0; i < count; i++)
    shoot(run, e.x, e.y, aim + (i - (count - 1) / 2) * spread, speed)
}

// What each boss does once its warning has run out. A second phase starts at
// half health: the same ideas, answered with one more decision.
const BOSS_MOVES = {
  watcher(run, e, angry, speed) {
    if (angry && e.pattern % 2) {
      e.dash = 0.6
      return 2.6
    }
    radial(run, e, Math.min(14, 7 + Math.floor(run.wave / 3)), speed)
    if (angry) e.echo = { clock: 0.45, count: 9, offset: 0.35 }
    return angry ? 2.6 : 3.4
  },
  queen(run, e, angry, speed) {
    if (e.pattern % 3 === 2 || (angry && e.pattern % 3 === 1)) {
      e.dash = 0.75
      return 2.4
    }
    fan(run, e, angry ? 7 : 5, speed * 1.15, 0.2)
    if (e.pattern % 3 === 0)
      for (let i = 0; i < (angry ? 4 : 3); i++) {
        const angle = (i * Math.PI * 2) / 3 + e.pattern
        spawnAt(
          run,
          e.x + Math.cos(angle) * 40,
          e.y + Math.sin(angle) * 40,
          'moth'
        )
      }
    return angry ? 2.2 : 2.9
  },
  bell(run, e, angry, speed) {
    const gap = angleTo(e, run.player) + (random(run) - 0.5) * 2.4
    addRing(run, { x: e.x, y: e.y, gap, speed: Math.min(230, speed * 1.5) })
    if (angry) e.echo = { clock: 0.7, ring: gap + 1.5 }
    if (e.pattern % 2) rain(run, 3)
    return angry ? 3 : 3.6
  },
  shadow(run, e, angry, speed) {
    fan(run, e, angry ? 5 : 3, speed * 1.5, 0.14)
    if (e.pattern % 2) {
      // It learned this from you: a quick sidestep that ignores quills.
      const angle = angleTo(e, run.player) + (e.pattern % 4 < 2 ? 1.5 : -1.5)
      e.dx = Math.cos(angle)
      e.dy = Math.sin(angle)
      e.dash = 0.3
      e.untouchable = 0.4
    }
    return angry ? 1.5 : 2
  }
}
const DIVES = {
  watcher: (e, angry) => angry && e.pattern % 2 === 1,
  queen: (e, angry) => e.pattern % 3 === 2 || (angry && e.pattern % 3 === 1)
}

/** Marked circles that go off after a moment and hurt anyone standing there. */
export function rain(run, count, reach = 150) {
  for (let i = 0; i < count; i++) {
    const angle = random(run, 'event') * Math.PI * 2
    const away = i ? random(run, 'event') * reach : 0
    addZone(run, {
      kind: 'blast',
      x: run.player.x + Math.cos(angle) * away,
      y: run.player.y + Math.sin(angle) * away,
      r: 50,
      delay: 1.15 + i * 0.12
    })
  }
}

function echo(run, e, dt) {
  if (!e.echo || (e.echo.clock -= dt) > 0) return
  if (e.echo.ring !== undefined)
    addRing(run, { x: e.x, y: e.y, gap: e.echo.ring, speed: 185 })
  else radial(run, e, e.echo.count, 120, e.echo.offset)
  e.echo = null
}

function moveBoss(run, e, dt) {
  const p = run.player
  const type = e.boss || 'watcher'
  const angry = e.hp < e.maxHp / 2
  if (angry && !e.angry) {
    e.angry = true
    run.shake = Math.max(run.shake, 0.3)
    float(run, e.x, e.y - 40, '动真格了', 'crit')
    cue(run, 'angry')
  }
  echo(run, e, dt)
  if (e.warning > 0) {
    e.warning = Math.max(0, e.warning - dt)
    if (e.warning === 0) {
      const speed = Math.min(165, 96 + run.wave * 3)
      e.attackClock =
        run.mode === 'intro'
          ? (radial(run, e, 7, 84), 4)
          : BOSS_MOVES[type](run, e, angry, speed)
      e.pattern++
      cue(run, 'shot')
    }
    return
  }
  if (e.dash > 0) {
    e.dash = Math.max(0, e.dash - dt)
    const speed = type === 'shadow' ? 420 : 330 + Math.min(60, run.wave * 2)
    e.x += e.dx * speed * dt
    e.y += e.dy * speed * dt
    return
  }
  e.attackClock -= dt
  if (e.attackClock <= 0 && distance(e, p) < 460) {
    const aim = angleTo(e, p)
    e.dx = Math.cos(aim)
    e.dy = Math.sin(aim)
    e.dive = Boolean(run.mode === 'endless' && DIVES[type]?.(e, angry))
    e.warning = e.warningLength = type === 'shadow' ? 0.55 : 0.9
    return
  }
  const away = distance(e, p)
  let angle = angleTo(e, p)
  let speed = e.speed * chill(run, e)
  // The moth queen circles; the shadow keeps a fencer's distance.
  if (type === 'queen') {
    angle += away < 210 ? 1.75 : 0.5
    speed *= 2.4
  } else if (type === 'shadow') {
    angle += away < 150 ? 2.6 : away < 230 ? 1.6 : 0
    speed *= 2.6
  } else if (type === 'bell') speed *= 0.6
  walk(e, angle, speed, dt)
}

export function moveEnemy(run, e, dt) {
  const p = run.player
  e.slow = Math.max(0, (e.slow || 0) - dt)
  e.frozen = Math.max(0, (e.frozen || 0) - dt)
  e.untouchable = Math.max(0, (e.untouchable || 0) - dt)
  if (e.kx || e.ky) {
    e.x += e.kx * dt
    e.y += e.ky * dt
    const drag = Math.max(0, 1 - 9 * dt)
    e.kx = Math.abs(e.kx) < 3 ? 0 : e.kx * drag
    e.ky = Math.abs(e.ky) < 3 ? 0 : e.ky * drag
  }
  if (e.frozen > 0) return
  if (e.kind === 'boss') return moveBoss(run, e, dt)
  const away = distance(e, p) || 1
  const aim = angleTo(e, p)
  const speed = e.speed * run.mods.foeSpeed * chill(run, e)
  if (e.kind === 'charger') {
    if (e.warning > 0) {
      e.warning = Math.max(0, e.warning - dt)
      if (e.warning === 0) {
        e.dash = 0.55
        e.attackClock = 3.5
      }
      return
    }
    if (e.dash > 0) {
      e.dash = Math.max(0, e.dash - dt)
      const rush = Math.min(310, 250 + run.wave * 3) * chill(run, e)
      e.x += e.dx * rush * dt
      e.y += e.dy * rush * dt
      return
    }
    e.attackClock -= dt
    if (e.attackClock <= 0 && away < 430) {
      e.dx = Math.cos(aim)
      e.dy = Math.sin(aim)
      e.warning = 0.7
      return
    }
  }
  if (e.kind === 'spitter') {
    e.attackClock -= dt
    if (e.warning > 0) {
      e.warning = Math.max(0, e.warning - dt)
      if (e.warning === 0) {
        fan(run, e, run.wave > 8 ? 3 : 2, 118, 0.34)
        e.attackClock = 3.6
        cue(run, 'shot')
      }
      return
    }
    if (e.attackClock <= 0 && away < 330) {
      e.warning = 0.6
      return
    }
    // Hangs back, so someone has to go and get it.
    if (away < 190) return walk(e, aim + Math.PI, speed * 0.8, dt)
    if (away < 240) return walk(e, aim + 1.4, speed * 0.5, dt)
  }
  if (e.kind === 'bomber') {
    if (e.warning > 0) {
      e.warning = Math.max(0, e.warning - dt)
      if (e.warning === 0) {
        addZone(run, { kind: 'blast', x: e.x, y: e.y, r: 68, delay: 0 })
        e.hp = 0
      }
      return
    }
    if (away < 62) {
      e.warning = 0.85
      return
    }
  }
  let heading = aim
  if (e.kind === 'moth')
    heading += Math.sin(run.time * 3.4 + e.id) * 0.75 * Math.min(1, away / 90)
  // Followers fan out a little instead of stacking into a single tail.
  else if (away > 70) heading += Math.sin(e.id * 2.4) * 0.32
  walk(e, heading, speed, dt)
}

function graze(run) {
  const p = run.player
  if (p.rolling <= 0 || p.grazed) return
  p.grazed = true
  p.rollClock = Math.max(0, p.rollClock - 0.9)
  run.slowmo = 0.45
  run.grazes++
  gainEnergy(run, 16)
  float(run, p.x, p.y - 34, '擦身！', 'gain')
  effect(run, { kind: 'graze', x: p.x, y: p.y, radius: 60, life: 0.35 })
  cue(run, 'graze')
}

/** Circle against the part of a straight step travelled this frame. */
export function segmentHitTime(from, to, point, radius) {
  const dx = to.x - from.x,
    dy = to.y - from.y
  const ox = from.x - point.x,
    oy = from.y - point.y
  const offset = ox * ox + oy * oy - radius * radius
  if (offset <= 0) return 0
  const length = dx * dx + dy * dy
  if (!length) return Infinity
  const projection = ox * dx + oy * dy
  const discriminant = projection * projection - length * offset
  if (projection >= 0 || discriminant < 0) return Infinity
  const time = (-projection - Math.sqrt(discriminant)) / length
  return time <= 1 ? time : Infinity
}

export function updateHazards(run, dt) {
  const p = run.player
  for (const hazard of run.hazards) {
    if (hazard.life <= 0) continue
    const from = { x: hazard.x, y: hazard.y }
    const travel = Math.min(dt, hazard.life)
    hazard.x += hazard.vx * travel
    hazard.y += hazard.vy * travel
    hazard.life -= dt
    if (segmentHitTime(from, hazard, p, 12) !== Infinity) {
      if (p.rolling > 0) {
        graze(run)
        continue
      }
      hurtPlayer(run)
      hazard.life = 0
      if (run.phase === 'lost') return
    }
  }
  run.hazards = run.hazards.filter(h => h.life > 0)
  for (const ring of run.rings) {
    const away = distance(ring, p)
    const before = ring.r
    ring.r += ring.speed * dt
    if (away < before - 8 || away > ring.r + 8 || ring.passed) continue
    const turn = Math.atan2(p.y - ring.y, p.x - ring.x) - ring.gap
    if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) < 0.5) continue
    if (p.rolling > 0) graze(run)
    else hurtPlayer(run)
    ring.passed = true
    if (run.phase === 'lost') return
  }
  run.rings = run.rings.filter(ring => ring.r < 470)
}

export function updateZones(run, dt, onLamp) {
  const p = run.player
  const pending = run.zones
  run.zones = []
  for (const zone of pending) {
    zone.age += dt
    const inside = distance(zone, p) < zone.r + (zone.kind === 'lamp' ? 0 : 7)
    if (zone.kind === 'lamp') {
      if (inside) zone.held += dt
      zone.life -= dt
      if (zone.held >= zone.need) onLamp(run, zone)
      else if (zone.life > 0) run.zones.push(zone)
      continue
    }
    if (zone.age < zone.delay) {
      run.zones.push(zone)
      continue
    }
    if (inside) {
      if (p.rolling > 0) graze(run)
      else hurtPlayer(run)
    }
    // Explosions never pick sides; luring the crowd in is a real answer.
    for (const e of [...run.enemies])
      if (e.hp > 0 && distance(e, zone) < zone.r + e.radius)
        hit(run, e, 6 + run.wave * 3)
    effect(run, {
      kind: 'blast',
      x: zone.x,
      y: zone.y,
      radius: zone.r,
      life: 0.4
    })
    cue(run, 'blast')
    if (run.phase === 'lost') return
  }
}

export { graze }
