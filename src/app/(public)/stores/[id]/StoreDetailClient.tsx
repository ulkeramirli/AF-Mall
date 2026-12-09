'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { MapPin, ChevronRight, Clock, Phone, Globe, Share2, Check } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { useTranslation } from '@/lib/i18n'
import { useMallData } from '@/hooks/useMallData'
import { ButtonSnow } from '@/components/ui/Snowfall'
import { Store, Category } from '@/types'

interface StoreDetailClientProps {
  initialStore: Store
  initialCategory?: Category
  categories: Category[]
}

function checkIsOpen(hours?: string): boolean | null {
  if (!hours) return null
  const match = hours.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/)
  if (!match) return null

  const now = new Date()
  // Baku local time is UTC+4
  const currentTotal = ((now.getUTCHours() + 4) % 24) * 60 + now.getUTCMinutes()
  const startTotal = parseInt(match[1], 10) * 60 + parseInt(match[2], 10)
  const endTotal = parseInt(match[3], 10) * 60 + parseInt(match[4], 10)

  if (startTotal <= endTotal) {
    return currentTotal >= startTotal && currentTotal < endTotal
  }
  return currentTotal >= startTotal || currentTotal < endTotal
}

function resolveSocialLinks(store: Store) {
  let { instagram, tiktok, website } = store

  // Legacy records occasionally stored space-separated social URLs in website
  if (!instagram && !tiktok && website) {
    const parts = website.split(/\s+/).filter(Boolean)
    for (const part of parts) {
      if (part.includes('instagram.com')) instagram = part
      else if (part.includes('tiktok.com')) tiktok = part
    }
    if (instagram || tiktok) {
      website = parts.find(p => !p.includes('instagram.com') && !p.includes('tiktok.com'))
    }
  }

  const instagramUrl = instagram
    ? instagram.startsWith('http')
      ? instagram
      : `https://instagram.com/${instagram.replace(/^@/, '')}`
    : null
  const igHandle = instagram?.match(/instagram\.com\/([^/?#]+)/)?.[1]
  const displayInstagram = instagram
    ? igHandle
      ? `@${igHandle}`
      : instagram.startsWith('@')
        ? instagram
        : `@${instagram}`
    : null

  const tiktokUrl = tiktok
    ? tiktok.startsWith('http')
      ? tiktok
      : `https://tiktok.com/@${tiktok.replace(/^@/, '')}`
    : null
  const ttHandle = tiktok?.match(/tiktok\.com\/@?([^/?#]+)/)?.[1]
  const displayTikTok = tiktok
    ? ttHandle
      ? `@${ttHandle}`
      : tiktok.startsWith('@')
        ? tiktok
        : `@${tiktok}`
    : null

  const websiteUrl = website
    ? website.startsWith('http')
      ? website
      : `https://${website}`
    : null
  const displayWebsite = website
    ? website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
    : null

  return {
    instagramUrl,
    displayInstagram,
    tiktokUrl,
    displayTikTok,
    websiteUrl,
    displayWebsite,
  }
}

export default function StoreDetailClient({
  initialStore,
  initialCategory,
  categories: initialCategories,
}: StoreDetailClientProps) {
  const { lang } = useLanguage()
  const t = useTranslation(lang)
  const [copied, setCopied] = useState(false)

  const { stores: liveStores, categories: liveCategories } = useMallData()
  const store = liveStores.find(s => s.id === initialStore.id) || initialStore
  const allCategories = liveCategories.length > 0 ? liveCategories : initialCategories
  const category = allCategories.find(c => c.id === store.categoryId) || initialCategory

  const categoryName =
    (t.categories as Record<string, string>)[store.categoryId] ||
    category?.name ||
    'Fashion & Retail'

  const description =
    store.description ||
    (store.slug && (t.storeDescriptions as Record<string, string>)?.[store.slug]) ||
    t.storeDetails.genericDesc.replace('{floor}', store.floor)

  const isOpen = checkIsOpen(store.hours)
  const {
    instagramUrl,
    displayInstagram,
    tiktokUrl,
    displayTikTok,
    websiteUrl,
    displayWebsite,
  } = resolveSocialLinks(store)

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${store.name} - AF Mall`,
          text: description,
          url: window.location.href,
        })
        return
      } catch {
        // Fallback to clipboard
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-32 font-sans">
      <div className="relative w-full h-[50vh] min-h-[420px] bg-slate-900">
        {store.image ? (
          <Image
            src={store.image}
            alt={store.name}
            fill
            className="object-cover opacity-70"
            priority
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-slate-800 to-slate-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/50 to-transparent" />

        <div className="absolute bottom-0 left-0 w-full px-5 py-6 md:p-16">
          <div className="container mx-auto max-w-6xl flex flex-col md:flex-row items-start md:items-end justify-between gap-6 md:gap-8">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-8">
              <div className="w-24 h-24 md:w-44 md:h-44 shrink-0 bg-white rounded-2xl md:rounded-3xl shadow-2xl flex items-center justify-center p-3 overflow-hidden relative border-4 border-white/20 backdrop-blur-md">
                {store.logo ? (
                  <Image
                    src={store.logo}
                    alt={`${store.name} logo`}
                    fill
                    className="object-contain p-3 md:p-4"
                  />
                ) : (
                  <span className="text-4xl md:text-5xl font-black text-slate-300">
                    {store.name[0]}
                  </span>
                )}
              </div>

              <div className="pb-0 md:pb-2">
                <div className="flex flex-wrap items-center gap-1.5 md:gap-2 text-[10px] md:text-xs text-slate-300 mb-2 md:mb-3 tracking-widest uppercase font-semibold">
                  <Link href="/" className="hover:text-white transition-colors">
                    {t.nav.home}
                  </Link>
                  <ChevronRight className="w-3 h-3 md:w-3.5 md:h-3.5" />
                  <Link href="/stores" className="hover:text-white transition-colors">
                    {t.stores.brands}
                  </Link>
                  <ChevronRight className="w-3 h-3 md:w-3.5 md:h-3.5" />
                  <span className="text-red-400 truncate max-w-36 md:max-w-none">{store.name}</span>
                </div>
                <h1 className="text-3xl md:text-6xl font-extrabold text-white drop-shadow-lg mb-2">
                  {store.name}
                </h1>
                <span className="inline-block bg-white/20 backdrop-blur-sm text-white px-3 py-1 md:px-4 md:py-1 rounded-full text-xs md:text-sm font-bold shadow-inner border border-white/20">
                  {categoryName}
                </span>
              </div>
            </div>

            <div className="pb-0 md:pb-2 flex items-center gap-3 md:gap-4 w-full md:w-auto">
              <button
                onClick={handleShare}
                title="Paylaş"
                className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur text-white flex items-center justify-center transition-all border border-white/20 cursor-pointer shrink-0"
              >
                {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Share2 className="w-5 h-5" />}
              </button>
              <Link
                href="/map"
                className="relative bg-red-600 hover:bg-red-700 text-white px-8 py-3.5 rounded-full font-bold transition-all shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 w-full md:w-auto text-sm"
              >
                <ButtonSnow />
                <MapPin className="w-4 h-4" /> {t.storeDetails.viewOnMap}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-12 md:mt-16 max-w-6xl">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          <div className="lg:w-2/3 space-y-8">
            <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-slate-100">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t.storeDetails.about} {store.name}
              </h2>
              <p className="text-slate-600 leading-relaxed text-base md:text-lg whitespace-pre-line mb-8">
                {description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-8">
                <div className="rounded-2xl overflow-hidden aspect-video relative bg-slate-100 shadow-xs">
                  <Image
                    src={
                      store.image ||
                      'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=800&q=80'
                    }
                    alt={`${store.name} interior`}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden aspect-video relative bg-slate-100 shadow-xs">
                  <Image
                    src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80"
                    alt="Store showcase"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:w-1/3">
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/50 border border-slate-100 sticky top-28">
              <h3 className="font-bold text-slate-900 text-xl mb-6 pb-3 border-b border-slate-100">
                {t.storeDetails.storeInfo}
              </h3>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center shrink-0 border border-red-100">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{t.storeDetails.location}</p>
                    <p className="text-slate-600 font-medium text-sm mt-0.5">
                      {t.stores.level} {store.floor}
                      {store.location ? `, ${t.stores.zone} ${store.location}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-slate-50 text-slate-700 rounded-2xl flex items-center justify-center shrink-0 border border-slate-100">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{t.storeDetails.openingHours}</p>
                    <p className="text-slate-600 font-medium text-sm mt-0.5">
                      {store.hours || '10:00 - 22:00'}
                    </p>
                    {isOpen === false ? (
                      <p className="text-xs text-rose-600 font-bold mt-1">
                        {lang === 'AZ'
                          ? 'Hazırda bağlıdır'
                          : lang === 'RU'
                            ? 'Сейчас закрыто'
                            : 'Closed Now'}
                      </p>
                    ) : (
                      <p className="text-xs text-emerald-600 font-bold mt-1">
                        {t.storeDetails.openNow}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-slate-50 text-slate-700 rounded-2xl flex items-center justify-center shrink-0 border border-slate-100">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-slate-900 text-sm">{t.storeDetails.contact}</p>
                    {store.phone ? (
                      <a
                        href={`tel:${store.phone.replace(/[\s()-]/g, '')}`}
                        className="text-slate-600 hover:text-red-600 font-medium text-sm mt-0.5 block transition-colors"
                      >
                        {store.phone}
                      </a>
                    ) : (
                      <p className="text-slate-400 text-sm mt-0.5">—</p>
                    )}
                  </div>
                </div>

                {instagramUrl && (
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-linear-to-tr from-amber-400 via-rose-500 to-purple-600 text-white rounded-2xl flex items-center justify-center shrink-0 shadow-md shadow-pink-500/20">
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                      </svg>
                    </div>
                    <div className="overflow-hidden min-w-0">
                      <p className="font-bold text-slate-900 text-sm">İnstagram</p>
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pink-600 hover:text-pink-700 font-semibold text-sm mt-0.5 block truncate hover:underline"
                      >
                        {displayInstagram || 'Instagram Səhifəsi'}
                      </a>
                    </div>
                  </div>
                )}

                {tiktokUrl && (
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center shrink-0 shadow-md shadow-slate-900/20">
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 2.23-1.13 4.39-2.9 5.61-1.77 1.22-4.08 1.57-6.17 1.01-2.09-.56-3.88-2.07-4.75-4.04-1.2-2.73-.55-6.09 1.63-8.13 1.83-1.7 4.54-2.28 6.79-1.41v4.06c-1.1-.38-2.39-.24-3.33.45-.94.69-1.46 1.84-1.39 3.01.07 1.17.75 2.25 1.77 2.82 1.02.57 2.3.61 3.35.1.13-.06.26-.13.38-.22.12-.09.24-.19.34-.3.1-.11.2-.23.28-.35.08-.12.16-.26.22-.4.06-.14.1-.28.14-.42.04-.14.07-.29.08-.44.01-.15.02-.3.02-.45-.01-5.69-.02-11.38 0-17.07z" />
                      </svg>
                    </div>
                    <div className="overflow-hidden min-w-0">
                      <p className="font-bold text-slate-900 text-sm">TikTok</p>
                      <a
                        href={tiktokUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-900 hover:text-red-600 font-semibold text-sm mt-0.5 block truncate hover:underline"
                      >
                        {displayTikTok || 'TikTok Səhifəsi'}
                      </a>
                    </div>
                  </div>
                )}

                {websiteUrl && displayWebsite && (
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-slate-50 text-slate-700 rounded-2xl flex items-center justify-center shrink-0 border border-slate-100">
                      <Globe className="w-6 h-6" />
                    </div>
                    <div className="overflow-hidden min-w-0">
                      <p className="font-bold text-slate-900 text-sm">{t.storeDetails.website}</p>
                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-red-600 hover:text-red-700 font-semibold text-sm mt-0.5 block truncate hover:underline"
                      >
                        {displayWebsite}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
