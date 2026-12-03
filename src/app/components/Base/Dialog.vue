<template>
  <DialogRoot :modal="true" @update:open="updateOpen">
    <DialogTrigger :class="triggerClass"><slot name="trigger" /></DialogTrigger>
    <DialogPortal>
      <DialogOverlay
        class="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm"
      />
      <DialogContent
        class="hud-panel fixed left-1/2 top-1/2 z-[100] max-h-[85vh] w-[90vw] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto !bg-surface p-6 shadow-2xl focus:outline-none"
      >
        <DialogTitle class="hud-title m-0 text-base text-fg">
          <slot name="title" />
        </DialogTitle>
        <DialogDescription class="mb-5 mt-2 text-sm leading-normal text-muted">
          <slot name="description" />
        </DialogDescription>
        <div class="mt-6 flex flex-wrap justify-end gap-2">
          <slot name="actions" />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script lang="ts" setup>
defineProps<{ triggerClass?: string }>();

const emit = defineEmits<{
  'update:open': [open: boolean];
}>();

function updateOpen(open: boolean) {
  emit('update:open', open);
}
</script>
