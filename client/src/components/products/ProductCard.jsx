import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package, MessageSquare } from 'lucide-react';
import { getAssetUrl } from '../../services/api';
import ProductMockup from '../common/ProductMockup';

export default function ProductCard({ product, view = 'grid' }) {
  const isLimeLight =
    product.name?.toLowerCase().includes('limelight') ||
    product.category?.slug?.includes('powder');
  const uploadedUrl = product.images?.[0]?.url ? getAssetUrl(product.images[0].url) : '';
  const displayImg = uploadedUrl || (isLimeLight ? '/images/limelight-pouch.jpg' : '');

  if (view === 'list') {
    return (
      <div className="card-surface group flex flex-col overflow-hidden transition-all duration-300 hover:shadow-elevated sm:flex-row">
        <Link
          to={`/products/${product.slug}`}
          className="relative flex h-48 w-full shrink-0 items-center justify-center bg-white p-4 sm:h-auto sm:w-56"
        >
          {displayImg ? (
            <img
              src={displayImg}
              alt={product.name}
              loading="lazy"
              className="h-full max-h-44 w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <ProductMockup name={product.name} category={product.category?.name} className="h-full w-full" />
          )}
          {product.isFeatured && (
            <span className="absolute left-3 top-3 rounded-full bg-[#72C832] px-2.5 py-0.5 text-[11px] font-bold text-white">
              Featured
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between border-t border-slate-100 p-5 sm:border-l sm:border-t-0">
          <div>
            {product.category?.name && (
              <span className="inline-block rounded-full bg-[#EFF6FF] px-3 py-0.5 text-[11px] font-bold text-[#0755A0]">
                {product.category.name}
              </span>
            )}
            <Link
              to={`/products/${product.slug}`}
              className="mt-2 block font-heading text-xl font-extrabold text-[#082C59] hover:text-[#D71920]"
            >
              {product.name}
            </Link>
            <p className="mt-1.5 text-sm text-[#64748B] line-clamp-2">{product.shortDescription}</p>
            {product.sizes?.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-[#F04416]" />
                {product.sizes.map((size) => (
                  <span
                    key={size}
                    className="rounded-lg border border-orange-200/70 bg-[#FFF9F2] px-2 py-0.5 text-xs font-semibold text-[#17243A]"
                  >
                    {size}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link to={`/products/${product.slug}`} className="btn-primary py-2.5">
              View Details
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to={`/contact?subject=${encodeURIComponent(`Product Enquiry: ${product.name}`)}`}
              className="btn-outline py-2.5"
            >
              <MessageSquare className="h-4 w-4" />
              Enquire Now
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card-surface group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated">
      {/* ~60% Visual Image Area */}
      <Link
        to={`/products/${product.slug}`}
        className="relative flex h-60 items-center justify-center overflow-hidden bg-white p-4"
      >
        {displayImg ? (
          <img
            src={displayImg}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <ProductMockup
            name={product.name}
            category={product.category?.name}
            className="h-full w-full transition-transform duration-300 group-hover:scale-105"
          />
        )}

        {product.category?.name && (
          <span className="absolute left-3 top-3 rounded-full border border-slate-200 bg-white/95 px-3 py-1 text-[11px] font-bold text-[#0755A0] shadow-sm">
            {product.category.name}
          </span>
        )}
        {product.isFeatured && (
          <span className="absolute right-3 top-3 rounded-full bg-[#72C832] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
            Featured
          </span>
        )}
      </Link>

      {/* Content & Bottom Actions */}
      <div className="flex flex-1 flex-col border-t border-slate-100 p-5">
        <Link
          to={`/products/${product.slug}`}
          className="font-heading text-lg font-extrabold text-[#082C59] transition-colors group-hover:text-[#D71920] line-clamp-1"
        >
          {product.name}
        </Link>
        <p className="mt-1.5 text-sm text-[#64748B] line-clamp-2">{product.shortDescription}</p>

        {product.sizes?.length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            <Package className="h-3.5 w-3.5 text-[#F04416]" />
            {product.sizes.slice(0, 4).map((size) => (
              <span
                key={size}
                className="rounded-lg border border-orange-200/70 bg-[#FFF9F2] px-2 py-0.5 text-xs font-semibold text-[#17243A]"
              >
                {size}
              </span>
            ))}
            {product.sizes.length > 4 && (
              <span className="text-xs font-medium text-[#64748B]">
                +{product.sizes.length - 4} more
              </span>
            )}
          </div>
        )}

        <div className="mt-auto space-y-2 pt-5">
          <Link
            to={`/products/${product.slug}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D71920] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#F04416]"
          >
            View Details
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to={`/contact?subject=${encodeURIComponent(`Product Enquiry: ${product.name}`)}`}
            className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-bold text-[#0755A0] hover:underline"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Enquire Now
          </Link>
        </div>
      </div>
    </div>
  );
}
