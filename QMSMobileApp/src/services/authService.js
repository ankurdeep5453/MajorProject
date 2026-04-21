import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const authService = {
  // Register with OTP flow
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // Verify OTP and get JWT
  verifyOtp: async (email, otp) => {
    const response = await api.post('/auth/verify-otp', { email, otp });
    const { token, user } = response.data;
    
    if (token) {
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
    }
    
    return { token, user };
  },

  // Login
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { token, user } = response.data;
    
    if (token) {
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
    }
    
    return { token, user };
  },

  // Logout
  logout: async () => {
    await AsyncStorage.multiRemove(['token', 'user']);
  },

  // Get stored user
  getCurrentUser: async () => {
    try {
      const userString = await AsyncStorage.getItem('user');
      return userString ? JSON.parse(userString) : null;
    } catch (error) {
      return null;
    }
  },

  // Check if authenticated
  isAuthenticated: async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      return !!token;
    } catch (error) {
      return false;
    }
  },

  // ✅ FIXED: YOUR ENDPOINT - Update Profile
  updateProfile: async (profileData) => {
    const response = await api.put('/users/me', profileData); // ✅ YOUR endpoint
    
    // Update local storage immediately
    const userString = await AsyncStorage.getItem('user');
    if (userString) {
      const user = JSON.parse(userString);
      const updatedUser = { ...user, ...profileData };
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    }
    
    return response.data;
  },

  // ✅ FIXED: YOUR ENDPOINT - Change Password
  changePassword: async (passwordData) => {
    const response = await api.post('/users/me/change-password', passwordData); // ✅ YOUR endpoint
    return response.data;
  },

  // ✅ NEW: Get Profile from API
  getProfile: async () => {
    const response = await api.get('/users/me'); // ✅ YOUR endpoint
    return response.data;
  },
};