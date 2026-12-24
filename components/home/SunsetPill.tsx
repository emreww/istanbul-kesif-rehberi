'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Sunset, ArrowRight } from 'lucide-react'
import { sunsetLabel } from '@/lib/sunset'
import { KIZ_KULESI_ID } from '@/lib/landmarks'

/** initialNow sunucudan gelir; ilk çizim sunucuyla aynı olsun diye. */
export default function SunsetPill({ initialNow }: { initialNow: number }) {
  const [now, setNow] = useState(initialNow)

  useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    const timer = setInterval(tick, 30_000)
    return () => clearInterval(timer)
  }, [])

  return (
    <Link
      href={`/mekan/${KIZ_KULESI_ID}`}
      className="group inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-2xl sm:rounded-full bg-white/15 border border-white/30 backdrop-blur-sm px-4 py-2 text-xs font-medium tracking-wide text-white mb-5 hover:bg-white/25 transition-colors"
    >
      <Sunset className="w-4 h-4 text-gold-300" strokeWidth={2} />
      <span className="tabular-nums">{sunsetLabel(now)}</span>
      <span className="inline-flex items-center gap-1 text-gold-300">
        Kız Kulesi’nden izle
        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" strokeWidth={2} />
      </span>
    </Link>
  )
}
