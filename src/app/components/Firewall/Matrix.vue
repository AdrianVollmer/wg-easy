<template>
  <div class="flex-1 overflow-auto p-4">
    <table class="mx-auto border-separate border-spacing-[3px]">
      <thead>
        <tr>
          <th />
          <th v-for="col in columns" :key="col.key" class="h-28 align-bottom">
            <div
              class="w-6 origin-bottom-left translate-x-3.5 -rotate-[50deg] whitespace-nowrap text-left font-display text-[10.5px] font-medium uppercase tracking-[0.08em]"
              :class="hover?.col === col.key ? 'text-accent' : 'text-muted'"
            >
              {{ col.label }}
            </div>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.key">
          <th
            class="cursor-pointer whitespace-nowrap pr-2.5 text-right font-display text-[10.5px] font-medium uppercase tracking-[0.08em]"
            :class="
              hover?.row === row.key || fw.selected.value === row.key
                ? 'text-accent'
                : row.peer.enabled
                  ? 'text-muted'
                  : 'text-dim line-through'
            "
            @click="fw.select(row.key)"
          >
            {{ row.label }}
          </th>
          <td v-for="col in columns" :key="col.key">
            <div
              v-if="row.key === col.key"
              class="size-[30px] border border-line bg-[repeating-linear-gradient(45deg,transparent_0_3px,rgb(var(--c-line))_3px_4px)]"
            />
            <button
              v-else
              class="grid size-[30px] place-items-center border font-mono text-[10px] transition-colors hover:border-fg"
              :class="cellClass(fw.linkBetween(row.key, col.key))"
              :aria-label="`${row.label} → ${col.label}`"
              @mouseenter="onEnter($event, row, col)"
              @mousemove="moveTip($event)"
              @mouseleave="hover = null"
              @focus="onEnter($event, row, col)"
              @blur="hover = null"
              @click="fw.select(row.key)"
            >
              {{ cellText(fw.linkBetween(row.key, col.key)) }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <Teleport to="body">
      <div
        v-if="hover"
        class="pointer-events-none fixed z-50 max-w-xs border border-accent bg-bg px-2.5 py-2 font-mono text-[11px] leading-relaxed shadow-[0_0_20px_rgb(var(--c-accent)/0.15)]"
        :style="{ left: `${tip.x + 14}px`, top: `${tip.y + 14}px` }"
      >
        <div>{{ hover.rowLabel }} → {{ hover.colLabel }}</div>
        <template v-if="hover.link">
          <div>
            <span class="text-accent">{{ $t('firewall.allow') }}</span>
            {{
              hover.link.all
                ? $t('firewall.any')
                : hover.link.ports.map((p) => `${p.port}/${p.proto}`).join(' ')
            }}
          </div>
          <div class="text-muted">
            {{ $t('firewall.via', { entries: hover.link.via.join(', ') }) }}
          </div>
          <div
            v-if="hover.link.kind === 'peer' && !hover.link.replies"
            class="mt-1 text-danger"
          >
            {{
              $t('firewall.repliesDropped', {
                source: hover.rowLabel,
                target: hover.colLabel,
              })
            }}
          </div>
        </template>
        <div v-else class="text-danger">{{ $t('firewall.drop') }}</div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
type Row = Extract<FwNode, { kind: 'peer' }>;

const fw = useFirewall();

const rows = computed(() =>
  fw.nodes.value.filter((node): node is Row => node.kind === 'peer')
);
const columns = computed(() => fw.nodes.value);

const hover = ref<{
  row: string;
  col: string;
  rowLabel: string;
  colLabel: string;
  link?: FwLink;
} | null>(null);
const tip = reactive({ x: 0, y: 0 });

function moveTip(event: MouseEvent) {
  tip.x = event.clientX;
  tip.y = event.clientY;
}

function onEnter(event: MouseEvent | FocusEvent, row: Row, col: FwNode) {
  if (event instanceof MouseEvent) {
    moveTip(event);
  } else {
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    tip.x = rect.right;
    tip.y = rect.bottom;
  }
  hover.value = {
    row: row.key,
    col: col.key,
    rowLabel: row.label,
    colLabel: col.label,
    link: fw.linkBetween(row.key, col.key),
  };
}

const CELL: Record<FwLinkStyle, string> = {
  all: 'border-accent/60 bg-accent/20 text-accent',
  ports: 'border-warn/50 bg-warn/15 text-warn',
  network: 'border-violet/55 bg-violet/20 text-violet',
  broken: 'border-danger/60 bg-danger/15 text-danger',
};

function cellClass(link?: FwLink) {
  return link ? CELL[linkStyle(link)] : 'border-line bg-raised/60';
}

function cellText(link?: FwLink) {
  if (!link) return '';
  if (link.kind === 'peer' && !link.replies) return '!';
  return link.all ? '◆' : String(link.ports.length);
}
</script>
