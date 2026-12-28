import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Factory,
  ShieldCheck,
  Layers,
  Truck,
} from 'lucide-react';

const defaultGallery = [
  {
    id: 'facility',
    label: 'Production Facility',
    alt: 'Stainless-steel mixing tanks and industrial production floor',
    src: '/images/manufacturing-facility.jpg',
  },
  {
    id: 'quality',
    label: 'Quality Inspection',
    alt: 'Quality control inspection counter with formulation samples',
    src: '/images/quality-inspection.jpg',
  },
  {
    id: 'packaging',
    label: 'Packaging Line',
    alt: 'Automated detergent packaging and filling line',
    src: '/images/packaging-line.jpg',
  },
];

const capabilityHighlights = [
  {
    icon: Factory,
    title: 'Modern Manufacturing',
    detail: 'Structured blending and processing equipment',
  },
  {
    icon: ShieldCheck,
    title: 'Quality-Focused Production',
    detail: 'Careful inspection across production stages',
  },
  {
    icon: Layers,
    title: 'Consistent Batch Processes',
    detail: 'Standardized formulation in every batch',
  },
  {
    icon: Truck,
    title: 'Reliable Supply Capabilities',
    detail: 'Dependable dispatch for retail and bulk trade',
  },
];

export default function ManufacturingSection({ company = {} }) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const gallery = defaultGallery.map((item, idx) =>
    idx === 0 && company?.manufacturingImageUrl
      ? { ...item, src: company.manufacturingImageUrl }
      : item
  );

  const activePhoto = gallery[activeIndex] || gallery[0];
  const defaultStory =
    'At Shri Industries, our manufacturing approach focuses on consistent product quality, careful production processes and dependable cleaning solutions for everyday needs.';
  const storyText =
    company?.manufacturingCapabilities &&
    !company.manufacturingCapabilities.includes('Configure your manufacturing capabilities')
      ? company.manufacturingCapabilities
      : defaultStory;

  return (
    <section
      id="manufacturing"
      className="relative overflow-hidden border-y border-slate-200/80 bg-white py-16 lg:py-24"
    >
      {/* Subtle Industrial Line Grid & Soft Blue Ambient Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e2e8f026_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f026_1px,transparent_1px)] bg-[size:48px_48px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-12 h-80 w-80 rounded-full bg-[#16B9D1]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-8 h-72 w-72 rounded-full bg-[#087FC1]/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Architectural Image Frame + Supporting Gallery */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-2xl border border-slate-200/90 bg-[#F4F8FC] p-2.5 shadow-elevated">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100">
                <img
                  key={activePhoto.src}
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
                <div className="absolute bottom-3 left-3 rounded-lg bg-[#103765]/90 px-3 py-1.5 text-xs font-bold text-white shadow-sm backdrop-blur-sm">
                  {activePhoto.label}
                </div>
              </div>
            </div>

            {/* 3 Supporting Image Tiles */}
            <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
              {gallery.map((tile, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View ${tile.label}`}
                    className={`group overflow-hidden rounded-xl border bg-white p-1.5 text-left transition-all duration-200 ${
                      isActive
                        ? 'border-[#087FC1] ring-2 ring-[#087FC1]/25 shadow-card'
                        : 'border-slate-200/90 hover:-translate-y-0.5 hover:border-[#087FC1]/50'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-100">
                      <img
                        src={tile.src}
                        alt={tile.alt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <p
                      className={`mt-1.5 truncate px-1 text-[11px] font-bold sm:text-xs ${
                        isActive ? 'text-[#087FC1]' : 'text-[#103765]'
                      }`}
                    >
                      {tile.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Right Column: Editorial Manufacturing Story */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="relative lg:col-span-6"
          >
            {/* Refined Blue Accent Area Behind Content */}
            <div className="rounded-3xl border border-[#087FC1]/15 bg-[#F4F8FC]/90 p-6 sm:p-9">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#087FC1]/20 bg-white px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#087FC1]">
                Manufacturing Capabilities
              </span>

              <h2 className="mt-4 font-heading text-3xl font-extrabold leading-tight tracking-tight text-[#103765] sm:text-4xl">
                Built on Quality. Driven by Manufacturing Excellence.
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-[#475569] sm:text-base">
                {storyText}
              </p>

              {/* 4 Capability Highlights */}
              <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {capabilityHighlights.map(({ icon: Icon, title, detail }) => (
                  <div
                    key={title}
                    className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 transition-colors hover:border-[#087FC1]/40"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F4FC] text-[#087FC1]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-heading text-sm font-extrabold text-[#103765]">
                        {title}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-[#64748B]">{detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <Link
                  to="/about#manufacturing"
                  className="group btn-primary inline-flex items-center gap-2 px-7 py-3.5 text-sm"
                >
                  <span>Explore Our Manufacturing</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
