import db from '../../data/db.json'
import type {
  Category,
  Event as MallEvent,
  JobApplication,
  LeasingInquiry,
  Premise,
  Store,
  Vacancy,
} from '@/types'

interface RawDb {
  categories: Category[]
  stores: Store[]
  events: MallEvent[]
  vacancies: Vacancy[]
  premises: Premise[]
  leasingInquiries?: LeasingInquiry[]
  jobApplications?: JobApplication[]
}

const raw = db as RawDb

export const categories: Category[] = raw.categories
export const stores: Store[] = raw.stores
export const events: MallEvent[] = raw.events
export const vacancies: Vacancy[] = raw.vacancies
export const premises: Premise[] = raw.premises
export const leasingInquiries: LeasingInquiry[] = raw.leasingInquiries ?? []
export const jobApplications: JobApplication[] = raw.jobApplications ?? []
