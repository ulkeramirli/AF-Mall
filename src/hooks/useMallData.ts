'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  stores as initialStores,
  categories as initialCategories,
  events as initialEvents,
  vacancies as initialVacancies,
  premises as initialPremises,
} from '@/lib/mockData'
import {
  Store,
  Category,
  Event as MallEvent,
  Vacancy,
  Premise,
  MallSettings,
  LeasingInquiry,
  JobApplication,
} from '@/types'

interface MallDataState {
  stores: Store[]
  categories: Category[]
  events: MallEvent[]
  vacancies: Vacancy[]
  premises: Premise[]
  leasingInquiries: LeasingInquiry[]
  jobApplications: JobApplication[]
  mallInfo: MallSettings | null
}

const INITIAL_STATE: MallDataState = {
  stores: initialStores,
  categories: initialCategories,
  events: initialEvents,
  vacancies: initialVacancies,
  premises: initialPremises,
  leasingInquiries: [],
  jobApplications: [],
  mallInfo: null,
}

async function requestMallData(): Promise<Partial<MallDataState> | null> {
  const res = await fetch('/api/data', { cache: 'no-store' })
  if (!res.ok) return null
  return (await res.json()) as Partial<MallDataState>
}

export function useMallData() {
  const [data, setData] = useState<MallDataState>(INITIAL_STATE)
  const [loading, setLoading] = useState(false)

  const applyPayload = useCallback((payload: Partial<MallDataState>) => {
    setData(prev => ({
      stores: payload.stores ?? prev.stores,
      categories: payload.categories ?? prev.categories,
      events: payload.events ?? prev.events,
      vacancies: payload.vacancies ?? prev.vacancies,
      premises: payload.premises ?? prev.premises,
      leasingInquiries: payload.leasingInquiries ?? prev.leasingInquiries,
      jobApplications: payload.jobApplications ?? prev.jobApplications,
      mallInfo: payload.mallInfo ?? prev.mallInfo,
    }))
  }, [])

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const payload = await requestMallData()
      if (payload) applyPayload(payload)
    } catch (err) {
      console.error('Failed to load mall data:', err)
    } finally {
      setLoading(false)
    }
  }, [applyPayload])

  useEffect(() => {
    let active = true

    requestMallData()
      .then(payload => {
        if (active && payload) applyPayload(payload)
      })
      .catch(err => {
        console.error('Failed to load mall data:', err)
      })

    const onUpdate = () => {
      void fetchData()
    }

    window.addEventListener('mallDataUpdate', onUpdate)
    window.addEventListener('focus', onUpdate)

    return () => {
      active = false
      window.removeEventListener('mallDataUpdate', onUpdate)
      window.removeEventListener('focus', onUpdate)
    }
  }, [applyPayload, fetchData])

  return {
    ...data,
    loading,
    refresh: fetchData,
  }
}
