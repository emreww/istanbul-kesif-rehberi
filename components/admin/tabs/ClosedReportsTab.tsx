'use client'

import { Icon } from '@/components/ui/Icon'
import { motion } from 'framer-motion'
import { motionProps } from '../constants'
import { SectionHeader, EmptyState, Badge, FilterPills } from '../ui'
import type { AdminPanel } from '../useAdminPanel'

export function ClosedReportsTab({ panel }: { panel: AdminPanel }) {
  const {
    allProfiles, closedReportTypeFilter, setClosedReportTypeFilter, searchClosedReports, setSearchClosedReports, reopenReport, deleteReportPermanently, filteredClosedReports,
  } = panel

  return (
    <motion.div {...motionProps} className="space-y-4">
      <SectionHeader title="Kapatılan & Arşivlenen Raporlar" subtitle="Daha önce incelenip çözümlenen rapor geçmişi" badge={`${filteredClosedReports.length} arşiv`}
        action={<input type="text" value={searchClosedReports} onChange={(e) => setSearchClosedReports(e.target.value)}
          placeholder="Kapatılan raporlarda ara..." className="input-field w-full sm:w-72" />} />

      <FilterPills accent="teal" value={closedReportTypeFilter} onChange={setClosedReportTypeFilter}
        options={[
          { id: 'all', label: 'Tümü' },
          { id: 'place', label: 'Mekan' },
          { id: 'review', label: 'Yorum' },
          { id: 'user', label: 'Kullanıcı' },
        ]} />

      {filteredClosedReports.length > 0 ? (
        <div className="space-y-3">
          {filteredClosedReports.map((report) => {
            const reportedUser = allProfiles.find((p) => p.id === report.reported_user_id)
            return (
              <div key={report.id} className="border border-white/10 rounded-2xl p-5 bg-white/[0.02] hover:bg-white/[0.04] transition">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="info">
                      {report.report_type === 'place' ? 'Mekan' : report.report_type === 'review' ? 'Yorum' : 'Kullanıcı'}
                    </Badge>
                    <span className="text-xs font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded">ID: {report.id?.slice(0, 8)}</span>
                    <Badge variant="success"><Icon name="check" /> Kapatıldı</Badge>
                    {report.closed_at && (
                      <span className="text-xs text-gray-400">• {new Date(report.closed_at).toLocaleDateString('tr-TR')}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button type="button" onClick={() => reopenReport(report.id)}
                      className="px-3.5 py-1.5 bg-amber-500/15 text-amber-300 border border-amber-500/30 rounded-full text-xs font-semibold hover:bg-amber-500/25 transition cursor-pointer">
                      <Icon name="refresh" /> Geri Aç
                    </button>
                    <button type="button" onClick={() => deleteReportPermanently(report.id)}
                      className="px-3.5 py-1.5 bg-rose-500/15 text-rose-300 border border-rose-500/30 rounded-full text-xs font-semibold hover:bg-rose-500/25 transition cursor-pointer">
                      <Icon name="trash" /> Sil
                    </button>
                  </div>
                </div>
                <div className="mt-3 p-3.5 bg-black/20 rounded-xl border border-white/5">
                  <div className="text-[11px] text-gray-400 mb-1 uppercase tracking-wide">Şikayet Nedeni</div>
                  <p className="text-sm text-gray-300">"{report.reason}"</p>
                </div>
                <div className="text-[11px] text-gray-500 mt-3 flex flex-wrap gap-4 font-mono">
                  {report.report_type === 'place' && report.place_id && <span>Mekan ID: {report.place_id}</span>}
                  {report.report_type === 'review' && report.review_id && <span>Yorum ID: {report.review_id}</span>}
                  {report.report_type === 'user' && report.reported_user_id && (
                    <span>Kullanıcı: {reportedUser?.username || 'Bilinmeyen'} ({report.reported_user_id})</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <EmptyState icon="archive" title="Kapatılan Rapor Yok" description="Henüz kapatılmış veya arşivlenmiş bir şikayet bulunmuyor." />
      )}
    </motion.div>
  )
}
