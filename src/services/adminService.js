import { apiRequest } from './apiClient';

export const adminApi = {
  login: (email, password) =>
    apiRequest(
      '/api/admin/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
      false
    ),
  logout: () => apiRequest('/api/admin/auth/logout', { method: 'POST' }, false),
  me: () => apiRequest('/api/admin/auth/me', {}, false),
  overview: () => apiRequest('/api/admin/overview'),

  // Listings & Approvals
  listListings: (params = '') => apiRequest(`/api/admin/listings${params ? `?${params}` : ''}`),
  listPending: () => apiRequest('/api/admin/listings/pending'),
  editListing: (id, payload) =>
    apiRequest(`/api/admin/listings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  approveListing: (id) =>
    apiRequest(`/api/admin/listings/${id}/approve`, { method: 'POST' }),
  rejectListing: (id, reason) =>
    apiRequest(`/api/admin/listings/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  setListingStatus: (id, status) =>
    apiRequest(`/api/admin/listings/${id}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),
  deleteListing: (id) =>
    apiRequest(`/api/admin/listings/${id}`, { method: 'DELETE' }),

  // Users & Owners
  listUsers: (params = '') => apiRequest(`/api/admin/users${params ? `?${params}` : ''}`),
  setUserStatus: (id, status) =>
    apiRequest(`/api/admin/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  listOwners: () => apiRequest('/api/admin/owners'),

  // Localities
  listLocalities: (q = '') =>
    apiRequest(`/api/admin/localities${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  addLocality: (payload) =>
    apiRequest('/api/admin/localities', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateLocality: (id, payload) =>
    apiRequest(`/api/admin/localities/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  toggleLocality: (id) =>
    apiRequest(`/api/admin/localities/${id}/toggle`, { method: 'PATCH' }),

  // Reports & Chat Privacy Investigations
  listReports: (category = '') =>
    apiRequest(`/api/admin/reports${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  updateReport: (id, payload) =>
    apiRequest(`/api/admin/reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  listChatReports: () => apiRequest('/api/admin/chat-reports'),
  inspectConversationMessages: (id, reason) =>
    apiRequest(`/api/admin/conversations/${id}/inspect-messages`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  // Notifications & Announcements
  listNotifications: () => apiRequest('/api/admin/notifications'),
  sendAnnouncement: (title, message) =>
    apiRequest('/api/admin/announcements', {
      method: 'POST',
      body: JSON.stringify({ title, message }),
    }),

  // Content & Settings
  getContent: () => apiRequest('/api/admin/content'),
  saveContent: (content) =>
    apiRequest('/api/admin/content', {
      method: 'PUT',
      body: JSON.stringify(content),
    }),
  getSettings: () => apiRequest('/api/admin/settings'),
  saveSettings: (settings) =>
    apiRequest('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),

  // Read-only Audit Logs
  listAuditLogs: (params = '') =>
    apiRequest(`/api/admin/audit-logs${params ? `?${params}` : ''}`),
};
