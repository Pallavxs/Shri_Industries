import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Search, Mail } from 'lucide-react';
import { enquiryService } from '../services/enquiryService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export default function NewsletterManagement() {
  const [subscribers, setSubscribers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const loadSubscribers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await enquiryService.getNewsletterSubscribers({
        search,
        page,
        limit: 20,
      });
      setSubscribers(data.subscribers || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load newsletter subscribers.');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    loadSubscribers();
  }, [loadSubscribers]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const response = await enquiryService.exportNewsletterSubscribers();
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-[#103765]">Newsletter Subscribers</h2>
          <p className="text-sm text-[#64748B]">
            View active newsletter subscribers ({pagination.total}) and export CSV reports.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={exporting || pagination.total === 0}
          className="btn-primary py-2.5"
        >
          <Download className="h-4 w-4" />
          {exporting ? 'Exporting...' : 'Export CSV'}
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search subscriber email..."
          className="input-field pl-10"
        />
      </div>

      {loading ? (
        <LoadingSpinner text="Loading subscribers..." />
      ) : subscribers.length === 0 ? (
        <EmptyState
          title="No subscribers found"
          description="Newsletter subscriptions from the public website will appear here."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F5F8FC] text-xs uppercase text-[#64748B]">
              <tr>
                <th className="px-5 py-3.5">Email Address</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Subscribed On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {subscribers.map((sub) => (
                <tr key={sub._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-semibold text-[#103765]">
                    <span className="inline-flex items-center gap-2">
                      <Mail className="h-4 w-4 text-[#087FC1]" />
                      {sub.email}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      Subscribed
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[#64748B]">
                    {new Date(sub.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
