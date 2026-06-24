'use client'
import { useEffect } from 'react'

// Sets dir="rtl" on <html> when the browser language is Hebrew
export default function DirectionDetector() {
  useEffect(() => {
    const langs = [navigator.language, ...(navigator.languages || [])]
    const isHebrew = langs.some(l => l?.startsWith('he') || l?.startsWith('iw'))
    if (isHebrew) {
      document.documentElement.dir = 'rtl'
      document.documentElement.lang = 'he'
    }
  }, [])
  return null
}
