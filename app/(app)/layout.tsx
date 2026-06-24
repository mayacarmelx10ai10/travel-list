import Navbar from '@/components/layout/Navbar'
import UpgradeBanner from '@/components/UpgradeBanner'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <UpgradeBanner />
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
    </div>
  )
}
