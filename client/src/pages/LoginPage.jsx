import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { DEMO_CREDENTIALS, getSafeReturnUrl } from '../utils/constants';
import { Eye, EyeOff, AlertCircle, ArrowRight, RefreshCw, MailCheck } from 'lucide-react';
import { Button } from '../components/ui';

const LoginPage = () => {
  useEffect(() => {
    document.title = 'Sign In | CivicLens';
  }, []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isServerOffline, setIsServerOffline] = useState(false);
  const [retryingHealth, setRetryingHealth] = useState(false);

  // Unverified account state (403 requiresVerification)
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState('');
  const [resendingVerification, setResendingVerification] = useState(false);
  const [devVerifyToken, setDevVerifyToken] = useState('');

  const { login, resendVerification } = useAuth();
  const { showAlert } = useAlert();
  const navigate = useNavigate();
  const location = useLocation();

  const returnUrl = getSafeReturnUrl(location);

  const handleSignIn = async (e, customEmail = null, customPass = null) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setIsServerOffline(false);
    setNeedsVerificationEmail('');
    setDevVerifyToken('');

    const targetEmail = (customEmail || email).trim();
    const targetPassword = customPass || password;

    if (!targetEmail) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    if (!targetPassword) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setLoading(true);

    try {
      const user = await login(targetEmail, targetPassword);
      showAlert(`Welcome back, ${user.name}!`, 'success');
      navigate(returnUrl, { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (err.code === 'ERR_NETWORK') {
        setIsServerOffline(true);
        setErrorMessage(
          'CivicLens API server is offline or unreachable at port 5000. Please ensure the backend is running with npm run dev.'
        );
      } else if (err.response?.status === 403 && data?.requiresVerification) {
        setNeedsVerificationEmail(data.email || targetEmail);
        setErrorMessage(
          data.message || 'Please verify your email address before signing in.'
        );
      } else {
        setErrorMessage(
          data?.message || err.message || 'Invalid credentials. Please verify your email and password.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRetryConnection = async () => {
    setRetryingHealth(true);
    try {
      const res = await api.get('/api/health');
      if (res.status === 200) {
        setIsServerOffline(false);
        setErrorMessage('');
        showAlert('Connected to CivicLens API server!', 'success');
        if (email.trim() && password) {
          await handleSignIn(null, email, password);
        }
      }
    } catch {
      showAlert('Server still unreachable at port 5000.', 'error');
    } finally {
      setRetryingHealth(false);
    }
  };

  const handleResendVerification = async () => {
    if (!needsVerificationEmail) return;
    setResendingVerification(true);
    try {
      const res = await resendVerification(needsVerificationEmail);
      if (res.devVerificationToken) {
        setDevVerifyToken(res.devVerificationToken);
      }
      showAlert(res.message || 'Verification link generated.', 'success');
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to resend verification email.', 'error');
    } finally {
      setResendingVerification(false);
    }
  };

  const handleDemoSignIn = (roleKey) => {
    const creds = DEMO_CREDENTIALS[roleKey];
    if (creds) {
      setEmail(creds.email);
      setPassword(creds.password);
      handleSignIn(null, creds.email, creds.password);
    }
  };

  return (
    <div className="w-full bg-white rounded-[12px] border border-[#E2E2E2] p-6 sm:p-8 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#000000] tracking-tight">
          Sign In to CivicLens
        </h1>
        <p className="text-xs text-[#545454] mt-1">
          Access citizen reporting, municipal triage, and field operations.
        </p>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-[8px] bg-[#FDECEA] text-[#E11900] text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1 leading-snug space-y-2">
            <p>{errorMessage}</p>

            {isServerOffline && (
              <button
                type="button"
                disabled={retryingHealth}
                onClick={handleRetryConnection}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E11900] underline hover:no-underline cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${retryingHealth ? 'animate-spin' : ''}`} />
                <span>{retryingHealth ? 'Checking server...' : 'Retry Connection'}</span>
              </button>
            )}

            {needsVerificationEmail && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={resendingVerification}
                  onClick={handleResendVerification}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#000000] text-white text-xs font-semibold hover:bg-[#1F1F1F] cursor-pointer disabled:opacity-50"
                >
                  <MailCheck className="w-3.5 h-3.5" />
                  <span>{resendingVerification ? 'Sending...' : 'Resend verification'}</span>
                </button>

                {devVerifyToken && (
                  <Link
                    to={`/verify-email?token=${encodeURIComponent(devVerifyToken)}&email=${encodeURIComponent(needsVerificationEmail)}`}
                    className="text-xs font-bold text-[#276EF1] underline"
                  >
                    Dev mode: click here to verify
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSignIn} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#000000] mb-1.5 uppercase tracking-wider">
            Email Address
          </label>
          <input
            type="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full h-[48px] px-4 rounded-[8px] bg-[#F3F3F3] text-sm text-[#000000] placeholder:text-[#888888] outline-none focus:outline-2 focus:outline-[#000000] focus:outline-offset-0 transition-all"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-[#000000] uppercase tracking-wider">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[#276EF1] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full h-[48px] pl-4 pr-11 rounded-[8px] bg-[#F3F3F3] text-sm text-[#000000] placeholder:text-[#888888] outline-none focus:outline-2 focus:outline-[#000000] focus:outline-offset-0 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-3.5 text-[#545454] hover:text-[#000000] focus:outline-none cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={loading}
          className="w-full h-[48px]"
          icon={ArrowRight}
          iconPosition="right"
        >
          Sign In
        </Button>
      </form>

      {/* 1-Click Demo Accounts */}
      <div className="pt-4 border-t border-[#E2E2E2] space-y-2.5">
        <p className="text-xs font-bold text-[#545454] uppercase tracking-wider text-center">
          Or Sign In With Demo Account
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleDemoSignIn('citizen')}
            className="h-[40px] px-2 rounded-[8px] bg-[#F3F3F3] hover:bg-[#EAEAEA] text-[#000000] text-xs font-semibold text-center transition-colors cursor-pointer"
          >
            Citizen
          </button>
          <button
            type="button"
            onClick={() => handleDemoSignIn('admin')}
            className="h-[40px] px-2 rounded-[8px] bg-[#F3F3F3] hover:bg-[#EAEAEA] text-[#000000] text-xs font-semibold text-center transition-colors cursor-pointer"
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => handleDemoSignIn('field')}
            className="h-[40px] px-2 rounded-[8px] bg-[#F3F3F3] hover:bg-[#EAEAEA] text-[#000000] text-xs font-semibold text-center transition-colors cursor-pointer"
          >
            Field Officer
          </button>
        </div>
      </div>

      {/* Register Link */}
      <p className="text-center text-xs text-[#545454] pt-2 border-t border-[#E2E2E2]">
        Don&apos;t have an account?{' '}
        <Link
          to={location.search ? `/register${location.search}` : '/register'}
          className="font-semibold text-[#276EF1] hover:underline"
        >
          Create an Account
        </Link>
      </p>
    </div>
  );
};

export default LoginPage;
