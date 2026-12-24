import type { TabId } from './types'

export const CLOSED_REPORTS_STORAGE_KEY = 'istanbul_admin_closed_reports'

export const TABS: { id: TabId; label: string; icon: string; color: string; group: 'content' | 'system' }[] = [
  { id: 'mekanlar',           label: 'Mekan Onayları',  icon: '📍', color: 'text-amber-400',   group: 'content' },
  { id: 'tum_mekanlar',       label: 'Tüm Mekanlar',    icon: '🏪', color: 'text-indigo-400',  group: 'content' },
  { id: 'medya',              label: 'Medya Denetimi',  icon: '📸', color: 'text-pink-400',    group: 'content' },
  { id: 'yorumlar',           label: 'Yorumlar',        icon: '💬', color: 'text-sky-400',     group: 'content' },
  { id: 'kullanicilar',       label: 'Kullanıcılar',    icon: '👥', color: 'text-emerald-400', group: 'content' },
  { id: 'sahiplik',           label: 'Sahiplik',        icon: '🏢', color: 'text-purple-400',  group: 'content' },
  { id: 'raporlar',           label: 'Aktif Raporlar',  icon: '⚠️', color: 'text-rose-400',    group: 'content' },
  { id: 'kapatilan_raporlar', label: 'Kapatılanlar',    icon: '📁', color: 'text-teal-400',    group: 'content' },
  { id: 'audit_log',          label: 'İşlem Geçmişi',   icon: '📋', color: 'text-amber-300',   group: 'system'  },
]

export const motionProps = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
} as const
