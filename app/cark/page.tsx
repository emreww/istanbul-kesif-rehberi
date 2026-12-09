'use client'

import { useState, useEffect, useMemo, useRef, useCallback, type CSSProperties } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import {
  Compass,
  Sparkles,
  Shuffle,
  RotateCw,
  Share2,
  Star,
  MapPin,
  Trash2,
  Lock,
  Copy,
  Check,
  X,
  ArrowRight,
  Search,
  ListChecks,
} from 'lucide-react'

interface WheelItem {
  id: string
  name: string
  address: string
  average_rating: number
  category_name?: string
  category_icon?: string
}

/* Boğaz Gecesi uyumlu canlı çark dilim renkleri */
const RENKLER = [
  '#ff6b4a', // Mercan (Primary 500)
  '#14a89f', // İznik Turkuazı (Secondary 500)
  '#d97706', // Kehribar Altın
  '#6366f1', // Gece İndigosu
  '#e11d48', // Yakut Kırmızısı
  '#0d9488', // Derin Teal
  '#ea580c', // Gün Batımı Turuncusu
  '#7c3aed', // Erguvan Moru
  '#0284c7', // Boğaz Mavisi
  '#059669', // Zümrüt Yeşili
  '#db2777', // Gül Kurusu
  '#2563eb', // Kraliyet Mavisi
]

const excludedCategoryIds = [
  5, 9, 10, 11, 14, 16, 18, 19, 20, 22, 24, 26, 28, 29, 32, 33, 34, 36, 38,
  40, 41, 43, 45, 48, 51, 54, 55, 56, 57, 59, 60, 61, 62, 63, 64, 66, 67, 68,
  69, 70, 72, 73, 74, 75, 77, 78, 79, 80, 82, 87, 88, 89, 91, 92, 94, 98, 99,
  100, 101, 102, 103, 104,
  37, 49, 52, 53, 71, 86, 90, 105, 106, 107, 114, 115, 117, 118, 121, 122,
  123, 124, 125, 128, 129, 131, 132, 133, 135, 137,
]

const SPIN_DURATION_MS = 5000

/* Arka Plan: Tarihi Denizci Pusulası & Yıldız Haritası Sahnesi (Sıfır JS · Saf SVG + CSS) */
function FortuneCompassScene() {
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5)
  const stars = [
    [8, 14, 2, 3.4, 0.2],
    [18, 28, 1.5, 4.1, 1.1],
    [26, 10, 2, 3.1, 0.6],
    [76, 12, 2.5, 3.7, 1.5],
    [88, 24, 1.5, 4.2, 0.4],
    [92, 46, 2, 3.5, 1.9],
    [12, 68, 1.5, 3.8, 0.9],
    [84, 74, 2, 3.2, 1.3],
    [22, 84, 1.5, 4.0, 2.1],
  ]

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden select-none">
      {/* Derin gece mavisi + mercan & turkuaz ambient parlama */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 50% at 38% 46%, rgba(255, 107, 74, 0.14), rgba(20, 168, 159, 0.1) 48%, transparent 78%), linear-gradient(to bottom, #070c18 0%, #0a1020 55%, #070c18 100%)',
        }}
      />

      {/* Yıldızlar */}
      {stars.map(([left, top, size, dur, delay], i) => (
        <span
          key={i}
          className="scene-star absolute rounded-full bg-white"
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              '--dur': `${dur}s`,
              '--delay': `${delay}s`,
            } as CSSProperties
          }
        />
      ))}

      {/* Dönen Osmanlı / Denizci Pusulası */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 lg:left-[38%]">
        <svg viewBox="0 0 800 800" className="h-[780px] w-[780px] sm:h-[940px] sm:w-[940px] opacity-30">
          {/* Saat yönünde dönen dış derece halkası */}
          <g className="scene-compass-cw">
            <circle cx="400" cy="400" r="372" fill="none" stroke="var(--color-secondary-400)" strokeWidth="1" strokeDasharray="4 6" />
            <circle cx="400" cy="400" r="350" fill="none" stroke="var(--color-gold-300)" strokeWidth="0.9" strokeOpacity="0.6" />
            {ticks.map((deg) => {
              const isMajor = deg % 30 === 0
              const r1 = isMajor ? 336 : 343
              const r2 = 350
              const rad = (deg * Math.PI) / 180
              return (
                <line
                  key={deg}
                  x1={400 + r1 * Math.cos(rad)}
                  y1={400 + r1 * Math.sin(rad)}
                  x2={400 + r2 * Math.cos(rad)}
                  y2={400 + r2 * Math.sin(rad)}
                  stroke={isMajor ? 'var(--color-gold-300)' : 'var(--color-secondary-300)'}
                  strokeWidth={isMajor ? '1.6' : '0.8'}
                />
              )
            })}
          </g>

          {/* Saat yönünün tersine dönen iç Pusula Gülü */}
          <g className="scene-compass-ccw">
            <circle cx="400" cy="400" r="275" fill="none" stroke="var(--color-primary-400)" strokeWidth="0.9" strokeOpacity="0.55" />
            <circle cx="400" cy="400" r="215" fill="none" stroke="var(--color-secondary-300)" strokeWidth="0.8" strokeDasharray="2 8" />

            {/* 8 yönlü yıldız kolları */}
            {[0, 45, 90, 135].map((angle) => (
              <g key={angle} transform={`rotate(${angle} 400 400)`}>
                <polygon
                  points="400,130 412,388 400,400 388,388"
                  fill={angle % 90 === 0 ? 'var(--color-gold-300)' : 'var(--color-secondary-400)'}
                  fillOpacity={angle % 90 === 0 ? '0.45' : '0.28'}
                />
                <polygon
                  points="400,670 412,412 400,400 388,412"
                  fill={angle % 90 === 0 ? 'var(--color-primary-400)' : 'var(--color-secondary-400)'}
                  fillOpacity="0.25"
                />
              </g>
            ))}

            {/* Yön harfleri */}
            <text x="400" y="112" textAnchor="middle" fill="var(--color-gold-300)" fontSize="14" fontWeight="700" letterSpacing="2">K</text>
            <text x="688" y="405" textAnchor="middle" fill="var(--color-secondary-300)" fontSize="13" fontWeight="700">D</text>
            <text x="400" y="698" textAnchor="middle" fill="var(--color-secondary-300)" fontSize="13" fontWeight="700">G</text>
            <text x="112" y="405" textAnchor="middle" fill="var(--color-secondary-300)" fontSize="13" fontWeight="700">B</text>
          </g>
        </svg>
      </div>
    </div>
  )
}

/* Web Audio API ile çark tık sesi ve zafer melodisi */
class WheelSoundFX {
  private ctx: AudioContext | null = null

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
  }

  playTick(frequency = 650) {
    try {
      this.initCtx()
      if (!this.ctx) return
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(frequency, this.ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.04)

      gain.gain.setValueAtTime(0.22, this.ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04)

      osc.connect(gain)
      gain.connect(this.ctx.destination)

      osc.start()
      osc.stop(this.ctx.currentTime + 0.045)
    } catch {
      // Sessiz kal
    }
  }

  playWin() {
    try {
      this.initCtx()
      if (!this.ctx) return
      const notes = [523.25, 659.25, 783.99, 1046.5]
      notes.forEach((freq, idx) => {
        if (!this.ctx) return
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.1)

        gain.gain.setValueAtTime(0.25, this.ctx.currentTime + idx * 0.1)
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + idx * 0.1 + 0.4)

        osc.connect(gain)
        gain.connect(this.ctx.destination)

        osc.start(this.ctx.currentTime + idx * 0.1)
        osc.stop(this.ctx.currentTime + idx * 0.1 + 0.45)
      })
    } catch {
      // Sessiz kal
    }
  }
}

const soundFX = new WheelSoundFX()

function launchConfetti() {
  const colors = ['#ff6b4a', '#2cc4b8', '#ffc53d', '#ff9a85', '#5fdccf', '#fde68a']
  for (let i = 0; i < 60; i++) {
    const el = document.createElement('div')
    el.style.position = 'fixed'
    el.style.top = '40%'
    el.style.left = '50%'
    el.style.width = Math.random() * 8 + 6 + 'px'
    el.style.height = Math.random() * 12 + 8 + 'px'
    el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)]
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px'
    el.style.zIndex = '9999'
    el.style.pointerEvents = 'none'
    document.body.appendChild(el)

    const angle = Math.random() * Math.PI * 2
    const velocity = 8 + Math.random() * 12
    const dx = Math.cos(angle) * velocity
    const dy = Math.sin(angle) * velocity - 4
    const rot = Math.random() * 720 - 360

    el.animate(
      [
        { transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: 1 },
        {
          transform: `translate(calc(-50% + ${dx * 35}px), calc(-50% + ${dy * 35 + 80}px)) scale(0.6) rotate(${rot}deg)`,
          opacity: 0,
        },
      ],
      {
        duration: 1400 + Math.random() * 600,
        easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
      }
    ).onfinish = () => el.remove()
  }
}

export default function CarkPage() {
  const [wheelItems, setWheelItems] = useState<WheelItem[]>([])
  const [user, setUser] = useState<{ id: string } | null>(null)
  const [loadingUser, setLoadingUser] = useState(true)
  const [selectedItem, setSelectedItem] = useState<WheelItem | null>(null)
  const [isSpinning, setIsSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [tickerAngle, setTickerAngle] = useState(0)
  const [isRandomLoading, setIsRandomLoading] = useState(false)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const lastSliceIndexRef = useRef<number>(-1)
  const tickerTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const spinFinishTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const radius = 175
  const center = 200
  const sliceAngle = wheelItems.length > 0 ? 360 / wheelItems.length : 360

  useEffect(() => {
    return () => {
      if (tickerTimeoutRef.current) clearTimeout(tickerTimeoutRef.current)
      if (spinFinishTimeoutRef.current) clearTimeout(spinFinishTimeoutRef.current)
    }
  }, [])

  const handleShare = async () => {
    if (!selectedItem) return
    const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/mekan/${selectedItem.id}` : ''
    const shareText = `İstanbul Keşif Çarkı bugün bize burayı seçti: ${selectedItem.name} (${selectedItem.address}) — ${Number(selectedItem.average_rating).toFixed(1)} puan! Sen de çevir ve keşfet:`

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `İstanbul Keşif Çarkı: ${selectedItem.name}`,
          text: shareText,
          url: shareUrl,
        })
        return
      } catch {
        // Kullanıcı iptal etti veya desteklenmiyor, modalı aç
      }
    }
    setIsShareModalOpen(true)
  }

  const copyToClipboard = () => {
    if (!selectedItem) return
    const shareUrl = `${window.location.origin}/mekan/${selectedItem.id}`
    const text = `İstanbul Keşif Çarkı Şanslı Mekan: ${selectedItem.name} (${selectedItem.address}) — ${Number(selectedItem.average_rating).toFixed(1)} puan\n${shareUrl}`
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  useEffect(() => {
    const fetchData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
      setLoadingUser(false)

      if (user) {
        const { data } = await supabase
          .from('wheel_slots')
          .select(`
            id,
            places ( id, name, address, average_rating, categories(name, icon) )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: true })

        const items: WheelItem[] = []
        ;(data ?? []).forEach((slot: Record<string, unknown>) => {
          const rawPlace = Array.isArray(slot.places) ? slot.places[0] : slot.places
          const p = rawPlace as {
            id: string
            name: string
            address: string
            average_rating: number
            categories?: { name?: string; icon?: string } | { name?: string; icon?: string }[]
          } | null
          if (p) {
            const cat = Array.isArray(p.categories) ? p.categories[0] : p.categories
            items.push({
              id: p.id,
              name: p.name,
              address: p.address,
              average_rating: p.average_rating,
              category_name: cat?.name || undefined,
              category_icon: cat?.icon || undefined,
            })
          }
        })
        setWheelItems(items)
      }
    }
    fetchData()
  }, [supabase])

  const spinWheel = useCallback(() => {
    if (wheelItems.length < 2) {
      alert('Çarkı çevirebilmek için lütfen en az 2 mekan ekleyin.')
      return
    }

    if (isSpinning) return

    if (tickerTimeoutRef.current) clearTimeout(tickerTimeoutRef.current)
    if (spinFinishTimeoutRef.current) clearTimeout(spinFinishTimeoutRef.current)

    lastSliceIndexRef.current = -1
    setIsSpinning(true)
    setSelectedItem(null)

    const winnerIndex = Math.floor(Math.random() * wheelItems.length)
    const winningPlace = wheelItems[winnerIndex]

    const currentSliceAngle = 360 / wheelItems.length
    const segmentCenterAngle = winnerIndex * currentSliceAngle + currentSliceAngle / 2

    const targetMod = (270 - segmentCenterAngle + 3600) % 360
    const currentMod = ((rotation % 360) + 360) % 360

    let delta = targetMod - currentMod
    if (delta <= 0) delta += 360

    const extraSpins = (5 + Math.floor(Math.random() * 3)) * 360
    const finalRotation = rotation + extraSpins + delta

    setRotation(finalRotation)

    spinFinishTimeoutRef.current = setTimeout(() => {
      setIsSpinning(false)
      setTickerAngle(0)
      setSelectedItem(winningPlace)
      soundFX.playWin()
      launchConfetti()
    }, SPIN_DURATION_MS)
  }, [wheelItems, isSpinning, rotation])

  const removeItem = async (placeId: string) => {
    if (!user) return
    await supabase.from('wheel_slots').delete().eq('user_id', user.id).eq('place_id', placeId)
    setWheelItems((prev) => prev.filter((item) => item.id !== placeId))
    router.refresh()
  }

  const createRandomWheel = async () => {
    if (!user) return
    setIsRandomLoading(true)
    try {
      const { count } = await supabase
        .from('places')
        .select('id', { count: 'exact', head: true })
        .not('category_id', 'in', `(${excludedCategoryIds.join(',')})`)
        .eq('status', 'approved')

      const totalCount = count ?? 0
      if (totalCount < 2) return

      const targetCount = Math.min(8, totalCount)

      const randomOffsets = new Set<number>()
      while (randomOffsets.size < targetCount) {
        randomOffsets.add(Math.floor(Math.random() * totalCount))
      }

      const responses = await Promise.all(
        Array.from(randomOffsets).map((offset) =>
          supabase
            .from('places')
            .select(`
              id, name, address, average_rating,
              categories ( name, icon )
            `)
            .not('category_id', 'in', `(${excludedCategoryIds.join(',')})`)
            .eq('status', 'approved')
            .range(offset, offset)
            .single()
        )
      )

      const randomPlaces = responses
        .map((res) => res.data)
        .filter((item): item is NonNullable<typeof item> => item !== null)

      if (randomPlaces.length >= 2) {
        await supabase.from('wheel_slots').delete().eq('user_id', user.id)
        const slots = randomPlaces.map((place, index) => ({
          user_id: user.id,
          place_id: place.id,
          wheel_name: 'Rastgele Çark',
          position: index,
        }))
        await supabase.from('wheel_slots').insert(slots)

        const items: WheelItem[] = randomPlaces.map((p) => {
          const cat = Array.isArray(p.categories) ? p.categories[0] : p.categories
          return {
            id: p.id,
            name: p.name,
            address: p.address,
            average_rating: p.average_rating || 5,
            category_name: cat?.name,
            category_icon: cat?.icon,
          }
        })

        setWheelItems(items)
        setSelectedItem(null)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsRandomLoading(false)
    }
  }

  const renderWheelSegments = () => {
    if (wheelItems.length === 0) return null

    return wheelItems.map((item, index) => {
      const startAngle = index * sliceAngle
      const endAngle = startAngle + sliceAngle
      const largeArc = sliceAngle > 180 ? 1 : 0

      const x1 = center + radius * Math.cos((startAngle * Math.PI) / 180)
      const y1 = center + radius * Math.sin((startAngle * Math.PI) / 180)
      const x2 = center + radius * Math.cos((endAngle * Math.PI) / 180)
      const y2 = center + radius * Math.sin((endAngle * Math.PI) / 180)

      const pinX = center + (radius - 8) * Math.cos((startAngle * Math.PI) / 180)
      const pinY = center + (radius - 8) * Math.sin((startAngle * Math.PI) / 180)

      const pathData = [
        `M ${center} ${center}`,
        `L ${x1.toFixed(2)} ${y1.toFixed(2)}`,
        `A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
        'Z',
      ].join(' ')

      return (
        <g key={item.id}>
          <path
            d={pathData}
            fill={RENKLER[index % RENKLER.length]}
            stroke="#0a1020"
            strokeWidth="2.5"
            strokeOpacity="0.65"
          />
          <circle
            cx={pinX}
            cy={pinY}
            r="3.5"
            fill="var(--color-gold-300)"
            stroke="#0a1020"
            strokeWidth="1.5"
          />
        </g>
      )
    })
  }

  const renderLabels = () => {
    if (wheelItems.length === 0) return null

    return wheelItems.map((item, index) => {
      const midAngle = index * sliceAngle + sliceAngle / 2
      const labelRadius = radius * 0.62
      const x = center + labelRadius * Math.cos((midAngle * Math.PI) / 180)
      const y = center + labelRadius * Math.sin((midAngle * Math.PI) / 180)

      const displayName = item.name.length > 14 ? item.name.substring(0, 13) + '..' : item.name

      return (
        <g key={`label-${item.id}`} transform={`rotate(${midAngle} ${x} ${y})`}>
          <text
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={wheelItems.length > 8 ? '11' : '13'}
            fontWeight="800"
            fill="#ffffff"
            style={{
              textShadow: '0 2px 4px rgba(10,16,32,0.85), 0 0 2px rgba(10,16,32,0.9)',
              letterSpacing: '0.02em',
            }}
          >
            {displayName}
          </text>
        </g>
      )
    })
  }

  if (loadingUser) {
    return (
      <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] gap-4 bg-[var(--color-ink-950)]">
        <FortuneCompassScene />
        <div className="relative z-10 w-12 h-12 rounded-full border-4 border-primary-500/20 border-t-primary-500 animate-spin" />
        <p className="relative z-10 text-gray-300 font-medium text-sm">Pusula kalibre ediliyor...</p>
      </div>
    )
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] pb-20 bg-[var(--color-ink-950)] text-gray-100 overflow-x-hidden">
      <FortuneCompassScene />

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-10">
        {/* ÜST BAŞLIK ALANI */}
        <div className="text-center mb-10 animate-[var(--animate-page-enter)]">
          <p className="kicker mb-2.5 justify-center">Kararsız Kalanlara Özel</p>
          <h1 className="display text-4xl sm:text-5xl md:text-6xl text-white">
            İstanbul <span className="gradient-text-orange">Keşif Çarkı</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-300 mt-3 max-w-xl mx-auto leading-relaxed">
            Nereye gideceğine karar veremiyor musun? Pusulanı çevir, akşamki durağını İstanbul belirlesin.
          </p>
        </div>

        {user ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* SOL / MERKEZ KOLON: ÇARK VE DÖNDÜRME ALANI */}
            <div className="lg:col-span-7 flex flex-col items-center">
              <div className="relative flex items-center justify-center p-4">
                {/* Dış Pusula Bezel Halkası */}
                <div className="relative w-80 h-80 sm:w-96 sm:h-96 md:w-[420px] md:h-[420px] rounded-full p-3.5 bg-gradient-to-tr from-[var(--color-ink-950)] via-[var(--color-ink-800)] to-[var(--color-ink-950)] border-2 border-primary-400/40 shadow-[0_0_60px_rgba(255,107,74,0.22),inset_0_0_24px_rgba(44,196,184,0.12)] flex items-center justify-center">
                  {/* Çevreleyen Turkuaz & Altın Kesikli Halka */}
                  <div className="absolute inset-1.5 rounded-full border border-dashed border-secondary-400/45 pointer-events-none" />

                  {/* Dönen SVG Çark */}
                  <motion.div
                    className="w-full h-full relative"
                    animate={{ rotate: rotation }}
                    transition={{
                      duration: SPIN_DURATION_MS / 1000,
                      ease: [0.12, 0.85, 0.18, 1],
                    }}
                    onUpdate={(latest) => {
                      if (!isSpinning || wheelItems.length === 0) return
                      const currentRot = Number(latest.rotate) || 0
                      const pointerAngle = (270 - (currentRot % 360) + 360) % 360
                      const currentSlice = Math.floor(pointerAngle / sliceAngle)

                      if (currentSlice !== lastSliceIndexRef.current) {
                        lastSliceIndexRef.current = currentSlice
                        soundFX.playTick(580 + (currentSlice % 3) * 40)
                        setTickerAngle(-26)
                        if (tickerTimeoutRef.current) clearTimeout(tickerTimeoutRef.current)
                        tickerTimeoutRef.current = setTimeout(() => {
                          setTickerAngle(0)
                        }, 65)
                      }
                    }}
                  >
                    <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-2xl">
                      <defs>
                        <radialGradient id="centerHubGrad" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#17233b" />
                          <stop offset="70%" stopColor="#101a2e" />
                          <stop offset="100%" stopColor="#0a1020" />
                        </radialGradient>
                        <filter id="hubShadow" x="-15%" y="-15%" width="130%" height="130%">
                          <feDropShadow dx="0" dy="3" stdDeviation="4" floodOpacity="0.6" />
                        </filter>
                      </defs>

                      {renderWheelSegments()}
                      {renderLabels()}

                      {/* Dış Çember Çerçevesi */}
                      <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="none"
                        stroke="var(--color-gold-300)"
                        strokeWidth="4"
                        strokeOpacity="0.75"
                      />

                      {/* Orta Pusula Göbeği */}
                      <circle
                        cx={center}
                        cy={center}
                        r="34"
                        fill="url(#centerHubGrad)"
                        stroke="var(--color-primary-500)"
                        strokeWidth="3.5"
                        filter="url(#hubShadow)"
                      />
                      <circle
                        cx={center}
                        cy={center}
                        r="26"
                        fill="none"
                        stroke="var(--color-secondary-400)"
                        strokeWidth="1"
                        strokeDasharray="2 3"
                      />
                      {/* İç Pusula Yıldızı */}
                      <polygon
                        points={`${center},${center - 16} ${center + 4},${center - 4} ${center + 16},${center} ${center + 4},${center + 4} ${center},${center + 16} ${center - 4},${center + 4} ${center - 16},${center} ${center - 4},${center - 4}`}
                        fill="var(--color-gold-300)"
                      />
                      <circle cx={center} cy={center} r="4" fill="var(--color-primary-500)" />
                    </svg>
                  </motion.div>

                  {/* TEPE İBRESİ (12 o'clock / 270°) */}
                  <motion.div
                    animate={{ rotate: tickerAngle }}
                    transition={{ type: 'spring', stiffness: 700, damping: 15 }}
                    style={{ transformOrigin: '50% 6px' }}
                    className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-30"
                  >
                    <div className="relative flex flex-col items-center filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)]">
                      <div className="w-0 h-0 border-l-[14px] border-r-[14px] border-t-[30px] border-l-transparent border-r-transparent border-t-[var(--color-gold-300)]" />
                      <div className="absolute -top-3 w-5 h-5 rounded-full bg-gradient-to-b from-primary-400 to-primary-600 border-2 border-white shadow-md" />
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Kontrol Butonları */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6 w-full max-w-md">
                <button
                  onClick={spinWheel}
                  disabled={isSpinning || wheelItems.length < 2}
                  className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSpinning ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                      <span>Pusula Dönüyor...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" strokeWidth={2.2} />
                      <span>Çarkı Çevir</span>
                    </>
                  )}
                </button>
                <button
                  onClick={createRandomWheel}
                  disabled={isSpinning || isRandomLoading}
                  className="btn-secondary disabled:opacity-50"
                >
                  <Shuffle className="w-4 h-4 text-secondary-300" strokeWidth={2} />
                  <span>{isRandomLoading ? 'Dolduruluyor...' : 'Rastgele Doldur'}</span>
                </button>
              </div>

              {/* KAZANAN MEKAN KARTI */}
              <AnimatePresence>
                {selectedItem && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ type: 'spring', damping: 22, stiffness: 300 }}
                    className="mt-7 w-full max-w-md glass-panel p-6 sm:p-7 border border-primary-400/50 shadow-[0_0_50px_rgba(255,107,74,0.25)] text-center relative overflow-hidden"
                  >
                    <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary-500/20 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-secondary-500/15 rounded-full blur-2xl pointer-events-none" />

                    <p className="kicker mb-2 justify-center">Günün Şanslı Durağı</p>

                    <h2 className="font-serif text-2xl sm:text-3xl text-white">
                      {selectedItem.name}
                    </h2>

                    <div className="text-gray-300 text-xs sm:text-sm mt-2 flex flex-wrap items-center justify-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-primary-400" />
                        {selectedItem.address}
                      </span>
                      <span className="text-gray-600">•</span>
                      <span className="inline-flex items-center gap-1 text-gold-300 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {Number(selectedItem.average_rating).toFixed(1)}
                      </span>
                      {selectedItem.category_name && (
                        <>
                          <span className="text-gray-600">•</span>
                          <span className="text-secondary-300 font-medium">
                            {selectedItem.category_icon} {selectedItem.category_name}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                      <Link href={`/mekan/${selectedItem.id}`} className="btn-primary btn-sm">
                        <span>Mekanı İncele</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={handleShare}
                        className="btn-sm inline-flex items-center gap-1.5 rounded-full bg-secondary-500/20 border border-secondary-400/40 text-secondary-200 hover:bg-secondary-500/30 transition cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Paylaş</span>
                      </button>
                      <button onClick={spinWheel} className="btn-secondary btn-sm">
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Tekrar Çevir</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* PAYLAŞIM MODALI */}
              <AnimatePresence>
                {isShareModalOpen && selectedItem && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--color-ink-950)]/80 backdrop-blur-md">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      className="glass-panel p-6 max-w-sm w-full shadow-2xl space-y-4 text-center"
                    >
                      <div className="flex items-center justify-between pb-3 hairline-b">
                        <h3 className="font-serif text-lg text-white flex items-center gap-2">
                          <Share2 className="w-4 h-4 text-primary-400" />
                          <span>Çark Sonucunu Paylaş</span>
                        </h3>
                        <button
                          onClick={() => setIsShareModalOpen(false)}
                          aria-label="Kapat"
                          className="text-gray-400 hover:text-white p-1 rounded-lg transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="p-4 rounded-xl bg-gradient-to-br from-primary-500/15 via-[var(--color-ink-900)] to-secondary-500/15 border border-primary-400/30 text-left">
                        <p className="kicker mb-1">İstanbul Keşif Çarkı</p>
                        <div className="font-serif text-xl text-white">{selectedItem.name}</div>
                        <div className="text-xs text-gray-300 mt-1 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-primary-400 shrink-0" />
                          <span className="truncate">{selectedItem.address}</span>
                          <span>•</span>
                          <span className="text-gold-300 font-semibold shrink-0">
                            {Number(selectedItem.average_rating).toFixed(1)} ★
                          </span>
                        </div>
                        <div className="mt-3 text-[11px] text-gray-400 hairline pt-2 flex items-center justify-between">
                          <span>kesifistanbul.com.tr</span>
                          <span className="text-secondary-300">Günün Şanslı Durağı</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-1">
                        <a
                          href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                            `İstanbul Keşif Çarkı bugün bize burayı seçti: *${selectedItem.name}* (${selectedItem.address}) — ${Number(selectedItem.average_rating).toFixed(1)} puan!\n\nSen de dene: ${typeof window !== 'undefined' ? window.location.origin : ''}/mekan/${selectedItem.id}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-sm rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 hover:bg-emerald-500/25 transition flex items-center justify-center gap-1.5"
                        >
                          <span>WhatsApp</span>
                        </a>
                        <a
                          href={`https://t.me/share/url?url=${encodeURIComponent(
                            `${typeof window !== 'undefined' ? window.location.origin : ''}/mekan/${selectedItem.id}`
                          )}&text=${encodeURIComponent(
                            `İstanbul Keşif Çarkı Şanslı Mekan: ${selectedItem.name} — ${Number(selectedItem.average_rating).toFixed(1)} puan`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-sm rounded-xl bg-secondary-500/15 border border-secondary-400/35 text-secondary-200 hover:bg-secondary-500/25 transition flex items-center justify-center gap-1.5"
                        >
                          <span>Telegram</span>
                        </a>
                      </div>

                      <button onClick={copyToClipboard} className="btn-secondary w-full btn-sm">
                        {copied ? <Check className="w-4 h-4 text-secondary-300" /> : <Copy className="w-4 h-4" />}
                        <span>{copied ? 'Bağlantı Kopyalandı' : 'Metin ve Bağlantıyı Kopyala'}</span>
                      </button>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* SAĞ KOLON: ÇARKTAKİ MEKANLAR LİSTESİ */}
            <div className="lg:col-span-5">
              <div className="glass-panel p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between hairline-b pb-3.5">
                  <div>
                    <h3 className="font-serif text-xl text-white flex items-center gap-2">
                      <ListChecks className="w-5 h-5 text-primary-400" strokeWidth={1.9} />
                      <span>Çarktaki Mekanlar</span>
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">Çevirme listesindeki duraklar</p>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full bg-secondary-500/15 border border-secondary-400/30 text-secondary-200 font-semibold">
                    {wheelItems.length} / 12
                  </span>
                </div>

                {wheelItems.length > 0 ? (
                  <div className="space-y-2.5 max-h-[390px] overflow-y-auto pr-1">
                    {wheelItems.map((item, index) => (
                      <div
                        key={item.id}
                        className="glass-card flex items-center justify-between p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/40 shadow-sm"
                            style={{ backgroundColor: RENKLER[index % RENKLER.length] }}
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-sm text-gray-100 truncate">{item.name}</div>
                            <div className="text-xs text-gray-400 flex items-center gap-1.5 mt-0.5">
                              <span className="truncate">{item.address}</span>
                              <span>•</span>
                              <span className="text-gold-300 font-medium shrink-0">
                                {Number(item.average_rating).toFixed(1)} ★
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          aria-label={`${item.name} mekanını çarktan kaldır`}
                          className="text-xs text-gray-400 hover:text-primary-300 hover:bg-primary-500/15 p-2 rounded-lg transition shrink-0 ml-2 cursor-pointer"
                          title="Çarktan Kaldır"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 px-4 space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-primary-500/15 border border-primary-400/30 flex items-center justify-center text-primary-400">
                      <Compass className="w-6 h-6" strokeWidth={1.8} />
                    </div>
                    <p className="font-serif text-lg text-white">Çarkında henüz mekan yok</p>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Mekan sayfalarından "Çarkıma Ekle" butonuna basabilir veya hemen sol taraftaki "Rastgele Doldur" butonuyla 8 durak ekleyebilirsin.
                    </p>
                  </div>
                )}

                <div className="pt-3 hairline flex items-center justify-between">
                  <Link
                    href="/kesfet"
                    className="link-underline text-xs text-primary-400 hover:text-primary-300 font-semibold inline-flex items-center gap-1.5"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Yeni Mekanlar Keşfet ve Ekle</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center glass-panel max-w-md mx-auto p-8 sm:p-10">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-primary-500/15 border border-primary-400/30 flex items-center justify-center text-primary-400 mb-4">
              <Lock className="w-5 h-5" strokeWidth={1.9} />
            </div>
            <p className="kicker mb-2 justify-center">Üyelere Özel</p>
            <h3 className="font-serif text-2xl text-white mb-2">Giriş Yapmalısın</h3>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              Kendi keşif çarkını oluşturmak ve mekan eklemek için hesabına giriş yapman gerekiyor.
            </p>
            <Link href="/giris" className="btn-primary inline-flex">
              <span>Giriş Yap</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}