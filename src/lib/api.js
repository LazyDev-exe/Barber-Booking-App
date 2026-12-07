const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const ACCESS_TOKEN_KEY = 'bh_access_token'
const REFRESH_TOKEN_KEY = 'bh_refresh_token'

export function setStoredTokens(accessToken, refreshToken) {
  if (accessToken) sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  if (refreshToken) sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export function clearStoredTokens() {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY)
  sessionStorage.removeItem(REFRESH_TOKEN_KEY)
}

export class ApiClientError extends Error {
  constructor(message, { status = 500, code = 'REQUEST_FAILED', details = null } = {}) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.code = code
    this.details = details
  }
}

let refreshInFlight = null

async function attemptTokenRefresh() {
  if (!refreshInFlight) {
    const storedRefresh = sessionStorage.getItem(REFRESH_TOKEN_KEY)
    refreshInFlight = fetch(`${API_BASE}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(storedRefresh ? { refreshToken: storedRefresh } : {}),
    })
      .then(async (res) => {
        if (!res.ok) return false
        const json = await res.json().catch(() => null)
        if (json?.data?.accessToken) {
          setStoredTokens(json.data.accessToken, json.data.refreshToken)
        }
        return true
      })
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null
      })
  }
  return refreshInFlight
}

export async function apiFetch(path, options = {}, { retryOnAuth = true } = {}) {
  const url = `${API_BASE}${path}`
  const isFormData = options.body instanceof FormData
  const storedAccess = sessionStorage.getItem(ACCESS_TOKEN_KEY)

  const response = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(storedAccess ? { Authorization: `Bearer ${storedAccess}` } : {}),
      ...options.headers,
    },
  })

  if (
    response.status === 401 &&
    retryOnAuth &&
    !path.startsWith('/api/auth/login') &&
    !path.startsWith('/api/auth/register') &&
    !path.startsWith('/api/auth/refresh')
  ) {
    const refreshed = await attemptTokenRefresh()
    if (refreshed) {
      return apiFetch(path, options, { retryOnAuth: false })
    }
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok || payload?.success === false) {
    const err = payload?.error
    throw new ApiClientError(
      err?.message || payload?.message || `Request failed (${response.status})`,
      {
        status: response.status,
        code: err?.code || 'REQUEST_FAILED',
        details: err?.details || null,
      },
    )
  }

  return payload?.data ?? payload
}

function toQuery(params = {}) {
  const sp = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      sp.set(key, String(value))
    }
  })
  const qs = sp.toString()
  return qs ? `?${qs}` : ''
}

export const authApi = {
  me: () => apiFetch('/api/auth/me', {}, { retryOnAuth: true }),
  login: async (body) => {
    const data = await apiFetch(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify(body) },
      { retryOnAuth: false },
    )
    setStoredTokens(data?.accessToken, data?.refreshToken)
    return data
  },
  register: async (body) => {
    const data = await apiFetch(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify(body) },
      { retryOnAuth: false },
    )
    setStoredTokens(data?.accessToken, data?.refreshToken)
    return data
  },
  logout: async () => {
    try {
      return await apiFetch('/api/auth/logout', { method: 'POST', body: JSON.stringify({}) }, { retryOnAuth: false })
    } finally {
      clearStoredTokens()
    }
  },
  updateProfile: (body) => apiFetch('/api/users/me', { method: 'PATCH', body: JSON.stringify(body) }),
}

export const shopsApi = {
  list: (params) => apiFetch(`/api/shops${toQuery(params)}`),
  nearby: (params) => apiFetch(`/api/shops/nearby${toQuery(params)}`),
  mine: () => apiFetch('/api/shops/mine'),
  getById: (id) => apiFetch(`/api/shops/${id}`),
  create: (body) => apiFetch('/api/shops', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => apiFetch(`/api/shops/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  getServices: (id) => apiFetch(`/api/shops/${id}/services`),
  getStaff: (id, all = false) => apiFetch(`/api/shops/${id}/staff${all ? '?all=true' : ''}`),
  getSlots: (id, params) => apiFetch(`/api/shops/${id}/slots${toQuery(params)}`),
  getReviews: (id) => apiFetch(`/api/shops/${id}/reviews`),
}

export const staffApi = {
  create: (body) => apiFetch('/api/staff', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => apiFetch(`/api/staff/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id) => apiFetch(`/api/staff/${id}`, { method: 'DELETE' }),
}

export const servicesApi = {
  create: (body) => apiFetch('/api/services', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => apiFetch(`/api/services/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id) => apiFetch(`/api/services/${id}`, { method: 'DELETE' }),
}

export const bookingsApi = {
  create: (body) => apiFetch('/api/bookings', { method: 'POST', body: JSON.stringify(body) }),
  listMine: () => apiFetch('/api/bookings/me'),
  listShop: (shopId) => apiFetch(`/api/bookings/shop${toQuery({ shopId })}`),
  cancel: (id, reason) =>
    apiFetch(`/api/bookings/${id}/cancel`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
  confirm: (id) => apiFetch(`/api/bookings/${id}/confirm`, { method: 'PATCH' }),
  complete: (id) => apiFetch(`/api/bookings/${id}/complete`, { method: 'PATCH' }),
}

export const paymentsApi = {
  checkout: (bookingId) =>
    apiFetch('/api/payments/checkout', { method: 'POST', body: JSON.stringify({ bookingId }) }),
}

export const reviewsApi = {
  create: (body) => apiFetch('/api/reviews', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => apiFetch(`/api/reviews/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
}

export const offersApi = {
  list: (shopId) => apiFetch(`/api/offers${toQuery({ shopId })}`),
  validate: (body) => apiFetch('/api/offers/validate', { method: 'POST', body: JSON.stringify(body) }),
  create: (body) => apiFetch('/api/offers', { method: 'POST', body: JSON.stringify(body) }),
}

export const favoritesApi = {
  list: () => apiFetch('/api/favorites'),
  add: (shopId) => apiFetch(`/api/favorites/${shopId}`, { method: 'POST' }),
  remove: (shopId) => apiFetch(`/api/favorites/${shopId}`, { method: 'DELETE' }),
}

export const notificationsApi = {
  list: () => apiFetch('/api/notifications'),
  markRead: (id) => apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' }),
}

export const adminApi = {
  stats: () => apiFetch('/api/admin/stats'),
  users: (params) => apiFetch(`/api/admin/users${toQuery(params)}`),
  deleteUser: (id) => apiFetch(`/api/admin/users/${id}`, { method: 'DELETE' }),
  shops: (params) => apiFetch(`/api/admin/shops${toQuery(params)}`),
  verifyShop: (id, isVerified) =>
    apiFetch(`/api/admin/shops/${id}/verify`, { method: 'PATCH', body: JSON.stringify({ isVerified }) }),
  setShopStatus: (id, isActive) =>
    apiFetch(`/api/admin/shops/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),
  deleteShop: (id) => apiFetch(`/api/admin/shops/${id}`, { method: 'DELETE' }),
  bookings: (params) => apiFetch(`/api/admin/bookings${toQuery(params)}`),
  offers: () => apiFetch('/api/admin/offers'),
  deleteOffer: (id) => apiFetch(`/api/admin/offers/${id}`, { method: 'DELETE' }),
}
