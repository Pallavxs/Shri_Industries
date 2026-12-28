import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Trash2, Eye, X } from 'lucide-react';
import { enquiryService } from '../services/enquiryService';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';

const statuses = ['New', 'Contacted', 'In Progress', 'Completed'];

export default function DistributorEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [searchParams] = useSearchParams();
  const focusId = searchParams.get('id') || '';

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await enquiryService.getDistributors({ search, status: statusFilter });
      const list = data.enquiries || [];
      setEnquiries(list);
      if (focusId) {
        const match = list.find((item) => item._id === focusId);
        if (match) setSelected(match);
      }
    } catch {
      toast.error('Failed to load distributor enquiries.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, focusId]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const handleStatusChange = async (id, status) => {
    try {
      const { data } = await enquiryService.updateDistributorStatus(id, status);
      toast.success('Distributor status updated.');
      if (selected && selected._id === id) setSelected(data.enquiry);
      loadEnquiries();
    } catch {
      toast.error('Failed to update status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this distributor enquiry?')) return;
    try {
      await enquiryService.deleteDistributor(id);
      toast.success('Distributor enquiry deleted.');
      if (selected && selected._id === id) setSelected(null);
      loadEnquiries();
    } catch {
      toast.error('Failed to delete enquiry.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#103765]">Distributor Enquiries</h2>
        <p className="text-sm text-[#64748B]">
          Manage partnership applications from dealers, wholesalers, and regional stockists.
        </p>
      </div>

      <div className="card-surface flex flex-col gap-4 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by business name, applicant, city, or state..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:w-48"
        >
          <option value="">All Statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : enquiries.length === 0 ? (
          <EmptyState
            title="No distributor enquiries found"
            description="Distributor applications submitted through the website will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F5F8FC] text-xs font-bold uppercase text-[#64748B]">
                <tr>
                  <th className="px-5 py-3.5">Applicant &amp; Business</th>
                  <th className="px-5 py-3.5">Location &amp; Type</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {enquiries.map((item) => (
                  <tr key={item._id} className="hover:bg-[#F5F8FC]/60">
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#103765]">{item.businessName}</p>
                      <p className="text-xs font-medium text-[#172B3A]">{item.fullName}</p>
                      <p className="text-xs text-[#64748B]">{item.phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#172B3A]">
                        {item.city}, {item.state}
                      </p>
                      <span className="mt-1 inline-block rounded-md bg-[#ECFEFF] px-2 py-0.5 text-xs font-medium text-[#087FC1]">
                        {item.businessType}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-[#64748B]">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item._id, e.target.value)}
                        className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#103765]"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="rounded-lg border border-[#E2E8F0] p-2 text-[#103765] hover:bg-[#F5F8FC]"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item._id)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slide-Over Application Details Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-elevated">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h3 className="text-lg font-bold text-[#103765]">Application Details</h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F5F8FC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto p-6 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase text-[#64748B]">Business</p>
                <p className="mt-1 text-base font-bold text-[#103765]">{selected.businessName}</p>
                <span className="mt-1 inline-block rounded-md bg-[#ECFEFF] px-2.5 py-0.5 text-xs font-semibold text-[#087FC1]">
                  {selected.businessType}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-[#64748B]">Applicant</p>
                  <p className="mt-1 font-semibold text-[#172B3A]">{selected.fullName}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-[#64748B]">Location</p>
                  <p className="mt-1 font-semibold text-[#172B3A]">
                    {selected.city}, {selected.state}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-[#64748B]">Contact</p>
                <p className="mt-1 text-[#172B3A]">{selected.email}</p>
                <p className="text-[#64748B]">{selected.phone}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-[#64748B]">Coverage &amp; Notes</p>
                <div className="mt-1.5 rounded-xl border border-[#E2E8F0] bg-[#F5F8FC] p-4 whitespace-pre-line text-[#172B3A]">
                  {selected.message || 'No additional notes provided.'}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-[#64748B]">
                  Update Application Status
                </label>
                <select
                  value={selected.status}
                  onChange={(e) => handleStatusChange(selected._id, e.target.value)}
                  className="input-field"
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-between border-t border-[#E2E8F0] px-6 py-4">
              <button
                type="button"
                onClick={() => handleDelete(selected._id)}
                className="rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                Delete Application
              </button>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="btn-primary py-2"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
