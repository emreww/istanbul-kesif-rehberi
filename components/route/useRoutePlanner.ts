'use client'

import { useState, useEffect, useRef, useMemo, useCallback, type Dispatch, type RefObject, type SetStateAction } from 'react'
import { EXCLUDED_SET } from '@/lib/categories'
import { createClient } from '@/lib/supabase/client'
import { ROUTING_BASE } from './constants'
import { calculateDistance, snapIndices, estimateDurationMinutes, buildFallbackRoute } from './geometry'
import type { Place, CategoryItem, RouteStop, TravelMode, LatLng, RouteLeg, RouteResult } from './types'
import { useRouteMap } from './useRouteMap'

export type MapStatus = 'loading' | 'ready' | 'error'

/** Haritanın ihtiyaç duyduğu durum ve başvurular. */
export interface RoutePlannerState {
  selectedCategoryId: number | null
  selectedStops: RouteStop[]
  activeStopIndex: number | null
  setActiveStopIndex: Dispatch<SetStateAction<number | null>>
  leafletLoaded: boolean
  setLeafletLoaded: Dispatch<SetStateAction<boolean>>
  setMapStatus: Dispatch<SetStateAction<MapStatus>>
  /** Artınca harita baştan kurulur */
  mapAttempt: number
  userLocation: { lat: number; lng: number } | null
  routeResult: RouteResult | null
  mapContainerRef: RefObject<HTMLDivElement | null>
  mapInstanceRef: RefObject<any>
  userMarkerRef: RefObject<any>
  leafletLibRef: RefObject<any>
  routeRendererRef: RefObject<any>
  sidebarOpenRef: RefObject<boolean>
  handleAddStop: (place: Place) => void
  categoryPlaces: Place[]
  selectedKey: string
}

/** Rota sayfasının verisi, durakları ve OSRM rotası. Harita çizimi useRouteMap içindedir. */
export function useRoutePlanner(initialCategories: CategoryItem[] | null) {
  const supabase = useMemo(() => createClient(), [])

  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories ?? [])
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null)
  const [categoryRawPlaces, setCategoryRawPlaces] = useState<Place[]>([])
  const [loadingPlaces, setLoadingPlaces] = useState(false)
  const [loadingCategories, setLoadingCategories] = useState(!initialCategories)
  const [categoriesError, setCategoriesError] = useState(false)
  const [placesError, setPlacesError] = useState(false)
  // Artınca ilgili istek yeniden yapılır
  const [categoryAttempt, setCategoryAttempt] = useState(0)
  const [placesAttempt, setPlacesAttempt] = useState(0)
  const [mapStatus, setMapStatus] = useState<MapStatus>('loading')
  const [mapAttempt, setMapAttempt] = useState(0)

  const [selectedStops, setSelectedStops] = useState<RouteStop[]>([])
  const [activeStopIndex, setActiveStopIndex] = useState<number | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [travelMode, setTravelMode] = useState<TravelMode>('driving')
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [leafletLoaded, setLeafletLoaded] = useState(false)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [isLocating, setIsLocating] = useState(false)
  const [startFromUser, setStartFromUser] = useState(false)
  const [isRoutingLoading, setIsRoutingLoading] = useState(false)
  const [routeResult, setRouteResult] = useState<RouteResult | null>(null)

  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const userMarkerRef = useRef<any>(null)
  const leafletLibRef = useRef<any>(null)
  const routeRendererRef = useRef<any>(null)
  const routeCacheRef = useRef(new Map<string, RouteResult>())
  const sidebarOpenRef = useRef<boolean>(isSidebarOpen)

  useEffect(() => {
    sidebarOpenRef.current = isSidebarOpen
  }, [isSidebarOpen])

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarOpen(false)
    }
  }, [])

  useEffect(() => {
    if (!mapInstanceRef.current || !leafletLoaded) return
    const timer = setTimeout(() => {
      mapInstanceRef.current?.invalidateSize?.()
    }, 320)
    return () => clearTimeout(timer)
  }, [isSidebarOpen, leafletLoaded])

  const handleGetUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      alert('Tarayıcınız konum servisini desteklemiyor.')
      return
    }

    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setUserLocation(coords)
        setIsLocating(false)

        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([coords.lat, coords.lng], 14, { animate: true })
        }
      },
      (err) => {
        console.warn('Konum alınamadı:', err.message)
        setIsLocating(false)
        alert('Konumunuza erişilemedi. Lütfen tarayıcı izinlerini kontrol edin.')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }, [])

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        },
        () => {},
        { enableHighAccuracy: false, timeout: 6000 }
      )
    }
  }, [])

  useEffect(() => {
    if (!userLocation) setStartFromUser(false)
  }, [userLocation])

  const handleAddStop = useCallback((place: Place) => {
    setSelectedStops((prev) => {
      if (prev.some((s) => s.place.id === place.id)) return prev
      const newStop: RouteStop = {
        id: `${place.id}-${Date.now()}`,
        place,
        order: prev.length + 1,
      }
      return [...prev, newStop]
    })
  }, [])

  useEffect(() => {
    // Sunucudan geldiyse yeniden istemeye gerek yok
    if (initialCategories && categoryAttempt === 0) return
    let isCancelled = false

    async function fetchCategories() {
      setLoadingCategories(true)
      setCategoriesError(false)
      const { data, error } = await supabase.from('categories').select('id, name, slug').order('name')
      if (isCancelled) return
      if (error) setCategoriesError(true)
      else setCategories(data.filter((category) => !EXCLUDED_SET.has(category.id)))
      setLoadingCategories(false)
    }

    void fetchCategories()
    return () => {
      isCancelled = true
    }
  }, [supabase, initialCategories, categoryAttempt])

  const selectedCategoryObj = useMemo(
    () => categories.find((c) => Number(c.id) === Number(selectedCategoryId)) ?? null,
    [categories, selectedCategoryId]
  )

  useEffect(() => {
    let isCancelled = false

    async function fetchPlacesByCategory() {
      if (!selectedCategoryId) {
        setCategoryRawPlaces([])
        setLoadingPlaces(false)
        return
      }

      try {
        setLoadingPlaces(true)
        setPlacesError(false)
        const { data, error } = await supabase.rpc('places_by_category', { category: selectedCategoryId })

        if (error) {
          if (!isCancelled) {
            setCategoryRawPlaces([])
            setPlacesError(true)
          }
          return
        }

        const mapped: Place[] = ((data ?? []) as any[])
          .filter((item: any) => typeof item.latitude === 'number' && typeof item.longitude === 'number')
          .map((item: any) => ({
            id: String(item.id),
            name: item.name,
            address: item.address || '',
            latitude: Number(item.latitude),
            longitude: Number(item.longitude),
            average_rating: Number(item.average_rating ?? 0),
            category_id: Number(item.category_id),
            category_name: selectedCategoryObj?.name,
            district: item.district || 'Diğer',
          }))

        const byDistrict = new Map<string, Place[]>()
        for (const place of mapped) {
          const dist = place.district || 'Diğer'
          const bucket = byDistrict.get(dist) ?? []
          bucket.push(place)
          byDistrict.set(dist, bucket)
        }

        const districtBuckets = Array.from(byDistrict.values()).map((bucket) =>
          bucket.sort((a, b) => Number(b.average_rating || 0) - Number(a.average_rating || 0))
        )

        const interleavedTopByDistrict: Place[] = []
        let maxLen = 0
        for (const bucket of districtBuckets) {
          if (bucket.length > maxLen) maxLen = bucket.length
        }

        for (let rank = 0; rank < maxLen; rank++) {
          const roundItems: Place[] = []
          for (const bucket of districtBuckets) {
            if (rank < bucket.length) {
              roundItems.push(bucket[rank])
            }
          }
          roundItems.sort((a, b) => Number(b.average_rating || 0) - Number(a.average_rating || 0))
          interleavedTopByDistrict.push(...roundItems)
        }

        if (!isCancelled) {
          setCategoryRawPlaces(interleavedTopByDistrict)
        }
      } catch {
        if (!isCancelled) {
          setCategoryRawPlaces([])
          setPlacesError(true)
        }
      } finally {
        if (!isCancelled) setLoadingPlaces(false)
      }
    }

    void fetchPlacesByCategory()
    return () => {
      isCancelled = true
    }
  }, [supabase, selectedCategoryId, selectedCategoryObj?.name, placesAttempt])

  const categoryPlaces = useMemo(() => {
    if (!selectedCategoryId) return []

    const q = searchQuery.trim().toLowerCase()
    const withDist = categoryRawPlaces.map((place) => ({
      ...place,
      distanceFromUser: userLocation
        ? calculateDistance(userLocation.lat, userLocation.lng, place.latitude, place.longitude)
        : undefined,
    }))

    if (!q) return withDist

    return withDist.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.address && p.address.toLowerCase().includes(q)) ||
        (p.district && p.district.toLowerCase().includes(q))
    )
  }, [categoryRawPlaces, selectedCategoryId, searchQuery, userLocation])

  const routePoints = useMemo<LatLng[]>(() => {
    const pts: LatLng[] = []
    if (startFromUser && userLocation) pts.push([userLocation.lat, userLocation.lng])
    selectedStops.forEach((s) => pts.push([s.place.latitude, s.place.longitude]))
    return pts
  }, [selectedStops, startFromUser, userLocation])

  const selectedKey = useMemo(
    () => selectedStops.map((s) => s.place.id).sort().join(','),
    [selectedStops]
  )

  const handleSortByProximity = useCallback(() => {
    if (selectedStops.length <= 1) return

    const startPoint =
      startFromUser && userLocation
        ? userLocation
        : { lat: selectedStops[0].place.latitude, lng: selectedStops[0].place.longitude }

    const remaining = [...selectedStops]
    const sorted: RouteStop[] = []
    let currentPoint = startPoint

    while (remaining.length > 0) {
      let nearestIdx = 0
      let minDistance = Infinity

      for (let i = 0; i < remaining.length; i++) {
        const p = remaining[i].place
        const dist = calculateDistance(currentPoint.lat, currentPoint.lng, p.latitude, p.longitude)
        if (dist < minDistance) {
          minDistance = dist
          nearestIdx = i
        }
      }

      const nextStop = remaining.splice(nearestIdx, 1)[0]
      sorted.push(nextStop)
      currentPoint = { lat: nextStop.place.latitude, lng: nextStop.place.longitude }
    }

    setSelectedStops(sorted.map((item, idx) => ({ ...item, order: idx + 1 })))
  }, [selectedStops, userLocation, startFromUser])

  const mapState = {
    selectedCategoryId, selectedStops, activeStopIndex, setActiveStopIndex, leafletLoaded,
    setLeafletLoaded, userLocation, routeResult, mapContainerRef, mapInstanceRef,
    userMarkerRef, leafletLibRef, routeRendererRef, sidebarOpenRef, handleAddStop,
    categoryPlaces, selectedKey, setMapStatus, mapAttempt,
  }
  useRouteMap(mapState)

  /* ---------------------------------------------------------------- */
  /* Rota verisi (OSRM)                                                */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (routePoints.length < 2) {
      setRouteResult(null)
      setIsRoutingLoading(false)
      return
    }

    const key = `${travelMode}|${routePoints.map((p) => `${p[0].toFixed(5)},${p[1].toFixed(5)}`).join(';')}`
    const cached = routeCacheRef.current.get(key)
    if (cached) {
      setRouteResult(cached)
      setIsRoutingLoading(false)
      return
    }

    const controller = new AbortController()
    let cancelled = false
    let timeoutId: ReturnType<typeof setTimeout> | undefined

    setIsRoutingLoading(true)

    const debounceId = setTimeout(async () => {
      timeoutId = setTimeout(() => controller.abort(), 9000)
      try {
        const coordsQuery = routePoints.map(([lat, lng]) => `${lng},${lat}`).join(';')
        const url = `${ROUTING_BASE[travelMode]}/route/v1/driving/${coordsQuery}?overview=full&geometries=geojson&steps=false`
        const res = await fetch(url, { signal: controller.signal })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)

        const data = await res.json()
        const route = data?.routes?.[0]
        if (data?.code !== 'Ok' || !route) throw new Error('Rota bulunamadı')

        const path: LatLng[] = route.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]])

        const snapped: LatLng[] =
          Array.isArray(data.waypoints) && data.waypoints.length === routePoints.length
            ? data.waypoints.map((w: any) => [w.location[1], w.location[0]] as LatLng)
            : routePoints
        const idx = snapIndices(path, snapped)

        const legs: RouteLeg[] = (route.legs ?? []).map((leg: any, i: number) => {
          const km = leg.distance / 1000
          return {
            distanceKm: km,
            durationMin: estimateDurationMinutes(km, travelMode, leg.duration),
            startIdx: idx[i],
            endIdx: idx[i + 1],
          }
        })

        const result: RouteResult = {
          path,
          legs,
          distanceKm: route.distance / 1000,
          durationMin: legs.reduce((s, l) => s + l.durationMin, 0),
          approximate: false,
          mode: travelMode,
        }

        if (cancelled) return
        routeCacheRef.current.set(key, result)
        setRouteResult(result)
      } catch (err) {
        if (cancelled) return
        console.warn('Rota servisine ulaşılamadı, kuş uçuşu gösteriliyor:', err)
        setRouteResult(buildFallbackRoute(routePoints, travelMode))
      } finally {
        if (timeoutId) clearTimeout(timeoutId)
        if (!cancelled) setIsRoutingLoading(false)
      }
    }, 350)

    return () => {
      cancelled = true
      clearTimeout(debounceId)
      if (timeoutId) clearTimeout(timeoutId)
      controller.abort()
    }
  }, [routePoints, travelMode])

  /* ---------------------------------------------------------------- */
  /* Handlerlar                                                        */
  /* ---------------------------------------------------------------- */

  const [sampleError, setSampleError] = useState(false)
  const loadSample = useCallback(
    async (placeIds: string[], mode: TravelMode) => {
      setSampleError(false)
      const { data } = await supabase
        .from('places')
        .select('id, name, address, district, latitude, longitude, average_rating, category_id')
        .eq('status', 'approved')
        .in('id', placeIds)
      const stops = placeIds
        .map((id) => data?.find((row) => row.id === id))
        .filter((row): row is NonNullable<typeof row> => !!row && row.latitude !== null && row.longitude !== null)
        .map((row, i) => ({
          id: `${row.id}-ornek`,
          order: i + 1,
          place: { ...row, latitude: Number(row.latitude), longitude: Number(row.longitude), average_rating: Number(row.average_rating ?? 0) } as Place,
        }))
      if (stops.length < 2) {
        setSampleError(true)
        return
      }
      setTravelMode(mode)
      setStartFromUser(false)
      setSelectedStops(stops)
    },
    [supabase]
  )

  const handleRemoveStop = useCallback((index: number) => {
    setSelectedStops((prev) => {
      const filtered = prev.filter((_, i) => i !== index)
      return filtered.map((item, idx) => ({ ...item, order: idx + 1 }))
    })
    setActiveStopIndex((prev) => (prev === index ? null : prev))
  }, [])

  const handleMoveStop = useCallback((index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    setSelectedStops((prev) => {
      if (targetIndex < 0 || targetIndex >= prev.length) return prev
      const copy = [...prev]
      const temp = copy[index]
      copy[index] = copy[targetIndex]
      copy[targetIndex] = temp
      return copy.map((item, idx) => ({ ...item, order: idx + 1 }))
    })
    setActiveStopIndex(targetIndex)
  }, [])

  const handleFocusPlace = useCallback((lat: number, lng: number, index: number) => {
    setActiveStopIndex(index)
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([lat, lng], 15, { animate: true })
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarOpen(false)
    }
  }, [])

  const handleOpenInGoogleMaps = useCallback(() => {
    if (routePoints.length === 0) return
    const fmt = (p: LatLng) => `${p[0]},${p[1]}`

    if (routePoints.length === 1) {
      window.open(
        `https://www.google.com/maps/search/?api=1&query=${fmt(routePoints[0])}`,
        '_blank',
        'noopener,noreferrer'
      )
      return
    }

    const origin = fmt(routePoints[0])
    const destination = fmt(routePoints[routePoints.length - 1])

    let middle = routePoints.slice(1, -1)
    if (middle.length > 9) {
      alert('Google Maps en fazla 9 ara durak destekler; ilk 9 ara durak gönderildi.')
      middle = middle.slice(0, 9)
    }
    const waypoints = middle.length
      ? `&waypoints=${encodeURIComponent(middle.map(fmt).join('|'))}`
      : ''

    const mode = travelMode === 'walking' ? 'walking' : travelMode === 'transit' ? 'transit' : 'driving'
    window.open(
      `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${waypoints}&travelmode=${mode}`,
      '_blank',
      'noopener,noreferrer'
    )
  }, [routePoints, travelMode])

  const getLegBeforeStop = useCallback(
    (idx: number): RouteLeg | null => {
      if (!routeResult) return null
      const legIndex = startFromUser && userLocation ? idx : idx - 1
      return legIndex >= 0 ? routeResult.legs[legIndex] ?? null : null
    },
    [routeResult, startFromUser, userLocation]
  )

  const hasRoute = routePoints.length >= 2

  return {
    categories, selectedCategoryId, setSelectedCategoryId, loadingPlaces, loadingCategories,
    selectedStops, setSelectedStops, activeStopIndex, setActiveStopIndex, searchQuery,
    setSearchQuery, travelMode, setTravelMode, isSidebarOpen, setIsSidebarOpen,
    userLocation, isLocating, startFromUser, setStartFromUser, isRoutingLoading,
    routeResult, mapContainerRef, handleGetUserLocation, handleAddStop, selectedCategoryObj,
    categoryPlaces, routePoints, handleSortByProximity, handleRemoveStop, handleMoveStop,
    loadSample, sampleError, categoriesError, placesError, mapStatus,
    retryCategories: () => setCategoryAttempt((n) => n + 1),
    retryPlaces: () => setPlacesAttempt((n) => n + 1),
    retryMap: () => setMapAttempt((n) => n + 1),
    handleFocusPlace, handleOpenInGoogleMaps, getLegBeforeStop, hasRoute,
  }
}

export type RoutePlanner = ReturnType<typeof useRoutePlanner>
