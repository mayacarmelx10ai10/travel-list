'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  getGuestTrips, createGuestTrip, addItemToGuestTrip, upsertGuestTrip,
  updateGuestItem, deleteGuestItem, reorderAndMoveItem, archiveGuestTrip, deleteGuestTrip,
  getPassesRemaining, usePass, MAX_GUEST_TRIPS,
  type GuestTrip, type GuestItem
} from '@/lib/guestStorage'
import { ITEM_CATEGORIES } from '@/lib/utils'
import UpgradePrompt from '@/components/UpgradePrompt'

type UpgradeGate = { feature: string; description: string } | null
type PanelMode = 'add' | 'suggest' | 'import' | null

const SUGGESTIONS = [
  { name: 'Universal power adapter', cat: 'Electronics', reason: 'International trip' },
  { name: 'Reusable water bottle', cat: 'Essentials', reason: 'Stay hydrated' },
  { name: 'Sunglasses', cat: 'Clothing', reason: 'Sunny forecast' },
  { name: 'Light rain jacket', cat: 'Clothing', reason: 'Chance of showers' },
  { name: 'Portable battery', cat: 'Electronics', reason: 'Long days out' },
  { name: 'Travel insurance docs', cat: 'Documents', reason: 'Recommended' },
  { name: 'Headphones', cat: 'Entertainment', reason: 'For the flight' },
  { name: 'First-aid basics', cat: 'Toiletries', reason: 'Just in case' },
]


// Inline SVG icons
function IcoPlus() { return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg> }
function IcoCheck({ size = 14 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg> }
function IcoTrash() { return <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12"/></svg> }
function IcoChevDown() { return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg> }
function IcoChevUp() { return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M6 15l6-6 6 6"/></svg> }
function IcoX({ size = 17 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg> }
function IcoCamera() { return <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.2"/></svg> }
function IcoWand() { return <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M5 19l9-9M14.5 4.5l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z"/><path d="M6 7l.6 1.2L8 9l-1.4.8L6 11l-.6-1.2L4 9l1.4-.8L6 7Z"/></svg> }
function IcoShare() { return <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="12" r="2.4"/><circle cx="17" cy="6" r="2.4"/><circle cx="17" cy="18" r="2.4"/><path d="M8.2 11l6.6-3.6M8.2 13l6.6 3.6"/></svg> }
function IcoPin() { return <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-6.5-5.4-6.5-10.5A6.5 6.5 0 0 1 18.5 10.5C18.5 15.6 12 21 12 21Z"/><circle cx="12" cy="10.5" r="2.4"/></svg> }
function IcoUser() { return <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/></svg> }
function IcoUsers({ size = 14 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 5.2A3 3 0 0 1 16 11M20.5 19a5.5 5.5 0 0 0-4-5.3"/></svg> }
function IcoSuitcase({ size = 22 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="7" width="16" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M9 11v5M15 11v5"/></svg> }
function IcoArrow() { return <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg> }
function IcoLock() { return <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg> }
function IcoGrip() { return <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="7" r="1"/><circle cx="15" cy="7" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="17" r="1"/><circle cx="15" cy="17" r="1"/></svg> }
function IcoPencil() { return <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg> }
function IcoCart() { return <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg> }
function IcoGatherDot() { return <svg width={10} height={10} viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="6"/></svg> }
function IcoArchive() { return <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9"/><path d="M10 13h4"/></svg> }
function IcoPlane() { return <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21 4 19.5 2.5c-1.5-1.5-3.5-1.5-5 0L11 6 2.8 4.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 6.2 7.3c.3.4.8.5 1.3.3l.5-.3c.4-.2.6-.6.5-1.1z"/></svg> }
function IcoBag() { return <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg> }

// Detect Hebrew characters → use RTL direction for that field
function getDir(text: string): 'rtl' | 'ltr' {
  return /[֐-׿יִ-ﭏ]/.test(text) ? 'rtl' : 'ltr'
}

// ---- Item status options ----
type StatusKey = 'gathered' | 'packed' | 'partly' | 'need_to_buy' | 'borrow'
const STATUS_OPTIONS: { value: StatusKey; label: string; color: string }[] = [
  { value: 'gathered',    label: 'Gathered',      color: '#0f7a52' },
  { value: 'packed',      label: 'Packed',         color: '#0058B3' },
  { value: 'partly',      label: 'Partly packed',  color: '#0a86ab' },
  { value: 'need_to_buy', label: 'Need to buy',    color: '#b5710c' },
  { value: 'borrow',      label: 'Borrow',         color: '#7a4fd0' },
]
function getItemStatusKey(it: GuestItem): StatusKey | null {
  if (it.is_packed) return 'packed'
  if (it.partly) return 'partly'
  if (it.gathered) return 'gathered'
  if (it.need_to_buy) return 'need_to_buy'
  if (it.borrow) return 'borrow'
  return null
}

// ---- Category auto-suggestion ----
const CATEGORY_RULES: { cat: string; keywords: string[] }[] = [
  { cat: 'Clothing', keywords: ['shirt', 'tshirt', 't-shirt', 'pants', 'trousers', 'jeans', 'shorts', 'dress', 'skirt', 'jacket', 'coat', 'hoodie', 'sweater', 'socks', 'underwear', 'bra', 'shoes', 'boots', 'sandals', 'sneakers', 'heels', 'hat', 'cap', 'beanie', 'scarf', 'gloves', 'swimsuit', 'swimwear', 'bikini', 'trunks', 'flip flop', 'slippers', 'belt', 'tie', 'suit', 'pajamas', 'pyjamas', 'leggings', 'towel', 'robe', 'vest', 'blouse'] },
  { cat: 'Toiletries', keywords: ['sunscreen', 'sunblock', 'spf', 'shampoo', 'conditioner', 'soap', 'body wash', 'toothbrush', 'toothpaste', 'floss', 'deodorant', 'razor', 'shaving', 'lotion', 'moisturizer', 'cream', 'serum', 'makeup', 'mascara', 'lipstick', 'perfume', 'cologne', 'nail', 'cotton', 'tampon', 'pad', 'lip balm', 'face wash', 'toner', 'hair', 'brush', 'comb'] },
  { cat: 'Electronics', keywords: ['phone', 'charger', 'cable', 'laptop', 'tablet', 'ipad', 'camera', 'headphones', 'earphones', 'airpods', 'adapter', 'converter', 'power bank', 'powerbank', 'battery', 'kindle', 'reader', 'watch', 'smartwatch', 'speaker', 'usb', 'hdmi', 'mouse', 'keyboard'] },
  { cat: 'Documents', keywords: ['passport', 'id', 'visa', 'ticket', 'boarding', 'insurance', 'license', 'driving', 'itinerary', 'reservation', 'booking', 'voucher', 'card', 'permit'] },
  { cat: 'Medications', keywords: ['medicine', 'medication', 'pill', 'tablet', 'capsule', 'inhaler', 'epipen', 'allergy', 'antibiotic', 'painkiller', 'ibuprofen', 'aspirin', 'vitamin', 'supplement', 'bandage', 'plaster', 'first aid', 'antiseptic', 'prescription', 'drops', 'spray', 'cream'] },
  { cat: 'Sports & Outdoors', keywords: ['backpack', 'bag', 'hiking', 'trekking', 'tent', 'sleeping bag', 'water bottle', 'bottle', 'flask', 'snorkel', 'goggles', 'fins', 'wetsuit', 'life jacket', 'sunglasses', 'map', 'compass', 'torch', 'flashlight', 'lighter', 'matches', 'rope', 'bike', 'helmet', 'ski', 'snowboard', 'poles'] },
  { cat: 'Entertainment', keywords: ['book', 'novel', 'magazine', 'game', 'cards', 'puzzle', 'headphones', 'earphones', 'music', 'podcast', 'journal', 'notebook', 'diary', 'pen', 'pencil', 'drawing', 'toy', 'kindle'] },
  { cat: 'Food & Snacks', keywords: ['snack', 'food', 'sandwich', 'fruit', 'chocolate', 'bar', 'nuts', 'chips', 'crackers', 'water', 'juice', 'coffee', 'tea', 'breakfast', 'lunch', 'dinner', 'meal', 'gum', 'candy', 'protein'] },
  { cat: 'Accessories', keywords: ['sunglasses', 'glasses', 'watch', 'jewelry', 'necklace', 'bracelet', 'ring', 'earring', 'wallet', 'purse', 'bag', 'umbrella', 'lock', 'padlock', 'luggage', 'tag', 'pillow', 'blanket', 'eye mask', 'earplugs'] },
]

function suggestCategory(name: string): string {
  if (!name.trim()) return 'Clothing'
  const lower = name.toLowerCase()
  for (const { cat, keywords } of CATEGORY_RULES) {
    if (keywords.some(kw => lower.includes(kw))) return cat
  }
  return 'Other'
}

// ---- Add Item Panel ----
function AddItemPanel({ onAdd, onClose }: { onAdd: (name: string, cat: string) => void; onClose: () => void }) {
  const [name, setName] = useState('')
  const [cat, setCat] = useState('Clothing')
  const [userPickedCat, setUserPickedCat] = useState(false)
  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => { ref.current?.focus() }, [])

  const handleNameChange = (val: string) => {
    setName(val)
    if (!userPickedCat) {
      const suggested = suggestCategory(val)
      setCat(suggested)
    }
  }

  const handleNameBlur = () => {
    if (name.trim()) {
      const suggested = suggestCategory(name)
      setCat(suggested)
      setUserPickedCat(false)
    }
  }

  const handleCatChange = (val: string) => {
    setCat(val)
    setUserPickedCat(true)
  }

  const add = () => {
    if (!name.trim()) return
    onAdd(name.trim(), cat)
    setName('')
    setUserPickedCat(false)
    ref.current?.focus()
  }

  const suggested = suggestCategory(name)
  const isAutoSuggested = !userPickedCat && name.trim().length > 1 && suggested !== 'Other'

  return (
    <div className="pp-additem">
      <input
        ref={ref} className="pp-input" placeholder="Add an item — e.g. Sunglasses"
        value={name} dir={getDir(name)}
        onChange={e => handleNameChange(e.target.value)}
        onBlur={handleNameBlur}
        onKeyDown={e => { if (e.key === 'Enter') add(); if (e.key === 'Escape') onClose() }}
      />
      <div className="pp-additem-foot">
        <div style={{ flex: 1, position: 'relative' }}>
          <select
            className="pp-input pp-select"
            style={{ width: '100%', borderColor: isAutoSuggested ? 'var(--accent)' : undefined }}
            value={cat}
            onChange={e => handleCatChange(e.target.value)}
          >
            {ITEM_CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          {isAutoSuggested && (
            <span style={{
              position: 'absolute', top: -9, left: 10,
              fontSize: 14, fontWeight: 700, letterSpacing: 0.02,
              color: 'var(--accent)', background: 'var(--surface)',
              padding: '0 4px', pointerEvents: 'none',
            }}>
              suggested
            </span>
          )}
        </div>
        <button className="pp-btn pp-btn-primary" onClick={add} disabled={!name.trim()}>Add</button>
        <button className="pp-btn pp-btn-ghost" onClick={onClose}>Done</button>
      </div>
    </div>
  )
}

// ---- Suggestions Panel ----
function SuggestionsPanel({ existing, onAdd, onClose, onGated }: { existing: GuestItem[]; onAdd: (name: string, cat: string) => void; onClose: () => void; onGated: () => void }) {
  const [passesLeft] = useState(() => getPassesRemaining('suggestions'))
  const [used, setUsed] = useState(false)

  if (!used && passesLeft === 0) {
    return (
      <div className="pp-suggest">
        <div className="pp-suggest-head">
          <span><IcoWand /> Smart suggestions</span>
          <button className="pp-iconbtn" onClick={onClose}><IcoX /></button>
        </div>
        <div className="pp-gated-info">
          <strong style={{ display: 'block', marginBottom: 6, color: 'var(--ink)' }}>Free passes used</strong>
          Get smart packing suggestions tailored to your destination, weather, and trip duration — free with an account.
        </div>
        <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
          <button className="pp-btn pp-btn-primary" onClick={onGated}>Create free account <IcoArrow /></button>
          <button className="pp-btn pp-btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    )
  }

  const have = new Set(existing.map(i => i.name.toLowerCase()))
  const pool = SUGGESTIONS.filter(s => !have.has(s.name.toLowerCase()))

  const handleAdd = (name: string, cat: string) => {
    if (!used && passesLeft > 0) { usePass('suggestions'); setUsed(true) }
    onAdd(name, cat)
  }

  return (
    <div className="pp-suggest">
      <div className="pp-suggest-head">
        <span><IcoWand /> Smart suggestions</span>
        <button className="pp-iconbtn" onClick={onClose}><IcoX /></button>
      </div>
      {passesLeft > 0 && !used && (
        <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: 'var(--faint)' }}>
          <span style={{ background: 'var(--accent-soft)', color: 'var(--accent)', borderRadius: 999, padding: '2px 8px', fontWeight: 700, fontSize: 12 }}>
            {passesLeft} free {passesLeft === 1 ? 'pass' : 'passes'}
          </span>
          remaining
        </div>
      )}
      {pool.length === 0 ? (
        <div className="pp-suggest-empty">You&apos;ve added everything we&apos;d suggest. Nice.</div>
      ) : (
        <div className="pp-suggest-grid">
          {pool.map(s => (
            <button key={s.name} className="pp-suggest-chip" onClick={() => handleAdd(s.name, s.cat)}>
              <span className="pp-suggest-plus"><IcoPlus /></span>
              <span className="pp-suggest-txt">
                <span className="pp-suggest-name">{s.name}</span>
                <span className="pp-suggest-reason">{s.reason}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ---- Import Photo Panel ----
function ImportPhotoPanel({ onAdd, onClose, onGated }: { onAdd: (name: string, cat: string) => void; onClose: () => void; onGated: () => void }) {
  const [passesLeft] = useState(() => getPassesRemaining('import'))
  const [phase, setPhase] = useState<'pick' | 'scanning' | 'review' | 'error'>('pick')
  const [preview, setPreview] = useState<string | null>(null)
  const [rows, setRows] = useState<{ name: string; cat: string; sel: boolean }[]>([])
  const [errorMsg, setErrorMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  if (passesLeft === 0) {
    return (
      <div className="pp-import">
        <div className="pp-import-head">
          <span><IcoCamera /> Import from photo</span>
          <button className="pp-iconbtn" onClick={onClose}><IcoX /></button>
        </div>
        <div className="pp-gated-info">
          <strong style={{ display: 'block', marginBottom: 6, color: 'var(--ink)' }}>Free passes used</strong>
          Snap a photo of any packing list and we&apos;ll extract all items automatically — free with an account.
        </div>
        <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
          <button className="pp-btn pp-btn-primary" onClick={onGated}>Create free account <IcoArrow /></button>
          <button className="pp-btn pp-btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    )
  }

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    usePass('import')

    const reader = new FileReader()
    reader.onload = async () => {
      const dataUrl = reader.result as string
      setPreview(dataUrl)
      setPhase('scanning')

      try {
        // Strip the data URL prefix to get raw base64
        const base64 = dataUrl.split(',')[1]
        const mediaType = f.type || 'image/jpeg'

        const res = await fetch('/api/import-photo-guest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ base64, mediaType }),
        })

        const data = await res.json()

        if (!res.ok || !data.items) {
          throw new Error(data.error || 'Could not read the image')
        }

        if (data.items.length === 0) {
          setErrorMsg("We couldn't find any packing items in this image. Try a clearer photo of a list.")
          setPhase('error')
          return
        }

        setRows(data.items.map((item: { name: string; cat: string }) => ({ ...item, sel: true })))
        setPhase('review')
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
        setPhase('error')
      }
    }
    reader.readAsDataURL(f)
  }

  const toggle = (i: number) => setRows(r => r.map((x, j) => j === i ? { ...x, sel: !x.sel } : x))
  const confirm = () => { rows.filter(r => r.sel).forEach(r => onAdd(r.name, r.cat)); onClose() }
  const selCount = rows.filter(r => r.sel).length

  return (
    <div className="pp-import">
      <div className="pp-import-head">
        <span><IcoCamera /> Import from photo</span>
        <button className="pp-iconbtn" onClick={onClose}><IcoX /></button>
      </div>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
      {phase === 'pick' && (
        <button className="pp-dropzone" onClick={() => fileRef.current?.click()}>
          <span className="pp-drop-icon"><IcoCamera /></span>
          <span className="pp-drop-title">Upload a photo of a list</span>
          <span className="pp-drop-sub">Snap a handwritten list, a screenshot, or a printout — tap to choose a file.</span>
          <span className="pp-btn pp-btn-primary" style={{ marginTop: 12, pointerEvents: 'none' }}><IcoPlus /> Choose photo</span>
        </button>
      )}
      {phase === 'scanning' && (
        <div className="pp-scan">
          {preview && <img className="pp-scan-img" src={preview} alt="preview" />}
          <div className="pp-scan-overlay">
            <span className="pp-spinner" />
            <span className="pp-scan-txt">Reading your list…</span>
          </div>
        </div>
      )}
      {phase === 'error' && (
        <div style={{ padding: '16px 0' }}>
          <div style={{ color: '#e0623a', fontWeight: 600, marginBottom: 10 }}>⚠ {errorMsg}</div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="pp-btn pp-btn-soft" onClick={() => { setPhase('pick'); setPreview(null) }}>Try another photo</button>
            <button className="pp-btn pp-btn-ghost" onClick={onClose}>Cancel</button>
          </div>
        </div>
      )}
      {phase === 'review' && (
        <div>
          <div className="pp-review-top">
            {preview && <img className="pp-review-thumb" src={preview} alt="preview" />}
            <div className="pp-review-summary">
              <strong>Found {rows.length} items</strong>
              <span>Untick anything you don&apos;t want, then add them to your list.</span>
            </div>
          </div>
          <div className="pp-review-list">
            {rows.map((r, i) => (
              <button key={i} className={`pp-review-item ${r.sel ? 'on' : ''}`} onClick={() => toggle(i)}>
                <span className="pp-check-sm">{r.sel && <IcoCheck size={13} />}</span>
                <span className="pp-review-name">{r.name}</span>
                <span className="pp-review-cat">{r.cat}</span>
              </button>
            ))}
          </div>
          <div className="pp-review-foot">
            <button className="pp-btn pp-btn-primary" disabled={!selCount} onClick={confirm}>
              Add {selCount} item{selCount === 1 ? '' : 's'}
            </button>
            <button className="pp-btn pp-btn-ghost" onClick={() => { setPhase('pick'); setPreview(null); setRows([]) }}>
              Try another photo
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

type DragState = { itemId: string; fromCat: string } | null

const LOCATION_SUGGESTIONS = ['carry-on', 'checked bag', 'hand luggage', 'backpack', 'handbag', 'personal item']


// ---- Editable Item Row ----
// Status cycle order for tap-to-advance
const STATUS_CYCLE: (StatusKey | null)[] = ['gathered', 'packed', 'partly', 'need_to_buy', 'borrow', null]

const SWIPE_REVEAL = 110

function ItemRow({ it, onUpdate, onDelete, drag, onDragStart, onDragOver, onDrop }: {
  it: GuestItem
  onUpdate: (id: string, changes: Partial<GuestItem>) => void
  onDelete: (id: string) => void
  drag: DragState
  onDragStart: (id: string, cat: string) => void
  onDragOver: (e: React.DragEvent, itemId: string) => void
  onDrop: (targetCat: string, targetItemId: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(it.name)
  const [draftLoc, setDraftLoc] = useState(it.location || '')
  const [showMenu, setShowMenu] = useState(false)
  const [swipeOpen, setSwipeOpen] = useState(false)
  const [swipeDx, setSwipeDx] = useState(0)
  const swipeRef = useRef<{ startX: number; startY: number; active: boolean }>({ startX: 0, startY: 0, active: false })
  const inputRef = useRef<HTMLInputElement>(null)
  const locInputRef = useRef<HTMLInputElement>(null)
  const chevronRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!showMenu) return
    const handler = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !chevronRef.current?.contains(e.target as Node)) {
        setShowMenu(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [showMenu])

  const handleTouchStart = (e: React.TouchEvent) => {
    if (editing || showMenu) return
    swipeRef.current = { startX: e.touches[0].clientX, startY: e.touches[0].clientY, active: true }
    setSwipeDx(0)
  }
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!swipeRef.current.active) return
    const dx = swipeRef.current.startX - e.touches[0].clientX
    const dy = Math.abs(swipeRef.current.startY - e.touches[0].clientY)
    if (dy > 8 && Math.abs(dx) < dy) { swipeRef.current.active = false; return }
    if (dx > 5) e.preventDefault()
    setSwipeDx(Math.max(0, dx))
  }
  const handleTouchEnd = () => {
    swipeRef.current.active = false
    if (swipeDx > SWIPE_REVEAL * 0.4) { setSwipeOpen(true); setSwipeDx(0) }
    else { setSwipeOpen(false); setSwipeDx(0) }
  }

  const statusKey = getItemStatusKey(it)
  const statusOpt = STATUS_OPTIONS.find(o => o.value === statusKey)

  const applyStatus = (key: StatusKey | null) => {
    onUpdate(it.id, {
      is_packed: key === 'packed',
      gathered: key === 'gathered' ? true : undefined,
      partly: key === 'partly' ? true : undefined,
      need_to_buy: key === 'need_to_buy' ? true : undefined,
      borrow: key === 'borrow' ? true : undefined,
    })
    setShowMenu(false)
  }

  const cycleStatus = (e: React.MouseEvent) => {
    e.stopPropagation()
    const idx = STATUS_CYCLE.indexOf(statusKey)
    applyStatus(STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length])
  }

  const startEdit = () => {
    setDraft(it.name); setDraftLoc(it.location || '')
    setEditing(true)
    setTimeout(() => { inputRef.current?.focus(); inputRef.current?.select() }, 0)
  }

  const commit = () => {
    const trimmed = draft.trim()
    if (trimmed) onUpdate(it.id, { name: trimmed, location: draftLoc.trim() || undefined })
    setEditing(false)
  }

  const cancel = () => { setDraft(it.name); setEditing(false) }

  const itemClass = `pp-item${drag?.itemId === it.id ? ' dragging' : ''}${statusKey ? ' has-status' : ''}`

  const swipeOffset = swipeOpen ? -SWIPE_REVEAL : swipeDx > 0 ? -swipeDx : 0

  return (
    <li
      className={itemClass}
      dir={getDir(it.name)}
      style={{
        ...(statusOpt ? { '--c': statusOpt.color } as React.CSSProperties : {}),
        overflow: (swipeOpen || swipeDx > 0) ? 'hidden' : undefined,
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onClick={swipeOpen ? () => setSwipeOpen(false) : undefined}
      draggable={!editing}
      onDragStart={() => onDragStart(it.id, it.category)}
      onDragOver={e => onDragOver(e, it.id)}
      onDrop={() => onDrop(it.category, it.id)}
    >
      {/* Swipe-revealed actions (mobile only — only rendered while gesture is active) */}
      {!editing && (swipeOpen || swipeDx > 0) && (
        <div className="pp-swipe-actions">
          <button className="pp-swipe-btn pp-swipe-btn-edit" onClick={e => { e.stopPropagation(); setSwipeOpen(false); startEdit() }}>
            <IcoPencil /><span>Edit</span>
          </button>
          <button className="pp-swipe-btn pp-swipe-btn-del" onClick={e => { e.stopPropagation(); setSwipeOpen(false); onDelete(it.id) }}>
            <IcoTrash /><span>Delete</span>
          </button>
        </div>
      )}

      {/* Sliding inner content */}
      <div className="pp-item-inner" style={{
        transform: swipeOffset !== 0 ? `translateX(${swipeOffset}px)` : undefined,
        transition: swipeDx > 0 ? 'none' : 'transform .2s ease',
      }}>
        {editing ? (
          <div className="pp-item-edit-panel">
            <input ref={inputRef} className="pp-item-edit-input" value={draft} dir={getDir(draft)}
              aria-label="Item name" onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') cancel() }} />
            <div className="pp-item-edit-row">
              <input ref={locInputRef} className="pp-item-edit-select" style={{ flex: 1 }}
                list="loc-suggestions" placeholder="Location in bag (e.g. carry-on)"
                value={draftLoc} aria-label="Storage location" onChange={e => setDraftLoc(e.target.value)} />
              <datalist id="loc-suggestions">{LOCATION_SUGGESTIONS.map(l => <option key={l} value={l} />)}</datalist>
            </div>
            <div className="pp-item-edit-row">
              <button className="pp-item-btn" style={{ marginLeft: 'auto' }} onClick={commit} aria-label="Save"><IcoCheck size={14} /></button>
              <button className="pp-item-btn" onClick={cancel} aria-label="Cancel"><IcoX size={14} /></button>
            </div>
          </div>
        ) : (
          <>
            {/* Item name */}
            <div className="pp-item-body" onDoubleClick={startEdit}>
              <span className="pp-item-name">
                {it.location && (
                  <span className="pp-loc-badge" onClick={startEdit} role="button" aria-label={`Location: ${it.location}`}>
                    <IcoBag /> {it.location}
                  </span>
                )}
                <span dir={getDir(it.name)} style={{ opacity: statusKey === 'packed' ? 0.45 : 1, textDecoration: statusKey === 'packed' ? 'line-through' : 'none', transition: 'opacity .2s' }}>{it.name}</span>
              </span>
            </div>

            {/* Controls: hover actions (desktop) + split cycle chip */}
            <div className="pp-item-controls" dir="ltr">
              {/* Hover-reveal edit/delete — desktop only, hidden on touch devices */}
              <div className="pp-item-hover-actions">
                <button className="pp-item-btn" onClick={startEdit} title="Edit name" aria-label="Edit name"><IcoPencil /></button>
                <button className="pp-item-btn pp-item-btn-del" onClick={() => onDelete(it.id)} title="Delete" aria-label="Delete item"><IcoTrash /></button>
              </div>

              {/* Split cycle chip: [label+dot tap-to-cycle] [chevron opens menu] */}
              <div className={`pp-cycle${statusKey ? ' has-status' : ''}`}>
                <button
                  className="pp-cycle-chip"
                  onClick={cycleStatus}
                  title="Tap to advance status"
                  aria-label={statusKey ? `Status: ${statusOpt?.label} — tap to change` : 'Set status'}
                >
                  {statusOpt ? (
                    <>
                      <span className="pp-status-dot" style={{ background: statusOpt.color }} />
                      {statusOpt.label}
                    </>
                  ) : (
                    <span style={{ color: 'var(--faint)' }}>···</span>
                  )}
                </button>
                <div style={{ position: 'relative' }}>
                  <button
                    ref={chevronRef}
                    className="pp-cycle-more"
                    onClick={() => setShowMenu(v => !v)}
                    aria-haspopup="listbox"
                    aria-expanded={showMenu}
                    aria-label="Open status menu"
                  >
                    <IcoChevDown />
                  </button>
                  {showMenu && (
                    <div ref={menuRef} className="pp-status-menu" role="listbox"
                      style={document.documentElement.dir === 'rtl' ? { left: 0 } : { right: 0 }}>
                      <button
                        className={`pp-status-menu-item${!statusKey ? ' on' : ''}`}
                        role="option"
                        aria-selected={!statusKey}
                        onClick={() => applyStatus(null)}
                      >
                        <span className="pp-status-dot" style={{ background: 'var(--border-strong)' }} />
                        <span style={{ flex: 1, color: !statusKey ? 'var(--muted)' : 'var(--ink)' }}>No status</span>
                        {!statusKey && <IcoCheck size={14} />}
                      </button>
                      <div className="pp-status-menu-sep" />
                      {STATUS_OPTIONS.map(opt => (
                        <button key={opt.value}
                          className={`pp-status-menu-item${statusKey === opt.value ? ' on' : ''}`}
                          role="option"
                          aria-selected={statusKey === opt.value}
                          onClick={() => applyStatus(opt.value)}
                        >
                          <span className="pp-status-dot" style={{ background: opt.color }} />
                          <span style={{ flex: 1, color: statusKey === opt.value ? opt.color : 'var(--ink)' }}>{opt.label}</span>
                          {statusKey === opt.value && <IcoCheck size={14} />}
                        </button>
                      ))}
                      <div className="pp-status-menu-sep" />
                      <button className="pp-status-menu-item" onClick={() => { setShowMenu(false); startEdit() }}>
                        <IcoPencil />
                        <span style={{ flex: 1 }}>Edit name</span>
                      </button>
                      <button className="pp-status-menu-item pp-status-menu-item-del" onClick={() => { setShowMenu(false); onDelete(it.id) }}>
                        <IcoTrash />
                        <span style={{ flex: 1 }}>Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </li>
  )
}

// ---- Category Block ----
function CategoryBlock({ cat, items, onUpdate, onDelete, onAddToCategory, drag, onDragStart, onDragOver, onDropItem, onDropOnCat }: {
  cat: string
  items: GuestItem[]
  onUpdate: (id: string, changes: Partial<GuestItem>) => void
  onDelete: (id: string) => void
  onAddToCategory: (name: string, cat: string) => void
  drag: DragState
  onDragStart: (id: string, cat: string) => void
  onDragOver: (e: React.DragEvent, itemId: string) => void
  onDropItem: (targetCat: string, targetItemId: string) => void
  onDropOnCat: (targetCat: string) => void
}) {
  const [open, setOpen] = useState(true)
  const [dropTarget, setDropTarget] = useState(false)
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')
  const addInputRef = useRef<HTMLInputElement>(null)
  const packed = items.filter(i => i.is_packed).length
  const allDone = packed === items.length && items.length > 0
  const isFromOtherCat = drag && drag.fromCat !== cat

  const openAdd = (e: React.MouseEvent) => {
    e.stopPropagation()
    setAdding(true)
    setOpen(true)
    setTimeout(() => addInputRef.current?.focus(), 0)
  }

  const commitAdd = () => {
    const trimmed = draft.trim()
    if (trimmed) onAddToCategory(trimmed, cat)
    setDraft('')
    setAdding(false)
  }

  return (
    <div
      className={`pp-cat ${dropTarget && isFromOtherCat ? 'drop-target' : ''}`}
      onDragOver={e => { e.preventDefault(); if (isFromOtherCat) setDropTarget(true) }}
      onDragLeave={() => setDropTarget(false)}
      onDrop={() => { setDropTarget(false); if (isFromOtherCat) onDropOnCat(cat) }}
    >
      <div className="pp-cat-head" dir="ltr">
        {/* Left: collapse + add */}
        <div className="pp-cat-head-left">
          <button className="pp-cat-ctrl-btn" onClick={() => setOpen(!open)} aria-label={open ? 'Collapse' : 'Expand'}>
            {open ? <IcoChevUp /> : <IcoChevDown />}
          </button>
          <button className="pp-cat-ctrl-btn" onClick={openAdd} aria-label={`Add item to ${cat}`}>
            <IcoPlus />
          </button>
        </div>
        {/* Right: count + name */}
        <div className="pp-cat-head-right">
          <span className={`pp-cat-count${allDone ? ' done' : ''}`}>{packed}/{items.length}</span>
          <span className="pp-cat-name">{cat}</span>
        </div>
      </div>
      {open && (
        <ul className="pp-items">
          {items.map(it => (
            <ItemRow
              key={it.id} it={it}
              onUpdate={onUpdate} onDelete={onDelete}
              drag={drag} onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDropItem}
            />
          ))}
        </ul>
      )}
      {adding && (
        <div className="pp-cat-add-row">
          <input
            ref={addInputRef}
            className="pp-cat-add-input"
            placeholder={`Add to ${cat}…`}
            value={draft}
            dir={getDir(draft)}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') commitAdd(); if (e.key === 'Escape') { setAdding(false); setDraft('') } }}
            onBlur={commitAdd}
          />
          <button className="pp-cat-add-btn" disabled={!draft.trim()} onClick={commitAdd} aria-label="add">
            <IcoPlus />
          </button>
        </div>
      )}
    </div>
  )
}

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

const TRIP_KINDS = [
  { value: 'family', label: '👨‍👩‍👧 Family vacation' },
  { value: 'business', label: '💼 Business trip' },
  { value: 'school', label: '🎒 School trip' },
  { value: 'solo', label: '🧳 Solo adventure' },
  { value: 'romantic', label: '❤️ Romantic getaway' },
  { value: 'backpacking', label: '⛺ Backpacking' },
  { value: 'weekend', label: '🏖️ Weekend trip' },
  { value: 'other', label: '✈️ Other' },
]

// ---- Initial suggestions based on trip parameters ----
function getInitialSuggestions(trip: GuestTrip): { name: string; cat: string }[] {
  const dest = (trip.destination || '').toLowerCase()
  const kind = trip.trip_kind || ''
  const month = trip.trip_month || 0
  const days = parseInt(trip.trip_duration || '0') || 0
  const isGroup = trip.type === 'group'

  const pool: { name: string; cat: string }[] = []
  const add = (name: string, cat: string) => pool.push({ name, cat })

  // Essentials — always
  add('Passport / ID', 'Documents'); add('Phone charger', 'Electronics')
  add('Wallet', 'Accessories'); add('Toothbrush & toothpaste', 'Toiletries')
  add('Deodorant', 'Toiletries'); add('Underwear & socks', 'Clothing')
  add('Comfortable shoes', 'Clothing')

  // Beach / warm destination
  const isBeach = /beach|eilat|tel aviv|cancun|miami|hawaii|bali|phuket|ibiza|maldives|caribbean|tropics|red sea/.test(dest)
  const isSummer = month >= 5 && month <= 9
  if (isBeach || isSummer) {
    add('Sunscreen SPF 50+', 'Toiletries'); add('Sunglasses', 'Clothing')
    add('Swimsuit', 'Clothing'); add('Beach towel', 'Clothing')
    add('Sandals', 'Clothing'); add('Hat / cap', 'Clothing')
    add('Water bottle', 'Sports & Outdoors')
  }

  // Cold / winter
  const isCold = /iceland|norway|finland|sweden|alaska|mountains|ski|snow|alps/.test(dest)
  const isWinter = month >= 11 || month <= 2
  if (isCold || isWinter) {
    add('Winter coat', 'Clothing'); add('Gloves', 'Clothing')
    add('Scarf', 'Clothing'); add('Thermal underwear', 'Clothing'); add('Warm boots', 'Clothing')
  }

  // Trip kind
  if (kind === 'business') {
    add('Laptop & charger', 'Electronics'); add('Business cards', 'Documents')
    add('Dress shirt / blouse', 'Clothing'); add('Dress shoes', 'Clothing')
  }
  if (kind === 'school') {
    add('Backpack', 'Sports & Outdoors'); add('Notebook & pen', 'Entertainment')
    add('Snacks', 'Food & Snacks'); add('Water bottle', 'Sports & Outdoors')
  }
  if (kind === 'family') {
    add('Kids\' sunscreen', 'Toiletries'); add('First aid kit', 'Medications')
    add('Snacks for the road', 'Food & Snacks'); add('Kids\' entertainment', 'Entertainment')
    add('Extra clothes', 'Clothing')
  }
  if (kind === 'romantic') {
    add('Nice outfit for dinner', 'Clothing'); add('Perfume / cologne', 'Toiletries')
  }
  if (kind === 'backpacking') {
    add('Large backpack', 'Sports & Outdoors'); add('Travel pillow', 'Accessories')
    add('Padlock', 'Accessories'); add('Quick-dry towel', 'Clothing')
    add('Universal power adapter', 'Electronics'); add('First aid kit', 'Medications')
  }
  if (kind === 'weekend') {
    add('Light bag', 'Accessories'); add('Weekend outfit', 'Clothing')
  }

  // Duration
  if (days >= 7) {
    add('Laundry bag', 'Clothing'); add('Travel-size detergent', 'Toiletries')
    add('Extra outfit', 'Clothing')
  }

  // Toiletries basics
  add('Shampoo & conditioner', 'Toiletries'); add('Moisturizer', 'Toiletries')

  // Group-specific
  if (isGroup) {
    add('Travel games / cards', 'Entertainment'); add('Shared snacks', 'Food & Snacks')
  }

  // Deduplicate by name (case-insensitive)
  const seen = new Set<string>()
  return pool.filter(it => {
    const key = it.name.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key); return true
  })
}

// ---- Initial Suggestions Modal ----
function InitialSuggestionsModal({ trip, onAdd, onSkip }: {
  trip: GuestTrip
  onAdd: (items: { name: string; cat: string }[]) => void
  onSkip: () => void
}) {
  const suggestions = getInitialSuggestions(trip)
  const grouped = ITEM_CATEGORIES.reduce<Record<string, { name: string; cat: string }[]>>((acc, cat) => {
    const catItems = suggestions.filter(s => s.cat === cat)
    if (catItems.length) acc[cat] = catItems
    return acc
  }, {})
  const other = suggestions.filter(s => !ITEM_CATEGORIES.includes(s.cat))
  if (other.length) grouped['Other'] = other

  const [selected, setSelected] = useState<Set<string>>(() => new Set(suggestions.map(s => s.name)))
  const toggle = (name: string) => setSelected(prev => {
    const next = new Set(prev); next.has(name) ? next.delete(name) : next.add(name); return next
  })
  const toggleCat = (catItems: { name: string; cat: string }[]) => {
    const allOn = catItems.every(i => selected.has(i.name))
    setSelected(prev => {
      const next = new Set(prev)
      catItems.forEach(i => allOn ? next.delete(i.name) : next.add(i.name))
      return next
    })
  }

  const context = [
    trip.destination, trip.trip_kind ? TRIP_KINDS.find(k => k.value === trip.trip_kind)?.label.replace(/\p{Emoji}/gu, '').trim() : null,
    trip.trip_month ? ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][trip.trip_month - 1] : null,
    trip.trip_duration ? `${trip.trip_duration} days` : null,
  ].filter(Boolean).join(' · ')

  const selCount = selected.size

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'oklch(0.2 0.06 255 / 0.55)',
      zIndex: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
    }} role="dialog" aria-modal="true" aria-labelledby="isg-title">
      <div style={{
        background: 'var(--surface)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)',
        width: '100%', maxWidth: 540, maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{ padding: '24px 24px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          <h2 id="isg-title" style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--ink)' }}>
            Suggested packing list
          </h2>
          {context && <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>{context}</p>}
          <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--faint)' }}>
            All items are selected — uncheck anything you don&apos;t need.
          </p>
        </div>

        {/* Item list */}
        <div style={{ overflowY: 'auto', flex: 1, padding: '8px 0' }}>
          {Object.entries(grouped).map(([cat, catItems]) => {
            const allOn = catItems.every(i => selected.has(i.name))
            return (
              <div key={cat}>
                {/* Category header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '18px 24px 10px' }}>
                  <button
                    style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', flex: 1, textAlign: 'left', padding: 0 }}
                    onClick={() => toggleCat(catItems)}
                    aria-label={`Toggle all in ${cat}`}
                  >
                    <span style={{ width: 18, height: 18, borderRadius: 5, border: `2px solid ${allOn ? 'var(--accent)' : 'var(--border-strong)'}`, background: allOn ? 'var(--accent)' : 'transparent', display: 'grid', placeItems: 'center', color: '#fff', flexShrink: 0, transition: 'all .12s' }}>
                      {allOn && <IcoCheck size={11} />}
                    </span>
                    <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-0.01em' }}>{cat}</span>
                  </button>
                  <span style={{ fontSize: 14, color: 'var(--faint)', fontWeight: 500 }}>{catItems.filter(i => selected.has(i.name)).length}/{catItems.length}</span>
                </div>
                {/* Items in 2-column grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', paddingBottom: 8 }}>
                  {catItems.map((item) => {
                    const on = selected.has(item.name)
                    return (
                      <button
                        key={item.name}
                        onClick={() => toggle(item.name)}
                        aria-pressed={on}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left',
                          padding: '8px 24px', background: 'none', border: 'none', cursor: 'pointer',
                          transition: 'background .1s',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                      >
                        <span style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${on ? 'var(--accent)' : 'var(--border-strong)'}`, background: on ? 'var(--accent)' : 'transparent', display: 'grid', placeItems: 'center', color: '#fff', flexShrink: 0, transition: 'all .12s' }}>
                          {on && <IcoCheck size={12} />}
                        </span>
                        <span style={{ fontSize: 14.5, fontWeight: 500, color: on ? 'var(--ink)' : 'var(--muted)', transition: 'color .12s', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
                      </button>
                    )
                  })}
                </div>
                <div style={{ height: 1, background: 'var(--border)' }} />
              </div>
            )
          })}
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'center', flexShrink: 0 }}>
          <button
            className="pp-btn pp-btn-primary pp-btn-lg"
            style={{ flex: 1 }}
            disabled={selCount === 0}
            onClick={() => onAdd(suggestions.filter(s => selected.has(s.name)))}
          >
            Add {selCount} item{selCount !== 1 ? 's' : ''} <IcoArrow />
          </button>
          <button className="pp-btn pp-btn-ghost" onClick={onSkip}>Start empty</button>
        </div>
      </div>
    </div>
  )
}

type TripFormData = {
  dest: string; name: string; start: string; end: string
  trip_month?: number; trip_duration?: string; trip_kind?: string
  type: 'individual' | 'group'; members: string[]  // name or email
}

// ---- New Trip Form ----
function NewTripForm({ onCreate, onCancel, isFirst, initialData }: {
  onCreate: (data: TripFormData) => void
  onCancel: () => void
  isFirst: boolean
  initialData?: Partial<TripFormData>
}) {
  const [dest, setDest] = useState(initialData?.dest || '')
  const [name, setName] = useState(initialData?.name || '')
  const [dateMode, setDateMode] = useState<'exact' | 'approx'>(
    initialData?.start ? 'exact' : 'approx'
  )
  const [start, setStart] = useState(initialData?.start || '')
  const [end, setEnd] = useState(initialData?.end || '')
  const [tripMonth, setTripMonth] = useState(initialData?.trip_month?.toString() || '')
  const [tripDays, setTripDays] = useState(initialData?.trip_duration ? initialData.trip_duration : '')
  const [kind, setKind] = useState<'individual' | 'group'>(initialData?.type || 'individual')
  const [tripKind, setTripKind] = useState(initialData?.trip_kind || '')
  const [members, setMembers] = useState<string[]>(initialData?.members || [])
  const [memberInput, setMemberInput] = useState('')
  const [err, setErr] = useState('')
  const firstRef = useRef<HTMLInputElement>(null)

  useEffect(() => { firstRef.current?.focus() }, [])

  const addMember = (val: string) => {
    const trimmed = val.trim()
    if (trimmed && !members.includes(trimmed)) setMembers(m => [...m, trimmed])
    setMemberInput('')
  }

  const submit = () => {
    if (!dest.trim() && !name.trim()) {
      setErr('Add a destination or a trip name to get started.')
      firstRef.current?.focus()
      return
    }
    onCreate({
      dest: dest.trim(), name: name.trim(),
      start: dateMode === 'exact' ? start : '',
      end: dateMode === 'exact' ? end : '',
      trip_month: dateMode === 'approx' && tripMonth ? parseInt(tripMonth) : undefined,
      trip_duration: dateMode === 'approx' && tripDays ? tripDays : undefined,
      trip_kind: tripKind || undefined,
      type: kind, members,
    })
  }

  return (
    <div className="pp-card pp-newtrip" role="form" aria-label={initialData ? 'Edit trip details' : 'Create new trip'}>
      <div className="pp-newtrip-head">
        <h2>{initialData ? 'Edit trip' : 'New trip'}</h2>
      </div>

      {err && <div role="alert" className="pp-err-msg" style={{ marginBottom: 14 }}><span aria-hidden="true">⚠</span> {err}</div>}

      <div className="pp-field-row" style={{ marginBottom: 18 }}>
        <div className="pp-field" style={{ marginBottom: 0 }}>
          <label className="pp-field-label" htmlFor="trip-dest"><IcoPin /> Destination</label>
          <input
            id="trip-dest" ref={firstRef}
            className={`pp-input ${err ? 'pp-input-err' : ''}`}
            placeholder="e.g. Barcelona, Tokyo…"
            value={dest} dir={getDir(dest)}
            onChange={e => { setDest(e.target.value); if (err) setErr('') }}
            onKeyDown={e => e.key === 'Enter' && submit()}
          />
        </div>
        <div className="pp-field" style={{ marginBottom: 0 }}>
          <label className="pp-field-label" htmlFor="trip-name">Trip name</label>
          <input
            id="trip-name"
            className={`pp-input ${err ? 'pp-input-err' : ''}`}
            placeholder={dest ? `Trip to ${dest}` : 'e.g. Summer vacation'}
            value={name} dir={getDir(name)}
            onChange={e => { setName(e.target.value); if (err) setErr('') }}
            onKeyDown={e => e.key === 'Enter' && submit()}
          />
        </div>
      </div>
      <p style={{ fontSize: 14, color: 'var(--faint)', margin: '-10px 0 18px' }}>Enter a destination, a name, or both.</p>

      <div className="pp-field">
        <span className="pp-field-label">Trip type <em>optional</em></span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} role="group" aria-label="Trip type">
          {TRIP_KINDS.map(k => (
            <button
              key={k.value} type="button"
              className={`pp-date-tab ${tripKind === k.value ? 'on' : ''}`}
              aria-pressed={tripKind === k.value}
              onClick={() => setTripKind(tripKind === k.value ? '' : k.value)}
            >{k.label}</button>
          ))}
        </div>
      </div>

      <div className="pp-field">
        <span className="pp-field-label">When?</span>
        <div className="pp-date-toggle" role="group" aria-label="Date entry method">
          <button
            type="button" className={`pp-date-tab ${dateMode === 'approx' ? 'on' : ''}`}
            aria-pressed={dateMode === 'approx'}
            onClick={() => setDateMode('approx')}
          >Approximately</button>
          <button
            type="button" className={`pp-date-tab ${dateMode === 'exact' ? 'on' : ''}`}
            aria-pressed={dateMode === 'exact'}
            onClick={() => setDateMode('exact')}
          >Exact dates</button>
        </div>
        {dateMode === 'approx' ? (
          <div className="pp-field-row" style={{ marginBottom: 0 }}>
            <div className="pp-field" style={{ marginBottom: 0 }}>
              <label className="pp-field-label" htmlFor="trip-month">Month</label>
              <select id="trip-month" className="pp-input pp-select" value={tripMonth} onChange={e => setTripMonth(e.target.value)}>
                <option value="">Not sure</option>
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
              <span className="pp-field-hint">Helps us recommend seasonal gear</span>
            </div>
            <div className="pp-field" style={{ marginBottom: 0 }}>
              <label className="pp-field-label" htmlFor="trip-days">Length (days) <em>optional</em></label>
              <input
                id="trip-days" type="number" min={1} max={365}
                className="pp-input" placeholder="e.g. 7"
                value={tripDays}
                onChange={e => setTripDays(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <div className="pp-field-row" style={{ marginBottom: 0 }}>
            <div className="pp-field" style={{ marginBottom: 0 }}>
              <label className="pp-field-label" htmlFor="trip-start">Start</label>
              <input id="trip-start" type="date" className="pp-input" value={start} onChange={e => setStart(e.target.value)} />
            </div>
            <div className="pp-field" style={{ marginBottom: 0 }}>
              <label className="pp-field-label" htmlFor="trip-end">End</label>
              <input id="trip-end" type="date" className="pp-input" value={end} min={start || undefined} onChange={e => setEnd(e.target.value)} />
            </div>
          </div>
        )}
      </div>

      <div className="pp-field">
        <span className="pp-field-label" id="trip-who-label">Who&apos;s going?</span>
        <div className="pp-seg" role="group" aria-labelledby="trip-who-label">
          <button
            type="button" className={`pp-seg-btn ${kind === 'individual' ? 'on' : ''}`}
            aria-pressed={kind === 'individual'}
            onClick={() => setKind('individual')}
          ><IcoUser /> Just me</button>
          <button
            type="button" className={`pp-seg-btn ${kind === 'group' ? 'on' : ''}`}
            aria-pressed={kind === 'group'}
            onClick={() => setKind('group')}
          ><IcoUsers size={17} /> Group</button>
        </div>
      </div>

      {kind === 'group' && (
        <div className="pp-field">
          <label className="pp-field-label" id="trip-members-label"><IcoUsers size={14} /> People going <em>optional</em></label>
          <div className="pp-members-wrap" role="group" aria-labelledby="trip-members-label" onClick={() => document.getElementById('member-input')?.focus()}>
            {members.map(m => (
              <span key={m} className="pp-member-tag">
                {m}
                <button type="button" onClick={() => setMembers(ms => ms.filter(x => x !== m))} aria-label={`Remove ${m}`}>
                  <IcoX size={10} />
                </button>
              </span>
            ))}
            <input
              id="member-input"
              className="pp-members-input"
              placeholder={members.length === 0 ? 'Name or email, then Enter…' : 'Add another…'}
              value={memberInput}
              aria-label="Add person by name or email"
              onChange={e => setMemberInput(e.target.value)}
              onKeyDown={e => {
                if ((e.key === 'Enter' || e.key === ',') && memberInput.trim()) {
                  e.preventDefault(); addMember(memberInput)
                }
                if (e.key === 'Backspace' && !memberInput && members.length) {
                  setMembers(ms => ms.slice(0, -1))
                }
              }}
              onBlur={() => memberInput.trim() && addMember(memberInput)}
            />
          </div>
          <span className="pp-field-hint">Add by name or email — invite links available once you create an account</span>
        </div>
      )}

      <div className="pp-newtrip-foot">
        <button type="button" className="pp-btn pp-btn-primary pp-btn-lg" style={{ flex: 1 }} onClick={submit}>
          {initialData ? 'Save changes' : 'Start packing'} <IcoArrow />
        </button>
        {(!isFirst || initialData) && (
          <button type="button" className="pp-btn pp-btn-ghost pp-btn-lg" onClick={onCancel}>Cancel</button>
        )}
      </div>
    </div>
  )
}

// ---- Main Page ----
export default function GuestListPage() {
  const router = useRouter()
  const [trips, setTrips] = useState<GuestTrip[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [editingTrip, setEditingTrip] = useState(false)
  const [mode, setMode] = useState<PanelMode>(null)
  const [upgradeGate, setUpgradeGate] = useState<UpgradeGate>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [showUpsell, setShowUpsell] = useState(true)
  const [drag, setDrag] = useState<DragState>(null)
  const [deletingTripId, setDeletingTripId] = useState<string | null>(null)
  const [showArchived, setShowArchived] = useState(false)
  const [suggestTrip, setSuggestTrip] = useState<GuestTrip | null>(null)

  useEffect(() => {
    const stored = getGuestTrips()
    setTrips(stored)
    if (stored.length > 0) {
      setActiveId(stored[stored.length - 1].id)
    } else {
      setCreating(true)
    }
  }, [])

  const refreshTrips = () => {
    const updated = getGuestTrips()
    setTrips(updated)
    return updated
  }

  const flash = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2200)
  }

  function handleCreateTrip(data: TripFormData) {
    if (trips.length >= MAX_GUEST_TRIPS) {
      setUpgradeGate({ feature: 'More trips', description: `Guest mode supports up to ${MAX_GUEST_TRIPS} trips. Create a free account to keep unlimited trips.` })
      return
    }
    const trip = createGuestTrip({
      name: data.name || (data.dest ? `Trip to ${data.dest}` : 'My trip'),
      destination: data.dest,
      start_date: data.start,
      end_date: data.end,
      trip_month: data.trip_month,
      trip_duration: data.trip_duration,
      trip_kind: data.trip_kind,
      type: data.type,
      members: data.members,
    })
    refreshTrips()
    setActiveId(trip.id)
    setCreating(false)
    setMode(null)
    // Only show suggestions when there's enough context to make them useful
    if (trip.destination || trip.trip_month) {
      setSuggestTrip(trip)
    } else {
      flash('Trip created — start packing!')
    }
  }

  function handleEditTrip(data: TripFormData) {
    if (!activeId) return
    const trip = trips.find(t => t.id === activeId)
    if (!trip) return
    upsertGuestTrip({
      ...trip,
      name: data.name || (data.dest ? `Trip to ${data.dest}` : trip.name),
      destination: data.dest,
      start_date: data.start,
      end_date: data.end,
      trip_month: data.trip_month,
      trip_duration: data.trip_duration,
      trip_kind: data.trip_kind,
      type: data.type,
      members: data.members,
    })
    refreshTrips()
    setEditingTrip(false)
    flash('Trip updated!')
  }

  function handleArchiveTrip(id: string) {
    archiveGuestTrip(id)
    const updated = refreshTrips()
    if (activeId === id) {
      const next = updated.find(t => !t.archived && t.id !== id)
      setActiveId(next?.id || null)
      if (!next) setCreating(true)
    }
    flash('Trip archived')
  }

  function handleDeleteTrip(id: string) {
    const trip = trips.find(t => t.id === id)
    if (!trip) return
    if (trip.items.length > 0) { setDeletingTripId(id); return }
    deleteGuestTrip(id)
    const updated = refreshTrips()
    if (activeId === id) {
      const next = updated.find(t => !t.archived && t.id !== id)
      setActiveId(next?.id || null)
      if (!next) setCreating(true)
    }
    flash('Trip deleted')
  }

  function confirmDeleteTrip(id: string) {
    deleteGuestTrip(id)
    const updated = refreshTrips()
    if (activeId === id) {
      const next = updated.find(t => !t.archived && t.id !== id)
      setActiveId(next?.id || null)
      if (!next) setCreating(true)
    }
    setDeletingTripId(null)
    flash('Trip deleted')
  }

  function handleAddItem(name: string, cat: string) {
    if (!activeId) return
    addItemToGuestTrip(activeId, { name, category: cat, quantity: 1, is_packed: false })
    refreshTrips()
    flash(`Added "${name}"`)
  }

  function updateItem(itemId: string, changes: Partial<GuestItem>) {
    if (!activeId) return
    updateGuestItem(activeId, itemId, changes)
    refreshTrips()
  }

  function removeItem(itemId: string) {
    if (!activeId) return
    deleteGuestItem(activeId, itemId)
    refreshTrips()
  }

  function handleDragStart(itemId: string, fromCat: string) {
    setDrag({ itemId, fromCat })
  }

  function handleDragOver(e: React.DragEvent, _itemId: string) {
    e.preventDefault()
  }

  function handleDropOnItem(targetCat: string, targetItemId: string) {
    if (!drag || !activeId) return
    reorderAndMoveItem(activeId, drag.itemId, targetCat, targetItemId)
    refreshTrips()
    setDrag(null)
  }

  function handleDropOnCat(targetCat: string) {
    if (!drag || !activeId) return
    reorderAndMoveItem(activeId, drag.itemId, targetCat)
    refreshTrips()
    setDrag(null)
  }

  const activeTrip = trips.find(t => t.id === activeId) || null
  const items = activeTrip?.items || []
  const packed = items.filter(i => i.is_packed).length
  const gathered = items.filter(i => i.gathered && !i.is_packed).length
  const pct = items.length ? Math.round((packed / items.length) * 100) : 0

  const grouped = ITEM_CATEGORIES.reduce<Record<string, GuestItem[]>>((acc, cat) => {
    const catItems = items.filter(i => i.category === cat)
    if (catItems.length > 0) acc[cat] = catItems
    return acc
  }, {})
  const uncategorized = items.filter(i => !ITEM_CATEGORIES.includes(i.category))
  if (uncategorized.length > 0) grouped['Other'] = [...(grouped['Other'] || []), ...uncategorized]

  const formatWhen = (trip: GuestTrip): string | null => {
    if (trip.start_date || trip.end_date) {
      const opt: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }
      try {
        const s = trip.start_date ? new Date(trip.start_date + 'T00:00').toLocaleDateString('en-US', opt) : ''
        const e = trip.end_date ? new Date(trip.end_date + 'T00:00').toLocaleDateString('en-US', opt) : ''
        if (s && e) return `${s} – ${e}`
        return s || e
      } catch { return null }
    }
    if (trip.trip_month) {
      const monthName = MONTHS[trip.trip_month - 1]
      if (trip.trip_duration) return `${monthName} · ${trip.trip_duration} days`
      return monthName
    }
    return null
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {upgradeGate && (
        <UpgradePrompt feature={upgradeGate.feature} description={upgradeGate.description} onClose={() => setUpgradeGate(null)} />
      )}

      {/* Top bar */}
      <header className="pp-topbar">
        <Link href="/" className="pp-brand">
          <div className="pp-logomark" style={{ width: 30, height: 30 }}>
            <IcoSuitcase size={17} />
          </div>
          <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--ink)' }}>PackPal</span>
        </Link>
        <div className="pp-topbar-actions">
          <button
            className="pp-btn pp-btn-ghost"
            onClick={() => setUpgradeGate({ feature: 'Share your list', description: 'Share your packing list with travel companions and sync in real time.' })}
          >
            <IcoShare /> Share
          </button>
          <button className="pp-btn pp-btn-soft" onClick={() => router.push('/auth/signup')}>
            Save list <IcoArrow />
          </button>
        </div>
      </header>

      <div className="pp-shell-body">
        {/* Sidebar */}
        <aside className="pp-sidebar">
          <button
            className={`pp-newtrip-btn ${creating ? 'on' : ''}`}
            aria-label="Create new trip"
            onClick={() => {
              if (trips.length >= MAX_GUEST_TRIPS) {
                setUpgradeGate({ feature: 'More trips', description: `Guest mode supports up to ${MAX_GUEST_TRIPS} trips. Create a free account to keep unlimited trips.` })
                return
              }
              setCreating(true); setMode(null); setEditingTrip(false)
            }}
          >
            <IcoPlus /> New trip
          </button>
          <div className="pp-sidebar-head">
            <span>Your trips</span>
            <span className="pp-saved-locally-badge" title="Lists are saved in this browser — no account needed">💾 Saved locally</span>
          </div>
          <nav className="pp-triplist">
            {[...trips]
              .filter(t => !t.archived)
              .sort((a, b) => {
                const aDone = a.items.length > 0 && a.items.every(i => i.is_packed)
                const bDone = b.items.length > 0 && b.items.every(i => i.is_packed)
                if (aDone !== bDone) return aDone ? 1 : -1
                return b.created_at.localeCompare(a.created_at)
              })
              .map(tr => {
              const p = tr.items.filter(i => i.is_packed).length
              const done = tr.items.length > 0 && p === tr.items.length
              return (
                <div key={tr.id} style={{ position: 'relative' }}>
                  {deletingTripId === tr.id ? (
                    <div className="pp-triprow-confirm">
                      <span className="pp-triprow-confirm-msg">Delete {tr.items.length} items too?</span>
                      <button className="pp-btn pp-btn-ghost" style={{ padding: '3px 8px', fontSize: 12 }} onClick={() => { handleArchiveTrip(tr.id); setDeletingTripId(null) }}>Archive</button>
                      <button className="pp-btn" style={{ padding: '3px 8px', fontSize: 14, color: '#e0623a', border: '1px solid #e0623a', borderRadius: 7, background: 'none', cursor: 'pointer' }} onClick={() => confirmDeleteTrip(tr.id)}>Delete</button>
                      <button className="pp-item-btn" onClick={() => setDeletingTripId(null)} aria-label="Cancel"><IcoX size={13} /></button>
                    </div>
                  ) : null}
                  <div
                    className={`pp-triprow ${tr.id === activeId && !creating ? 'on' : ''} ${done ? 'done' : ''}`}
                    role="button" tabIndex={0}
                    onClick={() => { setActiveId(tr.id); setCreating(false); setMode(null) }}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { setActiveId(tr.id); setCreating(false); setMode(null) }}}
                  >
                    <span className="pp-triprow-icon">
                      {done ? <IcoCheck size={14} /> : tr.type === 'group' ? <IcoUsers /> : <IcoPin />}
                    </span>
                    <span className="pp-triprow-txt">
                      <span className="pp-triprow-name">{tr.name}</span>
                      <span className="pp-triprow-meta">{tr.destination} · {p}/{tr.items.length} packed</span>
                    </span>
                    {done && <span className="pp-triprow-done-badge">Done</span>}
                    <div className="pp-triprow-actions" onClick={e => e.stopPropagation()}>
                      <button className="pp-triprow-act-btn" onClick={() => handleArchiveTrip(tr.id)} title="Archive trip" aria-label="Archive trip"><IcoArchive /></button>
                      <button className="pp-triprow-act-btn del" onClick={() => handleDeleteTrip(tr.id)} title="Delete trip" aria-label="Delete trip"><IcoTrash /></button>
                    </div>
                  </div>
                </div>
              )
            })}
            {/* Archived trips */}
            {trips.some(t => t.archived) && (
              <>
                <button className="pp-archived-head" onClick={() => setShowArchived(v => !v)}>
                  {showArchived ? <IcoChevUp /> : <IcoChevDown />}
                  Archived ({trips.filter(t => t.archived).length})
                </button>
                {showArchived && trips.filter(t => t.archived).map(tr => {
                  const p = tr.items.filter(i => i.is_packed).length
                  return (
                    <div
                      key={tr.id}
                      className={`pp-triprow archived ${tr.id === activeId && !creating ? 'on' : ''}`}
                      role="button" tabIndex={0}
                      onClick={() => { setActiveId(tr.id); setCreating(false); setMode(null) }}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { setActiveId(tr.id); setCreating(false); setMode(null) }}}
                    >
                      <span className="pp-triprow-icon"><IcoArchive /></span>
                      <span className="pp-triprow-txt">
                        <span className="pp-triprow-name">{tr.name}</span>
                        <span className="pp-triprow-meta">{p}/{tr.items.length} packed</span>
                      </span>
                      <div className="pp-triprow-actions" onClick={e => e.stopPropagation()}>
                        <button className="pp-triprow-act-btn del" onClick={() => confirmDeleteTrip(tr.id)} title="Delete archived trip" aria-label="Delete"><IcoTrash /></button>
                      </div>
                    </div>
                  )
                })}
              </>
            )}
          </nav>
        </aside>

        {/* Main content */}
        <main className="pp-main">
          {creating ? (
            <NewTripForm
              onCreate={handleCreateTrip}
              onCancel={() => setCreating(false)}
              isFirst={trips.length === 0}
            />
          ) : activeTrip ? (
            <div className="pp-list">
              {/* Trip header */}
              {editingTrip ? (
                <NewTripForm
                  initialData={{
                    dest: activeTrip.destination, name: activeTrip.name,
                    start: activeTrip.start_date, end: activeTrip.end_date,
                    trip_month: activeTrip.trip_month, trip_duration: activeTrip.trip_duration,
                    trip_kind: activeTrip.trip_kind,
                    type: activeTrip.type, members: activeTrip.members || [],
                  }}
                  onCreate={handleEditTrip}
                  onCancel={() => setEditingTrip(false)}
                  isFirst={false}
                />
              ) : (
              <div className="pp-trip-head">
                <div className="pp-trip-id">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h2 style={{ margin: 0 }}>{activeTrip.name}</h2>
                    <button
                      className="pp-item-btn" style={{ opacity: 0.6 }}
                      onClick={() => setEditingTrip(true)}
                      aria-label="Edit trip details"
                      title="Edit trip details"
                    ><IcoPencil /></button>
                  </div>
                  <div className="pp-trip-meta">
                    {activeTrip.destination && <span><IcoPin /> {activeTrip.destination}</span>}
                    {formatWhen(activeTrip) && (
                      <span>
                        <svg aria-hidden="true" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 9h16M8 3v4M16 3v4"/></svg>
                        {formatWhen(activeTrip)}
                      </span>
                    )}
                    <span>
                      {activeTrip.type === 'group' ? <><IcoUsers /> Group {activeTrip.members?.length ? `(${activeTrip.members.length})` : ''}</> : <><IcoUser /> Solo</>}
                    </span>
                  </div>
                </div>
                <div className="pp-progress-wrap" role="status" aria-label={`${pct}% packed, ${packed} of ${items.length} items`}>
                  <div className="pp-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <span style={{ width: pct + '%' }} />
                  </div>
                  <div className="pp-progress-sub">
                    <strong style={{ color: 'var(--ink)', fontWeight: 800 }}>{packed}</strong> of {items.length} packed{gathered > 0 ? ` · ${gathered} gathered` : ''}
                  </div>
                </div>
              </div>
              )}

              {/* Actions — shown only when items exist */}
              {items.length > 0 && (
                <div className="pp-actions">
                  <button className="pp-btn pp-btn-primary" onClick={() => setMode(mode === 'add' ? null : 'add')}>
                    <IcoPlus /> Add item
                  </button>
                  <button
                    className={`pp-btn ${mode === 'suggest' ? 'pp-btn-primary' : 'pp-btn-soft'}`}
                    title={getPassesRemaining('suggestions') > 0 ? `${getPassesRemaining('suggestions')} free trial use${getPassesRemaining('suggestions') === 1 ? '' : 's'} remaining — a free account unlocks unlimited suggestions` : 'Requires a free account'}
                    onClick={() => setMode(mode === 'suggest' ? null : 'suggest')}
                  >
                    <IcoWand /> Suggestions
                    {getPassesRemaining('suggestions') > 0 && mode !== 'suggest' && (
                      <span style={{ fontSize: 14, background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border)', borderRadius: 999, padding: '2px 7px', fontWeight: 700, marginLeft: -2 }}>
                        {getPassesRemaining('suggestions')} trial
                      </span>
                    )}
                    {getPassesRemaining('suggestions') === 0 && mode !== 'suggest' && (
                      <IcoLock />
                    )}
                  </button>
                  <button
                    className={`pp-btn ${mode === 'import' ? 'pp-btn-primary' : 'pp-btn-soft'}`}
                    title={getPassesRemaining('import') > 0 ? `${getPassesRemaining('import')} free trial use${getPassesRemaining('import') === 1 ? '' : 's'} remaining — a free account unlocks unlimited photo imports` : 'Requires a free account'}
                    onClick={() => setMode(mode === 'import' ? null : 'import')}
                  >
                    <IcoCamera /> Import photo
                    {getPassesRemaining('import') > 0 && mode !== 'import' && (
                      <span style={{ fontSize: 14, background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border)', borderRadius: 999, padding: '2px 7px', fontWeight: 700, marginLeft: -2 }}>
                        {getPassesRemaining('import')} trial
                      </span>
                    )}
                    {getPassesRemaining('import') === 0 && mode !== 'import' && (
                      <IcoLock />
                    )}
                  </button>
                </div>
              )}

              {mode === 'add' && items.length > 0 && <AddItemPanel onAdd={handleAddItem} onClose={() => setMode(null)} />}
              {mode === 'suggest' && (
                <SuggestionsPanel
                  existing={items} onAdd={handleAddItem} onClose={() => setMode(null)}
                  onGated={() => setUpgradeGate({ feature: 'AI recommendations', description: 'Get smart packing suggestions tailored to your destination, weather, and trip duration. Free with an account.' })}
                />
              )}
              {mode === 'import' && items.length > 0 && (
                <ImportPhotoPanel
                  onAdd={handleAddItem} onClose={() => setMode(null)}
                  onGated={() => setUpgradeGate({ feature: 'Import from photo', description: "Snap a photo of any packing list and we'll extract all items automatically. Free with an account." })}
                />
              )}

              {/* Items */}
              {items.length === 0 ? (
                <div className="pp-empty">
                  <div className="pp-empty-mark"><IcoSuitcase size={30} /></div>
                  <div className="pp-empty-title">Nothing packed yet</div>
                  <div className="pp-empty-sub">Add your first item, or let PackPal suggest a starting list.</div>
                  <div className="pp-empty-cta" style={{ gap: 8 }}>
                    <button className="pp-btn pp-btn-primary" onClick={() => setMode(mode === 'add' ? null : 'add')}><IcoPlus /> Add item</button>
                    <button
                      className="pp-btn pp-btn-soft"
                      title={getPassesRemaining('import') > 0 ? undefined : 'Requires a free account'}
                      onClick={() => setMode(mode === 'import' ? null : 'import')}
                    >
                      <IcoCamera /> Import photo
                      {getPassesRemaining('import') === 0 && <IcoLock />}
                    </button>
                  </div>
                  {mode === 'add' && <AddItemPanel onAdd={handleAddItem} onClose={() => setMode(null)} />}
                  {mode === 'import' && (
                    <ImportPhotoPanel
                      onAdd={handleAddItem} onClose={() => setMode(null)}
                      onGated={() => setUpgradeGate({ feature: 'Import from photo', description: "Snap a photo of any packing list and we'll extract all items automatically. Free with an account." })}
                    />
                  )}
                </div>
              ) : (
                <div className="pp-cats">
                  {Object.entries(grouped).map(([cat, catItems]) => (
                    <CategoryBlock
                      key={cat} cat={cat} items={catItems}
                      onUpdate={updateItem}
                      onDelete={removeItem}
                      onAddToCategory={handleAddItem}
                      drag={drag}
                      onDragStart={handleDragStart}
                      onDragOver={handleDragOver}
                      onDropItem={handleDropOnItem}
                      onDropOnCat={handleDropOnCat}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {/* Upsell */}
          {!creating && showUpsell && activeTrip && (
            <div className="pp-upsell">
              <div className="pp-upsell-txt">
                <strong>Keep this list forever.</strong>
                <span>Free account — save lists, sync your group, weather alerts &amp; smart suggestions.</span>
              </div>
              <div className="pp-upsell-act">
                <button className="pp-btn pp-btn-primary" onClick={() => router.push('/auth/signup')}>Create free account</button>
                <button className="pp-iconbtn" onClick={() => setShowUpsell(false)} aria-label="dismiss"><IcoX size={16} /></button>
              </div>
            </div>
          )}
        </main>
      </div>

      {suggestTrip && (
        <InitialSuggestionsModal
          trip={suggestTrip}
          onAdd={(items) => {
            items.forEach(i => handleAddItem(i.name, i.cat))
            setSuggestTrip(null)
            flash(`Added ${items.length} item${items.length !== 1 ? 's' : ''} to your list`)
          }}
          onSkip={() => { setSuggestTrip(null); flash('Trip created — start packing!') }}
        />
      )}

      <div aria-live="polite" aria-atomic="true" className="sr-only">{toast}</div>
      {toast && (
        <div className="pp-toast" role="status">
          <IcoCheck size={15} /> {toast}
        </div>
      )}
    </div>
  )
}
