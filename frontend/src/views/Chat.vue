<template>
  <Navbar />
  <main class="chat-page">
    <aside class="chat-sidebar">
      <div class="chat-sidebar-header">
        <div>
          <strong>{{ auth.user?.name || 'Mensagens' }}</strong>
          <p class="muted small">Mensagens</p>
        </div>
        <button class="secondary small-btn" @click="showGroupForm = !showGroupForm">Novo grupo</button>
      </div>

      <div v-if="showGroupForm" class="chat-card grid">
        <input v-model="groupTitle" placeholder="Nome do grupo" />
        <button class="compact-submit" @click="createGroup">Criar grupo vazio</button>
      </div>

      <div class="chat-search-box">
        <input v-model="searchText" placeholder="Pesquisar usuário" @input="searchUsers" />
      </div>

      <div v-if="searchText && searchResults.length" class="search-results chat-card">
        <button v-for="user in searchResults" :key="user.id" class="user-list-item" @click="startDirect(user.id)">
          <div class="row">
            <img v-if="user.avatarUrl" class="avatar" :src="media(user.avatarUrl)" />
            <div v-else class="avatar">{{ user.name?.[0] }}</div>
            <div>
              <strong>{{ user.name }}</strong>
              <div class="muted small">{{ user.email }}</div>
            </div>
          </div>
        </button>
      </div>

      <div class="conversation-list">
        <button v-for="c in chat.conversations" :key="c.id" class="conversation-item" :class="{ active: chat.active?.id === c.id }" @click="open(c)">
          <div class="row" style="width:100%; align-items:flex-start;">
            <div class="avatar">{{ conversationInitial(c) }}</div>
            <div class="conversation-meta">
              <div class="row space" style="width:100%;">
                <strong>{{ conversationName(c) }}</strong>
                <small class="muted">{{ timeLabel(c.messages?.[0]?.createdAt) }}</small>
              </div>
              <p class="muted small ellipsis">{{ c.messages?.[0]?.content || 'Nenhuma mensagem ainda' }}</p>
            </div>
          </div>
        </button>
      </div>
    </aside>

    <section class="chat-main" v-if="chat.active">
      <header class="chat-topbar">
        <div class="row">
          <div class="avatar">{{ conversationInitial(chat.active) }}</div>
          <div>
            <strong>{{ conversationName(chat.active) }}</strong>
            <div class="muted small">{{ chat.active.type === 'GROUP' ? `${chat.active.participants?.length || 0} membro(s)` : 'Conversa individual' }}</div>
          </div>
        </div>
        <div class="row wrap" v-if="chat.active.type === 'GROUP' && chat.active.createdById === auth.user?.id">
          <button class="secondary icon-square" @click="toggleAddMembers">+</button>
        </div>
      </header>

      <div v-if="chat.active.type === 'GROUP'" class="group-members-strip">
        <div class="row wrap members-wrap">
          <span class="muted small">Membros:</span>
          <div v-for="participant in groupMembers" :key="participant.user.id" class="member-chip">
            <img v-if="participant.user.avatarUrl" class="mini-avatar" :src="media(participant.user.avatarUrl)" />
            <span v-else class="mini-avatar mini-avatar-fallback">{{ participant.user.name?.[0] }}</span>
            <span>{{ participant.user.name }}</span>
          </div>
        </div>
      </div>

      <div v-if="showAddMembers && chat.active.type === 'GROUP'" class="chat-card grid add-members-box">
        <div class="row wrap">
          <input v-model="memberQuery" placeholder="Buscar usuários para adicionar" @input="searchMembers" />
        </div>
        <div v-if="memberSearchResults.length" class="grid" style="gap:10px;">
          <div v-for="user in memberSearchResults" :key="user.id" class="user-result">
            <div class="row">
              <img v-if="user.avatarUrl" class="avatar" :src="media(user.avatarUrl)" />
              <div v-else class="avatar">{{ user.name?.[0] }}</div>
              <div>
                <strong>{{ user.name }}</strong>
                <p class="muted small">{{ user.email }}</p>
              </div>
            </div>
            <button class="compact-submit" @click="addMember(user.id)">Adicionar</button>
          </div>
        </div>
      </div>

      <div class="chat-messages" ref="messagesBox">
        <div v-for="m in chat.messages" :key="m.id" :class="['message-bubble', { mine: m.senderId === auth.user?.id }]">
          <small v-if="m.senderId !== auth.user?.id">{{ m.sender?.name }}</small>
          <p class="message-content">
            <template v-for="(part, index) in parseMessage(m.content)" :key="index">
              <a
                v-if="part.type === 'link'"
                :href="part.value"
                target="_blank"
                rel="noopener noreferrer"
                class="chat-link"
              >
                {{ part.value }}
              </a>
              <span v-else>{{ part.value }}</span>
            </template>
          </p>
          <span class="message-time">{{ timeLabel(m.createdAt) }}</span>
        </div>
      </div>

      <form class="chat-composer compact-composer" @submit.prevent="send">
        <input v-model="text" placeholder="Mensagem..." />
        <button class="compact-submit">Enviar</button>
      </form>
    </section>

    <section class="chat-empty" v-else>
      <div class="chat-card">
        <h2>Suas mensagens</h2>
        <p class="muted">Selecione uma conversa, pesquise um usuário ou crie um grupo vazio para começar.</p>
      </div>
    </section>
  </main>
</template>
<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Navbar from '../components/Navbar.vue';
import { useChatStore } from '../store/chat';
import { useAuthStore } from '../store/auth';
import { api, API_URL } from '../utils/api';

const route = useRoute();
const router = useRouter();
const chat = useChatStore();
const auth = useAuthStore();
const text = ref('');
const groupTitle = ref('');
const showGroupForm = ref(false);
const showAddMembers = ref(false);
const searchText = ref('');
const memberQuery = ref('');
const searchResults = ref([]);
const memberSearchResults = ref([]);
const messagesBox = ref(null);

const groupMembers = computed(() => chat.active?.participants || []);

function media(url){ return url?.startsWith('http') ? url : `${API_URL}${url}`; }
function conversationName(c){
  if (c.title) return c.title;
  const other = c.participants?.map(p => p.user).filter(u => u.id !== auth.user?.id);
  return other?.map(u => u.name).join(', ') || 'Conversa';
}
function conversationInitial(c){
  const name = conversationName(c);
  return name?.[0]?.toUpperCase() || 'C';
}
function timeLabel(value){
  if (!value) return '';
  return new Date(value).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}
async function load(){
  chat.listen();
  await chat.fetchConversations();
  const id = route.params.id;
  if (id) {
    const found = chat.conversations.find(c => c.id === id);
    if (found) await chat.openConversation(found);
  }
}
async function open(c){ await chat.openConversation(c); router.push(`/chat/${c.id}`); }
async function send(){
  await chat.send(text.value);
  text.value = '';
  scrollToBottom();
}
async function createGroup(){
  if (!groupTitle.value.trim()) return;
  const group = await chat.createGroup(groupTitle.value);
  groupTitle.value='';
  showGroupForm.value=false;
  router.push(`/chat/${group.id}`);
}
async function searchUsers(){
  if (!searchText.value.trim()) { searchResults.value = []; return; }
  searchResults.value = (await api.get('/users/search', { params: { q: searchText.value } })).data;
}
async function searchMembers(){
  if (!memberQuery.value.trim()) { memberSearchResults.value = []; return; }
  const found = (await api.get('/users/search', { params: { q: memberQuery.value } })).data;
  const existingIds = new Set((chat.active?.participants || []).map((p) => p.user.id));
  memberSearchResults.value = found.filter((user) => !existingIds.has(user.id));
}
async function addMember(userId){
  await chat.addParticipants([userId]);
  memberQuery.value='';
  memberSearchResults.value=[];
  showAddMembers.value=false;
}
async function startDirect(userId){
  const c = await chat.startDirect(userId);
  searchText.value=''; searchResults.value=[];
  router.push(`/chat/${c.id}`);
}
function toggleAddMembers(){
  showAddMembers.value = !showAddMembers.value;
  memberQuery.value='';
  memberSearchResults.value=[];
}
function parseMessage(content = ''){
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = [];
  let lastIndex = 0;

  for (const match of content.matchAll(urlRegex)) {
    if (match.index > lastIndex) {
      parts.push({
        type: 'text',
        value: content.slice(lastIndex, match.index)
      });
    }

    parts.push({
      type: 'link',
      value: match[0]
    });

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({
      type: 'text',
      value: content.slice(lastIndex)
    });
  }

  return parts.length ? parts : [{ type: 'text', value: content }];
}

async function scrollToBottom(){
  await nextTick();
  const el = messagesBox.value;
  if (el) el.scrollTop = el.scrollHeight;
}
onMounted(load);
watch(() => route.params.id, load);
watch(() => chat.messages.length, scrollToBottom);
</script>
