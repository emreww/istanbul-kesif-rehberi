'use client'

import { useState, useId, type CSSProperties } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import {
  UserPlus,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  MapPin,
  Heart,
  Compass,
  Check,
  X,
} from 'lucide-react'
import { Ferry, Gull, WAVE_PATH } from '@/components/home/IstanbulArt'

/* Sol panel için özel Kız Kulesi + Boğaz Köprüsü Gün Batımı Sahnesi */
function KayitIstanbulShowcase() {
  const uid = useId().replace(/:/g, '')

  // Boğaz Köprüsü kablo eğrisi
  const cableY = (x: number) => {
    if (x <= 510) return 155 - 78 * ((x - 430) / 80)
    if (x >= 710) return 77 + 78 * ((x - 710) / 90)
    return 77 + 56 * (1 - Math.pow((x - 610) / 100, 2))
  }
  const cable = Array.from({ length: 75 }, (_, i) => {
    const x = 430 + i * 5
    return `${i === 0 ? 'M' : 'L'}${x} ${cableY(x).toFixed(1)}`
  }).join(' ')

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Gökyüzü: İznik turkuazı ve gün batımı mercanı geçişi */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(85% 65% at 32% 62%, rgba(255, 107, 74, 0.36), rgba(20, 168, 159, 0.2) 52%, transparent 80%), linear-gradient(to bottom, #0a1020 0%, #142647 46%, #2f2857 76%, #0a1020 100%)',
        }}
      />

      {/* Yıldızlar */}
      {[
        [12, 10, 2, 3.4, 0.2],
        [28, 15, 1.5, 4.0, 1.1],
        [45, 8, 2.5, 3.1, 0.6],
        [64, 13, 1.5, 3.7, 1.9],
        [82, 9, 2, 3.3, 0.4],
        [91, 20, 1.5, 4.2, 1.4],
        [20, 24, 1.5, 3.6, 2.0],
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

      {/* Süzülen martılar */}
      <div className="scene-gull" style={{ top: '20%', '--dur': '32s', '--delay': '-12s' } as CSSProperties}>
        <div className="bob">
          <Gull width={44} />
        </div>
      </div>
      <div className="scene-gull opacity-80" style={{ top: '31%', '--dur': '42s', '--delay': '-28s' } as CSSProperties}>
        <div className="bob-slow">
          <Gull width={28} delay={0.35} />
        </div>
      </div>

      {/* Kız Kulesi arkasında batan güneş */}
      <div
        className="scene-sun absolute left-[28%] bottom-[125px] h-[250px] w-[250px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,244,204,0.88) 0%, rgba(255,154,133,0.45) 36%, rgba(255,107,74,0.14) 62%, transparent 76%)',
        }}
      />

      {/* Boğaz Köprüsü + Üsküdar Sahili + Kız Kulesi */}
      <div className="absolute inset-x-0 bottom-[82px] h-[250px]">
        <svg viewBox="0 0 800 250" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
          {/* Uzak Anadolu yakası tepeleri */}
          <path d="M0 250 V182 Q160 148 340 178 Q520 145 690 175 L800 185 V250 Z" fill="#17233b" opacity="0.72" />

          {/* Boğaz Köprüsü */}
          <g stroke="var(--color-secondary-300)" strokeOpacity="0.45" strokeWidth="1" fill="none">
            <path d={cable} />
            {Array.from({ length: 22 }, (_, i) => {
              const x = 515 + i * 9
              return <line key={x} x1={x} y1={cableY(x)} x2={x} y2="155" strokeWidth="0.55" />
            })}
          </g>
          <g fill="#101a2e">
            <rect x="425" y="153" width="375" height="3.5" />
            <rect x="507" y="75" width="6" height="82" />
            <rect x="707" y="75" width="6" height="82" />
          </g>
          {/* Köprü renk geçişli ışıkları */}
          <g className="scene-bridge-glow">
            {Array.from({ length: 22 }, (_, i) => (
              <circle key={i} cx={440 + i * 16} cy="152" r="1.2" />
            ))}
          </g>

          {/* Ön plan kıyı silüeti */}
          <g fill="#0a1020">
            <path d="M0 250 V206 H55 V194 L78 186 L102 194 V206 H165 V218 H340 V208 H420 V196 L445 188 L470 196 V208 H560 V220 H660 V202 H735 V214 H800 V250 Z" />

            {/* Kız Kulesi (sol odak noktası) */}
            <ellipse cx="235" cy="248" rx="44" ry="8" />
            <polygon points="218,248 222,196 248,196 252,248" />
            <rect x="215" y="189" width="40" height="7" rx="1.5" />
            <path d="M218 189 Q235 162 252 189 Z" />
            <rect x="233.5" y="150" width="3" height="14" />
          </g>

          {/* Kule ve sahil ışıkları */}
          <g fill="var(--color-gold-300)">
            <rect x="232" y="206" width="6" height="11" rx="3" opacity="0.9" />
            <circle cx="78" cy="202" r="1.8" className="scene-light" />
            <circle cx="445" cy="203" r="1.8" className="scene-light" style={{ animationDelay: '1.2s' }} />
            <circle cx="695" cy="212" r="1.8" className="scene-light" style={{ animationDelay: '2.1s' }} />
          </g>

          {/* Kız Kulesi fener parıltısı */}
          <circle cx="235" cy="152" r="12" fill={`url(#kayit-beacon-${uid})`} className="scene-beacon" />
          <defs>
            <radialGradient id={`kayit-beacon-${uid}`}>
              <stop offset="0%" stopColor="var(--color-gold-300)" stopOpacity="0.95" />
              <stop offset="100%" stopColor="var(--color-primary-400)" stopOpacity="0" />
            </radialGradient>
          </defs>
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

        {/* Güneşin sudaki yansıması */}
        <div
          className="scene-glimmer absolute left-[28%] top-0 h-full w-[130px] -translate-x-1/2"
          style={{
            background:
              'radial-gradient(ellipse 50% 95% at 50% 0%, rgba(255,197,61,0.55) 0%, rgba(255,107,74,0.2) 55%, transparent 82%)',
          }}
        />

        {/* Boğaz vapuru */}
        <div className="scene-ferry" style={{ top: -18, animationDelay: '-34s' }}>
          <div className="relative">
            <Ferry width={175} />
            <div className="absolute" style={{ left: 58, top: -38 }}>
              <div className="bob-slow">
                <Gull width={22} delay={0.2} />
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

      <div className="absolute inset-0 bg-gradient-to-t from-[#0a1020] via-[#0a1020]/30 to-[#0a1020]/55" />
    </div>
  )
}

export default function KayitPage() {
  const [kullaniciAdi, setKullaniciAdi] = useState('')
  const [email, setEmail] = useState('')
  const [sifre, setSifre] = useState('')
  const [sifreTekrar, setSifreTekrar] = useState('')
  const [sifreGoster, setSifreGoster] = useState(false)
  const [hata, setHata] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [mailGonderildi, setMailGonderildi] = useState(false)
  const [kosullarKabul, setKosullarKabul] = useState(false)
  const [aydinlatmaOkudum, setAydinlatmaOkudum] = useState(false)
  const [pazarlamaIzni, setPazarlamaIzni] = useState(false)

  const [supabase] = useState(() => createClient())

  const sifreGereksinimleri = [
    { kontrol: sifre.length >= 8, metin: 'En az 8 karakter' },
    { kontrol: /[A-Z]/.test(sifre), metin: 'En az bir büyük harf' },
    { kontrol: /[0-9]/.test(sifre), metin: 'En az bir rakam' },
    { kontrol: /[!@#$%^&*(),.?":{}|<>]/.test(sifre), metin: 'En az bir özel karakter' },
  ]

  const sifreGecerli = sifreGereksinimleri.every((g) => g.kontrol)
  const sifreEslesiyor = sifre === sifreTekrar && sifre.length > 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setHata('')

    if (!sifreGecerli) {
      setHata('Şifre gereksinimlerini karşılayın.')
      return
    }
    if (!sifreEslesiyor) {
      setHata('Şifreler eşleşmiyor.')
      return
    }
    if (!kosullarKabul || !aydinlatmaOkudum) {
      setHata('Devam etmek için kullanım koşullarını ve KVKK aydınlatma metnini onaylamalısın.')
      return
    }

    setYukleniyor(true)

    const { data, error } = await supabase.auth.signUp({
      email,
      password: sifre,
      options: {
        data: {
          username: kullaniciAdi,
          terms_accepted: kosullarKabul,
          terms_version: 'v1',
          privacy_ack: aydinlatmaOkudum,
          privacy_version: 'v1',
          marketing_consent: pazarlamaIzni,
          marketing_version: 'v1',
        },
        emailRedirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/callback`,
      },
    })

    setYukleniyor(false)

    if (error) {
      setHata(error.message)
      return
    }

    if (data.user && !data.session) {
      setMailGonderildi(true)
    } else {
      window.location.href = '/giris?kayit=basarili'
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] w-full bg-[var(--color-ink-950)] text-gray-100 overflow-x-hidden">
      <section className="relative z-10 w-full min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12">
        {/* SOL YARI: CANLI KIZ KULESİ & BOĞAZ KÖPRÜSÜ SAHNESİ */}
        <div className="relative lg:col-span-6 min-h-[420px] lg:min-h-full flex flex-col justify-between overflow-hidden bg-[var(--color-ink-900)] border-b lg:border-b-0 lg:border-r border-white/10">
          <KayitIstanbulShowcase />

          <div className="relative z-10 p-6 sm:p-10 flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink-950)]/80 border border-secondary-400/35 px-4 py-1.5 text-xs font-medium text-secondary-200 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-secondary-300" strokeWidth={2} />
              <span>Ücretsiz Kaşif Hesabı</span>
            </div>
            <span className="hidden sm:inline-block text-xs font-medium text-primary-200 bg-[var(--color-ink-950)]/75 border border-primary-400/25 rounded-full px-3.5 py-1.5 backdrop-blur-md">
              Boğaz Gecesi
            </span>
          </div>

          <div className="relative z-10 p-6 sm:p-10 space-y-5">
            <div className="max-w-xl">
              <p className="kicker mb-3">Aramıza Katıl</p>
              <h2 className="display text-4xl sm:text-5xl text-white leading-[1.08]">
                Şehrin gizli duraklarını{' '}
                <span className="gradient-text-orange italic pr-1">birlikte</span>{' '}
                keşfedelim.
              </h2>
              <p className="text-gray-200/90 text-sm sm:text-base leading-relaxed mt-3">
                Kendi mekan önerilerini ekle, semt listeleri oluştur ve İstanbul kaşifleri topluluğunda yerini al.
              </p>
            </div>

            <div className="stagger grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              <div className="glass-card p-4">
                <div className="w-8 h-8 rounded-lg bg-primary-500/15 border border-primary-400/30 flex items-center justify-center text-primary-400 mb-2.5">
                  <MapPin className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <h3 className="text-sm font-semibold text-white">Mekan Öner</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Keşfettiğin özel noktaları haritaya kazandır.
                </p>
              </div>

              <div className="glass-card p-4">
                <div className="w-8 h-8 rounded-lg bg-secondary-500/15 border border-secondary-400/30 flex items-center justify-center text-secondary-300 mb-2.5">
                  <Heart className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <h3 className="text-sm font-semibold text-white">Koleksiyon Kur</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Kahve, sahil ve gastronomi listelerini derle.
                </p>
              </div>

              <div className="glass-card p-4">
                <div className="w-8 h-8 rounded-lg bg-gold-500/15 border border-gold-400/30 flex items-center justify-center text-gold-400 mb-2.5">
                  <Compass className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <h3 className="text-sm font-semibold text-white">Şans Çarkı</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Kararsız kaldığında rotanı tek tıkla belirle.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* SAĞ YARI: KAYIT FORMU */}
        <div className="lg:col-span-6 bg-[var(--color-ink-950)]/95 backdrop-blur-xl flex flex-col justify-between p-6 sm:p-10">
          <div className="text-xs text-gray-500 flex items-center justify-between hairline-b pb-3">
            <span className="font-medium text-gray-400">kesifistanbul.com.tr</span>
            <span className="text-primary-400 font-semibold">Yeni Hesap</span>
          </div>

          <div className="my-auto py-6 w-full max-w-md mx-auto animate-[var(--animate-page-enter)]">
            {mailGonderildi ? (
              <div className="glass-panel p-7 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-secondary-500/15 border border-secondary-400/30 flex items-center justify-center text-secondary-300">
                  <CheckCircle2 className="w-6 h-6" strokeWidth={1.9} />
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl text-white">Son Bir Adım Kaldı!</h2>
                <div className="bg-[var(--color-ink-900)] border border-white/10 rounded-xl p-4 text-left space-y-2">
                  <p className="text-sm text-gray-200">
                    <span className="font-semibold text-primary-400">{email}</span> adresine bir doğrulama e-postası gönderdik.
                  </p>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Lütfen gelen kutunu aç ve hesabını aktifleştirmek için e-postadaki onay bağlantısına tıklayın.
                  </p>
                </div>

                <p className="text-xs text-gray-400">
                  E-posta ulaşmadı mı? Spam (gereksiz) klasörünü kontrol etmeyi unutma.
                </p>

                <div className="pt-4 hairline flex flex-col gap-3">
                  <Link href="/giris" className="btn-primary w-full">
                    <span>Doğruladım, Giriş Yap</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setMailGonderildi(false)}
                    className="inline-flex items-center justify-center gap-1.5 text-xs text-gray-400 hover:text-primary-300 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>E-posta adresini değiştir</span>
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <div className="w-11 h-11 rounded-xl bg-primary-500/15 border border-primary-400/30 flex items-center justify-center text-primary-400 mb-4">
                    <UserPlus className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <h1 className="font-serif text-3xl sm:text-4xl text-white">Hesap Oluştur</h1>
                  <p className="text-gray-400 text-sm mt-1.5">
                    Keşfetmeye başlamak için bilgilerini doldur.
                  </p>
                </div>

                {hata && (
                  <div className="flex items-start gap-2.5 bg-red-950/60 border border-red-500/40 text-red-200 px-4 py-3 rounded-xl text-xs leading-relaxed mb-5">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" strokeWidth={2} />
                    <span>{hata}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2">
                      Kullanıcı Adı
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.8} />
                      <input
                        type="text"
                        value={kullaniciAdi}
                        onChange={(e) => setKullaniciAdi(e.target.value)}
                        className="input-field !pl-10"
                        placeholder="kullanici_adi"
                        required
                      />
                    </div>
                  </div>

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
                    <label className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2">
                      Şifre
                    </label>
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
                        {sifreGoster ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {sifre.length > 0 && (
                      <div className="mt-2.5 bg-[var(--color-ink-900)] border border-white/10 rounded-xl p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {sifreGereksinimleri.map((g, index) => (
                          <div
                            key={index}
                            className={`flex items-center gap-1.5 text-xs font-medium ${
                              g.kontrol ? 'text-secondary-300' : 'text-gray-400'
                            }`}
                          >
                            {g.kontrol ? (
                              <Check className="w-3.5 h-3.5 text-secondary-300 shrink-0" />
                            ) : (
                              <X className="w-3.5 h-3.5 text-primary-400 shrink-0" />
                            )}
                            <span>{g.metin}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-gray-300 mb-2">
                      Şifre Tekrar
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.8} />
                      <input
                        type={sifreGoster ? 'text' : 'password'}
                        value={sifreTekrar}
                        onChange={(e) => setSifreTekrar(e.target.value)}
                        className="input-field !pl-10"
                        placeholder="••••••••"
                        required
                      />
                    </div>
                    {sifreTekrar.length > 0 && (
                      <p className={`text-xs font-medium mt-1.5 flex items-center gap-1 ${sifreEslesiyor ? 'text-secondary-300' : 'text-primary-400'}`}>
                        {sifreEslesiyor ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                        <span>{sifreEslesiyor ? 'Şifreler eşleşiyor' : 'Şifreler eşleşmiyor'}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-2.5 pt-1 text-xs text-gray-300">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={kosullarKabul}
                        onChange={(e) => setKosullarKabul(e.target.checked)}
                        className="mt-0.5 accent-[var(--color-primary-500)]"
                        required
                      />
                      <span>
                        <Link href="/kullanim-kosullari" target="_blank" className="text-primary-400 hover:underline">
                          Üyelik ve Kullanım Koşulları
                        </Link>
                        'nı okudum, kabul ediyorum. <span className="text-primary-400">*</span>
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aydinlatmaOkudum}
                        onChange={(e) => setAydinlatmaOkudum(e.target.checked)}
                        className="mt-0.5 accent-[var(--color-primary-500)]"
                        required
                      />
                      <span>
                        <Link href="/kvkk" target="_blank" className="text-primary-400 hover:underline">
                          KVKK Aydınlatma Metni
                        </Link>
                        'ni okudum ve anladım. <span className="text-primary-400">*</span>
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pazarlamaIzni}
                        onChange={(e) => setPazarlamaIzni(e.target.checked)}
                        className="mt-0.5 accent-[var(--color-secondary-400)]"
                      />
                      <span className="text-gray-400">
                        (İsteğe bağlı) Kampanya, duyuru ve yeniliklerden e-posta ile haberdar olmak istiyorum.
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={yukleniyor || !sifreGecerli || !sifreEslesiyor || !kosullarKabul || !aydinlatmaOkudum}
                    className="btn-primary w-full disabled:opacity-50"
                  >
                    <span>{yukleniyor ? 'Kaydediliyor...' : 'Kayıt Ol'}</span>
                    {!yukleniyor && <ArrowRight className="w-4 h-4" strokeWidth={2.2} />}
                  </button>
                </form>

                <div className="mt-6 pt-5 hairline text-center text-xs text-gray-400">
                  Zaten hesabın var mı?{' '}
                  <Link href="/giris" className="link-underline font-semibold text-primary-400 hover:text-primary-300">
                    Giriş yap
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="text-xs text-gray-500 hairline pt-3">
            Verilerin KVKK kapsamında güvenle korunmaktadır.
          </div>
        </div>
      </section>
    </div>
  )
}