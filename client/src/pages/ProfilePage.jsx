import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import {
  User,
  Mail,
  Phone,
  Lock,
  Save,
  KeyRound
} from 'lucide-react';
import { Button, Card } from '../components/ui';

const ProfilePage = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const { showAlert } = useAlert();

  useEffect(() => {
    document.title = 'Profile & Settings | CivicLens';
  }, []);

  // Profile fields
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showAlert('Name cannot be empty.', 'error');
      return;
    }

    setUpdatingProfile(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim() });
      showAlert('Profile updated successfully!', 'success');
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
      showAlert('Password updated successfully!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      showAlert(err.response?.data?.message || err.message || 'Password update failed', 'error');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          Profile & Account Settings
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] mt-1">
          Manage your personal citizen identity, contact information, and security credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left Column: Personal Information */}
        <Card className="md:col-span-7 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
            <User className="w-5 h-5 text-[#1D4ED8]" />
            <h2 className="text-base font-bold text-[#0F172A]">Personal Information</h2>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-4 rounded-[12px] border border-[#E2E8F0] text-sm text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full h-11 px-4 rounded-[12px] border border-[#E2E8F0] text-sm text-[#64748B] bg-[#F8FAFC] cursor-not-allowed"
              />
              <span className="text-[11px] text-[#64748B] mt-1 block">Email address cannot be changed.</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
                Mobile Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full h-11 px-4 rounded-[12px] border border-[#E2E8F0] text-sm text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={updatingProfile}
              icon={Save}
              className="mt-2"
            >
              Save Profile Changes
            </Button>
          </form>
        </Card>

        {/* Right Column: Security */}
        <Card className="md:col-span-5 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
            <KeyRound className="w-5 h-5 text-[#1D4ED8]" />
            <h2 className="text-base font-bold text-[#0F172A]">Security & Password</h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full h-11 px-4 rounded-[12px] border border-[#E2E8F0] text-sm text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                placeholder="At least 6 characters"
                className="w-full h-11 px-4 rounded-[12px] border border-[#E2E8F0] text-sm text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full h-11 px-4 rounded-[12px] border border-[#E2E8F0] text-sm text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={updatingPassword}
              icon={Lock}
              className="w-full mt-2"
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
