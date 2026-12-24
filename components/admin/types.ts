import type { AdminRole } from '@/lib/admin/roles'

export type TabId =
  | 'mekanlar' | 'tum_mekanlar' | 'medya' | 'yorumlar'
  | 'kullanicilar' | 'sahiplik' | 'raporlar' | 'kapatilan_raporlar'
  | 'audit_log'

export interface CurrentAdmin {
  id: string
  username: string | null
  role: AdminRole
}

export type ReportType = 'place' | 'review' | 'user'
export type ReportFilter = 'all' | ReportType

export interface Category { id: number; name: string }
export interface Place {
  id: string; name: string; district?: string; description?: string
  address?: string; category_id?: number; price_range?: number | null
  user_id?: string; created_by?: string; owner_id?: string | null
  status?: string; created_at: string
}
export interface Profile {
  id: string; username?: string; created_at: string
  total_reviews?: number; is_admin?: boolean; is_banned?: boolean; ban_reason?: string | null
}
export interface Review {
  id: string; rating: number; comment?: string; created_at: string
  user_id?: string; place_id?: string
}
export interface Report {
  id: string; report_type: ReportType; reason?: string; status?: string
  created_at?: string; closed_at?: string; reopened_at?: string
  user_id?: string; place_id?: string; review_id?: string; reported_user_id?: string
}
export interface OwnershipRequest {
  id: string; status: string; message?: string; created_at: string
  place_id?: string; user_id?: string
  place_name?: string | null
  username?: string | null
}
export interface Photo {
  id: string; url: string; caption?: string; created_at: string
  user_id?: string; place_id?: string
  profiles?: { username: string }[] | null
  places?: { name: string }[] | null
}
export interface Stats {
  totalPlaces: number; totalUsers: number; totalReviews: number
  totalActiveReports: number; totalClosedReports: number
  totalPhotos: number; pendingCount: number
}

export interface DailyActivityPoint {
  date: string
  shortLabel: string
  fullLabel: string
  total: number
  places: number
  reviews: number
  users: number
  reports: number
}

export type SeriesKey = 'total' | 'places' | 'reviews' | 'users' | 'reports'
