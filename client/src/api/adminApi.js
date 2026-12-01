import api from './client';

export const adminApi = {
  getFlaggedReviews: async (params = {}) => {
    const response = await api.get('/admin/reviews/flagged', { params });
    return response.data;
  },

  moderateReview: async (reviewId, data) => {
    const response = await api.patch(`/admin/reviews/${reviewId}/moderate`, data);
    return response.data;
  },

  getSellers: async (params = {}) => {
    const response = await api.get('/admin/sellers', { params });
    return response.data;
  },

  updateSellerStatus: async (sellerId, data) => {
    const response = await api.patch(`/admin/sellers/${sellerId}/status`, data);
    return response.data;
  },

  getDisputes: async () => {
    const response = await api.get('/admin/disputes');
    return response.data;
  },

  resolveDispute: async (disputeId, data) => {
    const response = await api.patch(`/admin/disputes/${disputeId}/resolve`, data);
    return response.data;
  },

  getAnalytics: async (params = {}) => {
    const response = await api.get('/admin/analytics', { params });
    return response.data;
  },

  getModelPerformance: async () => {
    const response = await api.get('/admin/model-performance');
    return response.data;
  },

  getAuditLogs: async (params = {}) => {
    const response = await api.get('/admin/audit-logs', { params });
    return response.data;
  },

  getUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  updateUserStatus: async (userId, data) => {
    const response = await api.patch(`/admin/users/${userId}/status`, data);
    return response.data;
  },

  getProducts: async (params = {}) => {
    const response = await api.get('/admin/products', { params });
    return response.data;
  },

  updateProductStatus: async (productId, data) => {
    const response = await api.patch(`/admin/products/${productId}/status`, data);
    return response.data;
  }
};
