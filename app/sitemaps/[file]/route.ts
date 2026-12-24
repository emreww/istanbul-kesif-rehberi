import { getSitemapPlaces, urlEntry, urlSet } from '@/lib/sitemap'

export const dynamic = 'force-dynamic'

const STATIC_PATHS = [
  '/', '/kesfet', '/yakinimda', '/route', '/cark', '/karsilastir', '/listeler', '/kullanicilar', '/rozetler',
  '/hakkimizda', '/iletisim', '/sss', '/kvkk', '/kullanim-kosullari', '/gizlilik', '/cerez',
]

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  if (file === 'sayfalar.xml') return urlSet(STATIC_PATHS.map((path) => urlEntry(path)))

  // Sınır, rastgele numaralarla önbelleğin doldurulmasını önler
  const match = /^mekanlar-(\d{1,2})\.xml$/.exec(file)
  const places = match ? await getSitemapPlaces(Number(match[1])) : []
  if (places.length === 0) return new Response('Bulunamadı', { status: 404 })
  return urlSet(places.map((place) => urlEntry(`/mekan/${place.id}`, place.updated_at)))
}
