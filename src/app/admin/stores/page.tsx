import { getDb } from '@/lib/actions'
import { StoresManager } from '@/components/admin/StoresManager'

export const dynamic = 'force-dynamic'

export default async function AdminStoresPage() {
  const db = await getDb()
  return <StoresManager initialStores={db.stores || []} categories={db.categories || []} />
}
