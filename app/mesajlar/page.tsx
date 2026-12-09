'use client'

import { useState, useEffect, useMemo, useCallback, type CSSProperties } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  MessageCircle,
  Search,
  Users,
  ArrowRight,
  X,
} from 'lucide-react'

interface ConversationItem {
  userId: string
  username: string
  avatarUrl: string | null
  lastMessage: string
  createdAt: string
  isRead: boolean
  unreadCount: number
}

function formatConversationDate(isoDate: string) {
  const date = new Date(isoDate)
  const now = new Date()
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()

  if (isToday) {
    return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
  }
  return date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' })
}

/* Boş durum ince belli çay bardağı illüstrasyonu */
function TurkishTeaEmptyIcon() {
  return (
    <svg viewBox="0 0 100 124" width="72" aria-hidden="true" className="mx-auto select-none">
      <g fill="none" stroke="var(--color-primary-300)" strokeWidth="2" strokeLinecap="round">
        <path d="M40 46 Q33 34 41 22 T40 3" className="scene-steam" style={{ '--delay': '0s' } as CSSProperties} />
        <path d="M50 43 Q58 31 49 19 T51 1" className="scene-steam" style={{ '--delay': '0.9s' } as CSSProperties} />
        <path d="M60 46 Q53 35 61 23 T59 5" className="scene-steam" style={{ '--delay': '1.8s' } as CSSProperties} />
      </g>
      <ellipse cx="50" cy="112" rx="34" ry="6" fill="var(--color-gray-200)" />
      <ellipse cx="50" cy="111" rx="26" ry="3.8" fill="none" stroke="var(--color-secondary-400)" strokeWidth="1.2" />
      <path d="M35 62 C39 74 39 82 33 107 Q50 111 67 107 C61 82 61 74 65 62 Z" fill="var(--color-primary-700)" />
      <ellipse cx="50" cy="62" rx="15" ry="2.5" fill="var(--color-primary-500)" />
      <path
        d="M33 51 C39 72 39 81 32 108 Q50 113 68 108 C61 81 61 72 67 51 Z"
        fill="rgba(248, 250, 252, 0.12)"
        stroke="var(--color-gray-200)"
        strokeOpacity="0.6"
        strokeWidth="1.6"
      />
      <rect x="69" y="104" width="7" height="6" rx="1" fill="var(--color-gray-50)" transform="rotate(-12 72 107)" />
    </svg>
  )
}

export default function MesajlarPage() {
  const [conversations, setConversations] = useState<ConversationItem[]>([])
  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const loadConversations = useCallback(
    async (uid: string) => {
      const { data: messages, error } = await supabase
        .from('messages')
        .select('id, content, created_at, is_read, sender_id, receiver_id')
        .or(`sender_id.eq.${uid},receiver_id.eq.${uid}`)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Mesajlar alınamadı:', error.message)
        setConversations([])
        return
      }

      if (!messages || messages.length === 0) {
        setConversations([])
        return
      }

      const partnerIds = Array.from(
        new Set(
          messages
            .map((msg: any) => (msg.sender_id === uid ? msg.receiver_id : msg.sender_id))
            .filter(Boolean)
        )
      )

      const profileMap = new Map<string, { username?: string | null; avatar_url?: string | null }>()

      if (partnerIds.length > 0) {
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('id, username, avatar_url')
          .in('id', partnerIds)

        if (profilesError) {
          console.error('Profiller alınamadı:', profilesError.message)
        } else {
          ;(profilesData ?? []).forEach((p: any) => {
            profileMap.set(p.id, {
              username: p.username,
              avatar_url: p.avatar_url,
            })
          })
        }
      }

      const conversationMap = new Map<string, ConversationItem>()

      messages.forEach((msg: any) => {
        const partnerId = msg.sender_id === uid ? msg.receiver_id : msg.sender_id
        if (!partnerId) return

        const profile = profileMap.get(partnerId)
        const isIncomingUnread = msg.receiver_id === uid && !msg.is_read

        const existing = conversationMap.get(partnerId)
        if (!existing) {
          conversationMap.set(partnerId, {
            userId: partnerId,
            username: profile?.username || 'İstanbul Kaşifi',
            avatarUrl: profile?.avatar_url || null,
            lastMessage: msg.content,
            createdAt: msg.created_at,
            isRead: msg.sender_id === uid ? true : Boolean(msg.is_read),
            unreadCount: isIncomingUnread ? 1 : 0,
          })
        } else if (isIncomingUnread) {
          existing.unreadCount += 1
        }
      })

      setConversations(Array.from(conversationMap.values()))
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
        router.push('/giris')
        return
      }

      setUserId(user.id)
      await loadConversations(user.id)
      if (active) setLoading(false)
    }

    void init()
    return () => {
      active = false
    }
  }, [supabase, router, loadConversations])

  useEffect(() => {
    if (!userId) return

    const channel = supabase
      .channel(`conversations-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        (payload) => {
          const row = (payload.new || payload.old) as any
          if (!row) return
          if (row.sender_id === userId || row.receiver_id === userId) {
            void loadConversations(userId)
          }
        }
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [userId, supabase, loadConversations])

  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  )

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return conversations
    return conversations.filter(
      (c) =>
        c.username.toLowerCase().includes(q) || c.lastMessage.toLowerCase().includes(q)
    )
  }, [conversations, searchQuery])

  if (loading) {
    return (
      <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 space-y-4">
          <div className="h-11 w-52 rounded-2xl bg-[var(--color-ink-900)] border border-white/10 animate-pulse" />
          <div className="glass-panel divide-y divide-white/10 overflow-hidden">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3.5 p-4 animate-pulse">
                <div className="w-12 h-12 rounded-2xl bg-white/10 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 rounded bg-white/10" />
                  <div className="h-3.5 w-3/4 rounded bg-white/5" />
                </div>
              </div>
            ))}
          </div>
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

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 pt-10 animate-[var(--animate-page-enter)]">
        {/* ÜST BAŞLIK */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="kicker mb-2.5">
              Direkt Mesajlar {totalUnread > 0 && `· ${totalUnread} Okunmamış`}
            </p>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-secondary-500/15 border border-secondary-400/35 flex items-center justify-center text-secondary-300 shadow-[0_0_24px_rgba(20,168,159,0.16)] shrink-0">
                <MessageCircle className="w-5 h-5" strokeWidth={2} />
              </div>
              <h1 className="display text-4xl sm:text-5xl text-white">
                <span className="gradient-text-orange">Mesajlar</span>
              </h1>
            </div>
            <p className="text-gray-300 text-xs sm:text-sm mt-2">
              İstanbul kaşifleriyle rota önerileri ve mekan sohbetlerin.
            </p>
          </div>

          <Link href="/kullanicilar" className="btn-secondary btn-sm self-start sm:self-auto shrink-0">
            <Users className="w-3.5 h-3.5 text-secondary-300" />
            <span>Kaşiflere Göz At</span>
          </Link>
        </div>

        {/* SOHBET ARAMA */}
        {conversations.length > 0 && (
          <div className="mb-5 relative">
            <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Sohbetlerde kişi veya mesaj ara..."
              className="input-field !pl-10 !pr-9"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Aramayı temizle"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* KONUŞMA LİSTESİ VEYA BOŞ DURUM */}
        {filteredConversations.length > 0 ? (
          <div className="glass-panel divide-y divide-white/10 overflow-hidden">
            {filteredConversations.map((conv) => (
              <Link
                key={conv.userId}
                href={`/mesajlar/${conv.userId}`}
                className={`group flex items-center gap-3.5 p-4 sm:p-5 transition-colors ${
                  conv.unreadCount > 0
                    ? 'bg-primary-500/[0.08] hover:bg-primary-500/[0.14]'
                    : 'hover:bg-white/[0.04]'
                }`}
              >
                <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500/30 to-secondary-500/30 border border-white/15 group-hover:border-primary-400/50 flex items-center justify-center font-serif text-lg text-white font-bold overflow-hidden shrink-0 transition-colors">
                  {conv.avatarUrl ? (
                    <img
                      src={conv.avatarUrl}
                      alt={conv.username}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    conv.username[0]?.toUpperCase() || 'K'
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif text-lg text-white group-hover:text-primary-300 transition-colors truncate">
                      {conv.username}
                    </span>
                    <span
                      className={`text-xs shrink-0 ${
                        conv.unreadCount > 0 ? 'text-primary-300 font-semibold' : 'text-gray-400'
                      }`}
                    >
                      {formatConversationDate(conv.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p
                      className={`text-sm truncate ${
                        conv.unreadCount > 0 ? 'font-medium text-gray-100' : 'text-gray-400'
                      }`}
                    >
                      {conv.lastMessage}
                    </p>
                    {conv.unreadCount > 0 ? (
                      <span className="px-2 py-0.5 text-[11px] font-bold bg-primary-500 text-white rounded-full shrink-0 shadow-sm">
                        {conv.unreadCount}
                      </span>
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 text-gray-600 group-hover:text-primary-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : conversations.length > 0 ? (
          <div className="glass-card p-8 text-center">
            <p className="text-sm text-gray-300">
              "<span className="text-white font-semibold">{searchQuery}</span>" ile eşleşen sohbet bulunamadı.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="btn-secondary btn-sm mt-4"
            >
              Aramayı Temizle
            </button>
          </div>
        ) : (
          <div className="glass-card p-10 text-center flex flex-col items-center space-y-3">
            <TurkishTeaEmptyIcon />
            <p className="kicker justify-center pt-1">Sohbet Başlat</p>
            <h2 className="font-serif text-2xl text-white">Henüz mesajın yok</h2>
            <p className="text-gray-400 text-sm max-w-md leading-relaxed">
              Takip ettiğin kaşiflerin profiline gidip “Mesaj Gönder” butonunu kullanarak mekan önerileri paylaşabilirsin.
            </p>
            <div className="pt-2">
              <Link href="/kullanicilar" className="btn-primary">
                <Users className="w-4 h-4" />
                <span>Kaşifleri Keşfet</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}