'use server'

import { revalidatePath } from 'next/cache'
import { getSessionRole } from '@/lib/admin/auth'
import { hasRole } from '@/lib/admin/roles'

export async function revalidateAppCache(path?: string) {
  const { role } = await getSessionRole()
  if (!hasRole(role, 'moderator')) return

  if (path) {
    revalidatePath(path)
  } else {
    revalidatePath('/', 'layout') // Revalidate everything
  }
}
