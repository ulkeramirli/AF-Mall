'use client'

import React, { createContext, useContext, useSyncExternalStore } from 'react'

export type Language = 'AZ' | 'EN' | 'RU'

interface LanguageContextType {
  lang: Language
  setLang: (lang: Language) => void
}

const STORAGE_KEY = 'site_lang'
const LANG_EVENT = 'afmall:lang-change'
const VALID_LANGS: readonly Language[] = ['AZ', 'EN', 'RU']

export const LanguageContext = createContext<LanguageContextType>({
  lang: 'AZ',
  setLang: () => {},
})

function subscribe(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange)
  window.addEventListener(LANG_EVENT, onStoreChange)
  return () => {
    window.removeEventListener('storage', onStoreChange)
    window.removeEventListener(LANG_EVENT, onStoreChange)
  }
}

function getSnapshot(): Language {
  const saved = localStorage.getItem(STORAGE_KEY) as Language | null
  return saved && VALID_LANGS.includes(saved) ? saved : 'AZ'
}

function getServerSnapshot(): Language {
  return 'AZ'
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const setLang = (newLang: Language) => {
    localStorage.setItem(STORAGE_KEY, newLang)
    window.dispatchEvent(new Event(LANG_EVENT))
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
