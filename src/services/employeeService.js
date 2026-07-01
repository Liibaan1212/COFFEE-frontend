import API from './api'

export const employeeService = {
  getAll: () => API.get('/employees'),
  getById: (id) => API.get(`/employees/${id}`),
  create: (data) => API.post('/employees', data),
  update: (id, data) => API.put(`/employees/${id}`, data),
  remove: (id) => API.delete(`/employees/${id}`),
}
