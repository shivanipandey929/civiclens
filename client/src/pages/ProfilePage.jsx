import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { useTheme } from '../context/ThemeContext';
import { User, Lock, Save, KeyRound, Moon, Sun, ShieldCheck, Smartphone, CheckCircle2 } from 'lucide-react';
import { Avatar, Badge, Button, Card } from '../components/ui';

const ProfilePage = () => {
  const { user, updateProfile, changePassword, sendPhoneOtp, verifyPhoneOtp } = useAuth();
  const { showAlert } = useAlert();
  const { isDark, toggleTheme } = useTheme();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // SMS OTP verification state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handleSendOtp = async () => {
    if (!phone.trim()) {
      showAlert('Please enter your mobile number first.', 'error');
      return;
    }
    setSendingOtp(true);
    try {
      const res = await sendPhoneOtp(phone.trim());
      setOtpSent(true);
      setDevOtp(res.devOtp || '');
      showAlert(res.message || '6-digit OTP generated.', 'success');
    } catch (err) {
      showAlert(err.response?.data?.message || 'Could not send OTP.', 'error');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpCode.trim() || otpCode.trim().length !== 6) {
      showAlert('Please enter the 6-digit OTP.', 'error');
      return;
    }
    setVerifyingOtp(true);
    try {
      const res = await verifyPhoneOtp(otpCode.trim());
      if (res.success) {
        setOtpSent(false);
        setOtpCode('');
        setDevOtp('');
        showAlert('Mobile number verified!', 'success');
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'OTP verification failed.', 'error');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showAlert('Name cannot be empty.', 'error');
      return;
    }

    setUpdatingProfile(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim() });
      showAlert('Profile updated successfully.', 'success');
    } catch (err) {
      showAlert(err.response?.data?.message || err.message || 'Profile update failed', 'error');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      showAlert('Please enter current and new password.', 'error');
      return;
    }

    if (newPassword.length < 6) {
      showAlert('New password must be at least 6 characters long.', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      showAlert('Passwords do not match.', 'error');
      return;
    }

    setUpdatingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      showAlert('Password updated successfully.', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      showAlert(err.response?.data?.message || err.message || 'Password update failed', 'error');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const roleLabel =
    user?.role === 'field' ? 'Field Officer' : user?.role === 'admin' ? 'Administrator' : 'Citizen';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
          Profile &amp; Settings
        </h1>
        <p className="text-sm text-[#545454] dark:text-[#A3A3A3] mt-1">
          Manage your profile details, password, and appearance preferences.
        </p>
      </div>

      {/* Account Overview Banner */}
      <Card className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name || 'User'} size="lg" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-[#000000] dark:text-[#FFFFFF]">
                {user?.name || 'User'}
              </h2>
              <Badge variant="resolved" size="sm">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              </Badge>
            </div>
            <p className="text-xs text-[#545454] dark:text-[#A3A3A3] mt-0.5">
              {user?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="px-3 py-1.5 rounded-[8px] bg-[#F3F3F3] dark:bg-[#1C1C1C] border border-[#E2E2E2] dark:border-[#262626] text-xs font-bold text-[#000000] dark:text-[#FFFFFF]">
            Role: {roleLabel}
          </span>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-7 space-y-6">
          <Card className="p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#E2E2E2] dark:border-[#262626]">
              <User className="w-5 h-5 text-[#000000] dark:text-[#FFFFFF]" />
              <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
                Personal Information
              </h2>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5 uppercase tracking-wider">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-4 rounded-[8px] border border-[#E2E2E2] dark:border-[#2E2E2E] text-sm text-[#000000] dark:text-[#FFFFFF] bg-white dark:bg-[#1C1C1C] focus:outline-none focus:border-[#000000] dark:focus:border-[#FFFFFF]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5 uppercase tracking-wider">
                  Email Address
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full h-11 px-4 rounded-[8px] border border-[#E2E2E2] dark:border-[#2E2E2E] text-sm text-[#545454] dark:text-[#888888] bg-[#F3F3F3] dark:bg-[#181818] cursor-not-allowed"
                />
                <span className="text-xs text-[#545454] dark:text-[#A3A3A3] mt-1 block">
                  Email address cannot be changed.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5 uppercase tracking-wider">
                  Mobile Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full h-11 px-4 rounded-[8px] border border-[#E2E2E2] dark:border-[#2E2E2E] text-sm text-[#000000] dark:text-[#FFFFFF] bg-white dark:bg-[#1C1C1C] focus:outline-none focus:border-[#000000] dark:focus:border-[#FFFFFF]"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={updatingProfile}
                icon={Save}
              >
                Save Changes
              </Button>
            </form>
          </Card>

          {/* SMS OTP Phone Verification */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E2E2] dark:border-[#262626]">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[#000000] dark:text-[#FFFFFF]" />
                <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
                  SMS OTP Verification
                </h2>
              </div>
              {user?.isPhoneVerified && (
                <Badge variant="resolved" size="sm">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Phone Verified
                  </span>
                </Badge>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5 uppercase tracking-wider">
                  Mobile Number for SMS OTP
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full h-11 px-4 rounded-[8px] border border-[#E2E2E2] dark:border-[#2E2E2E] text-sm text-[#000000] dark:text-[#FFFFFF] bg-white dark:bg-[#1C1C1C] focus:outline-none focus:border-[#000000] dark:focus:border-[#FFFFFF]"
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={sendingOtp}
                onClick={handleSendOtp}
                className="h-11"
              >
                {otpSent ? 'Resend OTP' : 'Send SMS OTP'}
              </Button>
            </div>

            {otpSent && (
              <form onSubmit={handleVerifyOtp} className="space-y-3 pt-2">
                {devOtp && (
                  <div className="p-3 rounded-[8px] bg-[#F3F3F3] dark:bg-[#1C1C1C] border border-[#E2E2E2] dark:border-[#262626] flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#545454] dark:text-[#A3A3A3]">
                      Dev SMS Preview OTP:{' '}
                      <strong className="font-mono text-[#000000] dark:text-[#FFFFFF]">
                        {devOtp}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtpCode(devOtp)}
                      className="font-semibold text-[#276EF1] hover:underline cursor-pointer"
                    >
                      Auto-fill
                    </button>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit OTP"
                    className="flex-1 h-11 px-4 rounded-[8px] border border-[#E2E2E2] dark:border-[#2E2E2E] text-sm font-mono tracking-widest text-[#000000] dark:text-[#FFFFFF] bg-white dark:bg-[#1C1C1C]"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    loading={verifyingOtp}
                    className="h-11"
                  >
                    Verify OTP
                  </Button>
                </div>
              </form>
            )}
          </Card>

          {/* Appearance / Interactive Dark Mode Switch */}
          <Card className="p-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-[10px] bg-[#F3F3F3] dark:bg-[#1C1C1C] border border-[#E2E2E2] dark:border-[#2E2E2E] flex items-center justify-center shrink-0">
                {isDark ? (
                  <Moon className="w-5 h-5 text-[#276EF1]" />
                ) : (
                  <Sun className="w-5 h-5 text-[#000000]" />
                )}
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF]">
                  Dark Mode
                </h2>
                <p className="text-xs text-[#545454] dark:text-[#A3A3A3] mt-0.5">
                  Currently using {isDark ? 'Dark' : 'Light'} workspace theme.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              aria-label="Toggle Dark Mode"
              onClick={toggleTheme}
              className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border transition-colors duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#276EF1] ${
                isDark
                  ? 'bg-[#276EF1] border-[#276EF1]'
                  : 'bg-[#E2E2E2] border-[#CCCCCC]'
              }`}
            >
              <span className="sr-only">Toggle Dark Mode</span>
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                  isDark ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </Card>
        </div>

        <Card className="md:col-span-5 p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E2E2E2] dark:border-[#262626]">
            <KeyRound className="w-5 h-5 text-[#000000] dark:text-[#FFFFFF]" />
            <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
              Change Password
            </h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5 uppercase tracking-wider">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full h-11 px-4 rounded-[8px] border border-[#E2E2E2] dark:border-[#2E2E2E] text-sm text-[#000000] dark:text-[#FFFFFF] bg-white dark:bg-[#1C1C1C] focus:outline-none focus:border-[#000000] dark:focus:border-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5 uppercase tracking-wider">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                placeholder="At least 6 characters"
                className="w-full h-11 px-4 rounded-[8px] border border-[#E2E2E2] dark:border-[#2E2E2E] text-sm text-[#000000] dark:text-[#FFFFFF] bg-white dark:bg-[#1C1C1C] focus:outline-none focus:border-[#000000] dark:focus:border-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5 uppercase tracking-wider">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full h-11 px-4 rounded-[8px] border border-[#E2E2E2] dark:border-[#2E2E2E] text-sm text-[#000000] dark:text-[#FFFFFF] bg-white dark:bg-[#1C1C1C] focus:outline-none focus:border-[#000000] dark:focus:border-[#FFFFFF]"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={updatingPassword}
              icon={Lock}
              className="w-full"
            >
              Update Password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default ProfilePage;
