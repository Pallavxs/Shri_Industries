import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { enquiryService } from '../../services/enquiryService';

const businessTypes = [
  'Wholesaler / Super Stockist',
  'Regional Distributor',
  'Retail Chain / Supermarket',
  'Institutional / Bulk Buyer',
  'New FMCG Entrepreneur',
];

export default function DistributorForm() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedKey, setSubmittedKey] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    const dedupeKey = `${values.email?.toLowerCase().trim()}|${values.businessName?.toLowerCase().trim()}`;
    if (submittedKey && submittedKey === dedupeKey) {
      toast.error('You have already submitted an application for this business in this session.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      const { data } = await enquiryService.submitDistributor(values);
      toast.success(data.message || 'Distributor application submitted!');
      setSubmitted(true);
      setSubmittedKey(dedupeKey);
      reset();
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to submit distributor enquiry.';
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const inputBase =
    'w-full rounded-xl border bg-[#F5F8FC] px-3.5 py-2.5 text-sm text-[#172B3A] placeholder:text-[#94A3B8] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#087FC1]/15';

  return (
    <div>
      {submitted && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#43B76A]/40 bg-[#F0FDF4] p-4 text-sm text-[#166534]">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#43B76A]" />
          <span>
            Thank you for your interest! Your distributor application has been recorded and our team
            will review it shortly.
          </span>
        </div>
      )}

      {submitError && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]">
              Full Name <span className="text-[#087FC1]">*</span>
            </label>
            <input
              type="text"
              className={`${inputBase} ${errors.fullName ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#087FC1]'}`}
              placeholder="Applicant full name"
              {...register('fullName', { required: 'Full name is required' })}
            />
            {errors.fullName && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]">
              Business / Firm Name <span className="text-[#087FC1]">*</span>
            </label>
            <input
              type="text"
              className={`${inputBase} ${errors.businessName ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#087FC1]'}`}
              placeholder="Enterprise or agency name"
              {...register('businessName', { required: 'Business name is required' })}
            />
            {errors.businessName && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.businessName.message}</p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]">
              Phone Number <span className="text-[#087FC1]">*</span>
            </label>
            <input
              type="tel"
              className={`${inputBase} ${errors.phone ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#087FC1]'}`}
              placeholder="+91 98765 43210"
              {...register('phone', {
                required: 'Phone number is required',
                minLength: { value: 7, message: 'Enter a valid phone number' },
              })}
            />
            {errors.phone && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]">
              Email Address <span className="text-[#087FC1]">*</span>
            </label>
            <input
              type="email"
              className={`${inputBase} ${errors.email ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#087FC1]'}`}
              placeholder="business@example.com"
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address',
                },
              })}
            />
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]">
              City <span className="text-[#087FC1]">*</span>
            </label>
            <input
              type="text"
              className={`${inputBase} ${errors.city ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#087FC1]'}`}
              placeholder="City"
              {...register('city', { required: 'City is required' })}
            />
            {errors.city && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.city.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]">
              State <span className="text-[#087FC1]">*</span>
            </label>
            <input
              type="text"
              className={`${inputBase} ${errors.state ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#087FC1]'}`}
              placeholder="State"
              {...register('state', { required: 'State is required' })}
            />
            {errors.state && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.state.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]">
              Business Type <span className="text-[#087FC1]">*</span>
            </label>
            <select
              className={`${inputBase} ${errors.businessType ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#087FC1]'}`}
              {...register('businessType', { required: 'Business type is required' })}
            >
              <option value="">Select type</option>
              {businessTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.businessType && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.businessType.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]">
            Message / Coverage Details
          </label>
          <textarea
            rows={4}
            className={`${inputBase} border-slate-200 focus:border-[#087FC1]`}
            placeholder="Share your current distribution coverage, warehouse capacity, or questions..."
            {...register('message')}
          />
        </div>

        <div className="pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#103765] px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-[#103765]/15 transition-colors hover:bg-[#087FC1] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </div>
      </form>
    </div>
  );
}
