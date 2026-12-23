import React from 'react';
import { Filter, RotateCcw, X } from 'lucide-react';

const commonSizes = ['250ml', '500g', '500ml', '1kg', '1L', '2kg', '3kg', '5kg', '5L', '25kg Bulk'];

export default function ProductFilters({
  categories = [],
  selectedCategory = '',
  onSelectCategory,
  selectedSize = '',
  onSelectSize,
  featuredOnly = false,
  onToggleFeatured,
  onReset,
  mobileOpen = false,
  onCloseMobile,
}) {
  const filterContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 font-heading text-base font-extrabold text-[#082C59]">
          <Filter className="h-4 w-4 text-[#F04416]" />
          <span>Filters</span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#D71920] hover:underline"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Filters
        </button>
      </div>

      {/* Product Categories */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
          Product Categories
        </h3>
        <div className="mt-3 space-y-1.5">
          <button
            type="button"
            onClick={() => onSelectCategory('')}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors ${
              selectedCategory === ''
                ? 'bg-[#D71920] text-white'
                : 'text-[#17243A] hover:bg-[#FFF9F2]'
            }`}
          >
            <span>All Products</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-[#D71920] text-white'
                  : 'text-[#17243A] hover:bg-[#FFF9F2]'
              }`}
            >
              <span className="truncate">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Package Size */}
      <div className="border-t border-slate-100 pt-5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
          Package Size
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {commonSizes.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => onSelectSize(selectedSize === sz ? '' : sz)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                selectedSize === sz
                  ? 'border-[#FF7900] bg-[#FF7900] text-white'
                  : 'border-slate-200 bg-white text-[#17243A] hover:border-[#FF7900]'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Products Toggle */}
      <div className="border-t border-slate-100 pt-5">
        <label className="flex cursor-pointer items-center justify-between gap-2 text-sm font-semibold text-[#17243A]">
          <span>Featured Products Only</span>
          <input
            type="checkbox"
            checked={featuredOnly}
            onChange={(e) => onToggleFeatured(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-[#D71920]"
          />
        </label>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block">
        <div className="card-surface sticky top-24 p-5">{filterContent}</div>
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={onCloseMobile} />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-white p-5 shadow-elevated overflow-y-auto">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-heading text-lg font-extrabold text-[#082C59]">
                Filter Catalogue
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterContent}
            <button
              type="button"
              onClick={onCloseMobile}
              className="btn-primary mt-6 w-full"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </>
  );
}
