<template>
  <TooltipProvider>
    <TooltipRoot :open="open" @update:open="open = $event">
      <TooltipTrigger
        class="mx-2 inline-flex h-4 w-4 items-center justify-center text-muted outline-none hover:text-accent"
        as-child
      >
        <button type="button" @click="open = !open">
          <slot />
        </button>
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent
          class="z-[110] max-w-xs select-none whitespace-pre-line border border-accent/60 bg-bg px-3 py-2 text-xs leading-snug text-fg shadow-[0_0_20px_rgb(var(--c-accent)/0.15)] will-change-[transform,opacity]"
          :side-offset="5"
        >
          {{ text }}
          <TooltipArrow class="fill-accent/60" :width="8" />
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>

<script lang="ts" setup>
defineProps<{ text: string }>();

const open = ref(false);
</script>
