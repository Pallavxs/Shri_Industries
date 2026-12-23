import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Search, Shield, UserCheck, UserX, Eye, X } from 'lucide-react';
import { enquiryService } from '../services/enquiryService';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';

export default function UsersManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await enquiryService.getUsers({ search, role: roleFilter });
      setUsers(data.users || []);
    } catch {
      toast.error('Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleStatus = async (user) => {
    try {
      const { data } = await enquiryService.toggleUserStatus(user._id, !user.isActive);
      toast.success(data.message);
      if (selectedUser && selectedUser._id === user._id) {
        setSelectedUser(data.user);
      }
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status.');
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

      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="input-field sm:w-44"
        >
          <option value="">All Roles</option>
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : users.length === 0 ? (
          <EmptyState title="No users found" description="Try clearing your search or role filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F5F8FC] text-xs font-bold uppercase text-[#64748B]">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-[#F5F8FC]/60">
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#103765]">{u.name}</p>
                      <p className="text-xs text-[#64748B]">{u.email}</p>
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
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#64748B]">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(u)}
                          className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#103765] hover:bg-[#F5F8FC]"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                            u.isActive
                              ? 'border-red-200 text-red-600 hover:bg-red-50'
                              : 'border-[#43B76A]/40 text-[#43B76A] hover:bg-[#ECFDF5]'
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Details Modal (no sensitive secrets) */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <h3 className="text-lg font-bold text-[#103765]">User Details</h3>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F5F8FC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Name</span>
                <span className="font-bold text-[#103765]">{selectedUser.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Email</span>
                <span className="font-medium text-[#172B3A]">{selectedUser.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Phone</span>
                <span className="font-medium text-[#172B3A]">{selectedUser.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Role</span>
                <span className="font-semibold capitalize text-[#103765]">{selectedUser.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Status</span>
                <span
                  className={`font-semibold ${
                    selectedUser.isActive ? 'text-[#43B76A]' : 'text-red-600'
                  }`}
                >
                  {selectedUser.isActive ? 'Active' : 'Deactivated'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Registered</span>
                <span className="text-[#172B3A]">
                  {new Date(selectedUser.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="btn-outline py-2"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
