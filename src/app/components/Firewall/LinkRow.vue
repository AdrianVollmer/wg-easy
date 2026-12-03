<template>
  <button
    class="flex w-full flex-wrap items-center gap-x-2.5 gap-y-1 border border-line bg-raised/70 px-2 py-1.5 text-left transition hover:border-line-hi"
    :class="node.kind === 'network' ? 'cursor-default' : ''"
    @click="node.kind === 'peer' && fw.select(node.key)"
  >
    <FirewallGlyph
      :size="18"
      :seed="node.kind === 'peer' ? node.peer.publicKey : ''"
      :network="node.kind === 'network'"
    />
    <span class="min-w-[7rem] flex-1">
      <span
        class="block truncate font-display text-xs font-medium uppercase tracking-[0.06em]"
      >
        {{ node.label }}
      </span>
      <span
        v-if="link.kind === 'peer' && !link.replies"
        class="block font-mono text-[10.5px] text-danger"
      >
        {{ $t('firewall.repliesDroppedShort') }}
      </span>
    </span>
    <FirewallTags class="ml-auto" :link="link" />
  </button>
</template>

<script setup lang="ts">
defineProps<{ node: FwNode; link: FwLink }>();

const fw = useFirewall();
</script>
