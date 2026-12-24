import { unstable_cache } from 'next/cache'
import { EXCLUDED_FILTER_VALUE } from '@/lib/categories'
import { SITE_URL } from '@/lib/site'
import { createPublicClient } from '@/lib/supabase/public'

/** Bir site haritası dosyasındaki mekan sayısı. API tek sorguda en çok 1.000 satır verir. */
export const PLACES_PER_SITEMAP = 5000
const ROWS_PER_QUERY = 1000
const DAY = 86400

// Yalnızca rehbere uyan kategoriler: ATM, okul gibi kayıtlar arama motoruna sunulmaz
const guidePlaces = () => createPublicClient().from('places')

export const countSitemapPlaces = unstable_cache(
  async () => {
    const { count, error } = await guidePlaces()
      .select('id', { count: 'exact', head: true })
      .eq('status', 'approved')
      .filter('category_id', 'not.in', EXCLUDED_FILTER_VALUE)
    if (error) throw new Error(`Site haritası sayımı: ${error.message}`)
    return count ?? 0
  },
  ['sitemap-count'],
  { revalidate: DAY }
)

export const getSitemapPlaces = unstable_cache(
  async (page: number) => {
    const start = page * PLACES_PER_SITEMAP
    const results = await Promise.all(
      Array.from({ length: PLACES_PER_SITEMAP / ROWS_PER_QUERY }, (_, i) => {
        const from = start + i * ROWS_PER_QUERY
        return guidePlaces()
          .select('id, updated_at')
          .eq('status', 'approved')
          .filter('category_id', 'not.in', EXCLUDED_FILTER_VALUE)
          .order('id')
          .range(from, from + ROWS_PER_QUERY - 1)
      })
    )
    return results.flatMap(({ data, error }) => {
      if (error) throw new Error(`Site haritası: ${error.message}`)
      return data ?? []
    })
  },
  ['sitemap-places'],
  { revalidate: DAY }
)

export function xmlResponse(body: string): Response {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}

export function urlEntry(path: string, lastModified?: string | null): string {
  const lastmod = lastModified ? `<lastmod>${new Date(lastModified).toISOString()}</lastmod>` : ''
  return `<url><loc>${SITE_URL}${path}</loc>${lastmod}</url>`
}

export const urlSet = (entries: string[]) =>
  xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>`)
