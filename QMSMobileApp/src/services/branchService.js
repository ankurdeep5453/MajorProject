import api from './api';

export const branchService = {
  // Get branches for specific service ✅ YOUR ENDPOINT
  getBranchesForService: async (serviceId) => {
    try {
      console.log('🔍 Fetching branches for service:', serviceId);
      const response = await api.get(`/branches/for-service/${serviceId}`);
      console.log('✅ Branches loaded:', response.data?.length || 0);
      return response.data || [];
    } catch (error) {
      console.error('❌ Branches error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to load branches');
    }
  },

  // Get available slots ✅ YOUR ENDPOINT
  getAvailableSlots: async (branchId, date) => {
    try {
      console.log('🕐 Fetching slots for branch:', branchId, 'date:', date);
      const response = await api.get(`/branches/${branchId}/available-slots`, {
        params: { date }
      });
      const slots = response.data.availableSlots || [];
      console.log('✅ Slots loaded:', slots.length);
      return slots;
    } catch (error) {
      console.error('❌ Slots error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to load slots');
    }
  },

  // Get all branches ✅ YOUR ENDPOINT
  getAllBranches: async () => {
    try {
      const response = await api.get('/branches');
      return response.data || [];
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to load branches');
    }
  },

  // Get single branch ✅ YOUR ENDPOINT
  getBranch: async (branchId) => {
    try {
      const response = await api.get(`/branches/${branchId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to load branch');
    }
  },
};