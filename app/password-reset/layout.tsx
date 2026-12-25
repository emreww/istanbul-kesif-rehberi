import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

// Sayfa istemci bileşeni olduğu için başlık bilgisi burada tanımlanır
export const metadata = pageMetadata({
  title: 'Şifre yenile',
  description: 'Hesabının şifresini yenile.',
  path: '/password-reset',
  index: false,
})

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
