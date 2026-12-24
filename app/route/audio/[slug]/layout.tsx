import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'
import { createPublicClient } from '@/lib/supabase/public'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { data: tour } = await createPublicClient()
    .from('audio_tours')
    .select('title, description')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle()

  return pageMetadata({
    title: tour?.title ?? 'Sesli Tur',
    description: tour?.description || 'İstanbul’u sesli anlatımla, durak durak yürüyerek keşfet.',
    path: `/route/audio/${slug}`,
    index: Boolean(tour),
  })
}

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
