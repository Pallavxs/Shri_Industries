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

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this FAQ?')) return;
    try {
      await faqService.deleteFaq(id);
      toast.success('FAQ deleted.');
      loadFaqs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete FAQ.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-[#103765]">FAQ Management</h2>
          <p className="text-sm text-[#64748B]">
            Create, edit, categorize, reorder, and publish Frequently Asked Questions.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary py-2.5">
          <Plus className="h-4 w-4" />
          Add FAQ
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total FAQs', value: stats.total, color: 'text-[#103765]' },
          { label: 'Published FAQs', value: stats.published, color: 'text-emerald-600' },
          { label: 'Draft FAQs', value: stats.draft, color: 'text-amber-600' },
        ].map((s) => (
          <div key={s.label} className="card-surface p-4">
            <p className="text-xs font-semibold text-[#64748B]">{s.label}</p>
            <p className={`mt-1 text-2xl font-extrabold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="card-surface grid gap-3 p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search FAQs..."
            className="input-field pl-10"
          />
        </div>
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-field"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field"
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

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
        <div className="space-y-3">
          {faqs.map((faq) => (
            <div
              key={faq._id}
              className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-[#103765]">
                    Order #{faq.displayOrder ?? 0}
                  </span>
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-[#087FC1]">
                    {faq.category || 'General'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      faq.isPublished
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {faq.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
                <h3 className="mt-2 font-heading text-base font-extrabold text-[#103765]">
                  {faq.question}
                </h3>
                <p className="mt-1 text-sm text-[#64748B]">{faq.answer}</p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleMove(faq, -1)}
                  aria-label="Move up"
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(faq, 1)}
                  aria-label="Move down"
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleTogglePublish(faq)}
                  aria-label="Toggle publish"
                  className="rounded-lg border border-slate-200 p-1.5 text-[#103765] hover:bg-slate-50"
                >
                  {faq.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(faq)}
                  aria-label="Edit FAQ"
                  className="rounded-lg border border-slate-200 p-1.5 text-[#087FC1] hover:bg-blue-50"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(faq._id)}
                  aria-label="Delete FAQ"
                  className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-[#103765]">
                {editingId ? 'Edit FAQ' : 'Add FAQ'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold">Question *</label>
                <input
                  type="text"
                  required
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">Answer *</label>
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
                  <label className="mb-1 block text-xs font-bold">Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g. Products, Orders, Distribution"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Display Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <label className="mt-4 flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  />
                  Published
                </label>
              </div>

              {/* Live Public Accordion Preview */}
              <div className="rounded-2xl border border-slate-200 bg-[#F5F8FC] p-4">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#087FC1]">
                  Live Public Accordion Preview
                </p>
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="flex items-center justify-between gap-4 px-4 py-3 font-heading text-sm font-bold text-[#082C59]">
                    <span>{form.question || 'Your FAQ question will appear here...'}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 rotate-180 text-[#D71920]" />
                  </div>
                  <div className="border-t border-slate-100 px-4 py-3 text-xs leading-relaxed text-[#64748B]">
                    {form.answer || 'Your FAQ answer will appear here...'}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-outline py-2"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary py-2">
                  {saving ? 'Saving...' : 'Save FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
