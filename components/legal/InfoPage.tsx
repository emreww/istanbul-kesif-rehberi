import type { ReactNode } from 'react'

/** Kurumsal bilgi sayfalarının (Hakkımızda, İletişim, SSS) ortak düzeni. */
export default function InfoPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-ink-950 page-glow px-4 py-12 text-slate-200 sm:px-6">
      <article className="mx-auto max-w-3xl leading-relaxed">
        <h1 className="display text-4xl text-white sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-[60ch] text-lg">{intro}</p>
        <div className="mt-10 space-y-10">{children}</div>
      </article>
    </div>
  )
}

export function InfoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 font-semibold text-2xl text-white">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  )
}

export const infoLink = 'font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white'
