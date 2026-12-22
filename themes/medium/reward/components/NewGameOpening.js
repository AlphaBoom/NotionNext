import { useEffect, useRef, useState } from 'react'
import { createAudio } from '../lib/gameAudio'
import { HEDGEHOG_URL } from '../lib/pixelCast'
import { BOSS_PICTURES, Wordmark } from './NewGameParts'

const SEEN_KEY = 'quill-new-game-show-v1'
// The curtains start to part here; a skip after this point changes nothing.
const PARTING = { full: 3000, short: 900 }
const CONFETTI = Array.from({ length: 36 }, (_, i) => ({
  '--x': `${(i * i * 7 + i * 41) % 100}vw`,
  '--drift': `${((i * i * 11 + i * 17) % 30) - 15}vw`,
  '--turn': `${360 + ((i * 97) % 5) * 180}deg`,
  '--wait': `${((i * i * 13 + i * 29) % 90) / 100}s`,
  background: ['#ffd876', '#ff9ecb', '#9fe8ff', '#c9b0ff', '#fff6e0'][i % 5]
}))

const seen = () => {
  try {
    return localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return true
  }
}

/**
 * The curtain call after a win. The root element's own animation is the clock:
 * closing hides the old page, revealing ends the show. A tap or key skips it.
 */
export default function NewGameOpening({ stage, onCovered, onOpeningEnd }) {
  const [short] = useState(seen)
  const [skipped, setSkipped] = useState(false)
  const began = useRef(0)

  useEffect(() => {
    if (stage !== 'reveal') return
    began.current = performance.now()
    try {
      localStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* The next show is simply the long one again. */
    }
    if (short) return
    // The game that led here has already been given permission to play sound.
    const audio = createAudio('night')
    audio.start()
    audio.stop()
    audio.play(['curtain'])
    const timer = setTimeout(() => audio.close(), 2600)
    return () => {
      clearTimeout(timer)
      audio.close()
    }
  }, [stage, short])

  useEffect(() => {
    const skip = () => {
      const elapsed = performance.now() - began.current
      if (stage === 'reveal' && elapsed < 350) return
      if (stage === 'reveal' && elapsed > PARTING[short ? 'short' : 'full'])
        return
      if (stage === 'reveal') setSkipped(true)
    }
    window.addEventListener('pointerdown', skip)
    window.addEventListener('keydown', skip)
    return () => {
      window.removeEventListener('pointerdown', skip)
      window.removeEventListener('keydown', skip)
    }
  }, [stage, short])

  return (
    <div
      className='ng-unlock-opening'
      data-stage={stage}
      data-show={skipped ? 'skipped' : short ? 'short' : 'full'}
      role='status'
      onAnimationEnd={event => {
        if (event.target !== event.currentTarget) return
        if (stage === 'cover') onCovered()
        else onOpeningEnd()
      }}
    >
      <div className='ng-show-curtain is-left' aria-hidden='true' />
      <div className='ng-show-curtain is-right' aria-hidden='true' />
      <div className='ng-show-valance' aria-hidden='true' />
      <div className='ng-show-beam is-left' aria-hidden='true' />
      <div className='ng-show-beam is-right' aria-hidden='true' />
      {stage === 'reveal' && !short && (
        <>
          <div className='ng-show-confetti' aria-hidden='true'>
            {CONFETTI.map((style, i) => (
              <i key={i} style={style} />
            ))}
          </div>
          <div className='ng-show-parade' aria-hidden='true'>
            {BOSS_PICTURES.map((url, i) => (
              <i
                key={i}
                style={{ backgroundImage: `url("${url}")`, '--n': i }}
              />
            ))}
            <i
              className='is-lead'
              style={{ backgroundImage: `url("${HEDGEHOG_URL}")`, '--n': 8 }}
            />
          </div>
        </>
      )}
      <div className='ng-show-title'>
        <span>EXTRA STAGE / UNLOCKED</span>
        <div className='ng-bulbs'>
          <Wordmark />
        </div>
        <p className='ng-unlock-desktop-hint'>
          隐藏主题已解锁 · 在页面空白处右键切换
        </p>
        <p className='ng-unlock-touch-hint'>
          隐藏主题已解锁 · 点左下角「主题」随时切换
        </p>
      </div>
    </div>
  )
}
