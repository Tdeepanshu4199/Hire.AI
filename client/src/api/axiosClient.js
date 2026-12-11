import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hireai_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const apiError = error.response?.data?.error;
    const normalizedError = new Error(
      apiError?.message ||
        (error.code === 'ECONNABORTED'
          ? 'Request timed out. Please try again.'
          : 'Unable to reach the HIRE.AI API server.')
    );

    normalizedError.status = error.response?.status || 0;
    normalizedError.code = apiError?.code || 'NETWORK_ERROR';
    normalizedError.details = apiError?.details || null;

    return Promise.reject(normalizedError);
  }
);

export { API_BASE_URL };
export default axiosClient;
