import axios from 'axios';
import { toast } from 'react-toastify';

// Create axios instance with default config
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const message = error.response?.data?.message || error.message || 'An error occurred';
    
    // Handle different error status codes
    switch (error.response?.status) {
      case 401:
        // Unauthorized - clear token and redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        toast.error('Session expired. Please login again.');
        break;
      case 403:
        toast.error('Access denied. You do not have permission to perform this action.');
        break;
      case 404:
        toast.error('Resource not found.');
        break;
      case 422:
        // Validation errors
        if (error.response.data.errors) {
          Object.values(error.response.data.errors).forEach(err => {
            toast.error(err);
          });
        } else {
          toast.error(message);
        }
        break;
      case 500:
        toast.error('Server error. Please try again later.');
        break;
      default:
        if (error.code === 'ECONNABORTED') {
          toast.error('Request timeout. Please check your connection.');
        } else if (error.code === 'ERR_NETWORK') {
          toast.error('Network error. Please check your connection.');
        } else {
          toast.error(message);
        }
    }
    
    return Promise.reject(error);
  }
);

// API service methods
export const apiService = {
  // Auth endpoints
  auth: {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
    logout: () => api.post('/auth/logout'),
    refreshToken: () => api.post('/auth/refresh'),
  },

  // User endpoints
  users: {
    getProfile: (id) => api.get(`/users/${id}`),
    updateProfile: (id, data) => api.put(`/users/${id}`, data),
    uploadAvatar: (id, formData) => api.post(`/users/${id}/avatar`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  },

  // Project endpoints
  projects: {
    getAll: (params) => api.get('/projects', { params }),
    getById: (id) => api.get(`/projects/${id}`),
    create: (data) => api.post('/projects', data),
    update: (id, data) => api.put(`/projects/${id}`, data),
    delete: (id) => api.delete(`/projects/${id}`),
    search: (query) => api.get(`/projects/search?q=${encodeURIComponent(query)}`),
  },

  // Bid endpoints
  bids: {
    getByProject: (projectId) => api.get(`/bids/project/${projectId}`),
    getByUser: (userId) => api.get(`/bids/user/${userId}`),
    create: (data) => api.post('/bids', data),
    update: (id, data) => api.put(`/bids/${id}`, data),
    accept: (id) => api.post(`/bids/${id}/accept`),
    reject: (id) => api.post(`/bids/${id}/reject`),
  },

  // Chat endpoints
  chat: {
    getChats: () => api.get('/chat'),
    getMessages: (chatId) => api.get(`/chat/${chatId}/messages`),
    sendMessage: (chatId, data) => api.post(`/chat/${chatId}/messages`, data),
    uploadFile: (chatId, formData) => api.post(`/chat/${chatId}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  },

  // Escrow endpoints
  escrow: {
    create: (data) => api.post('/escrow', data),
    release: (id) => api.post(`/escrow/${id}/release`),
    refund: (id) => api.post(`/escrow/${id}/refund`),
    getTransactions: () => api.get('/escrow/transactions'),
  },

  // Review endpoints
  reviews: {
    getByUser: (userId) => api.get(`/reviews/user/${userId}`),
    create: (data) => api.post('/reviews', data),
    update: (id, data) => api.put(`/reviews/${id}`, data),
  },
};

export default api;
