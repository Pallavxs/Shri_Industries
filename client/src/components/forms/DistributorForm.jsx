import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Send, CheckCircle2 } from 'lucide-react';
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
    try {
      const { data } = await enquiryService.submitDistributor(values);
      toast.success(data.message || 'Distributor application submitted!');
      setSubmitted(true);
      setSubmittedKey(dedupeKey);
      reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to submit distributor enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {submitted && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-[#72C832]/40 bg-[#F2FCEB] p-4 text-sm text-[#17243A]">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#72C832]" />
          <span>
            Thank you for your interest! Your distributor application has been recorded and our team
            will review it shortly.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
              Full Name *
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="Applicant full name"
              {...register('fullName', { required: 'Full name is required' })}
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-[#D71920]">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
              Business / Firm Name *
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="Enterprise or agency name"
              {...register('businessName', { required: 'Business name is required' })}
            />
            {errors.businessName && (
              <p className="mt-1 text-xs text-[#D71920]">{errors.businessName.message}</p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
              Phone Number *
            </label>
            <input
              type="tel"
              className="input-field"
              placeholder="+91 98765 43210"
              {...register('phone', { required: 'Phone number is required' })}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-[#D71920]">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
              Email Address *
            </label>
            <input
              type="email"
              className="input-field"
              placeholder="business@example.com"
              {...register('email', { required: 'Email is required' })}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#D71920]">{errors.email.message}</p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">City *</label>
            <input
              type="text"
              className="input-field"
              placeholder="City"
              {...register('city', { required: 'City is required' })}
            />
            {errors.city && <p className="mt-1 text-xs text-[#D71920]">{errors.city.message}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">State *</label>
            <input
              type="text"
              className="input-field"
              placeholder="State"
              {...register('state', { required: 'State is required' })}
            />
            {errors.state && <p className="mt-1 text-xs text-[#D71920]">{errors.state.message}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
              Business Type *
            </label>
            <select
              className="input-field"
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
              <p className="mt-1 text-xs text-[#D71920]">{errors.businessType.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
            Message / Coverage Details
          </label>
          <textarea
            rows={4}
            className="input-field"
            placeholder="Share your current distribution coverage, warehouse capacity, or questions..."
            {...register('message')}
          />
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 sm:w-auto sm:px-8">
          <Send className="h-4 w-4" />
          {submitting ? 'Submitting...' : 'Submit Application'}
        </button>
      </form>
    </div>
  );
}
