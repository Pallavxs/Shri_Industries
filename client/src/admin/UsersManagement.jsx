import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  Search,
  Shield,
  UserCheck,
  UserX,
  Eye,
  X,
  Users,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { userService } from '../services/userService';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import UserAvatar from '../components/common/UserAvatar';

export default function UsersManagement() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, admins: 0 });
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [confirmUser, setConfirmUser] = useState(null);
  const [updatingId, setUpdatingId] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [usersRes, statsRes] = await Promise.all([
        userService.getUsers({
          search,
          role: roleFilter,
          status: statusFilter,
          sort,
          page,
          limit: 15,
        }),
        userService.getUserStats(),
      ]);
      setUsers(usersRes.data.users || []);
      setPagination(usersRes.data.pagination || { total: 0, page: 1, pages: 1 });
      if (statsRes.data?.stats) {
        setStats(statsRes.data.stats);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load users.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter, sort, page]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleConfirmToggle = async () => {
    if (!confirmUser) return;
    setUpdatingId(confirmUser._id);
    try {
      const { data } = await userService.toggleUserStatus(
        confirmUser._id,
        !confirmUser.isActive
      );
      toast.success(data.message);
      if (selectedUser && selectedUser._id === confirmUser._id) {
        setSelectedUser(data.user);
      }
      setConfirmUser(null);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status.');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#103765]">User Management</h2>
        <p className="text-sm text-[#64748B]">
          View registered customer and administrator accounts and manage access status.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Users', value: stats.total, icon: Users, tone: 'bg-blue-50 text-[#087FC1]' },
          {
            label: 'Active Users',
            value: stats.active,
            icon: CheckCircle2,
            tone: 'bg-emerald-50 text-emerald-600',
          },
          {
            label: 'Inactive Users',
            value: stats.inactive,
            icon: UserX,
            tone: 'bg-red-50 text-red-600',
          },
          {
            label: 'Administrators',
            value: stats.admins,
            icon: Shield,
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

      {/* Search & Filters */}
      <div className="card-surface grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, phone..."
            className="input-field pl-10"
          />
        </div>
        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="">All Roles</option>
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
        </select>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          aria-label="Sort users"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* Users List */}
      <div className="card-surface overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : error ? (
          <div className="p-6">
            <ErrorState message={error} onRetry={loadUsers} />
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            title="No users found"
            description="Try clearing your search or status/role filters."
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F5F8FC] text-xs font-bold uppercase text-[#64748B]">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Phone</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Joined Date</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-[#F5F8FC]/60">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar user={u} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#103765]">{u.name}</p>
                            <p className="truncate text-xs text-[#64748B]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#64748B]">{u.phone}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            u.role === 'admin'
                              ? 'bg-[#103765] text-white'
                              : 'bg-slate-100 text-[#172B3A]'
                          }`}
                        >
                          {u.role === 'admin' && <Shield className="h-3 w-3" />}
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.isActive
                              ? 'bg-[#ECFDF5] text-[#43B76A]'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-[#64748B]">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            className="rounded-lg border border-[#E2E8F0] p-2 text-[#103765] hover:bg-slate-50"
                            title="View details"
                            aria-label={`View details for ${u.name}`}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmUser(u)}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                              u.isActive
                                ? 'border-red-200 text-red-600 hover:bg-red-50'
                                : 'border-emerald-200 text-[#43B76A] hover:bg-emerald-50'
                            }`}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-[#E2E8F0] md:hidden">
              {users.map((u) => (
                <div key={u._id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <UserAvatar user={u} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#103765]">{u.name}</p>
                        <p className="truncate text-xs text-[#64748B]">{u.email}</p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        u.isActive
                          ? 'bg-[#ECFDF5] text-[#43B76A]'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F5F8FC] p-3 text-xs">
                    <div>
                      <span className="text-[#64748B]">Phone: </span>
                      <span className="font-semibold text-[#172B3A]">{u.phone}</span>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Role: </span>
                      <span className="font-semibold capitalize text-[#103765]">{u.role}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[#64748B]">Joined: </span>
                      <span className="font-semibold text-[#172B3A]">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedUser(u)}
                      className="btn-outline flex-1 justify-center py-2 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmUser(u)}
                      className={`flex flex-1 items-center justify-center gap-1 rounded-full border py-2 text-xs font-semibold ${
                        u.isActive
                          ? 'border-red-200 text-red-600 hover:bg-red-50'
                          : 'border-emerald-200 text-[#43B76A] hover:bg-emerald-50'
                      }`}
                    >
                      {u.isActive ? (
                        <>
                          <UserX className="h-3.5 w-3.5" /> Deactivate
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-3.5 w-3.5" /> Activate
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#64748B]">
          <span>
            Page {pagination.page} of {pagination.pages} ({pagination.total} users)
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

      {/* User Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#103765]/40 p-4 backdrop-blur-sm">
          <div className="card-surface w-full max-w-md p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <h3 className="text-lg font-extrabold text-[#103765]">User Details</h3>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
              <UserAvatar user={selectedUser} size="lg" />
              <div className="min-w-0">
                <p className="truncate font-bold text-[#103765]">{selectedUser.name}</p>
                <p className="truncate text-xs text-[#64748B]">{selectedUser.email}</p>
              </div>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Full Name</span>
                <span className="font-semibold text-[#103765]">{selectedUser.name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Email</span>
                <span className="break-all font-semibold">{selectedUser.email}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Phone</span>
                <span className="font-semibold">{selectedUser.phone}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Role</span>
                <span className="font-semibold capitalize">{selectedUser.role}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Status</span>
                <span
                  className={`font-semibold ${
                    selectedUser.isActive ? 'text-[#43B76A]' : 'text-red-600'
                  }`}
                >
                  {selectedUser.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Joined</span>
                <span className="font-semibold">
                  {new Date(selectedUser.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmUser(selectedUser)}
                className={selectedUser.isActive ? 'btn-danger' : 'btn-primary'}
              >
                {selectedUser.isActive ? (
                  <>
                    <UserX className="h-4 w-4" /> Deactivate Account
                  </>
                ) : (
                  <>
                    <UserCheck className="h-4 w-4" /> Activate Account
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Confirmation Modal */}
      {confirmUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#103765]/50 p-4 backdrop-blur-sm">
          <div className="card-surface w-full max-w-sm p-6 shadow-elevated">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#103765]">
                  {confirmUser.isActive ? 'Deactivate User Account?' : 'Activate User Account?'}
                </h3>
                <p className="mt-1 text-xs text-[#64748B]">
                  {confirmUser.isActive
                    ? `Deactivating ${confirmUser.name} will prevent them from signing in until reactivated.`
                    : `Activating ${confirmUser.name} will restore their account access.`}
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmUser(null)}
                className="btn-outline px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updatingId === confirmUser._id}
                onClick={handleConfirmToggle}
                className={confirmUser.isActive ? 'btn-danger py-2 text-xs' : 'btn-primary py-2 text-xs'}
              >
                {updatingId === confirmUser._id
                  ? 'Updating...'
                  : confirmUser.isActive
                  ? 'Confirm Deactivate'
                  : 'Confirm Activate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
