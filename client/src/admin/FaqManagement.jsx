import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Plus,
  Trash2,
  Edit2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  X,
  Search,
  ChevronDown,
  AlertTriangle,
} from 'lucide-react';
import { faqService } from '../services/faqService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';

const emptyFaq = {
  question: '',
  answer: '',
  category: 'General',
  displayOrder: 0,
  isPublished: true,
};

export default function FaqManagement() {
  const [faqs, setFaqs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyFaq);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await faqService.getAdminFaqs({
        search,
        category: categoryFilter,
        status: statusFilter,
      });
      setFaqs(data.faqs || []);
      setCategories(data.categories || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load FAQs.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter]);

  useEffect(() => {
    loadFaqs();
  }, [loadFaqs]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyFaq, displayOrder: faqs.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (faq) => {
    setEditingId(faq._id);
    setForm({
      question: faq.question || '',
      answer: faq.answer || '',
      category: faq.category || 'General',
      displayOrder: faq.displayOrder ?? 0,
      isPublished: Boolean(faq.isPublished),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (editingId) {
        await faqService.updateFaq(editingId, form);
        toast.success('FAQ updated.');
      } else {
        await faqService.createFaq(form);
        toast.success('FAQ created.');
      }
      setModalOpen(false);
      loadFaqs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save FAQ.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (faq) => {
    try {
      await faqService.toggleStatus(faq._id, !faq.isPublished);
      toast.success(`FAQ ${faq.isPublished ? 'unpublished' : 'published'}.`);
      loadFaqs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update FAQ.');
    }
  };

  const handleMove = async (faq, delta) => {
    try {
      await faqService.updateFaq(faq._id, { displayOrder: (faq.displayOrder ?? 0) + delta });
      loadFaqs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reorder FAQ.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await faqService.deleteFaq(deleteTarget._id);
      toast.success('FAQ deleted.');
      setDeleteTarget(null);
      loadFaqs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete FAQ.');
    } finally {
      setDeleting(false);
    }
  };

  const actionBtnBase =
    'inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-[#087FC1]/30';

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-xl font-extrabold text-[#103765] sm:text-2xl">
            FAQ Management
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">
            Create, edit, categorize, reorder, and publish Frequently Asked Questions.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary w-full px-5 py-2.5 text-xs sm:w-auto sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          Add FAQ
        </button>
      </div>

      {/* Compact Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {[
          { label: 'Total FAQs', value: stats.total, color: 'text-[#103765]' },
          { label: 'Published FAQs', value: stats.published, color: 'text-emerald-600' },
          { label: 'Draft FAQs', value: stats.draft, color: 'text-amber-600' },
        ].map((s) => (
          <div
            key={s.label}
            className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs sm:block"
          >
            <p className="text-xs font-semibold text-[#64748B]">{s.label}</p>
            <p className={`font-heading text-xl font-extrabold sm:mt-1 sm:text-2xl ${s.color}`}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* Responsive Search & Filters */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search FAQs..."
              aria-label="Search FAQs"
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] py-2 pl-9 pr-3 text-sm text-[#172B3A] placeholder:text-slate-400 focus:border-[#087FC1] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-sm text-[#172B3A] focus:border-[#087FC1] focus:bg-white focus:outline-none"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-sm text-[#172B3A] focus:border-[#087FC1] focus:bg-white focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
      </div>

      {/* FAQ List */}
      {loading ? (
        <LoadingSpinner text="Loading FAQs..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadFaqs} />
      ) : faqs.length === 0 ? (
        <EmptyState
          title="No FAQs found"
          description="Add published FAQs here to display them in the homepage FAQ accordion."
        />
      ) : (
        <div className="space-y-2.5">
          {faqs.map((faq) => (
            <div
              key={faq._id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-xs transition-all hover:border-[#087FC1]/40 hover:shadow-sm sm:flex-row sm:items-start sm:gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-[#103765]">
                    Order #{faq.displayOrder ?? 0}
                  </span>
                  <span className="rounded-md bg-[#E6F4FC] px-2 py-0.5 text-[11px] font-bold text-[#087FC1]">
                    {faq.category || 'General'}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      faq.isPublished
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {faq.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>

                <h3 className="mt-1.5 font-heading text-sm font-extrabold text-[#103765] sm:text-[15px]">
                  {faq.question}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                  {faq.answer}
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-1.5 pt-1 sm:pt-0">
                <button
                  type="button"
                  onClick={() => handleMove(faq, -1)}
                  title="Move up"
                  aria-label="Move up"
                  className={`${actionBtnBase} border-slate-200 text-slate-600 hover:border-[#087FC1]/40 hover:bg-[#F5F8FC] hover:text-[#103765]`}
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(faq, 1)}
                  title="Move down"
                  aria-label="Move down"
                  className={`${actionBtnBase} border-slate-200 text-slate-600 hover:border-[#087FC1]/40 hover:bg-[#F5F8FC] hover:text-[#103765]`}
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleTogglePublish(faq)}
                  title={faq.isPublished ? 'Unpublish FAQ' : 'Publish FAQ'}
                  aria-label="Toggle publish"
                  className={`${actionBtnBase} border-slate-200 text-[#103765] hover:border-[#087FC1]/40 hover:bg-[#F5F8FC]`}
                >
                  {faq.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(faq)}
                  title="Edit FAQ"
                  aria-label="Edit FAQ"
                  className={`${actionBtnBase} border-slate-200 text-[#087FC1] hover:border-[#087FC1] hover:bg-[#E6F4FC]`}
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(faq)}
                  title="Delete FAQ"
                  aria-label="Delete FAQ"
                  className={`${actionBtnBase} border-red-200 text-red-600 hover:bg-red-50`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit FAQ' : 'Add FAQ'}
        >
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-heading text-lg font-extrabold text-[#103765]">
                {editingId ? 'Edit FAQ' : 'Add FAQ'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#103765]">Question *</label>
                <input
                  type="text"
                  required
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#103765]">Answer *</label>
                <textarea
                  rows={3}
                  required
                  value={form.answer}
                  onChange={(e) => setForm({ ...form, answer: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid items-center gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#103765]">Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g. Products, Orders, Distribution"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#103765]">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <label className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#172B3A] sm:mt-5">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-[#087FC1]"
                  />
                  Published
                </label>
              </div>

              {/* Live Public Accordion Preview */}
              <div className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-3.5">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#087FC1]">
                  Live Public Accordion Preview
                </p>
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="flex items-center justify-between gap-4 px-4 py-2.5 font-heading text-sm font-bold text-[#103765]">
                    <span>{form.question || 'Your FAQ question will appear here...'}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 rotate-180 text-[#087FC1]" />
                  </div>
                  <div className="border-t border-slate-100 px-4 py-2.5 text-xs leading-relaxed text-[#64748B]">
                    {form.answer || 'Your FAQ answer will appear here...'}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-outline px-4 py-2 text-xs sm:text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary px-5 py-2 text-xs sm:text-sm"
                >
                  {saving ? 'Saving...' : 'Save FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm FAQ deletion"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-elevated">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-extrabold text-[#103765]">Delete FAQ?</h3>
                <p className="mt-1 text-sm text-[#64748B]">
                  Are you sure you want to delete{' '}
                  <span className="font-semibold text-[#172B3A]">
                    &ldquo;{deleteTarget.question}&rdquo;
                  </span>
                  ? This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="btn-outline px-4 py-2 text-xs sm:text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-60 sm:text-sm"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
