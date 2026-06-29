<template>
  <Navbar />
  <main class="container grid" style="padding:24px 0;">
    <div class="row space wrap">
      <h1>Gerenciamento de Unidades</h1>
      <RouterLink to="/admin"><button class="secondary">Voltar</button></RouterLink>
    </div>

    <section class="card grid">
      <h2>Cadastrar nova unidade</h2>
      <input v-model="form.name" placeholder="Nome da unidade" />
      <input v-model="form.description" placeholder="Descrição" />
      <button @click="createUnit">Salvar unidade</button>
    </section>

    <section class="grid">
      <article class="card grid" v-for="unit in admin.units" :key="unit.id">
        <div class="row space wrap">
          <div>
            <strong>{{ unit.name }}</strong>
            <p class="muted">{{ unit.description || 'Sem descrição' }}</p>
          </div>
          <span class="badge">{{ unit.active ? 'Ativa' : 'Inativa' }}</span>
        </div>
        <div class="row wrap">
          <button class="secondary" @click="toggleActive(unit)">{{ unit.active ? 'Desativar' : 'Ativar' }}</button>
        </div>
      </article>
    </section>
  </main>
</template>
<script setup>
import { onMounted, reactive } from 'vue';
import Navbar from '../../components/Navbar.vue';
import { useAdminStore } from '../../store/admin';
const admin = useAdminStore();
const form = reactive({ name: '', description: '' });
onMounted(admin.loadUnits);
async function createUnit(){
  if (!form.name.trim()) return;
  await admin.createUnit(form);
  form.name=''; form.description='';
}
async function toggleActive(unit){ await admin.updateUnit(unit.id, { active: !unit.active }); }
</script>
