'use client'

import { Icon } from '@/components/ui/Icon'
import { motion } from 'framer-motion'
import { motionProps } from '../constants'
import { SectionHeader, EmptyState, Badge } from '../ui'
import type { AdminPanel } from '../useAdminPanel'

export function OwnershipTab({ panel }: { panel: AdminPanel }) {
  const {
    searchOwnership, setSearchOwnership, approveOwnership, rejectOwnership, filteredOwnershipRequests,
  } = panel

  return (
    <motion.div {...motionProps} className="space-y-4">
      <SectionHeader title="Mekan Sahiplik Talepleri" subtitle="İşletme sahiplerinin mekan sahiplenme başvuruları"
        action={<input type="text" value={searchOwnership} onChange={(e) => setSearchOwnership(e.target.value)}
          placeholder="Mekan veya kullanıcı ara..." className="input-field w-full sm:w-72" />} />

      {filteredOwnershipRequests.length > 0 ? (
        <div className="space-y-3">
          {filteredOwnershipRequests.map((request) => (
            <div key={request.id} className="border border-white/10 rounded-2xl p-5 bg-white/[0.03]">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <p className="font-bold text-lg text-white"><Icon name="building" /> {request.place_name || 'Bilinmeyen Mekan'}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Başvuran: <span className="text-amber-300 font-semibold">{request.username || 'Anonim'}</span>
                    <span className="mx-2">•</span>
                    {new Date(request.created_at).toLocaleDateString('tr-TR')}
                  </p>
                </div>
                <Badge variant={request.status === 'approved' ? 'success' : request.status === 'rejected' ? 'danger' : 'warning'}>
                  {request.status === 'pending' ? 'Bekliyor' : request.status === 'approved' ? 'Onaylandı' : 'Reddedildi'}
                </Badge>
              </div>
              {request.message && (
                <div className="mt-3 p-3 bg-white/5 rounded-xl border border-white/5 text-sm text-gray-300 italic">
                  <Icon name="message" /> "{request.message}"
                </div>
              )}
              {request.status === 'pending' && (
                <div className="flex gap-2 mt-4">
                  <button type="button" onClick={() => approveOwnership(request.id)}
                    className="px-5 py-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full text-xs font-semibold hover:bg-emerald-500/30 transition cursor-pointer">
                    <Icon name="check" /> Onayla
                  </button>
                  <button type="button" onClick={() => rejectOwnership(request.id)}
                    className="px-5 py-2 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-full text-xs font-semibold hover:bg-rose-500/30 transition cursor-pointer">
                    <Icon name="x" /> Reddet
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="building" title="Sahiplik Talebi Yok" description="İncelenecek sahiplik talebi bulunmuyor." />
      )}
    </motion.div>
  )
}
