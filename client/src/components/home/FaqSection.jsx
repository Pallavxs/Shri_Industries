import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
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
          eyebrow="Frequently Asked Questions"
          title="Helpful Answers for Buyers & Partners"
          subtitle="Loading questions..."
          centered
        />
        <div className="mt-8 space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-14 animate-pulse rounded-2xl bg-slate-100" />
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
    return null;
  }

  return (
    <section id="faq" className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Frequently Asked Questions"
        title="Helpful Answers for Buyers & Partners"
        subtitle="Common questions about our cleaning products, packaging sizes, and distribution enquiries."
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
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#082C59] text-white'
                  : 'border border-slate-200 bg-white text-[#64748B] hover:text-[#082C59]'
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
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-card"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-heading text-sm font-bold text-[#082C59] sm:text-base"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#D71920] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-[#64748B]">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
