import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { DEMO_CREDENTIALS } from '../utils/constants';
import { Eye, EyeOff, AlertCircle, ArrowRight, UserCheck, RefreshCw } from 'lucide-react';
import { Button, Input, Card } from '../components/ui';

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

  const { login } = useAuth();
  const { showAlert } = useAlert();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/app/dashboard';

  const handleSignIn = async (e, customEmail = null, customPass = null) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setIsServerOffline(false);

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

      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'field') {
        navigate('/field-dashboard');
      } else {
        navigate(from === '/login' ? '/dashboard' : from);
      }
    } catch (err) {
      const data = err.response?.data;
      if (err.code === 'ERR_NETWORK') {
        setIsServerOffline(true);
        setErrorMessage('CivicLens API server is offline or unreachable at port 5000. Please ensure the backend is running with npm run dev.');
      } else if (data?.requiresVerification) {
        setErrorMessage(data.message || 'Account not verified. Email verification required.');
      } else {
        setErrorMessage(data?.message || err.customMessage || 'Invalid credentials. Please verify your email and password.');
      }
    } finally {
      setLoading(false);
    }
  };

  const useDemoAccount = (roleKey) => {
    const creds = DEMO_CREDENTIALS[roleKey];
    if (creds) {
      setEmail(creds.email);
      setPassword(creds.password);
      handleSignIn(null, creds.email, creds.password);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#EFF6FF] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[440px] bg-white rounded-[16px] border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">
            Sign In to Your Account
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Access citizen reporting, municipal triage, and field operations.
          </p>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-[12px] bg-[#FEE2E2] border border-[#FECACA] text-[#DC2626] text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 leading-snug">
              <p>{errorMessage}</p>
              {isServerOffline && (
                <button
                  type="button"
                  onClick={(e) => handleSignIn(e)}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] underline hover:no-underline"
                >
                  <RefreshCw className="w-3 h-3" /> Retry Connection
                </button>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-11 px-4 rounded-[12px] border border-[#E2E8F0] text-sm text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-[#0F172A] uppercase tracking-wider">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-[#1D4ED8] hover:underline"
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
                className="w-full h-11 pl-4 pr-11 rounded-[12px] border border-[#E2E8F0] text-sm text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-[#64748B] hover:text-[#0F172A] focus:outline-none cursor-pointer"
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
            className="w-full h-11"
            icon={ArrowRight}
            iconPosition="right"
          >
            Sign In
          </Button>
        </form>

        {/* 1-Click Demo Accounts */}
        <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
          <p className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider text-center">
            Or Sign In With Demo Account
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => useDemoAccount('citizen')}
              className="py-2 px-2 rounded-[12px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] text-xs font-semibold text-center transition-colors cursor-pointer"
            >
              Citizen
            </button>
            <button
              type="button"
              onClick={() => useDemoAccount('admin')}
              className="py-2 px-2 rounded-[12px] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-semibold text-center transition-colors cursor-pointer"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => useDemoAccount('field')}
              className="py-2 px-2 rounded-[12px] bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#FDE68A] text-[#D97706] text-xs font-semibold text-center transition-colors cursor-pointer"
            >
              Field Officer
            </button>
          </div>
        </div>

        {/* Register Link */}
        <p className="text-center text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0]">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-[#1D4ED8] hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
