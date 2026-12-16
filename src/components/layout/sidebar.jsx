'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BriefcaseBusiness,
  LayoutDashboard,
  Settings,
  UserRound,
  UsersRound,
} from 'lucide-react'

const navigation = [
  { label: 'Overview', href: '/', icon: LayoutDashboard },
  { label: 'Jobs', href: '/jobs', icon: BriefcaseBusiness },
  { label: 'Applications', href: '/applications', icon: UsersRound },
  { label: 'My Profile', href: '/profile', icon: UserRound },
  { label: 'Settings', href: '/settings', icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-sidebar-border bg-sidebar px-4 py-6 text-sidebar-foreground">
      <Link href="/" className="mb-10 flex items-center gap-3 px-2" aria-label="JobPilot AI home">
        <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-sm shadow-indigo-950/30">
          <BriefcaseBusiness aria-hidden="true" size={21} />
        </span>
        <span className="text-lg font-semibold tracking-tight text-slate-100">JobPilot <span className="text-indigo-300">AI</span></span>
      </Link>

      <nav aria-label="Main navigation" className="flex-1 space-y-1">
        {navigation.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(`${href}/`))
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-indigo-400/15 text-indigo-200'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
              }`}
            >
              <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-6 border-t border-sidebar-border pt-4">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-semibold text-slate-100" aria-hidden="true">
            JP
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-100">Job Seeker</p>
            <p className="truncate text-xs text-slate-400">Personal account</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
