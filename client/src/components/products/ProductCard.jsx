import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package, MessageSquare, Sparkles } from 'lucide-react';
import { getAssetUrl } from '../../services/api';
import ProductMockup from '../common/ProductMockup';

export default function ProductCard({ product, view = 'grid' }) {
  const [imgError, setImgError] = useState(false);
  const isLimeLight = product.name?.toLowerCase().includes('limelight');
  const uploadedUrl = product.images?.[0]?.url ? getAssetUrl(product.images[0].url) : '';
  const displayImg = !imgError ? uploadedUrl || (isLimeLight ? '/images/limelight-pouch.jpg' : '') : '';

  if (view === 'list') {
    return (
      <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:border-[#087FC1]/40 hover:shadow-lg sm:flex-row">
        <Link
          to={`/products/${product.slug}`}
          className="relative flex h-52 w-full shrink-0 items-center justify-center bg-[#F5F8FC] p-5 sm:h-auto sm:w-60"
        >
          {displayImg ? (
            <img
              src={displayImg}
              alt={product.name}
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
              className="h-full max-h-44 w-full object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <ProductMockup
              name={product.name}
              category={product.category?.name}
              className="h-full w-full"
            />
          )}
          {product.isFeatured && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-lg bg-[#43B76A] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              <Sparkles className="h-3 w-3" />
              Featured
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between border-t border-slate-100 p-5 sm:border-l sm:border-t-0">
          <div>
            {product.category?.name && (
              <span className="inline-block rounded-lg bg-[#E6F4FC] px-3 py-0.5 text-[11px] font-bold text-[#087FC1]">
                {product.category.name}
              </span>
            )}
            <Link
              to={`/products/${product.slug}`}
              className="mt-2 block font-heading text-xl font-extrabold text-[#103765] transition-colors hover:text-[#087FC1]"
            >
              {product.name}
            </Link>
            <p className="mt-1.5 line-clamp-2 text-sm text-[#64748B]">{product.shortDescription}</p>
            {product.sizes?.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-[#087FC1]" />
                {product.sizes.map((size) => (
                  <span
                    key={size}
                    className="rounded-lg border border-slate-200 bg-[#F5F8FC] px-2.5 py-0.5 text-xs font-semibold text-[#103765]"
                  >
                    {size}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#103765] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#087FC1]"
            >
              View Details
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to={`/contact?product=${product._id}&subject=${encodeURIComponent(
                `Product Enquiry: ${product.name}`
              )}`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#103765] transition-colors hover:border-[#087FC1] hover:text-[#087FC1]"
            >
              <MessageSquare className="h-4 w-4" />
              Enquire
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#087FC1]/40 hover:shadow-lg">
      {/* Studio Image Area */}
      <Link
        to={`/products/${product.slug}`}
        className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-gradient-to-b from-[#F5F8FC] to-[#EDF4FB] p-5"
      >
        {displayImg ? (
          <img
            src={displayImg}
            alt={product.name}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(16,55,101,0.14)] transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <ProductMockup
            name={product.name}
            category={product.category?.name}
            className="h-full w-full"
          />
        )}
        {product.isFeatured && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-lg bg-[#43B76A] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
            <Sparkles className="h-3 w-3" />
            Bestseller
          </span>
        )}
        {product.category?.name && (
          <span className="absolute right-3 top-3 rounded-lg border border-slate-200 bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#087FC1] shadow-sm">
            {product.category.name}
          </span>
        )}
      </Link>

      {/* Content Area */}
      <div className="flex flex-1 flex-col justify-between border-t border-slate-100 p-5">
        <div>
          <Link
            to={`/products/${product.slug}`}
            className="line-clamp-1 font-heading text-lg font-extrabold text-[#103765] transition-colors group-hover:text-[#087FC1]"
          >
            {product.name}
          </Link>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
            {product.shortDescription}
          </p>

          {product.sizes?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {product.sizes.slice(0, 4).map((size) => (
                <span
                  key={size}
                  className="rounded-md border border-slate-200 bg-[#F5F8FC] px-2 py-0.5 text-[11px] font-bold text-[#103765]"
                >
                  {size}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Dual CTA */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <Link
            to={`/products/${product.slug}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#103765] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#087FC1]"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to={`/contact?product=${product._id}&subject=${encodeURIComponent(
              `Product Enquiry: ${product.name}`
            )}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-[#103765] transition-colors hover:border-[#087FC1] hover:text-[#087FC1]"
          >
            Enquire
          </Link>
        </div>
      </div>
    </div>
  );
}
