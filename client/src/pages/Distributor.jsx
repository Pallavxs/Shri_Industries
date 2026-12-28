import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Handshake,
  Package,
  ShieldCheck,
  MapPin,
  TrendingUp,
  ChevronRight,
  ArrowRight,
  PhoneCall,
} from 'lucide-react';
import { productService } from '../services/productService';
import DistributorForm from '../components/forms/DistributorForm';
import usePageTitle from '../hooks/usePageTitle';

const benefits = [
  {
    icon: TrendingUp,
    title: 'Direct Manufacturer Supply',
    desc: 'Work directly with Shri Industries for retail and bulk cleaning product orders.',
  },
  {
    icon: Package,
    title: 'Multi-Category Portfolio',
    desc: 'Detergent powders, detergent cakes, liquid detergents, dishwash gels, and cleaners.',
  },
  {
    icon: ShieldCheck,
    title: 'Consistent Batch Quality',
    desc: 'Standardized formulations built for repeat household and commercial demand.',
  },
  {
    icon: MapPin,
    title: 'Structured Onboarding',
    desc: 'Direct coordination with our trade desk for territory and dispatch planning.',
  },
];

const processSteps = [
  {
    step: '01',
    title: 'Submit Application',
    desc: 'Share your firm, contact, and regional coverage details.',
  },
  {
    step: '02',
    title: 'Territory Review',
    desc: 'Our B2B partnerships team evaluates coverage and SKU fit.',
  },
  {
    step: '03',
    title: 'Trade Discussion',
    desc: 'Confirm wholesale terms, packs, and dispatch schedule.',
  },
];

export default function Distributor() {
  usePageTitle(
    'Become a Distributor',
    'Partner with Shri Industries for detergent and cleaning products distributorship.'
  );

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    productService
      .getCategories()
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  const scrollToForm = () => {
    const el = document.getElementById('distributor-enquiry-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F8FC] pb-20 text-[#172B3A]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#073B70] via-[#0B508E] to-[#087FC1] pt-10 pb-16 text-white sm:pt-14 sm:pb-20">
        {/* Subtle Abstract Background Accents */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#16B9D1]/20 blur-3xl" />
          <div className="absolute right-16 top-10 hidden h-56 w-56 rounded-full border border-white/15 lg:block" />
          <div className="absolute right-36 top-28 hidden h-28 w-28 rounded-full border border-[#16B9D1]/30 bg-white/5 lg:block" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs font-medium text-[#BAE6FD]"
          >
            <Link to="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#7DD3FC]" />
            <span className="font-semibold text-white">Become a Distributor</span>
          </nav>

          <div className="max-w-3xl">
            <span className="inline-block rounded-lg bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#BAE6FD]">
              B2B MANUFACTURING PARTNERSHIP
            </span>
            <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Become a Distributor
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#E0F2FE] sm:text-base">
              Partner directly with Shri Industries to distribute trusted detergent and cleaning
              products in your region, backed by consistent manufacturing quality and dedicated trade
              support.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={scrollToForm}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#103765] shadow-lg transition-colors hover:bg-[#E6F4FC]"
              >
                Apply for Partnership
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                Explore Our Products
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 pt-12 sm:px-6 lg:px-8">
        {/* Partnership Benefits */}
        <section>
          <div className="max-w-2xl">
            <span className="inline-block rounded-lg bg-[#E6F4FC] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#087FC1]">
              PARTNERSHIP ADVANTAGES
            </span>
            <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#103765] sm:text-3xl">
              Why Partner With Shri Industries?
            </h2>
          </div>

          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#087FC1]/40 hover:shadow-md"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E6F4FC] text-[#087FC1]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-heading text-base font-extrabold text-[#103765]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Two-Column Main Content Layout */}
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Opportunities, Portfolio & Visual Process */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6F4FC] text-[#087FC1]">
                <Handshake className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-heading text-xl font-extrabold text-[#103765]">
                Distribution Opportunities
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[#475569]">
                {[
                  'Wholesalers & Super Stockists',
                  'Regional FMCG Distributors',
                  'Retail Chains & Supermarkets',
                  'Institutional & Bulk Buyers',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#43B76A]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {categories.length > 0 && (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <h3 className="font-heading text-lg font-extrabold text-[#103765]">
                  Product Portfolio
                </h3>
                <p className="mt-1 text-xs text-[#64748B]">
                  Explore categories available for trade distribution.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/products?category=${encodeURIComponent(cat.slug)}`}
                      className="rounded-xl border border-slate-200 bg-[#F5F8FC] px-3.5 py-1.5 text-xs font-bold text-[#103765] transition-colors hover:border-[#087FC1] hover:bg-[#E6F4FC] hover:text-[#087FC1]"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Visual Numbered Partnership Process */}
            <div className="rounded-2xl bg-gradient-to-br from-[#073B70] to-[#0B4F8C] p-6 text-white shadow-md">
              <span className="inline-block rounded-lg bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#BAE6FD]">
                HOW IT WORKS
              </span>
              <h3 className="mt-3 font-heading text-xl font-extrabold">Partnership Process</h3>
              <div className="mt-5 space-y-4">
                {processSteps.map((item, idx) => (
                  <div key={item.step} className="relative flex items-start gap-3.5">
                    {idx < processSteps.length - 1 && (
                      <div className="absolute left-4 top-9 bottom-[-14px] w-px bg-white/20" />
                    )}
                    <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#16B9D1] text-xs font-extrabold text-[#073B70]">
                      {item.step}
                    </span>
                    <div>
                      <h4 className="font-heading text-sm font-bold text-white">{item.title}</h4>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#CBE3FB]">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Distributor Enquiry Form */}
          <div
            id="distributor-enquiry-form"
            className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7"
          >
            <span className="inline-block rounded-lg bg-[#E6F4FC] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#087FC1]">
              PARTNERSHIP APPLICATION
            </span>
            <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#103765]">
              Distributor Enquiry Form
            </h2>
            <p className="mb-6 mt-1.5 text-sm text-[#64748B]">
              Share your business details and our partnerships team will connect with you.
            </p>
            <DistributorForm />
          </div>
        </div>

        {/* Final Contact Support Strip */}
        <section className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E6F4FC] text-[#087FC1] sm:flex">
              <PhoneCall className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-extrabold text-[#103765]">
                Have specific questions before applying?
              </h3>
              <p className="mt-1 text-sm text-[#64748B]">
                Speak directly with our trade and supply desk for territory or wholesale guidance.
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#103765]/20 bg-[#F5F8FC] px-5 py-3 text-sm font-bold text-[#103765] transition-colors hover:border-[#087FC1] hover:bg-[#E6F4FC] hover:text-[#087FC1]"
          >
            Contact Support
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}
