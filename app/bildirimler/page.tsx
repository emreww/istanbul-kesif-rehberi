'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bell,
  CheckCheck,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Info,
  Sparkles,
} from 'lucide-react'

interface NotificationItem {
  id: string
  user_id: string
  message: string
  type: 'success' | 'warning' | 'info' | string
  read: boolean
  created_at: string
  group_key?: string | null
}

function formatRelativeTime(isoDate: string) {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000))
  if (diffSec < 60) return 'Az önce'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin} dk önce`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour} sa önce`
  const diffDay = Math.floor(diffHour / 24)
  if (diffDay < 7) return `${diffDay} gün önce`
  return new Date(isoDate).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function EmptyMailboxIllustration() {
  return (
    <div className="relative mx-auto w-44 h-44 flex items-center justify-center select-none">
      {/* Arka plan yumuşak Boğaz parıltısı */}
      <div className="absolute inset-4 rounded-full bg-primary-500/15 blur-2xl animate-pulse" />
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="relative w-40 h-40 drop-shadow-[0_12px_28px_rgba(255,107,74,0.18)]"
      >
        {/* Zemin gölgesi */}
        <ellipse cx="100" cy="172" rx="52" ry="8" fill="rgba(255,255,255,0.06)" />

        {/* Direk */}
        <rect
          x="93"
          y="116"
          width="14"
          height="54"
          rx="5"
          fill="var(--color-ink-900)"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="2"
        />

        {/* Posta kutusu gövdesi */}
        <path
          d="M52 72C52 54.3269 66.3269 40 84 40H126C143.673 40 158 54.3269 158 72V112C158 116.418 154.418 120 150 120H60C55.5817 120 52 116.418 52 112V72Z"
          fill="var(--color-ink-950)"
          stroke="var(--color-primary-400)"
          strokeOpacity="0.4"
          strokeWidth="2.5"
        />

        {/* Ön kapak / kemer */}
        <path
          d="M52 72C52 54.3269 66.3269 40 84 40C101.673 40 116 54.3269 116 72V120H60C55.5817 120 52 116.418 52 112V72Z"
          fill="var(--color-ink-900)"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="2"
        />

        {/* Mektup yarık ve zarf ucu */}
        <rect x="68" y="68" width="32" height="5" rx="2.5" fill="var(--color-ink-950)" />
        <path
          d="M71 70L84 60L97 70"
          stroke="var(--color-gold-300)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Posta bayrağı */}
        <g transform="translate(132, 66)">
          <circle cx="0" cy="18" r="5" fill="var(--color-primary-400)" />
          <path
            d="M0 18V2H18L14 7.5L18 13H0"
            fill="rgba(255, 107, 74, 0.25)"
            stroke="var(--color-primary-400)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>

        {/* Küçük parıltı yıldızları */}
        <circle cx="38" cy="54" r="2.5" fill="var(--color-gold-300)" opacity="0.75" />
        <circle cx="166" cy="46" r="2" fill="var(--color-secondary-300)" opacity="0.75" />
        <path
          d="M164 88L166 93L171 95L166 97L164 102L162 97L157 95L162 93L164 88Z"
          fill="var(--color-gold-300)"
          opacity="0.7"
        />
      </svg>
    </div>
  )
}

export default function BildirimlerPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [userId, setUserId] = useState<string | null>(null)
  const [loadingUser, setLoadingUser] = useState(true)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [busyAll, setBusyAll] = useState(false)

  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const fetchNotifications = useCallback(
    async (uid: string) => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) {
        console.error('Bildirimler alınamadı:', error.message)
        return
      }
      setNotifications((data ?? []) as NotificationItem[])
    },
    [supabase]
  )

  useEffect(() => {
    let active = true

    const init = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!active) return

      if (!user) {
        setLoadingUser(false)
        router.push('/giris')
        return
      }

      setUserId(user.id)
      await fetchNotifications(user.id)
      if (active) setLoadingUser(false)
    }

    void init()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      const nextUserId = session?.user?.id ?? null
      setUserId(nextUserId)
      if (nextUserId) {
        void fetchNotifications(nextUserId)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [supabase, router, fetchNotifications])

  useEffect(() => {
    if (!userId) return

    const refresh = () => {
      void fetchNotifications(userId)
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refresh()
      }
    }

    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [userId, fetchNotifications])

  useEffect(() => {
    if (!userId) return

    const channel = supabase
      .channel(`notifications-live-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const incoming = payload.new as NotificationItem
          setNotifications((prev) => {
            if (prev.some((n) => n.id === incoming.id)) return prev
            return [incoming, ...prev]
          })
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const updated = payload.new as NotificationItem
          setNotifications((prev) => prev.map((n) => (n.id === updated.id ? updated : n)))
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const deletedId = (payload.old as { id?: string })?.id
          if (!deletedId) return
          setNotifications((prev) => prev.filter((n) => n.id !== deletedId))
        }
      )
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.error('Bildirim kanal hatası:', status)
        }
      })

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [userId, supabase])

  const markAsRead = async (notification: NotificationItem) => {
    if (notification.read) return
    setNotifications((prev) =>
      prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
    )
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notification.id)

    if (error) {
      console.error('Okundu işaretlenemedi:', error.message)
    }
  }

  const markAllAsRead = async () => {
    if (!userId || busyAll) return
    setBusyAll(true)
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', userId)
      .eq('read', false)

    if (error) {
      console.error('Tümü okundu işaretlenemedi:', error.message)
    }
    setBusyAll(false)
  }

  const handleDelete = async (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
    const { error } = await supabase.from('notifications').delete().eq('id', id)
    if (error) {
      console.error('Bildirim silinemedi:', error.message)
      if (userId) void fetchNotifications(userId)
    }
  }

  const clearAll = async () => {
    if (!userId || busyAll || notifications.length === 0) return
    setBusyAll(true)
    setNotifications([])
    const { error } = await supabase.from('notifications').delete().eq('user_id', userId)
    if (error) {
      console.error('Bildirimler temizlenemedi:', error.message)
      await fetchNotifications(userId)
    }
    setBusyAll(false)
  }

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  )

  const visibleNotifications = useMemo(
    () => (filter === 'unread' ? notifications.filter((n) => !n.read) : notifications),
    [notifications, filter]
  )

  const getTypeStyle = (type: string) => {
    if (type === 'success') {
      return {
        icon: <CheckCircle2 className="w-5 h-5 text-secondary-300" />,
        badgeBg: 'bg-secondary-500/15 border-secondary-400/30',
        label: 'Başarılı',
      }
    }
    if (type === 'warning') {
      return {
        icon: <AlertTriangle className="w-5 h-5 text-gold-300" />,
        badgeBg: 'bg-gold-500/15 border-gold-400/30',
        label: 'Uyarı',
      }
    }
    return {
      icon: <Info className="w-5 h-5 text-primary-300" />,
      badgeBg: 'bg-primary-500/15 border-primary-400/30',
      label: 'Bilgi',
    }
  }

  if (loadingUser) {
    return (
      <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 space-y-4">
          <div className="h-11 w-56 rounded-2xl bg-[var(--color-ink-900)] border border-white/10 animate-pulse" />
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-[var(--color-ink-900)]/75 border border-white/10 animate-pulse"
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] text-gray-100 pb-20">
      {/* Boğaz Gecesi ambient ışık katmanı */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(55% 45% at 18% 6%, rgba(255, 107, 74, 0.11), transparent 65%), radial-gradient(50% 45% at 85% 20%, rgba(20, 168, 159, 0.09), transparent 65%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 pt-10">
        {/* ÜST BAŞLIK & KONTROLLER */}
        <div className="animate-[var(--animate-page-enter)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <p className="kicker mb-2.5">
                Anlık Güncellemeler {unreadCount > 0 && `· ${unreadCount} Yeni`}
              </p>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-primary-500/15 border border-primary-400/35 flex items-center justify-center text-primary-300 shadow-[0_0_24px_rgba(255,107,74,0.18)] shrink-0">
                  <Bell className="w-5 h-5" strokeWidth={2} />
                </div>
                <h1 className="display text-4xl sm:text-5xl text-white">
                  <span className="gradient-text-orange">Bildirimler</span>
                </h1>
              </div>
              <p className="text-gray-300 text-xs sm:text-sm mt-2">
                Hesabın, önerilerin ve kaşif etkileşimlerinle ilgili son gelişmeler.
              </p>
            </div>

            {notifications.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    disabled={busyAll}
                    className="btn-secondary btn-sm disabled:opacity-50"
                  >
                    <CheckCheck className="w-3.5 h-3.5 text-secondary-300" />
                    <span>Tümünü Okundu Yap</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearAll}
                  disabled={busyAll}
                  className="btn-sm inline-flex items-center gap-1.5 rounded-full bg-red-950/60 border border-red-500/35 text-red-200 hover:bg-red-900/60 transition cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Temizle</span>
                </button>
              </div>
            )}
          </div>

          {/* FİLTRE SEKMELERİ */}
          {notifications.length > 0 && (
            <div className="inline-flex rounded-full bg-[var(--color-ink-900)] border border-white/10 p-1 mb-6">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  filter === 'all'
                    ? 'bg-primary-500 text-white font-semibold shadow-sm'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                Tümü ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('unread')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  filter === 'unread'
                    ? 'bg-primary-500 text-white font-semibold shadow-sm'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                Okunmamış ({unreadCount})
              </button>
            </div>
          )}
        </div>

        {/* LİSTE VEYA POSTA KUTUSU BOŞ DURUMU */}
        {visibleNotifications.length > 0 ? (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {visibleNotifications.map((notification) => {
                const style = getTypeStyle(notification.type)
                return (
                  <motion.div
                    key={notification.id}
                    layout
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 24, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    onClick={() => void markAsRead(notification)}
                    className={`group relative rounded-2xl p-4 sm:p-5 border transition-all cursor-pointer flex items-start gap-3.5 backdrop-blur-md ${
                      notification.read
                        ? 'bg-[var(--color-ink-900)]/70 border-white/10 hover:border-white/20'
                        : 'bg-gradient-to-r from-primary-500/[0.13] via-[var(--color-ink-900)] to-[var(--color-ink-900)] border-primary-400/40 shadow-[0_10px_30px_rgba(255,107,74,0.1)] hover:border-primary-400/60'
                    }`}
                  >
                    {/* Okunmamış nokta göstergesi */}
                    {!notification.read && (
                      <span className="absolute top-4 right-4 sm:hidden w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
                    )}

                    {/* Tür İkonu */}
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${style.badgeBg}`}
                    >
                      {style.icon}
                    </div>

                    {/* İçerik */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                          {style.label}
                        </span>
                        {!notification.read && (
                          <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 border border-primary-400/35">
                            Yeni
                          </span>
                        )}
                      </div>

                      <p
                        className={`text-sm leading-relaxed break-words ${
                          notification.read ? 'text-gray-300' : 'text-white font-medium'
                        }`}
                      >
                        {notification.message}
                      </p>

                      <span className="inline-block text-[11px] text-gray-400 mt-2">
                        {formatRelativeTime(notification.created_at)}
                      </span>
                    </div>

                    {/* Sil Butonu */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        void handleDelete(notification.id)
                      }}
                      className="p-2 rounded-xl text-gray-400 hover:text-red-300 hover:bg-red-500/15 transition shrink-0 cursor-pointer"
                      title="Bildirimi sil"
                      aria-label="Bildirimi sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel px-6 py-12 text-center"
          >
            <EmptyMailboxIllustration />

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-semibold mt-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Posta Kutun Tertemiz</span>
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl text-white mt-3">
              {filter === 'unread' ? 'Okunmamış bildirimin yok' : 'Henüz yeni bir bildirimin yok'}
            </h2>

            <p className="text-sm text-gray-400 max-w-md mx-auto mt-2 leading-relaxed">
              {filter === 'unread'
                ? 'Tüm bildirimlerini inceledin. Geçmiş bildirimlerini görmek için tümü sekmesine geçebilirsin.'
                : 'Mekan önerilerin onaylandığında, yorumlarına beğeni geldiğinde veya biri seni takip ettiğinde burada görünecek.'}
            </p>

            {filter === 'unread' && (
              <div className="mt-7 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="btn-primary"
                >
                  Tüm Bildirimleri Göster
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}