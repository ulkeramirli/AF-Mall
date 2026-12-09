import { notFound } from 'next/navigation'
import { getDb } from '@/lib/actions'
import StoreDetailClient from './StoreDetailClient'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

export default async function StorePage({ params }: Props) {
  const { id } = await params
  const db = await getDb()

  const store = (db.stores || []).find(
    s => s.id === id || (s.slug && s.slug.toLowerCase() === id.toLowerCase())
  )

  if (!store) {
    notFound()
  }

  const category = (db.categories || []).find(c => c.id === store.categoryId)

  return (
    <StoreDetailClient
      initialStore={store}
      initialCategory={category}
      categories={db.categories || []}
    />
  )
}
