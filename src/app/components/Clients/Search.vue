<template>
  <div class="relative">
    <div class="relative flex h-full items-center">
      <IconsMagnifyingGlass class="absolute left-2.5 h-4 w-4 text-muted" />
      <input
        v-model="searchQuery"
        type="text"
        :placeholder="$t('client.search')"
        class="hud-input w-full px-8 py-2 font-mono"
        @input="updateSearch"
      />
      <button
        v-if="searchQuery"
        class="absolute right-2 flex h-5 w-5 items-center justify-center text-muted hover:text-accent"
        aria-label="Clear search"
        @click="clearSearch"
      >
        <IconsClose class="h-3 w-3" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const clientsStore = useClientsStore();
const searchQuery = ref('');

const updateSearch = useDebounceFn(() => {
  clientsStore.setSearchQuery(searchQuery.value);
}, 300);

function clearSearch() {
  searchQuery.value = '';
  clientsStore.setSearchQuery('');
}
</script>
