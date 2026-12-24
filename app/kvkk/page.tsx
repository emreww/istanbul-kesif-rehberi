import { H, LegalPage, List, Mail, Table } from '@/components/legal/LegalPage'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'KVKK Aydınlatma Metni',
  description: 'Kişisel verilerinizin 6698 sayılı Kanun kapsamında nasıl işlendiğine ilişkin aydınlatma metni.',
  path: '/kvkk',
})

export default function KvkkPage() {
  return (
    <LegalPage title="KVKK Aydınlatma Metni" path="/kvkk">
      <p>
        6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) m.10 ve Aydınlatma Yükümlülüğünün Yerine
        Getirilmesinde Uyulacak Usul ve Esaslar Hakkında Tebliğ kapsamında, kişisel verilerinizin nasıl
        işlendiğini bu metinle bilgilerinize sunarız.
      </p>

      <H>1. Veri sorumlusu</H>
      <List
        items={[
          <><strong>Veri sorumlusu:</strong> Keşif İstanbul (kesifistanbul.com.tr) işletmecisi</>,
          <><strong>E-posta:</strong> <Mail /></>,
          <><strong>Web sitesi:</strong> https://kesifistanbul.com.tr</>,
        ]}
      />

      <H>2. İşlenen kişisel veriler</H>
      <Table
        head={['Veri kategorisi', 'Veriler', 'Toplama yöntemi']}
        rows={[
          ['Kimlik / hesap', 'Kullanıcı adı', 'Kayıt formu'],
          ['İletişim', 'E-posta adresi', 'Kayıt formu'],
          ['Hesap güvenliği', 'Şifre (yalnızca şifrelenmiş/hash hâlinde), oturum bilgileri', 'Kayıt ve giriş'],
          ['Kullanıcı içeriği', 'Mekân yorumları, puanlar, listeler, mesajlar, yüklediğiniz fotoğraflar, profil bilgileri', 'Site kullanımı'],
          ['İşlem güvenliği', 'IP adresi, tarih/saat, tarayıcı ve cihaz bilgisi, log kayıtları', 'Otomatik'],
          ['Onay kayıtları', 'Kullanım koşulları, aydınlatma metni ve (varsa) pazarlama izni onayının sürümü ve zamanı', 'Kayıt formu'],
          ['Konum', 'Yalnızca izin verirseniz, yakınınızdaki mekânları göstermek için', 'Tarayıcı izni'],
          ['Kullanım istatistikleri', 'Umami ile sayfa görüntüleme ve etkileşim verileri', 'Otomatik (çerezsiz)'],
        ]}
      />
      <p>
        Özel nitelikli kişisel verilerinizi (sağlık, din, etnik köken vb.) talep etmiyoruz. Lütfen yorum ve
        fotoğraflarınıza bu tür bilgileri veya başkalarının kişisel verilerini eklemeyiniz.
      </p>

      <H>3. İşleme amaçları</H>
      <List
        items={[
          'Üyelik hesabınızın oluşturulması, doğrulanması ve yönetilmesi',
          'Yorum, puan, liste ve fotoğraf paylaşımı gibi platform özelliklerinin sunulması',
          'Platform güvenliğinin sağlanması, kötüye kullanım ve sahteciliğin önlenmesi',
          'Hizmetle ilgili bildirimlerin gönderilmesi (e-posta doğrulama, şifre sıfırlama, koşul değişiklikleri)',
          'Hukuki yükümlülüklerin yerine getirilmesi (ör. 5651 sayılı Kanun kapsamında log tutma)',
          'Hizmetin iyileştirilmesi ve istatistiksel analiz',
          'Açık rızanız varsa kampanya, duyuru ve yenilik e-postalarının gönderilmesi',
        ]}
      />

      <H>4. Hukuki sebepler (KVKK m.5)</H>
      <List
        items={[
          <><strong>Sözleşmenin kurulması ve ifası</strong> (m.5/2-c): hesap, içerik paylaşımı ve platform hizmetleri</>,
          <><strong>Hukuki yükümlülük</strong> (m.5/2-ç): log kayıtlarının saklanması, yetkili mercilerin talepleri</>,
          <><strong>Meşru menfaat</strong> (m.5/2-f): güvenlik, kötüye kullanımın önlenmesi, hizmetin geliştirilmesi (temel hak ve özgürlüklerinize zarar vermemek kaydıyla)</>,
          <><strong>Hakkın tesisi, kullanılması veya korunması</strong> (m.5/2-e): olası uyuşmazlıklar</>,
          <><strong>Açık rıza</strong> (m.5/1): yalnızca pazarlama iletileri ve zorunlu olmayan çerezler için. Bu rıza isteğe bağlıdır; vermemeniz üyeliğinizi etkilemez ve dilediğiniz zaman geri alabilirsiniz.</>,
        ]}
      />

      <H>5. Verilerin aktarılması</H>
      <p>
        Kişisel verileriniz, yukarıdaki amaçlarla ve KVKK m.8 ile m.9 hükümlerine uygun olarak aşağıdaki alıcı
        gruplarına aktarılabilir:
      </p>
      <List
        items={[
          <><strong>Altyapı ve barındırma:</strong> sitenin ve Supabase tabanlı veritabanı, kimlik doğrulama ve dosya depolama altyapısının çalıştığı sunucunun sağlayıcısı</>,
          <><strong>E-posta gönderimi:</strong> doğrulama ve şifre sıfırlama iletilerinin gönderildiği hizmet</>,
          <><strong>Analitik:</strong> Umami</>,
          <><strong>Yetkili kamu kurum ve kuruluşları ile mahkemeler:</strong> mevzuattan doğan talepler hâlinde</>,
        ]}
      />
      <p>
        Sağlayıcıların sunucuları yurt dışında bulunuyorsa aktarım, KVKK m.9 kapsamında yeterlilik kararı,
        standart sözleşme, bağlayıcı şirket kuralları veya açık rıza gibi uygun güvencelerden biriyle yapılır.
        Verilerinizi pazarlama amacıyla üçüncü kişilere satmıyoruz.
      </p>

      <H>6. Saklama süreleri</H>
      <List
        items={[
          'Hesap ve içerik verileri: hesabınız açık olduğu sürece; hesap silme talebinden sonra makul bir süre içinde silinir veya anonim hâle getirilir',
          'Log kayıtları: ilgili mevzuatın öngördüğü süre boyunca',
          'Onay kayıtları: ispat amacıyla, olası zamanaşımı süreleri boyunca',
          'Pazarlama izni: izni geri alana kadar',
        ]}
      />

      <H>7. İlgili kişi olarak haklarınız (KVKK m.11)</H>
      <p>Veri sorumlusuna başvurarak şunları talep edebilirsiniz:</p>
      <List
        ordered
        items={[
          'Kişisel verinizin işlenip işlenmediğini öğrenme',
          'İşlenmişse buna ilişkin bilgi talep etme',
          'İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme',
          'Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme',
          'Eksik veya yanlış işlenmişse düzeltilmesini isteme',
          'KVKK m.7 çerçevesinde silinmesini veya yok edilmesini isteme',
          'Düzeltme, silme ve yok etme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini isteme',
          'İşlenen verilerin otomatik sistemlerle analiz edilmesi suretiyle aleyhinize bir sonuç çıkmasına itiraz etme',
          'Kanuna aykırı işleme nedeniyle zarara uğramanız hâlinde zararın giderilmesini talep etme',
        ]}
      />

      <H>8. Başvuru yöntemi</H>
      <p>
        Taleplerinizi, kimliğinizi tespit edecek bilgilerle birlikte <Mail /> adresine e-posta ile
        iletebilirsiniz. Başvurunuz talebin niteliğine göre en geç 30 gün içinde
        ücretsiz olarak sonuçlandırılır; işlemin ayrıca maliyet gerektirmesi hâlinde Kurul tarafından belirlenen
        tarife uygulanabilir. Cevabı yetersiz bulursanız Kişisel Verileri Koruma Kurumu’na şikâyet hakkınız
        saklıdır.
      </p>
    </LegalPage>
  )
}
