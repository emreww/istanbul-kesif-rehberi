import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

// Sayfa istemci bileşeni olduğu için başlık bilgisi burada tanımlanır
export const metadata = pageMetadata({
  title: 'Keşif çarkı',
  description: "Nereye gideceğine karar veremiyor musun? Çarkı çevir, İstanbul'da bir mekan seçelim.",
  path: '/cark',
})

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
