import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

// Sayfa istemci bileşeni olduğu için başlık bilgisi burada tanımlanır
export const metadata = pageMetadata({
  title: 'Mekan karşılaştır',
  description: 'İki İstanbul mekanını puan, fiyat ve özelliklerine göre yan yana karşılaştır.',
  path: '/karsilastir',
})

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
