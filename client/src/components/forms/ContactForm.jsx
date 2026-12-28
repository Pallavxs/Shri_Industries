import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { enquiryService } from '../../services/enquiryService';

export default function ContactForm({ defaultSubject = '', defaultProduct = '' }) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedKey, setSubmittedKey] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      subject: defaultSubject,
      productInterest: defaultProduct,
      message: '',
    },
  });

  useEffect(() => {
    if (defaultSubject) {
      setValue('subject', defaultSubject);
    }
    if (defaultProduct) {
      setValue('productInterest', defaultProduct);
    }
  }, [defaultSubject, defaultProduct, setValue]);

  const onSubmit = async (values) => {
    const dedupeKey = `${values.email?.toLowerCase().trim()}|${values.subject?.toLowerCase().trim()}|${values.message?.trim()}`;
    if (submittedKey && submittedKey === dedupeKey) {
      toast.error('This enquiry was already submitted in this session.');
      return;
    }

    setSubmitting(true);
    setSubmitted(false);
    setSubmitError('');
    try {
      const finalMessage = values.productInterest?.trim()
        ? `Product of Interest: ${values.productInterest.trim()}\n\n${values.message}`
        : values.message;

      const { data } = await enquiryService.submitContact({
        name: values.name,
        email: values.email,
        phone: values.phone,
        subject: values.subject,
        message: finalMessage,
      });
      toast.success(data.message || 'Enquiry submitted successfully!');
      setSubmitted(true);
      setSubmittedKey(dedupeKey);
      reset();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit enquiry.';
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const inputBase =
    'w-full min-h-[44px] rounded-xl border bg-[#F5F8FC] px-3.5 py-2.5 text-sm text-[#172B3A] placeholder:text-[#94A3B8] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#087FC1]/15';

  return (
    <div>
      {submitted && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#43B76A]/40 bg-[#F0FDF4] p-4 text-sm font-medium text-[#166534]"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#43B76A]" />
          <span>Thank you for contacting Shri Industries. Your enquiry has been saved.</span>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]"
            >
              Full Name <span className="text-[#087FC1]">*</span>
            </label>
            <input
              id="contact-name"
              type="text"
              aria-invalid={Boolean(errors.name)}
              className={`${inputBase} ${errors.name ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#087FC1]'}`}
              placeholder="Your full name"
              {...register('name', { required: 'Full name is required' })}
            />
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-phone"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]"
            >
              Phone Number <span className="text-[#087FC1]">*</span>
            </label>
            <input
              id="contact-phone"
              type="tel"
              aria-invalid={Boolean(errors.phone)}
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
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]"
            >
              Email Address <span className="text-[#087FC1]">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              aria-invalid={Boolean(errors.email)}
              className={`${inputBase} ${errors.email ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#087FC1]'}`}
              placeholder="you@example.com"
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

          <div>
            <label
              htmlFor="contact-subject"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]"
            >
              Subject <span className="text-[#087FC1]">*</span>
            </label>
            <input
              id="contact-subject"
              type="text"
              aria-invalid={Boolean(errors.subject)}
              className={`${inputBase} ${errors.subject ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#087FC1]'}`}
              placeholder="Product or bulk order enquiry"
              {...register('subject', { required: 'Subject is required' })}
            />
            {errors.subject && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.subject.message}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#103765]"
          >
            Message <span className="text-[#087FC1]">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={4}
            aria-invalid={Boolean(errors.message)}
            className={`${inputBase} ${errors.message ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#087FC1]'}`}
            placeholder="Tell us how we can help you..."
            {...register('message', {
              required: 'Message is required',
              minLength: { value: 5, message: 'Please enter a brief message' },
            })}
          />
          {errors.message && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.message.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#103765] px-7 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#087FC1] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <Send className="h-4 w-4" />
          {submitting ? 'Submitting...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}
