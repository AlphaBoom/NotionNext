import { BOSS_CAST, spriteUrl } from '../lib/pixelCast'

export const BOSS_PICTURES = BOSS_CAST.map(boss =>
  spriteUrl(boss.rows, boss.colors)
)

export function Wordmark() {
  return <span className='ng-wordmark' role='img' aria-label='NEW GAME!!' />
}
