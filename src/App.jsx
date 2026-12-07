import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import { PageSkeleton } from './components/States'
import HomePage from './pages/HomePage'

const AuthPage = lazy(() => import('./pages/AuthPage'))
const ShopsPage = lazy(() => import('./pages/ShopsPage'))
const ShopDetailPage = lazy(() => import('./pages/ShopDetailPage'))
const BookingFlowPage = lazy(() => import('./pages/BookingFlowPage'))
const BookingSuccessPage = lazy(() => import('./pages/BookingSuccessPage'))
const MyBookingsPage = lazy(() => import('./pages/MyBookingsPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const BarberDashboardPage = lazy(() => import('./pages/BarberDashboardPage'))
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'))

export default function App() {
  return (
    <Layout>
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/shops" element={<ShopsPage />} />
          <Route path="/shops/:id" element={<ShopDetailPage />} />
          <Route path="/shops/:id/book" element={<BookingFlowPage />} />
          <Route path="/bookings/success" element={<BookingSuccessPage />} />
          <Route
            path="/bookings/me"
            element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/barber/dashboard"
            element={
              <ProtectedRoute roles={['barber', 'admin']}>
                <BarberDashboardPage />
              </ProtectedRoute>
            }
          />
          {/* Hidden Super Admin Console — not linked anywhere in public navigation */}
          <Route path="/platform-ops-admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Layout>
  )
}
