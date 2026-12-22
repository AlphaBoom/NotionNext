import { useEffect, useRef, useState } from 'react'
import SurvivorsLeaderboard from './SurvivorsLeaderboard'
import SurvivorsResult from './SurvivorsResult'
import { useSurvivorsLeaderboard } from '../lib/useSurvivorsLeaderboard'
import {
  beginLeaderboardRun,
  LEADERBOARD_ENABLED
} from '../lib/survivorsLeaderboard'
import { useVictoryReveal } from '../lib/useVictoryReveal'
import {
  formatSeconds,
  readRecords,
  saveRecord,
  saveTrophies
} from '../lib/gameRecords'
import { handleMovementKey } from '../lib/survivorsInput'
import { BOSSES } from '../lib/nightCore'
import { chooseKit, KITS, REMEDIES } from '../lib/nightRemedies'
import { createAudio, soundEnabled } from '../lib/gameAudio'
import {
  assessPerformance,
  chooseRemedy,
  chooseUpgrade,
  createRun,
  PACKETS,
  release,
  rerollUpgrades,
  roll,
  RUN_SECONDS,
  stepRun
} from '../lib/survivors'
import {
  UPGRADES,
  EVOLUTIONS,
  BUILD_SLOTS,
  occupiedSlots,
  upgradeAvailable
} from '../lib/survivorsUpgrades'
import {
  createRenderer,
  HEDGEHOG,
  HEDGEHOG_COLORS
} from '../lib/survivorsCanvas'

const bossOf = run => {
  const boss = run.enemies.find(e => e.kind === 'boss' && e.hp > 0)
  if (!boss) return null
  return {
    name: BOSSES.find(b => b.type === boss.boss)?.name || BOSSES[0].name,
    health: Math.max(0, boss.hp / boss.maxHp)
  }
}

function snapshot(run) {
  return {
    energy: Math.floor(run.energy),
    rollReady: run.player.rollClock <= 0,
    combo: run.combo,
    comboBest: run.comboBest,
    grazes: run.grazes,
    toast: run.toast && { ...run.toast },
    bargain: run.bargain,
    kit: run.kit,
    remedies: run.remedies,
    phase: run.phase,
    mode: run.mode,
    wave: run.wave,
    bosses: run.bosses,
    felled: [...run.felled],
    time: Math.floor(run.time),
    hp: run.player.hp,
    maxHp: run.player.maxHp,
    xp: run.xp,
    nextXp: run.nextXp,
    level: run.level,
    kills: run.kills,
    choices: run.choices,
    pendingUpgrades: run.pendingUpgrades,
    rerolls: run.rerolls,
    canReroll:
      run.rerolls > 0 &&
      UPGRADES.some(
        u => !run.choices.some(c => c.id === u.id) && upgradeAvailable(run, u)
      ),
    upgrades: { ...run.upgrades },
    slots: occupiedSlots(run),
    pickupValue: run.pickupFlash > 0 ? run.pickupValue : 0,
    shield: run.player.shield,
    packet: run.packetNote?.kind || null,
    boss: bossOf(run)
  }
}

export default function SecretSurvivors({
  onClose,
  onVictory,
  onSwitch,
  unlocked = false
}) {
  const panel = useRef(null),
    canvas = useRef(null),
    actions = useRef(null)
  const close = useRef(onClose)
  const challenge = useRef(unlocked)
  const leaderboardRun = useRef(null)
  const rankingDialog = useRef(null)
  const [rankingEntry, setRankingEntry] = useState(null)
  const [rankingOpen, setRankingOpen] = useState(false)
  challenge.current = unlocked
  const [hud, setHud] = useState(() =>
    snapshot(createRun(undefined, unlocked ? 'endless' : 'intro'))
  )
  const showResult =
    LEADERBOARD_ENABLED &&
    hud.mode === 'endless' &&
    hud.phase === 'lost' &&
    Boolean(rankingEntry?.result)
  const leaderboard = useSurvivorsLeaderboard({
    entry: rankingEntry,
    finished: showResult,
    active: rankingOpen
  })
  const [kit, setKit] = useState('quill')
  const chosenKit = useRef(kit)
  chosenKit.current = kit
  const [touch, setTouch] = useState(false)
  const [sound, setSound] = useState(true)
  const stick = useRef(null)
  const [best, setBest] = useState(null)
  const [improved, setImproved] = useState(false)
  useEffect(() => {
    if (hud.phase === 'lost' && hud.mode === 'endless')
      setImproved(saveRecord('night', { seconds: hud.time, kills: hud.kills }))
    if (['ready', 'lost'].includes(hud.phase)) setBest(readRecords().night)
    // Only the moment a run starts or ends matters, not every frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hud.phase])
  useEffect(() => {
    if (hud.felled.length) saveTrophies(hud.felled)
    // One boss at a time is enough; the list itself is rebuilt every frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hud.felled.length])
  const reward = useVictoryReveal(hud.phase, onVictory, () => close.current())
  useEffect(() => {
    close.current = onClose
  }, [onClose])
  useEffect(() => {
    const onEscape = event => {
      if (event.key !== 'Escape' && event.code !== 'Escape') return
      // The native dialog handles Escape first; closing it must keep the game.
      if (rankingDialog.current?.open) return
      event.preventDefault()
      if (!event.repeat) close.current()
    }
    // Escape belongs to the open game, even after focus leaves the arena.
    // This also works when canvas initialization fails before its listeners exist.
    window.addEventListener('keydown', onEscape, true)
    return () => window.removeEventListener('keydown', onEscape, true)
  }, [])
  useEffect(() => {
    const element = canvas.current
    const renderer = createRenderer(element)
    if (!renderer) {
      setHud(h => ({ ...h, phase: 'unavailable' }))
      return
    }
    let run = createRun(undefined, challenge.current ? 'endless' : 'intro'),
      frame = 0,
      previous = 0,
      lastHud = 0,
      width = 900,
      height = 400
    let samples = [],
      intervals = [],
      slowWindows = 0,
      totalFrames = 0
    const keys = new Set()
    const taps = new Set()
    const audio = createAudio('night')
    const lean = { x: 0, y: 0 }
    // A thumb or finger still busy rolling must not answer the next screen.
    let shownPhase = run.phase,
      settled = 0
    const hasty = () => performance.now() < settled
    setSound(soundEnabled())
    setTouch(window.matchMedia('(pointer: coarse)').matches)
    const steering = () => {
      const pressed = code => keys.has(code) || taps.has(code)
      const x =
        Number(pressed('KeyD') || pressed('ArrowRight')) -
        Number(pressed('KeyA') || pressed('ArrowLeft'))
      const y =
        Number(pressed('KeyS') || pressed('ArrowDown')) -
        Number(pressed('KeyW') || pressed('ArrowUp'))
      return x || y ? { x, y } : lean
    }
    const listen = () => {
      if (!run.cues?.length) return
      audio.play(run.cues)
      run.cues.length = 0
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (
        run.phase === 'lost' &&
        leaderboardRun.current &&
        !leaderboardRun.current.result
      ) {
        leaderboardRun.current.result = {
          durationMs: Math.floor(run.time * 1000),
          kills: run.kills,
          bosses: run.bosses,
          level: run.level
        }
        setRankingEntry(leaderboardRun.current)
      }
      if (run.phase !== shownPhase) {
        shownPhase = run.phase
        settled = performance.now() + 450
      }
      setHud(snapshot(run))
      element.dataset.playerPosition = `${Math.round(run.player.x)},${Math.round(run.player.y)}`
      element.dataset.enemies = String(run.enemies.length)
      element.dataset.quality = run.quality
      element.dataset.frames = String(totalFrames)
    }
    const draw = () => renderer.draw(run, motion.matches)
    const resize = () => {
      const rect = element.getBoundingClientRect()
      const view = renderer.resize(rect.width, rect.height, run.quality)
      width = view?.width || rect.width
      height = view?.height || rect.height
      draw()
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      previous = 0
      keys.clear()
      taps.clear()
      lean.x = lean.y = 0
      audio.stop()
    }
    function tick(now) {
      frame = 0
      if (run.phase !== 'playing') return
      const elapsed = previous ? (now - previous) / 1000 : 1 / 60
      if (previous) intervals.push(now - previous)
      previous = now
      const start = performance.now()
      stepRun(run, steering(), elapsed, width, height)
      listen()
      taps.clear()
      draw()
      samples.push(performance.now() - start)
      totalFrames++
      if (samples.length >= 120) {
        const verdict = assessPerformance(samples, run.quality, slowWindows)
        slowWindows = verdict.slowWindows
        element.dataset.frameWorkP95 = verdict.p95.toFixed(2)
        const sorted = intervals.sort((a, b) => a - b)
        element.dataset.frameIntervalP95 = (
          sorted[Math.floor(sorted.length * 0.95)] || 0
        ).toFixed(2)
        if (run.quality !== verdict.quality) {
          run.quality = verdict.quality
          run.sparks = []
          resize()
        }
        if (verdict.stop && run.phase === 'playing') {
          run.phase = 'unavailable'
          stop()
        }
        samples = []
        intervals = []
      }
      if (now - lastHud > 100 || run.phase !== 'playing') {
        audio.setHeat(run.enemies.some(e => e.kind === 'boss') ? 1 : 0)
        sync()
        lastHud = now
      }
      if (run.phase === 'playing') frame = requestAnimationFrame(tick)
      else stop()
    }
    const start = () => {
      if (run.phase === 'upgrade' || run.phase === 'bargain') return
      if (run.phase === 'ready' && run.mode === 'endless')
        chooseKit(run, chosenKit.current)
      audio.start()
      if (document.hidden) {
        run.phase = 'paused'
        sync()
        draw()
        return
      }
      if (
        !leaderboardRun.current &&
        run.mode === 'endless' &&
        LEADERBOARD_ENABLED
      ) {
        leaderboardRun.current = beginLeaderboardRun()
        setRankingEntry(leaderboardRun.current)
      }
      run.phase = 'playing'
      previous = 0
      keys.clear()
      sync()
      element.focus({ preventScroll: true })
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const pause = () => {
      keys.clear()
      if (run.phase !== 'playing') return
      run.phase = 'paused'
      stop()
      sync()
      draw()
    }
    const act = move => {
      if (!move(run, steering())) return
      listen()
      sync()
    }
    const remedy = id => {
      if (!chooseRemedy(run, id)) return
      listen()
      sync()
      draw()
      if (run.phase === 'playing') start()
    }
    const upgrade = id => {
      if (!chooseUpgrade(run, id)) return
      sync()
      draw()
      if (run.phase === 'playing') start()
    }
    const onKeyDown = event => {
      if (rankingDialog.current?.open) return
      if (event.target.closest?.('input, textarea, [contenteditable="true"]'))
        return
      if (event.code === 'Space' && run.phase !== 'playing') {
        // Space rolls; elsewhere it only presses buttons, and never scrolls.
        if (hasty() || !event.target.closest?.('button, summary')) {
          event.preventDefault()
          return
        }
      }
      if (
        ['upgrade', 'bargain'].includes(run.phase) &&
        event.repeat &&
        /^(Enter|Space|Digit[123])$/.test(event.code)
      ) {
        event.preventDefault()
        return
      }
      if (event.code === 'KeyP' && !event.repeat) {
        event.preventDefault()
        if (run.phase === 'playing') pause()
        else if (run.phase === 'paused') start()
        return
      }
      if (
        run.phase === 'playing' &&
        /^(Space|Shift|KeyE|KeyJ)/.test(event.code)
      ) {
        event.preventDefault()
        if (!event.repeat) act(/^(KeyE|KeyJ)/.test(event.code) ? release : roll)
        return
      }
      const deciding = run.phase === 'bargain' ? 'upgrade' : run.phase
      if (
        handleMovementKey(event, deciding, {
          move: code => {
            keys.add(code)
            taps.add(code)
          },
          select: direction => {
            const choices = Array.from(
              panel.current.querySelectorAll('.survivors-choices button')
            )
            if (!choices.length) return
            const current = choices.indexOf(document.activeElement)
            const next =
              current < 0
                ? 0
                : (current + direction + choices.length) % choices.length
            choices[next].focus({ preventScroll: true })
          }
        })
      )
        return
      if (run.phase === 'upgrade' && /^Digit[123]$/.test(event.code)) {
        event.preventDefault()
        const choice = run.choices[Number(event.code.slice(-1)) - 1]
        if (choice && !event.repeat) upgrade(choice.id)
      } else if (run.phase === 'bargain' && /^Digit[123]$/.test(event.code)) {
        event.preventDefault()
        if (!event.repeat)
          remedy(run.bargain[Number(event.code.slice(-1)) - 1]?.id || null)
      }
    }
    const onKeyUp = event => {
      keys.delete(event.code)
      if (event.code === 'Space' && run.phase !== 'playing' && hasty())
        event.preventDefault()
    }
    const onVisibility = () => {
      if (document.hidden) pause()
    }
    actions.current = {
      start,
      pause,
      remedy,
      roll: () => act(roll),
      release: () => act(release),
      lean: (x, y) => {
        lean.x = x
        lean.y = y
      },
      sound: () => setSound(audio.toggle()),
      restart: () => {
        stop()
        run = createRun(undefined, challenge.current ? 'endless' : 'intro')
        leaderboardRun.current = null
        setRankingEntry(null)
        run.phase = 'ready'
        samples = []
        intervals = []
        slowWindows = 0
        start()
      },
      upgrade,
      // Taps land where the skill buttons were a moment ago.
      tap: action => {
        if (!hasty() || !window.matchMedia('(pointer: coarse)').matches)
          action()
      },
      reroll: () => {
        if (rerollUpgrades(run)) {
          sync()
          draw()
        }
      }
    }
    const root = panel.current
    root.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', onVisibility)
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    const visibility = new IntersectionObserver(
      entries => {
        if (entries[0].intersectionRatio < 0.45) pause()
      },
      { threshold: [0, 0.45] }
    )
    visibility.observe(element)
    resize()
    sync()
    return () => {
      stop()
      audio.close()
      actions.current = null
      observer.disconnect()
      visibility.disconnect()
      root.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])
  useEffect(() => {
    if (hud.phase !== 'playing') {
      const target =
        panel.current?.querySelector('[data-result-title]') ||
        (hud.phase === 'ready' &&
          panel.current?.querySelector('.survivors-primary')) ||
        panel.current?.querySelector('.survivors-overlay button')
      target?.focus({ preventScroll: true })
    }
  }, [hud.phase, hud.choices, hud.bargain])
  useEffect(() => {
    const dialog = rankingDialog.current
    if (!dialog) return
    if (rankingOpen && !dialog.open) {
      dialog.showModal()
    } else if (!rankingOpen && dialog.open) {
      dialog.close()
    }
  }, [rankingOpen])
  // A floating stick: wherever the thumb lands is the centre.
  const stickDown = event => {
    if (event.pointerType === 'mouse' || hud.phase !== 'playing') return
    setTouch(true)
    event.currentTarget.setPointerCapture?.(event.pointerId)
    const rect = event.currentTarget.getBoundingClientRect()
    stick.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY
    }
    const base = panel.current.querySelector('.survivors-stick')
    if (base) {
      base.style.left = `${event.clientX - rect.left}px`
      base.style.top = `${event.clientY - rect.top}px`
      base.style.opacity = '1'
    }
  }
  const stickMove = event => {
    const start = stick.current
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y
    const length = Math.hypot(dx, dy)
    const reach = Math.min(1, length / 44)
    const x = length > 7 ? (dx / length) * reach : 0,
      y = length > 7 ? (dy / length) * reach : 0
    actions.current?.lean(x, y)
    const knob = panel.current.querySelector('.survivors-stick i')
    if (knob) knob.style.transform = `translate(${x * 34}px, ${y * 34}px)`
  }
  const stickUp = event => {
    if (stick.current?.id !== event.pointerId) return
    stick.current = null
    actions.current?.lean(0, 0)
    const base = panel.current?.querySelector('.survivors-stick')
    if (!base) return
    base.style.opacity = '0'
    base.firstChild.style.transform = 'none'
  }
  const openRankings = () => {
    actions.current?.pause()
    setRankingOpen(true)
  }
  const time = `${String(Math.floor(hud.time / 60)).padStart(2, '0')}:${String(hud.time % 60).padStart(2, '0')}`
  const build = UPGRADES.filter(u => hud.upgrades[u.id])
  const choiceLevel = hud.level - Math.max(0, hud.pendingUpgrades - 1)
  return (
    <div
      ref={panel}
      className='medium-survivors'
      data-phase={hud.phase}
      data-mode={hud.mode}
      data-touch={touch || undefined}
    >
      <div className='survivors-heading'>
        <div>
          <span className='survivors-kicker'>
            {hud.mode === 'endless'
              ? `ENDLESS / WAVE ${hud.wave}`
              : 'FIRST NIGHT / 60 SECONDS'}
          </span>
          <h2>
            棘夜 <span>QUILL SURVIVORS</span>
          </h2>
        </div>
        <button
          type='button'
          className='survivors-ranking-button survivors-sound'
          aria-pressed={sound}
          onClick={() => actions.current?.sound()}
        >
          声音 <small>{sound ? '开' : '关'}</small>
        </button>
        {LEADERBOARD_ENABLED && (
          <button
            type='button'
            className='survivors-ranking-button'
            aria-haspopup='dialog'
            onClick={openRankings}
          >
            排行榜 <small>TOP 20</small>
          </button>
        )}
      </div>
      {LEADERBOARD_ENABLED && hud.phase === 'ready' && (
        <p className='survivors-ranking-note'>
          {hud.mode === 'endless'
            ? '本局参与无限挑战，结束后可填写昵称上传成绩。'
            : '通关后解锁无限挑战排行榜。首次一分钟关卡不计排名。'}
        </p>
      )}
      <div className={`survivors-arena${showResult ? ' has-result' : ''}`}>
        <canvas
          ref={canvas}
          tabIndex={0}
          aria-label='刺猬生存战场，用 WASD 或方向键移动，自动攻击，空格翻滚，E 炸毛，P 暂停，Esc 返回博客'
          onPointerDown={stickDown}
          onPointerMove={stickMove}
          onPointerUp={stickUp}
          onPointerCancel={stickUp}
          onLostPointerCapture={stickUp}
        />
        <span className='survivors-stick' aria-hidden='true'>
          <i />
        </span>
        <div className='survivors-hud' aria-label='游戏状态'>
          <div
            className='survivors-stat survivors-health'
            aria-label={`生命 ${hud.hp}/${hud.maxHp}`}
          >
            <span>
              ♥ {hud.hp}
              {hud.shield ? ' ⬡' : ''}
              <small> / {hud.maxHp}</small>
            </span>
            <div className='survivors-health-track' aria-hidden='true'>
              <span style={{ width: `${(100 * hud.hp) / hud.maxHp}%` }} />
            </div>
          </div>
          <div
            className='survivors-stat survivors-clock'
            aria-label={`已生存 ${hud.time} 秒，${hud.mode === 'endless' ? '无限挑战' : '目标 60 秒'}`}
          >
            {time}
            <small>
              {hud.mode === 'endless' ? ` / ∞ · 第 ${hud.wave} 波` : ' / 01:00'}
            </small>
          </div>
          <div className='survivors-stat survivors-combat'>
            <span>
              击退 <b>{hud.kills}</b>
            </span>
            <button
              type='button'
              disabled={hud.phase !== 'playing'}
              onClick={() => actions.current?.pause()}
              aria-label='暂停游戏'
            >
              Ⅱ
            </button>
            <button
              type='button'
              className='survivors-exit'
              onClick={onClose}
              aria-label='退出游戏，返回个人信息'
            >
              退出 <span aria-hidden='true'>×</span>
            </button>
          </div>
        </div>
        <div className='survivors-xp-hud'>
          <span>LV.{String(hud.level).padStart(2, '0')}</span>
          <div
            className='survivors-xp'
            role='progressbar'
            aria-label='升级经验'
            aria-valuenow={Math.min(hud.xp, hud.nextXp)}
            aria-valuemax={hud.nextXp}
            aria-valuemin={0}
          >
            <span
              style={{
                width: `${Math.min(100, (hud.xp / hud.nextXp) * 100)}%`
              }}
            />
          </div>
          {hud.pickupValue > 0 && (
            <small className='survivors-pickup'>+{hud.pickupValue} XP</small>
          )}
          <small>
            {hud.xp} / {hud.nextXp}
          </small>
        </div>
        {hud.phase === 'playing' && (
          <div className='survivors-stage-notes'>
            {hud.boss && (
              <div className='survivors-boss'>
                <b>{hud.boss.name}</b>
                <i>
                  <span style={{ width: `${hud.boss.health * 100}%` }} />
                </i>
              </div>
            )}
            {hud.toast && (
              <p
                className='survivors-toast'
                data-tone={hud.toast.tone}
                role='status'
              >
                <b>{hud.toast.title}</b>
                {hud.toast.detail}
              </p>
            )}
          </div>
        )}
        {hud.combo >= 10 && hud.phase === 'playing' && (
          <p className='survivors-combo' aria-hidden='true'>
            <b>{hud.combo}</b> 连击
            {hud.combo >= 20 && (
              <small>
                经验 +{Math.min(5, Math.floor(hud.combo / 20)) * 10}%
              </small>
            )}
          </p>
        )}
        {hud.phase === 'playing' && (
          <div className='survivors-skills'>
            <button
              type='button'
              tabIndex={-1}
              className='survivors-burst'
              data-ready={hud.energy >= 100 || undefined}
              style={{ '--charge': `${hud.energy * 3.6}deg` }}
              aria-label={`炸毛，充能 ${hud.energy}%`}
              onPointerDown={event => {
                event.preventDefault()
                actions.current?.release()
              }}
            >
              <span>
                炸毛<small>{touch ? `${hud.energy}%` : 'E'}</small>
              </span>
            </button>
            <button
              type='button'
              tabIndex={-1}
              className='survivors-roll'
              data-ready={hud.rollReady || undefined}
              aria-label='翻滚'
              onPointerDown={event => {
                event.preventDefault()
                actions.current?.roll()
              }}
            >
              <span>
                翻滚<small>{touch ? '躲开' : '空格'}</small>
              </span>
            </button>
          </div>
        )}
        {hud.packet && hud.phase === 'playing' && (
          <span className='survivors-packet-note' role='status'>
            <b>{PACKETS[hud.packet].name}</b> {PACKETS[hud.packet].detail}
          </span>
        )}
        {hud.phase !== 'playing' && (
          <div className='survivors-overlay'>
            {hud.phase === 'ready' && (
              <>
                <svg
                  className='survivors-hero'
                  viewBox='0 0 16 16'
                  aria-label='奶白脸、棕色刺背的像素刺猬'
                  role='img'
                  shapeRendering='crispEdges'
                >
                  {HEDGEHOG.flatMap((row, y) =>
                    [...row].map((pixel, x) =>
                      HEDGEHOG_COLORS[pixel] ? (
                        <rect
                          key={`${x}-${y}`}
                          x={x}
                          y={y}
                          width='1'
                          height='1'
                          fill={HEDGEHOG_COLORS[pixel]}
                        />
                      ) : null
                    )
                  )}
                </svg>
                <p className='survivors-overlay-kicker'>
                  A SMALL HEDGEHOG. A LONG NIGHT.
                </p>
                <h3>
                  {hud.mode === 'endless'
                    ? '这次，看看能走多远。'
                    : '陪小刺猬散步一分钟。'}
                </h3>
                <p>
                  {hud.mode === 'endless'
                    ? '每分钟一位首领，共四位轮流来。带上一味药出门。'
                    : '飞刺会自动攻击，你只管走位。被围住就翻滚，翻滚时不会受伤；攒满了就炸毛。'}
                </p>
                {hud.mode === 'endless' && (
                  <div
                    className='survivors-kits'
                    role='radiogroup'
                    aria-label='带上哪一味'
                  >
                    {KITS.map(item => (
                      <button
                        key={item.id}
                        type='button'
                        role='radio'
                        aria-checked={kit === item.id}
                        aria-label={`${item.name}：${item.good}。${item.cost}`}
                        onClick={() => setKit(item.id)}
                      >
                        <strong>
                          {item.mark} {item.name}
                        </strong>
                        <span>{item.good}</span>
                        <em>{item.cost}</em>
                      </button>
                    ))}
                    {/* Phones show three names and the chosen one's terms. */}
                    <p className='survivors-kit-detail' aria-hidden='true'>
                      {KITS.find(item => item.id === kit)?.good}
                      <em>{KITS.find(item => item.id === kit)?.cost}</em>
                    </p>
                  </div>
                )}
                {hud.mode === 'endless' && best?.seconds > 0 && (
                  <p className='survivors-best'>
                    最好成绩 {formatSeconds(best.seconds)} · 击退 {best.kills}
                  </p>
                )}
                <button
                  type='button'
                  className='survivors-primary'
                  onClick={() => actions.current?.start()}
                >
                  出发 <span>↗</span>
                </button>
                {onSwitch && (
                  <button
                    type='button'
                    className='survivors-switch'
                    onClick={onSwitch}
                  >
                    换成跑道游戏「棘走」
                  </button>
                )}
              </>
            )}
            {hud.phase === 'upgrade' && (
              <>
                <p className='survivors-overlay-kicker'>
                  LEVEL {choiceLevel} / MAKE IT YOURS
                </p>
                <h3>
                  {hud.pendingUpgrades > 1
                    ? `连续升级 · 还可选择 ${hud.pendingUpgrades} 项`
                    : '长出一点新本事'}
                </h3>
                <p className='survivors-keys'>
                  方向键 / WASD 选择，Enter 确认；也可按 1 / 2 / 3。
                </p>
                <div className='survivors-choices'>
                  {hud.choices.map((choice, i) => (
                    <button
                      type='button'
                      key={choice.id}
                      className={choice.evolution ? 'survivors-evolution' : ''}
                      onClick={() =>
                        actions.current?.tap(() =>
                          actions.current.upgrade(choice.id)
                        )
                      }
                    >
                      <span className='survivors-choice-mark'>
                        {choice.mark}
                      </span>
                      <strong>{choice.name}</strong>
                      <span className='survivors-choice-rank'>
                        {choice.rank === 1 ? '新能力' : '强化'} · {choice.rank}
                        {Number.isFinite(choice.max) ? ` / ${choice.max}` : ''}
                      </span>
                      <span>{choice.detail}</span>
                      <small>0{i + 1}</small>
                    </button>
                  ))}
                </div>
                {hud.mode === 'endless' && (
                  <div className='survivors-upgrade-tools'>
                    <span>
                      能力 {hud.slots}/{BUILD_SLOTS} · LV.3 专精 / 5 元素 / 8
                      协同 / 12 进化
                    </span>
                    <button
                      type='button'
                      disabled={!hud.canReroll}
                      onClick={() => actions.current?.reroll()}
                    >
                      重抽 · 剩余 {hud.rerolls} 次
                    </button>
                  </div>
                )}
              </>
            )}
            {hud.phase === 'bargain' && (
              <>
                <p className='survivors-overlay-kicker'>FOLK REMEDY</p>
                <h3>首领留下两张偏方</h3>
                <p>喝下去有好处，也有代价，整晚有效。</p>
                <div className='survivors-choices survivors-remedies'>
                  {hud.bargain.map((item, i) => (
                    <button
                      type='button'
                      key={item.id}
                      onClick={() =>
                        actions.current?.tap(() =>
                          actions.current.remedy(item.id)
                        )
                      }
                    >
                      <span className='survivors-choice-mark'>{item.mark}</span>
                      <strong>{item.name}</strong>
                      <span>{item.good}</span>
                      <em>{item.cost}</em>
                      <small>0{i + 1}</small>
                    </button>
                  ))}
                  <button
                    type='button'
                    onClick={() =>
                      actions.current?.tap(() => actions.current.remedy(null))
                    }
                  >
                    <span className='survivors-choice-mark'>♡</span>
                    <strong>不喝，歇口气</strong>
                    <span>恢复 2 点生命</span>
                    <em>没有代价</em>
                    <small>0{hud.bargain.length + 1}</small>
                  </button>
                </div>
              </>
            )}
            {hud.phase === 'paused' && (
              <>
                <p className='survivors-overlay-kicker'>TAKE A BREATH</p>
                <h3>夜色替你等一会儿</h3>
                <p>
                  红线是冲锋，红圈会爆炸，黄环从缺口钻过去。
                  <br />
                  擦着弹幕翻滚，时间会慢下来一会儿。
                </p>
                <button
                  type='button'
                  className='survivors-primary'
                  onClick={() => actions.current?.start()}
                >
                  继续夜行 →
                </button>
              </>
            )}
            {hud.phase === 'won' && (
              <>
                <p className='survivors-overlay-kicker'>
                  SECRET CHAPTER UNLOCKED
                </p>
                <h3>恭喜通关！你发现了隐藏主题。</h3>
                <p>一分钟的散步，通往另一个世界。</p>
                {LEADERBOARD_ENABLED && (
                  <p>无限挑战排行榜已解锁，再次点击头像即可挑战。</p>
                )}
                <div
                  className='survivors-countdown'
                  role='status'
                  aria-live='polite'
                >
                  {reward.stage === 'countdown' ? (
                    <>
                      <strong>{reward.seconds}</strong>
                      <span>秒后开启隐藏主题</span>
                    </>
                  ) : reward.stage === 'loading' ? (
                    '正在展开另一个世界…'
                  ) : reward.stage === 'error' ? (
                    '奖励已保存，主题暂时没能打开。'
                  ) : (
                    '奖励已保存，可通过主题菜单再次开启。'
                  )}
                </div>
                {reward.stage === 'error' && (
                  <button
                    type='button'
                    className='survivors-primary'
                    onClick={reward.retry}
                  >
                    重试开启主题 ↗
                  </button>
                )}
                {reward.stage === 'saved' && (
                  <button
                    type='button'
                    className='survivors-primary'
                    onClick={onClose}
                  >
                    返回博客 →
                  </button>
                )}
              </>
            )}
            {showResult && (
              <SurvivorsResult
                result={rankingEntry.result}
                board={leaderboard}
                improved={improved}
                comboBest={hud.comboBest}
                onRestart={() => actions.current?.restart()}
                onClose={onClose}
                onDetails={openRankings}
              />
            )}
            {hud.phase === 'lost' && !showResult && (
              <>
                <p className='survivors-overlay-kicker'>
                  ANOTHER NIGHT, ANOTHER TRY
                </p>
                <h3>先回窝，暖一暖。</h3>
                <p>
                  生存 {time}
                  {hud.mode === 'endless'
                    ? ` · 第 ${hud.wave} 波 · 首领 ${hud.bosses} · 最高连击 ${hud.comboBest}`
                    : ` / ${RUN_SECONDS} 秒`}{' '}
                  · 击退 {hud.kills} · LV.
                  {hud.level}
                </p>
                {hud.mode === 'endless' && best?.seconds > 0 && (
                  <p className='survivors-best'>
                    {improved
                      ? '新的最好成绩！'
                      : `最好成绩 ${formatSeconds(best.seconds)}`}
                  </p>
                )}
                <div className='survivors-end-actions'>
                  <button
                    type='button'
                    className='survivors-primary'
                    onClick={() => actions.current?.restart()}
                  >
                    再出发一次 ↗
                  </button>
                  <button
                    type='button'
                    className='survivors-primary survivors-secondary'
                    onClick={onClose}
                  >
                    返回博客
                  </button>
                </div>
              </>
            )}
            {hud.phase === 'unavailable' && (
              <>
                <h3>今晚先歇一歇</h3>
                <p>当前设备运行不够流畅，回到文章里逛逛吧。</p>
                <button
                  type='button'
                  className='survivors-primary'
                  onClick={onClose}
                >
                  返回博客 →
                </button>
              </>
            )}
          </div>
        )}
      </div>
      {hud.mode === 'endless' && (
        <details className='survivors-build'>
          <summary>
            本局构筑 · 能力槽 {hud.slots}/{BUILD_SLOTS}{' '}
            <span>查看能力与进化条件</span>
          </summary>
          {build.length > 0 && (
            <div className='survivors-build-list'>
              {build.map(u => (
                <span key={u.id} title={u.detail}>
                  {u.mark} {u.name} <b>{hud.upgrades[u.id]}</b>
                </span>
              ))}
            </div>
          )}
          {hud.remedies.length > 0 && (
            <p className='survivors-build-note'>
              喝过的偏方：
              {hud.remedies
                .map(id => {
                  const item = REMEDIES.find(r => r.id === id)
                  return `${item.name}（${item.good}；${item.cost}）`
                })
                .join('，')}
            </p>
          )}
          <div className='survivors-evolution-guide'>
            {EVOLUTIONS.map(u => (
              <p key={u.id}>
                <strong>
                  {hud.upgrades[u.id] ? '已进化 · ' : 'LV.12 · '}
                  {u.name.replace('进化 · ', '')}
                </strong>
                <span>
                  {Object.entries(u.requires)
                    .map(
                      ([id, rank]) =>
                        `${UPGRADES.find(item => item.id === id).name} ${hud.upgrades[id] || 0}/${rank}`
                    )
                    .join(' ＋ ')}
                </span>
              </p>
            ))}
          </div>
          <p className='survivors-build-note'>
            最多选择 8
            种基础能力，进化与补给不占槽位。精英和药灯会留下药箱，打开就能免费强化已有的能力，凑齐条件时直接进化。微光停留
            12 秒会自动计入经验。
          </p>
        </details>
      )}
      <div className='survivors-footer'>
        {touch ? (
          <span>左边按住拖动走位，右边翻滚和炸毛。飞刺自动攻击。</span>
        ) : (
          <>
            <span>
              <kbd>W A S D</kbd> / <kbd>↑ ← ↓ →</kbd> 走位 · <kbd>空格</kbd>{' '}
              翻滚 · <kbd>E</kbd> 炸毛
            </span>
            <span>
              <kbd>1 2 3</kbd> 选择 · <kbd>P</kbd> 暂停 · <kbd>ESC</kbd> 返回
            </span>
          </>
        )}
      </div>
      {LEADERBOARD_ENABLED && (
        <dialog
          ref={rankingDialog}
          className='survivors-ranking-dialog'
          aria-labelledby='survivors-ranking-title'
          onCancel={event => {
            event.preventDefault()
            setRankingOpen(false)
          }}
          onClose={() => setRankingOpen(false)}
        >
          <div className='survivors-ranking-heading'>
            <div>
              <span className='survivors-ranking-kicker'>
                QUILL SURVIVORS / NIGHT RECORDS
              </span>
              <h3 id='survivors-ranking-title'>
                夜行榜<span>无限挑战</span>
              </h3>
            </div>
            <button
              type='button'
              className='survivors-ranking-close'
              onClick={() => setRankingOpen(false)}
              aria-label='关闭排行榜'
            >
              ×
            </button>
          </div>
          <p className='survivors-ranking-note'>
            {hud.mode !== 'endless'
              ? '通关首次一分钟关卡后，再次点击头像即可参加无限挑战。'
              : hud.phase === 'lost'
                ? '关闭榜单即可回到本局结算，选择上传或继续挑战。'
                : '看看谁走得更远，也为下一次夜行定个目标。'}
          </p>
          <SurvivorsLeaderboard board={leaderboard} />
        </dialog>
      )}
      <style jsx>{`
        .medium-survivors[data-mode='endless'] canvas {
          height: clamp(520px, 65vh, 660px);
        }
        .survivors-build {
          margin-top: 12px;
          padding: 12px 16px;
          border: 1px solid var(--line);
          font-size: 14px;
        }
        .survivors-build summary {
          cursor: pointer;
        }
        .survivors-build summary > span {
          color: var(--muted);
          margin-left: 16px;
        }
        .survivors-build-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 14px;
        }
        .survivors-build-list > span {
          padding: 5px 9px;
          border: 1px solid var(--line);
        }
        .survivors-evolution-guide {
          display: grid;
          gap: 10px;
          margin-top: 16px;
        }
        .survivors-evolution-guide p {
          display: flex;
          flex-wrap: wrap;
          gap: 8px 16px;
        }
        .survivors-evolution-guide span,
        .survivors-build-note {
          color: var(--muted);
        }
        .survivors-build-note {
          margin-top: 14px;
          line-height: 1.7;
        }
        .survivors-upgrade-tools {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          width: min(660px, 100%);
          margin-top: 16px;
          font-size: 14px;
        }
        .survivors-upgrade-tools > span {
          color: #b4c2ec;
        }
        .survivors-upgrade-tools button {
          border: 1px solid #cf2e26;
          padding: 8px 12px;
          white-space: nowrap;
        }
        .survivors-upgrade-tools button:disabled {
          opacity: 0.4;
        }
        .survivors-upgrade-tools button:focus-visible {
          outline: 2px solid #ffb3a8;
          outline-offset: 3px;
        }
        .survivors-choices button.survivors-evolution {
          border-color: #ffb3a8;
          background: #4a1f3c;
        }
        .survivors-choices button > .survivors-choice-rank {
          color: #ffb3a8;
          margin-bottom: 6px;
        }
        .survivors-xp-hud .survivors-pickup {
          color: #ffb3a8;
        }
        .survivors-countdown {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          min-height: 78px;
          margin: 14px 0;
          color: #ffffff;
        }
        .survivors-countdown strong {
          font: 700 58px/1 monospace;
        }
        .medium-survivors {
          margin: 6px 0 28px;
          padding: 18px 20px 14px;
          border-radius: 4px;
          background: var(--paper);
          color: var(--ink);
        }
        .survivors-overlay .survivors-best {
          color: #ffb3a8;
          font-weight: 700;
        }
        .survivors-packet-note {
          position: absolute;
          left: 50%;
          bottom: 54px;
          z-index: 2;
          transform: translateX(-50%);
          padding: 5px 14px;
          background: #ffffff;
          color: #14224f;
          font-size: 14px;
          white-space: nowrap;
          pointer-events: none;
        }
        .survivors-packet-note b {
          color: #cf2e26;
        }
        .survivors-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 0 0 14px;
        }
        .survivors-kicker {
          color: var(--muted);
          font: 13px monospace;
          letter-spacing: 0.04em;
        }
        .survivors-ranking-button {
          flex-shrink: 0;
          padding: 9px 13px;
          border: 1px solid var(--line);
          border-radius: 5px;
          background: transparent;
          color: var(--ink);
          font-size: 13px;
          cursor: pointer;
        }
        .survivors-ranking-button small {
          margin-left: 8px;
          color: var(--muted);
          font: 13px monospace;
        }
        .survivors-ranking-button:hover,
        .survivors-ranking-button:focus-visible {
          background: var(--wash);
          outline: 1px solid currentColor;
          outline-offset: 3px;
        }
        .survivors-ranking-note {
          margin: 0 0 14px;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.7;
        }
        .survivors-ranking-dialog {
          width: min(700px, calc(100vw - 32px));
          max-height: calc(100dvh - 48px);
          margin: auto;
          padding: 28px;
          border: 1px solid var(--line);
          border-top: 3px solid var(--accent);
          border-radius: 16px;
          background: var(--paper);
          color: var(--ink);
          box-shadow: 0 24px 80px #0004;
          overflow: auto;
        }
        .survivors-ranking-dialog::backdrop {
          background: #17151f88;
          backdrop-filter: blur(5px);
        }
        .survivors-ranking-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 12px;
        }
        .survivors-ranking-heading h3 {
          margin: 0;
          font-family: inherit;
          font-size: 28px;
          font-weight: 500;
        }
        .survivors-ranking-heading h3 span {
          margin-left: 12px;
          font-family: inherit;
          font-size: 13px;
          color: var(--muted);
        }
        .survivors-ranking-kicker {
          display: block;
          margin-bottom: 8px;
          color: var(--accent);
          font: 13px monospace;
          letter-spacing: 0.04em;
        }
        .survivors-ranking-close {
          display: grid;
          place-items: center;
          width: 34px;
          height: 34px;
          border: 1px solid var(--line);
          border-radius: 50%;
          color: var(--muted);
          background: var(--wash);
          font: 22px/1 sans-serif;
          cursor: pointer;
        }
        .survivors-ranking-close:hover {
          color: var(--accent);
          border-color: var(--accent);
        }
        .survivors-arena.has-result canvas {
          height: clamp(500px, 60vh, 580px);
        }
        .survivors-arena.has-result .survivors-overlay {
          overflow-y: auto;
        }
        .survivors-heading h2 {
          font:
            500 23px 'Noto Sans SC',
            sans-serif;
          margin-top: 3px;
        }
        .survivors-heading h2 span {
          margin-left: 10px;
          color: var(--muted);
          font: 13px monospace;
          letter-spacing: 0.04em;
        }
        .survivors-hud {
          position: absolute;
          z-index: 3;
          top: 12px;
          left: 12px;
          right: 12px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          pointer-events: none;
          color: #f2f6ff;
          font: 12px monospace;
          font-variant-numeric: tabular-nums;
        }
        .survivors-stat {
          padding: 8px 11px;
          background: #0a1533e8;
          border: 1px solid #6f8bd666;
        }
        .survivors-hud small {
          color: #aebcea;
          font-size: 13px;
        }
        .survivors-health {
          color: #ffb3a8;
          min-width: 92px;
        }
        .survivors-health-track {
          height: 3px;
          margin-top: 6px;
          background: #2b3f7d;
        }
        .survivors-health-track span {
          display: block;
          height: 100%;
          background: #ff7f72;
          transition: width 120ms;
        }
        .survivors-clock {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          font-size: 19px;
          letter-spacing: 0.04em;
        }
        .survivors-combat {
          display: flex;
          gap: 15px;
          align-items: center;
          padding: 4px 5px 4px 11px;
        }
        .survivors-combat b {
          font-weight: 400;
          color: #ffffff;
        }
        .survivors-hud button {
          pointer-events: auto;
          width: 30px;
          height: 30px;
          color: #f2f6ff;
          border: 1px solid #6f8bd688;
          cursor: pointer;
        }
        .survivors-hud .survivors-exit {
          width: auto;
          min-width: 58px;
          padding: 0 9px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
        }
        .survivors-hud button:not(:disabled):is(:hover, :focus-visible) {
          background: #2b3f7d;
          outline: 1px solid #ffffff;
          outline-offset: 2px;
        }
        .survivors-end-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
        }
        .survivors-end-actions .survivors-secondary {
          justify-content: center;
          background: transparent;
        }
        .survivors-hud button:disabled {
          opacity: 0.3;
          cursor: default;
        }
        .survivors-xp-hud {
          position: absolute;
          z-index: 3;
          bottom: 12px;
          left: 12px;
          right: 12px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 10px;
          background: #0a1533d9;
          color: #c9d8ff;
          pointer-events: none;
          font: 13px monospace;
        }
        .survivors-xp-hud small {
          color: #aebcea;
          min-width: 42px;
          text-align: right;
        }
        .survivors-xp {
          flex: 1;
          height: 5px;
          background: #25376f;
        }
        .survivors-xp span {
          display: block;
          height: 100%;
          background: #9fe0d6;
          transition: width 150ms linear;
        }
        .survivors-arena {
          position: relative;
          background: #0d1a40;
          overflow: hidden;
        }
        canvas {
          display: block;
          width: 100%;
          height: clamp(390px, 48vh, 480px);
          outline: none;
          image-rendering: pixelated;
        }
        canvas:focus-visible {
          box-shadow: inset 0 0 0 1px #9db7ff;
        }
        .survivors-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          z-index: 2;
          padding: 70px 22px 48px;
          overflow-y: auto;
          background: #0d1a40ed;
          color: #f2f6ff;
          text-align: center;
        }
        .survivors-hero {
          width: 72px;
          height: 72px;
          margin-bottom: 8px;
        }
        .survivors-overlay-kicker {
          font: 13px monospace !important;
          letter-spacing: 0.04em;
          color: #9db2ec !important;
          margin: 0 0 12px !important;
        }
        .survivors-overlay h3 {
          font:
            500 26px 'Noto Sans SC',
            sans-serif;
          letter-spacing: 0.04em;
        }
        .survivors-overlay p {
          font-size: 14px;
          color: #b4c2ec;
          margin: 12px 0 0;
        }
        .survivors-primary {
          display: flex;
          justify-content: space-between;
          gap: 38px;
          min-width: 150px;
          padding: 11px 20px;
          margin-top: 24px;
          border: 1px solid #cf2e26;
          color: #f2f6ff;
          font-size: 13px;
          cursor: pointer;
          background: #cf2e26;
        }
        .survivors-primary:hover,
        .survivors-primary:focus-visible {
          background: #e04a40;
          outline: 1px solid #ffffff;
          outline-offset: 4px;
        }
        .survivors-choices {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          width: min(660px, 100%);
          gap: 12px;
          margin-top: 22px;
        }
        .survivors-choices button {
          position: relative;
          padding: 16px;
          background: #182a63;
          border: 1px solid #4a66ad;
          text-align: left;
          cursor: pointer;
          transition: transform 100ms;
        }
        .survivors-choices button:hover,
        .survivors-choices button:focus-visible {
          transform: translateY(-4px);
          background: #233b85;
          outline: 1px solid #c9d8ff;
        }
        .survivors-choice-mark {
          display: block;
          color: #c9d8ff;
          font-size: 24px;
          margin-bottom: 12px;
        }
        .survivors-choices strong {
          display: block;
          font-size: 14px;
          font-weight: 500;
          margin-bottom: 6px;
        }
        .survivors-choices button > span:not(.survivors-choice-mark) {
          display: block;
          color: #b4c2ec;
          font-size: 14px;
          line-height: 1.6;
        }
        .survivors-choices small {
          position: absolute;
          right: 12px;
          top: 12px;
          color: #8fa3dd;
          font: 13px monospace;
        }
        .survivors-footer {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          color: var(--muted);
          font-size: 13px;
          padding-top: 12px;
        }
        kbd {
          font: 13px monospace;
        }
        .survivors-stage-notes {
          position: absolute;
          left: 50%;
          top: 62px;
          z-index: 2;
          display: grid;
          justify-items: center;
          gap: 8px;
          width: min(360px, calc(100% - 32px));
          transform: translateX(-50%);
          color: #f2f6ff;
          pointer-events: none;
        }
        .survivors-boss {
          width: 100%;
          text-align: center;
          font-size: 13px;
        }
        .survivors-boss i {
          display: block;
          height: 7px;
          margin-top: 4px;
          border: 1px solid #ffb3a8;
          background: #0a1533;
        }
        .survivors-boss i span {
          display: block;
          height: 100%;
          background: #ff6a5e;
          transition: width 120ms linear;
        }
        .survivors-toast {
          padding: 6px 14px;
          background: #0a1533e8;
          border-left: 4px solid #9db7ff;
          font-size: 14px;
          line-height: 1.5;
        }
        .survivors-toast b {
          margin-right: 8px;
        }
        .survivors-toast[data-tone='danger'] {
          border-color: #ff6a5e;
        }
        .survivors-toast[data-tone='gain'] {
          border-color: #ffd45e;
        }
        .survivors-combo {
          position: absolute;
          left: 14px;
          bottom: 62px;
          color: #ffd45e;
          font-size: 13px;
          pointer-events: none;
        }
        .survivors-combo b {
          font: 700 24px/1 monospace;
        }
        .survivors-combo small {
          display: block;
          margin-top: 2px;
          color: #c9d8ff;
          font-size: 13px;
        }
        .survivors-skills {
          position: absolute;
          right: 14px;
          bottom: 62px;
          z-index: 3;
          display: flex;
          align-items: flex-end;
          gap: 12px;
        }
        .survivors-skills button {
          display: grid;
          place-items: center;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          color: #dfe8ff;
          background: #14265c;
          border: 2px solid #6f8bd6;
          font-size: 14px;
          line-height: 1.25;
          opacity: 0.75;
          touch-action: none;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        .survivors-skills small {
          display: block;
          color: #aebcea;
          font-size: 12px;
        }
        .survivors-skills button[data-ready] {
          opacity: 1;
          color: #ffffff;
          border-color: #9ff0dc;
        }
        .survivors-skills .survivors-burst {
          border: 0;
          background: conic-gradient(
            #ffd45e var(--charge),
            #31457f var(--charge)
          );
        }
        .survivors-burst span {
          display: grid;
          place-content: center;
          width: calc(100% - 8px);
          height: calc(100% - 8px);
          border-radius: 50%;
          background: #14265c;
        }
        .survivors-burst[data-ready] span {
          background: #cf2e26;
        }
        .survivors-burst[data-ready] small {
          color: #ffffff;
        }
        [data-touch] .survivors-skills .survivors-roll {
          width: 82px;
          height: 82px;
          font-size: 16px;
        }
        [data-touch] .survivors-skills .survivors-burst {
          width: 72px;
          height: 72px;
          margin-bottom: 50px;
        }
        [data-touch] .survivors-skills {
          gap: 4px;
        }
        .survivors-stick {
          position: absolute;
          z-index: 1;
          width: 104px;
          height: 104px;
          margin: -52px 0 0 -52px;
          border: 2px solid #9db7ff66;
          border-radius: 50%;
          background: #9db7ff14;
          opacity: 0;
          pointer-events: none;
        }
        .survivors-stick i {
          position: absolute;
          left: 30px;
          top: 30px;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #ffffff66;
        }
        [data-touch][data-phase='playing'] canvas {
          touch-action: none;
        }
        .survivors-kits {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          width: min(660px, 100%);
          margin-top: 18px;
        }
        .survivors-kits button {
          padding: 12px 14px;
          border: 1px solid #4a66ad;
          background: #182a63;
          text-align: left;
          font-size: 14px;
          line-height: 1.6;
        }
        .survivors-kits button[aria-checked='true'] {
          border-color: #ffffff;
          background: #2145a8;
          box-shadow: inset 0 0 0 1px #ffffff;
        }
        .survivors-kits button:focus-visible {
          outline: 2px solid #ffb3a8;
          outline-offset: 2px;
        }
        .survivors-kits :is(strong, span, em) {
          display: block;
        }
        .survivors-kits strong {
          font-size: 15px;
        }
        .survivors-kits span {
          color: #dfe8ff;
        }
        .survivors-kits em,
        .survivors-choices em {
          display: block;
          color: #ffb3a8;
          font-size: 14px;
          font-style: normal;
          line-height: 1.6;
        }
        .survivors-kits .survivors-kit-detail {
          display: none;
        }
        .survivors-switch {
          margin-top: 14px;
          padding: 8px 12px;
          color: #c9d8ff;
          font-size: 14px;
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .survivors-sound {
          margin-left: auto;
        }
        @media (max-width: 600px) {
          .medium-survivors {
            padding: 12px 0 10px;
          }
          .survivors-heading {
            flex-wrap: wrap;
            gap: 8px;
            padding: 0 12px 12px;
          }
          .survivors-ranking-note,
          .survivors-footer {
            padding-right: 12px;
            padding-left: 12px;
          }
          .survivors-ranking-button {
            padding: 9px 10px;
          }
          .medium-survivors canvas,
          .medium-survivors[data-mode='endless'] canvas,
          .survivors-arena.has-result canvas {
            height: clamp(430px, 70svh, 640px);
          }
          .survivors-overlay {
            justify-content: flex-start;
            padding: 64px 14px 56px;
          }
          .survivors-overlay::before,
          .survivors-overlay::after {
            content: '';
            margin-block: auto;
          }
          .survivors-overlay > * {
            flex-shrink: 0;
          }
          .survivors-choices,
          .survivors-kits {
            grid-template-columns: 1fr;
            gap: 8px;
            margin-top: 14px;
          }
          .survivors-choices button {
            padding: 11px 14px 11px 50px;
          }
          .survivors-choice-mark {
            position: absolute;
            left: 15px;
            top: 12px;
          }
          .survivors-kits {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
          .survivors-kits button {
            min-height: 48px;
            padding: 9px 6px;
            text-align: center;
          }
          .survivors-kits button :is(span, em) {
            display: none;
          }
          .survivors-kits .survivors-kit-detail {
            display: block;
            grid-column: 1 / -1;
            min-height: 46px;
            margin: 2px 0 0;
            color: #dfe8ff;
            line-height: 1.6;
          }
          /* Between waves the counters stand still, so the choices get the
             room and the button that matters is never below the fold. */
          [data-phase='ready'] :is(.survivors-hud, .survivors-hero),
          :is([data-phase='ready'], [data-phase='upgrade'])
            :is(.survivors-xp-hud, .survivors-overlay-kicker, .survivors-keys) {
            display: none;
          }
          [data-phase='ready'] .survivors-overlay {
            padding: 20px 14px;
          }
          [data-phase='upgrade'] .survivors-overlay {
            padding-bottom: 16px;
          }
          .survivors-hero {
            width: 52px;
            height: 52px;
            margin-bottom: 0;
          }
          .survivors-hud {
            top: 8px;
            left: 8px;
            right: 8px;
          }
          .survivors-stat {
            padding: 6px 8px;
          }
          .survivors-health {
            min-width: 74px;
          }
          .survivors-clock {
            font-size: 15px;
          }
          .survivors-clock small,
          .survivors-combat > span,
          .survivors-exit {
            font-size: 0;
          }
          .survivors-combat {
            gap: 6px;
            padding: 2px;
          }
          .survivors-hud button {
            width: 40px;
            height: 40px;
            font-size: 16px;
          }
          .survivors-hud .survivors-exit {
            font-size: 0;
            min-width: 40px;
            justify-content: center;
            gap: 0;
          }
          .survivors-exit span {
            font-size: 22px;
          }
          .survivors-upgrade-tools {
            gap: 12px;
            margin-top: 10px;
            text-align: left;
          }
        }
        @media (max-width: 950px) {
          .survivors-hud {
            gap: 10px;
          }
          .survivors-heading h2 span {
            display: none;
          }
          .survivors-footer {
            flex-wrap: wrap;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </div>
  )
}
