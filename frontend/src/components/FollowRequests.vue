<template>
  <section class="card grid">
    <div class="row space wrap">
      <h2>Solicitações para seguir</h2>
      <button class="secondary" @click="social.loadRequests">Atualizar</button>
    </div>
    <p v-if="!social.incoming.length" class="muted">Nenhuma solicitação pendente.</p>
    <div v-for="req in social.incoming" :key="req.id" class="user-result">
      <div class="row">
        <img v-if="req.requester.avatarUrl" class="avatar" :src="media(req.requester.avatarUrl)" />
        <div v-else class="avatar">{{ req.requester.name?.[0] }}</div>
        <div>
          <RouterLink :to="`/profile/${req.requester.id}`"><strong>{{ req.requester.name }}</strong></RouterLink>
          <p class="muted small">{{ req.requester.email }}</p>
        </div>
      </div>
      <div class="row wrap">
        <button @click="social.accept(req.id)">Aceitar</button>
        <button class="danger" @click="social.reject(req.id)">Recusar</button>
      </div>
    </div>
  </section>
</template>
<script setup>
import { onMounted } from 'vue';
import { API_URL } from '../utils/api';
import { useSocialStore } from '../store/social';
const social = useSocialStore();
function media(url){ return url?.startsWith('http') ? url : `${API_URL}${url}`; }
onMounted(social.loadRequests);
</script>
