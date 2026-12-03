<template>
  <div
    v-if="!globalStore.information?.insecure && !https"
    class="mx-auto w-fit border border-danger/50 bg-danger/10 p-4 font-mono text-sm text-danger"
  >
    <p class="text-center">{{ $t('login.insecure') }}</p>
  </div>
</template>

<script lang="ts" setup>
const globalStore = useGlobalStore();

const https = ref(false);

onMounted(() => {
  if (window.location.protocol === 'https:') {
    https.value = true;
  } else {
    https.value = false;
  }
});
</script>
