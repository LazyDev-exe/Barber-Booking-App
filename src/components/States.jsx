import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react'

export function ShopCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-white/10 bg-zinc-900/70 p-5">
      <div className="mb-4 h-40 w-full rounded-xl bg-white/10" />
      <div className="mb-2 h-5 w-2/3 rounded bg-white/10" />
      <div className="mb-3 h-4 w-1/2 rounded bg-white/10" />
      <div className="mb-4 flex gap-2">
        <div className="h-6 w-16 rounded-full bg-white/10" />
        <div className="h-6 w-20 rounded-full bg-white/10" />
      </div>
      <div className="h-10 w-full rounded-full bg-white/10" />
    </div>
  )
}

export function BookingCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-white/10 bg-zinc-900/70 p-5">
      <div className="mb-2 h-5 w-1/3 rounded bg-white/10" />
      <div className="mb-3 h-4 w-2/3 rounded bg-white/10" />
      <div className="h-8 w-32 rounded-full bg-white/10" />
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div className="space-y-4 py-8">
      <div className="h-10 w-1/3 animate-pulse rounded-xl bg-white/10" />
      <div className="grid gap-4 md:grid-cols-3">
        <ShopCardSkeleton />
        <ShopCardSkeleton />
        <ShopCardSkeleton />
      </div>
    </div>
  )
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-zinc-950/60 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-slate-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-3xl border border-rose-500/30 bg-rose-950/20 px-6 py-10 text-center"
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-rose-200/80">
        {message || 'Unable to load data right now. Please try again.'}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      )}
    </div>
  )
}
