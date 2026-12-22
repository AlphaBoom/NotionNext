import { useEffect, useRef, useState } from 'react'
import SurvivorsLeaderboard from './SurvivorsLeaderboard'
import SurvivorsResult from './SurvivorsResult'
import { useSurvivorsLeaderboard } from '../lib/useSurvivorsLeaderboard'
import {
  beginLeaderboardRun,
  LEADERBOARD_ENABLED
} from '../lib/survivorsLeaderboard'
import { useVictoryReveal } from '../lib/useVictoryReveal'
import { formatSeconds, readRecords, saveRecord } from '../lib/gameRecords'
import { handleMovementKey } from '../lib/survivorsInput'
import {
  assessPerformance,
  chooseUpgrade,
  createRun,
  PACKETS,
  rerollUpgrades,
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

function snapshot(run) {
  return {
    phase: run.phase,
    mode: run.mode,
    wave: run.wave,
    bosses: run.bosses,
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
    boss: run.enemies.some(e => e.kind === 'boss' && e.hp > 0)
  }
}

export default function SecretSurvivors({
  onClose,
  onVictory,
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
  const [best, setBest] = useState(null)
  const [improved, setImproved] = useState(false)
  useEffect(() => {
    if (hud.phase === 'lost' && hud.mode === 'endless')
      setImproved(saveRecord('night', { seconds: hud.time, kills: hud.kills }))
    if (['ready', 'lost'].includes(hud.phase)) setBest(readRecords().night)
    // Only the moment a run starts or ends matters, not every frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hud.phase])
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
      setHud(snapshot(run))
      element.dataset.playerPosition = `${Math.round(run.player.x)},${Math.round(run.player.y)}`
      element.dataset.enemies = String(run.enemies.length)
      element.dataset.quality = run.quality
      element.dataset.frames = String(totalFrames)
    }
    const draw = () => renderer.draw(run, motion.matches)
    const resize = () => {
      const rect = element.getBoundingClientRect()
      width = rect.width
      height = rect.height
      renderer.resize(width, height, run.quality)
      draw()
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      previous = 0
      keys.clear()
      taps.clear()
    }
    function tick(now) {
      frame = 0
      if (run.phase !== 'playing') return
      const elapsed = previous ? (now - previous) / 1000 : 1 / 60
      if (previous) intervals.push(now - previous)
      previous = now
      const start = performance.now()
      const pressed = code => keys.has(code) || taps.has(code)
      stepRun(
        run,
        {
          x:
            Number(pressed('KeyD') || pressed('ArrowRight')) -
            Number(pressed('KeyA') || pressed('ArrowLeft')),
          y:
            Number(pressed('KeyS') || pressed('ArrowDown')) -
            Number(pressed('KeyW') || pressed('ArrowUp'))
        },
        elapsed,
        width,
        height
      )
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
        sync()
        lastHud = now
      }
      if (run.phase === 'playing') frame = requestAnimationFrame(tick)
      else stop()
    }
    const start = () => {
      if (run.phase === 'upgrade') return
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
      if (
        run.phase === 'upgrade' &&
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
        handleMovementKey(event, run.phase, {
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
      }
    }
    const onKeyUp = event => keys.delete(event.code)
    const onVisibility = () => {
      if (document.hidden) pause()
    }
    actions.current = {
      start,
      pause,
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
        panel.current?.querySelector('.survivors-overlay button')
      target?.focus({ preventScroll: true })
    }
  }, [hud.phase, hud.choices])
  useEffect(() => {
    const dialog = rankingDialog.current
    if (!dialog) return
    if (rankingOpen && !dialog.open) {
      dialog.showModal()
    } else if (!rankingOpen && dialog.open) {
      dialog.close()
    }
  }, [rankingOpen])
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
          aria-label='刺猬生存战场，用 WASD 或方向键移动，自动攻击，P 暂停，Esc 返回博客'
        />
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
        {hud.boss && hud.phase === 'playing' && (
          <span className='survivors-boss-warning'>夜巡者出现了</span>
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
                    ? '选择 8 种能力组成构筑。每 30 秒迎战精英，每分钟挑战首领；击败首领回血、吸取经验并补充一次重抽。'
                    : '移动躲开敌人，飞刺会自动攻击。拾起微光，选择新能力；白色药包是补给，记得去捡。'}
                </p>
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
                <p>方向键 / WASD 选择，Enter 确认；也可按 1 / 2 / 3。</p>
                <div className='survivors-choices'>
                  {hud.choices.map((choice, i) => (
                    <button
                      type='button'
                      key={choice.id}
                      className={choice.evolution ? 'survivors-evolution' : ''}
                      onClick={() => actions.current?.upgrade(choice.id)}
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
            {hud.phase === 'paused' && (
              <>
                <p className='survivors-overlay-kicker'>TAKE A BREATH</p>
                <h3>夜色替你等一会儿</h3>
                <p>
                  红色虚线是冲锋预警；橙色圆环是首领弹幕预警。
                  <br />
                  先横向躲开，再寻找突破口。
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
                    ? ` · 第 ${hud.wave} 波 · 首领 ${hud.bosses}`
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
            最多选择 8 种基础能力，进化与补给不占槽位。经验球停留 12
            秒或落在远处时自动计入经验；金色大微光包含更多经验。连续升级时战斗保持暂停。
          </p>
        </details>
      )}
      <div className='survivors-footer'>
        <span>
          <kbd>W A S D</kbd> / <kbd>↑ ← ↓ →</kbd> 移动 · 自动攻击
        </span>
        <span>
          拾取微光升级 · <kbd>1 2 3</kbd> 选择强化 · <kbd>P</kbd> 暂停 ·{' '}
          <kbd>ESC</kbd> 返回
        </span>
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
        .survivors-boss-warning {
          position: absolute;
          left: 50%;
          top: 66px;
          transform: translateX(-50%);
          color: #ffb3a8;
          font-size: 13px;
          letter-spacing: 0.04em;
          pointer-events: none;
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
