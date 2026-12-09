import { categories, events, stores, vacancies } from '@/lib/mockData'
import type { Language } from '@/context/LanguageContext'
import type { Event as MallEvent, Store, Vacancy } from '@/types'

interface AssistantCopy {
  greeting: string
  storeFound: (store: Store, categoryName: string) => string
  events: (items: MallEvent[]) => string
  jobs: (items: Vacancy[]) => string
  leasing: string
  food: string
  fashion: string
  tech: string
  fallback: string
}

const RESPONSES: Record<Language, AssistantCopy> = {
  AZ: {
    greeting:
      'Salam! Mən AF Mall-un rəqəmsal köməkçisiyəm. Sizə ən yaxşı mağaza və restoranları tapmaqda necə kömək edə bilərəm?',
    storeFound: (s, c) =>
      `Bəli, ${s.name} AF Mall-da mövcuddur! Bu ${c} mağazasını ${s.floor}-ci mərtəbədə${s.location ? `, ${s.location} zonasında` : ''} tapa bilərsiniz. Əlavə nəsə axtarırsınız?`,
    events: e =>
      `Bizi çox maraqlı tədbirlər gözləyir: ${e.map(x => x.title).join(', ')}. Tədbirlər səhifəsində tarixlərlə tanış ola bilərsiniz!`,
    jobs: v =>
      `Hazırda aktiv vakansiyalarımız var, məsələn: ${v[0].storeName} mağazasında ${v[0].position}. Karyera səhifəmizə daxil olaraq müraciət edə bilərsiniz.`,
    leasing:
      'İcarəyə verilən ticarət obyektlərimiz mövcuddur. Zəhmət olmasa, ətraflı məlumat üçün İcarə bölməsinə keçin və ya bizimlə əlaqə saxlayın.',
    food:
      'AF Mall-da müxtəlif zövqlərə uyğun kafelər və restoranlar var. Kafe və restoranlarımızda rahat dincələ bilərsiniz.',
    fashion:
      'Moda həvəskarları üçün müxtəlif geyim və aksesuar brendlərimiz mövcuddur. Kataloqa nəzər yetirin!',
    tech:
      'Ən son texnologiyalar və telefonlar üçün 1-ci mərtəbədəki elektronika mağazalarımıza baş çəkməyinizi tövsiyə edirəm.',
    fallback:
      'Təşəkkür edirəm! Sizi daha yaxşı yönləndirmək üçün kataloqumuza nəzər yetirməyi və ya axtardığınız mağazanın adını qeyd etməyinizi xahiş edirəm.',
  },
  EN: {
    greeting:
      'Hello! I am your AF Mall digital assistant. How may I help you find the perfect stores or dining experiences today?',
    storeFound: (s, c) =>
      `Yes, ${s.name} is available at AF Mall! You can find this ${c} store on Floor ${s.floor}${s.location ? `, Zone ${s.location}` : ''}. Is there anything else you are looking for?`,
    events: e =>
      `We have some fantastic events coming up: ${e.map(x => x.title).join(', ')}. Please check our Events page for exact dates!`,
    jobs: v =>
      `We are actively hiring! For instance, there's an opening for a ${v[0].position} at ${v[0].storeName}. Visit our Careers page to apply.`,
    leasing:
      'We offer premium retail and restaurant spaces for lease. Please visit our Leasing page or contact our management for details.',
    food:
      'AF Mall offers a variety of dining experiences and cozy cafes to enjoy during your visit.',
    fashion:
      'For fashion enthusiasts, we feature a curated selection of clothing and accessory brands. Check our directory for the full list!',
    tech:
      'Visit our electronics stores on the 1st floor for the latest phones and gadgets.',
    fallback:
      'Thank you for your message! To assist you better, I recommend exploring our Directory or specifying the brand you are looking for.',
  },
  RU: {
    greeting:
      'Здравствуйте! Я цифровой помощник AF Mall. Как я могу помочь вам найти лучшие магазины или рестораны сегодня?',
    storeFound: (s, c) =>
      `Да, ${s.name} представлен в AF Mall! Вы можете найти этот магазин (${c}) на ${s.floor} этаже${s.location ? `, зона ${s.location}` : ''}. Могу ли я помочь с чем-то еще?`,
    events: e =>
      `У нас ожидаются замечательные события: ${e.map(x => x.title).join(', ')}. Подробное расписание доступно на странице Событий!`,
    jobs: v =>
      `У нас есть открытые вакансии! Например, требуется ${v[0].position} в магазин ${v[0].storeName}. Посетите раздел "Вакансии" для подачи заявки.`,
    leasing:
      'У нас есть премиальные площади для аренды. Пожалуйста, посетите страницу Аренды или свяжитесь с руководством для деталей.',
    food:
      'AF Mall предлагает разнообразие ресторанов и уютных кафе для приятного отдыха.',
    fashion:
      'Для любителей моды у нас представлены бренды одежды и аксессуаров. Загляните в наш каталог!',
    tech:
      'Рекомендую посетить наши магазины электроники на 1-м этаже для ознакомления с новинками техники.',
    fallback:
      'Благодарю за обращение! Для более точного ответа рекомендую заглянуть в наш Каталог или указать название конкретного бренда.',
  },
}

export function getAssistantReply(message: string, lang: Language): string {
  const lower = message.toLowerCase()
  const copy = RESPONSES[lang] || RESPONSES.EN

  if (/(hi|hello|salam|privet|здравствуй|привет|hey)/i.test(lower)) {
    return copy.greeting
  }

  const matchedStore = stores.find(s => lower.includes(s.name.toLowerCase()))
  if (matchedStore) {
    const categoryName =
      categories.find(c => c.id === matchedStore.categoryId)?.name || 'retail'
    return copy.storeFound(matchedStore, categoryName)
  }

  if (/(food|eat|restaurant|coffee|yemək|kafe|еда|кофе|ресторан|drink)/i.test(lower)) {
    return copy.food
  }
  if (/(clothes|fashion|wear|shoes|geyim|paltar|одежда|обувь|мода)/i.test(lower)) {
    return copy.fashion
  }
  if (/(phone|electronics|apple|telefon|elektronika|телефон|техника)/i.test(lower)) {
    return copy.tech
  }
  if (/(event|show|tədbir|konsert|событие|шоу)/i.test(lower)) {
    return copy.events(events)
  }
  if (/(job|career|vacancy|work|iş|vakansiya|работа|вакансия)/i.test(lower)) {
    const activeJobs = vacancies.filter(v => v.status === 'Active')
    if (activeJobs.length > 0) return copy.jobs(activeJobs)
  }
  if (/(rent|lease|premise|space|icarə|obyekt|аренда|помещение)/i.test(lower)) {
    return copy.leasing
  }

  return copy.fallback
}
