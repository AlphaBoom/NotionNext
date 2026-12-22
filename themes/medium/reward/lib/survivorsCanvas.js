import { orbitPositions } from './survivors'

import { HEDGEHOG, HEDGEHOG_COLORS } from './hedgehogSprite'
export { HEDGEHOG, HEDGEHOG_COLORS } from './hedgehogSprite'

const BLOB = [
  '0002222000',
  '0022222200',
  '0223222320',
  '0221221220',
  '0222222220',
  '0022222200',
  '0002202200'
]
const MOTH = [
  '200000002',
  '220000022',
  '222101222',
  '022111220',
  '002111200',
  '000010000'
]
const BOSS = [
  '0003003000',
  '0033333300',
  '0333333330',
  '3321331233',
  '3331331333',
  '0333333330',
  '0033333300',
  '0003003000'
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

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) return null
  const sprites = {
    hero: sprite(HEDGEHOG, HEDGEHOG_COLORS),
    blob: sprite(BLOB, { 1: '#0d1a40', 2: '#6fb7a8', 3: '#d3f1ea' }),
    moth: sprite(MOTH, { 1: '#f3e2ff', 2: '#b48fe0' }),
    charger: sprite(MOTH, { 1: '#ffe1dd', 2: '#ff6a5e' }),
    tank: sprite(BLOB, { 1: '#131d45', 2: '#8aa0ea', 3: '#eef2ff' }),
    boss: sprite(BOSS, { 1: '#ffffff', 2: '#2a0d1c', 3: '#e0463c' })
  }
  let width = 900,
    height = 400,
    ratio = 1
  return {
    resize(w, h, quality) {
      width = w
      height = h
      ratio =
        quality === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
      ctx.imageSmoothingEnabled = false
    },
    draw(run, reducedMotion) {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.fillStyle = '#0d1a40'
      ctx.fillRect(0, 0, width, height)
      const p = run.player,
        ox = width / 2 - p.x,
        oy = height / 2 - p.y
      // World-anchored plants make movement clear while the player stays centered.
      const grid = run.quality === 'low' ? 96 : 64
      for (
        let x = Math.floor((p.x - width / 2) / grid) * grid;
        x < p.x + width / 2 + grid;
        x += grid
      ) {
        for (
          let y = Math.floor((p.y - height / 2) / grid) * grid;
          y < p.y + height / 2 + grid;
          y += grid
        ) {
          const n = Math.abs(Math.sin(x * 12.9 + y * 7.3))
          const sx = Math.round(x + ox + n * 20),
            sy = Math.round(y + oy + n * 18)
          ctx.fillStyle = n > 0.6 ? '#2b437f' : '#1b2f66'
          ctx.fillRect(sx, sy, 2, 5)
          ctx.fillRect(sx - 3, sy + 2, 3, 1)
          if (n > 0.9) {
            ctx.fillStyle = '#cf5a55'
            ctx.fillRect(sx + 2, sy - 1, 2, 2)
          }
        }
      }
      ctx.strokeStyle = '#8fb0ff30'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.ellipse(width / 2, height / 2 + 8, 27, 12, 0, 0, Math.PI * 2)
      ctx.stroke()
      for (const gem of run.gems) {
        const x = gem.x + ox,
          y = gem.y + oy
        if (x < -10 || x > width + 10 || y < -10 || y > height + 10) continue
        const large = gem.value >= 5
        const size = large ? 8 : 5
        ctx.fillStyle = large ? '#ffb3a8' : '#9fe0d6'
        ctx.beginPath()
        ctx.moveTo(x, y - size)
        ctx.lineTo(x + size * 0.65, y)
        ctx.lineTo(x, y + size)
        ctx.lineTo(x - size * 0.65, y)
        ctx.fill()
        ctx.fillStyle = '#f4fbff'
        ctx.fillRect(x - 1, y - 2, 1, 3)
        if (large) {
          ctx.font = '12px monospace'
          ctx.textAlign = 'center'
          ctx.fillText(String(gem.value), x, y - 11)
        }
      }
      for (const packet of run.packets || []) {
        const dx = packet.x + ox - width / 2,
          dy = packet.y + oy - height / 2
        // Off-screen packets keep a marker on the edge pointing the way.
        const edge = Math.max(
          Math.abs(dx) / (width / 2 - 26),
          Math.abs(dy) / (height / 2 - 56),
          1
        )
        const x = Math.round(width / 2 + dx / edge),
          y = Math.round(height / 2 + dy / edge)
        ctx.globalAlpha = packet.life < 3 && !reducedMotion ? 0.55 : 1
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(x - 10, y - 13, 20, 26)
        ctx.fillStyle = '#c9d8ff'
        ctx.fillRect(x - 10, y - 13, 20, 5)
        ctx.fillStyle = '#cf2e26'
        ctx.fillRect(x - 2, y - 5, 4, 14)
        ctx.fillRect(x - 7, y, 14, 4)
        ctx.globalAlpha = 1
        if (edge === 1) {
          ctx.strokeStyle = '#ffffff70'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(x, y, 22, 0, (Math.PI * 2 * packet.life) / 14)
          ctx.stroke()
        }
      }
      for (const enemy of run.enemies) {
        const x = enemy.x + ox,
          y = enemy.y + oy
        if (x < -40 || x > width + 40 || y < -40 || y > height + 40) continue
        const size =
          enemy.kind === 'boss'
            ? 54
            : enemy.elite
              ? 38
              : enemy.kind === 'tank'
                ? 34
                : enemy.kind === 'moth'
                  ? 25
                  : 24
        const bob = reducedMotion
          ? 0
          : Math.sin(run.time * (enemy.kind === 'moth' ? 16 : 5) + enemy.id) * 2
        ctx.globalAlpha = enemy.flash > 0 ? 0.55 : 1
        ctx.drawImage(
          sprites[enemy.kind],
          Math.round(x - size / 2),
          Math.round(y - size / 2 + bob),
          size,
          size
        )
        ctx.globalAlpha = 1
        if (enemy.warning > 0) {
          ctx.strokeStyle = enemy.kind === 'boss' ? '#ffb3a8' : '#ff8c80'
          ctx.lineWidth = 2
          ctx.setLineDash([5, 5])
          ctx.beginPath()
          if (enemy.kind === 'charger') {
            ctx.moveTo(x, y)
            ctx.lineTo(x + enemy.dx * 175, y + enemy.dy * 175)
          } else
            ctx.arc(x, y, 36 + (1 - enemy.warning / 0.9) * 14, 0, Math.PI * 2)
          ctx.stroke()
          ctx.setLineDash([])
        }
        if (enemy.elite || enemy.slow > 0 || enemy.frozen > 0) {
          ctx.strokeStyle =
            enemy.frozen > 0
              ? '#d8f5ff'
              : enemy.slow > 0
                ? '#89c4e5'
                : '#ffb3a8'
          ctx.strokeRect(x - size / 2 - 2, y - size / 2 - 2, size + 4, size + 4)
        }
        if (enemy.kind === 'boss' || enemy.elite || enemy.hp < enemy.maxHp) {
          const barWidth = enemy.kind === 'boss' ? 56 : size
          const barY = y - size / 2 - 8
          ctx.fillStyle = '#20305f'
          ctx.fillRect(x - barWidth / 2, barY, barWidth, 3)
          ctx.fillStyle = '#ff7f72'
          ctx.fillRect(
            x - barWidth / 2,
            barY,
            (barWidth * Math.max(0, enemy.hp)) / enemy.maxHp,
            3
          )
        }
      }
      for (const hazard of run.hazards) {
        ctx.fillStyle = '#ff8a7d'
        ctx.beginPath()
        ctx.arc(hazard.x + ox, hazard.y + oy, 5, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = '#4a1220'
        ctx.stroke()
      }
      for (const effect of run.effects) {
        ctx.strokeStyle =
          effect.kind === 'lightning'
            ? '#c7d9ff'
            : effect.kind === 'ice'
              ? '#a9e8f5'
              : '#ffb3a8'
        ctx.lineWidth = effect.kind === 'lightning' ? 2 : 3
        ctx.globalAlpha = Math.min(0.8, effect.life * 3)
        ctx.beginPath()
        if (effect.kind === 'lightning') {
          ctx.moveTo(effect.x + ox, effect.y + oy)
          ctx.lineTo(effect.tx + ox, effect.ty + oy)
        } else {
          const radius = reducedMotion
            ? effect.radius
            : effect.radius * (1 - effect.life / 0.5)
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
      if (p.shield) {
        ctx.strokeStyle = '#a8d8ff'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(width / 2, height / 2, 27, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 3
      ctx.beginPath()
      for (const shot of run.shots) {
        ctx.moveTo(shot.x + ox, shot.y + oy)
        ctx.lineTo(shot.x + ox - shot.vx * 0.024, shot.y + oy - shot.vy * 0.024)
      }
      ctx.stroke()
      // The leading half is red, so every quill reads as a small capsule.
      ctx.strokeStyle = '#ff7f72'
      ctx.beginPath()
      for (const shot of run.shots) {
        ctx.moveTo(shot.x + ox, shot.y + oy)
        ctx.lineTo(shot.x + ox - shot.vx * 0.012, shot.y + oy - shot.vy * 0.012)
      }
      ctx.stroke()
      for (const orb of orbitPositions(run)) {
        ctx.fillStyle = '#cf2e26'
        ctx.fillRect(orb.x + ox - 5, orb.y + oy - 6, 10, 12)
        ctx.fillStyle = '#ffb3a8'
        ctx.fillRect(orb.x + ox - 2, orb.y + oy - 4, 3, 7)
      }
      const bob = p.moving && !reducedMotion ? Math.sin(run.time * 22) * 1.5 : 0
      ctx.save()
      ctx.translate(width / 2, height / 2 + bob)
      ctx.scale(p.facing, 1)
      ctx.globalAlpha = p.invincible > 0 ? 0.65 : 1
      ctx.drawImage(sprites.hero, -20, -22, 40, 40)
      ctx.restore()
      if (run.quality !== 'low')
        for (const spark of run.sparks) {
          ctx.globalAlpha = spark.life / 0.35
          ctx.fillStyle = spark.color
          ctx.fillRect(spark.x + ox, spark.y + oy, 3, 3)
        }
      ctx.globalAlpha = 1
      // A restrained vignette; no screen shake or flashing during combat.
      ctx.fillStyle = '#08123030'
      ctx.fillRect(0, 0, width, 8)
      ctx.fillRect(0, height - 8, width, 8)
    }
  }
}
