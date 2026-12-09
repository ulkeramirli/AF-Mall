'use server'

import fs from 'fs/promises'
import path from 'path'
import { revalidatePath } from 'next/cache'
import {
  Store,
  Category,
  Event as MallEvent,
  Vacancy,
  Premise,
  MallSettings,
  ActivityLog,
  LeasingInquiry,
  JobApplication,
  LeasingInquiryStatus,
  JobApplicationStatus,
} from '@/types'
import { DEFAULT_ADMIN, DEFAULT_MALL_INFO, toSlug } from './helpers'

const DB_PATH = path.join(process.cwd(), 'data', 'db.json')
const DEFAULT_STORE_IMAGE =
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&h=600&fit=crop'
const DEFAULT_PREMISE_IMAGE =
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800'
const DEFAULT_EVENT_IMAGE =
  'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1200&h=600&fit=crop'

export interface DatabaseSchema {
  categories: Category[]
  stores: Store[]
  events: MallEvent[]
  vacancies: Vacancy[]
  premises: Premise[]
  leasingInquiries: LeasingInquiry[]
  jobApplications: JobApplication[]
  admin: {
    email: string
    password?: string
    name: string
    role: string
    avatar?: string
  }
  mallInfo: MallSettings
  activityLogs: ActivityLog[]
}

const EMPTY_DB: DatabaseSchema = {
  categories: [],
  stores: [],
  events: [],
  vacancies: [],
  premises: [],
  leasingInquiries: [],
  jobApplications: [],
  admin: DEFAULT_ADMIN,
  mallInfo: DEFAULT_MALL_INFO,
  activityLogs: [],
}

function field(formData: FormData, key: string): string {
  return formData.get(key)?.toString().trim() ?? ''
}

function splitDelimited(raw: string, separator: string): string[] {
  return raw ? raw.split(separator).map(s => s.trim()).filter(Boolean) : []
}

function normalizeInstagram(val?: string): string | undefined {
  const clean = val?.trim()
  if (!clean) return undefined
  if (clean.startsWith('http://') || clean.startsWith('https://')) return clean
  return `https://instagram.com/${clean.replace(/^@/, '')}`
}

function normalizeTikTok(val?: string): string | undefined {
  const clean = val?.trim()
  if (!clean) return undefined
  if (clean.startsWith('http://') || clean.startsWith('https://')) return clean
  const handle = clean.startsWith('@') ? clean : `@${clean}`
  return `https://tiktok.com/${handle}`
}

function revalidateAll(paths: string[]) {
  for (const p of paths) {
    revalidatePath(p)
  }
}

export async function getDb(): Promise<DatabaseSchema> {
  try {
    const file = await fs.readFile(DB_PATH, 'utf8')
    const parsed = JSON.parse(file) as Partial<DatabaseSchema>
    return {
      categories: parsed.categories || [],
      stores: parsed.stores || [],
      events: parsed.events || [],
      vacancies: parsed.vacancies || [],
      premises: parsed.premises || [],
      leasingInquiries: parsed.leasingInquiries || [],
      jobApplications: parsed.jobApplications || [],
      admin: parsed.admin || DEFAULT_ADMIN,
      mallInfo: parsed.mallInfo || DEFAULT_MALL_INFO,
      activityLogs: parsed.activityLogs || [],
    }
  } catch (err) {
    console.error('Failed to read db.json:', err)
    return { ...EMPTY_DB }
  }
}

export async function saveDb(data: Partial<DatabaseSchema>) {
  const current = await getDb()
  const merged = { ...current, ...data }
  await fs.writeFile(DB_PATH, JSON.stringify(merged, null, 2), 'utf8')
}

export async function logActivity(action: string, description: string, user = 'Superadmin') {
  try {
    const db = await getDb()
    const entry: ActivityLog = {
      id: `act-${Date.now()}`,
      action,
      description,
      user,
      timestamp: new Date().toISOString(),
    }
    db.activityLogs = [entry, ...(db.activityLogs || [])].slice(0, 50)
    await saveDb(db)
  } catch (err) {
    console.error('Error logging activity:', err)
  }
}

export async function addStore(formData: FormData) {
  const db = await getDb()
  const name = field(formData, 'name') || 'New Store'
  const newStore: Store = {
    id: Date.now().toString(),
    name,
    slug: toSlug(name),
    categoryId: field(formData, 'categoryId') || '1',
    floor: field(formData, 'floor') || '1',
    location: field(formData, 'location') || '1A',
    description: field(formData, 'description'),
    logo: field(formData, 'logo') || undefined,
    image: field(formData, 'image') || DEFAULT_STORE_IMAGE,
    isPremium: formData.get('isPremium') === 'on' || formData.get('isPremium') === 'true',
    phone: field(formData, 'phone') || undefined,
    hours: field(formData, 'hours') || '10:00 - 22:00',
    website: field(formData, 'website') || undefined,
    instagram: normalizeInstagram(formData.get('instagram')?.toString()),
    tiktok: normalizeTikTok(formData.get('tiktok')?.toString()),
  }

  db.stores.push(newStore)
  await saveDb(db)
  await logActivity('Store Added', `Store "${name}" registered on floor ${newStore.floor}`)

  revalidatePath('/stores/[id]', 'page')
  revalidateAll(['/stores', `/stores/${newStore.id}`, '/admin', '/admin/stores', '/'])
  return { success: true, store: newStore }
}

export async function updateStore(formData: FormData) {
  const db = await getDb()
  const id = field(formData, 'id')
  if (!id) throw new Error('Store ID is required')

  const index = db.stores.findIndex(s => s.id === id)
  if (index === -1) throw new Error('Store not found')

  const existing = db.stores[index]
  const name = field(formData, 'name') || existing.name
  const updatedStore: Store = {
    ...existing,
    name,
    slug: toSlug(name),
    categoryId: field(formData, 'categoryId') || existing.categoryId,
    floor: field(formData, 'floor') || existing.floor,
    location: formData.has('location') ? field(formData, 'location') : existing.location,
    description: formData.has('description') ? field(formData, 'description') : existing.description,
    logo: formData.has('logo') ? field(formData, 'logo') || undefined : existing.logo,
    image: formData.has('image') ? field(formData, 'image') || existing.image : existing.image,
    isPremium: formData.get('isPremium') === 'on' || formData.get('isPremium') === 'true',
    phone: formData.has('phone') ? field(formData, 'phone') || undefined : existing.phone,
    hours: formData.has('hours') ? field(formData, 'hours') || '10:00 - 22:00' : existing.hours,
    website: formData.has('website') ? field(formData, 'website') || undefined : existing.website,
    instagram: formData.has('instagram')
      ? normalizeInstagram(formData.get('instagram')?.toString())
      : existing.instagram,
    tiktok: formData.has('tiktok')
      ? normalizeTikTok(formData.get('tiktok')?.toString())
      : existing.tiktok,
  }

  db.stores[index] = updatedStore
  await saveDb(db)
  await logActivity('Store Updated', `Store "${name}" details updated`)

  revalidatePath('/stores/[id]', 'page')
  const paths = ['/stores', `/stores/${id}`, '/admin', '/admin/stores', '/']
  if (updatedStore.slug) paths.push(`/stores/${updatedStore.slug}`)
  revalidateAll(paths)
  return { success: true, store: updatedStore }
}

export async function deleteStore(id: string) {
  const db = await getDb()
  const target = db.stores.find(s => s.id === id)
  db.stores = db.stores.filter(s => s.id !== id)
  await saveDb(db)
  await logActivity('Store Deleted', `Store "${target?.name || id}" was removed`)

  revalidatePath('/stores/[id]', 'page')
  revalidateAll(['/stores', `/stores/${id}`, '/admin', '/admin/stores', '/'])
  return { success: true }
}

export async function addCategory(formData: FormData) {
  const db = await getDb()
  const name = field(formData, 'name') || 'New Category'
  const newCategory: Category = {
    id: Date.now().toString(),
    name,
    slug: field(formData, 'slug') || toSlug(name),
    icon: formData.get('icon')?.toString() || undefined,
  }

  db.categories.push(newCategory)
  await saveDb(db)
  await logActivity('Category Created', `Category "${name}" added`)

  revalidateAll(['/stores', '/admin', '/admin/categories', '/'])
  return { success: true, category: newCategory }
}

export async function updateCategory(formData: FormData) {
  const db = await getDb()
  const id = field(formData, 'id')
  if (!id) throw new Error('Category ID is required')

  const index = db.categories.findIndex(c => c.id === id)
  if (index === -1) throw new Error('Category not found')

  const existing = db.categories[index]
  const name = field(formData, 'name') || existing.name
  db.categories[index] = {
    ...existing,
    name,
    slug: field(formData, 'slug') || toSlug(name),
    icon: formData.get('icon')?.toString() || existing.icon,
  }

  await saveDb(db)
  await logActivity('Category Updated', `Category "${name}" updated`)

  revalidateAll(['/stores', '/admin', '/admin/categories', '/'])
  return { success: true }
}

export async function deleteCategory(id: string) {
  const db = await getDb()
  const target = db.categories.find(c => c.id === id)
  db.categories = db.categories.filter(c => c.id !== id)
  await saveDb(db)
  await logActivity('Category Deleted', `Category "${target?.name || id}" deleted`)

  revalidateAll(['/stores', '/admin', '/admin/categories', '/'])
  return { success: true }
}

export async function addPremise(formData: FormData) {
  const db = await getDb()
  const parsedImages = splitDelimited(formData.get('images')?.toString() || '', ',')
  const parsedFeatures = splitDelimited(formData.get('features')?.toString() || '', ',')

  const newPremise: Premise = {
    id: field(formData, 'id') || `P${Math.floor(100 + Math.random() * 900)}`,
    floor: formData.get('floor')?.toString() || '1',
    area: formData.get('area')?.toString() || '100 m²',
    type: formData.get('type')?.toString() || 'Retail',
    status: (formData.get('status')?.toString() as Premise['status']) || 'Available',
    tenant: field(formData, 'tenant') || null,
    price: formData.get('price')?.toString() || '$3,000/ay',
    images: parsedImages.length > 0 ? parsedImages : [DEFAULT_PREMISE_IMAGE],
    description: formData.get('description')?.toString() || '',
    features: parsedFeatures.length > 0 ? parsedFeatures : undefined,
    locationInMall: field(formData, 'locationInMall') || undefined,
  }

  db.premises.push(newPremise)
  await saveDb(db)
  await logActivity('Premise Added', `Premise ${newPremise.id} (${newPremise.area}) listed`)

  revalidateAll(['/leasing', '/admin', '/admin/premises'])
  return { success: true, premise: newPremise }
}

export async function updatePremise(formData: FormData) {
  const db = await getDb()
  const id = field(formData, 'id')
  if (!id) throw new Error('Premise ID is required')

  const index = db.premises.findIndex(p => p.id === id)
  if (index === -1) throw new Error('Premise not found')

  const existing = db.premises[index]
  const imagesRaw = formData.get('images')?.toString()
  const parsedImages = imagesRaw ? splitDelimited(imagesRaw, ',') : existing.images
  const featuresRaw = formData.get('features')?.toString()
  const parsedFeatures = featuresRaw ? splitDelimited(featuresRaw, ',') : existing.features

  db.premises[index] = {
    ...existing,
    floor: formData.get('floor')?.toString() || existing.floor,
    area: formData.get('area')?.toString() || existing.area,
    type: formData.get('type')?.toString() || existing.type,
    status: (formData.get('status')?.toString() as Premise['status']) || existing.status,
    tenant: field(formData, 'tenant') || null,
    price: formData.get('price')?.toString() || existing.price,
    images: parsedImages.length > 0 ? parsedImages : existing.images,
    description: formData.get('description')?.toString() || existing.description,
    features: parsedFeatures,
    locationInMall: field(formData, 'locationInMall') || existing.locationInMall,
  }

  await saveDb(db)
  await logActivity('Premise Updated', `Premise ${id} status: ${db.premises[index].status}`)

  revalidateAll(['/leasing', `/leasing/${id}`, '/admin', '/admin/premises'])
  return { success: true }
}

export async function deletePremise(id: string) {
  const db = await getDb()
  db.premises = db.premises.filter(p => p.id !== id)
  await saveDb(db)
  await logActivity('Premise Deleted', `Premise ${id} was deleted`)

  revalidateAll(['/leasing', '/admin', '/admin/premises'])
  return { success: true }
}

export async function submitLeasingInquiry(formData: FormData) {
  const db = await getDb()

  const fullName = field(formData, 'fullName')
  const phone = field(formData, 'phone')
  if (!fullName || !phone) {
    throw new Error('Ad və telefon nömrəsi mütləq qeyd olunmalıdır.')
  }

  const companyOrBrand = field(formData, 'companyOrBrand') || 'Fərdi müraciət'
  const premiseId = field(formData, 'premiseId') || undefined

  const newInquiry: LeasingInquiry = {
    id: `inq-${Date.now()}`,
    premiseId,
    fullName,
    companyOrBrand,
    phone,
    email: field(formData, 'email'),
    activityType: field(formData, 'activityType') || 'Retail',
    requiredArea: field(formData, 'requiredArea') || undefined,
    budget: field(formData, 'budget') || undefined,
    notes: field(formData, 'notes'),
    status: 'New',
    createdAt: new Date().toISOString(),
  }

  db.leasingInquiries = [newInquiry, ...(db.leasingInquiries || [])]
  await saveDb(db)

  await logActivity(
    'Yeni İcarə Sorğusu',
    `"${companyOrBrand}" (${fullName}) tərəfindən ${premiseId ? `obyekt ${premiseId} üçün` : 'icarə sahəsi üçün'} yeni sorğu daxil oldu. Tel: ${phone}`
  )

  revalidateAll(['/leasing', '/admin', '/admin/premises', '/admin/leasing-inquiries'])
  return { success: true, inquiry: newInquiry }
}

export async function updateLeasingInquiryStatus(
  id: string,
  status: LeasingInquiryStatus,
  adminNotes?: string
) {
  const db = await getDb()
  const index = (db.leasingInquiries || []).findIndex(i => i.id === id)
  if (index === -1) throw new Error('Sorğu tapılmadı')

  db.leasingInquiries[index].status = status
  if (adminNotes !== undefined) {
    db.leasingInquiries[index].adminNotes = adminNotes
  }

  await saveDb(db)
  await logActivity('İcarə Sorğusu Yeniləndi', `Sorğu ${id} statusu "${status}" olaraq dəyişdirildi`)

  revalidateAll(['/admin', '/admin/premises', '/admin/leasing-inquiries'])
  return { success: true }
}

export async function deleteLeasingInquiry(id: string) {
  const db = await getDb()
  db.leasingInquiries = (db.leasingInquiries || []).filter(i => i.id !== id)
  await saveDb(db)
  await logActivity('İcarə Sorğusu Silindi', `İcarə sorğusu ${id} silindi`)

  revalidateAll(['/admin', '/admin/premises', '/admin/leasing-inquiries'])
  return { success: true }
}

export async function addVacancy(formData: FormData) {
  const db = await getDb()
  const position = field(formData, 'position') || 'Staff'
  const storeName = field(formData, 'storeName') || 'AF Mall'
  const requirements = splitDelimited(formData.get('requirements')?.toString() || '', '\n')
  const responsibilities = splitDelimited(formData.get('responsibilities')?.toString() || '', '\n')

  const newVacancy: Vacancy = {
    id: Date.now().toString(),
    storeName,
    position,
    type: formData.get('type')?.toString() || 'Full-time',
    status: (formData.get('status')?.toString() as Vacancy['status']) || 'Active',
    postedDate: new Date().toISOString().split('T')[0],
    salary: formData.get('salary')?.toString() || undefined,
    department: formData.get('department')?.toString() || undefined,
    experienceLevel: formData.get('experienceLevel')?.toString() || undefined,
    description: formData.get('description')?.toString() || '',
    requirements: requirements.length > 0 ? requirements : undefined,
    responsibilities: responsibilities.length > 0 ? responsibilities : undefined,
  }

  db.vacancies.push(newVacancy)
  await saveDb(db)
  await logActivity('Vacancy Created', `Position "${position}" for "${storeName}" posted`)

  revalidateAll(['/vacancies', '/admin', '/admin/vacancies'])
  return { success: true, vacancy: newVacancy }
}

export async function updateVacancy(formData: FormData) {
  const db = await getDb()
  const id = field(formData, 'id')
  if (!id) throw new Error('Vacancy ID is required')

  const index = db.vacancies.findIndex(v => v.id === id)
  if (index === -1) throw new Error('Vacancy not found')

  const existing = db.vacancies[index]
  const reqRaw = formData.get('requirements')?.toString()
  const respRaw = formData.get('responsibilities')?.toString()

  db.vacancies[index] = {
    ...existing,
    storeName: field(formData, 'storeName') || existing.storeName,
    position: field(formData, 'position') || existing.position,
    type: formData.get('type')?.toString() || existing.type,
    status: (formData.get('status')?.toString() as Vacancy['status']) || existing.status,
    salary: formData.get('salary')?.toString() || existing.salary,
    department: formData.get('department')?.toString() || existing.department,
    experienceLevel: formData.get('experienceLevel')?.toString() || existing.experienceLevel,
    description: formData.get('description')?.toString() || existing.description,
    requirements: reqRaw !== undefined ? splitDelimited(reqRaw, '\n') : existing.requirements,
    responsibilities: respRaw !== undefined ? splitDelimited(respRaw, '\n') : existing.responsibilities,
  }

  await saveDb(db)
  await logActivity('Vacancy Updated', `Vacancy "${db.vacancies[index].position}" updated`)

  revalidateAll(['/vacancies', '/admin', '/admin/vacancies'])
  return { success: true }
}

export async function deleteVacancy(id: string) {
  const db = await getDb()
  const target = db.vacancies.find(v => v.id === id)
  db.vacancies = db.vacancies.filter(v => v.id !== id)
  await saveDb(db)
  await logActivity('Vacancy Deleted', `Vacancy "${target?.position || id}" removed`)

  revalidateAll(['/vacancies', '/admin', '/admin/vacancies'])
  return { success: true }
}

export async function submitJobApplication(formData: FormData) {
  const db = await getDb()

  const fullName = field(formData, 'fullName')
  const phone = field(formData, 'phone')
  if (!fullName || !phone) {
    throw new Error('Ad və əlaqə nömrəsi mütləq daxil edilməlidir.')
  }

  const position = field(formData, 'position') || 'Ümumi Müraciət'
  const storeName = field(formData, 'storeName') || 'AF Mall'

  const newApp: JobApplication = {
    id: `app-${Date.now()}`,
    vacancyId: field(formData, 'vacancyId') || 'general',
    position,
    storeName,
    fullName,
    phone,
    email: field(formData, 'email'),
    cvLink: field(formData, 'cvLink') || undefined,
    experience: field(formData, 'experience') || undefined,
    message: field(formData, 'message') || undefined,
    status: 'New',
    createdAt: new Date().toISOString(),
  }

  db.jobApplications = [newApp, ...(db.jobApplications || [])]
  await saveDb(db)

  await logActivity(
    'Yeni CV / İş Müraciəti',
    `"${fullName}" tərəfindən "${position}" (${storeName}) vəzifəsinə müraciət daxil oldu. Tel: ${phone}`
  )

  revalidateAll(['/vacancies', '/admin', '/admin/vacancies', '/admin/job-applications'])
  return { success: true, application: newApp }
}

export async function updateJobApplicationStatus(
  id: string,
  status: JobApplicationStatus,
  adminNotes?: string
) {
  const db = await getDb()
  const index = (db.jobApplications || []).findIndex(a => a.id === id)
  if (index === -1) throw new Error('Müraciət tapılmadı')

  db.jobApplications[index].status = status
  if (adminNotes !== undefined) {
    db.jobApplications[index].adminNotes = adminNotes
  }

  await saveDb(db)
  await logActivity(
    'CV Statusu Yeniləndi',
    `Namizəd ${db.jobApplications[index].fullName} statusu "${status}" edildi`
  )

  revalidateAll(['/admin', '/admin/vacancies', '/admin/job-applications'])
  return { success: true }
}

export async function deleteJobApplication(id: string) {
  const db = await getDb()
  db.jobApplications = (db.jobApplications || []).filter(a => a.id !== id)
  await saveDb(db)
  await logActivity('İş Müraciəti Silindi', `Müraciət ${id} silindi`)

  revalidateAll(['/admin', '/admin/vacancies', '/admin/job-applications'])
  return { success: true }
}

export async function addEvent(formData: FormData) {
  const db = await getDb()
  const title = field(formData, 'title') || 'New Event'
  const newEvent: MallEvent = {
    id: Date.now().toString(),
    title,
    slug: toSlug(title),
    date: formData.get('date')?.toString() || new Date().toISOString(),
    endDate: formData.get('endDate')?.toString() || undefined,
    location: formData.get('location')?.toString() || 'Main Atrium',
    description: formData.get('description')?.toString() || '',
    image: formData.get('image')?.toString() || DEFAULT_EVENT_IMAGE,
    status: (formData.get('status')?.toString() as MallEvent['status']) || 'Upcoming',
  }

  db.events.push(newEvent)
  await saveDb(db)
  await logActivity('Event Created', `Event "${title}" added to calendar`)

  revalidateAll(['/events', '/admin', '/admin/events', '/'])
  return { success: true, event: newEvent }
}

export async function updateEvent(formData: FormData) {
  const db = await getDb()
  const id = field(formData, 'id')
  if (!id) throw new Error('Event ID is required')

  const index = db.events.findIndex(e => e.id === id)
  if (index === -1) throw new Error('Event not found')

  const existing = db.events[index]
  const title = field(formData, 'title') || existing.title

  db.events[index] = {
    ...existing,
    title,
    slug: toSlug(title),
    date: formData.get('date')?.toString() || existing.date,
    endDate: formData.get('endDate')?.toString() || existing.endDate,
    location: formData.get('location')?.toString() || existing.location,
    description: formData.get('description')?.toString() || existing.description,
    image: formData.get('image')?.toString() || existing.image,
    status: (formData.get('status')?.toString() as MallEvent['status']) || existing.status,
  }

  await saveDb(db)
  await logActivity('Event Updated', `Event "${title}" modified`)

  revalidateAll(['/events', '/admin', '/admin/events', '/'])
  return { success: true }
}

export async function deleteEvent(id: string) {
  const db = await getDb()
  const target = db.events.find(e => e.id === id)
  db.events = db.events.filter(e => e.id !== id)
  await saveDb(db)
  await logActivity('Event Deleted', `Event "${target?.title || id}" deleted`)

  revalidateAll(['/events', '/admin', '/admin/events', '/'])
  return { success: true }
}

export async function updateMallSettings(formData: FormData) {
  const db = await getDb()
  db.mallInfo = {
    name: formData.get('name')?.toString() || db.mallInfo.name,
    tagline: formData.get('tagline')?.toString() || db.mallInfo.tagline,
    phone: formData.get('phone')?.toString() || db.mallInfo.phone,
    email: formData.get('email')?.toString() || db.mallInfo.email,
    address: formData.get('address')?.toString() || db.mallInfo.address,
    workingHours: formData.get('workingHours')?.toString() || db.mallInfo.workingHours,
    announcement: {
      enabled:
        formData.get('announcementEnabled') === 'on' ||
        formData.get('announcementEnabled') === 'true',
      text: formData.get('announcementText')?.toString() || db.mallInfo.announcement.text,
      type: formData.get('announcementType')?.toString() || 'info',
    },
  }

  await saveDb(db)
  await logActivity('Mall Info Updated', 'Mall general contact & announcements updated')

  revalidateAll(['/admin', '/admin/settings', '/'])
  return { success: true }
}

export async function resetDatabaseToDefaults() {
  revalidateAll(['/admin', '/'])
  return { success: true }
}
