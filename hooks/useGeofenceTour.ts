import { useEffect, useRef } from 'react'

interface GeofenceStop {
  id: string
  latitude: number | string
  longitude: number | string
  trigger_radius_meters: number
}

function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function useGeofenceTour(
  stops: GeofenceStop[],
  enabled: boolean,
  onEnterStop: (stopIndex: number) => void
) {
  const triggeredIds = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!enabled || typeof navigator === 'undefined' || !('geolocation' in navigator)) return

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords

        stops.forEach((stop, index) => {
          if (triggeredIds.current.has(stop.id)) return

          const dist = getDistanceMeters(
            latitude,
            longitude,
            Number(stop.latitude),
            Number(stop.longitude)
          )

          if (dist <= stop.trigger_radius_meters) {
            triggeredIds.current.add(stop.id)
            if ('vibrate' in navigator) navigator.vibrate(200)
            onEnterStop(index)
          }
        })
      },
      (err) => console.warn('Konum alınamadı:', err.message),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [stops, enabled, onEnterStop])
}