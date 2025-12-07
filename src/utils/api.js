import axios from 'axios';

// Use environment variable for API URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const eyeCheckAPI = {
  // Analysis endpoints
  analyzeImage: async (imageBlob, metadata) => {
    const formData = new FormData();
    formData.append('image', imageBlob, 'eye_capture.jpg');
    formData.append('metadata', JSON.stringify(metadata));
    
    const response = await api.post('/api/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  analyzeDetailed: async (imageBlob, metadata) => {
    const formData = new FormData();
    formData.append('image', imageBlob, 'eye_capture.jpg');
    formData.append('metadata', JSON.stringify(metadata));
    
    const response = await api.post('/api/analyze-detailed', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Sample data endpoints
  getSampleStats: async () => {
    const response = await api.get('/api/sample-stats');
    return response.data;
  },

  getModelStatus: async () => {
    const response = await api.get('/api/models/status');
    return response.data;
  },

  // Feedback endpoint
  submitFeedback: async (analysisId, accuracyRating, comments, correctPrescription) => {
    const formData = new FormData();
    formData.append('analysis_id', analysisId);
    formData.append('accuracy_rating', accuracyRating);
    formData.append('comments', comments);
    if (correctPrescription) {
      formData.append('correct_prescription', JSON.stringify(correctPrescription));
    }
    
    const response = await api.post('/api/feedback', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/api/health');
    return response.data;
  },
};

export default api;