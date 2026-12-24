'use client'

import { Icon } from '@/components/ui/Icon'
import { Fragment } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RoleBadge } from '@/components/admin/RoleBadge'
import { AuditLogTab } from '@/components/admin/AuditLogTab'
import { ActivityTrendChart } from './ActivityTrendChart'
import { motionProps } from './constants'
import { PendingPlacesTab } from './tabs/PendingPlacesTab'
import { AllPlacesTab } from './tabs/AllPlacesTab'
import { MediaTab } from './tabs/MediaTab'
import { ReviewsTab } from './tabs/ReviewsTab'
import { UsersTab } from './tabs/UsersTab'
import { OwnershipTab } from './tabs/OwnershipTab'
import { ReportsTab } from './tabs/ReportsTab'
import { ClosedReportsTab } from './tabs/ClosedReportsTab'
import type { CurrentAdmin, TabId } from './types'
import { StatCard } from './ui'
import { useAdminPanel } from './useAdminPanel'

export type { CurrentAdmin }

export default function AdminTabs({ currentAdmin }: { currentAdmin: CurrentAdmin }) {
  const panel = useAdminPanel(currentAdmin)
  const {
    router, activeTab, setActiveTab, sidebarOpen, setSidebarOpen,
    mobileOpen, setMobileOpen, loading, reports, closedReports,
    dailySeries, stats, auditLog, auditLoading, setAuditLoaded,
    fetchData, fetchAuditLog, exportReportsToCSV, tabCount, visibleTabs,
  } = panel

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <div className="w-14 h-14 rounded-full border-4 border-amber-400/20 border-t-amber-400 animate-spin" />
        <p className="text-gray-400 font-medium">Yönetim verileri yükleniyor...</p>
      </div>
    )
  }

  /* ── Render ── */
  return (
    <div className="relative min-h-screen">
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 270 : 88 }}
        className={`${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} fixed left-0 top-0 h-screen z-50 bg-slate-950/95 backdrop-blur-xl border-r border-white/10 p-3 transition-transform flex flex-col justify-between`}
      >
        <div>
          <div className="flex items-center justify-between p-3 border-b border-white/10 mb-2">
            {sidebarOpen && (
              <div className="flex items-center gap-2">
                <span className="text-xl"><Icon name="building" /></span>
                <span className="text-base font-bold bg-gradient-to-r from-amber-400 to-amber-200 bg-clip-text text-transparent whitespace-nowrap">
                  Admin Panel
                </span>
              </div>
            )}
            <button type="button" onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden lg:inline-flex p-2 rounded-xl text-gray-400 hover:bg-white/10 hover:text-white transition cursor-pointer">
              {sidebarOpen ? '◀' : '▶'}
            </button>
            <button type="button" onClick={() => setMobileOpen(false)}
              className="lg:hidden text-gray-400 hover:text-white p-2 cursor-pointer"><Icon name="x" /></button>
          </div>

          <nav className="space-y-1.5 mt-3">
            {visibleTabs.map((tab, i) => {
              const isActive = activeTab === tab.id
              const count = tabCount(tab.id)
              const prev = visibleTabs[i - 1]
              const showDivider = tab.group === 'system' && prev?.group !== 'system'
              return (
                <Fragment key={tab.id}>
                  {showDivider && sidebarOpen && (
                    <div className="pt-3 pb-1">
                      <div className="border-t border-white/10 mb-2" />
                      <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold px-3">
                        Sistem
                      </div>
                    </div>
                  )}
                  <button type="button"
                    onClick={() => { setActiveTab(tab.id); setMobileOpen(false) }}
                    className={`w-full flex items-center gap-3.5 p-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'bg-amber-400/15 text-amber-300 border-l-4 border-amber-400 shadow-lg shadow-amber-400/10'
                        : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                    }`}
                  >
                    <span className="text-xl shrink-0"><Icon name={tab.icon} /></span>
                    {sidebarOpen && (
                      <>
                        <span className="flex-1 text-left whitespace-nowrap">{tab.label}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 font-bold ${tab.color}`}>
                          {count}
                        </span>
                      </>
                    )}
                  </button>
                </Fragment>
              )
            })}
          </nav>
        </div>

        {sidebarOpen && (
          <div className="p-3 border-t border-white/10 space-y-2">
            <button type="button" onClick={() => router.push('/')}
              className="w-full flex items-center gap-3 p-3 rounded-xl text-sm text-gray-400 hover:bg-white/5 hover:text-white transition cursor-pointer">
              <span className="text-lg"><Icon name="home" /></span><span>Ana Sayfaya Dön</span>
            </button>
          </div>
        )}
      </motion.aside>

      {/* Main */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-[270px]' : 'lg:ml-[88px]'}`}>
        <div className="lg:hidden p-4 flex items-center justify-between border-b border-white/10 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
          <button type="button" onClick={() => setMobileOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-white/10 text-gray-200 font-medium text-sm flex items-center gap-2 cursor-pointer">
            <Icon name="menu" /> Menü
          </button>
          <span className="font-bold text-gray-200 text-sm"><Icon name="wrench" /> Admin</span>
        </div>

        <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div className="space-y-2">
              <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                Yönetim & Denetim Paneli
              </h1>
              <p className="text-sm text-gray-400 flex flex-wrap items-center gap-2">
                <span><Icon name="calendar" /> {new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                <span className="text-gray-600">•</span>
                <span className="text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Canlı Sistem
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-3 pr-3 md:pr-4 md:border-r md:border-white/10">
                <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300 flex items-center justify-center font-bold text-sm">
                  {(currentAdmin.username?.[0] || 'A').toUpperCase()}
                </div>
                <div className="hidden sm:block">
                  <div className="text-sm font-bold text-white leading-tight">
                    {currentAdmin.username || 'Yönetici'}
                  </div>
                  <RoleBadge role={currentAdmin.role} className="mt-0.5" />
                </div>
              </div>
              <button type="button" onClick={exportReportsToCSV}
                className="px-4 py-2 rounded-full bg-teal-500/15 border border-teal-500/40 text-xs sm:text-sm font-semibold text-teal-300 hover:bg-teal-500/25 transition flex items-center gap-1.5 cursor-pointer">
                <Icon name="download" /> CSV İndir
              </button>
              <button type="button" onClick={() => void fetchData(false)}
                className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm font-medium text-gray-200 hover:bg-white/15 hover:border-white/25 transition flex items-center gap-2 cursor-pointer">
                <Icon name="refresh" /> Yenile
              </button>
            </div>
          </header>

          {/* Chart */}
          <ActivityTrendChart
            data={dailySeries}
            onSelectCategory={(category) => {
              const tabMap: Record<typeof category, TabId> = {
                places: 'mekanlar',
                reviews: 'yorumlar',
                users: 'kullanicilar',
                reports: 'raporlar',
              }
              setActiveTab(tabMap[category])
            }}
          />

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
            <StatCard icon="pin" label="Toplam Mekan" value={stats.totalPlaces} accent="bg-indigo-500/20 text-indigo-300" />
            <StatCard icon="hourglass" label="Bekleyen Onay" value={stats.pendingCount} accent="bg-amber-500/20 text-amber-300" />
            <StatCard icon="users" label="Kullanıcı" value={stats.totalUsers} accent="bg-emerald-500/20 text-emerald-300" />
            <StatCard icon="alert" label="Aktif Rapor" value={reports.length} accent="bg-rose-500/20 text-rose-300" />
            <div className="col-span-2 lg:col-span-1">
              <StatCard icon="archive" label="Kapatılan Rapor" value={closedReports.length} accent="bg-teal-500/20 text-teal-300" />
            </div>
          </div>

          {/* Quick tabs (audit_log hariç) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {visibleTabs.filter((t) => t.id !== 'audit_log').map((tab) => (
              <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)}
                className={`p-2.5 rounded-xl text-[11px] font-semibold transition border cursor-pointer truncate ${
                  activeTab === tab.id
                    ? 'bg-amber-400/20 border-amber-400/50 text-amber-300'
                    : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                }`}
                title={tab.label}
              >
                <Icon name={tab.icon} /> {tab.label} ({tabCount(tab.id)})
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="glass-panel rounded-3xl p-5 md:p-8 border border-white/10 shadow-2xl">
            <AnimatePresence mode="wait">

              {activeTab === 'mekanlar' && <PendingPlacesTab key="mekanlar" panel={panel} />}

              {activeTab === 'tum_mekanlar' && <AllPlacesTab key="tum_mekanlar" panel={panel} />}

              {activeTab === 'medya' && <MediaTab key="medya" panel={panel} />}

              {activeTab === 'yorumlar' && <ReviewsTab key="yorumlar" panel={panel} />}

              {activeTab === 'kullanicilar' && <UsersTab key="kullanicilar" panel={panel} />}

              {activeTab === 'sahiplik' && <OwnershipTab key="sahiplik" panel={panel} />}

              {activeTab === 'raporlar' && <ReportsTab key="raporlar" panel={panel} />}

              {activeTab === 'kapatilan_raporlar' && <ClosedReportsTab key="kapatilan_raporlar" panel={panel} />}

              {activeTab === 'audit_log' && (
                <motion.div key="audit_log" {...motionProps}>
                  <AuditLogTab
                    entries={auditLog}
                    loading={auditLoading}
                    onRefresh={() => { setAuditLoaded(false); void fetchAuditLog() }}
                  />
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
