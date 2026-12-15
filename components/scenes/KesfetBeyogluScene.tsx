'use client'

import { useId, type CSSProperties } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { ScenePauser } from '@/components/home/ScenePauser'

/**
 * Keşfet sayfasına özel Beyoğlu & İstiklal çok katmanlı paralaks arka plan sahnesi.
 * Scroll ile farklı hızlarda kayan pasaj kemerleri, sıcak vitrin ışıkları ve sokak fenerleri.
 */
export function KesfetBeyogluBackdrop() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const shouldReduceMotion = useReducedMotion()
  const { scrollY } = useScroll()

  const farY = useTransform(scrollY, [0, 1200], [0, -55])
  const midY = useTransform(scrollY, [0, 1200], [0, -110])
  const nearY = useTransform(scrollY, [0, 1200], [0, -165])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      <ScenePauser />

      {/* Boğaz Gecesi temel ambient ışık katmanı */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 45% at 18% 8%, rgba(255, 107, 74, 0.13), transparent 65%), radial-gradient(50% 45% at 85% 18%, rgba(20, 168, 159, 0.11), transparent 65%)',
        }}
      />

      {/* Katman 1 (Uzak): Beyoğlu çatı silüetleri ve Galata yönü kubbeleri */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: farY }}
        className="kesfet-parallax-layer absolute inset-x-0 top-[6%] h-[340px] opacity-25"
      >
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="xMidYMax slice"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`kesfet-far-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#134173" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#0a2447" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 320 V170 H110 V142 L150 118 L190 142 V170 H310 V135 Q350 105 390 135 V170 H540 V150 H660 V126 L700 104 L740 126 V150 H910 V138 Q955 108 1000 138 V170 H1150 V144 H1290 V120 L1340 96 L1390 120 V144 H1440 V320 Z"
            fill={`url(#kesfet-far-${uid})`}
          />
        </svg>
      </motion.div>

      {/* Katman 2 (Orta): Neoklasik Pasaj Kemerleri & Vitrin Işıkları */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: midY }}
        className="kesfet-parallax-layer absolute inset-x-0 top-[24%] h-[300px] opacity-22"
      >
        <svg
          viewBox="0 0 1440 280"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          {/* Sol pasaj kemerleri */}
          {[70, 170, 270].map((x, idx) => (
            <g key={`l-${x}`}>
              <path
                d={`M${x} 280 V125 A36 36 0 0 1 ${x + 72} 125 V280`}
                fill="none"
                stroke="#14a89f"
                strokeOpacity="0.35"
                strokeWidth="1.4"
              />
              <rect
                x={x + 18}
                y="138"
                width="36"
                height="52"
                rx="18"
                fill="#ffd86b"
                fillOpacity="0.12"
                className="kesfet-vitrine-glow"
                style={{ '--dur': `${5.3 + idx * 1.7}s`, '--delay': `${idx * 0.9}s` } as CSSProperties}
              />
            </g>
          ))}

          {/* Sağ pasaj kemerleri */}
          {[1090, 1190, 1290].map((x, idx) => (
            <g key={`r-${x}`}>
              <path
                d={`M${x} 280 V115 A36 36 0 0 1 ${x + 72} 115 V280`}
                fill="none"
                stroke="#ff6b4a"
                strokeOpacity="0.35"
                strokeWidth="1.4"
              />
              <rect
                x={x + 18}
                y="128"
                width="36"
                height="52"
                rx="18"
                fill="#ff6b4a"
                fillOpacity="0.12"
                className="kesfet-vitrine-glow"
                style={{ '--dur': `${6.1 + idx * 1.9}s`, '--delay': `${idx * 1.3}s` } as CSSProperties}
              />
            </g>
          ))}
        </svg>
      </motion.div>

      {/* Katman 3 (Yakın): Sokak feneri haleleri ve süzülen Beyoğlu ışıkları */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: nearY }}
        className="kesfet-parallax-layer absolute inset-0"
      >
        {[
          { left: '6%', top: '28%', color: 'rgba(255, 216, 107, 0.16)', dur: '7.1s', delay: '0s' },
          { left: '90%', top: '22%', color: 'rgba(255, 107, 74, 0.16)', dur: '8.9s', delay: '1.4s' },
          { left: '12%', top: '68%', color: 'rgba(20, 168, 159, 0.15)', dur: '10.3s', delay: '2.1s' },
          { left: '88%', top: '72%', color: 'rgba(255, 216, 107, 0.14)', dur: '6.7s', delay: '0.8s' },
        ].map((lamp, idx) => (
          <div
            key={idx}
            className="kesfet-lamp-halo absolute h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
            style={
              {
                left: lamp.left,
                top: lamp.top,
                background: `radial-gradient(circle, ${lamp.color} 0%, transparent 72%)`,
                '--dur': lamp.dur,
                '--delay': lamp.delay,
              } as CSSProperties
            }
          />
        ))}
      </motion.div>
    </div>
  )
}

/**
 * Keşfet sayfası boş durumuna özel sallanan Beyoğlu sokak tabelası & fener ikonu
 */
export function KesfetBeyogluEmptySign() {
  return (
    <svg
      viewBox="0 0 120 112"
      width="88"
      aria-hidden="true"
      className="mx-auto select-none overflow-visible"
    >
      {/* Ferforje duvar askısı */}
      <path
        d="M16 18 H92 M24 18 Q24 38 42 38"
        fill="none"
        stroke="var(--color-secondary-300)"
        strokeOpacity="0.65"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="92" cy="18" r="2.6" fill="var(--color-gold-300)" />

      {/* Hafifçe sallanan Beyoğlu cadde tabelası */}
      <g className="kesfet-sign-swing" style={{ transformOrigin: '64px 18px' }}>
        <line x1="46" y1="18" x2="46" y2="34" stroke="var(--color-gray-400)" strokeWidth="1.4" />
        <line x1="82" y1="18" x2="82" y2="34" stroke="var(--color-gray-400)" strokeWidth="1.4" />

        <rect
          x="32"
          y="34"
          width="64"
          height="36"
          rx="6"
          fill="var(--color-ink-900)"
          stroke="var(--color-primary-400)"
          strokeWidth="1.8"
        />
        <rect
          x="36"
          y="38"
          width="56"
          height="28"
          rx="3.5"
          fill="none"
          stroke="var(--color-gold-300)"
          strokeOpacity="0.55"
          strokeWidth="1"
        />
        <text
          x="64"
          y="50"
          textAnchor="middle"
          fill="var(--color-gold-300)"
          fontSize="6.5"
          fontWeight="700"
          letterSpacing="0.8"
        >
          BEYOĞLU
        </text>
        <text
          x="64"
          y="60"
          textAnchor="middle"
          fill="var(--color-gray-300)"
          fontSize="5.2"
          fontWeight="600"
          letterSpacing="0.5"
        >
          DURAK ARANIYOR
        </text>
      </g>

      {/* Altında yanan küçük sokak feneri parıltısı */}
      <circle
        cx="64"
        cy="86"
        r="12"
        fill="var(--color-primary-400)"
        opacity="0.16"
        className="kesfet-lamp-halo"
      />
      <circle cx="64" cy="86" r="3" fill="var(--color-gold-300)" opacity="0.85" />
    </svg>
  )
}
