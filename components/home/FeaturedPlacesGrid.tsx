import Link from 'next/link'
import { MapPin, Star, ArrowRight } from 'lucide-react'
import AnimatedSection from '@/components/ui/AnimatedSection'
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {places.map((place, index) => (
          <AnimatedSection key={place.id} delay={(index % 3) * 0.08}>
            <Link
              href={`/mekan/${place.id}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl bg-ink-900 border border-white/15 hover:border-primary-400/70 transition-colors duration-300 shadow-card"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink-800">
                <img
                  src={place.image}
                  alt={place.name}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: place.focus }}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {Number(place.average_rating) > 0 && (
                  <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full bg-ink-950/90 border border-gold-400/30 px-2.5 py-1 text-xs font-semibold text-gold-300">
                    <Star className="w-3.5 h-3.5 fill-gold-300" />
                    {ratingText(place.average_rating)}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-serif text-xl text-white group-hover:text-gold-300 transition-colors">
                  {place.name}
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed mt-2">{place.blurb}</p>
                <div className="flex items-center justify-between mt-auto pt-4 text-sm">
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-secondary-300" strokeWidth={1.8} />
                    {place.district || 'İstanbul'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-gold-300 font-semibold">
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
              className="underline underline-offset-2 hover:text-gold-300"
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
