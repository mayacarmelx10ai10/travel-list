'use client'
import { useEffect, useState } from 'react'

interface WeatherAlert {
  day: string
  condition: string
  suggestion: string
  icon: string
}

export function useWeather(destination: string, startDate: string, endDate: string) {
  const [alerts, setAlerts] = useState<WeatherAlert[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!destination || !startDate) return
    const today = new Date()
    const start = new Date(startDate)
    const daysUntil = Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    if (daysUntil > 16 || daysUntil < 0) return

    async function fetchWeather() {
      setLoading(true)
      try {
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=en&format=json`
        )
        const geoData = await geoRes.json()
        if (!geoData.results?.length) return

        const { latitude, longitude } = geoData.results[0]
        const end = new Date(endDate || startDate)
        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weathercode,precipitation_sum,temperature_2m_max,temperature_2m_min&timezone=auto&start_date=${startDate}&end_date=${endDate}`
        )
        const weatherData = await weatherRes.json()
        const newAlerts: WeatherAlert[] = []

        weatherData.daily?.weathercode?.forEach((code: number, i: number) => {
          const date = weatherData.daily.time[i]
          const maxTemp = weatherData.daily.temperature_2m_max[i]
          const minTemp = weatherData.daily.temperature_2m_min[i]
          const precip = weatherData.daily.precipitation_sum[i]

          if (code >= 51 && code <= 67) {
            newAlerts.push({ day: date, condition: 'Rain expected', suggestion: 'Pack an umbrella and waterproof jacket', icon: '🌧️' })
          } else if (code >= 71 && code <= 77) {
            newAlerts.push({ day: date, condition: 'Snow expected', suggestion: 'Pack warm layers, boots, and gloves', icon: '❄️' })
          } else if (code >= 95) {
            newAlerts.push({ day: date, condition: 'Thunderstorms possible', suggestion: 'Pack a rain poncho and keep electronics protected', icon: '⛈️' })
          } else if (maxTemp > 30) {
            newAlerts.push({ day: date, condition: `Hot day (${Math.round(maxTemp)}°C)`, suggestion: 'Pack sunscreen, a hat, and plenty of water', icon: '☀️' })
          } else if (minTemp < 5) {
            newAlerts.push({ day: date, condition: `Cold night (${Math.round(minTemp)}°C)`, suggestion: 'Pack a warm jacket and thermal layers', icon: '🧥' })
          }
        })

        setAlerts(newAlerts.slice(0, 3))
      } catch {}
      setLoading(false)
    }

    fetchWeather()
  }, [destination, startDate, endDate])

  return { alerts, loading }
}
