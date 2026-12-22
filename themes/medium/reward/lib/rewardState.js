export const REWARD_KEY = 'notionnext:new-game-reward:v1'
export const EMPTY_REWARD = { unlocked: false, enabled: false }

export function readReward(storage) {
  try {
    const value = JSON.parse(storage.getItem(REWARD_KEY))
    return value?.unlocked === true
      ? { unlocked: true, enabled: value.enabled === true }
      : { ...EMPTY_REWARD }
  } catch {
    return { ...EMPTY_REWARD }
  }
}

export function writeReward(storage, value) {
  try {
    storage.setItem(REWARD_KEY, JSON.stringify(value))
  } catch {
    /* Private browsing may disallow persistence. */
  }
}

export function rewardAfterVictory(phase, current = EMPTY_REWARD) {
  if (current.unlocked) return null
  return phase === 'won' ? { unlocked: true, enabled: true } : null
}

/** `#new-game` on a Vercel preview address shows the theme without a win. */
export const isPreviewVisit = ({ hostname, hash }) =>
  hash === '#new-game' && hostname.endsWith('.vercel.app')

// The hidden theme's own day or night; the blog's setting is a separate one.
export const NIGHT_KEY = 'quill-new-game-night-v1'
export function readNight() {
  try {
    return localStorage.getItem(NIGHT_KEY) === '1'
  } catch {
    return false
  }
}
export function writeNight(night) {
  try {
    localStorage.setItem(NIGHT_KEY, night ? '1' : '0')
  } catch {
    /* The switch still works for this visit. */
  }
}
