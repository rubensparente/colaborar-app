<template>
  <Navbar />
  <main class="container" style="padding:24px 0;">
    <h1>Logs de Auditoria</h1>
    <RouterLink to="/admin"><button class="secondary">Voltar</button></RouterLink>
    <section class="card" style="overflow:auto; margin-top:16px;">
      <table class="table">
        <thead><tr><th>Data</th><th>Ação</th><th>Entidade</th><th>Admin</th><th>Dados</th></tr></thead>
        <tbody>
          <tr v-for="log in admin.logs" :key="log.id">
            <td>{{ new Date(log.createdAt).toLocaleString('pt-BR') }}</td>
            <td>{{ log.action }}</td>
            <td>{{ log.entity }}</td>
            <td>{{ log.user?.name || '-' }}</td>
            <td>{{ log.metadata }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>
<script setup>
import { onMounted } from 'vue';
import Navbar from '../../components/Navbar.vue';
import { useAdminStore } from '../../store/admin';
const admin = useAdminStore();
onMounted(admin.loadLogs);
</script>
