<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 22 22"
    class="shrink-0"
    :class="network ? 'text-violet' : 'text-accent'"
    aria-hidden="true"
  >
    <rect
      x=".5"
      y=".5"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      stroke-opacity=".4"
    />
    <template v-if="network">
      <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" />
      <ellipse
        cx="11"
        cy="11"
        rx="3"
        ry="7"
        fill="none"
        stroke="currentColor"
      />
      <path d="M4 11h14" stroke="currentColor" />
    </template>
    <rect
      v-for="([x, y], i) in cells"
      v-else
      :key="i"
      :x="3.5 + x * 3"
      :y="3.5 + y * 3"
      width="2.4"
      height="2.4"
      fill="currentColor"
    />
  </svg>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{ seed?: string; network?: boolean; size?: number }>(),
  { seed: '', network: false, size: 22 }
);

const cells = computed(() => keyGlyphCells(props.seed));
</script>
