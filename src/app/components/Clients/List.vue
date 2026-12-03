<template>
  <div
    v-for="client in clientsStore.clients"
    :key="client.id"
    class="relative overflow-hidden border-b border-line transition-colors last:border-b-0 hover:bg-raised/40"
  >
    <ClientCard :client="client" />
  </div>
</template>

<script setup lang="ts">
const clientsStore = useClientsStore();
</script>
