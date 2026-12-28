import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CTASection({
  badge = 'Distributor Program',
  title = 'Grow Your Business With Shri Industries',
  description = 'Partner with a reliable detergent manufacturer and access quality products, competitive opportunities, and dedicated support.',
  primaryLabel = 'Become a Distributor',
  primaryTo = '/become-a-distributor',
  secondaryLabel = 'Contact Our Team',
  secondaryTo = '/contact',
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#103765] via-[#087FC1] to-[#103765] px-6 py-12 text-white shadow-elevated sm:px-12 lg:flex lg:items-center lg:justify-between">
        {/* Subtle Cyan/Water Highlights */}
        <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-[#16B9D1]/20 blur-xl" />
        <div className="pointer-events-none absolute bottom-0 right-16 h-36 w-36 rounded-full bg-white/10 blur-xl" />

        <div className="relative z-10 max-w-2xl">
          <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#16B9D1]">
            {badge}
          </span>
          <h2 className="mt-4 font-heading text-3xl font-extrabold text-white sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">{description}</p>
        </div>

        <div className="relative z-10 mt-8 flex shrink-0 flex-wrap gap-3 lg:mt-0">
          <Link
            to={primaryTo}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#103765] shadow-sm transition-colors hover:bg-[#F4F8FC]"
          >
            {primaryLabel}
            <ArrowRight className="h-4 w-4 text-[#087FC1]" />
          </Link>
          {secondaryLabel && secondaryTo && (
            <Link
              to={secondaryTo}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-white/20"
            >
              {secondaryLabel}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
