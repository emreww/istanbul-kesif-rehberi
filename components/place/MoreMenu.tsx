'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { Ellipsis } from 'lucide-react'

/** Seyrek kullanılan eylemler (raporla, sahiplik) için ikincil menü. */
export default function MoreMenu({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const close = (event: PointerEvent | KeyboardEvent) => {
      const menu = ref.current
      if (!menu?.open) return
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Escape') return
        menu.open = false
        menu.querySelector('summary')?.focus()
      } else if (!menu.contains(event.target as Node)) {
        menu.open = false
      }
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])

  return (
    <details ref={ref} className="relative max-sm:!basis-full">
      <summary className="action-chip w-full cursor-pointer list-none [&::-webkit-details-marker]:hidden" aria-label="Diğer seçenekler">
        <Ellipsis className="h-4 w-4" strokeWidth={2} />
        <span className="sm:hidden">Diğer seçenekler</span>
      </summary>
      <div className="absolute right-0 z-30 mt-2 w-full sm:w-72 space-y-1 rounded-card border border-white/15 bg-ink-900 p-2">
        {children}
      </div>
    </details>
  )
}
