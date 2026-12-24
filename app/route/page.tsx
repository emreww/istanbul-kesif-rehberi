'use client'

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

export default function RoutePlannerPage() {
  const planner = useRoutePlanner()
  const { selectedCategoryId, isSidebarOpen, setIsSidebarOpen, isRoutingLoading, routeResult, mapContainerRef, selectedCategoryObj, categoryPlaces } = planner

  return (
    <div className="relative w-full h-[calc(100dvh-64px)] overflow-hidden bg-[var(--color-ink-950)] text-gray-100 flex flex-col md:flex-row">
      <style>{ROUTE_CSS}</style>

      <RoutePanel planner={planner} />

      {/* DESKTOP PANEL AÇ/KAPA BUTONU */}
      <button
        type="button"
        onClick={() => setIsSidebarOpen((prev) => !prev)}
        className="hidden md:flex my-auto -ml-3 z-30 h-11 w-7 bg-[var(--color-ink-900)] text-gray-300 hover:text-primary-300 rounded-r-xl border border-white/15 items-center justify-center shadow-lg transition shrink-0 cursor-pointer"
        title={isSidebarOpen ? 'Paneli Gizle' : 'Paneli Göster'}
        aria-label={isSidebarOpen ? 'Paneli Gizle' : 'Paneli Göster'}
      >
        {isSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>

      {/* HARİTA */}
      <div className="flex-1 h-full w-full relative z-10">
        <div ref={mapContainerRef} className="w-full h-full" />

        <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-1.5 pointer-events-none">
          <div className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold text-gray-100 border border-white/15 shadow-lg flex items-center gap-2 pointer-events-auto bg-[var(--color-ink-950)]/90 backdrop-blur-md">
            <span
              className={`w-2 h-2 rounded-full ${
                selectedCategoryId ? 'bg-secondary-400 animate-pulse' : 'bg-gray-500'
              }`}
            />
            <span>
              {selectedCategoryId
                ? `${categoryPlaces.length} Mekan (${selectedCategoryObj?.name || 'Kategori'})`
                : 'Kategori Seçilmedi'}
            </span>
          </div>

          {isRoutingLoading && (
            <div className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold text-primary-300 border border-primary-400/35 shadow-lg flex items-center gap-1.5 pointer-events-auto bg-[var(--color-ink-950)]/90 backdrop-blur-md">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary-400" />
              <span>Rota Hesaplanıyor...</span>
            </div>
          )}

          {!isRoutingLoading && routeResult?.approximate && (
            <div className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold text-gold-200 border border-gold-400/35 shadow-lg flex items-center gap-1.5 pointer-events-auto bg-[var(--color-ink-950)]/90 backdrop-blur-md">
              <TriangleAlert className="w-3.5 h-3.5 text-gold-300" />
              <span>Yol verisine ulaşılamadı, kuş uçuşu gösteriliyor</span>
            </div>
          )}

          {!isRoutingLoading && routeResult && !routeResult.approximate && routeResult.mode === 'transit' && (
            <div className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold text-secondary-200 border border-secondary-400/35 shadow-lg flex items-center gap-1.5 pointer-events-auto bg-[var(--color-ink-950)]/90 backdrop-blur-md">
              <TrainFront className="w-3.5 h-3.5 text-secondary-300" />
              <span>Toplu taşıma süresi tahminidir</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
