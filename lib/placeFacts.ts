import { OZELLIKLER } from '@/lib/features'

const FEATURE_LABEL = new Map(OZELLIKLER.map((f) => [f.value, f.label]))
const PRICE = ['', 'Ekonomik', 'Orta fiyat', 'Üst segment', 'Lüks']

export interface PlaceFactsInput {
  phone?: string | null
  website?: string | null
  instagram?: string | null
  working_hours?: string | null
  price_range?: number | null
  features?: string[] | null
}

/** Kart etiketleri. Yalnızca kayıtta gerçekten bulunan bilgiler yazılır. */
export function placeTags(place: PlaceFactsInput, max = 3): string[] {
  return [
    ...(place.features ?? []).map((value) => FEATURE_LABEL.get(value) ?? value),
    place.price_range ? PRICE[place.price_range] : '',
    place.website ? 'Web sitesi' : '',
    place.phone ? 'Telefon' : '',
    place.instagram ? 'Instagram' : '',
  ]
    .filter(Boolean)
    .slice(0, max)
}

/** "09:00-22:00" biçimindeki saatten şu anki durumu çıkarır; başka biçimde null döner, tahmin yürütmez. */
export function isOpenNow(hours: string | null | undefined, now = Date.now()): boolean | null {
  const match = hours?.trim().match(/^(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})$/)
  if (!match) return null
  const [open, close] = [Number(match[1]) * 60 + Number(match[2]), Number(match[3]) * 60 + Number(match[4])]
  // Türkiye yıl boyu UTC+3
  const local = new Date(now + 3 * 3_600_000)
  const minute = local.getUTCHours() * 60 + local.getUTCMinutes()
  return close > open ? minute >= open && minute < close : minute >= open || minute < close
}

/** Bazı kayıtlarda açıklama yerine yalnızca bir site adresi var; bunlar açıklama sayılmaz. */
export function realDescription(description?: string | null): string | null {
  const text = description?.trim()
  return text && !/^https?:\/\/\S+$/i.test(text) ? text : null
}
