'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, X, ShoppingBag, Menu, Home, Map, Briefcase, Building } from 'lucide-react'
import { useLanguage, type Language } from '@/context/LanguageContext'
import { useTranslation } from '@/lib/i18n'
import { motion, AnimatePresence } from 'framer-motion'
import { AfMallLogo } from '@/components/ui/AfMallLogo'

const LANGUAGES: { code: Language; flag: string }[] = [
  { code: 'AZ', flag: 'az' },
  { code: 'EN', flag: 'gb' },
  { code: 'RU', flag: 'ru' },
]

function FlagIcon({ code }: { code: Language }) {
  const flag = LANGUAGES.find(l => l.code === code)?.flag ?? 'az'
  return (
    <Image
      src={`https://flagcdn.com/${flag}.svg`}
      alt={code}
      width={20}
      height={14}
      unoptimized
      className="w-5 h-3.5 object-cover rounded-xs shadow-[0_0_2px_rgba(0,0,0,0.2)]"
    />
  )
}

function LanguageDropdown({
  open,
  activeLang,
  onSelect,
}: {
  open: boolean
  activeLang: Language
  onSelect: (code: Language) => void
}) {
  return (
    <div
      className={`absolute top-[calc(100%+0.5rem)] right-0 bg-white border border-slate-100 shadow-xl rounded-xl overflow-hidden min-w-35 flex flex-col z-50 transition-all duration-200 origin-top-right ${
        open ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible'
      }`}
    >
      {LANGUAGES.map(item => (
        <button
          key={item.code}
          onClick={() => onSelect(item.code)}
          className={`px-4 py-3 text-sm font-bold text-left transition-colors flex items-center justify-between group ${
            activeLang === item.code
              ? 'text-red-600 bg-red-50/50'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <FlagIcon code={item.code} />
            <span>{item.code}</span>
          </span>
          {activeLang === item.code && <div className="w-1.5 h-1.5 rounded-full bg-red-600" />}
        </button>
      ))}
    </div>
  )
}

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const { lang, setLang } = useLanguage()
  const t = useTranslation(lang).nav

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const toggleMenu = () => setIsMobileMenuOpen(prev => !prev)

  const selectLang = (code: Language) => {
    setLang(code)
    setIsLangDropdownOpen(false)
  }

  const headerClass = scrolled
    ? 'bg-white shadow-lg fixed top-0 w-full z-50'
    : 'bg-white/80 backdrop-blur-md fixed top-0 w-full z-50'
  const textColor = 'text-slate-900'

  const mobileLinks = [
    { href: '/', label: t.home, icon: Home },
    { href: '/stores', label: t.storesAndRestaurants, icon: ShoppingBag },
    { href: '/map', label: t.map, icon: Map },
    { href: '/leasing', label: t.leasing || 'İcarə', icon: Building },
    { href: '/vacancies', label: t.vacancies || 'Vakansiyalar', icon: Briefcase },
  ]

  return (
    <>
      <header
        className={`${headerClass} transition-all duration-300 h-16 md:h-20 flex items-center border-b border-sky-100/70`}
      >
        <div
          className="absolute inset-x-0 top-0 h-[2px] bg-linear-to-r from-red-600/80 via-amber-400/90 to-red-600/80 pointer-events-none"
          aria-hidden="true"
        />
        <div className="container mx-auto px-6 md:px-12 flex items-center justify-between">
          <div className="shrink-0 z-50">
            <Link href="/" className="flex items-center group py-1">
              <AfMallLogo
                variant="dark"
                className="h-10 md:h-12 w-auto transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
          </div>

          <div
            className={`hidden lg:flex items-center gap-4 xl:gap-6 font-semibold ${textColor} text-sm xl:text-base whitespace-nowrap`}
          >
            <Link href="/" className="hover:text-red-600 transition-colors">
              {t.home}
            </Link>
            <Link href="/stores" className="hover:text-red-600 transition-colors">
              {t.storesAndRestaurants}
            </Link>
            <Link href="/map" className="hover:text-red-600 transition-colors">
              {t.map}
            </Link>
            <Link href="/leasing" className="hover:text-red-600 transition-colors flex items-center gap-1.5">
              {t.leasing || 'İcarə'}
            </Link>
            <Link href="/vacancies" className="hover:text-red-600 transition-colors flex items-center gap-1.5">
              {t.vacancies || 'Vakansiyalar'}
            </Link>
          </div>

          <div className={`hidden lg:flex items-center gap-6 text-sm font-semibold ${textColor}`}>
            <Link href="/stores" className="flex items-center gap-2 hover:text-red-600 transition-colors">
              <Search className="w-5 h-5" />
            </Link>

            <div className="relative" onMouseLeave={() => setIsLangDropdownOpen(false)}>
              <div
                className="flex items-center gap-2 hover:text-red-600 transition-colors cursor-pointer border-l border-slate-200 pl-6 ml-2 py-4 -my-4"
                onMouseEnter={() => setIsLangDropdownOpen(true)}
              >
                <FlagIcon code={lang} />
                <span className="font-bold">{lang}</span>
              </div>

              {/* Keep pointer hover active across the gap between trigger and dropdown */}
              <div className={`absolute top-full right-0 w-full h-4 ${isLangDropdownOpen ? 'block' : 'hidden'}`} />
              <LanguageDropdown open={isLangDropdownOpen} activeLang={lang} onSelect={selectLang} />
            </div>
          </div>

          <div className="flex lg:hidden items-center gap-2 z-50">
            <div className="relative">
              <button
                onClick={() => setIsLangDropdownOpen(prev => !prev)}
                className={`flex items-center gap-2 p-2 font-bold ${isMobileMenuOpen ? 'text-slate-900' : textColor}`}
              >
                <FlagIcon code={lang} />
                {lang}
              </button>
              <LanguageDropdown open={isLangDropdownOpen} activeLang={lang} onSelect={selectLang} />
            </div>

            <button
              className="flex items-center justify-center p-2 focus:outline-none transition-transform"
              onClick={toggleMenu}
            >
              <div
                className={`w-10 h-10 flex items-center justify-center transition-colors ${
                  isMobileMenuOpen ? 'text-slate-900' : textColor
                }`}
              >
                {isMobileMenuOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Kept outside <header> so backdrop-blur doesn't trap fixed positioning */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed inset-0 bg-white z-45 flex flex-col pt-24 px-6 pb-8 overflow-y-auto"
          >
            <form action="/stores" method="GET" onSubmit={() => setIsMobileMenuOpen(false)} className="relative mb-8 mt-4">
              <input
                type="text"
                name="q"
                placeholder={`${t.search}...`}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 pl-11 outline-none focus:border-red-600 transition-colors"
              />
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
            </form>

            <div className="flex flex-col text-lg font-medium text-slate-800 divide-y divide-slate-100">
              {mobileLinks.map((link, i) => {
                const Icon = link.icon
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.05 }}
                  >
                    <Link
                      href={link.href}
                      onClick={toggleMenu}
                      className="flex items-center gap-4 py-3.5 hover:text-red-600 transition-colors group"
                    >
                      <div className="w-9 h-9 rounded-full bg-slate-50 group-hover:bg-red-50 flex items-center justify-center shrink-0 transition-colors">
                        <Icon className="w-4 h-4 text-slate-500 group-hover:text-red-600 transition-colors" />
                      </div>
                      <span>{link.label}</span>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
