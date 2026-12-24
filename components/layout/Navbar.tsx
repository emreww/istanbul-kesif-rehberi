'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Compass,
  Plus,
  User,
  Shield,
  Disc,
  BookmarkCheck,
  Award,
  MessageSquare,
  Bell,
  LogOut,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()

  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const [supabase] = useState(() => createClient())
  const dropdownRef = useRef<HTMLDivElement>(null)
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearCloseTimeout = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }
  }

  const handleDropdownMouseEnter = () => {
    if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
      clearCloseTimeout()
      setDropdownOpen(true)
    }
  }

  const handleDropdownMouseLeave = () => {
    if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
      clearCloseTimeout()
      closeTimeoutRef.current = setTimeout(() => {
        setDropdownOpen(false)
      }, 150)
    }
  }

  const hideNavbar = pathname?.startsWith('/admin')

  useEffect(() => {
    setIsOpen(false)
    setDropdownOpen(false)
  }, [pathname])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const checkAdmin = async (userId: string) => {
      try {
        const { data } = await supabase
          .from('profiles')
          .select('is_admin')
          .eq('id', userId)
          .single()
        setIsAdmin(!!data?.is_admin)
      } catch {
        setIsAdmin(false)
      }
    }

    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        checkAdmin(user.id)
      }
    }
    getUser()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null
      setUser(currentUser)
      if (currentUser) {
        checkAdmin(currentUser.id)
      } else {
        setIsAdmin(false)
      }
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [supabase])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        clearCloseTimeout()
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside, { passive: true })
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [])

  useEffect(() => {
    return () => clearCloseTimeout()
  }, [])

  const handleLogout = async () => {
    clearCloseTimeout()
    await supabase.auth.signOut()
    setDropdownOpen(false)
    setIsOpen(false)
    router.push('/')
    router.refresh()
  }

  const isActive = (path: string) => pathname === path

  const navLinks = [
    { href: '/kesfet', label: 'Keşfet' },
    { href: '/route', label: 'Rota' },
    { href: '/yakinimda', label: 'Yakınımda' },
    { href: '/listeler', label: 'Listeler' },
  ]

  if (hideNavbar) {
    return null
  }

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-300 border-b pt-[env(safe-area-inset-top)] ${
        scrolled
          ? 'bg-[#0a2447]/95 border-white/15 shadow-xl shadow-[#06142c]/50 backdrop-blur-xl'
          : 'bg-[#0a2447]/80 border-white/10 backdrop-blur-md'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-3">
          {/* Sol: Marka Logosu */}
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 shrink-0 group touch-manipulation min-h-[44px]"
          >
            <span className="w-9 h-9 rounded-xl bg-secondary-500/15 border border-secondary-400/35 flex items-center justify-center text-secondary-300 transition-all duration-200">
              <Compass
                className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500"
                strokeWidth={2}
              />
            </span>
            <span className="font-serif text-lg sm:text-xl text-white group-hover:text-white transition-colors">
              İstanbul Keşif<span className="hidden sm:inline lg:hidden xl:inline"> Rehberi</span>
            </span>
          </Link>

          {/* Orta: Masaüstü Gezinti Linkleri */}
          <div className="hidden lg:flex items-center gap-1 rounded-full bg-[#0e3560]/80 border border-white/15 px-2 py-1">
            {navLinks.map((link) => {
              const active = isActive(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-3.5 py-1.5 rounded-full text-sm transition-all duration-200 ${
                    active
                      ? 'bg-secondary-500/20 text-secondary-300 font-semibold border border-secondary-400/40'
                      : 'text-slate-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>

          {/* Sağ: Mekan Ekle + Kullanıcı / Giriş (Masaüstü) */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              href="/mekan-ekle"
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all duration-200 min-h-[40px] ${
                isActive('/mekan-ekle')
                  ? 'bg-gradient-to-r from-primary-400 to-primary-500 text-slate-950 border-primary-400'
                  : 'bg-[#0e3560]/85 text-secondary-300 border-white/15 hover:border-white/35 hover:bg-primary-400/15'
              }`}
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
              <span>Mekan Ekle</span>
            </Link>

            {user ? (
              <div
                className="relative"
                ref={dropdownRef}
                onMouseEnter={handleDropdownMouseEnter}
                onMouseLeave={handleDropdownMouseLeave}
              >
                <button
                  type="button"
                  aria-expanded={dropdownOpen}
                  aria-label="Hesap menüsü"
                  onClick={() => {
                    clearCloseTimeout()
                    setDropdownOpen((prev) => !prev)
                  }}
                  className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 min-h-[40px] rounded-full bg-[#0e3560]/85 border border-white/15 hover:border-white/35 transition-all duration-200 group touch-manipulation"
                >
                  <div className="w-7 h-7 rounded-full bg-secondary-500/20 border border-secondary-400/40 flex items-center justify-center text-secondary-300 text-xs font-semibold overflow-hidden">
                    {user.user_metadata?.avatar_url ? (
                      <img
                        src={user.user_metadata.avatar_url}
                        alt="avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (user.user_metadata?.username?.[0] || user.email?.[0] || 'K').toUpperCase()
                    )}
                  </div>
                  <span className="text-sm font-medium text-slate-100 group-hover:text-white transition-colors max-w-[130px] truncate">
                    {user.user_metadata?.username || user.email}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-300 transition-transform duration-200 ${
                      dropdownOpen ? 'rotate-180 text-secondary-300' : ''
                    }`}
                    strokeWidth={1.8}
                  />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-52 bg-[#0e3560]/98 backdrop-blur-xl rounded-2xl shadow-2xl shadow-[#06142c]/60 border border-white/15 py-2 z-50"
                    >
                      <Link
                        href={`/profil/${user.id}`}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <User className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                        <span>Profilim</span>
                      </Link>

                      {isAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-secondary-300 hover:bg-primary-400/15 font-medium transition-colors"
                        >
                          <Shield className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                          <span>Admin Panel</span>
                        </Link>
                      )}

                      <Link
                        href="/cark"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <Disc className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                        <span>Çark</span>
                      </Link>

                      <Link
                        href="/listelerim"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <BookmarkCheck className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                        <span>Listelerim</span>
                      </Link>

                      <Link
                        href="/rozetler"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <Award className="w-4 h-4 text-gold-300" strokeWidth={1.8} />
                        <span>Rozetler</span>
                      </Link>

                      <Link
                        href="/mesajlar"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <MessageSquare className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                        <span>Mesajlar</span>
                      </Link>

                      <Link
                        href="/bildirimler"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <Bell className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                        <span>Bildirimler</span>
                      </Link>

                      <div className="my-1.5 border-t border-white/15" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm text-slate-200 hover:bg-red-950/60 hover:text-red-300 transition-colors"
                      >
                        <LogOut className="w-4 h-4 text-red-400" strokeWidth={1.8} />
                        <span>Çıkış Yap</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/giris"
                className="btn-primary btn-sm"
              >
                Giriş Yap
              </Link>
            )}
          </div>

          {/* Mobil / Tablet Menü Butonu (min 44x44px dokunma alanı) */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#0e3560]/85 border border-white/15 text-slate-100 hover:border-white/35 hover:text-white transition-colors touch-manipulation"
            aria-label={isOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <X className="w-5 h-5" strokeWidth={2} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>

      {/* Mobil / Tablet Menü İçeriği */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#0a2447]/98 border-t border-white/15 backdrop-blur-xl overflow-y-auto overscroll-contain max-h-[calc(100dvh-4rem)]"
          >
            <div className="px-4 py-4 space-y-1.5 pb-6">
              {navLinks.map((link) => {
                const active = isActive(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm transition-colors touch-manipulation ${
                      active
                        ? 'bg-secondary-500/20 text-secondary-300 font-semibold border border-secondary-400/40'
                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}

              <Link
                href="/mekan-ekle"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-secondary-300 bg-secondary-500/15 border border-secondary-400/35 hover:bg-primary-400/25 transition-colors touch-manipulation"
              >
                <Plus className="w-4 h-4" strokeWidth={2.2} />
                <span>Mekan Ekle</span>
              </Link>

              {user ? (
                <div className="pt-3 mt-2 border-t border-white/15 space-y-1">
                  <Link
                    href={`/profil/${user.id}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2.5 text-sm text-slate-100 hover:bg-white/10 rounded-xl touch-manipulation"
                  >
                    <User className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                    <span className="truncate">{user.user_metadata?.username || user.email}</span>
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2.5 text-sm text-secondary-300 font-medium hover:bg-white/10 rounded-xl touch-manipulation"
                    >
                      <Shield className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                      <span>Admin Panel</span>
                    </Link>
                  )}

                  <Link
                    href="/cark"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2.5 text-sm text-slate-200 hover:bg-white/10 rounded-xl touch-manipulation"
                  >
                    <Disc className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                    <span>Çark</span>
                  </Link>

                  <Link
                    href="/listelerim"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2.5 text-sm text-slate-200 hover:bg-white/10 rounded-xl touch-manipulation"
                  >
                    <BookmarkCheck className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                    <span>Listelerim</span>
                  </Link>

                  <Link
                    href="/rozetler"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2.5 text-sm text-slate-200 hover:bg-white/10 rounded-xl touch-manipulation"
                  >
                    <Award className="w-4 h-4 text-gold-300" strokeWidth={1.8} />
                    <span>Rozetler</span>
                  </Link>

                  <Link
                    href="/mesajlar"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2.5 text-sm text-slate-200 hover:bg-white/10 rounded-xl touch-manipulation"
                  >
                    <MessageSquare className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                    <span>Mesajlar</span>
                  </Link>

                  <Link
                    href="/bildirimler"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2.5 text-sm text-slate-200 hover:bg-white/10 rounded-xl touch-manipulation"
                  >
                    <Bell className="w-4 h-4 text-secondary-300" strokeWidth={1.8} />
                    <span>Bildirimler</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2.5 min-h-[44px] w-full text-left px-3.5 py-2.5 text-sm text-slate-200 hover:bg-red-950/60 hover:text-red-300 rounded-xl touch-manipulation"
                  >
                    <LogOut className="w-4 h-4 text-red-400" strokeWidth={1.8} />
                    <span>Çıkış Yap</span>
                  </button>
                </div>
              ) : (
                <div className="pt-2">
                  <Link
                    href="/giris"
                    onClick={() => setIsOpen(false)}
                    className="btn-primary w-full text-center text-sm"
                  >
                    Giriş Yap
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}