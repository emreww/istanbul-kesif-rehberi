'use client'
import { Icon } from '@/components/ui/Icon'
import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function FavoriteButton({ placeId }: { placeId: string }) {
  const [isFavorite, setIsFavorite] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [loadingUser, setLoadingUser] = useState(true)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoadingUser(false)

      if (user) {
        const { data } = await supabase
          .from('favorites')
          .select('id')
          .eq('place_id', placeId)
          .eq('user_id', user.id)
          .maybeSingle()
        setIsFavorite(!!data)
      }
    }
    fetchData()
  }, [placeId, supabase])

  const toggleFavorite = async () => {
    if (!user) {
      router.push('/giris')
      return
    }
    setLoading(true)
    if (isFavorite) {
      await supabase.from('favorites').delete().eq('place_id', placeId).eq('user_id', user.id)
      setIsFavorite(false)
    } else {
      await supabase.from('favorites').insert({ place_id: placeId, user_id: user.id })
      setIsFavorite(true)
    }
    setLoading(false)
    router.refresh()
  }

  return (
    <button
      onClick={toggleFavorite}
      disabled={loading || loadingUser}
      type="button"
      aria-pressed={isFavorite}
      className="action-chip"
    >
      <Icon name="heart" className={isFavorite ? 'fill-current text-primary-400' : ''} />
      <span>{isFavorite ? 'Favorilerde' : 'Favorilere ekle'}</span>
    </button>
  )
}