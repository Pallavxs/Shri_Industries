import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { UserPlus, Eye, EyeOff, User, Mail, Phone, Lock } from 'lucide-react';
import { registerUser } from '../redux/slices/authSlice';
import AuthSplitLayout from '../components/layout/AuthSplitLayout';
import PasswordStrengthBar from '../components/common/PasswordStrengthBar';
import usePageTitle from '../hooks/usePageTitle';

export default function Register() {
  usePageTitle('Create Account', 'Register for a Shri Industries customer account.');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch('password', '');

  const onSubmit = async (values) => {
    const result = await dispatch(registerUser(values));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account created successfully!');
      navigate('/profile', { replace: true });
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  };

  return (
    <AuthSplitLayout
      headline="Join Shri Industries Today"
      subtext="Create your account to explore our products, send enquiries, and get updates."
    >
      <div>
        <h1 className="font-heading text-3xl font-extrabold text-[#D71920]">Create an Account</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Register with Shri Industries and get started.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-3.5">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#17243A]">Full Name</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              className="input-field pl-10"
              placeholder="Your full name"
              {...register('name', {
                required: 'Full name is required',
                minLength: { value: 2, message: 'Name must be at least 2 characters' },
              })}
            />
          </div>
          {errors.name && <p className="mt-1 text-xs text-[#D71920]">{errors.name.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#17243A]">Email Address</label>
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
          <label className="mb-1 block text-xs font-bold text-[#17243A]">Phone Number</label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="tel"
              className="input-field pl-10"
              placeholder="+91 98765 43210"
              {...register('phone', { required: 'Phone number is required' })}
            />
          </div>
          {errors.phone && <p className="mt-1 text-xs text-[#D71920]">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#17243A]">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type={showPassword ? 'text' : 'password'}
              className="input-field pl-10 pr-10"
              placeholder="At least 8 characters"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Password must be at least 8 characters' },
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <PasswordStrengthBar password={password} />
          {errors.password && (
            <p className="mt-1 text-xs text-[#D71920]">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#17243A]">Confirm Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="password"
              className="input-field pl-10"
              placeholder="Re-enter your password"
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (val) => val === password || 'Passwords do not match',
              })}
            />
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-[#D71920]">{errors.confirmPassword.message}</p>
          )}
        </div>

        <label className="flex items-start gap-2 text-xs text-[#64748B]">
          <input
            type="checkbox"
            {...register('acceptTerms', { required: 'Please accept the terms to continue' })}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#D71920]"
          />
          <span>I agree to the Terms &amp; Conditions and Privacy Policy.</span>
        </label>
        {errors.acceptTerms && (
          <p className="text-xs text-[#D71920]">{errors.acceptTerms.message}</p>
        )}

        <button type="submit" disabled={loading} className="btn-gradient w-full py-3">
          <UserPlus className="h-4 w-4" />
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-[#64748B]">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-[#D71920] hover:underline">
          Sign In
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
