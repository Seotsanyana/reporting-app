// api.js - Create this file in your React project
const API_BASE_URL = 'http://localhost:5000/api';


//Helper function for API calls
const apiCall = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');

    const config = {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : '',
        },
        ...options,
    };

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'API call failed');
        }

        return data;
    } catch (error) {
        console.error('API call error:', error);
        throw error;
    }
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
};

export default apiCall;