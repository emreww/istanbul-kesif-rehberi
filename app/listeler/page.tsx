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
  description: 'Kullanıcıların oluşturduğu mekan listelerini keşfet.',
  path: '/listeler',
})

const SIRALAMA_SECENEKLERI = [
  { value: 'populer', label: 'En Popüler' },
  { value: 'en-yeni', label: 'En Yeni' },
  { value: 'en-cok-mekan', label: 'En Çok Mekan' },
]

/* Boş durum ince belli çay bardağı illüstrasyonu */
function TurkishTeaEmptyIcon() {
  return (
    <svg viewBox="0 0 100 124" width="72" aria-hidden="true" className="mx-auto select-none">
      <g fill="none" stroke="var(--color-gray-300)" strokeWidth="2" strokeLinecap="round">
        <path d="M40 46 Q33 34 41 22 T40 3" />
        <path d="M50 43 Q58 31 49 19 T51 1" />
        <path d="M60 46 Q53 35 61 23 T59 5" />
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
            <h1 className="display text-4xl sm:text-5xl text-white">
              Keşfedilecek Listeler
            </h1>
            <p className="text-gray-300 text-sm sm:text-base mt-2 max-w-xl">
              İstanbul kaşiflerinin oluşturduğu mekan koleksiyonlarını keşfet.
            </p>
          </div>

          {lists.length > 0 && <Link href="/listelerim" className="btn-secondary self-start sm:self-auto shrink-0">
            <FolderOpen className="w-4 h-4 text-secondary-300" />
            <span>Listelerime Git</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>}
        </div>

        {/* Hiç liste yokken arama ve filtre gösterilmez */}
        {(lists.length > 0 || q) && (
        <form method="GET" className="card-static p-5 sm:p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-6">
              <label
                htmlFor="liste-ara"
                className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2"
              >
                Liste Ara
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
        )}


        {/* SONUÇ DURUMU */}
        {q && (
          <div className="flex items-center justify-between gap-3 mb-6 px-1">
            <p className="text-sm text-gray-300">
              {q ? (
                <>
                  "<span className="text-white font-semibold">{q}</span>" için{' '}
                  <span className="font-semibold text-secondary-300">{lists.length}</span> liste bulundu
                </>
              ) : (
                <>
                  <span className="font-semibold text-secondary-300">{lists.length}</span> liste listeleniyor
                </>
              )}
            </p>
            <Link
              href="/listeler"
              className="link-underline inline-flex items-center gap-1.5 text-xs font-semibold text-secondary-300 hover:text-white shrink-0"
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

                      <span className="inline-flex items-center gap-1 text-xs text-gray-400 shrink-0">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(list.created_at).toLocaleDateString('tr-TR')}</span>
                      </span>
                    </div>

                    <h2 className="font-serif text-xl text-white group-hover:text-white transition-colors line-clamp-2 leading-snug">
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
                    <span className="inline-flex items-center gap-1.5 text-secondary-300 font-semibold">
                      <Heart className="w-3.5 h-3.5 fill-current" />
                      <span>{list.like_count || 0} beğeni</span>
                    </span>

                    <span className="inline-flex items-center gap-1 text-gray-300 group-hover:text-white font-medium transition-colors">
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
            <h2 className="font-serif text-2xl text-white">
              {q ? `"${q}" ile eşleşen liste bulunamadı` : 'Henüz herkese açık liste yok'}
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              {q
                ? 'Farklı bir arama terimi deneyebilir veya tüm listelere göz atabilirsin.'
                : 'Sevdiğin mekanları bir listede topla ve herkese aç; burada ilk seninki görünsün.'}
            </p>
            {!q && (
              <Link href="/listelerim" className="btn-primary mt-3">
                İlk listeyi oluştur
              </Link>
            )}
            {q && (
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