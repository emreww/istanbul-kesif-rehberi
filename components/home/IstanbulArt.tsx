/**
 * İstanbul sahnesinin ortak parçaları: martı, vapur, balıkçı motoru, kuş sürüsü, kayan yıldız,
 * silüet (Ayasofya, Süleymaniye, Galata Kulesi, Kız Kulesi, Boğaz Köprüsü), bulutlar ve su parıltıları.
 */
import type { CSSProperties } from 'react'

const LIT = '#ffd98a'

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

type Roofline = { d: string; lights: [number, number, number][] }

function roofline(x0: number, x1: number, seed: number, minH: number, maxH: number): Roofline {
  const r = rng(seed)
  const lights: [number, number, number][] = []
  let x = x0
  let d = `M${x0} 200`
  while (x < x1) {
    const w = Math.round(12 + r() * 14)
    const nx = Math.min(x + w, x1)
    const y = 200 - Math.round(minH + r() * (maxH - minH))
    d += r() < 0.45 ? ` V${y} L${((x + nx) / 2).toFixed(1)} ${y - 6} L${nx} ${y}` : ` V${y} H${nx}`
    if (r() < 0.5) {
      lights.push([
        Number(((x + nx) / 2).toFixed(1)),
        Number((y + 5 + r() * 8).toFixed(1)),
        Number((r() * 4).toFixed(2)),
      ])
    }
    x = nx
  }
  return { d: `${d} V200 Z`, lights }
}

const cypress = (x: number, h: number) =>
  `M${x} 200 C${x - 5} ${(200 - h * 0.4).toFixed(1)} ${x - 2} ${(200 - h * 0.85).toFixed(1)} ${x} ${200 - h} C${x + 2} ${(200 - h * 0.85).toFixed(1)} ${x + 5} ${(200 - h * 0.4).toFixed(1)} ${x} 200Z`

const MID_ROOF = roofline(0, 1440, 11, 34, 72)
const NEAR_ROOFS = [
  roofline(0, 398, 3, 12, 36),
  roofline(640, 696, 5, 12, 28),
  roofline(1064, 1128, 7, 14, 32),
  roofline(1172, 1276, 9, 12, 32),
  roofline(1308, 1440, 13, 14, 38),
]

const cableY = (x: number) => {
  if (x <= 1252) return 150 - 74 * ((x - 1196) / 56)
  if (x >= 1392) return 76 + 74 * ((x - 1392) / 48)
  return 76 + 52 * (1 - Math.pow((x - 1322) / 70, 2))
}

const BRIDGE_CABLE = Array.from({ length: 62 }, (_, i) => {
  const x = 1196 + i * 4
  return `${i === 0 ? 'M' : 'L'}${x} ${cableY(x).toFixed(1)}`
}).join(' ')

const BRIDGE_HANGERS = Array.from({ length: 17 }, (_, i) => {
  const x = 1258 + i * 8
  return { x, y1: Number(cableY(x).toFixed(1)) }
})

const TREES = [386, 392, 648, 664, 688, 1072, 1092, 1136, 1266]

/* ---------- KAYAN YILDIZ ---------- */
export function ShootingStar({ top = '12%', left = '28%', delay = 4 }: { top?: string; left?: string; delay?: number }) {
  return (
    <div
      aria-hidden="true"
      className="scene-shooting-star absolute h-[2px] w-[90px] rounded-full"
      style={{
        top,
        left,
        background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,244,210,0.95) 100%)',
        '--delay': `${delay}s`,
      } as CSSProperties}
    />
  )
}

/* ---------- UZAKTAKİ KUŞ SÜRÜSÜ (Silüet martılar) ---------- */
export function DistantFlock({ className }: { className?: string }) {
  const birds = [
    { x: 0, y: 12, s: 1, d: 0 },
    { x: 14, y: 4, s: 0.85, d: 0.3 },
    { x: 26, y: 15, s: 0.9, d: 0.6 },
    { x: 38, y: 7, s: 0.75, d: 0.2 },
    { x: 48, y: 18, s: 0.8, d: 0.8 },
    { x: 18, y: 24, s: 0.7, d: 0.5 },
  ]
  return (
    <svg viewBox="0 0 70 36" width="70" className={className} aria-hidden="true">
      {birds.map((b, i) => (
        <path
          key={i}
          d={`M${b.x} ${b.y} Q${b.x + 4} ${b.y - 4} ${b.x + 7} ${b.y} Q${b.x + 10} ${b.y - 4} ${b.x + 14} ${b.y}`}
          fill="none"
          stroke="#252452"
          strokeWidth={1.4 * b.s}
          strokeLinecap="round"
          className="scene-flock-bird"
          style={{ animationDelay: `${b.d}s` }}
        />
      ))}
    </svg>
  )
}

/* ---------- KÜÇÜK BALIKÇI MOTORU (Uzak planda dalgayla yalpalayan) ---------- */
export function FishingBoat({ width = 64, className }: { width?: number; className?: string }) {
  return (
    <svg viewBox="0 0 80 34" width={width} className={className} aria-hidden="true">
      {/* su izi */}
      <ellipse cx="40" cy="30" rx="32" ry="1.6" fill="#ffffff" opacity="0.22" />
      {/* tekne gövdesi */}
      <path d="M10 23 H68 L62 30 H16 Z" fill="#0d1b3a" />
      <rect x="13" y="25.5" width="51" height="1.2" fill="#d4402a" opacity="0.85" />
      {/* kamara */}
      <rect x="28" y="15" width="18" height="8" rx="1.5" fill="#e8ecf3" />
      <rect x="31" y="17" width="4" height="3" rx="0.5" fill={LIT} />
      <rect x="38" y="17" width="4" height="3" rx="0.5" fill={LIT} />
      {/* direk ve yanıp sönen seyir feneri */}
      <rect x="36" y="6" width="1.2" height="9" fill="#cfd6e4" />
      <circle cx="36.6" cy="5.5" r="2" fill="#ff5a4e" className="scene-nav-light" />
    </svg>
  )
}

/* ---------- MARTI ---------- */
export function Gull({ width = 40, delay = 0, className }: { width?: number; delay?: number; className?: string }) {
  const st: CSSProperties = { animationDelay: `${delay}s` }
  return (
    <svg viewBox="0 -6 64 42" width={width} className={className} aria-hidden="true">
      <g className="gw gw-up" style={st}>
        <path d="M33 14 C34 5 40 0 51 -3 C45 4 41 10 37 16Z" fill="#c9d1e0" />
        <path d="M30 15 C27 4 18 -2 5 -5 C16 3 22 10 27 17Z" fill="#f4f6fa" />
        <path d="M5 -5 C9 -4 12 -3 14 -2 C10 -3 7 -3 5 -5Z" fill="#2a3350" />
      </g>
      <g className="gw gw-mid" style={st}>
        <path d="M34 15 C42 11 52 10 63 12 C52 14 42 17 36 18Z" fill="#c9d1e0" />
        <path d="M30 16 C22 12 12 11 1 13 C12 15 22 18 28 19Z" fill="#f4f6fa" />
        <path d="M1 13 C5 12.5 8 12.5 10 12.8 C7 13.6 4 13.8 1 13Z" fill="#2a3350" />
      </g>
      <g className="gw gw-down" style={st}>
        <path d="M33 17 C35 26 42 30 53 33 C46 27 41 21 37 16Z" fill="#c9d1e0" />
        <path d="M30 17 C27 26 18 32 5 35 C16 29 22 22 27 16Z" fill="#f4f6fa" />
        <path d="M5 35 C9 34 12 33 14 32 C10 33.4 7 34 5 35Z" fill="#2a3350" />
      </g>
      <path d="M24 16.5 L15 14.2 L15 19.8 Z" fill="#e6ebf3" />
      <ellipse cx="32" cy="17" rx="9.5" ry="3.3" fill="#ffffff" />
      <circle cx="41.8" cy="15.6" r="2.6" fill="#ffffff" />
      <polygon points="43.8,15.1 48.6,16.2 43.8,17.1" fill="#f5a623" />
      <circle cx="42.6" cy="15" r="0.55" fill="#1b2238" />
    </svg>
  )
}

/* ---------- VAPUR ---------- */
export function Ferry({ width = 220, className }: { width?: number; className?: string }) {
  const wins = (y: number, x0: number, n: number, step: number) =>
    Array.from({ length: n }, (_, i) => (
      <rect key={`${y}-${i}`} x={Number((x0 + i * step).toFixed(1))} y={y} width="4.6" height="3.4" rx="0.7" />
    ))
  return (
    <svg viewBox="-70 -16 220 64" width={width} className={className} aria-hidden="true">
      <g fill="#ffffff">
        <ellipse cx="-14" cy="40.5" rx="44" ry="2.2" opacity="0.3" />
        <ellipse cx="-52" cy="41.5" rx="22" ry="1.8" opacity="0.16" />
        <ellipse cx="146" cy="40.5" rx="9" ry="2.8" opacity="0.75" />
      </g>
      <path d="M4 31 H142 Q148 31 148 28 L138 41 H18 Q9 41 4 34Z" fill="#0b1733" />
      <rect x="7" y="35.5" width="136" height="1.6" fill="#b53a2a" opacity="0.9" />
      <rect x="22" y="19" width="104" height="12" rx="2" fill="#f4f6fa" />
      <g fill={LIT}>{wins(22.6, 28, 11, 9)}</g>
      <rect x="38" y="10" width="70" height="9.5" rx="2" fill="#e8ecf3" />
      <g fill={LIT}>{wins(12.7, 43, 8, 8.2)}</g>
      <rect x="38" y="9.2" width="70" height="0.8" fill="#cfd6e4" />
      <rect x="84" y="2" width="20" height="8.5" rx="1.5" fill="#f4f6fa" />
      <g fill={LIT}>{wins(4.6, 87, 3, 6)}</g>
      <path d="M56 10 L58 -8 H68 L70 10Z" fill="#101a38" />
      <rect x="57.2" y="-3" width="11.6" height="3.6" fill="#d4402a" />
      <rect x="96" y="-12" width="1.4" height="14" fill="#cfd6e4" />
      <g fill="#cfd3e6">
        <circle className="ferry-smoke" cx="63" cy="-10" r="3" style={{ animationDelay: '0s' }} />
        <circle className="ferry-smoke" cx="63" cy="-10" r="3" style={{ animationDelay: '1.4s' }} />
        <circle className="ferry-smoke" cx="63" cy="-10" r="3" style={{ animationDelay: '2.8s' }} />
      </g>
    </svg>
  )
}

/* ---------- SİLÜET ---------- */
function Minaret({ x, top, balconies = 1 }: { x: number; top: number; balconies?: number }) {
  return (
    <g>
      <rect x={x - 2.2} y={top + 14} width={4.4} height={200 - top - 14} />
      <polygon points={`${x - 2.6},${top + 14} ${x},${top - 10} ${x + 2.6},${top + 14}`} />
      {Array.from({ length: balconies }, (_, i) => {
        const y = top + 30 + i * 22
        return (
          <g key={i}>
            <rect x={x - 5} y={y - 3} width={10} height={3} />
            <rect x={x - 6.2} y={y} width={12.4} height={2.4} />
            <polygon points={`${x - 6},${y + 2.4} ${x + 6},${y + 2.4} ${x + 3},${y + 7} ${x - 3},${y + 7}`} />
          </g>
        )
      })}
    </g>
  )
}

function Defs({ uid, withRippleFilter = false }: { uid: string; withRippleFilter?: boolean }) {
  return (
    <defs>
      <linearGradient id={`near-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1b2c5a" />
        <stop offset="1" stopColor="#060d20" />
      </linearGradient>
      <linearGradient id={`mid-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5a4f96" />
        <stop offset="1" stopColor="#2a2c62" />
      </linearGradient>
      <linearGradient id={`haze-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffaa78" stopOpacity="0" />
        <stop offset="1" stopColor="#ffaa78" stopOpacity="0.5" />
      </linearGradient>
      <radialGradient id={`beacon-${uid}`}>
        <stop offset="0" stopColor="#fff3b8" stopOpacity="0.95" />
        <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
      </radialGradient>
      {withRippleFilter && (
        <filter id={`water-ripple-${uid}`} x="-2%" y="-5%" width="104%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.14" numOctaves="1" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      )}
    </defs>
  )
}

function Layers({ uid, lit }: { uid: string; lit: boolean }) {
  return (
    <>
      <g fill="#7a68ad" opacity="0.4">
        <path d="M0 200 V132 Q70 108 150 128 Q230 104 320 130 Q380 118 440 134 L440 200Z" />
        <path d="M900 200 V130 Q980 104 1060 126 Q1150 100 1240 124 Q1350 108 1440 128 V200Z" />
      </g>

      {/* Boğaz Köprüsü */}
      <g stroke="#7a68ad" strokeOpacity="0.65" strokeWidth="0.9" fill="none">
        <path d={BRIDGE_CABLE} />
        {BRIDGE_HANGERS.map(({ x, y1 }) => (
          <line key={x} x1={x} y1={y1} x2={x} y2="150" strokeWidth="0.5" />
        ))}
      </g>
      <g fill="#6e5fa3" opacity="0.7">
        <rect x="1190" y="148" width="250" height="3" />
        <rect x="1249.5" y="74" width="5" height="78" />
        <rect x="1389.5" y="74" width="5" height="78" />
      </g>

      <path d={MID_ROOF.d} fill={`url(#mid-${uid})`} opacity="0.9" />
      <rect x="0" y="90" width="1440" height="110" fill={`url(#haze-${uid})`} />

      <g fill={`url(#near-${uid})`}>
        {NEAR_ROOFS.map((n, i) => (
          <path key={i} d={n.d} />
        ))}
        {TREES.map((x, i) => (
          <path key={x} d={cypress(x, 26 + (i % 3) * 7)} />
        ))}

        {/* Ayasofya */}
        <polygon points="396,200 406,152 428,148 428,200" />
        <polygon points="638,200 628,152 606,148 606,200" />
        <rect x="428" y="154" width="178" height="46" />
        <path d="M428 156 C428 139 446 133 468 133 L468 156Z" />
        <path d="M566 133 C588 133 606 139 606 156 L566 156Z" />
        <rect x="464" y="128" width="106" height="28" />
        <path d="M464 128 C464 103 488 94 517 94 C546 94 570 103 570 128Z" />
        <rect x="516" y="86" width="2" height="9" />
        <Minaret x={402} top={46} />
        <Minaret x={632} top={46} />

        {/* Süleymaniye */}
        <rect x="798" y="152" width="168" height="48" />
        <path d="M798 154 C798 139 813 132 832 132 L832 154Z" />
        <path d="M932 132 C951 132 966 139 966 154 L932 154Z" />
        <rect x="826" y="129" width="112" height="25" />
        <rect x="828" y="116" width="6" height="14" />
        <polygon points="827,116 831,110 835,116" />
        <rect x="930" y="116" width="6" height="14" />
        <polygon points="929,116 933,110 937,116" />
        <rect x="836" y="114" width="92" height="16" />
        <path d="M836 114 C836 88 856 78 882 78 C908 78 928 88 928 114Z" />
        <rect x="881" y="68" width="2" height="11" />
        <rect x="704" y="184" width="94" height="16" />
        <rect x="966" y="184" width="94" height="16" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={`l${i}`} d={`M${704 + i * 15.6} 184 a7.8 7.8 0 0 1 15.6 0Z`} />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <path key={`r${i}`} d={`M${966 + i * 15.6} 184 a7.8 7.8 0 0 1 15.6 0Z`} />
        ))}
        <Minaret x={716} top={28} balconies={3} />
        <Minaret x={1048} top={28} balconies={3} />
        <Minaret x={804} top={62} balconies={2} />
        <Minaret x={960} top={62} balconies={2} />

        {/* Galata Kulesi */}
        <polygon points="1130,200 1134,86 1166,86 1170,200" />
        <rect x="1126" y="79" width="48" height="8" />
        <rect x="1131" y="62" width="38" height="17" />
        <polygon points="1126,62 1150,20 1174,62" />
        <rect x="1149" y="10" width="2" height="11" />

        {/* Kız Kulesi */}
        <ellipse cx="1290" cy="199" rx="26" ry="5" />
        <polygon points="1281,200 1283,172 1297,172 1299,200" />
        <rect x="1279" y="168" width="22" height="5" />
        <path d="M1281 168 Q1290 152 1299 168Z" />
        <rect x="1289" y="146" width="2" height="8" />
      </g>

      {lit && (
        <>
          <g fill={LIT} opacity="0.85">
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={`h${i}`} x={474 + i * 12} y="130" width="2.4" height="6" rx="1.2" />
            ))}
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={`s${i}`} x={844 + i * 10.5} y="117" width="2.4" height="6" rx="1.2" />
            ))}
            <rect x="1148.5" y="68" width="3" height="7" rx="1.5" />
            <rect x="1148.5" y="104" width="3" height="8" rx="1.5" />
            <rect x="1148.5" y="140" width="3" height="8" rx="1.5" />
          </g>

          <g fill={LIT}>
            {NEAR_ROOFS.flatMap((n) => n.lights).map(([x, y, delay], i) => (
              <circle key={`n${i}`} cx={x} cy={y} r="1.5" className="scene-light" style={{ animationDelay: `${delay}s` }} />
            ))}
          </g>
          <g fill={LIT} opacity="0.55">
            {MID_ROOF.lights
              .filter(([x]) => !((x > 396 && x < 640) || (x > 696 && x < 1064) || (x > 1126 && x < 1174) || (x > 1276 && x < 1306)))
              .map(([x, y, delay], i) => (
                <circle key={`m${i}`} cx={x} cy={y} r="1.1" className="scene-light" style={{ animationDelay: `${delay}s` }} />
              ))}
          </g>

          {/* Boğaz Köprüsü renk değiştiren gece ışıkları */}
          <g className="scene-bridge-glow">
            {Array.from({ length: 18 }, (_, i) => (
              <circle key={`b${i}`} cx={1198 + i * 13.5} cy="147" r="1.1" />
            ))}
          </g>

          {/* Kız Kulesi feneri */}
          <circle cx="1290" cy="148" r="10" fill={`url(#beacon-${uid})`} className="scene-beacon" />
        </>
      )}
    </>
  )
}

export function Skyline({ uid, className, reflect = false }: { uid: string; className?: string; reflect?: boolean }) {
  if (reflect) {
    const rUid = `${uid}-ref`
    return (
      <svg viewBox="0 200 1440 90" preserveAspectRatio="xMidYMin slice" className={className} aria-hidden="true">
        <Defs uid={rUid} withRippleFilter />
        <g
          transform="translate(0 200) scale(1 -0.55) translate(0 -200)"
          opacity="0.58"
          filter={`url(#water-ripple-${rUid})`}
        >
          <Layers uid={rUid} lit={false} />
        </g>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <Defs uid={uid} />
      <Layers uid={uid} lit />
    </svg>
  )
}

export function Clouds() {
  const clouds: [number, number, number, number][] = [
    [22, 420, 150, -40],
    [34, 320, 190, -120],
    [44, 380, 170, -80],
  ]
  return (
    <>
      {clouds.map(([top, w, dur, delay], i) => (
        <div
          key={i}
          className="scene-cloud"
          style={
            {
              top: `${top}%`,
              width: w,
              height: w * 0.18,
              '--dur': `${dur}s`,
              '--delay': `${delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </>
  )
}

export function Glints({ centerLeft = '62%', count = 16, height = 70 }: { centerLeft?: string; count?: number; height?: number }) {
  const r = rng(99)
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const y = Number((4 + r() * (height - 10)).toFixed(1))
        const spread = 30 + (y / height) * 120
        const x = ((r() - 0.5) * 2 * spread).toFixed(0)
        const w = Number((6 + r() * 16).toFixed(1))
        return (
          <span
            key={i}
            className="scene-glint"
            style={
              {
                left: `calc(${centerLeft} + ${x}px)`,
                top: y,
                width: w,
                '--dur': `${(2 + r() * 2.5).toFixed(2)}s`,
                '--delay': `${(r() * 3).toFixed(2)}s`,
              } as CSSProperties
            }
          />
        )
      })}
    </>
  )
}

export const WAVE_PATH = 'M0 20 q90 -20 180 0' + ' t180 0'.repeat(15) + ' V60 H0Z'