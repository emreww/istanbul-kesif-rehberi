'use client'

import dynamic from 'next/dynamic'
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

// three.js yalnızca burada ve yalnızca açılış oynayacaksa indirilir
const KesifGlobe = dynamic(() => import('@/components/home/KesifGlobe'), { ssr: false })

type Phase = 'idle' | 'play' | 'fade' | 'gone'

const SEEN_KEY = 'kesfet-intro'
/** Açılışın toplam üst sınırı 4 sn: oynatma + solma */
const LIMIT_MS = 3650
const FADE_MS = 300
/** Dünya bu sürede çizilemezse (yavaş ağ ya da cihaz) açılış bırakılır */
const READY_MS = 2000

function storage(action: 'get' | 'set'): boolean {
  // Gizli modda ya da depolama kapalıyken erişim hata fırlatabilir
  try {
    if (action === 'set') sessionStorage.setItem(SEEN_KEY, '1')
    return sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

/** Ekran kartı olmadan (yazılımla) çizen cihazlarda da false: açılış orada takılır ve süreyi aşar */
function hasWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}

/** three.js parçası inemez ya da sahne hata verirse sayfa etkilenmesin */
class SilentBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * /kesfet'in dünya açılışı: oturumda bir kez, en fazla 4 sn. Layout'ta durur ki liste arkada yüklenirken oynasın.
 * WebGL yoksa, hareket azaltma açıksa ya da filtreli bir adres açıldıysa hiç görünmez.
 */
export default function KesfetIntro() {
  const [phase, setPhase] = useState<Phase>('idle')
  const skipRef = useRef<HTMLButtonElement>(null)
  const readyRef = useRef(false)
  const startRef = useRef(0)

  const finish = useCallback(() => setPhase((p) => (p === 'play' ? 'fade' : p)), [])
  const markReady = useCallback(() => {
    readyRef.current = true
    // Sahne kurulumu ana iş parçacığını tuttuysa zamanlayıcılar gecikir; süre burada da denetlenir
    const elapsed = performance.now() - startRef.current
    if (elapsed > READY_MS) finish()
    return (LIMIT_MS - elapsed) / 1000
  }, [finish])

  useEffect(() => {
    const blocked =
      window.location.search !== '' || storage('get') || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !hasWebGL()
    setPhase(blocked ? 'gone' : 'play')
  }, [])

  useEffect(() => {
    if (phase !== 'play') return
    storage('set')
    startRef.current = performance.now()
    const previousFocus = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    skipRef.current?.focus({ preventScroll: true })

    const ready = window.setTimeout(() => !readyRef.current && finish(), READY_MS)
    const limit = window.setTimeout(finish, LIMIT_MS)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish()
      // Açılış sürerken odak arkadaki listeye kaçmasın
      if (e.key === 'Tab') e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      window.clearTimeout(ready)
      window.clearTimeout(limit)
      window.removeEventListener('keydown', onKey)
      previousFocus?.focus?.({ preventScroll: true })
    }
  }, [phase, finish])

  useEffect(() => {
    if (phase !== 'fade') return
    const id = window.setTimeout(() => setPhase('gone'), FADE_MS)
    return () => window.clearTimeout(id)
  }, [phase])

  if (phase === 'idle' || phase === 'gone') return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="İstanbul'a yaklaşan dünya animasyonu"
      className={`fixed inset-0 z-[100] bg-[radial-gradient(ellipse_at_center,#12356b_0%,#0a2447_55%,#050f24_100%)] transition-opacity duration-300 ${
        phase === 'fade' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <SilentBoundary onError={finish}>
        <KesifGlobe intro onReady={markReady} onDone={finish} style={{ minHeight: 0 }} />
      </SilentBoundary>

      <p className="pointer-events-none absolute left-5 top-[max(1.6rem,env(safe-area-inset-top))] font-serif text-2xl sm:text-3xl text-white">
        İstanbul&apos;u keşfet
      </p>

      <button
        ref={skipRef}
        type="button"
        onClick={finish}
        className="absolute right-5 top-[max(1.25rem,env(safe-area-inset-top))] min-h-[48px] rounded-control bg-white px-6 text-base font-semibold text-ink-950 shadow-lg transition-colors hover:bg-slate-200"
      >
        Atla
      </button>
    </div>
  )
}
