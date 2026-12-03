<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <div class="flex flex-wrap gap-1 border-b border-line px-3.5 py-2.5">
      <button
        v-for="node in peers"
        :key="node.key"
        class="border px-2 py-1 font-display text-[10.5px] font-medium uppercase tracking-[0.08em] transition"
        :class="
          fw.selected.value === node.key
            ? 'border-accent text-accent'
            : 'border-line text-muted hover:text-fg'
        "
        @click="fw.select(node.key)"
      >
        {{ node.label }}
      </button>
    </div>

    <div
      v-if="center"
      ref="stage"
      class="relative grid flex-1 items-center gap-6 overflow-y-auto p-4 md:grid-cols-[1fr_150px_1fr] md:gap-0"
    >
      <svg
        class="pointer-events-none absolute inset-0 h-full w-full max-md:hidden"
        aria-hidden="true"
      >
        <path
          v-for="wire in wires"
          :key="wire.key"
          :d="wire.d"
          fill="none"
          :stroke="wire.color"
          stroke-width="1.2"
          opacity=".6"
          :stroke-dasharray="wire.dashed ? '4 4' : undefined"
        />
      </svg>

      <div class="relative flex flex-col gap-1.5">
        <h4 class="hud-label mb-1">← {{ $t('firewall.inspector.ingress') }}</h4>
        <div
          v-for="link in ingress"
          :key="`in-${link.from}`"
          data-side="in"
          :data-style="linkStyle(link)"
        >
          <FirewallLinkRow
            :node="fw.nodeByKey.value.get(peerKey(link.from))!"
            :link="link"
          />
        </div>
        <p v-if="!ingress.length" class="font-mono text-[11.5px] text-dim">
          {{ $t('firewall.inspector.noIngress') }}
        </p>
      </div>

      <div
        ref="hub"
        class="relative grid justify-items-center gap-2 text-center"
      >
        <FirewallGlyph :seed="center.peer.publicKey" :size="64" />
        <div class="hud-title text-[13px]">{{ center.label }}</div>
        <div class="font-mono text-[11px] text-muted">{{ center.sub }}</div>
      </div>

      <div class="relative flex flex-col gap-1.5">
        <h4 class="hud-label mb-1">{{ $t('firewall.inspector.egress') }} →</h4>
        <div
          v-for="link in egress"
          :key="`out-${linkTargetKey(link)}`"
          data-side="out"
          :data-style="linkStyle(link)"
        >
          <FirewallLinkRow
            :node="fw.nodeByKey.value.get(linkTargetKey(link))!"
            :link="link"
          />
        </div>
        <p v-if="!egress.length" class="font-mono text-[11.5px] text-dim">
          {{ $t('firewall.inspector.noEgress') }}
        </p>
      </div>
    </div>

    <div
      v-if="center && isolated.length"
      class="flex flex-wrap items-center gap-1.5 border-t border-line px-4 py-3 font-mono text-[11.5px] text-muted"
    >
      {{ $t('firewall.isolated') }}:
      <span
        v-for="node in isolated"
        :key="node.key"
        class="hud-tag border-line text-dim line-through"
      >
        {{ node.label }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
const fw = useFirewall();

const COLORS: Record<FwLinkStyle, string> = {
  all: '#29f3d1',
  ports: '#ffb547',
  network: '#9d7bff',
  broken: '#ff4d6a',
};

const peers = computed(() =>
  fw.nodes.value.filter(
    (node): node is Extract<FwNode, { kind: 'peer' }> => node.kind === 'peer'
  )
);

// Focus always shows somebody: fall back to the first peer
const center = computed(() => {
  const node = fw.selected.value
    ? fw.nodeByKey.value.get(fw.selected.value)
    : undefined;
  return node?.kind === 'peer' ? node : peers.value[0];
});

const key = computed(() => center.value?.key ?? '');
const egress = computed(() => fw.outgoing(key.value));
const ingress = computed(() => fw.incoming(key.value));
const isolated = computed(() =>
  peers.value.filter(
    (node) =>
      node.key !== key.value &&
      !fw.linkBetween(key.value, node.key) &&
      !fw.linkBetween(node.key, key.value)
  )
);

const stage = useTemplateRef('stage');
const hub = useTemplateRef('hub');
const wires = ref<{ key: string; d: string; color: string; dashed: boolean }[]>(
  []
);

/** Draw curves from each row to the hub; needs real DOM positions */
function drawWires() {
  if (!stage.value || !hub.value) return;
  const box = stage.value.getBoundingClientRect();
  const glyph = hub.value.querySelector('svg')!.getBoundingClientRect();
  const hy = glyph.top - box.top + glyph.height / 2;
  const scrollTop = stage.value.scrollTop;
  wires.value = [
    ...stage.value.querySelectorAll<HTMLElement>('[data-side]'),
  ].map((row, i) => {
    const r = row.getBoundingClientRect();
    const y = r.top - box.top + r.height / 2 + scrollTop;
    const inbound = row.dataset.side === 'in';
    const [x1, y1, x2, y2] = inbound
      ? [r.right - box.left, y, glyph.left - box.left, hy + scrollTop]
      : [glyph.right - box.left, hy + scrollTop, r.left - box.left, y];
    const mx = (x1 + x2) / 2;
    const style = row.dataset.style as FwLinkStyle;
    return {
      key: `${i}-${row.dataset.side}`,
      d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`,
      color: COLORS[style],
      dashed: style === 'ports' || style === 'broken',
    };
  });
}

useResizeObserver(stage, drawWires);
watch([egress, ingress, center], () => nextTick(drawWires), { flush: 'post' });
onMounted(() => {
  // Keep picker, hub and inspector on the same peer
  if (!fw.selected.value?.startsWith('p:') && peers.value[0]) {
    fw.select(peers.value[0].key);
  }
  nextTick(drawWires);
});
</script>
