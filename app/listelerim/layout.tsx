import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

// Sayfa istemci bileşeni olduğu için başlık bilgisi burada tanımlanır
export const metadata = pageMetadata({
  title: 'Listelerim',
  description: 'Oluşturduğun mekan listeleri.',
  path: '/listelerim',
  index: false,
})

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
