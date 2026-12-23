import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, Quote, Star, MessageSquare, X, Send } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { testimonialService } from '../../services/testimonialService';
import ErrorState from '../common/ErrorState';

function FeedbackModal({ isOpen, onClose }) {
  const [name, setName] = useState('');
  const [customerType, setCustomerType] = useState('Household Customer');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      toast.error('Please enter your name and feedback.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await testimonialService.submitFeedback({
        name: name.trim(),
        customerType,
        location: location.trim(),
        rating: Number(rating),
        message: message.trim(),
      });
      toast.success(data.message || 'Thank you! Your feedback has been submitted for review.');
      setName('');
      setLocation('');
      setMessage('');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to submit feedback right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#082C59]/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Share Your Feedback"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-elevated sm:p-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-heading text-xl font-extrabold text-[#082C59]">
              Share Your Feedback
            </h3>
            <p className="text-xs text-[#64748B]">
              Submitted reviews are moderated by Shri Industries before publication.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback modal"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#17243A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#17243A]">Your Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Enter your name"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#17243A]">Customer Type</label>
              <select
                value={customerType}
                onChange={(e) => setCustomerType(e.target.value)}
                className="input-field"
              >
                <option value="Household Customer">Household Customer</option>
                <option value="Retailer">Retailer</option>
                <option value="Distributor">Distributor</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#17243A]">
                City / Location (Optional)
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Indore, MP"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#17243A]">Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="input-field"
              >
                <option value={5}>5 Stars - Excellent</option>
                <option value={4}>4 Stars - Very Good</option>
                <option value={3}>3 Stars - Good</option>
                <option value={2}>2 Stars - Fair</option>
                <option value={1}>1 Star - Needs Improvement</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#17243A]">Your Feedback *</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              placeholder="Share your experience with Shri Industries products..."
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-outline px-5 py-2.5">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary px-5 py-2.5">
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TestimonialsSection({
  testimonials = [],
  loading = false,
  error = '',
  onRetry,
}) {
  const hasRealTestimonials = Array.isArray(testimonials) && testimonials.length > 0;
  const [startIndex, setStartIndex] = useState(0);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  if (loading) {
    return (
      <section className="border-t border-orange-200/60 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Customer Feedback"
            title="What Our Customers Say"
            subtitle="Loading verified feedback..."
            centered
          />
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-44 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="border-t border-orange-200/60 bg-white py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <ErrorState message={error} onRetry={onRetry} />
        </div>
      </section>
    );
  }

  if (!hasRealTestimonials) {
    return (
      <section className="border-t border-orange-200/60 bg-white py-12">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Customer Feedback"
            title="What Our Customers Say"
            subtitle="We value feedback from households, retailers, and distribution partners using Shri Industries products."
            centered
          />
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="btn-outline inline-flex items-center gap-2"
            >
              <MessageSquare className="h-4 w-4" />
              Share Your Feedback
            </button>
          </div>
        </div>
        <FeedbackModal isOpen={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
      </section>
    );
  }

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % testimonials.length);
  };

  const visibleCount = Math.min(3, testimonials.length);
  const visibleItems = Array.from({ length: visibleCount }, (_, offset) => {
    return testimonials[(startIndex + offset) % testimonials.length];
  });

  return (
    <section className="border-t border-orange-200/60 bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Customer Feedback"
            title="What Our Customers Say"
            subtitle="Verified feedback from our customers and distribution partners."
          />

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="btn-outline mr-1 px-4 py-2 text-xs"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Share Your Feedback
            </button>
            {testimonials.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous testimonial"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#082C59] transition-colors hover:border-[#D71920] hover:text-[#D71920]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next testimonial"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#082C59] transition-colors hover:border-[#D71920] hover:text-[#D71920]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {visibleItems.map((item, idx) => (
            <div
              key={item._id || `${item.name}-${idx}`}
              className="card-surface flex flex-col justify-between p-6"
            >
              <div>
                <Quote className="h-7 w-7 text-[#FF7900]/70" />
                {item.rating > 0 && (
                  <div className="mt-3 flex gap-1">
                    {Array.from({ length: Math.min(5, item.rating) }).map((_, s) => (
                      <Star key={s} className="h-4 w-4 fill-[#FFCC00] text-[#FFCC00]" />
                    ))}
                  </div>
                )}
                <p className="mt-4 text-sm leading-relaxed text-[#17243A]">
                  {item.message || item.quote}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0755A0] text-sm font-bold text-white">
                    {item.name?.charAt(0).toUpperCase() || 'C'}
                  </div>
                )}
                <div>
                  <p className="font-heading text-sm font-extrabold text-[#082C59]">{item.name}</p>
                  <p className="text-xs text-[#64748B]">
                    {[item.designation || item.customerType || item.role, item.company, item.location]
                      .filter(Boolean)
                      .join(' • ') || 'Verified Customer'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <FeedbackModal isOpen={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </section>
  );
}
