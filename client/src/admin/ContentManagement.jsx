import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Save, Plus, Trash2, ExternalLink } from 'lucide-react';
import { enquiryService } from '../services/enquiryService';
import { setSiteContent } from '../redux/slices/contentSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const tabs = [
  { id: 'homepage', label: 'Homepage' },
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact Information' },
  { id: 'social', label: 'Social Media' },
  { id: 'stats', label: 'Business Statistics' },
  { id: 'testimonials', label: 'Testimonials' },
];

export default function ContentManagement() {
  const dispatch = useDispatch();
  const siteContent = useSelector((state) => state.content.data);
  const [form, setForm] = useState(null);
  const [activeTab, setActiveTab] = useState('homepage');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (siteContent) {
      setForm(JSON.parse(JSON.stringify(siteContent)));
    } else {
      enquiryService.getSiteContent().then(({ data }) => {
        dispatch(setSiteContent(data.content));
        setForm(JSON.parse(JSON.stringify(data.content)));
      });
    }
  }, [siteContent, dispatch]);

  if (!form) {
    return <LoadingSpinner text="Loading site content..." />;
  }

  const updateNested = (section, field, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await enquiryService.updateSiteContent({
        hero: form.hero,
        company: form.company,
        contact: form.contact,
        socialLinks: form.socialLinks,
        statistics: form.statistics,
        testimonials: form.testimonials,
        whyChoose: form.whyChoose,
        homepageConfig: form.homepageConfig,
      });
      dispatch(setSiteContent(data.content));
      toast.success('Website content updated successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update website content.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-[#103765]">Website Content Management</h2>
          <p className="text-sm text-[#64748B]">
            Update public website copy, hero banners, company details, stats, and testimonials.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/" target="_blank" className="btn-outline py-2.5">
            <ExternalLink className="h-4 w-4" />
            Preview Website
          </Link>
          <button type="submit" disabled={saving} className="btn-primary py-2.5">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* CMS Tabs */}
      <div className="card-surface overflow-hidden">
        <div className="flex overflow-x-auto border-b border-[#E2E8F0] px-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 border-b-2 px-4 py-3.5 text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'border-[#087FC1] text-[#103765]'
                  : 'border-transparent text-[#64748B] hover:text-[#103765]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'homepage' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    Main Headline
                  </label>
                  <input
                    type="text"
                    value={form.hero?.headline || ''}
                    onChange={(e) => updateNested('hero', 'headline', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    Badge Text
                  </label>
                  <input
                    type="text"
                    value={form.hero?.badgeText || ''}
                    onChange={(e) => updateNested('hero', 'badgeText', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                  Supporting Text
                </label>
                <textarea
                  rows={2}
                  value={form.hero?.subtext || ''}
                  onChange={(e) => updateNested('hero', 'subtext', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                  Hero Image URL (optional — leave blank for default product showcase)
                </label>
                <input
                  type="text"
                  value={form.hero?.imageUrl || ''}
                  onChange={(e) => updateNested('hero', 'imageUrl', e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="border-t border-[#E2E8F0] pt-4">
                <h3 className="text-sm font-bold text-[#103765]">Homepage Section Controls</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    ['trustStats', 'Trust Statistics'],
                    ['categories', 'Product Categories'],
                    ['featuredProducts', 'Best-Selling Products'],
                    ['showcase', 'Featured Product Showcase'],
                    ['whyChoose', 'Why Choose Us'],
                    ['manufacturing', 'Manufacturing Excellence'],
                    ['testimonials', 'Customer Testimonials'],
                    ['distributorCta', 'Distributor CTA'],
                    ['faq', 'FAQ Section'],
                    ['newsletter', 'Newsletter Subscription'],
                  ].map(([key, label]) => {
                    const checked =
                      form.homepageConfig?.sectionVisibility?.[key] !== false;
                    return (
                      <label
                        key={key}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#103765]"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              homepageConfig: {
                                ...(prev.homepageConfig || {}),
                                sectionVisibility: {
                                  ...(prev.homepageConfig?.sectionVisibility || {}),
                                  [key]: e.target.checked,
                                },
                              },
                            }))
                          }
                        />
                        {label}
                      </label>
                    );
                  })}
                </div>

                <div className="mt-4 max-w-xs">
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    Homepage Featured Product Limit
                  </label>
                  <input
                    type="number"
                    min={4}
                    max={12}
                    value={form.homepageConfig?.featuredProductLimit ?? 4}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        homepageConfig: {
                          ...(prev.homepageConfig || {}),
                          featuredProductLimit: Number(e.target.value),
                        },
                      }))
                    }
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                  Company Introduction
                </label>
                <textarea
                  rows={3}
                  value={form.company?.introduction || ''}
                  onChange={(e) => updateNested('company', 'introduction', e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    Vision
                  </label>
                  <textarea
                    rows={3}
                    value={form.company?.vision || ''}
                    onChange={(e) => updateNested('company', 'vision', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    Mission
                  </label>
                  <textarea
                    rows={3}
                    value={form.company?.mission || ''}
                    onChange={(e) => updateNested('company', 'mission', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    Manufacturing Capabilities
                  </label>
                  <textarea
                    rows={3}
                    value={form.company?.manufacturingCapabilities || ''}
                    onChange={(e) =>
                      updateNested('company', 'manufacturingCapabilities', e.target.value)
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    Quality Commitment
                  </label>
                  <textarea
                    rows={3}
                    value={form.company?.qualityCommitment || ''}
                    onChange={(e) => updateNested('company', 'qualityCommitment', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                  Brand Journey
                </label>
                <textarea
                  rows={3}
                  value={form.company?.brandJourney || ''}
                  onChange={(e) => updateNested('company', 'brandJourney', e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="space-y-3 border-t border-[#E2E8F0] pt-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase text-[#64748B]">
                    Company Core Values
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateNested('company', 'values', [
                        ...(form.company?.values || []),
                        { title: '', description: '' },
                      ])
                    }
                    className="btn-outline py-1.5 px-3 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Value
                  </button>
                </div>
                {(form.company?.values || []).map((val, idx) => (
                  <div key={idx} className="grid items-start gap-3 sm:grid-cols-5">
                    <input
                      type="text"
                      placeholder="Value Title"
                      value={val.title}
                      onChange={(e) => {
                        const updated = [...form.company.values];
                        updated[idx].title = e.target.value;
                        updateNested('company', 'values', updated);
                      }}
                      className="input-field sm:col-span-2"
                    />
                    <input
                      type="text"
                      placeholder="Value Description"
                      value={val.description}
                      onChange={(e) => {
                        const updated = [...form.company.values];
                        updated[idx].description = e.target.value;
                        updateNested('company', 'values', updated);
                      }}
                      className="input-field sm:col-span-2"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateNested(
                          'company',
                          'values',
                          form.company.values.filter((_, i) => i !== idx)
                        )
                      }
                      className="justify-self-start rounded-lg border border-red-200 p-2.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.contact?.email || ''}
                    onChange={(e) => updateNested('contact', 'email', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={form.contact?.phone || ''}
                    onChange={(e) => updateNested('contact', 'phone', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    Business Hours
                  </label>
                  <input
                    type="text"
                    value={form.contact?.businessHours || ''}
                    onChange={(e) => updateNested('contact', 'businessHours', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    Business Address
                  </label>
                  <input
                    type="text"
                    value={form.contact?.address || ''}
                    onChange={(e) => updateNested('contact', 'address', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    Google Maps Embed URL
                  </label>
                  <input
                    type="text"
                    value={form.contact?.mapEmbedUrl || ''}
                    onChange={(e) => updateNested('contact', 'mapEmbedUrl', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'social' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {['facebook', 'instagram', 'linkedin', 'youtube'].map((platform) => (
                <div key={platform}>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                    {platform} URL
                  </label>
                  <input
                    type="url"
                    value={form.socialLinks?.[platform] || ''}
                    onChange={(e) => updateNested('socialLinks', platform, e.target.value)}
                    placeholder={`https://${platform}.com/...`}
                    className="input-field"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#64748B]">
                  Verified company figures displayed on the homepage.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      statistics: [
                        ...(prev.statistics || []),
                        { label: '', value: '', isEnabled: true },
                      ],
                    }))
                  }
                  className="btn-outline py-2 text-xs"
                >
                  <Plus className="h-4 w-4" />
                  Add Stat
                </button>
              </div>
              {(form.statistics || []).map((stat, idx) => (
                <div key={idx} className="grid items-center gap-3 sm:grid-cols-6">
                  <input
                    type="text"
                    placeholder="Value (e.g., 50+)"
                    value={stat.value}
                    onChange={(e) => {
                      const updated = [...form.statistics];
                      updated[idx].value = e.target.value;
                      setForm({ ...form, statistics: updated });
                    }}
                    className="input-field sm:col-span-2"
                  />
                  <input
                    type="text"
                    placeholder="Label (e.g., Distribution Partners)"
                    value={stat.label}
                    onChange={(e) => {
                      const updated = [...form.statistics];
                      updated[idx].label = e.target.value;
                      setForm({ ...form, statistics: updated });
                    }}
                    className="input-field sm:col-span-2"
                  />
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#103765]">
                    <input
                      type="checkbox"
                      checked={stat.isEnabled !== false}
                      onChange={(e) => {
                        const updated = [...form.statistics];
                        updated[idx].isEnabled = e.target.checked;
                        setForm({ ...form, statistics: updated });
                      }}
                    />
                    Enabled
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        statistics: form.statistics.filter((_, i) => i !== idx),
                      })
                    }
                    className="justify-self-start rounded-lg border border-red-200 p-2.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'testimonials' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#64748B]">
                  Verified partner &amp; customer quotes displayed on the homepage.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      testimonials: [
                        ...(prev.testimonials || []),
                        { name: '', role: '', quote: '' },
                      ],
                    }))
                  }
                  className="btn-outline py-2 text-xs"
                >
                  <Plus className="h-4 w-4" />
                  Add Testimonial
                </button>
              </div>
              {(form.testimonials || []).map((item, idx) => (
                <div key={idx} className="space-y-3 rounded-xl border border-[#E2E8F0] p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Customer / Partner Name"
                      value={item.name}
                      onChange={(e) => {
                        const updated = [...form.testimonials];
                        updated[idx].name = e.target.value;
                        setForm({ ...form, testimonials: updated });
                      }}
                      className="input-field"
                    />
                    <input
                      type="text"
                      placeholder="Role / City (optional)"
                      value={item.role}
                      onChange={(e) => {
                        const updated = [...form.testimonials];
                        updated[idx].role = e.target.value;
                        setForm({ ...form, testimonials: updated });
                      }}
                      className="input-field"
                    />
                  </div>
                  <div className="flex items-start gap-3">
                    <textarea
                      rows={2}
                      placeholder="Quote..."
                      value={item.quote}
                      onChange={(e) => {
                        const updated = [...form.testimonials];
                        updated[idx].quote = e.target.value;
                        setForm({ ...form, testimonials: updated });
                      }}
                      className="input-field flex-1"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          testimonials: form.testimonials.filter((_, i) => i !== idx),
                        })
                      }
                      className="rounded-lg border border-red-200 p-2.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
