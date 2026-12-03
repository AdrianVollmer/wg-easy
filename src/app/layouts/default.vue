<template>
  <div
    v-if="loggedIn"
    class="lg:grid lg:min-h-screen lg:grid-cols-[216px_minmax(0,1fr)]"
  >
    <UiSidebar />
    <div class="flex min-w-0 flex-col px-4 py-5 lg:px-7">
      <HeaderUpdate class="mb-4" />
      <slot />
      <UiFooter />
    </div>
  </div>
  <div v-else class="flex min-h-screen flex-col">
    <header class="flex justify-end p-4">
      <HeaderLangSelector />
    </header>
    <slot />
    <UiFooter />
  </div>
</template>

<script setup lang="ts">
const route = useRoute();

const loggedIn = computed(
  () => route.path !== '/login' && route.path !== '/login/2fa'
);
</script>
