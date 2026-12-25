import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import EditPlaceForm from '@/components/place/EditPlaceForm'
import { ChevronLeft, Pencil } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Mekanı düzenle | Keşif İstanbul',
  description: 'Mekan bilgilerini, iletişim kanallarını, çalışma saatlerini ve özelliklerini güncelle.',
}

export default async function MekanDuzenlePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: { user } }, { data: place }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from('places').select('*').eq('id', id).single(),
  ])

  if (!user) {
    redirect('/giris')
  }

  if (!place) {
    notFound()
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.is_admin || false

  if (place.owner_id !== user.id && !isAdmin) {
    redirect('/')
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] page-glow text-gray-100 pb-20">
      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 pt-8">
        {/* Geri Dönüş */}
        <div className="mb-6">
          <Link
            href={`/mekan/${place.id}`}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-gray-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Mekan sayfasına dön</span>
          </Link>
        </div>

        {/* Üst Başlık */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-secondary-500/15 border border-secondary-400/35 flex items-center justify-center text-secondary-300 shrink-0">
              <Pencil className="w-5 h-5" strokeWidth={2} />
            </div>
            <h1 className="display text-3xl sm:text-4xl text-white">
              {place.name} Düzenle
            </h1>
          </div>
          <p className="text-gray-300 text-xs sm:text-sm mt-2">
            İletişim bilgilerini, çalışma saatlerini, fiyat aralığını ve sunulan imkanları güncel tut.
          </p>
        </div>

        {/* Form Kartı */}
        <div className="glass-panel p-6 sm:p-8">
          <EditPlaceForm
            place={{
              id: place.id,
              name: place.name,
              description: place.description,
              phone: place.phone,
              website: place.website,
              instagram: place.instagram,
              working_hours: place.working_hours,
              price_range: place.price_range,
              features: place.features,
            }}
          />
        </div>
      </div>
    </div>
  )
}