import type { CSSProperties } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Award, CheckCircle2, Lock, Sparkles, ArrowRight, Compass } from 'lucide-react'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Rozetler',
  description: 'İstanbul semtlerini keşfettikçe ve deneyimlerini paylaştıkça kazandığın rozetler.',
  path: '/rozetler',
})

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
  if (user) {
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
          <GoldenEmbers count={22} />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full bg-gold-400/15 blur-3xl"
          />

          <div className="relative z-10 max-w-2xl mx-auto">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-gold-500/15 border border-gold-400/35 flex items-center justify-center text-gold-300 mb-4 shadow-[0_0_24px_rgba(255,197,61,0.2)]">
              <Award className="w-6 h-6" strokeWidth={1.9} />
            </div>

            <p className="kicker mb-2.5 justify-center">Kaşif Koleksiyonu</p>
            <h1 className="display text-4xl sm:text-5xl text-white">
              İstanbul <span className="gradient-text-orange">Rozetlerin</span>
            </h1>
            <p className="text-gray-300 text-sm sm:text-base mt-3 leading-relaxed">
              Yeni semtler keşfettikçe, yorum paylaştıkça ve rotalarını tamamladıkça özel kaşif rozetlerinin kilidini aç.
            </p>

            {/* Kullanıcı İlerleme Çubuğu */}
            {user ? (
              <div className="mt-7 max-w-md mx-auto bg-[var(--color-ink-900)]/90 border border-white/10 rounded-2xl p-4 text-left">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-gray-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-gold-300" />
                    <span>Koleksiyon İlerlemen</span>
                  </span>
                  <span className="font-bold text-primary-400">
                    {earnedCount} / {totalCount} Rozet (%{progressPct})
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[var(--color-ink-950)] overflow-hidden p-0.5 border border-white/5">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${progressPct}%`,
                      background:
                        'linear-gradient(90deg, var(--color-primary-500), var(--color-gold-400), var(--color-secondary-400))',
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link href="/giris" className="btn-primary">
                  <span>Giriş Yap ve Rozetlerini Gör</span>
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
          <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {badges.map((badge) => {
              const isEarned = Boolean(user && earnedBadgeIds.includes(badge.id))

              return (
                <div
                  key={badge.id}
                  className={`relative overflow-hidden rounded-2xl p-6 text-center flex flex-col justify-between transition-all duration-300 ${
                    isEarned
                      ? 'bg-gradient-to-b from-primary-500/15 via-[var(--color-ink-900)] to-[var(--color-ink-900)] border border-gold-400/50 shadow-[0_12px_36px_rgba(255,107,74,0.16)] -translate-y-0.5'
                      : 'glass-card opacity-90'
                  }`}
                >
                  {/* Kazanılan rozetlerde üst parlama */}
                  {isEarned && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-14 left-1/2 -translate-x-1/2 h-28 w-28 rounded-full bg-gold-400/20 blur-2xl"
                    />
                  )}

                  <div>
                    {/* İkon Rozet Çemberi */}
                    <div
                      className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center text-3xl mb-4 transition-transform duration-300 ${
                        isEarned
                          ? 'bg-gradient-to-br from-gold-400/25 to-primary-500/25 border border-gold-300/50 shadow-[0_0_24px_rgba(255,197,61,0.25)] scale-105'
                          : 'bg-[var(--color-ink-950)]/70 border border-white/10 grayscale opacity-60'
                      }`}
                    >
                      {badge.icon}
                    </div>

                    <h2 className="font-serif text-xl text-white">{badge.name}</h2>
                    <p className="text-sm text-gray-400 mt-1.5 leading-relaxed">
                      {badge.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 hairline flex items-center justify-center">
                    {isEarned ? (
                      <span className="inline-flex items-center gap-1.5 bg-secondary-500/15 border border-secondary-400/35 text-secondary-200 px-3.5 py-1.5 rounded-full text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-secondary-300" strokeWidth={2.2} />
                        <span>Kazanıldı</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-[var(--color-ink-950)]/80 border border-white/10 text-gray-400 px-3.5 py-1.5 rounded-full text-xs font-medium">
                        <Lock className="w-3 h-3 text-gray-500" strokeWidth={2} />
                        <span>Henüz kazanılmadı</span>
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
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