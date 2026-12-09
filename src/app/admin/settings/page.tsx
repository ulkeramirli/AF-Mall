import { redirect } from 'next/navigation'
import { getDb } from '@/lib/actions'
import { getAdminSession } from '@/lib/auth'
import { SettingsManager } from '@/components/admin/SettingsManager'

export const dynamic = 'force-dynamic'

export default async function AdminSettingsPage() {
  const admin = await getAdminSession()
  if (!admin) redirect('/login')

  const db = await getDb()
  return <SettingsManager mallInfo={db.mallInfo} admin={admin} />
}
