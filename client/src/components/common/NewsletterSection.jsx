import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { enquiryService } from '../../services/enquiryService';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage(null);

    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await enquiryService.subscribeNewsletter(email.trim());
      const msg = data.message || 'Subscribed to Shri Industries newsletter successfully.';
      setStatusMessage(msg);
      toast.success(msg);
      setEmail('');
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to subscribe right now.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="border-t border-slate-200/80 bg-white py-14">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <span className="inline-block rounded-full bg-[#E6F4FC] px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#087FC1]">
          Newsletter
        </span>
        <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#103765] sm:text-3xl">
          Stay Updated With Shri Industries
        </h2>
        <p className="mt-2 text-sm text-[#64748B]">
          Subscribe to receive updates on new detergent formulations, bulk packaging, and dealer
          programs.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="input-field flex-1"
          />
          <button type="submit" disabled={submitting} className="btn-primary shrink-0">
            <Send className="h-4 w-4" />
            {submitting ? 'Subscribing...' : 'Subscribe'}
          </button>
        </form>

        {statusMessage && (
          <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-xl border border-[#72C832]/40 bg-[#F2FCEB] px-4 py-2 text-xs font-semibold text-[#17243A]">
            <CheckCircle2 className="h-4 w-4 text-[#72C832]" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-[#D71920]">
            <AlertCircle className="h-4 w-4" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>
    </section>
  );
}
