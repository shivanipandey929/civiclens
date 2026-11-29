import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [devToken, setDevToken] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const { forgotPassword } = useAuth();
  const { showAlert } = useAlert();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email.trim()) {
      setErrorMessage('Please enter your account email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await forgotPassword(email.trim());
      setSubmitted(true);
      if (res.devResetToken) {
        setDevToken(res.devResetToken);
      }
      if (res.emailDelivered) {
        showAlert('Password reset link sent to your email.', 'success');
      } else {
        showAlert(res.message || 'Reset token generated.', 'info');
      }
    } catch (err) {
      if (err.code === 'ERR_NETWORK') {
        setErrorMessage('Cannot connect to the CivicLens API server at port 5000.');
      } else {
        setErrorMessage(err.response?.data?.message || err.customMessage || 'Could not send password reset link. Please check the email address.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-[12px] border border-[#E2E2E2] p-6 sm:p-8 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#000000] tracking-tight">
          Reset Your Password
        </h1>
        <p className="text-xs text-[#545454] mt-1">
          Enter your account email to receive a password reset link.
        </p>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-[8px] bg-[#FDECEA] text-[#E11900] text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1 leading-snug">{errorMessage}</div>
        </div>
      )}

      {submitted ? (
        <div className="space-y-4">
          <div className="text-center py-2 space-y-2">
            <div className="w-12 h-12 bg-[#F3F3F3] text-[#000000] rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h2 className="text-base font-bold text-[#000000]">Instructions Sent</h2>
            <p className="text-xs text-[#545454]">
              If an account exists with <span className="font-semibold text-[#000000]">{email}</span>, you will receive password reset instructions.
            </p>
          </div>

          {devToken && (
            <div className="p-3.5 bg-[#F3F3F3] border border-[#E2E2E2] rounded-[8px] text-xs space-y-2">
              <span className="font-bold text-[#000000] block">
                💡 Demo Mode Reset Link:
              </span>
              <Link
                to={`/reset-password?token=${devToken}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#276EF1] hover:underline"
              >
                <span>Click here to reset password directly</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          <div className="pt-3 border-t border-[#E2E2E2] text-center">
            <Link to="/login" className="text-xs font-semibold text-[#276EF1] hover:underline">
              Back to Sign In
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#000000] mb-1.5 uppercase tracking-wider">
              Account Email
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

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={loading}
            className="w-full h-[48px]"
          >
            Send Reset Link
          </Button>

          <p className="text-center text-xs text-[#545454] pt-2 border-t border-[#E2E2E2]">
            Remember your password?{' '}
            <Link to="/login" className="font-semibold text-[#276EF1] hover:underline">
              Sign In
            </Link>
          </p>
        </form>
      )}
    </div>
  );
};

export default ForgotPasswordPage;
