import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Calendar,
  Check,
  Clock,
  ImagePlus,
  LocateFixed,
  Plus,
  Scissors,
  Settings,
  Store,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { bookingsApi, servicesApi, shopsApi, staffApi } from '../lib/api'
import { EmptyState, ErrorState, PageSkeleton } from '../components/States'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function compressImageFile(file, maxWidth = 1000) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.onerror = reject
      img.src = reader.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function BarberDashboardPage() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('bookings')
  const [statusMsg, setStatusMsg] = useState('')

  // New shop onboarding form
  const [shopForm, setShopForm] = useState({
    shopName: '',
    address: '',
    phone: '',
    description: '',
    lat: '24.8138',
    lng: '67.0304',
  })

  // Edit existing shop + gallery + hours
  const [editShop, setEditShop] = useState(null)
  const [photoUrlInput, setPhotoUrlInput] = useState('')

  // Staff form
  const [staffForm, setStaffForm] = useState({
    name: '',
    specialty: '',
    experienceYears: '3',
    phone: '',
    bio: '',
  })

  // Service form
  const [serviceForm, setServiceForm] = useState({
    name: '',
    category: 'haircut',
    price: '',
    durationMin: '30',
  })

  const { data: myShopsData, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['shops', 'mine'],
    queryFn: () => shopsApi.mine(),
  })

  const activeShop = myShopsData?.items?.[0] || null

  useEffect(() => {
    if (activeShop) {
      setEditShop({
        shopName: activeShop.shopName || '',
        address: activeShop.address || '',
        phone: activeShop.phone || '',
        description: activeShop.description || '',
        lat: String(activeShop.location?.coordinates?.[1] ?? 24.8138),
        lng: String(activeShop.location?.coordinates?.[0] ?? 67.0304),
        gallery: activeShop.gallery || [],
        workingHours: activeShop.workingHours || [],
      })
    }
  }, [activeShop])

  const { data: servicesData } = useQuery({
    queryKey: ['shop', activeShop?._id, 'services'],
    queryFn: () => shopsApi.getServices(activeShop._id),
    enabled: Boolean(activeShop?._id),
  })

  const { data: staffData } = useQuery({
    queryKey: ['shop', activeShop?._id, 'staff'],
    queryFn: () => shopsApi.getStaff(activeShop._id, true),
    enabled: Boolean(activeShop?._id),
  })

  const { data: bookingsData } = useQuery({
    queryKey: ['bookings', 'shop', activeShop?._id],
    queryFn: () => bookingsApi.listShop(activeShop._id),
    enabled: Boolean(activeShop?._id),
  })

  const createShopMutation = useMutation({
    mutationFn: () =>
      shopsApi.create({
        shopName: shopForm.shopName.trim(),
        address: shopForm.address.trim(),
        phone: shopForm.phone.trim(),
        description: shopForm.description.trim() || undefined,
        lat: Number(shopForm.lat),
        lng: Number(shopForm.lng),
      }),
    onSuccess: () => {
      setStatusMsg('Barber studio created! Now add your barbers, services, and shop photos.')
      queryClient.invalidateQueries({ queryKey: ['shops', 'mine'] })
    },
    onError: (err) => setStatusMsg(err.message),
  })

  const updateShopMutation = useMutation({
    mutationFn: (payload) => shopsApi.update(activeShop._id, payload),
    onSuccess: () => {
      setStatusMsg('Shop profile, photos & hours saved.')
      queryClient.invalidateQueries({ queryKey: ['shops', 'mine'] })
    },
    onError: (err) => setStatusMsg(err.message),
  })

  const addStaffMutation = useMutation({
    mutationFn: () =>
      staffApi.create({
        shopId: activeShop._id,
        name: staffForm.name.trim(),
        specialty: staffForm.specialty.trim(),
        experienceYears: Number(staffForm.experienceYears) || 1,
        phone: staffForm.phone.trim() || undefined,
        bio: staffForm.bio.trim() || undefined,
      }),
    onSuccess: () => {
      setStaffForm({ name: '', specialty: '', experienceYears: '3', phone: '', bio: '' })
      setStatusMsg('Employee barber added to your team.')
      queryClient.invalidateQueries({ queryKey: ['shop', activeShop._id, 'staff'] })
    },
    onError: (err) => setStatusMsg(err.message),
  })

  const toggleStaffMutation = useMutation({
    mutationFn: ({ id, isActive }) => staffApi.update(id, { isActive }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['shop', activeShop._id, 'staff'] }),
  })

  const deleteStaffMutation = useMutation({
    mutationFn: (id) => staffApi.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['shop', activeShop._id, 'staff'] }),
  })

  const addServiceMutation = useMutation({
    mutationFn: () =>
      servicesApi.create({
        shopId: activeShop._id,
        name: serviceForm.name.trim(),
        category: serviceForm.category,
        price: Number(serviceForm.price),
        durationMin: Number(serviceForm.durationMin),
      }),
    onSuccess: () => {
      setServiceForm({ name: '', category: 'haircut', price: '', durationMin: '30' })
      setStatusMsg('Service added.')
      queryClient.invalidateQueries({ queryKey: ['shop', activeShop._id, 'services'] })
    },
    onError: (err) => setStatusMsg(err.message),
  })

  const deleteServiceMutation = useMutation({
    mutationFn: (id) => servicesApi.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['shop', activeShop._id, 'services'] }),
  })

  const bookingActionMutation = useMutation({
    mutationFn: ({ id, action }) => {
      if (action === 'confirm') return bookingsApi.confirm(id)
      if (action === 'complete') return bookingsApi.complete(id)
      return bookingsApi.cancel(id, 'Declined by barber')
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['bookings', 'shop', activeShop._id] }),
  })

  const handleUploadShopPhoto = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !editShop) return
    try {
      const dataUrl = await compressImageFile(file)
      const nextGallery = [...editShop.gallery, dataUrl].slice(0, 12)
      setEditShop({ ...editShop, gallery: nextGallery })
      updateShopMutation.mutate({ gallery: nextGallery })
    } catch {
      setStatusMsg('Could not process image file.')
    }
    e.target.value = ''
  }

  const handleAddPhotoUrl = () => {
    if (!photoUrlInput.trim() || !editShop) return
    const nextGallery = [...editShop.gallery, photoUrlInput.trim()].slice(0, 12)
    setEditShop({ ...editShop, gallery: nextGallery })
    setPhotoUrlInput('')
    updateShopMutation.mutate({ gallery: nextGallery })
  }

  const handleRemovePhoto = (index) => {
    if (!editShop) return
    const nextGallery = editShop.gallery.filter((_, i) => i !== index)
    setEditShop({ ...editShop, gallery: nextGallery })
    updateShopMutation.mutate({ gallery: nextGallery })
  }

  const detectCurrentCoords = (setter) => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition((pos) => {
      setter((prev) => ({
        ...prev,
        lat: pos.coords.latitude.toFixed(6),
        lng: pos.coords.longitude.toFixed(6),
      }))
    })
  }

  if (isLoading) return <PageSkeleton />
  if (isError) return <ErrorState message={error?.message} onRetry={refetch} />

  if (!activeShop) {
    return (
      <section className="mx-auto max-w-2xl rounded-[32px] border border-white/10 bg-zinc-950/90 p-6 sm:p-8">
        <div className="mb-4 flex items-center gap-2 text-amber-400">
          <Store className="h-5 w-5" />
          <h1 className="text-2xl font-bold text-white">Set Up Your Barbershop</h1>
        </div>
        <p className="text-sm text-slate-400">
          Enter your shop details and location so customers nearby can find and book your barbers.
        </p>

        {statusMsg && <p className="mt-3 text-sm text-rose-300">{statusMsg}</p>}

        <form
          onSubmit={(e) => {
            e.preventDefault()
            createShopMutation.mutate()
          }}
          className="mt-5 grid gap-4"
        >
          <label className="grid gap-1.5 text-sm text-slate-200">
            <span>Shop Name</span>
            <input
              required
              value={shopForm.shopName}
              onChange={(e) => setShopForm({ ...shopForm, shopName: e.target.value })}
              placeholder="e.g. Clifton Crown Barber Lounge"
              className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-amber-400"
            />
          </label>
          <label className="grid gap-1.5 text-sm text-slate-200">
            <span>Full Address</span>
            <input
              required
              value={shopForm.address}
              onChange={(e) => setShopForm({ ...shopForm, address: e.target.value })}
              placeholder="Block 5, Clifton, Karachi"
              className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-amber-400"
            />
          </label>
          <label className="grid gap-1.5 text-sm text-slate-200">
            <span>Shop WhatsApp / Phone</span>
            <input
              required
              value={shopForm.phone}
              onChange={(e) => setShopForm({ ...shopForm, phone: e.target.value })}
              placeholder="+92 300 1234567"
              className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-amber-400"
            />
          </label>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-sm text-slate-200">Shop Coordinates (for Near Me map)</span>
              <button
                type="button"
                onClick={() => detectCurrentCoords(setShopForm)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:underline"
              >
                <LocateFixed className="h-3.5 w-3.5" /> Use Current GPS
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                step="any"
                required
                placeholder="Latitude"
                value={shopForm.lat}
                onChange={(e) => setShopForm({ ...shopForm, lat: e.target.value })}
                className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-amber-400"
              />
              <input
                type="number"
                step="any"
                required
                placeholder="Longitude"
                value={shopForm.lng}
                onChange={(e) => setShopForm({ ...shopForm, lng: e.target.value })}
                className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-amber-400"
              />
            </div>
          </div>
          <label className="grid gap-1.5 text-sm text-slate-200">
            <span>Shop Description</span>
            <textarea
              rows={3}
              value={shopForm.description}
              onChange={(e) => setShopForm({ ...shopForm, description: e.target.value })}
              className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-amber-400"
            />
          </label>
          <button
            type="submit"
            disabled={createShopMutation.isPending}
            className="rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-black hover:bg-amber-300"
          >
            {createShopMutation.isPending ? 'Creating Studio…' : 'Publish Barbershop'}
          </button>
        </form>
      </section>
    )
  }

  const services = servicesData?.items || []
  const staff = staffData?.items || []
  const bookings = bookingsData?.items || []
  const totalEarnings = bookings
    .filter((b) => b.status === 'completed' || b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + b.totalPrice, 0)

  const tabs = [
    { id: 'bookings', label: 'Appointments', icon: Calendar, count: bookings.length },
    { id: 'team', label: 'Barbers / Team', icon: Users, count: staff.length },
    { id: 'services', label: 'Services', icon: Scissors, count: services.length },
    { id: 'settings', label: 'Photos & Shop Setup', icon: Settings },
  ]

  return (
    <div className="space-y-6">
      {/* Studio Overview & KPIs */}
      <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
              Owner Studio Control
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              {activeShop.shopName}
            </h1>
            <p className="mt-1 text-sm text-slate-400">{activeShop.address}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3">
              <p className="text-xs text-slate-400">Team Barbers</p>
              <p className="text-xl font-bold text-white">{staff.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3">
              <p className="text-xs text-slate-400">Services</p>
              <p className="text-xl font-bold text-white">{services.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3">
              <p className="text-xs text-slate-400">Bookings</p>
              <p className="text-xl font-bold text-white">{bookings.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3">
              <p className="text-xs text-slate-400">Earnings</p>
              <p className="text-xl font-bold text-amber-300">PKR {totalEarnings}</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id)
                  setStatusMsg('')
                }}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-amber-400 text-black'
                    : 'border border-white/10 bg-zinc-900 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                {typeof tab.count === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      active ? 'bg-black/20 text-black' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {statusMsg && (
          <p role="status" className="mt-4 rounded-xl bg-amber-400/10 px-4 py-2.5 text-sm text-amber-300">
            {statusMsg}
          </p>
        )}
      </section>

      {/* TAB 1: APPOINTMENTS */}
      {activeTab === 'bookings' && (
        <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
          <h2 className="text-lg font-bold text-white">Shop Appointments</h2>
          <div className="mt-4 space-y-3">
            {bookings.length === 0 ? (
              <EmptyState title="No bookings yet" description="Customer reservations will appear here in real time." />
            ) : (
              bookings.map((b) => (
                <div
                  key={b._id}
                  className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-white">
                        {b.customerName || b.customerId?.name || 'Customer'}
                      </p>
                      <p className="text-xs text-amber-300">
                        Barber: {b.staffId?.name || 'Any Available Barber'}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {new Date(b.startTime).toLocaleString()} • PKR {b.totalPrice}
                      </p>
                      <p className="mt-1 text-xs text-slate-300">
                        Services: {(b.serviceIds || []).map((s) => s.name).join(', ')}
                      </p>
                      {(b.customerPhone || b.customerId?.phone) && (
                        <a
                          href={`https://wa.me/${(b.customerPhone || b.customerId?.phone || '').replace(/\D/g, '').replace(/^0/, '92')}?text=${encodeURIComponent(`Hi ${b.customerName || 'there'}, your appointment at ${activeShop.shopName} with ${b.staffId?.name || 'our barber'} is confirmed for ${new Date(b.startTime).toLocaleString()}.`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-block text-xs font-semibold text-amber-300 hover:underline"
                        >
                          WhatsApp: {b.customerPhone || b.customerId?.phone} → Send confirmation
                        </a>
                      )}
                    </div>
                    <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold capitalize text-amber-300">
                      {b.status}
                    </span>
                  </div>

                  {['pending', 'confirmed'].includes(b.status) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {b.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => bookingActionMutation.mutate({ id: b._id, action: 'confirm' })}
                          className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-black"
                        >
                          <Check className="h-3.5 w-3.5" /> Confirm
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => bookingActionMutation.mutate({ id: b._id, action: 'complete' })}
                        className="rounded-full bg-emerald-500/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-300"
                      >
                        Mark Completed
                      </button>
                      <button
                        type="button"
                        onClick={() => bookingActionMutation.mutate({ id: b._id, action: 'cancel' })}
                        className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-3.5 py-1.5 text-xs font-semibold text-rose-300"
                      >
                        <X className="h-3.5 w-3.5" /> Decline
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB 2: TEAM / EMPLOYEE BARBERS */}
      {activeTab === 'team' && (
        <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
          <h2 className="text-lg font-bold text-white">Manage Your Barbers (Employees)</h2>
          <p className="mt-1 text-sm text-slate-400">
            Add every barber working at your shop. Customers can book an appointment with a specific barber.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              addStaffMutation.mutate()
            }}
            className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            <input
              required
              placeholder="Barber full name (e.g. Kamran Baloch)"
              value={staffForm.name}
              onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            />
            <input
              required
              placeholder="Specialty (e.g. Skin Fades & Beard)"
              value={staffForm.specialty}
              onChange={(e) => setStaffForm({ ...staffForm, specialty: e.target.value })}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            />
            <input
              type="number"
              min="0"
              max="50"
              placeholder="Years of experience"
              value={staffForm.experienceYears}
              onChange={(e) => setStaffForm({ ...staffForm, experienceYears: e.target.value })}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            />
            <input
              placeholder="Phone (optional)"
              value={staffForm.phone}
              onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            />
            <input
              placeholder="Short bio (optional)"
              value={staffForm.bio}
              onChange={(e) => setStaffForm({ ...staffForm, bio: e.target.value })}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400 sm:col-span-2"
            />
            <button
              type="submit"
              disabled={addStaffMutation.isPending}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-black hover:bg-amber-300 sm:col-span-2 lg:col-span-3 lg:w-fit"
            >
              <Plus className="h-4 w-4" /> Add Barber to Team
            </button>
          </form>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {staff.length === 0 ? (
              <div className="sm:col-span-2">
                <EmptyState icon={Users} title="No barbers added yet" description="Add your shop employees above so customers can pick their favorite barber." />
              </div>
            ) : (
              staff.map((barber) => (
                <div
                  key={barber._id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-900/70 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-white">{barber.name}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          barber.isActive
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-zinc-700 text-slate-400'
                        }`}
                      >
                        {barber.isActive ? 'Active' : 'Paused'}
                      </span>
                    </div>
                    <p className="text-xs text-amber-300">{barber.specialty}</p>
                    <p className="text-xs text-slate-400">{barber.experienceYears} yrs exp</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        toggleStaffMutation.mutate({ id: barber._id, isActive: !barber.isActive })
                      }
                      className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                    >
                      {barber.isActive ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteStaffMutation.mutate(barber._id)}
                      aria-label={`Remove ${barber.name}`}
                      className="rounded-full bg-white/10 p-2 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB 3: SERVICES */}
      {activeTab === 'services' && (
        <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
          <h2 className="text-lg font-bold text-white">Manage Services &amp; Pricing</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              addServiceMutation.mutate()
            }}
            className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            <input
              required
              placeholder="Service name (e.g. Skin Fade)"
              value={serviceForm.name}
              onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            />
            <select
              value={serviceForm.category}
              onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            >
              <option value="haircut">Haircut</option>
              <option value="beard">Beard</option>
              <option value="shave">Shave</option>
              <option value="facial">Facial</option>
              <option value="coloring">Coloring</option>
              <option value="skincare">Skincare</option>
            </select>
            <input
              type="number"
              required
              min="0"
              placeholder="Price (PKR)"
              value={serviceForm.price}
              onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            />
            <input
              type="number"
              required
              min="5"
              max="240"
              placeholder="Duration (min)"
              value={serviceForm.durationMin}
              onChange={(e) => setServiceForm({ ...serviceForm, durationMin: e.target.value })}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={addServiceMutation.isPending}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-black hover:bg-amber-300 sm:col-span-2 lg:col-span-4 lg:w-fit"
            >
              <Plus className="h-4 w-4" /> Add Service
            </button>
          </form>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {services.map((s) => (
              <div
                key={s._id}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-zinc-900/70 px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-white">{s.name}</p>
                  <p className="text-xs text-slate-400">
                    {s.category} • {s.durationMin} min
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-amber-300">PKR {s.price}</span>
                  <button
                    type="button"
                    onClick={() => deleteServiceMutation.mutate(s._id)}
                    aria-label={`Delete ${s.name}`}
                    className="rounded-full bg-white/10 p-2 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: SHOP GALLERY PHOTOS, PROFILE & WORKING HOURS */}
      {activeTab === 'settings' && editShop && (
        <div className="space-y-6">
          {/* Shop Photos */}
          <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Shop Photos Gallery</h2>
                <p className="text-sm text-slate-400">
                  Upload interior/haircut photos from your device or paste an image URL (up to 12 photos).
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-black hover:bg-amber-300">
                <ImagePlus className="h-4 w-4" /> Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadShopPhoto}
                  className="hidden"
                />
              </label>
            </div>

            <div className="mt-4 flex gap-2">
              <input
                type="url"
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                placeholder="Or paste an image URL (https://...)"
                className="flex-1 rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={handleAddPhotoUrl}
                className="rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                Add URL
              </button>
            </div>

            {editShop.gallery.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {editShop.gallery.map((url, idx) => (
                  <div key={idx} className="group relative overflow-hidden rounded-2xl border border-white/10">
                    <img src={url} alt={`Shop gallery ${idx + 1}`} className="h-36 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(idx)}
                      aria-label="Remove photo"
                      className="absolute right-2 top-2 rounded-full bg-black/80 p-1.5 text-rose-300 hover:bg-rose-500 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Shop Profile & Working Hours */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              updateShopMutation.mutate({
                shopName: editShop.shopName.trim(),
                address: editShop.address.trim(),
                phone: editShop.phone.trim(),
                description: editShop.description.trim(),
                lat: Number(editShop.lat),
                lng: Number(editShop.lng),
                workingHours: editShop.workingHours,
              })
            }}
            className="grid gap-6 lg:grid-cols-2"
          >
            <section className="space-y-4 rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
              <h2 className="text-lg font-bold text-white">Shop Profile &amp; Location</h2>
              <label className="grid gap-1 text-xs text-slate-300">
                <span>Shop Name</span>
                <input
                  required
                  value={editShop.shopName}
                  onChange={(e) => setEditShop({ ...editShop, shopName: e.target.value })}
                  className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                />
              </label>
              <label className="grid gap-1 text-xs text-slate-300">
                <span>Address</span>
                <input
                  required
                  value={editShop.address}
                  onChange={(e) => setEditShop({ ...editShop, address: e.target.value })}
                  className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                />
              </label>
              <label className="grid gap-1 text-xs text-slate-300">
                <span>WhatsApp / Phone</span>
                <input
                  required
                  value={editShop.phone}
                  onChange={(e) => setEditShop({ ...editShop, phone: e.target.value })}
                  className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="any"
                  value={editShop.lat}
                  onChange={(e) => setEditShop({ ...editShop, lat: e.target.value })}
                  className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                />
                <input
                  type="number"
                  step="any"
                  value={editShop.lng}
                  onChange={(e) => setEditShop({ ...editShop, lng: e.target.value })}
                  className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                />
              </div>
              <label className="grid gap-1 text-xs text-slate-300">
                <span>Description</span>
                <textarea
                  rows={3}
                  value={editShop.description}
                  onChange={(e) => setEditShop({ ...editShop, description: e.target.value })}
                  className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                />
              </label>
            </section>

            <section className="space-y-4 rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
              <div className="flex items-center gap-2 text-amber-400">
                <Clock className="h-4 w-4" />
                <h2 className="text-lg font-bold text-white">Weekly Working Hours</h2>
              </div>
              <div className="space-y-2.5">
                {editShop.workingHours.map((wh, idx) => (
                  <div
                    key={wh.dayOfWeek}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/60 px-3 py-2 text-xs"
                  >
                    <label className="flex items-center gap-2 font-semibold text-white">
                      <input
                        type="checkbox"
                        checked={wh.isOpen}
                        onChange={(e) => {
                          const next = [...editShop.workingHours]
                          next[idx] = { ...wh, isOpen: e.target.checked }
                          setEditShop({ ...editShop, workingHours: next })
                        }}
                        className="accent-amber-400"
                      />
                      {DAY_NAMES[wh.dayOfWeek]}
                    </label>
                    {wh.isOpen ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="time"
                          value={wh.open}
                          onChange={(e) => {
                            const next = [...editShop.workingHours]
                            next[idx] = { ...wh, open: e.target.value }
                            setEditShop({ ...editShop, workingHours: next })
                          }}
                          className="rounded-lg border border-white/15 bg-zinc-950 px-2 py-1 text-white"
                        />
                        <span className="text-slate-400">to</span>
                        <input
                          type="time"
                          value={wh.close}
                          onChange={(e) => {
                            const next = [...editShop.workingHours]
                            next[idx] = { ...wh, close: e.target.value }
                            setEditShop({ ...editShop, workingHours: next })
                          }}
                          className="rounded-lg border border-white/15 bg-zinc-950 px-2 py-1 text-white"
                        />
                      </div>
                    ) : (
                      <span className="text-slate-500">Closed</span>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="submit"
                disabled={updateShopMutation.isPending}
                className="w-full rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-black hover:bg-amber-300"
              >
                {updateShopMutation.isPending ? 'Saving…' : 'Save Shop Profile & Hours'}
              </button>
            </section>
          </form>
        </div>
      )}
    </div>
  )
}
