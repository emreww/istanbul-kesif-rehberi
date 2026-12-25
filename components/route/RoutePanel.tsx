'use client'

import { SAMPLE_ROUTES } from './samples'
import { Icon } from '@/components/ui/Icon'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Compass,
  Car,
  Footprints,
  TrainFront,
  MapPin,
  Zap,
  Search,
  X,
  ChevronUp,
  ChevronDown,
  Star,
  Navigation,
  ArrowRight,
  Loader2,
  Flag,
} from 'lucide-react'
import { ratingText } from '@/lib/rating'
import { MODE_META } from './constants'
import { formatDuration, formatDistance } from './geometry'
import type { TravelMode } from './types'
import type { RoutePlanner } from './useRoutePlanner'

/** Sol (mobilde alt) panel: ulaşım türü, kategori ve durak listesi. */
export function RoutePanel({ planner }: { planner: RoutePlanner }) {
  const {
    categories, selectedCategoryId, setSelectedCategoryId, loadingPlaces, loadingCategories,
    selectedStops, setSelectedStops, activeStopIndex, setActiveStopIndex, searchQuery,
    setSearchQuery, travelMode, setTravelMode, isSidebarOpen, setIsSidebarOpen,
    userLocation, isLocating, startFromUser, setStartFromUser, isRoutingLoading,
    routeResult, handleGetUserLocation, handleAddStop, selectedCategoryObj, categoryPlaces,
    routePoints, handleSortByProximity, handleRemoveStop, handleMoveStop, handleFocusPlace,
    handleOpenInGoogleMaps, getLegBeforeStop, hasRoute, loadSample, sampleError, categoriesError, placesError, retryCategories, retryPlaces } = planner

  return (
    <div
      className={`fixed md:relative inset-x-0 bottom-0 z-30 transition-all duration-200 flex flex-col bg-[var(--color-ink-950)]/95 border-t md:border-t-0 md:border-r border-white/10 ${
        isSidebarOpen
          ? 'h-[80dvh] md:h-full w-full md:w-[420px] lg:w-[460px]'
          : 'h-14 md:h-full w-full md:w-0 md:overflow-hidden'
      }`}
    >
      {/* Panel Header & Mobil Tutamaç */}
      <div
        className="relative z-10 p-3.5 md:p-4 border-b border-white/10 bg-[var(--color-ink-900)]/75 cursor-pointer md:cursor-default"
        onClick={() => {
          if (typeof window !== 'undefined' && window.innerWidth < 768) {
            setIsSidebarOpen((prev) => !prev)
          }
        }}
      >
        <div className="w-12 h-1.5 bg-white/15 rounded-full mx-auto mb-2.5 md:hidden" />

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-secondary-500/15 border border-secondary-400/35 flex items-center justify-center text-secondary-300">
              <Compass className="w-4 h-4" strokeWidth={2} />
            </div>
            <div>
              <h1 className="font-semibold text-lg md:text-xl text-white leading-none">
                Rota planlayıcı
              </h1>
            </div>
            {selectedStops.length > 0 && (
              <span className="md:hidden px-2 py-0.5 rounded-full bg-secondary-500/20 text-secondary-300 border border-secondary-400/35 text-xs font-semibold">
                {selectedStops.length} Durak
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/kesfet"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-secondary-300 hover:text-white transition"
            >
              <span>Mekanlar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              aria-label={isSidebarOpen ? 'Paneli kapat' : 'Paneli aç'}
              className="md:hidden text-gray-400 hover:text-white p-1"
              onClick={(e) => {
                e.stopPropagation()
                setIsSidebarOpen((prev) => !prev)
              }}
            >
              {isSidebarOpen ? <X className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Seyahat Modu & Konum Araçları */}
        <div
          className={`${isSidebarOpen ? 'block' : 'hidden md:block'}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="grid grid-cols-3 gap-1 bg-[var(--color-ink-950)] p-1 rounded-full border border-white/10 mb-3">
            {(
              [
                { mode: 'driving', Icon: Car },
                { mode: 'walking', Icon: Footprints },
                { mode: 'transit', Icon: TrainFront },
              ] as { mode: TravelMode; Icon: typeof Car }[]
            ).map(({ mode, Icon }) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTravelMode(mode)}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  travelMode === mode
                    ? 'bg-white/20 text-white font-semibold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={2} />
                <span>{MODE_META[mode].label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleGetUserLocation}
              disabled={isLocating}
              className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition border cursor-pointer ${
                userLocation
                  ? 'bg-secondary-500/15 text-secondary-200 border-secondary-400/35'
                  : 'bg-[var(--color-ink-950)] text-gray-300 border-white/10 hover:border-white/35'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" strokeWidth={2} />
              <span>{isLocating ? 'Konum...' : userLocation ? 'Konum aktif' : 'Konum bul'}</span>
            </button>

            {userLocation && (
              <button
                type="button"
                onClick={() => setStartFromUser((v) => !v)}
                title="Rotayı bulunduğum konumdan başlat"
                className={`py-1.5 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition border cursor-pointer ${
                  startFromUser
                    ? 'bg-secondary-500/25 text-secondary-200 border-secondary-400/50'
                    : 'bg-[var(--color-ink-950)] text-gray-300 border-white/10 hover:border-secondary-400/40'
                }`}
              >
                <Flag className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Konumdan başla</span>
              </button>
            )}

            {selectedStops.length >= 2 && (
              <button
                type="button"
                onClick={handleSortByProximity}
                className="py-1.5 px-3 rounded-full text-xs font-semibold bg-secondary-500/15 text-secondary-300 border border-white/15 hover:bg-gold-500/25 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Akıllı sırala</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Panel Gövdesi */}
      {isSidebarOpen && (
        <>
          {/* Kategori Seçimi ve Kategori İçi Arama */}
          <div className="relative z-10 p-3.5 md:p-4 border-b border-white/10 space-y-2.5">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                Kategori seçin
              </label>
              <select
                value={selectedCategoryId ?? ''}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : null
                  setSelectedCategoryId(val)
                  setSearchQuery('')
                }}
                disabled={loadingCategories}
                className="input-field cursor-pointer"
              >
                <option value="">
                  {loadingCategories
                    ? 'Kategoriler yükleniyor...'
                    : 'Kategori seç'}
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {categoriesError && (
                <p role="alert" className="mt-2 text-sm text-slate-200">
                  Kategoriler yüklenemedi.{' '}
                  <button type="button" onClick={retryCategories} className="font-semibold text-white underline underline-offset-4">
                    Tekrar dene
                  </button>
                </p>
              )}
            </div>

            {selectedCategoryId && (
              <div className="relative">
                <Search
                  className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.8}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`${selectedCategoryObj?.name || 'Kategori'} içinde ara...`}
                  className="input-field !pl-10 !pr-9"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Aramayı temizle"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="relative z-10 flex-1 overflow-y-auto p-3.5 md:p-4 space-y-4">
            {!selectedCategoryId ? (
              selectedStops.length === 0 && (
                <div>
                  <h2 className="font-semibold text-lg text-white">Örnek rotalar</h2>
                  <p className="mt-1 text-sm text-slate-300">Birini aç ya da yukarıdan kategori seçip kendi duraklarını ekle.</p>
                  <ul className="mt-3 space-y-2">
                    {SAMPLE_ROUTES.map((sample) => (
                      <li key={sample.title}>
                        <button
                          type="button"
                          onClick={() => loadSample(sample.placeIds, sample.mode)}
                          className="w-full rounded-card border border-white/15 bg-white/[0.07] p-4 text-left transition-colors hover:border-white/35 hover:bg-white/[0.12]"
                        >
                          <span className="block font-semibold text-white">{sample.title}</span>
                          <span className="mt-1 block text-sm text-slate-300">{sample.stops}</span>
                          <span className="mt-2 block text-sm text-secondary-200">
                            <Icon name={MODE_META[sample.mode].icon} /> {MODE_META[sample.mode].label}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {sampleError && (
                    <p role="alert" className="mt-3 text-sm text-red-300">Rota açılamadı. Bağlantını kontrol edip tekrar dene.</p>
                  )}
                </div>
              )
            ) : placesError ? (
              <div role="alert" className="card-static p-5 text-center">
                <p className="text-sm text-slate-200">{selectedCategoryObj?.name} mekanları yüklenemedi.</p>
                <button type="button" onClick={retryPlaces} className="btn-secondary btn-sm mt-3">Tekrar dene</button>
              </div>
            ) : loadingPlaces ? (
              <div className="text-center py-8 text-xs text-gray-400 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 text-secondary-300 animate-spin" />
                <span>{selectedCategoryObj?.name || 'Kategori'} mekanları yükleniyor...</span>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between text-xs text-gray-400 font-semibold mb-2 px-1">
                  <span className="inline-flex items-center gap-1.5 text-gray-200">
                    <MapPin className="w-3.5 h-3.5 text-secondary-300" strokeWidth={2} />
                    <span>
                      {selectedCategoryObj?.name} ({categoryPlaces.length})
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategoryId(null)
                      setSearchQuery('')
                    }}
                    className="text-gray-400 hover:text-white transition cursor-pointer"
                  >
                    Kategoriyi kapat
                  </button>
                </div>

                {categoryPlaces.length === 0 ? (
                  <div className="glass-card text-center py-6 px-3 text-xs text-gray-400">
                    Bu kategoride kayıtlı mekan bulunamadı.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    <AnimatePresence initial={false}>
                      {categoryPlaces.map((place) => {
                        const isAdded = selectedStops.some((s) => s.place.id === place.id)
                        return (
                          <motion.div
                            key={place.id}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="p-2.5 bg-[var(--color-ink-900)]/80 hover:bg-[var(--color-ink-900)] border border-white/10 hover:border-white/35 rounded-2xl transition flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs md:text-sm font-semibold text-white truncate">
                                {place.name}
                              </p>
                              <p className="text-xs text-gray-400 truncate flex items-center gap-1 mt-0.5">
                                <Star className="w-3 h-3 text-gold-400 fill-gold-400 inline shrink-0" />
                                <span className="text-secondary-300 font-medium">
                                  {ratingText(place.average_rating)}
                                </span>
                                {place.district && place.district !== 'Diğer' ? (
                                  <span>• {place.district}</span>
                                ) : null}
                                {place.address ? <span>• {place.address}</span> : null}
                                {typeof place.distanceFromUser === 'number' && (
                                  <span className="text-secondary-300 font-semibold">
                                    • {place.distanceFromUser.toFixed(1)} km
                                  </span>
                                )}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={isAdded}
                              onClick={() => handleAddStop(place)}
                              className={`px-3 py-1 rounded-full text-xs font-semibold transition shrink-0 ${
                                isAdded
                                  ? 'bg-secondary-500/15 text-secondary-300 border border-secondary-400/30 cursor-default'
                                  : 'bg-secondary-500/15 hover:bg-primary-500 text-secondary-300 hover:text-white border border-secondary-400/35 cursor-pointer'
                              }`}
                            >
                              {isAdded ? 'Eklendi' : '+ Ekle'}
                            </button>
                          </motion.div>
                        )
                      })}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            )}

            {/* Seçili Rota Durakları */}
            {selectedStops.length > 0 && (
              <div className="pt-3 border-t border-white/10">
                <div className="flex items-center justify-between text-xs text-gray-400 font-semibold mb-2 px-1">
                  <span>ROTADAKİ DURAKLAR ({selectedStops.length})</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStops([])
                      setActiveStopIndex(null)
                    }}
                    className="text-red-400 hover:text-red-300 transition cursor-pointer"
                  >
                    Temizle
                  </button>
                </div>

                <div className="space-y-1">
                  {selectedStops.map((stop, idx) => {
                    const leg = getLegBeforeStop(idx)
                    return (
                      <div key={stop.id}>
                        {leg && routeResult && (
                          <div className="flex items-center gap-2 pl-[11px] py-1 text-xs font-semibold text-secondary-300">
                            <span className="block w-px h-4 bg-secondary-400/40" />
                            <span>
                              <Icon name={MODE_META[routeResult.mode].icon} /> {formatDistance(leg.distanceKm)} ·{' '}
                              {formatDuration(leg.durationMin)}
                              {startFromUser && userLocation && idx === 0 ? ' · konumunuzdan' : ''}
                            </span>
                          </div>
                        )}

                        <motion.div
                          layout
                          className={`p-2.5 md:p-3 rounded-2xl border transition-all ${
                            activeStopIndex === idx
                              ? 'bg-secondary-500/15 border-secondary-400/45'
                              : 'bg-[var(--color-ink-900)]/85 border-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-6 rounded-full bg-ink-700 text-white font-bold text-xs flex items-center justify-center shrink-0">
                              {idx + 1}
                            </div>

                            <div
                              className="flex-1 min-w-0 cursor-pointer"
                              onClick={() =>
                                handleFocusPlace(stop.place.latitude, stop.place.longitude, idx)
                              }
                            >
                              <h4 className="text-xs md:text-sm font-semibold text-white truncate">
                                {stop.place.name}
                              </h4>
                              <p className="text-xs text-gray-400 truncate">
                                {stop.place.address}
                              </p>
                            </div>

                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                aria-label="Yukarı taşı"
                                disabled={idx === 0}
                                onClick={() => handleMoveStop(idx, 'up')}
                                className="p-1 text-gray-400 hover:text-white disabled:opacity-20 cursor-pointer"
                              >
                                <ChevronUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Aşağı taşı"
                                disabled={idx === selectedStops.length - 1}
                                onClick={() => handleMoveStop(idx, 'down')}
                                className="p-1 text-gray-400 hover:text-white disabled:opacity-20 cursor-pointer"
                              >
                                <ChevronDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Durağı çıkar"
                                onClick={() => handleRemoveStop(idx)}
                                className="p-1 text-gray-400 hover:text-red-400 ml-1 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {hasRoute && (
            <div className="relative z-10 p-3.5 md:p-4 border-t border-white/10 bg-[var(--color-ink-900)]/90">
              <div
                className={`flex items-center justify-between mb-3 bg-[var(--color-ink-950)] p-3 rounded-2xl border border-white/10 text-xs transition-opacity ${
                  isRoutingLoading ? 'opacity-60' : 'opacity-100'
                }`}
              >
                <div>
                  <span className="text-gray-400">
                    Toplam Mesafe{routeResult?.approximate ? ' (kuş uçuşu)' : ''}
                  </span>
                  <p className="font-bold text-white text-sm mt-0.5">
                    {routeResult ? formatDistance(routeResult.distanceKm) : '...'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-gray-400">
                    Tahmini Süre ({selectedStops.length > 0 ? routePoints.length - 1 : 0} etap)
                  </span>
                  <p className="font-bold text-secondary-300 text-sm mt-0.5">
                    {routeResult ? formatDuration(routeResult.durationMin) : '...'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleOpenInGoogleMaps}
                className="btn-primary w-full"
              >
                <Navigation className="w-4 h-4" strokeWidth={2.2} />
                <span>Google Maps ile başlat</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
