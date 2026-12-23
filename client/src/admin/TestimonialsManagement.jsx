import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Star, CheckCircle2, EyeOff, Edit2, X } from 'lucide-react';
import { enquiryService } from '../services/enquiryService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

const emptyForm = {
  name: '',
  customerType: 'Household Customer',
  location: '',
  rating: 5,
  message: '',
  isPublished: true,
  isFeatured: false,
};

export default function TestimonialsManagement() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadTestimonials = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter === 'all' ? {} : { status: filter };
      const { data } = await enquiryService.getAdminTestimonials(params);
      setTestimonials(data.testimonials || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load testimonials.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadTestimonials();
  }, [loadTestimonials]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name || '',
      customerType: item.customerType || 'Household Customer',
      location: item.location || '',
      rating: item.rating || 5,
      message: item.message || '',
      isPublished: Boolean(item.isPublished),
      isFeatured: Boolean(item.isFeatured),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await enquiryService.updateTestimonial(editingId, form);
        toast.success('Testimonial updated.');
      } else {
        await enquiryService.createTestimonial(form);
        toast.success('Testimonial created.');
      }
      setModalOpen(false);
      loadTestimonials();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save testimonial.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item, field) => {
    try {
      await enquiryService.updateTestimonial(item._id, { [field]: !item[field] });
      toast.success('Testimonial updated.');
      loadTestimonials();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update testimonial.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this testimonial?')) return;
    try {
      await enquiryService.deleteTestimonial(id);
      toast.success('Testimonial deleted.');
      loadTestimonials();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete testimonial.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-[#103765]">Testimonials Management</h2>
          <p className="text-sm text-[#64748B]">
            Review customer feedback, publish approved reviews, and feature selected testimonials.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary py-2.5">
          <Plus className="h-4 w-4" />
          Add Testimonial
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'all', label: 'All' },
          { id: 'published', label: 'Published' },
          { id: 'pending', label: 'Pending Review' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
              filter === tab.id
                ? 'bg-[#087FC1] text-white'
                : 'border border-slate-200 bg-white text-[#64748B] hover:text-[#103765]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner text="Loading testimonials..." />
      ) : testimonials.length === 0 ? (
        <EmptyState
          title="No testimonials found"
          description="Customer feedback submissions or admin-added testimonials will appear here."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {testimonials.map((item) => (
            <div key={item._id} className="card-surface flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-base font-extrabold text-[#103765]">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      {[item.customerType, item.location].filter(Boolean).join(' • ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.isPublished
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {item.isPublished ? 'Published' : 'Pending'}
                    </span>
                    {item.isFeatured && (
                      <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#F04416]">
                        Featured
                      </span>
                    )}
                  </div>
                </div>

                {item.rating > 0 && (
                  <div className="mt-2 flex gap-0.5">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-[#FFCC00] text-[#FFCC00]" />
                    ))}
                  </div>
                )}

                <p className="mt-3 text-sm leading-relaxed text-[#17243A]">{item.message}</p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggle(item, 'isPublished')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#103765] hover:bg-slate-50"
                  >
                    {item.isPublished ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Unpublish
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Publish
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggle(item, 'isFeatured')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#103765] hover:bg-slate-50"
                  >
                    <Star className="h-3.5 w-3.5 text-[#FF7900]" />
                    {item.isFeatured ? 'Unfeature' : 'Feature'}
                  </button>
                </div>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label="Edit testimonial"
                    className="rounded-lg border border-slate-200 p-1.5 text-[#087FC1] hover:bg-blue-50"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    aria-label="Delete testimonial"
                    className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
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
                {editingId ? 'Edit Testimonial' : 'Add Testimonial'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Customer Type</label>
                  <select
                    value={form.customerType}
                    onChange={(e) => setForm({ ...form, customerType: e.target.value })}
                    className="input-field"
                  >
                    <option value="Household Customer">Household Customer</option>
                    <option value="Retailer">Retailer</option>
                    <option value="Distributor">Distributor</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Rating (1-5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">Message *</label>
                <textarea
                  rows={3}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="flex gap-5">
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  />
                  Published
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured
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
