<template>
  <Navbar />
  <main class="profile-page" v-if="profile">
    <section class="profile-hero premium-surface">
      <div class="profile-hero-top"></div>
      <div class="profile-hero-content">
        <div class="profile-identity-row">
          <div class="profile-avatar-wrap">
            <img v-if="profile.avatarUrl" class="profile-avatar-xl" :src="media(profile.avatarUrl)" />
            <div v-else class="profile-avatar-xl profile-avatar-fallback">{{ profile.name[0] }}</div>
          </div>

          <div class="profile-main-copy">
            <div class="row wrap profile-title-row">
              <h1>{{ profile.name }}</h1>
              <span class="badge profile-unit-badge">{{ profile.unitMemberships?.[0]?.unit?.name || 'Sem unidade' }}</span>
            </div>
            <p class="profile-bio">{{ profile.bio || 'Sem bio cadastrada no momento.' }}</p>

            <div class="profile-stats-grid">
              <div class="stat-card">
                <strong>{{ profile._count.posts }}</strong>
                <span>Posts</span>
              </div>
              <div class="stat-card">
                <strong>{{ profile._count.followers }}</strong>
                <span>Seguidores</span>
              </div>
              <div class="stat-card">
                <strong>{{ profile._count.following }}</strong>
                <span>Seguindo</span>
              </div>
            </div>
          </div>

          <div class="profile-side-actions" v-if="auth.user?.id !== profile.id">
            <button class="profile-primary-btn" @click="toggleFollow">{{ followLabel }}</button>
            <button class="secondary profile-secondary-btn" @click="startChat">Conversar</button>
          </div>
        </div>
      </div>
    </section>

    <section v-if="auth.user?.id === profile.id" class="profile-edit-card premium-surface">
      <div class="row space wrap profile-section-head">
        <div>
          <h2>Editar perfil</h2>
          <p class="muted small">Atualize suas informações e personalize sua presença na plataforma.</p>
        </div>
      </div>

      <form class="profile-edit-grid" @submit.prevent="save">
        <div class="field-stack">
          <label>Nome</label>
          <input v-model="edit.name" placeholder="Nome" />
        </div>

        <div class="field-stack field-span-2">
          <label>Bio</label>
          <input v-model="edit.bio" placeholder="Bio" />
        </div>

        <div class="field-stack">
          <label>Unidade</label>
          <select v-model="edit.unitId">
            <option value="">Sem unidade</option>
            <option v-for="unit in units" :key="unit.id" :value="unit.id">
              {{ unit.name }}
            </option>
          </select>
        </div>

        <div class="field-stack">
          <label>Foto de perfil</label>
          <input type="file" accept="image/*" @change="onAvatar" />
        </div>

        <div class="field-span-2 profile-edit-actions">
          <button class="profile-primary-btn">Salvar perfil</button>
        </div>
      </form>
    </section>

    <section class="profile-posts-section">
      <div class="row space wrap profile-section-head">
        <div>
          <h2>Publicações</h2>
          <p class="muted small">Conteúdos publicados por este usuário.</p>
        </div>
      </div>

      <div class="profile-posts-grid">
        <PostCard
          v-for="post in profile.posts"
          :key="post.id"
          :post="{...post, author: profile, comments: [], likedByMe: false}"
          @edit-post="editProfilePost"
          @edit-comment="editProfileComment"
          @delete-comment="deleteProfileComment"
          @remove="removeProfilePost"
        />
      </div>
    </section>
  </main>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import Navbar from '../components/Navbar.vue';
import PostCard from '../components/PostCard.vue';
import { api, API_URL } from '../utils/api';
import { useAuthStore } from '../store/auth';
import { useFeedStore } from '../store/feed';
import { useChatStore } from '../store/chat';

const route = useRoute();
const auth = useAuthStore();
const feed = useFeedStore();
const chat = useChatStore();
const profile = ref(null);
const avatarFile = ref(null);
const units = ref([]);
const edit = reactive({ name: '', bio: '', unitId: '' });

function media(url){ return url?.startsWith('http') ? url : `${API_URL}${url}`; }

async function loadUnits(){
  units.value = (await api.get('/units')).data;
}

async function load(){
  profile.value = (await api.get(`/auth/profile/${route.params.id}`)).data;
  edit.name = profile.value.name;
  edit.bio = profile.value.bio || '';
  edit.unitId = profile.value.unitMemberships?.[0]?.unitId || '';
}

onMounted(async () => {
  await Promise.all([loadUnits(), load()]);
});

watch(() => route.params.id, load);

function onAvatar(e){ avatarFile.value = e.target.files[0]; }

async function save(){
  let avatarUrl = profile.value.avatarUrl;
  if(avatarFile.value) avatarUrl = (await feed.upload(avatarFile.value)).mediaUrl;

  await api.put('/auth/me', {
    name: edit.name,
    bio: edit.bio,
    avatarUrl,
    unitId: edit.unitId || null
  });

  await auth.loadMe();
  await load();
}

const followLabel = computed(() => {
  if (profile.value?.isFollowing) return 'Deixar de seguir';
  if (profile.value?.followRequestStatus === 'PENDING') return 'Solicitação enviada';
  return 'Solicitar seguir';
});

async function toggleFollow(){
  if (profile.value.isFollowing) await api.delete(`/follow/${profile.value.id}`);
  else if (profile.value.followRequestStatus !== 'PENDING') await api.post(`/follow/request/${profile.value.id}`);
  await load();
}

async function startChat(){
  const conversation = await chat.startDirect(profile.value.id);
  window.location.href = `/chat/${conversation.id}`;
}
async function editProfilePost(postId, payload){
  await feed.updatePost(postId, payload);
  await load();
}

async function editProfileComment(commentId, content){
  await feed.updateComment(commentId, content);
  await load();
}

async function deleteProfileComment(commentId){
  await feed.removeComment(commentId);
  await load();
}

async function removeProfilePost(postId){
  await feed.remove(postId);
  await load();
}

</script>
