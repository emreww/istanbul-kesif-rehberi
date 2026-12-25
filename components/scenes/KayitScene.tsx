/** Kayıt sayfasının Boğaz gecesi sahnesi. İç sayfalar düz zemine geçtiği için şu an kullanılmıyor. */
import { useId, type CSSProperties } from 'react'
import { ScenePauser } from '@/components/home/ScenePauser'
import { Ferry, Gull, WAVE_PATH } from '@/components/home/IstanbulArt'

/* Sol panel için özel Kız Kulesi + Boğaz Köprüsü Gün Batımı Sahnesi */
export function KayitIstanbulShowcase() {
  const uid = useId().replace(/:/g, '')

  // Boğaz Köprüsü kablo eğrisi
  const cableY = (x: number) => {
    if (x <= 510) return 155 - 78 * ((x - 430) / 80)
    if (x >= 710) return 77 + 78 * ((x - 710) / 90)
    return 77 + 56 * (1 - Math.pow((x - 610) / 100, 2))
  }
  const cable = Array.from({ length: 75 }, (_, i) => {
    const x = 430 + i * 5
    return `${i === 0 ? 'M' : 'L'}${x} ${cableY(x).toFixed(1)}`
  }).join(' ')

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      <ScenePauser />
      {/* Gökyüzü: İznik turkuazı ve gün batımı mercanı geçişi */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(85% 65% at 32% 62%, rgba(255, 107, 74, 0.36), rgba(20, 168, 159, 0.2) 52%, transparent 80%), linear-gradient(to bottom, #0a1020 0%, #142647 46%, #2f2857 76%, #0a1020 100%)',
        }}
      />

      {/* Yıldızlar */}
      {[
        [12, 10, 2, 3.4, 0.2],
        [28, 15, 1.5, 4.0, 1.1],
        [45, 8, 2.5, 3.1, 0.6],
        [64, 13, 1.5, 3.7, 1.9],
        [82, 9, 2, 3.3, 0.4],
        [91, 20, 1.5, 4.2, 1.4],
        [20, 24, 1.5, 3.6, 2.0],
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


      {/* Kız Kulesi arkasında batan güneş */}
      <div
        className="scene-sun absolute left-[28%] bottom-[125px] h-[250px] w-[250px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,244,204,0.88) 0%, rgba(255,154,133,0.45) 36%, rgba(255,107,74,0.14) 62%, transparent 76%)',
        }}
      />

      {/* Boğaz Köprüsü + Üsküdar Sahili + Kız Kulesi */}
      <div className="absolute inset-x-0 bottom-[82px] h-[250px]">
        <svg viewBox="0 0 800 250" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
          {/* Uzak Anadolu yakası tepeleri */}
          <path d="M0 250 V182 Q160 148 340 178 Q520 145 690 175 L800 185 V250 Z" fill="#17233b" opacity="0.72" />

          {/* Boğaz Köprüsü */}
          <g stroke="var(--color-secondary-300)" strokeOpacity="0.45" strokeWidth="1" fill="none">
            <path d={cable} />
            {Array.from({ length: 22 }, (_, i) => {
              const x = 515 + i * 9
              return <line key={x} x1={x} y1={cableY(x)} x2={x} y2="155" strokeWidth="0.55" />
            })}
          </g>
          <g fill="#101a2e">
            <rect x="425" y="153" width="375" height="3.5" />
            <rect x="507" y="75" width="6" height="82" />
            <rect x="707" y="75" width="6" height="82" />
          </g>
          {/* Köprü renk geçişli ışıkları */}
          <g className="scene-bridge-glow">
            {Array.from({ length: 22 }, (_, i) => (
              <circle key={i} cx={440 + i * 16} cy="152" r="1.2" />
            ))}
          </g>

          {/* Ön plan kıyı silüeti */}
          <g fill="#0a1020">
            <path d="M0 250 V206 H55 V194 L78 186 L102 194 V206 H165 V218 H340 V208 H420 V196 L445 188 L470 196 V208 H560 V220 H660 V202 H735 V214 H800 V250 Z" />

            {/* Kız Kulesi (sol odak noktası) */}
            <ellipse cx="235" cy="248" rx="44" ry="8" />
            <polygon points="218,248 222,196 248,196 252,248" />
            <rect x="215" y="189" width="40" height="7" rx="1.5" />
            <path d="M218 189 Q235 162 252 189 Z" />
            <rect x="233.5" y="150" width="3" height="14" />
          </g>

          {/* Kule ve sahil ışıkları */}
          <g fill="var(--color-gold-300)">
            <rect x="232" y="206" width="6" height="11" rx="3" opacity="0.9" />
            <circle cx="78" cy="202" r="1.8" className="scene-light" />
            <circle cx="445" cy="203" r="1.8" className="scene-light" style={{ animationDelay: '1.2s' }} />
            <circle cx="695" cy="212" r="1.8" className="scene-light" style={{ animationDelay: '2.1s' }} />
          </g>

          {/* Kız Kulesi fener parıltısı */}
          <circle cx="235" cy="152" r="12" fill={`url(#kayit-beacon-${uid})`} className="scene-beacon" />
          <defs>
            <radialGradient id={`kayit-beacon-${uid}`}>
              <stop offset="0%" stopColor="var(--color-gold-300)" stopOpacity="0.95" />
              <stop offset="100%" stopColor="var(--color-primary-400)" stopOpacity="0" />
            </radialGradient>
          </defs>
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

        {/* Güneşin sudaki yansıması */}
        <div
          className="scene-glimmer absolute left-[28%] top-0 h-full w-[130px] -translate-x-1/2"
          style={{
            background:
              'radial-gradient(ellipse 50% 95% at 50% 0%, rgba(255,197,61,0.55) 0%, rgba(255,107,74,0.2) 55%, transparent 82%)',
          }}
        />

        {/* Boğaz vapuru */}
        <div className="scene-ferry" style={{ top: -18, animationDelay: '-34s' }}>
          <div className="relative">
            <Ferry width={175} />
            <div className="absolute" style={{ left: 58, top: -38 }}>
              <div className="bob-slow">
                <Gull width={22} delay={0.2} />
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

      <div className="absolute inset-0 bg-gradient-to-t from-[#0a1020] via-[#0a1020]/30 to-[#0a1020]/55" />
    </div>
  )
}
