import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

// Sayfa istemci bileşeni olduğu için başlık bilgisi burada tanımlanır
export const metadata = pageMetadata({
  title: 'Mesajlar',
  description: 'Diğer kaşiflerle sohbetlerin.',
  path: '/mesajlar',
  index: false,
})

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
