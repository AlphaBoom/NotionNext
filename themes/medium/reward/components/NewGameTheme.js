import { siteConfig } from '@/lib/config'
import { HEDGEHOG_URL } from '../lib/pixelCast'
import { NEW_GAME_CSS } from '../lib/newGameStyle'
import { ART, LOGO, SOUJIROU } from '../lib/newGameArt'
import NewGameHero from './NewGameHero'
import NewGameOpening from './NewGameOpening'
import NewGameScene from './NewGameScene'
import RewardPlayground from './RewardPlayground'

const OFFICIAL_CHARACTERS = 'https://newgame-anime.com/character/'

export { NewGameHero }

export function prepareArtwork() {
  return Promise.all(
    [ART, LOGO, SOUJIROU].map(
      src =>
        new Promise(resolve => {
          const art = new Image()
          const finish = () => {
            clearTimeout(timer)
            art.onload = art.onerror = null
            resolve()
          }
          const timer = setTimeout(finish, 4000)
          art.onload = art.onerror = finish
          art.src = src
          if (art.complete) finish()
        })
    )
  )
}

export default function NewGameTheme({
  active,
  opening,
  onCovered,
  onOpeningEnd
}) {
  return (
    <>
      {/* Plain CSS text: nothing in it depends on the page's data. */}
      <style dangerouslySetInnerHTML={{ __html: NEW_GAME_CSS }} />
      {active && (
        <>
          <NewGameScene />
          <RewardPlayground />
          <div className='ng-progress' aria-hidden='true'>
            <i style={{ backgroundImage: `url("${HEDGEHOG_URL}")` }} />
          </div>
          <aside
            className='ng-character-card'
            aria-label='NEW GAME! 主题角色卡'
          >
            <a
              className='ng-card-art'
              href={OFFICIAL_CHARACTERS}
              target='_blank'
              rel='noopener noreferrer'
              aria-label='ひふみ头像：官网角色介绍（新标签页）'
            />
            <span>CHARACTER / 04</span>
            <strong>
              <a
                className='ng-character-link'
                href={OFFICIAL_CHARACTERS}
                target='_blank'
                rel='noopener noreferrer'
              >
                滝本ひふみ
              </a>
            </strong>
            <small>ひふみ と 宗次郎</small>
            <a
              className='ng-official-site-link'
              href='https://newgame-anime.com/'
              target='_blank'
              rel='noreferrer'
            >
              NEW GAME!!
              <br />
              OFFICIAL SITE ↗
            </a>
          </aside>
          <div className='ng-edge-mark' aria-hidden='true'>
            NEW GAME!! ＋ ANOTHER SIDE ＋ {siteConfig('AUTHOR')}
          </div>
        </>
      )}
      {opening && (
        <NewGameOpening
          stage={opening}
          onCovered={onCovered}
          onOpeningEnd={onOpeningEnd}
        />
      )}
    </>
  )
}
