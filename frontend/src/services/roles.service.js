import api from './api';

export const rolesService = {
  getRoles: () => api.get('/roles'),
  getRol: (id) => api.get(`/roles/${id}`),
  createRol: (data) => api.post('/roles', data),
  updateRol: (id, data) => api.put(`/roles/${id}`, data),
  deleteRol: (id) => api.delete(`/roles/${id}`),
};
