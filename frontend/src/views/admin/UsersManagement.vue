<template>
  <Navbar />
  <main class="container grid" style="padding:24px 0;">
    <div class="row space wrap">
      <h1>Gerenciamento de Usuários</h1>
      <RouterLink to="/admin"><button class="secondary">Voltar</button></RouterLink>
    </div>

    <section class="card" style="overflow:auto;">
      <table class="table">
        <thead>
          <tr><th>Usuário</th><th>Perfil</th><th>Status</th><th>Posts</th><th>Unidades</th><th>Ações</th></tr>
        </thead>
        <tbody>
          <tr v-for="u in admin.users" :key="u.id">
            <td>{{ u.name }}<div class="muted">{{ u.email }}</div></td>
            <td>{{ u.role }}</td>
            <td>
              <span :class="['status-pill', u.active ? 'approved' : 'pending']">
                {{ u.active ? 'Ativo' : 'Aguardando aprovação' }}
              </span>
            </td>
            <td>{{ u._count?.posts || 0 }}</td>
            <td>{{ unitLabel(u) }}</td>
            <td class="row wrap">
              <button :class="u.active ? 'secondary' : 'approve-btn'" @click="toggleActive(u)">
                {{ u.active ? 'Bloquear' : 'Aprovar acesso' }}
              </button>
              <button class="secondary" @click="toggleRole(u)">{{ u.role === 'ADMIN' ? 'Tornar user' : 'Tornar admin' }}</button>
              <button @click="selectUser(u)">Unidades</button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <section v-if="selectedUser" class="card grid">
      <div class="row space wrap">
        <h2>Unidades de {{ selectedUser.name }}</h2>
        <button class="secondary" @click="selectedUser = null">Fechar</button>
      </div>
      <div class="checkbox-grid">
        <label v-for="unit in admin.units" :key="unit.id" class="check-card">
          <input type="checkbox" :value="unit.id" v-model="selectedUnitIds" />
          <span>{{ unit.name }}</span>
        </label>
      </div>
      <button @click="saveUnits">Salvar unidades</button>
    </section>
  </main>
</template>
<script setup>
import { onMounted, ref } from 'vue';
import Navbar from '../../components/Navbar.vue';
import { useAdminStore } from '../../store/admin';
const admin = useAdminStore();
const selectedUser = ref(null);
const selectedUnitIds = ref([]);
onMounted(async () => { await Promise.all([admin.loadUsers(), admin.loadUnits()]); });
function unitLabel(user){ return user.unitMemberships?.map((item) => item.unit.name).join(', ') || '-'; }
function toggleActive(user){ admin.updateUser(user.id, { active: !user.active }); }
function toggleRole(user){ admin.updateUser(user.id, { role: user.role === 'ADMIN' ? 'USER' : 'ADMIN' }); }
async function selectUser(user){
  selectedUser.value = user;
  await admin.loadUserUnits(user.id);
  selectedUnitIds.value = admin.selectedUserUnits.map((item) => item.unitId);
}
async function saveUnits(){
  await admin.updateUserUnits(selectedUser.value.id, selectedUnitIds.value);
  selectedUser.value = null;
}
</script>
