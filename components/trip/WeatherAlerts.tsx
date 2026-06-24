'use client'
import { useWeather } from '@/hooks/useWeather'

export default function WeatherAlerts({ destination, startDate, endDate }: {
  destination: string
  startDate: string
  endDate: string
}) {
  const { alerts, loading } = useWeather(destination, startDate, endDate)
  if (loading || alerts.length === 0) return null

  return (
    <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2">
      <p className="text-sm font-semibold text-amber-800">Weather heads-up for your trip</p>
      {alerts.map((alert, i) => (
        <div key={i} className="flex items-start gap-2 text-sm text-amber-700">
          <span className="text-base">{alert.icon}</span>
          <div>
            <span className="font-medium">{new Date(alert.day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            {' — '}{alert.condition}. {alert.suggestion}.
          </div>
        </div>
      ))}
    </div>
  )
}
