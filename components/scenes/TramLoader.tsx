/** Keşfet sonuçları yüklenirken geçen nostaljik tramvay. */
import { ScenePauser } from '@/components/home/ScenePauser'

export function TramLoader() {
  return (
    <div
      aria-hidden="true"
      className="relative my-8 h-[76px] overflow-hidden select-none w-screen left-1/2 -translate-x-1/2"
    >
      <ScenePauser />
      {/* Katener elektrik teli */}
      <svg
        viewBox="0 0 1200 76"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <path
          d="M0 10 Q300 18 600 10 T1200 10"
          fill="none"
          stroke="var(--color-secondary-400)"
          strokeOpacity="0.3"
          strokeWidth="1.2"
        />
        <line x1="220" y1="0" x2="220" y2="14" stroke="var(--color-secondary-300)" strokeOpacity="0.35" strokeWidth="1" />
        <line x1="600" y1="0" x2="600" y2="10" stroke="var(--color-secondary-300)" strokeOpacity="0.35" strokeWidth="1" />
        <line x1="980" y1="0" x2="980" y2="14" stroke="var(--color-secondary-300)" strokeOpacity="0.35" strokeWidth="1" />
      </svg>

      {/* Arka plan İSTİKLAL neon tabelası */}
      <div className="scene-tram-bg-sign absolute top-2 right-6 text-xs font-bold tracking-[0.3em]">
        İSTİKLAL
      </div>

      {/* Hareket eden nostaljik kırmızı tramvay */}
      <div className="scene-tram scene-tram-loader absolute bottom-[9px]">
        <svg
          viewBox="0 0 140 62"
          width="136"
          height="60"
          className="scene-tram-rock overflow-visible"
        >
          {/* Mavi elektrik koronası */}
          <circle
            cx="70"
            cy="5"
            r="10"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="1"
            className="scene-tram-corona"
            opacity="0.45"
          />
          <circle
            cx="70"
            cy="5"
            r="16"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="0.7"
            className="scene-tram-corona-ring"
            opacity="0.3"
          />

          {/* Pantograf */}
          <g className="scene-tram-panto">
            <path d="M56 16 L66 5 L74 5 L84 16" fill="none" stroke="var(--color-gray-300)" strokeWidth="1.6" />
            <line x1="61" y1="5" x2="79" y2="5" stroke="var(--color-gold-300)" strokeWidth="2.2" />
          </g>

          {/* Katener kıvılcımı */}
          <circle cx="70" cy="5" r="4" fill="var(--color-secondary-300)" className="scene-tram-spark" />

          {/* Tavan */}
          <rect x="24" y="16" width="92" height="5" rx="2.5" fill="var(--color-gray-100)" />

          {/* Neon TAKSİM-TÜNEL tabelası */}
          <g className="scene-tram-sign">
            <rect x="52" y="12" width="36" height="5" rx="1.5" fill="var(--color-ink-900)" stroke="var(--color-gold-300)" strokeWidth="0.7" />
            <text x="70" y="16" textAnchor="middle" fill="var(--color-gold-300)" fontSize="3.4" fontWeight="700">
              TAKSİM - TÜNEL
            </text>
          </g>

          {/* Gövde */}
          <rect x="18" y="21" width="104" height="27" rx="4" fill="var(--color-primary-600)" />
          <rect x="18" y="34" width="104" height="3.5" fill="var(--color-gold-300)" />

          {/* Pencereler + yolcu silüetleri */}
          {[28, 44, 60, 76, 92].map((wx, i) => (
            <g key={wx}>
              <rect
                x={wx}
                y="24"
                width="11"
                height="8.5"
                rx="1.5"
                fill="var(--color-gold-300)"
                opacity="0.92"
                className="scene-tram-window"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
              <ellipse
                cx={wx + 5.5}
                cy="29.5"
                rx="1.8"
                ry="2.2"
                fill="#6b4423"
                opacity="0.55"
                className="scene-tram-passenger"
                style={{ animationDelay: `${i * 0.35}s` }}
              />
            </g>
          ))}

          {/* Ön far + ışık konisi */}
          <circle cx="122" cy="40" r="2.8" fill="var(--color-gold-300)" className="scene-tram-headlight" />
          <polygon points="124,40 162,32 162,48" fill="var(--color-gold-300)" opacity="0.16" className="scene-tram-beam" />

          {/* Arka kırmızı stop lambası */}
          <circle cx="18" cy="40" r="2" fill="var(--color-primary-300)" className="scene-tram-rear-light" />

          {/* Tekerlekler — her biri kendi merkezinde döner (inline transformOrigin ile) */}
          <g fill="#0a1020" stroke="var(--color-gray-300)" strokeWidth="1.5">
            <g className="scene-tram-wheel" style={{ transformOrigin: '38px 50px' }}>
              <circle cx="38" cy="50" r="4.5" />
              <line x1="38" y1="45.5" x2="38" y2="54.5" stroke="var(--color-gray-400)" strokeWidth="0.8" />
              <line x1="33.5" y1="50" x2="42.5" y2="50" stroke="var(--color-gray-400)" strokeWidth="0.8" />
            </g>
            <g className="scene-tram-wheel" style={{ transformOrigin: '52px 50px' }}>
              <circle cx="52" cy="50" r="4.5" />
              <line x1="52" y1="45.5" x2="52" y2="54.5" stroke="var(--color-gray-400)" strokeWidth="0.8" />
              <line x1="47.5" y1="50" x2="56.5" y2="50" stroke="var(--color-gray-400)" strokeWidth="0.8" />
            </g>
            <g className="scene-tram-wheel" style={{ transformOrigin: '88px 50px' }}>
              <circle cx="88" cy="50" r="4.5" />
              <line x1="88" y1="45.5" x2="88" y2="54.5" stroke="var(--color-gray-400)" strokeWidth="0.8" />
              <line x1="83.5" y1="50" x2="92.5" y2="50" stroke="var(--color-gray-400)" strokeWidth="0.8" />
            </g>
            <g className="scene-tram-wheel" style={{ transformOrigin: '102px 50px' }}>
              <circle cx="102" cy="50" r="4.5" />
              <line x1="102" y1="45.5" x2="102" y2="54.5" stroke="var(--color-gray-400)" strokeWidth="0.8" />
              <line x1="97.5" y1="50" x2="106.5" y2="50" stroke="var(--color-gray-400)" strokeWidth="0.8" />
            </g>
          </g>
        </svg>

        {/* Ray üstü gölge */}
        <div className="scene-tram-shadow" />
      </div>

      {/* Raylar */}
      <div
        className="absolute inset-x-0 bottom-[7px] h-[2px]"
        style={{
          background:
            'linear-gradient(to right, transparent, var(--color-primary-400) 20%, var(--color-secondary-300) 50%, var(--color-primary-400) 80%, transparent)',
          opacity: 0.55,
        }}
      />
      <div
        className="absolute inset-x-0 bottom-[3px] h-[1px]"
        style={{
          background:
            'repeating-linear-gradient(to right, rgba(255,255,255,0.16) 0 12px, transparent 12px 22px)',
        }}
      />
    </div>
  )
}
