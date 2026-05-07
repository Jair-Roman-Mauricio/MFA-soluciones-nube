import api from './api';

export const usersService = {
  getUsers: () => api.get('/users'),
  getUser: (id) => api.get(`/users/${id}`),
  assignRole: (userId, rolId) => api.post(`/users/${userId}/roles`, { rol_id: rolId }),
  removeRole: (userId, rolId) => api.delete(`/users/${userId}/roles/${rolId}`),
  updateStatus: (userId, activo) => api.patch(`/users/${userId}/status`, { activo }),
  createUser: (userData) => api.post('/users', userData),
};
