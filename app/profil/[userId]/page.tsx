import type { Metadata } from 'next'
import { ratingText } from '@/lib/rating'
import type { CSSProperties } from 'react'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import ProfileHeader from '@/components/profile/ProfileHeader'
import UserLevelCard from '@/components/gamification/UserLevelCard'
import {
  Award,
  BarChart3,
  Heart,
  Camera,
  MessageSquare,
  MapPin,
  Star,
  ArrowRight,
  Lock,
  CheckCircle2,
} from 'lucide-react'
import { createPublicClient } from '@/lib/supabase/public'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: { params: Promise<{ userId: string }> }): Promise<Metadata> {
  const { userId } = await params
  const { data: profile } = await createPublicClient()
    .from('profiles')
    .select('username')
    .eq('id', userId)
    .maybeSingle()

  return pageMetadata({
    title: profile?.username ? `${profile.username} profili` : 'Kaşif Profili',
    description: 'Kaşifin rozetleri, favori mekanları, fotoğrafları ve İstanbul deneyimleri.',
    path: `/profil/${userId}`,
    index: false,
  })
}

/* Yükselen Mercan, Turkuaz ve Altın Işık Tozları (Sıfır JS · Saf CSS) */
function GoldenEmbers({ count = 20 }: { count?: number }) {
  const palette = [
    'var(--color-gold-300)',
    'var(--color-primary-400)',
    'var(--color-secondary-300)',
  ]

  const embers = Array.from({ length: count }, (_, i) => ({
    left: `${(i * 19 + 7) % 96}%`,
    bottom: `${(i * 11) % 35}%`,
    size: 2.5 + (i % 3) * 1.3,
    dur: `${4.2 + (i % 5) * 0.9}s`,
    delay: `${(i * 0.43) % 4.5}s`,
    drift: `${((i % 5) - 2) * 14}px`,
    color: palette[i % palette.length],
  }))

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {embers.map((e, i) => (
        <span
          key={i}
          className="scene-ember absolute rounded-full"
          style={
            {
              left: e.left,
              bottom: e.bottom,
              width: e.size,
              height: e.size,
              backgroundColor: e.color,
              boxShadow: `0 0 8px ${e.color}`,
              '--dur': e.dur,
              '--delay': e.delay,
              '--drift': e.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

/* Boş durum ince belli çay bardağı illüstrasyonu */
function TurkishTeaEmptyIcon() {
  return (
    <svg viewBox="0 0 100 124" width="62" aria-hidden="true" className="mx-auto select-none">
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

function ProfileEmptyBlock({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="py-8 px-4 text-center flex flex-col items-center justify-center space-y-2.5">
      <TurkishTeaEmptyIcon />
      <h3 className="font-serif text-lg text-white pt-1">{title}</h3>
      <p className="text-xs text-gray-400 max-w-xs leading-relaxed">{description}</p>
    </div>
  )
}

export default async function ProfilPage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const { userId } = await params
  const supabase = await createClient()

  const [profil, favorites, review, badge, earnbadge, photo] = await Promise.all([
    // Sütunlar açıkça yazılır: `profiles` üzerinde sütun bazlı SELECT izni var, '*' hata verir
    supabase
      .from('profiles')
      .select(
        'id, username, avatar_url, bio, total_reviews, total_photos, total_ratings, total_favorites, total_followers, total_following, instagram, twitter, tiktok, website, created_at'
      )
      .eq('id', userId)
      .single(),
    supabase
      .from('favorites')
      .select('places ( id, name, district, average_rating )')
      .eq('user_id', userId),
    supabase
      .from('reviews')
      .select(`
        id, rating, comment, created_at,
        places ( id, name )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('badges')
      .select('*')
      .order('criteria_value', { ascending: true }),
    supabase
      .from('user_badges')
      .select('badge_id')
      .eq('user_id', userId),
    supabase
      .from('photos')
      .select(`
        id, url, caption, created_at,
        places ( id, name )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
  ])

  const profile = profil.data
  const favoritesData = favorites.data ?? []
  const reviews = review.data ?? []
  const badgesData = badge.data ?? []
  const earnedBadges = earnbadge.data ?? []
  const userPhotos = photo.data ?? []

  const favoritePlaces = favoritesData
    .map((f: any) => (Array.isArray(f.places) ? f.places[0] : f.places))
    .filter((place: any) => place !== null && place !== undefined)

  const earnedIds = earnedBadges.map((row: any) => row.badge_id)

  const {
    data: { user },
  } = await supabase.auth.getUser()
  const isOwnProfile = user?.id === userId

  let initialFollowing = false
  if (user && !isOwnProfile) {
    const { data: follow } = await supabase
      .from('user_follows')
      .select('id')
      .eq('follower_id', user.id)
      .eq('following_id', userId)
      .maybeSingle()
    initialFollowing = !!follow
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] text-gray-100 pb-20">
      {/* Boğaz Gecesi ambient ışık katmanı */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 45% at 50% 4%, rgba(255, 197, 61, 0.11), rgba(255, 107, 74, 0.08) 45%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-10 space-y-8 animate-[var(--animate-page-enter)]">
        {/* ÜST BÖLÜM: PROFİL BAŞLIĞI & GOLDEN EMBERS */}
        <div className="relative overflow-hidden rounded-3xl">
          <GoldenEmbers count={18} />
          <div className="relative z-10">
            <ProfileHeader
              userId={userId}
              username={profile?.username || ''}
              bio={profile?.bio || ''}
              avatarUrl={profile?.avatar_url || null}
              totalFollowers={profile?.total_followers || 0}
              totalFollowing={profile?.total_following || 0}
              isOwnProfile={isOwnProfile}
              currentUserId={user?.id ?? null}
              initialFollowing={initialFollowing}
              instagram={profile?.instagram || null}
              twitter={profile?.twitter || null}
              tiktok={profile?.tiktok || null}
              website={profile?.website || null}
            />
          </div>
        </div>

        {/* SEVİYE & XP KARTI */}
        <div>
          <UserLevelCard
            totalReviews={profile?.total_reviews || 0}
            totalPhotos={profile?.total_photos || 0}
            totalFavorites={profile?.total_favorites || 0}
            totalRatings={profile?.total_ratings || 0}
          />
        </div>

        {/* ROZET VİTRİNİ */}
        <section className="glass-panel relative overflow-hidden p-6 sm:p-7">
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 hairline-b">
            <div>
              <p className="kicker mb-1">Kaşif Başarıları</p>
              <h2 className="font-serif text-xl sm:text-2xl text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-gold-300" strokeWidth={1.9} />
                <span>Rozet Vitrini</span>
              </h2>
            </div>
            {badgesData.length > 0 && (
              <span className="text-xs px-3 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 font-semibold">
                {earnedIds.length} / {badgesData.length} Kazanıldı
              </span>
            )}
          </div>

          {badgesData.length > 0 ? (
            <div className="stagger grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {badgesData.map((badge: any) => {
                const earned = earnedIds.includes(badge.id)
                return (
                  <div
                    key={badge.id}
                    title={`${badge.name}: ${badge.description}`}
                    className={`rounded-2xl p-4 text-center flex flex-col items-center justify-between transition-all duration-300 ${
                      earned
                        ? 'bg-gradient-to-b from-primary-500/15 via-[var(--color-ink-900)] to-[var(--color-ink-900)] border border-gold-400/45 shadow-[0_8px_28px_rgba(255,107,74,0.14)]'
                        : 'glass-card opacity-80'
                    }`}
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl mb-3 ${
                        earned
                          ? 'bg-gold-400/20 border border-gold-300/45 shadow-[0_0_20px_rgba(255,197,61,0.2)]'
                          : 'bg-[var(--color-ink-950)]/70 border border-white/10 grayscale opacity-60'
                      }`}
                    >
                      {badge.icon}
                    </div>

                    <span className={`font-serif text-sm leading-snug ${earned ? 'text-white' : 'text-gray-400'}`}>
                      {badge.name}
                    </span>

                    <div className="mt-2.5">
                      {earned ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-secondary-300">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Kazanıldı</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                          <Lock className="w-3 h-3" />
                          <span>Kilitli</span>
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <ProfileEmptyBlock
              title="Henüz rozet eklenmemiş"
              description="İstanbul'u keşfettikçe ve yorum paylaştıkça burada rozetler birikecek."
            />
          )}
        </section>

        {/* İSTATİSTİKLER VE FAVORİ MEKANLAR */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="glass-panel p-6 sm:p-7">
            <div className="pb-4 mb-5 hairline-b">
              <p className="kicker mb-1">Kaşif Özeti</p>
              <h2 className="font-serif text-xl sm:text-2xl text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-secondary-300" strokeWidth={1.9} />
                <span>İstatistikler</span>
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="glass-card p-4 text-center">
                <div className="font-serif text-3xl text-primary-400">
                  {profile?.total_reviews || 0}
                </div>
                <div className="text-xs uppercase tracking-wider text-gray-400 mt-1">Yorum</div>
              </div>
              <div className="glass-card p-4 text-center">
                <div className="font-serif text-3xl text-secondary-300">
                  {profile?.total_favorites || 0}
                </div>
                <div className="text-xs uppercase tracking-wider text-gray-400 mt-1">Favori</div>
              </div>
              <div className="glass-card p-4 text-center">
                <div className="font-serif text-3xl text-gold-300">
                  {profile?.total_photos || 0}
                </div>
                <div className="text-xs uppercase tracking-wider text-gray-400 mt-1">Fotoğraf</div>
              </div>
              <div className="glass-card p-4 text-center">
                <div className="font-serif text-3xl text-primary-300">
                  {profile?.total_ratings || 0}
                </div>
                <div className="text-xs uppercase tracking-wider text-gray-400 mt-1">Puanlama</div>
              </div>
            </div>
          </section>

          <section className="glass-panel p-6 sm:p-7">
            <div className="pb-4 mb-5 hairline-b">
              <p className="kicker mb-1">Kaydedilen Duraklar</p>
              <h2 className="font-serif text-xl sm:text-2xl text-white flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary-400" strokeWidth={1.9} />
                <span>Favori Mekanlar</span>
              </h2>
            </div>

            {favoritePlaces.length > 0 ? (
              <ul className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {favoritePlaces.map((place: any) => (
                  <li key={place.id}>
                    <Link
                      href={`/mekan/${place.id}`}
                      className="glass-card group flex items-center justify-between p-3.5"
                    >
                      <div className="min-w-0">
                        <div className="font-serif text-base text-white group-hover:text-primary-300 transition-colors truncate">
                          {place.name}
                        </div>
                        <div className="text-xs text-gray-400 flex items-center gap-1.5 mt-0.5">
                          <MapPin className="w-3 h-3 text-secondary-300 shrink-0" />
                          <span>{place.district || 'İstanbul'}</span>
                          <span>•</span>
                          <span className="text-gold-300 font-semibold inline-flex items-center gap-0.5">
                            <Star className="w-3 h-3 fill-current" />
                            {ratingText(place.average_rating)}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-primary-400 shrink-0 ml-2 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <ProfileEmptyBlock
                title="Henüz favori mekan eklenmemiş"
                description="Beğendiğin mekanları favorilere ekleyerek burada toplayabilirsin."
              />
            )}
          </section>
        </div>

        {/* FOTOĞRAFLAR */}
        <section className="glass-panel p-6 sm:p-7">
          <div className="pb-4 mb-5 hairline-b">
            <p className="kicker mb-1">Kaşif Kadrajı</p>
            <h2 className="font-serif text-xl sm:text-2xl text-white flex items-center gap-2">
              <Camera className="w-5 h-5 text-gold-300" strokeWidth={1.9} />
              <span>Fotoğraflar</span>
            </h2>
          </div>

          {userPhotos.length > 0 ? (
            <div className="stagger grid grid-cols-2 sm:grid-cols-3 gap-4">
              {userPhotos.map((photo: any) => {
                const place = Array.isArray(photo.places) ? photo.places[0] : photo.places
                return (
                  <div key={photo.id} className="card overflow-hidden">
                    <img
                      src={photo.url}
                      alt={photo.caption || 'Mekan fotoğrafı'}
                      className="w-full h-36 object-cover"
                    />
                    <div className="p-3">
                      <Link
                        href={`/mekan/${place?.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-gray-100 hover:text-primary-300 transition-colors line-clamp-1"
                      >
                        <MapPin className="w-3 h-3 text-primary-400 shrink-0" />
                        <span>{place?.name || 'Bilinmeyen Mekan'}</span>
                      </Link>
                      {photo.caption && (
                        <p className="text-xs text-gray-400 mt-1 line-clamp-2">{photo.caption}</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <ProfileEmptyBlock
              title="Henüz fotoğraf paylaşılmamış"
              description="Mekanları ziyaret ettiğinde çektiğin kareleri burada sergileyebilirsin."
            />
          )}
        </section>

        {/* YORUMLAR */}
        <section className="glass-panel p-6 sm:p-7">
          <div className="pb-4 mb-5 hairline-b">
            <p className="kicker mb-1">Deneyim Notları</p>
            <h2 className="font-serif text-xl sm:text-2xl text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-secondary-300" strokeWidth={1.9} />
              <span>Yorumlar</span>
            </h2>
          </div>

          {reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map((review: any) => {
                const place = Array.isArray(review.places) ? review.places[0] : review.places
                return (
                  <div key={review.id} className="glass-card p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/mekan/${place?.id}`}
                        className="font-serif text-base sm:text-lg text-white hover:text-primary-300 transition-colors inline-flex items-center gap-1.5"
                      >
                        <MapPin className="w-4 h-4 text-primary-400 shrink-0" />
                        <span>{place?.name || 'Bilinmeyen Mekan'}</span>
                      </Link>
                      <span className="text-xs text-gray-400 shrink-0">
                        {new Date(review.created_at).toLocaleDateString('tr-TR')}
                      </span>
                    </div>

                    <div className="flex items-center gap-0.5 mt-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= review.rating
                              ? 'text-gold-400 fill-gold-400'
                              : 'text-gray-700'
                          }`}
                        />
                      ))}
                    </div>

                    {review.comment && (
                      <p className="mt-2.5 text-sm text-gray-300 leading-relaxed">
                        {review.comment}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <ProfileEmptyBlock
              title="Henüz yorum yapılmamış"
              description="Mekanlar hakkında yorum yaparak deneyimlerini diğer kaşiflerle paylaşabilirsin."
            />
          )}
        </section>
      </div>
    </div>
  )
}