import type * as Leaflet from 'leaflet'

/** OSM karoları; `quiet-tiles` sınıfı (globals.css) onları arayüzün lacivert tonuna çeker. Atıf zorunludur. */
export function quietTiles(L: typeof Leaflet, options: Leaflet.TileLayerOptions = {}) {
  return L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıcıları',
    maxZoom: 19,
    className: 'quiet-tiles',
    ...options,
  })
}
