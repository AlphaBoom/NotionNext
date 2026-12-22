// Personal bests stay in this browser, under a key that follows the rules. They never touch the unlock state or
// the leaderboard identity, and an unreadable value simply means no record.
export const RECORDS_KEY = 'quill-personal-best-v2'

const whole = value =>
  Number.isFinite(value) && value > 0 ? Math.floor(value) : 0

export function readRecords(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(RECORDS_KEY)) || {}
    const read = (game, fields) =>
      Object.fromEntries(fields.map(key => [key, whole(saved[game]?.[key])]))
    return {
      night: read('night', ['seconds', 'kills']),
      rush: read('rush', ['score', 'seconds'])
    }
  } catch {
    return {
      night: { seconds: 0, kills: 0 },
      rush: { score: 0, seconds: 0 }
    }
  }
}

/** Keep the better of each figure; returns whether the leading one improved. */
export function saveRecord(game, result, storage) {
  try {
    storage ||= globalThis.localStorage
    const records = readRecords(storage)
    const [lead] = Object.keys(records[game])
    const improved = whole(result[lead]) > records[game][lead]
    for (const key of Object.keys(records[game]))
      records[game][key] = Math.max(records[game][key], whole(result[key]))
    storage.setItem(RECORDS_KEY, JSON.stringify(records))
    return improved
  } catch {
    return false
  }
}

export const formatSeconds = seconds =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
