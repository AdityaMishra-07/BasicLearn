import axios from 'axios';

// ==========================================
// 1. CENTRAL AXIOS INSTANCE
// ==========================================

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
    headers: {
        'Content-Type': 'application/json',
    },
});

// ==========================================
// 2. REQUEST INTERCEPTOR (JWT AUTHENTICATION)
// ==========================================

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// ==========================================
// 3. RESPONSE INTERCEPTOR
// ==========================================

api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Handle unauthorized requests
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('admin');

            // Optional: redirect to login
            // window.location.href = '/login';
        }

        return Promise.reject(error);
    }
);

// ==========================================
// 4. CENTRAL API ENDPOINTS
// ==========================================

export const API = {

    // --------------------------------------
    // ROOT
    // --------------------------------------

    root: () => api.get('/'),

    // --------------------------------------
    // FEEDBACK APIs (PUBLIC)
    // --------------------------------------

    feedback: {
        submit: (data) => api.post('/api/feedback', data),
    },

    // --------------------------------------
    // AUTHENTICATION APIs
    // --------------------------------------

    auth: {
        register: (data) => api.post('/api/auth/register', data),

        login: (data) => api.post('/api/auth/login', data),

        me: () => api.patch('/api/auth/me'),
    },

    // --------------------------------------
    // ADMIN APIs (JWT REQUIRED)
    // --------------------------------------

    admin: {
        getAllFeedback: (params = {}, config = {}) =>
            api.get('/api/admin', { ...config, params }),

        updateFeedbackStatus: (id, status) =>
            api.patch(`/api/admin/${id}/status`, { status }),

        deleteFeedback: (id) =>
            api.delete(`/api/admin/${id}`),
    },
};

// ==========================================
// 5. EXPORT AXIOS INSTANCE
// ==========================================

export default API;
