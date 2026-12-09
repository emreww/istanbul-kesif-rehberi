import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'İstanbul Keşif Rehberi',
    short_name: 'İstanbul Keşif',
    description: "İstanbul'daki restoran, kafe, müze ve tarihi mekanları keşfedin.",
    start_url: '/',
    display: 'standalone',
    background_color: '#0a2447',
    theme_color: '#0a2447',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}