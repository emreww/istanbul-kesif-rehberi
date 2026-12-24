import Link from 'next/link'
import { MapPin, Star } from 'lucide-react'
import PlaceVisual from '@/components/place/PlaceVisual'
import { placeImage } from '@/lib/placeImage'
import { ratingText } from '@/lib/rating'

export interface PlaceCardData {
  id: string
  name: string
  district?: string | null
  address?: string | null
  image_url?: string | null
  average_rating?: number | null
  total_reviews?: number | null
  categories?: { name: string; slug: string } | { name: string; slug: string }[] | null
}

/** Mekan listelerinin ortak kartı. Puan ve yorum yalnızca gerçekten varsa görünür. */
export default function PlaceCard({ place, heading: Heading = 'h2' }: { place: PlaceCardData; heading?: 'h2' | 'h3' }) {
  const category = Array.isArray(place.categories) ? place.categories[0] : place.categories
  const image = placeImage(place)

  return (
    <Link href={`/mekan/${place.id}`} className="card flex h-full overflow-hidden sm:flex-col">
      <div className="w-28 shrink-0 overflow-hidden sm:aspect-[16/9] sm:w-full">
        <PlaceVisual src={image?.src} focus={image?.focus} alt="" slug={category?.slug} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        {category && <p className="text-sm font-medium text-secondary-200">{category.name}</p>}
        <Heading className="mt-1 line-clamp-2 font-serif text-lg leading-snug text-white sm:text-xl">{place.name}</Heading>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3 text-sm text-slate-300">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <MapPin className="h-4 w-4 shrink-0 text-secondary-300" strokeWidth={1.8} />
            <span className="truncate">{place.district || place.address || 'İstanbul'}</span>
          </span>
          {Number(place.total_reviews) > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-gold-300">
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
