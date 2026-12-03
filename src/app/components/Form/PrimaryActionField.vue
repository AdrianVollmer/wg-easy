<template>
  <input
    :value="label"
    :type="type ?? 'button'"
    class="hud-btn-primary col-span-2 focus:outline-0 focus:ring-0"
  />
</template>

<script lang="ts" setup>
import type { InputTypeHTMLAttribute } from 'vue';

defineProps<{
  label: string;
  type?: InputTypeHTMLAttribute;
}>();
</script>
