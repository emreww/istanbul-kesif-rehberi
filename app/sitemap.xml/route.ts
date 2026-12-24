import { countSitemapPlaces, PLACES_PER_SITEMAP, xmlResponse } from '@/lib/sitemap'
import { SITE_URL } from '@/lib/site'

export const dynamic = 'force-dynamic'

/** Site haritası dizini: sabit sayfalar + mekanlar (dosya başına 5.000). */
export async function GET() {
  const files = Math.ceil((await countSitemapPlaces()) / PLACES_PER_SITEMAP)
  const names = ['sayfalar.xml', ...Array.from({ length: files }, (_, i) => `mekanlar-${i}.xml`)]
  const items = names.map((name) => `<sitemap><loc>${SITE_URL}/sitemaps/${name}</loc></sitemap>`)
  return xmlResponse(
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.join('\n')}\n</sitemapindex>`
  )
}
