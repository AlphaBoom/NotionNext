// The moving air behind the hidden theme. Two casts share one small canvas:
// lanterns, fireflies and fireworks by night, petals and balloons by day.
const TAU = Math.PI * 2
const FRAME = 1000 / 30
const FIREWORKS = ['#ffd876', '#ff9ecb', '#9fe8ff', '#c9b0ff', '#ffb27a']
const BALLOONS = ['#ff9ec4', '#ffd98a', '#a9e4e0', '#c8b2ff']

const between = (from, to) => from + Math.random() * (to - from)
const pick = list => list[Math.floor(Math.random() * list.length)]

/** Soft light is expensive to draw, so it is painted once and then stamped. */
function glow(color, size = 64) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const light = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  )
  light.addColorStop(0, color)
  light.addColorStop(0.3, `${color}66`)
  light.addColorStop(1, `${color}00`)
  ctx.fillStyle = light
  ctx.fillRect(0, 0, size, size)
  return canvas
}

function lantern() {
  const canvas = document.createElement('canvas')
  canvas.width = 72
  canvas.height = 92
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  ctx.drawImage(glow('#ffb45e', 72), 0, 8)
  const paper = ctx.createLinearGradient(0, 22, 0, 66)
  paper.addColorStop(0, '#ff9d5c')
  paper.addColorStop(1, '#ffe7a6')
  ctx.fillStyle = paper
  ctx.beginPath()
  ctx.moveTo(25, 26)
  ctx.quadraticCurveTo(36, 18, 47, 26)
  ctx.lineTo(51, 60)
  ctx.lineTo(21, 60)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#b4502e'
  ctx.fillRect(22, 60, 28, 3)
  return canvas
}

export function startParticles(canvas, { night, small, still }) {
  const ctx = canvas.getContext?.('2d')
  if (!ctx) return () => {}
  let width = 0
  let height = 0
  let last = 0
  let frame = 0
  let clock = 0
  let nextBurst = 1.2
  let nextComet = 5
  let sparks = []
  let comet = null
  const scale = small ? 0.55 : 1
  const count = amount => Math.round(amount * scale)
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  resize()
  const many = (amount, make) => Array.from({ length: count(amount) }, make)
  const place = extra => ({
    x: Math.random(),
    y: Math.random(),
    phase: Math.random() * TAU,
    ...extra
  })
  const stars = night
    ? many(120, () => place({ y: Math.random() * 0.75, r: between(0.6, 1.9) }))
    : []
  const lanterns = night
    ? many(12, () =>
        place({ size: between(0.35, 0.95), speed: between(9, 20) })
      )
    : []
  const flies = night
    ? many(22, () => place({ y: between(0.55, 1), speed: between(0.2, 0.6) }))
    : []
  const petals = night
    ? []
    : many(38, () =>
        place({
          size: between(5, 11),
          speed: between(22, 48),
          spin: between(-1.4, 1.4),
          color: pick(['#ffd3e4', '#ffb7d2', '#fff0f6', '#ffe3ae'])
        })
      )
  const balloons = night
    ? []
    : many(8, () =>
        place({
          size: between(11, 22),
          speed: between(10, 19),
          color: pick(BALLOONS)
        })
      )
  const paper = night ? lantern() : null
  const spark = night ? glow('#d9ff9a', 32) : null

  const burst = () => {
    const color = pick(FIREWORKS)
    const other = pick(FIREWORKS)
    const x = between(0.12, 0.88) * width
    const y = between(0.1, 0.36) * height
    const reach = between(60, 120) * (small ? 0.75 : 1)
    const rays = small ? 26 : 44
    for (let i = 0; i < rays; i++) {
      const angle = (i / rays) * TAU
      const push = reach * (i % 2 ? 1 : 0.62)
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * push,
        vy: Math.sin(angle) * push,
        age: 0,
        color: i % 2 ? color : other
      })
    }
  }

  const drawNight = dt => {
    ctx.fillStyle = '#fff'
    for (const star of stars) {
      ctx.globalAlpha =
        0.35 + 0.6 * Math.abs(Math.sin(clock * 0.9 + star.phase))
      const size = star.r * (star.r > 1.5 ? 1.3 : 1)
      ctx.fillRect(star.x * width, star.y * height, size, size)
    }
    nextComet -= dt
    if (nextComet < 0) {
      comet = {
        x: between(0.2, 1) * width,
        y: between(0, 0.3) * height,
        age: 0
      }
      nextComet = between(6, 12)
    }
    if (comet) {
      comet.age += dt
      const x = comet.x - comet.age * 520
      const y = comet.y + comet.age * 210
      ctx.globalAlpha = Math.max(0, 1 - comet.age / 0.8)
      ctx.strokeStyle = '#fff6d8'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + 90, y - 36)
      ctx.stroke()
      if (comet.age > 0.8) comet = null
    }
    nextBurst -= dt
    if (nextBurst < 0) {
      burst()
      if (Math.random() < 0.35) burst()
      nextBurst = between(2.6, 5.4)
    }
    for (const s of sparks) {
      s.age += dt
      const drag = 1 - Math.exp(-2.6 * s.age)
      const x = s.x + (s.vx * drag) / 1.3
      const y = s.y + (s.vy * drag) / 1.3 + 26 * s.age * s.age
      ctx.globalAlpha = Math.max(0, 1 - s.age / 1.7)
      ctx.fillStyle = s.color
      ctx.fillRect(x - 1.2, y - 1.2, 2.6, 2.6)
    }
    sparks = sparks.filter(s => s.age < 1.7)
    for (const item of lanterns) {
      item.y -= (item.speed * item.size * dt) / height
      if (item.y < -0.12) {
        item.y = 1.1
        item.x = Math.random()
      }
      const x = item.x * width + Math.sin(clock * 0.4 + item.phase) * 16
      ctx.globalAlpha = 0.82 + 0.16 * Math.sin(clock * 2 + item.phase)
      ctx.drawImage(
        paper,
        x - 36 * item.size,
        item.y * height,
        72 * item.size,
        92 * item.size
      )
    }
    for (const fly of flies) {
      ctx.globalAlpha = Math.max(0, Math.sin(clock * 1.5 + fly.phase)) * 0.9
      const x = fly.x * width + Math.sin(clock * fly.speed + fly.phase) * 60
      const y =
        fly.y * height + Math.cos(clock * fly.speed * 1.3 + fly.phase) * 34
      ctx.drawImage(spark, x - 9, y - 9, 18, 18)
    }
  }

  const drawDay = dt => {
    for (const b of balloons) {
      b.y -= (b.speed * dt) / height
      if (b.y < -0.15) {
        b.y = 1.12
        b.x = Math.random()
      }
      const x = b.x * width + Math.sin(clock * 0.5 + b.phase) * 14
      const y = b.y * height
      ctx.globalAlpha = 0.9
      ctx.strokeStyle = '#ffffff90'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, y + b.size * 1.2)
      ctx.quadraticCurveTo(x + 7, y + b.size * 2.2, x, y + b.size * 3.4)
      ctx.stroke()
      ctx.fillStyle = b.color
      ctx.beginPath()
      ctx.ellipse(x, y, b.size, b.size * 1.2, 0, 0, TAU)
      ctx.fill()
      ctx.fillStyle = '#ffffff80'
      ctx.beginPath()
      ctx.ellipse(
        x - b.size * 0.36,
        y - b.size * 0.45,
        b.size * 0.2,
        b.size * 0.34,
        0.5,
        0,
        TAU
      )
      ctx.fill()
    }
    for (const p of petals) {
      p.y += (p.speed * dt) / height
      p.x += (Math.sin(clock * 0.8 + p.phase) * 14 * dt - 9 * dt) / width
      if (p.y > 1.04) {
        p.y = -0.04
        p.x = Math.random() * 1.1
      }
      ctx.save()
      ctx.translate(p.x * width, p.y * height)
      ctx.rotate(p.phase + clock * p.spin)
      ctx.scale(1, 0.45 + 0.5 * Math.abs(Math.sin(clock * 1.7 + p.phase)))
      ctx.globalAlpha = 0.9
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(0, -p.size)
      ctx.quadraticCurveTo(p.size, -p.size * 0.3, 0, p.size)
      ctx.quadraticCurveTo(-p.size, -p.size * 0.3, 0, -p.size)
      ctx.fill()
      ctx.restore()
    }
  }

  const draw = dt => {
    clock += dt
    ctx.clearRect(0, 0, width, height)
    if (night) drawNight(dt)
    else drawDay(dt)
    ctx.globalAlpha = 1
  }
  // A running game or an article on a phone needs the battery more.
  const resting = () =>
    document.querySelector('#theme-medium .medium-intro-stage.is-playing') ||
    (small && document.querySelector('#theme-medium.medium-reading'))
  const loop = now => {
    frame = requestAnimationFrame(loop)
    if (now - last < FRAME - 3) return
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (!resting()) draw(dt)
  }
  const pause = () => {
    cancelAnimationFrame(frame)
    if (!document.hidden) frame = requestAnimationFrame(loop)
  }
  draw(0.016)
  if (still) return () => {}
  frame = requestAnimationFrame(loop)
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', pause)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', pause)
  }
}
