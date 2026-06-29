import { defineStore } from 'pinia';
import { api } from '../utils/api';
import { getSocket } from '../utils/socket';

export const useChatStore = defineStore('chat', {
  state: () => ({ conversations: [], active: null, messages: [] }),
  actions: {
    socket() { return getSocket(); },
    async fetchConversations() {
      this.conversations = (await api.get('/chat/conversations')).data;
    },
    async openConversation(conversation) {
      if (this.active?.id) this.socket().emit('conversation:leave', this.active.id);
      this.active = conversation;
      this.socket().emit('conversation:join', conversation.id);
      this.messages = (await api.get(`/chat/conversations/${conversation.id}/messages`)).data;
    },
    async startDirect(targetId) {
      const { data } = await api.post(`/chat/direct/${targetId}`);
      await this.fetchConversations();
      const fresh = this.conversations.find((item) => item.id === data.id) || data;
      await this.openConversation(fresh);
      return fresh;
    },
    async createGroup(title) {
      const { data } = await api.post('/chat/groups', { title });
      await this.fetchConversations();
      const fresh = this.conversations.find((item) => item.id === data.id) || data;
      await this.openConversation(fresh);
      return fresh;
    },
    async addParticipants(participantIds) {
      if (!this.active?.id || !participantIds?.length) return;
      const { data } = await api.post(`/chat/conversations/${this.active.id}/participants`, { participantIds });
      await this.fetchConversations();
      this.active = data;
      return data;
    },
    async send(content) {
      if (!this.active?.id || !content?.trim()) return;
      const { data } = await api.post(`/chat/conversations/${this.active.id}/messages`, { content });
      this.messages.push(data);
      this.socket().emit('message:new', data);
    },
    listen() {
      const socket = this.socket();
      socket.off('message:new');
      socket.on('message:new', (message) => {
        if (message.conversationId === this.active?.id && !this.messages.some((m) => m.id === message.id)) {
          this.messages.push(message);
        }
        this.fetchConversations();
      });
    }
  }
});
