import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Layers, Truck, Award } from 'lucide-react';
import { getAssetUrl } from '../../services/api';

export default function HeroSection({
  headlinePrefix = 'Powerful Cleaning.',
  headlineAccent = 'Trusted Quality.',
  subtext = 'Delivering innovative cleaning solutions for a cleaner, brighter tomorrow.',
  imageUrl = '/images/limelight-pouch.jpg',
  primaryLabel = 'Explore Products',
  primaryTo = '/products',
  secondaryLabel = 'Become a Distributor',
  secondaryTo = '/become-a-distributor',
  trustItems,
  children,
}) {
  const defaultTrustItems = trustItems || [
    { icon: Award, value: 'Quality Tested', label: 'Batch-tested formula' },
    { icon: Layers, value: 'Multi-Category', label: 'Household & trade SKUs' },
    { icon: Truck, value: 'Reliable Supply', label: 'Dependable distribution' },
    { icon: ShieldCheck, value: 'Trusted Brand', label: 'Consistent manufacturing' },
  ];

  const resolvedImg = imageUrl ? getAssetUrl(imageUrl) : '/images/limelight-pouch.jpg';

  return (
    <section className="bg-gradient-to-b from-white via-[#F5F8FC] to-[#EAF3FB] text-[#172B3A]">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-12">
        {/* Left Column — Headline, Description & CTAs */}
        <div className="lg:col-span-6">
          <h1 className="max-w-xl font-heading text-3xl font-extrabold leading-[1.14] tracking-tight text-[#103765] sm:text-4xl lg:text-[2.85rem]">
            {headlinePrefix}
            {headlineAccent ? (
              <>
                {' '}
                <span className="text-[#087FC1]">{headlineAccent}</span>
              </>
            ) : null}
          </h1>

          <p className="mt-3.5 max-w-lg text-base leading-relaxed text-[#475569]">
            {subtext}
          </p>

          {(primaryLabel || secondaryLabel) && (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {primaryLabel && primaryTo && (
                <Link
                  to={primaryTo}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#103765] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#087FC1] sm:w-auto"
                >
                  {primaryLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              {secondaryLabel && secondaryTo && (
                <Link
                  to={secondaryTo}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-6 py-2.5 text-sm font-bold text-[#103765] transition-colors hover:border-[#087FC1] hover:bg-[#F5F8FC] hover:text-[#087FC1] sm:w-auto"
                >
                  {secondaryLabel}
                </Link>
              )}
            </div>
          )}

          {/* Trust Indicators */}
          <div className="mt-7 grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-5 sm:grid-cols-4">
            {defaultTrustItems.map(({ icon: Icon, value, label }) => (
              <div key={value} className="flex items-start gap-2">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#087FC1]" />
                <div>
                  <p className="font-heading text-xs font-extrabold text-[#103765]">{value}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#64748B]">{label}</p>
                </div>
              </div>
            ))}
          </div>

          {children}
        </div>

        {/* Right Column — Clean Product Showcase */}
        <div className="flex items-center justify-center lg:col-span-6">
          <div className="flex h-72 w-full max-w-md items-center justify-center rounded-2xl border border-white bg-white/80 p-4 shadow-lg shadow-[#103765]/5 sm:h-80 lg:h-[360px]">
            <img
              src={resolvedImg}
              alt="Shri Industries LimeLight Detergent Powder"
              loading="eager"
              decoding="async"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/limelight-pouch.jpg';
              }}
              className="h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(16,55,101,0.16)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
