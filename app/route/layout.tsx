import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

// Sayfa istemci bileşeni olduğu için başlık bilgisi burada tanımlanır
export const metadata = pageMetadata({
  title: 'Rota Oluştur',
  description: "İstanbul'da gezmek istediğin mekanları seç, yürüyüş ya da araç rotanı haritada oluştur.",
  path: '/route',
})

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
