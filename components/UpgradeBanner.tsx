'use client'
import { useEffect, useState } from 'react'
import { getDaysSinceFirstVisit } from '@/lib/guestStorage'
import Link from 'next/link'
import { X, Sparkles } from 'lucide-react'

export default function UpgradeBanner() {
  const [show, setShow] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const days = getDaysSinceFirstVisit()
    const wasDismissed = sessionStorage.getItem('upgrade_banner_dismissed')
    if (days >= 2 && !wasDismissed) setShow(true)
  }, [])

  function dismiss() {
    sessionStorage.setItem('upgrade_banner_dismissed', '1')
    setDismissed(true)
  }

  if (!show || dismissed) return null

  return (
    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3 flex items-center gap-3">
      <Sparkles className="w-4 h-4 flex-shrink-0" />
      <p className="text-sm flex-1">
        <span className="font-semibold">Your list is saved locally.</span>{' '}
        Create a free account to sync across devices, share with travel companions, and unlock AI features.
      </p>
      <div className="flex items-center gap-2 flex-shrink-0">
        <Link href="/auth/signup" className="text-xs bg-white text-blue-600 font-semibold px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
          Save my list
        </Link>
        <button onClick={dismiss} className="text-white/70 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
