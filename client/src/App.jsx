import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useParams, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AlertProvider } from './context/AlertContext';
import { ProtectedRoute } from './components/ProtectedRoute';

// Unified Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public & Auth Pages
import LandingPage from './pages/LandingPage';
import ExploreMapPage from './pages/ExploreMapPage';
import HowItWorksPage from './pages/HowItWorksPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ReportDetailPage from './pages/ReportDetailPage';

// Authentication Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';

// Authenticated Pages
import CreateReportPage from './pages/CreateReportPage';
import CitizenDashboard from './pages/CitizenDashboard';
import MyReportsPage from './pages/MyReportsPage';
import AdminDashboard from './pages/AdminDashboard';
import FieldDashboard from './pages/FieldDashboard';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

// Role-based dispatcher for /app/dashboard
const RoleDashboardDispatcher = () => {
  const { isAdmin, isField } = useAuth();
  if (isAdmin) return <AdminDashboard />;
  if (isField) return <FieldDashboard />;
  return <CitizenDashboard />;
};

// Route wrapper: Redirect logged-in users from /explore to /app/map
const PublicExploreRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/app/map" replace />;
  return <ExploreMapPage isDashboard={false} />;
};

// Route wrapper: Redirect logged-in users from /reports/:id to /app/reports/:id
const PublicReportDetailRoute = () => {
  const { id } = useParams();
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated) return <Navigate to={`/app/reports/${id}`} replace />;
  return <ReportDetailPage isDashboard={false} />;
};

// Route wrapper: Redirect logged-in users from auth pages to /app/dashboard
const GuestOnlyRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/app/dashboard" replace />;
  return <Outlet />;
};

function App() {
  return (
    <AlertProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* 1. Public Routes (PublicLayout with sticky navbar & footer) */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/explore" element={<PublicExploreRoute />} />
              <Route path="/reports/:id" element={<PublicReportDetailRoute />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Guest-only Auth Flows (Logged-in users redirected to /app/dashboard) */}
              <Route element={<GuestOnlyRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/verify-email" element={<VerifyEmailPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
              </Route>
            </Route>

            {/* 2. Authenticated Routes (DashboardLayout with light sidebar & top bar) */}
            <Route path="/app" element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="dashboard" element={<RoleDashboardDispatcher />} />
                <Route path="report" element={<CreateReportPage />} />
                <Route path="my-reports" element={<MyReportsPage />} />
                <Route path="map" element={<ExploreMapPage isDashboard={true} />} />
                <Route path="reports/:id" element={<ReportDetailPage isDashboard={true} />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route index element={<Navigate to="/app/dashboard" replace />} />
              </Route>
            </Route>

            {/* 3. Legacy Route Redirects (All point to /app/*) */}
            <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
            <Route path="/citizen" element={<Navigate to="/app/dashboard" replace />} />
            <Route path="/admin" element={<Navigate to="/app/dashboard" replace />} />
            <Route path="/field" element={<Navigate to="/app/dashboard" replace />} />
            <Route path="/field-dashboard" element={<Navigate to="/app/dashboard" replace />} />
            <Route path="/report" element={<Navigate to="/app/report" replace />} />
            <Route path="/my-reports" element={<Navigate to="/app/my-reports" replace />} />
            <Route path="/profile" element={<Navigate to="/app/profile" replace />} />

            {/* 4. 404 Fallback */}
            <Route element={<PublicLayout />}>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </AlertProvider>
  );
}

export default App;
