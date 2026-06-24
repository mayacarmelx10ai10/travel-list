'use client'
import Link from 'next/link'
import { Lock, X } from 'lucide-react'
import { useEffect } from 'react'

interface Props {
  feature: string
  description: string
  onClose?: () => void
}

export default function UpgradePrompt({ feature, description, onClose }: Props) {
  // Close on Escape
  useEffect(() => {
    function handler(e: KeyboardEvent) { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 bg-black/30 backdrop-blur-[2px] flex items-end sm:items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-sm shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-5 pb-0">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <Lock className="w-5 h-5 text-blue-600" />
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="px-5 pt-3 pb-5">
          <h2 className="text-base font-bold text-gray-900 mb-1">{feature}</h2>
          <p className="text-sm text-gray-500 leading-relaxed mb-5">{description}</p>

          <Link
            href="/auth/signup"
            className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm mb-2"
          >
            Create free account
          </Link>
          <Link
            href="/auth/login"
            className="block w-full text-center text-gray-500 hover:text-gray-700 text-sm py-2 transition-colors"
          >
            Already have an account? Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
