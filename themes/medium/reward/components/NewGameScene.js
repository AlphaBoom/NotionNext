import { GlobalContext } from '@/lib/global'
import { useContext, useEffect, useRef } from 'react'
import { startParticles } from '../lib/popParticles'
import { BOSS_PICTURES } from './NewGameParts'

/** The dotted sky behind every page. It never takes a tap or holds text. */
export default function NewGameScene() {
  const canvas = useRef(null)
  const night = Boolean(useContext(GlobalContext)?.isDarkMode)
  useEffect(
    () =>
      startParticles(canvas.current, {
        night,
        still: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
        small: window.matchMedia?.('(max-width: 767px)').matches
      }),
    [night]
  )
  return (
    <>
      <div className='ng-scene' aria-hidden='true'>
        <div className='ng-scene-rays' />
        <canvas ref={canvas} className='ng-scene-air' />
        <div className='ng-scene-stickers'>
          {BOSS_PICTURES.map((url, i) => (
            <i key={i} style={{ backgroundImage: `url("${url}")` }} />
          ))}
        </div>
      </div>
      <div className='ng-bunting' aria-hidden='true' />
    </>
  )
}
