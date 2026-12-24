'use client'

import { ILCELER } from '@/lib/districts'
import { ratingText } from '@/lib/rating'
import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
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
} from 'lucide-react'
import { EXCLUDED_CATEGORY_IDS, EXCLUDED_FILTER_VALUE } from '@/lib/categories'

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

  const [places, setPlaces] = useState<NearbyPlace[]>([])
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [locationLoading, setLocationLoading] = useState(true)
  const [isRefreshingLoc, setIsRefreshingLoc] = useState(false)
  const [error, setError] = useState('')
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null)

  const [q, setQ] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const requestRef = useRef(0)
  const [kategori, setKategori] = useState('')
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

  // Konum paylaşılmazsa ilçe seçilir; merkez, o ilçedeki kayıtların ortancasıdır
  const [district, setDistrict] = useState('')
  const [districtLoading, setDistrictLoading] = useState(false)
  const chooseDistrict = async (name: string) => {
    if (!name) return
    setDistrictLoading(true)
    const { data } = await supabase
      .from('places')
      .select('latitude, longitude')
      .eq('status', 'approved')
      .eq('district', name)
      .not('category_id', 'in', EXCLUDED_FILTER_VALUE)
      .limit(500)
    setDistrictLoading(false)
    if (!data?.length) {
      setError('Bu ilçenin mekanları alınamadı. Bağlantını kontrol edip tekrar dene.')
      return
    }
    const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)]
    setDistrict(name)
    setError('')
    setLocationLoading(false)
    setLoading(true)
    setUserLocation({
      latitude: median(data.map((row) => Number(row.latitude))),
      longitude: median(data.map((row) => Number(row.longitude))),
    })
  }

  const requestLocation = useCallback((isManualRefresh = false) => {
    if (!navigator.geolocation) {
      setError('Tarayıcın konum paylaşımını desteklemiyor. İlçe seçerek devam edebilirsin.')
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
        setDistrict('')
        setLocationLoading(false)
        setIsRefreshingLoc(false)
      },
      () => {
        setError('Konumun paylaşılmadı ya da alınamadı. İlçe seçerek devam edebilirsin.')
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

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(q.trim()), 300)
    return () => clearTimeout(timer)
  }, [q])

  const fetchPlaces = useCallback(async () => {
    if (!userLocation) return

    setLoading(true)
    setError('')

    const requestId = ++requestRef.current
    const { data, error: fetchError } = await supabase.rpc('nearby_places', {
      lat: userLocation.latitude,
      lng: userLocation.longitude,
      radius_km: maxRadius,
      category: kategori ? Number(kategori) : null,
      // Ad ile aranınca her kayıt bulunabilsin, /kesfet ile aynı davranış
      excluded: debouncedQ ? [] : EXCLUDED_CATEGORY_IDS,
      search: debouncedQ || null,
      sort_by: sortBy,
    })
    // Geç gelen eski yanıt yeni sonuçların üzerine yazmasın
    if (requestId !== requestRef.current) return

    if (fetchError) {
      setError('Mekanlar yüklenirken bir sorun oluştu.')
    } else {
      setPlaces((data ?? []) as NearbyPlace[])
    }

    setLoading(false)
  }, [supabase, userLocation, kategori, maxRadius, debouncedQ, sortBy])

  useEffect(() => {
    if (userLocation) {
      void fetchPlaces()
    }
  }, [userLocation, fetchPlaces])

  const hasActiveFilters = Boolean(q || kategori || maxRadius !== 5)

  const resetFilters = () => {
    setQ('')
    setKategori('')
    setMaxRadius(5)
    setSortBy('distance')
  }

  const districtSelect = (
    <label className="block text-left">
      <span className="mb-2 block text-sm font-medium text-slate-200">İlçe</span>
      <select
        value={district}
        disabled={districtLoading}
        onChange={(e) => void chooseDistrict(e.target.value)}
        className="input-field"
      >
        <option value="">{districtLoading ? 'Yükleniyor' : 'İlçe seç'}</option>
        {ILCELER.map((name) => (
          <option key={name} value={name}>{name}</option>
        ))}
      </select>
    </label>
  )

  if (locationLoading || error) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-ink-950 px-4 py-16 text-gray-100">
        <div className="mx-auto max-w-md">
          <h1 className="display text-3xl sm:text-4xl text-white">Yakınımdaki mekanlar</h1>
          <p role="status" className="mt-3 text-slate-200">
            {error || 'Konumun alınıyor. Beklemek istemezsen ilçe seçebilirsin.'}
          </p>
          <div className="card-static mt-6 space-y-5 p-6">
            {districtSelect}
            {error && (
              <button type="button" onClick={() => requestLocation(false)} className="btn-secondary w-full">
                <RefreshCw className="w-4 h-4" />
                Konumumu tekrar dene
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] text-gray-100 pb-20">
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-10 animate-[var(--animate-page-enter)]">
        {/* ÜST BAŞLIK & KONUM YENİLE */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h1 className="display text-3xl sm:text-5xl text-white">
              {district ? `${district} çevresi` : 'Yakınımdaki mekanlar'}
            </h1>
            <p className="text-slate-300 text-sm mt-2">
              {district
                ? 'Mesafeler ilçedeki mekanların orta noktasına göre hesaplanır.'
                : 'Bulunduğun konuma en yakından uzağa sıralanır.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => requestLocation(true)}
            disabled={isRefreshingLoc}
            className="btn-secondary btn-sm self-start sm:self-auto shrink-0 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-secondary-300 ${isRefreshingLoc ? 'animate-spin' : ''}`} />
            <span>{isRefreshingLoc ? 'Güncelleniyor...' : district ? 'Konumumu kullan' : 'Konumu yenile'}</span>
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
                    ? 'bg-primary-500 text-ink-950 shadow-sm'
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
                sortBy === 'distance' ? 'bg-primary-500 text-ink-950 shadow-sm' : 'text-gray-300 hover:text-white'
              }`}
            >
              En Yakın
            </button>
            <button
              type="button"
              onClick={() => setSortBy('rating')}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                sortBy === 'rating' ? 'bg-primary-500 text-ink-950 shadow-sm' : 'text-gray-300 hover:text-white'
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
              <SlidersHorizontal className="w-3.5 h-3.5 text-secondary-300" />
              <span>Filtrele</span>
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-secondary-300 hover:text-white transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Sıfırla</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-gray-400 mb-1.5">
                Arama
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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

          </div>
        </div>

        {/* SONUÇ SAYISI */}
        {!loading && (
          <div className="flex items-center justify-between text-xs text-gray-400 mb-4 px-1">
            <span>
              <strong className="text-white">{places.length}</strong> mekan bulundu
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
        ) : places.length > 0 ? (
          <div className="stagger space-y-4">
            {places.map((place) => {
              const catName = place.category_id ? categoryMap.get(Number(place.category_id)) : null
              const priceLabel = formatPriceRange(place.price_range)
              const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`

              return (
                <div key={place.id} className="card p-5 sm:p-6">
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

                      <h2 className="font-serif text-xl sm:text-2xl text-white group-hover:text-white transition-colors truncate">
                        {place.name}
                      </h2>

                      <p className="text-gray-400 text-xs sm:text-sm mt-1 truncate flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-secondary-300 shrink-0" />
                        <span className="truncate">{place.address}</span>
                      </p>

                      <div className="flex items-center gap-3 mt-3 text-xs">
                        {Number(place.total_reviews) > 0 && (
                          <span className="inline-flex items-center gap-1 font-semibold text-gold-300">
                            <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
                            {ratingText(place.average_rating)}
                            <span className="text-slate-300 font-normal">({place.total_reviews})</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-gray-300">
                          <Footprints className="w-3.5 h-3.5 text-secondary-300" />
                          <span>{estimateWalkTime(place.distance_km)}</span>
                        </span>
                      </div>
                    </Link>

                    {/* Sağ Mesafe & Yol Tarifi Alanı */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2.5 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/10 shrink-0">
                      <div className="sm:text-right">
                        <div className="font-serif text-2xl sm:text-3xl font-bold text-secondary-300 leading-none">
                          {place.distance_km < 1
                            ? `${Math.round(place.distance_km * 1000)} m`
                            : `${place.distance_km.toFixed(1)} km`}
                        </div>
                        <p className="text-xs text-gray-400 mt-1">mesafede</p>
                      </div>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary btn-sm hover:!border-secondary-400/50 hover:!text-secondary-300"
                      >
                        <Navigation className="w-3.5 h-3.5 text-secondary-300" />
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
            <div className="w-12 h-12 rounded-2xl bg-secondary-500/15 border border-secondary-400/35 flex items-center justify-center text-secondary-300 mx-auto mb-3">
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
                <X className="w-3.5 h-3.5 text-secondary-300" />
                <span>Filtreleri Temizle</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}