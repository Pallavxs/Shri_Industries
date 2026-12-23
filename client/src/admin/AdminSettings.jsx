import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Save, Lock, ShieldCheck, LogOut } from 'lucide-react';
import { authService } from '../services/authService';
import { setUser, logoutUser } from '../redux/slices/authSlice';
import PasswordStrengthBar from '../components/common/PasswordStrengthBar';

export default function AdminSettings() {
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

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await authService.updateProfile({ name, phone });
      dispatch(setUser(data.user));
      toast.success('Admin profile updated.');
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
      toast.success(data.message || 'Password updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#103765]">Admin Settings</h2>
          <p className="text-sm text-[#64748B]">
            Manage your administrator profile, credentials, and session security.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column */}
        <div className="space-y-6">
          <div className="card-surface p-6">
            <div className="flex items-center gap-4 border-b border-[#E2E8F0] pb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#103765] text-base font-bold text-white">
                {user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div>
                <p className="font-bold text-[#103765]">{user?.name}</p>
                <p className="text-xs text-[#64748B]">{user?.email}</p>
                <span className="mt-1 inline-block rounded-full bg-[#ECFEFF] px-2.5 py-0.5 text-[11px] font-bold text-[#087FC1]">
                  Administrator
                </span>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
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
                {savingProfile ? 'Saving...' : 'Save Admin Profile'}
              </button>
            </form>
          </div>

          <div className="card-surface p-6">
            <h3 className="text-base font-bold text-[#103765]">Account Information</h3>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Role</span>
                <span className="font-semibold capitalize text-[#103765]">{user?.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Account Status</span>
                <span className="font-semibold text-[#43B76A]">Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="card-surface p-6">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-[#087FC1]" />
              <h3 className="text-base font-bold text-[#103765]">Change Password</h3>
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
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={savingPassword} className="btn-primary w-full">
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

          <div className="card-surface p-6">
            <div className="flex items-center gap-2 text-base font-bold text-[#103765]">
              <ShieldCheck className="h-5 w-5 text-[#43B76A]" />
              Account Security
            </div>
            <div className="mt-3 rounded-xl border border-[#16B9D1]/30 bg-[#ECFEFF] p-4 text-xs text-[#172B3A]">
              <p className="font-bold text-[#103765]">HTTP-only JWT cookie active</p>
              <p className="mt-1 text-[#64748B]">
                Your administrator session is authenticated via signed HTTP-only cookies and
                protected by role-based access control.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
