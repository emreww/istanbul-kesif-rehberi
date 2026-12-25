'use client'

import { useState } from 'react'

/** Mekan fotoğrafı. Yüklenemezse hiçbir şey çizmez; zemini ve boyutu üst eleman belirler. */
export default function PlaceVisual({
  src,
  alt,
  focus,
  eager = false,
}: {
  src: string
  alt: string
  focus?: string
  eager?: boolean
}) {
  const [failed, setFailed] = useState(false)

  // Arkadaki kategori zemini görünür kalır
  if (failed) return null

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
