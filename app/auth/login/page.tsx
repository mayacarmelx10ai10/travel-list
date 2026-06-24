'use client'
import { useState } from 'react'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Luggage } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 text-white mb-4">
            <Luggage className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to PackPal</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {!isSupabaseConfigured && (
            <div className="mb-4 text-sm bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-amber-800">
              <p className="font-semibold mb-1">Setup required</p>
              <p>Add your Supabase credentials to <code className="bg-amber-100 px-1 rounded">.env.local</code> to enable sign-in.</p>
            </div>
          )}
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <Input label="Email" type="email" id="email" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required disabled={!isSupabaseConfigured} />
            <Input label="Password" type="password" id="password" placeholder="••••••••"
              value={password} onChange={e => setPassword(e.target.value)} required disabled={!isSupabaseConfigured} />
            {error && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
            <Button type="submit" loading={loading} size="lg" className="w-full mt-1" disabled={!isSupabaseConfigured}>
              Sign in
            </Button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            No account?{' '}
            <Link href="/auth/signup" className="text-blue-600 font-medium hover:underline">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
