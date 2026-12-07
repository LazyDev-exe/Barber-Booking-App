import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  BadgeCheck,
  Calendar,
  Lock,
  Plus,
  Power,
  ShieldCheck,
  Store,
  Tag,
  Trash2,
  Users,
} from 'lucide-react'
import { adminApi, bookingsApi, offersApi } from '../lib/api'
import { useAuth } from '../hooks/useAuth'
import { ErrorState, PageSkeleton } from '../components/States'

function SuperAdminLoginGate() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErr('')
    setLoading(true)
    try {
      const loggedIn = await login({ email: email.trim(), password })
      if (loggedIn.role !== 'admin') {
        setErr('Access denied. Super Admin privileges required.')
      }
    } catch (error) {
      setErr(error.message || 'Invalid credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto my-10 max-w-md rounded-[32px] border border-white/10 bg-zinc-950/95 p-8 shadow-2xl">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-400">
        <Lock className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-bold text-white">Platform Operations Console</h1>
      <p className="mt-1 text-xs text-slate-400">Restricted to authorized Super Administrators.</p>
      {err && (
        <p role="alert" className="mt-4 rounded-xl bg-rose-500/15 p-3 text-xs text-rose-300">
          {err}
        </p>
      )}
      <form onSubmit={handleSubmit} className="mt-5 grid gap-3.5">
        <input
          type="email"
          required
          placeholder="Super Admin email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-xl border border-white/15 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-400"
        />
        <input
          type="password"
          required
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-xl border border-white/15 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-400"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-amber-400 py-3 text-sm font-semibold text-black hover:bg-amber-300 disabled:opacity-60"
        >
          {loading ? 'Authenticating…' : 'Unlock Super Admin Console'}
        </button>
      </form>
    </section>
  )
}

export default function AdminDashboardPage() {
  const { user, isLoading: authLoading } = useAuth()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('shops')
  const [offerForm, setOfferForm] = useState({ code: '', type: 'percent', value: '15', usageLimit: '200' })

  const isAdmin = user?.role === 'admin'

  const { data: stats, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => adminApi.stats(),
    enabled: isAdmin,
  })

  const { data: shopsData } = useQuery({
    queryKey: ['admin', 'shops'],
    queryFn: () => adminApi.shops({ limit: 50 }),
    enabled: isAdmin,
  })

  const { data: bookingsData } = useQuery({
    queryKey: ['admin', 'bookings'],
    queryFn: () => adminApi.bookings({ limit: 50 }),
    enabled: isAdmin,
  })

  const { data: usersData } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => adminApi.users({ limit: 50 }),
    enabled: isAdmin,
  })

  const { data: offersData } = useQuery({
    queryKey: ['admin', 'offers'],
    queryFn: () => adminApi.offers(),
    enabled: isAdmin,
  })

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin'] })
  }

  const verifyMutation = useMutation({
    mutationFn: ({ id, isVerified }) => adminApi.verifyShop(id, isVerified),
    onSuccess: invalidateAll,
  })

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }) => adminApi.setShopStatus(id, isActive),
    onSuccess: invalidateAll,
  })

  const deleteShopMutation = useMutation({
    mutationFn: (id) => adminApi.deleteShop(id),
    onSuccess: invalidateAll,
  })

  const deleteUserMutation = useMutation({
    mutationFn: (id) => adminApi.deleteUser(id),
    onSuccess: invalidateAll,
  })

  const cancelBookingMutation = useMutation({
    mutationFn: (id) => bookingsApi.cancel(id, 'Cancelled by Super Admin'),
    onSuccess: invalidateAll,
  })

  const createOfferMutation = useMutation({
    mutationFn: () => {
      const now = new Date()
      const nextYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000)
      return offersApi.create({
        code: offerForm.code.trim().toUpperCase(),
        type: offerForm.type,
        value: Number(offerForm.value),
        validFrom: now.toISOString(),
        validTo: nextYear.toISOString(),
        usageLimit: Number(offerForm.usageLimit) || 100,
      })
    },
    onSuccess: () => {
      setOfferForm({ code: '', type: 'percent', value: '15', usageLimit: '200' })
      invalidateAll()
    },
  })

  const deleteOfferMutation = useMutation({
    mutationFn: (id) => adminApi.deleteOffer(id),
    onSuccess: invalidateAll,
  })

  if (authLoading) return <PageSkeleton />
  if (!isAdmin) return <SuperAdminLoginGate />
  if (isLoading) return <PageSkeleton />
  if (isError) return <ErrorState message={error?.message} onRetry={refetch} />

  const shops = shopsData?.items || []
  const bookings = bookingsData?.items || []
  const users = usersData?.items || []
  const offers = offersData?.items || []

  const tabs = [
    { id: 'shops', label: 'Shops', icon: Store, count: shops.length },
    { id: 'bookings', label: 'All Bookings', icon: Calendar, count: bookings.length },
    { id: 'users', label: 'Users & Owners', icon: Users, count: users.length },
    { id: 'offers', label: 'Global Offers', icon: Tag, count: offers.length },
  ]

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-amber-400/25 bg-zinc-950/95 p-6">
        <div className="flex items-center gap-2 text-amber-400">
          <ShieldCheck className="h-5 w-5" />
          <p className="text-xs font-semibold uppercase tracking-[0.25em]">
            Hidden Super Admin Console
          </p>
        </div>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          BarberHub Platform Control
        </h1>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-white/10 bg-zinc-900 p-4">
            <p className="text-xs text-slate-400">Shops</p>
            <p className="mt-1 text-xl font-bold text-white">
              {stats?.verifiedShopsCount ?? 0} / {stats?.shopsCount ?? 0} verified
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-zinc-900 p-4">
            <p className="text-xs text-slate-400">Active Barbers</p>
            <p className="mt-1 text-xl font-bold text-white">{stats?.staffCount ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-zinc-900 p-4">
            <p className="text-xs text-slate-400">Total Users</p>
            <p className="mt-1 text-xl font-bold text-white">{stats?.usersCount ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-zinc-900 p-4">
            <p className="text-xs text-slate-400">Total Bookings</p>
            <p className="mt-1 text-xl font-bold text-white">{stats?.bookingsCount ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-zinc-900 p-4">
            <p className="text-xs text-slate-400">Gross Value</p>
            <p className="mt-1 text-xl font-bold text-amber-300">
              PKR {stats?.grossBookingValue ?? 0}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-amber-400 text-black'
                    : 'border border-white/10 bg-zinc-900 text-slate-300 hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label} ({tab.count})
              </button>
            )
          })}
        </div>
      </section>

      {/* SHOPS */}
      {activeTab === 'shops' && (
        <section className="space-y-3 rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
          <h2 className="text-lg font-bold text-white">All Registered Barbershops</h2>
          {shops.map((shop) => (
            <div
              key={shop._id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-900/70 p-4"
            >
              <div>
                <p className="font-semibold text-white">
                  {shop.shopName}{' '}
                  {!shop.isActive && (
                    <span className="ml-2 rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] text-rose-300">
                      Suspended
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-400">
                  {shop.address} • Owner: {shop.ownerId?.name} ({shop.ownerId?.email})
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => verifyMutation.mutate({ id: shop._id, isVerified: !shop.isVerified })}
                  className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    shop.isVerified
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-400 text-black'
                  }`}
                >
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {shop.isVerified ? 'Verified' : 'Verify'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleActiveMutation.mutate({ id: shop._id, isActive: !shop.isActive })}
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  <Power className="h-3.5 w-3.5" />
                  {shop.isActive ? 'Suspend' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteShopMutation.mutate(shop._id)}
                  aria-label="Delete shop"
                  className="rounded-full bg-rose-500/15 p-2 text-rose-300 hover:bg-rose-500 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* ALL BOOKINGS */}
      {activeTab === 'bookings' && (
        <section className="space-y-3 rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
          <h2 className="text-lg font-bold text-white">Platform-Wide Bookings</h2>
          {bookings.map((b) => (
            <div
              key={b._id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-900/70 p-4 text-sm"
            >
              <div>
                <p className="font-semibold text-white">
                  {b.customerName} → {b.shopId?.shopName}
                  {b.staffId?.name ? ` (${b.staffId.name})` : ''}
                </p>
                <p className="text-xs text-slate-400">
                  {new Date(b.startTime).toLocaleString()} • PKR {b.totalPrice} • {b.customerPhone}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold capitalize text-amber-300">
                  {b.status}
                </span>
                {['pending', 'confirmed'].includes(b.status) && (
                  <button
                    type="button"
                    onClick={() => cancelBookingMutation.mutate(b._id)}
                    className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300"
                  >
                    Force Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* USERS */}
      {activeTab === 'users' && (
        <section className="space-y-3 rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
          <h2 className="text-lg font-bold text-white">All Accounts</h2>
          {users.map((u) => (
            <div
              key={u._id}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-zinc-900/70 px-4 py-3 text-sm"
            >
              <div>
                <p className="font-semibold text-white">{u.name}</p>
                <p className="text-xs text-slate-400">
                  {u.email} • {u.phone || 'No phone'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold capitalize text-amber-300">
                  {u.role}
                </span>
                {u.role !== 'admin' && (
                  <button
                    type="button"
                    onClick={() => deleteUserMutation.mutate(u._id)}
                    aria-label="Delete user"
                    className="rounded-full bg-rose-500/15 p-2 text-rose-300 hover:bg-rose-500 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* GLOBAL OFFERS */}
      {activeTab === 'offers' && (
        <section className="space-y-4 rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
          <h2 className="text-lg font-bold text-white">Global Promo Codes</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createOfferMutation.mutate()
            }}
            className="grid gap-3 sm:grid-cols-4"
          >
            <input
              required
              placeholder="Code (e.g. KARACHI20)"
              value={offerForm.code}
              onChange={(e) => setOfferForm({ ...offerForm, code: e.target.value.toUpperCase() })}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 text-sm text-white"
            />
            <select
              value={offerForm.type}
              onChange={(e) => setOfferForm({ ...offerForm, type: e.target.value })}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 text-sm text-white"
            >
              <option value="percent">Percent (%)</option>
              <option value="flat">Flat (PKR)</option>
            </select>
            <input
              type="number"
              required
              min="1"
              placeholder="Value"
              value={offerForm.value}
              onChange={(e) => setOfferForm({ ...offerForm, value: e.target.value })}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              disabled={createOfferMutation.isPending}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-amber-400 px-4 py-2.5 text-sm font-semibold text-black"
            >
              <Plus className="h-4 w-4" /> Create Offer
            </button>
          </form>

          <div className="space-y-2.5">
            {offers.map((o) => (
              <div
                key={o._id}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-zinc-900/70 px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-mono font-bold text-amber-300">{o.code}</p>
                  <p className="text-xs text-slate-400">
                    {o.type === 'percent' ? `${o.value}% off` : `PKR ${o.value} off`} • Used{' '}
                    {o.usedCount}/{o.usageLimit}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteOfferMutation.mutate(o._id)}
                  className="rounded-full bg-rose-500/15 p-2 text-rose-300 hover:bg-rose-500 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
