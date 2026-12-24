'use client'

import { motion } from 'framer-motion'
import { motionProps } from '../constants'
import { SectionHeader, EmptyState, Badge } from '../ui'
import type { AdminPanel } from '../useAdminPanel'

export function UsersTab({ panel }: { panel: AdminPanel }) {
  const {
    deletingUserId, searchUsers, setSearchUsers, banUser, unbanUser, handleDeleteUser, filteredUsers,
  } = panel

  return (
    <motion.div {...motionProps} className="space-y-4">
      <SectionHeader title="Kullanıcı Yönetimi" subtitle="Kayıtlı profiller ve ceza durumları" badge={`${filteredUsers.length} kişi`}
        action={<input type="text" value={searchUsers} onChange={(e) => setSearchUsers(e.target.value)}
          placeholder="Kullanıcı adı veya ID ara..." className="input-field w-full sm:w-72" />} />

      {filteredUsers.length > 0 ? (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 text-gray-400 text-[11px] uppercase tracking-wider">
                <th className="p-4 font-semibold">Kullanıcı</th>
                <th className="p-4 font-semibold">Yorum</th>
                <th className="p-4 font-semibold">Kayıt</th>
                <th className="p-4 font-semibold">Yetki</th>
                <th className="p-4 font-semibold">Durum</th>
                <th className="p-4 font-semibold text-right">Sil</th>
                <th className="p-4 font-semibold text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map((profile) => (
                <tr key={profile.id} className="hover:bg-white/[0.03] transition">
                  <td className="p-4 font-medium text-white">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-amber-400/15 text-amber-300 font-bold flex items-center justify-center text-xs">
                        {(profile.username?.[0] || 'K').toUpperCase()}
                      </div>
                      <span className="truncate max-w-[140px]">{profile.username || 'Anonim'}</span>
                    </div>
                  </td>
                  <td className="p-4 text-gray-300">{profile.total_reviews || 0}</td>
                  <td className="p-4 text-gray-400 whitespace-nowrap">{new Date(profile.created_at).toLocaleDateString('tr-TR')}</td>
                  <td className="p-4">
                    {profile.is_admin ? <Badge variant="success">Admin</Badge> : <span className="text-gray-500 text-xs">Üye</span>}
                  </td>
                  <td className="p-4">
                    {profile.is_banned ? <Badge variant="danger">Engelli</Badge> : <Badge variant="success">Aktif</Badge>}
                  </td>
                  <td className="p-4 text-right">
                    <button type="button" onClick={() => handleDeleteUser(profile.id)} disabled={deletingUserId === profile.id}
                      className="px-3 py-1.5 bg-rose-500/15 text-rose-300 border border-rose-500/30 rounded-full text-xs font-semibold hover:bg-rose-500/25 transition disabled:opacity-50 cursor-pointer whitespace-nowrap">
                      {deletingUserId === profile.id ? 'Siliniyor...' : 'Sil'}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    {profile.is_banned ? (
                      <button type="button" onClick={() => unbanUser(profile.id)}
                        className="px-3 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full text-xs font-semibold hover:bg-emerald-500/30 transition cursor-pointer whitespace-nowrap">
                        Banı Kaldır
                      </button>
                    ) : (
                      <button type="button" onClick={() => banUser(profile.id)}
                        className="px-3 py-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-full text-xs font-semibold hover:bg-rose-500/30 transition cursor-pointer whitespace-nowrap">
                        Banla
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon="users" title="Kullanıcı Yok" description="Kullanıcı bulunamadı." />
      )}
    </motion.div>
  )
}
