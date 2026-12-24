import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PlaceForm from '@/components/place/PlaceForm'
import { ChevronLeft, MapPinPlus } from 'lucide-react'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Mekan Ekle',
  description: "Yeni bir mekan önererek İstanbul Keşif Rehberi'ne katkıda bulunun.",
  path: '/mekan-ekle',
  index: false,
})

export default async function MekanEklePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/giris')
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] text-gray-100 pb-20">
      {/* Boğaz Gecesi ambient ışık katmanı */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(55% 45% at 18% 6%, rgba(255, 107, 74, 0.12), transparent 65%), radial-gradient(50% 45% at 85% 20%, rgba(20, 168, 159, 0.1), transparent 65%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 pt-8 animate-[var(--animate-page-enter)]">
        {/* Geri Dönüş */}
        <div className="mb-6">
          <Link
            href="/kesfet"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-gray-400 hover:text-primary-300 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Keşfet'e Dön</span>
          </Link>
        </div>

        {/* Üst Başlık */}
        <div className="mb-8">
          <p className="kicker mb-2.5">Topluluk Katkısı</p>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-primary-500/15 border border-primary-400/35 flex items-center justify-center text-primary-300 shadow-[0_0_24px_rgba(255,107,74,0.18)] shrink-0">
              <MapPinPlus className="w-5 h-5" strokeWidth={2} />
            </div>
            <h1 className="display text-3xl sm:text-5xl text-white">
              Yeni <span className="gradient-text-orange">Mekan Öner</span>
            </h1>
          </div>
          <p className="text-gray-300 text-xs sm:text-sm mt-2.5 max-w-xl leading-relaxed">
            İstanbul'da keşfettiğin sevilen bir kahveci, restoran veya gizli durağı rehbere ekleyerek diğer kaşiflerle paylaş.
          </p>
        </div>

        {/* Form Kartı */}
        <div className="glass-panel p-6 sm:p-8">
          <PlaceForm />
        </div>
      </div>
    </div>
  )
}