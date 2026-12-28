import React from 'react';

export default function SectionHeading({ eyebrow, title, subtitle, centered = false }) {
  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : ''}>
      {eyebrow && (
        <span className="inline-block rounded-full bg-[#E6F4FC] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#087FC1]">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#103765] sm:text-4xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2.5 text-sm leading-relaxed text-[#64748B] sm:text-base">{subtitle}</p>
      )}
    </div>
  );
}
