import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Send, CheckCircle2 } from 'lucide-react';
import { enquiryService } from '../../services/enquiryService';

export default function ContactForm({ defaultSubject = '', defaultProduct = '' }) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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
    setSubmitting(true);
    setSubmitted(false);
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
      reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {submitted && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-[#72C832]/40 bg-[#F2FCEB] p-4 text-sm font-medium text-[#17243A]">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#72C832]" />
          <span>Thank you for contacting Shri Industries. Your enquiry has been saved.</span>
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
              placeholder="Your full name"
              {...register('name', { required: 'Full name is required' })}
            />
            {errors.name && <p className="mt-1 text-xs text-[#D71920]">{errors.name.message}</p>}
          </div>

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
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
              Email Address *
            </label>
            <input
              type="email"
              className="input-field"
              placeholder="you@example.com"
              {...register('email', { required: 'Email is required' })}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#D71920]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
              Subject *
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="Product or bulk order enquiry"
              {...register('subject', { required: 'Subject is required' })}
            />
            {errors.subject && (
              <p className="mt-1 text-xs text-[#D71920]">{errors.subject.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">
            Product of Interest (Optional)
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g., LimeLight Detergent Powder 1kg"
            {...register('productInterest')}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#17243A]">Message *</label>
          <textarea
            rows={5}
            className="input-field"
            placeholder="Tell us how we can help you..."
            {...register('message', { required: 'Message is required' })}
          />
          {errors.message && (
            <p className="mt-1 text-xs text-[#D71920]">{errors.message.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full py-3.5 sm:w-auto sm:px-8"
        >
          <Send className="h-4 w-4" />
          {submitting ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}
