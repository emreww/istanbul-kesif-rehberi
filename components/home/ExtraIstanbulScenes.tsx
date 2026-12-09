/**
 * Diğer sayfalar için İstanbul atmosferik sahneleri:
 * 1. GalataNightSky: Galata Kulesi + dönen fener huzmesi + hilal
 * 2. BosphorusRain: Yağmurlu Boğaz akşamı + su halkaları
 * 3. TurkishTeaSteam: İnce belli çay bardağı + kıvrılan sıcak buhar
 * 4. TramwayNostalgia: İstiklal Caddesi nostaljik tramvay + katener kıvılcımı
 */
import { useId, type CSSProperties } from 'react'

/* ============================================================================
   1. GALATA GECE GÖKYÜZÜ (Hakkında, Hikaye veya Hero Alternatifi)
   ============================================================================ */
export function GalataNightSky({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '')
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative h-[320px] w-full overflow-hidden select-none ${className}`}
      style={{
        background: 'linear-gradient(to bottom, #09132e 0%, #1d2b5c 55%, #4b3d7a 100%)',
      }}
    >
      {/* Hilal ve yıldız */}
      <svg viewBox="0 0 100 100" className="scene-moon-float absolute top-8 left-[14%] h-14 w-14">
        <defs>
          <mask id={`moon-${uid}`}>
            <rect width="100" height="100" fill="white" />
            <circle cx="58" cy="42" r="24" fill="black" />
          </mask>
        </defs>
        <circle cx="46" cy="48" r="26" fill="#fff4cc" mask={`url(#moon-${uid})`} />
        <polygon points="74,38 76,43 81,43 77,46 78,51 74,48 70,51 71,46 67,43 72,43" fill="#fff4cc" />
      </svg>

      {/* Galata Kulesi + Dönen Fener Huzmesi */}
      <div className="absolute right-[18%] bottom-0 h-[250px] w-[140px]">
        {/* Dönen ışık huzmesi */}
        <div
          className="scene-lighthouse-beam absolute top-[18px] left-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(255, 232, 150, 0.85) 18deg, transparent 42deg, transparent 180deg, rgba(255, 232, 150, 0.6) 198deg, transparent 222deg)',
          }}
        />

        <svg viewBox="0 0 140 250" className="relative h-full w-full">
          {/* Çevre çatı silüetleri */}
          <path d="M0 250 V215 L25 202 L48 215 V250 Z" fill="#0d1736" />
          <path d="M92 250 V210 L118 198 L140 212 V250 Z" fill="#0d1736" />

          {/* Kule gövdesi */}
          <polygon points="46,250 51,95 89,95 94,250" fill="#15224a" />
          {/* Balkon çıkıntısı */}
          <rect x="42" y="87" width="56" height="9" rx="2" fill="#0f1a3c" />
          {/* Üst kat */}
          <rect x="49" y="66" width="42" height="21" fill="#1b2b5c" />
          {/* Külah çatı */}
          <polygon points="43,66 70,18 97,66" fill="#0b132e" />
          {/* Alem */}
          <rect x="69" y="6" width="2" height="13" fill="#ffd98a" />
          <circle cx="70" cy="18" r="3" fill="#ffd98a" className="scene-beacon" />

          {/* Balkon kemer ışıkları */}
          {[54, 63, 72, 81].map((x, i) => (
            <rect
              key={i}
              x={x}
              y="72"
              width="4.5"
              height="10"
              rx="2.2"
              fill="#ffd98a"
              className="scene-light"
              style={{ animationDelay: `${i * 0.4}s` }}
            />
          ))}
          {/* Gövde pencereleri */}
          <rect x="67" y="125" width="6" height="13" rx="3" fill="#ffd98a" opacity="0.85" />
          <rect x="67" y="168" width="6" height="13" rx="3" fill="#ffd98a" opacity="0.7" />
        </svg>
      </div>
    </div>
  )
}

/* ============================================================================
   2. YAĞMURLU BOĞAZ AKŞAMI (İletişim, Hata Sayfası veya Duygusal Bölümler)
   ============================================================================ */
export function BosphorusRain({ className = '' }: { className?: string }) {
  const drops = Array.from({ length: 24 }, (_, i) => ({
    left: `${(i * 4.3) % 100}%`,
    delay: `${(i * 0.17) % 1.4}s`,
    dur: `${0.75 + (i % 4) * 0.12}s`,
  }))

  const ripples = [
    { left: '22%', bottom: '18px', delay: '0s' },
    { left: '48%', bottom: '28px', delay: '1.1s' },
    { left: '74%', bottom: '14px', delay: '2.2s' },
    { left: '61%', bottom: '34px', delay: '0.6s' },
  ]

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative h-[220px] w-full overflow-hidden select-none ${className}`}
      style={{
        background: 'linear-gradient(to bottom, #16223f 0%, #2a3c66 62%, #0e1d3b 100%)',
      }}
    >
      {/* Çapraz yağan yağmur damlaları */}
      {drops.map((d, i) => (
        <span
          key={i}
          className="scene-rain-drop absolute -top-6 h-7 w-[1.5px] rounded-full bg-sky-200/35"
          style={{ left: d.left, '--dur': d.dur, '--delay': d.delay } as CSSProperties}
        />
      ))}

      {/* Sisler içinde Kız Kulesi silüeti */}
      <svg viewBox="0 0 80 80" className="absolute right-[24%] bottom-[44px] h-16 w-16 opacity-50">
        <ellipse cx="40" cy="76" rx="28" ry="4" fill="#0b152e" />
        <polygon points="30,76 33,44 47,44 50,76" fill="#0b152e" />
        <rect x="28" y="39" width="24" height="5" fill="#0b152e" />
        <path d="M30 39 Q40 22 50 39Z" fill="#0b152e" />
        <circle cx="40" cy="18" r="5" fill="#ffd98a" className="scene-beacon" />
      </svg>

      {/* Su yüzeyi ve genişleyen yağmur halkaları */}
      <div
        className="absolute inset-x-0 bottom-0 h-[48px]"
        style={{ background: 'linear-gradient(to bottom, #1b325c, #09152e)' }}
      >
        {ripples.map((r, i) => (
          <span
            key={i}
            className="scene-rain-ripple absolute h-3 w-10 -translate-x-1/2 rounded-full border border-sky-200/40"
            style={{ left: r.left, bottom: r.bottom, '--delay': r.delay } as CSSProperties}
          />
        ))}
      </div>
    </div>
  )
}

/* ============================================================================
   3. İNCE BELLİ ÇAY & SICAK BUHAR (Boş Durum / Mola / Kart İçi Dekor)
   ============================================================================ */
export function TurkishTeaSteam({ width = 96, className = '' }: { width?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 130" width={width} aria-hidden="true" className={`select-none ${className}`}>
      {/* Kıvrılarak yükselen 3 buhar dalgası */}
      <g fill="none" stroke="#ffd98a" strokeWidth="2.2" strokeLinecap="round">
        <path
          d="M40 48 Q33 36 41 24 T40 4"
          className="scene-steam"
          style={{ '--delay': '0s' } as CSSProperties}
        />
        <path
          d="M50 45 Q58 33 49 21 T51 2"
          className="scene-steam"
          style={{ '--delay': '0.9s' } as CSSProperties}
        />
        <path
          d="M60 48 Q53 37 61 25 T59 6"
          className="scene-steam"
          style={{ '--delay': '1.8s' } as CSSProperties}
        />
      </g>

      {/* Çay tabağı */}
      <ellipse cx="50" cy="116" rx="34" ry="6" fill="#e8ecf3" />
      <ellipse cx="50" cy="115" rx="22" ry="3" fill="#cfd6e4" />

      {/* İnce belli bardak içindeki tavşan kanı çay */}
      <path
        d="M35 66 C39 78 39 86 33 111 Q50 115 67 111 C61 86 61 78 65 66 Z"
        fill="#b8332a"
        opacity="0.9"
      />
      {/* Çay üst yüzeyi parıltısı */}
      <ellipse cx="50" cy="66" rx="15" ry="2.5" fill="#e35b3b" />

      {/* Cam bardak dış konturu ve ışık yansıması */}
      <path
        d="M33 55 C39 76 39 85 32 112 Q50 117 68 112 C61 85 61 76 67 55 Z"
        fill="rgba(255,255,255,0.14)"
        stroke="#ffffff"
        strokeOpacity="0.65"
        strokeWidth="1.8"
      />
      <path d="M38 62 C41 78 41 87 37 106" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />

      {/* Küp şekerler */}
      <rect x="69" y="108" width="7" height="6" rx="1" fill="#ffffff" transform="rotate(-12 72 111)" />
      <rect x="74" y="110" width="7" height="6" rx="1" fill="#f0f4fa" transform="rotate(8 77 113)" />
    </svg>
  )
}

/* ============================================================================
   4. NOSTALJİK İSTİKLAL TRAMVAYI (Keşfet / Rotalar Sayfası)
   ============================================================================ */
export function TramwayNostalgia({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '')
  const beamId = `tram-beam-${uid}`

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative h-[140px] w-full overflow-hidden select-none ${className}`}
    >
      {/* Katener elektrik teli */}
      <div className="absolute inset-x-0 top-[14px] h-[1.5px] bg-slate-400/40" />

      {/* Raylar */}
      <div className="absolute inset-x-0 bottom-[10px] h-[3px] bg-slate-700/80" />
      <div className="absolute inset-x-0 bottom-[4px] h-[1px] bg-slate-500/30" />

      {/* Arka plan neon tabelası — sahnenin üstünde hafifçe titreşir */}
      <div className="scene-tram-bg-sign absolute top-3 right-8 text-sm font-bold">
        İSTİKLAL
      </div>

      {/* Hareket eden tramvay */}
      <div className="scene-tram-move absolute bottom-[11px]">
        <svg
          viewBox="0 0 200 95"
          width="180"
          className="scene-tram-rock overflow-visible"
        >
          <defs>
            <linearGradient id={beamId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fff3b0" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#fff3b0" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Mavi elektrik koronası — pantografın etrafında iki halka */}
          <circle
            cx="90"
            cy="4"
            r="12"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="1.2"
            className="scene-tram-corona"
            opacity="0.4"
          />
          <circle
            cx="90"
            cy="4"
            r="20"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="0.8"
            className="scene-tram-corona-ring"
            opacity="0.3"
          />

          {/* Pantograf — hafifçe titrer */}
          <g className="scene-tram-panto">
            <polyline
              points="75,26 90,4 105,26"
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2"
            />
            <line
              x1="78"
              y1="4"
              x2="102"
              y2="4"
              stroke="#cbd5e1"
              strokeWidth="2.5"
            />
          </g>

          {/* Katener kıvılcımı — arada bir çakar */}
          <circle
            cx="90"
            cy="4"
            r="5"
            fill="#7dd3fc"
            className="scene-tram-spark"
          />

          {/* Gövde */}
          <rect x="18" y="26" width="144" height="52" rx="10" fill="#c8372d" />
          <rect x="18" y="74" width="144" height="4" fill="#000" opacity="0.25" />

          {/* Krem kuşak */}
          <rect x="18" y="48" width="144" height="12" fill="#f8f4e8" />

          {/* Tavan */}
          <rect x="24" y="21" width="132" height="6" rx="3" fill="#e2e8f0" />

          {/* Neon tabela — tramvayın sol üstünde küçük plaka */}
          <g className="scene-tram-sign">
            <rect
              x="28"
              y="15"
              width="38"
              height="6"
              rx="1"
              fill="#0a2447"
              stroke="#ffd86b"
              strokeWidth="0.6"
            />
            <text
              x="47"
              y="19.3"
              textAnchor="middle"
              fontSize="3.4"
              fontWeight="700"
              fill="#ffd86b"
              letterSpacing="0.8"
            >
              TAKSİM
            </text>
          </g>

          {/* Pencereler — sıcak iç ışık + yolcu silüeti */}
          {[32, 54, 76, 98, 120].map((x, i) => (
            <g key={i}>
              <rect
                x={x}
                y="32"
                width="16"
                height="14"
                rx="2.5"
                fill="#ffe08c"
                className="scene-tram-window"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
              <ellipse
                cx={x + 8}
                cy="41"
                rx="3"
                ry="3.5"
                fill="#8a5a2b"
                opacity="0.55"
                className="scene-tram-passenger"
                style={{ animationDelay: `${i * 0.35}s` }}
              />
            </g>
          ))}

          {/* Ön far + ışık konisi */}
          <circle
            cx="162"
            cy="64"
            r="3.5"
            fill="#fff7cc"
            className="scene-tram-headlight"
          />
          <polygon
            points="165,62 210,50 210,78 165,66"
            fill={`url(#${beamId})`}
            className="scene-tram-beam"
          />

          {/* Arka kırmızı stop lambası */}
          <circle
            cx="18"
            cy="64"
            r="2.5"
            fill="#ff5544"
            className="scene-tram-rear-light"
          />

          {/* Tekerlekler — kendi merkezlerinde döner */}
          <g className="scene-tram-wheel">
            <circle cx="52" cy="80" r="7" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
            <line x1="52" y1="73" x2="52" y2="87" stroke="#94a3b8" strokeWidth="1" />
            <line x1="45" y1="80" x2="59" y2="80" stroke="#94a3b8" strokeWidth="1" />
          </g>
          <g className="scene-tram-wheel">
            <circle cx="128" cy="80" r="7" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
            <line x1="128" y1="73" x2="128" y2="87" stroke="#94a3b8" strokeWidth="1" />
            <line x1="121" y1="80" x2="135" y2="80" stroke="#94a3b8" strokeWidth="1" />
          </g>
        </svg>

        {/* Ray üstü gölge — nabız atar */}
        <div className="scene-tram-shadow" />
      </div>
    </div>
  )
}