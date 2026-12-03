<template>
  <NuxtLink to="/" class="flex items-center gap-3">
    <svg
      width="30"
      height="30"
      viewBox="0 0 30 30"
      aria-hidden="true"
      class="shrink-0 text-accent drop-shadow-[0_0_6px_rgb(var(--c-accent)/0.5)]"
    >
      <path
        d="M15 1.5 27 8.5v13L15 28.5 3 21.5v-13z"
        fill="none"
        stroke="currentColor"
        stroke-width="1.4"
      />
      <path
        d="M9 11l3 8 3-6 3 6 3-8"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
      />
    </svg>
    <span class="leading-tight">
      <span class="hud-title block text-[15px] tracking-[0.16em]">
        WG-Easy
      </span>
      <span
        v-if="globalStore.information"
        class="block font-mono text-[11px] text-muted"
      >
        {{ globalStore.information.currentRelease }}
      </span>
    </span>
  </NuxtLink>
</template>

<script setup lang="ts">
const globalStore = useGlobalStore();
</script>
