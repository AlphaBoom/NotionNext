import { orbitPositions } from './survivors'
import { HEDGEHOG, HEDGEHOG_COLORS } from './hedgehogSprite'
export { HEDGEHOG, HEDGEHOG_COLORS } from './hedgehogSprite'

const BLOB = [
  '000022220000',
  '002222222200',
  '022322223220',
  '021122221120',
  '021122221120',
  '022222222220',
  '022211112220',
  '002222222200',
  '022002200220'
]
const MOTH = [
  '20000000002',
  '22200000222',
  '22220102222',
  '02221112220',
  '00222122200',
  '00021112000',
  '00220102200',
  '02200000220'
]
const CHARGER = [
  '000300003000',
  '000033330000',
  '002222222200',
  '022122221220',
  '222112211222',
  '222222222222',
  '022233332220',
  '002022220200',
  '020020020020'
]
const TANK = [
  '000222222000',
  '022222222220',
  '223222222322',
  '222222222222',
  '221112211122',
  '222222222222',
  '222233332222',
  '022222222220',
  '022200002220'
]
const SPITTER = [
  '000033330000',
  '003333333300',
  '033233332330',
  '333333333333',
  '332333333233',
  '000222222000',
  '000212212000',
  '000222222000',
  '000021120000',
  '000222222000'
]
const BOMBER = [
  '000000330000',
  '000003000000',
  '000222200000',
  '002222222000',
  '022322222200',
  '021122112200',
  '022222222200',
  '022211222200',
  '002222222000',
  '000222200000'
]
const JELLY = [
  '000222222000',
  '002222222200',
  '023222223220',
  '022122221220',
  '022222222220',
  '022112211220',
  '022222222220',
  '222222222222',
  '202220022202'
]
const LANTERN = [
  '000022220000',
  '000222222000',
  '002212212200',
  '002222222200',
  '000222222033',
  '002222222230',
  '022222222333',
  '002222220313',
  '002222220333',
  '002200220000'
]
const WATCHER = [
  '00003000030000',
  '00033300333000',
  '00333333333300',
  '03333333333330',
  '33211333311233',
  '33211333311233',
  '33333333333333',
  '03331111113330',
  '03333333333330',
  '00333033033300',
  '00300030003000'
]
const QUEEN = [
  '30000000000003',
  '33300200200333',
  '33330022003333',
  '33333222233333',
  '03323212323330',
  '00332222223300',
  '00033222233000',
  '00333122133300',
  '03330222203330',
  '03300022000330',
  '00000022000000'
]
const BELL = [
  '00000033000000',
  '00000333300000',
  '00003333330000',
  '00033333333000',
  '00032133123000',
  '00333333333300',
  '00333333333300',
  '03322222222330',
  '03333333333330',
  '33333333333333',
  '00000022000000'
]

function sprite(rows, colors) {
  const canvas = document.createElement('canvas')
  canvas.width = rows[0].length
  canvas.height = rows.length
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  rows.forEach((row, y) =>
    [...row].forEach((p, x) => {
      if (colors[p]) {
        ctx.fillStyle = colors[p]
        ctx.fillRect(x, y, 1, 1)
      }
    })
  )
  return canvas
}

const DARK = '#0b1535'
const LOOKS = {
  blob: [BLOB, { 1: DARK, 2: '#6fb7a8', 3: '#d3f1ea' }, 28],
  mini: [BLOB, { 1: DARK, 2: '#8fd3c4', 3: '#ffffff' }, 19],
  moth: [MOTH, { 1: '#f3e2ff', 2: '#b48fe0' }, 28],
  charger: [CHARGER, { 1: '#ffffff', 2: '#ff6a5e', 3: '#ffd0c9' }, 29],
  tank: [TANK, { 1: DARK, 2: '#8aa0ea', 3: '#eef2ff' }, 38],
  spitter: [SPITTER, { 1: DARK, 2: '#efe4d2', 3: '#d9679c' }, 32],
  bomber: [BOMBER, { 1: DARK, 2: '#f0a94a', 3: '#fff0c9' }, 32],
  jelly: [JELLY, { 1: '#0b2c4a', 2: '#63c1ea', 3: '#eafaff' }, 36],
  lantern: [LANTERN, { 1: '#fff3b8', 2: '#5a69a8', 3: '#ffd45e' }, 36],
  watcher: [WATCHER, { 1: '#ffffff', 2: '#2a0d1c', 3: '#e0463c' }, 66],
  queen: [QUEEN, { 1: DARK, 2: '#f3e2ff', 3: '#9a62d8' }, 78],
  bell: [BELL, { 1: DARK, 2: '#fff3b8', 3: '#c99a3f' }, 72],
  shadow: [
    HEDGEHOG,
    { 1: '#ff7f72', 2: '#2a3a78', 3: '#1c2a5e', 4: '#0a1230', 5: '#ff7f72' },
    58
  ]
}

const TILE = 256
/** The garden is drawn once and then tiled, which keeps phones cool. */
function garden() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = TILE
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.fillStyle = '#0d1a40'
  ctx.fillRect(0, 0, TILE, TILE)
  ctx.fillStyle = '#101f4b'
  for (const [x, y, w, h] of [
    [18, 30, 84, 26],
    [150, 12, 60, 18],
    [120, 120, 96, 30],
    [20, 180, 70, 22],
    [176, 200, 56, 20]
  ]) {
    ctx.fillRect(x, y, w, h)
    ctx.fillRect(x + 8, y - 6, w - 16, h + 12)
  }
  let n = 7
  for (let i = 0; i < 30; i++) {
    n = (n * 73 + 41) % 251
    const x = 6 + ((n * 7) % (TILE - 12))
    n = (n * 73 + 41) % 251
    const y = 8 + ((n * 5) % (TILE - 16))
    const tall = i % 3 === 0
    ctx.fillStyle = tall ? '#2b437f' : '#1b2f66'
    ctx.fillRect(x, y, 2, tall ? 7 : 5)
    ctx.fillRect(x - 3, y + 2, 3, 2)
    ctx.fillRect(x + 2, y + 1, 3, 2)
    if (i % 7 === 0) {
      ctx.fillStyle = i % 2 ? '#cf5a55' : '#d8e2ff'
      ctx.fillRect(x - 1, y - 3, 4, 3)
    }
  }
  return canvas
}

const EFFECTS = {
  lightning: '#c7d9ff',
  ice: '#a9e8f5',
  nova: '#ffb3a8',
  pop: '#d3f1ea',
  graze: '#ffffff',
  burst: '#ffffff',
  blast: '#ffb36b'
}
const FLOATS = {
  hit: ['#dfe8ff', 12],
  crit: ['#ffd45e', 17],
  gain: ['#9ff0dc', 15]
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) return null
  const hero = sprite(HEDGEHOG, HEDGEHOG_COLORS)
  const looks = Object.fromEntries(
    Object.entries(LOOKS).map(([kind, [rows, colors, size]]) => [
      kind,
      {
        size,
        image: sprite(rows, colors),
        // A flat white copy is the hit flash; no filters, so it stays cheap.
        flash: sprite(rows, {
          1: '#ffffff',
          2: '#ffffff',
          3: '#ffffff',
          4: '#ffffff',
          5: '#ffffff'
        }),
        ratio: rows.length / rows[0].length
      }
    ])
  )
  const ground = garden()
  let width = 900,
    height = 400,
    ratio = 1,
    zoom = 1
  const circle = (x, y, r) => {
    ctx.beginPath()
    ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2)
  }
  return {
    /** Small screens see the same amount of night, just drawn smaller. */
    resize(w, h, quality) {
      zoom = Math.min(1, Math.max(0.66, Math.min(w, h * 1.1) / 560))
      width = w / zoom
      height = h / zoom
      ratio =
        quality === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 1.75)
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
      ctx.imageSmoothingEnabled = false
      return { width, height }
    },
    draw(run, reducedMotion) {
      const p = run.player
      const scale = ratio * zoom
      const jolt = reducedMotion ? 0 : Math.min(7, run.shake * 16)
      const ox = width / 2 - p.x + Math.sin(run.time * 91) * jolt,
        oy = height / 2 - p.y + Math.cos(run.time * 83) * jolt
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.imageSmoothingEnabled = false
      if (ground) {
        const sx = (((ox % TILE) + TILE) % TILE) - TILE,
          sy = (((oy % TILE) + TILE) % TILE) - TILE
        for (let x = Math.round(sx); x < width; x += TILE)
          for (let y = Math.round(sy); y < height; y += TILE)
            ctx.drawImage(ground, x, y, TILE + 1, TILE + 1)
      } else {
        ctx.fillStyle = '#0d1a40'
        ctx.fillRect(0, 0, width, height)
      }
      const seen = (x, y, pad = 40) =>
        x > -pad && x < width + pad && y > -pad && y < height + pad

      // Things on the ground come first, so danger never hides under a sprite.
      for (const zone of run.zones) {
        const x = zone.x + ox,
          y = zone.y + oy
        if (zone.kind === 'lamp') {
          ctx.fillStyle = '#ffd45e22'
          circle(x, y, zone.r)
          ctx.fill()
          ctx.strokeStyle = '#ffd45e88'
          ctx.lineWidth = 2
          ctx.stroke()
          ctx.strokeStyle = '#ffd45e'
          ctx.lineWidth = 5
          ctx.beginPath()
          ctx.arc(
            x,
            y,
            zone.r,
            -Math.PI / 2,
            -Math.PI / 2 + (Math.PI * 2 * zone.held) / zone.need
          )
          ctx.stroke()
          ctx.fillStyle = '#5a69a8'
          ctx.fillRect(x - 2, y - 16, 4, 24)
          ctx.fillStyle = '#ffd45e'
          ctx.fillRect(x - 7, y - 28, 14, 14)
          continue
        }
        const left = Math.max(0, zone.delay - zone.age)
        ctx.fillStyle = '#ff5a4d2e'
        circle(x, y, zone.r)
        ctx.fill()
        ctx.strokeStyle = '#ff8a7d'
        ctx.lineWidth = 2
        ctx.stroke()
        circle(x, y, zone.r * (1 - left / Math.max(0.01, zone.delay)))
        ctx.stroke()
      }
      for (const ring of run.rings) {
        ctx.strokeStyle = '#ffd45e'
        ctx.lineWidth = 7
        ctx.beginPath()
        ctx.arc(
          ring.x + ox,
          ring.y + oy,
          ring.r,
          ring.gap + 0.55,
          ring.gap - 0.55 + Math.PI * 2
        )
        ctx.stroke()
      }
      for (const enemy of run.enemies) {
        if (!(enemy.warning > 0)) continue
        const x = enemy.x + ox,
          y = enemy.y + oy
        const dive = enemy.kind === 'charger' || enemy.dive
        ctx.strokeStyle = '#ff8c80'
        ctx.lineWidth = dive ? (enemy.kind === 'boss' ? 30 : 16) : 2
        ctx.globalAlpha = dive ? 0.32 : 1
        ctx.beginPath()
        if (dive) {
          const reach = enemy.kind === 'boss' ? 260 : 165
          ctx.moveTo(x, y)
          ctx.lineTo(x + enemy.dx * reach, y + enemy.dy * reach)
        } else if (enemy.kind === 'bomber') ctx.arc(x, y, 68, 0, Math.PI * 2)
        else {
          const whole = enemy.warningLength || 0.6
          ctx.arc(
            x,
            y,
            enemy.radius + 8 + (enemy.warning / whole) * 22,
            0,
            Math.PI * 2
          )
        }
        ctx.stroke()
        ctx.globalAlpha = 1
      }
      for (const enemy of run.enemies)
        if (enemy.kind === 'lantern') {
          ctx.fillStyle = '#ffd45e14'
          ctx.strokeStyle = '#ffd45e40'
          ctx.lineWidth = 1
          circle(enemy.x + ox, enemy.y + oy, 95)
          ctx.fill()
          ctx.stroke()
        }
      for (const gem of run.gems) {
        const x = gem.x + ox,
          y = gem.y + oy
        if (!seen(x, y, 10)) continue
        const large = gem.value >= 5
        const size = large ? 8 : 5
        ctx.fillStyle = large ? '#ffd45e' : '#9fe0d6'
        ctx.beginPath()
        ctx.moveTo(x, y - size)
        ctx.lineTo(x + size * 0.65, y)
        ctx.lineTo(x, y + size)
        ctx.lineTo(x - size * 0.65, y)
        ctx.fill()
        ctx.fillStyle = '#f4fbff'
        ctx.fillRect(x - 1, y - 2, 1, 3)
      }

      // Off-screen goals keep a marker on the edge pointing the way.
      const edgeOf = target => {
        const dx = target.x - p.x,
          dy = target.y - p.y
        const edge = Math.max(
          Math.abs(dx) / (width / 2 - 26),
          Math.abs(dy) / (height / 2 - 88),
          1
        )
        return {
          x: Math.round(width / 2 + dx / edge),
          y: Math.round(height / 2 + dy / edge),
          away: edge > 1
        }
      }
      for (const packet of run.packets || []) {
        const { x, y, away } = edgeOf(packet)
        ctx.globalAlpha = packet.life < 3 && !reducedMotion ? 0.55 : 1
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(x - 10, y - 13, 20, 26)
        ctx.fillStyle = '#c9d8ff'
        ctx.fillRect(x - 10, y - 13, 20, 5)
        ctx.fillStyle = '#cf2e26'
        ctx.fillRect(x - 2, y - 5, 4, 14)
        ctx.fillRect(x - 7, y, 14, 4)
        ctx.globalAlpha = 1
        if (!away) {
          ctx.strokeStyle = '#ffffff70'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(x, y, 22, 0, (Math.PI * 2 * packet.life) / 14)
          ctx.stroke()
        }
      }
      for (const chest of run.chests) {
        const { x, y } = edgeOf(chest)
        ctx.fillStyle = '#ffd45e30'
        circle(x, y, 22 + (reducedMotion ? 0 : Math.sin(run.time * 5) * 3))
        ctx.fill()
        ctx.fillStyle = '#c99a3f'
        ctx.fillRect(x - 13, y - 9, 26, 19)
        ctx.fillStyle = '#ffd45e'
        ctx.fillRect(x - 13, y - 9, 26, 7)
        ctx.fillStyle = '#cf2e26'
        ctx.fillRect(x - 2, y - 4, 4, 9)
        ctx.fillRect(x - 5, y - 1, 10, 3)
      }
      for (const zone of run.zones) {
        if (zone.kind !== 'lamp') continue
        const mark = edgeOf(zone)
        if (!mark.away) continue
        ctx.fillStyle = '#ffd45e'
        ctx.fillRect(mark.x - 7, mark.y - 7, 14, 14)
      }
      for (const enemy of run.enemies) {
        if (enemy.kind !== 'boss') continue
        const mark = edgeOf(enemy)
        if (!mark.away) continue
        ctx.fillStyle = '#ff6a5e'
        circle(mark.x, mark.y, 9)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(mark.x - 1, mark.y - 5, 3, 6)
        ctx.fillRect(mark.x - 1, mark.y + 3, 3, 2)
      }

      for (const enemy of run.enemies) {
        const x = enemy.x + ox,
          y = enemy.y + oy
        if (!seen(x, y, 60)) continue
        const boss = enemy.kind === 'boss'
        const look = looks[boss ? enemy.boss || 'watcher' : enemy.kind]
        const size = look.size * (enemy.elite ? 1.5 : 1)
        const tall = size * look.ratio
        const bob = reducedMotion
          ? 0
          : Math.sin(run.time * (enemy.kind === 'moth' ? 16 : 6) + enemy.id) * 2
        ctx.globalAlpha = enemy.untouchable > 0 ? 0.4 : 1
        const fuse =
          enemy.kind === 'bomber' && enemy.warning > 0
            ? 1 + (0.85 - enemy.warning) * 0.6
            : 1
        ctx.drawImage(
          enemy.flash > 0 || (fuse > 1 && Math.floor(enemy.warning * 10) % 2)
            ? look.flash
            : look.image,
          Math.round(x - (size * fuse) / 2),
          Math.round(y - (tall * fuse) / 2 + bob),
          size * fuse,
          tall * fuse
        )
        ctx.globalAlpha = 1
        if (enemy.elite || enemy.slow > 0 || enemy.frozen > 0) {
          ctx.lineWidth = 2
          ctx.strokeStyle =
            enemy.frozen > 0
              ? '#d8f5ff'
              : enemy.slow > 0
                ? '#89c4e5'
                : '#ffd45e'
          circle(x, y + tall * 0.42, size * 0.42)
          ctx.stroke()
        }
        if (!boss && (enemy.elite || enemy.hp < enemy.maxHp)) {
          const barY = y - tall / 2 - 8
          ctx.fillStyle = '#20305f'
          ctx.fillRect(x - size / 2, barY, size, 3)
          ctx.fillStyle = '#ff7f72'
          ctx.fillRect(
            x - size / 2,
            barY,
            (size * Math.max(0, enemy.hp)) / enemy.maxHp,
            3
          )
        }
      }
      for (const effect of run.effects) {
        ctx.strokeStyle = EFFECTS[effect.kind] || '#ffb3a8'
        ctx.lineWidth =
          effect.kind === 'burst' ? 10 : effect.kind === 'lightning' ? 2 : 3
        ctx.globalAlpha = Math.min(0.8, effect.life * 3)
        ctx.beginPath()
        if (effect.kind === 'lightning') {
          ctx.moveTo(effect.x + ox, effect.y + oy)
          ctx.lineTo(effect.tx + ox, effect.ty + oy)
        } else {
          const radius = reducedMotion
            ? effect.radius
            : effect.radius * (1 - effect.life / 0.55)
          ctx.arc(
            effect.x + ox,
            effect.y + oy,
            Math.max(1, radius),
            0,
            Math.PI * 2
          )
        }
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      ctx.lineCap = 'round'
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 4
      ctx.beginPath()
      for (const shot of run.shots) {
        ctx.moveTo(shot.x + ox, shot.y + oy)
        ctx.lineTo(shot.x + ox - shot.vx * 0.028, shot.y + oy - shot.vy * 0.028)
      }
      ctx.stroke()
      // The leading half is red, so every quill reads as a small capsule.
      ctx.strokeStyle = '#ff7f72'
      ctx.beginPath()
      for (const shot of run.shots) {
        ctx.moveTo(shot.x + ox, shot.y + oy)
        ctx.lineTo(shot.x + ox - shot.vx * 0.013, shot.y + oy - shot.vy * 0.013)
      }
      ctx.stroke()
      ctx.lineCap = 'butt'
      for (const orb of orbitPositions(run)) {
        ctx.fillStyle = '#cf2e26'
        ctx.fillRect(orb.x + ox - 6, orb.y + oy - 7, 12, 14)
        ctx.fillStyle = '#ffb3a8'
        ctx.fillRect(orb.x + ox - 3, orb.y + oy - 5, 3, 8)
      }

      const px = width / 2,
        py = height / 2
      ctx.fillStyle = '#060d2688'
      ctx.beginPath()
      ctx.ellipse(px, py + 19, 17, 6, 0, 0, Math.PI * 2)
      ctx.fill()
      // The pale arc underfoot refills as the next roll becomes ready.
      const ready = 1 - p.rollClock / p.rollEvery
      ctx.strokeStyle = ready >= 1 ? '#9ff0dc' : '#8fb0ff66'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.ellipse(px, py + 14, 25, 11, 0, 0, Math.PI * 2 * Math.max(0, ready))
      ctx.stroke()
      if (p.shield) {
        ctx.strokeStyle = '#a8d8ff'
        ctx.lineWidth = 2
        circle(px, py, 28)
        ctx.stroke()
      }
      if (run.energy >= 100) {
        ctx.strokeStyle = '#ffd45e'
        ctx.lineWidth = 2
        for (let i = 0; i < 8; i++) {
          const angle = i * 0.785 + (reducedMotion ? 0 : run.time * 1.4)
          ctx.beginPath()
          ctx.moveTo(px + Math.cos(angle) * 25, py + Math.sin(angle) * 25)
          ctx.lineTo(px + Math.cos(angle) * 32, py + Math.sin(angle) * 32)
          ctx.stroke()
        }
      }
      if (p.rolling > 0 && !reducedMotion) {
        for (let i = 3; i > 0; i--) {
          ctx.globalAlpha = 0.12 * (4 - i)
          ctx.drawImage(
            hero,
            px - 20 - p.rollX * i * 17,
            py - 22 - p.rollY * i * 17,
            40,
            40
          )
        }
        ctx.globalAlpha = 1
      }
      const bob = p.moving && !reducedMotion ? Math.sin(run.time * 22) * 1.5 : 0
      ctx.save()
      ctx.translate(px, py + bob)
      if (p.rolling > 0)
        ctx.rotate((1 - p.rolling / 0.26) * Math.PI * 2 * p.facing)
      ctx.scale(p.facing, 1)
      ctx.globalAlpha = p.invincible > 0 && !p.rolling ? 0.65 : 1
      ctx.drawImage(hero, -20, -22, 40, 40)
      ctx.restore()
      ctx.globalAlpha = 1

      for (const hazard of run.hazards) {
        const x = hazard.x + ox,
          y = hazard.y + oy
        if (!seen(x, y, 10)) continue
        ctx.fillStyle = '#4a1220'
        circle(x, y, 8)
        ctx.fill()
        ctx.fillStyle = '#ff8a7d'
        circle(x, y, 6)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(x - 2, y - 3, 3, 3)
      }
      if (run.quality !== 'low') {
        for (const spark of run.sparks) {
          ctx.globalAlpha = Math.min(1, spark.life / 0.35)
          ctx.fillStyle = spark.color
          ctx.fillRect(spark.x + ox, spark.y + oy, 3, 3)
        }
        ctx.globalAlpha = 1
      }
      ctx.textAlign = 'center'
      for (const item of run.floats) {
        const [color, size] = FLOATS[item.tone] || FLOATS.hit
        ctx.globalAlpha = Math.min(1, item.life * 2.6)
        ctx.font = `700 ${size}px sans-serif`
        ctx.strokeStyle = '#0a1533'
        ctx.lineWidth = 3
        const y = item.y + oy - (0.7 - item.life) * 34
        ctx.strokeText(item.text, item.x + ox, y)
        ctx.fillStyle = color
        ctx.fillText(item.text, item.x + ox, y)
      }
      ctx.globalAlpha = 1
      // The dark closes in when hurt; colour only, never a flash.
      const danger = Math.max(
        run.hurtFlash * 1.6,
        p.hp <= Math.max(1, p.maxHp / 4) ? 0.3 : 0
      )
      if (danger > 0) {
        ctx.strokeStyle = `rgba(207,46,38,${Math.min(0.6, danger)})`
        ctx.lineWidth = 16
        ctx.strokeRect(0, 0, width, height)
      }
      if (run.slowmo > 0) {
        ctx.fillStyle = '#9db7ff14'
        ctx.fillRect(0, 0, width, height)
      }
    }
  }
}
