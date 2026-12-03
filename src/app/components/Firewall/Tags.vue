<template>
  <span class="flex flex-wrap justify-end gap-1">
    <span
      v-if="link.all"
      class="hud-tag"
      :class="
        link.kind === 'network'
          ? 'border-violet/40 text-violet'
          : 'border-accent/40 text-accent'
      "
    >
      {{ $t('firewall.any') }}
    </span>
    <span
      v-for="port in link.ports"
      v-else
      :key="`${port.port}/${port.proto}`"
      class="hud-tag border-warn/40 text-warn"
    >
      {{ port.port }}/{{ port.proto === 'both' ? 'tcp+udp' : port.proto }}
    </span>
  </span>
</template>

<script setup lang="ts">
defineProps<{ link: FwLink }>();
</script>
