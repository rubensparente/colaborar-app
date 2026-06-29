<template>
  <Navbar />
  <main class="feed-shell with-left-rail">
    <aside class="feed-menu-rail">
      <RouterLink to="/" class="menu-brand">Colaborar</RouterLink>

      <button class="menu-item" :class="{ active: activePanel === null }" @click="closePanel">
        <span class="menu-icon svg-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5 9.5V21h14V9.5" />
          </svg>
        </span>
        <span>Página inicial</span>
      </button>

      <RouterLink to="/chat" class="menu-item link-item">
        <span class="menu-icon svg-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-4.1-1.1L3 20l1.2-4.7A8.5 8.5 0 1 1 21 11.5Z" />
          </svg>
        </span>
        <span>Mensagens</span>
      </RouterLink>

      <button class="menu-item" :class="{ active: activePanel === 'search' }" @click="togglePanel('search')">
        <span class="menu-icon svg-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </span>
        <span>Pesquisa</span>
      </button>

      <button class="menu-item" :class="{ active: activePanel === 'requests' }" @click="togglePanel('requests')">
        <span class="menu-icon svg-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 21s-6.7-4.35-9.33-8.28A5.63 5.63 0 0 1 12 5.66a5.63 5.63 0 0 1 9.33 7.06C18.7 16.65 12 21 12 21Z" />
          </svg>
        </span>
        <span>Notificações</span>
      </button>

      <button class="menu-item" :class="{ active: activePanel === 'create' }" @click="togglePanel('create')">
        <span class="menu-icon svg-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <path d="M12 8v8" />
            <path d="M8 12h8" />
          </svg>
        </span>
        <span>Criar</span>
      </button>

      <RouterLink v-if="auth.user" :to="`/profile/${auth.user.id}`" class="menu-item link-item rail-profile-link">
        <span class="menu-icon svg-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
        </span>
        <span>Perfil</span>
      </RouterLink>
    </aside>

    <Transition name="slide-panel">
      <aside v-if="activePanel && activePanel !== 'create'" class="feed-action-panel ig-card">
        <div class="row space wrap panel-header">
          <h2>{{ panelTitle }}</h2>
          <button class="secondary compact-btn" @click="closePanel">Fechar</button>
        </div>

        <section v-if="activePanel === 'search'" class="grid">
          <input v-model="search" placeholder="Pesquisar usuário" @input="searchUsers" />
          <div class="mini-list" v-if="social.users.length">
            <div v-for="user in social.users.slice(0, 8)" :key="user.id" class="mini-user-row">
              <div class="row">
                <img v-if="user.avatarUrl" class="avatar" :src="media(user.avatarUrl)" />
                <div v-else class="avatar">{{ user.name?.[0] }}</div>
                <div>
                  <RouterLink :to="`/profile/${user.id}`"><strong>{{ user.name }}</strong></RouterLink>
                  <div class="muted small ellipsis">{{ user.email }}</div>
                </div>
              </div>
              <div class="row wrap">
                <button v-if="user.isFollowing" class="secondary compact-btn" @click="unfollow(user.id)">Seguindo</button>
                <button v-else-if="user.sentRequestStatus === 'PENDING'" class="secondary compact-btn" disabled>Enviado</button>
                <button v-else class="compact-btn" @click="requestFollow(user.id)">Seguir</button>
                <button class="secondary compact-btn" @click="startDirect(user.id)">Chat</button>
              </div>
            </div>
          </div>
          <p v-else class="muted small">Digite para pesquisar usuários.</p>
        </section>

        <section v-if="activePanel === 'requests'" class="grid">
          <div class="row space wrap">
            <p class="muted small">Solicitações recebidas</p>
            <button class="secondary compact-btn" @click="social.loadRequests">Atualizar</button>
          </div>
          <div class="mini-list" v-if="social.incoming.length">
            <div v-for="req in social.incoming" :key="req.id" class="mini-user-row">
              <div class="row">
                <img v-if="req.requester.avatarUrl" class="avatar" :src="media(req.requester.avatarUrl)" />
                <div v-else class="avatar">{{ req.requester.name?.[0] }}</div>
                <div>
                  <strong>{{ req.requester.name }}</strong>
                  <div class="muted small ellipsis">{{ req.requester.email }}</div>
                </div>
              </div>
              <div class="row wrap">
                <button class="compact-btn" @click="accept(req.id)">Aceitar</button>
                <button class="secondary compact-btn" @click="reject(req.id)">Recusar</button>
              </div>
            </div>
          </div>
          <p v-else class="muted small">Nenhuma solicitação pendente.</p>
        </section>

      </aside>
    </Transition>

    <section class="feed-center-column">
      <section class="stories-bar">
        <RouterLink
          v-for="story in storyUsers"
          :key="story.id"
          :to="`/profile/${story.id}`"
          class="story-item story-link"
          :title="`Abrir perfil de ${story.name}`"
          :aria-label="`Abrir perfil de ${story.name}`"
        >
          <div class="story-ring">
            <img v-if="story.avatarUrl" class="story-avatar" :src="media(story.avatarUrl)" />
            <div v-else class="story-avatar story-fallback">{{ story.name?.[0] }}</div>
          </div>
          <span>{{ shortName(story.name) }}</span>
        </RouterLink>
      </section>

      <section class="feed-posts">
        <PostCard
          v-for="post in feed.posts"
          :key="post.id"
          :post="post"
          @like="feed.toggleLike"
          @comment="feed.comment"
          @remove="feed.remove"
          @report="report"
          @share="openShareModal"
          @edit-post="feed.updatePost"
          @edit-comment="feed.updateComment"
          @delete-comment="feed.removeComment"
        />
      </section>
    </section>

    <aside class="feed-right-column">
      <section class="ig-card suggestions-card" v-if="auth.user">
        <div class="row space">
          <div class="row">
            <img v-if="auth.user.avatarUrl" class="avatar" :src="media(auth.user.avatarUrl)" />
            <div v-else class="avatar">{{ auth.user.name?.[0] }}</div>
            <div>
              <strong>{{ auth.user.name }}</strong>
              <div class="muted small">{{ auth.user.email }}</div>
            </div>
          </div>
          <RouterLink class="muted small" :to="`/profile/${auth.user.id}`">Perfil</RouterLink>
        </div>
      </section>

      <section class="ig-card suggestions-card discreet-follow-card">
        <div class="row space wrap">
          <h3>Indicação discreta</h3>
          <small class="muted">seguir</small>
        </div>
        <div class="mini-list">
          <div v-for="user in suggestions" :key="user.id" class="mini-user-row">
            <div class="row">
              <img v-if="user.avatarUrl" class="avatar" :src="media(user.avatarUrl)" />
              <div v-else class="avatar">{{ user.name?.[0] }}</div>
              <div>
                <strong>{{ user.name }}</strong>
                <div class="muted small">{{ user.bio || user.email }}</div>
              </div>
            </div>
            <button v-if="user.sentRequestStatus !== 'PENDING' && !user.isFollowing" class="secondary compact-btn" @click="requestFollow(user.id)">Seguir</button>
            <span v-else class="muted small">{{ user.isFollowing ? 'Seguindo' : 'Solicitado' }}</span>
          </div>
        </div>
      </section>
    </aside>
    <Transition name="create-overlay">
      <div v-if="activePanel === 'create'" class="create-overlay" @click.self="closePanel">
        <section class="create-overlay-card">
          <div class="create-overlay-topbar">
            <div>
              <h2>Criar publicação</h2>
              <p class="muted small">Seu feed continua visível ao fundo enquanto você cria a publicação.</p>
            </div>
            <button class="secondary compact-btn" @click="closePanel">Fechar</button>
          </div>
<section v-if="activePanel === 'create'" class="create-pro">
          <div class="create-pro-author" v-if="auth.user">
            <img v-if="auth.user.avatarUrl" class="avatar avatar-lg" :src="media(auth.user.avatarUrl)" />
            <div v-else class="avatar avatar-lg">{{ auth.user.name?.[0] }}</div>
            <div>
              <strong>{{ auth.user.name }}</strong>
              <p class="muted small">Nova publicação no feed corporativo</p>
            </div>
          </div>

          <div class="create-pro-editor">
            <textarea
              v-model="content"
              maxlength="1000"
              placeholder="Compartilhe uma atualização, comunicado ou informação importante..."
            ></textarea>
            <div class="create-pro-count">{{ content.length }}/1000</div>
          </div>

          <div class="create-pro-section">
            <div>
              <strong>Quem poderá ver?</strong>
              <p class="muted small">Defina se a publicação será geral ou direcionada por unidade.</p>
            </div>

            <div class="audience-grid">
              <label :class="['audience-card', { selected: visibility === 'PUBLIC' }]">
                <input type="radio" value="PUBLIC" v-model="visibility" />
                <span class="audience-icon">🌐</span>
                <span>
                  <strong>Público</strong>
                  <small>Todos os usuários da plataforma</small>
                </span>
              </label>

              <label :class="['audience-card', { selected: visibility === 'UNITS' }]">
                <input type="radio" value="UNITS" v-model="visibility" />
                <span class="audience-icon">🏢</span>
                <span>
                  <strong>Unidades</strong>
                  <small>Somente unidades selecionadas</small>
                </span>
              </label>
            </div>

            <div v-if="visibility === 'UNITS'" class="unit-selector-pro">
              <label v-for="unit in units" :key="unit.id" :class="['unit-pill', { selected: selectedUnits.includes(unit.id) }]">
                <input type="checkbox" :value="unit.id" v-model="selectedUnits" />
                <span>{{ unit.name }}</span>
              </label>
            </div>
          </div>

          <div class="create-pro-section">
            <div>
              <strong>Mídia da publicação</strong>
              <p class="muted small">Adicione imagem ou vídeo, se desejar.</p>
            </div>

            <label class="media-upload-pro">
              <input type="file" accept="image/*,video/*" @change="onFile" />
              <span class="media-upload-icon">＋</span>
              <span>
                <strong>{{ file ? file.name : 'Adicionar mídia' }}</strong>
                <small>Imagem ou vídeo para acompanhar a publicação</small>
              </span>
            </label>
          </div>

          <div class="create-pro-footer">
            <p v-if="message" class="muted small">{{ message }}</p>
            <div class="row wrap">
              <button class="secondary" @click="resetCreateForm" type="button">Limpar</button>
              <button class="publish-btn" @click="create" :disabled="!content.trim()">
                Publicar agora
              </button>
            </div>
          </div>
        </section>
        </section>
      </div>
    </Transition>

    <div v-if="sharePostTarget" class="modal-backdrop" @click.self="closeShareModal">
      <section class="share-modal ig-card">
        <div class="row space wrap">
          <h2>Compartilhar publicação</h2>
          <button class="secondary compact-btn" @click="closeShareModal">Fechar</button>
        </div>

        <p class="muted small">Envie o link desta publicação para o chat de outro usuário da plataforma.</p>

        <input v-model="shareSearch" placeholder="Pesquisar usuário para enviar" @input="searchShareUsers" />

        <div class="mini-list" v-if="shareUsers.length">
          <div v-for="user in shareUsers" :key="user.id" class="mini-user-row">
            <div class="row">
              <img v-if="user.avatarUrl" class="avatar" :src="media(user.avatarUrl)" />
              <div v-else class="avatar">{{ user.name?.[0] }}</div>
              <div>
                <strong>{{ user.name }}</strong>
                <div class="muted small ellipsis">{{ user.email }}</div>
              </div>
            </div>
            <button class="compact-btn" @click="sendPostToChat(user.id)">Enviar no chat</button>
          </div>
        </div>

        <p v-else class="muted small">Digite o nome ou e-mail de um usuário.</p>
        <p v-if="shareMessage" class="muted small">{{ shareMessage }}</p>
      </section>
    </div>

  </main>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import Navbar from '../components/Navbar.vue';
import PostCard from '../components/PostCard.vue';
import { useFeedStore } from '../store/feed';
import { useSocialStore } from '../store/social';
import { useChatStore } from '../store/chat';
import { useAuthStore } from '../store/auth';
import { api, API_URL } from '../utils/api';

const router = useRouter();
const feed = useFeedStore();
const social = useSocialStore();
const chat = useChatStore();
const auth = useAuthStore();
const content = ref('');
const file = ref(null);
const message = ref('');
const visibility = ref('PUBLIC');
const selectedUnits = ref([]);
const units = ref([]);
const search = ref('');
const activePanel = ref(null);
const sharePostTarget = ref(null);
const shareSearch = ref('');
const shareUsers = ref([]);
const shareMessage = ref('');

const panelTitle = computed(() => ({ search: 'Pesquisa', requests: 'Solicitações', create: 'Criar publicação' }[activePanel.value] || ''));
const storyUsers = computed(() => {
  const map = new Map();
  feed.posts.forEach((post) => {
    if (!map.has(post.author.id)) map.set(post.author.id, post.author);
  });
  return Array.from(map.values()).slice(0, 8);
});
const suggestions = computed(() => social.users.slice(0, 5));

onMounted(async () => {
  await auth.loadMe().catch(() => null);
  await Promise.all([feed.fetchFeed(), loadUnits(), social.loadRequests()]);
  if (!social.users.length) await social.searchUsers('a');
});

async function loadUnits(){
  units.value = (await api.get('/units')).data;
}
function media(url){ return url?.startsWith('http') ? url : `${API_URL}${url}`; }
function shortName(name = ''){ return name.length > 12 ? `${name.slice(0, 12)}...` : name; }
function onFile(e){ file.value = e.target.files[0]; }
function togglePanel(name){ activePanel.value = activePanel.value === name ? null : name; }
function closePanel(){ activePanel.value = null; }
function resetCreateForm(){
  content.value = '';
  file.value = null;
  visibility.value = 'PUBLIC';
  selectedUnits.value = [];
  message.value = '';
}

async function create(){
  if(!content.value.trim()) return;
  if (visibility.value === 'UNITS' && !selectedUnits.value.length) {
    message.value = 'Selecione pelo menos uma unidade.';
    return;
  }
  let mediaPayload = {};
  if(file.value) mediaPayload = await feed.upload(file.value);
  await feed.createPost({ content: content.value, visibility: visibility.value, unitIds: selectedUnits.value, ...mediaPayload });
  resetCreateForm();
  message.value='Post publicado com sucesso.';
  activePanel.value = null;
}
async function report(id, reason){ await feed.report(id, reason); message.value='Denúncia enviada para moderação.'; }
async function searchUsers(){
  if (!search.value.trim()) { social.users = []; return; }
  await social.searchUsers(search.value);
}
async function requestFollow(userId){
  await social.requestFollow(userId);
  if (search.value.trim()) await social.searchUsers(search.value);
  else await social.searchUsers('a');
}
async function unfollow(userId){
  await social.unfollow(userId);
  if (search.value.trim()) await social.searchUsers(search.value);
  else await social.searchUsers('a');
}
async function accept(id){ await social.accept(id); }
async function reject(id){ await social.reject(id); }
async function startDirect(userId){
  const c = await chat.startDirect(userId);
  router.push(`/chat/${c.id}`);
}
function openShareModal(post){
  sharePostTarget.value = post;
  shareSearch.value = '';
  shareUsers.value = [];
  shareMessage.value = '';
}

function closeShareModal(){
  sharePostTarget.value = null;
  shareSearch.value = '';
  shareUsers.value = [];
  shareMessage.value = '';
}

async function searchShareUsers(){
  if (!shareSearch.value.trim()) {
    shareUsers.value = [];
    return;
  }
  shareUsers.value = (await api.get('/users/search', { params: { q: shareSearch.value } })).data;
}

function postLink(post){
  const origin = window.location.origin;
  return `${origin}/?post=${post.id}`;
}

async function sendPostToChat(userId){
  if (!sharePostTarget.value) return;
  const conversation = await chat.startDirect(userId);
  const link = postLink(sharePostTarget.value);
  const author = sharePostTarget.value.author?.name || 'Usuário';
  const preview = sharePostTarget.value.content?.slice(0, 120) || 'Publicação';
  await chat.send(`Compartilhou uma publicação de ${author}: ${preview}\n${link}`);
  shareMessage.value = 'Publicação enviada no chat.';
  setTimeout(() => closeShareModal(), 800);
}

</script>
