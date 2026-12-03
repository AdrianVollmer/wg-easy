<template>
  <main class="flex w-full max-w-5xl flex-col gap-4">
    <h1 class="hud-title text-xl">
      {{ activeMenuItem.name }}<span class="text-accent">_</span>
    </h1>
    <div class="hud-panel p-5">
      <NuxtPage />
    </div>
  </main>
</template>

<script setup lang="ts">
const { t } = useI18n();

const route = useRoute();

const menuItems = computed(() => [
  { id: 'general', name: t('pages.admin.general') },
  { id: 'config', name: t('pages.admin.config') },
  { id: 'interface', name: t('pages.admin.interface') },
  { id: 'hooks', name: t('pages.admin.hooks') },
]);

const defaultItem = computed(() => ({ id: '', name: t('pages.admin.panel') }));

const activeMenuItem = computed(() => {
  return (
    menuItems.value.find((item) => route.path === `/admin/${item.id}`) ??
    defaultItem.value
  );
});
</script>
