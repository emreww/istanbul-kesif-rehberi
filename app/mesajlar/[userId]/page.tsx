'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { motion, AnimatePresence } from 'framer-motion'
import { useNotificationStore } from '@/store/notifications'
import {
  ChevronLeft,
  Send,
  Check,
  CheckCheck,
  UserCheck,
  ArrowUpRight,
} from 'lucide-react'

export default function SohbetPage() {
  const params = useParams()
  const receiverId = String(params?.userId ?? '')
  const router = useRouter()

  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [receiver, setReceiver] = useState<any>(null)
  const [sending, setSending] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [loadingPage, setLoadingPage] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const [canMessage, setCanMessage] = useState(false)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const supabase = useMemo(() => createClient(), [])
  const { addNotification } = useNotificationStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const channelRef = useRef<any>(null)
  const canMessageRef = useRef(false)

  useEffect(() => {
    canMessageRef.current = canMessage
  }, [canMessage])

  const getChannelName = (userIdA: string, userIdB: string) => {
    const sorted = [userIdA, userIdB].sort()
    return `chat-${sorted[0]}-${sorted[1]}`
  }

  const appendMessageUnique = (incoming: any) => {
    if (!incoming) return
    setMessages((prev) => {
      if (incoming.id && prev.some((m) => m.id === incoming.id)) {
        return prev.map((m) => (m.id === incoming.id ? { ...m, ...incoming } : m))
      }
      return [...prev, incoming]
    })
  }

  // Kullanıcı, alıcı ve takip durumunu yükle
  useEffect(() => {
    let active = true

    const init = async () => {
      setLoadingPage(true)
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!active) return

      if (!user) {
        router.push('/giris')
        return
      }
      setCurrentUser(user)

      if (!receiverId || receiverId === user.id) {
        setCanMessage(false)
        setLoadingPage(false)
        return
      }

      const [{ data: receiverData, error: receiverError }, { data: followsData, error: followsError }] =
        await Promise.all([
          supabase
            .from('profiles')
            .select('id, username, avatar_url')
            .eq('id', receiverId)
            .single(),
          supabase
            .from('user_follows')
            .select('*')
            .or(
              `and(follower_id.eq.${user.id},following_id.eq.${receiverId}),and(follower_id.eq.${receiverId},following_id.eq.${user.id})`
            ),
        ])

      if (!active) return

      if (receiverError) {
        console.error('Alıcı profili alınamadı:', receiverError.message)
      }
      if (followsError) {
        console.error('Takip durumu alınamadı:', followsError.message)
      }

      setReceiver(receiverData)

      const rows = followsData ?? []
      const iFollowReceiver = rows.some(
        (f: any) =>
          (f.follower_id === user.id && f.following_id === receiverId) ||
          (f.user_id === user.id && f.followed_id === receiverId)
      )
      const receiverFollowsMe = rows.some(
        (f: any) =>
          (f.follower_id === receiverId && f.following_id === user.id) ||
          (f.user_id === receiverId && f.followed_id === user.id)
      )

      setCanMessage(iFollowReceiver && receiverFollowsMe)
      setLoadingPage(false)
    }

    void init()
    return () => {
      active = false
    }
  }, [supabase, receiverId, router])

  // Mesajları yükle ve Realtime kanalı kur
  useEffect(() => {
    if (!currentUser || !receiverId) return

    const channelName = getChannelName(currentUser.id, receiverId)
    const channel = supabase
      .channel(channelName, {
        config: {
          broadcast: { ack: false },
        },
      })
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const msg = payload.new
          if (
            (msg.sender_id === currentUser.id && msg.receiver_id === receiverId) ||
            (msg.sender_id === receiverId && msg.receiver_id === currentUser.id)
          ) {
            appendMessageUnique(msg)
            if (msg.receiver_id === currentUser.id) {
              void supabase.from('messages').update({ is_read: true }).eq('id', msg.id)
              void channel.send({
                type: 'broadcast',
                event: 'read_receipt',
                payload: { readerId: currentUser.id, receiverId },
              })
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        (payload) => {
          const updatedMsg = payload.new
          setMessages((prev) =>
            prev.map((m) => (m.id === updatedMsg.id ? { ...m, is_read: updatedMsg.is_read } : m))
          )
        }
      )
      .on('broadcast', { event: 'new_message' }, ({ payload }) => {
        const msg = payload?.message
        if (!msg) return
        if (
          (msg.sender_id === currentUser.id && msg.receiver_id === receiverId) ||
          (msg.sender_id === receiverId && msg.receiver_id === currentUser.id)
        ) {
          appendMessageUnique(msg)
          if (msg.receiver_id === currentUser.id && msg.id) {
            void supabase.from('messages').update({ is_read: true }).eq('id', msg.id)
            void channel.send({
              type: 'broadcast',
              event: 'read_receipt',
              payload: { readerId: currentUser.id, receiverId },
            })
          }
        }
      })
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (!canMessageRef.current) return
        if (payload.userId === receiverId) {
          setIsTyping(true)
          if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
          typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 3000)
        }
      })
      .on('broadcast', { event: 'read_receipt' }, ({ payload }) => {
        if (payload.readerId === receiverId) {
          setMessages((prev) =>
            prev.map((m) =>
              m.sender_id === currentUser.id && m.receiver_id === receiverId
                ? { ...m, is_read: true }
                : m
            )
          )
        }
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.error('Chat realtime durumu:', status)
        }
      })

    channelRef.current = channel

    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('id, sender_id, receiver_id, content, created_at, is_read')
        .or(
          `and(sender_id.eq.${currentUser.id},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${currentUser.id})`
        )
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Mesajlar yüklenemedi:', error.message)
        return
      }

      setMessages(data ?? [])

      const { data: updatedMessages } = await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('receiver_id', currentUser.id)
        .eq('sender_id', receiverId)
        .eq('is_read', false)
        .select('id')

      if (updatedMessages && updatedMessages.length > 0) {
        void channel.send({
          type: 'broadcast',
          event: 'read_receipt',
          payload: { readerId: currentUser.id, receiverId },
        })
      }
    }

    void fetchMessages()

    return () => {
      void supabase.removeChannel(channel)
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    }
  }, [supabase, currentUser, receiverId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const handleTyping = () => {
    if (!channelRef.current || !currentUser || !canMessageRef.current) return

    void channelRef.current.send({
      type: 'broadcast',
      event: 'typing',
      payload: { userId: currentUser.id },
    })
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !currentUser || sending) return

    if (!canMessage) {
      addNotification('Mesaj gönderebilmek için birbirinizi takip etmeniz gerekiyor.', 'warning')
      return
    }

    setSending(true)
    const content = newMessage.trim()

    const { data: insertedMsg, error } = await supabase
      .from('messages')
      .insert({
        sender_id: currentUser.id,
        receiver_id: receiverId,
        content,
      })
      .select('id, sender_id, receiver_id, content, created_at, is_read')
      .single()

    if (error) {
      addNotification('Mesaj gönderilemedi: ' + error.message, 'warning')
      setSending(false)
      return
    }

    if (insertedMsg) {
      appendMessageUnique(insertedMsg)
      void channelRef.current?.send({
        type: 'broadcast',
        event: 'new_message',
        payload: { message: insertedMsg },
      })
    }

    if (receiverId && receiverId !== currentUser.id) {
      const senderName =
        currentUser.user_metadata?.username || currentUser.email || 'Bir kullanıcı'

      const { error: notifError } = await supabase.from('notifications').insert({
        user_id: receiverId,
        message: `${senderName} sana yeni bir mesaj gönderdi: "${content.slice(0, 60)}${content.length > 60 ? '...' : ''}"`,
        type: 'info',
        read: false,
      })

      if (notifError) {
        console.error('Mesaj bildirimi eklenemedi:', notifError.message)
      }
    }

    setNewMessage('')
    setSending(false)
  }

  if (loadingPage) {
    return (
      <div className="relative h-[calc(100dvh-64px)] bg-[var(--color-ink-950)] flex flex-col items-center justify-center gap-4">
        <div className="w-11 h-11 rounded-full border-4 border-primary-500/20 border-t-primary-500 animate-spin" />
        <p className="text-sm text-gray-400">Sohbet yükleniyor...</p>
      </div>
    )
  }

  return (
    <div className="relative h-[calc(100dvh-64px)] flex flex-col bg-[var(--color-ink-950)] text-gray-100">
      {/* Boğaz Gecesi ambient ışık katmanı */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(55% 45% at 18% 6%, rgba(255, 107, 74, 0.1), transparent 65%), radial-gradient(50% 45% at 85% 20%, rgba(20, 168, 159, 0.09), transparent 65%)',
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col h-full max-w-3xl mx-auto w-full px-4 sm:px-6 py-4">
        {/* SOHBET ÜST ÇUBUĞU */}
        <div className="glass-panel px-4 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/mesajlar"
              aria-label="Mesajlara dön"
              className="w-9 h-9 rounded-xl bg-[var(--color-ink-900)] border border-white/10 hover:border-primary-400/40 flex items-center justify-center text-gray-300 hover:text-white transition shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </Link>

            <Link
              href={`/profil/${receiverId}`}
              className="flex items-center gap-3 min-w-0 group"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-500/30 to-secondary-500/30 border border-white/15 group-hover:border-primary-400/50 flex items-center justify-center font-serif text-lg text-white font-bold overflow-hidden shrink-0 transition-colors">
                {receiver?.avatar_url ? (
                  <img
                    src={receiver.avatar_url}
                    alt={receiver?.username || 'Kullanıcı'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  receiver?.username?.[0]?.toUpperCase() || 'K'
                )}
              </div>

              <div className="min-w-0">
                <h1 className="font-serif text-lg sm:text-xl text-white group-hover:text-primary-300 transition-colors truncate">
                  {receiver?.username || 'Sohbet'}
                </h1>

                {isTyping && canMessage ? (
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="flex gap-1">
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                    </div>
                    <span className="text-[11px] font-medium text-secondary-300">yazıyor</span>
                  </div>
                ) : (
                  <p className="text-[11px] text-gray-400 truncate">
                    {canMessage ? 'Karşılıklı takipleşme aktif' : 'Direkt mesaj'}
                  </p>
                )}
              </div>
            </Link>
          </div>

          <Link
            href={`/profil/${receiverId}`}
            className="btn-secondary btn-sm shrink-0 hidden sm:inline-flex"
          >
            <span>Profil</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-primary-400" />
          </Link>
        </div>

        {/* MESAJ AKIŞI */}
        <div className="flex-1 overflow-y-auto py-5 px-1 space-y-3">
          {messages.length === 0 && (
            <div className="text-center py-12 px-4">
              <p className="text-xs text-gray-400">
                {receiver?.username || 'Bu kaşif'} ile sohbeti başlatmak için ilk mesajını yaz.
              </p>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              const isMine = msg.sender_id === currentUser?.id
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[78%] sm:max-w-[72%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words shadow-md ${
                      isMine
                        ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-br-sm shadow-primary-500/15'
                        : 'bg-[var(--color-ink-900)] border border-white/10 text-gray-100 rounded-bl-sm'
                    }`}
                  >
                    <p>{msg.content}</p>
                    <div
                      className={`text-[10px] mt-1 flex items-center justify-end gap-1 ${
                        isMine ? 'text-white/80' : 'text-gray-400'
                      }`}
                    >
                      <span>
                        {new Date(msg.created_at).toLocaleTimeString('tr-TR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {isMine && (
                        <span className="inline-flex items-center gap-0.5">
                          {msg.is_read ? (
                            <>
                              <CheckCheck className="w-3.5 h-3.5 text-secondary-200" />
                              <span className="text-[10px]">Görüldü</span>
                            </>
                          ) : (
                            <Check className="w-3 h-3" />
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>

          {isTyping && canMessage && (
            <div className="flex justify-start">
              <div className="bg-[var(--color-ink-900)] border border-white/10 text-gray-200 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1.5">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* KARŞILIKLI TAKİP UYARISI */}
        {!canMessage && (
          <div className="mb-3 px-4 py-3 rounded-2xl bg-gold-500/10 border border-gold-400/35 text-xs text-gold-200 flex items-center justify-center gap-2 text-center shrink-0">
            <UserCheck className="w-4 h-4 text-gold-300 shrink-0" />
            <span>Mesajlaşabilmek için bu kullanıcı ile karşılıklı takipleşmeniz gerekiyor.</span>
          </div>
        )}

        {/* MESAJ YAZMA ALANI */}
        <form
          onSubmit={handleSend}
          className="glass-panel p-2.5 flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={newMessage}
            disabled={!canMessage || sending}
            onChange={(e) => {
              setNewMessage(e.target.value)
              handleTyping()
            }}
            placeholder={canMessage ? 'Bir mekan öner veya mesaj yaz...' : 'Takipleşme gerekli...'}
            className="input-field !rounded-full !py-2.5 !px-4 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            aria-label="Mesaj gönder"
            disabled={!canMessage || sending || !newMessage.trim()}
            className="w-11 h-11 rounded-full bg-primary-500 hover:bg-primary-400 text-white flex items-center justify-center transition shrink-0 shadow-lg shadow-primary-500/25 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" strokeWidth={2.2} />
          </button>
        </form>
      </div>

      <style jsx>{`
        .typing-dot {
          width: 6px;
          height: 6px;
          background-color: var(--color-secondary-300);
          border-radius: 9999px;
          animation: typingBlink 1.2s infinite both;
        }
        .typing-dot:nth-child(2) {
          animation-delay: 0.2s;
        }
        .typing-dot:nth-child(3) {
          animation-delay: 0.4s;
        }
        @keyframes typingBlink {
          0%,
          60%,
          100% {
            opacity: 0.3;
            transform: scale(0.8);
          }
          30% {
            opacity: 1;
            transform: scale(1.2);
          }
        }
      `}</style>
    </div>
  )
}