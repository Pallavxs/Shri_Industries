import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, X, Upload, Trash2, Save } from 'lucide-react';
import { productService } from '../services/productService';
import { getAssetUrl } from '../services/api';

export default function ProductForm({ initialProduct = null, onDelete }) {
  const navigate = useNavigate();
  const isEdit = Boolean(initialProduct);

  const [categories, setCategories] = useState([]);
  const [name, setName] = useState(initialProduct?.name || '');
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription || ''
  );
  const [description, setDescription] = useState(initialProduct?.description || '');
  const [category, setCategory] = useState(
    initialProduct?.category?._id || initialProduct?.category || ''
  );
  const [sizes, setSizes] = useState(initialProduct?.sizes || []);
  const [newSize, setNewSize] = useState('');
  const [features, setFeatures] = useState(
    initialProduct?.features?.length ? initialProduct.features : ['']
  );
  const [specifications, setSpecifications] = useState(
    initialProduct?.specifications?.length
      ? initialProduct.specifications
      : [{ label: '', value: '' }]
  );
  const [usageInstructions, setUsageInstructions] = useState(
    initialProduct?.usageInstructions || ''
  );
  const [isPublished, setIsPublished] = useState(
    initialProduct ? Boolean(initialProduct.isPublished) : true
  );
  const [isFeatured, setIsFeatured] = useState(Boolean(initialProduct?.isFeatured));
  const [retainedImages, setRetainedImages] = useState(initialProduct?.images || []);
  const [newFiles, setNewFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    productService
      .getCategories()
      .then(({ data }) => {
        const list = data.categories || [];
        setCategories(list);
        if (!category && list.length > 0) {
          setCategory(list[0]._id);
        }
      })
      .catch(() => {});
  }, [category]);

  const addSize = () => {
    const trimmed = newSize.trim();
    if (trimmed && !sizes.includes(trimmed)) {
      setSizes([...sizes, trimmed]);
      setNewSize('');
    }
  };

  const handleSubmit = async (publishOverride = null) => {
    if (!name.trim() || !shortDescription.trim() || !description.trim() || !category) {
      toast.error('Please fill in Product Name, Category, Short Description, and Full Description.');
      return;
    }

    setSaving(true);
    const fd = new FormData();
    fd.append('name', name.trim());
    fd.append('shortDescription', shortDescription.trim());
    fd.append('description', description.trim());
    fd.append('category', category);
    fd.append('sizes', JSON.stringify(sizes));
    fd.append(
      'features',
      JSON.stringify(features.map((f) => f.trim()).filter(Boolean))
    );
    fd.append(
      'specifications',
      JSON.stringify(
        specifications.filter((s) => s.label.trim() && s.value.trim())
      )
    );
    fd.append('usageInstructions', usageInstructions.trim());
    fd.append('isFeatured', String(isFeatured));
    fd.append(
      'isPublished',
      String(publishOverride !== null ? publishOverride : isPublished)
    );

    if (isEdit) {
      fd.append('retainedImages', JSON.stringify(retainedImages));
    }
    for (const file of newFiles) {
      fd.append('images', file);
    }

    try {
      if (isEdit) {
        await productService.updateProduct(initialProduct._id, fd);
        toast.success('Product updated successfully.');
      } else {
        await productService.createProduct(fd);
        toast.success('Product created successfully.');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-[#103765]">
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </h2>
          <p className="text-sm text-[#64748B]">
            {isEdit
              ? `Update details, packaging SKUs, and visibility for ${initialProduct.name}.`
              : 'Create a new detergent or cleaning product in the Shri Industries catalog.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link to="/admin/products" className="btn-outline py-2.5">
            Cancel
          </Link>
          {isEdit && onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-2 rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete Product
            </button>
          )}
          {!isEdit && (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit(false)}
              className="btn-outline py-2.5"
            >
              Save Draft
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit(isEdit ? null : true)}
            className="btn-primary py-2.5"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Publish Product'}
          </button>
        </div>
      </div>

      {/* 2-Column Layout */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2/3 Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Basic Info */}
          <div className="card-surface space-y-4 p-6">
            <h3 className="text-base font-bold text-[#103765]">Basic Information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="e.g., Shri Active Clean Detergent Powder"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                  Category *
                </label>
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                Short Description *
              </label>
              <input
                type="text"
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                className="input-field"
                placeholder="Brief 1-2 line summary shown on product cards"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                Full Description *
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-field"
                placeholder="Detailed formulation benefits, stain removal performance, and surface/fabric suitability..."
              />
            </div>
          </div>

          {/* Packaging Sizes */}
          <div className="card-surface space-y-4 p-6">
            <h3 className="text-base font-bold text-[#103765]">Packaging Sizes</h3>
            <div className="flex flex-wrap gap-2">
              {sizes.map((sz) => (
                <span
                  key={sz}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F5F8FC] px-3 py-1.5 text-xs font-semibold text-[#103765]"
                >
                  {sz}
                  <button
                    type="button"
                    onClick={() => setSizes(sizes.filter((s) => s !== sz))}
                    className="text-[#64748B] hover:text-red-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSize}
                onChange={(e) => setNewSize(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSize();
                  }
                }}
                placeholder="Add size (e.g., 500g, 1kg, 5L)"
                className="input-field max-w-xs"
              />
              <button type="button" onClick={addSize} className="btn-outline py-2">
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
          </div>

          {/* Features & Specifications */}
          <div className="card-surface space-y-6 p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#103765]">Key Features</h3>
                <button
                  type="button"
                  onClick={() => setFeatures([...features, ''])}
                  className="btn-outline py-1.5 px-3 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Feature
                </button>
              </div>
              {features.map((feat, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={feat}
                    onChange={(e) => {
                      const next = [...features];
                      next[idx] = e.target.value;
                      setFeatures(next);
                    }}
                    placeholder="e.g., Fast-dissolving granules leave zero residue"
                    className="input-field"
                  />
                  <button
                    type="button"
                    onClick={() => setFeatures(features.filter((_, i) => i !== idx))}
                    className="rounded-xl border border-red-200 p-2.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-[#E2E8F0] pt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#103765]">Specifications</h3>
                <button
                  type="button"
                  onClick={() =>
                    setSpecifications([...specifications, { label: '', value: '' }])
                  }
                  className="btn-outline py-1.5 px-3 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Specification
                </button>
              </div>
              {specifications.map((spec, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-5 items-center">
                  <input
                    type="text"
                    value={spec.label}
                    onChange={(e) => {
                      const next = [...specifications];
                      next[idx].label = e.target.value;
                      setSpecifications(next);
                    }}
                    placeholder="Label (e.g., Form)"
                    className="input-field sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={spec.value}
                    onChange={(e) => {
                      const next = [...specifications];
                      next[idx].value = e.target.value;
                      setSpecifications(next);
                    }}
                    placeholder="Value (e.g., Granular Powder)"
                    className="input-field sm:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSpecifications(specifications.filter((_, i) => i !== idx))
                    }
                    className="rounded-xl border border-red-200 p-2.5 text-red-600 hover:bg-red-50 justify-self-start"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Usage Instructions */}
          <div className="card-surface space-y-3 p-6">
            <h3 className="text-base font-bold text-[#103765]">Usage Instructions</h3>
            <textarea
              rows={3}
              value={usageInstructions}
              onChange={(e) => setUsageInstructions(e.target.value)}
              className="input-field"
              placeholder="Step-by-step dosing and washing instructions..."
            />
          </div>
        </div>

        {/* Right 1/3 Column */}
        <div className="space-y-6">
          {/* Images */}
          <div className="card-surface space-y-4 p-6">
            <h3 className="text-base font-bold text-[#103765]">Product Images</h3>
            {retainedImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {retainedImages.map((img, idx) => (
                  <div
                    key={img.url}
                    className="relative aspect-square overflow-hidden rounded-xl border border-[#E2E8F0]"
                  >
                    <img
                      src={getAssetUrl(img.url)}
                      alt="Product"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setRetainedImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute right-1 top-1 rounded-full bg-red-600 p-1 text-white shadow"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {newFiles.length > 0 && (
              <div className="space-y-1 text-xs text-[#087FC1]">
                {newFiles.map((f, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="truncate">{f.name}</span>
                    <button
                      type="button"
                      onClick={() => setNewFiles((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-red-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#E2E8F0] bg-[#F5F8FC] px-4 py-8 text-center text-xs font-medium text-[#64748B] hover:border-[#087FC1]">
              <Upload className="h-6 w-6 text-[#087FC1]" />
              <span>Click to upload product images (JPEG, PNG, WebP)</span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) =>
                  setNewFiles((prev) => [...prev, ...Array.from(e.target.files || [])])
                }
                className="hidden"
              />
            </label>
          </div>

          {/* Visibility */}
          <div className="card-surface space-y-4 p-6">
            <h3 className="text-base font-bold text-[#103765]">Visibility &amp; Status</h3>

            <label className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] p-3.5">
              <div>
                <p className="text-sm font-semibold text-[#103765]">Published</p>
                <p className="text-xs text-[#64748B]">Visible in public product catalogue</p>
              </div>
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-5 w-5 rounded border-[#E2E8F0] text-[#43B76A]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] p-3.5">
              <div>
                <p className="text-sm font-semibold text-[#103765]">Featured Product</p>
                <p className="text-xs text-[#64748B]">Highlighted on the Home page</p>
              </div>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-5 w-5 rounded border-[#E2E8F0] text-[#16B9D1]"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
