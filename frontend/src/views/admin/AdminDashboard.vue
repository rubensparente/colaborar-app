<template>
  <Navbar />
  <main class="container" style="padding:24px 0;">
    <h1>Dashboard Administrador</h1>
    <div class="admin-tabs">
      <RouterLink to="/admin/users"><button class="secondary">Usuários</button></RouterLink>
      <RouterLink to="/admin/units"><button class="secondary">Unidades</button></RouterLink>
      <RouterLink to="/admin/moderation"><button class="secondary">Moderação</button></RouterLink>
      <RouterLink to="/admin/logs"><button class="secondary">Logs</button></RouterLink>
    </div>
    <section class="grid grid-4" v-if="admin.dashboard">
      <ChartCard title="Usuários" :value="admin.dashboard.users" />
      <ChartCard title="Posts" :value="admin.dashboard.posts" />
      <ChartCard title="Comentários" :value="admin.dashboard.comments" />
      <ChartCard title="Unidades" :value="admin.dashboard.units" />
      <ChartCard title="Aguardando aprovação" :value="admin.dashboard.pendingUsers" />
    </section>
  </main>
</template>
<script setup>
import { onMounted } from 'vue';
import Navbar from '../../components/Navbar.vue';
import ChartCard from '../../components/ChartCard.vue';
import { useAdminStore } from '../../store/admin';
const admin = useAdminStore();
onMounted(admin.loadDashboard);
</script>
