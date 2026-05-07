import api from './api';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (data) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  verifyMfa: async (tempToken, code) => {
    const response = await api.post('/auth/mfa/verify', { tempToken, code });
    return response.data;
  },

  setupMfa: async () => {
    const response = await api.post('/auth/mfa/setup');
    return response.data;
  },

  enableMfa: async (code) => {
    const response = await api.post('/auth/mfa/enable', { code });
    return response.data;
  }
};
