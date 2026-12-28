import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, ArrowRight } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import ErrorState from '../common/ErrorState';

export default function FaqSection({ faqs = [], loading = false, error = '', onRetry }) {
  const [openIndex, setOpenIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const set = new Set(faqs.map((f) => f.category || 'General'));
    return ['All', ...Array.from(set)];
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    if (selectedCategory === 'All') return faqs;
    return faqs.filter((f) => (f.category || 'General') === selectedCategory);
  }, [faqs, selectedCategory]);

  if (loading) {
    return (
      <section id="faq" className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="NEED HELP?"
          title="Frequently Asked Questions"
          subtitle="Loading questions..."
          centered
        />
        <div className="mt-8 space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-14 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="faq" className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <ErrorState message={error} onRetry={onRetry} />
      </section>
    );
  }

  if (!Array.isArray(faqs) || faqs.length === 0) {
    return (
      <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="NEED HELP?"
          title="Frequently Asked Questions"
          subtitle="Common questions about our cleaning products, packaging sizes, and distribution partnerships."
          centered
        />
        <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-[#64748B]">
            No FAQs are published yet. Questions published in the Admin FAQ manager will appear here.
          </p>
          <div className="mt-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#087FC1] hover:text-[#103765] hover:underline"
            >
              Contact Us
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="NEED HELP?"
        title="Frequently Asked Questions"
        subtitle="Common questions about our cleaning products, packaging sizes, and distribution partnerships."
        centered
      />

      {categories.length > 2 && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setOpenIndex(0);
              }}
              className={`rounded-xl px-4 py-1.5 text-xs font-bold transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#103765] text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-[#64748B] hover:border-[#087FC1] hover:text-[#103765]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="mt-8 space-y-3">
        {filteredFaqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item._id || item.question}
              className={`overflow-hidden rounded-xl border bg-white transition-all duration-200 ${
                isOpen
                  ? 'border-[#087FC1]/40 shadow-md shadow-[#103765]/5'
                  : 'border-slate-200/80 hover:border-[#087FC1]/30 hover:shadow-sm'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-heading text-sm font-bold text-[#103765] sm:text-base"
              >
                <span>{item.question}</span>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isOpen ? 'bg-[#087FC1] text-white' : 'bg-[#F5F8FC] text-[#087FC1]'
                  }`}
                >
                  {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
              <div
                className={`grid transition-all duration-200 ease-in-out ${
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-[#64748B]">
                    {item.answer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm text-[#64748B]">
          Still have questions?{' '}
          <Link
            to="/contact"
            className="inline-flex items-center gap-1 font-bold text-[#087FC1] hover:text-[#103765] hover:underline"
          >
            Contact Us
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </p>
      </div>
    </section>
  );
}
