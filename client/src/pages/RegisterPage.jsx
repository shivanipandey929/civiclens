import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { getSafeReturnUrl } from '../utils/constants';
import { Eye, EyeOff, AlertCircle, ArrowRight, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui';

const RegisterPage = () => {
  useEffect(() => {
    document.title = 'Create an Account | CivicLens';
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isServerOffline, setIsServerOffline] = useState(false);
  const [retryingHealth, setRetryingHealth] = useState(false);

  const { register } = useAuth();
  const { showAlert } = useAlert();
  const navigate = useNavigate();
  const location = useLocation();
  const returnUrl = getSafeReturnUrl(location);

  const handleRetryConnection = async () => {
    setRetryingHealth(true);
    try {
      const res = await api.get('/api/health');
      if (res.status === 200) {
        setIsServerOffline(false);
        setErrorMessage('');
        showAlert('Connected to CivicLens API server!', 'success');
      }
    } catch {
      showAlert('Server still unreachable at port 5000.', 'error');
    } finally {
      setRetryingHealth(false);
    }
  };

  // Password strength calculation
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: '', color: 'bg-[#E2E2E2]', width: 'w-0' };
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-[#E11900]', width: 'w-1/4' };
    if (score === 2) return { score: 2, label: 'Fair', color: 'bg-[#B76E00]', width: 'w-2/4' };
    if (score === 3) return { score: 3, label: 'Good', color: 'bg-[#276EF1]', width: 'w-3/4' };
    return { score: 4, label: 'Strong', color: 'bg-[#05944F]', width: 'w-full' };
  };

  const strength = getPasswordStrength(formData.password);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
    if (errorMessage) setErrorMessage('');
    if (isServerOffline) setIsServerOffline(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsServerOffline(false);

    if (!formData.name.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    if (!formData.email.trim() || !formData.email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }

    if (!formData.agreeTerms) {
      setErrorMessage('Please accept the CivicLens terms and conditions.');
      return;
    }

    setLoading(true);

    try {
      const res = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password
      });

      if (res.requiresVerification && !res.token) {
        showAlert(res.message || 'Please verify your email to continue.', 'info');
        navigate('/verify-email', {
          state: {
            email: formData.email.trim(),
            devVerificationToken: res.devVerificationToken,
            returnUrl
          }
        });
      } else {
        const firstName = formData.name.trim().split(' ')[0] || 'Citizen';
        showAlert(`Welcome to CivicLens, ${firstName}`, 'success');
        navigate(returnUrl, { replace: true });
      }
    } catch (err) {
      const data = err.response?.data;
      if (err.code === 'ERR_NETWORK') {
        setIsServerOffline(true);
        setErrorMessage('CivicLens API server is offline or unreachable at port 5000. Please ensure the backend is running with npm run dev.');
      } else {
        setErrorMessage(data?.message || err.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-[12px] border border-[#E2E2E2] p-6 sm:p-8 space-y-5">
      <div>
        <div className="text-xs font-bold tracking-wider text-[#545454] uppercase mb-1">
          Report. Track. Resolve.
        </div>
        <h1 className="text-xl font-bold text-[#000000] tracking-tight">
          Create Your Account
        </h1>
        <p className="text-xs text-[#545454] mt-1">
          Report municipal defects and track community work orders.
        </p>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-[8px] bg-[#FDECEA] text-[#E11900] text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1 leading-snug">
            <p>{errorMessage}</p>
            {isServerOffline && (
              <button
                type="button"
                disabled={retryingHealth}
                onClick={handleRetryConnection}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#E11900] underline hover:no-underline cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${retryingHealth ? 'animate-spin' : ''}`} />
                <span>{retryingHealth ? 'Checking server...' : 'Retry Connection'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-[#000000] mb-1 uppercase tracking-wider">
            Full Name
          </label>
          <input
            type="text"
            name="name"
            required
            autoFocus
            value={formData.name}
            onChange={handleChange}
            placeholder="E.g. Shivani Pandey"
            className="w-full h-[48px] px-4 rounded-[8px] bg-[#F3F3F3] text-sm text-[#000000] placeholder:text-[#888888] outline-none focus:outline-2 focus:outline-[#000000] focus:outline-offset-0 transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#000000] mb-1 uppercase tracking-wider">
            Email Address
          </label>
          <input
            type="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="name@example.com"
            className="w-full h-[48px] px-4 rounded-[8px] bg-[#F3F3F3] text-sm text-[#000000] placeholder:text-[#888888] outline-none focus:outline-2 focus:outline-[#000000] focus:outline-offset-0 transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#000000] mb-1 uppercase tracking-wider">
            Mobile Phone <span className="text-[#545454] font-normal normal-case">(optional)</span>
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+91 98765 43210"
            className="w-full h-[48px] px-4 rounded-[8px] bg-[#F3F3F3] text-sm text-[#000000] placeholder:text-[#888888] outline-none focus:outline-2 focus:outline-[#000000] focus:outline-offset-0 transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#000000] mb-1 uppercase tracking-wider">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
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
          {formData.password && (
            <div className="mt-1.5 space-y-1">
              <div className="h-1.5 w-full bg-[#E2E2E2] rounded-full overflow-hidden">
                <div className={`h-full ${strength.color} ${strength.width} transition-all duration-300`} />
              </div>
              <div className="flex justify-between text-xs text-[#545454]">
                <span>Password strength</span>
                <span className="font-semibold text-[#000000]">{strength.label}</span>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#000000] mb-1 uppercase tracking-wider">
            Confirm Password
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              required
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter password"
              className="w-full h-[48px] pl-4 pr-11 rounded-[8px] bg-[#F3F3F3] text-sm text-[#000000] placeholder:text-[#888888] outline-none focus:outline-2 focus:outline-[#000000] focus:outline-offset-0 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3.5 top-3.5 text-[#545454] hover:text-[#000000] focus:outline-none cursor-pointer"
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="pt-1">
          <label className="flex items-start gap-2.5 text-xs text-[#545454] cursor-pointer">
            <input
              type="checkbox"
              name="agreeTerms"
              checked={formData.agreeTerms}
              onChange={handleChange}
              className="mt-0.5 rounded-[4px] border-[#E2E2E2] text-[#000000] focus:ring-[#000000]"
            />
            <span>
              I agree to the CivicLens Terms of Service and Privacy Policy.
            </span>
          </label>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={loading}
          className="w-full h-[48px] mt-2"
          icon={ArrowRight}
          iconPosition="right"
        >
          Create Citizen Account
        </Button>
      </form>

      <p className="text-center text-xs text-[#545454] pt-2 border-t border-[#E2E2E2]">
        Already have an account?{' '}
        <Link
          to={location.search ? `/login${location.search}` : '/login'}
          className="font-semibold text-[#276EF1] hover:underline"
        >
          Sign In
        </Link>
      </p>
    </div>
  );
};

export default RegisterPage;
