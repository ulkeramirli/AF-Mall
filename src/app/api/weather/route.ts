import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export type WeatherState = 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'windy'

interface WeatherPayload {
  weather: WeatherState
  temperature: number | null
  windspeed: number | null
  winddirection: number | null
  description: string | null
  source: 'gismeteo' | 'open-meteo'
}

const GISMETEO_BAKU_URL = 'https://www.gismeteo.ru/weather-baku-5302/'
const OPEN_METEO_BAKU_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=40.3777&longitude=49.892&current_weather=true'

const CACHE_TTL_MS = 10 * 60 * 1000
let cached: { data: WeatherPayload; expiresAt: number } | null = null

function mapGismeteoWeather(
  icon: string,
  description: string,
  windKmh: number | null
): WeatherState {
  const desc = description.toLowerCase()
  const code = icon.toLowerCase()

  if (
    /_s\d|_rs\d/.test(code) ||
    /снег|метель|снегопад|крупа/.test(desc)
  ) {
    return 'snowy'
  }

  if (
    /_r[1-9]|_st/.test(code) ||
    /дожд|ливен|гроз|морос/.test(desc)
  ) {
    return 'rainy'
  }

  if (windKmh !== null && windKmh >= 18) {
    return 'windy'
  }

  if (/_c0|_c1/.test(code) || /ясно|малооблачно/.test(desc)) {
    return 'sunny'
  }

  return 'cloudy'
}

function mapWmoWeather(code: number, windKmh: number | null): WeatherState {
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return 'snowy'
  if ((code >= 51 && code <= 67) || (code >= 95 && code <= 99)) return 'rainy'
  if (windKmh !== null && windKmh >= 18) return 'windy'
  if (code === 0 || code === 1) return 'sunny'
  return 'cloudy'
}

async function fetchFromGismeteo(): Promise<WeatherPayload | null> {
  const res = await fetch(GISMETEO_BAKU_URL, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'ru-RU,ru;q=0.9,en;q=0.8',
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })

  if (!res.ok) return null
  const html = await res.text()

  const cwMatch = html.match(/"cw"\s*:\s*(\{[^}]+\})/)
  if (!cwMatch) return null

  const cw = JSON.parse(cwMatch[1]) as {
    temperature?: number
    icon?: string
    description?: string
  }

  if (typeof cw.temperature !== 'number') return null

  const windMatch = html.match(/class="wind-value wind-speed wind-value-(\d+)"/)
  const windMs = windMatch ? Number(windMatch[1]) : null
  const windKmh = windMs !== null && Number.isFinite(windMs) ? Math.round(windMs * 3.6) : null

  const icon = cw.icon || ''
  const description = cw.description || ''

  return {
    weather: mapGismeteoWeather(icon, description, windKmh),
    temperature: cw.temperature,
    windspeed: windKmh,
    winddirection: null,
    description: description || null,
    source: 'gismeteo',
  }
}

async function fetchFromOpenMeteo(): Promise<WeatherPayload> {
  const res = await fetch(OPEN_METEO_BAKU_URL, {
    cache: 'no-store',
    signal: AbortSignal.timeout(6000),
  })
  const data = await res.json()
  const current = data?.current_weather

  const temp = typeof current?.temperature === 'number' ? current.temperature : null
  const windspeed = typeof current?.windspeed === 'number' ? current.windspeed : null
  const winddirection =
    typeof current?.winddirection === 'number' ? current.winddirection : null
  const code = typeof current?.weathercode === 'number' ? current.weathercode : 3

  return {
    weather: mapWmoWeather(code, windspeed),
    temperature: temp,
    windspeed,
    winddirection,
    description: null,
    source: 'open-meteo',
  }
}

export async function GET() {
  if (cached && Date.now() < cached.expiresAt) {
    return NextResponse.json(cached.data, {
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    })
  }

  try {
    const gismeteo = await fetchFromGismeteo()
    if (gismeteo) {
      cached = { data: gismeteo, expiresAt: Date.now() + CACHE_TTL_MS }
      return NextResponse.json(gismeteo, {
        headers: { 'Cache-Control': 'no-store, max-age=0' },
      })
    }
  } catch (err) {
    console.warn('Gismeteo fetch failed, falling back to Open-Meteo:', err)
  }

  try {
    const fallback = await fetchFromOpenMeteo()
    cached = { data: fallback, expiresAt: Date.now() + CACHE_TTL_MS }
    return NextResponse.json(fallback, {
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    })
  } catch (err) {
    console.error('Weather fallback failed:', err)
    return NextResponse.json(
      {
        weather: 'cloudy',
        temperature: null,
        windspeed: null,
        winddirection: null,
        description: null,
        source: 'open-meteo',
      } satisfies WeatherPayload,
      { status: 200 }
    )
  }
}
