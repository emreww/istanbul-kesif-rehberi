/** 404 sayfasının sis ve fener sahnesi. İç sayfalar düz zemine geçtiği için şu an kullanılmıyor. */
import { useId, type CSSProperties } from 'react'
import { ScenePauser } from '@/components/home/ScenePauser'
import { WAVE_PATH } from '@/components/home/IstanbulArt'

/* Sisli Boğaz gecesi ve fener */
export function FogLighthouseScene() {
  const uid = useId().replace(/:/g, '')

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      <ScenePauser />
      {/* Gökyüzü: Sisli Boğaz Gecesi */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(70% 55% at 75% 65%, rgba(20, 168, 159, 0.18), rgba(255, 107, 74, 0.1) 45%, transparent 75%), linear-gradient(to bottom, #070c18 0%, #101a2e 45%, #1c2c4d 78%, #0a1020 100%)',
        }}
      />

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
