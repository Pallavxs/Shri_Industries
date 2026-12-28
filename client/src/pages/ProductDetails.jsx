import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  CheckCircle2,
  Package,
  MessageSquare,
  ZoomIn,
  X,
  ChevronRight,
  Sparkles,
  Shirt,
  Leaf,
  ShieldCheck,
  Phone,
  Mail,
} from 'lucide-react';
import { productService } from '../services/productService';
import { getAssetUrl } from '../services/api';
import ProductGrid from '../components/products/ProductGrid';
import ProductMockup from '../components/common/ProductMockup';
import CTASection from '../components/common/CTASection';
import LoadingSpinner from '../components/common/LoadingSpinner';
import usePageTitle from '../hooks/usePageTitle';

const benefitHighlights = [
  { icon: Leaf, label: 'Powerful Stain Removal' },
  { icon: Shirt, label: 'Brighter & Whiter Clothes' },
  { icon: Sparkles, label: 'Long Lasting Freshness' },
  { icon: ShieldCheck, label: 'Safe for Daily Use' },
];

export default function ProductDetails() {
  const { slug } = useParams();
  const contactInfo = useSelector((state) => state.content.data?.contact) || {};
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'specs' | 'usage'
  const [zoomOpen, setZoomOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageTitle(
    product?.name || 'Product Details',
    product?.shortDescription || 'Shri Industries cleaning product specifications and details.'
  );

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await productService.getProductBySlug(slug);
        const loaded = data.product;
        setProduct(loaded);
        setActiveImageIdx(0);
        setSelectedSize(loaded?.sizes?.[0] || '');

        if (loaded?.category?.slug) {
          const relRes = await productService.getProducts({
            category: loaded.category.slug,
            limit: 5,
          });
          setRelatedProducts(
            (relRes.data.products || []).filter((p) => p._id !== loaded._id).slice(0, 4)
          );
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Product not found.');
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [slug]);

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading product details..." />;
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="card-surface p-10">
          <h1 className="text-2xl font-extrabold text-[#082C59]">Product Not Found</h1>
          <p className="mt-2 text-[#64748B]">
            {error || 'This product may no longer be available.'}
          </p>
          <Link to="/products" className="btn-primary mt-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const isLimeLight = product.name?.toLowerCase().includes('limelight');
  const uploadedImages =
    product.images?.length > 0 ? product.images.map((img) => getAssetUrl(img.url)) : [];
  const images =
    uploadedImages.length > 0
      ? uploadedImages
      : isLimeLight
      ? ['/images/limelight-pouch.jpg']
      : [];
  const activeImage = images[activeImageIdx] || '';

  return (
    <div className="pb-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#64748B]">
          <Link to="/" className="hover:text-[#087FC1]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/products" className="hover:text-[#087FC1]">
            Products
          </Link>
          {product.category?.name && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                to={`/products?category=${product.category.slug}`}
                className="hover:text-[#087FC1]"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate font-bold text-[#103765]">{product.name}</span>
        </nav>

        {/* Top 2-Column Gallery & Product Info */}
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          {/* Left: Thumbnail Strip + Main Image */}
          <div className="flex flex-col-reverse gap-4 sm:flex-row">
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto sm:flex-col">
                {images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white p-1.5 transition-colors ${
                      idx === activeImageIdx ? 'border-[#087FC1]' : 'border-slate-200 hover:border-[#087FC1]/40'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} ${idx + 1}`}
                      className="h-full w-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="card-surface relative flex-1 overflow-hidden bg-[#F4F8FC] p-6">
              {activeImage ? (
                <>
                  <img
                    src={activeImage}
                    alt={product.name}
                    onClick={() => setZoomOpen(true)}
                    className="mx-auto h-[360px] w-full cursor-zoom-in object-contain sm:h-[420px]"
                  />
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    aria-label="Zoom product image"
                    className="absolute right-4 top-4 rounded-full border border-slate-200 bg-white/95 p-2 text-[#103765] shadow-sm hover:border-[#087FC1]"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <ProductMockup
                  name={product.name}
                  category={product.category?.name}
                  className="h-[360px] w-full sm:h-[420px]"
                />
              )}
            </div>
          </div>

          {/* Right: Info & Pack Sizes */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.category?.name && (
                <span className="rounded-full bg-[#E6F4FC] px-3.5 py-1 text-xs font-bold text-[#087FC1]">
                  {product.category.name}
                </span>
              )}
              {product.isFeatured && (
                <span className="rounded-full bg-[#43B76A] px-3 py-1 text-xs font-bold text-white">
                  Featured
                </span>
              )}
            </div>

            <h1 className="mt-3 font-heading text-3xl font-extrabold text-[#103765] sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#64748B]">
              {product.shortDescription}
            </p>

            {/* Pack Sizes */}
            {product.sizes?.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center gap-2 text-sm font-bold text-[#103765]">
                  <Package className="h-4 w-4 text-[#087FC1]" />
                  Pack Size
                </div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${
                        selectedSize === size
                          ? 'border-[#087FC1] bg-[#087FC1] text-white shadow-sm'
                          : 'border-slate-200 bg-white text-[#172B3A] hover:border-[#087FC1]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Benefit Highlights Row */}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {benefitHighlights.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-3 text-center shadow-sm"
                >
                  <Icon className="h-5 w-5 text-[#43B76A]" />
                  <span className="mt-1.5 text-[11px] font-bold text-[#172B3A]">{label}</span>
                </div>
              ))}
            </div>

            {/* Enquiry CTAs */}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={`/contact?product=${product._id}&subject=${encodeURIComponent(
                  `Product Enquiry: ${product.name}${selectedSize ? ` (${selectedSize})` : ''}`
                )}`}
                className="btn-primary px-6 py-3.5"
              >
                <MessageSquare className="h-4 w-4" />
                Enquire About This Product
              </Link>
              <Link to="/distributor" className="btn-outline px-6 py-3.5">
                Become a Distributor
              </Link>
            </div>

            {/* Direct Trade Contact Info */}
            <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#103765]">
                <Phone className="h-3.5 w-3.5 text-[#087FC1]" />
                {contactInfo.phone || '+91 98765 43210'}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#103765]">
                <Mail className="h-3.5 w-3.5 text-[#087FC1]" />
                {contactInfo.email || 'info@shriindustries.com'}
              </span>
            </div>
          </div>
        </div>

        {/* Tabbed Details / Specifications / How to Use */}
        <div className="card-surface mt-12 overflow-hidden">
          <div className="flex overflow-x-auto border-b border-slate-200 bg-[#F5F8FC] px-4 pt-3">
            {[
              { id: 'details', label: 'Product Details' },
              { id: 'specs', label: 'Specifications' },
              { id: 'usage', label: 'How to Use' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-t-xl px-5 py-3 text-sm font-bold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#103765] text-white'
                    : 'text-[#172B3A] hover:text-[#087FC1]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-8">
            {activeTab === 'details' && (
              <div className="grid items-center gap-8 lg:grid-cols-3">
                <div className="space-y-4 lg:col-span-2">
                  <h2 className="font-heading text-xl font-extrabold text-[#103765]">
                    About This Product
                  </h2>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-[#64748B] sm:text-base">
                    {product.description}
                  </p>
                  {product.features?.length > 0 && (
                    <ul className="space-y-2.5 pt-2">
                      {product.features.map((feature, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm font-medium text-[#172B3A]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#43B76A]" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F5F8FC] p-3">
                  <img
                    src="/images/fresh-towels.jpg"
                    alt="Freshly laundered towels"
                    loading="lazy"
                    className="h-48 w-full rounded-xl object-cover"
                  />
                </div>
              </div>
            )}

            {activeTab === 'specs' && (
              <div>
                <h2 className="font-heading text-xl font-extrabold text-[#103765]">
                  Product Specifications
                </h2>
                {product.specifications?.length > 0 ? (
                  <div className="mt-4 divide-y divide-slate-100">
                    {product.specifications.map((spec, idx) => (
                      <div
                        key={`${spec.label}-${idx}`}
                        className="flex justify-between gap-4 py-3 text-sm"
                      >
                        <span className="font-bold text-[#17243A]">{spec.label}</span>
                        <span className="text-right text-[#64748B]">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-[#64748B]">
                    Contact our team for detailed formulation specifications.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'usage' && (
              <div>
                <h2 className="font-heading text-xl font-extrabold text-[#103765]">
                  Usage Instructions
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#64748B] sm:text-base">
                  {product.usageInstructions ||
                    'Follow standard dosing instructions printed on the product packaging.'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-6 font-heading text-2xl font-extrabold text-[#103765]">
              Related Products
            </h2>
            <ProductGrid products={relatedProducts} columns={4} />
          </section>
        )}
      </div>

      <CTASection />

      {/* Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={activeImage}
            alt={product.name}
            className="max-h-[85vh] max-w-[90vw] rounded-2xl bg-white object-contain p-4"
          />
        </div>
      )}
    </div>
  );
}
