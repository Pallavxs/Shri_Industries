import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getAssetUrl } from '../../services/api';

const getCategoryTint = (name = '', index = 0) => {
  const lower = name.toLowerCase();
  if (lower.includes('powder')) return 'bg-[#FFF5EC] border-[#FF7900]/25';
  if (lower.includes('liquid')) return 'bg-[#EFF6FF] border-[#0755A0]/20';
  if (lower.includes('dishwash') || lower.includes('kitchen')) return 'bg-[#FFFBEB] border-[#FFCC00]/35';
  if (lower.includes('fabric')) return 'bg-[#F2FCEB] border-[#72C832]/30';
  if (lower.includes('surface') || lower.includes('floor')) return 'bg-[#ECFEFF] border-[#0755A0]/20';
  if (lower.includes('home')) return 'bg-[#F5F3FF] border-indigo-200';
  const fallback = [
    'bg-[#FFF5EC] border-[#FF7900]/25',
    'bg-[#EFF6FF] border-[#0755A0]/20',
    'bg-[#FFFBEB] border-[#FFCC00]/35',
    'bg-[#F2FCEB] border-[#72C832]/30',
  ];
  return fallback[index % fallback.length];
};

export default function CategoryCard({
  category,
  index = 0,
  productCount,
  onSelect,
  active = false,
  compact = false,
}) {
  const cardTint = getCategoryTint(category.name, index);
  const isDetergentPowder =
    category.slug?.includes('powder') || category.name?.toLowerCase().includes('powder');
  const imgUrl = category.image?.url
    ? getAssetUrl(category.image.url)
    : isDetergentPowder
    ? '/images/limelight-pouch.jpg'
    : '/images/fresh-towels.jpg';

  const content = (
    <div
      className={`group flex h-full flex-col justify-between rounded-2xl border p-4 sm:p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated ${cardTint} ${
        active ? 'ring-2 ring-[#D71920]' : ''
      }`}
    >
      <div className={compact ? 'flex items-center gap-3.5' : 'space-y-4'}>
        <div
          className={`overflow-hidden rounded-xl bg-white p-2 shadow-sm ${
            compact ? 'h-16 w-16 shrink-0' : 'h-40 w-full'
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
            <h3 className="font-heading text-base font-extrabold text-[#082C59] line-clamp-1">
              {category.name}
            </h3>
            {typeof productCount === 'number' && (
              <span className="shrink-0 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#0755A0]">
                {productCount}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#64748B] line-clamp-2">
            {category.description || 'Quality cleaning formulations for everyday needs.'}
          </p>
        </div>
      </div>

      {!compact && (
        <div className="mt-5">
          <Link
            to={`/products?category=${encodeURIComponent(category.slug)}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#D71920] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#F04416]"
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
      <button type="button" onClick={() => onSelect(category.slug)} className="text-left w-full">
        {content}
      </button>
    );
  }

  return content;
}
