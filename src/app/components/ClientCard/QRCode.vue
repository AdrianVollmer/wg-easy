<template>
  <ClientsQRCodeDialog :qr-code="`./api/client/${client.id}/qrcode.svg`">
    <div class="hud-icon-btn cursor-pointer" :title="$t('client.showQR')">
      <IconsQRCode class="w-5" />
    </div>
  </ClientsQRCodeDialog>
</template>

<script setup lang="ts">
defineProps<{
  client: LocalClient;
}>();
</script>
