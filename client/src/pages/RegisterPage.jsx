import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { Eye, EyeOff, AlertCircle, ArrowRight, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui';

const RegisterPage = () => {
  useEffect(() => {
    document.title = 'Register | CivicLens';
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

  const { register } = useAuth();
  const { showAlert } = useAlert();
  const navigate = useNavigate();

  // Password strength calculation
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: '', color: 'bg-[#E2E8F0]', width: 'w-0' };
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-[#DC2626]', width: 'w-1/4' };
    if (score === 2) return { score: 2, label: 'Fair', color: 'bg-[#D97706]', width: 'w-2/4' };
    if (score === 3) return { score: 3, label: 'Good', color: 'bg-[#2563EB]', width: 'w-3/4' };
    return { score: 4, label: 'Strong', color: 'bg-[#16A34A]', width: 'w-full' };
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

    if (!formData.phone.trim()) {
      setErrorMessage('Please provide your phone number.');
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

      showAlert('Account registered! Please verify your email.', 'success');
      navigate('/verify-email', {
        state: {
          email: formData.email.trim(),
          devToken: res.devVerificationToken
        }
      });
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
    <div className="min-h-[calc(100vh-140px)] bg-[#EFF6FF] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[460px] bg-white rounded-[16px] border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">
            Get Started with CivicLens
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Report local defects, track work orders, and hold civic departments accountable.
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
                  onClick={handleSubmit}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] underline hover:no-underline"
                >
                  <RefreshCw className="w-3 h-3" /> Retry Connection
                </button>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              required
              autoFocus
              value={formData.name}
              onChange={handleChange}
              placeholder="E.g. Sarah Jenkins"
              className="w-full h-11 px-4 rounded-[12px] border border-[#E2E8F0] text-sm text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="name@example.com"
              className="w-full h-11 px-4 rounded-[12px] border border-[#E2E8F0] text-sm text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
              Mobile Phone
            </label>
            <input
              type="tel"
              name="phone"
              required
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              className="w-full h-11 px-4 rounded-[12px] border border-[#E2E8F0] text-sm text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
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
            {formData.password && (
              <div className="mt-1.5 space-y-1">
                <div className="h-1.5 w-full bg-[#E2E8F0] rounded-full overflow-hidden">
                  <div className={`h-full ${strength.color} ${strength.width} transition-all duration-300`} />
                </div>
                <div className="flex justify-between text-[11px] text-[#64748B]">
                  <span>Password strength</span>
                  <span className="font-semibold text-[#0F172A]">{strength.label}</span>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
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
                className="w-full h-11 pl-4 pr-11 rounded-[12px] border border-[#E2E8F0] text-sm text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3.5 top-3 text-[#64748B] hover:text-[#0F172A] focus:outline-none cursor-pointer"
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-1">
            <label className="flex items-start gap-2.5 text-xs text-[#64748B] cursor-pointer">
              <input
                type="checkbox"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
                className="mt-0.5 rounded border-[#E2E8F0] text-[#1D4ED8] focus:ring-[#1D4ED8]"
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
            className="w-full h-11 mt-2"
            icon={ArrowRight}
            iconPosition="right"
          >
            Create Citizen Account
          </Button>
        </form>

        <p className="text-center text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#1D4ED8] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
