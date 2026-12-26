import api from './client.js';

/** Thin wrappers so components never build URLs or unwrap axios by hand. */
export const authAPI = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const menuAPI = {
  list: (params = {}) => api.get('/menu', { params }).then((r) => r.data),
  get: (id) => api.get(`/menu/${id}`).then((r) => r.data),
};

export const orderAPI = {
  create: (payload) => api.post('/orders', payload).then((r) => r.data),
  mine: () => api.get('/orders/my').then((r) => r.data),
  get: (id) => api.get(`/orders/${id}`).then((r) => r.data),
  cancel: (id) => api.patch(`/orders/${id}/cancel`).then((r) => r.data),
};

export const adminAPI = {
  stats: () => api.get('/admin/stats').then((r) => r.data),
  listOrders: (status) => api.get('/admin/orders', { params: status ? { status } : {} }).then((r) => r.data),
  updateStatus: (id, status) => api.put(`/admin/orders/${id}/status`, { status }).then((r) => r.data),
  listMenu: () => api.get('/admin/menu').then((r) => r.data),
  createItem: (data) => api.post('/admin/menu', data).then((r) => r.data),
  updateItem: (id, data) => api.put(`/admin/menu/${id}`, data).then((r) => r.data),
  deleteItem: (id) => api.delete(`/admin/menu/${id}`).then((r) => r.data),
};
