<template>
  <main
    class="flex flex-col gap-3.5 lg:h-[calc(100vh-2.5rem)] lg:min-h-[640px]"
  >
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <h1 class="hud-title text-xl tracking-[0.12em]">
        {{ $t('firewall.title') }}<span class="text-accent">_</span>
      </h1>
      <span v-if="fw.data.value" class="font-mono text-[11.5px] text-muted">
        {{ $t('firewall.chain', { chain: 'WG_CLIENTS' }) }}
      </span>
      <span class="flex-1" />
      <div class="inline-flex border border-line-hi" role="tablist">
        <button
          v-for="v in VIEWS"
          :key="v"
          role="tab"
          :aria-selected="view === v"
          class="px-3.5 py-1.5 font-display text-[11.5px] font-medium uppercase tracking-[0.12em] transition [&+&]:border-l [&+&]:border-line-hi"
          :class="
            view === v ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg'
          "
          @click="view = v"
        >
          {{ $t(`firewall.views.${v}`) }}
        </button>
      </div>
      <span
        v-if="fw.data.value"
        class="inline-flex items-center gap-2 font-mono text-[11.5px]"
        :class="fw.data.value.firewallEnabled ? 'text-accent' : 'text-warn'"
      >
        <span
          class="size-2"
          :class="
            fw.data.value.firewallEnabled ? 'bg-accent shadow-glow' : 'bg-warn'
          "
        />
        {{
          fw.data.value.firewallEnabled
            ? $t('firewall.filterOn')
            : $t('firewall.filterOff')
        }}
      </span>
    </div>

    <p
      v-if="fw.data.value && !fw.data.value.firewallEnabled"
      class="border border-warn/40 bg-warn/5 px-3.5 py-2.5 text-sm text-warn"
    >
      {{ $t('firewall.disabled') }}
    </p>

    <div
      v-if="!fw.data.value"
      class="flex flex-1 items-center justify-center gap-3 font-mono text-sm text-muted"
    >
      <IconsLoading class="w-5 animate-spin" />
      {{ $t('firewall.loading') }}
    </div>

    <template v-else>
      <FirewallStats />

      <div
        class="grid min-h-0 flex-1 gap-3.5 lg:grid-cols-[minmax(0,1fr)_300px] lg:grid-rows-[minmax(0,1fr)]"
      >
        <section class="hud-panel flex min-h-[420px] flex-col">
          <header
            class="flex items-center justify-between border-b border-line px-3.5 py-2"
          >
            <span class="hud-label">{{ $t(`firewall.views.${view}`) }}</span>
            <span class="font-mono text-[11px] text-muted">
              {{ $t(`firewall.hint.${view}`) }}
            </span>
          </header>
          <FirewallTopology v-if="view === 'topology'" />
          <FirewallMatrix v-else-if="view === 'matrix'" />
          <FirewallFocus v-else />
          <footer
            class="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-3.5 py-2 font-mono text-[11px] text-muted"
          >
            <span
              v-for="item in LEGEND"
              :key="item.key"
              class="inline-flex items-center gap-2"
            >
              <i
                class="inline-block w-[18px] border-t-2"
                :class="[item.color, item.dashed ? 'border-dashed' : '']"
              />
              {{ $t(`firewall.legend.${item.key}`) }}
            </span>
            <span>{{ $t('firewall.legend.arrow') }}</span>
          </footer>
        </section>

        <aside class="hud-panel flex min-h-0 flex-col">
          <header
            class="flex items-center justify-between border-b border-line px-3.5 py-2"
          >
            <span class="hud-label">{{ $t('firewall.inspector.title') }}</span>
            <span
              v-if="fw.selected.value?.startsWith('p:')"
              class="font-mono text-[11px] text-muted"
            >
              peer#{{ fw.selected.value.slice(2).padStart(2, '0') }}
            </span>
          </header>
          <FirewallInspector />
        </aside>
      </div>
    </template>
  </main>
</template>

<script setup lang="ts">
const VIEWS = ['topology', 'matrix', 'focus'] as const;
const LEGEND: { key: string; color: string; dashed?: boolean }[] = [
  { key: 'all', color: 'border-accent' },
  { key: 'ports', color: 'border-warn', dashed: true },
  { key: 'network', color: 'border-violet' },
  { key: 'noReplies', color: 'border-danger', dashed: true },
];

const view = useCookie<(typeof VIEWS)[number]>('firewallView', {
  default: () => 'topology',
});

const fw = provideFirewallMap();

// Rules only change through the UI, a slow refresh keeps handshakes current
useIntervalFn(() => fw.refresh(), 15000);
</script>
