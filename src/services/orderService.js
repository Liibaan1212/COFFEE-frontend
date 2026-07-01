import API from './api'

export const orderService = {
  getAll: () => API.get('/orders'),
  getById: (id) => API.get(`/orders/${id}`),
  create: (data) => API.post('/orders', data),
  update: (id, data) => API.put(`/orders/${id}`, data),
  remove: (id) => API.delete(`/orders/${id}`),
  search: (params) => API.get('/orders/search', { params }),
  getSummary: () => API.get('/orders/summary'),
}
