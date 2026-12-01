import React, { useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useParams,
  useNavigate,
  useLocation
} from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { RefreshCw, WifiOff } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AlertProvider, useAlert } from './context/AlertContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';
import { FullScreenAppSkeleton } from './components/LoadingSkeleton';
import { Button } from './components/ui';

// Unified Layouts
import AppShell from './layouts/AppShell';
import AuthLayout from './layouts/AuthLayout';

// Pages inside AppShell
import LandingPage from './pages/LandingPage';
import ExploreMapPage from './pages/ExploreMapPage';
import HowItWorksPage from './pages/HowItWorksPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ReportDetailPage from './pages/ReportDetailPage';
import CreateReportPage from './pages/CreateReportPage';
import CitizenDashboard from './pages/CitizenDashboard';
import MyReportsPage from './pages/MyReportsPage';
import AdminDashboard from './pages/AdminDashboard';
import FieldDashboard from './pages/FieldDashboard';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import ActivityFeedPage from './pages/ActivityFeedPage';
import NotFoundPage from './pages/NotFoundPage';

// Auth Pages inside AuthLayout
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';

const RoleDashboardDispatcher = () => {
  const { isAdmin, isField } = useAuth();
  if (isAdmin) return <AdminDashboard section="overview" />;
  if (isField) return <FieldDashboard />;
  return <CitizenDashboard />;
};

const LegacyReportRedirect = () => {
  const { id } = useParams();
  return <Navigate to={`/reports/${id}`} replace />;
};

const SessionGate = ({ children }) => {
  const { loading, sessionError, retrySession, sessionExpired, clearSessionExpired } = useAuth();
  const { showAlert } = useAlert();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (sessionExpired) {
      clearSessionExpired();
      showAlert('Session expired. Please sign in again.', 'warning');
      const authPaths = ['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'];
      const isAuthPath = authPaths.some((p) => location.pathname.startsWith(p));
      if (!isAuthPath) {
        const returnUrl = encodeURIComponent(`${location.pathname}${location.search}`);
        navigate(`/login?returnUrl=${returnUrl}`, { replace: true });
      }
    }
  }, [sessionExpired, clearSessionExpired, showAlert, navigate, location.pathname, location.search]);

  // Never render any route or guest UI until GET /api/auth/me resolves
  if (loading) {
    return <FullScreenAppSkeleton />;
  }

  // If token exists and /auth/me failed with non-401 (server down), preserve session and offer retry
  if (sessionError) {
    return (
      <div className="min-h-screen bg-[#F6F6F6] dark:bg-[#000000] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#262626] rounded-[12px] p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#FDECEA] text-[#E11900] flex items-center justify-center mx-auto">
            <WifiOff className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-[#000000] dark:text-[#FFFFFF]">
            Server unreachable
          </h1>
          <p className="text-xs text-[#545454] dark:text-[#A3A3A3] leading-relaxed">
            {sessionError} Your session has been preserved.
          </p>
          <Button
            variant="primary"
            size="md"
            icon={RefreshCw}
            onClick={retrySession}
            className="w-full"
          >
            Retry Connection
          </Button>
        </div>
      </div>
    );
  }

  return children;
};

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AlertProvider>
          <AuthProvider>
            <Router>
              <SessionGate>
                <Routes>
                  {/* Auth Pages ONLY (NO sidebar, NO navbar) */}
                  <Route element={<AuthLayout />}>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/verify-email" element={<VerifyEmailPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />
                  </Route>

                  {/* Single Unified AppShell for BOTH Guests & Authenticated Users */}
                  <Route element={<AppShell />}>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/map" element={<ExploreMapPage />} />
                    <Route path="/explore" element={<Navigate to="/map" replace />} />
                    <Route path="/reports/:id" element={<ReportDetailPage />} />
                    <Route path="/how-it-works" element={<HowItWorksPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />

                    {/* Protected Routes */}
                    <Route element={<ProtectedRoute />}>
                      <Route path="/dashboard" element={<RoleDashboardDispatcher />} />
                      <Route path="/report" element={<CreateReportPage />} />
                      <Route path="/my-reports" element={<MyReportsPage />} />
                      <Route path="/notifications" element={<NotificationsPage />} />
                      <Route path="/profile" element={<ProfilePage />} />
                    </Route>

                    {/* Admin Routes */}
                    <Route element={<AdminRoute />}>
                      <Route path="/triage" element={<AdminDashboard section="triage" />} />
                      <Route path="/users" element={<AdminDashboard section="users" />} />
                      <Route path="/analytics" element={<AdminDashboard section="analytics" />} />
                      <Route path="/activity" element={<ActivityFeedPage />} />
                    </Route>

                    {/* Legacy redirects */}
                    <Route path="/app" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/app/dashboard" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/app/report" element={<Navigate to="/report" replace />} />
                    <Route path="/app/my-reports" element={<Navigate to="/my-reports" replace />} />
                    <Route path="/app/map" element={<Navigate to="/map" replace />} />
                    <Route path="/app/reports/:id" element={<LegacyReportRedirect />} />
                    <Route path="/app/notifications" element={<Navigate to="/notifications" replace />} />
                    <Route path="/app/activity" element={<Navigate to="/activity" replace />} />
                    <Route path="/app/profile" element={<Navigate to="/profile" replace />} />
                    <Route path="/citizen" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/admin" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/field" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/field-dashboard" element={<Navigate to="/dashboard" replace />} />

                    {/* 404 inside AppShell */}
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Routes>
              </SessionGate>
            </Router>
          </AuthProvider>
        </AlertProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
