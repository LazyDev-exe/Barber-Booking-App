import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, Heart, Trash2, User } from 'lucide-react'
import { authApi, favoritesApi, notificationsApi } from '../lib/api'
import { useAuth } from '../hooks/useAuth'
import { EmptyState } from '../components/States'

export default function ProfilePage() {
  const { user, setUser } = useAuth()
  const queryClient = useQueryClient()
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' })
  const [statusMsg, setStatusMsg] = useState('')

  const { data: favData } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => favoritesApi.list(),
  })

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.list(),
  })

  const updateProfileMutation = useMutation({
    mutationFn: () => authApi.updateProfile({ name: form.name.trim(), phone: form.phone.trim() }),
    onSuccess: (res) => {
      setUser(res.user)
      setStatusMsg('Profile updated.')
    },
    onError: (err) => setStatusMsg(err.message),
  })

  const removeFavMutation = useMutation({
    mutationFn: (shopId) => favoritesApi.remove(shopId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
  })

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationsApi.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const favorites = favData?.items || []
  const notifications = notifData?.items || []

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Profile Details */}
      <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
        <div className="mb-4 flex items-center gap-2 text-amber-400">
          <User className="h-5 w-5" />
          <h1 className="text-xl font-bold text-white">Your Profile</h1>
        </div>
        <p className="text-xs text-slate-400">
          {user?.email} • Role: <span className="capitalize text-amber-300">{user?.role}</span>
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            updateProfileMutation.mutate()
          }}
          className="mt-5 grid gap-4"
        >
          <label className="grid gap-1.5 text-sm text-slate-200">
            <span>Full Name</span>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-2.5 text-white outline-none focus:border-amber-400"
            />
          </label>
          <label className="grid gap-1.5 text-sm text-slate-200">
            <span>Phone / WhatsApp</span>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-2.5 text-white outline-none focus:border-amber-400"
            />
          </label>
          {statusMsg && <p className="text-xs text-emerald-400">{statusMsg}</p>}
          <button
            type="submit"
            disabled={updateProfileMutation.isPending}
            className="w-fit rounded-full bg-amber-400 px-6 py-2.5 text-sm font-semibold text-black hover:bg-amber-300"
          >
            Save Profile
          </button>
        </form>
      </section>

      {/* Favorites */}
      <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
        <div className="mb-4 flex items-center gap-2 text-rose-400">
          <Heart className="h-5 w-5" />
          <h2 className="text-xl font-bold text-white">Saved Barber Shops</h2>
        </div>

        {favorites.length === 0 ? (
          <EmptyState icon={Heart} title="No favorites yet" description="Tap the heart icon on any shop to save it here." />
        ) : (
          <div className="space-y-3">
            {favorites.map((fav) => {
              const shop = fav.shopId
              if (!shop) return null
              return (
                <div
                  key={fav._id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-900/70 p-4"
                >
                  <div>
                    <Link to={`/shops/${shop._id}`} className="font-semibold text-white hover:text-amber-300">
                      {shop.shopName}
                    </Link>
                    <p className="text-xs text-slate-400">{shop.address}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFavMutation.mutate(shop._id)}
                    aria-label="Remove favorite"
                    className="rounded-full bg-white/10 p-2 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Notifications */}
      <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6 lg:col-span-2">
        <div className="mb-4 flex items-center gap-2 text-amber-400">
          <Bell className="h-5 w-5" />
          <h2 className="text-xl font-bold text-white">Notifications</h2>
        </div>

        {notifications.length === 0 ? (
          <EmptyState icon={Bell} title="All caught up" description="Booking updates and reminders will appear here." />
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
                  n.readAt
                    ? 'border-white/5 bg-zinc-900/40 text-slate-400'
                    : 'border-amber-400/30 bg-amber-400/5 text-white'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="text-xs text-slate-300">{n.body}</p>
                </div>
                {!n.readAt && (
                  <button
                    type="button"
                    onClick={() => markReadMutation.mutate(n._id)}
                    className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
