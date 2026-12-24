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
          Mekan kayıtlarının önemli bölümü, gönüllülerin oluşturduğu açık harita OpenStreetMap’e ve Overture Maps
          açık verisine dayanır. Üyelerin önerdiği mekanlar yönetici onayından sonra yayınlanır.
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
        <p>
          İstanbul Keşif Rehberi, Zonguldak Bülent Ecevit Üniversitesi Yazılım Geliştirme bölümü öğrencisi Yiğit Emre
          Odabaş tarafından Ekim–Kasım 2026 döneminde geliştirilerek kesifistanbul.com.tr alan adı üzerinden yayına
          alınmıştır.
        </p>
        <p>
          İstanbul gibi büyük ve hareketli bir şehirde gezilecek yerleri, kafe ve restoranları, yürüyüş rotalarını ya da
          gizli kalmış noktaları bulmak çoğu zaman dağınık listeler ve karmaşık aramalar nedeniyle zorlaşabilmektedir.
        </p>
        <p>
          Bu proje; şehrin dört bir yanındaki mekanları kategorilere ayırarak tek bir interaktif haritada bir araya
          getirmek, böylece hem İstanbulluların hem de şehri ziyaret edenlerin zaman kaybetmeden nereye gideceğine karar
          vermesini ve İstanbul’u çok daha kolay keşfetmesini sağlamak amacıyla hayata geçirilmiştir.
        </p>
      </InfoSection>
    </InfoPage>
  )
}
