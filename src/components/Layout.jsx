import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LogOut, Menu, Moon, Scissors, Store, Sun, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    setMobileOpen(false)
    navigate('/')
  }

  const navLinkClass = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-amber-400 text-black font-semibold'
        : 'text-slate-300 hover:bg-white/10 hover:text-white'
    }`

  return (
    <div className="flex min-h-screen flex-col bg-transparent px-4 py-4 sm:px-6 lg:px-8">
      <header className="sticky top-3 z-30 mx-auto flex w-full max-w-7xl items-center justify-between rounded-full border border-white/10 bg-zinc-950/90 px-4 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:px-6">
        <Link to="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-black shadow-md shadow-amber-500/20">
            <Scissors className="h-4 w-4" />
          </span>
          <div>
            <p className="text-base font-bold tracking-tight text-white">BarberHub</p>
            <span className="hidden text-[11px] tracking-wide text-slate-400 sm:block">
              Barbershop Booking Platform
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/shops" className={navLinkClass}>
            Find a Barber
          </NavLink>
          {user?.role === 'barber' && (
            <NavLink to="/barber/dashboard" className={navLinkClass}>
              My Studio Dashboard
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-amber-300 transition hover:bg-white/15"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-rose-500/20 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-400 hover:text-black"
            >
              <Store className="h-3.5 w-3.5" />
              List Your Barbershop
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-amber-300"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="mx-auto mt-2 flex w-full max-w-7xl flex-col gap-1.5 rounded-3xl border border-white/10 bg-zinc-950/95 p-3 shadow-2xl backdrop-blur md:hidden"
        >
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="rounded-2xl px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            Home
          </Link>
          <Link
            to="/shops"
            onClick={() => setMobileOpen(false)}
            className="rounded-2xl px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            Find a Barber
          </Link>
          {user?.role === 'barber' && (
            <Link
              to="/barber/dashboard"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-amber-300 hover:bg-white/10"
            >
              <Store className="h-4 w-4" /> My Studio Dashboard
            </Link>
          )}
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-2xl px-4 py-3 text-left text-sm font-semibold text-rose-300 hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" /> Sign out ({user.name})
            </button>
          ) : (
            <Link
              to="/auth"
              onClick={() => setMobileOpen(false)}
              className="rounded-2xl bg-amber-400 px-4 py-3 text-center text-sm font-semibold text-black"
            >
              Barber Owners — Sign In / Register
            </Link>
          )}
        </nav>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 py-6">{children}</main>

      <footer className="mx-auto mt-12 w-full max-w-7xl border-t border-white/10 py-8 text-sm text-slate-400">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-black">
              <Scissors className="h-3.5 w-3.5" />
            </span>
            <span className="font-bold text-white">BarberHub</span>
            <span className="text-xs text-slate-500">• Grooming SaaS Platform</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs">
            <Link to="/shops" className="hover:text-amber-300">
              Explore Studios
            </Link>
            <Link to="/auth" className="hover:text-amber-300">
              Register Your Barbershop
            </Link>
            <span>© {new Date().getFullYear()} BarberHub</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
