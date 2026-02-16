import axios from 'axios';
import { API_BASE_URL } from '../utils/config';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Add Bearer Token
apiClient.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Handle Common Errors
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        // Handle specific status codes if needed (e.g., 401 logout)
        if (error.response && error.response.status === 401) {
            // Optional: Trigger global logout or redirect
            // console.warn('Unauthorized access');
        }
        return Promise.reject(error);
    }
);

export default apiClient;
