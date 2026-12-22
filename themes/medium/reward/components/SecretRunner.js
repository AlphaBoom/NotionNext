import { useEffect, useRef, useState } from 'react'
import {
  comboFactor,
  compact,
  createRunner,
  jumpRunner,
  moveRunner,
  ROUTES,
  RUSH_BOSSES,
  STAGES,
  startFever,
  stepRunner,
  swipeLane,
  RUN_SECONDS
} from '../lib/hedgehogRunner'
import { createRushRenderer } from '../lib/runnerCanvas'
import { createAudio, soundEnabled } from '../lib/gameAudio'
import {
  RUNNER_UPGRADES,
  RUNNER_EVOLUTIONS,
  RUNNER_BUILD_SLOTS,
  runnerSlots,
  runnerChoiceLevel,
  canRerollRunner,
  chooseRunnerUpgrade,
  rerollRunner
} from '../lib/runnerUpgrades'
import { useVictoryReveal } from '../lib/useVictoryReveal'
import {
  formatSeconds,
  readRecords,
  saveRecord,
  saveTrophies
} from '../lib/gameRecords'

// Only what the page itself shows; the road is drawn straight from the run.
const snapshot = run => {
  const boss = run.items.find(item => item.type === 'boss' && !item.dead)
  return {
    phase: run.phase,
    mode: run.mode,
    time: run.time,
    lane: run.lane,
    lanes: run.lanes,
    hp: run.hp,
    maxHp: run.maxHp,
    shield: run.shield,
    power: run.power,
    kills: run.kills,
    score: run.score,
    bosses: run.bosses,
    felled: [...run.felled],
    level: run.level,
    xp: run.xp,
    nextXp: run.nextXp,
    stage: run.stage,
    route: run.route,
    fuel: Math.floor(run.fuel),
    fever: run.fever > 0,
    combo: run.combo,
    comboBest: run.comboBest,
    factor: comboFactor(run),
    toast: run.toast && { ...run.toast },
    boss: boss && {
      name: RUSH_BOSSES.find(b => b.type === boss.boss)?.name || '首领',
      health: Math.max(0, boss.hp / boss.maxHp)
    },
    pendingUpgrades: run.pendingUpgrades,
    choices: run.choices,
    rerolls: run.rerolls,
    upgrades: { ...run.upgrades },
    slots: runnerSlots(run),
    choiceLevel: runnerChoiceLevel(run),
    canReroll: canRerollRunner(run)
  }
}
const clock = seconds =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

export default function SecretRunner({
  onClose,
  onVictory,
  onSwitch,
  unlocked = false
}) {
  const panel = useRef(null),
    board = useRef(null),
    canvas = useRef(null),
    actions = useRef(null),
    build = useRef(null),
    gesture = useRef(null)
  const close = useRef(onClose),
    challenge = useRef(unlocked)
  close.current = onClose
  challenge.current = unlocked
  const [hud, setHud] = useState(() =>
    snapshot(createRunner(unlocked ? 'endless' : 'intro'))
  )
  const [sound, setSound] = useState(true)
  const [choiceReady, setChoiceReady] = useState(false)
  const [best, setBest] = useState(null)
  const [improved, setImproved] = useState(false)
  useEffect(() => {
    if (hud.phase === 'lost' && hud.mode === 'endless')
      setImproved(saveRecord('rush', { score: hud.score, seconds: hud.time }))
    if (['ready', 'lost'].includes(hud.phase)) setBest(readRecords().rush)
    // Only the moment a run starts or ends matters, not every frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hud.phase])
  useEffect(() => {
    if (hud.felled.length) saveTrophies(hud.felled)
    // One boss at a time is enough; the list itself is rebuilt every frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hud.felled.length])
  useEffect(() => {
    setChoiceReady(false)
    if (hud.phase !== 'upgrade') return
    const timer = setTimeout(() => setChoiceReady(true), 300)
    return () => clearTimeout(timer)
  }, [hud.phase, hud.pendingUpgrades, hud.choices])
  useEffect(() => {
    if (choiceReady)
      panel.current
        ?.querySelector('.runner-choice')
        ?.focus({ preventScroll: true })
  }, [choiceReady])
  const reward = useVictoryReveal(hud.phase, onVictory, () => close.current())

  useEffect(() => {
    let run = createRunner(challenge.current ? 'endless' : 'intro')
    let frame = 0,
      previous = 0,
      lastPaint = 0,
      inView = true,
      activeWindow = true,
      lastDecision = -Infinity,
      decisionAfter = 0,
      choiceSignature = ''
    const renderer = createRushRenderer(canvas.current)
    const audio = createAudio('rush')
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    setSound(soundEnabled())
    const draw = (elapsed = 0) => renderer?.draw(run, elapsed, motion?.matches)
    const resize = () => {
      const rect = canvas.current.getBoundingClientRect()
      renderer?.resize(rect.width, rect.height)
      draw()
    }
    const listen = () => {
      if (!run.cues?.length) return
      audio.play(run.cues)
      run.cues.length = 0
    }
    const sync = () => {
      const signature =
        run.phase === 'upgrade'
          ? `${run.pendingUpgrades}:${run.choices.map(u => u.id).join(',')}`
          : ''
      if (signature && signature !== choiceSignature)
        decisionAfter = performance.now() + 300
      choiceSignature = signature
      setHud(snapshot(run))
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      previous = 0
      gesture.current = null
      audio.stop()
    }
    const pause = () => {
      gesture.current = null
      if (run.phase !== 'playing') return
      run.phase = 'paused'
      stop()
      sync()
      draw()
    }
    const tick = now => {
      frame = 0
      if (run.phase !== 'playing') return
      const elapsed = previous ? (now - previous) / 1000 : 1 / 30
      previous = now
      stepRunner(run, elapsed)
      listen()
      draw(Math.min(0.1, elapsed))
      // The road redraws every frame; the words around it need far less.
      if (!lastPaint || now - lastPaint >= 100 || run.phase !== 'playing') {
        lastPaint = now
        audio.setHeat(
          run.fever > 0 || run.items.some(e => e.type === 'boss') ? 1 : 0
        )
        sync()
      }
      if (run.phase === 'playing') frame = requestAnimationFrame(tick)
      else stop()
    }
    const start = () => {
      if (
        document.hidden ||
        !inView ||
        !['ready', 'paused'].includes(run.phase)
      )
        return
      activeWindow = true
      if (build.current) build.current.open = false
      run.phase = 'playing'
      audio.start()
      // The start button is about to disappear; keep the keys on the game.
      panel.current?.focus({ preventScroll: true })
      previous = lastPaint = 0
      sync()
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const move = lane => {
      moveRunner(run, lane)
      sync()
    }
    const act = action => {
      if (!action(run)) return
      listen()
      sync()
    }
    const choose = id => {
      if (
        document.hidden ||
        performance.now() < decisionAfter ||
        performance.now() - lastDecision < 300
      )
        return
      if (!chooseRunnerUpgrade(run, id)) return
      lastDecision = performance.now()
      gesture.current = null
      if (run.phase === 'playing') {
        if (!inView || !activeWindow || build.current?.open)
          run.phase = 'paused'
        else {
          previous = lastPaint = 0
          audio.start()
          panel.current?.focus({ preventScroll: true })
          frame = requestAnimationFrame(tick)
        }
      }
      sync()
    }
    const reroll = () => {
      if (
        document.hidden ||
        performance.now() < decisionAfter ||
        performance.now() - lastDecision < 300
      )
        return
      if (!rerollRunner(run)) return
      lastDecision = performance.now()
      sync()
    }
    const onBlur = () => {
      activeWindow = false
      pause()
    }
    const onFocus = () => {
      activeWindow = true
    }
    const onVisibility = () => {
      if (document.hidden) {
        activeWindow = false
        pause()
      }
    }
    const onEscape = event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      if (!event.repeat) close.current()
    }
    const onKey = event => {
      if (run.phase === 'upgrade') {
        if (
          event.repeat &&
          ['Enter', ' ', '1', '2', '3', 'r', 'R'].includes(event.key)
        ) {
          event.preventDefault()
          return
        }
        if (['1', '2', '3'].includes(event.key)) {
          event.preventDefault()
          choose(run.choices[Number(event.key) - 1]?.id)
        } else if (event.key.toLowerCase() === 'r') {
          event.preventDefault()
          reroll()
        }
        return
      }
      if (
        event.key === ' ' &&
        run.phase !== 'playing' &&
        !event.target.closest?.('button, summary')
      ) {
        event.preventDefault()
      } else if (
        [' ', 'ArrowUp', 'w'].includes(event.key) &&
        run.phase === 'playing'
      ) {
        event.preventDefault()
        if (!event.repeat) act(jumpRunner)
      } else if (
        ['ArrowDown', 's'].includes(event.key) &&
        run.phase === 'playing'
      ) {
        event.preventDefault()
        if (!event.repeat) act(startFever)
      } else if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(event.key)) {
        event.preventDefault()
        move(run.lane + (['ArrowLeft', 'a'].includes(event.key) ? -1 : 1))
      } else if (event.key.toLowerCase() === 'p' && !event.repeat) {
        event.preventDefault()
        if (run.phase === 'playing') pause()
        else start()
      }
    }
    actions.current = {
      start,
      pause,
      move,
      step: direction => move(run.lane + direction),
      jump: () => act(jumpRunner),
      fever: () => act(startFever),
      sound: () => setSound(audio.toggle()),
      choose,
      reroll,
      restart: () => {
        stop()
        run = createRunner(challenge.current ? 'endless' : 'intro')
        lastDecision = -Infinity
        sync()
        start()
      }
    }
    const root = panel.current
    root.addEventListener('keydown', onKey)
    window.addEventListener('keydown', onEscape, true)
    window.addEventListener('blur', onBlur)
    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisibility)
    const observer = new IntersectionObserver(
      entries => {
        inView = entries[0].intersectionRatio >= 0.6
        if (!inView) pause()
      },
      { threshold: [0, 0.6] }
    )
    observer.observe(board.current)
    const sizing =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
    sizing?.observe(canvas.current)
    resize()
    sync()
    return () => {
      stop()
      audio.close()
      actions.current = null
      observer.disconnect()
      sizing?.disconnect()
      root.removeEventListener('keydown', onKey)
      window.removeEventListener('keydown', onEscape, true)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  function pointerDown(event) {
    if (
      hud.phase !== 'playing' ||
      event.isPrimary === false ||
      event.button !== 0 ||
      event.target.closest('button')
    )
      return
    const rect = event.currentTarget.getBoundingClientRect()
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lane: hud.lane,
      axis: null,
      rect
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }
  function pointerMove(event) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y
    if (!start.axis && Math.max(Math.abs(dx), Math.abs(dy)) >= 12) {
      start.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    }
    if (start.axis === 'y') {
      // Up jumps, down sprints. One flick, one move; sideways drift is ignored.
      if (!start.done && Math.abs(dy) >= 26) {
        start.done = true
        if (dy < 0) actions.current?.jump()
        else actions.current?.fever()
      }
      return
    }
    if (start.axis === 'x' && Math.abs(dx) >= 22) {
      if (event.cancelable) event.preventDefault()
      actions.current?.move(
        swipeLane(start.lane, dx, start.rect.width, hud.lanes)
      )
      // Keep dragging the same way to cross a second lane.
      if (Math.abs(dx) >= Math.max(74, start.rect.width * 0.24)) {
        start.lane = swipeLane(start.lane, dx, start.rect.width, hud.lanes)
        start.x = event.clientX
      }
    }
  }
  function pointerUp(event) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    if (
      !start.axis &&
      Math.hypot(event.clientX - start.x, event.clientY - start.y) < 16
    ) {
      actions.current?.move(
        Math.floor(
          (event.clientX - start.rect.left) / (start.rect.width / hud.lanes)
        )
      )
    }
    gesture.current = null
  }

  function cancelGesture(event) {
    if (gesture.current?.id === event.pointerId) gesture.current = null
  }

  const playing = hud.phase === 'playing'
  const upgrade = hud.phase === 'upgrade'
  const place = ['左', hud.lanes > 2 ? '中间' : '右', '右'][hud.lane]
  return (
    <div
      ref={panel}
      tabIndex={-1}
      className='medium-runner'
      data-phase={hud.phase}
      data-mode={hud.mode}
    >
      <div className='runner-heading'>
        <h2>
          棘走 <span>QUILL RUSH</span>
        </h2>
        <small>
          {hud.mode === 'intro' ? `${RUN_SECONDS} SECOND RUN` : 'ENDLESS RUSH'}
        </small>
        <button
          type='button'
          className='runner-sound'
          aria-pressed={sound}
          onClick={() => actions.current?.sound()}
        >
          声音{sound ? '开' : '关'}
        </button>
      </div>
      <div className='runner-hud' aria-label='跑道战斗状态'>
        <div>
          <strong aria-label={`生命 ${hud.hp}/${hud.maxHp}`}>
            ♥ {hud.hp}
            {hud.shield && <span aria-label='护盾就绪'> ⬡</span>}
          </strong>
          <small>击退 {hud.kills}</small>
        </div>
        <div className='runner-time'>
          {clock(hud.time)}
          {hud.mode === 'intro' && <small> / {clock(RUN_SECONDS)}</small>}
        </div>
        <button
          type='button'
          aria-label='暂停游戏'
          disabled={!playing}
          onClick={() => actions.current?.pause()}
        >
          Ⅱ
        </button>
        <button
          type='button'
          aria-label='退出游戏，返回个人信息'
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <div className='runner-power' aria-label={`当前火力 ${hud.power}`}>
        <span>
          火力 <b>{compact(hud.power)}</b>
        </span>
        <small>
          {hud.mode === 'endless'
            ? `${STAGES[hud.stage % STAGES.length].name} · ${hud.score} 分`
            : '自动射击'}
        </small>
      </div>

      {hud.mode === 'endless' && (
        <div className='runner-level'>
          <b>LV.{hud.level}</b>
          <progress
            max={hud.nextXp}
            value={hud.xp}
            aria-label={`等级 ${hud.level} 经验`}
          />
          <span>
            {Math.floor(hud.xp)} / {hud.nextXp}
          </span>
        </div>
      )}
      <div
        ref={board}
        className='runner-board'
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerCancel={cancelGesture}
        onLostPointerCapture={cancelGesture}
      >
        <canvas
          ref={canvas}
          className='runner-scene'
          role='img'
          aria-label={`刺猬在${place}跑道，火力 ${hud.power}，自动射击前方怪物`}
        />
        {playing && (
          <div className='runner-notes'>
            {hud.boss && (
              <div className='runner-boss'>
                <b>{hud.boss.name}</b>
                <i>
                  <span style={{ width: `${hud.boss.health * 100}%` }} />
                </i>
              </div>
            )}
            {hud.toast && (
              <p className='runner-toast' data-tone={hud.toast.tone}>
                <b>{hud.toast.title}</b> {hud.toast.detail}
              </p>
            )}
          </div>
        )}
        {playing && hud.combo >= 5 && (
          <p className='runner-combo' aria-hidden='true'>
            <b>{hud.combo}</b>
            <span>
              连击{hud.factor > 1 && ` ×${hud.factor}`}
              {hud.route === 'risk' && ` · ${ROUTES.risk.name}×2`}
            </span>
          </p>
        )}
        {hud.mode === 'intro' && (
          <progress
            className='runner-progress'
            max={RUN_SECONDS}
            value={hud.time}
            aria-label={`${RUN_SECONDS} 秒闯关进度`}
          />
        )}
        {!playing && (
          <div
            className={`runner-overlay${upgrade ? ' runner-upgrade-overlay' : ''}`}
          >
            {upgrade && (
              <>
                <div
                  className='runner-choice-heading'
                  role='status'
                  aria-live='polite'
                >
                  <span className='runner-eyebrow'>
                    LEVEL {hud.choiceLevel}
                  </span>
                  <h3>选一个，继续变强。</h3>
                  <p>
                    {hud.pendingUpgrades > 1
                      ? `还有 ${hud.pendingUpgrades} 次选择 · 战斗已暂停`
                      : '战斗已暂停 · 选好再出发'}
                  </p>
                </div>
                <div className='runner-choices' aria-label='选择强化'>
                  {hud.choices.map(choice => (
                    <button
                      key={`${hud.pendingUpgrades}-${choice.id}`}
                      type='button'
                      className={`runner-choice${choice.evolution ? ' runner-evolution' : ''}`}
                      disabled={!choiceReady}
                      onClick={() => actions.current?.choose(choice.id)}
                    >
                      <span className='runner-choice-mark' aria-hidden='true'>
                        {choice.mark}
                      </span>
                      <span>
                        <strong>{choice.name}</strong>
                        <small>{choice.detail}</small>
                      </span>
                      <em>
                        {choice.supply
                          ? '补给'
                          : choice.evolution
                            ? '进化'
                            : `${(hud.upgrades[choice.id] || 0) + 1}/${choice.max}`}
                      </em>
                    </button>
                  ))}
                </div>
                <button
                  type='button'
                  className='runner-reroll'
                  disabled={!choiceReady || !hud.canReroll}
                  onClick={() => actions.current?.reroll()}
                >
                  重抽 · 剩余 {hud.rerolls} 次
                </button>
              </>
            )}
            {hud.phase === 'ready' && (
              <>
                <span className='runner-eyebrow'>PICK A GATE. POWER UP.</span>
                <h3>
                  {hud.mode === 'intro'
                    ? '选扇门，火力翻倍。'
                    : '这次，冲多远？'}
                </h3>
                <p>
                  左右滑动换道，上滑跳过矮刺丛。
                  <br />
                  {hud.mode === 'intro'
                    ? '对着数字门连射，门上的数会往上涨。'
                    : '光点攒满后下滑狂奔，撞开一切。'}
                  <br />
                  {hud.mode === 'intro'
                    ? '跑满 30 秒就算过关。'
                    : '连击越高分越多，每段路尽头有首领。'}
                </p>
                {hud.mode === 'endless' && best?.score > 0 && (
                  <p className='runner-best'>
                    最好成绩 {best.score} 分 · {formatSeconds(best.seconds)}
                  </p>
                )}
                <button
                  className='runner-primary'
                  onClick={() => actions.current?.start()}
                >
                  开跑 ↗
                </button>
                {onSwitch && (
                  <button className='runner-return' onClick={onSwitch}>
                    换成夜行游戏「棘夜」
                  </button>
                )}
              </>
            )}
            {hud.phase === 'paused' && (
              <>
                <span className='runner-eyebrow'>TAKE A BREATH</span>
                <h3>休息一下，再开火。</h3>
                <p>准备好了，再继续前进。</p>
                <button
                  className='runner-primary'
                  onClick={() => actions.current?.start()}
                >
                  继续开跑 ↗
                </button>
              </>
            )}
            {hud.phase === 'lost' && (
              <>
                <span className='runner-eyebrow'>RUN COMPLETE</span>
                <h3>
                  {hud.mode === 'endless'
                    ? '本次远行，抵达这里。'
                    : '差一点，再来。'}
                </h3>
                <p>
                  坚持 {clock(hud.time)} · 击退 {hud.kills} 只怪物 · 最高连击{' '}
                  {hud.comboBest}
                </p>
                {hud.mode === 'endless' && best?.score > 0 && (
                  <p className='runner-best'>
                    {improved ? '新的最好成绩！' : `最好成绩 ${best.score} 分`}
                  </p>
                )}
                {hud.mode === 'endless' && (
                  <div className='runner-results' aria-label='本局成绩'>
                    <div>
                      <b>{hud.score}</b>
                      <span>得分</span>
                    </div>
                    <div>
                      <b>{hud.level}</b>
                      <span>等级</span>
                    </div>
                    <div>
                      <b>{hud.bosses}</b>
                      <span>击退首领</span>
                    </div>
                  </div>
                )}
                <button
                  className='runner-primary'
                  onClick={() => actions.current?.restart()}
                >
                  再跑一次 ↗
                </button>
              </>
            )}
            {hud.phase === 'won' && (
              <div role='status' aria-live='polite'>
                <span className='runner-eyebrow'>SECRET FOUND</span>
                <h3>冲过去了。还有个惊喜！</h3>
                <p>隐藏主题已解锁。</p>
                {reward.stage === 'countdown' && (
                  <>
                    <b className='runner-countdown'>{reward.seconds}</b>
                    <p>即将开启我的另一面</p>
                  </>
                )}
                {reward.stage === 'loading' && <p>正在打开另一面…</p>}
                {reward.stage === 'error' && (
                  <>
                    <p>主题暂时没加载好，解锁记录已保留。</p>
                    <button className='runner-primary' onClick={reward.retry}>
                      再试一次
                    </button>
                  </>
                )}
                {reward.stage === 'saved' && (
                  <p>以后也能点左下角「主题」切换。</p>
                )}
              </div>
            )}
            <button className='runner-return' onClick={onClose}>
              返回博客
            </button>
          </div>
        )}
      </div>
      <div className='runner-controls' aria-label='选择跑道'>
        <button
          type='button'
          aria-label='移到左边跑道'
          disabled={!playing}
          onPointerDown={event => event.preventDefault()}
          onClick={() => actions.current?.step(-1)}
        >
          ←
        </button>
        <button
          type='button'
          disabled={!playing}
          onPointerDown={event => event.preventDefault()}
          onClick={() => actions.current?.jump()}
        >
          跳
        </button>
        <button
          type='button'
          className='runner-fever'
          data-ready={hud.fuel >= 100 || undefined}
          data-active={hud.fever || undefined}
          style={{ '--fuel': `${hud.fever ? 100 : hud.fuel}%` }}
          disabled={!playing}
          onPointerDown={event => event.preventDefault()}
          onClick={() => actions.current?.fever()}
        >
          狂奔 <small>{hud.fever ? '冲！' : `${hud.fuel}%`}</small>
        </button>
        <button
          type='button'
          aria-label='移到右边跑道'
          disabled={!playing}
          onPointerDown={event => event.preventDefault()}
          onClick={() => actions.current?.step(1)}
        >
          →
        </button>
      </div>
      {hud.mode === 'endless' && (
        <details
          ref={build}
          className='runner-build'
          onToggle={event => {
            if (event.currentTarget.open) actions.current?.pause()
          }}
        >
          <summary>
            本局构筑{' '}
            <span>
              {hud.slots || 0}/{RUNNER_BUILD_SLOTS} · 查看能力与进化
            </span>
          </summary>
          <div className='runner-build-content'>
            {!Object.keys(hud.upgrades).length && (
              <p>击退敌人、穿过数字门获取经验，升级时选择能力。</p>
            )}
            {RUNNER_UPGRADES.filter(u => hud.upgrades[u.id]).map(u => (
              <p key={u.id}>
                <b>
                  {u.mark} {u.name} {u.supply ? '' : `Lv.${hud.upgrades[u.id]}`}
                </b>
                <span>{u.detail}</span>
              </p>
            ))}
            <h4>组合进化 · LV.10 起</h4>
            {RUNNER_EVOLUTIONS.map(u => (
              <p key={u.id}>
                <b>
                  {u.name}
                  {hud.upgrades[u.id] ? ' · 已进化' : ''}
                </b>
                <span>
                  {Object.entries(u.requires)
                    .map(
                      ([id, rank]) =>
                        `${RUNNER_UPGRADES.find(item => item.id === id).name} ${hud.upgrades[id] || 0}/${rank}`
                    )
                    .join(' ＋ ')}
                </span>
              </p>
            ))}
            <p>
              LV.3 专精 · LV.5 元素 · LV.8 协同
              <br />
              进化和补给不占槽位。首领奖励回血与重抽。
            </p>
          </div>
        </details>
      )}
      <p className='runner-hint'>
        {hud.mode === 'intro'
          ? '左右滑换道 · 上滑跳 · 飞刺自动发射'
          : '左右滑换道 · 上滑跳 · 下滑狂奔 · 踩小怪的头能连跳'}
      </p>
      <style jsx>{`
        .medium-runner {
          width: 100%;
          max-width: 480px;
          margin: auto;
          padding: 12px;
          color: #f2f6ff;
          background: #0f1f4d;
          outline: none;
          border: 1px solid #4a66ad;
          border-radius: 4px;
          font-family: 'Noto Sans SC', sans-serif;
        }
        .runner-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 0 2px 12px;
        }
        .runner-heading h2 {
          font-size: 20px;
          font-weight: 700;
        }
        .runner-heading h2 span {
          display: block;
          color: #b4c2ec;
          font: 12px monospace;
          letter-spacing: 0.04em;
        }
        .runner-heading > small {
          font: 12px monospace;
          color: #ffb3a8;
        }
        .runner-board {
          position: relative;
          overflow: hidden;
          height: clamp(320px, 54svh, 560px);
          border: 1px solid #6f8bd655;
          border-radius: 3px;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
        }
        /* Vertical flicks belong to the game only while it is running. */
        [data-phase='playing'] .runner-board {
          touch-action: none;
        }
        .runner-scene {
          display: block;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }
        .runner-notes {
          position: absolute;
          inset: 10px 10px auto;
          display: grid;
          justify-items: center;
          gap: 8px;
          pointer-events: none;
        }
        .runner-boss {
          width: min(280px, 100%);
          padding: 5px 10px 8px;
          background: #14224fe8;
          color: #ffffff;
          font-size: 13px;
          text-align: center;
        }
        .runner-boss i {
          display: block;
          height: 7px;
          margin-top: 4px;
          background: #3a4a86;
        }
        .runner-boss i span {
          display: block;
          height: 100%;
          background: #ff6a5e;
        }
        .runner-toast {
          padding: 5px 12px;
          background: #ffffff;
          border-left: 4px solid #2145a8;
          color: #14224f;
          font-size: 14px;
          line-height: 1.5;
        }
        .runner-toast[data-tone='danger'] {
          border-color: #cf2e26;
        }
        .runner-toast[data-tone='gain'] {
          border-color: #f0a51e;
        }
        .runner-combo {
          position: absolute;
          right: 10px;
          bottom: 12px;
          padding: 3px 9px;
          background: #14224fd9;
          color: #ffffff;
          text-align: right;
          pointer-events: none;
        }
        .runner-combo b {
          display: block;
          color: #ffd45e;
          font: 700 22px/1.1 monospace;
        }
        .runner-combo span {
          font-size: 13px;
        }
        .runner-sound {
          min-height: 36px;
          padding: 4px 10px;
          border: 1px solid #6f8bd666;
          color: #c9d8ff;
          font-size: 13px;
        }
        .runner-hud {
          position: relative;
          border-radius: 10px 10px 0 0;
          display: flex;
          align-items: center;
          gap: 4px;
          min-height: 53px;
          padding: 3px 5px 3px 10px;
          background: #0a1533ed;
          border-bottom: 1px solid #9db7ff44;
        }
        .runner-hud > div:first-child {
          min-width: 58px;
        }
        .runner-hud strong {
          color: #ffb3a8;
          font: 700 14px monospace;
        }
        .runner-hud small {
          display: block;
          font-size: 13px;
          color: #b4c2ec;
        }
        .runner-time {
          flex: 1;
          white-space: nowrap;
          font: 700 15px monospace;
        }
        .runner-time small {
          display: inline;
          font: 12px monospace;
        }
        .runner-hud button {
          flex: 0 0 44px;
          width: 44px;
          height: 44px;
          color: #f2f6ff;
          border: 1px solid #9db7ff55;
          border-radius: 9px;
          font-size: 22px;
          background: #233b85;
        }
        .runner-hud button:disabled {
          opacity: 0.35;
        }
        .runner-power {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 4px 12px;
          background: #0a1533ed;
          border-bottom: 1px solid #9db7ff33;
          font: 13px monospace;
          color: #b4c2ec;
          pointer-events: none;
        }
        .runner-power b {
          color: #ffffff;
          font-size: 16px;
        }
        .runner-power small {
          font-size: 13px;
        }
        .runner-progress {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 4px;
          border: 0;
          appearance: none;
          background: #20305f;
          color: #ff7f72;
        }
        .runner-progress::-webkit-progress-bar {
          background: #20305f;
        }
        .runner-progress::-webkit-progress-value {
          background: #ff7f72;
        }
        .runner-progress::-moz-progress-bar {
          background: #ff7f72;
        }
        .runner-overlay {
          position: absolute;
          inset: 0;
          touch-action: pan-y;
          display: flex;
          align-items: center;
          flex-direction: column;
          padding: 16px;
          text-align: center;
          background: #0c1840ed;
          overflow-y: auto;
        }
        .runner-overlay > * {
          flex-shrink: 0;
        }
        .runner-overlay::before,
        .runner-overlay::after {
          content: '';
          margin-block: auto;
        }
        .runner-eyebrow {
          font: 12px monospace;
          color: #ffb3a8;
          letter-spacing: 0.04em;
        }
        .runner-overlay h3 {
          font-size: clamp(18px, 5vw, 24px);
          font-weight: 700;
          margin: 10px 0;
          color: #ffffff;
        }
        .runner-overlay p {
          margin: 0 0 12px;
          font-size: 14px;
          line-height: 1.9;
          color: #c9d8ff;
        }
        .runner-overlay .runner-best {
          color: #ffb3a8;
          font-weight: 700;
        }
        .runner-primary {
          min-height: 46px;
          padding: 10px 24px;
          border-radius: 9px;
          color: #ffffff;
          background: #cf2e26;
          font-size: 14px;
          font-weight: 700;
        }
        .runner-return {
          min-height: 44px;
          padding: 10px 22px;
          color: #c9d8ff;
          font-size: 13px;
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .runner-countdown {
          display: block;
          font: 700 38px monospace;
          color: #ffffff;
        }
        .runner-controls {
          display: grid;
          grid-template-columns: 1fr 1fr 1.35fr 1fr;
          gap: 8px;
          margin-top: 10px;
        }
        .runner-controls button {
          min-height: 58px;
          border: 1px solid #6f8bd666;
          border-radius: 10px;
          font-size: 20px;
          color: #e6ecff;
          background: #1f3680;
          touch-action: manipulation;
        }
        .runner-controls button:active {
          background: #3c5cc0;
        }
        .runner-controls .runner-fever {
          font-size: 16px;
          background: linear-gradient(
            to right,
            #7a5410 var(--fuel),
            #1f3680 var(--fuel)
          );
        }
        .runner-controls .runner-fever small {
          display: block;
          font-size: 13px;
        }
        .runner-controls .runner-fever[data-ready],
        .runner-controls .runner-fever[data-active] {
          color: #14224f;
          background: #ffd45e;
        }
        .runner-controls button:disabled {
          opacity: 0.4;
        }
        .runner-hint {
          margin: 9px 0 0;
          text-align: center;
          font-size: 13px;
          color: #aebcea;
        }
        :global(#theme-medium) .medium-runner button:focus-visible {
          outline: 2px solid #ffffff;
          outline-offset: -4px;
          border-radius: 9px;
        }
        :global(#theme-medium) .runner-primary:hover {
          color: #ffffff;
        }
        :global(#theme-medium) .runner-return:hover {
          color: #ffffff;
        }
        :global(#theme-medium) .runner-controls button:hover,
        :global(#theme-medium) .runner-hud button:hover {
          color: #f2f6ff;
        }
        :global(#theme-medium)
          .runner-controls
          .runner-fever:is([data-ready], [data-active]):hover {
          color: #14224f;
        }
        .runner-level {
          display: flex;
          gap: 10px;
          align-items: center;
          padding: 9px 3px;
          font: 12px monospace;
          color: #c9d8ff;
        }
        .runner-level b {
          color: #ffffff;
          font-size: 14px;
        }
        .runner-level progress {
          flex: 1;
          min-width: 20px;
          width: 0;
          height: 6px;
          border: 0;
          appearance: none;
        }
        .runner-level progress::-webkit-progress-bar {
          background: #25376f;
          border-radius: 5px;
        }
        .runner-level progress::-webkit-progress-value {
          background: #d9b6f6;
          border-radius: 5px;
        }
        .runner-level progress::-moz-progress-bar {
          background: #d9b6f6;
        }
        .runner-upgrade-overlay {
          padding: 12px;
          background: #0c1840f7;
        }
        .runner-upgrade-overlay::before,
        .runner-upgrade-overlay::after {
          display: none;
        }
        .runner-choice-heading {
          width: 100%;
          text-align: left;
        }
        .runner-choice-heading h3 {
          font-size: 18px;
          margin: 4px 0;
        }
        .runner-choice-heading p {
          font-size: 13px;
          margin-bottom: 10px;
        }
        .runner-choices {
          display: grid;
          width: 100%;
          gap: 8px;
        }
        .runner-choice {
          display: flex;
          gap: 9px;
          align-items: center;
          min-height: 76px;
          width: 100%;
          padding: 10px;
          border: 1px solid #4a66ad;
          border-radius: 10px;
          color: #f2f6ff;
          background: #1f3680;
          text-align: left;
          touch-action: manipulation;
        }
        .runner-choice-mark {
          flex: 0 0 25px;
          font-size: 24px;
          color: #ffb3a8;
          text-align: center;
        }
        .runner-choice > span:nth-child(2) {
          flex: 1;
          min-width: 0;
        }
        .runner-choice strong {
          display: block;
          font-size: 15px;
          line-height: 1.4;
        }
        .runner-choice small {
          display: block;
          margin-top: 3px;
          font-size: 13px;
          color: #c3cff3;
          line-height: 1.5;
        }
        .runner-choice em {
          flex: 0 0 auto;
          color: #ffb3a8;
          font: 12px monospace;
        }
        .runner-evolution {
          border-color: #dfb9ff;
          background: #403656;
        }
        .runner-choice:disabled {
          opacity: 0.65;
        }
        .runner-reroll {
          margin-top: 8px;
          min-height: 44px;
          width: 100%;
          border: 1px solid #6f8bd6;
          border-radius: 9px;
          color: #e6ecff;
          font-size: 14px;
        }
        .runner-reroll:disabled {
          opacity: 0.4;
        }
        .runner-build {
          margin-top: 10px;
          border: 1px solid #6f8bd666;
          border-radius: 10px;
          background: #162a63;
        }
        .runner-build summary {
          min-height: 44px;
          padding: 12px;
          cursor: pointer;
          font-size: 14px;
        }
        .runner-build summary span {
          font-size: 13px;
          color: #b4c2ec;
          margin-left: 6px;
        }
        .runner-build-content {
          padding: 0 12px 10px;
        }
        .runner-build-content p {
          font-size: 14px;
          line-height: 1.6;
          margin: 10px 0;
        }
        .runner-build-content b,
        .runner-build-content span {
          display: block;
        }
        .runner-build-content span {
          color: #b4c2ec;
          font-size: 13px;
        }
        .runner-build-content h4 {
          border-top: 1px solid #6f8bd666;
          padding-top: 12px;
          margin-top: 14px;
          color: #dfb9ff;
          font-size: 14px;
        }
        .runner-results {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          width: 100%;
          margin-bottom: 18px;
        }
        .runner-results b,
        .runner-results span {
          display: block;
        }
        .runner-results b {
          font: 700 22px monospace;
          color: #ffffff;
        }
        .runner-results span {
          font-size: 13px;
          margin-top: 6px;
          color: #c9d8ff;
        }
        .medium-runner button:focus-visible,
        .runner-build summary:focus-visible {
          outline: 2px solid #ffffff;
          outline-offset: -3px;
        }
        .medium-runner button {
          -webkit-tap-highlight-color: transparent;
        }
        @media (max-width: 360px) {
          .medium-runner {
            padding: 8px;
          }
          .runner-heading > small {
            font-size: 13px;
          }
          .runner-time {
            font-size: 13px;
          }
          .runner-hud {
            padding-left: 6px;
          }
          .runner-choice-mark {
            display: none;
          }
        }
      `}</style>
    </div>
  )
}
