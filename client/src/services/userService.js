import api from './api';

export const userService = {
  // Authenticated User Profile
  getMyProfile: () => api.get('/users/me'),
  updateMyProfile: (data) => api.patch('/users/me', data),
  uploadProfilePicture: (formData, onUploadProgress) =>
    api.patch('/users/profile-picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    }),
  removeProfilePicture: () => api.delete('/users/profile-picture'),
  uploadMyAvatar: (formData, onUploadProgress) =>
    api.patch('/users/profile-picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    }),
  getMyEnquiries: (params = {}) => api.get('/users/me/enquiries', { params }),
  getMyActivity: () => api.get('/users/me/activity'),
  updateMyPreferences: (data) => api.patch('/users/me/preferences', data),
  requestDeactivation: (reason) => api.post('/users/me/deactivation-request', { reason }),

  // Admin User Management
  getUsers: (params = {}) => api.get('/users/admin', { params }),
  getUserStats: () => api.get('/users/admin/stats'),
  getUserById: (id) => api.get(`/users/admin/${id}`),
  toggleUserStatus: (id, isActive) => api.patch(`/users/admin/${id}/status`, { isActive }),
};
