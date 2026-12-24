import type { CSSProperties } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import {
  Search,
  MapPin,
  Heart,
  ArrowRight,
  FolderOpen,
  Calendar,
  RotateCcw,
} from 'lucide-react'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Listeler',
  description: 'Kullanıcıların oluşturduğu mekan listelerini keşfet, arayarak filtrele.',
  path: '/listeler',
})

const SIRALAMA_SECENEKLERI = [
  { value: 'populer', label: 'En Popüler' },
  { value: 'en-yeni', label: 'En Yeni' },
  { value: 'en-cok-mekan', label: 'En Çok Mekan' },
]

function IstiklalTramDivider() {
  return (
    <div
      aria-hidden="true"
      className="relative my-8 h-[76px] overflow-hidden select-none w-screen left-1/2 -translate-x-1/2"
    >
      {/* Katener elektrik teli */}
      <svg
        viewBox="0 0 1200 76"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <path
          d="M0 10 Q300 18 600 10 T1200 10"
          fill="none"
          stroke="var(--color-secondary-400)"
          strokeOpacity="0.3"
          strokeWidth="1.2"
        />
        <line x1="220" y1="0" x2="220" y2="14" stroke="var(--color-secondary-300)" strokeOpacity="0.35" strokeWidth="1" />
        <line x1="600" y1="0" x2="600" y2="10" stroke="var(--color-secondary-300)" strokeOpacity="0.35" strokeWidth="1" />
        <line x1="980" y1="0" x2="980" y2="14" stroke="var(--color-secondary-300)" strokeOpacity="0.35" strokeWidth="1" />
      </svg>

      {/* Arka plan İSTİKLAL neon tabelası */}
      <div className="scene-tram-bg-sign absolute top-2 right-6 text-[10px] font-bold tracking-[0.3em]">
        İSTİKLAL
      </div>

      {/* Hareket eden nostaljik kırmızı tramvay */}
      <div className="scene-tram absolute bottom-[9px]">
        <svg
          viewBox="0 0 140 62"
          width="136"
          height="60"
          className="scene-tram-rock overflow-visible"
        >
          {/* Mavi elektrik koronası */}
          <circle
            cx="70"
            cy="5"
            r="10"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="1"
            className="scene-tram-corona"
            opacity="0.45"
          />
          <circle
            cx="70"
            cy="5"
            r="16"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="0.7"
            className="scene-tram-corona-ring"
            opacity="0.3"
          />

          {/* Pantograf */}
          <g className="scene-tram-panto">
            <path d="M56 16 L66 5 L74 5 L84 16" fill="none" stroke="var(--color-gray-300)" strokeWidth="1.6" />
            <line x1="61" y1="5" x2="79" y2="5" stroke="var(--color-gold-300)" strokeWidth="2.2" />
          </g>

          {/* Katener kıvılcımı */}
          <circle cx="70" cy="5" r="4" fill="var(--color-secondary-300)" className="scene-tram-spark" />

          {/* Tavan */}
          <rect x="24" y="16" width="92" height="5" rx="2.5" fill="var(--color-gray-100)" />

          {/* Neon TAKSİM-TÜNEL tabelası */}
          <g className="scene-tram-sign">
            <rect x="52" y="12" width="36" height="5" rx="1.5" fill="var(--color-ink-900)" stroke="var(--color-gold-300)" strokeWidth="0.7" />
            <text x="70" y="16" textAnchor="middle" fill="var(--color-gold-300)" fontSize="3.4" fontWeight="700">
              TAKSİM - TÜNEL
            </text>
          </g>

          {/* Gövde */}
          <rect x="18" y="21" width="104" height="27" rx="4" fill="var(--color-primary-600)" />
          <rect x="18" y="34" width="104" height="3.5" fill="var(--color-gold-300)" />

          {/* Pencereler + yolcu silüetleri */}
          {[28, 44, 60, 76, 92].map((wx, i) => (
            <g key={wx}>
              <rect
                x={wx}
                y="24"
                width="11"
                height="8.5"
                rx="1.5"
                fill="var(--color-gold-300)"
                opacity="0.92"
                className="scene-tram-window"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
              <ellipse
                cx={wx + 5.5}
                cy="29.5"
                rx="1.8"
                ry="2.2"
                fill="#6b4423"
                opacity="0.55"
                className="scene-tram-passenger"
                style={{ animationDelay: `${i * 0.35}s` }}
              />
            </g>
          ))}

          {/* Ön far + ışık konisi */}
          <circle cx="122" cy="40" r="2.8" fill="var(--color-gold-300)" className="scene-tram-headlight" />
          <polygon points="124,40 162,32 162,48" fill="var(--color-gold-300)" opacity="0.16" className="scene-tram-beam" />

          {/* Arka kırmızı stop lambası */}
          <circle cx="18" cy="40" r="2" fill="var(--color-primary-300)" className="scene-tram-rear-light" />

          {/* Tekerlekler — her biri kendi merkezinde döner (inline transformOrigin ile) */}
          <g fill="#0a1020" stroke="var(--color-gray-300)" strokeWidth="1.5">
            <g className="scene-tram-wheel" style={{ transformOrigin: '38px 50px' }}>
              <circle cx="38" cy="50" r="4.5" />
              <line x1="38" y1="45.5" x2="38" y2="54.5" stroke="var(--color-gray-400)" strokeWidth="0.8" />
              <line x1="33.5" y1="50" x2="42.5" y2="50" stroke="var(--color-gray-400)" strokeWidth="0.8" />
            </g>
            <g className="scene-tram-wheel" style={{ transformOrigin: '52px 50px' }}>
              <circle cx="52" cy="50" r="4.5" />
              <line x1="52" y1="45.5" x2="52" y2="54.5" stroke="var(--color-gray-400)" strokeWidth="0.8" />
              <line x1="47.5" y1="50" x2="56.5" y2="50" stroke="var(--color-gray-400)" strokeWidth="0.8" />
            </g>
            <g className="scene-tram-wheel" style={{ transformOrigin: '88px 50px' }}>
              <circle cx="88" cy="50" r="4.5" />
              <line x1="88" y1="45.5" x2="88" y2="54.5" stroke="var(--color-gray-400)" strokeWidth="0.8" />
              <line x1="83.5" y1="50" x2="92.5" y2="50" stroke="var(--color-gray-400)" strokeWidth="0.8" />
            </g>
            <g className="scene-tram-wheel" style={{ transformOrigin: '102px 50px' }}>
              <circle cx="102" cy="50" r="4.5" />
              <line x1="102" y1="45.5" x2="102" y2="54.5" stroke="var(--color-gray-400)" strokeWidth="0.8" />
              <line x1="97.5" y1="50" x2="106.5" y2="50" stroke="var(--color-gray-400)" strokeWidth="0.8" />
            </g>
          </g>
        </svg>

        {/* Ray üstü gölge */}
        <div className="scene-tram-shadow" />
      </div>

      {/* Raylar */}
      <div
        className="absolute inset-x-0 bottom-[7px] h-[2px]"
        style={{
          background:
            'linear-gradient(to right, transparent, var(--color-primary-400) 20%, var(--color-secondary-300) 50%, var(--color-primary-400) 80%, transparent)',
          opacity: 0.55,
        }}
      />
      <div
        className="absolute inset-x-0 bottom-[3px] h-[1px]"
        style={{
          background:
            'repeating-linear-gradient(to right, rgba(255,255,255,0.16) 0 12px, transparent 12px 22px)',
        }}
      />
    </div>
  )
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

export default async function ListelerPage({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const supabase = await createClient()
  const sp = (await searchParams) ?? {}

  const rawQ = Array.isArray(sp.q) ? sp.q[0] : sp.q
  const rawSort = Array.isArray(sp.siralama) ? sp.siralama[0] : sp.siralama

  const q = (rawQ || '').trim()
  const siralama = SIRALAMA_SECENEKLERI.some((s) => s.value === rawSort)
    ? (rawSort as string)
    : 'populer'

  let query = supabase
    .from('user_lists')
    .select(`
      id, name, is_public, like_count, created_at,
      profiles ( id, username, avatar_url ),
      user_list_items ( id )
    `)
    .eq('is_public', true)

  if (q) {
    const escapedQ = q.replace(/[%_]/g, '\\$&')
    query = query.ilike('name', `%${escapedQ}%`)
  }

  switch (siralama) {
    case 'en-yeni':
      query = query.order('created_at', { ascending: false })
      break
    case 'en-cok-mekan':
      query = query.order('created_at', { ascending: false })
      break
    case 'populer':
    default:
      query = query.order('like_count', { ascending: false })
      break
  }

  const { data: rawLists } = await query.limit(100)

  let lists = (rawLists ?? []).map((list: any) => ({
    ...list,
    itemCount: Array.isArray(list.user_list_items) ? list.user_list_items.length : 0,
  }))

  if (siralama === 'en-cok-mekan') {
    lists = lists.sort(
      (a: any, b: any) => b.itemCount - a.itemCount || (b.like_count || 0) - (a.like_count || 0)
    )
  }

  const hasFilter = Boolean(q || siralama !== 'populer')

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
        {/* BAŞLIK VE AKSİYON */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 animate-[var(--animate-page-enter)]">
          <div>
            <p className="kicker mb-2.5">Topluluk Rotaları · {lists.length} Liste</p>
            <h1 className="display text-4xl sm:text-5xl text-white">
              Keşfedilecek <span className="gradient-text-orange">Listeler</span>
            </h1>
            <p className="text-gray-300 text-sm sm:text-base mt-2 max-w-xl">
              İstanbul kaşiflerinin oluşturduğu mekan koleksiyonlarını keşfet, arayarak filtrele.
            </p>
          </div>

          <Link href="/listelerim" className="btn-secondary self-start sm:self-auto shrink-0">
            <FolderOpen className="w-4 h-4 text-primary-400" />
            <span>Listelerime Git</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* ARAMA VE FİLTRELER */}
        <form method="GET" className="glass-panel p-5 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-6">
              <label
                htmlFor="liste-ara"
                className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2"
              >
                Liste Ara
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="liste-ara"
                  type="text"
                  name="q"
                  defaultValue={q}
                  placeholder="Liste adı ile ara..."
                  className="input-field !pl-10"
                />
              </div>
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="liste-siralama"
                className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2"
              >
                Sıralama
              </label>
              <select
                id="liste-siralama"
                name="siralama"
                defaultValue={siralama}
                className="input-field"
              >
                {SIRALAMA_SECENEKLERI.map((secenek) => (
                  <option key={secenek.value} value={secenek.value}>
                    {secenek.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button type="submit" className="btn-primary w-full">
                <Search className="w-4 h-4" strokeWidth={2.2} />
                <span>Filtrele</span>
              </button>
            </div>
          </div>
        </form>

        {/* İSTİKLAL TRAMVAYI GEÇİŞİ */}
        <IstiklalTramDivider />

        {/* SONUÇ DURUMU */}
        {hasFilter && (
          <div className="flex items-center justify-between gap-3 mb-6 px-1">
            <p className="text-sm text-gray-300">
              {q ? (
                <>
                  "<span className="text-white font-semibold">{q}</span>" için{' '}
                  <span className="font-semibold text-primary-400">{lists.length}</span> liste bulundu
                </>
              ) : (
                <>
                  <span className="font-semibold text-primary-400">{lists.length}</span> liste listeleniyor
                </>
              )}
            </p>
            <Link
              href="/listeler"
              className="link-underline inline-flex items-center gap-1.5 text-xs font-semibold text-primary-400 hover:text-primary-300 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Filtreleri Temizle</span>
            </Link>
          </div>
        )}

        {/* LİSTE KARTLARI */}
        {lists.length > 0 ? (
          <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {lists.map((list: any) => {
              const owner = Array.isArray(list.profiles) ? list.profiles[0] : list.profiles
              return (
                <Link
                  key={list.id}
                  href={`/listeler/${list.id}`}
                  className="card group flex flex-col justify-between h-full p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary-200 bg-secondary-500/15 border border-secondary-400/25 px-2.5 py-1 rounded-full">
                        <MapPin className="w-3 h-3 text-secondary-300" />
                        <span>{list.itemCount} mekan</span>
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs text-gray-500 shrink-0">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(list.created_at).toLocaleDateString('tr-TR')}</span>
                      </span>
                    </div>

                    <h2 className="font-serif text-xl text-white group-hover:text-primary-300 transition-colors line-clamp-2 leading-snug">
                      {list.name}
                    </h2>

                    {/* Sahibi */}
                    <div className="flex items-center gap-2.5 mt-4">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white text-xs font-bold overflow-hidden shrink-0">
                        {owner?.avatar_url ? (
                          <img
                            src={owner.avatar_url}
                            alt={owner?.username || 'Kullanıcı'}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          (owner?.username?.[0] || 'K').toUpperCase()
                        )}
                      </div>
                      <span className="text-xs font-medium text-gray-300 truncate">
                        {owner?.username || 'İstanbul Kaşifi'}
                      </span>
                    </div>
                  </div>

                  {/* Alt Bilgi */}
                  <div className="mt-5 pt-4 hairline flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-primary-300 font-semibold">
                      <Heart className="w-3.5 h-3.5 fill-current" />
                      <span>{list.like_count || 0} beğeni</span>
                    </span>

                    <span className="inline-flex items-center gap-1 text-gray-300 group-hover:text-primary-300 font-medium transition-colors">
                      <span>Listeyi Gör</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="glass-card p-10 text-center max-w-md mx-auto flex flex-col items-center space-y-3">
            <TurkishTeaEmptyIcon />
            <p className="kicker justify-center pt-1">Mola Zamanı</p>
            <h2 className="font-serif text-2xl text-white">
              {q ? `"${q}" ile eşleşen liste bulunamadı` : 'Henüz herkese açık liste yok'}
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              {q
                ? 'Farklı bir arama terimi deneyebilir veya tüm listelere göz atabilirsin.'
                : 'Kullanıcılar listelerini herkese açık yaptığında burada görünecek.'}
            </p>
            {hasFilter && (
              <div className="pt-2">
                <Link href="/listeler" className="btn-primary">
                  Tüm Listeleri Göster
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}