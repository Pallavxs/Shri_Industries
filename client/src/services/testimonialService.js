import api from './api';

export const testimonialService = {
  getPublicTestimonials: (params = {}) => api.get('/testimonials', { params }),
  submitFeedback: (data) => api.post('/testimonials/submit', data),

  getAdminTestimonials: (params = {}) => api.get('/testimonials/admin', { params }),
  getTestimonialById: (id) => api.get(`/testimonials/admin/${id}`),
  createTestimonial: (payload) => {
    const isFormData = payload instanceof FormData;
    return api.post(
      '/testimonials/admin',
      payload,
      isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
    );
  },
  updateTestimonial: (id, payload) => {
    const isFormData = payload instanceof FormData;
    return api.patch(
      `/testimonials/admin/${id}`,
      payload,
      isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
    );
  },
  toggleStatus: (id, isPublished) =>
    api.patch(`/testimonials/admin/${id}/status`, { isPublished }),
  toggleFeatured: (id, isFeatured) =>
    api.patch(`/testimonials/admin/${id}/featured`, { isFeatured }),
  deleteTestimonial: (id) => api.delete(`/testimonials/admin/${id}`),
};
