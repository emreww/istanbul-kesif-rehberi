'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import {
  KeyRound,
  Mail,
  Hash,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ChevronLeft,
  AlertCircle,
} from 'lucide-react'

export default function SifreGuncellePage() {
  const [mode, setMode] = useState<'link' | 'code'>('code')
  const [email, setEmail] = useState('')
  const [kod, setKod] = useState('')
  const [sifre, setSifre] = useState('')
  const [sifreTekrar, setSifreTekrar] = useState('')
  const [showSifre, setShowSifre] = useState(false)
  const [showSifreTekrar, setShowSifreTekrar] = useState(false)
  const [hata, setHata] = useState('')
  const [basarili, setBasarili] = useState(false)
  const [yukleniyor, setYukleniyor] = useState(false)

  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()

  useEffect(() => {
    let active = true

    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (!active) return
      if (session) {
        setMode('link')
      }
    }

    void checkSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session)) {
        setMode('link')
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [supabase])

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setHata('')

    if (sifre !== sifreTekrar) {
      setHata('Şifreler eşleşmiyor.')
      return
    }

    if (sifre.length < 8) {
      setHata('Şifre en az 8 karakter olmalıdır.')
      return
    }

    setYukleniyor(true)

    try {
      if (mode === 'code') {
        if (!email.trim() || kod.trim().length < 6) {
          setHata('Lütfen e-posta adresinizi ve maildeki 6 haneli kodu girin.')
          setYukleniyor(false)
          return
        }

        const { error: verifyError } = await supabase.auth.verifyOtp({
          email: email.trim(),
          token: kod.trim(),
          type: 'recovery',
        })

        if (verifyError) {
          setHata('Doğrulama kodu geçersiz veya süresi dolmuş: ' + verifyError.message)
          setYukleniyor(false)
          return
        }
      }

      const { error } = await supabase.auth.updateUser({
        password: sifre,
      })

      if (error) {
        setHata('Şifre güncellenemedi: ' + error.message)
      } else {
        setBasarili(true)
        setTimeout(() => {
          router.push('/giris')
        }, 2500)
      }
    } catch (err: any) {
      setHata('Beklenmeyen bir hata oluştu: ' + (err?.message || ''))
    } finally {
      setYukleniyor(false)
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] text-gray-100 flex items-center justify-center px-4 py-12">
      {/* Boğaz Gecesi ambient ışık katmanı */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(55% 45% at 50% 10%, rgba(255, 107, 74, 0.13), transparent 65%), radial-gradient(45% 45% at 80% 80%, rgba(20, 168, 159, 0.09), transparent 65%)',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md animate-[var(--animate-page-enter)]">
        {/* Üst Geri Dönüş */}
        <div className="mb-5">
          <Link
            href="/giris"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-gray-400 hover:text-primary-300 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Giriş Sayfasına Dön</span>
          </Link>
        </div>

        <div className="glass-panel p-7 sm:p-9">
          <div className="text-center mb-7">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-primary-500/15 border border-primary-400/35 flex items-center justify-center text-primary-300 mb-4 shadow-[0_0_24px_rgba(255,107,74,0.2)]">
              <KeyRound className="w-6 h-6" strokeWidth={1.9} />
            </div>
            <p className="kicker mb-2 justify-center">Hesap Güvenliği</p>
            <h1 className="display text-3xl sm:text-4xl text-white">
              Yeni <span className="gradient-text-orange">Şifre Belirle</span>
            </h1>
            <p className="text-gray-300 text-xs sm:text-sm mt-2 leading-relaxed">
              {mode === 'link'
                ? 'Bağlantı doğrulandı, hesabın için yeni bir şifre belirle.'
                : 'E-postana gelen 6 haneli doğrulama kodu ile yeni şifreni oluştur.'}
            </p>
          </div>

          {/* Yöntem Seçici */}
          {!basarili && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[var(--color-ink-900)] border border-white/10 mb-6 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode('code')
                  setHata('')
                }}
                className={`py-2 rounded-full transition-all cursor-pointer ${
                  mode === 'code'
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                6 Haneli Kod ile
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('link')
                  setHata('')
                }}
                className={`py-2 rounded-full transition-all cursor-pointer ${
                  mode === 'link'
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Bağlantı ile Geldim
              </button>
            </div>
          )}

          {hata && (
            <div className="bg-red-950/60 border border-red-500/35 text-red-200 px-4 py-3 rounded-2xl text-xs sm:text-sm mb-6 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{hata}</span>
            </div>
          )}

          {basarili ? (
            <div className="bg-secondary-500/15 border border-secondary-400/35 text-secondary-200 p-5 rounded-2xl text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-secondary-300 mx-auto" strokeWidth={2} />
              <p className="font-serif text-lg text-white">Şifren başarıyla güncellendi</p>
              <p className="text-xs text-secondary-200/80">
                Giriş sayfasına yönlendiriliyorsun...
              </p>
            </div>
          ) : (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              {mode === 'code' && (
                <>
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2"
                    >
                      E-posta Adresi
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reset-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input-field !pl-10"
                        placeholder="ornek@mail.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reset-code"
                      className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2"
                    >
                      Maildeki 6 Haneli Kod
                    </label>
                    <div className="relative">
                      <Hash className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reset-code"
                        type="text"
                        inputMode="numeric"
                        maxLength={8}
                        value={kod}
                        onChange={(e) => setKod(e.target.value.replace(/\D/g, ''))}
                        className="input-field !pl-10 text-center font-mono text-lg tracking-[0.35em] font-bold"
                        placeholder="508530"
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="new-password"
                  className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2"
                >
                  Yeni Şifre
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="new-password"
                    type={showSifre ? 'text' : 'password'}
                    value={sifre}
                    onChange={(e) => setSifre(e.target.value)}
                    className="input-field !pl-10 !pr-10"
                    placeholder="En az 8 karakter"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showSifre ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    onClick={() => setShowSifre((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                  >
                    {showSifre ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2"
                >
                  Yeni Şifre Tekrar
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="confirm-password"
                    type={showSifreTekrar ? 'text' : 'password'}
                    value={sifreTekrar}
                    onChange={(e) => setSifreTekrar(e.target.value)}
                    className="input-field !pl-10 !pr-10"
                    placeholder="Şifreni tekrar gir"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showSifreTekrar ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    onClick={() => setShowSifreTekrar((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                  >
                    {showSifreTekrar ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={yukleniyor}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  {yukleniyor ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}