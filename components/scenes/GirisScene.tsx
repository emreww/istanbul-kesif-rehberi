/** Giriş sayfasının Boğaz gecesi sahnesi. İç sayfalar düz zemine geçtiği için şu an kullanılmıyor. */
import { useId, type CSSProperties } from 'react'
import { ScenePauser } from '@/components/home/ScenePauser'
import { Ferry, Gull, WAVE_PATH } from '@/components/home/IstanbulArt'

/* Sol panel için özel Galata + Boğaz Gecesi canlı illüstrasyon sahnesi */
export function GirisIstanbulShowcase() {
  const uid = useId().replace(/:/g, '')

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      <ScenePauser />
      {/* Gökyüzü gradyanı: Boğaz gecesinden gün batımı mercanına */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(90% 65% at 72% 62%, rgba(255, 107, 74, 0.34), rgba(127, 88, 160, 0.22) 48%, transparent 78%), linear-gradient(to bottom, #0a1020 0%, #152244 45%, #2b2959 75%, #0a1020 100%)',
        }}
      />

      {/* Yıldızlar */}
      {[
        [10, 12, 2, 3.2, 0],
        [24, 8, 1.5, 4.1, 1.2],
        [38, 16, 2, 2.9, 0.5],
        [54, 9, 2.5, 3.6, 1.8],
        [68, 14, 1.5, 3.3, 0.7],
        [84, 10, 2, 4.0, 2.1],
        [18, 26, 1.5, 3.5, 1.5],
        [46, 24, 1.5, 3.8, 0.3],
      ].map(([left, top, size, dur, delay], i) => (
        <span
          key={i}
          className="scene-star absolute rounded-full bg-white"
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              '--dur': `${dur}s`,
              '--delay': `${delay}s`,
            } as CSSProperties
          }
        />
      ))}

      {/* Hilal */}
      <svg viewBox="0 0 100 100" className="scene-moon-float absolute top-20 left-[10%] h-14 w-14 opacity-90">
        <defs>
          <mask id={`giris-moon-${uid}`}>
            <rect width="100" height="100" fill="white" />
            <circle cx="58" cy="42" r="24" fill="black" />
          </mask>
        </defs>
        <circle cx="46" cy="48" r="24" fill="var(--color-gold-300)" mask={`url(#giris-moon-${uid})`} />
      </svg>


      {/* Batan güneş halesi */}
      <div
        className="scene-sun absolute right-[16%] bottom-[130px] h-[240px] w-[240px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,244,204,0.85) 0%, rgba(255,154,133,0.45) 35%, rgba(255,107,74,0.12) 60%, transparent 75%)',
        }}
      />

      {/* Galata Kulesi & Tarihi Yarımada Silüeti */}
      <div className="absolute inset-x-0 bottom-[82px] h-[260px]">
        {/* Galata Feneri dönen ışık huzmesi */}
        <div
          className="scene-lighthouse-beam absolute right-[20%] top-[44px] h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(255, 197, 61, 0.8) 18deg, transparent 42deg, transparent 180deg, rgba(44, 196, 184, 0.5) 198deg, transparent 222deg)',
          }}
        />

        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
          {/* Arka plan tepeleri */}
          <path d="M0 260 V190 Q140 155 310 185 Q490 150 660 180 Q740 165 800 182 V260 Z" fill="#17233b" opacity="0.7" />

          {/* Ön plan Karaköy / Galata silüeti */}
          <g fill="#0a1020">
            <path d="M0 260 V215 H45 V202 L65 194 L85 202 V215 H140 V206 H195 V222 H260 V204 H320 V218 H410 V200 H475 V215 H555 V260 Z" />
            <path d="M665 260 V210 H720 V198 H765 V214 H800 V260 Z" />

            {/* Galata Kulesi */}
            <polygon points="586,260 592,108 632,108 638,260" />
            <rect x="582" y="100" width="60" height="9" rx="2" />
            <rect x="589" y="80" width="46" height="20" />
            <polygon points="583,80 612,32 641,80" />
            <rect x="611" y="20" width="2" height="13" />
          </g>

          {/* Kule ve ev pencereleri */}
          <g fill="var(--color-gold-300)">
            {[595, 604, 613, 622].map((x, i) => (
              <rect
                key={i}
                x={x}
                y="85"
                width="4"
                height="9"
                rx="2"
                className="scene-light"
                style={{ animationDelay: `${i * 0.45}s` }}
              />
            ))}
            <rect x="610" y="138" width="4.5" height="10" rx="2.2" opacity="0.9" />
            <rect x="610" y="176" width="4.5" height="10" rx="2.2" opacity="0.75" />
            <circle cx="64" cy="212" r="1.8" className="scene-light" />
            <circle cx="168" cy="216" r="1.8" className="scene-light" style={{ animationDelay: '1.1s' }} />
            <circle cx="290" cy="214" r="1.8" className="scene-light" style={{ animationDelay: '2.2s' }} />
            <circle cx="442" cy="210" r="1.8" className="scene-light" style={{ animationDelay: '0.7s' }} />
            <circle cx="742" cy="210" r="1.8" className="scene-light" style={{ animationDelay: '1.6s' }} />
          </g>

          {/* Alem parıltısı */}
          <circle cx="612" cy="32" r="5" fill="var(--color-primary-400)" className="scene-beacon" />
        </svg>
      </div>

      {/* Boğaz Suyu & Vapur */}
      <div
        className="absolute inset-x-0 bottom-0 h-[86px]"
        style={{
          background: 'linear-gradient(to bottom, #3b356b 0%, #17284f 38%, #0a1020 100%)',
        }}
      >
        <div className="scene-ripple absolute inset-0" />

        {/* Suda ay/güneş yolu */}
        <div
          className="scene-glimmer absolute right-[20%] top-0 h-full w-[120px] translate-x-1/2"
          style={{
            background:
              'radial-gradient(ellipse 50% 95% at 50% 0%, rgba(255,197,61,0.5) 0%, rgba(255,107,74,0.18) 55%, transparent 82%)',
          }}
        />

        {/* Boğaz vapuru */}
        <div className="scene-ferry" style={{ top: -18, animationDelay: '-18s' }}>
          <div className="relative">
            <Ferry width={175} />
            <div className="absolute" style={{ left: 58, top: -38 }}>
              <div className="bob-slow">
                <Gull width={22} delay={0.15} />
              </div>
            </div>
          </div>
        </div>

        {/* Ön dalga */}
        <svg
          viewBox="0 0 2880 60"
          preserveAspectRatio="none"
          className="scene-wave bottom-0 h-[36px]"
          style={{ '--dur': '14s' } as CSSProperties}
        >
          <path d={WAVE_PATH} fill="#0a1020" opacity="0.95" />
        </svg>
      </div>

      {/* Üst ve alt metin okunabilirliği için yumuşak vinyet */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a1020] via-[#0a1020]/35 to-[#0a1020]/55" />
    </div>
  )
}
