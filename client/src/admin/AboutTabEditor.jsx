import React, { useState } from 'react';
import toast from 'react-hot-toast';
import {
  ChevronDown,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  X,
} from 'lucide-react';
import { enquiryService } from '../services/enquiryService';
import { getAssetUrl } from '../services/api';

const ICON_OPTIONS = [
  'Eye',
  'Target',
  'Factory',
  'ShieldCheck',
  'FlaskConical',
  'Layers',
  'Truck',
  'Building2',
  'Award',
  'Sparkles',
  'Leaf',
  'CheckCircle2',
];

function SectionCard({ title, subtitle, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex w-full items-center justify-between gap-4 bg-[#F5F8FC] px-5 py-3.5 text-left"
      >
        <div>
          <h3 className="font-heading text-sm font-extrabold text-[#103765]">{title}</h3>
          {subtitle && <p className="text-xs text-[#64748B]">{subtitle}</p>}
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#087FC1] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && <div className="space-y-4 p-5">{children}</div>}
    </div>
  );
}

function ImageField({ label, url, onChange }) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await enquiryService.uploadContentImage(fd);
      onChange(data.image.url, data.image.publicId || '');
      toast.success('Image uploaded.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase text-[#64748B]">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        {url && (
          <div className="relative h-20 w-32 overflow-hidden rounded-xl border border-slate-200 bg-[#F4F8FC]">
            <img src={getAssetUrl(url)} alt={label} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange('', '')}
              aria-label={`Remove ${label}`}
              className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-red-600 shadow-sm hover:bg-red-50"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#087FC1]/40 bg-[#F4F8FC] px-3.5 py-2 text-xs font-bold text-[#087FC1] hover:bg-blue-50">
          <Upload className="h-3.5 w-3.5" />
          {uploading ? 'Uploading...' : url ? 'Replace Image' : 'Upload Image'}
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={handleUpload}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}

export default function AboutTabEditor({ aboutPage = {}, onChange }) {
  const updateSection = (section, field, value) => {
    onChange({
      ...aboutPage,
      [section]: {
        ...(aboutPage[section] || {}),
        [field]: value,
      },
    });
  };

  const moveItem = (list = [], idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= list.length) return list;
    const copy = [...list];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    return copy;
  };

  const hero = aboutPage.hero || {};
  const story = aboutPage.story || {};
  const stats = aboutPage.statistics || [];
  const vision = aboutPage.vision || {};
  const mission = aboutPage.mission || {};
  const manufacturing = aboutPage.manufacturing || {};
  const mfgFeatures = manufacturing.features || [];
  const whyChoose = aboutPage.whyChoose || {};
  const benefits = whyChoose.benefits || [];
  const cta = aboutPage.distributorCta || {};

  return (
    <div className="space-y-4">
      {/* Section A — Hero */}
      <SectionCard title="A. About Hero Banner" subtitle="Top banner, CTAs, and facility hero image" defaultOpen>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">Badge Text</label>
            <input
              type="text"
              value={hero.badge || ''}
              onChange={(e) => updateSection('hero', 'badge', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">Main Heading</label>
            <input
              type="text"
              value={hero.heading || ''}
              onChange={(e) => updateSection('hero', 'heading', e.target.value)}
              className="input-field"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">Description</label>
          <textarea
            rows={2}
            value={hero.description || ''}
            onChange={(e) => updateSection('hero', 'description', e.target.value)}
            className="input-field"
          />
        </div>
        <ImageField
          label="Hero Image"
          url={hero.imageUrl || ''}
          onChange={(url, publicId) =>
            onChange({
              ...aboutPage,
              hero: { ...hero, imageUrl: url, imagePublicId: publicId },
            })
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Primary CTA Text"
            value={hero.primaryCtaText || ''}
            onChange={(e) => updateSection('hero', 'primaryCtaText', e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Primary CTA URL (e.g. #our-story)"
            value={hero.primaryCtaUrl || ''}
            onChange={(e) => updateSection('hero', 'primaryCtaUrl', e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Secondary CTA Text"
            value={hero.secondaryCtaText || ''}
            onChange={(e) => updateSection('hero', 'secondaryCtaText', e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Secondary CTA URL (e.g. #manufacturing)"
            value={hero.secondaryCtaUrl || ''}
            onChange={(e) => updateSection('hero', 'secondaryCtaUrl', e.target.value)}
            className="input-field"
          />
        </div>
      </SectionCard>

      {/* Section B — Company Story */}
      <SectionCard title="B. Company Story" subtitle="Story narrative, facility photo, and optional video URL">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">Section Label</label>
            <input
              type="text"
              value={story.label || ''}
              onChange={(e) => updateSection('story', 'label', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">Heading</label>
            <input
              type="text"
              value={story.heading || ''}
              onChange={(e) => updateSection('story', 'heading', e.target.value)}
              className="input-field"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">Description</label>
          <textarea
            rows={3}
            value={story.description || ''}
            onChange={(e) => updateSection('story', 'description', e.target.value)}
            className="input-field"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageField
            label="Story / Manufacturing Image"
            url={story.imageUrl || ''}
            onChange={(url, publicId) =>
              onChange({
                ...aboutPage,
                story: { ...story, imageUrl: url, imagePublicId: publicId },
              })
            }
          />
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
              Optional Video URL
            </label>
            <input
              type="url"
              placeholder="https://..."
              value={story.videoUrl || ''}
              onChange={(e) => updateSection('story', 'videoUrl', e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </SectionCard>

      {/* Section C — Company Statistics */}
      <SectionCard title="C. Company Statistics" subtitle="Add, edit, delete, and reorder About page metrics">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() =>
              onChange({
                ...aboutPage,
                statistics: [...stats, { number: '', suffix: '', label: '', description: '' }],
              })
            }
            className="btn-outline py-1.5 px-3 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Statistic
          </button>
        </div>
        {stats.map((st, idx) => (
          <div key={idx} className="grid items-center gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-12">
            <input
              type="text"
              placeholder="Number (15)"
              value={st.number || ''}
              onChange={(e) => {
                const next = [...stats];
                next[idx] = { ...next[idx], number: e.target.value };
                onChange({ ...aboutPage, statistics: next });
              }}
              className="input-field sm:col-span-2"
            />
            <input
              type="text"
              placeholder="Suffix (+)"
              value={st.suffix || ''}
              onChange={(e) => {
                const next = [...stats];
                next[idx] = { ...next[idx], suffix: e.target.value };
                onChange({ ...aboutPage, statistics: next });
              }}
              className="input-field sm:col-span-2"
            />
            <input
              type="text"
              placeholder="Label"
              value={st.label || ''}
              onChange={(e) => {
                const next = [...stats];
                next[idx] = { ...next[idx], label: e.target.value };
                onChange({ ...aboutPage, statistics: next });
              }}
              className="input-field sm:col-span-3"
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={st.description || ''}
              onChange={(e) => {
                const next = [...stats];
                next[idx] = { ...next[idx], description: e.target.value };
                onChange({ ...aboutPage, statistics: next });
              }}
              className="input-field sm:col-span-3"
            />
            <div className="flex justify-end gap-1 sm:col-span-2">
              <button
                type="button"
                aria-label="Move statistic up"
                onClick={() => onChange({ ...aboutPage, statistics: moveItem(stats, idx, -1) })}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Move statistic down"
                onClick={() => onChange({ ...aboutPage, statistics: moveItem(stats, idx, 1) })}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Delete statistic"
                onClick={() =>
                  onChange({ ...aboutPage, statistics: stats.filter((_, i) => i !== idx) })
                }
                className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </SectionCard>

      {/* Section D — Vision & Mission */}
      <SectionCard title="D. Vision & Mission" subtitle="Editable Vision and Mission cards with icon selection">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-extrabold uppercase text-[#087FC1]">Vision Card</p>
            <input
              type="text"
              placeholder="Vision Heading"
              value={vision.heading || ''}
              onChange={(e) => updateSection('vision', 'heading', e.target.value)}
              className="input-field"
            />
            <select
              value={vision.icon || 'Eye'}
              onChange={(e) => updateSection('vision', 'icon', e.target.value)}
              className="input-field"
            >
              {ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>{ic}</option>
              ))}
            </select>
            <textarea
              rows={3}
              placeholder="Vision Description"
              value={vision.description || ''}
              onChange={(e) => updateSection('vision', 'description', e.target.value)}
              className="input-field"
            />
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-extrabold uppercase text-[#087FC1]">Mission Card</p>
            <input
              type="text"
              placeholder="Mission Heading"
              value={mission.heading || ''}
              onChange={(e) => updateSection('mission', 'heading', e.target.value)}
              className="input-field"
            />
            <select
              value={mission.icon || 'Target'}
              onChange={(e) => updateSection('mission', 'icon', e.target.value)}
              className="input-field"
            >
              {ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>{ic}</option>
              ))}
            </select>
            <textarea
              rows={3}
              placeholder="Mission Description"
              value={mission.description || ''}
              onChange={(e) => updateSection('mission', 'description', e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </SectionCard>

      {/* Section E — Manufacturing Excellence */}
      <SectionCard title="E. Manufacturing Excellence" subtitle="Facility overview, image, and repeatable capability features">
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Badge"
            value={manufacturing.badge || ''}
            onChange={(e) => updateSection('manufacturing', 'badge', e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Heading"
            value={manufacturing.heading || ''}
            onChange={(e) => updateSection('manufacturing', 'heading', e.target.value)}
            className="input-field"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Manufacturing Description"
          value={manufacturing.description || ''}
          onChange={(e) => updateSection('manufacturing', 'description', e.target.value)}
          className="input-field"
        />
        <ImageField
          label="Manufacturing Facility Image"
          url={manufacturing.imageUrl || ''}
          onChange={(url, publicId) =>
            onChange({
              ...aboutPage,
              manufacturing: { ...manufacturing, imageUrl: url, imagePublicId: publicId },
            })
          }
        />

        <div className="space-y-3 border-t border-slate-200 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-[#64748B]">Manufacturing Features</span>
            <button
              type="button"
              onClick={() =>
                updateSection('manufacturing', 'features', [
                  ...mfgFeatures,
                  { title: '', description: '', icon: 'ShieldCheck' },
                ])
              }
              className="btn-outline py-1.5 px-3 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Feature
            </button>
          </div>
          {mfgFeatures.map((feat, idx) => (
            <div key={idx} className="grid items-center gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-12">
              <input
                type="text"
                placeholder="Feature Title"
                value={feat.title || ''}
                onChange={(e) => {
                  const next = [...mfgFeatures];
                  next[idx] = { ...next[idx], title: e.target.value };
                  updateSection('manufacturing', 'features', next);
                }}
                className="input-field sm:col-span-3"
              />
              <input
                type="text"
                placeholder="Description"
                value={feat.description || ''}
                onChange={(e) => {
                  const next = [...mfgFeatures];
                  next[idx] = { ...next[idx], description: e.target.value };
                  updateSection('manufacturing', 'features', next);
                }}
                className="input-field sm:col-span-4"
              />
              <select
                value={feat.icon || 'ShieldCheck'}
                onChange={(e) => {
                  const next = [...mfgFeatures];
                  next[idx] = { ...next[idx], icon: e.target.value };
                  updateSection('manufacturing', 'features', next);
                }}
                className="input-field sm:col-span-3"
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>{ic}</option>
                ))}
              </select>
              <div className="flex justify-end gap-1 sm:col-span-2">
                <button
                  type="button"
                  onClick={() =>
                    updateSection('manufacturing', 'features', moveItem(mfgFeatures, idx, -1))
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateSection('manufacturing', 'features', moveItem(mfgFeatures, idx, 1))
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateSection(
                      'manufacturing',
                      'features',
                      mfgFeatures.filter((_, i) => i !== idx)
                    )
                  }
                  className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Section F — Why Choose Us */}
      <SectionCard title="F. Why Choose Us" subtitle="Heading, description, and repeatable benefit pillars">
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Heading"
            value={whyChoose.heading || ''}
            onChange={(e) => updateSection('whyChoose', 'heading', e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Description"
            value={whyChoose.description || ''}
            onChange={(e) => updateSection('whyChoose', 'description', e.target.value)}
            className="input-field"
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-[#64748B]">Benefits List</span>
          <button
            type="button"
            onClick={() =>
              updateSection('whyChoose', 'benefits', [
                ...benefits,
                { title: '', description: '', icon: 'ShieldCheck' },
              ])
            }
            className="btn-outline py-1.5 px-3 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Benefit
          </button>
        </div>
        {benefits.map((b, idx) => (
          <div key={idx} className="grid items-center gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-12">
            <input
              type="text"
              placeholder="Title"
              value={b.title || ''}
              onChange={(e) => {
                const next = [...benefits];
                next[idx] = { ...next[idx], title: e.target.value };
                updateSection('whyChoose', 'benefits', next);
              }}
              className="input-field sm:col-span-3"
            />
            <input
              type="text"
              placeholder="Description"
              value={b.description || ''}
              onChange={(e) => {
                const next = [...benefits];
                next[idx] = { ...next[idx], description: e.target.value };
                updateSection('whyChoose', 'benefits', next);
              }}
              className="input-field sm:col-span-4"
            />
            <select
              value={b.icon || 'ShieldCheck'}
              onChange={(e) => {
                const next = [...benefits];
                next[idx] = { ...next[idx], icon: e.target.value };
                updateSection('whyChoose', 'benefits', next);
              }}
              className="input-field sm:col-span-3"
            >
              {ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>{ic}</option>
              ))}
            </select>
            <div className="flex justify-end gap-1 sm:col-span-2">
              <button
                type="button"
                onClick={() =>
                  updateSection('whyChoose', 'benefits', moveItem(benefits, idx, -1))
                }
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSection('whyChoose', 'benefits', moveItem(benefits, idx, 1))
                }
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSection(
                    'whyChoose',
                    'benefits',
                    benefits.filter((_, i) => i !== idx)
                  )
                }
                className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </SectionCard>

      {/* Section G — Distributor CTA */}
      <SectionCard title="G. Distributor CTA" subtitle="Bottom partnership banner, image, and buttons">
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Badge"
            value={cta.badge || ''}
            onChange={(e) => updateSection('distributorCta', 'badge', e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Heading"
            value={cta.heading || ''}
            onChange={(e) => updateSection('distributorCta', 'heading', e.target.value)}
            className="input-field"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Description"
          value={cta.description || ''}
          onChange={(e) => updateSection('distributorCta', 'description', e.target.value)}
          className="input-field"
        />
        <ImageField
          label="CTA Accent Image"
          url={cta.imageUrl || ''}
          onChange={(url, publicId) =>
            onChange({
              ...aboutPage,
              distributorCta: { ...cta, imageUrl: url, imagePublicId: publicId },
            })
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Primary Button Text"
            value={cta.primaryText || ''}
            onChange={(e) => updateSection('distributorCta', 'primaryText', e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Primary Button URL"
            value={cta.primaryUrl || ''}
            onChange={(e) => updateSection('distributorCta', 'primaryUrl', e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Secondary Button Text"
            value={cta.secondaryText || ''}
            onChange={(e) => updateSection('distributorCta', 'secondaryText', e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Secondary Button URL"
            value={cta.secondaryUrl || ''}
            onChange={(e) => updateSection('distributorCta', 'secondaryUrl', e.target.value)}
            className="input-field"
          />
        </div>
      </SectionCard>
    </div>
  );
}
