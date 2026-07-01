import API from './api'

export const customerService = {
  getAll: () => API.get('/customers'),
  getById: (id) => API.get(`/customers/${id}`),
  create: (data) => API.post('/customers', data),
  update: (id, data) => API.put(`/customers/${id}`, data),
  remove: (id) => API.delete(`/customers/${id}`),
  search: (query) => API.get(`/customers/search?q=${encodeURIComponent(query)}`),
}
