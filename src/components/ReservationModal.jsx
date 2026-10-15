function ReservationModal({ isOpen, formData, setFormData, onSubmit, onClose, isSubmitting }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-[24px] border border-white/10 bg-zinc-950/95 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">Almost done</p>
            <h3 className="text-xl font-semibold text-white">Enter your details</h3>
          </div>
          <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg text-slate-200" onClick={onClose}>
            ×
          </button>
        </div>

        <form className="grid gap-3" onSubmit={onSubmit}>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Your name</span>
            <input
              type="text"
              className="rounded-2xl border border-slate-300 bg-zinc-900 px-3 py-3 text-slate-200 outline-none focus:border-amber-400"
              value={formData.name}
              onChange={(event) => setFormData({ ...formData, name: event.target.value })}
              placeholder="Enter your full name"
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Email address</span>
            <input
              type="email"
              className="rounded-2xl border border-slate-300 bg-zinc-900 px-3 py-3 text-slate-200 outline-none focus:border-amber-400"
              value={formData.email}
              onChange={(event) => setFormData({ ...formData, email: event.target.value })}
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>WhatsApp number</span>
            <input
              type="tel"
              className="rounded-2xl border border-slate-300 bg-zinc-900 px-3 py-3 text-slate-200 outline-none focus:border-amber-400"
              value={formData.phone}
              onChange={(event) => setFormData({ ...formData, phone: event.target.value })}
              placeholder="+92 300 1234567"
              required
            />
          </label>

          <button type="submit" disabled={isSubmitting} className="mt-2 rounded-full bg-amber-400 px-4 py-3 font-semibold text-black transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60">
            {isSubmitting ? 'Confirming…' : 'Confirm reservation'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ReservationModal
