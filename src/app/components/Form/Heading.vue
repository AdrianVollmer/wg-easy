<template>
  <h3
    class="hud-title col-span-full flex items-center gap-1 border-l-2 border-accent pl-3 pt-6 text-sm text-fg"
  >
    <slot />
    <BaseTooltip v-if="description" :text="description">
      <IconsInfo class="size-4" />
    </BaseTooltip>
  </h3>
</template>

<script lang="ts" setup>
defineProps<{ description?: string }>();
</script>
