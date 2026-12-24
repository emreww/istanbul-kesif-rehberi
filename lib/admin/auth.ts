import { createClient } from '@/lib/supabase/server'
import { hasRole, resolveRole, type AdminRole } from './roles'

/** Oturumdaki kullanıcının rolünü sunucuda, veritabanından okur. */
export async function getSessionRole(): Promise<{ userId: string | null; role: AdminRole }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { userId: null, role: 'user' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_admin')
    .eq('id', user.id)
    .single()

  return { userId: user.id, role: resolveRole(profile) }
}

export async function isAdmin(): Promise<boolean> {
  const { role } = await getSessionRole()
  return hasRole(role, 'admin')
}
