import React from 'react';

export default function SectionHeading({ eyebrow, title, subtitle, centered = false }) {
  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : ''}>
      {eyebrow && (
        <span className="inline-block text-xs font-extrabold uppercase tracking-[0.16em] text-[#D71920]">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-1.5 font-heading text-3xl font-extrabold tracking-tight text-[#082C59] sm:text-4xl">
        {title}
      </h2>
      {subtitle && <p className="mt-2.5 text-sm leading-relaxed text-[#64748B] sm:text-base">{subtitle}</p>}
    </div>
  );
}
