import {
  BarChart3,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  Crown,
  Dumbbell,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Medal,
  Settings,
  Users,
  UserCircle2,
  UserRoundCog,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useMemo } from 'react'
import { useAuth } from '../../contexts/auth-context'
import { Button } from '../ui/button'
import { cn } from '../../lib/cn'
import { useTheme } from '../../hooks/use-theme'

interface NavItem {
  label: string
  to: string
  icon: React.ComponentType<{ size?: number }>
  roles: string[]
}

const navItems: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, roles: ['Admin', 'Staff', 'Trainer', 'Member'] },
  { label: 'Enquiries', to: '/enquiries', icon: UserRoundCog, roles: ['Admin', 'Staff', 'Trainer'] },
  { label: 'Members', to: '/members', icon: Users, roles: ['Admin', 'Staff', 'Trainer'] },
  { label: 'Attendance', to: '/attendance', icon: ClipboardCheck, roles: ['Admin', 'Staff', 'Trainer'] },
  { label: 'Plans', to: '/memberships', icon: Crown, roles: ['Admin', 'Staff'] },
  { label: 'Payments', to: '/payments', icon: CreditCard, roles: ['Admin', 'Staff'] },
  { label: 'Trainers', to: '/trainers', icon: Dumbbell, roles: ['Admin', 'Staff'] },
  { label: 'Classes', to: '/classes', icon: CalendarDays, roles: ['Admin', 'Staff', 'Trainer'] },
  { label: 'Leaderboard', to: '/leaderboard', icon: Medal, roles: ['Admin', 'Staff', 'Trainer', 'Member'] },
  { label: 'Reports', to: '/reports', icon: FileSpreadsheet, roles: ['Admin', 'Staff'] },
  { label: 'Profile', to: '/profile', icon: UserCircle2, roles: ['Admin', 'Staff', 'Trainer', 'Member'] },
  { label: 'Settings', to: '/settings', icon: Settings, roles: ['Admin', 'Staff', 'Trainer', 'Member'] },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const { session, role, logout } = useAuth()
  const navigate = useNavigate()
  const { theme, setTheme } = useTheme()

  const items = useMemo(() => navItems.filter((item) => (role ? item.roles.includes(role) : false)), [role])

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 lg:grid-cols-[260px_1fr]">
        <aside className="border-r border-border bg-gradient-to-b from-brand-900 to-brand-700 p-6 text-white">
          <div className="mb-8">
            <p className="font-display text-xl font-bold">GymBro</p>
            <p className="text-xs text-brand-100">Local Gym Manager</p>
          </div>

          <nav className="space-y-2">
            {items.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition',
                      isActive ? 'bg-white/20 text-white' : 'text-brand-50 hover:bg-white/10',
                    )
                  }
                >
                  <Icon size={16} />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>

          <div className="mt-8 rounded-xl bg-white/10 p-3 text-xs">
            <p className="font-semibold">Logged in as</p>
            <p>{session?.user.fullName}</p>
            <p className="text-brand-100">{role}</p>
          </div>
        </aside>

        <main className="flex min-h-screen flex-col">
          <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface/90 px-4 py-3 backdrop-blur lg:px-8">
            <div className="flex items-center gap-2 rounded-xl border border-border bg-panel px-3 py-2 text-sm text-slate-600 dark:text-slate-300">
              <BarChart3 size={16} />
              <span>Gym operations overview</span>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={theme}
                onChange={(event) => setTheme(event.target.value as 'light' | 'dark' | 'system')}
                className="input h-9 w-28"
              >
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>

              <Button
                variant="secondary"
                onClick={async () => {
                  await logout()
                  navigate('/login')
                }}
              >
                <LogOut size={14} />
                Logout
              </Button>
            </div>
          </header>

          <section className="flex-1 p-4 lg:p-8">{children}</section>
        </main>
      </div>
    </div>
  )
}

