import Link from 'next/link'
import { MapPin, Star, ArrowRight } from 'lucide-react'
import AnimatedSection from '@/components/ui/AnimatedSection'
import { thumbnail } from '@/lib/placeImage'
import type { Landmark } from '@/lib/landmarks'
import { ratingText } from '@/lib/rating'

export interface FeaturedPlace extends Landmark {
  name: string
  district: string | null
  average_rating: number | null
  total_reviews: number | null
}

export default function FeaturedPlacesGrid({ places }: { places: FeaturedPlace[] }) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {places.map((place, index) => (
          <AnimatedSection key={place.id} delay={(index % 3) * 0.08}>
            <Link
              href={`/mekan/${place.id}`}
              className="card group flex h-full flex-col overflow-hidden"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink-800">
                <img
                  src={place.image}
                  srcSet={`${thumbnail(place.image, 500)} 500w, ${place.image} 960w`}
                  sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                  alt={place.name}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: place.focus }}
                  className="h-full w-full object-cover transition-transform duration-200"
                />
                {Number(place.average_rating) > 0 && (
                  <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full bg-ink-950/90 border border-white/15 px-2.5 py-1 text-xs font-semibold text-secondary-300">
                    <Star className="w-3.5 h-3.5 fill-gold-300" />
                    {ratingText(place.average_rating)}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-semibold text-xl text-white group-hover:text-white transition-colors">
                  {place.name}
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed mt-2">{place.blurb}</p>
                <div className="flex items-center justify-between mt-auto pt-4 text-sm">
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-secondary-300" strokeWidth={1.8} />
                    {place.district || 'İstanbul'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-secondary-300 font-semibold">
                    İncele
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" strokeWidth={2} />
                  </span>
                </div>
              </div>
            </Link>
          </AnimatedSection>
        ))}
      </div>

      <p className="mt-5 text-xs text-slate-400 leading-relaxed">
        Fotoğraflar, Wikimedia Commons:{' '}
        {places.map((place, index) => (
          <span key={place.id}>
            {index > 0 && ', '}
            <a
              href={place.source}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-white"
            >
              {place.name}
            </a>{' '}
            ({place.credit}, {place.license})
          </span>
        ))}
      </p>
    </>
  )
}
