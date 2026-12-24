'use client'

import { usePathname } from 'next/navigation'

const LEGAL = ['/kvkk', '/gizlilik', '/cerez', '/kullanim-kosullari']

/** Sayfa girişi: içerik hep görünür, yalnızca hafifçe yerine oturur. Yasal metinlerde hareket yoktur. */
export default function Template({ children }: { children: React.ReactNode }) {
  const still = LEGAL.includes(usePathname() ?? '')
  return <div className={still ? undefined : 'animate-page-enter'}>{children}</div>
}
