<template>
  <div
    :class="`absolute bottom-0 left-0 right-0 z-0 h-8 ${globalStore.uiChartType === 'line' && 'line-chart'}`"
  >
    <BaseChart :options="chartOptionsTX" :series="client.transferTxSeries" />
  </div>
  <div
    :class="`absolute left-0 right-0 top-0 z-0 h-8 ${globalStore.uiChartType === 'line' && 'line-chart'}`"
  >
    <BaseChart
      :options="chartOptionsRX"
      :series="client.transferRxSeries"
      style="transform: scaleY(-1)"
    />
  </div>
</template>

<script setup lang="ts">
import type { ApexChart, ApexOptions } from 'apexcharts';

defineProps<{
  client: LocalClient;
}>();

const globalStore = useGlobalStore();

const chartOptionsTX = computed(() => optionsFor(CHART_COLORS.tx));
const chartOptionsRX = computed(() => optionsFor(CHART_COLORS.rx));

function optionsFor(color: string) {
  const props = UI_CHART_PROPS[globalStore.uiChartType];
  const { type, opacity, ...gradient } = { opacity: undefined, ...props.fill };
  return {
    ...chartOptions,
    colors: [color],
    chart: { ...chartOptions.chart, type: globalStore.uiChartType },
    stroke: { ...chartOptions.stroke, width: props.strokeWidth },
    fill: {
      type,
      opacity,
      gradient: { ...chartOptions.fill.gradient, ...gradient },
    },
  };
}

const chartOptions = {
  chart: {
    type: undefined as ApexChart['type'],
    background: 'transparent',
    stacked: false,
    toolbar: {
      show: false,
    },
    animations: {
      enabled: false,
    },
    parentHeightOffset: 0,
    sparkline: {
      enabled: true,
    },
  },
  colors: [],
  stroke: {
    curve: 'smooth',
    width: 0,
  },
  fill: {
    type: 'gradient',
    gradient: {
      shade: 'dark',
      type: 'vertical',
      shadeIntensity: 0,
      inverseColors: false,
      stops: [0, 100],
    },
  },
  dataLabels: {
    enabled: false,
  },
  plotOptions: {
    bar: {
      horizontal: false,
    },
  },
  xaxis: {
    labels: {
      show: false,
    },
    axisTicks: {
      show: false,
    },
    axisBorder: {
      show: false,
    },
  },
  yaxis: {
    labels: {
      show: false,
    },
    min: 0,
  },
  tooltip: {
    enabled: false,
  },
  legend: {
    show: false,
  },
  grid: {
    show: false,
    padding: {
      left: -10,
      right: 0,
      bottom: -15,
      top: -15,
    },
    column: {
      opacity: 0,
    },
    xaxis: {
      lines: {
        show: false,
      },
    },
  },
} satisfies ApexOptions;
</script>

<style scoped lang="css">
.line-chart .apexcharts-svg {
  transform: translateY(3px);
}
</style>
