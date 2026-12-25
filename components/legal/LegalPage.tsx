import { foldTr } from '@/lib/search'
import Link from 'next/link'
import { Children, isValidElement, type ReactNode } from 'react'

export const LEGAL_EMAIL = 'iletisim@kesifistanbul.com.tr'

const LEGAL_LINKS = [
  { href: '/kvkk', label: 'KVKK Aydınlatma Metni' },
  { href: '/kullanim-kosullari', label: 'Kullanım Koşulları' },
  { href: '/gizlilik', label: 'Gizlilik Politikası' },
  { href: '/cerez', label: 'Çerez Politikası' },
]

/** Yasal metin sayfalarının ortak düzeni. Metin değişirse sürümü burada ve kayıt formunda artır. */
export function LegalPage({
  title,
  path,
  updated = '24.11.2026',
  version = 'v1',
  children,
}: {
  title: string
  path: string
  updated?: string
  version?: string
  children: ReactNode
}) {
  // Başlıklar sayfa metninden okunur; içindekiler ayrıca elle güncellenmez
  const headings = Children.toArray(children).flatMap((child) =>
    isValidElement<{ children: ReactNode }>(child) && child.type === H ? [child.props.children] : []
  )

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[var(--color-ink-950)] text-gray-300 px-4 sm:px-6 py-12">
      <article className="max-w-3xl mx-auto text-sm sm:text-base leading-relaxed">
        <h1 className="font-serif text-3xl sm:text-4xl text-white">{title}</h1>
        <p className="mt-2 mb-8 text-xs text-gray-400">
          Son güncelleme: {updated} · Sürüm: {version}
        </p>
        <nav aria-label="İçindekiler" className="card-static mb-10 p-5">
          <h2 className="font-semibold text-white">İçindekiler</h2>
          <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
            {headings.map((heading) => (
              <li key={String(heading)}>
                <a href={`#${headingId(heading)}`} className="inline-block py-1.5 text-sm text-slate-200 underline-offset-4 hover:text-white hover:underline">
                  {heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-4">{children}</div>
        <nav
          aria-label="Yasal metinler"
          className="mt-12 pt-6 border-t border-white/10 flex flex-wrap gap-x-5 gap-y-3 text-sm"
        >
          {LEGAL_LINKS.filter((l) => l.href !== path).map((l) => (
            <Link key={l.href} href={l.href} className="text-secondary-300 hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
      </article>
    </div>
  )
}

const headingId = (text: ReactNode) => foldTr(String(text)).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function H({ children }: { children: ReactNode }) {
  return <h2 id={headingId(children)} className="scroll-mt-20 font-semibold text-xl text-white pt-4">{children}</h2>
}

export function List({ items, ordered = false }: { items: ReactNode[]; ordered?: boolean }) {
  const Tag = ordered ? 'ol' : 'ul'
  return (
    <Tag className={`${ordered ? 'list-decimal' : 'list-disc'} pl-5 space-y-2 marker:text-gray-400`}>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </Tag>
  )
}

export function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-left text-sm">
        <thead className="bg-white/5 text-white">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="p-3 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-t border-white/10 align-top">
              {row.map((cell, i) => (
                <td key={i} className="p-3">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Mail() {
  return (
    <a href={`mailto:${LEGAL_EMAIL}`} className="text-secondary-300 hover:underline">
      {LEGAL_EMAIL}
    </a>
  )
}
