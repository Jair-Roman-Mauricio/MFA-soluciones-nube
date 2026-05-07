import api from './api';

export const tiendasService = {
  getTiendas: () => api.get('/tiendas'),
  getTienda: (id) => api.get(`/tiendas/${id}`),
  createTienda: (data) => api.post('/tiendas', data),
  updateTienda: (id, data) => api.put(`/tiendas/${id}`, data),
  deleteTienda: (id) => api.delete(`/tiendas/${id}`),
};
