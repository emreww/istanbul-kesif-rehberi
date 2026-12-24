'use client'

import { useEffect, useRef } from 'react'
import { PIN_SVG } from '@/lib/mapPin'
import { quietTiles } from '@/lib/tiles'

/** Mekanın yerini gösteren küçük harita. Leaflet ancak ekrana yaklaşınca yüklenir. */
export default function MiniMap({ latitude, longitude, name }: { latitude: number; longitude: number; name: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = ref.current
    if (!host) return
    let map: { remove: () => void } | null = null
    let cancelled = false

    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        const L = (await import('leaflet')).default
        await import('leaflet/dist/leaflet.css')
        if (cancelled) return
        const view = L.map(host, { center: [latitude, longitude], zoom: 15, scrollWheelZoom: false, dragging: !L.Browser.mobile })
        quietTiles(L).addTo(view)
        L.marker([latitude, longitude], {
          keyboard: false,
          icon: L.divIcon({ className: '', html: `<span class="map-pin">${PIN_SVG}</span>`, iconSize: [36, 36], iconAnchor: [18, 18] }),
        }).addTo(view)
        map = view
      },
      { rootMargin: '200px' }
    )
    io.observe(host)

    return () => {
      cancelled = true
      io.disconnect()
      map?.remove()
    }
  }, [latitude, longitude])

  return <div ref={ref} role="region" aria-label={`${name} haritadaki yeri`} className="isolate h-56 w-full bg-ink-900" />
}
