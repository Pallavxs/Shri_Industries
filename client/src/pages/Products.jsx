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
  ArrowRight,
} from 'lucide-react';
import { productService } from '../services/productService';
import ProductGrid from '../components/products/ProductGrid';
import ProductFilters from '../components/products/ProductFilters';
import PageBanner from '../components/common/PageBanner';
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
      'Find the right cleaning products for your household and business needs.'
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
    <div className="pb-20">
      {/* Compact Interior Catalogue Banner */}
      <PageBanner
        breadcrumbs={
          activeCategoryObj
            ? [{ label: 'Products', to: '/products' }, { label: activeCategoryObj.name }]
            : [{ label: 'Products' }]
        }
        badge="Shri Industries Catalogue"
        title={activeCategoryObj ? activeCategoryObj.name : 'Explore Our Cleaning Solutions'}
        subtitle={
          activeCategoryObj?.description ||
          'Find the right cleaning products for your household and business needs.'
        }
      />

      {/* Search + Horizontal Category Navigation */}
      <div className="border-b border-orange-200/60 bg-white">
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search detergent, fabric care, liquid cleaners..."
              className="input-field rounded-full pl-11"
            />
          </div>

          {categories.length > 0 && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => selectCategory('')}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  category === ''
                    ? 'bg-[#D71920] text-white shadow-sm'
                    : 'bg-[#FFF9F2] text-[#17243A] hover:bg-orange-100'
                }`}
              >
                All Products
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => selectCategory(cat.slug)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                    category === cat.slug
                      ? 'bg-[#D71920] text-white shadow-sm'
                      : 'bg-[#FFF9F2] text-[#17243A] hover:bg-orange-100'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Two-Part Catalogue Layout */}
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
                <h2 className="font-heading text-xl font-extrabold text-[#082C59]">
                  {activeCategoryObj ? activeCategoryObj.name : 'All Cleaning Products'}
                </h2>
                <p className="text-xs text-[#64748B]">
                  Showing{' '}
                  <span className="font-bold text-[#17243A]">{displayedProducts.length}</span> of{' '}
                  <span className="font-bold text-[#17243A]">{pagination.total}</span> products
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#FFF9F2] px-3.5 py-2 text-xs font-bold text-[#082C59] lg:hidden"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#D71920]" />
                  Filters
                </button>

                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Sort products"
                  className="input-field w-auto py-2 text-xs font-semibold"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="name_asc">Name: A to Z</option>
                  <option value="name_desc">Name: Z to A</option>
                </select>

                <div className="hidden items-center rounded-xl border border-slate-200 p-0.5 sm:inline-flex">
                  <button
                    type="button"
                    onClick={() => setView('grid')}
                    aria-label="Grid view"
                    className={`rounded-lg p-1.5 ${
                      view === 'grid' ? 'bg-[#D71920] text-white' : 'text-[#64748B]'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('list')}
                    aria-label="List view"
                    className={`rounded-lg p-1.5 ${
                      view === 'list' ? 'bg-[#D71920] text-white' : 'text-[#64748B]'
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
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#0755A0]">
                    Category: {activeCategoryObj?.name || category}
                    <button type="button" onClick={() => selectCategory('')}>
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                )}
                {selectedSize && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF5EC] px-3 py-1 text-xs font-bold text-[#F04416]">
                    Size: {selectedSize}
                    <button type="button" onClick={() => setSelectedSize('')}>
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                )}
                {featuredOnly && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F2FCEB] px-3 py-1 text-xs font-bold text-[#72C832]">
                    Featured Only
                    <button type="button" onClick={() => setFeaturedOnly(false)}>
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

            {/* Balanced helper card when catalogue has few items */}
            {!loading && !error && displayedProducts.length > 0 && displayedProducts.length <= 3 && (
              <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-orange-200/70 bg-white p-6 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-heading text-base font-extrabold text-[#082C59]">
                    Looking for bulk packs or custom trade enquiries?
                  </h3>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Explore all categories or connect with our team for wholesale and institutional
                    requirements.
                  </p>
                </div>
                <div className="flex shrink-0 gap-2.5">
                  {category && (
                    <button
                      type="button"
                      onClick={() => selectCategory('')}
                      className="btn-outline py-2 text-xs"
                    >
                      View All Categories
                    </button>
                  )}
                  <Link to="/contact" className="btn-primary py-2 text-xs">
                    Contact Trade Desk
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}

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
                    className="btn-outline px-3 py-2 text-xs disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      className={`h-9 w-9 rounded-full text-xs font-bold transition-colors ${
                        p === page
                          ? 'bg-[#D71920] text-white'
                          : 'border border-slate-200 bg-white text-[#17243A] hover:bg-[#FFF9F2]'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={page >= pagination.pages}
                    onClick={() => setPage((p) => p + 1)}
                    className="btn-outline px-3 py-2 text-xs disabled:opacity-50"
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
