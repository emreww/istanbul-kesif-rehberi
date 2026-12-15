'use client'

import { type CSSProperties } from 'react'
import { ScenePauser } from '@/components/home/ScenePauser'

function GearSvg({
  cx,
  cy,
  r,
  teeth,
  stroke,
  className,
  dur,
}: {
  cx: number
  cy: number
  r: number
  teeth: number
  stroke: string
  className: string
  dur: string
}) {
  const pts = Array.from({ length: teeth }, (_, i) => {
    const a = (i / teeth) * Math.PI * 2
    const x1 = cx + Math.cos(a) * (r - 5)
    const y1 = cy + Math.sin(a) * (r - 5)
    const x2 = cx + Math.cos(a) * (r + 5)
    const y2 = cy + Math.sin(a) * (r + 5)
    return { x1, y1, x2, y2 }
  })

  return (
    <g
      className={className}
      style={
        {
          transformOrigin: `${cx}px ${cy}px`,
          '--dur': dur,
        } as CSSProperties
      }
    >
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={stroke} strokeWidth="1.6" />
      <circle cx={cx} cy={cy} r={r * 0.62} fill="none" stroke={stroke} strokeOpacity="0.5" strokeWidth="1" strokeDasharray="4 4" />
      <circle cx={cx} cy={cy} r={6} fill="none" stroke={stroke} strokeWidth="1.4" />
      {pts.map((p, idx) => (
        <line
          key={idx}
          x1={p.x1.toFixed(1)}
          y1={p.y1.toFixed(1)}
          x2={p.x2.toFixed(1)}
          y2={p.y2.toFixed(1)}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ))}
    </g>
  )
}

/**
 * Mekan Düzenle sayfasına özel:
 * Karaköy Saatçi Ustası Pirinç Dişlileri & İnce Ayar Sarkacı.
 */
export function MekanDuzenleGearsScene() {
  return (
    <div
      aria-hidden="true"
      className="duzenle-gears-wrap pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      <ScenePauser />

      {/* Boğaz Gecesi ambient ışık katmanı */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 45% at 18% 6%, rgba(255, 107, 74, 0.11), transparent 65%), radial-gradient(50% 45% at 85% 20%, rgba(20, 168, 159, 0.09), transparent 65%)',
        }}
      />

      {/* Sağ üst: İç içe çalışan saat dişlileri */}
      <svg
        viewBox="0 0 340 340"
        className="absolute -right-12 top-16 h-[290px] w-[290px] opacity-25 sm:right-4"
      >
        <GearSvg cx={190} cy={140} r={74} teeth={20} stroke="#ffd86b" className="duzenle-gear-cw" dur="37s" />
        <GearSvg cx={96} cy={205} r={44} teeth={13} stroke="#14a89f" className="duzenle-gear-ccw" dur="23s" />
        <GearSvg cx={255} cy={235} r={32} teeth={10} stroke="#ff6b4a" className="duzenle-gear-ccw" dur="17s" />
      </svg>

      {/* Sol alt: İnce ayar sarkacı */}
      <svg
        viewBox="0 0 180 320"
        className="absolute left-2 bottom-8 h-[240px] w-[140px] opacity-22"
      >
        <circle cx="90" cy="24" r="4" fill="#ffd86b" />
        <g className="duzenle-pendulum" style={{ transformOrigin: '90px 24px' }}>
          <line x1="90" y1="24" x2="90" y2="230" stroke="#ffd86b" strokeOpacity="0.6" strokeWidth="1.4" />
          <circle cx="90" cy="246" r="18" fill="none" stroke="#ff6b4a" strokeWidth="1.6" />
          <circle cx="90" cy="246" r="8" fill="#ffd86b" fillOpacity="0.35" />
        </g>
      </svg>
    </div>
  )
}
