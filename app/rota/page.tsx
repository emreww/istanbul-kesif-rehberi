import { unstable_cache } from 'next/cache'
import RoutePlannerView from '@/components/route/RoutePlannerView'
import { EXCLUDED_SET } from '@/lib/categories'
import { createPublicClient } from '@/lib/supabase/public'

// Kategoriler sayfayla birlikte gelir; tarayıcının ayrıca beklemesi gerekmez. Hata saklanmasın diye fırlatılır.
const getCategories = unstable_cache(
  async () => {
    const { data, error } = await createPublicClient().from('categories').select('id, name, slug').order('name')
    if (error) throw new Error(error.message)
    return data.filter((category) => !EXCLUDED_SET.has(category.id))
  },
  ['route-categories'],
  { revalidate: 3600 }
)

export const dynamic = 'force-dynamic'

export default async function RotaPage({ searchParams }: { searchParams: Promise<{ ornek?: string | string[] }> }) {
  const { ornek } = await searchParams
  // Alınamazsa tarayıcı kendisi dener ve hata mesajı gösterir
  const categories = await getCategories().catch(() => null)
  return <RoutePlannerView initialCategories={categories} sampleSlug={typeof ornek === 'string' ? ornek : undefined} />
}
