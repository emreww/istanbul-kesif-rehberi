import { KIZ_KULESI_ID } from '@/lib/landmarks'

export interface Theme {
  slug: string
  title: string
  description: string
  /** Bu kategorilerdeki mekanlar */
  categories?: number[]
  /** Ya da tek tek seçilmiş kayıtlar */
  placeIds?: string[]
}

/** Gün batımının izlenebildiği bilinen noktalar; adlar şeritte görünür. */
export const SUNSET_SPOTS = [
  { id: KIZ_KULESI_ID, name: 'Kız Kulesi ve Salacak', view: 'Kıyıdan Boğaz ve tarihi yarımada' },
  { id: '72340f6a-eb1c-4176-a448-774f8306f883', name: 'Galata Kulesi', view: 'Haliç ve tarihi yarımada' },
  { id: '8adfc644-093f-45e2-a59f-2f63184bac2b', name: 'Pierre Loti', view: 'Haliç’e tepeden bakış' },
  { id: '38a43ebf-ec7c-4bdf-b642-eb7f195f5eda', name: 'Büyük Çamlıca', view: 'Şehrin iki yakası' },
  { id: '075db297-8483-4398-a4e7-0c78e22aecc0', name: 'Otağtepe', view: 'Fatih Sultan Mehmet Köprüsü' },
]

export const THEMES: Theme[] = [
  {
    slug: 'ucretsiz',
    title: 'Ücretsiz gezilebilecek yerler',
    description: 'Parklar, camiler, anıtlar ve seyir noktaları. Gitmeden önce giriş koşullarını kontrol et.',
    categories: [4, 15, 30, 81, 136],
  },
  {
    slug: 'yagmurlu-gun',
    title: 'Yağmurlu gün mekanları',
    description: 'Müzeler, galeriler, sinemalar, kütüphaneler ve hamamlar.',
    categories: [3, 8, 39, 58, 83, 84, 85, 93, 149],
  },
  {
    slug: 'tarihin-izinde',
    title: 'Tarihin izinde',
    description: 'Tarihi yapılar, kaleler, hisarlar ve arkeolojik alanlar.',
    categories: [6, 46, 109, 120, 138],
  },
  {
    slug: 'gun-batimi',
    title: 'Gün batımı noktaları',
    description: 'Akşamüstü manzarasıyla bilinen tepeler, kıyılar ve kuleler.',
    placeIds: SUNSET_SPOTS.map((spot) => spot.id),
  },
]

export const findTheme = (slug: unknown) => THEMES.find((theme) => theme.slug === slug)

/** Ana sayfadaki ilçe kartları. `q` olanlar semttir, ilçe filtresi yerine aranır. */
export const POPULAR_AREAS: { name: string; blurb: string; q?: boolean }[] = [
  { name: 'Kadıköy', blurb: 'Moda, çarşı ve sahil' },
  { name: 'Beyoğlu', blurb: 'İstiklal, Galata ve Karaköy' },
  { name: 'Balat', blurb: 'Renkli evler ve dar yokuşlar', q: true },
  { name: 'Üsküdar', blurb: 'Salacak kıyısı ve Çamlıca' },
  { name: 'Beşiktaş', blurb: 'Ortaköy, Bebek ve Yıldız' },
  { name: 'Fatih', blurb: 'Tarihi yarımada' },
]
