import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import {
  Sparkles,
  Compass,
  Navigation,
  Route,
  Star,
  ArrowRight,
  Utensils,
  Coffee,
  Landmark,
  Trees,
  ShoppingBag,
  Columns3,
  Martini,
  Palette,
  TowerControl,
  Building2,
  type LucideIcon,
} from 'lucide-react'
import AnimatedBackground from '@/components/ui/AnimatedBackground'
import AnimatedSection from '@/components/ui/AnimatedSection'
import SearchBar from '@/components/search/SearchBar'
import IstanbulWeather from '@/components/weather/IstanbulWeather'
import FeaturedPlacesGrid from '@/components/home/FeaturedPlacesGrid'
import { IstanbulScene } from '@/components/home/IstanbulScene'
import IstanbulStrip from '@/components/ui/IstanbulStrip'

export const metadata: Metadata = {
  title: 'İstanbul Keşif Rehberi | Mekan Keşfet, Puanla, Yorumla',
  description:
    "İstanbul'daki restoran, kafe, müze, park ve tarihi mekanları keşfedin. Topluluk puanlarıyla şehrin en özel duraklarını bulun.",
}

const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  restoran: Utensils,
  kafe: Coffee,
  muze: Landmark,
  park: Trees,
  alisveris: ShoppingBag,
  'tarihi-yer': Columns3,
  'gece-hayati': Martini,
  'sanat-galerisi': Palette,
  kule: TowerControl,
}

function getCategoryIcon(slug?: string): LucideIcon {
  if (!slug) return Building2
  return CATEGORY_ICON_MAP[slug.toLowerCase()] || Compass
}

const EXPLORE_CATEGORY_SLUGS = [
  'tarihi-yer',
  'muze',
  'kule',
  'park',
  'kafe',
  'restoran',
  'sanat-galerisi',
  'gece-hayati',
]

export default async function HomePage() {
  const supabase = await createClient()

  const [
    categoriesRes,
    popularPlacesRes,
    totalPlacesRes,
    totalReviewsRes,
    totalUsersRes,
  ] = await Promise.all([
    supabase
      .from('categories')
      .select('*')
      .in('slug', EXPLORE_CATEGORY_SLUGS)
      .order('id')
      .limit(8),
    supabase
      .from('places')
      .select('id, name, district, image_url, average_rating, total_reviews, category_id, categories!inner(name, slug)')
      .eq('status', 'approved')
      .in('categories.slug', EXPLORE_CATEGORY_SLUGS)
      .order('average_rating', { ascending: false })
      .order('total_reviews', { ascending: false })
      .limit(6),
    supabase.from('places').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
    supabase.from('reviews').select('id', { count: 'exact', head: true }),
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
  ])

  const categories = categoriesRes.data || []
  const popularPlaces = popularPlacesRes.data || []
  const totalPlacesCount = totalPlacesRes.count || 0
  const totalReviewsCount = totalReviewsRes.count || 0
  const totalUsersCount = totalUsersRes.count || 0

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#0a2447] via-[#0e3560] to-[#0c2c52] text-slate-100 pb-20 selection:bg-primary-400 selection:text-slate-950">
      {/* Hero altında Boğaz mavisi üzerinde turkuaz & mercan ışık hüzmeleri */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-1/3 -left-40 h-[520px] w-[520px] rounded-full bg-secondary-500/20 blur-[130px]" />
        <div className="absolute bottom-0 right-0 h-[440px] w-[440px] rounded-full bg-primary-500/15 blur-[130px]" />
      </div>

      <AnimatedBackground />

      <div className="relative z-10">
        {/* HERO BÖLÜMÜ */}
        <section className="hero-sky relative isolate overflow-hidden pb-60 md:pb-72">
          <IstanbulScene />
          <div className="relative z-10 max-w-7xl mx-auto px-4 pt-12 md:pt-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 text-left space-y-7">
                <AnimatedSection>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/30 backdrop-blur-sm px-4 py-1.5 text-xs font-medium tracking-wide text-white mb-5">
                    <Sparkles className="w-3.5 h-3.5 text-gold-300" strokeWidth={2} />
                    <span>İstanbul'un Dijital Keşif Rehberi</span>
                  </div>

                  <h1 className="text-5xl sm:text-5xl lg:text-7xl font-serif font-normal text-white leading-[1.22] tracking-tight">
                    Bugün nereye{' '}
                    <span className="inline-block pr-3 bg-gradient-to-r from-gold-300 via-primary-300 to-primary-400 bg-clip-text text-transparent italic drop-shadow-[0_2px_12px_rgba(0,0,0,0.25)]">
                      gidelim?
                    </span>
                  </h1>

                  <p className="font-sans text-white/90 text-lg md:text-xl max-w-xl leading-relaxed mt-5 drop-shadow-[0_1px_8px_rgba(0,0,0,0.3)]">
                    Boğaz'ın gizli seyir teraslarından tarihi yarımadanın saklı duraklarına kadar on binlerce mekanı keşfet ve kendi rotanı çiz.
                  </p>
                </AnimatedSection>

                <AnimatedSection delay={0.15} variant="zoom">
                  <SearchBar />
                </AnimatedSection>

                <AnimatedSection delay={0.25} variant="zoom">
                  <div className="flex flex-wrap items-center gap-3.5 pt-1">
                    <Link
                      href="/kesfet"
                      className="inline-flex items-center gap-2.5 min-h-12 rounded-xl bg-gradient-to-r from-primary-400 to-primary-500 text-slate-950 font-semibold text-sm px-7 py-3.5 shadow-lg shadow-primary-500/30 hover:from-primary-300 hover:to-primary-400 hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <Compass className="w-4 h-4" strokeWidth={2.2} />
                      <span>Mekanları Keşfet</span>
                    </Link>

                    <Link
                      href="/rota"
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
                </AnimatedSection>

                <AnimatedSection delay={0.35} variant="up">
                  <div className="pt-1">
                    <IstanbulWeather />
                  </div>
                </AnimatedSection>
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

        {/* İSTATİSTİK KARTLARI */}
        <section className="max-w-7xl mx-auto px-4 mt-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white/[0.07] border border-white/15 backdrop-blur-sm p-6 hover:bg-white/[0.11] hover:-translate-y-0.5 transition-all duration-200">
              <div className="font-serif text-3xl md:text-4xl text-white">
                {totalPlacesCount.toLocaleString('tr-TR')}+
              </div>
              <div className="text-xs text-slate-300 mt-2 uppercase tracking-wider font-medium">
                Kayıtlı Mekan
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.07] border border-white/15 backdrop-blur-sm p-6 hover:bg-white/[0.11] hover:-translate-y-0.5 transition-all duration-200">
              <div className="font-serif text-3xl md:text-4xl text-gold-300">39</div>
              <div className="text-xs text-slate-300 mt-2 uppercase tracking-wider font-medium">
                İstanbul İlçesi
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.07] border border-white/15 backdrop-blur-sm p-6 hover:bg-white/[0.11] hover:-translate-y-0.5 transition-all duration-200">
              <div className="font-serif text-3xl md:text-4xl text-secondary-300">
                {totalReviewsCount >= 50 ? totalReviewsCount : 50}
              </div>
              <div className="text-xs text-slate-300 mt-2 uppercase tracking-wider font-medium">
                Kullanıcı Yorumu
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.07] border border-white/15 backdrop-blur-sm p-6 hover:bg-white/[0.11] hover:-translate-y-0.5 transition-all duration-200">
              <div className="font-serif text-3xl md:text-4xl text-primary-300">
                {totalUsersCount >= 10 ? `${totalUsersCount.toLocaleString('tr-TR')}+` : 60}
              </div>
              <div className="text-xs text-slate-300 mt-2 uppercase tracking-wider font-medium">
                Aktif Kullanıcı
              </div>
            </div>
          </div>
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
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-gold-300 hover:text-white transition-colors"
              >
                <span>Tümünü Gör</span>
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

        {/* FOTOĞRAFLI GEZİLECEK YERLER VİTRİNİ */}
        <section className="max-w-7xl mx-auto px-4 pb-12">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 text-gold-300 text-xs font-semibold uppercase tracking-wider mb-1">
                <Star className="w-3.5 h-3.5 fill-gold-300" />
                <span>Şehrin Ruhu</span>
              </div>
              <h2 className="font-serif text-3xl md:text-4xl text-white">
                Öne Çıkan Gezilecek Yerler
              </h2>
            </div>
            <Link
              href="/kesfet?siralama=en-yuksek-puan"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-gold-300 hover:text-white transition-colors"
            >
              <span>Tümünü Keşfet</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </Link>
          </div>

          <FeaturedPlacesGrid places={popularPlaces} />
        </section>
      </div>

      {/* Sayfa sonu: akşam Boğaz'ı */}
      <div className="relative z-10 -mb-20 mt-6">
        <IstanbulStrip />
      </div>
    </div>
  )
}