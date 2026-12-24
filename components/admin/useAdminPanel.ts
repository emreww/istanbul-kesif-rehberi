'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useNotificationStore } from '@/store/notifications'
import { revalidateAppCache } from '@/app/actions/admin'
import { useConfirm } from '@/components/admin/ConfirmDialog'
import { logAdminAction, type AuditEntry } from '@/lib/admin/audit'
import { hasRole, TAB_MIN_ROLE } from '@/lib/admin/roles'
import { CLOSED_REPORTS_STORAGE_KEY, TABS } from './constants'
import type {
  Category, CurrentAdmin, DailyActivityPoint, OwnershipRequest, Photo, Place, Profile, Report, ReportFilter, Review, Stats, TabId,
} from './types'

/** Yönetim panelinin verisi ve işlemleri. Sekmeler (tabs/) yalnızca görünümü çizer. */
export function useAdminPanel(currentAdmin: CurrentAdmin) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const { addNotification } = useNotificationStore()
  const { confirm, prompt } = useConfirm()

  const [activeTab, setActiveTab] = useState<TabId>('mekanlar')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [bulkLoading, setBulkLoading] = useState(false)
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null)
  const [expandedPlaceId, setExpandedPlaceId] = useState<string | null>(null)

  const [pendingPlaces, setPendingPlaces] = useState<Place[]>([])
  const [allPlaces, setAllPlaces] = useState<Place[]>([])
  const [allReviews, setAllReviews] = useState<Review[]>([])
  const [allProfiles, setAllProfiles] = useState<Profile[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [closedReports, setClosedReports] = useState<Report[]>([])
  const [ownershipRequests, setOwnershipRequests] = useState<OwnershipRequest[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [allPhotos, setAllPhotos] = useState<Photo[]>([])
  const [dailySeries, setDailySeries] = useState<DailyActivityPoint[]>([])

  const [reportTypeFilter, setReportTypeFilter] = useState<ReportFilter>('all')
  const [closedReportTypeFilter, setClosedReportTypeFilter] = useState<ReportFilter>('all')

  const [selectedPendingIds, setSelectedPendingIds] = useState<string[]>([])
  const [selectedReviewIds, setSelectedReviewIds] = useState<string[]>([])
  const [selectedReportIds, setSelectedReportIds] = useState<string[]>([])
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>([])

  const [searchUsers, setSearchUsers] = useState('')
  const [searchReports, setSearchReports] = useState('')
  const [searchClosedReports, setSearchClosedReports] = useState('')
  const [searchPlaces, setSearchPlaces] = useState('')
  const [searchOwnership, setSearchOwnership] = useState('')

  const [stats, setStats] = useState<Stats>({
    totalPlaces: 0, totalUsers: 0, totalReviews: 0,
    totalActiveReports: 0, totalClosedReports: 0,
    totalPhotos: 0, pendingCount: 0,
  })

  // Audit log state
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([])
  const [auditLoading, setAuditLoading] = useState(false)
  const [auditLoaded, setAuditLoaded] = useState(false)

  /* ── Persistence ── */
  const loadSavedClosedReports = useCallback((): Report[] => {
    if (typeof window === 'undefined') return []
    try {
      const saved = localStorage.getItem(CLOSED_REPORTS_STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  }, [])

  const saveClosedReports = useCallback((list: Report[]) => {
    if (typeof window === 'undefined') return
    try { localStorage.setItem(CLOSED_REPORTS_STORAGE_KEY, JSON.stringify(list)) }
    catch (e) { console.error('Failed to save closed reports:', e) }
  }, [])

  /* ── Fetch ── */
  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const [cat, allPlace, pend, totalPlace, profile, totalUser, review, totalReview, allReport, rawRequestsRes, photosRes] =
        await Promise.all([
          supabase.from('categories').select('*'),
          supabase.from('places').select('*').order('created_at', { ascending: false }).limit(200),
          supabase.from('places').select('*').eq('status', 'pending').order('created_at', { ascending: false }),
          supabase.from('places').select('id', { count: 'exact', head: true }),
          supabase.from('profiles').select('id, username, created_at, total_reviews, is_admin, is_banned, ban_reason').order('created_at', { ascending: false }).limit(100),
          supabase.from('profiles').select('id', { count: 'exact', head: true }),
          supabase.from('reviews').select('id, rating, comment, created_at, user_id, place_id').order('created_at', { ascending: false }).limit(100),
          supabase.from('reviews').select('id', { count: 'exact', head: true }),
          supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(200),
          supabase.from('ownership_requests').select('id, status, message, created_at, place_id, user_id').order('created_at', { ascending: false }),
          supabase.from('photos').select(`id, url, caption, created_at, user_id, place_id, profiles ( username ), places ( name )`, { count: 'exact' }).order('created_at', { ascending: false }).limit(100),
        ])

      const cats = (cat.data || []) as Category[]
      const allPlacesData = (allPlace.data || []) as Place[]
      const pending = (pend.data || []) as Place[]
      const profiles = (profile.data || []) as Profile[]
      const reviews = (review.data || []) as Review[]
      const allReports = (allReport.data || []) as Report[]
      const rawRequests = (rawRequestsRes.data || []) as Array<{
        id: string; status: string; message?: string; created_at: string
        place_id?: string; user_id?: string
      }>

      const placeNameById = new Map<string, string>()
      allPlacesData.forEach((p) => placeNameById.set(p.id, p.name))

      const usernameById = new Map<string, string>()
      profiles.forEach((u) => {
        if (u.username) usernameById.set(u.id, u.username)
      })

      const missingPlaceIds = Array.from(
        new Set(rawRequests.map((r) => r.place_id).filter((id): id is string => Boolean(id) && !placeNameById.has(id!)))
      )
      if (missingPlaceIds.length > 0) {
        const { data: extraPlaces } = await supabase.from('places').select('id, name').in('id', missingPlaceIds)
        ;(extraPlaces || []).forEach((p: { id: string; name: string }) => placeNameById.set(p.id, p.name))
      }

      const missingUserIds = Array.from(
        new Set(rawRequests.map((r) => r.user_id).filter((id): id is string => Boolean(id) && !usernameById.has(id!)))
      )
      if (missingUserIds.length > 0) {
        const { data: extraProfiles } = await supabase.from('profiles').select('id, username').in('id', missingUserIds)
        ;(extraProfiles || []).forEach((u: { id: string; username?: string }) => {
          if (u.username) usernameById.set(u.id, u.username)
        })
      }

      const enrichedRequests: OwnershipRequest[] = rawRequests.map((r) => ({
        ...r,
        place_name: r.place_id ? placeNameById.get(r.place_id) ?? null : null,
        username: r.user_id ? usernameById.get(r.user_id) ?? null : null,
      }))

      setCategories(cats)
      setAllPlaces(allPlacesData)
      setPendingPlaces(pending)
      setAllProfiles(profiles)
      setAllReviews(reviews)
      setOwnershipRequests(enrichedRequests)
      setAllPhotos((photosRes.data ?? []) as Photo[])

      const storedClosed = loadSavedClosedReports()
      const storedClosedIds = new Set(storedClosed.map((r) => r.id))
      const activeList: Report[] = []
      const closedList: Report[] = [...storedClosed]

      allReports.forEach((r) => {
        if (r.status === 'closed' || r.status === 'resolved' || storedClosedIds.has(r.id)) {
          if (!closedList.find((c) => c.id === r.id)) closedList.unshift(r)
        } else activeList.push(r)
      })

      setReports(activeList)
      setClosedReports(closedList)

      const tz = 'Europe/Istanbul'
      const toDayKey = (iso: string) =>
        new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date(iso))

      const buckets = new Map<string, DailyActivityPoint>()
      const now = new Date()

      for (let i = 6; i >= 0; i--) {
        const d = new Date(now)
        d.setDate(now.getDate() - i)
        const key = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(d)
        buckets.set(key, {
          date: key,
          shortLabel: d.toLocaleDateString('tr-TR', { timeZone: tz, day: 'numeric', month: 'short' }),
          fullLabel: d.toLocaleDateString('tr-TR', {
            timeZone: tz,
            day: 'numeric',
            month: 'long',
            weekday: 'long',
          }),
          total: 0,
          places: 0,
          reviews: 0,
          users: 0,
          reports: 0,
        })
      }

      const addToBucket = (iso: string | undefined, key: 'places' | 'reviews' | 'users' | 'reports') => {
        if (!iso) return
        const bucket = buckets.get(toDayKey(iso))
        if (!bucket) return
        bucket[key] += 1
        bucket.total += 1
      }

      allPlacesData.forEach((p) => addToBucket(p.created_at, 'places'))
      reviews.forEach((r) => addToBucket(r.created_at, 'reviews'))
      profiles.forEach((u) => addToBucket(u.created_at, 'users'))
      allReports.forEach((rep) => addToBucket(rep.created_at, 'reports'))

      setDailySeries(Array.from(buckets.values()))

      setStats({
        totalPlaces: totalPlace.count || 0,
        totalUsers: totalUser.count || 0,
        totalReviews: totalReview.count || 0,
        totalActiveReports: activeList.length,
        totalClosedReports: closedList.length,
        totalPhotos: photosRes.count || 0,
        pendingCount: pending.length,
      })
    } catch (err) {
      console.error('Admin data fetch error:', err)
    } finally {
      if (!silent) setLoading(false)
    }
  }, [supabase, loadSavedClosedReports])

  useEffect(() => { void fetchData(false) }, [fetchData])

  /* ── Realtime ── */
  useEffect(() => {
    const channel = supabase
      .channel('admin-live-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'places' }, () => void fetchData(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, () => void fetchData(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => void fetchData(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ownership_requests' }, () => void fetchData(true))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reports' }, (payload) => {
        const newReport = payload.new as Report
        setReports((prev) => [newReport, ...prev])
        setStats((prev) => ({ ...prev, totalActiveReports: prev.totalActiveReports + 1 }))
        addNotification('Yeni bir şikayet raporu geldi ⚠️', 'warning')
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'reports' }, (payload) => {
        const updated = payload.new as Report
        if (updated.status === 'closed' || updated.status === 'resolved') {
          setReports((prev) => prev.filter((r) => r.id !== updated.id))
          setClosedReports((prev) => [updated, ...prev.filter((r) => r.id !== updated.id)])
        } else {
          setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
        }
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'reports' }, (payload) => {
        const deletedId = (payload.old as { id?: string })?.id
        if (!deletedId) return
        setReports((prev) => prev.filter((r) => r.id !== deletedId))
        setClosedReports((prev) => prev.filter((r) => r.id !== deletedId))
      })
      .subscribe()

    return () => { void supabase.removeChannel(channel) }
  }, [supabase, fetchData, addNotification])

  /* ── Audit lazy load ── */
  const fetchAuditLog = useCallback(async () => {
    setAuditLoading(true)
    try {
      const { data, error } = await supabase
        .from('admin_actions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200)
      if (error) throw error
      setAuditLog((data ?? []) as AuditEntry[])
      setAuditLoaded(true)
    } catch (err) {
      addNotification('Audit log yüklenemedi: ' + (err as Error).message, 'warning')
    } finally {
      setAuditLoading(false)
    }
  }, [supabase, addNotification])

  useEffect(() => {
    if (activeTab === 'audit_log' && !auditLoaded && hasRole(currentAdmin.role, 'admin')) {
      void fetchAuditLog()
    }
  }, [activeTab, auditLoaded, currentAdmin.role, fetchAuditLog])

  useEffect(() => {
    const visible = TABS.filter((t) => hasRole(currentAdmin.role, TAB_MIN_ROLE[t.id]))
    if (!visible.find((t) => t.id === activeTab)) {
      setActiveTab(visible[0]?.id ?? 'mekanlar')
    }
  }, [currentAdmin.role, activeTab])

  /* ── Helpers ── */
  const refresh = async () => { await revalidateAppCache(); router.refresh() }

  const toggleInArray = (setter: React.Dispatch<React.SetStateAction<string[]>>, id: string, checked: boolean) => {
    setter((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)))
  }
  const toggleAll = (setter: React.Dispatch<React.SetStateAction<string[]>>, ids: string[], checked: boolean) => {
    setter(checked ? ids : [])
  }
  const log = (params: Omit<Parameters<typeof logAdminAction>[0], 'supabase' | 'adminId' | 'adminUsername'>) =>
    logAdminAction({
      supabase,
      adminId: currentAdmin.id,
      adminUsername: currentAdmin.username,
      ...params,
    })

  /* ── Place actions ── */
  const approvePlace = async (id: string) => {
    const place = pendingPlaces.find((p) => p.id === id)
    const { error } = await supabase.from('places').update({ status: 'approved', is_verified: true }).eq('id', id)
    if (error) return addNotification('Onaylama hatası: ' + error.message, 'warning')
    setPendingPlaces((prev) => prev.filter((p) => p.id !== id))
    setAllPlaces((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'approved' } : p)))
    setStats((prev) => ({ ...prev, pendingCount: Math.max(0, prev.pendingCount - 1) }))
    await log({ action: 'approve_place', targetType: 'place', targetId: id, targetName: place?.name })
    addNotification('Mekan onaylandı ✅', 'success')
    await refresh()
  }

  const rejectPlace = async (id: string) => {
    const place = pendingPlaces.find((p) => p.id === id)
    const { error } = await supabase.from('places').update({ status: 'rejected' }).eq('id', id)
    if (error) return addNotification('Reddetme hatası: ' + error.message, 'warning')
    setPendingPlaces((prev) => prev.filter((p) => p.id !== id))
    setAllPlaces((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'rejected' } : p)))
    setStats((prev) => ({ ...prev, pendingCount: Math.max(0, prev.pendingCount - 1) }))
    await log({ action: 'reject_place', targetType: 'place', targetId: id, targetName: place?.name })
    addNotification('Mekan reddedildi ❌', 'warning')
    await refresh()
  }

  const deletePlace = async (id: string) => {
    const place = allPlaces.find((p) => p.id === id)
    const ok = await confirm({
      title: 'Mekanı kalıcı olarak sil?',
      description: `"${place?.name ?? 'Bu mekan'}" ve tüm ilişkili veriler geri alınamaz şekilde silinecek.`,
      confirmLabel: 'Kalıcı Sil',
      variant: 'danger',
    })
    if (!ok) return
    const { error } = await supabase.from('places').delete().eq('id', id)
    if (error) return addNotification('Silme hatası: ' + error.message, 'warning')
    setAllPlaces((prev) => prev.filter((p) => p.id !== id))
    setPendingPlaces((prev) => prev.filter((p) => p.id !== id))
    setStats((prev) => ({ ...prev, totalPlaces: Math.max(0, prev.totalPlaces - 1) }))
    await log({ action: 'delete_place', targetType: 'place', targetId: id, targetName: place?.name })
    addNotification('Mekan kalıcı olarak silindi 🗑️', 'info')
    await refresh()
  }

  const bulkApprovePending = async () => {
    if (!selectedPendingIds.length) return
    setBulkLoading(true)
    try {
      const { error } = await supabase.from('places').update({ status: 'approved', is_verified: true }).in('id', selectedPendingIds)
      if (error) throw error
      setPendingPlaces((prev) => prev.filter((p) => !selectedPendingIds.includes(p.id)))
      setAllPlaces((prev) => prev.map((p) => (selectedPendingIds.includes(p.id) ? { ...p, status: 'approved' } : p)))
      setStats((prev) => ({ ...prev, pendingCount: Math.max(0, prev.pendingCount - selectedPendingIds.length) }))
      await log({
        action: 'bulk_approve_places', targetType: 'place',
        details: { count: selectedPendingIds.length, ids: selectedPendingIds },
      })
      addNotification(`${selectedPendingIds.length} mekan toplu onaylandı! ✅`, 'success')
      setSelectedPendingIds([])
      await refresh()
    } catch (err) { addNotification('Toplu işlem hatası: ' + (err as Error).message, 'warning') }
    finally { setBulkLoading(false) }
  }

  const bulkRejectPending = async () => {
    if (!selectedPendingIds.length) return
    const ok = await confirm({
      title: `${selectedPendingIds.length} mekanı reddet?`,
      description: 'Seçili mekanlar kullanıcıya gösterilmeyecek.',
      confirmLabel: 'Reddet',
      variant: 'danger',
    })
    if (!ok) return
    setBulkLoading(true)
    try {
      const { error } = await supabase.from('places').update({ status: 'rejected' }).in('id', selectedPendingIds)
      if (error) throw error
      setPendingPlaces((prev) => prev.filter((p) => !selectedPendingIds.includes(p.id)))
      setAllPlaces((prev) => prev.map((p) => (selectedPendingIds.includes(p.id) ? { ...p, status: 'rejected' } : p)))
      setStats((prev) => ({ ...prev, pendingCount: Math.max(0, prev.pendingCount - selectedPendingIds.length) }))
      await log({
        action: 'bulk_reject_places', targetType: 'place',
        details: { count: selectedPendingIds.length, ids: selectedPendingIds },
      })
      addNotification(`${selectedPendingIds.length} mekan reddedildi ❌`, 'warning')
      setSelectedPendingIds([])
      await refresh()
    } catch (err) { addNotification('Toplu işlem hatası: ' + (err as Error).message, 'warning') }
    finally { setBulkLoading(false) }
  }

  /* ── Reviews ── */
  const deleteReview = async (id: string) => {
    const review = allReviews.find((r) => r.id === id)
    const { error } = await supabase.from('reviews').delete().eq('id', id)
    if (error) return addNotification('Yorum silinemedi: ' + error.message, 'warning')
    setAllReviews((prev) => prev.filter((r) => r.id !== id))
    setStats((prev) => ({ ...prev, totalReviews: Math.max(0, prev.totalReviews - 1) }))
    await log({
      action: 'delete_review', targetType: 'review', targetId: id,
      targetName: review?.comment?.slice(0, 60) ?? null,
    })
    addNotification('Yorum silindi 🗑️', 'info')
    await refresh()
  }

  const bulkDeleteReviews = async () => {
    if (!selectedReviewIds.length) return
    const ok = await confirm({
      title: `${selectedReviewIds.length} yorumu sil?`,
      description: 'Seçili yorumlar kalıcı olarak silinecek.',
      confirmLabel: 'Kalıcı Sil',
      variant: 'danger',
    })
    if (!ok) return
    setBulkLoading(true)
    try {
      const { error } = await supabase.from('reviews').delete().in('id', selectedReviewIds)
      if (error) throw error
      setAllReviews((prev) => prev.filter((r) => !selectedReviewIds.includes(r.id)))
      setStats((prev) => ({ ...prev, totalReviews: Math.max(0, prev.totalReviews - selectedReviewIds.length) }))
      await log({
        action: 'bulk_delete_reviews', targetType: 'review',
        details: { count: selectedReviewIds.length, ids: selectedReviewIds },
      })
      addNotification(`${selectedReviewIds.length} yorum silindi 🗑️`, 'info')
      setSelectedReviewIds([])
      await refresh()
    } catch (err) { addNotification('Toplu silme hatası: ' + (err as Error).message, 'warning') }
    finally { setBulkLoading(false) }
  }

  /* ── Photos ── */
  const deletePhoto = async (id: string) => {
    const photo = allPhotos.find((p) => p.id === id)
    const ok = await confirm({
      title: 'Bu görseli sil?',
      description: 'Görsel kalıcı olarak silinecek.',
      confirmLabel: 'Sil',
      variant: 'danger',
    })
    if (!ok) return
    const { error } = await supabase.from('photos').delete().eq('id', id)
    if (error) return addNotification('Görsel silinemedi: ' + error.message, 'warning')
    setAllPhotos((prev) => prev.filter((p) => p.id !== id))
    setStats((prev) => ({ ...prev, totalPhotos: Math.max(0, prev.totalPhotos - 1) }))
    await log({
      action: 'delete_photo', targetType: 'photo', targetId: id,
      targetName: photo?.places?.[0]?.name ?? null,
    })
    addNotification('Görsel silindi 🗑️', 'info')
    await refresh()
  }

  const bulkDeletePhotos = async () => {
    if (!selectedPhotoIds.length) return
    const ok = await confirm({
      title: `${selectedPhotoIds.length} görseli sil?`,
      description: 'Seçili görseller kalıcı olarak silinecek.',
      confirmLabel: 'Kalıcı Sil',
      variant: 'danger',
    })
    if (!ok) return
    setBulkLoading(true)
    try {
      const { error } = await supabase.from('photos').delete().in('id', selectedPhotoIds)
      if (error) throw error
      setAllPhotos((prev) => prev.filter((p) => !selectedPhotoIds.includes(p.id)))
      setStats((prev) => ({ ...prev, totalPhotos: Math.max(0, prev.totalPhotos - selectedPhotoIds.length) }))
      await log({
        action: 'bulk_delete_photos', targetType: 'photo',
        details: { count: selectedPhotoIds.length, ids: selectedPhotoIds },
      })
      addNotification(`${selectedPhotoIds.length} görsel silindi 🗑️`, 'info')
      setSelectedPhotoIds([])
      await refresh()
    } catch (err) { addNotification('Toplu silme hatası: ' + (err as Error).message, 'warning') }
    finally { setBulkLoading(false) }
  }

  /* ── Reports ── */
  const closeReport = async (reportId: string) => {
    const target = reports.find((r) => r.id === reportId)
    if (!target) return
    const { error } = await supabase.from('reports').update({ status: 'closed' }).eq('id', reportId)
    if (error) console.warn('Close report DB warning:', error.message)
    const closedItem: Report = { ...target, status: 'closed', closed_at: new Date().toISOString() }
    const updatedActive = reports.filter((r) => r.id !== reportId)
    const updatedClosed = [closedItem, ...closedReports.filter((r) => r.id !== reportId)]
    setReports(updatedActive)
    setClosedReports(updatedClosed)
    saveClosedReports(updatedClosed)
    setStats((prev) => ({
      ...prev,
      totalActiveReports: Math.max(0, prev.totalActiveReports - 1),
      totalClosedReports: prev.totalClosedReports + 1,
    }))
    await log({
      action: 'close_report', targetType: 'report', targetId: reportId,
      targetName: target.reason?.slice(0, 60) ?? null,
      details: { report_type: target.report_type },
    })
    addNotification('Rapor kapatıldı ve arşive eklendi 📁', 'info')
    router.refresh()
  }

  const bulkCloseReports = async () => {
    if (!selectedReportIds.length) return
    const ok = await confirm({
      title: `${selectedReportIds.length} raporu kapat?`,
      description: 'Seçili raporlar arşive taşınacak.',
      confirmLabel: 'Kapat & Arşivle',
      variant: 'default',
    })
    if (!ok) return
    setBulkLoading(true)
    try {
      const targets = reports.filter((r) => selectedReportIds.includes(r.id))
      const closingReports: Report[] = targets.map((r) => ({
        ...r, status: 'closed', closed_at: new Date().toISOString(),
      }))
      const { error } = await supabase.from('reports').update({ status: 'closed' }).in('id', selectedReportIds)
      if (error) console.warn('Report bulk close DB warning:', error.message)
      const updatedActive = reports.filter((r) => !selectedReportIds.includes(r.id))
      const updatedClosed = [...closingReports, ...closedReports]
      setReports(updatedActive)
      setClosedReports(updatedClosed)
      saveClosedReports(updatedClosed)
      setStats((prev) => ({
        ...prev,
        totalActiveReports: Math.max(0, prev.totalActiveReports - selectedReportIds.length),
        totalClosedReports: prev.totalClosedReports + selectedReportIds.length,
      }))
      await log({
        action: 'bulk_close_reports', targetType: 'report',
        details: { count: selectedReportIds.length, ids: selectedReportIds },
      })
      addNotification(`${selectedReportIds.length} rapor toplu kapatıldı 📁`, 'info')
      setSelectedReportIds([])
      router.refresh()
    } catch (err) { addNotification('Toplu kapatma hatası: ' + (err as Error).message, 'warning') }
    finally { setBulkLoading(false) }
  }

  const reopenReport = async (reportId: string) => {
    const target = closedReports.find((r) => r.id === reportId)
    if (!target) return
    const activeItem: Report = { ...target, status: 'open', reopened_at: new Date().toISOString() }
    const { error } = await supabase.from('reports').update({ status: 'open' }).eq('id', reportId)
    if (error) console.warn('Reopen report DB warning:', error.message)
    const updatedClosed = closedReports.filter((r) => r.id !== reportId)
    const updatedActive = [activeItem, ...reports.filter((r) => r.id !== reportId)]
    setClosedReports(updatedClosed)
    setReports(updatedActive)
    saveClosedReports(updatedClosed)
    setStats((prev) => ({
      ...prev,
      totalActiveReports: prev.totalActiveReports + 1,
      totalClosedReports: Math.max(0, prev.totalClosedReports - 1),
    }))
    await log({ action: 'reopen_report', targetType: 'report', targetId: reportId })
    addNotification('Rapor tekrar aktif duruma getirildi 🔄', 'success')
    router.refresh()
  }

  const deleteReportPermanently = async (reportId: string) => {
    const ok = await confirm({
      title: 'Raporu kalıcı olarak sil?',
      description: 'Bu işlem geri alınamaz.',
      confirmLabel: 'Kalıcı Sil',
      variant: 'danger',
    })
    if (!ok) return
    const { error } = await supabase.from('reports').delete().eq('id', reportId)
    if (error) console.warn('DB delete warning:', error.message)
    const updatedClosed = closedReports.filter((r) => r.id !== reportId)
    const updatedActive = reports.filter((r) => r.id !== reportId)
    setClosedReports(updatedClosed)
    setReports(updatedActive)
    saveClosedReports(updatedClosed)
    setStats((prev) => ({
      ...prev,
      totalClosedReports: updatedClosed.length,
      totalActiveReports: updatedActive.length,
    }))
    await log({ action: 'delete_report', targetType: 'report', targetId: reportId })
    addNotification('Rapor kalıcı olarak silindi 🗑️', 'info')
    router.refresh()
  }

  const exportReportsToCSV = async () => {
    const allReps = [...reports, ...closedReports]
    if (!allReps.length) return addNotification('Dışa aktarılacak rapor bulunamadı.', 'warning')
    const headers = ['ID', 'Tur', 'Neden', 'Durum', 'Tarih']
    const rows = allReps.map((r) => [
      `"${r.id || ''}"`, `"${r.report_type || ''}"`,
      `"${(r.reason || '').replace(/"/g, '""')}"`,
      `"${r.status === 'closed' ? 'Kapali' : 'Aktif'}"`,
      `"${r.created_at || ''}"`,
    ])
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `istanbul_raporlar_${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url)
    await log({ action: 'export_csv', targetType: 'system', details: { totalReports: allReps.length } })
    addNotification('Raporlar CSV olarak indirildi 📥', 'success')
  }

  /* ── Ownership ── */
  const approveOwnership = async (requestId: string) => {
    const request = ownershipRequests.find((r) => r.id === requestId)
    if (!request?.place_id || !request?.user_id) {
      return addNotification('Sahiplik talebinde mekan veya kullanıcı bilgisi eksik!', 'warning')
    }

    const { error: updateError } = await supabase
      .from('places')
      .update({ owner_id: request.user_id, is_verified: true })
      .eq('id', request.place_id)

    if (updateError) {
      return addNotification('Mekan sahibi atanamadı: ' + updateError.message, 'warning')
    }

    const { error: reqErr } = await supabase
      .from('ownership_requests')
      .update({ status: 'approved' })
      .eq('id', requestId)

    if (reqErr) {
      return addNotification('Talep onaylanamadı: ' + reqErr.message, 'warning')
    }

    setOwnershipRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'approved' } : r))
    )
    setAllPlaces((prev) =>
      prev.map((p) => (p.id === request.place_id ? { ...p, owner_id: request.user_id } : p))
    )

    await log({
      action: 'approve_ownership',
      targetType: 'ownership',
      targetId: requestId,
      targetName: request.place_name ?? null,
      details: { place_id: request.place_id, user_id: request.user_id },
    })

    addNotification('Sahiplik talebi onaylandı ✅', 'success')
    await refresh()
  }

  const rejectOwnership = async (requestId: string) => {
    const request = ownershipRequests.find((r) => r.id === requestId)
    const { error } = await supabase
      .from('ownership_requests')
      .update({ status: 'rejected' })
      .eq('id', requestId)

    if (error) {
      return addNotification('Reddetme hatası: ' + error.message, 'warning')
    }

    setOwnershipRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'rejected' } : r))
    )

    await log({
      action: 'reject_ownership',
      targetType: 'ownership',
      targetId: requestId,
      targetName: request?.place_name ?? null,
    })

    addNotification('Sahiplik talebi reddedildi ❌', 'warning')
    await refresh()
  }

  /* ── Users ── */
  const banUser = async (userId: string): Promise<boolean> => {
    const target = allProfiles.find((p) => p.id === userId)
    const reason = await prompt({
      title: 'Kullanıcıyı engelle',
      description: 'Bu kullanıcı giriş yapamayacak ve içerik üretemeyecek.',
      inputLabel: 'Engelleme sebebi',
      placeholder: 'örn. spam, küfür, sahte hesap...',
      required: true,
      confirmLabel: 'Engelle',
      variant: 'warning',
      multiline: true,
      maxLength: 300,
    })
    if (reason === null) return false
    const { error } = await supabase.from('profiles').update({ is_banned: true, ban_reason: reason }).eq('id', userId)
    if (error) { addNotification('Engelleme hatası: ' + error.message, 'warning'); return false }
    setAllProfiles((prev) => prev.map((p) => (p.id === userId ? { ...p, is_banned: true, ban_reason: reason } : p)))
    await log({
      action: 'ban_user', targetType: 'user', targetId: userId,
      targetName: target?.username, details: { reason },
    })
    addNotification('Kullanıcı engellendi ⛔', 'warning')
    router.refresh()
    return true
  }

  const unbanUser = async (userId: string) => {
    const target = allProfiles.find((p) => p.id === userId)
    const { error } = await supabase.from('profiles').update({ is_banned: false, ban_reason: null }).eq('id', userId)
    if (error) return addNotification('Engel kaldırma hatası: ' + error.message, 'warning')
    setAllProfiles((prev) => prev.map((p) => (p.id === userId ? { ...p, is_banned: false, ban_reason: null } : p)))
    await log({ action: 'unban_user', targetType: 'user', targetId: userId, targetName: target?.username })
    addNotification('Kullanıcının engeli kaldırıldı ✅', 'success')
    router.refresh()
  }

  const handleDeleteUser = async (userId: string) => {
    const target = allProfiles.find((p) => p.id === userId)
    const ok = await confirm({
      title: 'Kullanıcıyı sil?',
      description: `"${target?.username ?? 'Bu kullanıcı'}" profili kalıcı olarak silinecek.`,
      confirmLabel: 'Profili Sil',
      variant: 'danger',
    })
    if (!ok) return
    setDeletingUserId(userId)
    try {
      const { error } = await supabase.from('profiles').delete().eq('id', userId)
      if (error) throw error
      setAllProfiles((prev) => prev.filter((p) => p.id !== userId))
      setStats((prev) => ({ ...prev, totalUsers: Math.max(0, prev.totalUsers - 1) }))
      await log({
        action: 'delete_user', targetType: 'user', targetId: userId, targetName: target?.username,
      })
      addNotification('Kullanıcı profili silindi 🗑️', 'info')
      router.refresh()
    } catch (err) { addNotification('Silme hatası: ' + (err as Error).message, 'warning') }
    finally { setDeletingUserId(null) }
  }

  /* ── Derived ── */
  const getCategoryName = (id?: number) => categories.find((c) => c.id === id)?.name || 'Kategori yok'
  const formatPrice = (p?: number | null) => (!p ? 'Belirtilmemiş' : '₺'.repeat(p))

  const filteredUsers = allProfiles.filter((p) =>
    (p.username?.toLowerCase() || '').includes(searchUsers.toLowerCase()) ||
    (p.id?.toLowerCase() || '').includes(searchUsers.toLowerCase())
  )

  const filteredReports = reports.filter((r) => {
    const q = searchReports.toLowerCase()
    const match = (r.reason?.toLowerCase() || '').includes(q) ||
      (r.report_type?.toLowerCase() || '').includes(q) ||
      (r.id?.toLowerCase() || '').includes(q)
    return match && (reportTypeFilter === 'all' || r.report_type === reportTypeFilter)
  })

  const filteredClosedReports = closedReports.filter((r) => {
    const q = searchClosedReports.toLowerCase()
    const match = (r.reason?.toLowerCase() || '').includes(q) ||
      (r.report_type?.toLowerCase() || '').includes(q) ||
      (r.id?.toLowerCase() || '').includes(q)
    return match && (closedReportTypeFilter === 'all' || r.report_type === closedReportTypeFilter)
  })

  const filteredPendingPlaces = pendingPlaces.filter((p) =>
    (p.name?.toLowerCase() || '').includes(searchPlaces.toLowerCase()) ||
    (p.district?.toLowerCase() || '').includes(searchPlaces.toLowerCase())
  )

  const filteredOwnershipRequests = ownershipRequests.filter((req) => {
    const q = searchOwnership.toLowerCase()
    return (req.place_name?.toLowerCase() || '').includes(q) ||
      (req.username?.toLowerCase() || '').includes(q) ||
      (req.status?.toLowerCase() || '').includes(q) ||
      (req.message?.toLowerCase() || '').includes(q)
  })

  const tabCount = (id: TabId): number => {
    const map: Record<TabId, number> = {
      mekanlar: stats.pendingCount,
      tum_mekanlar: stats.totalPlaces,
      medya: stats.totalPhotos,
      yorumlar: stats.totalReviews,
      kullanicilar: stats.totalUsers,
      sahiplik: ownershipRequests.filter((r) => r.status === 'pending').length,
      raporlar: reports.length,
      kapatilan_raporlar: closedReports.length,
      audit_log: auditLog.length,
    }
    return map[id] ?? 0
  }

  const visibleTabs = TABS.filter((t) => hasRole(currentAdmin.role, TAB_MIN_ROLE[t.id]))

  return {
    router, activeTab, setActiveTab, sidebarOpen, setSidebarOpen,
    mobileOpen, setMobileOpen, loading, bulkLoading, deletingUserId,
    expandedPlaceId, setExpandedPlaceId, allPlaces, allReviews, allProfiles,
    reports, closedReports, allPhotos, dailySeries, reportTypeFilter,
    setReportTypeFilter, closedReportTypeFilter, setClosedReportTypeFilter, selectedPendingIds, setSelectedPendingIds,
    selectedReviewIds, setSelectedReviewIds, selectedReportIds, setSelectedReportIds, selectedPhotoIds,
    setSelectedPhotoIds, searchUsers, setSearchUsers, searchReports, setSearchReports,
    searchClosedReports, setSearchClosedReports, searchPlaces, setSearchPlaces, searchOwnership,
    setSearchOwnership, stats, auditLog, auditLoading, setAuditLoaded,
    fetchData, fetchAuditLog, toggleInArray, toggleAll, approvePlace,
    rejectPlace, deletePlace, bulkApprovePending, bulkRejectPending, deleteReview,
    bulkDeleteReviews, deletePhoto, bulkDeletePhotos, closeReport, bulkCloseReports,
    reopenReport, deleteReportPermanently, exportReportsToCSV, approveOwnership, rejectOwnership,
    banUser, unbanUser, handleDeleteUser, getCategoryName, formatPrice,
    filteredUsers, filteredReports, filteredClosedReports, filteredPendingPlaces, filteredOwnershipRequests,
    tabCount, visibleTabs,
  }
}

export type AdminPanel = ReturnType<typeof useAdminPanel>
