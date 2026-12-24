import Link from 'next/link'
import InfoPage, { InfoSection, infoLink } from '@/components/legal/InfoPage'
import { LEGAL_EMAIL } from '@/components/legal/LegalPage'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'İletişim',
  description: 'İstanbul Keşif Rehberi’ne ulaşmak, hatalı bilgi bildirmek veya kişisel veri başvurusu yapmak için iletişim bilgileri.',
  path: '/iletisim',
})

export default function IletisimPage() {
  return (
    <InfoPage title="İletişim" intro="Sorun, önerin ya da düzeltme isteğin varsa bize yaz.">
      <section className="card-static p-6">
        <h2 className="font-serif text-2xl text-white">E-posta</h2>
        <p className="mt-2">
          <a href={`mailto:${LEGAL_EMAIL}`} className={`${infoLink} break-all text-lg`}>{LEGAL_EMAIL}</a>
        </p>
      </section>

      <InfoSection title="Hızlı yollar">
        <ul className="list-disc space-y-2 pl-5 marker:text-secondary-300">
          <li>Hatalı mekan bilgisi: mekan sayfasındaki menüden “Raporla”yı seç.</li>
          <li>İşletmen listede: giriş yapıp aynı menüden “Mekanın sahibiyim”i seç.</li>
          <li>Eksik mekan: <Link href="/mekan-ekle" className={infoLink}>mekan ekle</Link> formunu doldur.</li>
          <li>Kişisel veri başvurusu: yöntem ve süreler <Link href="/kvkk" className={infoLink}>KVKK Aydınlatma Metni</Link>’nde.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Künye">
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[10rem_1fr]">
          <dt className="font-semibold text-white">İşletmeci</dt>
          <dd>[DOLDURULACAK]</dd>
          <dt className="font-semibold text-white">Adres</dt>
          <dd>[DOLDURULACAK]</dd>
          <dt className="font-semibold text-white">Telefon</dt>
          <dd>[DOLDURULACAK]</dd>
          <dt className="font-semibold text-white">Sosyal medya</dt>
          <dd>[DOLDURULACAK]</dd>
        </dl>
      </InfoSection>
    </InfoPage>
  )
}
