/** Compact "time ago": 45s, 3m, 2h, 5d, 3w, 4m, 2y, 10y+. */
export function formatDuration(timestamp: string | number | Date) {
  const currentTime = new Date()
  const elapsedTime = currentTime.getTime() - new Date(timestamp).getTime()
  const seconds = Math.floor(elapsedTime / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(weeks / 4)
  const years = Math.floor(months / 12)

  if (seconds < 60) {
    return `${seconds}s`
  } else if (minutes < 60) {
    return `${minutes}m`
  } else if (hours < 24) {
    return `${hours}h`
  } else if (days < 7) {
    return `${days}d`
  } else if (weeks < 4) {
    return `${weeks}w`
  } else if (months < 12) {
    return `${months}m`
  } else if (years < 10) {
    return `${years}y`
  } else {
    return "10y+"
  }
}
