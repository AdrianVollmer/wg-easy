<template>
  <div
    class="grid grid-cols-2 border border-line bg-surface/80 sm:grid-cols-3 xl:grid-cols-5"
  >
    <div
      v-for="item in items"
      :key="item.label"
      class="border-line px-3.5 py-2.5 [&:not(:first-child)]:border-l max-sm:[&:nth-child(n+3)]:border-t max-xl:[&:nth-child(n+4)]:border-t"
    >
      <div
        class="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted"
      >
        {{ item.label }}
      </div>
      <div
        class="font-display text-lg font-semibold tracking-[0.04em]"
        :class="item.tone"
      >
        {{ item.value }}
        <small
          v-if="item.sub"
          class="ml-1 font-mono text-[11px] font-normal tracking-normal text-muted"
        >
          {{ item.sub }}
        </small>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const fw = useFirewall();
const { t } = useI18n();

const items = computed(() => {
  const s = fw.stats.value;
  return [
    {
      label: t('firewall.stats.peers'),
      value: s.peers,
      sub: `${s.online} ${t('firewall.stats.online')}`,
    },
    {
      label: t('firewall.stats.paths'),
      value: s.paths,
      sub: t('firewall.stats.of', { total: s.possiblePaths }),
    },
    { label: t('firewall.stats.portScoped'), value: s.portScoped },
    {
      label: t('firewall.stats.oneWay'),
      value: s.broken,
      tone: s.broken > 0 ? 'text-danger' : undefined,
    },
    { label: t('firewall.stats.networks'), value: s.networkEgress },
  ];
});
</script>
