import { getDb } from '@/lib/actions'
import { VacanciesManager } from '@/components/admin/VacanciesManager'

export const dynamic = 'force-dynamic'

export default async function AdminVacanciesPage() {
  const db = await getDb()
  return <VacanciesManager initialVacancies={db.vacancies || []} />
}
