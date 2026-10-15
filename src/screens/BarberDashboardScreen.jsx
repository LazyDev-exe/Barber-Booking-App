import { useState } from 'react'

function ReservationContact({ phone, reservation, barberProfile }) {
  const phoneNumber = phone?.trim()
  const phoneDigits = phoneNumber?.replace(/\D/g, '')

  if (!phoneNumber) {
    return <p className="mt-2 text-sm text-slate-400">WhatsApp number not provided</p>
  }

  const internationalDigits = phoneNumber.startsWith('00')
    ? phoneDigits.slice(2)
    : phoneDigits.startsWith('0')
      ? `92${phoneDigits.slice(1)}`
      : phoneDigits
  const callNumber = phoneNumber.startsWith('+') || phoneNumber.startsWith('00') || phoneDigits.startsWith('0')
    ? `+${internationalDigits}`
    : phoneDigits
  const confirmationMessage = [
    `Hi ${reservation.clientName}, your appointment${barberProfile.shopName ? ` at ${barberProfile.shopName}` : ''} is confirmed.`,
    `Barber: ${reservation.barberName || 'Your selected barber'}`,
    `Service: ${reservation.service}`,
    `Date: ${reservation.date}`,
    `Time: ${reservation.slotTime}`,
    barberProfile.address && `Address: ${barberProfile.address}`,
    'We look forward to seeing you!',
  ].filter(Boolean).join('\n')

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="text-slate-300">WhatsApp: {phoneNumber}</span>
      {phoneDigits && (
        <a
          href={`https://wa.me/${internationalDigits}?text=${encodeURIComponent(confirmationMessage)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-amber-300 hover:text-amber-200"
        >
          Send confirmation
        </a>
      )}
      {phoneDigits && (
        <a href={`tel:${callNumber}`} className="font-semibold text-amber-300 hover:text-amber-200">
          Call
        </a>
      )}
    </div>
  )
}

function BarberDashboardScreen({
  barberProfile,
  dashboardView,
  barbers,
  activeBarberId,
  onSelectBarber,
  onAddBarber,
  services,
  setServices,
  serviceForm,
  setServiceForm,
  onAddService,
  slots,
  slotForm,
  setSlotForm,
  onAddSlot,
  onToggleSlot,
  reservations,
  onUpdateReservation,
}) {
  const todayKey = new Date().toISOString().split('T')[0]
  const todayReservations = reservations.filter((reservation) => reservation.date === todayKey)
  const [editingServiceId, setEditingServiceId] = useState(null)
  const [editingServiceForm, setEditingServiceForm] = useState({ name: '', duration: '', price: '' })
  const [newBarberForm, setNewBarberForm] = useState({ name: '', specialty: '', description: '' })
  const [barberError, setBarberError] = useState('')
  const [slotError, setSlotError] = useState('')

  const handleSubmitNewBarber = (event) => {
    event.preventDefault()
    if (!onAddBarber(newBarberForm)) {
      setBarberError('A barber with this name already exists in your shop.')
      return
    }

    setNewBarberForm({ name: '', specialty: '', description: '' })
    setBarberError('')
  }

  const handleSubmitSlot = (event) => {
    event.preventDefault()
    if (!onAddSlot(slotForm.time)) {
      setSlotError('Choose a barber and use a time that is not already on their schedule.')
      return
    }

    setSlotForm({ time: '' })
    setSlotError('')
  }

  const handleDeleteService = (serviceId) => {
    setServices((current) => current.filter((service) => service.id !== serviceId))
    if (editingServiceId === serviceId) {
      setEditingServiceId(null)
      setEditingServiceForm({ name: '', duration: '', price: '' })
    }
  }

  const handleStartEditService = (service) => {
    setEditingServiceId(service.id)
    setEditingServiceForm({
      name: service.name,
      duration: service.duration,
      price: String(service.price),
    })
  }

  const handleSaveService = (event) => {
    event.preventDefault()

    if (!editingServiceForm.name || !editingServiceForm.duration || !editingServiceForm.price) {
      return
    }

    setServices((current) =>
      current.map((service) =>
        service.id === editingServiceId
          ? {
              ...service,
              name: editingServiceForm.name,
              duration: editingServiceForm.duration,
              price: Number(editingServiceForm.price),
            }
          : service,
      ),
    )
    setEditingServiceId(null)
    setEditingServiceForm({ name: '', duration: '', price: '' })
  }

  const handleCancelEditService = () => {
    setEditingServiceId(null)
    setEditingServiceForm({ name: '', duration: '', price: '' })
  }

  return (
    <section className="rounded-[28px] border border-slate-200 bg-zinc-800 p-5 shadow-[0_10px_40px_rgba(0,0,0,0.12)] sm:p-7">
      {dashboardView === 'reservations' ? (
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">Barber dashboard</p>
            <h2 className="text-3xl font-semibold text-white">{barberProfile.shopName || 'Your salon'}</h2>
            <p className="mt-2 text-sm text-slate-300">{barberProfile.address || 'Add your salon address'} • {barberProfile.email}</p>
            <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <p className="text-sm text-slate-300">{barberProfile.description || 'Add a short description to welcome clients.'}</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-3">
              <p className="text-sm text-slate-300">Barbers</p>
              <p className="text-xl font-semibold text-white">{barbers.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-3">
              <p className="text-sm text-slate-300">Services</p>
              <p className="text-xl font-semibold text-white">{services.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-3">
              <p className="text-sm text-slate-300">Slots</p>
              <p className="text-xl font-semibold text-white">{slots.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-3">
              <p className="text-sm text-slate-300">Today</p>
              <p className="text-xl font-semibold text-white">{todayReservations.length}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-6">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">Barber dashboard</p>
          <h2 className="text-3xl font-semibold text-white">Manage Your Shop</h2>
          <p className="mt-2 text-sm text-slate-300">{barberProfile.shopName} • {barberProfile.address}</p>
        </div>
      )}

      {dashboardView === 'manage' && (
        <>
      <div className="mb-6 rounded-2xl border border-slate-200 bg-black p-4">
        <div className="mb-3">
          <h3 className="text-lg font-semibold text-white">Add a barber to your shop</h3>
          <p className="text-sm text-slate-400">New barbers appear in the client directory and can have their own schedule.</p>
        </div>
        <form className="grid gap-3 md:grid-cols-3" onSubmit={handleSubmitNewBarber}>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Barber name</span>
            <input
              type="text"
              className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-2.5 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
              placeholder="e.g. Alex Morgan"
              value={newBarberForm.name}
              onChange={(event) => setNewBarberForm({ ...newBarberForm, name: event.target.value })}
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Specialty</span>
            <input
              type="text"
              className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-2.5 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
              placeholder="e.g. Fades and beard styling"
              value={newBarberForm.specialty}
              onChange={(event) => setNewBarberForm({ ...newBarberForm, specialty: event.target.value })}
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Short introduction (optional)</span>
            <input
              type="text"
              className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-2.5 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
              placeholder="Introduce this barber to clients"
              value={newBarberForm.description}
              onChange={(event) => setNewBarberForm({ ...newBarberForm, description: event.target.value })}
            />
          </label>
          <div className="md:col-span-3">
            <button type="submit" className="rounded-full bg-amber-400 px-4 py-2.5 font-semibold text-black transition hover:bg-amber-300">
              Add barber
            </button>
            {barberError && <p role="alert" className="mt-2 text-sm text-rose-400">{barberError}</p>}
          </div>
        </form>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-black p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">Add a service</h3>
                <p className="text-sm text-slate-400">Create services with prices and durations.</p>
              </div>
            </div>
            <form className="grid gap-3 md:grid-cols-3" onSubmit={onAddService}>
              <label className="grid gap-1.5 text-sm text-slate-300">
                <span>Service name</span>
                <input
                  type="text"
                  className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-2.5 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
                  placeholder="Classic Cut"
                  value={serviceForm.name}
                  onChange={(event) => setServiceForm({ ...serviceForm, name: event.target.value })}
                  required
                />
              </label>
              <label className="grid gap-1.5 text-sm text-slate-300">
                <span>Duration</span>
                <input
                  type="text"
                  className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-2.5 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
                  placeholder="30 min"
                  value={serviceForm.duration}
                  onChange={(event) => setServiceForm({ ...serviceForm, duration: event.target.value })}
                  required
                />
              </label>
              <label className="grid gap-1.5 text-sm text-slate-300">
                <span>Price</span>
                <input
                  type="number"
                  min="0"
                  className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-2.5 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
                  placeholder="20"
                  value={serviceForm.price}
                  onChange={(event) => setServiceForm({ ...serviceForm, price: event.target.value })}
                  required
                />
              </label>
              <div className="md:col-span-3">
                <button type="submit" className="rounded-full bg-slate-900 px-4 py-2.5 font-semibold text-white transition hover:bg-slate-700">
                  Add service
                </button>
              </div>
            </form>

            <div className="mt-4 space-y-2">
              {services.map((service) => (
                <div key={service.id} className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-3">
                  {editingServiceId === service.id ? (
                    <form className="space-y-2" onSubmit={handleSaveService}>
                      <div className="grid gap-2 md:grid-cols-3">
                        <label className="grid gap-1.5 text-sm text-slate-300">
                          <span>Name</span>
                          <input
                            type="text"
                            className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-2 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
                            value={editingServiceForm.name}
                            onChange={(event) => setEditingServiceForm({ ...editingServiceForm, name: event.target.value })}
                            required
                          />
                        </label>
                        <label className="grid gap-1.5 text-sm text-slate-300">
                          <span>Duration</span>
                          <input
                            type="text"
                            className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-2 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
                            value={editingServiceForm.duration}
                            onChange={(event) => setEditingServiceForm({ ...editingServiceForm, duration: event.target.value })}
                            required
                          />
                        </label>
                        <label className="grid gap-1.5 text-sm text-slate-300">
                          <span>Price</span>
                          <input
                            type="number"
                            min="0"
                            className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-2 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
                            value={editingServiceForm.price}
                            onChange={(event) => setEditingServiceForm({ ...editingServiceForm, price: event.target.value })}
                            required
                          />
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <button type="submit" className="rounded-full bg-amber-400 px-3 py-2 text-sm font-semibold text-black">Save</button>
                        <button type="button" className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700" onClick={handleCancelEditService}>Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-white">{service.name}</p>
                        <p className="text-sm text-slate-300">{service.duration}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-amber-300">PKR {service.price}</p>
                        <button type="button" className="rounded-full border border-white/10 p-2 text-lg" onClick={() => handleStartEditService(service)} aria-label={`Edit ${service.name}`}>
                          ✏️
                        </button>
                        <button type="button" className="rounded-full border border-white/10 p-2 text-lg" onClick={() => handleDeleteService(service.id)} aria-label={`Delete ${service.name}`}>
                          🗑️
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-black p-4">
            <div className="mb-3">
              <h3 className="text-lg font-semibold text-white">Manage time slots</h3>
              <p className="text-sm text-slate-400">Choose a barber to manage that barber&apos;s appointment times.</p>
            </div>
            {barbers.length > 0 ? (
              <label className="mb-3 grid gap-1.5 text-sm text-slate-300">
                <span>Barber</span>
                <select
                  className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-2.5 text-white outline-none focus:border-amber-400"
                  value={activeBarberId}
                  onChange={(event) => onSelectBarber(event.target.value)}
                  required
                >
                  {barbers.map((barber) => <option key={barber.id} value={barber.id}>{barber.name}</option>)}
                </select>
              </label>
            ) : (
              <p className="mb-3 rounded-2xl border border-dashed border-white/20 p-3 text-sm text-slate-300">Add a barber to your shop before creating their schedule.</p>
            )}
            <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmitSlot}>
              <label className="flex-1 grid gap-1.5 text-sm text-slate-300">
                <span>Time</span>
                <input
                  type="time"
                  className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-2.5 text-white outline-none focus:border-amber-400"
                  value={slotForm.time}
                  onChange={(event) => setSlotForm({ ...slotForm, time: event.target.value })}
                  disabled={!activeBarberId || barbers.length === 0}
                  required
                />
              </label>
              <div className="flex items-end">
                <button type="submit" className="rounded-full bg-slate-900 px-4 py-2.5 font-semibold text-white transition hover:bg-slate-700">
                  Add slot
                </button>
              </div>
            </form>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {slots.map((slot) => (
                <div key={slot.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white px-3 py-3">
                  <div>
                    <p className="font-semibold text-slate-900">{slot.time}</p>
                    <p className={`text-sm ${slot.available ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {slot.booked ? 'Booked' : slot.available ? 'Available' : 'Paused'}
                    </p>
                  </div>
                  <button type="button" disabled={slot.booked} className={`rounded-full px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${slot.available ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`} onClick={() => onToggleSlot(slot.id)}>
                    {slot.booked ? 'Booked' : slot.available ? 'Pause' : 'Enable'}
                  </button>
                </div>
              ))}
            </div>
            {slotError && <p role="alert" className="mt-2 text-sm text-rose-400">{slotError}</p>}
          </div>
        </div>
      </div>
        </>
      )}

      {dashboardView === 'reservations' && (
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-black p-4">
            <div className="mb-3">
              <h3 className="text-lg font-semibold text-white">Today&apos;s reservations</h3>
              <p className="text-sm text-slate-400">Your bookings scheduled for today.</p>
            </div>
            <div className="space-y-2">
              {todayReservations.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-white/20 bg-slate-800/70 p-3 text-sm text-slate-300">No bookings for today yet.</p>
              ) : (
                todayReservations.map((reservation) => (
                  <div key={reservation.id} className="rounded-2xl border border-white/10 bg-[#262729] p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-white">{reservation.clientName}</p>
                        <p className="text-sm text-slate-300">{reservation.barberName ? `${reservation.barberName} • ` : ''}{reservation.service} • {reservation.slotTime}</p>
                        <ReservationContact phone={reservation.clientPhone} reservation={reservation} barberProfile={barberProfile} />
                      </div>
                      <span className="rounded-full bg-amber-400/15 px-2.5 py-1 text-xs font-semibold text-amber-300">{reservation.status}</span>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <button type="button" className="rounded-full bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-700" onClick={() => onUpdateReservation(reservation.id, 'Completed')}>
                        Mark done
                      </button>
                      <button type="button" className="rounded-full bg-white/10 px-3 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/20" onClick={() => onUpdateReservation(reservation.id, 'Cancelled')}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-black p-4">
            <div className="mb-3">
              <h3 className="text-lg font-semibold text-white">All reservations</h3>
              <p className="text-sm text-slate-400">A complete view of your booking history.</p>
            </div>
            <div className="space-y-2">
              {reservations.map((reservation) => (
                <div key={reservation.id} className="rounded-2xl border border-white/10 bg-[#262729] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{reservation.clientName}</p>
                      <p className="text-sm text-slate-300">{reservation.barberName ? `${reservation.barberName} • ` : ''}{reservation.service} • {reservation.slotTime}</p>
                      <p className="text-xs text-slate-400">{reservation.date}</p>
                      <ReservationContact phone={reservation.clientPhone} reservation={reservation} barberProfile={barberProfile} />
                    </div>
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-300">{reservation.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      )}
    </section>
  )
}

export default BarberDashboardScreen
