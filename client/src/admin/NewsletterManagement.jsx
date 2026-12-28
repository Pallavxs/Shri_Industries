import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Download, Search, Mail, Trash2, CheckCircle2, Ban, Users, Eye, EyeOff } from 'lucide-react';
import { newsletterService } from '../services/newsletterService';
import { enquiryService } from '../services/enquiryService';
import { setSiteContent } from '../redux/slices/contentSlice';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';

export default function NewsletterManagement() {
  const dispatch = useDispatch();
  const siteContent = useSelector((state) => state.content.data);
  const newsletterEnabled = siteContent?.homepageConfig?.sectionVisibility?.newsletter !== false;

  const [subscribers, setSubscribers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    subscribed: 0,
    unsubscribed: 0,
    newThisMonth: 0,
  });
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [togglingFeature, setTogglingFeature] = useState(false);

  const loadSubscribers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listRes, statsRes] = await Promise.all([
        search.trim()
          ? newsletterService.searchSubscribers({
              q: search.trim(),
              status: statusFilter,
              page,
              limit: 20,
            })
          : newsletterService.getSubscribers({
              status: statusFilter,
              page,
              limit: 20,
            }),
        newsletterService.getStats(),
      ]);

      setSubscribers(listRes.data.subscribers || []);
      setPagination(listRes.data.pagination || { total: 0, page: 1, pages: 1 });
      if (statsRes.data?.stats) {
        setStats(statsRes.data.stats);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load newsletter subscribers.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    loadSubscribers();
  }, [loadSubscribers]);

  const handleToggleStatus = async (sub) => {
    const nextStatus = sub.status === 'unsubscribed' ? 'subscribed' : 'unsubscribed';
    try {
      const { data } = await newsletterService.updateStatus(sub._id, nextStatus);
      toast.success(data.message);
      loadSubscribers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update subscriber status.');
    }
  };

  const handleDelete = async (sub) => {
    if (!window.confirm(`Delete subscriber ${sub.email}?`)) return;
    try {
      const { data } = await newsletterService.deleteSubscriber(sub._id);
      toast.success(data.message);
      loadSubscribers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete subscriber.');
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const response = await newsletterService.exportCsv();
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'shri-industries-subscribers.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Subscriber list exported.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to export subscribers.');
    } finally {
      setExporting(false);
    }
  };

  const handleToggleNewsletterFeature = async () => {
    setTogglingFeature(true);
    try {
      const nextState = !newsletterEnabled;
      const { data } = await enquiryService.updateSiteContent({
        homepageConfig: {
          ...(siteContent?.homepageConfig || {}),
          sectionVisibility: {
            ...(siteContent?.homepageConfig?.sectionVisibility || {}),
            newsletter: nextState,
          },
        },
      });
      dispatch(setSiteContent(data.content));
      toast.success(
        nextState
          ? 'Public newsletter section enabled.'
          : 'Public newsletter section disabled.'
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update newsletter visibility.');
    } finally {
      setTogglingFeature(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl font-extrabold text-[#103765]">Newsletter Subscribers</h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                newsletterEnabled
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              {newsletterEnabled ? 'Public Section Enabled' : 'Public Section Disabled'}
            </span>
          </div>
          <p className="text-sm text-[#64748B]">
            Manage newsletter subscribers, toggle public visibility, and export CSV reports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={togglingFeature}
            onClick={handleToggleNewsletterFeature}
            className={
              newsletterEnabled
                ? 'inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-50'
                : 'inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:opacity-50'
            }
          >
            {newsletterEnabled ? (
              <>
                <EyeOff className="h-4 w-4" />
                {togglingFeature ? 'Updating...' : 'Disable Newsletter'}
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" />
                {togglingFeature ? 'Updating...' : 'Enable Newsletter'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting || stats.total === 0}
            className="btn-primary py-2.5"
          >
            <Download className="h-4 w-4" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Subscribers', value: stats.total, icon: Users, tone: 'bg-blue-50 text-[#087FC1]' },
          {
            label: 'Active Subscribers',
            value: stats.subscribed,
            icon: CheckCircle2,
            tone: 'bg-emerald-50 text-emerald-600',
          },
          {
            label: 'Unsubscribed',
            value: stats.unsubscribed,
            icon: Ban,
            tone: 'bg-amber-50 text-amber-600',
          },
          {
            label: 'New This Month',
            value: stats.newThisMonth,
            icon: Mail,
            tone: 'bg-slate-100 text-[#103765]',
          },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="card-surface flex items-center gap-3.5 p-4">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#64748B]">{label}</p>
              <p className="text-xl font-extrabold text-[#103765]">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search & Status Filter */}
      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by email or name..."
            className="input-field pl-10"
          />
        </div>
        <select
          aria-label="Filter by subscription status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input-field sm:w-48"
        >
          <option value="">All Statuses</option>
          <option value="subscribed">Subscribed</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : error ? (
          <div className="p-6">
            <ErrorState message={error} onRetry={loadSubscribers} />
          </div>
        ) : subscribers.length === 0 ? (
          <EmptyState
            title="No subscribers found"
            description="Newsletter subscriptions from the public website will appear here."
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F5F8FC] text-xs uppercase text-[#64748B]">
                  <tr>
                    <th className="px-5 py-3.5">Email Address</th>
                    <th className="px-5 py-3.5">Source</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Subscribed On</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {subscribers.map((sub) => {
                    const isActive = sub.status !== 'unsubscribed';
                    return (
                      <tr key={sub._id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5 font-semibold text-[#103765]">
                          <span className="inline-flex items-center gap-2">
                            <Mail className="h-4 w-4 text-[#087FC1]" />
                            {sub.email}
                          </span>
                          {sub.name && (
                            <p className="ml-6 text-xs font-normal text-[#64748B]">{sub.name}</p>
                          )}
                        </td>
                        <td className="px-5 py-3.5 capitalize text-[#64748B]">
                          {sub.source || 'website'}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {isActive ? 'Subscribed' : 'Unsubscribed'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-[#64748B]">
                          {new Date(sub.subscribedAt || sub.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(sub)}
                              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#103765] hover:bg-slate-50"
                            >
                              {isActive ? 'Unsubscribe' : 'Reactivate'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(sub)}
                              aria-label={`Delete ${sub.email}`}
                              className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-[#E2E8F0] md:hidden">
              {subscribers.map((sub) => {
                const isActive = sub.status !== 'unsubscribed';
                return (
                  <div key={sub._id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#103765]">{sub.email}</p>
                        {sub.name && <p className="text-xs text-[#64748B]">{sub.name}</p>}
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {isActive ? 'Subscribed' : 'Unsubscribed'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#64748B]">
                      <span className="capitalize">Source: {sub.source || 'website'}</span>
                      <span>
                        {new Date(sub.subscribedAt || sub.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(sub)}
                        className="btn-outline flex-1 justify-center py-2 text-xs"
                      >
                        {isActive ? 'Unsubscribe' : 'Reactivate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(sub)}
                        className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {pagination.pages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#64748B]">
          <span>
            Page {pagination.page} of {pagination.pages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="btn-outline px-3 py-1.5 text-xs disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.pages}
              onClick={() => setPage((p) => p + 1)}
              className="btn-outline px-3 py-1.5 text-xs disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
