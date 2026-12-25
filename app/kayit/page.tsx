'use client'

import { useState } from 'react'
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
        <div className="relative order-2 lg:order-1 lg:col-span-6 min-h-[420px] lg:min-h-full flex flex-col justify-between overflow-hidden bg-[var(--color-ink-900)] border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="relative z-10 p-6 sm:p-10 flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink-950)]/80 border border-secondary-400/35 px-4 py-1.5 text-xs font-medium text-secondary-200">
              <Sparkles className="w-3.5 h-3.5 text-secondary-300" strokeWidth={2} />
              <span>Ücretsiz kaşif hesabı</span>
            </div>
          </div>

          <div className="relative z-10 p-6 sm:p-10 space-y-5">
            <div className="max-w-xl">
              <h2 className="display text-4xl sm:text-5xl text-white leading-[1.08]">
                Şehrin gizli duraklarını{' '}
                birlikte{' '}
                keşfedelim.
              </h2>
              <p className="text-gray-200/90 text-sm sm:text-base leading-relaxed mt-3">
                Kendi mekan önerilerini ekle, semt listeleri oluştur ve İstanbul kaşifleri topluluğunda yerini al.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              <div className="glass-card p-4">
                <div className="w-8 h-8 rounded-lg bg-secondary-500/15 border border-secondary-400/30 flex items-center justify-center text-secondary-300 mb-2.5">
                  <MapPin className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <h3 className="text-sm font-semibold text-white">Mekan öner</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Keşfettiğin özel noktaları haritaya kazandır.
                </p>
              </div>

              <div className="glass-card p-4">
                <div className="w-8 h-8 rounded-lg bg-secondary-500/15 border border-secondary-400/30 flex items-center justify-center text-secondary-300 mb-2.5">
                  <Heart className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <h3 className="text-sm font-semibold text-white">Koleksiyon kur</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Kahve, sahil ve gastronomi listelerini derle.
                </p>
              </div>

              <div className="glass-card p-4">
                <div className="w-8 h-8 rounded-lg bg-secondary-500/15 border border-white/15 flex items-center justify-center text-secondary-300 mb-2.5">
                  <Compass className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <h3 className="text-sm font-semibold text-white">Şans çarkı</h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Kararsız kaldığında rotanı tek tıkla belirle.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* SAĞ YARI: KAYIT FORMU */}
        <div className="order-1 lg:order-2 lg:col-span-6 bg-[var(--color-ink-950)]/95 flex flex-col justify-between p-6 sm:p-10">
          <div className="text-xs text-gray-400 flex items-center justify-between hairline-b pb-3">
            <span className="font-medium text-gray-400">kesifistanbul.com.tr</span>
            <span className="text-secondary-300 font-semibold">Yeni hesap</span>
          </div>

          <div className="my-auto py-6 w-full max-w-md mx-auto">
            {mailGonderildi ? (
              <div className="glass-panel p-7 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-secondary-500/15 border border-secondary-400/30 flex items-center justify-center text-secondary-300">
                  <CheckCircle2 className="w-6 h-6" strokeWidth={1.9} />
                </div>
                <h2 className="font-semibold text-2xl sm:text-3xl text-white">Son bir adım kaldı!</h2>
                <div className="bg-[var(--color-ink-900)] border border-white/10 rounded-xl p-4 text-left space-y-2">
                  <p className="text-sm text-gray-200">
                    <span className="font-semibold text-secondary-300">{email}</span> adresine bir doğrulama e-postası gönderdik.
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
                    <span>Doğruladım, giriş yap</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setMailGonderildi(false)}
                    className="inline-flex items-center justify-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>E-posta adresini değiştir</span>
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <div className="w-11 h-11 rounded-xl bg-secondary-500/15 border border-secondary-400/30 flex items-center justify-center text-secondary-300 mb-4">
                    <UserPlus className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <h1 className="font-serif text-3xl sm:text-4xl text-white">Hesap oluştur</h1>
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
                    <label className="block text-xs font-medium text-gray-300 mb-2">
                      Kullanıcı adı
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.8} />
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
                    <label className="block text-xs font-medium text-gray-300 mb-2">
                      Şifre
                    </label>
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
                              <X className="w-3.5 h-3.5 text-secondary-300 shrink-0" />
                            )}
                            <span>{g.metin}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-2">
                      Şifre tekrar
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.8} />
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
                      <p className={`text-xs font-medium mt-1.5 flex items-center gap-1 ${sifreEslesiyor ? 'text-secondary-300' : 'text-secondary-300'}`}>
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
                        <Link href="/kullanim-kosullari" target="_blank" className="text-secondary-300 hover:underline">
                          Üyelik ve Kullanım Koşulları
                        </Link>
                        'nı okudum, kabul ediyorum. <span className="text-secondary-300">*</span>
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
                        <Link href="/kvkk" target="_blank" className="text-secondary-300 hover:underline">
                          KVKK Aydınlatma Metni
                        </Link>
                        'ni okudum ve anladım. <span className="text-secondary-300">*</span>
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
                    <span>{yukleniyor ? 'Kaydediliyor...' : 'Kayıt ol'}</span>
                    {!yukleniyor && <ArrowRight className="w-4 h-4" strokeWidth={2.2} />}
                  </button>
                </form>

                <div className="mt-6 pt-5 hairline text-center text-xs text-gray-400">
                  Zaten hesabın var mı?{' '}
                  <Link href="/giris" className="link-underline font-semibold text-secondary-300 hover:text-white">
                    Giriş yap
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="text-xs text-gray-400 hairline pt-3">
            Verilerin KVKK kapsamında güvenle korunmaktadır.
          </div>
        </div>
      </section>
    </div>
  )
}