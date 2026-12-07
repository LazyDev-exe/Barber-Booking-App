import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Clock,
  LocateFixed,
  MapPin,
  Scissors,
  Search,
  Star,
  Store,
  Tag,
  Users,
} from 'lucide-react'
import { offersApi, shopsApi } from '../lib/api'
import SeoHead from '../components/SeoHead'
import { EmptyState, ErrorState, ShopCardSkeleton } from '../components/States'

const CATEGORIES = [
  { id: 'haircut', label: 'Skin Fade & Haircut' },
  { id: 'beard', label: 'Beard Sculpting' },
  { id: 'shave', label: 'Hot Towel Shave' },
  { id: 'facial', label: 'Executive Facial' },
  { id: 'coloring', label: 'Hair Coloring' },
]

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  const {
    data: shopsData,
    isLoading: shopsLoading,
    isError: shopsError,
    error: shopsErrObj,
    refetch: refetchShops,
  } = useQuery({
    queryKey: ['shops', 'featured'],
    queryFn: () => shopsApi.list({ limit: 6 }),
  })

  const { data: offersData } = useQuery({
    queryKey: ['offers', 'active'],
    queryFn: () => offersApi.list(),
  })

  const shops = shopsData?.items || []
  const offers = offersData?.items || []

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/shops${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`)
  }

  return (
    <div className="space-y-14">
      <SeoHead
        title="Book Top Barber Studios & Specific Barbers Instantly"
        description="Discover verified barbershops near you, pick your exact barber and service, and reserve a live slot in seconds — no customer account required."
      />

      {/* Classic Professional Barbershop SaaS Hero */}
      <section className="hero-dark-surface relative overflow-hidden rounded-[32px] border border-white/10 bg-zinc-950 shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col justify-center p-7 sm:p-11 lg:p-14">
            <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300">
              <Scissors className="h-3.5 w-3.5" /> Instant Booking • No Customer Sign-Up
            </span>

            <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.3rem]">
              Book your favorite barber.
              <span className="mt-1 block text-amber-400">Skip the waiting chair.</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
              Browse verified barbershops near your location, choose your preferred barber on the
              team, and reserve a real-time slot with instant email &amp; WhatsApp confirmation.
            </p>

            <form onSubmit={handleSearch} className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search area (Clifton, DHA, Gulshan) or barbershop..."
                  className="w-full rounded-full border border-white/15 bg-white/5 py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-amber-300"
              >
                Find Barbers <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link
                to="/shops?nearby=true"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-400 hover:text-black"
              >
                <LocateFixed className="h-3.5 w-3.5" /> Near My Location
              </Link>
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/shops?service=${cat.id}`}
                  className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-400/40 hover:text-amber-200"
                >
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="relative min-h-[300px] lg:min-h-[500px]">
            <img
              src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1200&q=85"
              alt="Modern luxury barbershop"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent lg:bg-gradient-to-r lg:from-zinc-950 lg:via-zinc-950/15 lg:to-transparent" />

            <div className="absolute bottom-5 left-5 right-5 grid grid-cols-3 gap-3 rounded-2xl border border-white/15 bg-black/75 p-4 backdrop-blur-xl">
              <div>
                <p className="flex items-center gap-1 text-xs font-bold text-amber-300">
                  <Users className="h-3.5 w-3.5" /> Pick Barber
                </p>
                <p className="mt-0.5 text-[11px] text-slate-300">Choose your stylist</p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs font-bold text-amber-300">
                  <Clock className="h-3.5 w-3.5" /> Live Slots
                </p>
                <p className="mt-0.5 text-[11px] text-slate-300">Zero double-booking</p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs font-bold text-amber-300">
                  <CalendarCheck className="h-3.5 w-3.5" /> Instant
                </p>
                <p className="mt-0.5 text-[11px] text-slate-300">Book in 30 seconds</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works (SaaS Value Strip) */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            step: '01',
            title: 'Discover Nearby Studios',
            desc: 'Find verified barbershops in real time using your location, photos, services, and reviews.',
          },
          {
            step: '02',
            title: 'Pick Your Specific Barber',
            desc: 'Choose any barber working at that shop and select one or more grooming services.',
          },
          {
            step: '03',
            title: 'Lock Your Exact Slot',
            desc: 'Enter your name, email & WhatsApp — no account required. Get instant confirmation.',
          },
        ].map((item) => (
          <div
            key={item.step}
            className="rounded-3xl border border-white/10 bg-zinc-950/85 p-6"
          >
            <span className="font-mono text-xs font-bold tracking-widest text-amber-400">
              STEP {item.step}
            </span>
            <h2 className="mt-2 text-lg font-bold text-white">{item.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* Active Offers */}
      {offers.length > 0 && (
        <section className="rounded-[28px] border border-amber-400/20 bg-amber-400/5 p-5 sm:p-6">
          <div className="mb-3 flex items-center gap-2 text-amber-300">
            <Tag className="h-4 w-4" />
            <h2 className="text-sm font-semibold uppercase tracking-widest text-white">
              Active Promo Codes
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <div
                key={offer._id}
                className="flex items-center justify-between rounded-2xl border border-amber-400/20 bg-zinc-950/90 px-4 py-3"
              >
                <div>
                  <p className="font-mono text-base font-bold text-amber-300">{offer.code}</p>
                  <p className="text-xs text-slate-400">
                    {offer.type === 'percent' ? `${offer.value}% off` : `PKR ${offer.value} off`}
                  </p>
                </div>
                <Link
                  to="/shops"
                  className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  Book Now →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Shops */}
      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
              Verified Barbershops
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              Featured Grooming Studios
            </h2>
          </div>
          <Link
            to="/shops"
            className="inline-flex items-center gap-1 text-sm font-semibold text-amber-300 transition hover:text-amber-200"
          >
            Explore all studios &amp; live map <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {shopsLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <ShopCardSkeleton />
            <ShopCardSkeleton />
            <ShopCardSkeleton />
          </div>
        ) : shopsError ? (
          <ErrorState message={shopsErrObj?.message} onRetry={refetchShops} />
        ) : shops.length === 0 ? (
          <EmptyState
            title="No barbershops listed yet"
            description="Own a barbershop? Register your studio to publish photos, add your barber team, and accept bookings."
            action={
              <Link
                to="/auth"
                className="rounded-full bg-amber-400 px-6 py-2.5 text-sm font-semibold text-black hover:bg-amber-300"
              >
                Register Your Barbershop
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {shops.map((shop) => (
              <article
                key={shop._id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/90 shadow-lg transition hover:-translate-y-1 hover:border-amber-400/40"
              >
                <div className="relative h-52 w-full overflow-hidden bg-zinc-900">
                  {shop.gallery?.[0] ? (
                    <img
                      src={shop.gallery[0]}
                      alt={shop.shopName}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-950 text-3xl font-bold text-amber-400/60">
                      {shop.shopName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  {shop.isVerified && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/80 px-2.5 py-1 text-xs font-semibold text-amber-300 backdrop-blur">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-white">{shop.shopName}</h3>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-amber-300" />
                      {shop.ratingCount > 0 ? shop.ratingAvg.toFixed(1) : 'New'}
                    </span>
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400/80" />
                    <span className="truncate">{shop.address}</span>
                  </p>
                  <p className="mt-2.5 line-clamp-2 flex-1 text-sm text-slate-300">
                    {shop.description}
                  </p>
                  <Link
                    to={`/shops/${shop._id}`}
                    className="mt-5 block w-full rounded-full bg-amber-400 px-4 py-2.5 text-center text-sm font-semibold text-black transition hover:bg-amber-300"
                  >
                    View Barbers &amp; Book
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* SaaS Partner CTA for Barbershop Owners */}
      <section className="hero-dark-surface rounded-[32px] border border-amber-400/25 bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 p-8 sm:p-10">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-amber-400">
              <Store className="h-4 w-4" /> BarberHub for Business (SaaS)
            </span>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Own a barbershop? Run your entire studio on BarberHub.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Upload shop photos, manage all your barbers/employees under one roof, set services
              &amp; working hours, prevent double bookings, and confirm appointments via WhatsApp.
            </p>
          </div>
          <Link
            to="/auth"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-amber-400 px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-amber-300"
          >
            Register Your Shop Free <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
