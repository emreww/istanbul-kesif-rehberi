import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

// Sayfa istemci bileşeni olduğu için başlık bilgisi burada tanımlanır
export const metadata = pageMetadata({
  title: 'Giriş Yap',
  description: 'İstanbul Keşif Rehberi hesabına giriş yap.',
  path: '/giris',
})

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
