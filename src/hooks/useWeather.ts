import { useState, useEffect } from 'react'

export type WeatherState = 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'windy'

export interface WeatherInfo {
  weather: WeatherState
  temperature: number | null
  windspeed: number | null
  winddirection: number | null
  isWindy: boolean
  isAutumn: boolean
  season: 'spring' | 'summer' | 'autumn' | 'winter'
  loading: boolean
}

function resolveSeason(month: number): WeatherInfo['season'] {
  if (month >= 2 && month <= 4) return 'spring'
  if (month >= 5 && month <= 7) return 'summer'
  if (month >= 8 && month <= 10) return 'autumn'
  return 'winter'
}

export function useWeather(): WeatherInfo {
  const [weather, setWeather] = useState<WeatherState>('cloudy')
  const [temperature, setTemperature] = useState<number | null>(null)
  const [windspeed, setWindspeed] = useState<number | null>(null)
  const [winddirection, setWinddirection] = useState<number | null>(null)
  const [isWindy, setIsWindy] = useState(false)
  const [loading, setLoading] = useState(true)

  const season = resolveSeason(new Date().getMonth())
  const isAutumn = season === 'autumn'

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const res = await fetch('/api/weather', { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        if (!active || !data) return

        const speed = typeof data.windspeed === 'number' ? data.windspeed : null
        const windy = speed !== null && speed >= 18

        setTemperature(typeof data.temperature === 'number' ? data.temperature : null)
        setWindspeed(speed)
        setWinddirection(typeof data.winddirection === 'number' ? data.winddirection : null)
        setIsWindy(windy)
        setWeather(data.weather || 'cloudy')
      } catch (err) {
        console.warn('Weather request failed:', err)
        if (active) setWeather('cloudy')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  return {
    weather,
    temperature,
    windspeed,
    winddirection,
    isWindy,
    isAutumn,
    season,
    loading,
  }
}
