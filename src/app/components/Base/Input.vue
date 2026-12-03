<template>
  <input v-model="data" class="hud-input" />
</template>

<script lang="ts" setup>
const data = defineModel<unknown>();
</script>
