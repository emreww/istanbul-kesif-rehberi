'use client'

import { Icon, type IconName } from '@/components/ui/Icon'
import { motion, AnimatePresence } from 'framer-motion'
import type { Place } from './types'

export function SectionHeader({
  title, subtitle, badge, action,
}: { title: string; subtitle?: string; badge?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
      <div className="space-y-1">
        <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          {title}
          {badge && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-300 font-semibold">
              {badge}
            </span>
          )}
        </h3>
        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function EmptyState({ icon, title, description }: { icon: IconName; title: string; description: string }) {
  return (
    <div className="text-center py-16 rounded-3xl border border-dashed border-white/10 bg-white/[0.02]">
      <div className="text-5xl mb-3 opacity-80"><Icon name={icon} /></div>
      <h4 className="text-base font-bold text-gray-200">{title}</h4>
      <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">{description}</p>
    </div>
  )
}

export function StatCard({ icon, label, value, accent }: { icon: IconName; label: string; value: number; accent: string }) {
  return (
    <div className="glass-card rounded-2xl p-5 border border-white/10 relative overflow-hidden group hover:border-white/20 transition">
      <div className={`absolute -top-8 -right-8 w-24 h-24 rounded-full ${accent} opacity-10 blur-2xl group-hover:opacity-20 transition`} />
      <div className="flex items-start justify-between relative">
        <div className={`w-11 h-11 rounded-xl ${accent} flex items-center justify-center text-xl`}><Icon name={icon} /></div>
        <div className="text-3xl font-extrabold text-white tabular-nums">{value}</div>
      </div>
      <div className="text-[11px] font-semibold text-gray-400 mt-3 uppercase tracking-wider">{label}</div>
    </div>
  )
}

export function Badge({
  variant = 'neutral', children,
}: { variant?: 'neutral' | 'success' | 'warning' | 'danger' | 'info'; children: React.ReactNode }) {
  const styles: Record<string, string> = {
    neutral: 'bg-white/5 text-gray-300 border-white/10',
    success: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    warning: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    danger: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    info: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  }
  return (
    <span className={`inline-flex items-center text-[11px] px-2.5 py-1 rounded-full font-bold border ${styles[variant]}`}>
      {children}
    </span>
  )
}

export function BulkBar({ count, children }: { count: number; children: React.ReactNode }) {
  if (count === 0) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
      className="sticky top-2 z-20 p-3 rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-amber-400/30 shadow-lg shadow-amber-400/5 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2 text-xs text-amber-200 font-semibold">
        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
        {count} öğe seçildi
      </div>
      <div className="flex items-center gap-2 flex-wrap">{children}</div>
    </motion.div>
  )
}

export function FilterPills<T extends string>({
  options, value, onChange, accent = 'rose',
}: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; accent?: 'rose' | 'teal' }) {
  const activeClass = accent === 'rose'
    ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25'
    : 'bg-teal-500 text-white shadow-lg shadow-teal-500/25'
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.id} type="button" onClick={() => onChange(o.id)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
            value === o.id ? activeClass : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10 hover:text-white'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function PlaceAccordion({
  place, expanded, onToggle, categoryName, priceLabel, actions, checkbox, statusBadge,
}: {
  place: Place; expanded: boolean; onToggle: () => void
  categoryName: string; priceLabel: string
  actions: React.ReactNode; checkbox?: React.ReactNode; statusBadge?: React.ReactNode
}) {
  return (
    <div className="border border-white/10 rounded-2xl bg-white/[0.03] overflow-hidden transition hover:border-white/20">
      <div className="flex items-center p-4 md:p-5 hover:bg-white/5 transition text-left gap-3">
        {checkbox}
        <button type="button" onClick={onToggle} className="w-full flex items-center justify-between cursor-pointer gap-2">
          <div className="space-y-1 text-left min-w-0">
            <div className="font-bold text-lg text-white flex items-center gap-2 truncate">
              <span>{place.status === 'pending' ? 'pin' : 'store'}</span>
              <span className="truncate">{place.name}</span>
            </div>
            <div className="text-xs text-gray-400 flex flex-wrap items-center gap-2">
              <span><Icon name="building" /> {place.district || 'Belirtilmemiş'}</span>
              <span className="text-gray-600">•</span>
              <span><Icon name="calendar" /> {new Date(place.created_at).toLocaleDateString('tr-TR')}</span>
              {statusBadge && <><span className="text-gray-600">•</span>{statusBadge}</>}
            </div>
          </div>
          <span className={`transform transition-transform text-gray-400 shrink-0 ${expanded ? 'rotate-180' : ''}`}>▼</span>
        </button>
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/10 bg-black/20"
          >
            <div className="p-4 md:p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-white/5 p-3.5 rounded-xl border border-white/5">
                  <div className="text-[11px] text-gray-400 uppercase tracking-wide">Kategori</div>
                  <div className="text-sm font-semibold text-gray-200 mt-0.5">{categoryName}</div>
                </div>
                <div className="bg-white/5 p-3.5 rounded-xl border border-white/5">
                  <div className="text-[11px] text-gray-400 uppercase tracking-wide">Fiyat Aralığı</div>
                  <div className="text-sm font-semibold text-gray-200 mt-0.5">{priceLabel}</div>
                </div>
                <div className="bg-white/5 p-3.5 rounded-xl border border-white/5">
                  <div className="text-[11px] text-gray-400 uppercase tracking-wide">Ekleyen User</div>
                  <div className="text-xs font-mono text-gray-300 mt-0.5 truncate">
                    {place.created_by || place.user_id || 'Anonim'}
                  </div>
                </div>
              </div>
              {place.description && (
                <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <div className="text-[11px] text-gray-400 uppercase tracking-wide mb-1">Açıklama</div>
                  <p className="text-sm text-gray-200 leading-relaxed">{place.description}</p>
                </div>
              )}
              {place.address && (
                <div className="text-sm text-gray-300"><Icon name="pin" /> <strong>Adres:</strong> {place.address}</div>
              )}
              <div className="flex flex-wrap gap-2 pt-2">{actions}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
