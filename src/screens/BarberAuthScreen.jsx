function BarberAuthScreen({ authData, setAuthData, onLogin, onOpenRegister, onBack }) {
  return (
    <section className="mx-auto w-full max-w-2xl rounded-[32px] border border-white/10 bg-zinc-950/80 p-6 shadow-[0_10px_40px_rgba(0,0,0,0.35)] sm:p-8">
      <button type="button" className="mb-5 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/20" onClick={onBack}>
        ← Back to Home
      </button>

      <div className="mb-6 text-center">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">Barber access</p>
        <h2 className="text-3xl font-semibold text-white">Open your barber shop</h2>
        <p className="mt-2 text-sm text-slate-400">Sign in to manage your salon, services, and appointments.</p>
      </div>

      <form className="grid gap-4" onSubmit={onLogin}>
        <label className="grid gap-1.5 text-sm text-slate-700">
          <span>Email</span>
          <input
            type="email"
            className="rounded-2xl border border-white/10 bg-zinc-900 px-3 py-3 text-white outline-none focus:border-amber-400"
            placeholder="barber@example.com"
            value={authData.email}
            onChange={(event) => setAuthData({ ...authData, email: event.target.value })}
            required
          />
        </label>

        <label className="grid gap-1.5 text-sm text-slate-700">
          <span>Password</span>
          <input
            type="password"
            className="rounded-2xl border border-white/10 bg-zinc-900 px-3 py-3 text-white outline-none focus:border-amber-400"
            placeholder="Enter your password"
            value={authData.password}
            onChange={(event) => setAuthData({ ...authData, password: event.target.value })}
            required
          />
        </label>

        <button type="submit" className="rounded-full bg-amber-400 px-4 py-3 font-semibold text-black transition hover:bg-amber-300">
          Sign In
        </button>
      </form>

      <div className="mt-5 text-center">
        <p className="mb-3 text-sm text-slate-400">New barber?</p>
        <button type="button" className="rounded-full border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10" onClick={onOpenRegister}>
          Register your shop
        </button>
      </div>
    </section>
  )
}

export default BarberAuthScreen
