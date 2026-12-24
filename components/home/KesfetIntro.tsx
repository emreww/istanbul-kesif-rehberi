'use client'

import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { motion } from 'framer-motion'
import KesifGlobe from '@/components/home/KesifGlobe'

type Phase = 'play' | 'fade' | 'gone'

const SEEN_KEY = 'kesfet-intro'

// Gizli modda ya da depolama kapalıyken erişim hata fırlatabilir
function introSeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markIntroSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {}
}

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * /kesfet açılırken oynayan sinematik dünya animasyonu.
 * Kamera uzaydan İstanbul'a iner, ardından sayfa yumuşakça ortaya çıkar.
 *
 * skip=true (filtre / sayfalama gibi query parametreli açılışlar) animasyonu atlar,
 * böylece her filtre uygulandığında tekrar oynamaz.
 */
export default function KesfetIntro({ skip = false }: { skip?: boolean }) {
  const [phase, setPhase] = useState<Phase>(skip ? 'gone' : 'play')

  const finish = useCallback(() => {
    setPhase((p) => (p === 'play' ? 'fade' : p))
  }, [])

  // Oturumda bir kez oynar; hareket azaltma tercihi varsa hiç. Boyamadan önce karar verilir.
  useIsomorphicLayoutEffect(() => {
    if (skip) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || introSeen()) setPhase('gone')
  }, [skip])

  // Yalnızca gerçekten oynayıp bitince (ya da atlanınca) görüldü sayılır
  useEffect(() => {
    if (phase === 'fade') markIntroSeen()
  }, [phase])

  // Oynarken sayfa kaymasın; yedek olarak 12 sn sonra her halükarda kapat
  useEffect(() => {
    if (phase === 'gone') return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const safety = window.setTimeout(finish, 12000)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.clearTimeout(safety)
      window.removeEventListener('keydown', onKey)
    }
  }, [phase, finish])

  // Solma bitince DOM'dan kaldır
  useEffect(() => {
    if (phase !== 'fade') return
    const id = window.setTimeout(() => setPhase('gone'), 800)
    return () => window.clearTimeout(id)
  }, [phase])

  if (phase === 'gone') return null

  return (
    <div
      role="dialog"
      aria-label="İstanbul'a yaklaşan dünya animasyonu"
      className={`fixed inset-0 z-[100] bg-[radial-gradient(ellipse_at_center,#12356b_0%,#0a2447_55%,#050f24_100%)] transition-opacity duration-700 ease-out ${
        phase === 'fade' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <KesifGlobe intro onDone={finish} style={{ minHeight: 0 }} />

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 3.8, duration: 0.8, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-x-0 bottom-[12%] text-center font-serif text-2xl sm:text-3xl text-white/95 drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]"
      >
        İstanbul&apos;u keşfet
      </motion.p>

      <button
        type="button"
        onClick={finish}
        className="absolute top-5 right-5 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/85 backdrop-blur-sm hover:bg-white/20 hover:text-white transition-colors"
      >
        Atla
      </button>
    </div>
  )
}
