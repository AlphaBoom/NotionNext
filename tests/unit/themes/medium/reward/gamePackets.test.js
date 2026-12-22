import {
  createRun as createNight,
  PACKETS,
  stepRun as stepNight
} from '@/themes/medium/reward/lib/survivors'
import {
  createRunner as createRush,
  stepRunner as stepRush
} from '@/themes/medium/reward/lib/hedgehogRunner'
import {
  readRecords,
  readTrophies,
  RECORDS_KEY,
  saveRecord,
  saveTrophies,
  TROPHIES_KEY
} from '@/themes/medium/reward/lib/gameRecords'

beforeEach(() => window.localStorage.clear())

const nightWith = kind => {
  const run = createNight(7, 'endless')
  run.phase = 'playing'
  run.packets = [{ x: run.player.x, y: run.player.y, kind, life: 14 }]
  return run
}

it('gives each night packet its own effect and clears it once collected', () => {
  const heal = nightWith('heal')
  heal.player.hp = 1
  stepNight(heal, {}, 1 / 60, 800, 600)
  expect(heal.player.hp).toBe(3)

  const magnet = nightWith('magnet')
  magnet.gems = [{ x: 400, y: 400, value: 1 }]
  stepNight(magnet, {}, 1 / 60, 800, 600)
  expect(magnet.gems[0].attracted).toBe(true)

  for (const run of [heal, magnet]) {
    expect(run.packets).toHaveLength(0)
    expect(PACKETS[run.packetNote.kind]).toBeDefined()
  }
})

it('leaves an unreached night packet only for a while', () => {
  const run = nightWith('heal')
  run.packets[0].x += 300
  run.packets[0].life = 0.01
  stepNight(run, {}, 1 / 60, 800, 600)
  expect(run.packets).toHaveLength(0)
  expect(run.packetNote).toBeNull()
})

it('heals a hurt runner, then shields, and ignores the other lane', () => {
  const collect = change => {
    const run = createRush(7, 'intro')
    run.phase = 'playing'
    Object.assign(run, change)
    run.packets = [{ id: 'p', lane: run.lane, y: 0.8 }]
    const line = run.packets[0]
    for (let i = 0; i < 120 && run.packets.includes(line); i++)
      stepRush(run, 1 / 60)
    return run
  }
  const hurt = collect({ hp: 1 })
  expect(hurt.hp).toBe(2)
  expect(collect({}).shield).toBe(true)

  const missed = createRush(7, 'intro')
  missed.phase = 'playing'
  missed.packets = [{ id: 'p', lane: 1 - missed.lane, y: 0.8 }]
  for (let i = 0; i < 60; i++) stepRush(missed, 1 / 60)
  expect(missed.shield).toBeFalsy()
})

it('keeps the better result and survives unreadable storage', () => {
  expect(saveRecord('night', { seconds: 90.7, kills: 40 })).toBe(true)
  expect(saveRecord('night', { seconds: 30, kills: 55 })).toBe(false)
  expect(readRecords().night).toEqual({ seconds: 90, kills: 55 })
  window.localStorage.setItem(RECORDS_KEY, '{broken')
  expect(readRecords().rush).toEqual({ score: 0, seconds: 0 })
})

it('remembers every boss that has fallen and shrugs off a broken list', () => {
  expect(readTrophies()).toEqual([])
  saveTrophies(['watcher'])
  saveTrophies(['watcher', 'hammer'])
  expect(readTrophies()).toEqual(['watcher', 'hammer'])
  window.localStorage.setItem(TROPHIES_KEY, '{broken')
  expect(readTrophies()).toEqual([])
})
