<template>
  <header class="topbar">
    <div class="topbar-inner">
      <RouterLink to="/" class="brand-block">
        <span class="brand-mark">C</span>
        <span class="brand-copy">
          <strong>Colaborar</strong>
          <small>Comunicação interna</small>
        </span>
      </RouterLink>

      <nav class="main-nav" aria-label="Menu principal">
        <RouterLink to="/" class="nav-pill" aria-label="Ir para o feed" data-speak="Feed">
          <span class="nav-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M3 10.5 12 3l9 7.5" />
              <path d="M5 9.5V21h14V9.5" />
            </svg>
          </span>
          <span>Feed</span>
        </RouterLink>

        <RouterLink v-if="auth.user" :to="`/profile/${auth.user.id}`" class="nav-pill">
          <span class="nav-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
          </span>
          <span>Perfil</span>
        </RouterLink>

        <RouterLink v-if="auth.user" to="/chat" class="nav-pill">
          <span class="nav-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-4.1-1.1L3 20l1.2-4.7A8.5 8.5 0 1 1 21 11.5Z" />
            </svg>
          </span>
          <span>Chat</span>
        </RouterLink>
      </nav>

      <div class="topbar-actions">
        <div class="accessibility-group">
          <AccessibilityControls />
        </div>

        <button class="toolbar-btn icon-only-btn" @click="theme.toggle()" :aria-label="theme.dark ? 'Ativar tema claro' : 'Ativar tema escuro'" data-speak="Tema" :title="theme.dark ? 'Mudar para tema claro' : 'Mudar para tema escuro'">
          <span class="nav-icon" aria-hidden="true">
            <svg v-if="theme.dark" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="M4.93 4.93 6.34 6.34" />
              <path d="M17.66 17.66 19.07 19.07" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="M4.93 19.07 6.34 17.66" />
              <path d="M17.66 6.34 19.07 4.93" />
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M21 12.8A8.7 8.7 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
            </svg>
          </span>
        </button>

        <div class="user-menu-wrap" v-if="auth.user" ref="menuRef">
          <button
            class="user-chip user-chip-button"
            @click="toggleMenu"
            aria-label="Abrir menu do usuário"
            data-speak="Menu do usuário"
          >
            <img v-if="auth.user.avatarUrl" class="topbar-avatar" :src="media(auth.user.avatarUrl)" />
            <span v-else class="topbar-avatar initials">{{ initials }}</span>
            <span class="user-chip-copy">
              <strong>{{ auth.user.name }}</strong>
              <small>{{ auth.isAdmin ? 'Administrador' : 'Usuário' }}</small>
            </span>
            <span class="menu-caret" :class="{ open: menuOpen }">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </span>
          </button>

          <Transition name="user-dropdown">
            <div v-if="menuOpen" class="user-dropdown">
              <RouterLink
                v-if="auth.isAdmin"
                to="/admin"
                class="user-dropdown-item"
                @click="closeMenu"
                data-speak="Admin"
              >
                <span class="dropdown-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M4 13h6V4H4z" />
                    <path d="M14 20h6v-9h-6z" />
                    <path d="M14 10h6V4h-6z" />
                    <path d="M4 20h6v-3H4z" />
                  </svg>
                </span>
                <span>Admin</span>
              </RouterLink>

              <button class="user-dropdown-item danger" @click="logout" data-speak="Sair">
                <span class="dropdown-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <path d="m16 17 5-5-5-5" />
                    <path d="M21 12H9" />
                  </svg>
                </span>
                <span>Sair</span>
              </button>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import { useThemeStore } from '../store/theme';
import AccessibilityControls from './AccessibilityControls.vue';
import { API_URL } from '../utils/api';

const router = useRouter();
const auth = useAuthStore();
const theme = useThemeStore();
const menuOpen = ref(false);
const menuRef = ref(null);

const initials = computed(() => {
  const name = auth.user?.name || 'U';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
});

function media(url){
  return url?.startsWith('http') ? url : `${API_URL}${url}`;
}

function toggleMenu(){
  menuOpen.value = !menuOpen.value;
}

function closeMenu(){
  menuOpen.value = false;
}

function handleClickOutside(event){
  if (!menuRef.value) return;
  if (!menuRef.value.contains(event.target)) closeMenu();
}

function logout(){
  auth.logout();
  closeMenu();
  router.push('/login');
}

onMounted(() => document.addEventListener('click', handleClickOutside));
onBeforeUnmount(() => document.removeEventListener('click', handleClickOutside));
</script>
