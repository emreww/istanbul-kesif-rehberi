'use client'
import { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Building2, MapPin, Search, Tag, type LucideIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { ILCELER } from '@/lib/districts'
import { foldTr, sanitizeSearch, searchPatterns } from '@/lib/search'

interface Suggestion {
  key: string
  label: string
  detail: string
  href: string
  Icon: LucideIcon
}

type CategoryRow = { id: number; name: string; slug: string }

const POPULAR_DISTRICTS = ['Kadıköy', 'Beyoğlu', 'Fatih', 'Beşiktaş', 'Üsküdar']

const districtHref = (name: string) => `/kesfet?ilce=${encodeURIComponent(name)}`

export default function SearchBar() {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const rootRef = useRef<HTMLDivElement>(null)
  const categoriesRef = useRef<PromiseLike<CategoryRow[]> | null>(null)
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    const term = sanitizeSearch(query)
    setActive(-1)
    if (term.length < 2) {
      setSuggestions([])
      return
    }

    let cancelled = false
    const timer = setTimeout(async () => {
      let placeQuery = supabase.from('places').select('id, name, district').eq('status', 'approved')
      for (const pattern of searchPatterns(term)) placeQuery = placeQuery.ilike('arama', pattern)

      categoriesRef.current ??= supabase.from('categories').select('id, name, slug').then(({ data }) => data ?? [])
      const [places, allCategories] = await Promise.all([placeQuery.limit(5), categoriesRef.current])
      const folded = foldTr(term)
      const categories = allCategories.filter((c) => foldTr(c.name).includes(folded)).slice(0, 3)
      // Geç gelen eski yanıt yeni sonuçların üzerine yazmasın
      if (cancelled) return

      setSuggestions([
        ...ILCELER.filter((name) => foldTr(name).startsWith(folded))
          .slice(0, 2)
          .map((name) => ({ key: `d-${name}`, label: name, detail: 'İlçe', href: districtHref(name), Icon: Building2 })),
        ...categories.map((c) => ({
          key: `c-${c.id}`,
          label: c.name,
          detail: 'Kategori',
          href: `/kesfet?kategori=${c.slug}`,
          Icon: Tag,
        })),
        ...(places.data ?? []).map((p) => ({
          key: `p-${p.id}`,
          label: p.name,
          detail: p.district || 'İstanbul',
          href: `/mekan/${p.id}`,
          Icon: MapPin,
        })),
      ])
    }, 300)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, supabase])

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])

  const visible = open && suggestions.length > 0

  const go = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (visible && suggestions[active]) return go(suggestions[active].href)
    if (query.trim()) go(`/kesfet?q=${encodeURIComponent(query.trim())}`)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false)
    if (!visible || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return
    e.preventDefault()
    const step = e.key === 'ArrowDown' ? 1 : -1
    setActive((i) => (i < 0 && step < 0 ? suggestions.length - 1 : (i + step + suggestions.length) % suggestions.length))
  }

  return (
    <div ref={rootRef} className="relative max-w-xl">
      <form onSubmit={handleSubmit} role="search" className="relative">
        <Search
          className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300"
          strokeWidth={2}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Mekan, kategori veya ilçe ara"
          aria-label="Mekan, kategori veya ilçe ara"
          role="combobox"
          aria-expanded={visible}
          aria-controls="arama-onerileri"
          aria-autocomplete="list"
          aria-activedescendant={visible && active >= 0 ? `oneri-${active}` : undefined}
          autoComplete="off"
          className="w-full pl-13 pr-24 py-4 rounded-full bg-ink-950/85 border border-white/30 text-white placeholder-slate-300 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-500/40 transition-colors"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[42px] bg-primary-500 text-slate-950 font-semibold px-6 rounded-full hover:bg-primary-400 transition-colors"
        >
          Ara
        </button>
      </form>

      {visible && (
        <ul
          id="arama-onerileri"
          role="listbox"
          aria-label="Arama önerileri"
          className="absolute left-0 right-0 top-[62px] bg-ink-900 border border-white/20 rounded-2xl shadow-2xl overflow-hidden z-50"
        >
          {suggestions.map(({ key, label, detail, href, Icon }, index) => (
            <li
              key={key}
              id={`oneri-${index}`}
              role="option"
              aria-selected={index === active}
              onClick={() => go(href)}
              onPointerEnter={() => setActive(index)}
              className={`cursor-pointer px-5 py-3 flex items-center gap-3 ${index === active ? 'bg-white/10' : ''}`}
            >
              <Icon className="w-4 h-4 shrink-0 text-secondary-300" strokeWidth={1.8} />
              <span className="flex-1 min-w-0 truncate text-slate-100">{label}</span>
              <span className="text-sm text-slate-300">{detail}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-x-4 mt-2 pl-1 text-sm text-white/90">
        {POPULAR_DISTRICTS.map((name) => (
          <Link
            key={name}
            href={districtHref(name)}
            className="py-1.5 underline decoration-white/40 underline-offset-4 hover:text-gold-300 hover:decoration-gold-300 transition-colors"
          >
            {name}
          </Link>
        ))}
      </div>
    </div>
  )
}
