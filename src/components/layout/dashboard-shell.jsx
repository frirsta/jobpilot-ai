import Sidebar from './sidebar'

export default function DashboardShell({ children }) {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Sidebar />
      <main className="min-h-screen min-w-0 bg-background pt-16 md:ml-64 md:pt-0">
        {children}
      </main>
    </div>
  )
}
