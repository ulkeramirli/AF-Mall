import { getDb } from '@/lib/actions'
import { CategoriesManager } from '@/components/admin/CategoriesManager'

export const dynamic = 'force-dynamic'

export default async function AdminCategoriesPage() {
  const db = await getDb()
  return <CategoriesManager initialCategories={db.categories || []} stores={db.stores || []} />
}
