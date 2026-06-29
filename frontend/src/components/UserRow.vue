<template>
  <tr>
    <td>{{ user.name }}<div class="muted">{{ user.email }}</div></td>
    <td>{{ user.role }}</td>
    <td>{{ user.active ? 'Ativo' : 'Inativo' }}</td>
    <td>{{ user._count?.posts || 0 }}</td>
    <td class="row">
      <button class="secondary" @click="$emit('toggle-active', user)">{{ user.active ? 'Bloquear' : 'Ativar' }}</button>
      <button class="secondary" @click="$emit('toggle-role', user)">{{ user.role === 'ADMIN' ? 'Tornar user' : 'Tornar admin' }}</button>
    </td>
  </tr>
</template>
<script setup>
defineProps({ user: Object });
defineEmits(['toggle-active','toggle-role']);
</script>
