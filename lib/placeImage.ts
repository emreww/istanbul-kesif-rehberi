import { LANDMARKS } from '@/lib/landmarks'

export interface PlaceImage {
  src: string
  focus?: string
  /** Atıf metni ve kaynağı: Commons lisansları görünür atıf ister */
  credit?: string
  source?: string
}

/** Commons küçük resim adresinden dosya sayfasını bulur (yazar ve lisans orada). */
function commonsPage(url: string): string | undefined {
  const file = url.match(/wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?\w\/\w\w\/([^/?]+)/)?.[1]
  return file && `https://commons.wikimedia.org/wiki/File:${file}`
}

export function placeImage(place: { id: string; image_url?: string | null }): PlaceImage | null {
  const landmark = LANDMARKS.find((item) => item.id === place.id)
  if (landmark) {
    return {
      src: landmark.image,
      focus: landmark.focus,
      credit: `${landmark.credit}, ${landmark.license}, Wikimedia Commons`,
      source: landmark.source,
    }
  }
  if (!place.image_url) return null
  const source = commonsPage(place.image_url)
  return { src: place.image_url, ...(source ? { source, credit: 'Wikimedia Commons' } : {}) }
}

/** Commons görselinin daha küçük hazır boyutu; başka kaynaklarda adres değişmez. Küçük kartlarda 960 px indirilmesin. */
export function thumbnail(src: string, width: 330 | 500): string {
  return src.includes('wikimedia.org/') ? src.replace(/\/960px-/, `/${width}px-`) : src
}
