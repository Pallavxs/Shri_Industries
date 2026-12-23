import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { KeyRound, ArrowLeft, CheckCircle2, AlertCircle, Mail } from 'lucide-react';
import { authService } from '../services/authService';
import AuthSplitLayout from '../components/layout/AuthSplitLayout';
import usePageTitle from '../hooks/usePageTitle';

export default function ForgotPassword() {
  usePageTitle('Forgot Password', 'Recover your Shri Industries account password.');

  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const { data } = await authService.forgotPassword(email);
      setSuccessMsg(
        data.message || 'If an account exists for that email, reset instructions were sent.'
      );
      toast.success(data.message);
      if (data.resetToken) {
        navigate(`/reset-password?token=${encodeURIComponent(data.resetToken)}`);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to process request.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      headline="Recover Account Access"
      subtext="Enter your registered email address to receive password reset instructions."
    >
      <div>
        <h1 className="font-heading text-3xl font-extrabold text-[#D71920]">Forgot Password</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          We&apos;ll generate password reset instructions for your account.
        </p>
      </div>

      {successMsg && (
        <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#72C832]/40 bg-[#F2FCEB] p-3.5 text-xs font-medium text-[#17243A]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#72C832]" />
          <div>
            <p>{successMsg}</p>
            <Link
              to="/reset-password"
              className="mt-1 inline-block font-bold text-[#D71920] hover:underline"
            >
              Proceed to Reset Password &rarr;
            </Link>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-[#D71920]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleRequestReset} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field pl-10"
              placeholder="you@example.com"
            />
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-gradient w-full py-3.5">
          <KeyRound className="h-4 w-4" />
          {submitting ? 'Sending...' : 'Send Reset Link'}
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
