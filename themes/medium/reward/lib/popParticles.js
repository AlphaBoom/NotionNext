// Little paper shapes drifting up behind the hidden theme, in its own pastels.
const TAU = Math.PI * 2
const FRAME = 1000 / 30
const DAY = ['#ffffff', '#fff1ac', '#ffd3ea', '#c9f3ec', '#e0d3ff']
const NIGHT = ['#fff1ac', '#ff9fd0', '#8fe8dc', '#b79bff', '#ffffff']
const KINDS = ['star', 'plus', 'ring', 'heart', 'dot', 'star', 'triangle']

const between = (from, to) => from + Math.random() * (to - from)
const pick = list => list[Math.floor(Math.random() * list.length)]

function trace(ctx, kind, r) {
  ctx.beginPath()
  if (kind === 'star') {
    // The four-pointed ✦ that marks everything in this theme.
    ctx.moveTo(0, -r)
    ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0)
    ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r)
    ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0)
    ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r)
  } else if (kind === 'heart') {
    ctx.moveTo(0, r * 0.8)
    ctx.bezierCurveTo(-r * 1.5, -r * 0.3, -r * 0.6, -r * 1.2, 0, -r * 0.4)
    ctx.bezierCurveTo(r * 0.6, -r * 1.2, r * 1.5, -r * 0.3, 0, r * 0.8)
  } else if (kind === 'triangle') {
    ctx.moveTo(0, -r * 0.9)
    ctx.lineTo(r * 0.85, r * 0.6)
    ctx.lineTo(-r * 0.85, r * 0.6)
    ctx.closePath()
  } else if (kind === 'plus') {
    ctx.moveTo(-r * 0.7, 0)
    ctx.lineTo(r * 0.7, 0)
    ctx.moveTo(0, -r * 0.7)
    ctx.lineTo(0, r * 0.7)
  } else ctx.arc(0, 0, kind === 'dot' ? r * 0.35 : r * 0.6, 0, TAU)
}

export function startParticles(canvas, { night, small, still }) {
  const ctx = canvas.getContext?.('2d')
  if (!ctx) return () => {}
  const colors = night ? NIGHT : DAY
  let width = 0
  let height = 0
  let last = 0
  let frame = 0
  let clock = 0
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  resize()
  const shapes = Array.from({ length: small ? 24 : 54 }, () => ({
    kind: pick(KINDS),
    color: pick(colors),
    x: Math.random(),
    y: Math.random(),
    size: between(5, 15),
    speed: between(7, 26),
    spin: between(-0.7, 0.7),
    phase: Math.random() * TAU
  }))
  const draw = dt => {
    clock += dt
    ctx.clearRect(0, 0, width, height)
    ctx.lineCap = 'round'
    for (const s of shapes) {
      s.y -= (s.speed * dt) / height
      if (s.y < -0.04) {
        s.y = 1.04
        s.x = Math.random()
      }
      ctx.save()
      ctx.translate(
        s.x * width + Math.sin(clock * 0.5 + s.phase) * 18,
        s.y * height
      )
      ctx.rotate(s.phase + clock * s.spin)
      const beat =
        s.kind === 'star' ? 0.75 + 0.35 * Math.sin(clock * 2.2 + s.phase) : 1
      ctx.scale(beat, beat)
      ctx.globalAlpha = night ? 0.85 : 0.9
      ctx.strokeStyle = ctx.fillStyle = s.color
      ctx.lineWidth = 2.6
      trace(ctx, s.kind, s.size)
      if (s.kind === 'plus' || s.kind === 'ring') ctx.stroke()
      else ctx.fill()
      ctx.restore()
    }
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
