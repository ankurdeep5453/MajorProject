import api from './api';

export const appointmentService = {
  // Create new appointment
  createAppointment: async (appointmentData) => {
    try {
      console.log('🚀 Creating appointment:', appointmentData);
      const response = await api.post('/appointments', appointmentData);
      console.log('✅ Appointment created:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Create appointment error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to create appointment');
    }
  },

  // Get user's appointment history ✅ YOUR ENDPOINT
  getMyAppointments: async () => {
    try {
      const response = await api.get('/appointments/my-appointments');
      return response.data || [];
    } catch (error) {
      console.error('❌ History error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to load history');
    }
  },

  // Get live queue status ✅ YOUR ENDPOINT
  getLiveStatus: async (appointmentId) => {
    try {
      const response = await api.get(`/appointments/${appointmentId}/live-status`);
      return response.data;
    } catch (error) {
      console.error('❌ Live status error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to load queue status');
    }
  },

  // Cancel appointment ✅ YOUR ENDPOINT
  cancelAppointment: async (appointmentId) => {
    try {
      const response = await api.put(`/appointments/${appointmentId}/cancel`);
      return response.data;
    } catch (error) {
      console.error('❌ Cancel error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to cancel appointment');
    }
  },

  // Reschedule appointment ✅ YOUR ENDPOINT
  rescheduleAppointment: async (appointmentId, newData) => {
    try {
      const response = await api.put(`/appointments/${appointmentId}/reschedule`, newData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to reschedule');
    }
  },
};