import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

// Sayfa istemci bileşeni olduğu için başlık bilgisi burada tanımlanır
export const metadata = pageMetadata({
  title: 'Kayıt ol',
  description: "Keşif İstanbul'a üye ol; mekanları puanla, liste oluştur ve rozet kazan.",
  path: '/kayit',
})

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
