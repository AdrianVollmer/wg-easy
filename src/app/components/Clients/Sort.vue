<template>
  <BaseSecondaryButton @click="toggleSort">
    <IconsArrowDown v-if="globalStore.sortClient === 'asc'" class="w-4" />
    <IconsArrowUp v-else class="w-4" />
    <span>{{ $t('client.sort') }}</span>
  </BaseSecondaryButton>
</template>

<script setup lang="ts">
const globalStore = useGlobalStore();
const clientsStore = useClientsStore();

function toggleSort() {
  globalStore.sortClient = globalStore.sortClient === 'asc' ? 'desc' : 'asc';
  clientsStore.refresh().catch(console.error);
}
</script>
