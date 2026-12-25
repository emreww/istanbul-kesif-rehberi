'use client'

import { useEffect } from 'react'
import {
  TrainFront,
  ChevronLeft,
  ChevronRight,
  Loader2,
  TriangleAlert,
} from 'lucide-react'
import { RoutePanel } from '@/components/route/RoutePanel'
import { ROUTE_CSS } from '@/components/route/constants'
import { useRoutePlanner } from '@/components/route/useRoutePlanner'
import { SAMPLE_ROUTES } from '@/components/route/samples'
import type { CategoryItem } from '@/components/route/types'

export default function RoutePlannerView({
  initialCategories,
  sampleSlug,
}: {
  initialCategories: CategoryItem[] | null
  /** /rota?ornek=... ile gelen hazır rota */
  sampleSlug?: string
}) {
  const planner = useRoutePlanner(initialCategories)
  const { loadSample } = planner

  useEffect(() => {
    const sample = SAMPLE_ROUTES.find((item) => item.slug === sampleSlug)
    if (sample) void loadSample(sample.placeIds, sample.mode)
  }, [sampleSlug, loadSample])

  const { selectedCategoryId, isSidebarOpen, setIsSidebarOpen, isRoutingLoading, routeResult, mapContainerRef, mapStatus, retryMap, selectedCategoryObj, categoryPlaces } = planner

  return (
    <div className="relative w-full h-[calc(100dvh-64px)] overflow-hidden bg-[var(--color-ink-950)] text-gray-100 flex flex-col md:flex-row">
      <style>{ROUTE_CSS}</style>

      <RoutePanel planner={planner} />

      {/* DESKTOP PANEL AÇ/KAPA BUTONU */}
      <button
        type="button"
        onClick={() => setIsSidebarOpen((prev) => !prev)}
        className="hidden md:flex my-auto -ml-3 z-30 h-11 w-7 bg-[var(--color-ink-900)] text-gray-300 hover:text-white rounded-r-xl border border-white/15 items-center justify-center transition shrink-0 cursor-pointer"
        title={isSidebarOpen ? 'Paneli gizle' : 'Paneli göster'}
        aria-label={isSidebarOpen ? 'Paneli gizle' : 'Paneli göster'}
      >
        {isSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>

      {/* HARİTA */}
      <div className="flex-1 h-full w-full relative z-10">
        <div ref={mapContainerRef} className="w-full h-full" />

        {mapStatus !== 'ready' && (
          <div
            role={mapStatus === 'error' ? 'alert' : 'status'}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-ink-900 px-6 text-center"
          >
            {mapStatus === 'loading' ? (
              <>
                <Loader2 aria-hidden="true" className="h-6 w-6 animate-spin text-secondary-300" />
                <p className="text-sm text-slate-200">Harita yükleniyor</p>
              </>
            ) : (
              <>
                <p className="text-slate-100">Harita yüklenemedi. Bağlantını kontrol et.</p>
                <button type="button" onClick={retryMap} className="btn-secondary">Tekrar dene</button>
              </>
            )}
          </div>
        )}

        <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-1.5 pointer-events-none">
          <div className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-gray-100 border border-white/15 flex items-center gap-2 pointer-events-auto bg-[var(--color-ink-950)]/90">
            <span
              className={`w-2 h-2 rounded-full ${
                selectedCategoryId ? 'bg-secondary-400' : 'bg-gray-500'
              }`}
            />
            <span>
              {selectedCategoryId
                ? `${categoryPlaces.length} Mekan (${selectedCategoryObj?.name || 'Kategori'})`
                : 'Kategori seçilmedi'}
            </span>
          </div>

          {isRoutingLoading && (
            <div className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-secondary-300 border border-secondary-400/35 flex items-center gap-1.5 pointer-events-auto bg-[var(--color-ink-950)]/90">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-secondary-300" />
              <span>Rota hesaplanıyor...</span>
            </div>
          )}

          {!isRoutingLoading && routeResult?.approximate && (
            <div className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-secondary-300 border border-white/15 flex items-center gap-1.5 pointer-events-auto bg-[var(--color-ink-950)]/90">
              <TriangleAlert className="w-3.5 h-3.5 text-secondary-300" />
              <span>Yol verisine ulaşılamadı, kuş uçuşu gösteriliyor</span>
            </div>
          )}

          {!isRoutingLoading && routeResult && !routeResult.approximate && routeResult.mode === 'transit' && (
            <div className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-secondary-200 border border-secondary-400/35 flex items-center gap-1.5 pointer-events-auto bg-[var(--color-ink-950)]/90">
              <TrainFront className="w-3.5 h-3.5 text-secondary-300" />
              <span>Toplu taşıma süresi tahminidir</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
