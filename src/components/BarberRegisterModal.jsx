function BarberRegisterModal({ isOpen, formData, setFormData, onSubmit, onClose, error, isLoading }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-lg rounded-[24px] border border-white/10 bg-zinc-950/95 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">Register your shop</p>
            <h3 className="text-xl font-semibold text-white">Create your barber account</h3>
          </div>
          <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg text-slate-200" onClick={onClose}>
            ×
          </button>
        </div>

        {error && <p role="alert" className="mb-4 rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-300">{error}</p>}

        <form className="grid gap-3" onSubmit={onSubmit}>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Shop name</span>
            <input
              type="text"
              className="rounded-2xl border border-white/10 bg-zinc-900 px-3 py-3 text-slate-300 outline-none focus:border-amber-400"
              placeholder="e.g. Luxe Cuts"
              value={formData.shopName}
              onChange={(event) => setFormData({ ...formData, shopName: event.target.value })}
              required
            />
          </label>

          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Shop address</span>
            <input
              type="text"
              className="rounded-2xl border border-white/10 bg-zinc-900 px-3 py-3 text-slate-300 outline-none focus:border-amber-400"
              placeholder="Enter salon address"
              value={formData.address}
              onChange={(event) => setFormData({ ...formData, address: event.target.value })}
              required
            />
          </label>

          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Email</span>
            <input
              type="email"
              className="rounded-2xl border border-white/10 bg-zinc-900 px-3 py-3 text-slate-300 outline-none focus:border-amber-400"
              placeholder="barber@example.com"
              value={formData.email}
              onChange={(event) => setFormData({ ...formData, email: event.target.value })}
              required
            />
          </label>

          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Password</span>
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              className="rounded-2xl border border-white/10 bg-zinc-900 px-3 py-3 text-slate-300 outline-none focus:border-amber-400"
              placeholder="Create a password"
              value={formData.password}
              onChange={(event) => setFormData({ ...formData, password: event.target.value })}
              required
            />
          </label>

          <button type="submit" disabled={isLoading} className="mt-2 rounded-full bg-amber-400 px-4 py-3 font-semibold text-black transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60">
            {isLoading ? 'Creating account…' : 'Create shop account'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default BarberRegisterModal
