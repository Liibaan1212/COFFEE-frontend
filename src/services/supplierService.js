import API from './api'

export const supplierService = {
  getAll: () => API.get('/suppliers'),
  getById: (id) => API.get(`/suppliers/${id}`),
  create: (data) => API.post('/suppliers', data),
  update: (id, data) => API.put(`/suppliers/${id}`, data),
  remove: (id) => API.delete(`/suppliers/${id}`),
}
