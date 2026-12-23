import api from './api';

export const newsletterService = {
  subscribe: (email, extra = {}) => api.post('/newsletter/subscribe', { email, ...extra }),
  unsubscribe: (email) => api.post('/newsletter/unsubscribe', { email }),

  getSubscribers: (params = {}) => api.get('/newsletter/admin', { params }),
  searchSubscribers: (params = {}) => api.get('/newsletter/search', { params }),
  getStats: () => api.get('/newsletter/stats'),
  updateStatus: (id, status) => api.patch(`/newsletter/${id}/status`, { status }),
  deleteSubscriber: (id) => api.delete(`/newsletter/${id}`),
  exportCsv: () => api.get('/newsletter/export', { responseType: 'blob' }),
};
