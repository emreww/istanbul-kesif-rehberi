const RAD = Math.PI / 180
const DAY_MS = 86_400_000
const LAT = 41.0082
const LON = 28.9784
/** Türkiye yıl boyu UTC+3 */
const TR_OFFSET_MS = 3 * 3_600_000

/** Verilen anın İstanbul gününe ait gün batımı (ms). Dış servis gerektirmez, ±2 dk doğru. */
export function istanbulSunset(at: number): number {
  const localNoonUtc = Math.floor((at + TR_OFFSET_MS) / DAY_MS) * DAY_MS + DAY_MS / 2
  const n = Math.round(localNoonUtc / DAY_MS + 2440587.5 - 2451545)
  const meanNoon = n - LON / 360
  const M = (357.5291 + 0.98560028 * meanNoon) % 360
  const C = 1.9148 * Math.sin(M * RAD) + 0.02 * Math.sin(2 * M * RAD) + 0.0003 * Math.sin(3 * M * RAD)
  const lambda = (M + C + 180 + 102.9372) % 360
  const transit = 2451545 + meanNoon + 0.0053 * Math.sin(M * RAD) - 0.0069 * Math.sin(2 * lambda * RAD)
  const sinDec = Math.sin(lambda * RAD) * Math.sin(23.44 * RAD)
  const cosDec = Math.cos(Math.asin(sinDec))
  const hour =
    Math.acos((Math.sin(-0.833 * RAD) - Math.sin(LAT * RAD) * sinDec) / (Math.cos(LAT * RAD) * cosDec)) / RAD
  return (transit + hour / 360 - 2440587.5) * DAY_MS
}

export function istanbulClock(ms: number): string {
  return new Date(ms + TR_OFFSET_MS).toISOString().slice(11, 16)
}

export function sunsetLabel(now: number): string {
  const today = istanbulSunset(now)
  if (now >= today) return `Yarın gün batımı ${istanbulClock(istanbulSunset(now + DAY_MS))}`
  const minutes = Math.max(1, Math.round((today - now) / 60_000))
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  const left = [h && `${h} sa`, m && `${m} dk`].filter(Boolean).join(' ')
  return `Gün batımı ${istanbulClock(today)}, ${left} kaldı`
}
