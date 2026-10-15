import { useEffect, useState } from 'react'
import { barbers } from './data/barbers'
import LandingScreen from './screens/LandingScreen'
import BarberProfileScreen from './screens/BarberProfileScreen'
import BarberAuthScreen from './screens/BarberAuthScreen'
import BarberDashboardScreen from './screens/BarberDashboardScreen'
import ReservationModal from './components/ReservationModal'
import BarberRegisterModal from './components/BarberRegisterModal'
import AccountSettingsModal from './components/AccountSettingsModal'

const getLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

async function requestApi(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}

function App() {
  const [currentStep, setCurrentStep] = useState('home')
  const [selectedBarber, setSelectedBarber] = useState(barbers[0])
  const [selectedService, setSelectedService] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [selectedDate, setSelectedDate] = useState(getLocalDateKey)
  const [showModal, setShowModal] = useState(false)
  const [showBarberModal, setShowBarberModal] = useState(false)
  const [showAccountSettings, setShowAccountSettings] = useState(false)
  const [accountSettingsForm, setAccountSettingsForm] = useState({ shopName: '', address: '', description: '' })
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [confirmedAppointment, setConfirmedAppointment] = useState(null)
  const [emailStatus, setEmailStatus] = useState({ status: 'idle', message: '' })
  const [isSubmittingReservation, setIsSubmittingReservation] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' })
  const [authData, setAuthData] = useState({ email: '', password: '' })
  const [barberRegisterData, setBarberRegisterData] = useState({ shopName: '', address: '', email: '', password: '' })
  const [barberAuthReady, setBarberAuthReady] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [settingsError, setSettingsError] = useState('')
  const [dashboardView, setDashboardView] = useState('reservations')
  const [barberProfile, setBarberProfile] = useState({ shopName: '', address: '', email: '', description: '' })
  const [teamBarbers, setTeamBarbers] = useState(barbers)
  const [activeBarberId, setActiveBarberId] = useState('')
  const [services, setServices] = useState([
    { id: 1, name: 'Classic Haircut', duration: '30 min', price: 20 },
    { id: 2, name: 'Beard Trim', duration: '20 min', price: 15 },
  ])
  const [serviceForm, setServiceForm] = useState({ name: '', duration: '', price: '' })
  const [barberSchedules, setBarberSchedules] = useState(() => Object.fromEntries(
    barbers.map((barber) => [
      barber.id,
      barber.availableSlots.map((time, index) => ({
        id: `${barber.id}-${index}`,
        time,
        available: true,
        booked: false,
      })),
    ]),
  ))
  const [slotForm, setSlotForm] = useState({ time: '' })
  const [reservations, setReservations] = useState([
    { id: 1, clientName: 'Ali Khan', service: 'Classic Haircut', slotTime: '09:00', date: '2026-07-22', status: 'Booked' },
    { id: 2, clientName: 'Sara Ahmed', service: 'Beard Trim', slotTime: '10:30', date: '2026-07-23', status: 'Booked' },
  ])
  const shopBarbers = teamBarbers.filter((barber) => barber.shopName === barberProfile.shopName)
  const dashboardSlots = (barberSchedules[activeBarberId] || []).map((slot) => ({
    ...slot,
    booked: reservations.some((reservation) =>
      reservation.barberId === activeBarberId &&
      reservation.slotId === slot.id &&
      reservation.date === getLocalDateKey() &&
      reservation.status === 'Booked',
    ),
  }))
  const availableSlots = (barberSchedules[selectedBarber.id] || []).filter((slot) =>
    slot.available && !reservations.some((reservation) =>
      reservation.barberId === selectedBarber.id &&
      reservation.slotId === slot.id &&
      reservation.date === selectedDate &&
      reservation.status === 'Booked',
    ),
  )
  const selectedSlotDetails = availableSlots.find((slot) => slot.id === selectedSlot)

  useEffect(() => {
    let isActive = true
    requestApi('/api/barber/me')
      .then(({ barber }) => {
        if (!isActive) return
        setBarberProfile(barber)
        setDashboardView('reservations')
        setBarberAuthReady(true)
        setCurrentStep('barber-auth')
      })
      .catch((error) => {
        if (isActive && !/sign in/i.test(error.message)) setAuthError(error.message)
      })
    return () => {
      isActive = false
    }
  }, [])

  const handleSelectBarber = (barber) => {
    setSelectedBarber(barber)
    setSelectedService(null)
    setSelectedSlot(null)
    setShowModal(false)
    setConfirmedAppointment(null)
    setFormData({ name: '', email: '', phone: '' })
    setCurrentStep('services')
  }

  const handleServiceSelect = (service) => {
    setSelectedService(service)
    setSelectedSlot(null)
    setCurrentStep('booking')
  }

  const sendAppointmentConfirmation = async (appointment) => {
    const response = await fetch('/api/appointment-confirmation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointment),
    })
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || 'The confirmation email could not be sent.')
    }
  }

  const handleReserve = async (event) => {
    event.preventDefault()

    if (isSubmittingReservation || !formData.name || !formData.email || !formData.phone) {
      return
    }

    if (!selectedSlotDetails?.available) {
      return
    }

    const appointment = {
      clientName: formData.name.trim(),
      clientEmail: formData.email.trim(),
      barberName: selectedBarber.name,
      shopName: selectedBarber.shopName,
      shopAddress: selectedBarber.location,
      serviceName: selectedService.name,
      slotTime: selectedSlotDetails.time,
      date: selectedDate,
    }
    setIsSubmittingReservation(true)
    setReservations((current) => [
      ...current,
      {
        id: Date.now(),
        clientName: formData.name,
        clientEmail: formData.email,
        clientPhone: formData.phone,
        barberId: selectedBarber.id,
        barberName: selectedBarber.name,
        slotId: selectedSlotDetails.id,
        service: selectedService.name,
        slotTime: selectedSlotDetails.time,
        date: selectedDate,
        status: 'Booked',
      },
    ])
    setConfirmedAppointment(appointment)
    setEmailStatus({ status: 'sending', message: `Sending confirmation to ${appointment.clientEmail}…` })
    setShowModal(false)
    setCurrentStep('confirmation')
    try {
      await sendAppointmentConfirmation(appointment)
      setEmailStatus({ status: 'sent', message: `Confirmation email sent to ${appointment.clientEmail}.` })
    } catch (error) {
      setEmailStatus({
        status: 'failed',
        message: error instanceof Error ? error.message : 'The confirmation email could not be sent.',
      })
    } finally {
      setIsSubmittingReservation(false)
    }
  }

  const handleRetryConfirmation = async () => {
    if (!confirmedAppointment || emailStatus.status === 'sending') return

    setIsSubmittingReservation(true)
    setEmailStatus({ status: 'sending', message: `Sending confirmation to ${confirmedAppointment.clientEmail}…` })
    try {
      await sendAppointmentConfirmation(confirmedAppointment)
      setEmailStatus({ status: 'sent', message: `Confirmation email sent to ${confirmedAppointment.clientEmail}.` })
    } catch (error) {
      setEmailStatus({
        status: 'failed',
        message: error instanceof Error ? error.message : 'The confirmation email could not be sent.',
      })
    } finally {
      setIsSubmittingReservation(false)
    }
  }

  const resetFlow = () => {
    setCurrentStep('home')
    setSelectedService(null)
    setSelectedSlot(null)
    setShowModal(false)
    setShowBarberModal(false)
    setConfirmedAppointment(null)
    setEmailStatus({ status: 'idle', message: '' })
    setFormData({ name: '', email: '', phone: '' })
    setAuthData({ email: '', password: '' })
    setBarberRegisterData({ shopName: '', address: '', email: '', password: '' })
    setBarberAuthReady(false)
    setBarberProfile({ shopName: '', address: '', email: '' })
    setServiceForm({ name: '', duration: '', price: '' })
    setSlotForm({ time: '' })
  }

  const activateBarber = (barber) => {
    setBarberProfile(barber)
    setDashboardView('reservations')
    setActiveBarberId(teamBarbers.find((item) => item.shopName === barber.shopName)?.id || '')
    setBarberAuthReady(true)
    setCurrentStep('barber-auth')
    setAuthError('')
  }

  const handleBarberLogin = async (event) => {
    event.preventDefault()

    if (!authData.email || !authData.password) {
      return
    }

    setAuthLoading(true)
    setAuthError('')
    try {
      const { barber } = await requestApi('/api/barber/login', {
        method: 'POST',
        body: JSON.stringify(authData),
      })
      activateBarber(barber)
      setAuthData({ email: barber.email, password: '' })
    } catch (error) {
      setAuthError(error.message)
    } finally {
      setAuthLoading(false)
    }
  }

  const handleBarberRegister = async (event) => {
    event.preventDefault()

    if (!barberRegisterData.shopName || !barberRegisterData.address || !barberRegisterData.email || !barberRegisterData.password) {
      return
    }

    setAuthLoading(true)
    setAuthError('')
    try {
      const { barber } = await requestApi('/api/barber/register', {
        method: 'POST',
        body: JSON.stringify(barberRegisterData),
      })
      setShowBarberModal(false)
      setBarberRegisterData({ shopName: '', address: '', email: '', password: '' })
      setAuthData({ email: barber.email, password: '' })
      activateBarber(barber)
    } catch (error) {
      setAuthError(error.message)
    } finally {
      setAuthLoading(false)
    }
  }

  const handleBarberSignOut = async () => {
    try {
      await requestApi('/api/barber/logout', { method: 'POST', body: '{}' })
    } catch (error) {
      setAuthError(error.message)
      return
    }
    setCurrentStep('barber-auth')
    setBarberAuthReady(false)
    setAuthData({ email: '', password: '' })
    setBarberProfile({ shopName: '', address: '', email: '' })
    setActiveBarberId('')
  }

  const handleSaveAccountSettings = async (event) => {
    event.preventDefault()
    const nextProfile = {
      ...barberProfile,
      shopName: accountSettingsForm.shopName.trim(),
      address: accountSettingsForm.address.trim(),
      description: accountSettingsForm.description.trim(),
    }

    if (!nextProfile.shopName || !nextProfile.address) return

    setSettingsError('')
    try {
      const { barber } = await requestApi('/api/barber/account', {
        method: 'PATCH',
        body: JSON.stringify({
          shopName: nextProfile.shopName,
          address: nextProfile.address,
          description: nextProfile.description,
        }),
      })
      setBarberProfile(barber)
      setTeamBarbers((current) => current.map((item) =>
        item.shopName === barberProfile.shopName
          ? { ...item, shopName: barber.shopName, location: barber.address }
          : item,
      ))
      setShowAccountSettings(false)
    } catch (error) {
      setSettingsError(error.message)
    }
  }

  const handleChangePassword = async ({ currentPassword, newPassword }) => {
    return requestApi('/api/barber/password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    })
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

  const handleAddSlot = (time) => {
    const schedule = barberSchedules[activeBarberId] || []
    if (!time || !activeBarberId || schedule.some((slot) => slot.time === time)) return false
    setBarberSchedules((current) => ({
      ...current,
      [activeBarberId]: [
        ...(current[activeBarberId] || []),
        { id: `${activeBarberId}-${Date.now()}`, time, available: true, booked: false },
      ],
    }))
    return true
  }

  const handleToggleSlot = (slotId) => {
    setBarberSchedules((current) => ({
      ...current,
      [activeBarberId]: (current[activeBarberId] || []).map((slot) =>
        slot.id === slotId && !slot.booked ? { ...slot, available: !slot.available } : slot,
      ),
    }))
  }

  const handleAddBarber = (barberDetails) => {
    const name = barberDetails.name.trim()
    const specialty = barberDetails.specialty.trim()
    if (!name || !specialty || shopBarbers.some((barber) => barber.name.toLowerCase() === name.toLowerCase())) {
      return false
    }

    const newBarber = {
      id: `staff-${Date.now()}`,
      name,
      specialty,
      rating: 'New',
      experience: 'New to the team',
      location: barberProfile.address || barberProfile.shopName,
      shopName: barberProfile.shopName,
      description: barberDetails.description.trim() || `${name} is part of the ${barberProfile.shopName} team.`,
      initials: name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
      services: services.map((service) => ({ ...service, tag: 'Shop service' })),
      availableSlots: [],
    }

    setTeamBarbers((current) => [...current, newBarber])
    setBarberSchedules((current) => ({ ...current, [newBarber.id]: [] }))
    setActiveBarberId(newBarber.id)
    return true
  }

  const handleUpdateReservation = (reservationId, nextStatus) => {
    setReservations((current) => current.map((reservation) => (reservation.id === reservationId ? { ...reservation, status: nextStatus } : reservation)))
  }

  const handleSelectManagedBarber = (barberId) => {
    setActiveBarberId(barberId)
    setSlotForm({ time: '' })
  }

  return (
    <div className="min-h-screen bg-transparent px-4 py-5 sm:px-6 lg:px-8">
      <header className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-amber-400/30 bg-black/70 px-4 py-3 shadow-[0_0_40px_rgba(245,158,11,0.1)] backdrop-blur sm:px-6">
        <div>
          <p className="text-lg font-extrabold text-white">BarberHub</p>
          <span className="text-sm text-slate-400">Reserve your perfect cut</span>
        </div>
        <div className="relative">
          <button
            type="button"
            className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/10 transition hover:bg-white/20"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            aria-controls="site-navigation-menu"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <span className="h-0.5 w-5 rounded-full bg-white" />
            <span className="h-0.5 w-5 rounded-full bg-white" />
            <span className="h-0.5 w-5 rounded-full bg-white" />
          </button>
          {isMenuOpen && (
            <nav id="site-navigation-menu" className="absolute right-0 top-full z-20 mt-3 flex min-w-52 flex-col gap-1 rounded-2xl border border-white/10 bg-zinc-950 p-2 shadow-xl">
              {barberAuthReady && currentStep === 'barber-auth' ? (
                <>
                  <button
                    type="button"
                    className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-100 transition hover:bg-white/10"
                    onClick={() => {
                      setDashboardView((view) => view === 'reservations' ? 'manage' : 'reservations')
                      setIsMenuOpen(false)
                    }}
                  >
                    {dashboardView === 'reservations' ? 'Manage Your Shop' : 'Dashboard Home'}
                  </button>
                  <button
                    type="button"
                    className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-100 transition hover:bg-white/10"
                    onClick={() => {
                      setAccountSettingsForm({
                        shopName: barberProfile.shopName,
                        address: barberProfile.address,
                        description: barberProfile.description,
                      })
                      setShowAccountSettings(true)
                      setIsMenuOpen(false)
                    }}
                  >
                    Account settings
                  </button>
                  <button
                    type="button"
                    className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-amber-300 transition hover:bg-white/10"
                    onClick={() => {
                      handleBarberSignOut()
                      setIsMenuOpen(false)
                    }}
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-amber-300 transition hover:bg-white/10"
                  onClick={() => {
                    setCurrentStep('barber-auth')
                    setIsMenuOpen(false)
                  }}
                >
                  Open Barber Dashboard
                </button>
              )}
              {currentStep !== 'barber-auth' && (
                <button
                  type="button"
                  className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-100 transition hover:bg-white/10"
                  onClick={() => {
                    resetFlow()
                    setIsMenuOpen(false)
                  }}
                >
                  Browse Barbers
                </button>
              )}
            </nav>
          )}
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-6 py-6">
        {currentStep === 'home' && (
          <LandingScreen
            barbers={teamBarbers}
            onSelectBarber={handleSelectBarber}
            onExploreBarbers={() => setCurrentStep('services')}
          />
        )}

        {currentStep === 'barber-auth' && !barberAuthReady && (
          <BarberAuthScreen
            authData={authData}
            setAuthData={setAuthData}
            onLogin={handleBarberLogin}
            error={authError}
            isLoading={authLoading}
            onOpenRegister={() => setShowBarberModal(true)}
            onBack={resetFlow}
          />
        )}

        {currentStep === 'barber-auth' && barberAuthReady && (
          <BarberDashboardScreen
            barberProfile={barberProfile}
            dashboardView={dashboardView}
            barbers={shopBarbers}
            activeBarberId={activeBarberId}
            onSelectBarber={handleSelectManagedBarber}
            onAddBarber={handleAddBarber}
            services={services}
            setServices={setServices}
            serviceForm={serviceForm}
            setServiceForm={setServiceForm}
            onAddService={handleAddService}
            slots={dashboardSlots}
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
            services={selectedBarber.shopName ? services.map((service) => ({ ...service, tag: 'Shop service' })) : selectedBarber.services}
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
              <label className="mb-3 grid max-w-xs gap-1.5 text-sm text-slate-300">
                <span>Appointment date</span>
                <input
                  type="date"
                  className="rounded-2xl border border-white/10 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-amber-400"
                  value={selectedDate}
                  min={getLocalDateKey()}
                  onChange={(event) => {
                    setSelectedDate(event.target.value)
                    setSelectedSlot(null)
                  }}
                  required
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {availableSlots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    className={`rounded-2xl border px-4 py-3 font-semibold transition ${selectedSlot === slot.id ? 'border-amber-400 bg-amber-400 text-black' : 'border-white/10 bg-zinc-900/80 text-slate-200 hover:border-amber-400/40'}`}
                    onClick={() => setSelectedSlot(slot.id)}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
              {availableSlots.length === 0 && (
                <p className="mt-3 rounded-2xl border border-dashed border-white/20 bg-zinc-900/80 p-4 text-sm text-slate-300">
                  No available slots for this barber right now. Please choose another barber.
                </p>
              )}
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
                Your booking with {confirmedAppointment?.barberName} is set for {confirmedAppointment?.serviceName} on {confirmedAppointment?.date} at {confirmedAppointment?.slotTime}.
                {confirmedAppointment?.shopName && ` at ${confirmedAppointment.shopName}.`}
              </p>
              <p
                role="status"
                className={`mt-4 text-sm ${emailStatus.status === 'failed' ? 'text-rose-300' : emailStatus.status === 'sent' ? 'text-emerald-300' : 'text-slate-300'}`}
              >
                {emailStatus.message}
              </p>
              {emailStatus.status === 'failed' && (
                <button
                  type="button"
                  className="mt-3 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-60"
                  onClick={handleRetryConfirmation}
                  disabled={isSubmittingReservation}
                >
                  Retry email
                </button>
              )}
              <button type="button" disabled={emailStatus.status === 'sending'} className="mt-4 rounded-full bg-amber-400 px-5 py-3 font-semibold text-black transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60" onClick={resetFlow}>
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
        isSubmitting={isSubmittingReservation}
      />

      <BarberRegisterModal
        isOpen={showBarberModal}
        formData={barberRegisterData}
        setFormData={setBarberRegisterData}
        onSubmit={handleBarberRegister}
        error={authError}
        isLoading={authLoading}
        onClose={() => setShowBarberModal(false)}
      />

      <AccountSettingsModal
        isOpen={showAccountSettings}
        formData={accountSettingsForm}
        setFormData={setAccountSettingsForm}
        onSubmit={handleSaveAccountSettings}
        error={settingsError}
        onChangePassword={handleChangePassword}
        onClose={() => setShowAccountSettings(false)}
      />
    </div>
  )
}

export default App
