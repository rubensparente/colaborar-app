import { defineStore } from 'pinia';
import { api } from '../utils/api';

export const useFeedStore = defineStore('feed', {
  state: () => ({ posts: [], loading: false }),
  actions: {
    async fetchFeed() {
      this.loading = true;
      try { this.posts = (await api.get('/posts')).data; }
      finally { this.loading = false; }
    },
    async upload(file) {
      const form = new FormData();
      form.append('file', file);
      return (await api.post('/posts/upload', form)).data;
    },
    async createPost(payload) {
      await api.post('/posts', payload);
      await this.fetchFeed();
    },
    async updatePost(postId, payload) {
      await api.put(`/posts/${postId}`, payload);
      await this.fetchFeed();
    },
    async toggleLike(postId) {
      await api.post(`/likes/${postId}/toggle`);
      await this.fetchFeed();
    },
    async comment(postId, content) {
      await api.post(`/posts/${postId}/comments`, { content });
      await this.fetchFeed();
    },
    async updateComment(commentId, content) {
      await api.put(`/posts/comments/${commentId}`, { content });
      await this.fetchFeed();
    },
    async removeComment(commentId) {
      await api.delete(`/posts/comments/${commentId}`);
      await this.fetchFeed();
    },
    async remove(postId) {
      await api.delete(`/posts/${postId}`);
      await this.fetchFeed();
    },
    async report(postId, reason) {
      await api.post(`/reports/${postId}`, { reason });
    }
  }
});
