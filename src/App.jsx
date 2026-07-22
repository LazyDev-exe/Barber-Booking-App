import { useState } from 'react'
import { barbers } from './data/barbers'
import LandingScreen from './screens/LandingScreen'
import BarberProfileScreen from './screens/BarberProfileScreen'
import BarberAuthScreen from './screens/BarberAuthScreen'
import BarberDashboardScreen from './screens/BarberDashboardScreen'
import ReservationModal from './components/ReservationModal'
import BarberRegisterModal from './components/BarberRegisterModal'

function App() {
  const [currentStep, setCurrentStep] = useState('home')
  const [selectedBarber, setSelectedBarber] = useState(barbers[0])
  const [selectedService, setSelectedService] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showBarberModal, setShowBarberModal] = useState(false)
  const [reservationConfirmed, setReservationConfirmed] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' })
  const [authData, setAuthData] = useState({ email: '', password: '' })
  const [barberRegisterData, setBarberRegisterData] = useState({ shopName: '', address: '', email: '', password: '' })
  const [barberAuthReady, setBarberAuthReady] = useState(false)
  const [barberProfile, setBarberProfile] = useState({ shopName: '', address: '', email: '', description: '' })
  const [services, setServices] = useState([
    { id: 1, name: 'Classic Haircut', duration: '30 min', price: 20 },
    { id: 2, name: 'Beard Trim', duration: '20 min', price: 15 },
  ])
  const [serviceForm, setServiceForm] = useState({ name: '', duration: '', price: '' })
  const [slots, setSlots] = useState([
    { id: 1, time: '09:00', available: true },
    { id: 2, time: '10:30', available: true },
  ])
  const [slotForm, setSlotForm] = useState({ time: '' })
  const [reservations, setReservations] = useState([
    { id: 1, clientName: 'Ali Khan', service: 'Classic Haircut', slotTime: '09:00', date: '2026-07-22', status: 'Booked' },
    { id: 2, clientName: 'Sara Ahmed', service: 'Beard Trim', slotTime: '10:30', date: '2026-07-23', status: 'Booked' },
  ])

  const handleSelectBarber = (barber) => {
    setSelectedBarber(barber)
    setSelectedService(null)
    setSelectedSlot(null)
    setShowModal(false)
    setReservationConfirmed(false)
    setFormData({ name: '', email: '', phone: '' })
    setCurrentStep('services')
  }

  const handleServiceSelect = (service) => {
    setSelectedService(service)
    setSelectedSlot(null)
    setCurrentStep('booking')
  }

  const handleReserve = (event) => {
    event.preventDefault()

    if (!formData.name || !formData.email || !formData.phone) {
      return
    }

    setReservationConfirmed(true)
    setShowModal(false)
    setCurrentStep('confirmation')
  }

  const resetFlow = () => {
    setCurrentStep('home')
    setSelectedService(null)
    setSelectedSlot(null)
    setShowModal(false)
    setShowBarberModal(false)
    setReservationConfirmed(false)
    setFormData({ name: '', email: '', phone: '' })
    setAuthData({ email: '', password: '' })
    setBarberRegisterData({ shopName: '', address: '', email: '', password: '' })
    setBarberAuthReady(false)
    setBarberProfile({ shopName: '', address: '', email: '' })
    setServices([
      { id: 1, name: 'Classic Haircut', duration: '30 min', price: 20 },
      { id: 2, name: 'Beard Trim', duration: '20 min', price: 15 },
    ])
    setServiceForm({ name: '', duration: '', price: '' })
    setSlots([
      { id: 1, time: '09:00', available: true },
      { id: 2, time: '10:30', available: true },
    ])
    setSlotForm({ time: '' })
    setReservations([
      { id: 1, clientName: 'Ali Khan', service: 'Classic Haircut', slotTime: '09:00', date: '2026-07-22', status: 'Booked' },
      { id: 2, clientName: 'Sara Ahmed', service: 'Beard Trim', slotTime: '10:30', date: '2026-07-23', status: 'Booked' },
    ])
  }

  const handleBarberLogin = (event) => {
    event.preventDefault()

    if (!authData.email || !authData.password) {
      return
    }

    setBarberProfile({
      shopName: 'Luxe Cuts Studio',
      address: '123 Main Street',
      email: authData.email,
      description: 'Premium grooming in a modern setting with expert precision.',
    })
    setBarberAuthReady(true)
  }

  const handleBarberRegister = (event) => {
    event.preventDefault()

    if (!barberRegisterData.shopName || !barberRegisterData.address || !barberRegisterData.email || !barberRegisterData.password) {
      return
    }

    setShowBarberModal(false)
    setAuthData({ email: barberRegisterData.email, password: barberRegisterData.password })
    setBarberProfile({
      shopName: barberRegisterData.shopName,
      address: barberRegisterData.address,
      email: barberRegisterData.email,
      description: 'A welcoming shop focused on sharp cuts and standout service.',
    })
    setBarberAuthReady(true)
  }

  const handleBarberSignOut = () => {
    setCurrentStep('barber-auth')
    setBarberAuthReady(false)
    setAuthData({ email: '', password: '' })
    setBarberProfile({ shopName: '', address: '', email: '' })
  }

  const handleAddService = (event) => {
    event.preventDefault()

    if (!serviceForm.name || !serviceForm.duration || !serviceForm.price) {
      return
    }

    setServices((current) => [
      ...current,
      {
        id: Date.now(),
        name: serviceForm.name,
        duration: serviceForm.duration,
        price: Number(serviceForm.price),
      },
    ])
    setServiceForm({ name: '', duration: '', price: '' })
  }

  const handleAddSlot = (event) => {
    event.preventDefault()

    if (!slotForm.time) {
      return
    }

    setSlots((current) => [
      ...current,
      {
        id: Date.now(),
        time: slotForm.time,
        available: true,
      },
    ])
    setSlotForm({ time: '' })
  }

  const handleToggleSlot = (slotId) => {
    setSlots((current) => current.map((slot) => (slot.id === slotId ? { ...slot, available: !slot.available } : slot)))
  }

  const handleUpdateReservation = (reservationId, nextStatus) => {
    setReservations((current) => current.map((reservation) => (reservation.id === reservationId ? { ...reservation, status: nextStatus } : reservation)))
  }

  return (
    <div className="min-h-screen bg-transparent px-4 py-5 sm:px-6 lg:px-8">
      <header className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-amber-400/30 bg-black/70 px-4 py-3 shadow-[0_0_40px_rgba(245,158,11,0.1)] backdrop-blur sm:px-6">
        <div>
          <p className="text-lg font-extrabold text-white">BarberHub</p>
          <span className="text-sm text-slate-400">Reserve your perfect cut</span>
        </div>
        <div className="flex items-center gap-2">
          {barberAuthReady && currentStep === 'barber-auth' ? (
            <button type="button" className="rounded-full border border-amber-400 bg-amber-400 px-4 py-2 text-sm font-semibold text-black transition hover:bg-amber-300" onClick={handleBarberSignOut}>
              Sign Out
            </button>
          ) : (
            <button type="button" className="rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-300 transition hover:bg-amber-400/20" onClick={() => setCurrentStep('barber-auth')}>
              Open Barber Dashboard
            </button>
          )}
          <button type="button" className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/20" onClick={resetFlow}>
            Browse barbers
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-6 py-6">
        {currentStep === 'home' && (
          <LandingScreen
            barbers={barbers}
            onSelectBarber={handleSelectBarber}
            onExploreBarbers={() => setCurrentStep('services')}
          />
        )}

        {currentStep === 'barber-auth' && !barberAuthReady && (
          <BarberAuthScreen
            authData={authData}
            setAuthData={setAuthData}
            onLogin={handleBarberLogin}
            onOpenRegister={() => setShowBarberModal(true)}
            onBack={resetFlow}
          />
        )}

        {currentStep === 'barber-auth' && barberAuthReady && (
          <BarberDashboardScreen
            barberProfile={barberProfile}
            setBarberProfile={setBarberProfile}
            services={services}
            setServices={setServices}
            serviceForm={serviceForm}
            setServiceForm={setServiceForm}
            onAddService={handleAddService}
            slots={slots}
            slotForm={slotForm}
            setSlotForm={setSlotForm}
            onAddSlot={handleAddSlot}
            onToggleSlot={handleToggleSlot}
            reservations={reservations}
            onUpdateReservation={handleUpdateReservation}
          />
        )}

        {currentStep === 'services' && (
          <BarberProfileScreen
            barber={selectedBarber}
            onBack={resetFlow}
            onChooseService={handleServiceSelect}
          />
        )}

        {currentStep === 'booking' && (
          <section className="rounded-[28px] border border-white/10 bg-zinc-950/80 p-5 shadow-[0_10px_40px_rgba(0,0,0,0.35)] sm:p-7">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button type="button" className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/20" onClick={resetFlow}>
                ← Back
              </button>
              <div>
                <p className="mb-1 text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">Client flow</p>
                <h2 className="text-2xl font-semibold text-white">{selectedBarber.name}</h2>
              </div>
            </div>

            <div className="mb-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/10 px-3 py-2 text-sm text-slate-300">1. Barber</span>
              <span className="rounded-full bg-amber-400 px-3 py-2 text-sm font-semibold text-black">2. Service & time</span>
              <span className="rounded-full bg-white/10 px-3 py-2 text-sm text-slate-300">3. Confirm</span>
            </div>

            <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-white/10 bg-zinc-900/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="mb-1 text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">Selected service</p>
                <h3 className="font-semibold text-white">{selectedService?.name}</h3>
                <p className="text-sm text-slate-400">{selectedService?.duration}</p>
              </div>
              <div className="text-2xl font-semibold text-amber-300">PKR {selectedService?.price}</div>
            </div>

            <div className="mb-5">
              <div className="mb-2">
                <p className="mb-1 text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">Choose your slot</p>
                <h3 className="text-lg font-semibold text-white">Available appointment times</h3>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {selectedBarber.availableSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`rounded-2xl border px-4 py-3 font-semibold transition ${selectedSlot === slot ? 'border-amber-400 bg-amber-400 text-black' : 'border-white/10 bg-zinc-900/80 text-slate-200 hover:border-amber-400/40'}`}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-start">
              <button type="button" className="rounded-full bg-amber-400 px-5 py-3 font-semibold text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60" onClick={() => setShowModal(true)} disabled={!selectedSlot}>
                Reserve your slot
              </button>
            </div>
          </section>
        )}

        {currentStep === 'confirmation' && (
          <section className="rounded-[28px] border border-white/10 bg-zinc-950/80 p-5 shadow-[0_10px_40px_rgba(0,0,0,0.35)] sm:p-7">
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-6 text-center">
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-emerald-400">Reservation confirmed</p>
              <h3 className="mb-2 text-xl font-semibold text-white">Thank you, {formData.name || 'friend'}!</h3>
              <p className="text-slate-300">
                Your booking with {selectedBarber.name} is set for {selectedService?.name} at {selectedSlot}.
              </p>
              <button type="button" className="mt-4 rounded-full bg-amber-400 px-5 py-3 font-semibold text-black transition hover:bg-amber-300" onClick={resetFlow}>
                Book another visit
              </button>
            </div>
          </section>
        )}
      </main>

      <ReservationModal
        isOpen={showModal}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleReserve}
        onClose={() => setShowModal(false)}
      />

      <BarberRegisterModal
        isOpen={showBarberModal}
        formData={barberRegisterData}
        setFormData={setBarberRegisterData}
        onSubmit={handleBarberRegister}
        onClose={() => setShowBarberModal(false)}
      />
    </div>
  )
}

export default App
