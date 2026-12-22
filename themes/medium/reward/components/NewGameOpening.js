import { useEffect, useRef, useState } from 'react'
import { createAudio } from '../lib/gameAudio'
import { HEDGEHOG_URL } from '../lib/pixelCast'
import { BOSS_PICTURES, Wordmark } from './NewGameParts'

const SEEN_KEY = 'quill-new-game-show-v1'
// The colours start to leave here; a skip after this point changes nothing.
const LEAVING = { full: 2900, short: 800 }
const COLORS = ['#fff1ac', '#ffffff', '#ffb3da', '#a8ebdf', '#c3aff4']
const CONFETTI = Array.from({ length: 36 }, (_, i) => ({
  '--x': `${(i * i * 7 + i * 41) % 100}vw`,
  '--drift': `${((i * i * 11 + i * 17) % 30) - 15}vw`,
  '--turn': `${360 + ((i * 97) % 5) * 180}deg`,
  '--wait': `${((i * i * 13 + i * 29) % 90) / 100}s`,
  color: COLORS[i % 5]
}))
const BURST = Array.from({ length: 14 }, (_, i) => ({
  '--angle': `${(i / 14) * 360}deg`,
  '--far': i % 2 ? '44vmin' : '32vmin',
  color: COLORS[i % 5]
}))

const seen = () => {
  try {
    return localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return true
  }
}

/**
 * The celebration after a win. The root element's own animation is the clock:
 * the cover hides the old page, the reveal ends the show. A tap or key skips it.
 */
export default function NewGameOpening({ stage, onCovered, onOpeningEnd }) {
  const [short] = useState(seen)
  const [skipped, setSkipped] = useState(false)
  const full = stage === 'reveal' && !short

  useEffect(() => {
    if (stage !== 'reveal') return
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
    if (stage !== 'reveal') return
    const began = performance.now()
    const skip = () => {
      const elapsed = performance.now() - began
      if (elapsed > 350 && elapsed < LEAVING[short ? 'short' : 'full'])
        setSkipped(true)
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
      <div className='ng-show-bands' aria-hidden='true'>
        <i />
        <i />
        <i />
        <i />
        <i className='is-sun'>
          <b />
        </i>
      </div>
      {full && (
        <>
          <div className='ng-show-burst' aria-hidden='true'>
            {BURST.map((style, i) => (
              <i key={i} style={style}>
                ✦
              </i>
            ))}
          </div>
          <div className='ng-show-confetti' aria-hidden='true'>
            {CONFETTI.map((style, i) => (
              <i key={i} style={style}>
                {['✦', '●', '＋', '♥'][i % 4]}
              </i>
            ))}
          </div>
          <div className='ng-show-parade' aria-hidden='true'>
            {[...BOSS_PICTURES, HEDGEHOG_URL].map((url, i) => (
              <i
                key={i}
                style={{ backgroundImage: `url("${url}")`, '--n': i }}
              />
            ))}
          </div>
        </>
      )}
      <div className='ng-show-title'>
        <span>EXTRA STAGE / UNLOCKED</span>
        <Wordmark />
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
