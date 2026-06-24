'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getGuestTrips } from '@/lib/guestStorage'

const FEATURES = [
  { icon: '📷', title: 'Import from photo', body: "Snap a photo of any list and we'll pull the items out instantly." },
  { icon: '✨', title: 'Smart suggestions', body: 'Tailored packing ideas based on your destination, dates and weather.' },
  { icon: '🌧️', title: 'Weather alerts', body: 'A heads-up when rain, snow or heat is forecast for your trip.' },
  { icon: '👥', title: 'Trip rooms', body: 'Share one live list with your group and never double-pack again.', locked: true },
  { icon: '🤝', title: 'Borrow & lend', body: 'Request what you need from friends, or offer what you can spare.', locked: true },
  { icon: '📈', title: 'Learns over time', body: 'PackPal remembers what you use — and what you always forget.', locked: true },
]

const PEEK_ITEMS: [string, boolean][] = [
  ['Passport', true],
  ['Linen shirts ×3', true],
  ['Sunscreen SPF 50', false],
  ['Power adapter (EU)', false],
]

export default function LandingPage() {
  const [hasLists, setHasLists] = useState(false)

  useEffect(() => {
    setHasLists(getGuestTrips().length > 0)
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div className="pp-landing">
        <div className="pp-land-hero">
          {/* Copy */}
          <div className="pp-land-copy">
            <div className="pp-brandrow">
              <div className="pp-logomark" style={{ width: 40, height: 40 }}>
                <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="7" width="16" height="13" rx="2"/>
                  <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                  <path d="M9 11v5M15 11v5"/>
                </svg>
              </div>
              <span className="pp-wordmark">PackPal</span>
            </div>
            <h1 className="pp-land-h1">
              Pack smart.<br />Forget nothing.
            </h1>
            <p className="pp-land-sub">
              The packing list that learns from your trips, syncs with your group, and tells you when to throw in an umbrella.
            </p>
            <div className="pp-land-cta">
              <Link href="/list" className="pp-btn pp-btn-primary pp-btn-lg">
                {hasLists ? 'New trip' : "Start a list — it's free"}
                <svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
              </Link>
              {hasLists && (
                <Link href="/list" className="pp-btn pp-btn-soft pp-btn-lg">
                  My lists
                </Link>
              )}
              <Link href="/auth/login" className="pp-btn pp-btn-ghost pp-btn-lg">
                Sign in
              </Link>
            </div>
            <div className="pp-land-trust">
              <span className="pp-dot" />
              No account needed to start
            </div>
          </div>

          {/* Peek card */}
          <div className="pp-land-peek" aria-hidden="true">
            <div className="pp-peek-card">
              <div className="pp-peek-head">
                <div className="pp-peek-id">
                  <div className="pp-peek-title">Lisbon getaway</div>
                  <div className="pp-peek-meta">
                    <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-6.5-5.4-6.5-10.5A6.5 6.5 0 0 1 18.5 10.5C18.5 15.6 12 21 12 21Z"/><circle cx="12" cy="10.5" r="2.4"/></svg>
                    Lisbon · Jun 12–15
                  </div>
                </div>
                <span className="pp-peek-weather">
                  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>
                  26°
                </span>
              </div>
              <div className="pp-peek-bar"><span style={{ width: '60%' }} /></div>
              <div className="pp-peek-pct">6 of 10 packed</div>
              <ul className="pp-peek-list">
                {PEEK_ITEMS.map(([label, done]) => (
                  <li key={label} className={done ? 'done' : ''}>
                    <span className="pp-peek-check">
                      {done && (
                        <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>
                      )}
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="pp-features">
          {FEATURES.map((f) => (
            <div className="pp-feature" key={f.title}>
              <div className="pp-feature-icon" style={{ fontSize: 18 }}>{f.icon}</div>
              <div className="pp-feature-title">
                {f.title}
                {f.locked && (
                  <span className="pp-feature-locked">
                    <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
                    Account
                  </span>
                )}
              </div>
              <div className="pp-feature-body">{f.body}</div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div style={{ textAlign: 'center', marginTop: 56 }}>
          <Link href="/list" className="pp-btn pp-btn-primary pp-btn-lg">
            {hasLists ? 'Go to my lists' : 'Start packing now'}
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </Link>
          <p style={{ marginTop: 14, fontSize: 13, color: 'var(--faint)' }}>
            Already have an account?{' '}
            <Link href="/auth/login" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
