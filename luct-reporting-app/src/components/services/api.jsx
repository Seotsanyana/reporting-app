// api.js - Enhanced API service with Axios for production-ready integration
import axios from 'axios';

// Environment-based API base URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Create axios instance with default configuration
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000, // 10 seconds timeout
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor for authentication
apiClient.interceptors.request.use(
    (config) => {
        // Add JWT token if available
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Add API key if configured (for additional security)
        const apiKey = import.meta.env.VITE_API_KEY;
        if (apiKey) {
            config.headers['X-API-Key'] = apiKey;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        // Handle common error scenarios
        if (error.response) {
            // Server responded with error status
            const { status, data } = error.response;

            switch (status) {
                case 401:
                    // Unauthorized - clear token and redirect to login
                    localStorage.removeItem('token');
                    if (window.location.pathname !== '/login') {
                        window.location.href = '/login';
                    }
                    break;
                case 403:
                    // Forbidden
                    console.error('Access forbidden:', data.error);
                    break;
                case 404:
                    // Not found
                    console.error('Resource not found:', data.error);
                    break;
                case 500:
                    // Server error
                    console.error('Server error:', data.error);
                    break;
                default:
                    console.error('API error:', data.error);
            }
        } else if (error.request) {
            // Network error
            console.error('Network error - please check your connection');
        } else {
            // Other error
            console.error('Request error:', error.message);
        }

        return Promise.reject(error);
    }
);

// Legacy apiCall function for backward compatibility
const apiCall = async (endpoint, options = {}) => {
    const response = await apiClient({
        url: endpoint,
        ...options,
    });
    return response.data;
};


// Auth API
export const authAPI = {
    login: (email, password, userType) =>
        apiCall('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password, userType }),
        }),

    fetchEmails: () =>
        apiCall('/users/emails'),
};

// Reports API
export const reportsAPI = {
    submitReport: (reportData) =>
        apiCall('/reports', {
            method: 'POST',
            body: JSON.stringify(reportData),
        }),

    getLecturerReports: () =>
        apiCall('/reports/lecturer'),

    getPrincipalReports: () =>
        apiCall('/reports/principal'),

    addFeedback: (reportId, feedback) =>
        apiCall(`/reports/${reportId}/feedback`, {
            method: 'PUT',
            body: JSON.stringify({ feedback }),
        }),
};

// Courses API
export const coursesAPI = {
    getCourses: () =>
        apiCall('/courses'),

    addCourse: (courseData) =>
        apiCall('/courses', {
            method: 'POST',
            body: JSON.stringify(courseData),
        }),
};

// Search API
export const searchAPI = {
    searchReports: (query) =>
        apiCall(`/search/reports?query=${encodeURIComponent(query)}`),

    searchCourses: (query) =>
        apiCall(`/search/courses?query=${encodeURIComponent(query)}`),
};

// Export API
export const exportAPI = {
    exportReports: () =>
        apiCall('/export/reports'),

    exportCourses: () =>
        apiCall('/export/courses'),

    exportReport: (id) =>
        apiCall(`/export/report/${id}`),
};

export default apiCall;

// Items API
export const itemsAPI = {
    getItems: () =>
        apiCall('/items'),

    getItem: (id) =>
        apiCall(`/items/${id}`),

    createItem: (itemData) =>
        apiCall('/items', {
            method: 'POST',
            body: JSON.stringify(itemData),
        }),

    updateItem: (id, itemData) =>
        apiCall(`/items/${id}`, {
            method: 'PUT',
            body: JSON.stringify(itemData),
        }),

    deleteItem: (id) =>
        apiCall(`/items/${id}`, {
            method: 'DELETE',
        }),
};
