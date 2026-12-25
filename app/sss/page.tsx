import Link from 'next/link'
import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import InfoPage, { infoLink } from '@/components/legal/InfoPage'
import { LEGAL_EMAIL } from '@/components/legal/LegalPage'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Sık sorulan sorular',
  description: 'Üyelik, mekan bilgileri, puanlar, rota ve konum paylaşımı hakkında sık sorulan sorular.',
  path: '/sss',
})

const QUESTIONS: { q: string; a: ReactNode }[] = [
  {
    q: 'Üye olmadan kullanabilir miyim?',
    a: 'Evet. Mekanları aramak, rota oluşturmak, mekan karşılaştırmak ve çarkı denemek için üyelik gerekmez. Yorum yazmak, liste tutmak ve çarkını kaydetmek için üye olman gerekir.',
  },
  {
    q: 'Mekan bilgileri ne kadar güncel?',
    a: 'Kayıtlar OpenStreetMap ve Overture Maps açık verilerine ve üye katkılarına dayanır, bu yüzden değişmiş olabilir. Çalışma saatlerini gitmeden önce mekandan doğrulamanı öneririz.',
  },
  {
    q: 'Bir mekanda neden puan yok?',
    a: 'O mekan henüz değerlendirilmemiştir. Puan yalnızca yorumlardan hesaplanır.',
  },
  {
    q: 'Hatalı bilgiyi nasıl bildiririm?',
    a: 'Giriş yap, mekan sayfasındaki üç noktalı menüyü aç ve “Raporla”yı seç.',
  },
  {
    q: 'Yeni mekan nasıl eklerim?',
    a: <>Giriş yapıp <Link href="/mekan-ekle" className={infoLink}>mekan ekle</Link> formunu doldur. Önerin yönetici onayından sonra yayınlanır.</>,
  },
  {
    q: 'İşletmemin sayfasını yönetebilir miyim?',
    a: 'Evet. Mekan sayfasındaki menüden “Mekanın sahibiyim”i seçip talep gönder. Talebin onaylanınca sayfayı düzenleyebilirsin.',
  },
  {
    q: 'Konumumu paylaşmak zorunda mıyım?',
    a: <>Hayır. <Link href="/yakinimda" className={infoLink}>Yakınımda</Link> sayfasında konum yerine ilçe seçebilirsin.</>,
  },
  {
    q: 'Rota süreleri nasıl hesaplanıyor?',
    a: 'Süreler harita verisindeki yol bilgisine göre tahmin edilir. Anlık trafik hesaba katılmaz; toplu taşıma süresi yaklaşık değerdir.',
  },
  {
    q: 'Hesabımı nasıl silerim?',
    a: <><a href={`mailto:${LEGAL_EMAIL}`} className={infoLink}>{LEGAL_EMAIL}</a> adresine yaz. Ayrıntılar <Link href="/kullanim-kosullari" className={infoLink}>Kullanım Koşulları</Link>’nda.</>,
  },
]

export default function SssPage() {
  return (
    <InfoPage title="Sık sorulan sorular" intro="Aradığın yanıt burada yoksa İletişim sayfasından bize yazabilirsin.">
      <div className="space-y-3">
        {QUESTIONS.map(({ q, a }) => (
          <details key={q} className="card-static group">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 rounded-card px-5 py-3 font-semibold text-white [&::-webkit-details-marker]:hidden">
              {q}
              <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" strokeWidth={2} />
            </summary>
            <div className="px-5 pb-5">{a}</div>
          </details>
        ))}
      </div>
    </InfoPage>
  )
}
