import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { ArrowLeft, Calendar, Clock, CreditCard, Mail, Phone, Tag, User } from 'lucide-react'
import { bookingsApi, offersApi, paymentsApi, shopsApi } from '../lib/api'
import { EmptyState, ErrorState, PageSkeleton } from '../components/States'

function getTodayDateString() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function BookingFlowPage() {
  const { id: shopId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const serviceIds = (searchParams.get('services') || '').split(',').filter(Boolean)
  const staffId = searchParams.get('staffId') || ''
  const [selectedDate, setSelectedDate] = useState(getTodayDateString)
  const [selectedSlotUtc, setSelectedSlotUtc] = useState('')
  const [guestForm, setGuestForm] = useState({ name: '', email: '', phone: '' })
  const [promoCode, setPromoCode] = useState('')
  const [appliedOffer, setAppliedOffer] = useState(null)
  const [promoError, setPromoError] = useState('')
  const [bookingError, setBookingError] = useState('')
  const [payNow, setPayNow] = useState(false)

  const { data: shopData, isLoading: shopLoading } = useQuery({
    queryKey: ['shop', shopId],
    queryFn: () => shopsApi.getById(shopId),
  })

  const {
    data: slotsData,
    isLoading: slotsLoading,
    isError: slotsError,
    error: slotsErrObj,
    refetch: refetchSlots,
  } = useQuery({
    queryKey: ['slots', shopId, selectedDate, serviceIds.join(','), staffId],
    queryFn: () =>
      shopsApi.getSlots(shopId, {
        date: selectedDate,
        serviceIds: serviceIds.join(','),
        staffId: staffId || undefined,
      }),
    enabled: Boolean(shopId && selectedDate && serviceIds.length > 0),
    refetchInterval: 30000,
  })

  const shop = shopData?.shop
  const selectedStaff = (shop?.staff || []).find((st) => st._id === staffId)
  const selectedServices = (shop?.services || []).filter((s) => serviceIds.includes(s._id))
  const subtotal = selectedServices.reduce((sum, s) => sum + s.price, 0)
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMin, 0)
  const finalPrice = appliedOffer ? appliedOffer.finalPrice : subtotal

  const applyPromoMutation = useMutation({
    mutationFn: () => offersApi.validate({ code: promoCode.trim(), shopId, subtotal }),
    onSuccess: (res) => {
      setAppliedOffer(res)
      setPromoError('')
    },
    onError: (err) => {
      setAppliedOffer(null)
      setPromoError(err.message)
    },
  })

  const createBookingMutation = useMutation({
    mutationFn: async () => {
      const { booking } = await bookingsApi.create({
        shopId,
        staffId: staffId || null,
        serviceIds,
        startTime: selectedSlotUtc,
        offerCode: appliedOffer?.offer?.code,
        customerName: guestForm.name.trim(),
        customerEmail: guestForm.email.trim(),
        customerPhone: guestForm.phone.trim(),
      })

      if (payNow) {
        const checkout = await paymentsApi.checkout(booking._id)
        if (checkout.mode === 'stripe' && checkout.checkoutUrl) {
          window.location.href = checkout.checkoutUrl
          return { redirected: true, booking }
        }
      }
      return { redirected: false, booking }
    },
    onSuccess: ({ redirected, booking }) => {
      if (!redirected) {
        navigate(`/bookings/success?bookingId=${booking._id}`, {
          state: { booking, shopName: shop?.shopName },
        })
      }
    },
    onError: (err) => {
      setBookingError(err.message)
      if (err.status === 409) {
        setSelectedSlotUtc('')
        refetchSlots()
      }
    },
  })

  if (shopLoading) return <PageSkeleton />
  if (!shop || serviceIds.length === 0) {
    return (
      <EmptyState
        title="No services selected"
        description="Pick at least one service from the shop page before choosing a time slot."
        action={
          <Link
            to={`/shops/${shopId}`}
            className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-black"
          >
            Choose Services
          </Link>
        }
      />
    )
  }

  const slots = slotsData?.slots || []

  const handleBookingSubmit = (e) => {
    e.preventDefault()
    setBookingError('')
    if (!selectedSlotUtc) {
      setBookingError('Please select a time slot first.')
      return
    }
    createBookingMutation.mutate()
  }

  return (
    <div className="space-y-6">
      <Link
        to={`/shops/${shopId}`}
        className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
      >
        <ArrowLeft className="h-4 w-4" /> Back to {shop.shopName}
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.95fr]">
        {/* Date & Slots */}
        <section className="rounded-[28px] border border-white/10 bg-zinc-950/90 p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
            Step 2 of 2 • No Sign-In Needed
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">Pick Date &amp; Live Time Slot</h1>

          <label className="mt-5 grid max-w-xs gap-1.5 text-sm text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-amber-400" /> Appointment Date
            </span>
            <input
              type="date"
              min={getTodayDateString()}
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value)
                setSelectedSlotUtc('')
              }}
              className="rounded-2xl border border-white/15 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-amber-400"
            />
          </label>

          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                Available Slots ({slotsData?.timezone || shop.timezone})
              </h2>
              <span className="text-xs text-slate-400">Duration: {totalDuration} min</span>
            </div>

            {slotsLoading ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-12 animate-pulse rounded-2xl bg-white/10" />
                ))}
              </div>
            ) : slotsError ? (
              <ErrorState message={slotsErrObj?.message} onRetry={refetchSlots} />
            ) : slots.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No slots available for this date"
                description="The shop may be closed or fully booked on this day. Try another date."
              />
            ) : (
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {slots.map((slot) => {
                  const active = selectedSlotUtc === slot.startTimeUtc
                  return (
                    <button
                      key={slot.startTimeUtc}
                      type="button"
                      onClick={() => {
                        setSelectedSlotUtc(slot.startTimeUtc)
                        setBookingError('')
                      }}
                      className={`rounded-2xl border px-3 py-3 text-sm font-semibold transition ${
                        active
                          ? 'border-amber-400 bg-amber-400 text-black'
                          : 'border-white/10 bg-zinc-900 text-slate-200 hover:border-amber-400/50'
                      }`}
                    >
                      {slot.localTime}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </section>

        {/* Guest Details + Booking Summary */}
        <form
          onSubmit={handleBookingSubmit}
          className="space-y-4 rounded-[28px] border border-white/10 bg-zinc-950/90 p-6"
        >
          <h2 className="text-lg font-semibold text-white">Your Details &amp; Summary</h2>

          <div className="space-y-3">
            <label className="grid gap-1 text-xs font-medium text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-amber-400" /> Full Name
              </span>
              <input
                type="text"
                required
                minLength={2}
                value={guestForm.name}
                onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })}
                placeholder="Your full name"
                className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
              />
            </label>

            <label className="grid gap-1 text-xs font-medium text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-amber-400" /> Email (for confirmation)
              </span>
              <input
                type="email"
                required
                value={guestForm.email}
                onChange={(e) => setGuestForm({ ...guestForm, email: e.target.value })}
                placeholder="you@example.com"
                className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
              />
            </label>

            <label className="grid gap-1 text-xs font-medium text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-amber-400" /> WhatsApp Number
              </span>
              <input
                type="tel"
                required
                minLength={7}
                value={guestForm.phone}
                onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value })}
                placeholder="+92 300 1234567"
                className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
              />
            </label>
          </div>

          <div className="space-y-2 border-y border-white/10 py-3.5 text-sm">
            {selectedStaff && (
              <div className="flex items-center justify-between text-amber-300">
                <span>Selected Barber</span>
                <span className="font-semibold">{selectedStaff.name}</span>
              </div>
            )}
            {selectedServices.map((s) => (
              <div key={s._id} className="flex items-center justify-between text-slate-300">
                <span>
                  {s.name} ({s.durationMin}m)
                </span>
                <span className="font-semibold text-white">PKR {s.price}</span>
              </div>
            ))}
          </div>

          {/* Promo Code */}
          <div>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="Promo code (optional)"
                  className="w-full rounded-xl border border-white/15 bg-zinc-900 py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-amber-400"
                />
              </div>
              <button
                type="button"
                disabled={!promoCode.trim() || applyPromoMutation.isPending}
                onClick={() => applyPromoMutation.mutate()}
                className="rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 disabled:opacity-50"
              >
                Apply
              </button>
            </div>
            {promoError && <p className="mt-1 text-xs text-rose-400">{promoError}</p>}
            {appliedOffer && (
              <p className="mt-1 text-xs text-emerald-400">
                Code {appliedOffer.offer.code} applied (−PKR {appliedOffer.discountApplied})
              </p>
            )}
          </div>

          <div className="flex justify-between pt-1 text-base font-bold text-white">
            <span>Total</span>
            <span className="text-amber-300">PKR {finalPrice}</span>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-zinc-900/70 p-3 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={payNow}
              onChange={(e) => setPayNow(e.target.checked)}
              className="h-4 w-4 accent-amber-400"
            />
            <CreditCard className="h-4 w-4 text-amber-400" />
            <span>Pay online now via Stripe (optional — or pay at shop)</span>
          </label>

          {bookingError && (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300"
            >
              {bookingError}
            </p>
          )}

          <button
            type="submit"
            disabled={!selectedSlotUtc || createBookingMutation.isPending}
            className="w-full rounded-full bg-amber-400 px-5 py-3.5 text-sm font-semibold text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {createBookingMutation.isPending
              ? 'Confirming Reservation…'
              : `Confirm Booking (PKR ${finalPrice})`}
          </button>
        </form>
      </div>
    </div>
  )
}
