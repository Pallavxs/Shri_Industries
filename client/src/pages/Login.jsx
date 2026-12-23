import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowRight, Eye, EyeOff, AlertCircle, Mail, Lock } from 'lucide-react';
import { loginUser } from '../redux/slices/authSlice';
import AuthSplitLayout from '../components/layout/AuthSplitLayout';
import usePageTitle from '../hooks/usePageTitle';

export default function Login() {
  usePageTitle('Sign In', 'Sign in to your Shri Industries account.');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const from = location.state?.from?.pathname || '/';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    const result = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(result)) {
      toast.success(`Welcome back, ${result.payload.name}!`);
      if (result.payload.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } else {
      toast.error(result.payload || 'Invalid credentials');
    }
  };

  return (
    <AuthSplitLayout
      headline="Powerful Cleaning Like LimeLight"
      subtext="Trusted detergent solutions for a brighter, cleaner and fresher home."
    >
      <div>
        <h1 className="font-heading text-3xl font-extrabold text-[#D71920]">Welcome Back</h1>
        <p className="mt-1 text-sm text-[#64748B]">Sign in to your Shri Industries account.</p>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#D71920]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="email"
              className="input-field pl-10"
              placeholder="you@example.com"
              {...register('email', { required: 'Email is required' })}
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-[#D71920]">{errors.email.message}</p>}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-sm font-semibold text-[#17243A]">Password</label>
            <Link
              to="/forgot-password"
              className="text-xs font-bold text-[#D71920] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type={showPassword ? 'text' : 'password'}
              className="input-field pl-10 pr-10"
              placeholder="Enter your password"
              {...register('password', { required: 'Password is required' })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#17243A]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-[#D71920]">{errors.password.message}</p>
          )}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#64748B]">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300 text-[#D71920]"
          />
          Remember me on this device
        </label>

        <button type="submit" disabled={loading} className="btn-gradient w-full py-3.5">
          {loading ? 'Signing in...' : 'Sign In'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#64748B]">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-bold text-[#D71920] hover:underline">
          Create an account
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
