'use client'

import { ratingText } from '@/lib/rating'
import { useState, useEffect, useMemo, useCallback, type CSSProperties } from 'react'
import { createClient } from '@/lib/supabase/client'
import { searchPatterns } from '@/lib/search'
import Link from 'next/link'
import {
  Search,
  MapPin,
  Star,
  ArrowLeftRight,
  X,
  Phone,
  Globe,
  Clock,
  Tag,
  Wallet,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react'

interface Place {
  id: string
  name: string
  district: string
  average_rating: number
  total_reviews: number
  price_range: number | null
  features: string[] | null
  phone: string | null
  website: string | null
  working_hours: string | null
  category_id: number
  categories?: any
}

/* Boş durum ince belli çay bardağı illüstrasyonu */
function TurkishTeaEmptyIcon() {
  return (
    <svg viewBox="0 0 100 124" width="72" aria-hidden="true" className="mx-auto select-none">
      <g fill="none" stroke="var(--color-primary-300)" strokeWidth="2" strokeLinecap="round">
        <path d="M40 46 Q33 34 41 22 T40 3" className="scene-steam" style={{ '--delay': '0s' } as CSSProperties} />
        <path d="M50 43 Q58 31 49 19 T51 1" className="scene-steam" style={{ '--delay': '0.9s' } as CSSProperties} />
        <path d="M60 46 Q53 35 61 23 T59 5" className="scene-steam" style={{ '--delay': '1.8s' } as CSSProperties} />
      </g>
      <ellipse cx="50" cy="112" rx="34" ry="6" fill="var(--color-gray-200)" />
      <ellipse cx="50" cy="111" rx="26" ry="3.8" fill="none" stroke="var(--color-secondary-400)" strokeWidth="1.2" />
      <path d="M35 62 C39 74 39 82 33 107 Q50 111 67 107 C61 82 61 74 65 62 Z" fill="var(--color-primary-700)" />
      <ellipse cx="50" cy="62" rx="15" ry="2.5" fill="var(--color-primary-500)" />
      <path
        d="M33 51 C39 72 39 81 32 108 Q50 113 68 108 C61 81 61 72 67 51 Z"
        fill="rgba(248, 250, 252, 0.12)"
        stroke="var(--color-gray-200)"
        strokeOpacity="0.6"
        strokeWidth="1.6"
      />
      <rect x="69" y="104" width="7" height="6" rx="1" fill="var(--color-gray-50)" transform="rotate(-12 72 107)" />
    </svg>
  )
}

function getCategoryName(place: Place) {
  if (Array.isArray(place.categories)) {
    return place.categories[0]?.name || 'Belirtilmemiş'
  }
  return place.categories?.name || 'Belirtilmemiş'
}

export default function KarsilastirPage() {
  const [query1, setQuery1] = useState('')
  const [query2, setQuery2] = useState('')
  const [suggestions1, setSuggestions1] = useState<Place[]>([])
  const [suggestions2, setSuggestions2] = useState<Place[]>([])
  const [place1, setPlace1] = useState<Place | null>(null)
  const [place2, setPlace2] = useState<Place | null>(null)
  const supabase = useMemo(() => createClient(), [])

  const searchPlaces = useCallback(
    async (query: string) => {
      const trimmed = query.trim()
      if (trimmed.length < 2) return []
      let request = supabase
        .from('places')
        .select(`
          id, name, district, average_rating, total_reviews, price_range, features, phone, website, working_hours, category_id,
          categories ( name )
        `)
        .eq('status', 'approved')
      for (const pattern of searchPatterns(trimmed)) request = request.ilike('arama', pattern)
      const { data } = await request.limit(5)

      return (data ?? []) as Place[]
    },
    [supabase]
  )

  useEffect(() => {
    const timer = setTimeout(async () => {
      const results = await searchPlaces(query1)
      setSuggestions1(results)
    }, 300)
    return () => clearTimeout(timer)
  }, [query1, searchPlaces])

  useEffect(() => {
    const timer = setTimeout(async () => {
      const results = await searchPlaces(query2)
      setSuggestions2(results)
    }, 300)
    return () => clearTimeout(timer)
  }, [query2, searchPlaces])

  const formatPrice = (price: number | null) => {
    if (!price) return 'Belirtilmemiş'
    const labels: Record<number, string> = {
      1: '₺ (Ekonomik)',
      2: '₺₺ (Orta)',
      3: '₺₺₺ (Üst Segment)',
      4: '₺₺₺₺ (Lüks)',
    }
    return labels[price] || '₺'.repeat(price)
  }

  const selectPlace1 = (place: Place) => {
    setPlace1(place)
    setQuery1('')
    setSuggestions1([])
  }

  const selectPlace2 = (place: Place) => {
    setPlace2(place)
    setQuery2('')
    setSuggestions2([])
  }

  const swapPlaces = () => {
    const temp = place1
    setPlace1(place2)
    setPlace2(temp)
  }

  const rating1 = place1 ? Number(place1.average_rating) || 0 : 0
  const rating2 = place2 ? Number(place2.average_rating) || 0 : 0

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] text-gray-100 pb-20">
      {/* Boğaz Gecesi ambient ışık katmanı */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(55% 45% at 18% 6%, rgba(255, 107, 74, 0.11), transparent 65%), radial-gradient(50% 45% at 85% 20%, rgba(20, 168, 159, 0.09), transparent 65%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10">
        {/* BAŞLIK */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 animate-[var(--animate-page-enter)]">
          <div>
            <p className="kicker mb-2.5">İki Durak · Yan Yana Analiz</p>
            <h1 className="display text-4xl sm:text-5xl text-white">
              Mekan <span className="gradient-text-orange">Karşılaştır</span>
            </h1>
            <p className="text-gray-300 text-sm sm:text-base mt-2 max-w-xl">
              Kararsız kaldığın iki İstanbul durağını puan, fiyat aralığı, çalışma saatleri ve özellikleriyle yan yana kıyasla.
            </p>
          </div>

          {(place1 || place2) && (
            <button
              type="button"
              onClick={swapPlaces}
              className="btn-secondary self-start sm:self-auto shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4 text-primary-400" />
              <span>Yer Değiştir</span>
            </button>
          )}
        </div>

        {/* MEKAN SEÇİM ALANLARI */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {/* Sol mekan seçimi */}
          <div className="glass-panel p-5 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="place-search-1"
                className="text-xs font-medium uppercase tracking-wider text-primary-300"
              >
                1. Durak Seçimi
              </label>
              {place1 && (
                <button
                  type="button"
                  onClick={() => setPlace1(null)}
                  className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-primary-300 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Temizle</span>
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="place-search-1"
                type="text"
                value={query1}
                onChange={(e) => setQuery1(e.target.value)}
                placeholder="Mekan adı veya ilçe yaz..."
                className="input-field !pl-10"
              />
            </div>

            {suggestions1.length > 0 && (
              <div className="mt-2 bg-[var(--color-ink-900)] border border-white/15 rounded-xl overflow-hidden shadow-2xl divide-y divide-white/5">
                {suggestions1.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => selectPlace1(place)}
                    className="w-full text-left px-4 py-3 hover:bg-primary-500/15 transition flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-serif text-base text-white truncate">{place.name}</div>
                      <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-secondary-300 shrink-0" />
                        <span>{place.district || 'İstanbul'}</span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-300 shrink-0">
                      <Star className="w-3 h-3 fill-current" />
                      {ratingText(place.average_rating)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {place1 && (
              <div className="mt-4 glass-card p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-secondary-200 bg-secondary-500/15 border border-secondary-400/25 px-2.5 py-0.5 rounded-full mb-1.5">
                    {getCategoryName(place1)}
                  </span>
                  <div className="font-serif text-lg text-white truncate">{place1.name}</div>
                  <div className="text-xs text-gray-400 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3 h-3 text-secondary-300 shrink-0" />
                    <span>{place1.district}</span>
                    <span>•</span>
                    <span className="text-gold-300 font-semibold">
                      ★ {rating1.toFixed(1)}
                    </span>
                  </div>
                </div>
                <Link
                  href={`/mekan/${place1.id}`}
                  aria-label={`${place1.name} detayına git`}
                  className="btn-secondary btn-sm shrink-0"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>

          {/* Sağ mekan seçimi */}
          <div className="glass-panel p-5 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="place-search-2"
                className="text-xs font-medium uppercase tracking-wider text-secondary-300"
              >
                2. Durak Seçimi
              </label>
              {place2 && (
                <button
                  type="button"
                  onClick={() => setPlace2(null)}
                  className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-primary-300 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Temizle</span>
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="place-search-2"
                type="text"
                value={query2}
                onChange={(e) => setQuery2(e.target.value)}
                placeholder="Mekan adı veya ilçe yaz..."
                className="input-field !pl-10"
              />
            </div>

            {suggestions2.length > 0 && (
              <div className="mt-2 bg-[var(--color-ink-900)] border border-white/15 rounded-xl overflow-hidden shadow-2xl divide-y divide-white/5">
                {suggestions2.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => selectPlace2(place)}
                    className="w-full text-left px-4 py-3 hover:bg-secondary-500/15 transition flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-serif text-base text-white truncate">{place.name}</div>
                      <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-secondary-300 shrink-0" />
                        <span>{place.district || 'İstanbul'}</span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-300 shrink-0">
                      <Star className="w-3 h-3 fill-current" />
                      {ratingText(place.average_rating)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {place2 && (
              <div className="mt-4 glass-card p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-secondary-200 bg-secondary-500/15 border border-secondary-400/25 px-2.5 py-0.5 rounded-full mb-1.5">
                    {getCategoryName(place2)}
                  </span>
                  <div className="font-serif text-lg text-white truncate">{place2.name}</div>
                  <div className="text-xs text-gray-400 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3 h-3 text-secondary-300 shrink-0" />
                    <span>{place2.district}</span>
                    <span>•</span>
                    <span className="text-gold-300 font-semibold">
                      ★ {rating2.toFixed(1)}
                    </span>
                  </div>
                </div>
                <Link
                  href={`/mekan/${place2.id}`}
                  aria-label={`${place2.name} detayına git`}
                  className="btn-secondary btn-sm shrink-0"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* KARŞILAŞTIRMA MATRİSİ VEYA BOŞ DURUM */}
        {place1 && place2 ? (
          <div className="glass-panel overflow-hidden animate-[var(--animate-page-enter)]">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[var(--color-ink-900)]/90 hairline-b">
                    <th className="text-left p-4 sm:p-5 text-xs font-semibold uppercase tracking-wider text-gray-400 w-1/4 min-w-[140px]">
                      Kriter
                    </th>
                    <th className="text-left p-4 sm:p-5 w-[37.5%] min-w-[210px]">
                      <span className="block text-[11px] uppercase tracking-wider text-primary-400 mb-1">
                        1. Durak
                      </span>
                      <Link
                        href={`/mekan/${place1.id}`}
                        className="font-serif text-xl text-white hover:text-primary-300 transition-colors inline-flex items-center gap-1.5"
                      >
                        <span>{place1.name}</span>
                        <ArrowUpRight className="w-4 h-4 text-primary-400 shrink-0" />
                      </Link>
                    </th>
                    <th className="text-left p-4 sm:p-5 w-[37.5%] min-w-[210px]">
                      <span className="block text-[11px] uppercase tracking-wider text-secondary-300 mb-1">
                        2. Durak
                      </span>
                      <Link
                        href={`/mekan/${place2.id}`}
                        className="font-serif text-xl text-white hover:text-secondary-300 transition-colors inline-flex items-center gap-1.5"
                      >
                        <span>{place2.name}</span>
                        <ArrowUpRight className="w-4 h-4 text-secondary-300 shrink-0" />
                      </Link>
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/10">
                  <tr>
                    <td className="p-4 sm:p-5 text-gray-400 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-secondary-300" />
                        <span>İlçe</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-gray-200">{place1.district || 'İstanbul'}</td>
                    <td className="p-4 sm:p-5 text-gray-200">{place2.district || 'İstanbul'}</td>
                  </tr>

                  <tr>
                    <td className="p-4 sm:p-5 text-gray-400 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <Tag className="w-4 h-4 text-primary-400" />
                        <span>Kategori</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-secondary-500/15 border border-secondary-400/25 text-secondary-200">
                        {getCategoryName(place1)}
                      </span>
                    </td>
                    <td className="p-4 sm:p-5">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-secondary-500/15 border border-secondary-400/25 text-secondary-200">
                        {getCategoryName(place2)}
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="p-4 sm:p-5 text-gray-400 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <Star className="w-4 h-4 text-gold-300" />
                        <span>Ortalama Puan</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5">
                      <div className="inline-flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            rating1 >= rating2
                              ? 'bg-gold-500/20 border border-gold-400/40 text-gold-300'
                              : 'bg-white/5 border border-white/10 text-gray-200'
                          }`}
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{rating1.toFixed(1)}</span>
                        </span>
                        <span className="text-xs text-gray-400">
                          ({place1.total_reviews || 0} yorum)
                        </span>
                      </div>
                    </td>
                    <td className="p-4 sm:p-5">
                      <div className="inline-flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            rating2 >= rating1
                              ? 'bg-gold-500/20 border border-gold-400/40 text-gold-300'
                              : 'bg-white/5 border border-white/10 text-gray-200'
                          }`}
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{rating2.toFixed(1)}</span>
                        </span>
                        <span className="text-xs text-gray-400">
                          ({place2.total_reviews || 0} yorum)
                        </span>
                      </div>
                    </td>
                  </tr>

                  <tr>
                    <td className="p-4 sm:p-5 text-gray-400 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <Wallet className="w-4 h-4 text-primary-400" />
                        <span>Fiyat Aralığı</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-gray-200 font-medium">
                      {formatPrice(place1.price_range)}
                    </td>
                    <td className="p-4 sm:p-5 text-gray-200 font-medium">
                      {formatPrice(place2.price_range)}
                    </td>
                  </tr>

                  <tr>
                    <td className="p-4 sm:p-5 text-gray-400 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <Clock className="w-4 h-4 text-secondary-300" />
                        <span>Çalışma Saatleri</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-gray-300">
                      {place1.working_hours || 'Belirtilmemiş'}
                    </td>
                    <td className="p-4 sm:p-5 text-gray-300">
                      {place2.working_hours || 'Belirtilmemiş'}
                    </td>
                  </tr>

                  <tr>
                    <td className="p-4 sm:p-5 text-gray-400 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span>Telefon</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-gray-300">
                      {place1.phone ? (
                        <a href={`tel:${place1.phone}`} className="link-underline text-gray-200 hover:text-primary-300">
                          {place1.phone}
                        </a>
                      ) : (
                        'Belirtilmemiş'
                      )}
                    </td>
                    <td className="p-4 sm:p-5 text-gray-300">
                      {place2.phone ? (
                        <a href={`tel:${place2.phone}`} className="link-underline text-gray-200 hover:text-primary-300">
                          {place2.phone}
                        </a>
                      ) : (
                        'Belirtilmemiş'
                      )}
                    </td>
                  </tr>

                  <tr>
                    <td className="p-4 sm:p-5 text-gray-400 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <Globe className="w-4 h-4 text-gray-400" />
                        <span>Web Sitesi</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-gray-300">
                      {place1.website ? (
                        <a
                          href={place1.website.startsWith('http') ? place1.website : `https://${place1.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-underline text-primary-300 hover:text-primary-200 break-all"
                        >
                          {place1.website}
                        </a>
                      ) : (
                        'Belirtilmemiş'
                      )}
                    </td>
                    <td className="p-4 sm:p-5 text-gray-300">
                      {place2.website ? (
                        <a
                          href={place2.website.startsWith('http') ? place2.website : `https://${place2.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-underline text-secondary-300 hover:text-secondary-200 break-all"
                        >
                          {place2.website}
                        </a>
                      ) : (
                        'Belirtilmemiş'
                      )}
                    </td>
                  </tr>

                  <tr>
                    <td className="p-4 sm:p-5 text-gray-400 font-medium align-top">
                      <span className="inline-flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-gold-300" />
                        <span>Özellikler</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 align-top">
                      {place1.features && place1.features.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {place1.features.map((feat) => (
                            <span
                              key={feat}
                              className="text-xs px-2.5 py-1 rounded-lg bg-[var(--color-ink-900)] border border-white/10 text-gray-200"
                            >
                              {feat}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-500">Belirtilmemiş</span>
                      )}
                    </td>
                    <td className="p-4 sm:p-5 align-top">
                      {place2.features && place2.features.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {place2.features.map((feat) => (
                            <span
                              key={feat}
                              className="text-xs px-2.5 py-1 rounded-lg bg-[var(--color-ink-900)] border border-white/10 text-gray-200"
                            >
                              {feat}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-500">Belirtilmemiş</span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="glass-card p-10 text-center max-w-lg mx-auto flex flex-col items-center space-y-3">
            <TurkishTeaEmptyIcon />
            <p className="kicker justify-center pt-1">Karşılaştırma Masası</p>
            <h2 className="font-serif text-2xl text-white">
              {place1 || place2
                ? 'İkinci durağı da seç'
                : 'Kıyaslamak için iki mekan seç'}
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              Yukarıdaki arama kutularından İstanbul&apos;daki iki mekanı seçtiğinde puan, fiyat ve tüm imkanları bu tabloda yan yana açılacak.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}