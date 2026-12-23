import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Plus,
  Trash2,
  Star,
  CheckCircle2,
  EyeOff,
  Edit2,
  X,
  Search,
  Quote,
  Upload,
} from 'lucide-react';
import { testimonialService } from '../services/testimonialService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';

const emptyForm = {
  name: '',
  designation: '',
  company: '',
  customerType: 'Household Customer',
  location: '',
  rating: 5,
  message: '',
  displayOrder: 0,
  isPublished: true,
  isFeatured: false,
};

export default function TestimonialsManagement() {
  const [testimonials, setTestimonials] = useState([]);
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0, featured: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [saving, setSaving] = useState(false);

  const loadTestimonials = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { search };
      if (filter !== 'all') params.status = filter;
      const { data } = await testimonialService.getAdminTestimonials(params);
      setTestimonials(data.testimonials || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load testimonials.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    loadTestimonials();
  }, [loadTestimonials]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name || '',
      designation: item.designation || '',
      company: item.company || '',
      customerType: item.customerType || 'Household Customer',
      location: item.location || '',
      rating: item.rating || 5,
      message: item.message || '',
      displayOrder: item.displayOrder ?? 0,
      isPublished: Boolean(item.isPublished),
      isFeatured: Boolean(item.isFeatured),
    });
    setImageFile(null);
    setImagePreview(item.image || '');
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      if (imageFile) {
        fd.append('image', imageFile);
      }

      if (editingId) {
        await testimonialService.updateTestimonial(editingId, fd);
        toast.success('Testimonial updated.');
      } else {
        await testimonialService.createTestimonial(fd);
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

  const handleToggleStatus = async (item) => {
    try {
      await testimonialService.toggleStatus(item._id, !item.isPublished);
      toast.success(`Testimonial ${item.isPublished ? 'unpublished' : 'published'}.`);
      loadTestimonials();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update testimonial status.');
    }
  };

  const handleToggleFeatured = async (item) => {
    try {
      await testimonialService.toggleFeatured(item._id, !item.isFeatured);
      toast.success(`Testimonial ${item.isFeatured ? 'unfeatured' : 'featured'}.`);
      loadTestimonials();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update featured status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this testimonial?')) return;
    try {
      await testimonialService.deleteTestimonial(id);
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

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total', value: stats.total, color: 'text-[#103765]' },
          { label: 'Published', value: stats.published, color: 'text-emerald-600' },
          { label: 'Draft / Pending', value: stats.draft, color: 'text-amber-600' },
          { label: 'Featured', value: stats.featured, color: 'text-[#F04416]' },
        ].map((s) => (
          <div key={s.label} className="card-surface p-4">
            <p className="text-xs font-semibold text-[#64748B]">{s.label}</p>
            <p className={`mt-1 text-2xl font-extrabold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search & Filter Tabs */}
      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search testimonials..."
            className="input-field pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'published', label: 'Published' },
            { id: 'draft', label: 'Draft / Pending' },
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
      </div>

      {loading ? (
        <LoadingSpinner text="Loading testimonials..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadTestimonials} />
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
                  <div className="flex items-center gap-3">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-10 w-10 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#103765] text-sm font-bold text-white">
                        {item.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h3 className="font-heading text-base font-extrabold text-[#103765]">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#64748B]">
                        {[item.designation || item.customerType, item.company, item.location]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.isPublished
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {item.isPublished ? 'Published' : 'Draft'}
                    </span>
                    {item.isFeatured && (
                      <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#F04416]">
                        Featured
                      </span>
                    )}
                  </div>
                </div>

                {item.rating > 0 && (
                  <div className="mt-2.5 flex gap-0.5">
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
                    onClick={() => handleToggleStatus(item)}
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
                    onClick={() => handleToggleFeatured(item)}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-elevated">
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
                  <label className="mb-1 block text-xs font-bold">Designation</label>
                  <input
                    type="text"
                    placeholder="e.g. Wholesale Partner"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Company (Optional)</label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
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
                <div>
                  <label className="mb-1 block text-xs font-bold">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Rating (1-5)</label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="input-field"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Star{r > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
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
                <div>
                  <label className="mb-1 block text-xs font-bold">Profile Image (Optional)</label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-[#087FC1] hover:bg-blue-50">
                    <Upload className="h-3.5 w-3.5" />
                    {imageFile ? imageFile.name : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">Testimonial Message *</label>
                <textarea
                  rows={3}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="flex flex-wrap gap-5">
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

              {/* Public Preview */}
              <div className="rounded-2xl border border-orange-200/70 bg-[#FFF9F2] p-4">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#F04416]">
                  Public Website Preview
                </p>
                <div className="rounded-xl bg-white p-4 shadow-sm">
                  <Quote className="h-5 w-5 text-[#FF7900]/70" />
                  <div className="mt-2 flex gap-0.5">
                    {Array.from({ length: form.rating || 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-[#FFCC00] text-[#FFCC00]" />
                    ))}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#17243A]">
                    {form.message || 'Customer testimonial message will appear here...'}
                  </p>
                  <div className="mt-3 flex items-center gap-2.5 border-t border-slate-100 pt-2.5">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0755A0] text-xs font-bold text-white">
                        {form.name?.charAt(0).toUpperCase() || 'C'}
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-bold text-[#082C59]">
                        {form.name || 'Customer Name'}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {[form.designation || form.customerType, form.company, form.location]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    </div>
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
                  {saving ? 'Saving...' : 'Save Testimonial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
