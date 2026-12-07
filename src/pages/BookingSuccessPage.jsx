import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { CalendarCheck, CheckCircle2, Scissors, Sparkles } from 'lucide-react'

const SPARKLE_BURST = [
  { x: -75, y: -45, delay: 0.05 },
  { x: 75, y: -50, delay: 0.12 },
  { x: -90, y: 15, delay: 0.18 },
  { x: 90, y: 20, delay: 0.24 },
  { x: 0, y: -78, delay: 0.08 },
]

export default function BookingSuccessPage() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const bookingId = searchParams.get('bookingId')
  const booking = location.state?.booking
  const shopName = location.state?.shopName

  return (
    <motion.section
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="relative mx-auto max-w-xl overflow-hidden rounded-[32px] border border-emerald-400/25 bg-zinc-950/90 p-8 text-center shadow-2xl"
    >
      <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center">
        {SPARKLE_BURST.map((p, idx) => (
          <motion.span
            key={idx}
            initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0.4, 1.2, 0.8], x: p.x, y: p.y }}
            transition={{ duration: 1.1, delay: p.delay, ease: 'easeOut' }}
            className="pointer-events-none absolute text-amber-400"
          >
            <Sparkles className="h-4 w-4" />
          </motion.span>
        ))}

        <motion.div
          initial={{ rotateY: -180, scale: 0.6 }}
          animate={{ rotateY: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 180, damping: 14 }}
          style={{ transformPerspective: 600 }}
          className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/15 text-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.25)]"
        >
          <CheckCircle2 className="h-9 w-9" />
        </motion.div>
      </div>

      <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">
        <Scissors className="h-3.5 w-3.5" /> Booking Confirmed
      </p>
      <h1 className="mt-2 text-3xl font-bold text-white">You&apos;re all set!</h1>
      <p className="mt-3 text-sm text-slate-300">
        {shopName
          ? `Your appointment at ${shopName} has been reserved.`
          : 'Your appointment has been reserved and your confirmation email is on its way.'}
      </p>

      {(booking || bookingId) && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-zinc-900/70 p-4 text-left text-sm">
          {bookingId && (
            <p className="text-slate-400">
              Reference: <span className="font-mono text-white">{bookingId}</span>
            </p>
          )}
          {booking?.startTime && (
            <p className="mt-1 text-slate-400">
              Time: <span className="text-white">{new Date(booking.startTime).toLocaleString()}</span>
            </p>
          )}
          {typeof booking?.totalPrice === 'number' && (
            <p className="mt-1 text-slate-400">
              Total: <span className="font-semibold text-amber-300">PKR {booking.totalPrice}</span>
            </p>
          )}
        </div>
      )}

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to="/shops"
          className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-black hover:bg-amber-300"
        >
          <CalendarCheck className="h-4 w-4" /> Explore More Barbers
        </Link>
        <Link
          to="/"
          className="rounded-full bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20"
        >
          Back to Home
        </Link>
      </div>
    </motion.section>
  )
}
