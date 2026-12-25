import type { Metadata } from 'next'
import Link from 'next/link'
import { Compass, Home } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Sayfa bulunamadı | Keşif İstanbul',
}

/* Buharı tüten ince belli çay bardağı */
function HotTeaIcon() {
  return (
    <svg viewBox="0 0 100 124" width="76" aria-hidden="true" className="mx-auto select-none">
      <g fill="none" stroke="var(--color-gray-300)" strokeWidth="2" strokeLinecap="round">
        <path d="M40 46 Q33 34 41 22 T40 3" />
        <path d="M50 43 Q58 31 49 19 T51 1" />
        <path d="M60 46 Q53 35 61 23 T59 5" />
      </g>
      <ellipse cx="50" cy="112" rx="34" ry="6" fill="var(--color-gray-200)" />
      <ellipse cx="50" cy="111" rx="26" ry="3.8" fill="none" stroke="var(--color-secondary-400)" strokeWidth="1.2" />
      <path d="M35 62 C39 74 39 82 33 107 Q50 111 67 107 C61 82 61 74 65 62 Z" fill="var(--color-primary-700)" />
      <ellipse cx="50" cy="62" rx="15" ry="2.5" fill="var(--color-primary-500)" />
      <path
        d="M33 51 C39 72 39 81 32 108 Q50 113 68 108 C61 81 61 72 67 51 Z"
        fill="rgba(248, 250, 252, 0.12)"
        stroke="var(--color-gray-200)"
        strokeOpacity="0.6"
        strokeWidth="1.6"
      />
      <rect x="69" y="104" width="7" height="6" rx="1" fill="var(--color-gray-50)" transform="rotate(-12 72 107)" />
    </svg>
  )
}

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-16">
      <div className="glass-panel relative z-10 w-full max-w-lg p-8 text-center sm:p-10">
        <HotTeaIcon />

        <h1 className="display text-3xl text-white sm:text-5xl">
          Bu rotada bir durak bulamadık
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-gray-300 sm:text-base">
          Aradığın sayfa taşınmış ya da hiç var olmamış olabilir.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-primary">
            <Home className="h-4 w-4" strokeWidth={2.2} />
            <span>Ana sayfaya dön</span>
          </Link>
          <Link href="/kesfet" className="btn-secondary">
            <Compass className="h-4 w-4" strokeWidth={2} />
            <span>Mekanları keşfet</span>
          </Link>
        </div>
      </div>
    </section>
  )
}