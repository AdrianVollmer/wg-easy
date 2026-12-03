<template>
  <div
    class="break-all font-display text-sm font-medium uppercase tracking-[0.08em] text-fg md:text-base"
    :title="$t('client.createdOn', { date: $d(new Date(client.createdAt)) })"
  >
    {{ client.name }}
  </div>
</template>

<script setup lang="ts">
defineProps<{
  client: LocalClient;
}>();
</script>
