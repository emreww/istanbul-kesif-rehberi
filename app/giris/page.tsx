'use client'

import { useState, useEffect, useId, type CSSProperties } from 'react'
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
import { Ferry, Gull, WAVE_PATH } from '@/components/home/IstanbulArt'

/* Sol panel için özel Galata + Boğaz Gecesi canlı illüstrasyon sahnesi */
function GirisIstanbulShowcase() {
  const uid = useId().replace(/:/g, '')

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Gökyüzü gradyanı: Boğaz gecesinden gün batımı mercanına */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(90% 65% at 72% 62%, rgba(255, 107, 74, 0.34), rgba(127, 88, 160, 0.22) 48%, transparent 78%), linear-gradient(to bottom, #0a1020 0%, #152244 45%, #2b2959 75%, #0a1020 100%)',
        }}
      />

      {/* Yıldızlar */}
      {[
        [10, 12, 2, 3.2, 0],
        [24, 8, 1.5, 4.1, 1.2],
        [38, 16, 2, 2.9, 0.5],
        [54, 9, 2.5, 3.6, 1.8],
        [68, 14, 1.5, 3.3, 0.7],
        [84, 10, 2, 4.0, 2.1],
        [18, 26, 1.5, 3.5, 1.5],
        [46, 24, 1.5, 3.8, 0.3],
      ].map(([left, top, size, dur, delay], i) => (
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

      {/* Hilal */}
      <svg viewBox="0 0 100 100" className="scene-moon-float absolute top-20 left-[10%] h-14 w-14 opacity-90">
        <defs>
          <mask id={`giris-moon-${uid}`}>
            <rect width="100" height="100" fill="white" />
            <circle cx="58" cy="42" r="24" fill="black" />
          </mask>
        </defs>
        <circle cx="46" cy="48" r="24" fill="var(--color-gold-300)" mask={`url(#giris-moon-${uid})`} />
      </svg>

      {/* Süzülen martılar */}
      <div className="scene-gull" style={{ top: '24%', '--dur': '34s', '--delay': '-8s' } as CSSProperties}>
        <div className="bob">
          <Gull width={42} />
        </div>
      </div>
      <div className="scene-gull opacity-75" style={{ top: '34%', '--dur': '44s', '--delay': '-24s' } as CSSProperties}>
        <div className="bob-slow">
          <Gull width={28} delay={0.3} />
        </div>
      </div>

      {/* Batan güneş halesi */}
      <div
        className="scene-sun absolute right-[16%] bottom-[130px] h-[240px] w-[240px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,244,204,0.85) 0%, rgba(255,154,133,0.45) 35%, rgba(255,107,74,0.12) 60%, transparent 75%)',
        }}
      />

      {/* Galata Kulesi & Tarihi Yarımada Silüeti */}
      <div className="absolute inset-x-0 bottom-[82px] h-[260px]">
        {/* Galata Feneri dönen ışık huzmesi */}
        <div
          className="scene-lighthouse-beam absolute right-[20%] top-[44px] h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(255, 197, 61, 0.8) 18deg, transparent 42deg, transparent 180deg, rgba(44, 196, 184, 0.5) 198deg, transparent 222deg)',
          }}
        />

        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
          {/* Arka plan tepeleri */}
          <path d="M0 260 V190 Q140 155 310 185 Q490 150 660 180 Q740 165 800 182 V260 Z" fill="#17233b" opacity="0.7" />

          {/* Ön plan Karaköy / Galata silüeti */}
          <g fill="#0a1020">
            <path d="M0 260 V215 H45 V202 L65 194 L85 202 V215 H140 V206 H195 V222 H260 V204 H320 V218 H410 V200 H475 V215 H555 V260 Z" />
            <path d="M665 260 V210 H720 V198 H765 V214 H800 V260 Z" />

            {/* Galata Kulesi */}
            <polygon points="586,260 592,108 632,108 638,260" />
            <rect x="582" y="100" width="60" height="9" rx="2" />
            <rect x="589" y="80" width="46" height="20" />
            <polygon points="583,80 612,32 641,80" />
            <rect x="611" y="20" width="2" height="13" />
          </g>

          {/* Kule ve ev pencereleri */}
          <g fill="var(--color-gold-300)">
            {[595, 604, 613, 622].map((x, i) => (
              <rect
                key={i}
                x={x}
                y="85"
                width="4"
                height="9"
                rx="2"
                className="scene-light"
                style={{ animationDelay: `${i * 0.45}s` }}
              />
            ))}
            <rect x="610" y="138" width="4.5" height="10" rx="2.2" opacity="0.9" />
            <rect x="610" y="176" width="4.5" height="10" rx="2.2" opacity="0.75" />
            <circle cx="64" cy="212" r="1.8" className="scene-light" />
            <circle cx="168" cy="216" r="1.8" className="scene-light" style={{ animationDelay: '1.1s' }} />
            <circle cx="290" cy="214" r="1.8" className="scene-light" style={{ animationDelay: '2.2s' }} />
            <circle cx="442" cy="210" r="1.8" className="scene-light" style={{ animationDelay: '0.7s' }} />
            <circle cx="742" cy="210" r="1.8" className="scene-light" style={{ animationDelay: '1.6s' }} />
          </g>

          {/* Alem parıltısı */}
          <circle cx="612" cy="32" r="5" fill="var(--color-primary-400)" className="scene-beacon" />
        </svg>
      </div>

      {/* Boğaz Suyu & Vapur */}
      <div
        className="absolute inset-x-0 bottom-0 h-[86px]"
        style={{
          background: 'linear-gradient(to bottom, #3b356b 0%, #17284f 38%, #0a1020 100%)',
        }}
      >
        <div className="scene-ripple absolute inset-0" />

        {/* Suda ay/güneş yolu */}
        <div
          className="scene-glimmer absolute right-[20%] top-0 h-full w-[120px] translate-x-1/2"
          style={{
            background:
              'radial-gradient(ellipse 50% 95% at 50% 0%, rgba(255,197,61,0.5) 0%, rgba(255,107,74,0.18) 55%, transparent 82%)',
          }}
        />

        {/* Boğaz vapuru */}
        <div className="scene-ferry" style={{ top: -18, animationDelay: '-18s' }}>
          <div className="relative">
            <Ferry width={175} />
            <div className="absolute" style={{ left: 58, top: -38 }}>
              <div className="bob-slow">
                <Gull width={22} delay={0.15} />
              </div>
            </div>
          </div>
        </div>

        {/* Ön dalga */}
        <svg
          viewBox="0 0 2880 60"
          preserveAspectRatio="none"
          className="scene-wave bottom-0 h-[36px]"
          style={{ '--dur': '14s' } as CSSProperties}
        >
          <path d={WAVE_PATH} fill="#0a1020" opacity="0.95" />
        </svg>
      </div>

      {/* Üst ve alt metin okunabilirliği için yumuşak vinyet */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a1020] via-[#0a1020]/35 to-[#0a1020]/55" />
    </div>
  )
}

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
      const { count, error } = await supabase
        .from('places')
        .select('id', { count: 'exact', head: true })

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
        <div className="relative lg:col-span-7 min-h-[440px] lg:min-h-full flex flex-col justify-between overflow-hidden bg-[var(--color-ink-900)] border-b lg:border-b-0 lg:border-r border-white/10">
          <GirisIstanbulShowcase />

          <div className="relative z-10 p-6 sm:p-10 flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink-950)]/80 border border-primary-500/35 px-4 py-1.5 text-xs font-medium text-primary-200 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-primary-400" strokeWidth={2} />
              <span>
                {mekanCount !== null ? `${mekanCount.toLocaleString('tr-TR')} Mekan` : 'İstanbul Mekanları'} · 39 İlçe
              </span>
            </div>
            <span className="hidden sm:inline-block text-xs font-medium text-secondary-200 bg-[var(--color-ink-950)]/75 border border-secondary-400/25 rounded-full px-3.5 py-1.5 backdrop-blur-md">
              Boğaz Gecesi
            </span>
          </div>

          <div className="relative z-10 p-6 sm:p-10 space-y-5">
            <div className="max-w-2xl">
              <p className="kicker mb-3">İstanbul Keşif Rehberi</p>
              <h2 className="display text-4xl sm:text-5xl xl:text-6xl text-white leading-[1.08]">
                İstanbul&apos;u haritada değil,{' '}
                <span className="gradient-text-orange italic pr-1">kendi rotanda</span>{' '}
                yaşa.
              </h2>
              <p className="text-gray-200/90 text-sm sm:text-base leading-relaxed mt-3 max-w-xl">
                Gizli seyir noktalarından tarihi mekanlara, özel kahvecilerden yürüyüş rotalarına kadar aradığın her durak hesabında seni bekliyor.
              </p>
            </div>

            <div className="stagger grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              <div className="glass-card p-4">
                <div className="w-8 h-8 rounded-lg bg-primary-500/15 border border-primary-400/30 flex items-center justify-center text-primary-400 mb-2.5">
                  <Bookmark className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <h3 className="text-sm font-semibold text-white">Kişisel Listeler</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Favori mekanlarını kaydet ve dilediğin an ulaş.
                </p>
              </div>

              <div className="glass-card p-4">
                <div className="w-8 h-8 rounded-lg bg-secondary-500/15 border border-secondary-400/30 flex items-center justify-center text-secondary-300 mb-2.5">
                  <Route className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <h3 className="text-sm font-semibold text-white">Rota Planlama</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Gününe uygun durakları sıralayıp rotanı çiz.
                </p>
              </div>

              <div className="glass-card p-4">
                <div className="w-8 h-8 rounded-lg bg-gold-500/15 border border-gold-400/30 flex items-center justify-center text-gold-400 mb-2.5">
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
        <div className="lg:col-span-5 bg-[var(--color-ink-950)]/95 backdrop-blur-xl flex flex-col justify-between p-6 sm:p-10">
          <div className="text-xs text-gray-500 flex items-center justify-between hairline-b pb-3">
            <span className="font-medium text-gray-400">kesifistanbul.com.tr</span>
            <span className="text-secondary-300 font-semibold">Üye Girişi</span>
          </div>

          <div className="my-auto py-4 w-full max-w-md mx-auto animate-[var(--animate-page-enter)]">
            {sifreSifirlamaModu ? (
              <div>
                <div className="mb-6">
                  <div className="w-11 h-11 rounded-xl bg-primary-500/15 border border-primary-400/30 flex items-center justify-center text-primary-400 mb-4">
                    <KeyRound className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <h1 className="font-serif text-3xl sm:text-4xl text-white">Şifreni mi Unuttun?</h1>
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
                      <span>Sıfırlama Bağlantısı Gönderildi</span>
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
                      className="pt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-400 hover:text-primary-300 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Giriş Ekranına Dön</span>
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSifreSifirla} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2">
                        E-posta Adresi
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.8} />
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
                      <span>{sifirlamaYukleniyor ? 'Gönderiliyor...' : 'Sıfırlama Bağlantısı Gönder'}</span>
                      {!sifirlamaYukleniyor && <ArrowRight className="w-4 h-4" strokeWidth={2} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSifreSifirlamaModu(false)}
                      className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-gray-400 hover:text-primary-300 transition-colors pt-1 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Giriş Ekranına Dön</span>
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <div className="w-11 h-11 rounded-xl bg-primary-500/15 border border-primary-400/30 flex items-center justify-center text-primary-400 mb-4">
                    <Compass className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <h1 className="font-serif text-3xl sm:text-4xl text-white">Tekrar Hoş Geldin</h1>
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
                    <label className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2">
                      E-posta
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.8} />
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
                      <label className="block text-xs font-medium uppercase tracking-wider text-gray-300">
                        Şifre
                      </label>
                      <button
                        type="button"
                        onClick={() => setSifreSifirlamaModu(true)}
                        className="text-xs font-medium text-primary-400 hover:text-primary-300 transition-colors cursor-pointer"
                      >
                        Şifremi unuttum?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.8} />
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
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-primary-300 transition-colors cursor-pointer"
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
                    <span>{yukleniyor ? 'Giriş yapılıyor...' : 'Giriş Yap'}</span>
                    {!yukleniyor && <ArrowRight className="w-4 h-4" strokeWidth={2.2} />}
                  </button>
                </form>

                <div className="mt-6 pt-5 hairline text-center text-xs text-gray-400">
                  Henüz hesabın yok mu?{' '}
                  <Link
                    href="/kayit"
                    className="link-underline font-semibold text-primary-400 hover:text-primary-300"
                  >
                    Ücretsiz kayıt ol
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="text-xs text-gray-500 hairline pt-3">
            Giriş yaparak kullanım ve topluluk kurallarını kabul etmiş olursun.
          </div>
        </div>
      </section>
    </div>
  )
}