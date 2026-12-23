import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { User, Lock, Save, LogOut, ShieldCheck } from 'lucide-react';
import { authService } from '../services/authService';
import { setUser, logoutUser } from '../redux/slices/authSlice';
import PasswordStrengthBar from '../components/common/PasswordStrengthBar';
import usePageTitle from '../hooks/usePageTitle';

export default function Profile() {
  usePageTitle('My Account', 'Manage your Shri Industries profile and password.');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await authService.updateProfile({ name, phone });
      dispatch(setUser(data.user));
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      const { data } = await authService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      toast.success(data.message || 'Password changed.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="font-heading text-3xl font-extrabold text-[#082C59]">My Account</h1>
          <span className="rounded-full bg-[#FFF5EC] px-3 py-1 text-xs font-bold capitalize text-[#F04416]">
            {user?.role || 'customer'} Account
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-4 py-2 text-sm font-bold text-[#D71920] hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="card-surface p-6">
          <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#D71920] text-lg font-extrabold text-white">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-lg font-bold text-[#082C59]">{user?.name}</p>
              <p className="truncate text-xs text-[#64748B]">{user?.email}</p>
              <span className="mt-1 inline-block rounded-full bg-[#F2FCEB] px-2.5 py-0.5 text-[11px] font-bold text-[#72C832]">
                Active
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2">
            <User className="h-4 w-4 text-[#F04416]" />
            <h2 className="text-base font-bold text-[#082C59]">Profile Information</h2>
          </div>

          <form onSubmit={handleProfileUpdate} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="input-field bg-slate-50 text-[#64748B]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field"
              />
            </div>

            <button type="submit" disabled={savingProfile} className="btn-primary w-full">
              <Save className="h-4 w-4" />
              {savingProfile ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="card-surface p-6">
            <div className="flex items-center gap-2.5">
              <Lock className="h-5 w-5 text-[#F04416]" />
              <h2 className="text-lg font-bold text-[#082C59]">Security &amp; Change Password</h2>
            </div>

            <form onSubmit={handlePasswordChange} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field"
                />
                <PasswordStrengthBar password={newPassword} />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={savingPassword} className="btn-outline w-full">
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#082C59]">
              <ShieldCheck className="h-4 w-4 text-[#72C832]" />
              Account Information
            </div>
            <div className="mt-3 space-y-2 text-xs text-[#64748B]">
              <div className="flex justify-between">
                <span>Account Type</span>
                <span className="font-semibold capitalize text-[#17243A]">
                  {user?.role || 'customer'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Session Security</span>
                <span className="font-semibold text-[#72C832]">HTTP-only JWT Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
