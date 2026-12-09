'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import {
  MapPin,
  Search,
  Star,
  Navigation,
  RefreshCw,
  SlidersHorizontal,
  X,
  Footprints,
  ExternalLink,
  Compass,
} from 'lucide-react'

interface NearbyPlace {
  id: string
  name: string
  address: string
  average_rating: number
  total_reviews: number
  latitude: number
  longitude: number
  price_range: number | null
  category_id: number | null
  distance_km: number
}

interface CategoryItem {
  id: number
  name: string
}

const RADIUS_OPTIONS = [
  { label: '1 km', value: 1 },
  { label: '3 km', value: 3 },
  { label: '5 km', value: 5 },
  { label: '15 km', value: 15 },
  { label: 'Tümü', value: 0 },
]

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function formatPriceRange(range: number | null): string {
  if (!range || range < 1) return ''
  return '₺'.repeat(Math.min(4, range))
}

function estimateWalkTime(km: number): string {
  const mins = Math.max(1, Math.round((km / 4.8) * 60))
  if (mins >= 60) {
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return m > 0 ? `~${h} sa ${m} dk yürüyüş` : `~${h} sa yürüyüş`
  }
  return `~${mins} dk yürüyüş`
}

export default function YakinimdaPage() {
  const supabase = useMemo(() => createClient(), [])

  const [rawPlaces, setRawPlaces] = useState<NearbyPlace[]>([])
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [locationLoading, setLocationLoading] = useState(true)
  const [isRefreshingLoc, setIsRefreshingLoc] = useState(false)
  const [error, setError] = useState('')
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null)

  const [q, setQ] = useState('')
  const [kategori, setKategori] = useState('')
  const [fiyat, setFiyat] = useState('')
  const [minPuan, setMinPuan] = useState('')
  const [maxRadius, setMaxRadius] = useState<number>(5)
  const [sortBy, setSortBy] = useState<'distance' | 'rating'>('distance')

  const categoryMap = useMemo(() => {
    const map = new Map<number, string>()
    categories.forEach((c) => map.set(Number(c.id), c.name))
    return map
  }, [categories])

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await supabase.from('categories').select('id, name').order('id')
      setCategories(data ?? [])
    }
    void fetchCategories()
  }, [supabase])

  const requestLocation = useCallback((isManualRefresh = false) => {
    if (!navigator.geolocation) {
      setError('Tarayıcınız konum paylaşımını desteklemiyor.')
      setLoading(false)
      setLocationLoading(false)
      return
    }

    if (isManualRefresh) {
      setIsRefreshingLoc(true)
    } else {
      setLocationLoading(true)
    }
    setError('')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setLocationLoading(false)
        setIsRefreshingLoc(false)
      },
      () => {
        setError('Konum izni reddedildi. Konum paylaşımına izin vererek yakındaki mekanları görebilirsiniz.')
        setLoading(false)
        setLocationLoading(false)
        setIsRefreshingLoc(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }, [])

  useEffect(() => {
    requestLocation(false)
  }, [requestLocation])

  const fetchPlaces = useCallback(async () => {
    if (!userLocation) return

    setLoading(true)
    setError('')

    let query = supabase
      .from('places')
      .select('id, name, address, average_rating, total_reviews, latitude, longitude, price_range, category_id')
      .eq('status', 'approved')
      .not('latitude', 'is', null)
      .not('longitude', 'is', null)

    if (maxRadius > 0) {
      const latDelta = (maxRadius * 1.25) / 111
      const lngDelta = (maxRadius * 1.25) / (111 * Math.cos((userLocation.latitude * Math.PI) / 180))
      query = query
        .gte('latitude', userLocation.latitude - latDelta)
        .lte('latitude', userLocation.latitude + latDelta)
        .gte('longitude', userLocation.longitude - lngDelta)
        .lte('longitude', userLocation.longitude + lngDelta)
    }

    if (kategori) {
      query = query.eq('category_id', Number(kategori))
    }

    if (fiyat) {
      query = query.eq('price_range', Number(fiyat))
    }

    if (minPuan) {
      query = query.gte('average_rating', Number(minPuan))
    }

    const { data, error: fetchError } = await query

    if (fetchError) {
      setError('Mekanlar yüklenirken bir sorun oluştu.')
      setLoading(false)
      return
    }

    if (data) {
      const withDistance: NearbyPlace[] = data
        .map((place: any) => ({
          ...place,
          distance_km: calculateDistance(
            userLocation.latitude,
            userLocation.longitude,
            Number(place.latitude),
            Number(place.longitude)
          ),
        }))
        .filter((place: NearbyPlace) => (maxRadius > 0 ? place.distance_km <= maxRadius : true))

      setRawPlaces(withDistance)
    }

    setLoading(false)
  }, [supabase, userLocation, kategori, fiyat, minPuan, maxRadius])

  useEffect(() => {
    if (userLocation) {
      void fetchPlaces()
    }
  }, [userLocation, fetchPlaces])

  const filteredPlaces = useMemo(() => {
    const search = q.trim().toLocaleLowerCase('tr-TR')
    const list = search
      ? rawPlaces.filter(
          (p) =>
            p.name.toLocaleLowerCase('tr-TR').includes(search) ||
            (p.address && p.address.toLocaleLowerCase('tr-TR').includes(search))
        )
      : [...rawPlaces]

    list.sort((a, b) => {
      if (sortBy === 'rating') {
        return Number(b.average_rating) - Number(a.average_rating) || a.distance_km - b.distance_km
      }
      return a.distance_km - b.distance_km
    })

    return list.slice(0, 30)
  }, [rawPlaces, q, sortBy])

  const hasActiveFilters = Boolean(q || kategori || fiyat || minPuan || maxRadius !== 5)

  const resetFilters = () => {
    setQ('')
    setKategori('')
    setFiyat('')
    setMinPuan('')
    setMaxRadius(5)
    setSortBy('distance')
  }

  if (locationLoading) {
    return (
      <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] flex items-center justify-center px-4">
        <div className="glass-panel text-center p-8 max-w-sm w-full">
          <div className="w-12 h-12 rounded-2xl bg-primary-500/15 border border-primary-400/35 flex items-center justify-center text-primary-300 mx-auto mb-4 shadow-[0_0_24px_rgba(255,107,74,0.2)]">
            <Navigation className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="font-serif text-xl text-white">Konumun Alınıyor</h2>
          <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
            Çevrendeki en yakın İstanbul durakları sıralanıyor...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] text-gray-100 flex items-center justify-center px-4 py-16">
        <div className="glass-panel text-center p-8 max-w-md w-full animate-[var(--animate-page-enter)]">
          <div className="w-14 h-14 rounded-2xl bg-red-950/60 border border-red-500/35 flex items-center justify-center text-red-300 mx-auto mb-4">
            <MapPin className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-xl text-white mb-2">Konuma Erişilemedi</h2>
          <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">{error}</p>
          <button
            type="button"
            onClick={() => requestLocation(false)}
            className="btn-primary mt-6"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Tekrar Dene</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] text-gray-100 pb-20">
      {/* Boğaz Gecesi ambient ışık katmanı */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(55% 45% at 18% 6%, rgba(255, 107, 74, 0.12), transparent 65%), radial-gradient(50% 45% at 85% 20%, rgba(20, 168, 159, 0.1), transparent 65%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-10 animate-[var(--animate-page-enter)]">
        {/* ÜST BAŞLIK & KONUM YENİLE */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-500/15 border border-secondary-400/35 text-secondary-200 text-xs font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-secondary-400 animate-pulse" />
              <span>Konum Aktif</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-primary-500/15 border border-primary-400/35 flex items-center justify-center text-primary-300 shadow-[0_0_24px_rgba(255,107,74,0.18)] shrink-0">
                <Compass className="w-5 h-5" strokeWidth={2} />
              </div>
              <h1 className="display text-3xl sm:text-5xl text-white">
                Yakınımdaki <span className="gradient-text-orange">Mekanlar</span>
              </h1>
            </div>
            <p className="text-gray-300 text-xs sm:text-sm mt-2">
              Bulunduğun konuma göre yürüme ve kısa sürüş mesafesindeki onaylı mekanlar.
            </p>
          </div>

          <button
            type="button"
            onClick={() => requestLocation(true)}
            disabled={isRefreshingLoc}
            className="btn-secondary btn-sm self-start sm:self-auto shrink-0 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-primary-400 ${isRefreshingLoc ? 'animate-spin' : ''}`} />
            <span>{isRefreshingLoc ? 'Güncelleniyor...' : 'Konumu Yenile'}</span>
          </button>
        </div>

        {/* MESAFE YARIÇAPI & SIRALAMA */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 mr-1">
              Mesafe:
            </span>
            {RADIUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setMaxRadius(opt.value)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  maxRadius === opt.value
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'bg-[var(--color-ink-900)] hover:bg-white/[0.08] text-gray-300 border border-white/10'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 bg-[var(--color-ink-900)] p-1 rounded-full border border-white/10">
            <button
              type="button"
              onClick={() => setSortBy('distance')}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                sortBy === 'distance' ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-300 hover:text-white'
              }`}
            >
              En Yakın
            </button>
            <button
              type="button"
              onClick={() => setSortBy('rating')}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                sortBy === 'rating' ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-300 hover:text-white'
              }`}
            >
              En Yüksek Puan
            </button>
          </div>
        </div>

        {/* FİLTRE PANELİ */}
        <div className="glass-panel p-5 sm:p-6 mb-8 space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-primary-400" />
              <span>Filtrele</span>
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary-300 hover:text-primary-200 transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Sıfırla</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-gray-400 mb-1.5">
                Arama
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Mekan veya ilçe..."
                  className="input-field !pl-10 !pr-9"
                />
                {q && (
                  <button
                    type="button"
                    aria-label="Aramayı temizle"
                    onClick={() => setQ('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-gray-400 mb-1.5">
                Kategori
              </label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="input-field cursor-pointer"
              >
                <option value="">Tümü</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-gray-400 mb-1.5">
                Fiyat Aralığı
              </label>
              <select
                value={fiyat}
                onChange={(e) => setFiyat(e.target.value)}
                className="input-field cursor-pointer"
              >
                <option value="">Tümü</option>
                <option value="1">₺ · Ekonomik</option>
                <option value="2">₺₺ · Orta</option>
                <option value="3">₺₺₺ · Üst Segment</option>
                <option value="4">₺₺₺₺ · Lüks</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-gray-400 mb-1.5">
                Minimum Puan
              </label>
              <select
                value={minPuan}
                onChange={(e) => setMinPuan(e.target.value)}
                className="input-field cursor-pointer"
              >
                <option value="">Seçiniz</option>
                <option value="4">4+ Yıldız</option>
                <option value="3">3+ Yıldız</option>
                <option value="2">2+ Yıldız</option>
                <option value="1">1+ Yıldız</option>
              </select>
            </div>
          </div>
        </div>

        {/* SONUÇ SAYISI */}
        {!loading && (
          <div className="flex items-center justify-between text-xs text-gray-400 mb-4 px-1">
            <span>
              <strong className="text-white">{filteredPlaces.length}</strong> mekan bulundu
              {maxRadius > 0 ? ` (${maxRadius} km çevrede)` : ''}
            </span>
          </div>
        )}

        {/* SONUÇLAR */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-28 rounded-2xl bg-[var(--color-ink-900)]/75 border border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : filteredPlaces.length > 0 ? (
          <div className="stagger space-y-4">
            {filteredPlaces.map((place) => {
              const catName = place.category_id ? categoryMap.get(Number(place.category_id)) : null
              const priceLabel = formatPriceRange(place.price_range)
              const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`

              return (
                <div key={place.id} className="glass-card group p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Sol Bilgi Alanı */}
                    <Link href={`/mekan/${place.id}`} className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        {catName && (
                          <span className="px-2.5 py-0.5 rounded-full bg-secondary-500/15 border border-secondary-400/30 text-secondary-200 text-xs font-semibold">
                            {catName}
                          </span>
                        )}
                        {priceLabel && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-ink-900)] border border-white/10 text-gray-300 text-xs font-medium">
                            {priceLabel}
                          </span>
                        )}
                      </div>

                      <h2 className="font-serif text-xl sm:text-2xl text-white group-hover:text-primary-300 transition-colors truncate">
                        {place.name}
                      </h2>

                      <p className="text-gray-400 text-xs sm:text-sm mt-1 truncate flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-primary-400 shrink-0" />
                        <span className="truncate">{place.address}</span>
                      </p>

                      <div className="flex items-center gap-3 mt-3 text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-gold-300">
                          <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
                          <span>{Number(place.average_rating).toFixed(1)}</span>
                          <span className="text-gray-400 font-normal">
                            ({place.total_reviews || 0} yorum)
                          </span>
                        </span>

                        <span className="text-gray-600">•</span>

                        <span className="inline-flex items-center gap-1 text-gray-300">
                          <Footprints className="w-3.5 h-3.5 text-secondary-300" />
                          <span>{estimateWalkTime(place.distance_km)}</span>
                        </span>
                      </div>
                    </Link>

                    {/* Sağ Mesafe & Yol Tarifi Alanı */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2.5 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/10 shrink-0">
                      <div className="sm:text-right">
                        <div className="font-serif text-2xl sm:text-3xl font-bold text-primary-300 leading-none">
                          {place.distance_km < 1
                            ? `${Math.round(place.distance_km * 1000)} m`
                            : `${place.distance_km.toFixed(1)} km`}
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">mesafede</p>
                      </div>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary btn-sm hover:!border-primary-400/50 hover:!text-primary-200"
                      >
                        <Navigation className="w-3.5 h-3.5 text-primary-400" />
                        <span>Yol Tarifi</span>
                        <ExternalLink className="w-3 h-3 opacity-75" />
                      </a>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="glass-card text-center py-14 px-6">
            <div className="w-12 h-12 rounded-2xl bg-primary-500/15 border border-primary-400/35 flex items-center justify-center text-primary-300 mx-auto mb-3">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl text-white">Kriterlere uygun yakın mekan bulunamadı</h3>
            <p className="text-xs sm:text-sm text-gray-400 mt-1.5 max-w-md mx-auto leading-relaxed">
              Mesafe yarıçapını artırabilir veya aktif filtreleri sıfırlayarak çevrendeki tüm durakları görebilirsin.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-secondary btn-sm mt-5"
              >
                <X className="w-3.5 h-3.5 text-primary-400" />
                <span>Filtreleri Temizle</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}