import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'https://api.qms.gpnainital.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'QMS-Mobile/1.0',
    'Accept': 'application/json',
  },
});

// ✅ FIXED: CORRECT HEADER for YOUR BACKEND
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers['x-auth-token'] = token;  // ✅ YOUR BACKEND EXPECTS THIS
  }
  console.log('🔗 API Request:', config.method?.toUpperCase(), config.url);
  return config;
}, (error) => Promise.reject(error));

// Response Interceptor
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Success:', response.config.url);
    return response;
  },
  async (error) => {
    console.error('❌ API Error:', error.response?.status, error.response?.data);
    
    if (error.response?.status === 401) {
      try {
        await AsyncStorage.multiRemove(['token', 'user']);
      } catch (e) {}
    }
    
    return Promise.reject(error);
  }
);

export default api;
export { API_BASE_URL };