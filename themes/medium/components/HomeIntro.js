import LazyImage from '@/components/LazyImage'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { useEffect, useRef, useState } from 'react'
import { useReward } from '../reward/components/RewardProvider'

const DESKTOP_GAME = '(min-width: 769px) and (hover: hover) and (pointer: fine)'
// Each device starts with the game that suits it; the other one is loaded only
// when it is asked for from inside a game.
const loadGames = {
  desktop: () => import('../reward/components/SecretSurvivors'),
  mobile: () => import('../reward/components/SecretRunner')
}

// The bag front is a small form; the unlocked theme reads it as a save file.
const LABELS = {
  bag: { kind: '内服薬', author: '作者', content: '内容', stock: '库存' },
  save: { kind: 'SAVE DATA', author: 'PLAYER', content: 'QUEST', stock: 'STAGE' }
}

export default function HomeIntro({ siteInfo, postCount, categoryOptions = [] }) {
  const { claimReward, unlocked, active: rewardActive, Hero } = useReward()
  const labels = rewardActive ? LABELS.save : LABELS.bag
  const total = Number(postCount) || 0
  const [view, setView] = useState('profile')
  const [leaving, setLeaving] = useState(false)
  const [preparing, setPreparing] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [measurement, setMeasurement] = useState()
  const content = useRef(null)
  const avatar = useRef(null)
  const transition = useRef(null)
  const hasSwitched = useRef(false)
  const prepareId = useRef(0)
  const Games = useRef({})
  // A theme changes the masthead's layout immediately. Drop the old theme's
  // fixed height in that same render, before ResizeObserver can measure it,
  // so reading below the intro does not follow a second height animation.
  const hasCurrentHeight = measurement && measurement.theme === rewardActive

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_GAME)
    const closeOnModeChange = () => {
      clearTimeout(transition.current)
      transition.current = null
      prepareId.current++
      setPreparing(false)
      setLeaving(false)
      setView('profile')
    }
    media.addEventListener('change', closeOnModeChange)
    return () => {
      prepareId.current++
      clearTimeout(transition.current)
      media.removeEventListener('change', closeOnModeChange)
    }
  }, [])
  useEffect(() => {
    const element = content.current
    const measure = () => {
      const height = element.getBoundingClientRect().height
      setMeasurement(current =>
        current?.height === height && current.theme === rewardActive
          ? current
          : { height, theme: rewardActive }
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [view, rewardActive])
  useEffect(() => {
    const element = content.current
    if (hasSwitched.current && window.matchMedia(DESKTOP_GAME).matches) {
      if (view === 'profile') avatar.current?.focus({ preventScroll: true })
    }
    const scroll =
      // The hidden theme's hero sits above the stage and pushes it off screen.
      view === 'mobile' ||
      (view === 'desktop' &&
        (rewardActive || !window.matchMedia(DESKTOP_GAME).matches))
        ? requestAnimationFrame(() =>
            element.scrollIntoView?.({ block: 'start', behavior: 'auto' })
          )
        : 0
    return () => {
      cancelAnimationFrame(scroll)
    }
  }, [view])
  useEffect(() => {
    // Leaving the hidden theme takes its hero away from above an open game;
    // bring the game back instead of leaving the player among the posts.
    if (rewardActive || view === 'profile') return
    const element = content.current
    const scroll = requestAnimationFrame(() =>
      element.scrollIntoView?.({ block: 'start', behavior: 'auto' })
    )
    return () => cancelAnimationFrame(scroll)
  }, [rewardActive])

  function switchView(next) {
    if (transition.current) return
    setLeaving(true)
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    transition.current = setTimeout(
      () => {
        hasSwitched.current = true
        setView(next)
        setLeaving(false)
        transition.current = null
      },
      reducedMotion ? 0 : 180
    )
  }

  const portrait = siteInfo?.icon ? (
    <LazyImage
      src={siteInfo.icon}
      width={112}
      height={112}
      alt={siteConfig('AUTHOR')}
      className='medium-avatar'
    />
  ) : (
    <span className='medium-avatar-monogram'>
      {siteConfig('AUTHOR')?.slice(0, 1)}
    </span>
  )

  async function openGame(wanted) {
    if (preparing || transition.current) return
    const mode =
      wanted ||
      (window.matchMedia(DESKTOP_GAME).matches ? 'desktop' : 'mobile')
    setLoadFailed(false)
    if (Games.current[mode]) {
      switchView(mode)
      return
    }
    const requestId = ++prepareId.current
    setPreparing(true)
    try {
      const module = await loadGames[mode]()
      if (requestId !== prepareId.current) return
      Games.current[mode] = module.default
      setPreparing(false)
      switchView(mode)
    } catch {
      if (requestId !== prepareId.current) return
      setPreparing(false)
      setLoadFailed(true)
    }
  }

  const LoadedGame = Games.current[view]

  return (
    <header className='medium-home-intro'>
      {rewardActive && Hero && <Hero />}
      <div
        className={`medium-intro-stage ${view !== 'profile' ? 'is-playing' : ''} ${leaving && view === 'profile' ? 'is-booting' : ''}`}
        style={{
          height: hasCurrentHeight ? measurement.height : undefined,
          transition: hasCurrentHeight ? undefined : 'none'
        }}
      >
        <div
          ref={content}
          key={view}
          className={`medium-intro-content ${leaving ? 'is-leaving' : 'is-entering'}`}
        >
          {view === 'profile' ? (
            <div
              className={`medium-masthead ${preparing ? 'is-preparing' : ''}`}
            >
              <p className='medium-bag-kind'>
                <span>{labels.kind}</span>
                {siteInfo?.description && <span>{siteInfo.description}</span>}
              </p>
              <h1 className='medium-bag-title'>
                {siteInfo?.title || siteConfig('TITLE')}
              </h1>
              <div className='medium-bag-body'>
                <dl className='medium-rx medium-bag-form'>
                  <div>
                    <dt>{labels.author}</dt>
                    <dd>
                      <SmartLink
                        href='/about'
                        analytics={{ event: 'navigation_click', placement: 'profile' }}
                        className='medium-author-link'
                        aria-label={`关于 ${siteConfig('AUTHOR')}`}
                      >
                        {siteConfig('AUTHOR')}
                      </SmartLink>
                    </dd>
                  </div>
                  {siteConfig('BIO') && (
                    <div>
                      <dt>{labels.content}</dt>
                      <dd>{siteConfig('BIO')}</dd>
                    </div>
                  )}
                  {total > 0 && (
                    <div>
                      <dt>{labels.stock}</dt>
                      <dd>
                        <SmartLink href='/archive'>{total} 篇</SmartLink>
                        {siteConfig('SINCE') && `，${siteConfig('SINCE')} 年至今`}
                      </dd>
                    </div>
                  )}
                </dl>
                <div className='medium-portrait'>
                  <button
                    ref={avatar}
                    type='button'
                    className='medium-portrait-frame medium-portrait-trigger'
                    aria-label={`${siteConfig('AUTHOR')} 的头像，开启刺猬夜行`}
                    aria-busy={preparing}
                    onClick={() => openGame()}
                  >
                    {portrait}
                  </button>
                </div>
              </div>
              {loadFailed && (
                <p className='medium-game-load-error' role='status'>
                  暂时没能打开，再点头像重试。
                </p>
              )}
            </div>
          ) : (
            <section
              className='medium-inline-game'
              aria-label={
                view === 'mobile' ? '刺猬跑道射击游戏' : '刺猬夜行生存游戏'
              }
            >
              <button
                type='button'
                className='medium-game-return'
                onClick={() => switchView('profile')}
              >
                ← 返回个人信息
              </button>
              {LoadedGame && (
                <LoadedGame
                  onClose={() => switchView('profile')}
                  onSwitch={() =>
                    openGame(view === 'mobile' ? 'desktop' : 'mobile')
                  }
                  unlocked={unlocked}
                  onVictory={claimReward}
                />
              )}
            </section>
          )}
        </div>
      </div>
      <nav className='medium-topics' aria-label='文章分类'>
        <SmartLink href='/' aria-current='page'>
          全部{total > 0 && <sup>{total}</sup>}
        </SmartLink>
        {categoryOptions?.map(category => (
          <SmartLink
            key={category.name}
            href={`/category/${encodeURIComponent(category.name)}`}
          >
            {category.name}
            {category.count > 0 && <sup>{category.count}</sup>}
          </SmartLink>
        ))}
      </nav>
    </header>
  )
}
