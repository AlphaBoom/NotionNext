// Every sound is synthesised on the spot: no files, nothing loaded until play.
export const SOUND_KEY = 'quill-sound-v1'

export function soundEnabled(storage = globalThis.localStorage) {
  try {
    return storage.getItem(SOUND_KEY) !== 'off'
  } catch {
    return true
  }
}
function saveSound(on) {
  try {
    localStorage.setItem(SOUND_KEY, on ? 'on' : 'off')
  } catch {
    /* Private browsing keeps the choice for this visit only. */
  }
}

// [wave, from Hz, to Hz, seconds, volume, delay?]
const VOICES = {
  fire: [['triangle', 760, 420, 0.05, 0.03]],
  hit: [['square', 210, 150, 0.04, 0.025]],
  kill: [['triangle', 330, 520, 0.08, 0.06]],
  gem: [['sine', 880, 1180, 0.07, 0.045]],
  roll: [['sawtooth', 190, 460, 0.16, 0.05]],
  jump: [['sine', 300, 720, 0.18, 0.08]],
  stomp: [
    ['square', 220, 70, 0.14, 0.09],
    ['sine', 520, 900, 0.12, 0.06, 0.04]
  ],
  graze: [
    ['sine', 1240, 1860, 0.12, 0.07],
    ['sine', 1660, 2480, 0.16, 0.05, 0.06]
  ],
  charged: [
    ['sine', 660, 660, 0.1, 0.07],
    ['sine', 990, 990, 0.2, 0.07, 0.1]
  ],
  burst: [
    ['sawtooth', 130, 38, 0.5, 0.16],
    ['triangle', 620, 1400, 0.3, 0.06]
  ],
  blast: [['sawtooth', 150, 45, 0.25, 0.08]],
  shot: [['square', 320, 190, 0.1, 0.035]],
  shield: [['sine', 1050, 620, 0.2, 0.08]],
  hurt: [['sawtooth', 240, 70, 0.28, 0.13]],
  packet: [
    ['sine', 620, 620, 0.08, 0.07],
    ['sine', 930, 930, 0.14, 0.07, 0.07]
  ],
  gate: [
    ['triangle', 520, 520, 0.07, 0.08],
    ['triangle', 780, 780, 0.12, 0.08, 0.06]
  ],
  loss: [['triangle', 420, 210, 0.22, 0.08]],
  elite: [
    ['triangle', 440, 440, 0.09, 0.08],
    ['triangle', 660, 660, 0.09, 0.08, 0.08],
    ['triangle', 880, 880, 0.2, 0.08, 0.16]
  ],
  chest: [
    ['sine', 523, 523, 0.1, 0.08],
    ['sine', 659, 659, 0.1, 0.08, 0.08],
    ['sine', 784, 784, 0.1, 0.08, 0.16],
    ['sine', 1046, 1046, 0.26, 0.08, 0.24]
  ],
  level: [
    ['triangle', 587, 587, 0.09, 0.07],
    ['triangle', 880, 880, 0.2, 0.07, 0.09]
  ],
  event: [
    ['square', 294, 294, 0.12, 0.05],
    ['square', 294, 294, 0.16, 0.05, 0.18]
  ],
  angry: [['sawtooth', 90, 190, 0.45, 0.1]],
  boss: [
    ['sawtooth', 98, 92, 0.45, 0.11],
    ['sawtooth', 116, 110, 0.6, 0.11, 0.3]
  ],
  bossDown: [
    ['sawtooth', 160, 36, 0.7, 0.14],
    ['sine', 523, 1046, 0.5, 0.08, 0.2]
  ],
  curtain: [
    ['triangle', 392, 392, 0.12, 0.07, 0.1],
    ['triangle', 523, 523, 0.12, 0.07, 0.24],
    ['triangle', 659, 659, 0.12, 0.07, 0.38],
    ['triangle', 784, 784, 0.34, 0.08, 0.52],
    ['triangle', 659, 659, 0.12, 0.07, 0.9],
    ['triangle', 784, 784, 0.12, 0.07, 1.04],
    ['triangle', 1046, 1046, 0.9, 0.09, 1.18],
    ['sine', 1318, 1318, 0.9, 0.04, 1.18],
    ['sine', 1568, 1568, 0.9, 0.03, 1.18]
  ],
  won: [
    ['triangle', 523, 523, 0.14, 0.09],
    ['triangle', 659, 659, 0.14, 0.09, 0.14],
    ['triangle', 784, 784, 0.14, 0.09, 0.28],
    ['triangle', 1046, 1046, 0.5, 0.09, 0.42]
  ],
  lost: [
    ['triangle', 392, 370, 0.2, 0.08],
    ['triangle', 294, 277, 0.2, 0.08, 0.2],
    ['triangle', 220, 196, 0.5, 0.08, 0.4]
  ]
}
// Repeating cues are thinned out so a crowded screen stays a soft patter.
const GAPS = { fire: 90, hit: 60, kill: 45, gem: 45, shot: 90, blast: 70 }
const BUZZ = {
  hurt: 45,
  burst: 40,
  bossDown: [30, 40, 60],
  graze: 12,
  stomp: 18,
  lost: 90
}

// Two loops, one per game: a slow night walk and a brisk morning run.
const TUNES = {
  night: {
    step: 0.29,
    bass: [110, 0, 0, 98, 0, 0, 87.3, 0],
    notes: [440, 0, 523, 0, 659, 0, 523, 392, 0, 440, 0, 330, 392, 0, 0, 0]
  },
  rush: {
    step: 0.165,
    bass: [131, 0, 131, 196, 0, 196, 175, 0],
    notes: [523, 0, 659, 784, 0, 659, 880, 0, 784, 0, 659, 587, 0, 659, 523, 0]
  }
}

export function createAudio(tune) {
  let context = null,
    master = null,
    on = soundEnabled(),
    timer = 0,
    step = 0,
    nextNote = 0,
    heat = 0
  const last = {}
  const open = () => {
    if (context || !on) return
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!Context) return
    try {
      context = new Context()
      master = context.createGain()
      master.gain.value = 0.7
      const limiter = context.createDynamicsCompressor()
      master.connect(limiter)
      limiter.connect(context.destination)
    } catch {
      context = null
    }
  }
  const voice = ([type, from, to, seconds, volume, delay = 0], at) => {
    const start = (at ?? context.currentTime) + delay
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(from, start)
    if (to !== from)
      oscillator.frequency.exponentialRampToValueAtTime(to, start + seconds)
    gain.gain.setValueAtTime(volume, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds)
    oscillator.connect(gain)
    gain.connect(master)
    oscillator.start(start)
    oscillator.stop(start + seconds + 0.02)
  }
  const schedule = () => {
    if (!context || context.state !== 'running') return
    const { step: length, bass, notes } = TUNES[tune]
    if (nextNote < context.currentTime) nextNote = context.currentTime + 0.05
    while (nextNote < context.currentTime + 0.3) {
      const low = bass[step % bass.length],
        high = notes[step % notes.length]
      if (low) voice(['triangle', low, low, length * 1.6, 0.05], nextNote)
      if (high && (heat || step % 32 < 16))
        voice(['sine', high, high, length * 1.4, 0.022], nextNote)
      if (heat && step % 2) voice(['square', 1800, 900, 0.03, 0.008], nextNote)
      nextNote += length / (1 + heat * 0.12)
      step++
    }
  }
  return {
    get on() {
      return on
    },
    /** Call from a tap or key press; browsers refuse sound any earlier. */
    start() {
      open()
      if (!context) return
      context.resume?.().catch?.(() => {})
      clearInterval(timer)
      timer = setInterval(schedule, 120)
    },
    stop() {
      clearInterval(timer)
      timer = 0
    },
    /** 0 while strolling, 1 against a boss. */
    setHeat(value) {
      heat = value
    },
    play(cues) {
      const now = globalThis.performance?.now?.() ?? 0
      for (const name of new Set(cues)) {
        if (now - (last[name] ?? -Infinity) < (GAPS[name] || 0)) continue
        last[name] = now
        if (on && BUZZ[name]) globalThis.navigator?.vibrate?.(BUZZ[name])
        if (on && context && VOICES[name])
          for (const part of VOICES[name]) voice(part)
      }
    },
    toggle() {
      on = !on
      saveSound(on)
      if (on) this.start()
      else {
        this.stop()
        context?.suspend?.().catch?.(() => {})
      }
      return on
    },
    close() {
      this.stop()
      context?.close?.().catch?.(() => {})
      context = null
    }
  }
}
