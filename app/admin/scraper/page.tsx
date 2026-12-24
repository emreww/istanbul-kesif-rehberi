import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { getSessionRole } from '@/lib/admin/auth'
import { hasRole } from '@/lib/admin/roles'
import ScraperDashboard from './ScraperDashboard'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Görsel Tarama | İstanbul Keşif Rehberi',
  robots: { index: false, follow: false, nocache: true },
}

export default async function ScraperPage() {
  const { userId, role } = await getSessionRole()
  if (!userId) redirect('/giris')
  if (!hasRole(role, 'admin')) notFound()

  return <ScraperDashboard />
}
