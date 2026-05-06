import { Link, NavLink, useLocation } from 'react-router-dom'
import { Github, LogOut, User } from 'lucide-react'

import { cn } from '@/lib/utils'
import { useAuth } from '@/state/auth'
import { Logo } from '@/components/layout/logo'
import { Button } from '@/components/ui/button'

const navLinkBase =
  'text-sm text-muted hover:text-text transition-colors rounded-xl px-3 py-2'

export function AppTopbar() {
  const loc = useLocation()
  const { user, isAuthenticated, logout } = useAuth()
  const isLanding = loc.pathname === '/'

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-bg/80 backdrop-blur">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 rounded-xl border border-border bg-card px-3 py-2 text-sm text-text"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-3">
          <Logo className="text-[15px]" />
          <div className="hidden sm:block text-xs text-muted">
            Master concepts through practice
          </div>
        </Link>

        <nav className="flex items-center gap-1">
          {isLanding ? (
            <>
              <NavLink
                to="/docs"
                className={({ isActive }) =>
                  cn(navLinkBase, isActive && 'text-text bg-white/5')
                }
              >
                Docs
              </NavLink>
              {isAuthenticated ? (
                <div className="ml-2 flex items-center gap-2">
                  <Link
                    to="/learn"
                    className="flex items-center gap-1.5 rounded-xl bg-primary/15 px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/25 transition-colors"
                  >
                    <User className="h-3.5 w-3.5" />
                    {user?.name?.split(' ')[0]}
                  </Link>
                </div>
              ) : (
                <Button asChild variant="premium" size="sm" className="ml-2">
                  <Link to="/login">Login</Link>
                </Button>
              )}
            </>
          ) : (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  cn(navLinkBase, isActive && 'text-text bg-white/5')
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/problems"
                className={({ isActive }) =>
                  cn(navLinkBase, isActive && 'text-text bg-white/5')
                }
              >
                Problems
              </NavLink>
              <NavLink
                to="/learn"
                className={({ isActive }) =>
                  cn(navLinkBase, isActive && 'text-text bg-white/5')
                }
              >
                Practice
              </NavLink>
              <NavLink
                to="/leaderboard"
                className={({ isActive }) =>
                  cn(navLinkBase, isActive && 'text-text bg-white/5')
                }
              >
                Leaderboard
              </NavLink>

              {isAuthenticated ? (
                <div className="ml-2 flex items-center gap-1.5">
                  <div className="flex items-center gap-1.5 rounded-xl bg-primary/10 px-2.5 py-1.5 text-xs font-medium text-primary">
                    <User className="h-3.5 w-3.5" />
                    {user?.name?.split(' ')[0]}
                  </div>
                  <button
                    onClick={logout}
                    className="rounded-xl p-1.5 text-muted hover:bg-hover hover:text-text transition-colors"
                    title="Sign out"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <Button asChild variant="premium" size="sm" className="ml-2">
                  <Link to="/login">Login</Link>
                </Button>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
