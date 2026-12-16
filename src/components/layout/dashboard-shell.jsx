import Sidebar from './sidebar'

export default function DashboardShell({ children }) {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-100">
      <Sidebar />
      <main className="min-h-screen min-w-0 bg-slate-100 pt-16 md:ml-64 md:pt-0">
        {children}
      </main>
    </div>
  )
}
