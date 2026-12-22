import {
  chooseRemedy,
  createRun,
  release,
  roll,
  stepRun
} from '@/themes/medium/reward/lib/survivors'
import { BOSSES, spawnAt } from '@/themes/medium/reward/lib/nightCore'
import { openChest } from '@/themes/medium/reward/lib/nightDirector'
import {
  chooseKit,
  KITS,
  offerRemedies,
  REMEDIES
} from '@/themes/medium/reward/lib/nightRemedies'

const idle = { x: 0, y: 0 }
const playing = (seed = 5) => {
  const run = createRun(seed, 'endless')
  run.phase = 'playing'
  run.spawnClock = run.nextBoss = run.nextElite = run.nextEvent = 1e9
  run.shotClock = 1e9
  return run
}
const advance = (run, seconds, input = idle) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) stepRun(run, input, 1 / 60)
}

test('a roll moves far, cannot be hurt, and needs its cooldown', () => {
  const run = playing()
  run.hazards = [{ x: 60, y: 0, vx: 0, vy: 0, life: 5 }]
  expect(roll(run, { x: 1, y: 0 })).toBe(true)
  expect(roll(run, { x: 1, y: 0 })).toBe(false)
  advance(run, 0.3)
  expect(run.player.x).toBeGreaterThan(120)
  expect(run.player.hp).toBe(6)
  expect(run.grazes).toBe(1)
  expect(run.slowmo).toBeGreaterThan(0)
  advance(run, 2.3)
  expect(roll(run, { x: 0, y: -1 })).toBe(true)
})

test('the burst waits for a full charge, clears bullets and pushes the crowd', () => {
  const run = playing()
  run.enemies = []
  const foe = spawnAt(run, 80, 0, 'tank')
  foe.hp = foe.maxHp = 500
  run.hazards = [{ x: 50, y: 0, vx: 0, vy: 0, life: 5 }]
  expect(release(run)).toBe(false)
  run.energy = 100
  expect(release(run)).toBe(true)
  expect(run.energy).toBe(0)
  expect(run.hazards).toHaveLength(0)
  expect(foe.hp).toBeLessThan(500)
  expect(foe.kx).toBeGreaterThan(0)
})

test.each(KITS.map(k => k.id))(
  'kit %s can be taken once, before leaving',
  id => {
    const run = createRun(3, 'endless')
    expect(chooseKit(run, id)).toBe(true)
    expect(chooseKit(run, id)).toBe(false)
    expect(run.player.hp).toBeGreaterThan(0)
    expect(run.player.hp).toBeLessThanOrEqual(run.player.maxHp)
    expect(chooseKit(createRun(3), id)).toBe(false)
  }
)

test('bosses take turns, and a fallen one offers remedies that can be refused', () => {
  const run = playing()
  const types = BOSSES.map(
    () => spawnAt(run, 300, 0, 'boss', { boss: true }).boss
  )
  expect(types).toEqual(BOSSES.map(b => b.type))
  run.enemies = [run.enemies[0]]
  run.enemies[0].hp = 1
  run.enemies[0].x = 40
  run.shotClock = 0
  run.nextXp = 1e6
  advance(run, 0.6)
  expect(run.bosses).toBe(1)
  expect(run.phase).toBe('bargain')
  expect(run.bargain).toHaveLength(2)
  const before = JSON.stringify(run.mods)
  expect(chooseRemedy(run, 'made-up')).toBe(false)
  expect(chooseRemedy(run, null)).toBe(true)
  expect(run.phase).toBe('playing')
  expect(JSON.stringify(run.mods)).toBe(before)
})

test('every remedy leaves a living player and is never offered twice', () => {
  for (const remedy of REMEDIES) {
    const run = playing()
    remedy.apply(run)
    expect(run.player.hp).toBeGreaterThan(0)
    expect(run.player.hp).toBeLessThanOrEqual(run.player.maxHp)
    run.remedies.push(remedy.id)
    run.pendingBargains = 1
    offerRemedies(run, () => 0)
    expect(run.bargain.some(r => r.id === remedy.id)).toBe(false)
  }
})

test('a chest strengthens what was chosen, and evolves a finished pair', () => {
  const run = playing()
  run.upgrades = { quills: 3, haste: 3 }
  openChest(run)
  expect(run.upgrades.thornstorm).toBe(1)
  openChest(run)
  expect(run.upgrades.quills + run.upgrades.haste).toBe(7)
})

test('boss rings can be crossed at the gap or rolled through, never ignored', () => {
  const ring = gap => ({ x: 0, y: 0, r: 80, gap, speed: 200 })
  const at = (gap, rolling) => {
    const run = playing()
    run.player.x = 100
    run.rings = [ring(gap)]
    if (rolling) roll(run, { x: 0, y: 1 })
    advance(run, 0.25)
    return run.player.hp
  }
  expect(at(Math.PI, false)).toBe(5)
  expect(at(0, false)).toBe(6)
  expect(at(Math.PI, true)).toBe(6)
})
