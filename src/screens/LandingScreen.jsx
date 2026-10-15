function LandingScreen({ barbers, onSelectBarber, onExploreBarbers }) {
  return (
    <>
      <section className="grid gap-5 rounded-[32px] border border-amber-400/20 bg-gradient-to-br from-zinc-950 via-zinc-900 to-black p-6 text-white shadow-[0_20px_70px_rgba(0,0,0,0.45)] sm:p-8 lg:grid-cols-[1.3fr_0.7fr] lg:p-10">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-amber-400">Client booking experience</p>
          <h1 className="mb-3 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">Book your next barber visit in minutes.</h1>
          <p className="max-w-2xl text-base text-slate-300 sm:text-lg">
            Browse trusted barbers, compare services, pick a time slot, and reserve your appointment online.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="rounded-full bg-amber-400 px-5 py-3 font-semibold text-slate-900 transition hover:bg-amber-300" onClick={onExploreBarbers}>
              Explore barbers
            </button>
            <button type="button" className="rounded-full border border-white/20 bg-white/10 px-5 py-3 font-semibold text-white transition hover:bg-white/20" onClick={() => onSelectBarber(barbers[0])}>
              Start booking now
            </button>
          </div>
        </div>
        <div className="grid gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
            <strong className="block text-xl">3+</strong>
            <span className="text-sm text-slate-300">Top-rated barbers</span>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
            <strong className="block text-xl">4.9★</strong>
            <span className="text-sm text-slate-300">Average client rating</span>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
            <strong className="block text-xl">Same day</strong>
            <span className="text-sm text-slate-300">Quick slot booking</span>
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-zinc-950/80 p-5 shadow-[0_10px_40px_rgba(0,0,0,0.35)] sm:p-7">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">Choose a barber</p>
            <h2 className="text-2xl font-semibold text-white">Barbers available right now</h2>
          </div>
          <p className="text-sm text-slate-400">Select a barber and continue to services, timings, and booking.</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {barbers.map((barber) => (
            <article key={barber.id} className="rounded-2xl border border-white/10 bg-zinc-900/80 p-5">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 font-semibold text-slate-900">{barber.initials}</div>
                <div>
                  <h3 className="font-semibold text-white">{barber.name}</h3>
                  <p className="text-sm text-slate-400">{barber.shopName || barber.location}</p>
                </div>
              </div>
              <p className="mb-2 font-semibold text-amber-300">{barber.specialty}</p>
              <p className="mb-3 text-sm text-slate-400">{barber.description}</p>
              <div className="mb-4 flex flex-wrap gap-2 text-sm text-slate-300">
                <span className="rounded-full bg-white/10 px-2.5 py-1">⭐ {barber.rating}</span>
                <span className="rounded-full bg-white/10 px-2.5 py-1">{barber.experience}</span>
              </div>
              <button type="button" className="w-full rounded-full bg-amber-400 px-4 py-3 font-semibold text-black transition hover:bg-amber-300" onClick={() => onSelectBarber(barber)}>
                View profile
              </button>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

export default LandingScreen
