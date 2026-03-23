import Topbar from '@/components/Topbar'

export default function DepartmentsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div>
      <Topbar />
      <main className="pt-16 min-h-screen">
        {children}
      </main>
    </div>
  )
}
