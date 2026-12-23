import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Eye,
  EyeOff,
  Star,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { productService } from '../services/productService';
import { getAssetUrl } from '../services/api';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';

export default function ProductsManagement() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });

  useEffect(() => {
    productService
      .getCategories()
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await productService.getProducts({
        includeUnpublished: 'true',
        limit: 10,
        page,
        search,
        category: categoryFilter,
      });
      setProducts(data.products || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch {
      toast.error('Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This action cannot be undone.`)) return;
    try {
      await productService.deleteProduct(product._id);
      toast.success('Product deleted.');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  const togglePublish = async (product) => {
    const fd = new FormData();
    fd.append('isPublished', String(!product.isPublished));
    try {
      await productService.updateProduct(product._id, fd);
      toast.success(product.isPublished ? 'Product moved to draft.' : 'Product published.');
      loadData();
    } catch {
      toast.error('Failed to update publish status.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-[#103765]">Product Management</h2>
          <p className="text-sm text-[#64748B]">
            Add, edit, publish, and manage Shri Industries cleaning products.
          </p>
        </div>
        <Link to="/admin/products/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search products by name..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="input-field sm:w-56"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card-surface overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products found"
            description="Try clearing your search or add a new product to the catalog."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch('');
              setCategoryFilter('');
              setPage(1);
            }}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F5F8FC] text-xs font-bold uppercase text-[#64748B]">
                  <tr>
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Sizes</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {products.map((prod) => (
                    <tr key={prod._id} className="hover:bg-[#F5F8FC]/60">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {prod.images?.[0]?.url ? (
                            <img
                              src={getAssetUrl(prod.images[0].url)}
                              alt={prod.name}
                              className="h-11 w-11 rounded-lg border border-[#E2E8F0] object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#ECFEFF] text-xs font-bold text-[#103765]">
                              SI
                            </div>
                          )}
                          <div>
                            <div className="flex items-center gap-1.5 font-bold text-[#103765]">
                              <span>{prod.name}</span>
                              {prod.isFeatured && (
                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              )}
                            </div>
                            <p className="max-w-xs truncate text-xs text-[#64748B]">
                              {prod.shortDescription}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#64748B]">{prod.category?.name || '—'}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1">
                          {(prod.sizes || []).slice(0, 3).map((sz) => (
                            <span
                              key={sz}
                              className="rounded-md border border-[#E2E8F0] bg-[#F5F8FC] px-2 py-0.5 text-xs text-[#172B3A]"
                            >
                              {sz}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => togglePublish(prod)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            prod.isPublished
                              ? 'bg-[#ECFDF5] text-[#43B76A]'
                              : 'bg-slate-100 text-[#64748B]'
                          }`}
                        >
                          {prod.isPublished ? (
                            <>
                              <Eye className="h-3 w-3" /> Published
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3 w-3" /> Draft
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/admin/products/${prod._id}/edit`}
                            className="rounded-lg border border-[#E2E8F0] p-2 text-[#64748B] hover:bg-[#F5F8FC] hover:text-[#103765]"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(prod)}
                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.pages > 1 && (
              <div className="flex items-center justify-between border-t border-[#E2E8F0] px-5 py-3.5 text-xs text-[#64748B]">
                <span>
                  Page {pagination.page} of {pagination.pages} ({pagination.total} total)
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-lg border border-[#E2E8F0] p-1.5 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={page >= pagination.pages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-[#E2E8F0] p-1.5 disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
