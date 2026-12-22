import { HEDGEHOG, HEDGEHOG_COLORS } from './hedgehogSprite'
import {
  compact,
  gateLabel,
  JUMP_SECONDS,
  PLAYER_LINE,
  ROUTES,
  STAGES
} from './hedgehogRunner'

// The morning side of the medicine bag: paper sky, blue print, red stamps.
// One palette per stretch of road.
const PALETTES = [
  {
    sky: '#eef3ff',
    far: '#c9d8ff',
    land: '#a9c0f5',
    road: '#5877cf',
    lane: '#6d8ade',
    line: '#ffffff',
    ink: '#14224f'
  },
  {
    sky: '#fff1ee',
    far: '#ffcfc6',
    land: '#f2a99c',
    road: '#8d5f86',
    lane: '#a5729b',
    line: '#ffe9e4',
    ink: '#3a1730'
  },
  {
    sky: '#1a2452',
    far: '#2d3c7d',
    land: '#141d44',
    road: '#33448c',
    lane: '#4055a6',
    line: '#ffd45e',
    ink: '#070d26'
  },
  {
    sky: '#e6f6f3',
    far: '#a9dcd3',
    land: '#74bfb5',
    road: '#4d7f94',
    lane: '#5f94a9',
    line: '#f1fffb',
    ink: '#0e2f3a'
  }
]

const BUG = [
  '00100000000100',
  '00010000001000',
  '00022222222000',
  '00222222222200',
  '02233222233220',
  '02231222213220',
  '02222222222220',
  '02222111122220',
  '02222222222220',
  '00222222222200',
  '02200220022020'
]
const HORNED = [
  '30000000000003',
  '33000000000033',
  '03322222222330',
  '00222222222200',
  '02213222231220',
  '02211222211220',
  '22222222222222',
  '22221111112222',
  '22222222222222',
  '02222222222220',
  '02200220022020'
]
const FROG = [
  '00330000003300',
  '03133000033130',
  '03333222233330',
  '00222222222200',
  '02222222222220',
  '02211111111220',
  '02222222222220',
  '32222222222223',
  '33022000022033',
  '30330000003303'
]
const CANNON = [
  '00000333300000',
  '00003333330000',
  '00003311330000',
  '00003311330000',
  '00022222222000',
  '00222222222200',
  '02213222231220',
  '02222222222220',
  '02222111122220',
  '00222222222200',
  '03300330033030'
]
const GOLEM = [
  '0033330000333300',
  '0333333003333330',
  '0333322222233330',
  '0033222222223300',
  '0022222222222200',
  '0222332222332220',
  '0222132222312220',
  '0222222222222220',
  '3222211111122223',
  '3322212121222233',
  '3322222222222233',
  '0022222222222200',
  '0033300000033300'
]
const LOOKS = {
  normal: [BUG, { 1: '#14224f', 2: '#7f6bc9', 3: '#ffffff' }],
  armored: [HORNED, { 1: '#14224f', 2: '#8e4a78', 3: '#e9c7d8' }],
  charger: [HORNED, { 1: '#3a0b0b', 2: '#ef5a4c', 3: '#ffe3a3' }],
  hopper: [FROG, { 1: '#10351f', 2: '#4fae74', 3: '#d6ffe2' }],
  shooter: [CANNON, { 1: '#14224f', 2: '#c78a2f', 3: '#53608f' }],
  elite: [GOLEM, { 1: '#ffffff', 2: '#5a3a9a', 3: '#ffd45e' }],
  hammer: [GOLEM, { 1: '#ffffff', 2: '#b3261f', 3: '#4a5fa8' }],
  roller: [GOLEM, { 1: '#14224f', 2: '#8b7a63', 3: '#d9cbb2' }],
  weaver: [FROG, { 1: '#2a1140', 2: '#a36fe0', 3: '#ffe49a' }],
  conductor: [HORNED, { 1: '#ffffff', 2: '#1c2a5e', 3: '#ff6a5e' }]
}
const FLASH = { 1: '#ffffff', 2: '#ffffff', 3: '#ffffff' }

function sprite(rows, colors) {
  const canvas = document.createElement('canvas')
  canvas.width = rows[0].length
  canvas.height = rows.length
  const ctx = canvas.getContext('2d')
  rows.forEach((row, y) =>
    [...row].forEach((pixel, x) => {
      if (!colors[pixel]) return
      ctx.fillStyle = colors[pixel]
      ctx.fillRect(x, y, 1, 1)
    })
  )
  return canvas
}

const HORIZON = 0.2
/** Road distance 0…1 becomes a height on screen and a size. */
const depth = y => {
  const t = Math.max(0, y + 0.08) / 1.08
  return { drop: t ** 1.55, scale: 0.3 + 0.78 * t ** 1.25 }
}

export function createRushRenderer(canvas) {
  let ctx = null
  try {
    ctx = canvas.getContext('2d', { alpha: false })
  } catch {
    /* Handled below. */
  }
  if (!ctx) return null
  const hero = sprite(HEDGEHOG, HEDGEHOG_COLORS)
  const looks = Object.fromEntries(
    Object.entries(LOOKS).map(([type, [rows, colors]]) => [
      type,
      {
        image: sprite(rows, colors),
        flash: sprite(rows, FLASH),
        ratio: rows.length / rows[0].length
      }
    ])
  )
  let width = 320,
    height = 420,
    ratio = 1,
    x = 1,
    clock = 0,
    travelled = 0

  const place = (lane, y, lanes) => {
    const { drop, scale } = depth(y)
    const road = Math.min(width * 1.02, height * 0.95)
    return {
      x: width / 2 + ((lane - (lanes - 1) / 2) * road * scale) / lanes,
      y: height * (HORIZON + (1 - HORIZON) * drop),
      scale: (scale * road) / 330,
      lane: (road * scale) / lanes
    }
  }
  const label = (text, tx, ty, size, fill, stroke, weight = 800) => {
    ctx.font = `${weight} ${Math.max(9, Math.round(size))}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if (stroke) {
      ctx.lineJoin = 'round'
      ctx.lineWidth = Math.max(3, size * 0.22)
      ctx.strokeStyle = stroke
      ctx.strokeText(text, tx, ty)
    }
    ctx.fillStyle = fill
    ctx.fillText(text, tx, ty)
  }
  // A quadrilateral covering part of one lane, following the perspective.
  const strip = (lane, from, to, lanes, inset = 0) => {
    const a = place(lane, from, lanes),
      b = place(lane, to, lanes)
    ctx.beginPath()
    ctx.moveTo(a.x - a.lane * (0.5 - inset), a.y)
    ctx.lineTo(a.x + a.lane * (0.5 - inset), a.y)
    ctx.lineTo(b.x + b.lane * (0.5 - inset), b.y)
    ctx.lineTo(b.x - b.lane * (0.5 - inset), b.y)
    ctx.closePath()
  }

  const drawGate = (gate, run) => {
    const at = place(gate.lane, gate.y, run.lanes)
    const w = at.lane * 0.92,
      h = 50 * at.scale
    const bad = gate.value < 0 || gate.operation === 'blood'
    const face =
      gate.operation === 'route'
        ? { calm: '#1d7f86', risk: '#cf2e26', secret: '#6a45b8' }[gate.value]
        : bad
          ? '#cf2e26'
          : gate.operation === 'multiply'
            ? '#2145a8'
            : gate.operation === 'mystery'
              ? '#6a45b8'
              : '#1d7f86'
    ctx.fillStyle = '#14224f'
    ctx.fillRect(at.x - w / 2, at.y - h * 1.35, 5 * at.scale, h * 1.4)
    ctx.fillRect(
      at.x + w / 2 - 5 * at.scale,
      at.y - h * 1.35,
      5 * at.scale,
      h * 1.4
    )
    ctx.fillStyle = gate.lit > 0 ? '#ffffff' : face
    ctx.fillRect(at.x - w / 2, at.y - h * 1.5, w, h)
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = Math.max(1, 2.5 * at.scale)
    ctx.strokeRect(at.x - w / 2, at.y - h * 1.5, w, h)
    const text = gateLabel(gate)
    const size = Math.min(
      28 * at.scale,
      (w / Math.max(2.2, text.length)) * 1.45
    )
    label(text, at.x, at.y - h, size, gate.lit > 0 ? face : '#ffffff')
    if (gate.grow && gate.y > 0.02) {
      // The bar shows how much more this gate will take.
      ctx.fillStyle = '#ffffff66'
      ctx.fillRect(at.x - w * 0.4, at.y - h * 0.62, w * 0.8, 4 * at.scale)
      ctx.fillStyle = '#ffd45e'
      ctx.fillRect(
        at.x - w * 0.4,
        at.y - h * 0.62,
        (w * 0.8 * gate.charge) / 16,
        4 * at.scale
      )
    }
    if (gate.operation === 'route')
      label(
        ROUTES[gate.value].label,
        at.x,
        at.y - h * 1.72,
        13 * at.scale,
        '#ffffff',
        '#14224f'
      )
    if (gate.slide)
      label(
        gate.slide > 0 ? '»' : '«',
        at.x,
        at.y - h * 1.75,
        24 * at.scale,
        '#cf2e26',
        '#ffffff'
      )
  }

  const drawBlock = (item, run) => {
    const at = place(item.lane, item.y, run.lanes)
    const w = at.lane * 0.86
    if (item.type === 'thorn') {
      ctx.fillStyle = '#5f1613'
      ctx.fillRect(at.x - w / 2, at.y - 7 * at.scale, w, 9 * at.scale)
      ctx.fillStyle = '#cf2e26'
      ctx.beginPath()
      for (let i = 0; i < 5; i++) {
        const left = at.x - w / 2 + (w * i) / 5
        ctx.moveTo(left, at.y - 4 * at.scale)
        ctx.lineTo(left + w / 10, at.y - 24 * at.scale)
        ctx.lineTo(left + w / 5, at.y - 4 * at.scale)
      }
      ctx.fill()
      return
    }
    if (item.type === 'crate') {
      const h = 46 * at.scale
      ctx.fillStyle = item.hit > 0 ? '#ffffff' : '#ffffff'
      ctx.fillRect(at.x - w * 0.38, at.y - h, w * 0.76, h)
      ctx.fillStyle = item.hit > 0 ? '#ffd9d4' : '#c9d8ff'
      ctx.fillRect(at.x - w * 0.38, at.y - h, w * 0.76, h * 0.24)
      ctx.fillStyle = '#cf2e26'
      ctx.fillRect(at.x - 4 * at.scale, at.y - h * 0.66, 8 * at.scale, h * 0.5)
      ctx.fillRect(
        at.x - 13 * at.scale,
        at.y - h * 0.5,
        26 * at.scale,
        h * 0.17
      )
      label(
        compact(item.hp),
        at.x,
        at.y - h * 1.22,
        14 * at.scale,
        '#ffffff',
        '#14224f'
      )
      return
    }
    const h = 92 * at.scale
    ctx.fillStyle = '#26356f'
    ctx.fillRect(at.x - w / 2, at.y - h, w, h)
    ctx.fillStyle = '#3c50a0'
    ctx.fillRect(at.x - w / 2, at.y - h, w, 8 * at.scale)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(at.x - w * 0.36, at.y - h * 0.62, w * 0.72, h * 0.2)
    label('绕行', at.x, at.y - h * 0.52, 14 * at.scale, '#cf2e26')
  }

  const drawEnemy = (item, run, still) => {
    const at = place(item.lane, item.y, run.lanes)
    const boss = item.type === 'boss'
    const look = looks[boss ? item.boss : item.type] || looks.normal
    const size =
      Math.min(at.lane * (boss ? 1.25 : 0.8), 200) *
      (item.type === 'elite' ? 1.18 : 1)
    const tall = size * look.ratio
    const bob = still
      ? 0
      : Math.abs(Math.sin(clock * 9 + item.id)) * 4 * at.scale
    ctx.fillStyle = '#0a153355'
    ctx.beginPath()
    ctx.ellipse(at.x, at.y, size * 0.42, 6 * at.scale, 0, 0, Math.PI * 2)
    ctx.fill()
    if (item.charge === 'warning') {
      ctx.fillStyle = '#cf2e2655'
      strip(item.lane, item.y, PLAYER_LINE, run.lanes, 0.1)
      ctx.fill()
    }
    if (
      item.hopTo !== undefined &&
      item.hopTo !== null &&
      item.hopTo !== item.lane
    )
      label(
        item.hopTo > item.lane ? '→' : '←',
        at.x + (item.hopTo > item.lane ? 1 : -1) * size * 0.72,
        at.y - tall / 2,
        26 * at.scale,
        '#cf2e26',
        '#ffffff'
      )
    ctx.drawImage(
      item.hit > 0 ? look.flash : look.image,
      at.x - size / 2,
      at.y - tall - bob,
      size,
      tall
    )
    if (item.frozen > 0 || item.slow > 0) {
      ctx.strokeStyle = item.frozen > 0 ? '#ffffff' : '#7fd3f5'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.ellipse(at.x, at.y, size * 0.5, 8 * at.scale, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
    if (boss) return
    if (item.aiming)
      label(
        '!',
        at.x,
        at.y - tall - 26 * at.scale,
        26 * at.scale,
        '#cf2e26',
        '#ffffff'
      )
    label(
      compact(item.hp),
      at.x,
      at.y - tall - 9 * at.scale,
      15 * at.scale,
      '#ffffff',
      '#14224f'
    )
  }

  return {
    resize(w, h) {
      width = w
      height = h
      ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
    },
    draw(run, elapsed = 0, still = false) {
      const moving = run.phase === 'playing'
      if (moving) {
        clock += elapsed
        travelled += elapsed * (run.fever > 0 ? 0.62 : 0.24)
      }
      x += (run.lane - x) * (still ? 1 : Math.min(1, elapsed * 22))
      if (!moving && run.time === 0) x = run.lane
      const { lanes } = run
      const palette = PALETTES[run.stage % STAGES.length]
      const jolt = still ? 0 : Math.min(6, run.shake * 16)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.imageSmoothingEnabled = false
      ctx.fillStyle = run.fever > 0 ? '#ffd45e' : palette.sky
      ctx.fillRect(0, 0, width, height)
      ctx.translate(Math.sin(clock * 90) * jolt, Math.cos(clock * 77) * jolt)

      const top = height * HORIZON
      // Sun, hills and roadside slips give the speed something to pass.
      ctx.fillStyle = '#cf2e26'
      ctx.beginPath()
      ctx.arc(
        width * 0.76,
        top * 0.62,
        Math.max(12, top * 0.24),
        0,
        Math.PI * 2
      )
      ctx.fill()
      ctx.fillStyle = palette.far
      ctx.beginPath()
      ctx.moveTo(-10, top)
      for (let i = 0; i <= 8; i++)
        ctx.lineTo(
          (width * i) / 8,
          top - 12 - Math.abs(Math.sin(i * 1.9 + run.stage)) * top * 0.42
        )
      ctx.lineTo(width + 10, top)
      ctx.fill()
      ctx.fillStyle = palette.land
      ctx.fillRect(-10, top - 1, width + 20, height)
      ctx.fillStyle = palette.road
      for (let lane = 0; lane < lanes; lane++) {
        ctx.fillStyle = lane === run.lane ? palette.lane : palette.road
        strip(lane, -0.08, 1.25, lanes, 0.008)
        ctx.fill()
      }
      ctx.strokeStyle = palette.line
      for (let i = 0; i < 9; i++) {
        const y = -0.08 + ((i / 9 + travelled) % 1) * 1.25
        for (let edge = 0; edge < lanes - 1; edge++) {
          const a = place(edge + 0.5, y, lanes),
            b = place(edge + 0.5, y + 0.05, lanes)
          ctx.lineWidth = Math.max(1, 3 * a.scale)
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        }
        for (const side of [-1, 1]) {
          const post = place(
            (lanes - 1) / 2 + side * (lanes / 2 + 0.16),
            y,
            lanes
          )
          ctx.fillStyle = i % 3 ? palette.ink : '#cf2e26'
          ctx.fillRect(
            post.x - 2 * post.scale,
            post.y - 26 * post.scale,
            4 * post.scale,
            26 * post.scale
          )
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(
            post.x - 7 * post.scale,
            post.y - 30 * post.scale,
            14 * post.scale,
            12 * post.scale
          )
        }
      }

      for (const warning of run.warnings) {
        const near = 1 - Math.max(0, warning.life) / warning.duration
        ctx.fillStyle = warning.fired
          ? '#ffd45ecc'
          : `rgba(207,46,38,${0.18 + near * 0.42})`
        strip(warning.lane, -0.08, 1.2, lanes, 0.01)
        ctx.fill()
      }
      for (const wave of run.waves) {
        const at = place((lanes - 1) / 2, wave.y, lanes)
        const w = at.lane * lanes
        ctx.fillStyle = '#ffd45e'
        ctx.fillRect(at.x - w / 2, at.y - 13 * at.scale, w, 13 * at.scale)
        ctx.fillStyle = '#cf2e26'
        ctx.fillRect(at.x - w / 2, at.y - 3 * at.scale, w, 5 * at.scale)
        if (wave.y > 0.3 && wave.y < 0.74)
          label(
            '跳',
            at.x,
            at.y - 34 * at.scale,
            24 * at.scale,
            '#cf2e26',
            '#ffffff'
          )
      }

      // Far to near, so closer things always cover what is behind them.
      const scene = [
        ...run.items.map(item => ({ y: item.y, item })),
        ...run.coins.map(coin => ({ y: coin.y, coin })),
        ...run.packets.map(packet => ({ y: packet.y, packet })),
        ...run.bolts.map(bolt => ({ y: bolt.y, bolt })),
        ...run.shots.map(shot => ({ y: shot.y, shot })),
        { y: PLAYER_LINE, player: true }
      ].sort((a, b) => a.y - b.y)
      for (const { y, item, coin, packet, bolt, shot, player } of scene) {
        if (y > 1.14) continue
        if (item) {
          if (item.lit > 0) item.lit -= elapsed
          if (item.kind === 'gate') drawGate(item, run)
          else if (item.kind === 'block') drawBlock(item, run)
          else drawEnemy(item, run, still)
        } else if (coin) {
          const at = place(coin.lane, coin.y, lanes)
          const r = 7.5 * at.scale
          const cy = at.y - (coin.high ? 58 : 14) * at.scale
          ctx.fillStyle = '#ffffff'
          ctx.beginPath()
          ctx.arc(at.x, cy, r * 1.35, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#f0a51e'
          ctx.beginPath()
          ctx.arc(at.x, cy, r, 0, Math.PI * 2)
          ctx.fill()
        } else if (packet) {
          const at = place(packet.lane, packet.y, lanes)
          const s = at.scale
          ctx.fillStyle = '#14224f'
          ctx.fillRect(at.x - 17 * s, at.y - 44 * s, 34 * s, 42 * s)
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(at.x - 15 * s, at.y - 42 * s, 30 * s, 38 * s)
          ctx.fillStyle = '#cf2e26'
          ctx.fillRect(at.x - 3 * s, at.y - 34 * s, 6 * s, 22 * s)
          ctx.fillRect(at.x - 11 * s, at.y - 26 * s, 22 * s, 6 * s)
        } else if (bolt) {
          const at = place(bolt.lane, bolt.y, lanes)
          ctx.fillStyle = '#cf2e26'
          ctx.beginPath()
          ctx.arc(at.x, at.y - 9 * at.scale, 12 * at.scale, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#ffffff'
          ctx.beginPath()
          ctx.arc(
            at.x - 3 * at.scale,
            at.y - 12 * at.scale,
            4 * at.scale,
            0,
            Math.PI * 2
          )
          ctx.fill()
        } else if (shot) {
          const at = place(shot.lane, shot.y, lanes)
          const w = (shot.critical ? 7 : 5) * at.scale,
            h = 22 * at.scale
          ctx.fillStyle = shot.critical ? '#ffd45e' : '#ffffff'
          ctx.fillRect(at.x - w / 2, at.y - 26 * at.scale - h, w, h)
          ctx.fillStyle = '#cf2e26'
          ctx.fillRect(at.x - w / 2, at.y - 26 * at.scale - h, w, h * 0.45)
        } else if (player) {
          const at = place(x, PLAYER_LINE, lanes)
          const whole = JUMP_SECONDS * (1 + 0.15 * (run.upgrades.spring || 0))
          const arc = run.air > 0 ? Math.sin((run.air / whole) * Math.PI) : 0
          const lift = Math.max(0, arc) * 74 * at.scale
          const size = 58 * at.scale
          ctx.fillStyle = '#0a153366'
          ctx.beginPath()
          ctx.ellipse(
            at.x,
            at.y,
            size * (0.42 - arc * 0.12),
            7 * at.scale,
            0,
            0,
            Math.PI * 2
          )
          ctx.fill()
          if (run.fever > 0) {
            ctx.fillStyle = '#ffffffaa'
            for (let i = 0; i < 4; i++) {
              const dx = (i - 1.5) * size * 0.3
              ctx.fillRect(
                at.x + dx,
                at.y - size * 0.4 + ((clock * 260 + i * 17) % 40),
                3,
                26
              )
            }
          }
          const bob =
            run.air > 0 || still ? 0 : Math.abs(Math.sin(clock * 13)) * 5
          const lean = still ? 0 : (run.lane - x) * 0.28
          ctx.save()
          ctx.translate(at.x, at.y - size * 0.46 - lift - bob)
          ctx.rotate(run.fever > 0 && !still ? clock * 14 : lean)
          ctx.globalAlpha = run.invincible > 0 && run.fever <= 0 ? 0.6 : 1
          ctx.drawImage(hero, -size / 2, -size / 2, size, size)
          ctx.restore()
          ctx.globalAlpha = 1
          if (run.shield) {
            ctx.strokeStyle = '#ffffff'
            ctx.lineWidth = 3
            ctx.beginPath()
            ctx.arc(
              at.x,
              at.y - size * 0.46 - lift,
              size * 0.62,
              0,
              Math.PI * 2
            )
            ctx.stroke()
          }
          label(
            compact(run.power),
            at.x,
            at.y + 15 * at.scale,
            17 * at.scale,
            '#ffffff',
            '#14224f'
          )
        }
      }
      for (const effect of run.effects) {
        const at = place(effect.lane, Math.min(0.95, effect.y), lanes)
        const age = 0.8 - effect.life
        ctx.globalAlpha = Math.min(1, effect.life * 2.6)
        ctx.strokeStyle = effect.kind === 'loss' ? '#cf2e26' : '#ffffff'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(
          at.x,
          at.y - 20 * at.scale,
          (12 + age * 60) * at.scale,
          0,
          Math.PI * 2
        )
        ctx.stroke()
        label(
          effect.label,
          Math.max(54, Math.min(width - 54, at.x)),
          at.y - (44 + age * 46) * at.scale,
          Math.min(
            19,
            (effect.kind === 'kill' ? 15 : 19) * Math.max(0.8, at.scale)
          ),
          effect.kind === 'loss' ? '#cf2e26' : '#ffffff',
          effect.kind === 'loss' ? '#ffffff' : '#14224f'
        )
      }
      ctx.globalAlpha = 1
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (run.hurtFlash > 0 || run.hp === 1) {
        ctx.strokeStyle = `rgba(207,46,38,${Math.min(0.7, run.hurtFlash * 1.7 + (run.hp === 1 ? 0.3 : 0))})`
        ctx.lineWidth = 14
        ctx.strokeRect(0, 0, width, height)
      }
    }
  }
}
