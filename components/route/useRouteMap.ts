'use client'

import { quietTiles } from '@/lib/tiles'
import { PIN_SVG } from '@/lib/mapPin'
import { useEffect } from 'react'
import { ratingText } from '@/lib/rating'
import { MODE_META, ROUTE_THEME } from './constants'
import { escapeHtml, pathLengthKm, pointsAlongPath, formatDuration, formatDistance } from './geometry'
import type { RoutePlannerState } from './useRoutePlanner'

/** Leaflet haritası: kurulum, konum pini, mekan kümeleri, duraklar ve rota çizimi. */
export function useRouteMap({
  selectedCategoryId, selectedStops, activeStopIndex, setActiveStopIndex, leafletLoaded,
  setLeafletLoaded, userLocation, routeResult, mapContainerRef, mapInstanceRef,
  userMarkerRef, leafletLibRef, routeRendererRef, sidebarOpenRef, handleAddStop,
  categoryPlaces, selectedKey, setMapStatus, mapAttempt,
}: RoutePlannerState) {
  /* ---------------------------------------------------------------- */
  /* Leaflet başlatma                                                  */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    let isMounted = true

    async function initMap() {
      if (typeof window === 'undefined') return
      const [{ default: L }] = await Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')])
      // Eklenti Leaflet'e bağlandığı için ondan sonra yüklenir
      await import('leaflet.markercluster')
      await import('leaflet.markercluster/dist/MarkerCluster.css')

      if (!isMounted || !mapContainerRef.current || mapInstanceRef.current) return
      leafletLibRef.current = L

      const map = (L.map as any)(mapContainerRef.current, {
        center: [41.0082, 28.9784],
        zoom: 12,
        zoomControl: false,
        preferCanvas: true,
        zoomAnimation: true,
        fadeAnimation: true,
        markerZoomAnimation: true,
        tap: false,
        dragging: true,
        bounceAtZoomLimits: false,
      })

      const tiles = quietTiles(L, { keepBuffer: 4, updateWhenZooming: false })
      let tileShown = false
      tiles.on('tileload', () => {
        if (tileShown) return
        tileShown = true
        setMapStatus('ready')
      })
      // Tek tük eksik karo sorun değil; hiçbiri gelmediyse hata göster
      tiles.on('load', () => {
        if (!tileShown) setMapStatus('error')
      })
      tiles.addTo(map)

      L.control.zoom({ position: 'bottomright' }).addTo(map)

      map.createPane('routePane')
      map.getPane('routePane').style.zIndex = '450'
      routeRendererRef.current = L.svg({ pane: 'routePane', padding: 0.5 })

      setTimeout(() => {
        map.invalidateSize?.()
      }, 150)

      mapInstanceRef.current = map
      setLeafletLoaded(true)
    }

    setMapStatus('loading')
    initMap().catch(() => {
      if (isMounted) setMapStatus('error')
    })
    // Yanıt hiç gelmezse kullanıcı sonsuza dek beklemesin
    const timeout = window.setTimeout(() => {
      if (isMounted) setMapStatus((status) => (status === 'loading' ? 'error' : status))
    }, 12000)

    return () => {
      isMounted = false
      window.clearTimeout(timeout)
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        setLeafletLoaded(false)
      }
    }
  }, [leafletLibRef, mapContainerRef, mapInstanceRef, routeRendererRef, setLeafletLoaded, setMapStatus, mapAttempt])

  /* ---------------------------------------------------------------- */
  /* Kullanıcı konumu pini                                             */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    const L = leafletLibRef.current
    const map = mapInstanceRef.current
    if (!L || !map || !userLocation) return

    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current)
      userMarkerRef.current = null
    }

    const userIcon = L.divIcon({
      className: 'custom-user-location-pin',
      html: `
        <div style="position: relative; width: 22px; height: 22px;">
          <div class="user-ping-ring" style="
            position: absolute;
            width: 22px;
            height: 22px;
            background: rgba(20, 168, 159, 0.35);
            border-radius: 50%;
          "></div>
          <div style="
            position: relative;
            width: 14px;
            height: 14px;
            top: 4px;
            left: 4px;
            background: #14a89f;
            border: 2px solid #ffffff;
            border-radius: 50%;
            box-shadow: 0 0 12px rgba(20,168,159,0.75);
          "></div>
        </div>
      `,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    })

    const marker = L.marker([userLocation.lat, userLocation.lng], {
      icon: userIcon,
      zIndexOffset: 2000,
    }).addTo(map)

    marker.bindPopup(`
      <div style="font-family: sans-serif; color: #0b0f19; padding: 4px; text-align: center;">
        <h4 style="margin:2px 0 0 0; font-size:13px; font-weight:800; color:#0f847d;">ŞU ANKİ KONUMUNUZ</h4>
      </div>
    `)

    userMarkerRef.current = marker
  }, [userLocation, leafletLoaded, leafletLibRef, mapInstanceRef, userMarkerRef])

  /* ---------------------------------------------------------------- */
  /* Kategori mekanları (cluster)                                      */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    const L = leafletLibRef.current
    const map = mapInstanceRef.current
    if (!L || !map || !leafletLoaded) return
    if (!selectedCategoryId || categoryPlaces.length === 0) return

    const selectedPlaceIds = new Set(selectedKey ? selectedKey.split(',') : [])

    const markersCluster = L.markerClusterGroup({
      chunkedLoading: true,
      removeOutsideVisibleBounds: true,
      animate: true,
      animateAddingMarkers: false,
      maxClusterRadius: 45,
      disableClusteringAtZoom: 16,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      iconCreateFunction: (cluster: any) => {
        const count = cluster.getChildCount()
        let cClass = 'cluster-small'
        let size = 36
        if (count > 25) {
          cClass = 'cluster-medium'
          size = 42
        }
        if (count > 100) {
          cClass = 'cluster-large'
          size = 48
        }

        return L.divIcon({
          html: `<div class="cluster-inner ${cClass}"><span>${count}</span></div>`,
          className: 'custom-cluster-icon',
          iconSize: L.point(size, size),
        })
      },
    })

    const unselectedMarkersList: any[] = []

    categoryPlaces.forEach((place) => {
      if (selectedPlaceIds.has(place.id)) return

      const smallIcon = L.divIcon({
        className: 'custom-unselected-pin',
        html: `
          <div style="
            width: 28px;
            height: 28px;
            border-radius: 9999px;
            background: #0b0f19;
            border: 2.5px solid #ff6b4a;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55), 0 0 10px rgba(255, 107, 74, 0.35);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 13px;
            line-height: 1;
            cursor: pointer;
          color: #ff6b4a;">${PIN_SVG}</div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      })

      const marker = L.marker([place.latitude, place.longitude], { icon: smallIcon })

      const distText =
        typeof place.distanceFromUser === 'number'
          ? `<span style="color:#e64b2a; font-weight:600;"> • ${place.distanceFromUser.toFixed(1)} km</span>`
          : ''

      marker.bindPopup(`
        <div style="font-family: sans-serif; color: #0b0f19; padding: 4px; min-width: 175px;">
          <h4 style="margin:0 0 4px 0; font-size:14px; font-weight:700;">${escapeHtml(place.name)}</h4>
          <p style="margin:0 0 8px 0; font-size:12px; color:#475569;">${escapeHtml(place.address || '')}${distText}${Number(place.average_rating) > 0 ? ` • ${ratingText(place.average_rating)} puan` : ''}</p>
          <button data-place-id="${escapeHtml(place.id)}" class="js-add-stop-btn" style="
            background: #ff6b4a;
            color: #0a2447;
            border: none;
            padding: 6px 10px;
            border-radius: 9999px;
            font-size: 11px;
            font-weight: 700;
            cursor: pointer;
            width: 100%;
          ">+ Rotaya ekle</button>
        </div>
      `)

      marker.on('popupopen', (e: any) => {
        const popupEl = e.popup?.getElement()
        const btn = popupEl?.querySelector('.js-add-stop-btn') as HTMLButtonElement | null
        if (btn) {
          btn.onclick = () => {
            handleAddStop(place)
            map.closePopup()
          }
        }
      })

      unselectedMarkersList.push(marker)
    })

    if (unselectedMarkersList.length > 0) {
      markersCluster.addLayers(unselectedMarkersList)
      map.addLayer(markersCluster)

      if (!selectedKey) {
        const bounds = markersCluster.getBounds()
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [45, 45], maxZoom: 14 })
        }
      }
    }

    return () => {
      try {
        map.removeLayer(markersCluster)
      } catch {
        /* harita zaten kaldırılmış olabilir */
      }
    }
  }, [categoryPlaces, selectedCategoryId, selectedKey, leafletLoaded, handleAddStop, leafletLibRef, mapInstanceRef])

  /* ---------------------------------------------------------------- */
  /* Durak pinleri                                                     */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    const L = leafletLibRef.current
    const map = mapInstanceRef.current
    if (!L || !map || !leafletLoaded) return

    const layer = L.layerGroup()

    selectedStops.forEach((stop, idx) => {
      const active = activeStopIndex === idx
      const stopIcon = L.divIcon({
        className: 'custom-route-pin',
        html: `
          <div style="
            position: relative;
            background: ${active ? 'linear-gradient(135deg, #ffffff, #ffd9ce)' : 'linear-gradient(135deg, #ff8a70, #ff6b4a)'};
            color: ${active ? '#0b0f19' : '#ffffff'};
            width: 32px;
            height: 32px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg) scale(${active ? 1.18 : 1});
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 14px rgba(255, 107, 74, ${active ? 0.85 : 0.5});
            border: 2px solid ${active ? '#ff6b4a' : '#ffffff'};
            cursor: pointer;
          ">
            <span style="transform: rotate(45deg); font-weight: 800; font-size: 13px;">${idx + 1}</span>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -28],
      })

      const marker = L.marker([stop.place.latitude, stop.place.longitude], {
        icon: stopIcon,
        zIndexOffset: 1000 + idx,
        title: stop.place.name,
      })

      marker.bindPopup(`
        <div style="font-family: sans-serif; color: #0b0f19; padding: 4px;">
          <div style="font-size: 10px; font-weight: 800; color: #e64b2a; text-transform: ;">DURAK #${idx + 1}</div>
          <h4 style="margin:2px 0 4px 0; font-size:14px; font-weight:700;">${escapeHtml(stop.place.name)}</h4>
          <p style="margin:0 0 6px 0; font-size:12px; color:#475569;">${escapeHtml(stop.place.address || '')}</p>
        </div>
      `)

      marker.on('click', () => setActiveStopIndex(idx))
      marker.addTo(layer)
    })

    layer.addTo(map)

    return () => {
      try {
        map.removeLayer(layer)
      } catch {
        /* noop */
      }
    }
  }, [selectedStops, activeStopIndex, leafletLoaded, leafletLibRef, mapInstanceRef, setActiveStopIndex])

  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !leafletLoaded || selectedStops.length !== 1) return
    const p = selectedStops[0].place
    map.setView([p.latitude, p.longitude], Math.max(map.getZoom(), 14), { animate: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStops.length, leafletLoaded])

  /* ---------------------------------------------------------------- */
  /* Rota çizimi                                                       */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    const L = leafletLibRef.current
    const map = mapInstanceRef.current
    if (!L || !map || !leafletLoaded || !routeResult || routeResult.path.length < 2) return

    const { path, legs, mode, approximate } = routeResult
    const renderer = routeRendererRef.current
    const common = {
      pane: 'routePane',
      renderer,
      lineCap: 'round',
      lineJoin: 'round',
    }
    const layers: any[] = []
    const baseWeight = mode === 'driving' ? 6 : 5
    const mainColor = approximate ? ROUTE_THEME.approx : ROUTE_THEME.main

    if (mode !== 'walking') {
      layers.push(
        L.polyline(path, {
          ...common,
          color: approximate ? '#334155' : ROUTE_THEME.casing,
          weight: baseWeight + 5,
          opacity: 0.35,
          interactive: false,
        })
      )
    }

    const mainLine = L.polyline(path, {
        ...common,
        color: mainColor,
        weight: mode === 'walking' ? 7 : baseWeight,
        opacity: 0.96,
        dashArray:
          mode === 'walking' ? '1 13' : mode === 'transit' || approximate ? '14 10' : undefined,
        interactive: false,
      })
    layers.push(mainLine)

    legs.forEach((leg, i) => {
      const seg = path.slice(leg.startIdx, leg.endIdx + 1)
      if (seg.length < 2) return

      const summary = `${i + 1}. etap · ${formatDistance(leg.distanceKm)} · ${formatDuration(leg.durationMin)}`
      const hit = L.polyline(seg, {
        ...common,
        color: '#000000',
        weight: 18,
        opacity: 0,
        interactive: true,
      })
      hit.bindTooltip(summary, { sticky: true, direction: 'top', className: 'route-tooltip' })
      layers.push(hit)

      const segKm = pathLengthKm(seg)
      if (segKm <= 0) return

      if (legs.length <= 12) {
        const mid = pointsAlongPath(seg, segKm)[0]
        if (mid) {
          layers.push(
            L.marker(mid.pos, {
              interactive: false,
              keyboard: false,
              zIndexOffset: 600,
              icon: L.divIcon({
                className: `route-leg-label${approximate ? ' is-approx' : ''}`,
                html: `<div>${MODE_META[mode].label} · ${formatDistance(leg.distanceKm)} · ${formatDuration(leg.durationMin)}</div>`,
                iconSize: [0, 0],
              }),
            })
          )
        }
      }

      if (segKm >= 0.4) {
        const spacing = Math.min(Math.max(segKm / 5, 0.35), 2.5)
        const clearance = Math.max(0.15, segKm * 0.08)
        pointsAlongPath(seg, spacing).forEach((a) => {
          if (Math.abs(a.at - segKm / 2) < clearance) return
          layers.push(
            L.marker(a.pos, {
              interactive: false,
              keyboard: false,
              zIndexOffset: 400,
              icon: L.divIcon({
                className: 'route-arrow',
                iconSize: [20, 20],
                iconAnchor: [10, 10],
                html: `<div style="width:20px;height:20px;transform:rotate(${a.bearing}deg);">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="10" cy="10" r="9" fill="${mainColor}" stroke="#ffffff" stroke-width="1.6"/>
                    <path d="M6 12.5 L10 6.5 L14 12.5" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>`,
              }),
            })
          )
        })
      }
    })

    const group = L.layerGroup(layers).addTo(map)

    return () => {
      try {
        map.removeLayer(group)
      } catch {
        /* noop */
      }
    }
  }, [routeResult, leafletLoaded, leafletLibRef, mapInstanceRef, routeRendererRef])

  useEffect(() => {
    const L = leafletLibRef.current
    const map = mapInstanceRef.current
    if (!L || !map || !leafletLoaded || !routeResult || routeResult.path.length < 2) return

    const isMobile = window.innerWidth < 768
    const bottomPad = isMobile
      ? Math.min((sidebarOpenRef.current ? window.innerHeight * 0.8 : 56) + 24, window.innerHeight * 0.5)
      : 48

    map.fitBounds(L.latLngBounds(routeResult.path), {
      paddingTopLeft: [48, 64],
      paddingBottomRight: [48, bottomPad],
      maxZoom: 16,
      animate: true,
    })
  }, [routeResult, leafletLoaded, leafletLibRef, mapInstanceRef, sidebarOpenRef])
}
