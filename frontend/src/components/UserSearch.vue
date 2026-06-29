<template>
  <section class="card grid">
    <h2>Buscar usuários</h2>
    <div class="row wrap">
      <input v-model="q" placeholder="Digite nome ou e-mail" @keyup.enter="search" />
      <button @click="search">Buscar</button>
    </div>
    <p v-if="social.loading" class="muted">Buscando...</p>
    <div v-for="user in social.users" :key="user.id" class="user-result">
      <div class="row">
        <img v-if="user.avatarUrl" class="avatar" :src="media(user.avatarUrl)" />
        <div v-else class="avatar">{{ user.name?.[0] }}</div>
        <div>
          <RouterLink :to="`/profile/${user.id}`"><strong>{{ user.name }}</strong></RouterLink>
          <p class="muted small">{{ user.email }}</p>
        </div>
      </div>
      <div class="row wrap">
        <button v-if="user.isFollowing" class="secondary" @click="unfollow(user)">Seguindo</button>
        <button v-else-if="user.sentRequestStatus === 'PENDING'" class="secondary" disabled>Solicitação enviada</button>
        <button v-else @click="request(user)">Solicitar seguir</button>
        <button class="secondary" @click="chat(user.id)">Conversar</button>
      </div>
    </div>
  </section>
</template>
<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useSocialStore } from '../store/social';
import { useChatStore } from '../store/chat';
import { API_URL } from '../utils/api';
const q = ref('');
const router = useRouter();
const social = useSocialStore();
const chatStore = useChatStore();
function media(url){ return url?.startsWith('http') ? url : `${API_URL}${url}`; }
async function search(){ await social.searchUsers(q.value); }
async function request(user){ await social.requestFollow(user.id); await social.searchUsers(q.value); }
async function unfollow(user){ await social.unfollow(user.id); await social.searchUsers(q.value); }
async function chat(userId){ const c = await chatStore.startDirect(userId); router.push(`/chat/${c.id}`); }
</script>
