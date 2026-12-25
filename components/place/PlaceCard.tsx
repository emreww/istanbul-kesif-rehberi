import Link from 'next/link'
import { createElement } from 'react'
import { MapPin, Star } from 'lucide-react'
import PlaceVisual from '@/components/place/PlaceVisual'
import { categoryIcon } from '@/lib/categoryIcon'
import { categoryTone } from '@/lib/categoryStyle'
import { isOpenNow, placeTags, type PlaceFactsInput } from '@/lib/placeFacts'
import { placeImage, thumbnail } from '@/lib/placeImage'
import { ratingText } from '@/lib/rating'

export interface PlaceCardData extends PlaceFactsInput {
  id: string
  name: string
  district?: string | null
  address?: string | null
  image_url?: string | null
  average_rating?: number | null
  total_reviews?: number | null
  categories?: { name: string; slug: string } | { name: string; slug: string }[] | null
}

/**
 * Mekan listelerinin ortak kartı. Solda fotoğraf, yoksa kategoriye özgü ton ve ikon.
 * Puan, saat ve etiketler yalnızca kayıtta varsa yazılır.
 */
export default function PlaceCard({
  place,
  heading: Heading = 'h2',
  note,
}: {
  place: PlaceCardData
  heading?: 'h2' | 'h3'
  /** İlçe yerine gösterilecek bilgi, örneğin uzaklık */
  note?: string
}) {
  const category = Array.isArray(place.categories) ? place.categories[0] : place.categories
  const image = placeImage(place)
  const icon = categoryIcon(category?.slug)
  const tone = categoryTone(category?.slug)
  const tags = placeTags(place)
  const open = isOpenNow(place.working_hours)

  return (
    <Link href={`/mekan/${place.id}`} className="card flex h-full items-stretch overflow-hidden">
      <div
        className={`relative flex shrink-0 items-center justify-center overflow-hidden ${image ? 'w-28 sm:w-32' : 'w-20 sm:w-24'}`}
        style={{ background: tone.bg, color: tone.fg }}
      >
        {/* Kenardan taşan büyük kopya, her kategoriye kendi desenini verir. Fotoğraf yüklenene dek de bu görünür. */}
        {createElement(icon, { 'aria-hidden': true, className: 'absolute -bottom-5 -right-5 h-20 w-20 opacity-25', strokeWidth: 1.2 })}
        {createElement(icon, { 'aria-hidden': true, className: 'relative h-7 w-7', strokeWidth: 1.7 })}
        {image && (
          <div className="absolute inset-0">
            <PlaceVisual src={thumbnail(image.src, 330)} focus={image.focus} alt="" />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4">
        <Heading className="line-clamp-2 font-semibold leading-snug text-white">{place.name}</Heading>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-slate-200">
          {category && <span style={{ color: tone.fg }}>{category.name}</span>}
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            {note ?? (place.district || 'İstanbul')}
          </span>
        </p>
        {place.working_hours && (
          <p className="mt-1 text-sm text-slate-200">
            {place.working_hours}
            {open !== null && <span className="ml-2 font-semibold text-white">{open ? 'Şu an açık' : 'Şu an kapalı'}</span>}
          </p>
        )}
        {!note && place.address && <p className="mt-1 truncate text-sm text-slate-300">{place.address}</p>}
        <div className="mt-auto flex items-end justify-between gap-3 pt-2.5">
          <ul className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li key={tag} className="rounded-md bg-white/10 px-2 py-0.5 text-xs text-slate-100">{tag}</li>
            ))}
          </ul>
          {Number(place.total_reviews) > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-gold-300">
              <Star className="h-4 w-4 fill-gold-400 text-gold-400" />
              {ratingText(place.average_rating)}
              <span className="font-normal text-slate-300">({place.total_reviews})</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
