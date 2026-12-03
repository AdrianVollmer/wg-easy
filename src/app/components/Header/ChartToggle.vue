<template>
  <Toggle
    :model-value="globalStore.uiShowCharts"
    class="hud-control group w-8 justify-center px-0 data-[state=on]:border-accent/60 data-[state=on]:text-accent"
    :title="$t('layout.toggleCharts')"
    @update:model-value="globalStore.toggleCharts"
  >
    <IconsChart
      class="h-4 w-4 transition group-data-[state=on]:fill-accent/30"
    />
  </Toggle>
</template>

<script lang="ts" setup>
const globalStore = useGlobalStore();
</script>
