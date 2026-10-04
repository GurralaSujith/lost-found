import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Automatic token attachment for all API calls
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('reclaim_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor for token expiration / unauthorized
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized and on protected route, can clear token
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        localStorage.removeItem('reclaim_token');
        localStorage.removeItem('reclaim_user');
      }
    }
    return Promise.reject(error);
  }
);

/* ============================================================
   AUTHENTICATION APIS
============================================================ */
export const loginUser = async (credentials) => {
  const res = await apiClient.post('/auth/login', credentials);
  return res.data;
};

export const registerUser = async (userData) => {
  const res = await apiClient.post('/auth/register', userData);
  return res.data;
};

export const fetchCurrentUser = async () => {
  const res = await apiClient.get('/auth/me');
  return res.data;
};

/* ============================================================
   EXISTING CORE APIS (Items, Matches, Claims, Notifications)
============================================================ */
// Items
export const fetchItems = async (params = {}) => {
  const res = await apiClient.get('/items', { params });
  return res.data;
};

export const fetchItemStats = async () => {
  const res = await apiClient.get('/items/stats');
  return res.data;
};

export const fetchFeaturedItems = async () => {
  const res = await apiClient.get('/items/featured');
  return res.data;
};

export const fetchItemById = async (id) => {
  const res = await apiClient.get(`/items/${id}`);
  return res.data;
};

export const createItem = async (itemData) => {
  const res = await apiClient.post('/items', itemData);
  return res.data;
};

export const updateItem = async (id, itemData) => {
  const res = await apiClient.put(`/items/${id}`, itemData);
  return res.data;
};

export const deleteItem = async (id) => {
  const res = await apiClient.delete(`/items/${id}`);
  return res.data;
};

// Matches
export const fetchMatches = async (params = {}) => {
  const res = await apiClient.get('/matches', { params });
  return res.data;
};

export const updateMatchStatus = async (id, status) => {
  const res = await apiClient.put(`/matches/${id}/status`, { status });
  return res.data;
};

export const recalculateMatches = async () => {
  const res = await apiClient.post('/matches/recalculate');
  return res.data;
};

// Claims
export const fetchClaims = async (params = {}) => {
  const res = await apiClient.get('/claims', { params });
  return res.data;
};

export const createClaim = async (claimData) => {
  const res = await apiClient.post('/claims', claimData);
  return res.data;
};

export const updateClaimStatus = async (id, updateData) => {
  const res = await apiClient.put(`/claims/${id}`, updateData);
  return res.data;
};

// Notifications
export const fetchNotifications = async () => {
  const res = await apiClient.get('/notifications');
  return res.data;
};

export const markNotificationRead = async (id) => {
  const res = await apiClient.put(`/notifications/${id}/read`);
  return res.data;
};

export const markAllNotificationsRead = async () => {
  const res = await apiClient.post('/notifications/read-all');
  return res.data;
};

// Metadata (Categories, Locations, Users)
export const fetchCategories = async () => {
  const res = await apiClient.get('/categories');
  return res.data;
};

export const fetchLocations = async () => {
  const res = await apiClient.get('/locations');
  return res.data;
};

export const fetchUsers = async () => {
  const res = await apiClient.get('/users');
  return res.data;
};

export const fetchUserActivity = async (userId) => {
  const res = await apiClient.get(`/users/${userId}/activity`);
  return res.data;
};

/* ============================================================
   ADMIN APIS (Strictly Authorized)
============================================================ */
export const fetchAdminStats = async () => {
  const res = await apiClient.get('/admin/stats');
  return res.data;
};

export const fetchAdminUsers = async (params = {}) => {
  const res = await apiClient.get('/admin/users', { params });
  return res.data;
};

export const fetchUserDetails = async (id) => {
  const res = await apiClient.get(`/admin/users/${id}`);
  return res.data;
};

export const updateUserStatus = async (id, status) => {
  const res = await apiClient.put(`/admin/users/${id}/status`, { status });
  return res.data;
};

export const deleteAdminItem = async (id) => {
  const res = await apiClient.delete(`/admin/items/${id}`);
  return res.data;
};

export const updateAdminItemStatus = async (id, status) => {
  const res = await apiClient.put(`/admin/items/${id}/status`, { status });
  return res.data;
};

export const fetchAdminClaims = async (params = {}) => {
  const res = await apiClient.get('/admin/claims', { params });
  return res.data;
};

export const updateAdminClaimStatus = async (id, data) => {
  const res = await apiClient.put(`/admin/claims/${id}/status`, data);
  return res.data;
};

export const fetchAdminMatches = async () => {
  const res = await apiClient.get('/admin/matches');
  return res.data;
};

export const fetchAuditLogs = async () => {
  const res = await apiClient.get('/admin/audit-logs');
  return res.data;
};

export const fetchReports = async () => {
  const res = await apiClient.get('/admin/reports');
  return res.data;
};

export const createReport = async (reportData) => {
  const res = await apiClient.post('/admin/reports', reportData);
  return res.data;
};

export const updateReportStatus = async (id, data) => {
  const res = await apiClient.put(`/admin/reports/${id}/status`, data);
  return res.data;
};

export default apiClient;
