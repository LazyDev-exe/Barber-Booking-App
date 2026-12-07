import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Calendar, CreditCard, Star, XCircle } from 'lucide-react'
import { bookingsApi, paymentsApi, reviewsApi } from '../lib/api'
import { BookingCardSkeleton, EmptyState, ErrorState } from '../components/States'

const STATUS_BADGE = {
  pending: 'bg-amber-400/15 text-amber-300',
  confirmed: 'bg-sky-400/15 text-sky-300',
  completed: 'bg-emerald-400/15 text-emerald-300',
  cancelled: 'bg-rose-400/15 text-rose-300',
  no_show: 'bg-zinc-600/30 text-slate-300',
}

export default function MyBookingsPage() {
  const queryClient = useQueryClient()
  const [reviewBookingId, setReviewBookingId] = useState(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [feedback, setFeedback] = useState('')

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['bookings', 'me'],
    queryFn: () => bookingsApi.listMine(),
  })

  const cancelMutation = useMutation({
    mutationFn: (id) => bookingsApi.cancel(id, 'Cancelled by customer'),
    onSuccess: () => {
      setFeedback('Booking cancelled.')
      queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] })
    },
    onError: (err) => setFeedback(err.message),
  })

  const payMutation = useMutation({
    mutationFn: (id) => paymentsApi.checkout(id),
    onSuccess: (res) => {
      if (res.checkoutUrl) window.location.href = res.checkoutUrl
    },
    onError: (err) => setFeedback(err.message),
  })

  const reviewMutation = useMutation({
    mutationFn: () => reviewsApi.create({ bookingId: reviewBookingId, rating, comment }),
    onSuccess: () => {
      setReviewBookingId(null)
      setComment('')
      setFeedback('Thanks! Your review has been published.')
      queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] })
    },
    onError: (err) => setFeedback(err.message),
  })

  const bookings = data?.items || []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
            Appointments
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">My Bookings</h1>
        </div>
        <Link
          to="/shops"
          className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-black hover:bg-amber-300"
        >
          Book New Visit
        </Link>
      </div>

      {feedback && (
        <p role="status" className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
          {feedback}
        </p>
      )}

      {isLoading ? (
        <div className="space-y-4">
          <BookingCardSkeleton />
          <BookingCardSkeleton />
        </div>
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No bookings yet"
          description="Explore verified barber studios and lock in your next haircut."
          action={
            <Link
              to="/shops"
              className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-black"
            >
              Explore Shops
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <article
              key={b._id}
              className="rounded-2xl border border-white/10 bg-zinc-950/90 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {b.shopId?.shopName || 'Barber Shop'}
                  </h2>
                  <p className="text-xs text-slate-400">{b.shopId?.address}</p>
                  <p className="mt-2 text-sm text-slate-200">
                    {new Date(b.startTime).toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Services: {(b.serviceIds || []).map((s) => s.name).join(', ') || 'Selected services'}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      STATUS_BADGE[b.status] || 'bg-white/10 text-white'
                    }`}
                  >
                    {b.status}
                  </span>
                  <strong className="text-base font-bold text-amber-300">
                    PKR {b.totalPrice}
                  </strong>
                  <span className="text-xs uppercase tracking-wider text-slate-400">
                    {b.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {['pending', 'confirmed'].includes(b.status) && b.paymentStatus === 'unpaid' && (
                  <button
                    type="button"
                    disabled={payMutation.isPending}
                    onClick={() => payMutation.mutate(b._id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-black hover:bg-amber-300"
                  >
                    <CreditCard className="h-3.5 w-3.5" /> Pay Now
                  </button>
                )}

                {['pending', 'confirmed'].includes(b.status) && (
                  <button
                    type="button"
                    disabled={cancelMutation.isPending}
                    onClick={() => cancelMutation.mutate(b._id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Cancel Booking
                  </button>
                )}

                {b.status === 'completed' && (
                  <button
                    type="button"
                    onClick={() => setReviewBookingId(b._id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-white/20"
                  >
                    <Star className="h-3.5 w-3.5" /> Leave Review
                  </button>
                )}
              </div>

              {reviewBookingId === b._id && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    reviewMutation.mutate()
                  }}
                  className="mt-4 space-y-3 rounded-2xl border border-white/10 bg-zinc-900 p-4"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-300">Rating:</span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRating(n)}
                        className={`text-lg ${n <= rating ? 'text-amber-400' : 'text-slate-600'}`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience..."
                    rows={2}
                    className="w-full rounded-xl border border-white/15 bg-zinc-950 p-3 text-sm text-white outline-none focus:border-amber-400"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={reviewMutation.isPending}
                      className="rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-black"
                    >
                      Submit Review
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewBookingId(null)}
                      className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
