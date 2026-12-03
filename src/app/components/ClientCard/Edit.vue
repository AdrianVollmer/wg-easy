<template>
  <NuxtLink class="hud-icon-btn" :to="`/clients/${client.id}`">
    <IconsEdit class="w-5" />
  </NuxtLink>
</template>

<script setup lang="ts">
defineProps<{
  client: LocalClient;
}>();
</script>
