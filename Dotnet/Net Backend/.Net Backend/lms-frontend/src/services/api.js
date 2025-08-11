import axios from 'axios';

// API Configuration
const API_BASE_URL = '/api'; // Use relative URL for Vite proxy

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('skillSphereToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.status, error.response?.data);
    
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('skillSphereToken');
      localStorage.removeItem('skillSphereUser');
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      // Forbidden - redirect to unauthorized page
      window.location.href = '/unauthorized';
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
};

// Course API
export const courseAPI = {
  getAllCourses: () => api.get('/course'),
  getCourseById: (id) => api.get(`/course/${id}`),
  createCourse: (courseData) => {
    // If courseData is FormData, send it directly without setting Content-Type
    // The browser will automatically set the correct Content-Type with boundary
    if (courseData instanceof FormData) {
      return api.post('/course', courseData, {
        headers: {
          // Don't set Content-Type for FormData - let browser set it with boundary
        }
      });
    }
    // Otherwise, send as JSON
    return api.post('/course', courseData);
  },
  createCourseJson: (courseData) => api.post('/course/create-json', courseData),
  updateCourse: (id, courseData) => api.put(`/course/${id}`, courseData),
  deleteCourse: (id) => api.delete(`/course/${id}`),
  toggleCoursePublish: (id) => api.put(`/course/${id}/toggle-publish`),
  getInstructorCourses: () => api.get('/course/my-courses'),
  getPublishedCourses: () => api.get('/course'),

  testDatabase: () => api.get('/course/test-db'),
};

// Quiz API
export const quizAPI = {
  getAllQuizzes: () => api.get('/quiz'),
  getQuizById: (id) => api.get(`/quiz/${id}`),
  getInstructorQuizzes: () => api.get('/quiz/instructor'),
  createQuiz: (quizData) => {
    // Extract courseId from quizData and create the correct endpoint
    const { courseId, ...quizPayload } = quizData;
    return api.post(`/quiz/course/${courseId}`, quizPayload);
  },
  updateQuiz: (id, quizData) => api.put(`/quiz/${id}`, quizData),
  deleteQuiz: (id) => api.delete(`/quiz/${id}`),
  toggleQuizActive: (id) => api.patch(`/quiz/${id}/toggle`),
  // Instructor view of quizzes for a course
  getCourseQuizzes: (courseId) => api.get(`/quiz/course/${courseId}`),
  // Student view of quizzes for a course (requires enrollment)
  getCourseQuizzesForStudent: (courseId) => api.get(`/quiz/course/${courseId}/student`),
  getMyQuizzes: () => api.get('/quiz/my-quizzes'),
  startQuiz: (quizId) => api.post(`/quiz/${quizId}/start`),
  submitQuiz: (quizId, answers) => api.post(`/quiz/${quizId}/submit`, answers),
  getMyQuizResults: () => api.get('/quiz/my-results'),
  getQuizResults: (quizId) => api.get(`/quiz/${quizId}/results`),
};

// User API
export const userAPI = {
  getAllUsers: () => api.get('/users'),
  getUserById: (id) => api.get(`/users/${id}`),
  createUser: (userData) => api.post('/users', userData),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/users/${id}`),
  getPlatformStats: () => api.get('/users/stats'),
};

// Enrollment API
export const enrollmentAPI = {
  getMyEnrollments: () => api.get('/enrollment/my-enrollments'),
  getEnrollmentById: (id) => api.get(`/enrollment/${id}`),
  createEnrollment: (courseId) => api.post(`/enrollment/enroll/${courseId}`),
  updateEnrollment: (id, enrollmentData) => api.put(`/enrollment/${id}`, enrollmentData),
  deleteEnrollment: (id) => api.delete(`/enrollment/${id}`),
  unenrollFromCourse: (courseId) => api.delete(`/enrollment/unenroll/${courseId}`),
  getEnrollmentProgress: (enrollmentId) => api.get(`/enrollment/progress/${enrollmentId}`),
  updateEnrollmentProgress: (enrollmentId, progressData) => api.put(`/enrollment/${enrollmentId}/progress`, progressData),
  getCourseProgress: (courseId) => api.get(`/enrollment/progress/${courseId}`),
};

// Admin API
export const adminAPI = {
  // Dashboard Stats
  getDashboardStats: async () => {
    console.log('Calling admin stats endpoint...');
    try {
      const response = await api.get('/admin/stats');
      console.log('Admin stats response:', response);
      return response;
    } catch (error) {
      console.error('Admin stats error:', error);
      throw error;
    }
  },
  
  // User Management
  getAllUsers: async () => {
    console.log('Calling admin users endpoint...');
    try {
      const response = await api.get('/admin/users');
      console.log('Admin users response:', response);
      return response;
    } catch (error) {
      console.error('Admin users error:', error);
      throw error;
    }
  },
  getUserById: (id) => api.get(`/admin/users/${id}`),
  createUser: (userData) => {
    // Convert frontend role to backend enum
    const backendUserData = {
      ...userData,
      role: userData.role === 'Learner' ? 'Student' : userData.role
    };
    return api.post('/admin/users', backendUserData);
  },
  updateUser: (id, userData) => {
    // Convert frontend role to backend enum
    const backendUserData = {
      ...userData,
      role: userData.role === 'Learner' ? 'Student' : userData.role
    };
    return api.put(`/admin/users/${id}`, backendUserData);
  },
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  
  // Course Management
  getAllCourses: async () => {
    console.log('Calling admin courses endpoint...');
    try {
      const response = await api.get('/admin/courses');
      console.log('Admin courses response:', response);
      return response;
    } catch (error) {
      console.error('Admin courses error:', error);
      throw error;
    }
  },
  getCourseById: (id) => api.get(`/admin/courses/${id}`),
  createCourse: (courseData) => api.post('/admin/courses', courseData),
  updateCourse: (id, courseData) => api.put(`/admin/courses/${id}`, courseData),
  deleteCourse: (id) => api.delete(`/admin/courses/${id}`),
  
  // Quiz Management
  getAllQuizzes: async () => {
    console.log('Calling admin quizzes endpoint...');
    try {
      const response = await api.get('/admin/quizzes');
      console.log('Admin quizzes response:', response);
      return response;
    } catch (error) {
      console.error('Admin quizzes error:', error);
      throw error;
    }
  },

  // Enhanced Quiz Management
  createQuiz: async (quizData) => {
    console.log('Creating quiz:', quizData);
    try {
      const response = await api.post(`/quiz/course/${quizData.courseId}`, quizData);
      console.log('Quiz created:', response);
      return response;
    } catch (error) {
      console.error('Error creating quiz:', error);
      throw error;
    }
  },

  updateQuiz: async (quizId, quizData) => {
    console.log('Updating quiz:', quizId, quizData);
    try {
      const response = await api.put(`/quiz/${quizId}`, quizData);
      console.log('Quiz updated:', response);
      return response;
    } catch (error) {
      console.error('Error updating quiz:', error);
      throw error;
    }
  },

  deleteQuiz: async (quizId) => {
    console.log('Deleting quiz:', quizId);
    try {
      const response = await api.delete(`/quiz/${quizId}`);
      console.log('Quiz deleted:', response);
      return response;
    } catch (error) {
      console.error('Error deleting quiz:', error);
      throw error;
    }
  },

  getQuizDetails: async (quizId) => {
    console.log('Getting quiz details:', quizId);
    try {
      const response = await api.get(`/quiz/${quizId}`);
      console.log('Quiz details:', response);
      return response;
    } catch (error) {
      console.error('Error getting quiz details:', error);
      throw error;
    }
  },

  startQuiz: async (quizId) => {
    console.log('Starting quiz:', quizId);
    try {
      const response = await api.post(`/quiz/${quizId}/start`);
      console.log('Quiz started:', response);
      return response;
    } catch (error) {
      console.error('Error starting quiz:', error);
      throw error;
    }
  },

  submitQuiz: async (attemptId, answers) => {
    console.log('Submitting quiz:', attemptId, answers);
    try {
      const response = await api.post(`/quiz/${attemptId}/submit`, { answers });
      console.log('Quiz submitted:', response);
      return response;
    } catch (error) {
      console.error('Error submitting quiz:', error);
      throw error;
    }
  },

  getMyQuizResults: async () => {
    console.log('Getting my quiz results...');
    try {
      const response = await api.get('/quiz/my-results');
      console.log('My quiz results:', response);
      return response;
    } catch (error) {
      console.error('Error getting quiz results:', error);
      throw error;
    }
  },
  getQuizById: (id) => api.get(`/admin/quizzes/${id}`),
  createQuiz: (quizData) => {
    // Convert timeLimit to timeLimitMinutes
    const backendQuizData = {
      ...quizData,
      timeLimitMinutes: quizData.timeLimit
    };
    delete backendQuizData.timeLimit;
    return api.post('/admin/quizzes', backendQuizData);
  },
  updateQuiz: (id, quizData) => {
    // Convert timeLimit to timeLimitMinutes
    const backendQuizData = {
      ...quizData,
      timeLimitMinutes: quizData.timeLimit
    };
    delete backendQuizData.timeLimit;
    return api.put(`/admin/quizzes/${id}`, backendQuizData);
  },
  deleteQuiz: (id) => api.delete(`/admin/quizzes/${id}`),
  
  // Analytics
  getUserAnalytics: () => api.get('/admin/analytics/users'),
  getCourseAnalytics: () => api.get('/admin/analytics/courses'),
  getQuizAnalytics: () => api.get('/admin/analytics/quizzes'),
  getRevenueAnalytics: () => api.get('/admin/analytics/revenue'),
  
  // Export Data
  exportUsers: () => api.get('/admin/export/users', { responseType: 'blob' }),
  exportCourses: () => api.get('/admin/export/courses', { responseType: 'blob' }),
  exportQuizzes: () => api.get('/admin/export/quizzes', { responseType: 'blob' }),
  exportEnrollments: () => api.get('/admin/export/enrollments', { responseType: 'blob' }),
};

// Content API
export const contentAPI = {
  uploadContent: (courseId, formData) => {
    return api.post(`/content/upload/${courseId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getContentById: (contentId) => api.get(`/content/${contentId}`),
  updateContent: (contentId, contentData) => api.put(`/content/${contentId}`, contentData),
  deleteContent: (contentId) => api.delete(`/content/${contentId}`),
  downloadContent: (contentId) => api.get(`/content/download/${contentId}`, { responseType: 'blob' }),
  viewContent: (contentId) => api.get(`/content/view/${contentId}`, { responseType: 'blob' }),
  getCourseContents: (courseId) => api.get(`/content/course/${courseId}`),
  getEnrolledCourseContents: (courseId) => api.get(`/content/course/${courseId}/enrolled`),
  // Course details for learners
  getCourseDetails: (courseId) => api.get(`/course/${courseId}`),
  // Instructor courses for content management
  getInstructorCourses: () => api.get('/instructor/courses'),
};

// Instructor API
export const instructorAPI = {
  getMyCourses: async () => {
    console.log('Fetching instructor courses...');
    try {
      const response = await api.get('/instructor/courses');
      console.log('Instructor courses response:', response);
      return response;
    } catch (error) {
      console.error('Error fetching instructor courses:', error);
      throw error;
    }
  },
  getMyStudents: () => api.get('/instructor/students'),
  getCourseAnalytics: (courseId) => api.get(`/instructor/courses/${courseId}/analytics`),
  getDashboardStats: async () => {
    console.log('Fetching instructor dashboard stats...');
    try {
      const response = await api.get('/instructor/dashboard-stats');
      console.log('Instructor stats response:', response);
      return response;
    } catch (error) {
      console.error('Error fetching instructor stats:', error);
      throw error;
    }
  },
  getStudentProgress: (courseId, studentId) => api.get(`/instructor/courses/${courseId}/students/${studentId}/progress`),
  updateStudentProgress: (courseId, studentId, progressData) => api.put(`/instructor/courses/${courseId}/students/${studentId}/progress`, progressData),
  // Course management for instructors
  createCourse: (courseData) => api.post('/course', courseData),
  updateCourse: (id, courseData) => api.put(`/course/${id}`, courseData),
  deleteCourse: (id) => api.delete(`/course/${id}`),
  toggleCoursePublish: (id) => api.put(`/course/${id}/toggle-publish`),
  // Quiz management for instructors
  createQuiz: (courseId, quizData) => api.post(`/quiz/course/${courseId}`, quizData),
  updateQuiz: (id, quizData) => api.put(`/quiz/${id}`, quizData),
  deleteQuiz: (id) => api.delete(`/quiz/${id}`),
  getMyQuizzes: async () => {
    console.log('Fetching instructor quizzes...');
    try {
      const response = await api.get('/instructor/quizzes');
      console.log('Instructor quizzes response:', response);
      return response;
    } catch (error) {
      console.error('Error fetching instructor quizzes:', error);
      throw error;
    }
  },
};

// Student API
export const studentAPI = {
  getMyCourses: () => api.get('/student/courses'),
  getMyProgress: () => api.get('/student/progress'),
  getMyQuizResults: () => api.get('/student/quiz-results'),
  getRecentActivities: () => api.get('/student/activities'),
  updateProfile: (profileData) => api.put('/student/profile', profileData),
  downloadCertificate: (courseId) => api.get(`/student/courses/${courseId}/certificate`, { responseType: 'blob' }),
};

// Keep learnerAPI for backward compatibility
export const learnerAPI = studentAPI;

export default api;
