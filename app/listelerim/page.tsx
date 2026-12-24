'use client'

import { ratingText } from '@/lib/rating'
import { useState, useEffect, useMemo, useCallback, type CSSProperties } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Bookmark,
  Globe,
  Lock,
  Heart,
  MapPin,
  Star,
  Trash2,
  X,
  Calendar,
  Sparkles,
  Compass,
  ArrowRight,
  ListPlus,
} from 'lucide-react'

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

/* Bölümler arası hafif İstiklal Tramvayı ayırıcısı */
function IstiklalTramDivider() {
  return (
    <div aria-hidden="true" className="relative my-10 h-[68px] w-full overflow-hidden select-none">
      <svg viewBox="0 0 1200 68" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path
          d="M0 10 Q300 17 600 10 T1200 10"
          fill="none"
          stroke="var(--color-secondary-400)"
          strokeOpacity="0.28"
          strokeWidth="1.2"
        />
      </svg>

      <div className="scene-tram absolute bottom-[8px]">
        <svg viewBox="0 0 140 62" width="126" height="56" className="overflow-visible">
          <path d="M56 16 L66 5 L74 5 L84 16" fill="none" stroke="var(--color-gray-300)" strokeWidth="1.6" />
          <line x1="61" y1="5" x2="79" y2="5" stroke="var(--color-gold-300)" strokeWidth="2.2" />
          <circle cx="70" cy="5" r="4" fill="var(--color-secondary-300)" className="scene-tram-spark" />
          <rect x="24" y="16" width="92" height="5" rx="2.5" fill="var(--color-gray-100)" />
          <rect x="18" y="21" width="104" height="27" rx="4" fill="var(--color-primary-600)" />
          <rect x="18" y="34" width="104" height="3.5" fill="var(--color-gold-300)" />
          {[28, 44, 60, 76, 92].map((wx) => (
            <rect key={wx} x={wx} y="24" width="11" height="8.5" rx="1.5" fill="var(--color-gold-300)" opacity="0.92" />
          ))}
          <circle cx="122" cy="40" r="2.6" fill="var(--color-gold-300)" />
          <g fill="#0a1020" stroke="var(--color-gray-300)" strokeWidth="1.5">
            <circle cx="38" cy="50" r="4.5" />
            <circle cx="52" cy="50" r="4.5" />
            <circle cx="88" cy="50" r="4.5" />
            <circle cx="102" cy="50" r="4.5" />
          </g>
        </svg>
      </div>

      <div
        className="absolute inset-x-0 bottom-[6px] h-[2px]"
        style={{
          background:
            'linear-gradient(to right, transparent, var(--color-primary-400) 20%, var(--color-secondary-300) 50%, var(--color-primary-400) 80%, transparent)',
          opacity: 0.45,
        }}
      />
    </div>
  )
}

export default function ListelerimPage() {
  const [myLists, setMyLists] = useState<any[]>([])
  const [suggestedLists, setSuggestedLists] = useState<any[]>([])
  const [likedListIds, setLikedListIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [likingId, setLikingId] = useState<string | null>(null)

  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const fetchData = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      router.push('/giris')
      return
    }
    setCurrentUser(user)

    const [myRes, suggestedRes, likedRes] = await Promise.all([
      supabase
        .from('user_lists')
        .select(`
          id, name, is_public, like_count, created_at,
          user_list_items (
            id,
            places ( id, name, district, average_rating )
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: true }),

      supabase
        .from('user_lists')
        .select(`
          id, name, is_public, like_count, created_at,
          profiles ( id, username, avatar_url ),
          user_list_items (
            id,
            places ( id, name, district, average_rating )
          )
        `)
        .eq('is_public', true)
        .neq('user_id', user.id)
        .order('like_count', { ascending: false })
        .limit(10),

      supabase
        .from('user_list_likes')
        .select('list_id')
        .eq('user_id', user.id),
    ])

    setMyLists(myRes.data ?? [])
    setSuggestedLists(suggestedRes.data ?? [])
    setLikedListIds((likedRes.data ?? []).map((item: any) => item.list_id))
    setLoading(false)
  }, [supabase, router])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    if (!currentUser) return

    const channel = supabase
      .channel(`list-likes-${currentUser.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'user_list_likes' },
        (payload) => {
          const newLike = payload.new as { list_id?: string; user_id?: string }
          if (!newLike?.list_id) return

          setSuggestedLists((prev) =>
            prev.map((list) =>
              list.id === newLike.list_id
                ? { ...list, like_count: (list.like_count || 0) + 1 }
                : list
            )
          )

          setMyLists((prev) =>
            prev.map((list) =>
              list.id === newLike.list_id
                ? { ...list, like_count: (list.like_count || 0) + 1 }
                : list
            )
          )

          if (newLike.user_id === currentUser.id) {
            setLikedListIds((prev) =>
              prev.includes(newLike.list_id!) ? prev : [...prev, newLike.list_id!]
            )
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'user_list_likes' },
        (payload) => {
          const deletedLike = payload.old as { list_id?: string; user_id?: string }
          if (!deletedLike?.list_id) return

          setSuggestedLists((prev) =>
            prev.map((list) =>
              list.id === deletedLike.list_id
                ? { ...list, like_count: Math.max((list.like_count || 1) - 1, 0) }
                : list
            )
          )

          setMyLists((prev) =>
            prev.map((list) =>
              list.id === deletedLike.list_id
                ? { ...list, like_count: Math.max((list.like_count || 1) - 1, 0) }
                : list
            )
          )

          if (deletedLike.user_id === currentUser.id) {
            setLikedListIds((prev) => prev.filter((id) => id !== deletedLike.list_id))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, currentUser])

  const handleDeleteList = async (listId: string) => {
    if (!window.confirm('Bu listeyi silmek istediğinize emin misiniz?')) return
    const { error } = await supabase.from('user_lists').delete().eq('id', listId)
    if (!error) {
      setMyLists((prev) => prev.filter((list) => list.id !== listId))
    }
  }

  const handleRemoveItem = async (itemId: string, listId: string) => {
    const { error } = await supabase.from('user_list_items').delete().eq('id', itemId)
    if (!error) {
      setMyLists((prev) =>
        prev.map((list) =>
          list.id === listId
            ? {
                ...list,
                user_list_items: (list.user_list_items || []).filter((item: any) => item.id !== itemId),
              }
            : list
        )
      )
    }
  }

  const togglePublic = async (listId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus
    const { error } = await supabase
      .from('user_lists')
      .update({ is_public: newStatus })
      .eq('id', listId)

    if (!error) {
      setMyLists((prev) =>
        prev.map((list) => (list.id === listId ? { ...list, is_public: newStatus } : list))
      )
    }
  }

  const handleLikeList = async (listId: string) => {
    if (!currentUser) {
      router.push('/giris')
      return
    }
    if (likingId === listId) return

    setLikingId(listId)
    const alreadyLiked = likedListIds.includes(listId)

    try {
      if (alreadyLiked) {
        const { error } = await supabase
          .from('user_list_likes')
          .delete()
          .eq('list_id', listId)
          .eq('user_id', currentUser.id)

        if (!error) {
          setLikedListIds((prev) => prev.filter((id) => id !== listId))
          setSuggestedLists((prev) =>
            prev.map((list) =>
              list.id === listId
                ? { ...list, like_count: Math.max((list.like_count || 1) - 1, 0) }
                : list
            )
          )
        }
      } else {
        const { error } = await supabase
          .from('user_list_likes')
          .insert({ list_id: listId, user_id: currentUser.id })

        if (!error) {
          setLikedListIds((prev) => (prev.includes(listId) ? prev : [...prev, listId]))
          setSuggestedLists((prev) =>
            prev.map((list) =>
              list.id === listId
                ? { ...list, like_count: (list.like_count || 0) + 1 }
                : list
            )
          )
        }
      }
    } finally {
      setLikingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] gap-4 bg-[var(--color-ink-950)]">
        <div className="w-11 h-11 rounded-full border-4 border-primary-500/20 border-t-primary-500 animate-spin" />
        <p className="text-sm text-gray-400">Listelerin yükleniyor...</p>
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
              'radial-gradient(55% 45% at 15% 6%, rgba(255, 107, 74, 0.11), transparent 65%), radial-gradient(50% 45% at 85% 22%, rgba(20, 168, 159, 0.09), transparent 65%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10">
        {/* ÜST BAŞLIK */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9 animate-[var(--animate-page-enter)]">
          <div>
            <p className="kicker mb-2.5">Kişisel Rotalar & Koleksiyonlar</p>
            <h1 className="display text-4xl sm:text-5xl text-white flex items-center gap-3">
              <span>İstanbul</span>{' '}
              <span className="gradient-text-orange">Listelerim</span>
            </h1>
            <p className="text-gray-300 text-sm sm:text-base mt-2 max-w-xl">
              Kaydettiğin mekan koleksiyonlarını düzenle, toplulukla paylaş veya diğer kaşiflerin rotalarını incele.
            </p>
          </div>

          <Link href="/kesfet" className="btn-primary self-start sm:self-auto">
            <ListPlus className="w-4 h-4" strokeWidth={2} />
            <span>Mekan Keşfet & Ekle</span>
          </Link>
        </div>

        {/* KULLANICI LİSTELERİ */}
        {myLists.length > 0 ? (
          <div className="space-y-6">
            {myLists.map((list) => {
              const itemCount = Array.isArray(list.user_list_items) ? list.user_list_items.length : 0

              return (
                <section key={list.id} className="glass-panel p-6 sm:p-7">
                  <div className="flex items-start sm:items-center justify-between flex-wrap gap-4 pb-4 mb-5 hairline-b">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <Link
                          href={`/listeler/${list.id}`}
                          className="font-serif text-2xl text-white hover:text-primary-300 transition-colors"
                        >
                          {list.name}
                        </Link>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${
                            list.is_public
                              ? 'bg-secondary-500/15 border-secondary-400/30 text-secondary-200'
                              : 'bg-[var(--color-ink-900)] border-white/10 text-gray-400'
                          }`}
                        >
                          {list.is_public ? (
                            <>
                              <Globe className="w-3 h-3 text-secondary-300" />
                              <span>Herkese Açık</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>Gizli</span>
                            </>
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-gray-400 mt-1.5">
                        <span className="inline-flex items-center gap-1 text-primary-300 font-medium">
                          <Heart className="w-3.5 h-3.5 fill-current" />
                          <span>{list.like_count || 0} beğeni</span>
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 text-gray-300">
                          <MapPin className="w-3.5 h-3.5 text-secondary-300" />
                          <span>{itemCount} mekan</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => togglePublic(list.id, list.is_public)}
                        className="btn-secondary btn-sm"
                      >
                        {list.is_public ? (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>Gizli Yap</span>
                          </>
                        ) : (
                          <>
                            <Globe className="w-3.5 h-3.5 text-secondary-300" />
                            <span>Herkese Açık Yap</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteList(list.id)}
                        aria-label={`${list.name} listesini sil`}
                        className="btn-sm inline-flex items-center gap-1.5 rounded-full bg-red-950/60 border border-red-500/35 text-red-200 hover:bg-red-900/60 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Listeyi Sil</span>
                      </button>
                    </div>
                  </div>

                  {list.user_list_items && list.user_list_items.length > 0 ? (
                    <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {list.user_list_items.map((item: any) => {
                        const place = Array.isArray(item.places) ? item.places[0] : item.places
                        if (!place) return null
                        return (
                          <div
                            key={item.id}
                            className="glass-card p-4 flex flex-col justify-between group"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <Link
                                  href={`/mekan/${place.id}`}
                                  className="font-serif text-lg text-white group-hover:text-primary-300 transition-colors line-clamp-1"
                                >
                                  {place.name}
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(item.id, list.id)}
                                  aria-label={`${place.name} mekanını listeden çıkar`}
                                  title="Listeden Çıkar"
                                  className="text-gray-500 hover:text-primary-300 hover:bg-primary-500/15 p-1 rounded-lg transition shrink-0 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-1.5">
                                <MapPin className="w-3 h-3 text-secondary-300 shrink-0" />
                                <span>{place.district || 'İstanbul'}</span>
                                <span>•</span>
                                <span className="text-gold-300 font-semibold inline-flex items-center gap-0.5">
                                  <Star className="w-3 h-3 fill-current" />
                                  {ratingText(place.average_rating)}
                                </span>
                              </div>
                            </div>

                            <div className="pt-3 mt-3 hairline flex justify-end">
                              <Link
                                href={`/mekan/${place.id}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary-400 hover:text-primary-300"
                              >
                                <span>Mekana Git</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="py-6 text-center text-sm text-gray-400">
                      Bu liste henüz boş. Mekan detay sayfalarından bu listeye durak ekleyebilirsin.
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        ) : (
          <div className="glass-card p-10 text-center max-w-lg mx-auto flex flex-col items-center space-y-3">
            <TurkishTeaEmptyIcon />
            <p className="kicker justify-center pt-1">Mola Zamanı</p>
            <h2 className="font-serif text-2xl text-white">Henüz bir listen yok</h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              Beğendiğin kahvecileri, sahil duraklarını ve akşam yemeği mekanlarını kendi rotanda toplamak için keşfetmeye başla.
            </p>
            <div className="pt-2">
              <Link href="/kesfet" className="btn-primary">
                <Compass className="w-4 h-4" />
                <span>Mekanlara Göz At</span>
              </Link>
            </div>
          </div>
        )}

        {/* BÖLÜM AYIRICI: İSTİKLAL TRAMVAYI */}
        <IstiklalTramDivider />

        {/* ÖNERİLEN TOPLULUK LİSTELERİ */}
        <section>
          <div className="mb-6">
            <p className="kicker mb-2">Topluluk Rotaları</p>
            <h2 className="font-serif text-2xl sm:text-3xl text-white flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-primary-400" strokeWidth={1.9} />
              <span>Önerilen Listeler</span>
            </h2>
          </div>

          {suggestedLists.length > 0 ? (
            <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {suggestedLists.map((list) => {
                const owner = Array.isArray(list.profiles) ? list.profiles[0] : list.profiles
                const isLiked = likedListIds.includes(list.id)
                const placeCount = Array.isArray(list.user_list_items) ? list.user_list_items.length : 0

                return (
                  <div key={list.id} className="card p-6 flex flex-col justify-between h-full">
                    <Link href={`/listeler/${list.id}`} className="flex-1 group">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-secondary-200 bg-secondary-500/15 border border-secondary-400/25 px-2.5 py-1 rounded-full">
                          <Bookmark className="w-3 h-3 text-secondary-300" />
                          <span>{placeCount} Durak</span>
                        </span>
                        <span className="text-xs text-gray-500 inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(list.created_at).toLocaleDateString('tr-TR')}
                        </span>
                      </div>

                      <h3 className="font-serif text-xl text-white group-hover:text-primary-300 transition-colors line-clamp-1">
                        {list.name}
                      </h3>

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
                    </Link>

                    <div className="flex items-center justify-between mt-5 pt-4 hairline">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-300">
                        <Heart
                          className={`w-4 h-4 ${
                            isLiked ? 'text-primary-400 fill-primary-400' : 'text-gray-500'
                          }`}
                        />
                        <span>{list.like_count || 0}</span>
                      </span>

                      <button
                        type="button"
                        disabled={likingId === list.id}
                        onClick={() => handleLikeList(list.id)}
                        className={`btn-sm inline-flex items-center gap-1.5 rounded-full transition cursor-pointer disabled:opacity-60 ${
                          isLiked
                            ? 'bg-primary-500/20 border border-primary-400/45 text-primary-200 hover:bg-primary-500/30'
                            : 'btn-secondary'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                        <span>{isLiked ? 'Beğenildi' : 'Beğen'}</span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="glass-card p-10 text-center max-w-md mx-auto space-y-3">
              <TurkishTeaEmptyIcon />
              <h3 className="font-serif text-xl text-white">Henüz keşfedilecek liste yok</h3>
              <p className="text-xs text-gray-400">
                Topluluk üyeleri herkese açık listeler paylaştığında burada görünecek.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}