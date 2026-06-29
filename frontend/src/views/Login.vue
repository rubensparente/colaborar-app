<template>
  <main class="auth">
    <section class="card auth-card grid">
      <h1>{{ isRegister ? 'Cadastro' : 'Login' }}</h1>
      <form class="grid" @submit.prevent="submit">
        <input v-if="isRegister" v-model="form.name" placeholder="Nome" />
        <input v-model="form.email" placeholder="E-mail" type="email" />
        <input v-model="form.password" placeholder="Senha" type="password" />

        <select v-if="isRegister" v-model="form.unitId">
          <option value="">Selecione sua unidade</option>
          <option v-for="unit in units" :key="unit.id" :value="unit.id">
            {{ unit.name }}
          </option>
        </select>

        <button>{{ isRegister ? 'Criar conta' : 'Entrar' }}</button>
        <button type="button" class="secondary" @click="isRegister = !isRegister">
          {{ isRegister ? 'Já tenho conta' : 'Criar cadastro' }}
        </button>
        <p v-if="success" class="approval-message">{{ success }}</p>

        <div v-if="approvalWarning" class="approval-wait-card">
          <strong>Acesso aguardando aprovação</strong>
          <p>{{ approvalWarning }}</p>
        </div>

        <p v-if="error" class="muted">{{ error }}</p>
      </form>
    </section>
  </main>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import { api } from '../utils/api';

const auth = useAuthStore();
const router = useRouter();
const isRegister = ref(false);
const error = ref('');
const success = ref('');
const approvalWarning = ref('');
const units = ref([]);
const form = reactive({ name: '', email: '', password: '', unitId: '' });

onMounted(async () => {
  units.value = (await api.get('/units')).data;
});

async function submit(){
  try {
    error.value='';
    success.value='';
    approvalWarning.value='';
    const payload = { ...form };
    if (!payload.unitId) delete payload.unitId;

    if (isRegister.value) {
      const result = await auth.register(payload);
      success.value = result.message || 'Cadastro enviado para aprovação do administrador.';
      form.name = '';
      form.email = '';
      form.password = '';
      form.unitId = '';
      isRegister.value = false;
      return;
    }

    await auth.login(payload);
    router.push('/');
  } catch(e) {
    const message = e.response?.data?.message || 'Erro ao autenticar.';

    if (message.toLowerCase().includes('aguardando aprovação')) {
      approvalWarning.value = 'Seu cadastro já foi recebido, mas ainda está pendente. Aguarde a liberação do administrador para acessar o sistema.';
      return;
    }

    error.value = message;
  }
}
</script>
