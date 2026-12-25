import Link from 'next/link'
import { ArrowRight, CloudRain, Landmark, Route, Sunset, Trees } from 'lucide-react'
import { LANDMARKS } from '@/lib/landmarks'
import { thumbnail } from '@/lib/placeImage'
import { sunsetLabel } from '@/lib/sunset'
import { SAMPLE_ROUTES } from '@/components/route/samples'
import { POPULAR_AREAS, SUNSET_SPOTS, THEMES } from '@/lib/themes'

/** Gün batımı saatinin altındaki tıklanabilir öneri şeridi. */
export function SunsetSpots() {
  return (
    <nav aria-label="Gün batımı noktaları" className="inline-flex max-w-xl flex-wrap items-center gap-x-4 rounded-control bg-ink-950/70 px-4 py-1.5 text-sm text-white">
      <Link href="/kesfet?tema=gun-batimi" className="py-1.5 font-semibold">
        Gün batımı noktaları:
      </Link>
      {SUNSET_SPOTS.map((spot) => (
        <Link
          key={spot.id}
          href={`/mekan/${spot.id}`}
          className="py-1.5 underline decoration-white/50 underline-offset-4 hover:decoration-white"
        >
          {spot.name}
        </Link>
      ))}
    </nav>
  )
}

function SectionHeading({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-2xl font-semibold text-white md:text-3xl">{title}</h2>
      <Link href={href} className="inline-flex shrink-0 items-center gap-1.5 py-1 text-sm font-semibold text-secondary-300 hover:text-white">
        {link}
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
      </Link>
    </div>
  )
}

const WEEK_MS = 7 * 86_400_000
/** Türkiye saatiyle pazartesiden pazartesiye değişen sıra */
const weekIndex = (now: number) => Math.floor((now + 3 * 3_600_000 + 3 * 86_400_000) / WEEK_MS)

/** Haftanın rotası: hazır rotalar sırayla döner, fotoğraf o rotanın simge durağıdır. */
export function WeeklyRoute({ now }: { now: number }) {
  const route = SAMPLE_ROUTES[weekIndex(now) % SAMPLE_ROUTES.length]
  const cover = LANDMARKS.find((landmark) => landmark.id === route.coverId)
  const stops = route.stops.split(', ')

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10">
      <Link href={`/rota?ornek=${route.slug}`} className="dusk group grid overflow-hidden md:grid-cols-2">
        <div className="flex flex-col items-start p-6 sm:p-8">
          <h2 className="font-semibold text-[#ffe0b8]">Haftanın rotası</h2>
          <p className="mt-1 text-2xl font-semibold leading-tight text-white md:text-3xl">{route.title}</p>
          <ol className="mt-5 space-y-2 text-white">
            {stops.map((stop, i) => (
              <li key={stop} className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/25 text-sm font-semibold">{i + 1}</span>
                {stop}
              </li>
            ))}
          </ol>
          <span className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-control bg-white px-5 text-sm font-semibold text-ink-950">
            Rotayı aç
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
          </span>
        </div>
        {cover && (
          <div className="relative min-h-56 md:min-h-full">
            <img
              src={cover.image}
              srcSet={`${thumbnail(cover.image, 500)} 500w, ${cover.image} 960w`}
              sizes="(min-width: 768px) 50vw, 100vw"
              alt=""
              loading="lazy"
              decoding="async"
              style={{ objectPosition: cover.focus }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        )}
      </Link>
    </section>
  )
}

/** Gün batımı noktaları: sayfanın ikinci sıcak bloğu. */
export function SunsetBand({ now }: { now: number }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-10">
      <div className="dusk p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 className="text-2xl font-semibold text-white md:text-3xl">Gün batımı noktaları</h2>
            <p className="mt-1 inline-flex items-center gap-2 text-[#ffe0b8]">
              <Sunset className="h-4 w-4" strokeWidth={2} />
              {sunsetLabel(now)}
            </p>
          </div>
          <Link href="/kesfet?tema=gun-batimi" className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-white underline-offset-4 hover:underline">
            Listeyi aç
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </Link>
        </div>
        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SUNSET_SPOTS.map((spot) => (
            <li key={spot.id}>
              <Link
                href={`/mekan/${spot.id}`}
                className="flex h-full flex-col rounded-card border border-white/20 bg-black/20 p-4 transition-colors hover:border-white/50 hover:bg-black/30"
              >
                <span className="font-semibold text-white">{spot.name}</span>
                <span className="mt-1 text-sm text-[#ffe9d4]">{spot.view}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function AreaCards({ counts }: { counts: (number | null)[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-10">
      <SectionHeading title="İlçeye göre keşfet" href="/yakinimda" link="Yakınımdakiler" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {POPULAR_AREAS.map((area, i) => (
          <li key={area.name}>
            <Link
              href={`/kesfet?${area.q ? 'q' : 'ilce'}=${encodeURIComponent(area.name)}`}
              className="card flex h-full flex-col p-4"
            >
              <span className="text-lg font-semibold text-white">{area.name}</span>
              <span className="mt-1 text-sm leading-snug text-slate-200">{area.blurb}</span>
              {!!counts[i] && (
                <span className="mt-auto pt-3 text-sm text-secondary-200">{counts[i]!.toLocaleString('tr-TR')} mekan</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

const THEME_ICONS = { ucretsiz: Trees, 'yagmurlu-gun': CloudRain, 'tarihin-izinde': Landmark }

export function ThemeLists() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-10">
      <SectionHeading title="Hazır listeler ve rotalar" href="/rota" link="Kendi rotanı çiz" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {THEMES.filter((theme) => theme.slug in THEME_ICONS).map((theme) => {
          const Icon = THEME_ICONS[theme.slug as keyof typeof THEME_ICONS]
          return (
            <Link key={theme.slug} href={`/kesfet?tema=${theme.slug}`} className="card flex flex-col p-5">
              <Icon className="h-6 w-6 text-secondary-200" strokeWidth={1.8} />
              <span className="mt-3 text-lg font-semibold leading-snug text-white">{theme.title}</span>
              <span className="mt-1.5 text-sm leading-relaxed text-slate-200">{theme.description}</span>
            </Link>
          )
        })}
        <div className="card-static flex flex-col p-5">
          <Route className="h-6 w-6 text-secondary-200" strokeWidth={1.8} />
          <h3 className="mt-3 text-lg font-semibold leading-snug text-white">1 günlük rotalar</h3>
          <ul className="mt-1">
            {SAMPLE_ROUTES.map((sample) => (
              <li key={sample.slug}>
                <Link
                  href={`/rota?ornek=${sample.slug}`}
                  className="flex items-center justify-between gap-2 py-1.5 text-sm text-slate-100 underline-offset-4 hover:text-white hover:underline"
                >
                  {sample.title}
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
