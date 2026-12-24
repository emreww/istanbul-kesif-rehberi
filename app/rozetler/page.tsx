import BadgeGrid from '@/components/gamification/BadgeGrid'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Award, Sparkles, ArrowRight, Compass } from 'lucide-react'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Rozetler',
  description: 'İstanbul semtlerini keşfettikçe ve deneyimlerini paylaştıkça kazandığın rozetler.',
  path: '/rozetler',
})

export default async function RozetlerPage() {
  const supabase = await createClient()

  const [{ data: badges }, { data: { user } }] = await Promise.all([
    supabase
      .from('badges')
      .select('*')
      .order('criteria_value', { ascending: true }),
    supabase.auth.getUser(),
  ])

  let earnedBadgeIds: string[] = []
  let totals: Record<string, number> | undefined
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('total_reviews, total_photos, total_favorites')
      .eq('id', user.id)
      .maybeSingle()
    totals = {
      review_count: profile?.total_reviews ?? 0,
      photo_count: profile?.total_photos ?? 0,
      favorite_count: profile?.total_favorites ?? 0,
    }
    const { data: earned } = await supabase
      .from('user_badges')
      .select('badge_id')
      .eq('user_id', user.id)
    earnedBadgeIds = (earned ?? []).map((row) => row.badge_id)
  }

  const totalCount = badges?.length ?? 0
  const earnedCount = user
    ? (badges ?? []).filter((b) => earnedBadgeIds.includes(b.id)).length
    : 0
  const progressPct = totalCount > 0 ? Math.round((earnedCount / totalCount) * 100) : 0

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] text-gray-100 pb-20">
      {/* Boğaz Gecesi ambient ışık katmanı */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(55% 45% at 50% 6%, rgba(255, 197, 61, 0.12), rgba(255, 107, 74, 0.08) 45%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* HERO KART + GOLDEN EMBERS */}
        <div className="glass-panel relative overflow-hidden p-8 sm:p-11 mb-10 text-center animate-[var(--animate-page-enter)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full bg-secondary-500/15 blur-3xl"
          />

          <div className="relative z-10 max-w-2xl mx-auto">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-secondary-500/15 border border-white/15 flex items-center justify-center text-secondary-300 mb-4 shadow-[0_0_24px_rgba(255,197,61,0.2)]">
              <Award className="w-6 h-6" strokeWidth={1.9} />
            </div>

            <h1 className="display text-4xl sm:text-5xl text-white">
              Rozetler
            </h1>
            <p className="text-gray-300 text-sm sm:text-base mt-3 leading-relaxed">
              Yorum yaz, fotoğraf ekle, favorilerini topla; rozetler kendiliğinden gelir.
            </p>

            {/* Kullanıcı İlerleme Çubuğu */}
            {user ? (
              <div className="mt-7 max-w-md mx-auto bg-[var(--color-ink-900)]/90 border border-white/10 rounded-2xl p-4 text-left">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-gray-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-secondary-300" />
                    <span>Koleksiyon İlerlemen</span>
                  </span>
                  <span className="font-bold text-secondary-300">
                    {earnedCount} / {totalCount} Rozet (%{progressPct})
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[var(--color-ink-950)] overflow-hidden p-0.5 border border-white/5">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${progressPct}%`,
                      background: 'var(--color-gold-400)',
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link href="/giris" className="btn-primary">
                  <span>Giriş yap ve ilerlemeni gör</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                </Link>
                <Link href="/kesfet" className="btn-secondary">
                  <Compass className="w-4 h-4" strokeWidth={2} />
                  <span>Keşfetmeye Başla</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* ROZET KARTLARI IZGARASI */}
        {badges && badges.length > 0 ? (
          <BadgeGrid
            userId={user?.id}
            badges={badges.map((badge) => ({
              id: badge.id,
              name: badge.name,
              description: badge.description,
              criteria: badge.criteria_type,
              target: badge.criteria_value,
              earned: earnedBadgeIds.includes(badge.id),
              current: totals?.[badge.criteria_type],
            }))}
          />
        ) : (
          <div className="glass-card p-10 text-center max-w-md mx-auto">
            <Award className="w-8 h-8 text-primary-400 mx-auto mb-3" />
            <h2 className="font-serif text-xl text-white">Henüz tanımlı rozet yok</h2>
            <p className="text-xs text-gray-400 mt-1.5">
              Yakında yeni kaşif görevleri ve rozetleri eklenecek.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}