import {
  collectExperience,
  cue,
  dropChest,
  float,
  gainEnergy,
  random,
  spawn,
  spawnAt,
  toast,
  addZone
} from './nightCore'
import { rain } from './nightFoes'
import { UPGRADES, applyUpgrade } from './survivorsUpgrades'

// The night breathes: a quiet opening, one happening, an elite, a push, a boss.
// Happenings rotate rather than roll, so no run is all of one kind.
export const EVENTS = {
  swarm: { name: '蛾潮', detail: '它们从一边来，侧着躲', tone: 'danger' },
  lamp: { name: '药灯亮了', detail: '站进光圈 4 秒，换一只药箱', tone: 'gain' },
  ring: { name: '围夜', detail: '翻滚冲开一个口子', tone: 'danger' },
  rain: { name: '药雨', detail: '红圈落地前离开，也能引怪进去', tone: 'danger' }
}
const ORDER = ['swarm', 'lamp', 'ring', 'rain']

function startEvent(run, kind, width, height) {
  const p = run.player
  toast(run, EVENTS[kind].name, EVENTS[kind].detail, EVENTS[kind].tone)
  cue(run, 'event')
  if (kind === 'swarm') {
    const angle = random(run, 'event') * Math.PI * 2
    const count = Math.min(20, 9 + run.wave)
    const far = Math.max(width, height) * 0.62
    for (let i = 0; i < count; i++) {
      const across = (i - (count - 1) / 2) * 34
      const depth = far + (i % 3) * 38
      const x = Math.cos(angle) * depth - Math.sin(angle) * across
      const y = Math.sin(angle) * depth + Math.cos(angle) * across
      spawnAt(run, p.x + x, p.y + y, 'moth')
    }
  }
  if (kind === 'ring') {
    const count = Math.min(22, 13 + Math.floor(run.wave / 2))
    const reach = Math.max(210, Math.min(width, height) * 0.5)
    for (let i = 0; i < count; i++) {
      const angle = (i * Math.PI * 2) / count
      spawnAt(
        run,
        p.x + Math.cos(angle) * reach,
        p.y + Math.sin(angle) * reach,
        'blob'
      )
    }
  }
  if (kind === 'lamp') {
    const angle = random(run, 'event') * Math.PI * 2
    addZone(run, {
      kind: 'lamp',
      x: p.x + Math.cos(angle) * 190,
      y: p.y + Math.sin(angle) * 190,
      r: 62,
      held: 0,
      need: 4,
      life: 18
    })
  }
  if (kind === 'rain') run.rainLeft = 6 + Math.min(6, Math.floor(run.wave / 2))
}

export function lampDone(run, zone) {
  toast(run, '灯灭了', '药箱是你的', 'gain')
  dropChest(run, zone.x, zone.y - 4)
  gainEnergy(run, 25)
  cue(run, 'elite')
}

/** Open a chest: a free rank for something you already chose, or an evolution. */
export function openChest(run) {
  const names = []
  for (let i = 0; i < run.mods.chest; i++) {
    const ready = UPGRADES.filter(
      u =>
        Number.isFinite(u.max) &&
        (run.upgrades[u.id] || 0) < u.max &&
        (u.evolution
          ? Object.entries(u.requires).every(
              ([id, rank]) => (run.upgrades[id] || 0) >= rank
            )
          : run.upgrades[u.id])
    )
    const evolved = ready.filter(u => u.evolution)
    const pool = evolved.length ? evolved : ready
    if (!pool.length) {
      collectExperience(run, 8 + run.wave)
      names.push('一大把微光')
      continue
    }
    const pick = pool[Math.floor(random(run, 'event') * pool.length)]
    applyUpgrade(run, pick.id)
    names.push(pick.evolution ? pick.name : `${pick.name} +1`)
  }
  run.player.hp = Math.min(run.player.maxHp, run.player.hp + 1)
  toast(run, '药箱', names.join('，'), 'gain')
  float(run, run.player.x, run.player.y - 40, '+1 ♥', 'gain')
  cue(run, 'chest')
}

export function direct(run, dt, width, height) {
  const intro = run.mode === 'intro'
  if (intro && run.time > 2 && !run.taughtRoll) {
    run.taughtRoll = true
    toast(run, '被围住就翻滚', '翻滚的一瞬间不会受伤')
  }
  run.calm = Math.max(0, run.calm - dt)
  run.spawnClock -= dt
  if (run.spawnClock <= 0) {
    // Within each minute the crowd swells towards the boss, then lets go.
    const beat = (run.time % 60) / 60
    const boss = run.enemies.some(e => e.kind === 'boss' && e.hp > 0)
    const count = intro
      ? 1 + Math.floor(run.time / 26)
      : Math.min(10, 2 + Math.floor(run.wave / 2))
    const crowd = run.enemies.length < (intro ? 34 : LATE_CROWD)
    if (crowd) for (let i = 0; i < count; i++) spawn(run, width, height)
    const pace = intro
      ? Math.max(0.3, 0.75 - run.time * 0.005) * (boss ? 1.7 : 1)
      : Math.max(0.24, 0.72 - run.wave * 0.03) *
        (boss ? 2.1 : 1.2 - beat * 0.4) *
        (run.calm > 0 ? 3 : 1) *
        // The first minute and a half leaves room to learn the feet.
        (1 + 0.4 * Math.max(0, 1 - run.time / 90))
    run.spawnClock = pace / run.mods.foeCount
  }
  if (run.time >= run.nextBoss) {
    run.nextBoss = intro ? Infinity : run.nextBoss + 60
    run.bossSpawned = true
    spawn(run, width, height, true)
  }
  if (intro) return
  if (run.time >= run.nextElite) {
    spawn(run, width, height, false, true)
    run.nextElite += 60
  }
  if (run.time >= run.nextEvent) {
    // After a long stall, skip what was missed instead of piling it up.
    const late = run.time - run.nextEvent > 3
    if (!late)
      startEvent(run, ORDER[run.eventCount++ % ORDER.length], width, height)
    while (run.nextEvent <= run.time) run.nextEvent += run.wave < 5 ? 60 : 30
  }
  if (run.rainLeft > 0) {
    run.rainClock -= dt
    if (run.rainClock <= 0) {
      rain(run, 3, 190)
      run.rainLeft--
      run.rainClock = 1.05
    }
  }
}
const LATE_CROWD = 88
