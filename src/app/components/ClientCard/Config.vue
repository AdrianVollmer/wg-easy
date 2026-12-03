<template>
  <a
    :href="'/api/client/' + client.id + '/configuration'"
    download
    class="hud-icon-btn"
    :title="$t('client.downloadConfig')"
  >
    <IconsDownload class="w-5" />
  </a>
</template>

<script setup lang="ts">
defineProps<{
  client: LocalClient;
}>();
</script>
