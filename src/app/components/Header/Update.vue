<template>
  <div
    v-if="
      globalStore.information?.updateAvailable &&
      authStore.userData &&
      hasPermissions(authStore.userData, 'admin', 'any')
    "
    class="border border-violet/50 bg-violet/10 p-4 text-sm text-fg"
    :title="`v${globalStore.information.currentRelease} → v${globalStore.information.latestRelease.version}`"
  >
    <div class="container mx-auto flex flex-auto flex-row items-center">
      <div class="flex-grow">
        <p class="hud-title text-violet">{{ $t('update.updateAvailable') }}</p>
        <p>{{ globalStore.information.latestRelease.changelog }}</p>
      </div>

      <a
        :href="`https://github.com/wg-easy/wg-easy/releases/tag/${globalStore.information.latestRelease.version}`"
        target="_blank"
        class="hud-btn float-right flex-shrink-0 border-violet text-violet hover:bg-violet hover:text-on-accent"
      >
        {{ $t('update.update') }} →
      </a>
    </div>
  </div>
</template>

<script lang="ts" setup>
const globalStore = useGlobalStore();
const authStore = useAuthStore();
</script>
