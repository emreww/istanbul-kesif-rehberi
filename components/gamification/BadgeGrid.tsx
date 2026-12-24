'use client'

import { useEffect, useState } from 'react'
import { CircleCheck } from 'lucide-react'
import BadgeMedal from './BadgeMedal'

export interface BadgeProgress {
  id: string | number
  name: string
  description: string
  criteria: string
  target: number
  earned: boolean
  /** Giriş yapmamış ziyaretçide yok */
  current?: number
}

const SEEN_KEY = 'gorulen-rozetler'

/** Rozet kartları. Son ziyaretten beri kazanılan rozet bir kez kutlanır. */
export default function BadgeGrid({ badges, userId }: { badges: BadgeProgress[]; userId?: string }) {
  const [fresh, setFresh] = useState<string[]>([])

  useEffect(() => {
    if (!userId) return
    const earned = badges.filter((b) => b.earned).map((b) => String(b.id))
    try {
      const key = `${SEEN_KEY}-${userId}`
      const seen: string[] = JSON.parse(localStorage.getItem(key) ?? '[]')
      setFresh(earned.filter((id) => !seen.includes(id)))
      localStorage.setItem(key, JSON.stringify(earned))
    } catch {
      // Depolama kapalıysa kutlama atlanır
    }
  }, [badges, userId])

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
      {badges.map((badge) => {
        const isFresh = fresh.includes(String(badge.id))
        const current = Math.min(badge.current ?? 0, badge.target)
        return (
          <li key={badge.id} className={`card-static flex flex-col items-center p-6 text-center ${badge.earned ? '!border-gold-300/50' : ''}`}>
            <span className={`relative inline-flex ${isFresh ? 'badge-win' : ''}`}>
              <BadgeMedal criteria={badge.criteria} target={badge.target} earned={badge.earned} />
            </span>
            <h2 className="mt-4 font-serif text-xl text-white">{badge.name}</h2>
            <p className="mt-1 text-sm text-slate-300">{badge.description}</p>

            {badge.earned ? (
              <p className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-gold-300">
                <CircleCheck className="h-4 w-4" strokeWidth={2.2} />
                {isFresh ? 'Yeni kazandın' : 'Kazanıldı'}
              </p>
            ) : (
              badge.current !== undefined && (
                <div className="mt-auto w-full pt-5">
                  <div
                    role="progressbar"
                    aria-label={`${badge.name} ilerlemesi`}
                    aria-valuemin={0}
                    aria-valuemax={badge.target}
                    aria-valuenow={current}
                    className="h-2 overflow-hidden rounded-full bg-ink-950"
                  >
                    <div className="h-full origin-left bg-gold-400" style={{ transform: `scaleX(${current / badge.target})` }} />
                  </div>
                  <p className="mt-2 text-sm tabular-nums text-slate-300">
                    {current} / {badge.target}
                  </p>
                </div>
              )
            )}
          </li>
        )
      })}
    </ul>
  )
}
