import type { SupabaseClient } from '@supabase/supabase-js'
import { EXCLUDED_FILTER_VALUE } from '@/lib/categories'

/**
 * Sitede görünen "mekan sayısı"nın tek kaynağı: onaylı ve rehbere uygun kategorideki kayıtlar.
 * Onaylı tüm kayıtlar ATM, eczane gibi rehber dışı kategorileri de içerir; o toplam gösterilmez.
 */
export function guidePlaceCount(supabase: SupabaseClient) {
  return supabase
    .from('places')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'approved')
    .not('category_id', 'in', EXCLUDED_FILTER_VALUE)
}
