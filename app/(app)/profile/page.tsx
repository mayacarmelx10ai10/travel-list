import { createClient } from '@/lib/supabase/server'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import type { Profile } from '@/lib/supabase/types'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data } = await supabase.from('profiles').select('*').eq('id', user!.id).single()
  const profile = data as Profile | null

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-gray-800">Account</h2>
        </CardHeader>
        <CardBody className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Name</span>
            <span className="font-medium">{profile?.full_name || '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Email</span>
            <span className="font-medium">{user?.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Profile visibility</span>
            <span className={`font-medium ${profile?.is_public ? 'text-green-600' : 'text-gray-400'}`}>
              {profile?.is_public ? 'Public' : 'Private'}
            </span>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
