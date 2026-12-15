'use client'

import { type CSSProperties } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ScenePauser } from '@/components/home/ScenePauser'

/**
 * Mekan Ekle sayfasına özel:
 * Mimar Sinan / Eski İstanbul Ozalit (Blueprint) Çizim Masası Sahnesi.
 * Kubbe, kemer ve altın oran pergel vektörleri kalemle çiziliyormuş gibi canlanır.
 */
export function MekanEkleBlueprintScene() {
  const shouldReduce = useReducedMotion()

  const drawTransition = (delay: number, duration = 2.4) =>
    shouldReduce
      ? { duration: 0 }
      : {
          pathLength: { duration, delay, ease: [0.22, 1, 0.36, 1] as const },
          opacity: { duration: 0.4, delay },
        }

  return (
    <div
      aria-hidden="true"
      className="ekle-blueprint-wrap pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      <ScenePauser />

      {/* Boğaz Gecesi ambient + ince mimari ozalit ızgarası */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 45% at 18% 6%, rgba(255, 107, 74, 0.12), transparent 65%), radial-gradient(50% 45% at 85% 20%, rgba(20, 168, 159, 0.1), transparent 65%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(20, 168, 159, 0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(20, 168, 159, 0.45) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Sol kenar: Kubbe & Kemer Eskizi */}
      <svg
        viewBox="0 0 360 520"
        className="absolute -left-10 top-[14%] h-[420px] w-[280px] opacity-30 sm:left-0"
        fill="none"
      >
        <motion.path
          d="M40 420 V240 C40 165 110 115 170 115 C230 115 300 165 300 240 V420"
          stroke="#14a89f"
          strokeWidth="1.4"
          initial={shouldReduce ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={drawTransition(0.1, 2.2)}
        />
        <motion.path
          d="M90 420 V265 A80 80 0 0 1 250 265 V420"
          stroke="#ffd86b"
          strokeWidth="1.1"
          strokeDasharray="5 5"
          initial={shouldReduce ? { pathLength: 1, opacity: 0.7 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.7 }}
          transition={drawTransition(0.6, 2.0)}
        />
        <motion.line
          x1="170"
          y1="65"
          x2="170"
          y2="450"
          stroke="#ff6b4a"
          strokeWidth="0.9"
          strokeDasharray="3 6"
          initial={shouldReduce ? { pathLength: 1, opacity: 0.65 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.65 }}
          transition={drawTransition(1.0, 1.6)}
        />
        {[
          { cx: 170, cy: 115, dur: '3.7s', delay: '0s' },
          { cx: 90, cy: 265, dur: '4.7s', delay: '0.9s' },
          { cx: 250, cy: 265, dur: '5.3s', delay: '1.7s' },
        ].map((pt, i) => (
          <circle
            key={i}
            cx={pt.cx}
            cy={pt.cy}
            r="4"
            fill="#ffd86b"
            className="ekle-measure-dot"
            style={{ '--dur': pt.dur, '--delay': pt.delay } as CSSProperties}
          />
        ))}
      </svg>

      {/* Sağ kenar: Pergel yayı & Altın Oran spirali */}
      <svg
        viewBox="0 0 360 440"
        className="absolute -right-12 bottom-[8%] h-[360px] w-[300px] opacity-25 sm:right-2"
        fill="none"
      >
        <motion.circle
          cx="180"
          cy="220"
          r="130"
          stroke="#ff6b4a"
          strokeWidth="1.2"
          strokeDasharray="6 8"
          initial={shouldReduce ? { pathLength: 1, opacity: 0.7 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.7 }}
          transition={drawTransition(0.3, 2.5)}
        />
        <motion.path
          d="M180 90 L292 285 H68 Z"
          stroke="#14a89f"
          strokeWidth="1.2"
          initial={shouldReduce ? { pathLength: 1, opacity: 0.8 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.8 }}
          transition={drawTransition(0.9, 2.1)}
        />
        <circle
          cx="180"
          cy="220"
          r="5"
          fill="#ff6b4a"
          className="ekle-measure-dot"
          style={{ '--dur': '4.1s', '--delay': '0.4s' } as CSSProperties}
        />
      </svg>
    </div>
  )
}
