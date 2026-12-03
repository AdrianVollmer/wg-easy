<template>
  <ToastRoot
    v-for="(e, i) in count"
    :key="i"
    :class="[
      `grid grid-cols-[auto_max-content] items-center gap-x-3 border bg-surface p-3 text-fg shadow-xl backdrop-blur [grid-template-areas:_'title_action'_'description_action'] data-[swipe=cancel]:translate-x-0 data-[swipe=move]:translate-x-[var(--reka-toast-swipe-move-x)]`,
      {
        'border-accent/60 shadow-[0_0_20px_rgb(var(--c-accent)/0.15)]':
          e.type === 'success',
        'border-danger/60 text-danger': e.type === 'error',
      },
    ]"
  >
    <ToastTitle
      class="mb-1 font-display text-xs font-semibold uppercase tracking-[0.12em] [grid-area:_title]"
    >
      {{ e.title }}
    </ToastTitle>
    <ToastDescription class="m-0 text-sm [grid-area:_description]">{{
      e.message
    }}</ToastDescription>
    <ToastAction as-child alt-text="toast" class="[grid-area:_action]">
      <slot />
    </ToastAction>
    <ToastClose aria-label="Close">
      <span aria-hidden>×</span>
    </ToastClose>
  </ToastRoot>
</template>

<script setup lang="ts">
defineExpose({
  publish,
});

const count = reactive<ToastParams[]>([]);

function publish(e: ToastParams) {
  count.push({ type: e.type, title: e.title, message: e.message });
}
</script>
