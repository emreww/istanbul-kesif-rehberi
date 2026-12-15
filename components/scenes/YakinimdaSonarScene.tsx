'use client'

import { useEffect, useRef } from 'react'
import { ScenePauser } from '@/components/home/ScenePauser'

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

interface SonarBlip {
  nx: number
  ny: number
  phase: number
  speed: number
  color: string
  radius: number
}

const BLIP_COLORS = ['#14a89f', '#ff6b4a', '#ffd86b']

function createBlips(count: number): SonarBlip[] {
  const rand = rng(20261214)
  return Array.from({ length: count }, (_, i) => ({
    nx: 0.1 + rand() * 0.8,
    ny: 0.1 + rand() * 0.8,
    phase: rand() * Math.PI * 2,
    speed: 0.7 + rand() * 1.1,
    color: BLIP_COLORS[i % BLIP_COLORS.length],
    radius: 1.6 + rand() * 2.2,
  }))
}

const STATIC_BLIPS = createBlips(26)

/**
 * Yakınımda sayfasına özel Canvas 2D İstanbul Deniz Radar / Sonar Tarayıcısı.
 * - Ekranda değilken veya sekme gizliyken ScenePauser üzerinden durur.
 * - Mobilde DPR ≤ 0.6x, ~30fps ile pil dostu çalışır.
 * - prefers-reduced-motion açıksa animasyon döngüsünü hiç başlatmaz.
 */
export function YakinimdaSonarScene({ radiusKm = 5 }: { radiusKm?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const radiusRef = useRef(radiusKm)

  useEffect(() => {
    radiusRef.current = radiusKm
  }, [radiusKm])

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let cancelled = false
    let cssW = 0
    let cssH = 0
    let dpr = 1
    let raf = 0
    let resizeTimer = 0
    let lastDraw = 0
    const startTime = performance.now()

    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      cssW = w
      cssH = h
      const rawDpr = window.devicePixelRatio || 1
      const maxScale = w < 768 ? 0.6 : 1
      dpr = Math.min(rawDpr, maxScale)
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
    }

    const drawFrame = (elapsedSec: number) => {
      if (!cssW || !cssH) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cssW, cssH)

      const isMobile = cssW < 768
      const cx = isMobile ? cssW * 0.5 : cssW * 0.74
      const cy = isMobile ? cssH * 0.24 : cssH * 0.3
      const maxR = Math.min(cssW, cssH) * (isMobile ? 0.55 : 0.48)

      // Seçili yarıçapa göre hafif halka yoğunluğu (1km: sıkı, 15km/Tümü: geniş)
      const activeR = radiusRef.current
      const ringCount = activeR === 1 ? 3 : activeR === 3 ? 4 : 5

      // 1. Statik radar eksen halkaları
      ctx.save()
      ctx.strokeStyle = 'rgba(20, 168, 159, 0.12)'
      ctx.lineWidth = 1
      for (let i = 1; i <= ringCount; i++) {
        const r = (maxR / ringCount) * i
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.stroke()
      }

      // İnce pusula artı ekseni
      ctx.strokeStyle = 'rgba(255, 216, 107, 0.07)'
      ctx.setLineDash([4, 8])
      ctx.beginPath()
      ctx.moveTo(cx - maxR, cy)
      ctx.lineTo(cx + maxR, cy)
      ctx.moveTo(cx, cy - maxR)
      ctx.lineTo(cx, cy + maxR)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.restore()

      // 2. Dönen sonar tarama konisi
      const sweepAngle = (elapsedSec * 0.42) % (Math.PI * 2)
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(sweepAngle)
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, maxR)
      grad.addColorStop(0, 'rgba(20, 168, 159, 0.22)')
      grad.addColorStop(0.65, 'rgba(20, 168, 159, 0.08)')
      grad.addColorStop(1, 'rgba(20, 168, 159, 0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, maxR, -0.45, 0)
      ctx.closePath()
      ctx.fill()

      // Tarama öncü çizgisi
      ctx.strokeStyle = 'rgba(20, 168, 159, 0.35)'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(maxR, 0)
      ctx.stroke()
      ctx.restore()

      // 3. Merkezden yayılan 3 sonar nabzı
      for (let p = 0; p < 3; p++) {
        const progress = ((elapsedSec * 0.22 + p / 3) % 1)
        const pulseR = progress * maxR
        const alpha = (1 - progress) * 0.24
        ctx.beginPath()
        ctx.arc(cx, cy, pulseR, 0, Math.PI * 2)
        ctx.strokeStyle =
          p === 1
            ? `rgba(255, 107, 74, ${alpha.toFixed(3)})`
            : `rgba(20, 168, 159, ${alpha.toFixed(3)})`
        ctx.lineWidth = 1.5
        ctx.stroke()
      }

      // 4. Çevredeki mekân sinyali noktaları (blip)
      const blipLimit = isMobile ? 16 : STATIC_BLIPS.length
      for (let i = 0; i < blipLimit; i++) {
        const b = STATIC_BLIPS[i]
        const bx = b.nx * cssW
        const by = b.ny * cssH
        const pulse = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(elapsedSec * b.speed + b.phase))

        ctx.save()
        ctx.globalAlpha = pulse * 0.42
        ctx.fillStyle = b.color
        ctx.beginPath()
        ctx.arc(bx, by, b.radius, 0, Math.PI * 2)
        ctx.fill()

        if (pulse > 0.78) {
          ctx.globalAlpha = (pulse - 0.78) * 1.1
          ctx.strokeStyle = b.color
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(bx, by, b.radius + (pulse - 0.78) * 18, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.restore()
      }
    }

    resize()
    drawFrame(0)

    const tick = (now: number) => {
      if (cancelled) return
      raf = requestAnimationFrame(tick)
      if (host.getAttribute('data-paused') === 'true' || document.hidden) return
      if (now - lastDraw < 33) return // ~30 fps
      lastDraw = now
      drawFrame((now - startTime) / 1000)
    }
    raf = requestAnimationFrame(tick)

    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
        if (!cancelled) resize()
      }, 150)
    })
    ro.observe(host)

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      window.clearTimeout(resizeTimer)
      ro.disconnect()
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="yakin-sonar-wrap pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      <ScenePauser />
      {/* Boğaz Gecesi temel ambient ışık katmanı */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 45% at 18% 6%, rgba(255, 107, 74, 0.12), transparent 65%), radial-gradient(50% 45% at 85% 20%, rgba(20, 168, 159, 0.1), transparent 65%)',
        }}
      />
      <canvas ref={canvasRef} className="yakin-sonar-canvas absolute inset-0 h-full w-full" />
    </div>
  )
}
