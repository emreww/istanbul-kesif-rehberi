'use client'

import { useId, type CSSProperties } from 'react'
import { ScenePauser } from '@/components/home/ScenePauser'

/**
 * Rota Planlayıcı sol panel arka planına özel:
 * İstanbul Boğazı iki yakasını bağlayan Metro-Marmaray & Şehir Hatları topografya ağı.
 * Yalnızca transform, opacity ve stroke-dashoffset kullanır; içerik etkileşimini engellemez.
 */
export function RouteNetworkScene() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  const nodes = [
    { cx: 88, cy: 140, color: '#ff6b4a', dur: '3.7s', delay: '0s' },
    { cx: 185, cy: 260, color: '#ffd86b', dur: '4.3s', delay: '0.8s' },
    { cx: 132, cy: 410, color: '#14a89f', dur: '5.1s', delay: '1.5s' },
    { cx: 295, cy: 335, color: '#14a89f', dur: '3.9s', delay: '0.4s' },
    { cx: 350, cy: 520, color: '#ff6b4a', dur: '4.7s', delay: '1.9s' },
    { cx: 110, cy: 615, color: '#ffd86b', dur: '5.3s', delay: '1.1s' },
    { cx: 248, cy: 690, color: '#14a89f', dur: '4.1s', delay: '2.3s' },
  ]

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none opacity-45"
    >
      <ScenePauser />

      {/* İnce topografya / koordinat gridi */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(rgba(20, 168, 159, 0.28) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <svg
        viewBox="0 0 420 800"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={`rota-bosphorus-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#14a89f" stopOpacity="0" />
            <stop offset="50%" stopColor="#14a89f" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0a2447" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Boğaz su şeridi silik konturu */}
        <path
          d="M275 -20 C245 140 315 260 250 420 C195 555 265 680 220 820"
          fill="none"
          stroke={`url(#rota-bosphorus-${uid})`}
          strokeWidth="38"
          strokeLinecap="round"
        />

        {/* Statik ana hat ray izleri */}
        <g fill="none" strokeOpacity="0.22" strokeWidth="1.6" strokeLinecap="round">
          <path
            d="M-20 90 C70 115 100 185 185 260 C255 320 330 355 440 390"
            stroke="#ff6b4a"
          />
          <path
            d="M40 760 C95 660 115 540 132 410 C150 280 230 220 390 120"
            stroke="#14a89f"
          />
          <path
            d="M-10 470 C85 450 180 510 248 690 C280 755 340 780 430 760"
            stroke="#ffd86b"
          />
        </g>

        {/* Hatlar boyunca akan sinyal darbeleri */}
        <path
          d="M-20 90 C70 115 100 185 185 260 C255 320 330 355 440 390"
          fill="none"
          stroke="#ff6b4a"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="24 140"
          className="rota-pulse"
          style={{ '--dur': '6.7s', '--delay': '0s' } as CSSProperties}
        />
        <path
          d="M40 760 C95 660 115 540 132 410 C150 280 230 220 390 120"
          fill="none"
          stroke="#14a89f"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="20 155"
          className="rota-pulse"
          style={{ '--dur': '8.3s', '--delay': '-2.1s' } as CSSProperties}
        />
        <path
          d="M-10 470 C85 450 180 510 248 690 C280 755 340 780 430 760"
          fill="none"
          stroke="#ffd86b"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="18 170"
          className="rota-pulse-reverse"
          style={{ '--dur': '9.7s', '--delay': '-4.3s' } as CSSProperties}
        />

        {/* Durak / İskele Düğüm Parlamaları */}
        {nodes.map((node, idx) => (
          <g key={idx}>
            <circle
              cx={node.cx}
              cy={node.cy}
              r="11"
              fill={node.color}
              fillOpacity="0.16"
              className="rota-node-ring"
              style={
                {
                  transformOrigin: `${node.cx}px ${node.cy}px`,
                  '--dur': node.dur,
                  '--delay': node.delay,
                } as CSSProperties
              }
            />
            <circle
              cx={node.cx}
              cy={node.cy}
              r="3.2"
              fill={node.color}
              fillOpacity="0.78"
            />
          </g>
        ))}
      </svg>
    </div>
  )
}
