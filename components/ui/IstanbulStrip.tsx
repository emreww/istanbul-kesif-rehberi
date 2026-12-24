/**
 * İstanbul şeridi — sayfa altı / boş durum süsü olarak kullanılabilen, hero sahnesinin kompakt hali.
 * Bilinçli olarak hareketsizdir (data-paused): sayfanın başrol sahnesi hero'dur.
 * size="md": tam genişlik (≈270px yüksek) · size="sm": %60 ölçekli (≈162px yüksek)
 */
import { useId, type CSSProperties } from 'react'
import { Ferry, Glints, Skyline, WAVE_PATH } from '@/components/home/IstanbulArt'

function StripInner({ uid, glintCount = 10 }: { uid: string; glintCount?: number }) {
  return (
    <div
      className="relative h-[270px] w-full overflow-hidden"
      style={{
        maskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)',
      }}
    >
      {/* gün batımı parıltısı */}
      <div
        className="absolute inset-x-0 bottom-0 h-[230px]"
        style={{
          background:
            'radial-gradient(ellipse 60% 100% at 62% 100%, rgba(255,150,100,0.55), rgba(220,110,150,0.25) 45%, transparent 75%)',
        }}
      />

      <Skyline uid={uid} className="absolute bottom-[60px] left-0 h-[200px] w-full" />

      {/* Boğaz */}
      <div
        className="absolute inset-x-0 bottom-0 h-[64px]"
        style={{ background: 'linear-gradient(to bottom, #b66a8c 0%, #5d5c9b 22%, #1f4c80 58%, #0a2447 100%)' }}
      >
        <Skyline uid={uid} reflect className="scene-reflect absolute inset-x-0 top-0 h-[60px] w-full" />
        <div className="scene-ripple absolute inset-0" />
        <Glints centerLeft="62%" count={glintCount} height={50} />

        {/* 150px vapur için doğru su hattı hizalaması (top: -15) */}
        <div className="scene-ferry" style={{ top: -15, animationDelay: '-30s' }}>
          <div className="relative">
            <Ferry width={150} />
          </div>
        </div>

        <svg
          viewBox="0 0 2880 60"
          preserveAspectRatio="none"
          className="scene-wave bottom-0 h-[30px]"
          style={{ '--dur': '13s' } as CSSProperties}
        >
          <path d={WAVE_PATH} fill="#0a2447" opacity="0.92" />
        </svg>
      </div>
    </div>
  )
}

export default function IstanbulStrip({ size = 'md', className = '' }: { size?: 'md' | 'sm'; className?: string }) {
  const uid = `strip-${size}-${useId().replace(/:/g, '')}`

  if (size === 'sm') {
    return (
      <div aria-hidden="true" data-paused="true" className={`pointer-events-none relative h-[162px] w-full select-none overflow-hidden ${className}`}>
        <div className="absolute bottom-0 left-0 w-[166.67%] origin-bottom-left scale-[0.6]">
          <StripInner uid={uid} glintCount={6} />
        </div>
      </div>
    )
  }

  return (
    <div aria-hidden="true" data-paused="true" className={`pointer-events-none relative w-full select-none ${className}`}>
      <StripInner uid={uid} glintCount={10} />
    </div>
  )
}