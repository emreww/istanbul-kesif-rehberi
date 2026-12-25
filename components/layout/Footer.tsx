'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const GROUPS = [
  {
    title: 'Keşfet',
    links: [
      { href: '/kesfet', label: 'Tüm mekanlar' },
      { href: '/yakinimda', label: 'Yakınımda' },
      { href: '/rota', label: 'Rota oluştur' },
      { href: '/cark', label: 'Çarkı çevir' },
      { href: '/karsilastir', label: 'Mekan karşılaştır' },
    ],
  },
  {
    title: 'Topluluk',
    links: [
      { href: '/listeler', label: 'Listeler' },
      { href: '/kullanicilar', label: 'Kullanıcılar' },
      { href: '/rozetler', label: 'Rozetler' },
      { href: '/mekan-ekle', label: 'Mekan ekle' },
    ],
  },
  {
    title: 'Kurumsal',
    links: [
      { href: '/hakkimizda', label: 'Hakkımızda' },
      { href: '/iletisim', label: 'İletişim' },
      { href: '/sss', label: 'Sık sorulan sorular' },
    ],
  },
  {
    title: 'Yasal',
    links: [
      { href: '/gizlilik', label: 'Gizlilik' },
      { href: '/kvkk', label: 'KVKK' },
      { href: '/cerez', label: 'Çerezler' },
      { href: '/kullanim-kosullari', label: 'Kullanım koşulları' },
    ],
  },
]

// Tam ekran harita ve sohbet sayfaları kendi yüksekliğini yönetir
const HIDDEN = [/^\/admin/, /^\/rota/, /^\/mesajlar\/.+/]

export default function Footer() {
  const pathname = usePathname() ?? ''
  if (HIDDEN.some((pattern) => pattern.test(pathname))) return null

  return (
    <footer className="relative z-10 border-t border-white/10 bg-ink-950 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-10">
          <div className="col-span-2 md:col-span-3 lg:col-span-2">
            <p className="font-semibold text-2xl text-white">Keşif İstanbul</p>
            <p className="mt-3 text-sm leading-relaxed max-w-xs">
              39 ilçenin mekanlarını keşfet, puanla ve kendi rotanı çiz.
            </p>
          </div>
          {GROUPS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-sm font-semibold text-white mb-2">{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-block py-1.5 text-sm hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="hairline mt-10 pt-6 flex flex-col sm:flex-row justify-between gap-2 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Keşif İstanbul</p>
          <p>
            Harita ve mekan verisi{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-white"
            >
              © OpenStreetMap katkıcıları
            </a>
            {', '}
            <a
              href="https://overturemaps.org"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-white"
            >
              Overture Maps Foundation
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
