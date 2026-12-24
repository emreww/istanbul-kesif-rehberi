import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

// Sayfa istemci bileşeni olduğu için başlık bilgisi burada tanımlanır
export const metadata = pageMetadata({
  title: 'Kaşifler',
  description: "İstanbul'u keşfeden üyeleri bul, takip et ve önerilerine göz at.",
  path: '/kullanicilar',
})

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
