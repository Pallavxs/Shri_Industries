import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock, ArrowLeft, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { authService } from '../services/authService';
import AuthSplitLayout from '../components/layout/AuthSplitLayout';
import PasswordStrengthBar from '../components/common/PasswordStrengthBar';
import usePageTitle from '../hooks/usePageTitle';

export default function ResetPassword() {
  usePageTitle('Reset Password', 'Set a new password for your Shri Industries account.');

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await authService.resetPassword({ token, password, confirmPassword });
      toast.success(data.message || 'Password reset successfully!');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || 'Reset token is invalid or has expired.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      headline="Create a New Password"
      subtext="Choose a strong password to secure your Shri Industries account."
    >
      <div>
        <h1 className="font-heading text-3xl font-extrabold text-[#D71920]">Reset Password</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Enter your reset token and choose a new password.
        </p>
      </div>

      {errorMsg && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-[#D71920]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">Reset Token</label>
          <input
            type="text"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="input-field"
            placeholder="Paste reset token"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
            New Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field pl-10 pr-10"
              placeholder="At least 8 characters"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <PasswordStrengthBar password={password} />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
            Confirm New Password
          </label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="input-field"
            placeholder="Re-enter new password"
          />
        </div>

        <button type="submit" disabled={submitting} className="btn-gradient w-full py-3.5">
          {submitting ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>

      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#D71920] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </Link>
      </div>
    </AuthSplitLayout>
  );
}
