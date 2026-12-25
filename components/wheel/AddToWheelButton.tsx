'use client'
import { Icon } from '@/components/ui/Icon'
import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function AddToWheelButton({ placeId }: { placeId: string }) {
  const [isAdded, setIsAdded] = useState(false)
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
          .from('wheel_slots')
          .select('id')
          .eq('place_id', placeId)
          .eq('user_id', user.id)
          .maybeSingle()
        setIsAdded(!!data)
      }
    }
    fetchData()
  }, [placeId, supabase])

  const toggleWheel = async () => {
    if (!user) {
      router.push('/giris')
      return
    }
    setLoading(true)
    if (isAdded) {
      await supabase.from('wheel_slots').delete().eq('place_id', placeId).eq('user_id', user.id)
      setIsAdded(false)
    } else {
      await supabase.from('wheel_slots').insert({
        place_id: placeId,
        user_id: user.id,
        wheel_name: 'Varsayılan Çark'
      })
      setIsAdded(true)
    }
    setLoading(false)
    router.refresh()
  }

  return (
    <button
      onClick={toggleWheel}
      disabled={loading || loadingUser}
      type="button"
      aria-pressed={isAdded}
      className="action-chip"
    >
      <span><Icon name="wheel" /></span>
      <span>{isAdded ? 'Çarkta ekli' : 'Çarkıma ekle'}</span>
    </button>
  )
}