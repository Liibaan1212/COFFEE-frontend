import API from './api'

export const orderItemService = {
  getByOrder: (orderId) => API.get(`/orderitems/order/${orderId}`),
  create: (data) => API.post('/orderitems', data),
  update: (id, data) => API.put(`/orderitems/${id}`, data),
  remove: (id) => API.delete(`/orderitems/${id}`),
}
