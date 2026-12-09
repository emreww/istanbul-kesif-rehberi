import type { Metadata } from 'next'
import Link from 'next/link'
import { useId, type CSSProperties } from 'react'
import { Compass, Home } from 'lucide-react'
import { Gull, WAVE_PATH } from '@/components/home/IstanbulArt'

export const metadata: Metadata = {
  title: 'Sayfa bulunamadı | İstanbul Keşif Rehberi',
}

/* Yağmurlu & Sisli Boğaz Gecesi 404 Sahnesi (Sıfır JS · Saf SVG + CSS) */
function BosphorusRain404Scene() {
  const uid = useId().replace(/:/g, '')

  const drops = Array.from({ length: 28 }, (_, i) => ({
    left: `${(i * 3.7) % 100}%`,
    delay: `${(i * 0.16) % 1.4}s`,
    dur: `${0.75 + (i % 4) * 0.12}s`,
  }))

  const ripples = [
    { left: '16%', bottom: '22px', delay: '0s' },
    { left: '34%', bottom: '44px', delay: '1.3s' },
    { left: '54%', bottom: '18px', delay: '0.6s' },
    { left: '72%', bottom: '36px', delay: '2.1s' },
    { left: '86%', bottom: '24px', delay: '1.7s' },
  ]

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Gökyüzü: Sisli Boğaz Gecesi */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(70% 55% at 75% 65%, rgba(20, 168, 159, 0.18), rgba(255, 107, 74, 0.1) 45%, transparent 75%), linear-gradient(to bottom, #070c18 0%, #101a2e 45%, #1c2c4d 78%, #0a1020 100%)',
        }}
      />

      {/* Yağmur damlaları */}
      {drops.map((d, i) => (
        <span
          key={i}
          className="scene-rain-drop absolute -top-8 h-9 w-[1.5px] rounded-full"
          style={
            {
              left: d.left,
              background: 'linear-gradient(to bottom, transparent, var(--color-secondary-200))',
              opacity: 0.28,
              '--dur': d.dur,
              '--delay': d.delay,
            } as CSSProperties
          }
        />
      ))}

      {/* Sis içinde alçaktan süzülen martılar */}
      <div className="scene-gull opacity-65" style={{ top: '26%', '--dur': '36s', '--delay': '-10s' } as CSSProperties}>
        <div className="bob">
          <Gull width={38} />
        </div>
      </div>
      <div className="scene-gull opacity-45" style={{ top: '38%', '--dur': '48s', '--delay': '-27s' } as CSSProperties}>
        <div className="bob-slow">
          <Gull width={26} delay={0.3} />
        </div>
      </div>

      {/* Sis Tabakası */}
      <div
        className="absolute inset-x-0 bottom-[105px] h-[180px]"
        style={{
          background: 'linear-gradient(to bottom, transparent, rgba(34, 49, 82, 0.48) 65%, rgba(16, 26, 46, 0.85))',
        }}
      />

      {/* Uzak Kıyı Silüeti & Kız Kulesi */}
      <div className="absolute inset-x-0 bottom-[104px] h-[210px]">
        {/* Kız Kulesi dönen deniz feneri huzmesi */}
        <div
          className="scene-lighthouse-beam absolute right-[20%] bottom-[92px] h-[340px] w-[340px] translate-x-1/2 translate-y-1/2 rounded-full opacity-35"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(255, 197, 61, 0.85) 14deg, transparent 36deg, transparent 180deg, rgba(95, 220, 207, 0.55) 194deg, transparent 216deg)',
          }}
        />

        <svg viewBox="0 0 1440 210" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
          {/* Uzak tepeler */}
          <path
            d="M0 210 V155 Q180 125 380 150 Q620 120 880 148 Q1150 122 1440 150 V210 Z"
            fill="#17233b"
            opacity="0.55"
          />

          {/* Silik kıyı evleri */}
          <g fill="#0c1426" opacity="0.85">
            <path d="M0 210 V176 H95 V164 L130 156 L165 164 V176 H290 V184 H460 V170 H540 V182 H780 V174 H920 V185 H1280 V168 H1360 V180 H1440 V210 Z" />
          </g>

          {/* Kız Kulesi */}
          <g fill="#080e1c">
            <ellipse cx="1152" cy="208" rx="46" ry="8" />
            <polygon points="1136,208 1140,158 1164,158 1168,208" />
            <rect x="1133" y="151" width="38" height="7" rx="1.5" />
            <path d="M1136 151 Q1152 124 1168 151 Z" />
            <rect x="1150.5" y="112" width="3" height="14" />
          </g>

          {/* Kule penceresi & fener ışığı */}
          <rect x="1149" y="168" width="6" height="11" rx="3" fill="var(--color-gold-300)" opacity="0.85" />
          <circle cx="1152" cy="114" r="14" fill={`url(#fog-beacon-${uid})`} className="scene-beacon" />

          <defs>
            <radialGradient id={`fog-beacon-${uid}`}>
              <stop offset="0%" stopColor="var(--color-gold-300)" stopOpacity="0.95" />
              <stop offset="50%" stopColor="var(--color-primary-400)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--color-primary-400)" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      {/* Boğaz Suyu & Yağmur Halkaları */}
      <div
        className="absolute inset-x-0 bottom-0 h-[108px]"
        style={{
          background: 'linear-gradient(to bottom, #1b2c4d 0%, #101a2e 45%, #070c18 100%)',
        }}
      >
        <div className="scene-ripple absolute inset-0" />

        {/* Fenerin sudaki turkuaz/altın yansıması */}
        <div
          className="scene-glimmer absolute right-[20%] top-0 h-full w-[110px] translate-x-1/2"
          style={{
            background:
              'radial-gradient(ellipse 50% 95% at 50% 0%, rgba(255,197,61,0.38) 0%, rgba(44,196,184,0.18) 55%, transparent 82%)',
          }}
        />

        {/* Suda genişleyen yağmur halkaları */}
        {ripples.map((r, i) => (
          <span
            key={i}
            className="scene-rain-ripple absolute h-3.5 w-12 -translate-x-1/2 rounded-full border"
            style={
              {
                left: r.left,
                bottom: r.bottom,
                borderColor: 'rgba(95, 220, 207, 0.45)',
                '--delay': r.delay,
              } as CSSProperties
            }
          />
        ))}

        {/* Ön dalga */}
        <svg
          viewBox="0 0 2880 60"
          preserveAspectRatio="none"
          className="scene-wave bottom-0 h-[38px]"
          style={{ '--dur': '16s' } as CSSProperties}
        >
          <path d={WAVE_PATH} fill="#070c18" opacity="0.95" />
        </svg>
      </div>
    </div>
  )
}

/* Buharı tüten ince belli çay bardağı */
function HotTeaIcon() {
  return (
    <svg viewBox="0 0 100 124" width="76" aria-hidden="true" className="mx-auto select-none">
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

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-16">
      <BosphorusRain404Scene />

      <div className="glass-panel relative z-10 w-full max-w-lg p-8 text-center shadow-2xl sm:p-10 animate-[var(--animate-page-enter)]">
        <HotTeaIcon />

        <p className="kicker mt-3 mb-2 justify-center">404 · Boğaz Sisi</p>
        <h1 className="display text-3xl text-white sm:text-5xl">
          Bu rotada bir <span className="gradient-text-orange">durak</span> bulamadık
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-gray-300 sm:text-base">
          Aradığın sayfa taşınmış ya da hiç var olmamış olabilir. Yağmur dinmeden sıcak bir çay eşliğinde rotayı yeniden çizelim.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-primary">
            <Home className="h-4 w-4" strokeWidth={2.2} />
            <span>Ana Sayfaya Dön</span>
          </Link>
          <Link href="/kesfet" className="btn-secondary">
            <Compass className="h-4 w-4" strokeWidth={2} />
            <span>Mekanları Keşfet</span>
          </Link>
        </div>
      </div>
    </section>
  )
}