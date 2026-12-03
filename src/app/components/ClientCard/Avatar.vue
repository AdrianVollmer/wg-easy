<template>
  <div
    class="relative mt-1 h-10 w-10 self-start border border-line-hi bg-raised"
  >
    <BaseAvatar :img="client.avatar" class="h-full w-full !rounded-none">
      <FirewallGlyph :seed="client.publicKey" :size="26" />
    </BaseAvatar>

    <div
      v-if="
        isPeerConnected({
          latestHandshakeAt: client.latestHandshakeAt
            ? new Date(client.latestHandshakeAt)
            : null,
        })
      "
    >
      <div
        class="absolute -bottom-1 -right-1 h-3.5 w-3.5 animate-ping bg-accent/40"
      />
      <div
        class="absolute -bottom-px -right-px h-2 w-2 bg-accent shadow-glow"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  client: LocalClient;
}>();
</script>
