<template>
  <textarea v-model="data" class="hud-input font-mono" />
</template>

<script lang="ts" setup>
const data = defineModel<string>();
</script>
