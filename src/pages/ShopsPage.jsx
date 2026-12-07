import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BadgeCheck, List, LocateFixed, Map, MapPin, Search, Star } from 'lucide-react'
import { shopsApi } from '../lib/api'
import ShopMap from '../components/ShopMap'
import { EmptyState, ErrorState, ShopCardSkeleton } from '../components/States'

export default function ShopsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const q = searchParams.get('q') || ''
  const service = searchParams.get('service') || ''
  const page = Number(searchParams.get('page') || 1)

  const [queryInput, setQueryInput] = useState(q)
  const [viewMode, setViewMode] = useState('list')
  const [userCoords, setUserCoords] = useState(null)
  const [geoMessage, setGeoMessage] = useState('')

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['shops', { q, service, page, userCoords }],
    queryFn: () =>
      userCoords
        ? shopsApi.nearby({
            lat: userCoords.lat,
            lng: userCoords.lng,
            radius: 25000,
            q,
            service,
            page,
            limit: 12,
          })
        : shopsApi.list({ q, service, page, limit: 12 }),
  })

  const shops = data?.items || []
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 }

  const updateFilter = (next) => {
    const params = new URLSearchParams(searchParams)
    Object.entries(next).forEach(([k, v]) => {
      if (!v) params.delete(k)
      else params.set(k, String(v))
    })
    params.set('page', '1')
    setSearchParams(params)
  }

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGeoMessage('Geolocation is not supported by your browser. Search by area instead.')
      return
    }
    setGeoMessage('Detecting your location…')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setGeoMessage('Showing barber shops nearest to your location.')
      },
      () => {
        setGeoMessage('Location permission denied. Showing all shops — search by city or area above.')
      },
      { timeout: 8000 },
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-white/10 bg-zinc-950/85 p-5 sm:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
              Directory
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Explore Barber Shops</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLocateMe}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                userCoords
                  ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                  : 'border-white/15 bg-white/5 text-white hover:bg-white/15'
              }`}
            >
              <LocateFixed className="h-4 w-4" />
              {userCoords ? 'Near Me Active' : 'Near Me'}
            </button>
            {userCoords && (
              <button
                type="button"
                onClick={() => {
                  setUserCoords(null)
                  setGeoMessage('')
                }}
                className="rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/20"
              >
                Clear location
              </button>
            )}
            <div className="inline-flex rounded-full border border-white/15 bg-zinc-900 p-1">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  viewMode === 'list' ? 'bg-amber-400 text-black' : 'text-slate-300'
                }`}
              >
                <List className="h-3.5 w-3.5" /> List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  viewMode === 'map' ? 'bg-amber-400 text-black' : 'text-slate-300'
                }`}
              >
                <Map className="h-3.5 w-3.5" /> Map
              </button>
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            updateFilter({ q: queryInput.trim() })
          }}
          className="mt-5 grid gap-3 sm:grid-cols-[1fr_200px_auto]"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search shop name or neighborhood..."
              className="w-full rounded-full border border-white/15 bg-zinc-900 py-2.5 pl-11 pr-4 text-sm text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
            />
          </div>
          <select
            value={service}
            onChange={(e) => updateFilter({ service: e.target.value })}
            aria-label="Filter by service category"
            className="rounded-full border border-white/15 bg-zinc-900 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400"
          >
            <option value="">All services</option>
            <option value="haircut">Haircut</option>
            <option value="beard">Beard</option>
            <option value="shave">Shave</option>
            <option value="facial">Facial</option>
            <option value="coloring">Coloring</option>
          </select>
          <button
            type="submit"
            className="rounded-full bg-amber-400 px-6 py-2.5 text-sm font-semibold text-black transition hover:bg-amber-300"
          >
            Search
          </button>
        </form>

        {geoMessage && <p className="mt-3 text-xs text-amber-300/90">{geoMessage}</p>}
      </section>

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <ShopCardSkeleton />
          <ShopCardSkeleton />
          <ShopCardSkeleton />
        </div>
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : shops.length === 0 ? (
        <EmptyState
          title="No matching barber shops"
          description="Try clearing your search filters or expanding your area."
          action={
            <button
              type="button"
              onClick={() => {
                setQueryInput('')
                setUserCoords(null)
                setSearchParams({})
              }}
              className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-black"
            >
              Reset filters
            </button>
          }
        />
      ) : viewMode === 'map' ? (
        <ShopMap
          shops={shops}
          userCoords={userCoords}
          onSelectShop={(id) => navigate(`/shops/${id}`)}
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {shops.map((shop) => (
              <article
                key={shop._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/80 transition hover:border-amber-400/40"
              >
                <div className="relative h-40 w-full bg-zinc-800">
                  {shop.gallery?.[0] ? (
                    <img
                      src={shop.gallery[0]}
                      alt={shop.shopName}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-2xl font-bold text-amber-400/60">
                      {shop.shopName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  {shop.isVerified && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-xs font-semibold text-amber-300">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified
                    </span>
                  )}
                  {typeof shop.distanceMeters === 'number' && (
                    <span className="absolute bottom-3 left-3 rounded-full bg-black/80 px-2.5 py-1 text-xs font-semibold text-white">
                      {(shop.distanceMeters / 1000).toFixed(1)} km away
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-semibold text-white">{shop.shopName}</h2>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-amber-300" />
                      {shop.ratingCount > 0 ? shop.ratingAvg.toFixed(1) : 'New'}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span className="truncate">{shop.address}</span>
                  </p>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-300">
                    {shop.description}
                  </p>
                  <Link
                    to={`/shops/${shop._id}`}
                    className="mt-4 block w-full rounded-full bg-amber-400 px-4 py-2.5 text-center text-sm font-semibold text-black hover:bg-amber-300"
                  >
                    View & Book
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  const params = new URLSearchParams(searchParams)
                  params.set('page', String(page - 1))
                  setSearchParams(params)
                }}
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-slate-400">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => {
                  const params = new URLSearchParams(searchParams)
                  params.set('page', String(page + 1))
                  setSearchParams(params)
                }}
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
