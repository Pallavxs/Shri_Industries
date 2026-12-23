import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageBanner({
  breadcrumbs = [],
  title,
  subtitle,
  badge,
}) {
  return (
    <section className="border-b border-orange-200/60 bg-gradient-to-r from-[#FFF5EC] via-[#FFF9F2] to-[#EFF6FF]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        {breadcrumbs.length > 0 && (
          <nav className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#64748B]">
            <Link to="/" className="hover:text-[#D71920]">
              Home
            </Link>
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.label}>
                <ChevronRight className="h-3.5 w-3.5" />
                {crumb.to && idx < breadcrumbs.length - 1 ? (
                  <Link to={crumb.to} className="hover:text-[#D71920]">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-bold text-[#D71920]">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        {badge && (
          <span className="mt-4 inline-block rounded-full bg-white px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0755A0] shadow-sm border border-slate-200/70">
            {badge}
          </span>
        )}

        <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-[#082C59] sm:text-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#64748B] sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
