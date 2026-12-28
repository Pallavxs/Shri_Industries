import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Users,
  Mail,
  Handshake,
  ArrowRight,
  Plus,
  FileEdit,
  FolderTree,
  RefreshCw,
  Calendar,
} from 'lucide-react';
import { enquiryService } from '../services/enquiryService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';

const statusBadge = (status) => {
  switch (status) {
    case 'Completed':
      return 'bg-[#ECFDF5] text-[#15803D] border-[#43B76A]/40';
    case 'In Progress':
      return 'bg-[#ECFEFF] text-[#087FC1] border-[#16B9D1]/40';
    case 'Contacted':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    default:
      return 'bg-blue-50 text-[#103765] border-blue-200';
  }
};

const statusBarColor = (status) => {
  switch (status) {
    case 'Completed':
      return 'bg-[#43B76A]';
    case 'In Progress':
      return 'bg-[#087FC1]';
    case 'Contacted':
      return 'bg-amber-500';
    default:
      return 'bg-[#103765]';
  }
};

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');
    try {
      const res = await enquiryService.getDashboardStats();
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load dashboard metrics.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(false);
  }, [loadDashboard]);

  if (loading) {
    return <LoadingSpinner text="Loading dashboard metrics..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => loadDashboard(false)} />;
  }

  const stats = data?.stats || {
    totalProducts: 0,
    totalUsers: 0,
    totalContacts: 0,
    totalDistributors: 0,
  };

  const recentCombined = [
    ...(data?.recentContacts || []).map((c) => ({
      id: c._id,
      status: c.status,
      date: c.createdAt,
    })),
    ...(data?.recentDistributors || []).map((d) => ({
      id: d._id,
      status: d.status,
      date: d.createdAt,
    })),
  ];

  const statusCounts = ['New', 'Contacted', 'In Progress', 'Completed'].map((st) => ({
    label: st,
    count: recentCombined.filter((item) => item.status === st).length,
  }));

  const cards = [
    {
      label: 'Total Products',
      value: stats.totalProducts ?? 0,
      icon: Package,
      color: 'bg-[#ECFEFF] text-[#087FC1]',
      to: '/admin/products',
    },
    {
      label: 'Registered Users',
      value: stats.totalUsers ?? 0,
      icon: Users,
      color: 'bg-blue-50 text-[#103765]',
      to: '/admin/users',
    },
    {
      label: 'Contact Enquiries',
      value: stats.totalContacts ?? 0,
      icon: Mail,
      color: 'bg-[#ECFDF5] text-[#15803D]',
      to: '/admin/enquiries/contact',
    },
    {
      label: 'Distributor Enquiries',
      value: stats.totalDistributors ?? 0,
      icon: Handshake,
      color: 'bg-amber-50 text-amber-700',
      to: '/admin/enquiries/distributor',
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-extrabold text-[#103765]">
            Dashboard Overview
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Live summary of Shri Industries products, users, and incoming enquiries.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
            className="btn-outline px-4 py-2 text-xs sm:text-sm"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <Link to="/admin/products/new" className="btn-primary px-4 py-2 text-xs sm:text-sm">
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
          <Link to="/admin/content" className="btn-outline px-4 py-2 text-xs sm:text-sm">
            <FileEdit className="h-4 w-4" />
            Edit Site Content
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 sm:gap-5 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, color, to }) => (
          <Link
            key={label}
            to={to}
            className="card-surface group p-4 transition-all hover:-translate-y-0.5 hover:border-[#087FC1]/40 hover:shadow-elevated sm:p-6"
          >
            <div className="flex items-center justify-between">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-[#64748B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#087FC1]" />
            </div>
            <p className="mt-4 font-heading text-2xl font-extrabold text-[#103765] sm:text-3xl">
              {value}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#64748B] sm:text-sm">{label}</p>
          </Link>
        ))}
      </div>

      {/* Analytics & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#103765]">
                Enquiry Status Overview
              </h3>
              <p className="text-xs text-[#64748B]">
                Breakdown of latest incoming contact &amp; distributor enquiries ({recentCombined.length}{' '}
                total shown)
              </p>
            </div>
          </div>

          {recentCombined.length === 0 ? (
            <p className="mt-6 rounded-xl bg-[#F5F8FC] py-8 text-center text-sm text-[#64748B]">
              No enquiries recorded yet. Status distribution will appear automatically when enquiries
              arrive.
            </p>
          ) : (
            <div className="mt-5 space-y-3.5">
              {statusCounts.map((item) => {
                const pct =
                  recentCombined.length > 0
                    ? Math.round((item.count / recentCombined.length) * 100)
                    : 0;
                return (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-[#172B3A]">
                      <span>{item.label}</span>
                      <span>
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F5F8FC]">
                      <div
                        className={`h-full rounded-full transition-all ${statusBarColor(item.label)}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card-surface flex flex-col justify-between p-5 sm:p-6">
          <div>
            <h3 className="font-heading text-lg font-bold text-[#103765]">Quick Actions</h3>
            <p className="text-xs text-[#64748B]">
              Jump directly to common catalog and enquiry workflows.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Link
                to="/admin/products/new"
                className="flex min-h-[48px] items-center gap-3 rounded-xl border border-[#E2E8F0] p-3.5 transition-colors hover:border-[#087FC1] hover:bg-[#F5F8FC]"
              >
                <Package className="h-5 w-5 shrink-0 text-[#087FC1]" />
                <span className="text-sm font-semibold text-[#103765]">New Product</span>
              </Link>
              <Link
                to="/admin/categories"
                className="flex min-h-[48px] items-center gap-3 rounded-xl border border-[#E2E8F0] p-3.5 transition-colors hover:border-[#087FC1] hover:bg-[#F5F8FC]"
              >
                <FolderTree className="h-5 w-5 shrink-0 text-[#16B9D1]" />
                <span className="text-sm font-semibold text-[#103765]">Manage Categories</span>
              </Link>
              <Link
                to="/admin/enquiries/contact"
                className="flex min-h-[48px] items-center gap-3 rounded-xl border border-[#E2E8F0] p-3.5 transition-colors hover:border-[#087FC1] hover:bg-[#F5F8FC]"
              >
                <Mail className="h-5 w-5 shrink-0 text-[#43B76A]" />
                <span className="text-sm font-semibold text-[#103765]">Contact Enquiries</span>
              </Link>
              <Link
                to="/admin/enquiries/distributor"
                className="flex min-h-[48px] items-center gap-3 rounded-xl border border-[#E2E8F0] p-3.5 transition-colors hover:border-[#087FC1] hover:bg-[#F5F8FC]"
              >
                <Handshake className="h-5 w-5 shrink-0 text-amber-600" />
                <span className="text-sm font-semibold text-[#103765]">Distributor Leads</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Enquiries */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold text-[#103765]">
              Recent Contact Enquiries
            </h3>
            <Link
              to="/admin/enquiries/contact"
              className="text-xs font-bold text-[#087FC1] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {data?.recentContacts?.length > 0 ? (
              data.recentContacts.map((item) => (
                <Link
                  key={item._id}
                  to={`/admin/enquiries/contact?id=${encodeURIComponent(item._id)}`}
                  className="-mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-[#F5F8FC]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#103765]">{item.name}</p>
                    <p className="truncate text-xs text-[#64748B]">
                      {item.subject} &bull;{' '}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="inline h-3 w-3" />
                        {formatDate(item.createdAt)}
                      </span>
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </Link>
              ))
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-[#64748B]">No contact enquiries yet.</p>
                <Link
                  to="/admin/enquiries/contact"
                  className="mt-2 inline-block text-xs font-bold text-[#087FC1] hover:underline"
                >
                  Open Contact Enquiries
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="card-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold text-[#103765]">
              Recent Distributor Applications
            </h3>
            <Link
              to="/admin/enquiries/distributor"
              className="text-xs font-bold text-[#087FC1] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {data?.recentDistributors?.length > 0 ? (
              data.recentDistributors.map((item) => (
                <Link
                  key={item._id}
                  to={`/admin/enquiries/distributor?id=${encodeURIComponent(item._id)}`}
                  className="-mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-[#F5F8FC]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#103765]">
                      {item.businessName}
                    </p>
                    <p className="truncate text-xs text-[#64748B]">
                      {item.fullName} &bull; {item.city}, {item.state} &bull;{' '}
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </Link>
              ))
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-[#64748B]">No distributor applications yet.</p>
                <Link
                  to="/admin/enquiries/distributor"
                  className="mt-2 inline-block text-xs font-bold text-[#087FC1] hover:underline"
                >
                  Open Distributor Enquiries
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
