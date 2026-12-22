import { GlobalContext } from '@/lib/global'
import { useContext, useEffect, useRef } from 'react'
import { startParticles } from '../lib/nightParticles'

const GROUND = 420
// x, width, height, roof. Drawn once; the colours come from the day or night.
const TOWERS = [
  [596, 44, 138, 58],
  [648, 58, 204, 86],
  [742, 46, 262, 118],
  [796, 58, 306, 132],
  [862, 42, 246, 104],
  [928, 62, 196, 84],
  [996, 42, 132, 56]
]
const WINDOWS = [
  [668, 246, 16],
  [668, 290, 16],
  [757, 190, 14],
  [757, 232, 14],
  [816, 146, 18],
  [816, 192, 18],
  [816, 238, 18],
  [876, 204, 13],
  [876, 244, 13],
  [950, 254, 17],
  [950, 300, 17],
  [612, 310, 12],
  [1011, 316, 12],
  [712, 322, 12],
  [776, 316, 14],
  [866, 316, 14],
  [914, 340, 12]
]
const LAMPS = [90, 330, 560, 1060, 1290, 1520]

function Castle() {
  return (
    <svg
      className='ng-scene-castle'
      viewBox={`0 0 1600 ${GROUND}`}
      preserveAspectRatio='xMidYMax slice'
    >
      <g fill='var(--ng-castle)'>
        <path d='M626 420V286h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h12v12h12v-12h10v146z' />
        {TOWERS.map(([x, w, h, roof]) => (
          <g key={x}>
            <rect x={x} y={GROUND - h} width={w} height={h} />
            <path
              fill='var(--ng-roof)'
              d={`M${x - 7} ${GROUND - h}L${x + w / 2} ${GROUND - h - roof}L${x + w + 7} ${GROUND - h}z`}
            />
            <path
              d={`M${x + w / 2} ${GROUND - h - roof - 22}v26`}
              stroke='var(--ng-roof)'
              strokeWidth='2.5'
            />
            <path
              fill='var(--ng-flag)'
              d={`M${x + w / 2} ${GROUND - h - roof - 22}l20 7l-20 7z`}
            />
          </g>
        ))}
      </g>
      <g fill='var(--ng-window)'>
        {WINDOWS.map(([x, y, w]) => (
          <path
            key={`${x}-${y}`}
            d={`M${x} ${y + w * 1.7}v${-w * 1.2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${w * 1.2}z`}
          />
        ))}
        <path d='M802 420v-34a24 24 0 0 1 48 0v34z' />
      </g>
    </svg>
  )
}

function Wheel() {
  const cabins = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2)
  return (
    <div className='ng-scene-wheel'>
      <svg viewBox='0 0 300 300' fill='none' stroke='var(--ng-roof)'>
        <circle cx='150' cy='150' r='118' strokeWidth='5' />
        <circle cx='150' cy='150' r='96' strokeWidth='2' />
        {cabins.map((angle, i) => {
          const x = 150 + Math.cos(angle) * 118
          const y = 150 + Math.sin(angle) * 118
          return (
            <g key={i}>
              <path d={`M150 150L${x} ${y}`} strokeWidth='2' />
              <circle
                cx={x}
                cy={y}
                r='11'
                stroke='none'
                fill={['#ffd876', '#ff9ecb', '#a5e8ea'][i % 3]}
              />
            </g>
          )
        })}
        <circle cx='150' cy='150' r='13' fill='#ffd876' stroke='none' />
      </svg>
    </div>
  )
}

function Hills() {
  return (
    <svg
      className='ng-scene-near'
      viewBox='0 0 1600 200'
      preserveAspectRatio='xMidYMax slice'
    >
      <path
        fill='var(--ng-near)'
        d='M0 96C160 40 300 60 430 96s240 44 380 14 250-52 400-18 260 18 390-24v132H0z'
      />
      <g className='ng-scene-tent'>
        <path fill='var(--ng-tent)' d='M170 112l70-66 70 66v54H170z' />
        <path
          fill='var(--ng-tent-stripe)'
          d='M240 46l-24 66v54h48v-54zM170 112h20v54h-20zM290 112h20v54h-20z'
        />
        <path fill='#ffd876' d='M240 28l22 8-22 8zM238 28h3v20h-3z' />
      </g>
      {LAMPS.map(x => (
        <g key={x}>
          <path
            d={`M${x} 160v-74m-15 6q15-12 30 0`}
            stroke='var(--ng-lamp)'
            strokeWidth='4'
            fill='none'
          />
          <circle cx={x - 15} cy='99' r='17' fill='#ffd87633' />
          <circle cx={x + 15} cy='99' r='17' fill='#ffd87633' />
          <circle cx={x - 15} cy='99' r='6' fill='#ffe9ae' />
          <circle cx={x + 15} cy='99' r='6' fill='#ffe9ae' />
        </g>
      ))}
    </svg>
  )
}

/** The world behind every page. It never takes a tap and never holds text. */
export default function NewGameScene() {
  const canvas = useRef(null)
  const night = Boolean(useContext(GlobalContext)?.isDarkMode)
  useEffect(() => {
    return startParticles(canvas.current, {
      night,
      still: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
      small: window.matchMedia?.('(max-width: 767px)').matches
    })
  }, [night])
  return (
    <div className='ng-scene' aria-hidden='true'>
      <div className='ng-scene-rays' />
      <div className='ng-scene-moon' />
      <svg
        className='ng-scene-clouds'
        viewBox='0 0 1600 300'
        preserveAspectRatio='xMidYMid slice'
        fill='var(--ng-cloud)'
      >
        <path d='M60 210a44 44 0 0 1 70-38 60 60 0 0 1 112 4 38 38 0 0 1 52 34zM1180 120a36 36 0 0 1 58-30 52 52 0 0 1 98 2 34 34 0 0 1 46 28zM640 84a26 26 0 0 1 42-22 38 38 0 0 1 72 2 24 24 0 0 1 32 20z' />
      </svg>
      <canvas ref={canvas} className='ng-scene-air' />
      <svg
        className='ng-scene-far'
        viewBox='0 0 1600 260'
        preserveAspectRatio='xMidYMax slice'
      >
        <path
          fill='var(--ng-far)'
          d='M0 150L120 80l90 60 150-110 140 112 90-52 130 74 160-94 120 80 140-116 150 120 110-62 200 90v138H0z'
        />
      </svg>
      <Wheel />
      <Castle />
      <Hills />
    </div>
  )
}
