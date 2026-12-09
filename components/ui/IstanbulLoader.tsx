/**
 * İstanbul yükleme ekranı — Boğaz'da karşıdan karşıya geçen vapur + martılar + Kız Kulesi silüeti.
 * app/loading.tsx ve app/kesfet/loading.tsx içinde kullanılır.
 */
import type { CSSProperties } from 'react'
import { Ferry, Gull, WAVE_PATH } from '@/components/home/IstanbulArt'

export default function IstanbulLoader({ label = 'İstanbul yükleniyor' }: { label?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[#0a2447]/95 backdrop-blur-sm">
      <div
        aria-hidden="true"
        className="scene-box relative h-[132px] w-[min(88vw,440px)] overflow-hidden rounded-2xl border border-white/15 shadow-2xl shadow-black/40"
        style={{
          background:
            'linear-gradient(to bottom, #2c458f 0%, #8a5aa0 40%, #de6f8a 64%, #ffa56b 82%, #ffd08a 100%)',
        }}
      >
        {/* güneş */}
        <div
          className="scene-sun absolute left-[64%] bottom-[34px] h-[110px] w-[110px] rounded-full"
          style={{
            background: 'radial-gradient(circle, #fff6cf 0%, #ffdc8a 30%, rgba(255,170,100,0.5) 55%, transparent 74%)',
          }}
        />

        {/* ufukta minimal Kız Kulesi silüeti */}
        <svg
          viewBox="0 0 60 60"
          className="absolute right-[14%] bottom-[46px] h-[36px] w-[36px]"
          fill="#2d2b5e"
          opacity="0.45"
        >
          <ellipse cx="30" cy="58" rx="22" ry="4" />
          <polygon points="22,58 24,34 36,34 38,58" />
          <rect x="20" y="30" width="20" height="4" />
          <path d="M22 30 Q30 16 38 30Z" />
          <rect x="29" y="10" width="2" height="7" />
        </svg>

        {/* martılar */}
        {(
          [
            [12, 30, 16, -4],
            [34, 22, 22, -13],
          ] as [number, number, number, number][]
        ).map(([top, width, dur, delay], i) => (
          <div
            key={i}
            className="scene-gull"
            style={{ top, '--dur': `${dur}s`, '--delay': `${delay}s` } as CSSProperties}
          >
            <div className="bob" style={{ animationDelay: `${i * 0.5}s` }}>
              <Gull width={width} delay={i * 0.3} />
            </div>
          </div>
        ))}

        {/* arka su katmanı */}
        <div
          className="absolute inset-x-0 bottom-0 h-[48px]"
          style={{ background: 'linear-gradient(to bottom, #b66a8c 0%, #4d5a98 24%, #1f4c80 60%, #0a2447 100%)' }}
        >
          <div className="scene-ripple absolute inset-0" />
        </div>

        {/* vapur (arka suyun önünde, ön dalganın arkasında) */}
        <div className="scene-ferry-box" style={{ bottom: 22 }}>
          <div>
            <Ferry width={150} />
          </div>
        </div>

        {/* ön dalga (vapurun gövdesini sarar) */}
        <svg
          viewBox="0 0 2880 60"
          preserveAspectRatio="none"
          className="scene-wave bottom-0 h-[24px]"
          style={{ '--dur': '9s' } as CSSProperties}
        >
          <path d={WAVE_PATH} fill="#0a2447" opacity="0.94" />
        </svg>
      </div>

      <p role="status" aria-live="polite" className="flex items-baseline gap-0.5 font-serif text-lg text-white/90">
        <span>{label}</span>
        <span aria-hidden="true" className="inline-flex">
          {[0, 0.25, 0.5].map((d) => (
            <span key={d} className="scene-star" style={{ '--dur': '1.2s', '--delay': `${d}s` } as CSSProperties}>
              .
            </span>
          ))}
        </span>
      </p>
    </div>
  )
}