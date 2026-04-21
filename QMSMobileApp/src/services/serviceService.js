import api from './api';

export const serviceService = {
  // Get services by category ✅ YOUR ENDPOINT (ServiceScreen)
  getServicesByCategory: async (categoryId) => {
    try {
      console.log('🔍 Fetching services for category:', categoryId);
      const response = await api.get(`/services?categoryId=${categoryId}`);
      const services = response.data || [];
      console.log('✅ Services loaded:', services.length);
      return services;
    } catch (error) {
      console.error('❌ Services error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to load services');
    }
  },

  // Get single service details ✅ YOUR ENDPOINT
  getService: async (serviceId) => {
    try {
      const response = await api.get(`/services/${serviceId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to load service');
    }
  },
};