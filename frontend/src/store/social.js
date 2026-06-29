import { defineStore } from 'pinia';
import { api } from '../utils/api';

export const useSocialStore = defineStore('social', {
  state: () => ({ users: [], incoming: [], outgoing: [], loading: false }),
  actions: {
    async searchUsers(q) {
      if (!q?.trim()) { this.users = []; return; }
      this.loading = true;
      try { this.users = (await api.get('/users/search', { params: { q } })).data; }
      finally { this.loading = false; }
    },
    async loadRequests() {
      const [incoming, outgoing] = await Promise.all([api.get('/follow/incoming'), api.get('/follow/outgoing')]);
      this.incoming = incoming.data; this.outgoing = outgoing.data;
    },
    async requestFollow(userId) {
      await api.post(`/follow/request/${userId}`);
      await this.loadRequests();
    },
    async accept(requestId) { await api.post(`/follow/accept/${requestId}`); await this.loadRequests(); },
    async reject(requestId) { await api.post(`/follow/reject/${requestId}`); await this.loadRequests(); },
    async unfollow(userId) { await api.delete(`/follow/${userId}`); await this.loadRequests(); }
  }
});
