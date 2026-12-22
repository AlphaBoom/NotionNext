import {
  comboFactor,
  createRunner,
  jumpRunner,
  moveRunner,
  PLAYER_LINE,
  RUSH_BOSSES,
  startFever,
  stepRunner
} from '@/themes/medium/reward/lib/hedgehogRunner'

const quiet = () => ({
  ...createRunner('endless', 21),
  phase: 'playing',
  nextGate: Infinity,
  nextEnemy: Infinity,
  nextBoss: Infinity,
  nextShot: Infinity
})
const at = PLAYER_LINE - 0.001
const block = (type, lane = 1) => ({
  id: 5,
  kind: 'block',
  type,
  lane,
  y: at,
  speed: 0.3,
  hp: 10,
  maxHp: 10,
  hit: 0
})

test('three lanes from the middle, one step at a time to each edge', () => {
  const run = quiet()
  expect(run.lane).toBe(1)
  moveRunner(run, 5)
  expect(run.lane).toBe(2)
  moveRunner(run, -3)
  expect(run.lane).toBe(0)
})

test('thorns can be jumped, walls cannot, and a late sidestep is rewarded', () => {
  const jumped = quiet()
  jumped.items = [block('thorn')]
  expect(jumpRunner(jumped)).toBe(true)
  expect(jumpRunner(jumped)).toBe(false)
  stepRunner(jumped, 0.02)
  expect(jumped.hp).toBe(3)

  const walled = quiet()
  walled.items = [block('wall')]
  jumpRunner(walled)
  stepRunner(walled, 0.02)
  expect(walled.hp).toBe(2)

  const stepped = quiet()
  stepped.items = [block('wall')]
  moveRunner(stepped, 2)
  stepRunner(stepped, 0.02)
  expect(stepped.hp).toBe(3)
  expect(stepped.dodges).toBe(1)
  expect(stepped.fuel).toBeGreaterThan(0)
})

test('landing on a small enemy hits it hard and gives another jump', () => {
  const run = quiet()
  run.power = 2
  run.items = [
    { ...block(), kind: 'enemy', type: 'normal', attackClock: 1, holdClock: 1 }
  ]
  jumpRunner(run)
  stepRunner(run, 0.02)
  expect(run.kills).toBe(1)
  expect(run.stomps).toBe(1)
  expect(run.air).toBeGreaterThan(0.5)
})

test('a sprint needs full fuel, then smashes blocks without a scratch', () => {
  const run = quiet()
  expect(startFever(run)).toBe(false)
  run.fuel = 100
  expect(startFever(run)).toBe(true)
  run.items = [block('wall')]
  stepRunner(run, 0.02)
  expect(run.hp).toBe(3)
  expect(run.items).toHaveLength(0)
  expect(run.fuel).toBe(0)
})

test('firing through a number gate raises it, debts included, up to a limit', () => {
  const run = quiet()
  run.nextShot = 0
  const gate = {
    id: 9,
    row: 1,
    kind: 'gate',
    operation: 'add',
    value: -5,
    grow: 1,
    charge: 0,
    lane: 1,
    y: 0.1,
    speed: 0
  }
  run.items = [gate]
  for (let i = 0; i < 60 * 3; i++) stepRunner(run, 1 / 60)
  expect(gate.value).toBeGreaterThan(0)
  for (let i = 0; i < 60 * 8; i++) stepRunner(run, 1 / 60)
  expect(gate.charge).toBe(16)
})

test('a blood gate trades a heart, and never takes the last one', () => {
  for (const [hp, left, power] of [
    [3, 2, 30],
    [1, 1, 15]
  ]) {
    const run = quiet()
    run.hp = hp
    run.power = 10
    run.items = [
      {
        ...block(),
        kind: 'gate',
        row: 1,
        operation: 'blood',
        value: 3
      }
    ]
    stepRunner(run, 0.02)
    expect([run.hp, run.power]).toEqual([left, power])
  }
})

test('combos raise the score factor and end with a hit', () => {
  const run = quiet()
  run.combo = 20
  run.comboClock = 5
  expect(comboFactor(run)).toBe(2)
  run.items = [block('wall')]
  stepRunner(run, 0.02)
  expect(run.combo).toBe(0)
})

test.each(RUSH_BOSSES.map((boss, i) => [boss.type, i]))(
  '%s attacks in its own way and always leaves an answer',
  (type, round) => {
    const run = quiet()
    run.nextBoss = 0
    run.bossRound = round
    stepRunner(run, 0.01)
    const boss = run.items.find(e => e.type === 'boss')
    expect(boss.boss).toBe(type)
    boss.y = 0.2
    boss.attackClock = 0
    stepRunner(run, 0.02)
    const threats = run.warnings.length + run.waves.length + run.bolts.length
    expect(threats).toBeGreaterThan(0)
    // Bolts fired together never fill every lane.
    expect(new Set(run.bolts.map(b => b.lane)).size).toBeLessThan(run.lanes)
  }
)

test('the road moves on after a boss and offers a route', () => {
  const run = quiet()
  run.items = [
    { ...block(), kind: 'enemy', type: 'boss', y: 0.7, hp: 1, maxHp: 9 }
  ]
  run.shots = [{ id: 1, lane: 1, y: 0.74, power: 5 }]
  stepRunner(run, 0.05)
  expect([run.bosses, run.stage]).toEqual([1, 1])
  while (run.phase === 'playing' && !run.items.length) stepRunner(run, 0.05)
  run.phase = 'playing'
  run.pendingUpgrades = 0
  for (let i = 0; i < 40 && !run.items.length; i++) stepRunner(run, 0.05)
  expect(run.items.map(i => i.operation)).toEqual(['route', 'route', 'route'])
})
