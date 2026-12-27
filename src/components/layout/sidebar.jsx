'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { signOut } from 'firebase/auth'
import { useUser } from '@/components/auth/auth-provider'
import { auth } from '@/lib/firebase'
import {
  BriefcaseBusiness,
  LogOut,
  Menu,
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
  const user = useUser()
  const [open, setOpen] = useState(false)
  const name = user?.displayName || user?.email || 'Account'

  return (
    <>
    <button type="button" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open} className="fixed right-3 top-3 z-50 rounded-lg border border-sidebar-border bg-sidebar p-2 md:hidden">
      <Menu aria-hidden="true" size={20} />
    </button>
    <aside className={`${open ? '' : 'max-md:invisible max-md:-translate-x-full'} fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-sidebar-border bg-sidebar px-4 py-6 text-sidebar-foreground`}>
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
              onClick={() => setOpen(false)}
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
            {name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-100">{name}</p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
          <button type="button" onClick={() => signOut(auth)} aria-label="Log out" title="Log out" className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-slate-100">
            <LogOut aria-hidden="true" size={18} />
          </button>
        </div>
      </div>
    </aside>
    </>
  )
}
