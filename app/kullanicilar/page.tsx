'use client'

import { useState, useEffect, useMemo, useCallback, type CSSProperties } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { sanitizeSearch } from '@/lib/search'
import FollowButton from '@/components/profile/FollowButton'
import {
  Search,
  MessageSquare,
  UserPlus,
  Camera,
  Heart,
  X,
  Sparkles,
  ArrowUpRight,
  RotateCcw,
} from 'lucide-react'

const SIRALAMA_SECENEKLERI = [
  { value: 'en-yeni', label: 'En Yeni' },
  { value: 'en-cok-yorum', label: 'En Çok Yorum Yapan' },
  { value: 'en-cok-takipci', label: 'En Çok Takipçi' },
  { value: 'en-cok-fotograf', label: 'En Çok Fotoğraf' },
  { value: 'en-cok-favori', label: 'En Çok Favori' },
]

function getMemberBadge(totalReviews: number, totalPhotos: number) {
  const score = (totalReviews || 0) + (totalPhotos || 0) * 2
  if (score >= 25) {
    return {
      label: 'Usta Kaşif',
      badgeClass: 'bg-gold-500/15 border-gold-400/35 text-gold-300',
      iconClass: 'text-gold-300',
    }
  }
  if (score >= 8) {
    return {
      label: 'Aktif Üye',
      badgeClass: 'bg-secondary-500/15 border-secondary-400/30 text-secondary-200',
      iconClass: 'text-secondary-300',
    }
  }
  return {
    label: 'Yeni Üye',
    badgeClass: 'bg-primary-500/15 border-primary-400/30 text-primary-200',
    iconClass: 'text-primary-300',
  }
}

/* Arama formu ile kaşif kartları arasına hafif İstiklal Tramvayı ayırıcısı */
function IstiklalTramDivider() {
  return (
    <div aria-hidden="true" className="relative my-8 h-[68px] w-full overflow-hidden select-none">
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

export default function KullanicilarPage() {
  const [profiles, setProfiles] = useState<any[]>([])
  const [profilesLoaded, setProfilesLoaded] = useState(false)
  const [authLoaded, setAuthLoaded] = useState(false)
  const [q, setQ] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [siralama, setSiralama] = useState('en-yeni')
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [followedIds, setFollowedIds] = useState<string[]>([])

  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQ(q.trim())
    }, 350)
    return () => clearTimeout(timer)
  }, [q])

  const fetchUsers = useCallback(async () => {
    setProfilesLoaded(false)
    let query = supabase
      .from('profiles')
      .select(
        'id, username, avatar_url, bio, total_reviews, total_followers, total_photos, total_favorites, created_at'
      )

    if (debouncedQ) {
      const term = sanitizeSearch(debouncedQ)
      if (term) query = query.or(`username.ilike.%${term}%,bio.ilike.%${term}%`)
    }

    switch (siralama) {
      case 'en-cok-yorum':
        query = query.order('total_reviews', { ascending: false })
        break
      case 'en-cok-takipci':
        query = query.order('total_followers', { ascending: false })
        break
      case 'en-cok-fotograf':
        query = query.order('total_photos', { ascending: false })
        break
      case 'en-cok-favori':
        query = query.order('total_favorites', { ascending: false })
        break
      default:
        query = query.order('created_at', { ascending: false })
    }

    const { data } = await query.limit(50)
    setProfiles(data ?? [])
    setProfilesLoaded(true)
  }, [supabase, debouncedQ, siralama])

  useEffect(() => {
    const fetchAuthData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        setCurrentUserId(user.id)
        const { data: follows } = await supabase
          .from('user_follows')
          .select('following_id')
          .eq('follower_id', user.id)
        setFollowedIds((follows ?? []).map((f: any) => f.following_id))
      } else {
        setCurrentUserId(null)
        setFollowedIds([])
      }
      setAuthLoaded(true)
    }
    fetchAuthData()
  }, [supabase])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setDebouncedQ(q.trim())
  }

  const handleFollowChange = (userId: string, isFollowing: boolean) => {
    setFollowedIds((prev) =>
      isFollowing ? (prev.includes(userId) ? prev : [...prev, userId]) : prev.filter((id) => id !== userId)
    )
    setProfiles((prevProfiles) =>
      prevProfiles.map((p) =>
        p.id === userId
          ? {
              ...p,
              total_followers: isFollowing
                ? (p.total_followers || 0) + 1
                : Math.max((p.total_followers || 1) - 1, 0),
            }
          : p
      )
    )
  }

  const resetFilters = () => {
    setQ('')
    setDebouncedQ('')
    setSiralama('en-yeni')
  }

  const isLoading = !profilesLoaded || !authLoaded
  const hasFilter = Boolean(q.trim() || siralama !== 'en-yeni')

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
            <p className="kicker mb-2.5">
              Topluluk Üyeleri {!isLoading && `· ${profiles.length} Kaşif`}
            </p>
            <h1 className="display text-4xl sm:text-5xl text-white">
              İstanbul <span className="gradient-text-orange">Kaşifleri</span>
            </h1>
            <p className="text-gray-300 text-sm sm:text-base mt-2 max-w-xl">
              Şehri keşfeden üyeleri incele, deneyimlerini takip et ve topluluğa katıl.
            </p>
          </div>
        </div>

        {/* ARAMA VE SIRALAMA */}
        <form onSubmit={handleSearch} className="glass-panel p-5 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-6">
              <label
                htmlFor="kullanici-ara"
                className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2"
              >
                Arama
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="kullanici-ara"
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Kullanıcı adı veya biyografi..."
                  className="input-field !pl-10 !pr-9"
                />
                {q && (
                  <button
                    type="button"
                    aria-label="Aramayı temizle"
                    onClick={() => {
                      setQ('')
                      setDebouncedQ('')
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="kullanici-siralama"
                className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2"
              >
                Sıralama
              </label>
              <select
                id="kullanici-siralama"
                value={siralama}
                onChange={(e) => setSiralama(e.target.value)}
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
        {!isLoading && hasFilter && (
          <div className="flex items-center justify-between gap-3 mb-6 px-1">
            <p className="text-sm text-gray-300">
              <span className="font-semibold text-primary-400">{profiles.length}</span> kaşif listeleniyor
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="link-underline inline-flex items-center gap-1.5 text-xs font-semibold text-primary-400 hover:text-primary-300 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Filtreleri Temizle</span>
            </button>
          </div>
        )}

        {/* KULLANICI KARTLARI */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-11 h-11 rounded-full border-4 border-primary-500/20 border-t-primary-500 animate-spin" />
            <p className="text-sm text-gray-400">Kaşifler yükleniyor...</p>
          </div>
        ) : profiles.length > 0 ? (
          <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {profiles.map((profile) => {
              const badge = getMemberBadge(profile.total_reviews, profile.total_photos)

              return (
                <div
                  key={profile.id}
                  className="card group p-6 h-full flex flex-col justify-between"
                >
                  {/* Üst: Üye Rozeti ve Profil Linki */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${badge.badgeClass}`}
                      >
                        <Sparkles className={`w-3 h-3 ${badge.iconClass}`} />
                        <span>{badge.label}</span>
                      </span>

                      <Link
                        href={`/profil/${profile.id}`}
                        className="inline-flex items-center gap-0.5 text-xs font-medium text-gray-400 hover:text-primary-300 transition-colors"
                      >
                        <span>Profil</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    <div className="flex items-center gap-3.5">
                      <Link href={`/profil/${profile.id}`} className="shrink-0">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500/25 to-secondary-500/25 border border-white/15 group-hover:border-primary-400/50 flex items-center justify-center font-serif text-2xl text-white font-bold overflow-hidden transition-colors">
                          {profile.avatar_url ? (
                            <img
                              src={profile.avatar_url}
                              alt={profile.username || 'Kullanıcı'}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            profile.username?.[0]?.toUpperCase() || 'K'
                          )}
                        </div>
                      </Link>

                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/profil/${profile.id}`}
                          className="block font-serif text-xl text-white group-hover:text-primary-300 transition-colors truncate"
                        >
                          {profile.username || 'İstanbul Kaşifi'}
                        </Link>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Katılım: {new Date(profile.created_at).toLocaleDateString('tr-TR')}
                        </p>
                      </div>
                    </div>

                    {profile.bio ? (
                      <p className="text-xs text-gray-300 mt-3.5 line-clamp-2 leading-relaxed min-h-[2.25rem]">
                        {profile.bio}
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 italic mt-3.5 min-h-[2.25rem]">
                        Henüz biyografi eklenmemiş
                      </p>
                    )}
                  </div>

                  {/* Alt: 2x2 İstatistik ve Takip Butonu */}
                  <div className="mt-5 pt-4 hairline">
                    <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
                      <div
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
                          siralama === 'en-cok-yorum'
                            ? 'bg-primary-500/15 border-primary-400/40 text-primary-200'
                            : 'bg-[var(--color-ink-950)]/65 border-white/10 text-gray-300'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 text-gray-400">
                          <MessageSquare className="w-3.5 h-3.5 text-primary-400" />
                          <span>Yorum</span>
                        </span>
                        <span className="font-bold text-white">{profile.total_reviews || 0}</span>
                      </div>

                      <div
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
                          siralama === 'en-cok-takipci'
                            ? 'bg-primary-500/15 border-primary-400/40 text-primary-200'
                            : 'bg-[var(--color-ink-950)]/65 border-white/10 text-gray-300'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 text-gray-400">
                          <UserPlus className="w-3.5 h-3.5 text-secondary-300" />
                          <span>Takipçi</span>
                        </span>
                        <span className="font-bold text-white">{profile.total_followers || 0}</span>
                      </div>

                      <div
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
                          siralama === 'en-cok-fotograf'
                            ? 'bg-primary-500/15 border-primary-400/40 text-primary-200'
                            : 'bg-[var(--color-ink-950)]/65 border-white/10 text-gray-300'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 text-gray-400">
                          <Camera className="w-3.5 h-3.5 text-gold-300" />
                          <span>Fotoğraf</span>
                        </span>
                        <span className="font-bold text-white">{profile.total_photos || 0}</span>
                      </div>

                      <div
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
                          siralama === 'en-cok-favori'
                            ? 'bg-primary-500/15 border-primary-400/40 text-primary-200'
                            : 'bg-[var(--color-ink-950)]/65 border-white/10 text-gray-300'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 text-gray-400">
                          <Heart className="w-3.5 h-3.5 text-primary-400" />
                          <span>Favori</span>
                        </span>
                        <span className="font-bold text-white">{profile.total_favorites || 0}</span>
                      </div>
                    </div>

                    <div className="flex justify-center">
                      <FollowButton
                        targetUserId={profile.id}
                        currentUserId={currentUserId}
                        initialFollowing={followedIds.includes(profile.id)}
                        onFollowChange={(isFollowing) => handleFollowChange(profile.id, isFollowing)}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="glass-card p-10 text-center max-w-md mx-auto flex flex-col items-center space-y-3">
            <TurkishTeaEmptyIcon />
            <p className="kicker justify-center pt-1">Mola Zamanı</p>
            <h2 className="font-serif text-2xl text-white">
              Kriterlere uygun kaşif bulunamadı
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              Arama terimini veya sıralama ölçütünü değiştirerek tekrar deneyebilirsin.
            </p>
            {hasFilter && (
              <div className="pt-2">
                <button type="button" onClick={resetFilters} className="btn-primary">
                  Filtreleri Sıfırla
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}