'use client'

import { Share2 } from 'lucide-react'
import { useNotificationStore } from '@/store/notifications'

export default function ShareButton({ title }: { title: string }) {
  const { addNotification } = useNotificationStore()

  const share = async () => {
    const url = window.location.href
    if (navigator.share) {
      // Kullanıcı paylaşım penceresini kapatırsa hata fırlar; yapılacak bir şey yok
      await navigator.share({ title, url }).catch(() => {})
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      addNotification('Bağlantı kopyalandı', 'success')
    } catch {
      addNotification('Bağlantı kopyalanamadı. Adres çubuğundan kopyalayabilirsin.', 'warning')
    }
  }

  return (
    <button type="button" onClick={share} className="action-chip">
      <Share2 className="h-4 w-4" strokeWidth={1.9} />
      Paylaş
    </button>
  )
}
