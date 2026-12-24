'use client'

import { createElement, useState } from 'react'
import { categoryIcon } from '@/lib/categoryIcon'

/** Sekiz köşeli çini yıldızı; fotoğrafı olmayan mekanların zemini */
const TILE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72' fill='none' stroke='%235fdccf' stroke-opacity='.22'%3E%3Cpath d='M36 8l8.2 8.2H55.8v11.6L64 36l-8.2 8.2v11.6H44.2L36 64l-8.2-8.2H16.2V44.2L8 36l8.2-8.2V16.2h11.6z'/%3E%3Cpath d='M36 0v8M36 64v8M0 36h8M64 36h8'/%3E%3C/svg%3E\")"

/**
 * Mekan görseli. Fotoğraf yoksa ya da yüklenemezse kategoriye özel çini desenli yer tutucu çizer.
 * Boyutu üst eleman belirler.
 */
export default function PlaceVisual({
  src,
  alt,
  slug,
  focus,
  eager = false,
  large = false,
}: {
  src?: string | null
  alt: string
  slug?: string | null
  focus?: string
  eager?: boolean
  large?: boolean
}) {
  const [failed, setFailed] = useState(false)

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
        // Sunucudan gelen görsel React bağlanmadan hata verdiyse onError kaçar
        ref={(img) => {
          if (img?.complete && img.naturalWidth === 0) setFailed(true)
        }}
        onError={() => setFailed(true)}
        style={{ objectPosition: focus }}
        className="h-full w-full object-cover"
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center"
      style={{ backgroundImage: `radial-gradient(circle at 50% 45%, rgba(20,168,159,.28), transparent 65%), ${TILE}`, backgroundColor: '#0e3560', backgroundPosition: 'center' }}
    >
      <span className={`flex items-center justify-center rounded-full border border-secondary-300/40 bg-ink-950 text-secondary-200 ${large ? 'h-24 w-24' : 'h-14 w-14'}`}>
        {createElement(categoryIcon(slug), { className: large ? 'h-10 w-10' : 'h-6 w-6', strokeWidth: 1.5 })}
      </span>
    </div>
  )
}
