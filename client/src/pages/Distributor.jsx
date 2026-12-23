import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Handshake,
  ChevronDown,
  Package,
  ShieldCheck,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import { productService } from '../services/productService';
import PageBanner from '../components/common/PageBanner';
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
    desc: 'Detergent powders, liquid detergents, dishwash gels, and surface cleaners.',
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

const faqs = [
  {
    q: 'How are order quantities and pricing slabs shared?',
    a: 'Order quantities and trade pricing depend on product mix and regional requirements. Submit your application and our team will share the relevant trade details directly.',
  },
  {
    q: 'How are distribution territories evaluated?',
    a: 'Our partnerships team reviews your city/state coverage, existing retail network, and storage readiness during the onboarding discussion.',
  },
  {
    q: 'What packaging sizes are available across the portfolio?',
    a: 'Our catalogue includes consumer retail packs as well as bulk institutional packs depending on the product category.',
  },
  {
    q: 'What happens after I submit the distributor enquiry form?',
    a: 'Your application is saved directly in our management portal and our team connects with you to discuss next steps.',
  },
];

export default function Distributor() {
  usePageTitle(
    'Become a Distributor',
    'Partner with Shri Industries for detergent and cleaning products distributorship.'
  );

  const [categories, setCategories] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    productService
      .getCategories()
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  return (
    <div className="pb-20">
      <PageBanner
        breadcrumbs={[{ label: 'Become a Distributor' }]}
        badge="B2B FMCG Partnership"
        title="Become a Distributor"
        subtitle="Join the Shri Industries distribution network and bring trusted detergent and cleaning products to your region."
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10 sm:px-6 lg:px-8">
        {/* Partnership Benefits */}
        <section>
          <h2 className="font-heading text-2xl font-extrabold text-[#082C59] sm:text-3xl">
            Why Partner With Shri Industries?
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card-surface p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF5EC] text-[#F04416]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-heading text-base font-extrabold text-[#082C59]">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-[#64748B]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Opportunities + Form */}
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="space-y-6">
            <div className="card-surface p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F2FCEB] text-[#72C832]">
                <Handshake className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-heading text-xl font-extrabold text-[#082C59]">
                Distribution Opportunities
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[#64748B]">
                {[
                  'Wholesalers & Super Stockists',
                  'Regional FMCG Distributors',
                  'Retail Chains & Supermarkets',
                  'Institutional & Bulk Buyers',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#72C832]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {categories.length > 0 && (
              <div className="card-surface p-6">
                <h3 className="font-heading text-base font-extrabold text-[#082C59]">
                  Product Portfolio
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/products?category=${encodeURIComponent(cat.slug)}`}
                      className="rounded-full border border-slate-200 bg-[#FFF9F2] px-3 py-1 text-xs font-bold text-[#082C59] hover:border-[#D71920] hover:text-[#D71920]"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-gradient-to-br from-[#0755A0] to-[#082C59] p-6 text-white shadow-card">
              <Building2 className="h-7 w-7 text-[#FFCC00]" />
              <h3 className="mt-3 font-heading text-lg font-extrabold">Partnership Process</h3>
              <ol className="mt-4 space-y-3 text-sm text-slate-200">
                <li>
                  <span className="font-bold text-[#FFCC00]">1. Submit Application:</span> Share your
                  firm and territory details.
                </li>
                <li>
                  <span className="font-bold text-[#FFCC00]">2. Territory Review:</span> Our B2B
                  team evaluates coverage &amp; SKU fit.
                </li>
                <li>
                  <span className="font-bold text-[#FFCC00]">3. Trade Discussion:</span> Confirm
                  supply terms and dispatch schedule.
                </li>
              </ol>
            </div>
          </div>

          <div className="card-surface p-6 sm:p-8 lg:col-span-2">
            <h2 className="font-heading text-2xl font-extrabold text-[#D71920]">
              Distributor Enquiry Form
            </h2>
            <p className="mb-6 mt-1 text-sm text-[#64748B]">
              Share your business details and our partnerships team will connect with you.
            </p>
            <DistributorForm />
          </div>
        </div>

        {/* FAQ Accordion */}
        <section className="card-surface p-6 sm:p-8">
          <h2 className="font-heading text-2xl font-extrabold text-[#082C59]">
            Frequently Asked Questions
          </h2>
          <div className="mt-6 divide-y divide-slate-200">
            {faqs.map((item, idx) => (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left font-bold text-[#082C59]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#64748B] transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">{item.a}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Contact Support Strip */}
        <section className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-orange-200/70 bg-white p-6 sm:flex-row">
          <div>
            <h3 className="font-heading text-lg font-extrabold text-[#082C59]">
              Have specific questions before applying?
            </h3>
            <p className="text-sm text-[#64748B]">
              Speak directly with our trade and supply desk.
            </p>
          </div>
          <Link to="/contact" className="btn-outline shrink-0">
            Contact Support
          </Link>
        </section>
      </div>
    </div>
  );
}
