import api from './api';

export const faqService = {
  getPublicFaqs: (params = {}) => api.get('/faqs', { params }),

  getAdminFaqs: (params = {}) => api.get('/faqs/admin', { params }),
  getFaqById: (id) => api.get(`/faqs/admin/${id}`),
  createFaq: (data) => api.post('/faqs/admin', data),
  updateFaq: (id, data) => api.patch(`/faqs/admin/${id}`, data),
  toggleStatus: (id, isPublished) => api.patch(`/faqs/admin/${id}/status`, { isPublished }),
  deleteFaq: (id) => api.delete(`/faqs/admin/${id}`),
};
