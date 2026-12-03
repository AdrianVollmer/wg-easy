<template>
  <div class="flex items-center gap-2 border-t border-line pt-3">
    <NuxtLink
      to="/me"
      class="flex min-w-0 flex-1 items-center gap-2 text-sm text-muted transition hover:text-fg"
    >
      <BaseAvatar
        class="size-8 shrink-0 !rounded-none border border-line-hi !bg-raised font-display text-accent"
      >
        {{ fallbackName }}
      </BaseAvatar>
      <span class="min-w-0">
        <span class="block truncate text-fg">{{
          authStore.userData?.name
        }}</span>
        <span class="block truncate font-mono text-[11px]">
          @{{ authStore.userData?.username }}
        </span>
      </span>
    </NuxtLink>
    <button
      class="p-2 text-muted transition hover:text-danger"
      :title="$t('general.logout')"
      :aria-label="$t('general.logout')"
      @click.prevent="submit"
    >
      <IconsLogout class="h-5" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { $fetch } from '#imports';

const authStore = useAuthStore();

const _submit = useSubmit(
  (data) =>
    $fetch('/api/session', {
      method: 'delete',
      body: data,
    }),
  {
    revert: async () => {
      await navigateTo('/login');
    },
    noSuccessToast: true,
  }
);

function submit() {
  return _submit(undefined);
}

const fallbackName = computed(() => {
  return authStore.userData?.name
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('');
});
</script>
