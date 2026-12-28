import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
} from 'lucide-react';
import { productService } from '../services/productService';
import ProductGrid from '../components/products/ProductGrid';
import ProductFilters from '../components/products/ProductFilters';
import usePageTitle from '../hooks/usePageTitle';

export default function Products() {
  const { slug: routeCategorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(
    routeCategorySlug || searchParams.get('category') || ''
  );
  const [selectedSize, setSelectedSize] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sort, setSort] = useState('featured');
  const [view, setView] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });

  useEffect(() => {
    const nextCat = routeCategorySlug || searchParams.get('category') || '';
    setCategory(nextCat);
    setPage(1);
  }, [routeCategorySlug, searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    productService
      .getCategories()
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === category || c._id === category) || null,
    [categories, category]
  );

  usePageTitle(
    activeCategoryObj ? activeCategoryObj.name : 'Explore Our Cleaning Solutions',
    activeCategoryObj?.description ||
      'Explore high-quality detergent powders, washing cakes, liquid detergents, and home cleaning solutions manufactured by Shri Industries.'
  );

  const selectCategory = (slug) => {
    setCategory(slug);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (slug) {
      next.set('category', slug);
    } else {
      next.delete('category');
    }
    setSearchParams(next, { replace: true });
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await productService.getProducts({
        search: debouncedSearch,
        category,
        size: selectedSize || undefined,
        featured: featuredOnly ? 'true' : undefined,
        sort,
        page,
        limit: 12,
      });
      setProducts(data.products || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch (err) {
      setProducts([]);
      setError(err.response?.data?.message || 'Unable to load products right now.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, selectedSize, featuredOnly, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const displayedProducts = useMemo(() => {
    if (!selectedSize) return products;
    return products.filter((p) => (p.sizes || []).includes(selectedSize));
  }, [products, selectedSize]);

  const resetFilters = () => {
    setSearch('');
    setSelectedSize('');
    setFeaturedOnly(false);
    setSort('featured');
    selectCategory('');
  };

  return (
    <div className="min-h-screen bg-[#F5F8FC] pb-20 text-[#172B3A]">
      {/* A. Refined Catalogue Introduction */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-br from-[#F5F8FC] via-[#EAF4FB] to-[#D7ECFA] pt-8 pb-14 sm:pt-10 sm:pb-16">
        {/* Translucent Soap Bubbles on Right */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -right-8 top-4 h-36 w-36 rounded-full border border-white/70 bg-gradient-to-br from-white/55 via-[#16B9D1]/15 to-[#087FC1]/10 shadow-inner backdrop-blur-[1px] sm:right-12 sm:h-44 sm:w-44" />
          <div className="absolute right-24 top-28 hidden h-16 w-16 rounded-full border border-white/75 bg-gradient-to-br from-white/65 to-[#16B9D1]/20 sm:block md:right-52" />
          <div className="absolute right-6 bottom-10 h-12 w-12 rounded-full border border-white/70 bg-gradient-to-br from-white/60 to-[#087FC1]/15 sm:right-28" />
          <div className="absolute right-40 top-6 hidden h-8 w-8 rounded-full border border-white/80 bg-white/50 lg:block" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <nav
              aria-label="Breadcrumb"
              className="mb-3.5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#64748B]"
            >
              <Link to="/" className="transition-colors hover:text-[#087FC1]">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              {activeCategoryObj ? (
                <>
                  <Link to="/products" className="transition-colors hover:text-[#087FC1]">
                    Products
                  </Link>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-bold text-[#103765]">{activeCategoryObj.name}</span>
                </>
              ) : (
                <span className="font-bold text-[#103765]">Products</span>
              )}
            </nav>

            <span className="inline-block rounded-lg bg-white/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#087FC1] shadow-xs ring-1 ring-[#087FC1]/15">
              SHRI INDUSTRIES CATALOGUE
            </span>
            <h1 className="mt-3.5 font-heading text-3xl font-extrabold tracking-tight text-[#103765] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15]">
              {activeCategoryObj ? (
                activeCategoryObj.name
              ) : (
                <>
                  Explore Our <span className="text-[#087FC1]">Cleaning Solutions</span>
                </>
              )}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#475569] sm:text-base">
              {activeCategoryObj?.description ||
                'Browse household, commercial, and bulk detergent formulations engineered for consistent cleaning power and dependable everyday value.'}
            </p>
          </div>
        </div>

        {/* Subtle Layered Wave Accent */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 leading-none" aria-hidden="true">
          <svg
            viewBox="0 0 1440 56"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-full sm:h-11"
            preserveAspectRatio="none"
          >
            <path
              d="M0 24C280 56 560 56 840 30C1080 8 1280 10 1440 34V56H0V24Z"
              fill="#16B9D1"
              fillOpacity="0.14"
            />
            <path
              d="M0 36C320 12 640 16 960 38C1180 52 1340 46 1440 34V56H0V36Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </section>

      {/* B. Search + Dynamic Category Navigation */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search detergent, fabric care, liquid cleaners..."
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] py-2.5 pl-11 pr-4 text-sm text-[#172B3A] placeholder:text-[#64748B] transition-colors focus:border-[#087FC1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#087FC1]/15"
            />
          </div>

          {categories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => selectCategory('')}
                className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  category === ''
                    ? 'bg-[#103765] text-white shadow-sm'
                    : 'bg-[#F5F8FC] text-[#172B3A] hover:bg-[#E6F4FC] hover:text-[#087FC1]'
                }`}
              >
                All Products
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => selectCategory(cat.slug)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                    category === cat.slug
                      ? 'bg-[#103765] text-white shadow-sm'
                      : 'bg-[#F5F8FC] text-[#172B3A] hover:bg-[#E6F4FC] hover:text-[#087FC1]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* C & D. Two-Part Catalogue Layout */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-4">
          <ProductFilters
            categories={categories}
            selectedCategory={category}
            onSelectCategory={selectCategory}
            selectedSize={selectedSize}
            onSelectSize={setSelectedSize}
            featuredOnly={featuredOnly}
            onToggleFeatured={(val) => {
              setFeaturedOnly(val);
              setPage(1);
            }}
            onReset={resetFilters}
            mobileOpen={mobileFiltersOpen}
            onCloseMobile={() => setMobileFiltersOpen(false)}
          />

          <div className="lg:col-span-3">
            {/* Main Area Header */}
            <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
              <div>
                <h2 className="font-heading text-xl font-extrabold text-[#103765]">
                  {activeCategoryObj ? activeCategoryObj.name : 'All Cleaning Products'}
                </h2>
                <p className="text-xs text-[#64748B]">
                  Showing{' '}
                  <span className="font-bold text-[#172B3A]">{displayedProducts.length}</span> of{' '}
                  <span className="font-bold text-[#172B3A]">{pagination.total}</span> products
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F5F8FC] px-3.5 py-2 text-xs font-bold text-[#103765] transition-colors hover:border-[#087FC1] lg:hidden"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#087FC1]" />
                  Filters
                </button>

                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Sort products"
                  className="rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-xs font-semibold text-[#172B3A] focus:border-[#087FC1] focus:bg-white focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="name_asc">Name: A to Z</option>
                  <option value="name_desc">Name: Z to A</option>
                </select>

                <div className="hidden items-center rounded-xl border border-slate-200 bg-[#F5F8FC] p-0.5 sm:inline-flex">
                  <button
                    type="button"
                    onClick={() => setView('grid')}
                    aria-label="Grid view"
                    className={`rounded-lg p-1.5 transition-colors ${
                      view === 'grid' ? 'bg-[#103765] text-white' : 'text-[#64748B] hover:text-[#103765]'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('list')}
                    aria-label="List view"
                    className={`rounded-lg p-1.5 transition-colors ${
                      view === 'list' ? 'bg-[#103765] text-white' : 'text-[#64748B] hover:text-[#103765]'
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Indicators */}
            {(category || selectedSize || featuredOnly || debouncedSearch) && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {category && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6F4FC] px-3 py-1 text-xs font-bold text-[#087FC1]">
                    Category: {activeCategoryObj?.name || category}
                    <button
                      type="button"
                      onClick={() => selectCategory('')}
                      aria-label="Clear category filter"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                )}
                {selectedSize && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#ECFEFF] px-3 py-1 text-xs font-bold text-[#0E7490]">
                    Size: {selectedSize}
                    <button
                      type="button"
                      onClick={() => setSelectedSize('')}
                      aria-label="Clear size filter"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                )}
                {featuredOnly && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#15803D]">
                    Featured Only
                    <button
                      type="button"
                      onClick={() => setFeaturedOnly(false)}
                      aria-label="Clear featured filter"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                )}
                {debouncedSearch && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200/70 px-3 py-1 text-xs font-bold text-[#103765]">
                    Search: {debouncedSearch}
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear search filter"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                )}
              </div>
            )}

            {/* Product Grid / List */}
            <ProductGrid
              products={displayedProducts}
              loading={loading}
              error={error}
              onRetry={fetchProducts}
              onReset={resetFilters}
              columns={3}
              view={view}
            />

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row">
                <p className="text-xs text-[#64748B]">
                  Page {pagination.page} of {pagination.pages} ({pagination.total} total results)
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#103765] transition-colors hover:border-[#087FC1] disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      className={`h-9 w-9 rounded-xl text-xs font-bold transition-colors ${
                        p === page
                          ? 'bg-[#103765] text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-[#172B3A] hover:border-[#087FC1] hover:text-[#087FC1]'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={page >= pagination.pages}
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#103765] transition-colors hover:border-[#087FC1] disabled:opacity-50"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
