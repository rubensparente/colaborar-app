import { defineStore } from 'pinia';
import { api } from '../utils/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({ token: localStorage.getItem('token'), user: JSON.parse(localStorage.getItem('user') || 'null') }),
  getters: { isLogged: (s) => !!s.token, isAdmin: (s) => s.user?.role === 'ADMIN' },
  actions: {
    async login(payload) {
      const { data } = await api.post('/auth/login', payload);
      this.setSession(data);
    },
    async register(payload) {
      const { data } = await api.post('/auth/register', payload);
      if (data.token) this.setSession(data);
      return data;
    },
    setSession(data) {
      this.token = data.token;
      this.user = data.user;
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    },
    async loadMe() {
      const { data } = await api.get('/auth/me');
      this.user = data;
      localStorage.setItem('user', JSON.stringify(data));
    },
    logout() {
      this.token = null; this.user = null;
      localStorage.removeItem('token'); localStorage.removeItem('user');
    }
  }
});
