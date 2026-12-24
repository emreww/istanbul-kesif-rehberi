'use client'

import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import {
  Headphones,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Navigation,
  ArrowLeft,
  FileText,
  Radio,
  Loader2,
  MapPin,
  ChevronUp,
  ChevronDown,
  ExternalLink,
} from 'lucide-react'

interface TourData {
  id: string
  title: string
  slug: string
  district: string
  description: string | null
  cover_image_url: string | null
  estimated_duration_min: number
  distance_km: number | null
}

interface TourStop {
  id: string
  stop_order: number
  title: string
  description: string | null
  latitude: number
  longitude: number
  trigger_radius_meters: number
  audio_url: string
  duration_seconds: number
  transcript: string | null
  istanbul_place_id: string | null
  place_id: string | null
}

type LatLng = [number, number]

const WALKING_ROUTING_BASE =
  process.env.NEXT_PUBLIC_ROUTING_FOOT_URL ?? 'https://routing.openstreetmap.de/routed-foot'

function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s < 10 ? '0' : ''}${s}`
}

export default function AudioTourDetailPage() {
  const params = useParams<{ slug: string }>()
  const slug = params?.slug
  const supabase = useMemo(() => createClient(), [])

  const [tour, setTour] = useState<TourData | null>(null)
  const [stops, setStops] = useState<TourStop[]>([])
  const [loading, setLoading] = useState(true)

  const [activeIndex, setActiveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [showTranscript, setShowTranscript] = useState(false)
  const [isPanelOpen, setIsPanelOpen] = useState(true)

  const [gpsAutoTrigger, setGpsAutoTrigger] = useState(false)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [leafletLoaded, setLeafletLoaded] = useState(false)
  const [routePath, setRoutePath] = useState<LatLng[]>([])

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const leafletLibRef = useRef<any>(null)
  const userMarkerRef = useRef<any>(null)
  const triggeredStopIdsRef = useRef<Set<string>>(new Set())

  const currentStop = stops[activeIndex] ?? null

  /* 1. Veritabanından Rota ve Durakları Çek */
  useEffect(() => {
    if (!slug) return
    async function fetchTourData() {
      setLoading(true)
      const { data: tourData } = await supabase
        .from('audio_tours')
        .select('*')
        .eq('slug', slug)
        .single()

      if (tourData) {
        setTour(tourData)
        const { data: stopsData } = await supabase
          .from('tour_stops')
          .select('*')
          .eq('tour_id', tourData.id)
          .order('stop_order', { ascending: true })

        if (stopsData) {
          setStops(
            stopsData.map((s: any) => ({
              ...s,
              latitude: Number(s.latitude),
              longitude: Number(s.longitude),
            }))
          )
        }
      }
      setLoading(false)
    }
    void fetchTourData()
  }, [slug, supabase])

  /* 2. Leaflet Haritayı Başlat (Senin app/route/page.tsx ayarlarınla aynı) */
  useEffect(() => {
    let mounted = true
    async function initMap() {
      if (typeof window === 'undefined' || !mapContainerRef.current || mapInstanceRef.current) return
      const L = (await import('leaflet')).default
      await import('leaflet/dist/leaflet.css')
      if (!mounted || !mapContainerRef.current) return

      leafletLibRef.current = L
      const map = (L.map as any)(mapContainerRef.current, {
        center: [41.0256, 28.9744],
        zoom: 15,
        zoomControl: false,
        preferCanvas: true,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map)

      L.control.zoom({ position: 'bottomright' }).addTo(map)
      mapInstanceRef.current = map
      setLeafletLoaded(true)
    }
    void initMap()

    return () => {
      mounted = false
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [loading])

  /* 3. OSRM Yaya Rotası Çek */
  useEffect(() => {
    if (stops.length < 2) {
      setRoutePath(stops.map((s) => [s.latitude, s.longitude]))
      return
    }

    const controller = new AbortController()
    async function fetchWalkingPath() {
      try {
        const coordsQuery = stops.map((s) => `${s.longitude},${s.latitude}`).join(';')
        const url = `${WALKING_ROUTING_BASE}/route/v1/foot/${coordsQuery}?overview=full&geometries=geojson`
        const res = await fetch(url, { signal: controller.signal })
        const data = await res.json()
        const coords = data?.routes?.[0]?.geometry?.coordinates
        if (Array.isArray(coords) && coords.length > 1) {
          setRoutePath(coords.map((c: [number, number]) => [c[1], c[0]]))
          return
        }
      } catch {
        /* Fallback: düz çizgi */
      }
      setRoutePath(stops.map((s) => [s.latitude, s.longitude]))
    }
    void fetchWalkingPath()
    return () => controller.abort()
  }, [stops])

  /* 4. Rota Çizgisini ve Numaralı Durak Pinlerini Çiz */
  useEffect(() => {
    const L = leafletLibRef.current
    const map = mapInstanceRef.current
    if (!L || !map || !leafletLoaded || stops.length === 0) return

    const layer = L.layerGroup()

    if (routePath.length >= 2) {
      L.polyline(routePath, {
        color: '#7c2210',
        weight: 8,
        opacity: 0.35,
      }).addTo(layer)

      L.polyline(routePath, {
        color: '#ff6b4a',
        weight: 5,
        opacity: 0.95,
        dashArray: '2 10',
        lineCap: 'round',
      }).addTo(layer)
    }

    stops.forEach((stop, idx) => {
      const active = idx === activeIndex
      const pinIcon = L.divIcon({
        className: 'custom-audio-stop-pin',
        html: `
          <div style="
            background: ${active ? 'linear-gradient(135deg, #ffffff, #ffd9ce)' : 'linear-gradient(135deg, #ff8a70, #ff6b4a)'};
            color: ${active ? '#0b0f19' : '#ffffff'};
            width: 34px;
            height: 34px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg) scale(${active ? 1.18 : 1});
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 14px rgba(255, 107, 74, ${active ? 0.85 : 0.45});
            border: 2px solid ${active ? '#ff6b4a' : '#ffffff'};
            cursor: pointer;
          ">
            <span style="transform: rotate(45deg); font-weight: 800; font-size: 13px;">${stop.stop_order}</span>
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 34],
      })

      const marker = L.marker([stop.latitude, stop.longitude], {
        icon: pinIcon,
        zIndexOffset: active ? 1500 : 1000 + idx,
      })
      marker.on('click', () => setActiveIndex(idx))
      marker.addTo(layer)
    })

    layer.addTo(map)
    return () => {
      try {
        map.removeLayer(layer)
      } catch {
        /* noop */
      }
    }
  }, [stops, routePath, activeIndex, leafletLoaded])

  /* 5. Aktif Durağa Kamera Odakla */
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !leafletLoaded || !currentStop) return
    map.setView([currentStop.latitude, currentStop.longitude], 17, { animate: true })
  }, [activeIndex, currentStop, leafletLoaded])

  /* 6. GPS Otomatik Tetikleme (Geofencing) */
  useEffect(() => {
    if (!gpsAutoTrigger || !('geolocation' in navigator) || stops.length === 0) return

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setUserLocation({ lat: latitude, lng: longitude })

        stops.forEach((stop, idx) => {
          if (triggeredStopIdsRef.current.has(stop.id)) return
          const dist = getDistanceMeters(latitude, longitude, stop.latitude, stop.longitude)
          if (dist <= stop.trigger_radius_meters) {
            triggeredStopIdsRef.current.add(stop.id)
            if ('vibrate' in navigator) navigator.vibrate(200)
            setActiveIndex(idx)
          }
        })
      },
      (err) => console.warn('GPS izleme hatası:', err.message),
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 10000 }
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [gpsAutoTrigger, stops])

  /* Kullanıcı Konum Pini */
  useEffect(() => {
    const L = leafletLibRef.current
    const map = mapInstanceRef.current
    if (!L || !map || !userLocation) return

    if (userMarkerRef.current) map.removeLayer(userMarkerRef.current)

    const userIcon = L.divIcon({
      className: 'custom-user-location-pin',
      html: `<div style="width:14px;height:14px;background:#14a89f;border:2px solid #fff;border-radius:50%;box-shadow:0 0 12px rgba(20,168,159,0.85);"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    })

    userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
      icon: userIcon,
      zIndexOffset: 2000,
    }).addTo(map)
  }, [userLocation, leafletLoaded])

  /* 7. Ses Çalma ve Kilit Ekranı (Media Session API) */
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !currentStop) return

    setCurrentTime(0)
    audio.src = currentStop.audio_url
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false))
  }, [activeIndex, currentStop])

  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentStop || !tour) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${currentStop.stop_order}. ${currentStop.title}`,
      artist: 'Keşif İstanbul Sesli Rehber',
      album: tour.title,
      artwork: tour.cover_image_url ? [{ src: tour.cover_image_url, sizes: '512x512', type: 'image/jpeg' }] : [],
    })
    navigator.mediaSession.setActionHandler('play', () => {
      audioRef.current?.play()
      setIsPlaying(true)
    })
    navigator.mediaSession.setActionHandler('pause', () => {
      audioRef.current?.pause()
      setIsPlaying(false)
    })
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      if (activeIndex > 0) setActiveIndex(activeIndex - 1)
    })
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      if (activeIndex < stops.length - 1) setActiveIndex(activeIndex + 1)
    })
  }, [currentStop, tour, activeIndex, stops.length])

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => {})
    }
  }, [isPlaying])

  if (loading) {
    return (
      <div className="h-[calc(100dvh-64px)] bg-[var(--color-ink-950)] flex items-center justify-center text-gray-400 gap-2 text-xs">
        <Loader2 className="w-4 h-4 animate-spin text-primary-400" />
        <span>Sesli rota yükleniyor...</span>
      </div>
    )
  }

  if (!tour) {
    return (
      <div className="h-[calc(100dvh-64px)] bg-[var(--color-ink-950)] flex flex-col items-center justify-center text-gray-300 gap-3">
        <p className="text-sm">Rota bulunamadı.</p>
        <Link href="/route/audio" className="text-xs text-primary-400 underline">
          Tüm sesli rotalara dön
        </Link>
      </div>
    )
  }

  return (
    <div className="relative w-full h-[calc(100dvh-64px)] overflow-hidden bg-[var(--color-ink-950)] text-gray-100 flex flex-col md:flex-row">
      <audio
        ref={audioRef}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          if (activeIndex < stops.length - 1) {
            setActiveIndex(activeIndex + 1)
          } else {
            setIsPlaying(false)
          }
        }}
      />

      {/* SOL / ALT KONTROL VE DURAK PANELİ */}
      <div
        className={`fixed md:relative inset-x-0 bottom-0 z-30 transition-all duration-300 flex flex-col bg-[var(--color-ink-950)]/95 backdrop-blur-xl border-t md:border-t-0 md:border-r border-white/10 shadow-2xl ${
          isPanelOpen ? 'h-[78dvh] md:h-full w-full md:w-[440px]' : 'h-16 md:h-full w-full md:w-[440px]'
        }`}
      >
        {/* Üst Başlık */}
        <div
          className="p-3.5 md:p-4 border-b border-white/10 bg-[var(--color-ink-900)]/80 cursor-pointer md:cursor-default"
          onClick={() => {
            if (typeof window !== 'undefined' && window.innerWidth < 768) {
              setIsPanelOpen((p) => !p)
            }
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <Link
              href="/route/audio"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-primary-300 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Tüm Sesli Rotalar</span>
            </Link>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setGpsAutoTrigger((prev) => !prev)
              }}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                gpsAutoTrigger
                  ? 'bg-secondary-500/20 text-secondary-200 border-secondary-400/45'
                  : 'bg-[var(--color-ink-950)] text-gray-300 border-white/10 hover:border-primary-400/40'
              }`}
            >
              <Radio className={`w-3 h-3 ${gpsAutoTrigger ? 'animate-pulse text-secondary-300' : ''}`} />
              <span>{gpsAutoTrigger ? 'GPS Otomatik: Açık' : 'GPS Otomatik: Kapalı'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold text-primary-300">
                {tour.district} • ~{tour.estimated_duration_min} dk
              </span>
              <h1 className="font-serif text-lg md:text-xl text-white leading-tight">
                {tour.title}
              </h1>
            </div>
            <span className="md:hidden text-gray-400">
              {isPanelOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </span>
          </div>
        </div>

        {/* Durak Listesi ve Metin Dökümü */}
        <div className="flex-1 overflow-y-auto p-3.5 md:p-4 space-y-2.5">
          {stops.map((stop, idx) => {
            const isCurrent = idx === activeIndex
            return (
              <div
                key={stop.id}
                onClick={() => setActiveIndex(idx)}
                className={`p-3 rounded-2xl border transition cursor-pointer ${
                  isCurrent
                    ? 'bg-primary-500/15 border-primary-400/50 shadow-lg shadow-primary-500/10'
                    : 'bg-[var(--color-ink-900)]/75 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-primary-500 text-white'
                          : 'bg-[var(--color-ink-950)] text-gray-300 border border-white/15'
                      }`}
                    >
                      {stop.stop_order}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs md:text-sm font-semibold text-white truncate">
                        {stop.title}
                      </h3>
                      {stop.description && (
                        <p className="text-[11px] text-gray-400 truncate mt-0.5">
                          {stop.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <span className="text-[11px] font-semibold text-gray-400 shrink-0">
                    {formatTime(stop.duration_seconds)}
                  </span>
                </div>

                {isCurrent && stop.transcript && (
                  <div className="mt-2.5 pt-2.5 border-t border-white/10" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => setShowTranscript((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary-300 hover:text-primary-200 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{showTranscript ? 'Metin Dökümünü Gizle' : 'Ses Kaydı Metnini Oku'}</span>
                    </button>
                    {showTranscript && (
                      <p className="mt-2 text-xs text-gray-300 leading-relaxed whitespace-pre-line bg-[var(--color-ink-950)]/70 p-3 rounded-xl border border-white/5">
                        {stop.transcript}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Alt Sabit Ses Oynatıcı */}
        {currentStop && (
          <div className="p-3.5 md:p-4 border-t border-white/10 bg-[var(--color-ink-900)]">
            <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1.5">
              <span className="truncate font-semibold text-white">
                {currentStop.stop_order}. {currentStop.title}
              </span>
              <span className="shrink-0 ml-2">
                {formatTime(currentTime)} / {formatTime(duration || currentStop.duration_seconds)}
              </span>
            </div>

            {/* İlerleme Çubuğu (Tıklanabilir Seek Bar) */}
            <input
              type="range"
              min={0}
              max={duration || currentStop.duration_seconds || 100}
              value={currentTime}
              onChange={(e) => {
                const val = Number(e.target.value)
                setCurrentTime(val)
                if (audioRef.current) audioRef.current.currentTime = val
              }}
              className="w-full accent-[#ff6b4a] h-1.5 bg-white/15 rounded-lg cursor-pointer mb-3"
            />

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                className="p-2.5 rounded-full bg-[var(--color-ink-950)] border border-white/10 text-gray-300 hover:text-white disabled:opacity-30 cursor-pointer"
                aria-label="Önceki durak"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                className="flex-1 py-2.5 px-4 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-primary-500/25"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlaying ? 'Duraklat' : 'Dinlemeye Başla'}</span>
              </button>

              <button
                type="button"
                disabled={activeIndex === stops.length - 1}
                onClick={() => setActiveIndex((i) => Math.min(stops.length - 1, i + 1))}
                className="p-2.5 rounded-full bg-[var(--color-ink-950)] border border-white/10 text-gray-300 hover:text-white disabled:opacity-30 cursor-pointer"
                aria-label="Sonraki durak"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${currentStop.latitude},${currentStop.longitude}&travelmode=walking`}
                target="_blank"
                rel="noopener noreferrer"
                title="Bu durağa yürü"
                className="p-2.5 rounded-full bg-[var(--color-ink-950)] border border-white/10 text-secondary-300 hover:border-secondary-400/50"
              >
                <Navigation className="w-4 h-4" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* HARİTA ALANI */}
      <div className="flex-1 h-full w-full relative z-10">
        <div ref={mapContainerRef} className="w-full h-full" />
      </div>
    </div>
  )
}9