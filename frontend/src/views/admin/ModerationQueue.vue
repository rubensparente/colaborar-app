<template>
  <Navbar />
  <main class="container grid" style="padding:24px 0;">
    <h1>Fila de Moderação</h1>
    <p class="muted">Ao ocultar uma publicação denunciada, ela deixa de aparecer no feed, mas permanece registrada no banco e nos logs administrativos.</p>
    <RouterLink to="/admin"><button class="secondary">Voltar</button></RouterLink>
    <section v-for="r in admin.reports" :key="r.id" class="card grid">
      <div class="row space wrap"><strong>{{ r.reason }}</strong><span>{{ r.status }}</span></div>
      <p>{{ r.post.content }}</p>
      <p class="muted">Denunciante: {{ r.reporter.name }} · Autor: {{ r.post.author.name }}</p>
      <div class="row wrap">
        <button @click="admin.updateReport(r.id, 'REVIEWED')">Revisado</button>
        <button class="secondary" @click="admin.updateReport(r.id, 'DISMISSED')">Dispensar</button>
        <button class="danger" @click="admin.updateReport(r.id, 'REMOVED')">Ocultar publicação</button>
      </div>
    </section>
  </main>
</template>
<script setup>
import { onMounted } from 'vue';
import Navbar from '../../components/Navbar.vue';
import { useAdminStore } from '../../store/admin';
const admin = useAdminStore();
onMounted(admin.loadReports);
</script>
