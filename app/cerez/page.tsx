import { H, LegalPage, Mail, Table } from '@/components/legal/LegalPage'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Çerez Politikası',
  description: 'kesifistanbul.com.tr üzerinde kullanılan çerezler ve bunları yönetme yolları.',
  path: '/cerez',
})

export default function CerezPage() {
  return (
    <LegalPage title="Çerez Politikası" path="/cerez">
      <H>1. Çerez nedir?</H>
      <p>
        Çerezler, siteyi ziyaret ettiğinizde tarayıcınıza veya cihazınıza kaydedilen küçük metin dosyalarıdır.
        Oturumunuzu sürdürmek, tercihlerinizi hatırlamak ve siteyi geliştirmek için kullanılır.
      </p>

      <H>2. Kullandığımız çerezler</H>
      <Table
        head={['Tür', 'Amaç', 'Örnekler', 'Rıza gerekir mi?']}
        rows={[
          ['Zorunlu', 'Giriş yapma, oturumu sürdürme, güvenlik', 'Supabase oturum çerezleri (ör. sb-… auth token)', 'Hayır'],
          ['Analitik', 'Sayfa görüntüleme ve kullanım istatistikleri', 'Umami (çerez bırakmaz)', 'Hayır (çerezsiz çalışır)'],
          ['Pazarlama/reklam', 'Kişiselleştirilmiş reklam', 'Kullanılmamaktadır', '—'],
        ]}
      />

      <H>3. Çerezleri yönetme</H>
      <p>
        Tarayıcı ayarlarınızdan çerezleri silebilir ya da engelleyebilirsiniz. Zorunlu çerezleri engellerseniz
        giriş yapma gibi bazı özellikler çalışmayabilir.
      </p>

      <H>4. İletişim</H>
      <p>
        Çerezlerle ilgili sorularınız için: <Mail />
      </p>
    </LegalPage>
  )
}
