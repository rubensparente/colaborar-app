<template>
  <article class="post-card premium-post-card">
    <header class="post-card-header">
      <RouterLink class="post-author" :to="`/profile/${post.author.id}`">
        <img v-if="post.author.avatarUrl" class="avatar post-avatar" :src="media(post.author.avatarUrl)" />
        <div v-else class="avatar post-avatar">{{ post.author.name[0] }}</div>
        <div class="post-author-copy">
          <strong>{{ post.author.name }}</strong>
          <div class="post-meta-row">
            <span class="muted small">{{ new Date(post.createdAt).toLocaleString('pt-BR') }}</span>
            <span class="post-dot">•</span>
            <span class="post-audience">{{ post.visibility === 'UNITS' ? audienceLabel : 'Público' }}</span>
          </div>
        </div>
      </RouterLink>

      <div class="post-head-actions">
        <span class="badge audience-badge">{{ post.visibility === 'UNITS' ? 'Direcionado' : 'Público' }}</span>
        <button v-if="canEditPost" class="ghost-action" @click="startEditPost">Editar</button>
        <button v-if="canDelete" class="ghost-danger" @click="$emit('remove', post.id)">Excluir</button>
      </div>
    </header>

    <section class="post-card-body">
      <div v-if="editingPost" class="edit-post-box">
        <textarea v-model="editContent" maxlength="1000"></textarea>
        <div class="row wrap">
          <label class="edit-radio"><input type="radio" value="PUBLIC" v-model="editVisibility" /> Público</label>
          <label class="edit-radio"><input type="radio" value="UNITS" v-model="editVisibility" /> Unidades</label>
        </div>

        <div v-if="editVisibility === 'UNITS'" class="unit-selector-pro">
          <label v-for="unit in units" :key="unit.id" :class="['unit-pill', { selected: editUnitIds.includes(unit.id) }]">
            <input type="checkbox" :value="unit.id" v-model="editUnitIds" />
            <span>{{ unit.name }}</span>
          </label>
        </div>

        <div class="row wrap edit-actions">
          <button class="secondary" @click="cancelEditPost" type="button">Cancelar</button>
          <button @click="savePostEdit" type="button" :disabled="!editContent.trim()">Salvar publicação</button>
        </div>
      </div>

      <p v-else class="post-content">{{ post.content }}</p>

      <div v-if="post.mediaType === 'image' || post.mediaType === 'video'" class="post-media-frame">
        <img v-if="post.mediaType === 'image'" class="post-media" :src="media(post.mediaUrl)" />
        <video v-if="post.mediaType === 'video'" class="post-media" controls :src="media(post.mediaUrl)"></video>
      </div>
    </section>

    <footer class="post-card-footer">
      <div class="action-row premium-action-row">
        <button class="icon-btn premium-icon-btn" :class="{ active: post.likedByMe }" @click="$emit('like', post.id)">
          <span>{{ post.likedByMe ? '♥' : '♡' }}</span>
          <small>{{ post._count.likes }}</small>
        </button>
        <button class="icon-btn premium-icon-btn" @click="toggleComments">
          <span>💬</span>
          <small>{{ post._count.comments }}</small>
        </button>
        <button class="icon-btn premium-icon-btn" @click="$emit('share', post)">
          <span>✈</span>
          <small>Compartilhar</small>
        </button>
        <button class="icon-btn premium-icon-btn danger-link" @click="showReport = !showReport">
          <span>⚑</span>
          <small>Denunciar</small>
        </button>
      </div>

      <form v-if="showComments" class="post-inline-form" @submit.prevent="sendComment">
        <input v-model="comment" placeholder="Escreva um comentário" />
        <button>Comentar</button>
      </form>

      <form v-if="showReport" class="post-inline-form" @submit.prevent="sendReport">
        <input v-model="reason" placeholder="Motivo da denúncia" />
        <button class="danger">Enviar</button>
      </form>

      <div v-if="showComments && post.comments?.length" class="comment-list premium-comment-list">
        <div v-for="c in post.comments" :key="c.id" class="comment-item premium-comment-item">
          <div class="comment-head row space wrap">
            <strong>{{ c.user.name }}</strong>
            <div v-if="canManageComment(c)" class="row wrap">
              <button class="comment-action-btn" @click="startEditComment(c)" type="button">Editar</button>
              <button class="comment-action-btn danger-text" @click="$emit('delete-comment', c.id)" type="button">Excluir</button>
            </div>
          </div>

          <div v-if="editingCommentId === c.id" class="edit-comment-box">
            <input v-model="editCommentContent" placeholder="Editar comentário" />
            <div class="row wrap">
              <button class="secondary compact-btn" @click="cancelEditComment" type="button">Cancelar</button>
              <button class="compact-btn" @click="saveCommentEdit(c.id)" type="button" :disabled="!editCommentContent.trim()">Salvar</button>
            </div>
          </div>

          <span v-else>{{ c.content }}</span>
        </div>
      </div>
    </footer>
  </article>
</template>
<script setup>
import { computed, onMounted, ref } from 'vue';
import { API_URL, api } from '../utils/api';
import { useAuthStore } from '../store/auth';

const props = defineProps({ post: Object });
const emit = defineEmits(['like','comment','remove','report','share','edit-post','edit-comment','delete-comment']);
const auth = useAuthStore();

const comment = ref('');
const reason = ref('');
const showReport = ref(false);
const showComments = ref(false);

const editingPost = ref(false);
const editContent = ref('');
const editVisibility = ref('PUBLIC');
const editUnitIds = ref([]);
const units = ref([]);

const editingCommentId = ref(null);
const editCommentContent = ref('');

const canDelete = computed(() => auth.isAdmin || auth.user?.id === props.post.author.id);
const canEditPost = computed(() => auth.isAdmin || auth.user?.id === props.post.author.id);

const audienceLabel = computed(() => {
  const names = props.post.targetUnits?.map((item) => item.unit?.name).filter(Boolean) || [];
  return names.length ? `Unidades: ${names.join(', ')}` : 'Unidades';
});

onMounted(async () => {
  units.value = (await api.get('/units')).data;
});

function media(url){ return url?.startsWith('http') ? url : `${API_URL}${url}`; }

function sendComment(){
  if(!comment.value.trim()) return;
  emit('comment', props.post.id, comment.value);
  comment.value='';
}

function sendReport(){
  if(!reason.value.trim()) return;
  emit('report', props.post.id, reason.value);
  reason.value='';
  showReport.value=false;
}

function toggleComments(){
  showComments.value = !showComments.value;
}

function startEditPost(){
  editingPost.value = true;
  editContent.value = props.post.content;
  editVisibility.value = props.post.visibility || 'PUBLIC';
  editUnitIds.value = props.post.targetUnits?.map((item) => item.unitId) || [];
}

function cancelEditPost(){
  editingPost.value = false;
}

function savePostEdit(){
  emit('edit-post', props.post.id, {
    content: editContent.value,
    visibility: editVisibility.value,
    unitIds: editVisibility.value === 'UNITS' ? editUnitIds.value : []
  });
  editingPost.value = false;
}

function canManageComment(commentItem){
  return auth.isAdmin || auth.user?.id === commentItem.userId || auth.user?.id === commentItem.user?.id;
}

function startEditComment(commentItem){
  editingCommentId.value = commentItem.id;
  editCommentContent.value = commentItem.content;
}

function cancelEditComment(){
  editingCommentId.value = null;
  editCommentContent.value = '';
}

function saveCommentEdit(commentId){
  emit('edit-comment', commentId, editCommentContent.value);
  cancelEditComment();
}
</script>
