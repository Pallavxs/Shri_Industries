import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2, Eye, EyeOff, ArrowUp, ArrowDown, X } from 'lucide-react';
import { enquiryService } from '../services/enquiryService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

const emptyFaq = { question: '', answer: '', order: 0, isPublished: true };

export default function FaqManagement() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyFaq);
  const [saving, setSaving] = useState(false);

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await enquiryService.getAdminFaqs();
      setFaqs(data.faqs || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load FAQs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFaqs();
  }, [loadFaqs]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyFaq, order: faqs.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (faq) => {
    setEditingId(faq._id);
    setForm({
      question: faq.question || '',
      answer: faq.answer || '',
      order: faq.order ?? 0,
      isPublished: Boolean(faq.isPublished),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await enquiryService.updateFaq(editingId, form);
        toast.success('FAQ updated.');
      } else {
        await enquiryService.createFaq(form);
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
      await enquiryService.updateFaq(faq._id, { isPublished: !faq.isPublished });
      toast.success('FAQ visibility updated.');
      loadFaqs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update FAQ.');
    }
  };

  const handleMove = async (faq, delta) => {
    try {
      await enquiryService.updateFaq(faq._id, { order: (faq.order ?? 0) + delta });
      loadFaqs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reorder FAQ.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this FAQ?')) return;
    try {
      await enquiryService.deleteFaq(id);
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
            Create, edit, reorder, and publish Frequently Asked Questions shown on the homepage.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary py-2.5">
          <Plus className="h-4 w-4" />
          Add FAQ
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading FAQs..." />
      ) : faqs.length === 0 ? (
        <EmptyState
          title="No FAQs added yet"
          description="Add published FAQs here to display them in the homepage FAQ accordion."
        />
      ) : (
        <div className="space-y-3">
          {faqs.map((faq) => (
            <div
              key={faq._id}
              className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start"
            >
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-[#103765]">
                    Order #{faq.order}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      faq.isPublished
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {faq.isPublished ? 'Published' : 'Hidden'}
                  </span>
                </div>
                <h3 className="mt-2 font-heading text-base font-extrabold text-[#103765]">
                  {faq.question}
                </h3>
                <p className="mt-1 text-sm text-[#64748B]">{faq.answer}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-elevated">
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
                  rows={4}
                  required
                  value={form.answer}
                  onChange={(e) => setForm({ ...form, answer: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid items-center gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">Display Order</label>
                  <input
                    type="number"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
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

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-outline py-2"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary py-2">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
