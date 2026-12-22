import { readFileSync } from 'fs'
import { join } from 'path'
import { NEW_GAME_CSS } from '@/themes/medium/reward/lib/newGameStyle'

const source = name =>
  readFileSync(
    join(process.cwd(), 'themes/medium/reward/components', name),
    'utf8'
  )

// Opening a game freezes the scenery behind it. An entrance that is frozen on
// its first frame stays invisible, so it has to be left out of the freeze.
describe('the frozen world behind an open game', () => {
  const css = NEW_GAME_CSS.replace(/\/\*[\s\S]*?\*\//g, '')
  const freeze = css.match(
    /is-playing\)[^{}]*:not\(([^)]*)\)\s*\{\s*animation-play-state: paused/
  )
  const spared = (freeze?.[1] || '').split(',').map(name => name.trim())

  test('lets every one-off entrance in the hero and scene finish', () => {
    const markup =
      source('NewGameHero.js') +
      source('NewGameScene.js') +
      source('NewGameParts.js')
    const entrances = []
    for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const animation = body.match(/(?:^|[;\s])animation:([^;]*)/)?.[1]
      if (!animation || /infinite|none/.test(animation)) continue
      if (body.includes('animation-timeline')) continue
      const last = selector.trim().split(/\s+/).pop()
      const name = last.match(/^\.(ng-[\w-]+)$/)?.[1]
      if (name && markup.includes(name)) entrances.push(`.${name}`)
    }
    expect(entrances.length).toBeGreaterThan(0)
    expect(entrances.filter(name => !spared.includes(name))).toEqual([])
  })

  test('still freezes the endless loops', () => {
    expect(freeze).not.toBeNull()
    expect(spared).not.toContain('.ng-character-scene')
    expect(spared).not.toContain('.ng-walker')
  })
})
