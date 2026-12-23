import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Factory,
  ShieldCheck,
  Truck,
  FlaskConical,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { productService } from '../services/productService';
import { testimonialService } from '../services/testimonialService';
import { faqService } from '../services/faqService';
import HeroSection from '../components/common/HeroSection';
import SectionHeading from '../components/common/SectionHeading';
import CategoryCard from '../components/common/CategoryCard';
import ProductCard from '../components/products/ProductCard';
import { ProductCardSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import CTASection from '../components/common/CTASection';
import NewsletterSection from '../components/common/NewsletterSection';
import TestimonialsSection from '../components/home/TestimonialsSection';
import StatsSection from '../components/home/StatsSection';
import FaqSection from '../components/home/FaqSection';
import usePageTitle from '../hooks/usePageTitle';

const whyChooseItems = [
  {
    icon: FlaskConical,
    title: 'Quality-Focused Formulations',
    description:
      'Balanced surfactants engineered to lift tough grease, mud, and everyday stains.',
  },
  {
    icon: ShieldCheck,
    title: 'Consistent Batch Quality',
    description:
      'Standardized blending and quality checks ensure dependable wash performance in every pack.',
  },
  {
    icon: Truck,
    title: 'Reliable Distribution Support',
    description:
      'Structured packaging across retail and bulk SKUs for wholesalers and retailers.',
  },
  {
    icon: Building2,
    title: 'Household and Commercial Solutions',
    description:
      'Effective cleaning products tailored for both everyday homes and institutional buyers.',
  },
];

export default function Home() {
  usePageTitle(
    'Powering Cleaner Homes With Trusted Quality',
    'Shri Industries is a detergent and cleaning products manufacturing company focused on consistent formulation quality, dependable supply, and everyday household and commercial hygiene.'
  );

  const content = useSelector((state) => state.content.data);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState('');
  const [loadingTestimonials, setLoadingTestimonials] = useState(true);
  const [testimonialsError, setTestimonialsError] = useState('');
  const [loadingFaqs, setLoadingFaqs] = useState(true);
  const [faqsError, setFaqsError] = useState('');
  const [carouselIdx, setCarouselIdx] = useState(0);

  const hero = content?.hero || {};
  const company = content?.company || {};
  const statistics = (content?.statistics || []).filter((s) => s.isEnabled !== false);
  const whyChooseCards =
    Array.isArray(content?.whyChoose) && content.whyChoose.length > 0 ? content.whyChoose : null;
  const visibility = content?.homepageConfig?.sectionVisibility || {};
  const isVisible = (key) => visibility[key] !== false;
  const featuredLimit = Math.min(12, Math.max(4, content?.homepageConfig?.featuredProductLimit || 4));

  const showcaseProduct =
    products.find((p) => p.name?.toLowerCase().includes('limelight')) || products[0] || null;
  const showcaseImage = showcaseProduct?.images?.[0]?.url || '/images/limelight-pouch.jpg';

  const loadHomeData = useCallback(async () => {
    setLoadingProducts(true);
    setLoadingTestimonials(true);
    setLoadingFaqs(true);
    setProductError('');
    setTestimonialsError('');
    setFaqsError('');
    try {
      const [prodRes, catRes, testRes, faqRes] = await Promise.allSettled([
        productService.getProducts({ limit: Math.max(8, featuredLimit), sort: 'featured' }),
        productService.getCategories({ onlyActive: 'true' }),
        testimonialService.getPublicTestimonials(),
        faqService.getPublicFaqs(),
      ]);

      if (prodRes.status === 'fulfilled') {
        const allProducts = prodRes.value.data.products || [];
        const sorted = [...allProducts].sort(
          (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured))
        );
        setProducts(sorted);
      } else {
        setProductError(
          prodRes.reason?.response?.data?.message || 'Unable to load products right now.'
        );
      }

      if (catRes.status === 'fulfilled') {
        setCategories((catRes.value.data.categories || []).slice(0, 4));
      }

      if (testRes.status === 'fulfilled') {
        setTestimonials(testRes.value.data.testimonials || []);
      } else {
        setTestimonialsError(
          testRes.reason?.response?.data?.message || 'Unable to load testimonials right now.'
        );
      }

      if (faqRes.status === 'fulfilled') {
        setFaqs(faqRes.value.data.faqs || []);
      } else {
        setFaqsError(faqRes.reason?.response?.data?.message || 'Unable to load FAQs right now.');
      }
    } finally {
      setLoadingProducts(false);
      setLoadingTestimonials(false);
      setLoadingFaqs(false);
    }
  }, [featuredLimit]);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  const visibleCount = Math.min(featuredLimit, products.length);
  const visibleProducts = Array.from({ length: visibleCount }, (_, offset) => {
    return products[(carouselIdx + offset) % products.length];
  });

  const handlePrevProducts = () => {
    if (products.length <= 1) return;
    setCarouselIdx((prev) => (prev - 1 + products.length) % products.length);
  };

  const handleNextProducts = () => {
    if (products.length <= 1) return;
    setCarouselIdx((prev) => (prev + 1) % products.length);
  };

  return (
    <div>
      {/* 1. Hero Section */}
      <HeroSection
        badge={hero.badgeText || 'Trusted Cleaning Solutions'}
        headlinePrefix={hero.headline ? hero.headline : 'Powering Cleaner Homes'}
        headlineAccent={hero.headline ? '' : 'With Trusted Quality'}
        subtext={
          hero.subtext ||
          'Shri Industries is a detergent and cleaning products manufacturing company focused on consistent formulation quality, dependable supply, and everyday household and commercial hygiene.'
        }
        imageUrl={hero.imageUrl || '/images/limelight-pouch.jpg'}
        primaryLabel="Explore Products"
        primaryTo="/products"
        secondaryLabel="Become a Distributor"
        secondaryTo="/become-a-distributor"
      />

      {/* 2. Trust Statistics */}
      {isVisible('trustStats') && <StatsSection statistics={statistics} />}

      {/* 3. Product Categories Showcase */}
      {isVisible('categories') && categories.length > 0 && (
        <section id="categories" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Product Categories"
            title="Explore Our Cleaning Solutions"
            subtitle="Select a category to browse formulations tailored to household and commercial needs."
            centered
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat, idx) => (
              <CategoryCard key={cat._id} category={cat} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Featured Products ("Our Best-Selling Products") */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Featured Products"
            title="Our Best-Selling Products"
            subtitle="Browse our detergent powders, liquid detergents, dishwash gels, and surface cleaners."
          />

          <div className="flex shrink-0 items-center gap-2.5">
            {products.length > 4 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevProducts}
                  aria-label="Previous products"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#082C59] transition-colors hover:border-[#D71920] hover:text-[#D71920]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextProducts}
                  aria-label="Next products"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#082C59] transition-colors hover:border-[#D71920] hover:text-[#D71920]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            <Link to="/products" className="btn-outline py-2.5">
              View All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-8">
          {loadingProducts ? (
            <ProductCardSkeleton count={4} />
          ) : productError ? (
            <ErrorState message={productError} onRetry={loadHomeData} />
          ) : products.length === 0 ? (
            <EmptyState
              title="No products published yet"
              description="Products published in the Admin Dashboard will appear here automatically."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {visibleProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Featured Product Showcase */}
      {showcaseProduct && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="card-surface grid items-center gap-8 overflow-hidden p-6 sm:p-10 lg:grid-cols-2">
            <div className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFF9F2] to-orange-50/70 p-6 sm:p-8">
              <img
                src={showcaseImage}
                alt={showcaseProduct.name}
                loading="lazy"
                className="max-h-80 w-full object-contain drop-shadow-lg"
              />
            </div>

            <div className="space-y-4">
              <span className="inline-block rounded-full bg-orange-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F04416]">
                Featured Product Showcase
              </span>
              <h2 className="font-heading text-3xl font-extrabold text-[#082C59]">
                {showcaseProduct.name}
              </h2>
              <p className="text-sm leading-relaxed text-[#64748B] sm:text-base">
                {showcaseProduct.shortDescription || showcaseProduct.description}
              </p>

              {showcaseProduct.features?.length > 0 && (
                <ul className="space-y-2 pt-1">
                  {showcaseProduct.features.slice(0, 4).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#17243A]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#72C832]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              )}

              {showcaseProduct.sizes?.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    Available Sizes:
                  </span>
                  {showcaseProduct.sizes.map((size) => (
                    <span
                      key={size}
                      className="rounded-lg border border-slate-200 bg-[#FFF9F2] px-2.5 py-1 text-xs font-bold text-[#082C59]"
                    >
                      {size}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                <Link to={`/products/${showcaseProduct.slug}`} className="btn-primary">
                  Explore Product
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to={`/contact?product=${showcaseProduct._id}`} className="btn-outline">
                  Send an Enquiry
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Why Choose Shri Industries? */}
      {isVisible('whyChoose') && (
        <section className="border-y border-orange-200/60 bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Our Commitment"
              title="Why Choose Shri Industries?"
              subtitle="Consistent formulation quality, dependable supply, and everyday cleaning value."
              centered
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(whyChooseCards || whyChooseItems).map((item, idx) => {
                const Icon = whyChooseItems[idx % whyChooseItems.length].icon;
                return (
                  <div
                    key={item._id || item.title}
                    className="group rounded-2xl border border-slate-200/80 bg-[#FFF9F2] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF7900]/50 hover:shadow-card"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D71920] text-white transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 font-heading text-lg font-extrabold text-[#082C59]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 7. Manufacturing Excellence */}
      {isVisible('manufacturing') && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0755A0] to-[#082C59] text-white shadow-elevated">
            <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-2">
              <div className="space-y-5">
                <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FFCC00]">
                  Manufacturing &amp; Quality
                </span>
                <h2 className="font-heading text-3xl font-extrabold sm:text-4xl">
                  Manufacturing Excellence
                </h2>
                <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
                  {company.manufacturingCapabilities ||
                    'Our manufacturing facility follows structured blending, quality control, product development, and dispatch processes.'}
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { icon: Factory, label: 'Manufacturing Process' },
                    { icon: ShieldCheck, label: 'Quality Control' },
                    { icon: FlaskConical, label: 'Product Development' },
                    { icon: Truck, label: 'Supply & Distribution' },
                  ].map(({ icon: Icon, label }) => (
                    <div
                      key={label}
                      className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-xs font-bold"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[#72C832]" />
                      <span>{label}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link to="/about" className="btn-gradient">
                    Learn More
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-2">
                <img
                  src="/images/manufacturing-facility.jpg"
                  alt="Shri Industries Manufacturing Facility"
                  loading="lazy"
                  className="h-72 w-full rounded-xl object-cover sm:h-80"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. Customer Testimonials (Published only) */}
      {isVisible('testimonials') && (
        <TestimonialsSection
          testimonials={testimonials}
          loading={loadingTestimonials}
          error={testimonialsError}
          onRetry={loadHomeData}
        />
      )}

      {/* 9. Distributor CTA */}
      {isVisible('distributorCta') && (
        <CTASection
          badge="B2B Partnership"
          title="Grow Your Business With Shri Industries"
          description="Partner with a dependable detergent and cleaning products manufacturer for retail, wholesale, and institutional supply."
          primaryLabel="Become a Distributor"
          primaryTo="/become-a-distributor"
          secondaryLabel="Contact Our Team"
          secondaryTo="/contact"
        />
      )}

      {/* 10. FAQ (Published only) */}
      {isVisible('faq') && (
        <FaqSection
          faqs={faqs}
          loading={loadingFaqs}
          error={faqsError}
          onRetry={loadHomeData}
        />
      )}

      {/* 11. Newsletter Subscription */}
      {isVisible('newsletter') && <NewsletterSection />}
    </div>
  );
}
