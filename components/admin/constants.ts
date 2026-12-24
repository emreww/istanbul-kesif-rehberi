import type { IconName } from '@/components/ui/Icon'
import type { TabId } from './types'

export const CLOSED_REPORTS_STORAGE_KEY = 'istanbul_admin_closed_reports'

export const TABS: { id: TabId; label: string; icon: IconName; color: string; group: 'content' | 'system' }[] = [
  { id: 'mekanlar',           label: 'Mekan Onayları',  icon: 'pin', color: 'text-amber-400',   group: 'content' },
  { id: 'tum_mekanlar',       label: 'Tüm Mekanlar',    icon: 'store', color: 'text-indigo-400',  group: 'content' },
  { id: 'medya',              label: 'Medya Denetimi',  icon: 'camera', color: 'text-pink-400',    group: 'content' },
  { id: 'yorumlar',           label: 'Yorumlar',        icon: 'message', color: 'text-sky-400',     group: 'content' },
  { id: 'kullanicilar',       label: 'Kullanıcılar',    icon: 'users', color: 'text-emerald-400', group: 'content' },
  { id: 'sahiplik',           label: 'Sahiplik',        icon: 'building', color: 'text-purple-400',  group: 'content' },
  { id: 'raporlar',           label: 'Aktif Raporlar',  icon: 'alert', color: 'text-rose-400',    group: 'content' },
  { id: 'kapatilan_raporlar', label: 'Kapatılanlar',    icon: 'archive', color: 'text-teal-400',    group: 'content' },
  { id: 'audit_log',          label: 'İşlem Geçmişi',   icon: 'list', color: 'text-amber-300',   group: 'system'  },
]

export const motionProps = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
} as const
