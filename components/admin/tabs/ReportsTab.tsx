'use client'

import { Icon } from '@/components/ui/Icon'
import { motion } from 'framer-motion'
import { motionProps } from '../constants'
import { SectionHeader, EmptyState, Badge, BulkBar, FilterPills } from '../ui'
import type { AdminPanel } from '../useAdminPanel'

export function ReportsTab({ panel }: { panel: AdminPanel }) {
  const {
    bulkLoading, allProfiles, reportTypeFilter, setReportTypeFilter, selectedReportIds, setSelectedReportIds, searchReports, setSearchReports, toggleInArray, toggleAll, closeReport, bulkCloseReports, banUser, filteredReports,
  } = panel

  return (
    <motion.div {...motionProps} className="space-y-4">
      <SectionHeader title="Aktif Şikayet Raporları" subtitle="İnceleme ve müdahale bekleyen açık şikayetler" badge={`${filteredReports.length} aktif`}
        action={<input type="text" value={searchReports} onChange={(e) => setSearchReports(e.target.value)}
          placeholder="Rapor ID, sebep veya tip ara..." className="input-field w-full sm:w-72" />} />

      <FilterPills accent="rose" value={reportTypeFilter} onChange={setReportTypeFilter}
        options={[
          { id: 'all', label: 'Tümü' },
          { id: 'place', label: 'Mekan' },
          { id: 'review', label: 'Yorum' },
          { id: 'user', label: 'Kullanıcı' },
        ]} />

      {filteredReports.length > 0 && (
        <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer font-semibold">
            <input type="checkbox"
              checked={selectedReportIds.length === filteredReports.length && filteredReports.length > 0}
              onChange={(e) => toggleAll(setSelectedReportIds, filteredReports.map((r) => r.id), e.target.checked)}
              className="rounded text-amber-400 focus:ring-amber-400 w-4 h-4 bg-slate-900 border-white/20" />
            <span>Tümünü Seç ({filteredReports.length})</span>
          </label>
        </div>
      )}
      <BulkBar count={selectedReportIds.length}>
        <button type="button" onClick={bulkCloseReports} disabled={bulkLoading}
          className="px-3.5 py-1.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/40 text-xs font-bold hover:bg-teal-500 hover:text-white transition disabled:opacity-50 cursor-pointer">
          <Icon name="archive" /> Kapat ({selectedReportIds.length})
        </button>
      </BulkBar>

      {filteredReports.length > 0 ? (
        <div className="space-y-3">
          {filteredReports.map((report) => {
            const reportedUser = allProfiles.find((p) => p.id === report.reported_user_id)
            return (
              <div key={report.id}
                className="border border-rose-500/20 rounded-2xl p-5 bg-gradient-to-br from-rose-950/20 to-slate-900/60 shadow-lg">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <input type="checkbox" checked={selectedReportIds.includes(report.id)}
                      onChange={(e) => toggleInArray(setSelectedReportIds, report.id, e.target.checked)}
                      className="rounded text-amber-400 focus:ring-amber-400 w-4 h-4 bg-slate-900 border-white/20 shrink-0" />
                    <Badge variant="danger">
                      {report.report_type === 'place' ? 'Mekan' : report.report_type === 'review' ? 'Yorum' : 'Kullanıcı'}
                    </Badge>
                    <span className="text-xs font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded">ID: {report.id?.slice(0, 8)}</span>
                    <span className="text-xs text-gray-400"><Icon name="clock" /> {new Date(report.created_at || Date.now()).toLocaleDateString('tr-TR')}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {report.report_type === 'user' && report.reported_user_id && (
                      <button type="button"
                        onClick={async () => {
                          const banned = await banUser(report.reported_user_id!)
                          if (banned) await closeReport(report.id)
                        }}
                        className="px-3.5 py-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-full text-xs font-semibold hover:bg-rose-500/30 transition cursor-pointer">
                        <Icon name="ban" /> Banla & Kapat
                      </button>
                    )}
                    <button type="button" onClick={() => closeReport(report.id)}
                      className="px-4 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full text-xs font-semibold hover:bg-emerald-500/30 transition cursor-pointer">
                      <Icon name="archive" /> Kapat & Arşivle
                    </button>
                  </div>
                </div>
                <div className="mt-3 p-3.5 bg-white/5 rounded-xl border border-white/5">
                  <div className="text-[11px] text-gray-400 mb-1 uppercase tracking-wide">Şikayet Nedeni</div>
                  <p className="text-sm text-gray-200 font-medium">"{report.reason}"</p>
                </div>
                <div className="text-xs text-gray-400 mt-3 flex flex-wrap gap-4">
                  {report.report_type === 'place' && report.place_id && (
                    <span>Mekan ID: <strong className="text-gray-300 font-mono">{report.place_id}</strong></span>
                  )}
                  {report.report_type === 'review' && report.review_id && (
                    <span>Yorum ID: <strong className="text-gray-300 font-mono">{report.review_id}</strong></span>
                  )}
                  {report.report_type === 'user' && report.reported_user_id && (
                    <span>Hedef: <strong className="text-amber-300">{reportedUser?.username || 'Bilinmeyen'}</strong></span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <EmptyState icon="success" title="Aktif Şikayet Yok" description="İncelenmesi gereken açık rapor bulunmuyor." />
      )}
    </motion.div>
  )
}
