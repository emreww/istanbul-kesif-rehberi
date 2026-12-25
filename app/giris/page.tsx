'use client'

import { guidePlaceCount } from '@/lib/places'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Compass,
  KeyRound,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Route,
  Sparkles,
  AlertCircle,
  Bookmark,
  Award,
} from 'lucide-react'

export default function GirisPage() {
  const [email, setEmail] = useState('')
  const [sifre, setSifre] = useState('')
  const [sifreGoster, setSifreGoster] = useState(false)
  const [hata, setHata] = useState('')
  const [bilgi, setBilgi] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [sifreSifirlamaModu, setSifreSifirlamaModu] = useState(false)
  const [sifirlamaYukleniyor, setSifirlamaYukleniyor] = useState(false)
  const [sifirlamaMailGonderildi, setSifirlamaMailGonderildi] = useState(false)
  const [mekanCount, setMekanCount] = useState<number | null>(null)

  const router = useRouter()
  const [supabase] = useState(() => createClient())

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const kayit = params.get('kayit')

    // Metin adresten alınmaz: aksi hâlde bağlantıyla sahte uyarı gösterilebilir
    if (params.get('ban') === '1') {
      setHata('Hesabınız engellenmiştir. Sebebini görmek için giriş yapmayı deneyebilirsiniz.')
    } else if (kayit === 'basarili') {
      setBilgi('Kayıt başarılı! Lütfen hesabınızı doğrulamak için e-postanızı kontrol edin.')
    }

    let aktif = true
    const fetchMekanSayisi = async () => {
      const { count, error } = await guidePlaceCount(supabase)

      if (!aktif) return
      if (!error && count !== null) {
        setMekanCount(count)
      }
    }

    fetchMekanSayisi()
    return () => {
      aktif = false
    }
  }, [supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setHata('')
    setBilgi('')
    setYukleniyor(true)

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: sifre,
    })

    if (error) {
      if (error.message.includes('Email not confirmed')) {
        setHata('E-posta adresiniz henüz doğrulanmamış. Lütfen gelen kutunuzdaki onay bağlantısına tıklayın.')
      } else {
        setHata('E-posta veya şifre hatalı.')
      }
      setYukleniyor(false)
      return
    }

    if (data.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_banned, ban_reason')
        .eq('id', data.user.id)
        .single()

      if (profile?.is_banned) {
        await supabase.auth.signOut()
        const reason = profile.ban_reason || 'Belirtilmemiş'
        setHata(`Hesabınız engellenmiştir. Sebep: ${reason}`)
        setYukleniyor(false)
        return
      }
    }

    router.push('/')
    router.refresh()
  }

  const handleSifreSifirla = async (e: React.FormEvent) => {
    e.preventDefault()
    setHata('')
    setBilgi('')
    setSifirlamaYukleniyor(true)

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/password-reset`,
    })

    setSifirlamaYukleniyor(false)

    if (error) {
      setHata('Sıfırlama e-postası gönderilemedi: ' + error.message)
    } else {
      setSifirlamaMailGonderildi(true)
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] w-full bg-[var(--color-ink-950)] text-gray-100 overflow-x-hidden lg:overflow-hidden">
      <section className="relative z-10 w-full h-full grid grid-cols-1 lg:grid-cols-12">
        {/* SOL YARI: CANLI İSTANBUL SAHNESİ & TEŞVİK */}
        <div className="relative order-2 lg:order-1 lg:col-span-7 min-h-[440px] lg:min-h-full flex flex-col justify-between overflow-hidden bg-[var(--color-ink-900)] border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="relative z-10 p-6 sm:p-10 flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink-950)]/80 border border-secondary-400/35 px-4 py-1.5 text-xs font-medium text-secondary-300">
              <Sparkles className="w-3.5 h-3.5 text-secondary-300" strokeWidth={2} />
              <span>
                {mekanCount !== null ? `${mekanCount.toLocaleString('tr-TR')} mekan` : 'Keşif İstanbul'} · 39 ilçe
              </span>
            </div>
          </div>

          <div className="relative z-10 p-6 sm:p-10 space-y-5">
            <div className="max-w-2xl">
              <h2 className="display text-4xl sm:text-5xl xl:text-6xl text-white leading-[1.08]">
                İstanbul&apos;u haritada değil,{' '}
                kendi rotanda{' '}
                yaşa.
              </h2>
              <p className="text-gray-200/90 text-sm sm:text-base leading-relaxed mt-3 max-w-xl">
                Gizli seyir noktalarından tarihi mekanlara, özel kahvecilerden yürüyüş rotalarına kadar aradığın her durak hesabında seni bekliyor.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              <div className="glass-card p-4">
                <div className="w-8 h-8 rounded-lg bg-secondary-500/15 border border-secondary-400/30 flex items-center justify-center text-secondary-300 mb-2.5">
                  <Bookmark className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <h3 className="text-sm font-semibold text-white">Kişisel listeler</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Favori mekanlarını kaydet ve dilediğin an ulaş.
                </p>
              </div>

              <div className="glass-card p-4">
                <div className="w-8 h-8 rounded-lg bg-secondary-500/15 border border-secondary-400/30 flex items-center justify-center text-secondary-300 mb-2.5">
                  <Route className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <h3 className="text-sm font-semibold text-white">Rota planlama</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Gününe uygun durakları sıralayıp rotanı çiz.
                </p>
              </div>

              <div className="glass-card p-4">
                <div className="w-8 h-8 rounded-lg bg-secondary-500/15 border border-white/15 flex items-center justify-center text-secondary-300 mb-2.5">
                  <Award className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <h3 className="text-sm font-semibold text-white">Rozet & Yorum</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Deneyimlerini paylaş, puan ver ve rozet kazan.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* SAĞ YARI: GİRİŞ / ŞİFRE SIFIRLAMA FORMU */}
        <div className="order-1 lg:order-2 lg:col-span-5 bg-[var(--color-ink-950)]/95 flex flex-col justify-between p-6 sm:p-10">
          <div className="text-xs text-gray-400 flex items-center justify-between hairline-b pb-3">
            <span className="font-medium text-gray-400">kesifistanbul.com.tr</span>
            <span className="text-secondary-300 font-semibold">Üye girişi</span>
          </div>

          <div className="my-auto py-4 w-full max-w-md mx-auto">
            {sifreSifirlamaModu ? (
              <div>
                <div className="mb-6">
                  <div className="w-11 h-11 rounded-xl bg-secondary-500/15 border border-secondary-400/30 flex items-center justify-center text-secondary-300 mb-4">
                    <KeyRound className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <h1 className="font-serif text-3xl sm:text-4xl text-white">Şifreni mi unuttun?</h1>
                  <p className="text-gray-400 text-sm mt-1.5 leading-relaxed">
                    Kayıtlı e-posta adresini gir; sana şifre sıfırlama bağlantısı gönderelim.
                  </p>
                </div>

                {hata && (
                  <div className="flex items-start gap-2.5 bg-red-950/60 border border-red-500/40 text-red-200 px-4 py-3 rounded-xl text-xs leading-relaxed mb-5">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" strokeWidth={2} />
                    <span>{hata}</span>
                  </div>
                )}

                {sifirlamaMailGonderildi ? (
                  <div className="bg-secondary-950/50 border border-secondary-400/30 text-secondary-100 p-5 rounded-2xl text-sm space-y-3">
                    <p className="font-semibold flex items-center gap-2 text-secondary-300">
                      <CheckCircle2 className="w-4 h-4 text-secondary-300 shrink-0" strokeWidth={2} />
                      <span>Sıfırlama bağlantısı gönderildi</span>
                    </p>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      <span className="font-semibold text-white">{email}</span> adresine bir bağlantı yolladık. Gelen kutunu ve spam klasörünü kontrol edebilirsin.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSifreSifirlamaModu(false)
                        setSifirlamaMailGonderildi(false)
                      }}
                      className="pt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-secondary-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Giriş ekranına dön</span>
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSifreSifirla} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-300 mb-2">
                        E-posta adresi
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.8} />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="input-field !pl-10"
                          placeholder="ornek@mail.com"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={sifirlamaYukleniyor}
                      className="btn-primary w-full disabled:opacity-50"
                    >
                      <span>{sifirlamaYukleniyor ? 'Gönderiliyor...' : 'Sıfırlama bağlantısı gönder'}</span>
                      {!sifirlamaYukleniyor && <ArrowRight className="w-4 h-4" strokeWidth={2} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSifreSifirlamaModu(false)}
                      className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-gray-400 hover:text-white transition-colors pt-1 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Giriş ekranına dön</span>
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <div className="w-11 h-11 rounded-xl bg-secondary-500/15 border border-secondary-400/30 flex items-center justify-center text-secondary-300 mb-4">
                    <Compass className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <h1 className="font-serif text-3xl sm:text-4xl text-white">Tekrar hoş geldin</h1>
                  <p className="text-gray-400 text-sm mt-1.5">
                    Hesabına giriş yap ve İstanbul&apos;u keşfetmeye devam et.
                  </p>
                </div>

                {bilgi && (
                  <div className="flex items-start gap-2.5 bg-secondary-950/50 border border-secondary-400/30 text-secondary-200 px-4 py-3 rounded-xl text-xs leading-relaxed mb-5">
                    <CheckCircle2 className="w-4 h-4 text-secondary-300 shrink-0 mt-0.5" strokeWidth={2} />
                    <span>{bilgi}</span>
                  </div>
                )}

                {hata && (
                  <div className="flex items-start gap-2.5 bg-red-950/60 border border-red-500/40 text-red-200 px-4 py-3 rounded-xl text-xs leading-relaxed mb-5">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" strokeWidth={2} />
                    <span>{hata}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-2">
                      E-posta
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.8} />
                      <input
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
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs font-medium text-gray-300">
                        Şifre
                      </label>
                      <button
                        type="button"
                        onClick={() => setSifreSifirlamaModu(true)}
                        className="text-xs font-medium text-secondary-300 hover:text-white transition-colors cursor-pointer"
                      >
                        Şifremi unuttum?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.8} />
                      <input
                        type={sifreGoster ? 'text' : 'password'}
                        value={sifre}
                        onChange={(e) => setSifre(e.target.value)}
                        className="input-field !pl-10 !pr-11"
                        placeholder="••••••••"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setSifreGoster((prev) => !prev)}
                        aria-label={sifreGoster ? 'Şifreyi gizle' : 'Şifreyi göster'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-white transition-colors cursor-pointer"
                      >
                        {sifreGoster ? (
                          <EyeOff className="w-4 h-4" strokeWidth={1.8} />
                        ) : (
                          <Eye className="w-4 h-4" strokeWidth={1.8} />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={yukleniyor}
                    className="btn-primary w-full disabled:opacity-60"
                  >
                    <span>{yukleniyor ? 'Giriş yapılıyor...' : 'Giriş yap'}</span>
                    {!yukleniyor && <ArrowRight className="w-4 h-4" strokeWidth={2.2} />}
                  </button>
                </form>

                <div className="mt-6 pt-5 hairline text-center text-xs text-gray-400">
                  Henüz hesabın yok mu?{' '}
                  <Link
                    href="/kayit"
                    className="link-underline font-semibold text-secondary-300 hover:text-white"
                  >
                    Ücretsiz kayıt ol
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="text-xs text-gray-400 hairline pt-3">
            Giriş yaparak kullanım ve topluluk kurallarını kabul etmiş olursun.
          </div>
        </div>
      </section>
    </div>
  )
}