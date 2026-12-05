import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import DestinationsPage from './pages/DestinationsPage';
import DestinationDetailsPage from './pages/DestinationDetailsPage';
import PackagesPage from './pages/PackagesPage';
import PackageDetailsPage from './pages/PackageDetailsPage';
import TripPlannerPage from './pages/TripPlannerPage';
import TripDetailPage from './pages/TripDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import BookingDetailPage from './pages/BookingDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import TravellerDashboard from './pages/traveller/TravellerDashboard';
import MyBookingsPage from './pages/traveller/MyBookingsPage';
import ProviderDashboard from './pages/provider/ProviderDashboard';
import PackageFormPage from './pages/provider/PackageFormPage';
import ProviderBookingsPage from './pages/provider/ProviderBookingsPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

function DashboardRedirect() {
  const { user, getDashboardPath } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getDashboardPath()} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#12352D]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/destinations" element={<DestinationsPage />} />
              <Route path="/destinations/:id" element={<DestinationDetailsPage />} />
              <Route path="/packages" element={<PackagesPage />} />
              <Route path="/packages/:id" element={<PackageDetailsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/dashboard" element={<DashboardRedirect />} />

              <Route
                path="/planner"
                element={
                  <ProtectedRoute>
                    <TripPlannerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trips/:id"
                element={
                  <ProtectedRoute>
                    <TripDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/checkout/:packageId"
                element={
                  <ProtectedRoute roles={['traveller', 'admin']}>
                    <CheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bookings/:id"
                element={
                  <ProtectedRoute>
                    <BookingDetailPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/traveller/dashboard"
                element={
                  <ProtectedRoute roles={['traveller']}>
                    <TravellerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/traveller/bookings"
                element={
                  <ProtectedRoute roles={['traveller']}>
                    <MyBookingsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/provider/dashboard"
                element={
                  <ProtectedRoute roles={['provider']}>
                    <ProviderDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/packages/new"
                element={
                  <ProtectedRoute roles={['provider', 'admin']}>
                    <PackageFormPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/packages/:id/edit"
                element={
                  <ProtectedRoute roles={['provider', 'admin']}>
                    <PackageFormPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/bookings"
                element={
                  <ProtectedRoute roles={['provider', 'admin']}>
                    <ProviderBookingsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminDashboard />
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
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              borderRadius: '16px',
              background: '#12352D',
              color: '#FAF7F2',
              fontSize: '13px',
              fontWeight: 600,
            },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
