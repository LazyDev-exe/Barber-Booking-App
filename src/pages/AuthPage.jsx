import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Store } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function AuthPage() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      let loggedInUser
      if (mode === 'login') {
        loggedInUser = await login({ email: form.email.trim(), password: form.password })
      } else {
        // Registration is exclusively for Barber Shop Owners
        loggedInUser = await register({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
          password: form.password,
          role: 'barber',
        })
      }

      if (redirectTo) {
        navigate(redirectTo, { replace: true })
      } else if (loggedInUser.role === 'admin') {
        navigate('/platform-ops-admin', { replace: true })
      } else {
        navigate('/barber/dashboard', { replace: true })
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-lg rounded-[32px] border border-white/10 bg-zinc-950/90 p-6 shadow-2xl sm:p-8">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-amber-300">
        <Store className="h-3.5 w-3.5" /> Barber Studio Portal
      </div>

      <div className="mb-6 flex rounded-full border border-white/10 bg-zinc-900 p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login')
            setError('')
          }}
          className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition ${
            mode === 'login' ? 'bg-amber-400 text-black' : 'text-slate-300'
          }`}
        >
          Barber Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register')
            setError('')
          }}
          className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition ${
            mode === 'register' ? 'bg-amber-400 text-black' : 'text-slate-300'
          }`}
        >
          Register Shop
        </button>
      </div>

      <h1 className="text-2xl font-bold text-white">
        {mode === 'login' ? 'Sign in to your Barber Studio' : 'Register your Barber Shop'}
      </h1>
      <p className="mt-1 text-sm text-slate-400">
        {mode === 'login'
          ? 'Manage your services, live bookings, and schedule. Customers book directly without signing in.'
          : 'Create your barber owner account to list your studio and accept online bookings.'}
      </p>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300"
        >
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
        {mode === 'register' && (
          <>
            <label className="grid gap-1.5 text-sm text-slate-200">
              <span>Owner / Barber Name</span>
              <input
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Amir Khan"
                className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-amber-400"
              />
            </label>

            <label className="grid gap-1.5 text-sm text-slate-200">
              <span>Shop WhatsApp / Phone</span>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+92 300 1234567"
                className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-amber-400"
              />
            </label>
          </>
        )}

        <label className="grid gap-1.5 text-sm text-slate-200">
          <span>Email Address</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="owner@yourshop.com"
            className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-amber-400"
          />
        </label>

        <label className="grid gap-1.5 text-sm text-slate-200">
          <span>Password</span>
          <input
            type="password"
            required
            minLength={8}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="At least 8 characters"
            className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-amber-400"
          />
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-black transition hover:bg-amber-300 disabled:opacity-60"
        >
          {isSubmitting
            ? 'Please wait…'
            : mode === 'login'
              ? 'Sign In to Dashboard'
              : 'Create Barber Account'}
        </button>
      </form>
    </section>
  )
}
