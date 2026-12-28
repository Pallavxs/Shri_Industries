import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Layers, Truck, Award } from 'lucide-react';
import ThreeDBackground from '../three/ThreeDBackground';

export default function HeroSection({
  badge = 'Leading Detergent Manufacturer in India',
  headlinePrefix = 'Trusted Detergent Solutions for a',
  headlineAccent = 'Cleaner, Healthier Life',
  subtext = 'High-performance, consistent, and affordable detergent solutions crafted for households, retailers, and institutional buyers.',
  imageUrl = '/images/limelight-pouch.jpg',
  primaryLabel = 'Explore Products',
  primaryTo = '/products',
  secondaryLabel = 'Become a Distributor',
  secondaryTo = '/become-a-distributor',
  showThreeD = true,
  trustItems,
  children,
}) {
  const defaultTrustItems = trustItems || [
    { icon: Award, value: 'Quality', label: 'Batch-Tested Formula' },
    { icon: Layers, value: 'Multi-Category', label: 'Household & Trade Range' },
    { icon: Truck, value: 'Reliable', label: 'Distribution Network' },
    { icon: ShieldCheck, value: 'Trusted', label: 'Manufacturing Standards' },
  ];

  return (
    <section className="relative overflow-hidden bg-studio-hero text-[#172B3A]">
      {showThreeD && <ThreeDBackground showProductPlane={false} />}

      {/* Soft Studio Glows */}
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#16B9D1]/15 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-[#087FC1]/15 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pb-20 lg:pt-16">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#087FC1]/20 bg-white/95 px-4 py-1.5 text-xs font-bold text-[#087FC1] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#43B76A]" />
            {badge}
          </span>

          <h1 className="mt-5 font-heading text-4xl font-extrabold leading-[1.12] tracking-tight text-[#103765] sm:text-5xl lg:text-[3.25rem]">
            {headlinePrefix}
            {headlineAccent ? (
              <>
                {' '}
                <span className="text-[#087FC1]">{headlineAccent}</span>
              </>
            ) : null}
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
            {subtext}
          </p>

          {(primaryLabel || secondaryLabel) && (
            <div className="mt-7 flex flex-wrap gap-3.5">
              {primaryLabel && primaryTo && (
                <Link to={primaryTo} className="btn-primary px-7 py-3.5 text-sm">
                  {primaryLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              {secondaryLabel && secondaryTo && (
                <Link to={secondaryTo} className="btn-outline px-7 py-3.5 text-sm">
                  {secondaryLabel}
                </Link>
              )}
            </div>
          )}

          {/* Compact Trust Indicators Strip */}
          <div className="mt-9 grid grid-cols-2 gap-4 border-t border-slate-200/90 pt-6 sm:grid-cols-4">
            {defaultTrustItems.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-start gap-2.5">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#087FC1]" />
                <div>
                  <p className="font-heading text-sm font-extrabold text-[#103765]">{value}</p>
                  <p className="text-[11px] font-medium text-[#64748B]">{label}</p>
                </div>
              </div>
            ))}
          </div>

          {children}
        </div>

        {/* Right 3D Circular Studio Platform */}
        <div className="relative flex items-center justify-center lg:col-span-6">
          <div className="relative flex w-full max-w-md flex-col items-center justify-center py-4">
            {/* Water Splash & Studio Aura */}
            <div className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-[#087FC1]/20 via-[#16B9D1]/20 to-white/60 blur-2xl" />
            <div className="pointer-events-none absolute -left-2 top-12 h-14 w-14 rounded-full border border-white/80 bg-white/40 shadow-sm backdrop-blur-sm" />
            <div className="pointer-events-none absolute right-2 top-8 h-9 w-9 rounded-full border border-white/80 bg-[#16B9D1]/20 backdrop-blur-sm" />
            <div className="pointer-events-none absolute bottom-14 left-6 h-7 w-7 rounded-full border border-white/80 bg-[#087FC1]/20" />

            {/* Product Image */}
            <div className="relative z-10 flex items-center justify-center">
              <img
                src={imageUrl || '/images/limelight-pouch.jpg'}
                alt="LimeLight Detergent Powder by Shri Industries"
                className="relative z-10 mx-auto h-64 w-auto rounded-2xl object-contain drop-shadow-[0_24px_32px_rgba(16,55,101,0.24)] transition-transform duration-500 hover:scale-[1.03] sm:h-80"
              />
            </div>

            {/* Premium Circular Podium Platform */}
            <div className="relative -mt-6 h-12 w-72 rounded-[100%] border border-white bg-gradient-to-b from-white via-[#E6F4FC] to-[#BBDDF3] shadow-[0_18px_36px_rgba(16,55,101,0.18)] sm:w-80">
              <div className="mx-auto mt-1.5 h-3 w-52 rounded-[100%] bg-[#103765]/10 blur-sm" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
