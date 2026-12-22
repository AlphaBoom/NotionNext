import { siteConfig } from '@/lib/config'
import { useEffect, useRef, useState } from 'react'
import { formatSeconds, readRecords, readTrophies } from '../lib/gameRecords'
import { BOSS_CAST, HEDGEHOG_URL } from '../lib/pixelCast'
import { BOSS_PICTURES, Wordmark } from './NewGameParts'

const OFFICIAL_CHARACTERS = 'https://newgame-anime.com/character/'
const SQUEAKS = ['噗叽！', '♪', '今晚也加油。', '！', '再来一局？']

/** The hedgehog strolls along the window by itself; a tap makes it hop. */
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
      aria-label='逗逗散步的小刺猬'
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
    <section className='ng-album' aria-label='首领图鉴'>
      <h3>
        COLLECTION<b>首领图鉴</b>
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
          ? '八张贴纸集齐了。'
          : '点下面的头像进游戏，打倒一位首领就得一张贴纸。'}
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
    <>
      <section className='ng-hero' aria-label='NEW GAME! 隐藏主题已解锁'>
        <div className='ng-hero-geometry' aria-hidden='true'>
          <div className='ng-hero-rays' />
          <svg className='ng-floating-pad' viewBox='0 0 120 80' fill='none'>
            <path
              d='M29 18h62c13 0 23 38 18 48-5 11-20-2-27-11H38c-7 9-22 22-27 11C6 56 16 18 29 18Z'
              fill='#a48bd5'
              stroke='white'
              strokeWidth='4'
            />
            <path d='M34 30v20m-10-10h20' stroke='white' strokeWidth='7' />
            <circle cx='86' cy='33' r='5' fill='#fff4a2' />
            <circle cx='97' cy='45' r='5' fill='#f78eac' />
            <path
              d='M54 20v-7c0-10 17-3 17-12'
              stroke='white'
              strokeWidth='3'
            />
          </svg>
          <span className='ng-floating-star'>✦</span>
        </div>
        <div className='ng-hero-copy'>
          <p className='ng-section-label'>
            SECRET SAVE <span>BONUS UNLOCKED</span>
          </p>
          <h2>
            <Wordmark />
          </h2>
          <p className='ng-small-jp'>今日も一日、おつかれさま！</p>
          <div className='ng-hero-message'>
            <span className='ng-message-index'>＋</span>
            <p>
              好吧，被你发现了。
              <br />
              这是我的另一面。
            </p>
          </div>
          <p className='ng-hero-description'>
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
          <span className='ng-clear-chip'>
            HIDDEN THEME <b>UNLOCKED!</b>
          </span>
        </div>
        <div className='ng-character-panel'>
          <div className='ng-character-scene'>
            <span className='ng-hero-echo' aria-hidden='true' />
            <a
              className='ng-hero-art'
              href={OFFICIAL_CHARACTERS}
              target='_blank'
              rel='noopener noreferrer'
              aria-label='ひふみ立绘：官网角色介绍（新标签页）'
            />
            <svg
              className='ng-detail-connector'
              viewBox='0 0 386 420'
              aria-hidden='true'
            >
              <path
                className='ng-detail-link-wide'
                d='M 162 178 L 132 208 L 58 250'
              />
              <path
                className='ng-detail-link-mobile'
                d='M 162 178 L 108 220 L -34 290'
              />
              <rect x='161' y='157' width='47' height='41' rx='3' />
            </svg>
            <figure className='ng-soujirou-closeup'>
              <div
                className='ng-soujirou-face'
                role='img'
                aria-label='手中宗次郎的侧脸放大：ご機嫌ななめ，一脸不领情'
              />
            </figure>
          </div>
          <p className='ng-character-name'>
            <span>HIFUMI & SOUJIROU</span>ひふみ と 宗次郎
          </p>
          <span className='ng-character-number' aria-hidden='true'>
            ✦
          </span>
        </div>
        <span className='ng-hero-sticker' aria-hidden='true'>
          好きなものを、
          <br />
          好きなだけ。
        </span>
        <Walker />
        <div className='ng-hero-footer'>
          <span>
            NEW GAME! <b>×</b> {siteConfig('AUTHOR')}
          </span>
          <span>ひふみ と 宗次郎</span>
        </div>
      </section>
      <Gallery trophies={trophies} />
    </>
  )
}
