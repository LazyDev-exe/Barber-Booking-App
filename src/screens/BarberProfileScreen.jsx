function BarberProfileScreen({ barber, services, onBack, onChooseService }) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-zinc-950/80 p-5 shadow-[0_10px_40px_rgba(0,0,0,0.35)] sm:p-7">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/20" onClick={onBack}>
          ← Back
        </button>
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">Client flow</p>
          <h2 className="text-2xl font-semibold text-white">{barber.name}</h2>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        <span className="rounded-full bg-amber-400 px-3 py-2 text-sm font-semibold text-black">1. Barber</span>
        <span className="rounded-full bg-white/10 px-3 py-2 text-sm text-slate-300">2. Service & time</span>
        <span className="rounded-full bg-white/10 px-3 py-2 text-sm text-slate-300">3. Confirm</span>
      </div>

      <div className="mb-5 rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 font-semibold text-slate-900">{barber.initials}</div>
          <div>
            <h3 className="font-semibold text-white">{barber.name}</h3>
            <p className="text-sm text-amber-300">{barber.specialty}</p>
            <p className="text-sm text-slate-400">{barber.location}</p>
            {barber.shopName && <p className="text-sm text-slate-400">Shop: {barber.shopName}</p>}
          </div>
        </div>
        <p className="text-sm text-slate-300">{barber.description}</p>
      </div>

      <div className="grid gap-3">
        {services.map((service) => (
          <article key={service.name} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-zinc-900/80 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-1 inline-block rounded-full bg-amber-400/15 px-2.5 py-1 text-xs font-semibold text-amber-300">{service.tag}</p>
              <h3 className="font-semibold text-white">{service.name}</h3>
              <p className="text-sm text-slate-400">{service.duration}</p>
            </div>
            <div className="flex items-center gap-3 sm:justify-end">
              <strong className="text-lg font-semibold text-amber-300">PKR {service.price}</strong>
              <button type="button" className="rounded-full bg-amber-400 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-amber-300" onClick={() => onChooseService(service)}>
                Choose service
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default BarberProfileScreen
