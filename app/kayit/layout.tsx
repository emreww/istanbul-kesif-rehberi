import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

// Sayfa istemci bileşeni olduğu için başlık bilgisi burada tanımlanır
export const metadata = pageMetadata({
  title: 'Kayıt Ol',
  description: "İstanbul Keşif Rehberi'ne üye ol; mekanları puanla, liste oluştur ve rozet kazan.",
  path: '/kayit',
})

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
