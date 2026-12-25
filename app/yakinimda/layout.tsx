import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

// Sayfa istemci bileşeni olduğu için başlık bilgisi burada tanımlanır
export const metadata = pageMetadata({
  title: 'Yakınımdaki mekanlar',
  description: 'Konumuna en yakın restoran, kafe, müze ve gezi noktalarını mesafeye göre listele.',
  path: '/yakinimda',
})

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
