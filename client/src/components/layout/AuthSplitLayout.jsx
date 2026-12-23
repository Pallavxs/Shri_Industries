import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';
import ThreeDBackground from '../three/ThreeDBackground';

export default function AuthSplitLayout({
  headline = 'Powerful Cleaning Like LimeLight',
  subtext = 'Trusted detergent solutions for a brighter, cleaner and fresher home.',
  children,
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFF9EF] px-4 py-8 sm:px-6 lg:py-10">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-orange-200/70 bg-white shadow-elevated lg:grid-cols-2">
        {/* Left Branded Orange-Yellow + Blue Wave + LimeLight Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-limelight-hero px-6 pt-8 pb-0 text-[#17243A] sm:px-10 sm:pt-10">
          <ThreeDBackground compact />

          <div className="relative z-10">
            <Link to="/" className="inline-block rounded-2xl bg-white/95 px-3.5 py-2 shadow-sm">
              <BrandLogo size="sm" />
            </Link>

            <h2 className="mt-6 font-heading text-3xl font-extrabold leading-tight text-[#D71920] drop-shadow-[0_2px_0_rgba(255,255,255,0.9)] sm:text-4xl">
              {headline}
            </h2>
            <p className="mt-2.5 max-w-sm text-sm font-medium leading-relaxed text-[#17243A]">
              {subtext}
            </p>
          </div>

          <div className="relative z-10 mt-6 flex flex-col items-center">
            <div className="rounded-2xl bg-white/90 p-2.5 shadow-card">
              <img
                src="/images/limelight-pouch.jpg"
                alt="LimeLight Detergent Powder"
                className="h-48 w-auto rounded-xl object-contain sm:h-56"
              />
            </div>
            {/* Royal Blue Wave Strip */}
            <svg
              viewBox="0 0 600 44"
              className="-mx-10 mt-2 h-8 w-[calc(100%+5rem)]"
              preserveAspectRatio="none"
            >
              <path
                d="M0,22 C160,46 320,0 600,20 L600,44 L0,44 Z"
                fill="#0755A0"
              />
            </svg>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex items-center justify-center bg-white p-6 sm:p-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
