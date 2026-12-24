import { unstable_cache } from 'next/cache'
import { createPublicClient } from '@/lib/supabase/public'
import Link from 'next/link'
import {
  Compass,
  Navigation,
  Route,
  Headphones,
  MapPin,
  ArrowRight,
  Utensils,
  Coffee,
  Landmark,
  Trees,
  Columns3,
  Martini,
  MoonStar,
  Binoculars,
  Building2,
  type LucideIcon,
} from 'lucide-react'
import AnimatedBackground from '@/components/ui/AnimatedBackground'
import AnimatedSection from '@/components/ui/AnimatedSection'
import SearchBar from '@/components/search/SearchBar'
import IstanbulWeather from '@/components/weather/IstanbulWeather'
import SunsetPill from '@/components/home/SunsetPill'
import { LANDMARKS } from '@/lib/landmarks'
import FeaturedPlacesGrid, { type FeaturedPlace } from '@/components/home/FeaturedPlacesGrid'
import { IstanbulScene } from '@/components/home/IstanbulScene'
import IstanbulStrip from '@/components/ui/IstanbulStrip'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'İstanbul Keşif Rehberi | Mekan Keşfet, Puanla, Yorumla',
  description: "İstanbul'daki restoran, kafe, müze, park ve tarihi mekanları keşfedin. Topluluk puanlarıyla şehrin en özel duraklarını bulun.",
  path: '/',
})

const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  'tarihi-yer': Columns3,
  muze: Landmark,
  'dini-yapi': MoonStar,
  'seyir-terasi': Binoculars,
  park: Trees,
  kafe: Coffee,
  restoran: Utensils,
  bar: Martini,
}

function getCategoryIcon(slug?: string): LucideIcon {
  if (!slug) return Building2
  return CATEGORY_ICON_MAP[slug.toLowerCase()] || Compass
}

// Hepsinde mekan bulunan kategoriler; sıra ana sayfadaki sıradır
const EXPLORE_CATEGORY_SLUGS = [
  'tarihi-yer',
  'muze',
  'dini-yapi',
  'seyir-terasi',
  'park',
  'kafe',
  'restoran',
  'bar',
]

// Oturumdan bağımsız veriler 10 dakika saklanır. Hata olursa sonuç saklanmasın diye fırlatılır.
const getHomeData = unstable_cache(
  async () => {
    const supabase = createPublicClient()

    const [
      categoriesRes,
      landmarksRes,
      totalPlacesRes,
      tourRes,
    ] = await Promise.all([
      supabase
        .from('categories')
        .select('id, name, slug')
        .in('slug', EXPLORE_CATEGORY_SLUGS)
        .order('id')
        .limit(8),
      supabase
        .from('places')
        .select('id, name, district, average_rating, total_reviews')
        .eq('status', 'approved')
        .in('id', LANDMARKS.map((landmark) => landmark.id)),
      supabase.from('places').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
      supabase
        .from('audio_tours')
        .select('title, slug, description, district, estimated_duration_min, distance_km, tour_stops(audio_url)')
        .eq('is_published', true)
        .order('is_featured', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ])

    const failed = [categoriesRes, landmarksRes, totalPlacesRes, tourRes].find((res) => res.error)
    if (failed?.error) throw new Error(`Ana sayfa verisi alınamadı: ${failed.error.message}`)

    return {
      categoriesRes: { data: categoriesRes.data },
      landmarksRes: { data: landmarksRes.data },
      totalPlacesRes: { count: totalPlacesRes.count },
      tourRes: { data: tourRes.data },
    }
  },
  ['home-data'],
  { revalidate: 600 }
)

// Veri önbellekte; sayfa derlemede veritabanına bağımlı kalmasın ve gün batımı saati güncel olsun
export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const { categoriesRes, landmarksRes, totalPlacesRes, tourRes } = await getHomeData()
  const categories = (categoriesRes.data ?? []).sort(
    (a, b) => EXPLORE_CATEGORY_SLUGS.indexOf(a.slug) - EXPLORE_CATEGORY_SLUGS.indexOf(b.slug)
  )
  const landmarkRows = new Map((landmarksRes.data ?? []).map((row) => [row.id, row]))
  const landmarks: FeaturedPlace[] = LANDMARKS.flatMap((landmark) => {
    const row = landmarkRows.get(landmark.id)
    return row ? [{ ...landmark, ...row }] : []
  })
  // Durak sesleri hâlâ örnek müzikse (SoundHelix) tur öne çıkarılmaz; gerçek anlatım yüklenince kart kendiliğinden gelir
  const tourStops = tourRes.data?.tour_stops ?? []
  const hasRealAudio =
    tourStops.length > 0 && tourStops.every((stop) => stop.audio_url && !stop.audio_url.includes('soundhelix.com'))
  const tour = hasRealAudio ? tourRes.data : null
  const totalPlacesCount = totalPlacesRes.count || 0

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#0a2447] via-[#0e3560] to-[#0c2c52] text-slate-100 pb-20 selection:bg-primary-400 selection:text-slate-950">
      {/* Hero altında Boğaz mavisi üzerinde turkuaz & mercan ışık hüzmeleri */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle 420px at 4% 58%, rgba(20, 168, 159, 0.18), transparent), radial-gradient(circle 380px at 92% 88%, rgba(255, 107, 74, 0.13), transparent)',
        }}
      />

      <AnimatedBackground />

      <div className="relative z-10">
        {/* HERO BÖLÜMÜ */}
        <section className="hero-sky relative isolate overflow-hidden pb-60 md:pb-72">
          <IstanbulScene />
          <div className="relative z-10 max-w-7xl mx-auto px-4 pt-12 md:pt-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 text-left space-y-7">
                <div className="animate-fade-up">
                  <SunsetPill initialNow={Date.now()} />

                  <h1 className="text-5xl sm:text-5xl lg:text-7xl font-serif font-normal text-white leading-[1.22] tracking-tight">
                    Bugün nereye{' '}
                    <span className="inline-block pr-3 bg-gradient-to-r from-gold-300 via-primary-300 to-primary-400 bg-clip-text text-transparent italic drop-shadow-[0_2px_12px_rgba(0,0,0,0.25)]">
                      gidelim?
                    </span>
                  </h1>

                  <p className="font-sans text-white/90 text-lg md:text-xl max-w-xl leading-relaxed mt-5 drop-shadow-[0_1px_8px_rgba(0,0,0,0.3)]">
                    Boğaz'ın gizli seyir teraslarından tarihi yarımadanın saklı duraklarına kadar on binlerce mekanı keşfet ve kendi rotanı çiz.
                  </p>
                </div>

                <div className="relative z-20 animate-fade-up [animation-delay:80ms]">
                  <SearchBar />
                </div>

                <div className="animate-fade-up [animation-delay:160ms]">
                  <div className="flex flex-wrap items-center gap-3.5 pt-1">
                    <Link
                      href="/kesfet"
                      className="inline-flex items-center gap-2.5 min-h-12 rounded-xl bg-gradient-to-r from-primary-400 to-primary-500 text-slate-950 font-semibold text-sm px-7 py-3.5 shadow-lg shadow-primary-500/30 hover:from-primary-300 hover:to-primary-400 hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <Compass className="w-4 h-4" strokeWidth={2.2} />
                      <span>Mekanları Keşfet</span>
                    </Link>

                    <Link
                      href="/route"
                      className="inline-flex items-center gap-2.5 min-h-12 rounded-xl bg-white/10 border border-white/30 backdrop-blur-sm text-white font-medium text-sm px-6 py-3.5 hover:bg-white/20 hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <Route className="w-4 h-4 text-white" strokeWidth={1.8} />
                      <span>Rota Oluştur</span>
                    </Link>

                    <Link
                      href="/yakinimda"
                      className="inline-flex items-center gap-2 min-h-12 rounded-xl px-4 py-3.5 text-sm font-medium text-white/90 hover:text-white transition-colors"
                    >
                      <Navigation className="w-4 h-4 text-gold-300" strokeWidth={1.8} />
                      <span>Yakınımdakiler</span>
                    </Link>
                  </div>
                </div>

                <div className="animate-fade-up [animation-delay:240ms]">
                  <div className="pt-1">
                    <IstanbulWeather />
                  </div>
                </div>
              </div>

              {/* SAĞ TARAF: GECE MAVİSİ & ALTIN PUSULA ÇARKI */}
              <div className="hidden lg:flex lg:col-span-5 justify-center">
                <div className="relative w-80 h-80 md:w-96 md:h-96">
                  <div className="absolute inset-0 rounded-full border border-dashed border-white/40 animate-[spin_30s_linear_infinite] motion-reduce:animate-none" />
                  <div className="absolute inset-6 rounded-full border border-dashed border-gold-300/50 shadow-[0_0_60px_rgba(255,214,130,0.25)] animate-[spin_20s_linear_infinite_reverse] motion-reduce:animate-none" />
                  <div className="absolute inset-12 rounded-full bg-gradient-to-b from-[#1a3a72]/85 to-[#0c1f45]/90 border border-white/20 backdrop-blur-md" />

                  <Link
                    href="/cark"
                    className="absolute inset-0 flex flex-col items-center justify-center group cursor-pointer"
                  >
                    <div className="w-[140px] h-[140px] rounded-full bg-gold-300/10 border border-gold-300/50 flex items-center justify-center group-hover:scale-110 group-hover:bg-gold-300/20 group-hover:border-gold-300 transition-all duration-300">
                      <Compass
                        className="w-40 h-40 text-gold-300 group-hover:rotate-270 transition-transform duration-800"
                        strokeWidth={1.4}
                      />
                    </div>
                    <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#0c1f45]/80 px-5 py-2 text-xs font-semibold tracking-wider text-white group-hover:border-gold-300 group-hover:text-gold-300 transition-all">
                      <span>Kararsızsan Çarkı Çevir</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SESLİ TUR + SAYILAR */}
        <section className="max-w-7xl mx-auto px-4 mt-12 md:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {tour ? (
            <Link
              href={`/route/audio/${tour.slug}`}
              className="group col-span-2 lg:row-span-2 flex flex-col sm:flex-row gap-5 rounded-2xl bg-white/[0.07] border border-gold-300/30 p-6 md:p-8 hover:bg-white/[0.11] hover:border-gold-300/60 transition-colors duration-200"
            >
              <span className="w-14 h-14 shrink-0 rounded-full bg-gold-300 text-ink-950 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Headphones className="w-6 h-6" strokeWidth={2} />
              </span>
              <span className="flex flex-col items-start">
                <span className="text-sm font-medium text-gold-300">Sesli yürüyüş turu</span>
                <span className="font-serif text-2xl md:text-3xl text-white leading-tight mt-1">{tour.title}</span>
                <span className="text-sm text-slate-300 leading-relaxed mt-3">{tour.description}</span>
                <span className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-200 mt-4">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                    {tour.district}
                  </span>
                  <span>{tour.estimated_duration_min} dakika</span>
                  {tour.distance_km && <span>{Number(tour.distance_km).toLocaleString('tr-TR')} km</span>}
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 mt-5">
                  Turu başlat
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" strokeWidth={2} />
                </span>
              </span>
            </Link>
          ) : (
            <Link
              href="/route"
              className="group col-span-2 lg:row-span-2 flex flex-col sm:flex-row gap-5 rounded-2xl bg-white/[0.07] border border-gold-300/30 p-6 md:p-8 hover:bg-white/[0.11] hover:border-gold-300/60 transition-colors duration-200"
            >
              <span className="w-14 h-14 shrink-0 rounded-full bg-gold-300 text-ink-950 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Route className="w-6 h-6" strokeWidth={2} />
              </span>
              <span className="flex flex-col items-start">
                <span className="font-serif text-2xl md:text-3xl text-white leading-tight">Kendi İstanbul rotanı çiz</span>
                <span className="text-sm text-slate-300 leading-relaxed mt-3">
                  Görmek istediğin durakları seç, haritada sıraya diz. Günün planı yola çıkmadan hazır olsun.
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 mt-5">
                  Rota oluştur
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" strokeWidth={2} />
                </span>
              </span>
            </Link>
          )}

          <Link
            href="/kesfet"
            className="flex flex-col justify-center rounded-2xl bg-white/[0.07] border border-white/15 p-5 md:p-6 lg:col-span-2 hover:bg-white/[0.11] transition-colors duration-200"
          >
            <span className="font-serif text-3xl md:text-4xl text-white">
              {totalPlacesCount.toLocaleString('tr-TR')}
            </span>
            <span className="text-sm text-slate-300 mt-1">kayıtlı mekan</span>
          </Link>
          <Link
            href="/yakinimda"
            className="flex flex-col justify-center rounded-2xl bg-white/[0.07] border border-white/15 p-5 md:p-6 lg:col-span-2 hover:bg-white/[0.11] transition-colors duration-200"
          >
            <span className="font-serif text-3xl md:text-4xl text-gold-300">39 ilçe</span>
            <span className="text-sm text-slate-300 mt-1">Sana en yakın olandan başla</span>
          </Link>
        </section>

        {/* KATEGORİLER */}
        <section className="max-w-7xl mx-auto px-4 py-16">
          <AnimatedSection variant="left">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-serif text-3xl md:text-4xl text-white">Kategoriler</h2>
                <p className="text-sm text-slate-300 mt-1.5">
                  İlgi alanına ve aradığın atmosfere göre keşfet
                </p>
              </div>
              <Link
                href="/kesfet"
                className="inline-flex shrink-0 items-center gap-1.5 py-2 text-sm font-semibold text-gold-300 hover:text-white transition-colors"
              >
                <span>Tümünü gör</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
              </Link>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
            {categories?.map((cat: any, index: number) => {
              const IconComponent = getCategoryIcon(cat.slug)
              return (
                <AnimatedSection key={cat.id} delay={index * 0.04} variant="up">
                  <Link
                    href={`/kesfet?kategori=${cat.slug}`}
                    className="group flex flex-col items-center text-center rounded-2xl bg-white/[0.07] border border-white/15 p-5 hover:border-primary-400/70 hover:bg-white/[0.12] hover:-translate-y-1 transition-all duration-200"
                  >
                    <div className="w-11 h-11 rounded-xl bg-secondary-400/15 border border-secondary-300/30 flex items-center justify-center text-secondary-300 group-hover:bg-primary-500 group-hover:border-primary-400 group-hover:text-white group-hover:rotate-6 group-hover:scale-110 transition-all duration-200 mb-3">
                      <IconComponent className="w-5 h-5" strokeWidth={1.8} />
                    </div>
                    <span className="font-medium text-sm text-slate-100 group-hover:text-white transition-colors">
                      {cat.name}
                    </span>
                  </Link>
                </AnimatedSection>
              )
            })}
          </div>
        </section>

        {/* SİMGE MEKANLAR */}
        {landmarks.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-12">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl text-white">İstanbul’un simgeleri</h2>
              <p className="text-sm text-slate-300 mt-1.5">Şehre ilk kez gelen de, yıllardır yaşayan da buradan başlasın</p>
            </div>
            <Link
              href="/kesfet?kategori=tarihi-yer"
              className="inline-flex shrink-0 items-center gap-1.5 py-2 text-sm font-semibold text-gold-300 hover:text-white transition-colors"
            >
              <span>Tarihi yerler</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </Link>
          </div>

          <FeaturedPlacesGrid places={landmarks} />
        </section>
        )}
      </div>

      {/* Sayfa sonu: akşam Boğaz'ı */}
      <div className="relative z-10 -mb-20 mt-6">
        <IstanbulStrip />
      </div>
    </div>
  )
}