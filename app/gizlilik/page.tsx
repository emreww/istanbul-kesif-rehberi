import Link from 'next/link'
import { LegalPage, List, Mail } from '@/components/legal/LegalPage'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Gizlilik Politikası',
  description: 'Keşif İstanbul’un hangi verileri neden topladığını ve haklarınızı özetleyen gizlilik politikası.',
  path: '/gizlilik',
})

export default function GizlilikPage() {
  return (
    <LegalPage title="Gizlilik Politikası" path="/gizlilik">
      <p>
        Bu politika, Keşif İstanbul’un gizliliğinize nasıl yaklaştığını özetler. Ayrıntılı hukuki bilgilendirme
        için{' '}
        <Link href="/kvkk" className="text-primary-300 hover:underline">
          KVKK Aydınlatma Metni
        </Link>
        ’ne bakınız.
      </p>
      <List
        items={[
          <><strong>Ne topluyoruz?</strong> Hesap açmak ve platformu kullanmak için gereken en az veriyi: kullanıcı adı, e-posta, şifrenizin şifrelenmiş hâli, paylaştığınız yorum, puan, liste ve fotoğraflar ile güvenlik için teknik kayıtlar.</>,
          <><strong>Neden topluyoruz?</strong> Hesabınızı yönetmek, içerik paylaşımını sağlamak, platformu güvende tutmak ve yasal yükümlülükleri yerine getirmek için.</>,
          <><strong>Şifreniz:</strong> Şifreniz tarafımızca okunamaz; kimlik doğrulama altyapısı tarafından güvenli biçimde saklanır.</>,
          <><strong>Herkese açık bilgiler:</strong> Kullanıcı adınız, yorumlarınız, puanlarınız, herkese açık listeleriniz ve yüklediğiniz fotoğraflar başkaları tarafından görülebilir. E-posta adresiniz diğer kullanıcılara gösterilmez.</>,
          <><strong>Satış ve paylaşım:</strong> Kişisel verilerinizi satmayız. Yalnızca hizmeti sunmak için gerekli altyapı sağlayıcılarıyla ve yasal zorunluluk hâlinde yetkili mercilerle paylaşırız.</>,
          <><strong>Güvenlik:</strong> Veriler iletim sırasında şifrelenir (HTTPS); erişim yetkileri sınırlandırılmıştır. Hiçbir sistem tamamen risksizdir; bir ihlal hâlinde mevzuattaki bildirim yükümlülüklerini yerine getiririz.</>,
          <><strong>Çocuklar:</strong> Platform çocuklara yönelik değildir. Yaşı küçük olduğu anlaşılan kullanıcıların verileri silinir.</>,
          <><strong>Haklarınız:</strong> Verilerinize erişme, düzeltme, silme ve itiraz haklarınızı <Mail /> adresine başvurarak kullanabilirsiniz.</>,
          <><strong>Pazarlama iletileri:</strong> Yalnızca isteğe bağlı izin vermeniz hâlinde gönderilir. İzninizi <Mail /> adresine yazarak dilediğiniz zaman geri alabilirsiniz.</>,
          <><strong>Değişiklikler:</strong> Politika güncellenirse bu sayfada yayınlanır ve tarih/sürüm bilgisi değiştirilir.</>,
        ]}
      />
    </LegalPage>
  )
}
