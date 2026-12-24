import type { Metadata } from 'next'
import { ratingText } from '@/lib/rating'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import ReviewSection from '@/components/review/ReviewSection'
import FavoriteButton from '@/components/favorite/FavoriteButton'
import AddToWheelButton from '@/components/wheel/AddToWheelButton'
import PhotoGallery from '@/components/photo/PhotoGallery'
import OwnershipRequestButton from '@/components/place/OwnershipRequestButton'
import AddToListButton from '@/components/list/AddToListButton'
import ReportModal from '@/components/report/ReportModal'
import { generatePlaceJsonLd } from '@/lib/jsonld'
import {
  MapPin,
  Star,
  Check,
  Pencil,
  Phone,
  Globe,
  Clock,
  Wallet,
  ArrowUpRight,
  ChevronLeft,
} from 'lucide-react'

function InstagramIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data: place } = await supabase
    .from('places')
    .select('name, description, district')
    .eq('id', id)
    .single()

  return {
    title: place?.name ? `${place.name} | İstanbul Keşif Rehberi` : 'Mekan | İstanbul Keşif Rehberi',
    description:
      place?.description ||
      `${place?.name || 'Mekan'} - İstanbul ${place?.district || ''} bölgesinde. Yorumlar, fotoğraflar ve detaylı bilgi.`,
    openGraph: {
      title: place?.name ? `${place.name} | İstanbul Keşif Rehberi` : undefined,
      description: place?.description || undefined,
      type: 'website',
    },
  }
}

function formatPriceRange(price: number | null) {
  if (!price) return null
  const labels: Record<number, string> = {
    1: '₺ · Ekonomik',
    2: '₺₺ · Orta',
    3: '₺₺₺ · Üst Segment',
    4: '₺₺₺₺ · Lüks',
  }
  return labels[price] || '₺'.repeat(price)
}

export default async function MekanDetayPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: place, error }, { data: { user } }] = await Promise.all([
    supabase
      .from('places')
      .select(`
        *,
        categories ( name, icon )
      `)
      .eq('id', id)
      .eq('status', 'approved')
      .single(),
    supabase.auth.getUser(),
  ])

  if (!place || error) {
    notFound()
  }

  const isOwner = user?.id === place.owner_id

  const category = Array.isArray(place.categories) ? place.categories[0] : place.categories
  const categoryName = category?.name || 'İstanbul Durağı'
  const features: string[] = Array.isArray(place.features) ? (place.features as string[]) : []
  const priceLabel = formatPriceRange(place.price_range)

  const jsonLd = generatePlaceJsonLd({
    name: place.name,
    description: place.description,
    address: place.address,
    district: place.district,
    phone: place.phone,
    website: place.website,
    averageRating: Number(place.average_rating),
    totalReviews: place.total_reviews,
    priceRange: place.price_range,
    categoryName,
    placeId: id,
  })

  const infoCards = [
    place.phone
      ? {
          key: 'phone',
          label: 'Telefon',
          value: place.phone,
          href: `tel:${place.phone}`,
          external: false,
          icon: <Phone className="w-5 h-5 text-secondary-300" strokeWidth={1.9} />,
          accent: 'bg-secondary-500/15 border-secondary-400/30',
        }
      : null,
    place.website
      ? {
          key: 'website',
          label: 'Web Sitesi',
          value: 'Ziyaret Et',
          href: place.website.startsWith('http') ? place.website : `https://${place.website}`,
          external: true,
          icon: <Globe className="w-5 h-5 text-primary-300" strokeWidth={1.9} />,
          accent: 'bg-primary-500/15 border-primary-400/30',
        }
      : null,
    place.instagram
      ? {
          key: 'instagram',
          label: 'Instagram',
          value: `@${place.instagram.replace(/^@/, '')}`,
          href: `https://instagram.com/${place.instagram.replace(/^@/, '')}`,
          external: true,
          icon: <InstagramIcon className="w-5 h-5 text-gold-300" />,
          accent: 'bg-gold-500/15 border-gold-400/30',
        }
      : null,
    place.working_hours
      ? {
          key: 'hours',
          label: 'Çalışma Saatleri',
          value: place.working_hours,
          href: null,
          external: false,
          icon: <Clock className="w-5 h-5 text-secondary-300" strokeWidth={1.9} />,
          accent: 'bg-secondary-500/15 border-secondary-400/30',
        }
      : null,
    priceLabel
      ? {
          key: 'price',
          label: 'Fiyat Aralığı',
          value: priceLabel,
          href: null,
          external: false,
          icon: <Wallet className="w-5 h-5 text-gold-300" strokeWidth={1.9} />,
          accent: 'bg-gold-500/15 border-gold-400/30',
        }
      : null,
  ].filter(Boolean) as Array<{
    key: string
    label: string
    value: string
    href: string | null
    external: boolean
    icon: React.ReactNode
    accent: string
  }>

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] text-gray-100 pb-20">
      {/* JSON-LD Structured Data for Google Rich Results */}
      <script
        type="application/ld+json"
        // '<' kaçışlanır: mekan adı/açıklaması '</script>' ile etiketi kapatamasın
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      {/* Boğaz Gecesi ambient ışık katmanı */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(55% 45% at 18% 6%, rgba(255, 107, 74, 0.12), transparent 65%), radial-gradient(50% 45% at 85% 18%, rgba(20, 168, 159, 0.1), transparent 65%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-8 animate-[var(--animate-page-enter)]">
        {/* Üst Geri Dönüş Bağlantısı */}
        <div>
          <Link
            href="/kesfet"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-gray-400 hover:text-primary-300 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Keşfet'e Dön</span>
          </Link>
        </div>

        {/* HERO KARTI */}
        <section className="glass-panel relative overflow-hidden p-6 sm:p-8 md:p-10">
          {/* Köşe ambient parlamaları */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-secondary-500/15 blur-3xl"
          />

          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-3.5">
                  <span className="inline-flex items-center gap-1.5 bg-secondary-500/15 border border-secondary-400/30 text-secondary-200 px-3.5 py-1 rounded-full text-xs font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-secondary-300" strokeWidth={2} />
                    <span>{categoryName}</span>
                  </span>

                  {priceLabel && (
                    <span className="inline-flex items-center gap-1 bg-[var(--color-ink-900)] border border-white/10 text-gray-300 px-3 py-1 rounded-full text-xs font-medium">
                      {priceLabel}
                    </span>
                  )}
                </div>

                <h1 className="display text-3xl sm:text-5xl text-white leading-tight">
                  {place.name}
                </h1>

                <p className="text-gray-300 text-sm sm:text-base flex flex-wrap items-center gap-1.5 mt-3">
                  <MapPin className="w-4 h-4 text-primary-400 shrink-0" strokeWidth={2} />
                  <span className="font-medium text-white">{place.district || 'İstanbul'}</span>
                  {place.address && (
                    <span className="text-gray-400">• {place.address}</span>
                  )}
                </p>
              </div>

              {/* Puan Kartı */}
              <div className="flex items-center md:flex-col md:items-end justify-between gap-2 bg-[var(--color-ink-900)]/85 md:bg-transparent p-3.5 md:p-0 rounded-2xl border border-white/10 md:border-0 shrink-0">
                <div className="inline-flex items-center gap-1.5 bg-gold-500/15 border border-gold-400/35 px-4 py-2 rounded-2xl shadow-[0_8px_24px_rgba(255,197,61,0.12)]">
                  <Star className="w-5 h-5 text-gold-400 fill-gold-400" />
                  <span className="font-serif text-2xl sm:text-3xl font-bold text-gold-300">
                    {ratingText(place.average_rating)}
                  </span>
                </div>
                <div className="text-xs font-medium text-gray-400">
                  {place.total_reviews || 0} değerlendirme
                </div>
              </div>
            </div>

            {place.description && (
              <p className="mt-6 text-gray-200 text-sm sm:text-base leading-relaxed max-w-3xl">
                {place.description}
              </p>
            )}

            {features.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {features.map((feature: string) => (
                  <span
                    key={feature}
                    className="inline-flex items-center gap-1.5 bg-[var(--color-ink-900)]/90 border border-white/10 text-gray-200 px-3 py-1.5 rounded-full text-xs font-medium"
                  >
                    <Check className="w-3.5 h-3.5 text-secondary-300" strokeWidth={2.2} />
                    <span>{feature}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Aksiyon Butonları */}
            <div className="mt-8 pt-6 hairline flex flex-wrap items-center gap-3">
              <FavoriteButton placeId={id} />
              <AddToWheelButton placeId={id} />
              <AddToListButton placeId={id} />

              {isOwner && (
                <Link
                  href={`/mekan-duzenle/${place.id}`}
                  className="btn-secondary btn-sm"
                >
                  <Pencil className="w-3.5 h-3.5 text-primary-400" />
                  <span>Mekanı Düzenle</span>
                </Link>
              )}

              <ReportModal targetType="place" targetId={id} />
            </div>

            {/* Sahiplendirme talebi */}
            <div className="mt-4">
              <OwnershipRequestButton placeId={id} ownerId={place.owner_id} />
            </div>
          </div>
        </section>

        {/* İLETİŞİM & PRATİK BİLGİLER */}
        {infoCards.length > 0 && (
          <section className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {infoCards.map((item) => {
              const content = (
                <div className="glass-card p-5 flex items-center gap-4 h-full group">
                  <div
                    className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${item.accent}`}
                  >
                    {item.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
                      {item.label}
                    </p>
                    <p
                      className={`text-sm font-semibold mt-0.5 truncate ${
                        item.href
                          ? 'text-white group-hover:text-primary-300 transition-colors inline-flex items-center gap-1'
                          : 'text-gray-100'
                      }`}
                    >
                      <span className="truncate">{item.value}</span>
                      {item.href && (
                        <ArrowUpRight className="w-3.5 h-3.5 text-primary-400 shrink-0" />
                      )}
                    </p>
                  </div>
                </div>
              )

              if (item.href) {
                return (
                  <a
                    key={item.key}
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className="block"
                  >
                    {content}
                  </a>
                )
              }

              return <div key={item.key}>{content}</div>
            })}
          </section>
        )}

        {/* FOTOĞRAF GALERİSİ */}
        <section>
          <PhotoGallery placeId={id} />
        </section>

        {/* YORUMLAR BÖLÜMÜ */}
        <section>
          <ReviewSection placeId={id} />
        </section>
      </div>
    </div>
  )
}