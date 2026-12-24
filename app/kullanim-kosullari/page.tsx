import { H, LegalPage, List, Mail } from '@/components/legal/LegalPage'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Üyelik ve Kullanım Koşulları',
  description: 'kesifistanbul.com.tr üyelik ve kullanım koşulları.',
  path: '/kullanim-kosullari',
})

export default function KullanimKosullariPage() {
  return (
    <LegalPage title="Üyelik ve Kullanım Koşulları" path="/kullanim-kosullari">
      <H>1. Taraflar ve kapsam</H>
      <p>
        Bu koşullar, kesifistanbul.com.tr (“Platform”) adresindeki İstanbul mekân keşif, puanlama ve topluluk
        paylaşım hizmetini sunan Keşif İstanbul işletmecisi (“Hizmet Sağlayıcı”) ile Platform’a üye olan veya Platform’u
        kullanan kişi (“Kullanıcı”) arasındaki ilişkiyi düzenler. Üye olarak veya Platform’u kullanarak bu
        koşulları kabul etmiş sayılırsınız.
      </p>

      <H>2. Üyelik</H>
      <List
        items={[
          'Üyelik için 10 yaşını doldurmuş olmanız veya yasal temsilcinizin izninin bulunması gerekir.',
          'Kayıt sırasında verdiğiniz bilgilerin doğru ve güncel olması gerekir.',
          'Hesabınızın güvenliğinden ve hesabınız üzerinden yapılan işlemlerden siz sorumlusunuz. Şifrenizi üçüncü kişilerle paylaşmayınız.',
          'Bir kişi bir hesap açabilir. Başkası adına veya sahte kimlikle hesap açılamaz.',
        ]}
      />

      <H>3. Kullanıcı içerikleri</H>
      <p>
        Yorum, puan, liste, fotoğraf ve diğer içerikler (“İçerik”) sizin sorumluluğunuzdadır. İçerik paylaşırken:
      </p>
      <List
        items={[
          'Gerçek deneyiminize dayanmalı, yanıltıcı veya sahte olmamalıdır.',
          'Hakaret, tehdit, nefret söylemi, müstehcenlik, ayrımcılık veya hukuka aykırı unsur içermemelidir.',
          'Başkalarının telif, marka, kişilik veya kişisel veri haklarını ihlal etmemelidir. Rızası olmayan kişilerin tanınabilir fotoğraflarını yüklemeyiniz.',
          'Reklam, spam veya karşılıklı çıkara dayalı sahte değerlendirme niteliği taşımamalıdır. Mekân sahipleri kendi mekânlarını puanlayarak çıkar sağlayamaz.',
        ]}
      />
      <p>
        Platform’a yüklediğiniz İçerik için, Platform’un işletilmesi, barındırılması, görüntülenmesi ve
        tanıtılması amacıyla münhasır olmayan, dünya çapında, ücretsiz ve süre ile sınırlı olmayan (hesabınız
        silinene kadar geçerli) bir kullanım lisansı verirsiniz. İçeriğin mülkiyeti sizde kalır.
      </p>

      <H>4. Yasak davranışlar</H>
      <List
        items={[
          'Platform’un güvenliğini veya işleyişini bozmaya yönelik girişimler (otomatik tarama, yetkisiz erişim, zararlı kod)',
          'Başka kullanıcıları taciz etme, kişisel verilerini ifşa etme',
          'Platform verilerini izinsiz toplama, çoğaltma veya ticari amaçla kullanma',
          'Hizmet Sağlayıcı veya başkası adına yetkisiz beyan ve işlem yapma',
        ]}
      />

      <H>5. İçerik denetimi ve hesap işlemleri</H>
      <p>
        Hizmet Sağlayıcı, bu koşullara veya mevzuata aykırı olduğunu düşündüğü içerikleri önceden bildirmeksizin
        kaldırabilir, hesabı geçici veya kalıcı olarak askıya alabilir ya da kapatabilir. Hukuka aykırı içerik
        bildirimleri <Mail /> adresine yapılabilir. Hizmet Sağlayıcı, 5651 sayılı Kanun kapsamında yer sağlayıcı
        olarak yükümlülüklerini yerine getirir.
      </p>

      <H>6. Mekân bilgilerinin doğruluğu</H>
      <p>
        Mekân bilgileri (adres, çalışma saati, fiyat, puan vb.) kullanıcı katkılarına ve üçüncü kaynaklara
        dayanabilir; doğruluğu, güncelliği ve eksiksizliği garanti edilmez. Mekân ziyaretlerinden doğan
        sonuçlardan Hizmet Sağlayıcı sorumlu değildir. Mekânlarla yapılan işlemler Kullanıcı ile ilgili mekân
        arasındadır.
      </p>

      <H>7. Fikri mülkiyet</H>
      <p>
        Platform’un tasarımı, yazılımı, logosu ve Hizmet Sağlayıcı’ya ait içerikleri üzerindeki haklar Hizmet
        Sağlayıcı’ya aittir. Yazılı izin olmadan kopyalanamaz, çoğaltılamaz veya dağıtılamaz.
      </p>

      <H>8. Sorumluluğun sınırlandırılması</H>
      <p>
        Platform “olduğu gibi” sunulur. Hizmetin kesintisiz veya hatasız olacağı garanti edilmez. Kanunun izin
        verdiği ölçüde, Platform kullanımından doğan dolaylı zararlardan Hizmet Sağlayıcı sorumlu tutulamaz. Bu
        madde, emredici hükümler uyarınca sınırlandırılamayacak sorumlulukları etkilemez.
      </p>

      <H>9. Hesabın silinmesi</H>
      <p>
        Hesabınızı dilediğiniz zaman <Mail /> adresine başvurarak silebilirsiniz. Silme sonrasında verileriniz
        Aydınlatma Metni’nde belirtilen şekilde silinir veya anonim hâle getirilir.
      </p>

      <H>10. Değişiklikler</H>
      <p>
        Bu koşullar güncellenebilir. Önemli değişiklikler Platform üzerinden veya e-posta ile duyurulur. Güncel
        sürümün yayınlanmasından sonra Platform’u kullanmaya devam etmeniz, güncel koşulları kabul ettiğiniz
        anlamına gelir.
      </p>

      <H>11. Uygulanacak hukuk ve yetki</H>
      <p>
        Bu koşullara Türk hukuku uygulanır. Uyuşmazlıklarda, tüketici sıfatını taşıyan Kullanıcılar bakımından
        Tüketici Hakem Heyetleri ve Tüketici Mahkemeleri; diğer durumlarda genel hükümlere göre
        yetkili mahkemeler ve icra daireleri yetkilidir.
      </p>

      <H>12. İletişim</H>
      <p>
        <Mail />
      </p>
    </LegalPage>
  )
}
