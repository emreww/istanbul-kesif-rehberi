import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PlaceForm from '@/components/place/PlaceForm'
import { ChevronLeft, MapPinPlus } from 'lucide-react'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Mekan ekle',
  description: "Yeni bir mekan önererek Keşif İstanbul'a katkıda bulunun.",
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
    <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] page-glow text-gray-100 pb-20">
      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 pt-8">
        {/* Geri Dönüş */}
        <div className="mb-6">
          <Link
            href="/kesfet"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-gray-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Keşfet'e dön</span>
          </Link>
        </div>

        {/* Üst Başlık */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-secondary-500/15 border border-secondary-400/35 flex items-center justify-center text-secondary-300 shrink-0">
              <MapPinPlus className="w-5 h-5" strokeWidth={2} />
            </div>
            <h1 className="display text-3xl sm:text-5xl text-white">
              Yeni mekan öner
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