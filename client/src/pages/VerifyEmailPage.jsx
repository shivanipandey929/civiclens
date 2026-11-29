import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui';

const VerifyEmailPage = () => {
  const location = useLocation();
  const { verifyEmail, resendVerification } = useAuth();
  const { showAlert } = useAlert();

  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);
  const [devToken, setDevToken] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const urlToken = params.get('token');
    const urlEmail = params.get('email');

    if (urlEmail) {
      setEmail(urlEmail);
    } else if (location.state?.email) {
      setEmail(location.state.email);
    }

    if (location.state?.devToken || location.state?.devVerificationToken) {
      const dt = location.state.devToken || location.state.devVerificationToken;
      setDevToken(dt);
      if (!urlToken) {
        setToken(dt);
      }
    }

    if (urlToken) {
      setToken(urlToken);
      handleTokenVerification(urlToken);
    }
  }, [location.search, location.state]);

  const handleTokenVerification = async (tokenToVerify) => {
    if (!tokenToVerify?.trim()) {
      setErrorMessage('Please enter your verification token.');
      return;
    }
    setVerifying(true);
    setErrorMessage('');
    try {
      await verifyEmail(tokenToVerify.trim());
      setVerifiedSuccess(true);
      showAlert('Email verified successfully! Welcome to CivicLens.', 'success');
    } catch (err) {
      if (err.code === 'ERR_NETWORK') {
        setErrorMessage('Cannot connect to CivicLens server at port 5000.');
      } else {
        setErrorMessage(err.response?.data?.message || err.customMessage || 'Verification failed. Token may be invalid or expired.');
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setErrorMessage('Email address is required to resend verification.');
      return;
    }
    setResending(true);
    setErrorMessage('');
    try {
      const res = await resendVerification(email);
      if (res.devVerificationToken) {
        setDevToken(res.devVerificationToken);
        setToken(res.devVerificationToken);
      }
      showAlert('New verification email dispatched.', 'success');
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to resend email.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-[12px] border border-[#E2E2E2] p-6 sm:p-8 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#000000] tracking-tight">
          Verify Your Email Address
        </h1>
        <p className="text-xs text-[#545454] mt-1">
          Activate your account to report and track municipal defects.
        </p>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-[8px] bg-[#FDECEA] text-[#E11900] text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1 leading-snug">{errorMessage}</div>
        </div>
      )}

      {verifiedSuccess ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-12 h-12 bg-[#DFF5E8] text-[#05944F] rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#000000]">Account Verified!</h2>
            <p className="text-xs text-[#545454] mt-1">
              Your email has been confirmed. You are now logged in and can access all CivicLens services.
            </p>
          </div>
          <Link to="/app/dashboard" className="block w-full">
            <Button variant="primary" size="md" className="w-full h-[48px]">
              Go to Dashboard
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {devToken && (
            <div className="p-3.5 bg-[#F3F3F3] border border-[#E2E2E2] rounded-[8px] text-xs">
              <span className="font-bold text-[#000000] block mb-1">
                💡 Demo Fast-Track Token:
              </span>
              <span className="font-mono text-[11px] text-[#000000] bg-white px-2 py-1 rounded border border-[#E2E2E2] block truncate">
                {devToken}
              </span>
              <button
                type="button"
                onClick={() => setToken(devToken)}
                className="mt-1.5 text-[11px] font-semibold text-[#276EF1] hover:underline cursor-pointer"
              >
                Click to paste token above
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleTokenVerification(token);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-[#000000] mb-1.5 uppercase tracking-wider">
                Verification Token
              </label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste verification code"
                className="w-full h-[48px] px-4 rounded-[8px] bg-[#F3F3F3] text-sm text-[#000000] placeholder:text-[#888888] outline-none focus:outline-2 focus:outline-[#000000] focus:outline-offset-0 transition-all font-mono"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={verifying}
              className="w-full h-[48px]"
            >
              Confirm Verification
            </Button>
          </form>

          {email && (
            <div className="pt-3 border-t border-[#E2E2E2] flex items-center justify-between text-xs text-[#545454]">
              <span>Didn't get an email?</span>
              <button
                type="button"
                disabled={resending}
                onClick={handleResend}
                className="inline-flex items-center gap-1 font-semibold text-[#276EF1] hover:underline disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${resending ? 'animate-spin' : ''}`} />
                <span>Resend Link</span>
              </button>
            </div>
          )}

          <p className="text-center text-xs text-[#545454] pt-2 border-t border-[#E2E2E2]">
            Already verified?{' '}
            <Link to="/login" className="font-semibold text-[#276EF1] hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      )}
    </div>
  );
};

export default VerifyEmailPage;
