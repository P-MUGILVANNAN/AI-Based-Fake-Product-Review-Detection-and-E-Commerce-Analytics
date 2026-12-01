import api from './client';

export const sellerApi = {
  getSellerDashboard: async () => {
    const response = await api.get('/seller/dashboard');
    return response.data;
  },

  getAnalytics: async () => {
    const response = await api.get('/seller/analytics');
    return response.data;
  },

  getSellerCredibility: async () => {
    const response = await api.get('/seller/credibility');
    return response.data;
  },

  getSellerReviews: async (params = {}) => {
    const response = await api.get('/seller/reviews', { params });
    return response.data;
  },

  createDispute: async (disputeData) => {
    const response = await api.post('/seller/disputes', disputeData);
    return response.data;
  },

  getSellerDisputes: async () => {
    const response = await api.get('/seller/disputes');
    return response.data;
  }
};
