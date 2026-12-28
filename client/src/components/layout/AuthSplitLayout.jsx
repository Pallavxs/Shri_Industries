import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';
import ThreeDBackground from '../three/ThreeDBackground';

export default function AuthSplitLayout({
  headline = 'Trusted Detergent Solutions',
  subtext = 'Quality, consistency, and reliable cleaning products for every household and business.',
  children,
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F8FC] px-4 py-8 sm:px-6 lg:py-10">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-elevated lg:grid-cols-2">
        {/* Left Branded Navy & Royal Blue Studio Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#103765] via-[#087FC1] to-[#103765] px-6 pb-8 pt-8 text-white sm:px-10 sm:pt-10">
          <ThreeDBackground compact />

          <div className="relative z-10">
            <Link to="/" className="inline-block rounded-2xl bg-white/95 px-3.5 py-2 shadow-sm">
              <BrandLogo size="sm" />
            </Link>

            <h2 className="mt-6 font-heading text-3xl font-extrabold leading-tight text-white sm:text-4xl">
              {headline}
            </h2>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-slate-200">{subtext}</p>
          </div>

          <div className="relative z-10 mt-8 flex flex-col items-center">
            <div className="rounded-2xl border border-white/20 bg-white/95 p-3 shadow-elevated">
              <img
                src="/images/limelight-pouch.jpg"
                alt="LimeLight Detergent Powder"
                className="h-48 w-auto rounded-xl object-contain sm:h-56"
              />
            </div>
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
