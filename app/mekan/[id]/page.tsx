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
import PlaceVisual from '@/components/place/PlaceVisual'
import MiniMap from '@/components/place/MiniMap'
import ShareButton from '@/components/place/ShareButton'
import MoreMenu from '@/components/place/MoreMenu'
import { EXCLUDED_CATEGORY_IDS, EXCLUDED_SET } from '@/lib/categories'
import { LANDMARKS } from '@/lib/landmarks'
import { placeImage } from '@/lib/placeImage'
import { generatePlaceJsonLd } from '@/lib/jsonld'
import {
  MapPin,
  Navigation,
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
import { pageMetadata } from '@/lib/seo'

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
    .select('name, description, district, image_url')
    .eq('id', id)
    .single()

  const name = place?.name || 'Mekan'
  return pageMetadata({
    title: place?.district ? `${name}, ${place.district}` : name,
    description:
      place?.description ||
      `${name} - İstanbul ${place?.district || ''} bölgesinde. Yorumlar, fotoğraflar ve detaylı bilgi.`,
    path: `/mekan/${id}`,
    image: placeImage({ id, image_url: place?.image_url })?.src,
  })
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
        categories ( name, slug )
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
  const categoryName: string | undefined = category?.name
  const cover = placeImage({ id, image_url: place.image_url })
  const description: string | null = place.description || LANDMARKS.find((item) => item.id === id)?.blurb || null
  const hasLocation = Number.isFinite(place.latitude) && Number.isFinite(place.longitude)

  // Aynı kategoriden en yakınlar; kategorisi olmayan ya da rehber dışı mekanda çevredeki gezilecek yerler
  const sameCategory = place.category_id && !EXCLUDED_SET.has(place.category_id)
  const { data: nearbyData } = hasLocation
    ? await supabase.rpc('nearby_places', {
        lat: place.latitude,
        lng: place.longitude,
        radius_km: sameCategory ? 10 : 2,
        category: sameCategory ? place.category_id : null,
        excluded: EXCLUDED_CATEGORY_IDS,
        max_count: 8,
      })
    : { data: null }
  const seen = new Set([place.name])
  const nearby = ((nearbyData ?? []) as { id: string; name: string; distance_km: number }[])
    // Aynı yerin kopya kayıtları kendi önerisi olarak çıkmasın
    .filter((item) => item.id !== id && !seen.has(item.name) && seen.add(item.name))
    .slice(0, 3)
  const features: string[] = Array.isArray(place.features) ? (place.features as string[]) : []
  const priceLabel = formatPriceRange(place.price_range)

  const jsonLd = generatePlaceJsonLd({
    name: place.name,
    description: description ?? undefined,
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

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`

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
          icon: <Globe className="w-5 h-5 text-secondary-300" strokeWidth={1.9} />,
          accent: 'bg-secondary-500/15 border-secondary-400/30',
        }
      : null,
    place.instagram
      ? {
          key: 'instagram',
          label: 'Instagram',
          value: `@${place.instagram.replace(/^@/, '')}`,
          href: `https://instagram.com/${place.instagram.replace(/^@/, '')}`,
          external: true,
          icon: <InstagramIcon className="w-5 h-5 text-secondary-300" />,
          accent: 'bg-secondary-500/15 border-secondary-400/30',
        }
      : null,
    place.working_hours?.trim()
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
          icon: <Wallet className="w-5 h-5 text-secondary-300" strokeWidth={1.9} />,
          accent: 'bg-secondary-500/15 border-secondary-400/30',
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

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-8">
        <Link
          href="/kesfet"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Keşfet&apos;e dön
        </Link>

        <section className="card-static">
          <figure>
            <div className={`overflow-hidden rounded-t-card ${cover ? 'aspect-[16/10] sm:aspect-[21/9]' : 'h-44 sm:h-56'}`}>
              <PlaceVisual src={cover?.src} focus={cover?.focus} alt={place.name} slug={category?.slug} eager large />
            </div>
            {cover?.credit && (
              <figcaption className="px-6 sm:px-8 pt-2 text-xs text-slate-300">
                Fotoğraf:{' '}
                <a href={cover.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
                  {cover.credit}
                </a>
              </figcaption>
            )}
          </figure>

          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h1 className="display text-3xl sm:text-5xl text-white break-words">{place.name}</h1>
                <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm sm:text-base text-slate-200">
                  {categoryName && (
                    <Link
                      href={`/kesfet?kategori=${category.slug}`}
                      className="inline-flex items-center rounded-full border border-secondary-400/40 bg-secondary-500/15 px-3 py-1 text-sm font-medium text-secondary-200 hover:bg-secondary-500/25 transition-colors"
                    >
                      {categoryName}
                    </Link>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-secondary-300 shrink-0" strokeWidth={2} />
                    {place.district || 'İstanbul'}
                  </span>
                </p>
              </div>

              {place.total_reviews > 0 && (
                <p className="flex shrink-0 items-center gap-2 text-sm text-slate-300">
                  <Star className="w-6 h-6 text-gold-400 fill-gold-400" />
                  <span className="font-serif text-3xl text-gold-300">{ratingText(place.average_rating)}</span>
                  {place.total_reviews} değerlendirme
                </p>
              )}
            </div>

            {description && <p className="mt-6 max-w-[70ch] leading-relaxed text-slate-200">{description}</p>}

            {features.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {features.map((feature: string) => (
                  <li
                    key={feature}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-sm text-slate-200"
                  >
                    <Check className="w-3.5 h-3.5 text-secondary-300" strokeWidth={2.2} />
                    {feature}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {hasLocation && (
                <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  <Navigation className="w-4 h-4" strokeWidth={2.2} />
                  Yol tarifi al
                </a>
              )}
              <FavoriteButton placeId={id} />
              <AddToListButton placeId={id} />
              <AddToWheelButton placeId={id} />
              <ShareButton title={place.name} />
              {isOwner && (
                <Link href={`/mekan-duzenle/${place.id}`} className="action-chip">
                  <Pencil className="w-4 h-4" />
                  Mekanı düzenle
                </Link>
              )}
              <MoreMenu>
                <ReportModal targetType="place" targetId={id} />
                <OwnershipRequestButton placeId={id} ownerId={place.owner_id} />
              </MoreMenu>
            </div>
          </div>
        </section>

        {hasLocation && (
          <section className="card-static overflow-hidden">
            <MiniMap latitude={place.latitude} longitude={place.longitude} name={place.name} />
            <p className="px-6 py-4 text-sm text-slate-200">{place.address || `${place.district || ''}, İstanbul`}</p>
          </section>
        )}

        {/* İLETİŞİM & PRATİK BİLGİLER */}
        {infoCards.length > 0 && (
          <section className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {infoCards.map((item) => {
              const content = (
                <div className="card-static p-5 flex items-center gap-4 h-full group">
                  <div
                    className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${item.accent}`}
                  >
                    {item.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-300">
                      {item.label}
                    </p>
                    <p
                      className={`text-sm font-semibold mt-0.5 truncate ${
                        item.href
                          ? 'text-white group-hover:text-white transition-colors inline-flex items-center gap-1'
                          : 'text-gray-100'
                      }`}
                    >
                      <span className="truncate">{item.value}</span>
                      {item.href && (
                        <ArrowUpRight className="w-3.5 h-3.5 text-secondary-300 shrink-0" />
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
        <PhotoGallery placeId={id} />

        {/* YORUMLAR BÖLÜMÜ */}
        <ReviewSection placeId={id} />

        {nearby.length > 0 && (
          <section>
            <h2 className="font-serif text-2xl text-white mb-4">
              {sameCategory ? 'Yakındaki benzer mekanlar' : 'Yakınında görülecek yerler'}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-3">
              {nearby.map((item) => (
                <li key={item.id}>
                  <Link href={`/mekan/${item.id}`} className="card group flex h-full flex-col overflow-hidden">
                    <div className="h-28 overflow-hidden">
                      <PlaceVisual src={placeImage(item)?.src} focus={placeImage(item)?.focus} alt="" slug={sameCategory ? category?.slug : null} />
                    </div>
                    <span className="p-4">
                      <span className="block font-serif text-lg text-white">{item.name}</span>
                      <span className="mt-1 block text-sm text-slate-300">
                        {item.distance_km < 1
                          ? `${Math.max(10, Math.round(item.distance_km * 100) * 10)} m uzakta`
                          : `${item.distance_km.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} km uzakta`}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}