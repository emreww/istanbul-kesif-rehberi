'use client'

import { Icon } from '@/components/ui/Icon'
import { motion, AnimatePresence } from 'framer-motion'
import { motionProps } from '../constants'
import { SectionHeader, EmptyState, BulkBar, PlaceAccordion } from '../ui'
import type { AdminPanel } from '../useAdminPanel'

export function PendingPlacesTab({ panel }: { panel: AdminPanel }) {
  const {
    bulkLoading, expandedPlaceId, setExpandedPlaceId, selectedPendingIds, setSelectedPendingIds, searchPlaces, setSearchPlaces, toggleInArray, toggleAll, approvePlace, rejectPlace, bulkApprovePending, bulkRejectPending, getCategoryName, formatPrice, filteredPendingPlaces,
  } = panel

  return (
    <motion.div {...motionProps} className="space-y-4">
      <SectionHeader title="Bekleyen Mekan Onayları" subtitle="Kullanıcıların eklediği ve inceleme bekleyen mekanlar" badge={`${filteredPendingPlaces.length} adet`}
        action={<input type="text" value={searchPlaces} onChange={(e) => setSearchPlaces(e.target.value)}
          placeholder="Mekan adı veya ilçe ara..." className="input-field w-full sm:w-72" />} />

      {filteredPendingPlaces.length > 0 && (
        <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer font-semibold">
            <input type="checkbox"
              checked={selectedPendingIds.length === filteredPendingPlaces.length && filteredPendingPlaces.length > 0}
              onChange={(e) => toggleAll(setSelectedPendingIds, filteredPendingPlaces.map((p) => p.id), e.target.checked)}
              className="rounded text-amber-400 focus:ring-amber-400 w-4 h-4 bg-slate-900 border-white/20" />
            <span>Tümünü Seç ({filteredPendingPlaces.length})</span>
          </label>
        </div>
      )}
      <AnimatePresence>
        {selectedPendingIds.length > 0 && (
          <BulkBar count={selectedPendingIds.length}>
            <button type="button" onClick={bulkApprovePending} disabled={bulkLoading}
              className="px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold hover:bg-emerald-500 hover:text-white transition disabled:opacity-50 cursor-pointer">
              <Icon name="check" /> Onayla ({selectedPendingIds.length})
            </button>
            <button type="button" onClick={bulkRejectPending} disabled={bulkLoading}
              className="px-3.5 py-1.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-bold hover:bg-rose-500 hover:text-white transition disabled:opacity-50 cursor-pointer">
              <Icon name="x" /> Reddet
            </button>
          </BulkBar>
        )}
      </AnimatePresence>

      {filteredPendingPlaces.length > 0 ? (
        <div className="space-y-3">
          {filteredPendingPlaces.map((place) => (
            <PlaceAccordion key={place.id} place={place}
              expanded={expandedPlaceId === place.id}
              onToggle={() => setExpandedPlaceId(expandedPlaceId === place.id ? null : place.id)}
              categoryName={getCategoryName(place.category_id)}
              priceLabel={formatPrice(place.price_range)}
              checkbox={
                <input type="checkbox" checked={selectedPendingIds.includes(place.id)}
                  onChange={(e) => toggleInArray(setSelectedPendingIds, place.id, e.target.checked)}
                  className="rounded text-amber-400 focus:ring-amber-400 w-4 h-4 bg-slate-900 border-white/20 shrink-0" />
              }
              actions={
                <>
                  <button type="button" onClick={() => approvePlace(place.id)}
                    className="px-6 py-2.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full text-sm font-semibold hover:bg-emerald-500/30 transition cursor-pointer">
                    <Icon name="check" /> Onayla & Yayına Al
                  </button>
                  <button type="button" onClick={() => rejectPlace(place.id)}
                    className="px-6 py-2.5 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-full text-sm font-semibold hover:bg-rose-500/30 transition cursor-pointer">
                    <Icon name="x" /> Reddet
                  </button>
                </>
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState icon="sparkles" title="Bekleyen Mekan Yok" description="Tüm mekan onayları incelendi ve güncel." />
      )}
    </motion.div>
  )
}
