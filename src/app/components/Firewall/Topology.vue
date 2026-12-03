<template>
  <div class="relative min-h-[360px] flex-1 overflow-hidden bg-bg/50">
    <div
      class="hud-grid absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_center,#000_55%,transparent_100%)]"
    />
    <svg
      class="absolute inset-0 h-full w-full"
      :viewBox="layout.viewBox"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      :aria-label="$t('firewall.views.topology')"
      @click.self="fw.select(null)"
    >
      <defs>
        <marker
          v-for="(color, style) in COLORS"
          :id="`fw-arrow-${style}`"
          :key="style"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path
            d="M0,1 L9,5 L0,9"
            fill="none"
            :stroke="color"
            stroke-width="1.5"
          />
        </marker>
        <radialGradient id="fw-core">
          <stop offset="0" :stop-color="COLORS.network" stop-opacity=".3" />
          <stop offset="1" :stop-color="COLORS.network" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="fw-sweep" x1="0" x2="1">
          <stop offset="0" :stop-color="COLORS.all" stop-opacity="0" />
          <stop offset="1" :stop-color="COLORS.all" stop-opacity=".12" />
        </linearGradient>
      </defs>

      <!-- radar rings and sweep -->
      <g class="pointer-events-none" fill="none" :stroke="LINE">
        <circle :r="layout.radius" />
        <circle :r="layout.radius - 60" stroke-dasharray="1 5" />
        <circle :r="layout.radius + 28" stroke-dasharray="1 7" />
      </g>
      <g class="pointer-events-none">
        <path :d="sweepPath" fill="url(#fw-sweep)" opacity=".6">
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0"
            to="360"
            dur="16s"
            repeatCount="indefinite"
          />
        </path>
        <circle r="60" fill="url(#fw-core)" />
      </g>

      <!-- links -->
      <g fill="none">
        <path
          v-for="edge in edges"
          :id="edge.id"
          :key="edge.id"
          :d="edge.d"
          :stroke="COLORS[edge.style]"
          :stroke-dasharray="
            edge.style === 'ports' || edge.style === 'broken'
              ? '4 4'
              : undefined
          "
          :marker-end="`url(#fw-arrow-${edge.style})`"
          class="transition-[opacity,stroke-width] duration-200"
          :stroke-width="edge.state === 'hi' ? 1.8 : 1.2"
          :opacity="edge.state === 'hi' ? 1 : edge.state === 'dim' ? 0.05 : 0.4"
        />
      </g>

      <!-- packets travelling along highlighted links -->
      <g v-if="focusKey">
        <circle
          v-for="(edge, i) in highlighted"
          :key="`pk-${edge.id}`"
          r="2.2"
          :fill="COLORS[edge.style]"
          :style="{ filter: `drop-shadow(0 0 4px ${COLORS[edge.style]})` }"
        >
          <animateMotion
            :dur="`${1.6 + (i % 3) * 0.4}s`"
            :begin="`${(i * 0.23) % 1.2}s`"
            repeatCount="indefinite"
          >
            <mpath :href="`#${edge.id}`" />
          </animateMotion>
        </circle>
      </g>

      <!-- nodes -->
      <g
        v-for="node in placed"
        :key="node.key"
        class="cursor-pointer transition-opacity duration-200 focus:outline-none"
        :opacity="nodeOpacity(node.key)"
        tabindex="0"
        role="button"
        :aria-label="`${node.label} ${node.sub}`"
        :aria-pressed="fw.selected.value === node.key"
        @click="fw.select(node.key)"
        @keydown.enter="fw.select(node.key)"
        @mouseenter="hovered = node.key"
        @mouseleave="hovered = null"
      >
        <polygon
          :points="hexPoints(node.x, node.y, node.r)"
          fill="#071012"
          :stroke="
            fw.selected.value === node.key
              ? COLORS.all
              : node.kind === 'network'
                ? 'rgb(157 123 255 / .35)'
                : LINE_HI
          "
          :stroke-width="fw.selected.value === node.key ? 1.8 : 1.2"
          :style="
            fw.selected.value === node.key
              ? { filter: 'drop-shadow(0 0 6px rgb(41 243 209 / .6))' }
              : undefined
          "
        />
        <FirewallGlyph
          :x="node.x - 11"
          :y="node.y - 11"
          :seed="node.kind === 'peer' ? node.peer.publicKey : ''"
          :network="node.kind === 'network'"
          :class="
            node.kind === 'peer' && !node.peer.enabled ? 'opacity-30' : ''
          "
        />
        <text
          :x="node.label_.x"
          :y="node.label_.y"
          :text-anchor="node.label_.anchor"
          class="fill-fg font-display text-[11px] font-medium uppercase tracking-[0.08em]"
        >
          {{ node.label }}
        </text>
        <text
          :x="node.label_.x"
          :y="node.label_.y + 12"
          :text-anchor="node.label_.anchor"
          class="fill-muted font-mono text-[9.5px]"
        >
          {{ node.sub }}
        </text>
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
const fw = useFirewall();
const hovered = ref<string | null>(null);

const COLORS: Record<FwLinkStyle, string> = {
  all: '#29f3d1',
  ports: '#ffb547',
  network: '#9d7bff',
  broken: '#ff4d6a',
};
const LINE = '#16252b';
const LINE_HI = '#23414a';
const PEER_R = 20;
const NET_R = 26;

const peerNodes = computed(() =>
  fw.nodes.value.filter((n) => n.kind === 'peer')
);
const netNodes = computed(() =>
  fw.nodes.value.filter((n) => n.kind === 'network')
);

const layout = computed(() =>
  ringLayout(
    peerNodes.value.map((n) => n.key),
    netNodes.value.map((n) => n.key)
  )
);

const placed = computed(() =>
  fw.nodes.value.map((node) => {
    const pos = layout.value.positions.get(node.key)!;
    const r = node.kind === 'peer' ? PEER_R : NET_R;
    const label_ =
      node.kind === 'peer'
        ? labelAnchor(pos.angle, layout.value.radius, 32)
        : { x: pos.x, y: pos.y + r + 14, anchor: 'middle' as const };
    return { ...node, ...pos, r, label_ };
  })
);

const sweepPath = computed(() => {
  const r = layout.value.radius + 28;
  return `M0,0 L0,${-r} A${r},${r} 0 0,1 ${r * Math.sin(0.5)},${-r * Math.cos(0.5)} z`;
});

/** Hover previews, a click pins */
const focusKey = computed(() => hovered.value ?? fw.selected.value);

const related = computed(() => {
  const key = focusKey.value;
  if (!key) return null;
  const keys = new Set([key]);
  for (const link of fw.links.value) {
    const from = peerKey(link.from);
    const to = linkTargetKey(link);
    if (from === key || to === key) {
      keys.add(from);
      keys.add(to);
    }
  }
  return keys;
});

const edges = computed(() =>
  fw.links.value.map((link) => {
    const fromKey = peerKey(link.from);
    const toKey = linkTargetKey(link);
    const from = layout.value.positions.get(fromKey)!;
    const to = layout.value.positions.get(toKey)!;
    const style = linkStyle(link);
    const focus = focusKey.value;
    const touches = focus === fromKey || focus === toKey;
    return {
      id: `fw-edge-${link.from}-${toKey.replace(/[^a-z0-9]/gi, '_')}`,
      style,
      d: edgePath(
        from,
        to,
        PEER_R,
        link.kind === 'peer' ? PEER_R + 2 : NET_R + 2,
        link.kind === 'peer' ? 22 : 0
      ),
      state: !focus ? 'idle' : touches ? 'hi' : 'dim',
    };
  })
);

const highlighted = computed(() => edges.value.filter((e) => e.state === 'hi'));

function nodeOpacity(key: string) {
  return related.value && !related.value.has(key) ? 0.22 : 1;
}

onKeyStroke('Escape', () => fw.select(null));
</script>
