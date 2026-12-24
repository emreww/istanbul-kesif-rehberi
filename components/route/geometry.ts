import type { LatLng, RouteLeg, RouteResult, TravelMode } from './types'

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return map[c]
  })
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function haversineKm(a: LatLng, b: LatLng): number {
  return calculateDistance(a[0], a[1], b[0], b[1])
}

export function getBearingDeg([lat1, lng1]: LatLng, [lat2, lng2]: LatLng): number {
  const toRad = (d: number) => (d * Math.PI) / 180
  const toDeg = (r: number) => (r * 180) / Math.PI
  const dLng = toRad(lng2 - lng1)
  const y = Math.sin(dLng) * Math.cos(toRad(lat2))
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng)
  return (toDeg(Math.atan2(y, x)) + 360) % 360
}

export function pathLengthKm(path: LatLng[]): number {
  let total = 0
  for (let i = 1; i < path.length; i++) total += haversineKm(path[i - 1], path[i])
  return total
}

export function pointsAlongPath(path: LatLng[], spacingKm: number) {
  const out: { pos: LatLng; bearing: number; at: number }[] = []
  if (path.length < 2 || spacingKm <= 0) return out

  let next = spacingKm / 2
  let acc = 0
  for (let i = 1; i < path.length; i++) {
    const segLen = haversineKm(path[i - 1], path[i])
    if (segLen === 0) continue
    while (acc + segLen >= next) {
      const t = (next - acc) / segLen
      out.push({
        pos: [
          path[i - 1][0] + (path[i][0] - path[i - 1][0]) * t,
          path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t,
        ],
        bearing: getBearingDeg(path[i - 1], path[i]),
        at: next,
      })
      next += spacingKm
    }
    acc += segLen
  }
  return out
}

export function snapIndices(path: LatLng[], points: LatLng[]): number[] {
  const idx: number[] = []
  let from = 0
  points.forEach((p, k) => {
    if (k === 0) {
      idx.push(0)
      return
    }
    if (k === points.length - 1) {
      idx.push(path.length - 1)
      return
    }
    let best = from
    let bestDist = Infinity
    for (let i = from; i < path.length; i++) {
      const d = (path[i][0] - p[0]) ** 2 + (path[i][1] - p[1]) ** 2
      if (d < bestDist) {
        bestDist = d
        best = i
      }
    }
    idx.push(best)
    from = best
  })
  return idx
}

export function estimateDurationMinutes(distanceKm: number, mode: TravelMode, osrmDurationSec?: number): number {
  if (mode !== 'transit' && typeof osrmDurationSec === 'number') {
    return Math.max(1, Math.round(osrmDurationSec / 60))
  }
  if (mode === 'walking') return Math.max(1, Math.round((distanceKm / 4.8) * 60))
  if (mode === 'driving') return Math.max(1, Math.round((distanceKm / 30) * 60))
  return Math.max(2, Math.round((distanceKm / 20) * 60 + 6))
}

export function formatDuration(min: number): string {
  if (min >= 60) return `${Math.floor(min / 60)} sa ${min % 60} dk`
  return `${min} dk`
}

export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`
}

export function buildFallbackRoute(points: LatLng[], mode: TravelMode): RouteResult {
  const legs: RouteLeg[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const km = haversineKm(points[i], points[i + 1])
    legs.push({
      distanceKm: km,
      durationMin: estimateDurationMinutes(km, mode),
      startIdx: i,
      endIdx: i + 1,
    })
  }
  return {
    path: points,
    legs,
    distanceKm: legs.reduce((s, l) => s + l.distanceKm, 0),
    durationMin: legs.reduce((s, l) => s + l.durationMin, 0),
    approximate: true,
    mode,
  }
}
