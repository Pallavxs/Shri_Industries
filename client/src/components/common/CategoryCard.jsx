import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getAssetUrl } from '../../services/api';

export default function CategoryCard({
  category,
  productCount,
  onSelect,
  active = false,
  compact = false,
}) {
  const isDetergentPowder =
    category.slug?.includes('powder') || category.name?.toLowerCase().includes('powder');
  const imgUrl = category.image?.url
    ? getAssetUrl(category.image.url)
    : isDetergentPowder
    ? '/images/limelight-pouch.jpg'
    : '/images/fresh-towels.jpg';

  const countToShow =
    typeof productCount === 'number'
      ? productCount
      : typeof category.productCount === 'number'
      ? category.productCount
      : null;

  const content = (
    <div
      className={`group flex h-full flex-col justify-between rounded-2xl border bg-white p-4 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-[#087FC1]/40 hover:shadow-elevated sm:p-5 ${
        active ? 'border-[#087FC1] ring-2 ring-[#087FC1]/30' : 'border-slate-200/80'
      }`}
    >
      <div className={compact ? 'flex items-center gap-3.5' : 'space-y-4'}>
        <div
          className={`overflow-hidden rounded-xl bg-[#F4F8FC] p-3 ${
            compact ? 'h-16 w-16 shrink-0' : 'h-36 w-full'
          }`}
        >
          <img
            src={imgUrl}
            alt={category.name}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="line-clamp-1 font-heading text-base font-extrabold text-[#103765]">
              {category.name}
            </h3>
            {countToShow !== null && (
              <span className="shrink-0 rounded-full bg-[#E6F4FC] px-2.5 py-0.5 text-[11px] font-bold text-[#087FC1]">
                {countToShow}
              </span>
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-[#64748B]">
            {category.description || 'Quality cleaning formulations for everyday needs.'}
          </p>
        </div>
      </div>

      {!compact && (
        <div className="mt-5">
          <Link
            to={`/products?category=${encodeURIComponent(category.slug)}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#087FC1]/25 bg-[#F4F8FC] px-4 py-2 text-xs font-bold text-[#103765] transition-colors group-hover:bg-[#087FC1] group-hover:text-white"
          >
            View Products
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );

  if (onSelect) {
    return (
      <button type="button" onClick={() => onSelect(category.slug)} className="w-full text-left">
        {content}
      </button>
    );
  }

  return content;
}
