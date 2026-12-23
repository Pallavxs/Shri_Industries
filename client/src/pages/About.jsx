import React from 'react';
import { useSelector } from 'react-redux';
import {
  Target,
  Eye,
  Factory,
  ShieldCheck,
  FlaskConical,
  Truck,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import PageBanner from '../components/common/PageBanner';
import CTASection from '../components/common/CTASection';
import LoadingSpinner from '../components/common/LoadingSpinner';
import usePageTitle from '../hooks/usePageTitle';

const whyChoosePillars = [
  {
    icon: FlaskConical,
    title: 'Formulation Quality',
    desc: 'Effective cleaning for tough everyday stains.',
  },
  {
    icon: ShieldCheck,
    title: 'Consistent Batch Quality',
    desc: 'Reliable performance in every batch.',
  },
  {
    icon: Truck,
    title: 'Reliable Distribution',
    desc: 'Strong and timely supply network.',
  },
  {
    icon: Building2,
    title: 'Household & Commercial',
    desc: 'Products tailored for homes and institutional buyers.',
  },
];

export default function About() {
  usePageTitle(
    'About Us',
    'Learn about Shri Industries - detergent and cleaning products manufacturing.'
  );

  const { data: content, loading } = useSelector((state) => state.content);
  const company = content?.company || {};

  if (loading && !content) {
    return <LoadingSpinner fullScreen text="Loading company profile..." />;
  }

  return (
    <div className="pb-16">
      <PageBanner
        breadcrumbs={[{ label: 'About Us' }]}
        badge="About Shri Industries"
        title="Powering Cleaner Homes With Trusted Quality"
        subtitle={
          company.introduction ||
          'Shri Industries is a detergent and cleaning products manufacturing company focused on consistent formulation quality, dependable supply, and everyday household and commercial hygiene.'
        }
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10 sm:px-6 lg:px-8">
        {/* Our Story */}
        <section className="card-surface grid items-center gap-8 overflow-hidden p-6 sm:p-8 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <img
              src="/images/manufacturing-facility.jpg"
              alt="Shri Industries manufacturing facility"
              loading="lazy"
              className="h-72 w-full object-cover"
            />
          </div>
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#D71920]">
              Company Overview
            </span>
            <h2 className="mt-2 font-heading text-3xl font-extrabold text-[#082C59]">Our Story</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#64748B] sm:text-base">
              {company.brandJourney ||
                'Shri Industries was established with a clear focus — to deliver effective, reliable, and affordable cleaning solutions for everyday households and commercial partners.'}
            </p>
          </div>
        </section>

        {/* Mission & Vision */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card-surface p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF5EC] text-[#F04416]">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-heading text-xl font-extrabold text-[#082C59]">Our Vision</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{company.vision}</p>
          </div>

          <div className="card-surface p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0755A0]">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-heading text-xl font-extrabold text-[#082C59]">Our Mission</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{company.mission}</p>
          </div>
        </div>

        {/* Manufacturing Overview & Quality Commitment */}
        <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#0755A0] to-[#082C59] p-8 text-white shadow-card sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-[#FFCC00]">
                <Factory className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-heading text-3xl font-extrabold">
                Manufacturing &amp; Quality Commitment
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                {company.manufacturingCapabilities}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                {company.qualityCommitment}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(company.values || []).slice(0, 4).map((val, idx) => (
                <div
                  key={`${val.title}-${idx}`}
                  className="rounded-2xl border border-white/15 bg-white/10 p-4"
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-[#FFCC00]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#72C832]" />
                    <span>{val.title}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-200">{val.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="card-surface p-8">
          <h2 className="text-center font-heading text-2xl font-extrabold text-[#082C59]">
            Why Choose Shri Industries?
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyChoosePillars.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF9F2] text-[#F04416]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-3 font-heading text-base font-extrabold text-[#082C59]">
                  {title}
                </h3>
                <p className="mt-1 text-xs text-[#64748B]">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <CTASection
        badge="B2B Partnership"
        title="Grow Your Business With Shri Industries"
        description="Partner with Shri Industries for reliable detergent and cleaning product supply across retail and wholesale channels."
      />
    </div>
  );
}
