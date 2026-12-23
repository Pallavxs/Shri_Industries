import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CTASection({
  badge = 'Distribution Partnership',
  title = 'Partner With Shri Industries as a Distributor',
  description = 'Expand your FMCG portfolio with fast-moving detergent powders, liquid cleaners, and household care products backed by direct manufacturer support.',
  primaryLabel = 'Become a Distributor',
  primaryTo = '/distributor',
  secondaryLabel = 'Contact Us',
  secondaryTo = '/contact',
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-limelight-hero px-6 py-12 text-[#17243A] shadow-elevated sm:px-12 lg:flex lg:items-center lg:justify-between">
        {/* Decorative Bubbles */}
        <div className="pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full bg-white/20" />
        <div className="pointer-events-none absolute right-24 top-6 h-16 w-16 rounded-full bg-white/20" />
        <div className="pointer-events-none absolute -bottom-10 right-10 h-36 w-36 rounded-full bg-[#0755A0]/15" />

        <div className="relative z-10 max-w-2xl">
          <span className="inline-block rounded-full bg-white/95 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0755A0] shadow-sm">
            {badge}
          </span>
          <h2 className="mt-4 font-heading text-3xl font-extrabold text-white drop-shadow-sm sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-sm font-medium leading-relaxed text-[#17243A] sm:text-base">
            {description}
          </p>
        </div>

        <div className="relative z-10 mt-8 flex shrink-0 flex-wrap gap-3 lg:mt-0">
          <Link to={primaryTo} className="btn-primary px-6 py-3.5 text-sm">
            {primaryLabel}
            <ArrowRight className="h-4 w-4" />
          </Link>
          {secondaryLabel && secondaryTo && (
            <Link
              to={secondaryTo}
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#082C59] bg-white/95 px-6 py-3.5 text-sm font-bold text-[#082C59] transition-colors hover:bg-white"
            >
              {secondaryLabel}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
