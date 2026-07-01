import API from './api'

export const inventoryService = {
  getAll: () => API.get('/inventory'),
  getById: (id) => API.get(`/inventory/${id}`),
  create: (data) => API.post('/inventory', data),
  update: (id, data) => API.put(`/inventory/${id}`, data),
  remove: (id) => API.delete(`/inventory/${id}`),
  getLowStock: () => API.get('/inventory/lowstock'),
}
