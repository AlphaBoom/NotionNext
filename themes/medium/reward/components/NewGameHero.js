import { siteConfig } from '@/lib/config'
import { useEffect, useRef, useState } from 'react'
import { formatSeconds, readRecords, readTrophies } from '../lib/gameRecords'
import { BOSS_CAST, HEDGEHOG_URL } from '../lib/pixelCast'
import { BOSS_PICTURES, Wordmark } from './NewGameParts'

const OFFICIAL_CHARACTERS = 'https://newgame-anime.com/character/'
const SQUEAKS = ['噗叽！', '♪', '今晚也加油。', '！', '再来一局？']

/** The hedgehog walks the stage by itself; a tap makes it hop. */
function Walker() {
  const [line, setLine] = useState('')
  const sprite = useRef(null)
  const turn = useRef(0)
  useEffect(() => {
    if (!line) return
    const timer = setTimeout(() => setLine(''), 1500)
    return () => clearTimeout(timer)
  }, [line])
  const hop = () => {
    setLine(SQUEAKS[turn.current++ % SQUEAKS.length])
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    sprite.current?.animate?.(
      [
        { transform: 'none', easing: 'cubic-bezier(.2,.8,.4,1)' },
        {
          transform: 'translateY(-52px) scale(.94, 1.08)',
          easing: 'cubic-bezier(.6,0,.8,.3)'
        },
        { transform: 'translateY(0) scale(1.16, .8)', offset: 0.85 },
        { transform: 'none' }
      ],
      { duration: 620 }
    )
  }
  return (
    <button
      type='button'
      className={`ng-walker ${line ? 'is-hopping' : ''}`}
      data-ng-toy
      aria-label='逗逗舞台上的小刺猬'
      onClick={hop}
    >
      <span className='ng-walker-line' role='status'>
        {line}
      </span>
      <span ref={sprite} className='ng-walker-hop'>
        <i style={{ backgroundImage: `url("${HEDGEHOG_URL}")` }} />
      </span>
    </button>
  )
}

function Gallery({ trophies }) {
  const lit = BOSS_CAST.filter(boss => trophies.includes(boss.type)).length
  return (
    <section className='ng-gallery' aria-label='首领图鉴'>
      <h3>
        首领图鉴
        <span>
          {lit} / {BOSS_CAST.length}
        </span>
      </h3>
      <ul>
        {BOSS_CAST.map((boss, i) => {
          const beaten = trophies.includes(boss.type)
          return (
            <li key={boss.type} data-lit={beaten} style={{ '--n': i }}>
              <i
                aria-hidden='true'
                style={{ backgroundImage: `url("${BOSS_PICTURES[i]}")` }}
              />
              <span>{beaten ? boss.name : '？？？'}</span>
            </li>
          )
        })}
      </ul>
      <p>
        {lit === BOSS_CAST.length
          ? '八位首领都谢幕了，灯会一直亮着。'
          : '点下面的头像进游戏，打倒谁，谁的灯就亮。'}
      </p>
    </section>
  )
}

export default function NewGameHero() {
  const [records, setRecords] = useState(null)
  const [trophies, setTrophies] = useState([])
  useEffect(() => {
    const read = () => {
      setRecords(readRecords())
      setTrophies(readTrophies())
    }
    read()
    // The games sit right below, so the board follows a run as it ends.
    window.addEventListener('quill-records', read)
    return () => window.removeEventListener('quill-records', read)
  }, [])

  return (
    <section className='ng-hero' aria-label='NEW GAME! 隐藏主题已解锁'>
      <div className='ng-stage-drape is-left' aria-hidden='true' />
      <div className='ng-stage-drape is-right' aria-hidden='true' />
      <div className='ng-stage-beam is-left' aria-hidden='true' />
      <div className='ng-stage-beam is-right' aria-hidden='true' />
      <div className='ng-stage'>
        <div className='ng-hero-sign ng-bulbs'>
          <h2>
            <Wordmark />
          </h2>
          <p>今日も一日、おつかれさま！</p>
        </div>
        <div className='ng-playbill'>
          <p className='ng-playbill-lead'>
            好吧，被你发现了。
            <br />
            这是我的另一面。
          </p>
          <p>
            头像里的小刺猬，就是我。
            <br />
            游戏、动画，还有我的日常，都在这里。
          </p>
          {(records?.night.seconds > 0 || records?.rush.score > 0) && (
            <dl className='ng-save-data' aria-label='最好成绩'>
              {records.night.seconds > 0 && (
                <div>
                  <dt>刺猬夜行 · 最好成绩</dt>
                  <dd>{formatSeconds(records.night.seconds)}</dd>
                </div>
              )}
              {records.rush.score > 0 && (
                <div>
                  <dt>刺猬跑道 · 最好成绩</dt>
                  <dd>{records.rush.score} 分</dd>
                </div>
              )}
            </dl>
          )}
        </div>
        <div className='ng-character-panel'>
          <div className='ng-character-halo' aria-hidden='true' />
          <a
            className='ng-hero-art'
            href={OFFICIAL_CHARACTERS}
            target='_blank'
            rel='noopener noreferrer'
            aria-label='ひふみ立绘：官网角色介绍（新标签页）'
          />
          <div
            className='ng-soujirou-face'
            role='img'
            aria-label='手中宗次郎的侧脸放大：ご機嫌ななめ，一脸不领情'
          />
          <p className='ng-character-name'>ひふみ と 宗次郎</p>
        </div>
      </div>
      <div className='ng-stage-floor'>
        <Walker />
      </div>
      <div className='ng-stage-apron'>
        <Gallery trophies={trophies} />
        <p className='ng-hero-credit'>
          NEW GAME! <b>×</b> {siteConfig('AUTHOR')}
        </p>
      </div>
    </section>
  )
}
