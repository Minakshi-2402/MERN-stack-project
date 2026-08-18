import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT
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

// Response interceptor to handle unauth
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Don't auto-redirect if checking public event endpoint
      const isPublicRoute = error.config.url.includes('/api/events/') && !error.config.url.includes('/organiser');
      if (!isPublicRoute && window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        // Option to handle session expiration
      }
    }
    return Promise.reject(error);
  }
);

// API Service Endpoints
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const eventService = {
  createEvent: (data) => api.post('/events', data),
  getEventByCode: (eventCode) => api.get(`/events/${eventCode}`),
  getMyEvents: () => api.get('/events/organiser/my-events'),
  getEventSales: (id) => api.get(`/events/${id}/sales`),
  updateEvent: (id, data) => api.put(`/events/${id}`, data),
  cancelEvent: (id) => api.delete(`/events/${id}`),
};

export const bookingService = {
  createBooking: (data) => api.post('/bookings', data),
  getMyBookings: () => api.get('/bookings/my'),
  getBookingById: (id) => api.get(`/bookings/${id}`),
  cancelBooking: (id) => api.put(`/bookings/${id}/cancel`),
};

export const aiService = {
  generateDescription: (data) => api.post('/ai/generate-description', data),
  generateFaq: (data) => api.post('/ai/generate-faq', data),
  askEventAssistant: (data) => api.post('/ai/ask-event', data),
};

export default api;
