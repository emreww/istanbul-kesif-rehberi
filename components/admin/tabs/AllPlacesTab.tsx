'use client'

import { Icon } from '@/components/ui/Icon'
import { motion } from 'framer-motion'
import { motionProps } from '../constants'
import { SectionHeader, EmptyState, Badge, PlaceAccordion } from '../ui'
import type { AdminPanel } from '../useAdminPanel'

export function AllPlacesTab({ panel }: { panel: AdminPanel }) {
  const {
    expandedPlaceId, setExpandedPlaceId, allPlaces, deletePlace, getCategoryName, formatPrice,
  } = panel

  return (
    <motion.div {...motionProps} className="space-y-4">
      <SectionHeader title="Tüm Mekanlar" subtitle="Sistemde kayıtlı olan tüm mekanların listesi" badge={`${allPlaces.length} adet`} />
      {allPlaces.length > 0 ? (
        <div className="space-y-3">
          {allPlaces.map((place) => (
            <PlaceAccordion key={place.id} place={place}
              expanded={expandedPlaceId === place.id}
              onToggle={() => setExpandedPlaceId(expandedPlaceId === place.id ? null : place.id)}
              categoryName={getCategoryName(place.category_id)}
              priceLabel={formatPrice(place.price_range)}
              statusBadge={
                <Badge variant={place.status === 'approved' ? 'success' : place.status === 'rejected' ? 'danger' : 'warning'}>
                  {place.status === 'approved' ? 'Onaylı' : place.status === 'rejected' ? 'Reddedilmiş' : place.status === 'hidden' ? 'Gizli' : 'Bekliyor'}
                </Badge>
              }
              actions={
                <button type="button" onClick={() => deletePlace(place.id)}
                  className="px-6 py-2.5 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-full text-sm font-semibold hover:bg-rose-500/30 transition cursor-pointer">
                  <Icon name="trash" /> Mekanı Sil
                </button>
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState icon="inbox" title="Kayıtlı Mekan Yok" description="Sistemde henüz hiç mekan bulunmuyor." />
      )}
    </motion.div>
  )
}
