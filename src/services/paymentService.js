import API from './api'

export const paymentService = {
  getAll: () => API.get('/payments'),
  getById: (id) => API.get(`/payments/${id}`),
  getByOrder: (orderId) => API.get(`/payments/order/${orderId}`),
  create: (data) => API.post('/payments', data),
  update: (id, data) => API.put(`/payments/${id}`, data),
  remove: (id) => API.delete(`/payments/${id}`),
}
