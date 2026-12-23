import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf } from 'lucide-react';
import ThreeDBackground from '../three/ThreeDBackground';

export default function HeroSection({
  badge = 'Premium Detergent Manufacturer',
  headlinePrefix = 'Powerful Cleaning',
  headlineAccent = 'Like LimeLight',
  subtext = 'Trusted detergent solutions for a brighter, cleaner and fresher home.',
  imageUrl = '/images/limelight-pouch.jpg',
  primaryLabel = 'Explore Products',
  primaryTo = '/products',
  secondaryLabel = 'Become a Distributor',
  secondaryTo = '/distributor',
  showThreeD = true,
  children,
}) {
  return (
    <section className="relative overflow-hidden bg-limelight-hero text-[#17243A]">
      {showThreeD && <ThreeDBackground showProductPlane={false} />}

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pb-24 lg:pt-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-1.5 text-xs font-bold text-[#082C59] shadow-sm">
            <Leaf className="h-3.5 w-3.5 text-[#72C832]" />
            {badge}
          </span>

          <h1 className="mt-5 font-heading text-4xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-6xl">
            <span className="text-[#D71920] drop-shadow-[0_2px_0_rgba(255,255,255,0.95)]">
              {headlinePrefix}
            </span>
            <br />
            <span className="text-[#0755A0] drop-shadow-[0_2px_0_rgba(255,255,255,0.95)]">
              {headlineAccent}
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-[#17243A] sm:text-lg">
            {subtext}
          </p>

          {(primaryLabel || secondaryLabel) && (
            <div className="mt-7 flex flex-wrap gap-3.5">
              {primaryLabel && primaryTo && (
                <Link to={primaryTo} className="btn-primary px-6 py-3.5 text-sm">
                  {primaryLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              {secondaryLabel && secondaryTo && (
                <Link
                  to={secondaryTo}
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#D71920] bg-white/95 px-6 py-3.5 text-sm font-bold text-[#D71920] shadow-sm transition-colors hover:bg-white"
                >
                  {secondaryLabel}
                </Link>
              )}
            </div>
          )}

          {children}
        </div>

        {/* Exact LimeLight Product Showcase */}
        <div className="relative flex items-center justify-center">
          <div className="relative rounded-3xl bg-white/85 p-4 shadow-elevated backdrop-blur-sm sm:p-6">
            <img
              src={imageUrl || '/images/limelight-pouch.jpg'}
              alt="LimeLight Detergent Powder by Shri Industries"
              className="mx-auto h-64 w-auto rounded-2xl object-contain sm:h-80"
            />
          </div>
        </div>
      </div>

      {/* Royal Blue Flowing Water Wave Divider */}
      <div className="pointer-events-none relative z-10 -mt-10 w-full overflow-hidden leading-none">
        <svg
          viewBox="0 0 1440 90"
          className="h-14 w-full sm:h-20"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,45 C320,95 620,0 960,48 C1180,78 1340,38 1440,24 L1440,90 L0,90 Z"
            fill="#0755A0"
          />
          <path
            d="M0,65 C360,25 760,92 1140,54 C1290,39 1380,55 1440,62 L1440,90 L0,90 Z"
            fill="#FFF9EF"
          />
        </svg>
      </div>
    </section>
  );
}
