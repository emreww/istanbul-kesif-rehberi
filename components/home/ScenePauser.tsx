'use client'

import { useEffect, useRef } from 'react'

/**
 * Üst elemanını izler: ekranda değilse ya da sekme arka plandaysa
 * `data-paused="true"` ekler. globals.css bu durumda tüm animasyonları durdurur
 * (pil ve FPS tasarrufu, özellikle mobilde).
 */
export function ScenePauser() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const host = ref.current?.parentElement
    if (!host) return

    let inView = true
    const apply = () => host.setAttribute('data-paused', String(!inView || document.hidden))

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      apply()
    })
    io.observe(host)
    document.addEventListener('visibilitychange', apply)

    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', apply)
    }
  }, [])

  return <span ref={ref} hidden />
}
