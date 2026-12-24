'use client'

import { Icon } from '@/components/ui/Icon'
import { motion } from 'framer-motion'
import { motionProps } from '../constants'
import { SectionHeader, EmptyState, Badge, BulkBar } from '../ui'
import type { AdminPanel } from '../useAdminPanel'

export function ReviewsTab({ panel }: { panel: AdminPanel }) {
  const {
    bulkLoading, allReviews, selectedReviewIds, setSelectedReviewIds, toggleInArray, toggleAll, deleteReview, bulkDeleteReviews,
  } = panel

  return (
    <motion.div {...motionProps} className="space-y-4">
      <SectionHeader title="Yorum Yönetimi" subtitle="Kullanıcıların yaptığı en son yorumlar" badge={`${allReviews.length} yorum`} />
      {allReviews.length > 0 && (
        <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer font-semibold">
            <input type="checkbox"
              checked={selectedReviewIds.length === allReviews.length && allReviews.length > 0}
              onChange={(e) => toggleAll(setSelectedReviewIds, allReviews.map((r) => r.id), e.target.checked)}
              className="rounded text-amber-400 focus:ring-amber-400 w-4 h-4 bg-slate-900 border-white/20" />
            <span>Tümünü Seç ({allReviews.length})</span>
          </label>
        </div>
      )}
      <BulkBar count={selectedReviewIds.length}>
        <button type="button" onClick={bulkDeleteReviews} disabled={bulkLoading}
          className="px-3.5 py-1.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-bold hover:bg-rose-500 hover:text-white transition disabled:opacity-50 cursor-pointer">
          <Icon name="trash" /> Seçilenleri Sil ({selectedReviewIds.length})
        </button>
      </BulkBar>

      {allReviews.length > 0 ? (
        <div className="space-y-3">
          {allReviews.map((review) => (
            <div key={review.id}
              className="border border-white/10 rounded-2xl p-4 bg-white/[0.03] hover:bg-white/[0.06] transition flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-start gap-3 flex-1">
                <input type="checkbox" checked={selectedReviewIds.includes(review.id)}
                  onChange={(e) => toggleInArray(setSelectedReviewIds, review.id, e.target.checked)}
                  className="rounded text-amber-400 focus:ring-amber-400 w-4 h-4 bg-slate-900 border-white/20 mt-1 shrink-0" />
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="warning"><Icon name="star" /> {review.rating} Puan</Badge>
                    <span className="text-xs text-gray-400"><Icon name="calendar" /> {new Date(review.created_at).toLocaleDateString('tr-TR')}</span>
                  </div>
                  <p className="text-sm text-gray-200 font-medium leading-relaxed">{review.comment}</p>
                  <div className="text-[11px] font-mono text-gray-500 truncate">
                    User: {review.user_id?.slice(0, 10)}... • Place: {review.place_id?.slice(0, 10)}...
                  </div>
                </div>
              </div>
              <button type="button" onClick={() => deleteReview(review.id)}
                className="px-4 py-2 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 text-xs font-semibold hover:bg-rose-500/25 transition cursor-pointer shrink-0">
                <Icon name="trash" /> Sil
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="message" title="Yorum Yok" description="Kayıtlı yorum bulunamadı." />
      )}
    </motion.div>
  )
}
