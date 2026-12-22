const API = (process.env.NEXT_PUBLIC_QUILL_LEADERBOARD_URL || '').replace(
  /\/$/,
  ''
)
export const LEADERBOARD_ENABLED = Boolean(API)
// The season belongs to the rules in this folder, so it is set here and not by
// the deployment: scores from different rules must never share a table.
export const LEADERBOARD_SEASON = 'endless-v2'
export const PAST_SEASON = 'endless-v1'
const PLAYER_KEY = 'quill-leaderboard-player-v1'
const NAME_KEY = 'quill-leaderboard-name-v1'
let memoryPlayer

export function savedNickname() {
  try {
    return localStorage.getItem(NAME_KEY) || ''
  } catch {
    return ''
  }
}
export function saveNickname(name) {
  try {
    localStorage.setItem(NAME_KEY, name)
  } catch {
    /* Private browsing. */
  }
}
function playerId() {
  if (memoryPlayer) return memoryPlayer
  try {
    const saved = localStorage.getItem(PLAYER_KEY)
    if (/^[0-9a-f-]{36}$/i.test(saved || '')) memoryPlayer = saved
  } catch {
    /* Use an in-memory identity if storage is unavailable. */
  }
  if (!memoryPlayer) memoryPlayer = crypto.randomUUID()
  try {
    localStorage.setItem(PLAYER_KEY, memoryPlayer)
  } catch {
    /* Optional. */
  }
  return memoryPlayer
}

async function request(path, body) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch(`${API}${path}`, {
      method: body ? 'POST' : 'GET',
      ...(body
        ? {
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
          }
        : {}),
      signal: controller.signal,
      credentials: 'omit',
      // Explicit refreshes must not restore a cached pre-upload leaderboard.
      cache: 'no-store'
    })
    const data = await response.json()
    if (response.status === 409) {
      // The service does not know this season yet; playing on is unaffected.
      const closed = new Error('新玩法的排行榜还没开放。')
      closed.closed = true
      throw closed
    }
    if (!response.ok) throw new Error(data.error || '排行榜暂时连不上。')
    return data
  } catch (error) {
    if (error.name === 'AbortError' || error instanceof TypeError) {
      throw new Error('排行榜暂时连不上，请稍后重试。')
    }
    throw error
  } finally {
    clearTimeout(timeout)
  }
}

export function loadLeaderboard(season = LEADERBOARD_SEASON) {
  return request(`/v1/leaderboard?season=${encodeURIComponent(season)}`)
}

// Public standings contain only the first 20. Never invent a rank below that
// boundary; existing tied records precede an as-yet unsubmitted result.
export function estimateLeaderboardRank(result, rows) {
  if (!result || !Array.isArray(rows)) return null
  const ahead = rows.filter(row => {
    for (const field of ['durationMs', 'kills', 'bosses']) {
      if (row[field] !== result[field]) return row[field] > result[field]
    }
    return true
  }).length
  return ahead < 20 ? ahead + 1 : null
}

// Begin once per new game, never on resume or upgrade. A slow or failed request
// cannot hold up play; the caught promise cannot produce an unhandled rejection.
export function beginLeaderboardRun() {
  let ticket
  try {
    ticket = request('/v1/runs', {
      playerId: playerId(),
      season: LEADERBOARD_SEASON
    }).then(
      value => ({ value }),
      error => ({ error })
    )
  } catch (error) {
    ticket = Promise.resolve({ error })
  }
  return { ticket, result: null }
}

export async function submitLeaderboardRun(entry, nickname) {
  const { value, error } = await entry.ticket
  if (error?.closed) throw error
  if (error) throw new Error('本局开始时未连上排行榜，请下次挑战时再上传。')
  const data = await request('/v1/scores', {
    runId: value.id,
    token: value.token,
    nickname,
    ...entry.result
  })
  saveNickname(nickname)
  return data
}

export function formatSurvivalTime(ms) {
  const seconds = Math.floor(ms / 1000)
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}.${Math.floor((ms % 1000) / 100)}`
}
