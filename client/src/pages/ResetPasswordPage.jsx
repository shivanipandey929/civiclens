import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/ui';

const ResetPasswordPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const { showAlert } = useAlert();

  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const urlToken = params.get('token');
    if (urlToken) {
      setToken(urlToken);
    }
  }, [location.search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!token.trim()) {
      setErrorMessage('Reset token is missing or invalid.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(token.trim(), password);
      setSuccess(true);
      showAlert('Password reset successfully! You are now logged in.', 'success');
      setTimeout(() => navigate('/dashboard', { replace: true }), 1200);
    } catch (err) {
      if (err.code === 'ERR_NETWORK') {
        setErrorMessage('Cannot connect to CivicLens API server at port 5000.');
      } else {
        setErrorMessage(err.response?.data?.message || err.customMessage || 'Reset token is invalid or has expired.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-[12px] border border-[#E2E2E2] p-6 sm:p-8 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#000000] tracking-tight">
          Create New Password
        </h1>
        <p className="text-xs text-[#545454] mt-1">
          Choose a strong, unique password to secure your account.
        </p>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-[8px] bg-[#FDECEA] text-[#E11900] text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1 leading-snug">{errorMessage}</div>
        </div>
      )}

      {success ? (
        <div className="text-center py-4 space-y-3">
          <div className="w-12 h-12 bg-[#DFF5E8] text-[#05944F] rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="text-base font-bold text-[#000000]">Password Updated!</h2>
          <p className="text-xs text-[#545454]">
            Your password has been reset. Redirecting to your dashboard...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#000000] mb-1.5 uppercase tracking-wider">
              Reset Token
            </label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste reset token"
              className="w-full h-[48px] px-4 rounded-[8px] bg-[#F3F3F3] text-sm text-[#000000] placeholder:text-[#888888] outline-none focus:outline-2 focus:outline-[#000000] focus:outline-offset-0 transition-all font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#000000] mb-1.5 uppercase tracking-wider">
              New Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full h-[48px] pl-4 pr-11 rounded-[8px] bg-[#F3F3F3] text-sm text-[#000000] placeholder:text-[#888888] outline-none focus:outline-2 focus:outline-[#000000] focus:outline-offset-0 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-[#545454] hover:text-[#000000] focus:outline-none cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#000000] mb-1.5 uppercase tracking-wider">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full h-[48px] pl-4 pr-11 rounded-[8px] bg-[#F3F3F3] text-sm text-[#000000] placeholder:text-[#888888] outline-none focus:outline-2 focus:outline-[#000000] focus:outline-offset-0 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3.5 top-3.5 text-[#545454] hover:text-[#000000] focus:outline-none cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={loading}
            className="w-full h-[48px]"
          >
            Update Password
          </Button>

          <p className="text-center text-xs text-[#545454] pt-2 border-t border-[#E2E2E2]">
            <Link to="/login" className="font-semibold text-[#276EF1] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </form>
      )}
    </div>
  );
};

export default ResetPasswordPage;
