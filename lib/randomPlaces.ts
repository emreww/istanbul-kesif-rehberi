import type { SupabaseClient } from '@supabase/supabase-js'
import { EXCLUDED_FILTER_VALUE } from '@/lib/categories'
import { foldTr } from '@/lib/search'

export interface RandomPlace {
  id: string
  name: string
  address: string | null
  average_rating: number
  category_id: number
}

const hex = (length: number) => Array.from({ length }, () => Math.floor(Math.random() * 16).toString(16)).join('')

/**
 * Rastgele, adları birbirinden farklı mekanlar. id'ler rastgele UUID olduğundan rastgele bir noktadan
 * başlayıp sıradaki kayıtları almak tek ve hızlı bir sorgudur (sayım ya da mekan başına sorgu gerekmez).
 */
export async function randomPlaces(supabase: SupabaseClient, count: number): Promise<RandomPlace[]> {
  const start = `${hex(8)}-${hex(4)}-4${hex(3)}-8${hex(3)}-${hex(12)}`
  const batch = () =>
    supabase
      .from('places')
      .select('id, name, address, average_rating, category_id')
      .eq('status', 'approved')
      .not('category_id', 'in', EXCLUDED_FILTER_VALUE)
      .order('id')
      .limit(count * 6)

  const unique = new Map<string, RandomPlace>()
  const add = (rows: RandomPlace[] | null) => {
    for (const row of rows ?? []) {
      const key = foldTr(row.name)
      if (!unique.has(key)) unique.set(key, row)
    }
  }

  const first = await batch().gte('id', start)
  if (first.error) throw first.error
  add(first.data)
  // Listenin sonuna denk gelindiyse baştan tamamla
  if (unique.size < count) {
    const rest = await batch().lt('id', start)
    if (rest.error) throw rest.error
    add(rest.data)
  }

  const pool = [...unique.values()]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}
