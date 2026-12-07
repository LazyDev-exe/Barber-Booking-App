import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, BadgeCheck, Check, Clock, MapPin, Phone, Star, UserCheck, Users } from 'lucide-react'
import { shopsApi } from '../lib/api'
import SeoHead from '../components/SeoHead'
import Service3DBadge from '../components/Service3DBadge'
import { EmptyState, ErrorState, PageSkeleton } from '../components/States'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function ShopDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [selectedServiceIds, setSelectedServiceIds] = useState([])
  const [selectedStaffId, setSelectedStaffId] = useState('') // '' = Any available barber

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['shop', id],
    queryFn: () => shopsApi.getById(id),
  })

  const { data: reviewsData } = useQuery({
    queryKey: ['shop', id, 'reviews'],
    queryFn: () => shopsApi.getReviews(id),
    enabled: Boolean(id),
  })

  if (isLoading) return <PageSkeleton />
  if (isError) return <ErrorState message={error?.message} onRetry={refetch} />

  const shop = data?.shop
  if (!shop) return <EmptyState title="Shop not found" />

  const services = shop.services || []
  const staff = shop.staff || []
  const reviews = reviewsData?.items || []

  const toggleService = (serviceId) => {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId) ? prev.filter((item) => item !== serviceId) : [...prev, serviceId],
    )
  }

  const selectedServices = services.filter((s) => selectedServiceIds.includes(s._id))
  const selectedStaffObj = staff.find((st) => st._id === selectedStaffId)
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0)
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMin, 0)

  const handleContinueToBooking = () => {
    if (selectedServiceIds.length === 0) return
    const params = new URLSearchParams({ services: selectedServiceIds.join(',') })
    if (selectedStaffId) params.set('staffId', selectedStaffId)
    navigate(`/shops/${id}/book?${params.toString()}`)
  }

  return (
    <div className="space-y-6 pb-24">
      <SeoHead
        title={shop.shopName}
        description={shop.description || `Book grooming services at ${shop.shopName} in ${shop.address}.`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BarberShop',
          name: shop.shopName,
          description: shop.description,
          telephone: shop.phone,
          address: { '@type': 'PostalAddress', streetAddress: shop.address },
          ...(shop.ratingCount > 0
            ? {
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue: shop.ratingAvg,
                  reviewCount: shop.ratingCount,
                },
              }
            : {}),
        }}
      />

      <Link
        to="/shops"
        className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
      >
        <ArrowLeft className="h-4 w-4" /> Back to studios
      </Link>

      {/* Shop Gallery & Header */}
      <section className="overflow-hidden rounded-[28px] border border-white/10 bg-zinc-950/90">
        {shop.gallery?.length > 0 && (
          <div
            className={`grid gap-1 ${
              shop.gallery.length === 1
                ? 'grid-cols-1'
                : shop.gallery.length === 2
                  ? 'sm:grid-cols-2'
                  : 'sm:grid-cols-3'
            }`}
          >
            {shop.gallery.slice(0, 6).map((url, idx) => (
              <img
                key={idx}
                src={url}
                alt={`${shop.shopName} interior ${idx + 1}`}
                className="h-56 w-full object-cover sm:h-64"
              />
            ))}
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-white sm:text-3xl">{shop.shopName}</h1>
                {shop.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
                    <BadgeCheck className="h-4 w-4" /> Verified Studio
                  </span>
                )}
              </div>
              <p className="mt-2 flex items-center gap-2 text-sm text-slate-300">
                <MapPin className="h-4 w-4 text-amber-400" /> {shop.address}
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
                <Phone className="h-4 w-4 text-amber-400" /> {shop.phone}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-900 px-4 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 text-lg font-bold text-amber-300">
                <Star className="h-4 w-4 fill-amber-300" />
                {shop.ratingCount > 0 ? shop.ratingAvg.toFixed(1) : 'New'}
              </div>
              <p className="text-xs text-slate-400">{shop.ratingCount} reviews</p>
            </div>
          </div>

          <p className="mt-4 max-w-3xl text-sm text-slate-300">{shop.description}</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_0.9fr]">
        <div className="space-y-6">
          {/* Step 1: Choose Specific Barber in this Shop */}
          {staff.length > 0 && (
            <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
              <div className="flex items-center gap-2 text-amber-400">
                <Users className="h-4 w-4" />
                <p className="text-xs font-semibold uppercase tracking-[0.2em]">Step 1</p>
              </div>
              <h2 className="mt-1 text-xl font-bold text-white">Choose Your Barber</h2>
              <p className="mt-1 text-sm text-slate-400">
                Book with a specific barber on the {shop.shopName} team, or pick any available barber.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSelectedStaffId('')}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    selectedStaffId === ''
                      ? 'border-amber-400 bg-amber-400/10'
                      : 'border-white/10 bg-zinc-900/70 hover:border-white/25'
                  }`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-amber-300">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Any Available Barber</p>
                    <p className="text-xs text-slate-400">First open chair at your chosen time</p>
                  </div>
                </button>

                {staff.map((barber) => {
                  const active = selectedStaffId === barber._id
                  return (
                    <button
                      key={barber._id}
                      type="button"
                      onClick={() => setSelectedStaffId(barber._id)}
                      className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                        active
                          ? 'border-amber-400 bg-amber-400/10'
                          : 'border-white/10 bg-zinc-900/70 hover:border-white/25'
                      }`}
                    >
                      {barber.avatarUrl ? (
                        <img
                          src={barber.avatarUrl}
                          alt={barber.name}
                          className="h-11 w-11 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-sm font-bold text-amber-300">
                          {barber.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">{barber.name}</p>
                        <p className="truncate text-xs text-amber-300">{barber.specialty}</p>
                        <p className="text-[11px] text-slate-400">
                          {barber.experienceYears} yrs experience
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>
          )}

          {/* Step 2: Select Services */}
          <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
              {staff.length > 0 ? 'Step 2' : 'Step 1'}
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">Select Services</h2>
            <p className="mt-1 text-sm text-slate-400">
              Choose one or more services to calculate your exact slot duration.
            </p>

            <div className="mt-5 space-y-3">
              {services.length === 0 ? (
                <EmptyState
                  title="No services listed yet"
                  description="This shop hasn't published services yet."
                />
              ) : (
                services.map((service) => {
                  const selected = selectedServiceIds.includes(service._id)
                  return (
                    <button
                      key={service._id}
                      type="button"
                      onClick={() => toggleService(service._id)}
                      className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition ${
                        selected
                          ? 'border-amber-400 bg-amber-400/10'
                          : 'border-white/10 bg-zinc-900/70 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Service3DBadge category={service.category} active={selected} />
                        <div>
                          <span className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                            {service.category}
                          </span>
                          <h3 className="mt-1 font-semibold text-white">{service.name}</h3>
                          {service.description && (
                            <p className="mt-0.5 text-xs text-slate-400">{service.description}</p>
                          )}
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-300">
                            <Clock className="h-3.5 w-3.5 text-amber-400" /> {service.durationMin} min
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <strong className="text-base font-bold text-amber-300">
                          PKR {service.price}
                        </strong>
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                            selected
                              ? 'border-amber-400 bg-amber-400 text-black'
                              : 'border-white/20 text-transparent'
                          }`}
                        >
                          <Check className="h-4 w-4" />
                        </span>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </section>
        </div>

        {/* Working Hours & Reviews */}
        <div className="space-y-6">
          <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
            <h2 className="text-lg font-semibold text-white">Working Hours</h2>
            <p className="text-xs text-slate-400">Timezone: {shop.timezone || 'Asia/Karachi'}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {(shop.workingHours || []).map((wh) => (
                <li
                  key={wh.dayOfWeek}
                  className="flex items-center justify-between border-b border-white/5 pb-2 last:border-0"
                >
                  <span className="font-medium text-slate-300">{DAY_NAMES[wh.dayOfWeek]}</span>
                  <span className={wh.isOpen ? 'text-white' : 'text-slate-500'}>
                    {wh.isOpen ? `${wh.open} – ${wh.close}` : 'Closed'}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
            <h2 className="text-lg font-semibold text-white">Client Reviews ({reviews.length})</h2>
            <div className="mt-4 space-y-3">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-400">No reviews yet.</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev._id} className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">
                        {rev.customerId?.name || 'Client'}
                      </span>
                      <span className="text-xs font-semibold text-amber-300">
                        {'★'.repeat(rev.rating)}
                      </span>
                    </div>
                    {rev.comment && <p className="mt-1.5 text-sm text-slate-300">{rev.comment}</p>}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Sticky Booking CTA */}
      {selectedServiceIds.length > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-30 mx-auto max-w-3xl px-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-full border border-amber-400/40 bg-zinc-950/95 px-6 py-3.5 shadow-2xl backdrop-blur">
            <div>
              <p className="text-sm font-semibold text-white">
                {selectedStaffObj ? `${selectedStaffObj.name} • ` : ''}
                {selectedServices.length} service{selectedServices.length > 1 ? 's' : ''} (
                {totalDuration} min)
              </p>
              <p className="text-xs font-semibold text-amber-300">Total: PKR {totalPrice}</p>
            </div>
            <button
              type="button"
              onClick={handleContinueToBooking}
              className="rounded-full bg-amber-400 px-6 py-2.5 text-sm font-semibold text-black transition hover:bg-amber-300"
            >
              Choose Date &amp; Time →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
