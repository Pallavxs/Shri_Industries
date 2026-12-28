import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  Eye,
  Target,
  Factory,
  ShieldCheck,
  FlaskConical,
  Layers,
  Truck,
  Building2,
  Award,
  Sparkles,
  Leaf,
  CheckCircle2,
  ArrowRight,
  Play,
  X,
  ChevronRight,
  Phone,
} from 'lucide-react';
import { getAssetUrl } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import usePageTitle from '../hooks/usePageTitle';

const ICON_MAP = {
  Eye,
  Target,
  Factory,
  ShieldCheck,
  FlaskConical,
  Layers,
  Truck,
  Building2,
  Award,
  Sparkles,
  Leaf,
  CheckCircle2,
};

function renderDynamicIcon(iconName, className = 'w-6 h-6') {
  const IconComp = ICON_MAP[iconName] || Sparkles;
  return <IconComp className={className} />;
}

function resolveImgSrc(url, fallback) {
  const target = url && url.trim() ? url.trim() : fallback;
  if (!target) return '';
  if (target.startsWith('/images/') || target.startsWith('http://') || target.startsWith('https://') || target.startsWith('data:')) {
    return target;
  }
  return getAssetUrl(target);
}

function getEmbedUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com') && parsed.searchParams.get('v')) {
      return `https://www.youtube.com/embed/${parsed.searchParams.get('v')}?autoplay=1`;
    }
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '');
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null;
    }
    if (parsed.hostname.includes('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}?autoplay=1` : null;
    }
  } catch {
    return null;
  }
  return null;
}

function SmartActionLink({ to, className, children }) {
  const href = to && to.trim() ? to.trim() : '/';
  if (href.startsWith('#')) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  if (href.startsWith('http://') || href.startsWith('https://')) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={className}>
      {children}
    </Link>
  );
}

const DEFAULT_MANUFACTURING_FEATURES = [
  {
    title: 'Quality Control',
    description: 'Regular checks to maintain product consistency.',
    icon: 'ShieldCheck',
  },
  {
    title: 'Proven Formulations',
    description: 'Carefully developed for everyday cleaning needs.',
    icon: 'Layers',
  },
  {
    title: 'Consistent Production',
    description: 'Reliable batch-to-batch quality and performance.',
    icon: 'FlaskConical',
  },
  {
    title: 'Dependable Supply',
    description: 'Efficient production and timely distribution support.',
    icon: 'Truck',
  },
];

const DEFAULT_WHY_CHOOSE_BENEFITS = [
  {
    title: 'Formulation Quality',
    description: 'Effective cleaning for everyday use.',
    icon: 'ShieldCheck',
  },
  {
    title: 'Consistent Batch Quality',
    description: 'Reliable performance every time.',
    icon: 'Layers',
  },
  {
    title: 'Reliable Distribution',
    description: 'Strong and growing supply network.',
    icon: 'Truck',
  },
  {
    title: 'Household & Commercial',
    description: 'Solutions for both home and business needs.',
    icon: 'Building2',
  },
];

export default function About() {
  usePageTitle('About Us — Shri Industries');
  const { data: content, loading } = useSelector((state) => state.content);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  if (loading && !content) {
    return <LoadingSpinner fullScreen />;
  }

  const company = content?.company || {};
  const aboutPage = content?.aboutPage || {};

  const hero = {
    badge: aboutPage.hero?.badge || 'ABOUT SHRI INDUSTRIES',
    heading: aboutPage.hero?.heading || 'Powering Cleaner Homes With Trusted Quality.',
    description:
      aboutPage.hero?.description ||
      company.introduction ||
      'Shri Industries is a detergent and cleaning products manufacturer committed to delivering reliable quality, consistent formulation, and dependable supply for households and commercial needs.',
    imageUrl: resolveImgSrc(aboutPage.hero?.imageUrl, '/images/manufacturing-facility.jpg'),
    primaryCtaText: aboutPage.hero?.primaryCtaText || 'Our Journey',
    primaryCtaUrl: aboutPage.hero?.primaryCtaUrl || '#company-story',
    secondaryCtaText: aboutPage.hero?.secondaryCtaText || 'Manufacturing Setup',
    secondaryCtaUrl: aboutPage.hero?.secondaryCtaUrl || '#manufacturing-commitment',
  };

  const story = {
    label: aboutPage.story?.label || 'COMPANY OVERVIEW',
    heading: aboutPage.story?.heading || 'Our Story',
    description:
      aboutPage.story?.description ||
      company.story ||
      company.introduction ||
      'Shri Industries began with a simple goal — to deliver effective and affordable cleaning solutions for everyday needs. Over time, we have grown into a trusted manufacturer of detergent and cleaning products, serving households, retailers and distribution partners.',
    imageUrl: resolveImgSrc(aboutPage.story?.imageUrl, '/images/packaging-line.jpg'),
    videoUrl: aboutPage.story?.videoUrl || '',
  };

  const rawStats =
    Array.isArray(aboutPage.statistics) && aboutPage.statistics.length > 0
      ? aboutPage.statistics
      : (content?.statistics || [])
          .filter((s) => s.isEnabled !== false && s.value)
          .map((s) => ({
            number: s.value,
            suffix: '',
            label: s.label,
            description: s.description || '',
          }));

  const vision = {
    heading: aboutPage.vision?.heading || 'Our Vision',
    description:
      aboutPage.vision?.description ||
      company.vision ||
      'To be a trusted and preferred manufacturer of cleaning products, known for quality, safety and customer satisfaction across India.',
    icon: aboutPage.vision?.icon || 'Target',
  };

  const mission = {
    heading: aboutPage.mission?.heading || 'Our Mission',
    description:
      aboutPage.mission?.description ||
      company.mission ||
      'To manufacture high-quality and reliable cleaning solutions using responsible processes, consistent formulations and a customer-first approach.',
    icon: aboutPage.mission?.icon || 'Eye',
  };

  const manufacturing = {
    badge: aboutPage.manufacturing?.badge || 'MANUFACTURING & QUALITY',
    heading: aboutPage.manufacturing?.heading || 'Manufacturing & Quality Commitment',
    description:
      aboutPage.manufacturing?.description ||
      company.manufacturingCapabilities ||
      'Our manufacturing combines modern equipment, strict quality checks and well-defined processes to ensure reliable and consistent products.',
    imageUrl: resolveImgSrc(aboutPage.manufacturing?.imageUrl, '/images/quality-inspection.jpg'),
    features:
      Array.isArray(aboutPage.manufacturing?.features) && aboutPage.manufacturing.features.length > 0
        ? aboutPage.manufacturing.features
        : DEFAULT_MANUFACTURING_FEATURES,
  };

  const whyChoose = {
    heading: aboutPage.whyChoose?.heading || 'Why Choose Shri Industries?',
    description: aboutPage.whyChoose?.description || '',
    benefits:
      Array.isArray(aboutPage.whyChoose?.benefits) && aboutPage.whyChoose.benefits.length > 0
        ? aboutPage.whyChoose.benefits
        : DEFAULT_WHY_CHOOSE_BENEFITS,
  };

  const distributorCta = {
    badge: aboutPage.distributorCta?.badge || 'DISTRIBUTOR PROGRAM',
    heading: aboutPage.distributorCta?.heading || 'Grow Your Business With Shri Industries',
    description:
      aboutPage.distributorCta?.description ||
      'Partner with us for a reliable supply of detergent and cleaning products, competitive opportunities and dedicated support.',
    imageUrl: resolveImgSrc(aboutPage.distributorCta?.imageUrl, '/images/fresh-towels.jpg'),
    primaryText: aboutPage.distributorCta?.primaryText || 'Become a Distributor',
    primaryUrl: aboutPage.distributorCta?.primaryUrl || '/become-a-distributor',
    secondaryText: aboutPage.distributorCta?.secondaryText || 'Contact Our Team',
    secondaryUrl: aboutPage.distributorCta?.secondaryUrl || '/contact',
  };

  const embedUrl = getEmbedUrl(story.videoUrl);

  return (
    <div className="bg-[#F4F8FC] min-h-screen text-[#172B3A]">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F4F8FC] via-[#EAF4FB] to-[#D7ECFA] pt-8 pb-20 md:pt-12 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#64748B] mb-6">
            <Link to="/" className="hover:text-[#087FC1] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />
            <span className="text-[#103765] font-semibold">About Us</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6"
            >
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#D8EFFB] text-[#087FC1] text-xs font-bold uppercase tracking-wider mb-4">
                {hero.badge}
              </span>
              <h1 className="font-heading text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold text-[#103765] leading-[1.15] tracking-tight mb-5">
                {hero.heading}
              </h1>
              <p className="text-[#475569] text-base sm:text-lg leading-relaxed max-w-xl mb-8">
                {hero.description}
              </p>
              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#103765] text-white text-sm font-semibold shadow-md shadow-[#103765]/20 cursor-default"
                >
                  <span>{hero.primaryCtaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {hero.secondaryCtaText && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#103765] border border-[#CBD5E1] text-sm font-semibold shadow-sm cursor-default"
                  >
                    <span>{hero.secondaryCtaText}</span>
                    <Play className="w-3.5 h-3.5 fill-current text-[#087FC1]" />
                  </button>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-[#103765]/15 ring-1 ring-white/90 bg-white aspect-[16/10]">
                <img
                  src={hero.imageUrl}
                  alt={hero.heading || 'Shri Industries manufacturing facility'}
                  loading="eager"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/images/manufacturing-facility.jpg';
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#103765]/15 via-transparent to-transparent pointer-events-none" />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Blue Wave Accent */}
        <div className="absolute bottom-0 inset-x-0 pointer-events-none leading-none">
          <svg
            viewBox="0 0 1440 72"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-10 sm:h-14"
            preserveAspectRatio="none"
          >
            <path
              d="M0 36C240 72 480 72 720 42C960 12 1200 12 1440 48V72H0V36Z"
              fill="#087FC1"
              fillOpacity="0.14"
            />
            <path
              d="M0 50C300 18 600 18 900 48C1140 72 1320 66 1440 48V72H0V50Z"
              fill="#F4F8FC"
            />
          </svg>
        </div>
      </section>

      {/* 2. Company Story & Statistics Section */}
      <section id="company-story" className="py-14 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Story Image / Optional Video */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-2xl overflow-hidden shadow-xl ring-1 ring-[#E2E8F0] bg-white aspect-[16/10] group">
                <img
                  src={story.imageUrl}
                  alt={story.heading || 'Shri Industries production and packaging line'}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/images/packaging-line.jpg';
                  }}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                {story.videoUrl && (
                  <button
                    type="button"
                    onClick={() => setVideoModalOpen(true)}
                    aria-label="Play company story video"
                    className="absolute inset-0 flex items-center justify-center bg-[#103765]/25 hover:bg-[#103765]/35 transition-colors"
                  >
                    <span className="w-16 h-16 rounded-full bg-white text-[#087FC1] shadow-xl flex items-center justify-center transition-transform group-hover:scale-110">
                      <Play className="w-7 h-7 fill-current ml-1" />
                    </span>
                  </button>
                )}
              </div>
            </motion.div>

            {/* Story Text + Statistics */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6"
            >
              <span className="inline-block px-3 py-1 rounded-full bg-[#FFE4E6] text-[#D71920] text-[11px] font-bold uppercase tracking-wider mb-3">
                {story.label}
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#103765] mb-4">
                {story.heading}
              </h2>
              <p className="text-[#475569] text-base leading-relaxed whitespace-pre-line mb-8">
                {story.description}
              </p>

              {rawStats.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 border-t border-[#E2E8F0]">
                  {rawStats.map((stat, idx) => (
                    <div key={`${stat.label}-${idx}`} className="bg-white rounded-xl p-4 border border-[#E2E8F0] shadow-sm">
                      <div className="font-heading text-2xl sm:text-3xl font-extrabold text-[#103765]">
                        {stat.number}
                        {stat.suffix ? <span className="text-[#087FC1]">{stat.suffix}</span> : null}
                      </div>
                      <div className="text-xs font-semibold text-[#64748B] mt-1">{stat.label}</div>
                      {stat.description && (
                        <p className="text-[11px] text-[#94A3B8] mt-1 leading-snug">{stat.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Vision & Mission Cards */}
      <section className="pb-14 md:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Vision Card */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4 }}
              className="relative overflow-hidden bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#087FC1]/35 shadow-sm hover:shadow-md transition-all duration-200 p-7 sm:p-8 flex flex-col justify-between"
            >
              <div className="relative z-10 max-w-md">
                <div className="flex items-center gap-3.5 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#E0F2FE] text-[#087FC1] flex items-center justify-center shrink-0">
                    {renderDynamicIcon(vision.icon, 'w-5 h-5')}
                  </div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#103765]">
                    {vision.heading}
                  </h3>
                </div>
                <p className="text-[#475569] text-sm sm:text-base leading-relaxed">
                  {vision.description}
                </p>
              </div>
              <div className="mt-6 h-1 w-20 rounded-full bg-gradient-to-r from-[#087FC1] to-[#16B9D1]" />
            </motion.div>

            {/* Mission Card */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="relative overflow-hidden bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#16B9D1]/45 shadow-sm hover:shadow-md transition-all duration-200 p-7 sm:p-8 flex flex-col justify-between"
            >
              <div className="relative z-10 max-w-md">
                <div className="flex items-center gap-3.5 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#ECFEFF] text-[#0E7490] flex items-center justify-center shrink-0">
                    {renderDynamicIcon(mission.icon, 'w-5 h-5')}
                  </div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#103765]">
                    {mission.heading}
                  </h3>
                </div>
                <p className="text-[#475569] text-sm sm:text-base leading-relaxed">
                  {mission.description}
                </p>
              </div>
              <div className="mt-6 h-1 w-20 rounded-full bg-gradient-to-r from-[#16B9D1] to-[#087FC1]" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. Manufacturing & Quality Commitment Banner */}
      <section id="manufacturing-commitment" className="pb-14 md:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#073B70] via-[#094C8C] to-[#087FC1] text-white p-8 sm:p-10 lg:p-12 shadow-xl"
          >
            {manufacturing.imageUrl && (
              <div
                className="absolute inset-y-0 right-0 w-1/2 opacity-15 pointer-events-none hidden lg:block"
                style={{
                  backgroundImage: `url(${manufacturing.imageUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  maskImage: 'linear-gradient(to left, rgba(0,0,0,1), transparent)',
                  WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1), transparent)',
                }}
              />
            )}

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-5">
                {manufacturing.badge && (
                  <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-[#7DD3FC] text-[11px] font-bold uppercase tracking-wider mb-4">
                    {manufacturing.badge}
                  </span>
                )}
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                    <Factory className="w-6 h-6 text-[#7DD3FC]" />
                  </div>
                  <h2 className="font-heading text-2xl sm:text-3xl font-extrabold leading-tight">
                    {manufacturing.heading}
                  </h2>
                </div>
                <p className="text-[#DBEAFE] text-sm sm:text-base leading-relaxed">
                  {manufacturing.description}
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {manufacturing.features.map((feat, idx) => (
                  <div
                    key={`${feat.title}-${idx}`}
                    className="rounded-xl bg-white/10 hover:bg-white/[0.16] border border-white/20 p-5 transition-colors backdrop-blur-sm"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-lg bg-[#16B9D1]/25 text-[#BAE6FD] flex items-center justify-center shrink-0">
                        {renderDynamicIcon(feat.icon, 'w-5 h-5')}
                      </div>
                      <div>
                        <h3 className="font-heading text-base font-bold text-white mb-1">
                          {feat.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#E0F2FE] leading-relaxed">
                          {feat.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5. Why Choose Shri Industries */}
      <section className="py-12 md:py-16 bg-white border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#E0F2FE] text-[#087FC1] text-[11px] font-bold uppercase tracking-wider mb-3">
              WHY CHOOSE US
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#103765]">
              {whyChoose.heading}
            </h2>
            {whyChoose.description && (
              <p className="text-[#64748B] text-sm sm:text-base mt-2.5">
                {whyChoose.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyChoose.benefits.map((benefit, idx) => (
              <motion.div
                key={`${benefit.title}-${idx}`}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="h-full flex flex-col items-center text-center p-6 rounded-2xl border border-[#E2E8F0] hover:border-[#087FC1]/40 bg-[#F8FBFF] hover:bg-white shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#E0F2FE] text-[#087FC1] mx-auto mb-4 flex items-center justify-center shrink-0">
                  {renderDynamicIcon(benefit.icon, 'w-6 h-6')}
                </div>
                <h3 className="font-heading text-base font-bold text-[#103765] mb-2">
                  {benefit.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  {benefit.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Distributor CTA Banner */}
      <section className="py-14 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#073B70] via-[#0B5394] to-[#087FC1] text-white p-8 sm:p-10 lg:p-12 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                {distributorCta.badge && (
                  <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-[#BAE6FD] text-[11px] font-bold uppercase tracking-wider mb-4">
                    {distributorCta.badge}
                  </span>
                )}
                <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight mb-4">
                  {distributorCta.heading}
                </h2>
                <p className="text-[#DBEAFE] text-sm sm:text-base leading-relaxed max-w-xl">
                  {distributorCta.description}
                </p>
              </div>

              <div className="lg:col-span-4 flex justify-center">
                {distributorCta.imageUrl && (
                  <div className="w-full max-w-md aspect-[16/9] rounded-2xl overflow-hidden shadow-2xl ring-2 ring-white/25 bg-[#073B70]/40">
                    <img
                      src={distributorCta.imageUrl}
                      alt={distributorCta.heading || 'Clean folded towels and detergent laundry still-life'}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/images/fresh-towels.jpg';
                      }}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                )}
              </div>

              <div className="lg:col-span-3 flex flex-col gap-3">
                <SmartActionLink
                  to={distributorCta.primaryUrl}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-[#F0F9FF] text-[#103765] text-sm font-bold shadow-md transition-all"
                >
                  <span>{distributorCta.primaryText}</span>
                  <ArrowRight className="w-4 h-4" />
                </SmartActionLink>
                {distributorCta.secondaryText && (
                  <SmartActionLink
                    to={distributorCta.secondaryUrl}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/30 text-sm font-semibold transition-all"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{distributorCta.secondaryText}</span>
                  </SmartActionLink>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Video Modal */}
      {videoModalOpen && story.videoUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Company Story Video"
        >
          <div className="relative w-full max-w-3xl bg-[#0B1726] rounded-2xl overflow-hidden shadow-2xl border border-white/10">
            <button
              type="button"
              onClick={() => setVideoModalOpen(false)}
              aria-label="Close video"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-video w-full">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={story.heading}
                  className="w-full h-full"
                  allow="autoplay; fullscreen"
                  allowFullScreen
                />
              ) : (
                <video src={story.videoUrl} controls autoPlay className="w-full h-full" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
