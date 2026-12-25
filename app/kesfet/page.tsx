import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import MapView from '@/components/map/MapView'
import { unstable_cache } from 'next/cache'
import FilterForm from '@/components/kesfet/FilterForm'
import PlaceCard from '@/components/place/PlaceCard'
import { List, Map as MapIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { EXCLUDED_FILTER_VALUE, EXCLUDED_SET } from '@/lib/categories'
import { ILCELER } from '@/lib/districts'
import { searchPatterns } from '@/lib/search'
import { OZELLIKLER } from '@/lib/features'
import { LANDMARKS } from '@/lib/landmarks'
import { findTheme } from '@/lib/themes'
import { sayiyiBelirt } from '@/lib/turkce'
import { spreadSameNames } from '@/lib/spread'
import { pageMetadata } from '@/lib/seo'
import { createPublicClient } from '@/lib/supabase/public'

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}): Promise<Metadata> {
  const { kategori, ilce, tema: temaSlug } = (await searchParams) ?? {}
  const tema = kategori ? undefined : findTheme(temaSlug)
  if (tema) {
    return pageMetadata({ title: tema.title, description: tema.description, path: `/kesfet?tema=${tema.slug}` })
  }
  const district = typeof ilce === 'string' && ILCELER.includes(ilce) ? ilce : undefined

  let category: string | undefined
  if (typeof kategori === 'string' && kategori) {
    const { data } = await createPublicClient().from('categories').select('name').eq('slug', kategori).maybeSingle()
    category = data?.name
  }

  // Yalnızca kategori ve ilçe ayrı sayfa sayılır; sıralama, sayfa ve diğer filtreler canonical'a girmez
  const params = new URLSearchParams()
  if (category) params.set('kategori', kategori as string)
  if (district) params.set('ilce', district)
  const query = params.toString()

  const subject = [district, category].filter(Boolean).join(' ')
  return pageMetadata({
    title: subject ? `${subject} mekanları` : 'Keşfet',
    description: subject
      ? `İstanbul ${subject} mekanlarını haritada ve listede keşfet, puanları karşılaştır.`
      : "İstanbul'un restoran, kafe, müze, park ve tarihi mekanlarını ilçe ve kategoriye göre keşfet.",
    path: query ? `/kesfet?${query}` : '/kesfet',
  })
}

const PAGE_SIZE = 24
const MAP_LIMIT = 100

const SIRALAMA_SECENEKLERI = [
  { value: 'one-cikanlar', label: 'Öne çıkanlar' },
  { value: 'en-yeni', label: 'En yeni' },
  { value: 'en-cok-yorum', label: 'En çok yorum' },
  { value: 'en-yuksek-puan', label: 'En yüksek puan' },
  { value: 'en-cok-fotograf', label: 'En çok fotoğraf' },
]


const FIYATLAR = [
  { value: '1', label: '₺ Ekonomik' },
  { value: '2', label: '₺₺ Orta' },
  { value: '3', label: '₺₺₺ Üst segment' },
  { value: '4', label: '₺₺₺₺ Lüks' },
]

const PUANLAR = [
  { value: '4', label: '4 yıldız ve üzeri' },
  { value: '3', label: '3 yıldız ve üzeri' },
  { value: '2', label: '2 yıldız ve üzeri' },
]

/** Bir filtre ancak bu kadar mekanda verisi varsa gösterilir; yoksa hep boş sonuç verir. */
const MIN_FILTER_COVERAGE = 50

const getFilterCoverage = unstable_cache(
  async () => {
    const approved = () =>
      createPublicClient().from('places').select('id', { count: 'exact', head: true }).eq('status', 'approved')
    const [price, rating, features] = await Promise.all([
      approved().not('price_range', 'is', null),
      approved().gt('total_reviews', 0),
      approved().neq('features', '{}'),
    ])
    const enough = (res: { count: number | null }) => (res.count ?? 0) >= MIN_FILTER_COVERAGE
    return { price: enough(price), rating: enough(rating), features: enough(features) }
  },
  ['kesfet-filter-coverage'],
  { revalidate: 3600 }
)

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function buildQueryString(
  sp: Record<string, string | string[] | undefined>,
  overrides: Record<string, string>
) {
  const params = new URLSearchParams()
  Object.entries(sp).forEach(([key, val]) => {
    if (!val) return
    if (Array.isArray(val)) {
      val.forEach((v) => params.append(key, v))
    } else {
      params.set(key, val)
    }
  })
  Object.entries(overrides).forEach(([key, val]) => {
    params.set(key, val)
  })
  return params.toString()
}

export default async function KesfetPage({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const supabase = await createClient()
  const sp = (await searchParams) ?? {}

  const kategori = typeof sp.kategori === 'string' ? sp.kategori : undefined
  const ilce = typeof sp.ilce === 'string' ? sp.ilce : undefined
  const minPuan = typeof sp.minPuan === 'string' && sp.minPuan ? Number(sp.minPuan) : undefined
  const fiyat = typeof sp.fiyat === 'string' && sp.fiyat ? Number(sp.fiyat) : undefined
  const tema = kategori ? undefined : findTheme(sp.tema)
  const q = typeof sp.q === 'string' && sp.q.trim() ? sp.q.trim() : undefined
  // Bilinmeyen ya da eski değer ('populer') varsayılana düşer
  const siralama = SIRALAMA_SECENEKLERI.find((s) => s.value === sp.siralama)?.value ?? 'one-cikanlar'
  const view = typeof sp.view === 'string' ? sp.view : 'liste'
  const page = typeof sp.sayfa === 'string' ? Math.max(1, Number(sp.sayfa) || 1) : 1
  const ozellikler = sp.ozellikler
    ? Array.isArray(sp.ozellikler)
      ? sp.ozellikler
      : [sp.ozellikler]
    : []

  const [{ data: categories }, { data: { user } }, coverage] = await Promise.all([
    supabase.from('categories').select('id, name, slug').order('id'),
    supabase.auth.getUser(),
    getFilterCoverage(),
  ])

  const selectedCategoryId = kategori
    ? categories?.find((c) => c.slug === kategori)?.id
    : undefined

  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  // Kategori adı sorguya eklenmez: birleştirme bu tabloda süreyi ~10 kat artırıyor, liste zaten elimizde
  const categoryById = new Map((categories ?? []).map((c) => [c.id, c]))
  const withCategory = (rows: any[] | null) =>
    (rows ?? []).map((row) => ({ ...row, categories: categoryById.get(row.category_id) ?? null }))

  const buildQuery = () => {
    let placesQuery = supabase
      .from('places')
      .select(
        `
        id, name, district, address, image_url, average_rating, total_reviews, total_photos,
        category_id, price_range, latitude, longitude, phone, website, instagram, working_hours, features
      `,
        { count: 'exact' }
      )
      .eq('status', 'approved')

    if (selectedCategoryId) {
      placesQuery = placesQuery.eq('category_id', selectedCategoryId)
    } else if (tema?.placeIds) {
      placesQuery = placesQuery.in('id', tema.placeIds)
    } else if (tema?.categories) {
      placesQuery = placesQuery.in('category_id', tema.categories)
    } else if (!q) {
      // Kategori ya da arama yoksa rehber dışı ve kategorisiz kayıtlar listelenmez
      placesQuery = placesQuery.not('category_id', 'in', EXCLUDED_FILTER_VALUE)
    }
    if (ilce) {
      placesQuery = placesQuery.eq('district', ilce)
    }
    for (const pattern of q ? searchPatterns(q) : []) {
      placesQuery = placesQuery.ilike('arama', pattern)
    }
    if (minPuan) {
      placesQuery = placesQuery.gte('average_rating', minPuan)
    }
    if (fiyat) {
      placesQuery = placesQuery.eq('price_range', fiyat)
    }
    if (ozellikler.length > 0) {
      placesQuery = placesQuery.contains('features', ozellikler)
    }
    return placesQuery
  }

  // Her sıralama id ile biter: eşit değerlerde sıra sabit kalır, sayfalar arasında mekan tekrarlanmaz ya da atlanmaz
  const applySort = (query: ReturnType<typeof buildQuery>, simple: boolean) => {
    switch (siralama) {
      case 'en-yeni':
        return query.order('created_at', { ascending: false }).order('id')
      case 'en-cok-yorum':
        return query.order('total_reviews', { ascending: false }).order('id')
      case 'en-yuksek-puan':
        return query.order('average_rating', { ascending: false }).order('id')
      case 'en-cok-fotograf':
        return query.order('total_photos', { ascending: false }).order('id')
      default:
        return simple
          ? query
              .order('image_url', { nullsFirst: false })
              .order('total_reviews', { ascending: false })
              // Instagram, web ve telefonu olan kayıtlar en dolu olanlar
              .order('instagram', { nullsFirst: false })
              .order('website', { nullsFirst: false })
              .order('phone', { nullsFirst: false })
              .order('id')
          : query.order('sube_sirasi').order('vitrin_puani', { ascending: false }).order('id')
    }
  }

  const isMap = view === 'harita'
  const LANDMARK_IDS = LANDMARKS.map((landmark) => landmark.id)

  /**
   * SQL 16 çalıştırılana kadarki "Öne çıkanlar": simge mekanlar başa alınır, kalanı basit sıralanır.
   * Simgeler ana sorgudan çıkarılıp aralık kaydırıldığı için sayfalar arasında tekrar ya da boşluk olmaz.
   */
  const runSimpleFeatured = async () => {
    const top = await buildQuery().in('id', LANDMARK_IDS).order('id')
    if (top.error) return top
    const pinned = top.data ?? []
    const [start, end] = isMap ? [0, MAP_LIMIT - 1] : [from, to]
    const rest = await applySort(buildQuery(), true)
      .not('id', 'in', `(${LANDMARK_IDS.join(',')})`)
      .range(Math.max(0, start - pinned.length), Math.max(0, end - pinned.length))
    if (rest.error) return rest
    return { ...rest, data: [...pinned.slice(start, end + 1), ...(rest.data ?? [])], count: (rest.count ?? 0) + pinned.length }
  }

  const runPlaces = async () => {
    const sorted = applySort(buildQuery(), false)
    const result = await (isMap ? sorted.limit(MAP_LIMIT) : sorted.range(from, to))
    // 42703: sütun yok, yani supabase/sql/16_one_cikanlar.sql henüz çalıştırılmamış
    return result.error?.code === '42703' ? runSimpleFeatured() : result
  }

  let recommendedPlaces: any[] = []
  let isPersonalizedRecommendations = false
  let places: any[] | null = null
  let count: number | null = null
  let loadFailed = false

  const TARGET_RECOMMENDATIONS = 10

  const topRatedQuery = supabase
    .from('places')
    .select(`
      id, name, district, address, image_url, average_rating, total_reviews, category_id
    `)
    .eq('status', 'approved')
    .not('category_id', 'in', EXCLUDED_FILTER_VALUE)
    .order('average_rating', { ascending: false })
    .order('total_reviews', { ascending: false })
    .limit(30)

  if (user) {
    const [{ data: favRows }, { data: topRatedData }, placesResult] = await Promise.all([
      supabase
        .from('favorites')
        .select('place_id')
        .eq('user_id', user.id)
        .limit(50),
      topRatedQuery,
      runPlaces(),
    ])

    places = placesResult.data

    loadFailed = Boolean(placesResult.error)
    count = placesResult.count

    const favoritedPlaceIds = new Set<string>(
      (favRows ?? []).map((r: any) => r.place_id).filter(Boolean)
    )

    const favoriteCategorySet = new Set<number>()

    if (favoritedPlaceIds.size > 0) {
      const { data: favPlaces } = await supabase
        .from('places')
        .select('id, category_id')
        .in('id', Array.from(favoritedPlaceIds))

      ;(favPlaces ?? []).forEach((p: any) => {
        const catId = Number(p.category_id)
        if (catId && !EXCLUDED_SET.has(catId)) {
          favoriteCategorySet.add(catId)
        }
      })
    }

    const activeFavCategories = shuffleArray(Array.from(favoriteCategorySet)).slice(0, 5)

    if (activeFavCategories.length > 0) {
      isPersonalizedRecommendations = true

      const perCategoryResults = await Promise.all(
        activeFavCategories.map((catId) =>
          supabase
            .from('places')
            .select(`
              id, name, district, address, image_url, average_rating, total_reviews, category_id
            `)
            .eq('status', 'approved')
            .eq('category_id', catId)
            .order('average_rating', { ascending: false })
            .order('total_reviews', { ascending: false })
            .limit(30)
        )
      )

      const categoryPools: any[][] = perCategoryResults.map((res) =>
        shuffleArray((res.data ?? []).filter((p) => !favoritedPlaceIds.has(p.id)))
      )

      const selected: any[] = []
      const selectedIds = new Set<string>()
      let addedInRound = true

      while (selected.length < TARGET_RECOMMENDATIONS && addedInRound) {
        addedInRound = false
        for (let i = 0; i < categoryPools.length; i++) {
          if (selected.length >= TARGET_RECOMMENDATIONS) break
          const nextPlace = categoryPools[i].shift()
          if (nextPlace && !selectedIds.has(nextPlace.id)) {
            selected.push(nextPlace)
            selectedIds.add(nextPlace.id)
            addedInRound = true
          }
        }
      }

      if (selected.length < TARGET_RECOMMENDATIONS) {
        const shuffledFallback = shuffleArray(topRatedData ?? [])
        for (const place of shuffledFallback) {
          if (selected.length >= TARGET_RECOMMENDATIONS) break
          if (!favoritedPlaceIds.has(place.id) && !selectedIds.has(place.id)) {
            selected.push(place)
            selectedIds.add(place.id)
          }
        }
      }

      recommendedPlaces = shuffleArray(selected)
    } else {
      recommendedPlaces = shuffleArray(topRatedData ?? []).slice(0, TARGET_RECOMMENDATIONS)
    }
  } else {
    const [{ data: topRatedData }, placesResult] = await Promise.all([
      topRatedQuery,
      runPlaces(),
    ])

    places = placesResult.data

    loadFailed = Boolean(placesResult.error)
    count = placesResult.count
    recommendedPlaces = shuffleArray(topRatedData ?? []).slice(0, TARGET_RECOMMENDATIONS)
  }

  places = spreadSameNames(withCategory(places))
  recommendedPlaces = withCategory(recommendedPlaces)

  // Puansız rastgele mekanlar "en yüksek puanlı" diye sunulmaz
  const showRecommendations =
    !isMap &&
    recommendedPlaces.length >= 3 &&
    (isPersonalizedRecommendations || recommendedPlaces.every((place) => Number(place.average_rating) > 0))
  const totalPages = count ? Math.ceil(count / PAGE_SIZE) : 1
  const mapPlaces = (places ?? []).filter(
    (place: any) => place.latitude && place.longitude
  )

  const toOption = (c: { slug: string; name: string }) => ({ value: c.slug, label: c.name })
  const viewLink = (target: 'liste' | 'harita', label: string, Icon: typeof List) => (
    <Link
      href={`/kesfet?${buildQueryString(sp, { view: target, sayfa: '1' })}`}
      aria-current={(view === 'harita') === (target === 'harita') ? 'true' : undefined}
      className="inline-flex min-h-[40px] items-center gap-2 rounded-[0.6rem] px-3.5 text-sm font-medium text-slate-300 transition-colors hover:text-white aria-[current]:bg-white/15 aria-[current]:text-white"
    >
      <Icon className="w-4 h-4" strokeWidth={2} />
      {label}
    </Link>
  )

  return (
    <div className="relative min-h-screen bg-ink-950 page-glow text-gray-100 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-8">
        <h1 className={`display text-3xl sm:text-5xl text-white ${tema ? '' : 'mb-4 sm:mb-6'}`}>
          {tema ? tema.title : <>İstanbul&apos;u keşfet</>}
        </h1>
        {tema && (
          <p className="mt-2 mb-5 max-w-2xl text-slate-200">
            {tema.description}{' '}
            <Link href="/kesfet?view=liste" className="font-semibold text-white underline underline-offset-4">
              Tüm mekanlara dön
            </Link>
          </p>
        )}

        <FilterForm
          key={buildQueryString(sp, {})}
          values={{ q, kategori, ilce, siralama, fiyat: fiyat ? String(fiyat) : undefined, minPuan: minPuan ? String(minPuan) : undefined, ozellikler, view, tema: tema?.slug }}
          guideCategories={(categories ?? []).filter((c) => !EXCLUDED_SET.has(c.id)).map(toOption)}
          otherCategories={(categories ?? []).filter((c) => EXCLUDED_SET.has(c.id)).map(toOption)}
          districts={ILCELER}
          sorts={SIRALAMA_SECENEKLERI}
          prices={coverage.price || fiyat ? FIYATLAR : []}
          ratings={coverage.rating || minPuan ? PUANLAR : []}
          features={coverage.features || ozellikler.length > 0 ? OZELLIKLER : []}
        />

        <div className="flex items-center justify-between gap-4 mt-5 mb-4">
          <p className="text-sm text-slate-300">
            {typeof count === 'number' &&
              (isMap && mapPlaces.length < count ? (
                `${count.toLocaleString('tr-TR')} mekandan ${sayiyiBelirt(mapPlaces.length)} gösteriliyor`
              ) : (
                <>
                  <strong className="font-semibold text-white">{count.toLocaleString('tr-TR')}</strong> mekan
                </>
              ))}
          </p>
          <div className="inline-flex rounded-control border border-white/15 bg-ink-900 p-1">
            {viewLink('liste', 'Liste', List)}
            {viewLink('harita', 'Harita', MapIcon)}
          </div>
        </div>

        {loadFailed ? (
          <div role="alert" className="card-static p-10 text-center">
            <h2 className="text-xl font-semibold text-white">Mekanlar yüklenemedi</h2>
            <p className="mx-auto mt-2 max-w-md text-slate-300">Bağlantı yavaş ya da kesik olabilir.</p>
            {/* Tam sayfa yenileme: aynı adrese istemci geçişi sorguyu tekrarlamaz */}
            <a href={`/kesfet?${buildQueryString(sp, {})}`} className="btn-primary mt-6">Tekrar dene</a>
          </div>
        ) : isMap ? (
          <div className="rounded-card overflow-hidden border border-white/15 bg-ink-900">
            <MapView places={mapPlaces} fitToPlaces={Boolean(ilce || q)} />
          </div>
        ) : places && places.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {places.map((place) => (
                <PlaceCard key={place.id} place={place} />
              ))}
            </div>

            {/* SAYFALAMA */}
            {totalPages > 1 && (
              <nav aria-label="Sayfalar" className="flex justify-center items-center gap-2 mt-12 pb-8">
                {page > 1 ? (
                  <Link
                    href={`/kesfet?${buildQueryString(sp, { sayfa: String(page - 1) })}`}
                    className="btn-secondary btn-sm"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="max-sm:sr-only">Önceki</span>
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--color-ink-900)]/50 border border-white/5 text-xs text-slate-400 cursor-not-allowed">
                    <ChevronLeft className="w-4 h-4" />
                    <span className="max-sm:sr-only">Önceki</span>
                  </span>
                )}

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                    .map((pageNum, idx, array) => {
                      const showEllipsis = idx > 0 && pageNum - array[idx - 1] > 1
                      return (
                        <div key={pageNum} className={`items-center gap-1.5 ${Math.abs(pageNum - page) === 2 ? 'hidden sm:flex' : 'flex'}`}>
                          {showEllipsis && (
                            <span className="text-gray-400 px-1 text-xs">...</span>
                          )}
                          <Link
                            href={`/kesfet?${buildQueryString(sp, { sayfa: String(pageNum) })}`}
                            aria-current={page === pageNum ? 'page' : undefined}
                            className={`px-3 py-2 rounded-full text-xs sm:text-sm font-medium transition ${
                              page === pageNum
                                ? 'bg-white/20 text-white font-semibold'
                                : 'bg-[var(--color-ink-900)] border border-white/10 text-gray-300 hover:border-white/35 hover:text-white'
                            }`}
                          >
                            {pageNum}
                          </Link>
                        </div>
                      )
                    })}
                </div>

                {page < totalPages ? (
                  <Link
                    href={`/kesfet?${buildQueryString(sp, { sayfa: String(page + 1) })}`}
                    className="btn-secondary btn-sm"
                  >
                    <span className="max-sm:sr-only">Sonraki</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--color-ink-900)]/50 border border-white/5 text-xs text-slate-400 cursor-not-allowed">
                    <span className="max-sm:sr-only">Sonraki</span>
                    <ChevronRight className="w-4 h-4" />
                  </span>
                )}
              </nav>
            )}
          </>
        ) : (
          <div className="card-static p-10 text-center">
            <h2 className="font-semibold text-2xl text-white">Bu aramaya uyan mekan bulunamadı</h2>
            <p className="mx-auto mt-3 max-w-md text-slate-300">
              Filtrelerden birini kaldır ya da başka bir kelimeyle ara.
            </p>
            <Link href="/kesfet?view=liste" className="btn-primary mt-6">Filtreleri sıfırla</Link>
          </div>
        )}

        {showRecommendations && (
          <section className="mt-16">
            <h2 className="font-semibold text-2xl text-white mb-4">
              {isPersonalizedRecommendations ? 'Sana özel öneriler' : 'En yüksek puanlı mekanlar'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {recommendedPlaces.slice(0, 6).map((place) => (
                <PlaceCard key={place.id} place={place} heading="h3" />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}