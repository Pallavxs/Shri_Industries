import api from './api';

export const enquiryService = {
  submitContact: (data) => api.post('/contact', data),
  submitDistributor: (data) => api.post('/distributor', data),
  subscribeNewsletter: (email) => api.post('/newsletter/subscribe', { email }),

  getSiteContent: () => api.get('/content'),
  updateSiteContent: (data) => api.patch('/content', data),
  uploadContentImage: (formData) =>
    api.post('/content/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getDashboardStats: () => api.get('/admin/dashboard'),
  getUsers: (params = {}) => api.get('/admin/users', { params }),
  toggleUserStatus: (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive }),

  getContacts: (params = {}) => api.get('/contact', { params }),
  updateContactStatus: (id, status) => api.patch(`/contact/${id}/status`, { status }),
  deleteContact: (id) => api.delete(`/contact/${id}`),

  getDistributors: (params = {}) => api.get('/distributor', { params }),
  updateDistributorStatus: (id, status) => api.patch(`/distributor/${id}/status`, { status }),
  deleteDistributor: (id) => api.delete(`/distributor/${id}`),

  // Testimonials
  getTestimonials: () => api.get('/testimonials'),
  submitFeedback: (data) => api.post('/testimonials/submit', data),
  getAdminTestimonials: (params = {}) => api.get('/testimonials/admin', { params }),
  createTestimonial: (data) => api.post('/testimonials', data),
  updateTestimonial: (id, data) => api.patch(`/testimonials/${id}`, data),
  deleteTestimonial: (id) => api.delete(`/testimonials/${id}`),

  // FAQs
  getFaqs: () => api.get('/faqs'),
  getAdminFaqs: () => api.get('/faqs/admin'),
  createFaq: (data) => api.post('/faqs', data),
  updateFaq: (id, data) => api.patch(`/faqs/${id}`, data),
  deleteFaq: (id) => api.delete(`/faqs/${id}`),

  // Newsletter Admin
  getNewsletterSubscribers: (params = {}) => api.get('/newsletter', { params }),
  exportNewsletterSubscribers: () =>
    api.get('/newsletter/export', { responseType: 'blob' }),
};
