import Link from 'next/link'
import InfoPage, { InfoSection, infoLink } from '@/components/legal/InfoPage'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Hakkımızda',
  description: 'İstanbul Keşif Rehberi nedir, mekan bilgileri nereden gelir ve puanlar nasıl oluşur.',
  path: '/hakkimizda',
})

export default function HakkimizdaPage() {
  return (
    <InfoPage
      title="Hakkımızda"
      intro="İstanbul Keşif Rehberi, şehrin 39 ilçesindeki mekanları bulmayı, karşılaştırmayı ve tek rotada birleştirmeyi kolaylaştırır."
    >
      <InfoSection title="Neler yapabilirsin">
        <ul className="list-disc space-y-2 pl-5 marker:text-secondary-300">
          <li><Link href="/kesfet" className={infoLink}>Keşfet</Link> sayfasında mekanları kategori ve ilçeye göre arayabilirsin.</li>
          <li><Link href="/route" className={infoLink}>Rota</Link> sayfasında duraklarını haritada sıralayabilirsin.</li>
          <li><Link href="/yakinimda" className={infoLink}>Yakınımda</Link> sayfasında çevrendeki mekanları mesafeye göre görebilirsin.</li>
          <li>Üye olursan yorum yazabilir, liste oluşturabilir ve yeni mekan önerebilirsin.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Mekan bilgileri nereden geliyor">
        <p>
          Mekan kayıtlarının önemli bölümü, gönüllülerin oluşturduğu açık harita OpenStreetMap’e dayanır. Üyelerin
          önerdiği mekanlar yönetici onayından sonra yayınlanır.
        </p>
        <p>
          Bilgiler değişmiş olabilir. Yola çıkmadan önce çalışma saatlerini mekandan doğrulamanı öneririz. Hatalı bir
          kayıt görürsen mekan sayfasındaki menüden “Raporla”yı kullanabilirsin.
        </p>
      </InfoSection>

      <InfoSection title="Puanlar nasıl oluşuyor">
        <p>
          Puanlar yorumlardan hesaplanır. Henüz değerlendirilmemiş bir mekanda puan göstermeyiz.
        </p>
      </InfoSection>

      <InfoSection title="Arkasında kim var">
        <p>[DOLDURULACAK: Projeyi kim, ne zaman ve neden kurdu?]</p>
        <p>[DOLDURULACAK: İşletmecinin adı veya ticari unvanı]</p>
      </InfoSection>
    </InfoPage>
  )
}
